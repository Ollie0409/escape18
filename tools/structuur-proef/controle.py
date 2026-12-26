#!/usr/bin/env python3
"""Alle controles van de cyclusversie 'Gok, kijk, doe' van Route 18 in één keer (concept, 20 december 2026). Schrijft niets.

  python3 tools/structuur-proef/controle.py

1. De checks zijn byte voor byte die van v1.2: sha256 van `check` gelijk aan route-18.json op deze branch (en aan 1.0 tot 1.3).
2. Geen les op de toets: checkoverlap.py op de lesdata (met alle missieteksten) en check_script.py op de vier scripts en de tekst in beeld.
3. Antwoordlengte: in elke chat-opdracht (keuze) is het goede antwoord niet het langste en niet het kortste; bij aantikken zijn de foute regels
   samen niet precies de kortste of de langste regels, en geen foute regel is als enige de langste of de kortste (23 december 2026).
4. Gemaakte bestanden zijn bij: lesdata, sjabloon, pagina (build_all --verify), bord-data.js en voorleesscript.html.
5. Geen gedachtestreepje in leerlingtekst (lesdata, motorblok, bord, A4).
6. Een merge voegt alleen deze les toe (besluit Olivier 20 december 2026: RGO-groepen 1, 3 en 5 krijgen Gok, kijk, doe, groepen 2 en 4 en
   Johannes Fontanus houden v1.2 op route-18/): tegen main (origin/main, anders main) zijn route-18/, route-18-v11/, de lesdata en het sjabloon van
   route-18 en de andere pagina's byte voor byte gelijk; in pages.json verandert alleen route-18-cycli (en komt route-18-cycli-v10 erbij, de bevroren kopie
   van versie 1.0); elk ander gewijzigd bestand valt onder route-18-cycli/, route-18-cycli-v10/, tools/structuur-proef/, de bronbestanden van deze les of docs/pilot-afwijkingen.md. Plus: route-18/index.html is
   gelijk aan een nieuwe build (build_all --verify route-18).
7. Video's: geen videobestand in de repo; geen "CONCEPT" in wat een klas ziet (bord, les, voorleesscript), behalve de waarschuwing op het bord
   die alleen verschijnt als iemand zelf een conceptvideo laadt.
"""
import os, sys, json, re, hashlib, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..')); PY = sys.executable
bad = []


def run(cmd):
    r = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip().splitlines()


L = json.load(open(f'{REPO}/tools/lesfabriek/src/lesdata/route-18-cycli.json', encoding='utf-8'))
M12 = json.load(open(f'{REPO}/tools/lesfabriek/src/lesdata/route-18.json', encoding='utf-8'))
sha = lambda x: hashlib.sha256(json.dumps(x['check'], sort_keys=True).encode()).hexdigest()
print('1. checks gelijk aan v1.2:', 'ja' if sha(L) == sha(M12) else 'NEE', sha(L)[:16]); bad += [] if sha(L) == sha(M12) else ['checks']
rc, out = run([PY, 'tools/lesfabriek/checkoverlap.py', 'tools/lesfabriek/src/lesdata/route-18-cycli.json']); print('2a.', out[-1]); bad += ['checkoverlap'] if rc else []
rc, out = run([PY, 'tools/structuur-proef/video/check_script.py']); print('2b. scripts:', out[-1]); bad += ['check_script'] if rc else []
print('3. antwoordlengte')
for M in L['cycli']['missions']:
    for S in M['steps'] + [M['turbo']] + ([M['free']] if M.get('free') else []):
        if S['kind'] == 'chat':
            n = {o[0]: len(o[1]) for o in S['options']}; k = n[S['correct']]; flag = k == max(n.values()) or k == min(n.values())
            print(f"   {'FOUT' if flag else 'ok  '} {S['id']}: goed {S['correct']} ({k}), lengtes {sorted(n.values())}"); bad += [S['id']] if flag else []
        elif S['kind'] == 'tik':
            n = sorted(len(l[2]) for l in S['lines']); keys = sorted(len(l[2]) for l in S['lines'] if l[0] in S['correct']); c = len(keys)
            only = lambda x: n.count(x) == 1  # strict: no wrong line is alone the longest or alone the shortest
            flag = keys == n[:c] or keys == n[-c:] or (keys[-1] == n[-1] and only(n[-1])) or (keys[0] == n[0] and only(n[0]))
            print(f"   {'FOUT' if flag else 'ok  '} {S['id']}: foute regels {keys}, alle {n}"); bad += [S['id']] if flag else []
for cmd, what in [([PY, 'tools/structuur-proef/maak_lesdata.py', '--check'], 'lesdata'), ([PY, 'tools/structuur-proef/maak_motor.py', '--check'], 'sjabloon'),
                  ([PY, 'tools/lesfabriek/build_all.py', '--verify', 'route-18-cycli'], 'pagina'), ([PY, 'tools/structuur-proef/maak_bord.py', '--check'], 'bord')]:
    rc, out = run(cmd); print(f'4. {what}:', out[-1] if out else rc); bad += [what] if rc else []
dash = re.compile('[\u2013\u2014]'); files = ['tools/lesfabriek/src/lesdata/route-18-cycli.json', 'tools/structuur-proef/motor/cycli.js', 'tools/structuur-proef/motor/v11.js', 'route-18-cycli/bord.js', 'route-18-cycli/bord-data.js',
                                            'route-18-cycli/docent-a4.html', 'route-18-cycli/voorleesscript.html']
d = [f for f in files if dash.search(open(f'{REPO}/{f}', encoding='utf-8').read())]; print('5. gedachtestreepjes:', d or 0); bad += d
# 6. a merge adds only this lesson
ref = 'origin/main' if run(['git', 'rev-parse', '--verify', '-q', 'origin/main'])[0] == 0 else 'main'
mb = run(['git', 'merge-base', 'HEAD', ref]); ref = mb[1][0][:7] if mb[0] == 0 and mb[1] else ref  # what this branch adds, not what main got since
V10 = '2afd09f8'  # the January package (PR #186): contained in this branch; as long as main does not have it, it is the stand to compare with
if run(['git', 'merge-base', '--is-ancestor', V10, 'HEAD'])[0] == 0 and run(['git', 'merge-base', '--is-ancestor', V10, ref])[0] != 0: ref = V10
rc, changed = run(['git', 'diff', '--name-status', ref, '--'])
rc2, untracked = run(['git', 'ls-files', '--others', '--exclude-standard'])
OWN = ('route-18-cycli/', 'route-18-cycli-v10/', 'tools/structuur-proef/', 'tests/e2e/'); OWNF = {'tools/lesfabriek/src/engine/route-18-cycli.html.tpl', 'tools/lesfabriek/src/lesdata/route-18-cycli.json',
                                                                                 'tools/lesfabriek/src/engine/route-18-cycli-v10.html.tpl', 'tools/lesfabriek/src/lesdata/route-18-cycli-v10.json', 'docs/pilot-afwijkingen.md', 'tools/lesfabriek/src/pages.json'}
paths = [l.split('\t')[-1] for l in changed if l.strip()] + [u for u in untracked if u.strip() and '__pycache__' not in u and 'node_modules' not in u]
other = [x for x in paths if not x.startswith(OWN) and x not in OWNF]
print(f'6a. bestanden anders dan {ref} buiten deze les:', other or 0); bad += [f'buiten de les: {x}' for x in other]
rc, d18 = run(['git', 'diff', '--stat', ref, '--', 'route-18/', 'route-18-v11/', 'tools/lesfabriek/src/lesdata/route-18.json', 'tools/lesfabriek/src/engine/route-18.html.tpl', 'tools/lesfabriek/src/lesdata/route-18-v11.json', 'tools/lesfabriek/src/engine/route-18-v11.html.tpl'])
print('6b. route-18/ (v1.2), route-18-v11/ en hun bronnen gelijk aan', ref + ':', 'ja' if rc == 0 and not d18 else 'NEE ' + ' '.join(d18)); bad += [] if rc == 0 and not d18 else ['route-18 anders dan main']
pm = json.loads(subprocess.run(['git', 'show', f'{ref}:tools/lesfabriek/src/pages.json'], cwd=REPO, capture_output=True, text=True).stdout); ph = json.load(open(f'{REPO}/tools/lesfabriek/src/pages.json', encoding='utf-8'))
extra = sorted(set(ph) - set(pm)); diffk = sorted(k for k in pm if pm[k] != ph.get(k))
okp = set(extra) <= {'route-18-cycli', 'route-18-cycli-v10'} and set(diffk) <= {'route-18-cycli'}
print('6c. pages.json: nieuw', extra or 0, '· anders:', diffk or 0); bad += [] if okp else ['pages.json']
# 6e. version 1.0 stays reachable as the January groups play it: a frozen copy of 2afd09f8 (January package, PR #186) on route-18-cycli-v10/ (noindex, its own version in the events)
FROZEN = {'tools/lesfabriek/src/engine/route-18-cycli-v10.html.tpl': 'tools/lesfabriek/src/engine/route-18-cycli.html.tpl', 'tools/lesfabriek/src/lesdata/route-18-cycli-v10.json': 'tools/lesfabriek/src/lesdata/route-18-cycli.json',
          'route-18-cycli-v10/index.html': 'route-18-cycli/index.html', 'route-18-cycli-v10/bord.js': 'route-18-cycli/bord.js', 'route-18-cycli-v10/bord.css': 'route-18-cycli/bord.css', 'route-18-cycli-v10/bord.html': 'route-18-cycli/bord.html'}
if any(f.startswith('route-18-cycli-v10') for f in os.listdir(REPO)):
    df = [n for n, o in FROZEN.items() if open(f'{REPO}/{n}', 'rb').read() != subprocess.run(['git', 'show', f'{V10}:{o}'], cwd=REPO, capture_output=True).stdout]
    rc, out = run([PY, 'tools/lesfabriek/build_all.py', '--verify', 'route-18-cycli-v10'])
    print('6e. route-18-cycli-v10/ gelijk aan versie 1.0 van januari (' + V10 + '):', 'ja' if not df and not rc else f'NEE {df} {out[-1:]}'); bad += df + (['route-18-cycli-v10 build'] if rc else [])
rc, out = run([PY, 'tools/lesfabriek/build_all.py', '--verify', 'route-18']); print('6d. route-18/index.html gelijk aan een nieuwe build:', out[-1] if out else rc); bad += ['route-18 build'] if rc else []
# 7. videos and the concept label
vids = [x for x in subprocess.run(['git', 'ls-files'], cwd=REPO, capture_output=True, text=True).stdout.split() if x.lower().endswith(('.mp4', '.webm', '.mov')) and ('cycli' in x or 'briefing' in x)]
vids += [x for x in untracked if x.lower().endswith(('.mp4', '.webm', '.mov'))]
print('7a. videobestanden van deze les in de repo:', vids or 0); bad += vids
seen = []
for f in ['route-18-cycli/index.html', 'route-18-cycli/bord.html', 'route-18-cycli/bord-data.js', 'route-18-cycli/voorleesscript.html', 'route-18-cycli/docent-a4.html']:
    txt = open(f'{REPO}/{f}', encoding='utf-8').read()
    txt = re.sub(r'<!--.*?-->', '', txt, flags=re.S); txt = re.sub(r'^\s*//.*$', '', txt, flags=re.M); txt = re.sub(r'/\*.*?\*/', '', txt, flags=re.S)
    if re.search(r'CONCEPT|\(concept\)', txt): seen.append(f)
bj = re.sub(r'^\s*//.*$', '', open(f'{REPO}/route-18-cycli/bord.js', encoding='utf-8').read(), flags=re.M)
okwarn = bj.count('CONCEPT') == 1 and 'S.draft ?' in bj and "if (/concept/i.test(f.name)) S.draft = true" in bj
print('7b. CONCEPT in beeld zonder zelf geladen conceptvideo:', seen or 0, '· waarschuwing alleen na laden:', 'ja' if okwarn else 'NEE'); bad += seen + ([] if okwarn else ['bord: CONCEPT'])
print('controle:', 'OK' if not bad else f'{len(bad)} probleem/problemen: {bad}')
sys.exit(1 if bad else 0)
