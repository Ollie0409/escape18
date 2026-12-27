#!/usr/bin/env python3
"""Alle controles van "Opnieuw, Yara" (concept) in één keer. Schrijft niets.

  python3 tools/yara/controle.py

1. De start- en eindcheck zijn byte voor byte die van route-18 (v1.2) en van route-18-cycli (v1.3b).
2. Het logboek (e18log) en de QR-code zijn dezelfde code als in de les van 1.3b; code van het slot 4379.
3. Geen casus is gelijk aan een vraag van de checks: per checkvraag een set kenmerken die nooit samen in één tekst staan, plus checkoverlap.py.
4. Data en bedragen: weekdagen nagerekend, bedragen nagerekend uit de twee bedragen van DUO, laatste dagen gelijk aan de regel.
5. 1 februari zelf is nergens een dag om te stoppen: alleen "vóór 1 februari".
6. Elke bron bestaat, heeft een adres en een controledatum van na 1 november 2026; elk briefje, moment en Klop-bericht noemt een bron.
7. Set A en set B zijn verschillend: dromen, kijkvragen, momenten van het klasjaar en Sami.
8. Gemaakte bestanden zijn bij (maak.py --check en build_all --verify), geen gedachtestreepjes, geen stem die niet bestaat.
"""
import datetime, hashlib, json, os, re, subprocess, sys
HIER = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HIER, '..', '..')); sys.path.insert(0, HIER); sys.dont_write_bytecode = True
import inhoud as I  # noqa: E402
SRC = os.path.join(REPO, 'tools', 'lesfabriek', 'src'); mis = []
lees = lambda *p: open(os.path.join(REPO, *p), encoding='utf-8').read()
data = lambda s: json.load(open(os.path.join(SRC, 'lesdata', s + '.json'), encoding='utf-8'))
L, R12, R13 = data('route-18-yara'), data('route-18'), data('route-18-cycli'); Y = L['yara']


def meld(nr, naam, fout):
    fout = [f for f in fout if f]; print(f"{nr}. {naam}: {'OK' if not fout else 'FOUT'}"); [print('   -', f) for f in fout]; mis.extend(fout)


def teksten(x, pad=''):
    if isinstance(x, str): yield pad, x
    elif isinstance(x, dict):
        for k, v in x.items():
            if not str(k).startswith('_'): yield from teksten(v, f'{pad}.{k}')
    elif isinstance(x, list):
        for i, v in enumerate(x): yield from teksten(v, f'{pad}[{i}]')


# 1
j = lambda x: json.dumps(x, ensure_ascii=False)
meld(1, 'checks gelijk aan v1.2 en v1.3b', [j(L['check']) != j(R12['check']) and 'check wijkt af van route-18', j(L['check']) != j(R13['check']) and 'check wijkt af van route-18-cycli'])
print('   sha256', hashlib.sha256(j(L['check']).encode()).hexdigest()[:16])
# 2
tpl = lees('tools', 'lesfabriek', 'src', 'engine', 'route-18-cycli.html.tpl'); eigen = lees('tools', 'lesfabriek', 'src', 'engine', 'route-18-yara.html.tpl')
fout = [lees('tools', 'yara', 'motor', f).strip() not in t and f'{f} is niet dezelfde code in {n}' for f in ('e18log.js', 'e18qr.js') for t, n in ((tpl, '1.3b'), (eigen, 'Yara'))]
code = ''.join(next(r['digit'] for r in L['rooms'] if r['id'] == k) for k in L['kast']['order'])
fout += [code != '4379' and 'code ' + code, [(r['id'], r['digit']) for r in L['rooms']] != [(r['id'], r['digit']) for r in R13['rooms']] and 'kamers of cijfers wijken af van 1.3b', L['slug'] != 'route-18' and 'slug',]
for s in 'AB': fout.append(''.join(m['cijfer'] for d in '4379' for m in Y['klas'][s] if m.get('cijfer') == d) != '4379' and f'klasjaar {s}: cijfers')
meld(2, 'logboek, QR, kamers en code', fout)
# 3
GELIJK = {  # per checkvraag: deze kenmerken samen in één tekst zijn dezelfde casus
    'C1': [r'17', r'\bvwo', r'waar(heen| kun)'], 'C2': [r'geneeskunde'], 'C3': [r'1 december'], 'C4': [r'(veel opleidingen|informatie over)', r'(één dag|sfeer)'],
    'B1': [r'\b18\b', r'mbo 4', r'(waar|verder)'], 'B2': [r'mbo', r'(zonder|geen) numerus fixus', r'(wanneer|tot en met)'], 'B3': [r'1 november'], 'B4': [r'(speciaal|voor bezoekers|paar lessen)'], 'XA': [r'(premie|zorgverzekering)'], 'XB': [r'(premie|zorgverzekering)']}
los = [(p, t) for p, t in teksten({k: v for k, v in Y.items() if k not in ('eigen',)})]
for s in 'AB':  # een vraag met haar antwoorden is samen één casus
    los += [(f'klas.{s}.{m["titel"]}', v['q'] + ' ' + ' '.join(v['o'])) for m in Y['klas'][s] for v in m['v']] + [(f'sami.{s}', x['q'] + ' ' + ' '.join(o[1] for o in x['o'])) for x in Y['sami'][s]]
fout = [f'{q}: {p}: {t[:80]}' for p, t in los for q, k in GELIJK.items() if all(re.search(x, t.lower()) for x in k)]
stop = [d['d'] for s in 'AB' for d in Y['kal2'][s]]; fout += [d in ('1 december', '1 november') and 'stopdag van een checkvraag: ' + d for d in stop]
r = subprocess.run([sys.executable, 'tools/lesfabriek/checkoverlap.py', 'tools/lesfabriek/src/lesdata/route-18-yara.json'], cwd=REPO, capture_output=True, text=True); fout.append(r.returncode and r.stdout[-300:])
meld(3, f'geen casus gelijk aan een checkvraag ({len(los)} teksten)', fout)
# 4
DAG = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag']; MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
fout = []; UIT, UIT2 = 324.52, 335.10
for naam, bladen in (('A', I.KAL['A']), ('B', I.KAL['B']), ('Lina', I.LINA['kal'])):
    for b in bladen:
        d, m = b['d'].split(); dt = datetime.date(b['j'], MND.index(m) + 1, int(d)); fout.append(DAG[dt.weekday()] != b['w'] and f"{naam} {b['d']}: {b['w']} moet {DAG[dt.weekday()]} zijn")
        if 'm' in b: fout.append((dt.year - 2026) * 12 + dt.month - 10 != b['m'] and f"{naam} {b['d']}: maand {b['m']}")
    k = {b['k']: b['d'] for b in bladen if b.get('k')}; ld = dict(I.LD); fout += [ld[x] != y and f'{naam}: laatste dag {x} is {y}' for x, y in k.items()]
euro = lambda n: '€ ' + f'{round(min(n, 4) * UIT + max(0, n - 4) * UIT2):,}'.replace(',', '.')
for b in I.KAL2['A'] + I.KAL2['B'] + [I.NIET_GESTOPT, I.DOORGELOPEN]: fout.append(euro(b['mnd']) != b['bedrag'].replace('\u00a0', ' ') and f"{b.get('d', '')} {b['mnd']} maanden: {b['bedrag']} moet {euro(b['mnd'])} zijn")
for b in I.KAL2['A'] + I.KAL2['B']: m = MND.index(b['d'].split()[1]) + 1; fout.append(bool(b.get('ok')) != (m >= 9 or m < 2) and f"{b['d']}: op tijd klopt niet"); fout.append((m - 9) % 12 != b['mnd'] and f"{b['d']}: {b['mnd']} maanden")
fout += [w['regel'] != ('mbo' if 'mbo' in w['soort'] else 'bach' if 'geen' in w['soort'] else 'fix') and w['naam'] for w in Y['wensen'].values()] + [x['r'] != ('mbo' if 'mbo' in x['s'] else 'bach' if 'geen' in x['s'] else 'fix') and x['n'] for x in Y['levens']]
meld(4, 'weekdagen, bedragen en laatste dagen', fout)
# 5
fout = [d['id'].startswith('feb') and d['d'] for s in 'AB' for d in Y['kal2'][s]]
for p, t in los:
    for m in re.finditer(r'1 februari', t):
        voor = t[max(0, m.start() - 12):m.start()].lower()
        if re.search(r'(stop\w*|per|op|vanaf|uiterlijk) $', voor): fout.append(f'{p}: {t[:90]}')
meld(5, '1 februari is nergens een stopdag', fout)
# 6
fout = [not (s.get('url', '').startswith('https://') and s.get('checked', '') >= '2026-11-01') and k for k, s in L['sources'].items()]; bron = Y['_bron']
for wat, sleutels in (('briefjes', list(Y['briefjes'])), ('klas', [m['titel'] for s in 'AB' for m in Y['klas'][s]])):
    B = bron[wat]
    if isinstance(B, dict): fout += [not any(re.fullmatch(b.replace('*', '.*'), k) for b in B) and f'{wat}: geen bron voor {k}' for k in sleutels]
genoemd = set(re.findall(r'\b(?:ro|sk|km|duo|stb)[A-Z0-9]\w+', json.dumps(bron, ensure_ascii=False))); fout += [g not in L['sources'] and f'onbekende bron {g}' for g in genoemd]
meld(6, f"bronnen ({len(genoemd)} genoemd, {len(L['sources'])} in de les, gecontroleerd {L['checked']})", fout)
# 7
q = lambda s: {v['q'] for m in Y['klas'][s] for v in m['v']}
fout = [set(Y['dromen']['A']) & set(Y['dromen']['B']) and 'dromen', q('A') & q('B') and f"klasjaar: {q('A') & q('B')}", {x['q'] for x in Y['sami']['A']} & {x['q'] for x in Y['sami']['B']} and 'Sami',
        {j({k: v for k, v in x.items() if k != 'id'}) for x in Y['deel3']['A']} & {j({k: v for k, v in x.items() if k != 'id'}) for x in Y['deel3']['B']} and 'deel 3', [b['q'] for b in Y['kal']['A']][1:] == [b['q'] for b in Y['kal']['B']][1:] and 'kalender', [b['id'] for b in Y['kal']['A']] == [b['id'] for b in Y['kal']['B']] and 'kalenderdagen']
meld(7, 'set A en set B verschillen', fout)
# 8
fout = []
for cmd in (['tools/yara/maak.py', '--check'], ['tools/lesfabriek/build_all.py', '--verify', 'route-18-yara']):
    r = subprocess.run([sys.executable] + cmd, cwd=REPO, capture_output=True, text=True); fout.append(r.returncode and ' '.join(cmd) + ': ' + (r.stdout + r.stderr)[-300:])
for f in ('index.html', 'docent-a4.html', 'stemscript.html'): fout.append(re.search('[\u2013\u2014]', re.sub(r'"(sources|check|slip)":.*', '', lees('route-18-yara', f))) and 'gedachtestreepje in ' + f); fout.append('noindex' not in lees('route-18-yara', f) and 'geen noindex in ' + f)
fout += [not os.path.exists(os.path.join(REPO, 'route-18-yara', 'stem', k + '.mp3')) and f'stem {k}.mp3 bestaat niet' for k in Y['stem']['klaar']]
meld(8, 'gemaakte bestanden, streepjes en stemmen', fout)
print('controle:', 'OK' if not mis else f'{len(mis)} FOUT'); sys.exit(1 if mis else 0)
