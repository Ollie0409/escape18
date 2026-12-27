#!/usr/bin/env python3
"""Controle van de inhoud van Zeker weten? (Route 18, concept). Exit 1 bij een fout.

  python3 tools/zeker/controle.py

1. Geen zaak is gelijk aan een vraag van de start- of eindcheck (vorm A en B):
   a. elke zaak heeft een kern (inhoud.json) en die staat niet in VRAAG, de kernen van de checkvragen;
   b. WEG: woorden en gevallen die samen een checkvraag met zijn sleutel vormen, staan in geen enkele zaak;
   c. wie op tijd stopt met een gift, heeft altijd ook een lening (C3 en B3 gaan over alleen een basisbeurs);
   d. geen zaak lijkt in woorden op een checkvraag met sleutel (gewone woorden tellen niet mee, grens 0,34);
   e. checkoverlap.py: geen woordgroep van 5 woorden uit een checkvraag staat ergens in de les.
   Wat wel mag en moet: dezelfde regel (1 april is voor het mbo). De les leert de regel, de check vraagt hem in een ander geval.
2. De checks zijn letter voor letter die van route-18. De slotcode is 4379.
3. Elke zaak en elke bewering noemt een bron die bestaat; elke bron heeft een controledatum en is niet ouder dan de les belooft.
4. Data kloppen: 'nog vier dagen', 'gisteren', '1 mei 2027 is een zaterdag', en de bedragen op het bord.
5. Vorm: geen gedachtestreepjes, geen gokwoorden, geen 'u' tegen leerlingen, ids uniek, precies een goed antwoord per zaak, elke set even lang.
6. Leesdruk: hoogstens 40 woorden per zaak tot de eerste tik, met alle antwoorden erbij.
7. Het oefenen voor het startwoord bevat geen woord over de les of de checks.
"""
import datetime as dt, json, os, re, subprocess, sys, unicodedata

Z = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(Z)); LD = f'{REPO}/tools/lesfabriek/src/lesdata'
lees = lambda p: json.load(open(p, encoding='utf-8'))
I, LES, R18 = lees(f'{Z}/inhoud.json'), lees(f'{LD}/route-18-zeker.json'), lees(f'{LD}/route-18.json')
fouten, gedaan = [], []


def ok(naam, goed, uitleg=''):
    gedaan.append(naam)
    if not goed:
        fouten.append(f'{naam}: {uitleg}')


def norm(t):
    t = unicodedata.normalize('NFD', str(t).lower())
    return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in t if unicodedata.category(c) != 'Mn')).strip()


def zaken(o):
    if isinstance(o, dict):
        if 'kern' in o:
            yield o
        for v in o.values():
            yield from zaken(v)
    elif isinstance(o, list):
        for v in o:
            yield from zaken(v)


def tekst(o):
    """Alle tekst die een leerling ziet, zonder ids en bronnen."""
    if isinstance(o, dict):
        return ' . '.join(tekst(v) for k, v in o.items() if k not in ('id', 'bron', 'kern', 'soort', 'van', 'aan', 'k', 'goed_', 'tweeling', 'tweelingen', 'terug') and not k.startswith('_'))
    if isinstance(o, list):
        return ' . '.join(tekst(v) for v in o)
    return o if isinstance(o, str) else ''


# ---------- 1. geen zaak gelijk aan een checkvraag ----------
# De kern van elke checkvraag: wat er gevraagd wordt, bij welk geval.
VRAAG = {'C1': 'diploma:vwo-waarheen', 'C2': 'datum:fixus-tot-wanneer', 'C3': 'stoppen:alleen-beurs-op-tijd', 'C4': 'kijken:veel-opleidingen-en-sfeer', 'XA': 'zorg:premie-18',
         'B1': 'diploma:mbo4-waarheen', 'B2': 'datum:mbo-tot-wanneer', 'B3': 'stoppen:alleen-beurs-op-tijd', 'B4': 'kijken:les-voor-bezoekers', 'XB': 'zorg:premie-18'}
WEG = [('C1', r'\bvwo\b[^.]*\b(ook|gewoon|mag|mogen)\b[^.]*\b(mbo|hbo)\b'), ('C1', r'\b(mbo|hbo)\b[^.]*\bmogen ook\b'), ('C2', r'geneeskunde'), ('B1', r'mbo 4[^.]*(verder|terug)[^.]*\bmbo\b'),
       ('C4', r'sfeer'), ('B4', r'speciaal voor|voor bezoekers'), ('XA/XB', r'zorgverzeker|zorgpremie|premie'), ('oude slice', r'\b(kevin|thomas|amira)\b')]
GEWOON = set('de het een en of je jij jullie is in op te van voor met dat die er naar wat ik nu dan niet nog wel aan als per tot om bij kan mag maar ook ja nee moet hoe wie zijn heeft hebt haar zijn ze hij zo'.split())
woorden = lambda t: {w for w in norm(t).split() if w not in GEWOON}
Z_ALLE = [(s, z) for s in 'AB' for z in zaken(I['sets'][s])]
CHECK = {q['id']: q for f in 'AB' for q in R18['check'][f]}
ok('kern van elke checkvraag bekend', set(CHECK) == set(VRAAG), set(CHECK) ^ set(VRAAG))
hoogst = (0, '', '')
for s, z in Z_ALLE:
    ok(f"kern {z['id']}", z['kern'] not in VRAAG.values(), f"{z['kern']} is de kern van een checkvraag")
    kandidaten = [z] + [x for k in z.get('kaarten', []) for x in (k, k.get('terug')) if x]
    for k in kandidaten:
        goed = ' '.join(o['t'] for o in k.get('opties', []) if o.get('goed')); w = woorden(' '.join([k.get('sit', ''), k.get('app', ''), k.get('t', ''), k.get('vraag', ''), goed]))
        for i, q in CHECK.items():
            v = woorden(q['prompt'] + ' ' + next(o[1] for o in q['options'] if o[0] == q['correct'])); maat = len(w & v) / max(1, len(w | v))
            hoogst = max(hoogst, (maat, k.get('id', z['id']) + ' in ' + z['id'], i)); ok(f"gelijkenis {z['id']} {i}", maat < .34, f"{k.get('id')} lijkt {maat:.2f} op {i}")
beweringen = [x['t'] + '. ' + x['w'] for x in I['feed']]
for s, z in Z_ALLE:
    beweringen.append(tekst(z)); beweringen += [tekst(k) + ' . ' + tekst(k.get('terug', {})) for k in z.get('kaarten', [])]
for i, patroon in WEG:
    raak = [b[:90] for b in beweringen if re.search(patroon, b.lower())]
    ok(f'weg {i} {patroon[:20]}', not raak, raak[:2])
for s in 'AB':
    for z in I['sets'][s]['r3']:
        for k in [x for k in z.get('kaarten', []) for x in (k, k['terug'])]:
            if k.get('a') == 'klopt':
                ok(f"lening bij {z['id']} {k['id']}", re.search(r'leende|lening', k['t']), 'op tijd gestopt met alleen een beurs is C3 en B3')
r = subprocess.run([sys.executable, f'{REPO}/tools/lesfabriek/checkoverlap.py', f'{LD}/route-18-zeker.json', '--quiet'], capture_output=True, text=True)
ok('checkoverlap', r.returncode == 0, r.stdout[-400:] + r.stderr[-200:])

# ---------- 2. checks en slotcode ----------
ok('checks gelijk aan route-18', json.dumps(LES['check'], ensure_ascii=False) == json.dumps(R18['check'], ensure_ascii=False), 'de start- of eindcheck verschilt')
ok('slotcode', ''.join(next(k['digit'] for k in LES['rooms'] if k['id'] == i) for i in LES['kast']['order']) == '4379', 'niet 4379')
for s in 'AB':
    ok(f'lesdata bijgewerkt, set {s}', LES['zeker']['sets'][s] == I['sets'][s], 'draai tools/zeker/maak.py')

# ---------- 3. bronnen ----------
B = LES['sources']
for s, z in Z_ALLE:
    ok(f"bron {z['id']}", z.get('bron') and all(b in B for b in z['bron']), z.get('bron'))
for x in I['feed']:
    ok(f"bron feed {x['t'][:25]}", x.get('bron') and all(b in B for b in x['bron']), x.get('bron'))
for k, b in B.items():
    ok(f'bron {k}', b['url'].startswith('https://') and dt.date.fromisoformat(b['checked']) <= dt.date(2026, 12, 26), b)
ok('controledatum', LES['checked'] == lees(f'{LD}/route-18-cycli.json')['checked'], 'anders dan versie 1.3b')

# ---------- 4. data en bedragen ----------
MND = {m: i + 1 for i, m in enumerate('januari februari maart april mei juni juli augustus september oktober november december'.split())}
LAATST = {'fixus': dt.date(2027, 1, 15), 'mbo': dt.date(2027, 4, 1), 'bachelor': dt.date(2027, 5, 1)}
dag = lambda t: (lambda m: dt.date(2026 if MND[m[2]] > 8 else 2027, MND[m[2]], int(m[1])))(re.match(r'(\d+) (\w+)', t))
SPREEK = {'nog vier dagen': 4, 'nog drie dagen': 3, 'gisteren was de laatste dag': -1, 'twee dagen te laat': -2, 'nog een week': 7}
for s, z in Z_ALLE:
    goed = next((o['t'] for o in z.get('opties', []) if o.get('goed')), '')
    for t, n in SPREEK.items():
        if t in goed:
            soort = 'fixus' if 'fixus' in z['kern'] else 'mbo' if 'mbo' in z['kern'] else 'bachelor'
            ok(f"dagen {z['id']}", (LAATST[soort] - dag(z['sit'])).days == n, f"{z['sit']} tot {LAATST[soort]} is niet {n}")
    if z['kern'].endswith('-te-laat') and z['kern'].startswith('datum'):
        soort = 'fixus' if 'fixus' in z['kern'] else 'mbo' if 'mbo' in z['kern'] else 'bachelor'
        ok(f"te laat {z['id']}", dag(z['sit']) > LAATST[soort], z['sit'])
    if z['kern'] == 'datum:bachelor-op-tijd':
        ok(f"op tijd {z['id']}", dag(z['sit']) <= LAATST['bachelor'], z['sit'])
    for k in [x for k in z.get('kaarten', []) for x in (k, k.get('terug', {}))]:
        m = re.search(r'(?:stop|gestopt) per (\d+ \w+)', k.get('t', ''))
        if m and k.get('a') in ('laat', 'klopt', 'weer'):
            ok(f"stoppen {z['id']} {k['id']}", (dag(m[1]) >= dt.date(2027, 2, 1)) == (k['a'] == 'laat'), k['t'])
    if 'zaterdag' in z.get('sit', ''):
        ok(f"weekdag {z['id']}", dag(z['sit']).weekday() == 5, z['sit'])
D = I['dagen']
ok('de drie dagen', [D[k]['md'] for k in ('jan', 'apr', 'mei')] == [[1, 15], [4, 1], [5, 1]], D)
P, m26, m27 = I['sets'], I['bedragen']['maand2026'], I['bedragen']['maand2027']
ok('bedrag set A', P['A']['bord']['open']['bedrag'] == round(4 * m26 + 6 * m27), P['A']['bord']['open']['bedrag'])
ok('bedrag set B', P['B']['bord']['open']['bedrag'] == round(4 * m26 + 2 * m27), P['B']['bord']['open']['bedrag'])

# ---------- 5. vorm ----------
rauw = ''
for p in [f'{Z}/inhoud.json', f'{Z}/docent-a4.tpl', f'{Z}/maak.py', f'{Z}/README.md'] + [f'{Z}/src/{f}' for f in sorted(os.listdir(f'{Z}/src'))] + [f'{REPO}/route-18-zeker/{f}' for f in ('docent-a4.html', 'stemmen.html')]:
    if os.path.exists(p):
        t = open(p, encoding='utf-8').read(); rauw += t
        ok(f'geen gedachtestreepje in {os.path.basename(p)}', not re.search('[\u2013\u2014]', t), [t[max(0, m.start() - 20):m.end() + 20] for m in re.finditer('[\u2013\u2014]', t)][:2])
zien = tekst({k: v for k, v in I.items() if k not in ('_note', 'stemmen')})
ok('geen gokwoorden', not re.search(r'\b(gok|gokken|inzet|inzetten|wedden|weddenschap|jackpot|casino|punten verdien|scorebord|ranglijst)\b', zien.lower()), re.findall(r'.{20}\b(?:gok|gokken|inzet|inzetten|wedden|jackpot|casino)\b.{10}', zien.lower())[:3])
zonder = re.sub(r"'u bent te laat'", '', zien)  # wat een school zegt, in een bericht van Sam
ok("geen 'u' tegen leerlingen", not re.search(r'\b(u|uw)\b', zonder), re.findall(r'.{20}\b(?:u|uw)\b.{10}', zonder)[:3])
ids = [z['id'] for _, z in Z_ALLE]
ok('ids uniek', len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1])
for s, z in Z_ALLE:
    ok(f"set in id {z['id']}", z['id'].startswith(s.lower()), s)
    if z.get('opties'):
        g = [o for o in z['opties'] if o.get('goed')]; ok(f"een goed antwoord {z['id']}", len(g) == 1, len(g))
        ok(f"uitleg bij elk fout antwoord {z['id']}", all(o.get('goed') or o.get('waarom') for o in z['opties']), z['id'])
        lang = max(z['opties'], key=lambda o: len(o['t'])); z['_lang'] = bool(lang.get('goed'))
met = [z for _, z in Z_ALLE if '_lang' in z]
ok('het goede antwoord is niet steeds het langste', sum(z['_lang'] for z in met) / len(met) <= .4, f"{sum(z['_lang'] for z in met)} van {len(met)}")
ok('sets even lang', [len(P['A'][r]) for r in ('r1', 'r2', 'r3', 'extra')] == [len(P['B'][r]) for r in ('r1', 'r2', 'r3', 'extra')], 'verschil')
klopt = [sum(bool(x['klopt']) for x in P[s]['drie']) for s in 'AB']
ok('sets verschillen in hoeveel er kloppen', klopt[0] != klopt[1], klopt)
ja = [x['ja'] for x in I['feed']]
ok('feed in balans', .35 <= sum(ja) / len(ja) <= .65, f'{sum(ja)} van {len(ja)} klopt')

# ---------- 6. leesdruk: hoogstens 40 woorden tot de eerste tik, met alle antwoorden erbij ----------
W = lambda t: len([w for w in str(t).split() if re.search(r'\w', w)])
PUNT = sum(W(p[1]) for p in I['puntkeuzes'])


def zicht(z):
    k = [x for q in z.get('kaarten', []) for x in (q, q.get('terug')) if x]; b = W(z['sit'])
    if z['soort'] == 'antwoord':
        return b + W(z['app']) + W(z['vraag']) + sum(W(o['t']) for o in z['opties'])
    if z['soort'] == 'fix':
        gat = [x for x in z['delen'] if not isinstance(x, str)]
        return b + W(z['app']) + W(z['taak']) + sum(W(x) for x in z['delen'] if isinstance(x, str)) + max(sum(W(o[1]) for o in x['o']) for x in gat)
    if z['soort'] == 'bron':
        return b + sum(W(q['t']) + 1 for q in z['keten'])
    if z['soort'] == 'mail':
        return b + W(z['taak']) + W(z['stempel']) + sum(W(r['t']) for r in z['regels'])
    if z['soort'] == 'vier':
        return b + sum(W(q['t']) for q in k) + 6  # de drie dagen
    return b + max(W(q['t']) for q in k) + (3 + PUNT if z['soort'] == 'punt' else 8)  # 8: vier knoppen van twee woorden


LANG = {z['id']: zicht(z) for _, z in Z_ALLE}
for i, n in LANG.items():
    ok(f'hoogstens 40 woorden {i}', n <= 40, n)

# ---------- 7. oefenen voor het startwoord: niets uit de les en niets uit de checks ----------
OEF = I['oefenen']; oef = ' '.join(tekst(b) + ' ' + b['kop'] for b in OEF['bronnen']).lower()
ok('oefenen zonder lesinhoud', not re.search(r'\b(mbo|hbo|uni|universiteit|studie\w*|studeren|student\w*|opleiding\w*|diploma|examen|havo|vwo|vmbo|duo|beurs|lening|gift|schuld|aanmeld\w*|studielink|fixus|open dag|meeloop\w*|proefstud\w*|premie|verzeker\w*|zorg\w*|18|januari|februari|april|mei)\b', oef), re.findall(r'.{15}\b(?:mbo|hbo|uni|studie\w*|diploma|duo|beurs|18|april|mei)\b.{10}', oef)[:3])
bs = [x for b in OEF['bronnen'] for x in b['berichten']]
ok('oefenen in balans', len(bs) >= 24 and .4 <= sum(x['ja'] for x in bs) / len(bs) <= .6, f"{sum(x['ja'] for x in bs)} van {len(bs)}")
ok('oefenen: elke bron een uitleg', all(x.get('w') for x in bs) and all(len(b['regels']) >= 3 for b in OEF['bronnen']), '')
R = {b['id']: b['regels'] for b in OEF['bronnen']}
PR = {m[1]: float(m[2].replace(',', '.')) for m in (re.match(r'(\w+) (\d+,\d+)$', r) for r in R['o2']) if m}
ok('oefenen: tussenuren, prijzen en stemmen kloppen', sum('vrij' in r for r in R['o1']) == 2 and PR['tosti'] + PR['thee'] == 4 and 2 * PR['broodje'] == 5 and min(PR, key=PR.get) == 'thee' and PR['broodje'] < PR['tosti'] and sum(int(re.search(r'\d+', r)[0]) for r in R['o4']) == 25, R)

print(f'{len(gedaan)} controles, {len(fouten)} fouten. Grootste gelijkenis met een checkvraag: {hoogst[0]:.2f} ({hoogst[1]} en {hoogst[2]}). Langste zaak: {max(LANG.values())} woorden, gemiddeld {sum(LANG.values()) / len(LANG):.0f}.')
for f in fouten:
    print('FOUT', f)
sys.exit(1 if fouten else 0)
