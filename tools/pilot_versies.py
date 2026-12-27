#!/usr/bin/env python3
"""Pilot: vormen van Route 18 naast elkaar, per klas en per vorm, met beslisregels die vooraf vastliggen (26 december 2026).

  python3 tools/pilot_versies.py events.csv --register register.csv --stembriefjes stembriefjes.csv

Drukt alles af op het scherm. Schrijft geen bestand en verstuurt niets. Uitleg en regels: docs/pilot-vergelijking.md.

  events.csv         export van de tab events, zoals voor tools/e18_analyse.py (die leest hem ook hier in; daar verandert niets aan).
  --register         een regel per klas: klascode,week,docent,volgorde,versie,leerlingen,handen[,keuze][,vast]
                     docent = een letter; volgorde = de hoeveelste les van die docent in die week; handen = handen bij "mijn stap heeft een dag";
                     keuze = de vorm die deze docent aan alle groepen zou geven, of "geen" (een keer per docent is genoeg);
                     vast = tweetallen die de docent langer dan 2 minuten zag vastzitten.
  --stembriefjes     een regel per briefje: klascode,letter,v1,v2,v3,v4,v5,v6 (woorden van het briefje, of het nummer van het hokje).
Elk bestand mag ontbreken: dan staat er wat er niet gemeten is. Een register met een kolom voor een school of een naam wordt geweigerd.
In het verslag staan geen klascodes: B3 is de derde les van docent B. Alleen de standaardbibliotheek (getest met Python 3.11 tot en met 3.13).
"""
import argparse, csv, itertools, math, os, random, re, sys
from collections import Counter, defaultdict
from datetime import timedelta
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e18_analyse as E  # noqa: E402

# ---------- de vormen: naam in het verslag, patroon in de kolom version van de events, andere namen in het register ----------
VERSIES = [  # een versie die nergens past heet onbekend, met een waarschuwing; hij valt nooit onder een andere vorm
    ('v1.0', r'^route-18-v1\.0-', ['1.0']),
    ('v1.1', r'^route-18-v1\.1-', ['1.1', 'reserve']),
    ('v1.2', r'^route-18-v1\.2-', ['1.2', 'route 18 v1.2']),
    ('v1.3', r'^route-18-v1\.3-', ['1.3', 'eigen tempo']),
    ('Gok kijk doe', r'cycli-1\.2-', ['v1.3b', '1.3b', 'gok', 'cycli', 'gok, kijk, doe']),
    ('Bram', r'bram-', ['route-18-bram']),
    ('Zeker weten', r'zeker-', ['zeker', 'route-18-zeker', 'zeker weten?']),
    ('Yara', r'yara-', ['route-18-yara']),
]
LETTER = re.compile(r'-([ab])$')                       # het laatste stuk van de versie: per tweetal geloot
LETTERS = {'Gok kijk doe': ('opent in Kort', 'opent in Gewoon')}

# ---------- de grenzen, vastgelegd op 26 december 2026, voor de eerste les met twee vormen ----------
G_PLEZIER, G_EIND = 0.4, 0.20                          # plezier in punten; eindcheck: deel van de tweetallen met 3 of 4 goed
G_UIT, G_BEIDE, G_GROEP = 0.30, 0.90, 0.50             # niet af; beide checks; een les is gestopt als minder dan de helft de eindcheck haalt
GAT, VAST, G_VAST = 60, 120, 1 / 20                    # seconden zonder bericht binnen een opdracht; deel van de tweetallen dat langer dan VAST mag vastzitten
MIN_VORM, MIN_VERDELINGEN = 2, 10                      # klassen per vorm; manieren om de klassen te verdelen (3 tegen 2 geeft er 10)
MIN_PAREN, MIN_BRIEFJES = 3, 8                         # zoveel antwoorden heeft een klas nodig voor een cijfer
L_KLASSEN, L_PER_LETTER, L_DEEL = 5, 2, 2 / 3          # letters: klassen, tweetallen per letter, deel van de klassen dezelfde kant op
L_GRENS = {'missie': 0.5, 'plezier': 0.4, 'eind3': 0.15}
EXACT, TREK, ZAAD = 50000, 5000, 20261226

MATEN = [  # sleutel, naam, cijfers achter de komma, als procent
    ('plezier', 'plezier (1 tot 5)', 1, False), ('geleerd', 'geleerd (1 tot 5)', 1, False), ('eind', 'eindcheck goed (0 tot 4)', 1, False),
    ('eind3', 'eindcheck 3 of 4 goed', 0, True), ('winst', 'winst sinds de startcheck', 1, False), ('zekerfout', 'heel zeker en fout, eind', 0, True),
    ('eerste', 'in een keer goed', 0, True), ('minuten', 'minuten tot de eindcheck', 1, False), ('uit', 'niet af', 0, True),
    ('gaten', 'gaten boven 60 s, per tweetal', 1, False), ('missie', 'minuten per opdracht', 2, False)]
BRIEF = {  # vraag -> hokjes op volgorde van het briefje
    'v1': ['1', '2', '3', '4', '5'], 'v2': ['ja', 'maakt me niet uit', 'nee'], 'v3': ['te makkelijk', 'precies goed', 'te moeilijk'],
    'v4': ['te weinig', 'precies goed', 'te veel'], 'v5': ['uitleg', 'opdrachten', 'eindspel', 'mijn eigen stap', 'geen'], 'v6': ['a', 'b', 'geen letter']}


class Geweigerd(Exception):
    pass


# ---------- klein gereedschap ----------
def getal(x, d=1, proc=False, plus=False):
    if x is None:
        return '-'
    x = round(100 * x if proc else x, d) + 0.0  # + 0.0: nooit "-0,0"
    s = f'{x:{"+" if plus else ""}.{d}f}'.replace('.', ',')
    return s + ('%' if proc and not plus else ' pp' if proc else '')


def gem(xs):
    return E.gem(list(xs))


def heel(v):
    return int(v) if re.fullmatch(r'\s*\d{1,3}\s*', str(v or '')) else None


def lijst(xs):
    xs = list(xs)
    return ' en '.join([', '.join(xs[:-1]), xs[-1]]) if len(xs) > 1 else ''.join(xs)


def tabel(kop, rijen):
    b = [max(len(str(r[i])) for r in [kop] + rijen) for i in range(len(kop))]
    return ['  '.join(str(c).ljust(b[i]) if i == 0 else str(c).rjust(b[i]) for i, c in enumerate(r)).rstrip() for r in [kop] + rijen]


# ---------- inlezen ----------
def versie_van(v):
    return next((n for n, p, _ in VERSIES if re.search(p, v or '')), None)


def versie_uit_register(v):
    v = (v or '').strip()
    return versie_van(v) or next((n for n, _, a in VERSIES if v.lower() in [n.lower()] + a), None)


def lees_tabel(pad, wat, log):
    """Rows of a small csv as dicts (comma or semicolon); None when the file is not there."""
    if not pad:
        log.append(f'Geen {wat} meegegeven.'); return None
    if not os.path.isfile(pad):
        log.append(f'Het {wat} is niet gevonden. Verder zonder.'); return None
    with open(pad, newline='', encoding='utf-8-sig') as f:
        tekst = f.read()
    kop = tekst.split('\n', 1)[0]
    lezer = csv.DictReader(tekst.splitlines(), delimiter=';' if kop.count(';') > kop.count(',') else ',')
    fout = [k.strip() for k in lezer.fieldnames or [] if re.search(r'school|naam|mail|telefoon|leerling$|leerlingnummer', (k or '').strip().lower())]
    if fout:
        raise Geweigerd(f'Het {wat} heeft een kolom die daar niet hoort ({", ".join(fout)}). Haal die weg: geen scholen, geen namen.')
    rijen = [{k.strip().lower(): (v or '').strip() for k, v in r.items() if k and not isinstance(v, list)} for r in lezer]
    return [r for r in rijen if any(r.values())]


def lees_register(pad, log):
    uit = []
    for i, r in enumerate(lees_tabel(pad, 'register', log) or [], 2):
        d = r.get('docent', '').upper()
        if d and not re.fullmatch(r'[A-Z]', d):
            raise Geweigerd(f'Regel {i} van het register: in de kolom docent hoort een letter, geen naam.')
        v, k = r.get('versie', ''), r.get('keuze', '')
        rij = {'code': (r.get('klascode') or r.get('klas') or '').upper(), 'docent': d or None, 'week': heel(re.sub(r'.*\D', '', r.get('week', ''))),
               'volgorde': heel(r.get('volgorde')), 'versie': versie_uit_register(v), 'leerlingen': heel(r.get('leerlingen')), 'handen': heel(r.get('handen')),
               'keuze': 'geen' if k.lower() in ('geen', 'geen voorkeur') else versie_uit_register(k), 'vast': heel(r.get('vast')), 'regel': i}
        if v and not rij['versie']:
            log.append(f'Regel {i} van het register: de vorm staat niet in de tabel VERSIES boven in het script.')
        if k and not rij['keuze']:
            log.append(f'Regel {i} van het register: de keuze van de docent is geen bekende vorm en telt niet mee.')
        uit.append(rij)
    return uit


def hokje(vraag, v):
    v = (v or '').strip().lower()
    H = BRIEF[vraag]
    if v in H:
        return v
    if vraag != 'v1' and v.isdigit() and 1 <= int(v) <= len(H):
        return H[int(v) - 1]
    return next((h for h in H if len(v) >= 4 and h.startswith(v)), None)


def lees_briefjes(pad, log):
    uit, slecht = [], 0
    for r in lees_tabel(pad, 'stembriefjesbestand', log) or []:
        b = {q: hokje(q, r.get(q)) for q in BRIEF}
        slecht += sum(bool(r.get(q)) and not b[q] for q in BRIEF)
        l1, l2 = (x if x in ('a', 'b') else None for x in (r.get('letter', '').lower(), b['v6']))
        uit.append({**b, 'code': (r.get('klascode') or r.get('klas') or '').upper(), 'letter': (l1 or l2) if not (l1 and l2 and l1 != l2) else None})
    if slecht:
        log.append(f'Stembriefjes: {slecht} antwoorden niet herkend en niet meegeteld.')
    return uit


def maand_eerst(pad, van, tot):
    """The Sheet exports 1/6/2027 for 6 January. Take the reading that puts most dates in the period."""
    with open(pad, newline='', encoding='utf-8-sig') as f:
        W = [r[0].strip() for r in csv.reader(f) if r and re.match(r'\d{1,2}/\d{1,2}/\d{4}', r[0].strip())]
    if not W:
        return False
    tel = lambda us: sum(1 for w in W for t in [E.lees_datum(w, us)] if t and (not van or t >= van) and (not tot or t <= tot))
    return tel(True) >= tel(False)


def lees_events(a, log):
    if not a.events or not os.path.isfile(a.events):
        log.append('Geen events gevonden: plezier, checks en tijden zijn niet gemeten.'); return []
    van = E.lees_datum(a.van); tot = E.lees_datum(a.tot + ' 23:59:59') if a.tot else None
    us = a.us or maand_eerst(a.events, van, tot or (van + timedelta(days=120) if van else None))
    if us:
        log.append('Datums gelezen als maand/dag/jaar.')
    ev = E.lees_events(a.events, us, van, tot, {c.strip().upper() for c in a.testcodes.split(',') if c.strip()}, log)
    return [e for e in ev if e['slug'].startswith('route-18') and e['type'] in E.PUPIL and e['cls'] != 'GEEN']


# ---------- per tweetal ----------
def lesvragen(d):
    return [i for i in d.get('items') or [] if not i.get('ctl') and not str(i.get('q', '')).startswith('X')]


def goed_van(d):
    it = lesvragen(d)
    return (sum(bool(i.get('right')) for i in it), len(it)) if it else (d.get('score') or 0, d.get('max') or 4)


def tweetallen(ev, log=None):
    """One row per pair (session) that started. Times only when the export has a clock time."""
    S, tijd = defaultdict(list), defaultdict(set)
    for e in ev:
        S[(e['cls'], e['session'])].append(e); tijd[e['cls']].add(e['t'])
    klok = {c: len(T) > len({t.date() for t in T}) for c, T in tijd.items()}
    if log is not None and klok and not all(klok.values()):
        log.append('De kolom received heeft geen tijd, alleen een datum. Gaten zijn dan niet te meten, en minuten komen uit de klok van de les zelf. '
                   'Zet de kolom in de Sheet op Datum en tijd en exporteer opnieuw.')
    uit, onbekend = [], Counter()
    for (cls, _), L in S.items():
        chk, fb, ant, kamer, loten, einde = {}, None, [], [], [], None
        for e in L:
            d = e['data']
            if e['type'] == 'check' and d.get('phase') in ('start', 'end'):
                chk.setdefault(d['phase'], e)
            elif e['type'] == 'pupil_feedback':
                fb = fb or d
            elif e['type'] == 'answer':
                ant.append(d)
            elif e['type'] == 'room' and isinstance(d.get('sec'), (int, float)):
                kamer.append(d['sec'] / 60)
            elif e['type'] == 'lock':
                loten.append(d.get('opened') is True)
            elif e['type'] == 'end' and isinstance(d.get('sec'), (int, float)):
                einde = d['sec'] / 60
        if 'start' not in chk and not any(e['type'] == 'start' for e in L):
            continue
        ruw = Counter(e['version'] for e in L).most_common(1)[0][0]; v = versie_van(ruw)
        if not v:
            onbekend[ruw] += 1
        m = LETTER.search(ruw)
        p = {'cls': cls, 'versie': v, 'letter': m.group(1) if m else None, 't': L[0]['t'], 'klok': klok[cls], 'beide': 'start' in chk and 'end' in chk,
             'eindcheck': 'end' in chk, 'plezier': (fb or {}).get('fun'), 'geleerd': (fb or {}).get('learned'), 'uit': not (any(loten) and 'end' in chk),
             'eerste': gem(bool(x.get('first')) for x in ant), 'missie': gem(kamer)}
        if p['eindcheck']:
            d = chk['end']['data']; g, n = goed_van(d); it = lesvragen(d)
            p['eind'], p['eind3'] = g, g >= E.drempel3(n)
            if any(i.get('conf') for i in it):
                p['zekerfout'] = sum(i.get('conf') == 3 and not i.get('right') for i in it) / len(it)
            if p['beide']:
                p['winst'] = g - goed_van(chk['start']['data'])[0]
                p['minuten'] = (chk['end']['t'] - chk['start']['t']).total_seconds() / 60 if klok[cls] else einde
        if ant and klok[cls]:
            stil, vorig = [], None
            for e in L:  # tijd tussen twee berichten van dezelfde opdracht, min de tijd op de vraag zelf
                if e['type'] in ('answer', 'room'):
                    if vorig and vorig['data'].get('room') == e['data'].get('room'):
                        stil.append((e['t'] - vorig['t']).total_seconds() - (e['data'].get('sec') or 0 if e['type'] == 'answer' else 0))
                    vorig = e
                else:
                    vorig = None
            p['gaten'], p['vast'] = sum(s > GAT for s in stil), any(s > VAST for s in stil)
        uit.append(p)
    if log is not None:
        for v, n in onbekend.items():
            log.append(f'Onbekende versie "{v}" ({n} tweetallen). Zet hem in de tabel VERSIES boven in het script.')
    return uit


# ---------- per klas ----------
LEEG = dict.fromkeys(['docent', 'week', 'volgorde', 'versie', 'leerlingen', 'handen', 'keuze', 'vast', 'regel'])


def groepen(L):
    """Splits the pairs under one code into groups: 45 minutes without a start or, without clock times, another day."""
    G = []
    for p in sorted(L, key=lambda p: p['t']):
        q = G[-1][-1] if G else None
        if q and (p['t'] - q['t'] <= timedelta(minutes=45) if p['klok'] else p['t'].date() == q['t'].date()):
            G[-1].append(p)
        else:
            G.append([p])
    return G


def klassen(P, reg, briefjes, log):
    """Classes in order of teacher, week and lesson. The version comes from the events; the register fills in the rest."""
    per, B, rij, K = defaultdict(list), defaultdict(list), defaultdict(list), []
    for p in P:
        per[p['cls']].append(p)
    for b in briefjes:
        B[b['code']].append(b)
    for r in reg + [{**LEEG, 'code': c} for c in sorted(set(per) | set(B)) if c not in {r['code'] for r in reg}]:
        rij[r['code'] or id(r)].append(r)
    for code, R in rij.items():
        R.sort(key=lambda r: (r['week'] or 0, r['volgorde'] or 0)); G = groepen(per.get(code, []))
        echt = [g for g in G if len(g) >= MIN_PAREN] or G[:1]; los = sum(map(len, G)) - sum(map(len, echt))
        dubbel = len(R) > 1 or len(echt) > 1; past = len(echt) == len(R)
        if not past and echt:
            echt = [sum(echt, [])]
        for i, r in enumerate(R):  # een klascode voor twee groepen: splitsen als register en tijden bij elkaar passen, anders telt de klas niet mee
            L = echt[i] if i < len(echt) else []
            k = {**r, 'paren': [], 'brief': B.get(code, []) if i == 0 and not (dubbel and past) else [], 'regver': r['versie'], 'ev': bool(L), 'los': los if i == 0 else 0,
                 'weg': 'twee groepen onder een klascode' if dubbel and not past else None, 'split': dubbel and past}
            if L:
                v, n = Counter(p['versie'] for p in L).most_common(1)[0]
                k['weg'] = k['weg'] or ('twee vormen door elkaar' if n < 0.8 * len(L) else None if v else 'een versie die niet in de tabel staat')
                k['versie'], k['paren'] = v, [p for p in L if p['versie'] == v]; k['los'] += len(L) - n
            K.append(k)
    K.sort(key=lambda k: (k['docent'] or 'ZZ', k['week'] or 0, k['volgorde'] or 0, k['paren'][0]['t'].isoformat() if k['paren'] else ''))
    naam, los = Counter((k['docent'], k['volgorde']) for k in K), 0
    for k in K:
        if k['docent'] and k['volgorde']:
            k['label'] = f"{k['docent']}{k['volgorde']}" + (f"w{k['week']}" if naam[(k['docent'], k['volgorde'])] > 1 and k['week'] else '')
        else:
            los += 1; k['label'] = f"{k['docent'] or ''}?{los}"
        if k['weg']:
            log.append(f"{k['label']}: {k['weg']}. Deze klas telt niet mee in een vergelijking.")
        if k['split']:
            log.append(f"{k['label']}: een klascode voor twee groepen, gesplitst op tijd. Stembriefjes met die code tellen niet mee.")
        if k['ev'] and k['regver'] and k['versie'] and k['versie'] != k['regver']:
            log.append(f"{k['label']}: het register noemt {k['regver']}, de laptops speelden {k['versie']}. De laptops tellen.")
        if k['los']:
            log.append(f"{k['label']}: {k['los']} tweetallen speelden op een ander moment of in een andere vorm en tellen niet mee.")
        if k['regel'] is None and reg:
            log.append(f"{k['label']}: de klascode staat niet in het register, dus geen docent en geen vergelijking.")
        if k['regel'] and not k['ev']:
            log.append(f"{k['label']} (regel {k['regel']} van het register): geen gegevens uit de les.")
        if k['leerlingen'] and k['paren'] and 2 * len(k['paren']) < 0.7 * k['leerlingen']:
            log.append(f"{k['label']}: {len(k['paren'])} tweetallen gezien bij {k['leerlingen']} leerlingen. Een deel van de klas ontbreekt.")
    return K


def waarde(k, maat):
    """Value of one class; None below 3 pairs with an answer (or 8 slips)."""
    if maat == 'handen':
        return k['handen'] / k['leerlingen'] if k['handen'] is not None and k['leerlingen'] else None
    if maat.startswith('brief:'):
        _, q, h = maat.split(':'); X = [b[q] for b in k['brief'] if b[q]]
        return None if len(X) < MIN_BRIEFJES else gem(int(x) for x in X) if q == 'v1' else sum(x == h for x in X) / len(X)
    X = [p[maat] for p in k['paren'] if p.get(maat) is not None]
    return sum(X) / len(X) if len(X) >= MIN_PAREN else None


# ---------- vergelijken: klassen (of tweetallen binnen een klas) husselen ----------
def vergelijk(lagen, trek=TREK):
    """lagen: per stratum (values of X, values of Y). Shuffles X and Y inside each stratum: all divisions when there are at most EXACT, else trek draws.
    d = weighted gap X min Y; p two-sided; lo and hi: every shift that the shuffle test does not reject, exact with coverage dek."""
    L = [(list(x), list(y)) for x, y in lagen if x and y]
    if not L:
        return None
    W = [len(x) * len(y) / (len(x) + len(y)) for x, y in L]; W = [w / sum(W) for w in W]
    n = math.prod(math.comb(len(x) + len(y), len(x)) for x, y in L); d = sum(w * (gem(x) - gem(y)) for w, (x, y) in zip(W, L))

    def laag(w, x, y, kies):  # gap and share of the shift that stays, for one division
        z = x + y; a, b = len(x), len(y); s = sum(z[i] for i in kies); eigen = sum(i < a for i in kies)
        return w * (s / a - (sum(z) - s) / b), w * (eigen / a - (a - eigen) / b)
    if n <= EXACT:
        opties = [[laag(w, x, y, c) for c in itertools.combinations(range(len(x) + len(y)), len(x))] for w, (x, y) in zip(W, L)]
        alle = [tuple(map(sum, zip(*c))) for c in itertools.product(*opties)]; N = n
    else:
        rng = random.Random(ZAAD); N = trek + 1
        alle = [(d, 1.0)] + [tuple(map(sum, zip(*[laag(w, x, y, rng.sample(range(len(x) + len(y)), len(x))) for w, (x, y) in zip(W, L)]))) for _ in range(trek)]
    p = min(1, 2 * min(sum(t >= d - 1e-9 for t, _ in alle), sum(t <= d + 1e-9 for t, _ in alle)) / N)  # twice the smaller tail, so it agrees with the interval
    schuif = sorted((d - t) / (1 - c) for t, c in alle if c < 1 - 1e-9); k = max(1, int(0.05 * N))
    ok = N >= 4 and len(schuif) >= 2 * k
    return {'d': d, 'p': p, 'n': n, 'exact': n <= EXACT, 'lo': schuif[k - 1] if ok else None, 'hi': schuif[-k] if ok else None, 'dek': 1 - 2 * k / N if ok else None}


def regel_plezier(lagen):
    """+1: X wins (gap of at least the limit, and with every teacher every class of X above every class of Y); -1: Y wins; 0: neither."""
    d = vergelijk_gap(lagen)
    if d >= G_PLEZIER - 1e-9 and all(min(x) > max(y) for x, y in lagen):
        return 1
    return -1 if -d >= G_PLEZIER - 1e-9 and all(min(y) > max(x) for x, y in lagen) else 0


def vergelijk_gap(lagen):
    W = [len(x) * len(y) / (len(x) + len(y)) for x, y in lagen]
    return sum(w * (gem(x) - gem(y)) for w, (x, y) in zip(W, lagen)) / sum(W)


def regel_letter(lagen, grens):
    """Within classes: +1 when a is higher by at least the limit and two thirds of the classes point the same way; -1 for b."""
    if not lagen:
        return 0
    d, nodig = vergelijk_gap(lagen), math.ceil(L_DEEL * len(lagen) - 1e-9)
    if abs(d) < grens - 1e-9:
        return 0
    s = 1 if d > 0 else -1
    return s if sum(s * (gem(x) - gem(y)) > 0 for x, y in lagen) >= nodig else 0


# ---------- de beslisregels ----------
def docenten_met_beide(K, X, Y):
    """Per teacher who gave both forms: (classes X, classes Y)."""
    D = defaultdict(lambda: ([], []))
    for k in K:
        if k['docent'] and not k['weg'] and k['versie'] in (X, Y):
            D[k['docent']][k['versie'] == Y].append(k)
    return {d: v for d, v in sorted(D.items()) if v[0] and v[1]}


def lagen_van(D, maat):
    """Class values per teacher; None when one class has no value: then the measure cannot carry a rule."""
    L = [([waarde(k, maat) for k in x], [waarde(k, maat) for k in y]) for x, y in D.values()]
    return None if any(v is None for x, y in L for v in x + y) else L


def plezierlagen(D):
    return lagen_van(D, 'plezier') or lagen_van(D, 'brief:v1:')


def schoon(kl):
    """Did this form run clean? (True, False or None for not measured; reasons)."""
    fout, weet_niet = [], []
    P = [p for k in kl for p in k['paren']]; b = gem(p['beide'] for p in P)
    leeg = [k['label'] for k in kl if not k['paren'] or k['weg']]
    if leeg:
        weet_niet.append(f'geen bruikbare gegevens uit {lijst(leeg)}')
    if b is not None and b < G_BEIDE:
        fout.append(f'{getal(b, 0, True)} van de tweetallen heeft beide checks (nodig: {getal(G_BEIDE, 0, True)})')
    af = [k['label'] for k in kl if k['paren'] and gem(p['eindcheck'] for p in k['paren']) < G_GROEP]
    if af:
        fout.append(f'{lijst(af)} stopte voor de eindcheck')
    vast = [max([k['vast'] or 0] + [sum(bool(p.get('vast')) for p in k['paren'])]) for k in kl]
    if P and sum(vast) > G_VAST * len(P) + 1e-9:
        fout.append(f'{sum(vast)} van de {len(P)} tweetallen zaten langer dan 2 minuten vast, en hoogstens 1 op de 20 mag')
    blind = [k['label'] for k in kl if k['paren'] and k['vast'] is None and not any(p.get('vast') is not None for p in k['paren'])]
    if blind:
        weet_niet.append(f'of er een tweetal vastzat is in {lijst(blind)} niet gemeten (vul de kolom vast in)')
    return (False, fout) if fout else (None, weet_niet) if weet_niet else (True, [])


def tegen(D):
    """Numbers against X beyond their limit, and what is not measured. D: teacher -> (classes X, classes Y)."""
    T, mist = [], []
    L = plezierlagen(D)
    if L is None:
        mist.append('plezier')
    elif regel_plezier(L) < 0:
        T.append(f'plezier is {getal(-vergelijk_gap(L), 1)} punt lager, in elke klas')
    L = lagen_van(D, 'eind3')
    if L is None:
        mist.append('de eindcheck')
    elif vergelijk_gap(L) <= -G_EIND + 1e-9:
        T.append(f'de eindcheck is {getal(-100 * vergelijk_gap(L), 0)} procentpunt lager')
    P = [p['uit'] for x, _ in D.values() for k in x for p in k['paren']]
    if not P:
        mist.append('de tijd')
    elif gem(P) > G_UIT:
        T.append(f'{getal(gem(P), 0, True)} van de tweetallen was niet op tijd af')
    return T, mist


def zonder_eerste_les(D):
    """Drop the first lesson of every teacher; None when the order is not known or nothing is left to compare."""
    uit = {}
    for d, (x, y) in D.items():
        if any(k['volgorde'] is None for k in x + y):
            return None
        eerst = min(((k['week'] or 0, k['volgorde']) for k in x + y))
        a, b = ([k for k in z if (k['week'] or 0, k['volgorde']) != eerst] for z in (x, y))
        if a and b:
            uit[d] = (a, b)
    return uit or None


def besluit(K, X, Y):
    """kies, combineer or onbeslist for two forms, with the reason in one sentence."""
    D = docenten_met_beide(K, X, Y)
    R = lambda u, w, reden: {'uitkomst': u, 'wie': w, 'reden': reden, 'docenten': D}
    O = lambda reden: R('onbeslist', None, reden)
    if not D:
        return O('geen docent gaf beide vormen, dus een verschil kan ook van de docent, de school of het niveau komen.')
    nx, ny = (sum(len(v[i]) for v in D.values()) for i in (0, 1)); n = math.prod(math.comb(len(x) + len(y), len(x)) for x, y in D.values())
    if min(nx, ny) < MIN_VORM or n < MIN_VERDELINGEN:
        return O(f'{nx} tegen {ny} klassen is te weinig: toeval alleen zet dan in 1 op de {n} keer alle klassen van dezelfde vorm bovenaan (hoogstens 1 op de {MIN_VERDELINGEN} mag, '
                 f'met minstens {MIN_VORM} klassen per vorm). Dit is een signaal, geen uitslag.')
    stem = {}
    for d in D:
        S = {k['keuze'] for k in K if k['docent'] == d and k['keuze']}
        stem[d] = next(iter(S)) if len(S) == 1 else None
    if not any(stem.values()):
        return O('de keuze van de docent ontbreekt (kolom keuze), en de cijfers alleen kunnen met zo weinig klassen geen winnaar aanwijzen.')
    T = Counter(v for v in stem.values() if v); w = next((v for v in (X, Y) if T[v] > sum(T.values()) / 2), None)
    if not w:
        return O('de docent heeft geen voorkeur voor een van deze twee vormen.' if len(T) == 1 else 'de docenten kiezen niet dezelfde vorm.')
    ander = Y if w == X else X; Dw = D if w == X else {d: (y, x) for d, (x, y) in D.items()}; wie = 'docent ' + lijst(d for d in D if stem[d] == w)
    L = plezierlagen(Dw); f = regel_plezier(L) if L else None; Z = zonder_eerste_les(Dw); LZ = plezierlagen(Z) if Z else None
    if f == -1:
        return O(f'{wie} kiest {w}, maar plezier wijst naar {ander}: {getal(-vergelijk_gap(L), 1)} punt hoger, in elke klas.')
    s, waarom = schoon([k for k in K if k['versie'] == w and k['docent'] in D])
    if s is False:
        if f == 1 and LZ and regel_plezier(LZ) == 1:
            return R('combineer', w, f'{wie} kiest {w} en plezier wijst ook die kant op, maar {w} liep niet schoon ({"; ".join(waarom)}): {w} wordt de standaard, {ander} de reserve, en {w} moet na herstel opnieuw de klas in.')
        return O(f'{wie} kiest {w}, maar {w} liep niet schoon ({"; ".join(waarom)}), en plezier wijst niet duidelijk genoeg naar {w}'
                 + (' als de eerste les niet meetelt.' if f == 1 else '.'))
    if s is None:
        return O(f'{wie} kiest {w}, maar of {w} schoon liep is niet bekend: {"; ".join(waarom)}.')
    t, mist = tegen(Dw)
    if t:
        return O(f'{wie} kiest {w}, maar een getal spreekt daartegen: {"; ".join(t)}.')
    if mist:
        return O(f'{wie} kiest {w}, maar niet in elke klas gemeten: {lijst(mist)}. Dan is niet te zeggen dat geen getal ertegen spreekt.')
    if not Z:
        return O(f'{wie} kiest {w}, maar zonder volgorde van de lessen is niet te controleren of dit ook zonder de eerste les geldt.')
    t, mist = tegen(Z)
    if t or mist:
        return O(f'{wie} kiest {w}, maar zonder de eerste les spreekt een getal ertegen: {"; ".join(t) or "niet te meten"}.')
    e = lagen_van(Dw, 'eind3'); u = gem(p['uit'] for x, _ in Dw.values() for k in x for p in k['paren'])
    return R('kies', w, f'{wie} kiest {w}, {w} liep schoon, en geen getal spreekt ertegen (plezier {getal(vergelijk_gap(L), 1, plus=True)} punt, eindcheck {getal(vergelijk_gap(e), 0, True, True)}, '
             f'{getal(u, 0, True)} niet af), ook niet zonder de eerste les.')


def tijd_en_stilte(D, X, Y):
    """The last resort of the plan: share not finished and idle gaps. Named only when both point the same way."""
    u, g = lagen_van(D, 'uit'), lagen_van(D, 'gaten')
    if not u or not g:
        return None
    a, b = vergelijk_gap(u), vergelijk_gap(g)
    return X if a < 0 and b < 0 else Y if a > 0 and b > 0 else None


def letters(K, versie):
    """a against b inside the classes of one form."""
    kl = [k for k in K if k['versie'] == versie and not k['weg'] and any(p['letter'] for p in k['paren'])]
    if not kl:
        return None
    def lagen(m):
        L = [tuple([p[m] for p in k['paren'] if p['letter'] == l and p.get(m) is not None] for l in 'ab') for k in kl]
        return [x for x in L if min(map(len, x)) >= L_PER_LETTER]
    LL = {m: lagen(m) for m, *_ in MATEN}; r = {m: regel_letter(LL[m], g) for m, g in L_GRENS.items()}; n = len(LL['missie'])
    aantal = tuple(sum(p['letter'] == l for k in kl for p in k['paren']) for l in 'ab')
    snel = {1: 'b', -1: 'a'}.get(r['missie']); d = vergelijk_gap(LL['missie']) if n else None
    if n < L_KLASSEN:
        uit = ('onbeslist', None, f'{n} klassen met beide letters en een tijd per opdracht; de regel vraagt er {L_KLASSEN}. Dit is een signaal, geen uitslag.')
    elif not snel:
        uit = ('onbeslist', None, f'geen verschil van een halve minuut per opdracht dat in twee derde van de klassen dezelfde kant op wijst (gemeten: {getal(d, 2, plus=True)}).')
    else:
        s = 1 if snel == 'a' else -1; T = [n_ for m, n_ in (('plezier', 'plezier'), ('eind3', 'de eindcheck')) if r[m] == -s]
        uit = (('onbeslist', None, f'{snel} is sneller, maar {lijst(T)} wijst naar de andere letter.') if T else
               ('kies', snel, f'{snel} is {getal(abs(d), 2)} minuut per opdracht sneller, in minstens twee derde van de klassen, en plezier en eindcheck spreken dat niet tegen.'))
    return {'klassen': kl, 'aantal': aantal, 'lagen': LL, 'regels': r, 'uit': uit}


# ---------- verslag ----------
def verslag(K, log, trek=TREK):
    T = ['Route 18: vormen naast elkaar', '=' * 29, '']; mw = lambda n: 'klas' if n == 1 else 'klassen'
    T += ['Bij het inlezen'] + [f'- {x}' for x in log] + ['']
    if not K:
        return '\n'.join(T + ['Er is niets om te vergelijken.'])
    vorm = lambda k: (k['versie'] or 'onbekend') + ('*' if k['weg'] else '')
    b2 = lambda kl: gem(p['beide'] for k in kl for p in k['paren'])
    cel = lambda k: [getal(waarde(k, m), d, p) for m, _, d, p in MATEN[:-1]]
    volgorde = [v for v, *_ in VERSIES if any(k['versie'] == v for k in K)]
    kop = ['tweetallen', 'beide checks', 'plezier', 'geleerd', 'eind', '3 of 4', 'winst', 'zeker fout', '1x goed', 'minuten', 'niet af', 'gaten']
    T += ['1. Per klas, uit de les', '']
    T += tabel(['klas', 'vorm'] + kop, [[k['label'], vorm(k), len(k['paren']) or '-', f"{sum(p['beide'] for p in k['paren'])} ({getal(b2([k]), 0, True)})" if k['paren'] else '-'] + cel(k) for k in K])
    T += ['', '2. Per vorm, elke klas telt even zwaar', '']
    per = {v: [k for k in K if k['versie'] == v and not k['weg']] for v in volgorde}
    T += tabel(['vorm', 'klassen'] + kop, [[v, len(kl), sum(len(k['paren']) for k in kl), getal(b2(kl), 0, True)] + [getal(gem(waarde(k, m) for k in kl), d, p) for m, _, d, p in MATEN[:-1]] for v, kl in per.items()])
    T += ['', 'eind = lesvragen goed in de eindcheck (0 tot 4). winst = eind min start. zeker fout = deel van de lesvragen in de eindcheck met "heel zeker" en toch fout.',
          '1x goed = opdrachten in een keer goed. minuten = van startcheck tot eindcheck. niet af = slot niet open of geen eindcheck. gaten = stille gaten boven 60 seconden per',
          'tweetal, binnen een opdracht. Een streepje: niet gemeten, of minder dan 3 tweetallen. Een ster: telt niet mee in een vergelijking.']
    T += ['', '3. Stembriefjes en handen', '']
    BK = [('leuk', 'brief:v1:', 1, False), ('wil door', 'brief:v2:ja', 0, True), ('te makkelijk', 'brief:v3:te makkelijk', 0, True), ('te moeilijk', 'brief:v3:te moeilijk', 0, True),
          ('uitleg te weinig', 'brief:v4:te weinig', 0, True), ('uitleg te veel', 'brief:v4:te veel', 0, True)]
    top = lambda B: (lambda c: f'{c[0][0]} ({getal(c[0][1] / sum(n for _, n in c), 0, True)})' if c and sum(n for _, n in c) >= MIN_BRIEFJES else '-')(Counter(b['v5'] for b in B if b['v5']).most_common())
    hand = lambda kl: (lambda h: f'{sum(k["handen"] for k in h)} van {sum(k["leerlingen"] for k in h)}' if h else '-')([k for k in kl if k['handen'] is not None and k['leerlingen']])
    rij = lambda naam, v, kl: [naam, v, sum(len(k['brief']) for k in kl) or '-'] + [getal(gem(waarde(k, m) for k in kl), d, p) for _, m, d, p in BK] + [top([b for k in kl for b in k['brief']]), hand(kl)]
    T += tabel(['klas', 'vorm', 'briefjes'] + [n for n, *_ in BK] + ['beste moment', 'handen met een dag'], [rij(k['label'], vorm(k), [k]) for k in K] + [rij('samen', v, kl) for v, kl in per.items() if kl])

    T += ['', '4. Vorm tegen vorm, alleen binnen een docent', '']
    paar, los, n_ver = [], [], 0
    for X, Y in itertools.combinations(volgorde, 2):
        B = besluit(K, X, Y); (paar if B['docenten'] else los).append((X, Y, B))
    if len(volgorde) < 2:
        T += ['Er is maar een vorm gespeeld. Geen vergelijking.', '']
    for X, Y, B in paar:
        D = B['docenten']; nx, ny = (sum(len(v[i]) for v in D.values()) for i in (0, 1)); u = B['uitkomst'].upper() + (f" {B['wie']}" if B['wie'] else '')
        T += [f'{X} tegen {Y}: docent {lijst(D)}, {nx} tegen {ny} {mw(ny)}', f'Uitkomst: {u}', f"Reden: {B['reden']}"]
        if B['uitkomst'] == 'kies':
            T.append('Dit is een keuze voor een product. Het bewijst niet dat deze vorm beter werkt.')
        elif B['uitkomst'] == 'onbeslist' and min(nx, ny) >= MIN_VORM:
            t = tijd_en_stilte(D, X, Y)
            T.append(f'Vervolg: de volgende groepen krijgen weer beide vormen. Tijd en stilte wijzen {"samen naar " + t if t else "niet samen naar een vorm"} (hulp bij het slotbesluit, geen uitslag).')
        rijen, r = [], None
        for m, naam, d, p in MATEN[:-1] + [('brief:v1:', 'leuk, stembriefje (1 tot 5)', 1, False), ('handen', 'handen met een dag', 0, True)]:
            L = [([v for v in (waarde(k, m) for k in x) if v is not None], [v for v in (waarde(k, m) for k in y) if v is not None]) for x, y in D.values()]
            q = vergelijk(L, trek)
            if q:
                L = [x for x in L if x[0] and x[1]]; r = q if r is None or q['n'] > r['n'] else r
                rijen.append([naam, getal(gem(v for x, _ in L for v in x), d, p), getal(gem(v for _, y in L for v in y), d, p), getal(q['d'], d, p, True),
                              f"{getal(q['lo'], d, p, True)} tot {getal(q['hi'], d, p, True)}" if q['dek'] else 'geen', getal(q['dek'], 0, True), getal(q['p'], 2)])
        n_ver += len(rijen)
        if rijen:
            T += [''] + tabel(['maat', X, Y, 'verschil', 'interval', 'zekerheid', 'p'], rijen)
            T += ['', f"De klassen zijn gehusseld, niet de tweetallen: {r['n']} manieren om ze te verdelen" + (', allemaal nagerekend.' if r['exact'] else f', {trek} getrokken.')
                  + (f" De kleinste p die kan is {getal(min(1, 2 / r['n']), 2)}." if r['exact'] else '')]
        T.append('')
    if los:
        T += ['Niet vergeleken, want geen docent gaf beide vormen: ' + '; '.join(f'{X} en {Y}' for X, Y, _ in los) + '. Een verschil in de tabel hierboven zegt daar niets over.', '']

    T += ['5. Letter a tegen letter b, binnen de klas', '']
    R = {v: r for v in volgorde for r in [letters(K, v)] if r}
    if not R:
        T.append('Geen vorm met een letter per tweetal.')
    for v, r in R.items():
        u, w, reden = r['uit']; A = LETTERS.get(v)
        T += [f"{v}: {len(r['klassen'])} {mw(len(r['klassen']))}, {r['aantal'][0]} tweetallen met a{f' ({A[0]})' if A else ''}, {r['aantal'][1]} met b{f' ({A[1]})' if A else ''}",
              f"Uitkomst: {u.upper()}{' ' + w if w else ''}", f'Reden: {reden}']
        rijen = []
        for m, naam, d, p in MATEN:
            q = vergelijk(r['lagen'][m], trek)
            if q:
                L = r['lagen'][m]
                rijen.append([naam, getal(gem(z for x, _ in L for z in x), d, p), getal(gem(z for _, y in L for z in y), d, p), getal(q['d'], d, p, True),
                              f"{getal(q['lo'], d, p, True)} tot {getal(q['hi'], d, p, True)}" if q['dek'] else 'geen', getal(q['p'], 2), f'{sum(gem(x) > gem(y) for x, y in L)} van {len(L)}'])
        n_ver += len(rijen)
        if rijen:
            T += [''] + tabel(['maat', 'a', 'b', 'a min b', 'interval (90%)', 'p', 'klassen met a hoger'], rijen) + ['', 'De letters zijn gehusseld binnen elke klas, dus een verschil tussen klassen telt niet mee.']
        S = {l: [b for k in r['klassen'] for b in k['brief'] if b['letter'] == l] for l in 'ab'}
        if min(map(len, S.values())) >= MIN_BRIEFJES:
            deel = lambda l, q, h: getal(gem(b[q] == h for b in S[l] if b[q]), 0, True)
            T.append('Stembriefjes: ' + '; '.join(f"{l} ({len(S[l])}): leuk {getal(gem(int(b['v1']) for b in S[l] if b['v1']))}, uitleg te weinig {deel(l, 'v4', 'te weinig')}, te veel {deel(l, 'v4', 'te veel')}" for l in 'ab')
                     + '. Zonder interval: twee briefjes horen bij een laptop.')
        T.append('')
    if n_ver:
        T += [f'Let op: er staan {n_ver} verschillen in dit verslag. Bij toeval heeft een op de tien een p onder 0,10. Alleen de regels in docs/pilot-vergelijking.md beslissen.']
    return '\n'.join(T).rstrip()


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('events', nargs='?'); p.add_argument('--register'); p.add_argument('--stembriefjes')
    p.add_argument('--van', default='2027-01-01'); p.add_argument('--tot'); p.add_argument('--testcodes', default=''); p.add_argument('--us', action='store_true', help='datums als maand/dag/jaar (anders zoekt het script dat zelf uit)')
    p.add_argument('--trekkingen', type=int, default=TREK)
    a = p.parse_args(argv); log = []
    try:
        reg, br = lees_register(a.register, log), lees_briefjes(a.stembriefjes, log)
    except Geweigerd as e:
        print(f'Gestopt. {e}'); return 2
    ev = lees_events(a, log)
    if not (ev or reg or br):
        print('\n'.join(log + ['Er is niets om te vergelijken.'])); return 1
    print(verslag(klassen(tweetallen(ev, log), reg, br, log), log, a.trekkingen)); return 0


if __name__ == '__main__':
    sys.exit(main())
