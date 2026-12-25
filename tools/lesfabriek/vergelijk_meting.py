#!/usr/bin/env python3
"""Vergelijkt de meting van een oude en een nieuwe lesbouw (pilotafwijking 17, 24 dec 2026). Schrijft niets en verstuurt niets.

  python3 tools/lesfabriek/vergelijk_meting.py [--oud <git-ref>] [les ...]      standaard: origin/main, route-18 en verzekerd

Per les, oude pagina (uit git) tegen de pagina in deze map:
  1. lesdata: startcheck en eindcheck byte voor byte, alle andere velden behalve het wijzigingslogboek (`changes`), en de slotcode;
  2. verzenden: de hele logmodule, de lijst met toegestane events en velden, en elke functie die een event maakt, byte voor byte;
  3. netwerk: elke regel met een netwerkaanroep, de CSP en alle webadressen in de pagina;
  4. een klas die al loopt: opslagsleutels, bewaartijden en de vingerafdruk van een ronde.
Verder: tools/e18_analyse.py, backend/Code.gs en config.js gelijk aan de oude versie.
Uitgang 0: alles gelijk. Uitgang 1: er is een verschil (staat in de uitvoer)."""
import argparse, collections, hashlib, json, os, re, subprocess, sys

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SLOT = {'route-18': '4379', 'verzekerd': '2348'}
# functies die een event maken of bepalen of en onder welke code er iets wordt verstuurd
FUNCS = ['plog', 'tlog', 'freshRun', 'runSnap', 'saveRun', 'loadRun', 'startRun', 'enterRoom', 'showQ', 'answer', 'clueTry', 'lockTry', 'stopExit', 'finish',
         'checkDone', 'teacherStart', 'sendFeedback', 'devReuse', 'resFetch', 'resClean']
NET = re.compile(r'\bfetch\s*\(|sendBeacon|XMLHttpRequest|WebSocket|EventSource|new Image\b|import\s*\(|LOG\.send|LOG\.flush|\bplog\(|\btlog\(')
bad = 0


def git(ref, path, must=True):
    r = subprocess.run(['git', '-C', REPO, 'show', f'{ref}:{path}'], capture_output=True)
    if r.returncode and must: sys.exit(f'git show {ref}:{path}: {r.stderr.decode().strip()}')
    return r.stdout.decode('utf-8')


def new(path): return open(f'{REPO}/{path}', encoding='utf-8').read()
def sha(s): return hashlib.sha256(s.encode('utf-8')).hexdigest()[:16]


def same(what, a, b, extra=''):
    global bad
    ok = a == b; bad += not ok
    print(f'  {"gelijk   " if ok else "VERSCHIL "} {what}' + (f'  ({extra})' if extra else ''))
    return ok


def between(s, a, b):
    i = s.index(a); return s[i:s.index(b, i + len(a))]


def func(s, name):
    """Broncode van `function name(` tot de sluitende accolade op dezelfde inspringing, of de hele regel."""
    m = re.search(r'^( *)(?:async )?function ' + name + r'\(.*$', s, re.M)
    if not m: return None
    if m.group(0).rstrip().endswith('}') and m.group(0).count('{') == m.group(0).count('}'): return m.group(0)
    return s[m.start():s.index('\n' + m.group(1) + '}', m.start()) + len(m.group(1)) + 2]


def zonder_startAgain(s, melden=False):
    """Pilotafwijking 21: startAgain stuurt dezelfde teacher_start nog een keer, onder dezelfde Ja-klascode. Eerst nakijken dat de functie precies dat doet.
    Daarna vergelijken we de pagina zonder die functie, zodat elke andere nieuwe aanroep nog steeds een verschil is."""
    f = func(s, 'startAgain')
    if not f: return s
    if melden:
        call = lambda x: re.findall(r"tlog\('teacher_start', .*?\);", x)
        same('start opnieuw (afwijking 21): zelfde event en velden als Start de les, alleen bij Ja, zelfde klascode en sessie',
             (call(f), len(NET.findall(f)), 'if (T.share !== true || !T.code' in f, bool(re.search(r'T\.(code|session|share) = ', f)), s.count('startAgain();')),
             (call(func(s, 'teacherStart')), 2, True, False, 1), '1 aanroep, bij Dezelfde klas')
    return s.replace(f, '')


def lesson(slug, ref):
    old, cur = git(ref, f'{slug}/index.html'), new(f'{slug}/index.html')
    ver = lambda s: re.search(r'window\.E18_BUILD=\{"version":"([^"]+)"', s).group(1)
    print(f'\n{slug}: {ver(old)} -> {ver(cur)}')
    blob = lambda s: re.search(r'window\.E18_LESSON=(.*);\n', s).group(1)
    A, B = blob(old), blob(cur); a, b = json.loads(A), json.loads(B)
    ca, cb = between(A, '"check":', ',"rooms":'), between(B, '"check":', ',"rooms":')
    n = sum(len(v) for v in b['check'].values() if isinstance(v, list))
    same('start- en eindcheck: tekst, opties, volgorde en sleutels', ca, cb, f'{n} vragen, {len(cb)} tekens, sha256 {sha(cb)}')
    ks = [k for k in list(a) + [k for k in b if k not in a] if k not in ('check', 'changes')]
    diff = [k for k in ks if json.dumps(a.get(k), ensure_ascii=False) != json.dumps(b.get(k), ensure_ascii=False)]
    same('alle andere lesdata (zaken, puzzels, kast, eindbaas, lesplan)', diff, [], f'{len(ks)} velden' + (', anders: ' + ', '.join(diff) if diff else ''))
    same('wijzigingslogboek: oude regels', a['changes'], b['changes'][:len(a['changes'])], f'{len(b["changes"]) - len(a["changes"])} nieuwe regel(s)')
    code = lambda L: ''.join(next(r['digit'] for r in L['rooms'] if r['id'] == i) for i in L['kast']['order'])
    same('slotcode', (code(a), SLOT.get(slug, code(a))), (code(b), code(b)), code(b))
    log = lambda s: between(s, '/* Escape 18 results logging', '/* QR code: byte mode')
    same('logmodule (wachtrij, verzenden, codes)', log(old), log(cur), f'{len(log(cur))} tekens, sha256 {sha(log(cur))}')
    types = lambda s: between(s, '  const TYPES = {', '  function clean(')
    same('toegestane events, velden en vormen', types(old), types(cur), f'sha256 {sha(types(cur))}')
    have = [f for f in FUNCS if func(old, f)]
    df = [f for f in FUNCS if func(old, f) != func(cur, f)]
    same('functies die events maken', df, [], f'{len(have)} functies' + (', anders: ' + ', '.join(df) if df else ''))
    old, cur = zonder_startAgain(old), zonder_startAgain(cur, True)
    net = lambda s: collections.Counter(x.strip() for x in s.split('\n') if NET.search(x) and 'window.E18_LESSON=' not in x)
    no, nn = net(old), net(cur); d = [x[:110] for x in ((nn - no) + (no - nn))]
    calls = lambda s: collections.Counter(m.group(0) for x in s.split('\n') if 'window.E18_LESSON=' not in x for m in NET.finditer(x))
    same('aantal aanroepen per soort (netwerk en events)', calls(old), calls(cur), f'{sum(calls(cur).values())} aanroepen')
    if d: print('            regels met zo\'n aanroep die elders op de regel veranderden:'); [print('            ' + x) for x in d]
    csp = lambda s: re.sub(r"'sha256-[^']+'", 'HASH', re.search(r'http-equiv="Content-Security-Policy" content="([^"]*)"', s).group(1))
    same('CSP, los van de hashes', csp(old), csp(cur), re.search(r'connect-src [^;]*', csp(cur)).group(0))
    urls = lambda s: sorted(set(re.findall(r'https?://[^\s"\'<>`)\\]+', s)))
    same('webadressen in de pagina', urls(old), urls(cur), f'{len(urls(cur))} adressen')
    keys = lambda s: sorted(set(re.findall(r"(?:const (?:RUN_LS|TS_KEY|DEV_KEY|KEY) = [^,;]+|RUN_TTL = [^;]+|TS_TTL = [^;]+|const RUN_FP = .*|const SAVE_VIEWS = .*|const saveT = .*)", s)))
    same('opslag van een lopende klas en ronde (sleutels, tijden, vingerafdruk)', keys(old), keys(cur), f'{len(keys(cur))} regels')
    la, lb = [s[s.index('<style>'):].replace(blob(s), '').split('\n') for s in (old, cur)]
    ch = sum(((collections.Counter(lb) - collections.Counter(la))).values())
    print(f'  ter info: {ch} regels van het sjabloon zijn nieuw of anders')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--oud', default='origin/main'); ap.add_argument('les', nargs='*')
    o = ap.parse_args(); ref = subprocess.run(['git', '-C', REPO, 'rev-parse', '--short', o.oud], capture_output=True, text=True).stdout.strip() or o.oud
    print(f'Meting vergeleken: oud = {o.oud} ({ref}), nieuw = deze map')
    for f in ('tools/e18_analyse.py', 'backend/Code.gs', 'config.js'): same(f, git(ref, f), new(f), f'sha256 {sha(new(f))}')
    for s in o.les or ['route-18', 'verzekerd']: lesson(s, ref)
    print('\n' + ('UITKOMST: de meting is gelijk' if not bad else f'UITKOMST: {bad} verschil(len)')); sys.exit(1 if bad else 0)
