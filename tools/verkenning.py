#!/usr/bin/env python3
"""Escape 18 verkennende itemanalyse (alleen standaardbibliotheek). Verkennend, niet vooraf geregistreerd.

Invoer: dezelfde csv-export als tools/itemanalyse.py (tab 'events': received,type,product,version,class,session,data,eid).
Uitvoer: Markdown op stdout, per les een tabel met een rij per indicator: waarde, n en of de voorgestelde beslisregel geldt
(bron: lesdesign-evidence-review par. 5(c)). Verandert geen vooraf geregistreerde uitkomst; leest alleen.
Geen namen en geen sessiecodes in de uitvoer; aantallen onder 3 staan als "<3".

Gebruik:
  python3 -I tools/verkenning.py events.csv --les route-18/index.html --les verzekerd/index.html [--klas K7MQX] [--test TST01]
"""
import argparse, csv, json, re, statistics as st, sys
from collections import Counter, defaultdict
from datetime import datetime, timezone

LABEL = 'verkennend, niet vooraf geregistreerd'
DATA_FROM = datetime(2026, 11, 9, 12, 0, tzinfo=timezone.utc)
PUPIL = {'start', 'check', 'answer', 'room', 'lock', 'pupil_feedback', 'end'}
N_MIN = 8            # onder dit aantal tweetallen: "te weinig data", geen oordeel over de regel
REACH4, MULTI_GAP, APP_SHARE, CEIL, FAST_SEC, FAST_SHARE = 0.60, 0.20, 0.25, 0.80, 8, 0.25
APP_SET = frozenset({'a', 'c', 'e'})   # Route 18 kamer 1 havo: Informatica, Software developer, HBO-ICT (de drie "app"-opleidingen)

def when(s):
    s = (s or '').strip()
    for f in ('%Y-%m-%dT%H:%M:%S.%fZ', '%Y-%m-%dT%H:%M:%SZ', '%Y-%m-%d %H:%M:%S', '%d-%m-%Y %H:%M:%S', '%d-%m-%Y %H:%M', '%d/%m/%Y %H:%M:%S'):
        try:
            d = datetime.strptime(s, f)
            return d.replace(tzinfo=timezone.utc) if d.tzinfo is None else d
        except ValueError:
            pass
    return None

def lesdata(path):
    for line in open(path, encoding='utf-8'):
        if line.startswith('window.E18_LESSON='):
            return json.loads(line[len('window.E18_LESSON='):].rstrip().rstrip(';'))
    raise SystemExit('Geen E18_LESSON in ' + path)

def cnt(n): return '<3' if n < 3 else str(n)
def pct(x): return '' if x is None else f'{round(100 * x)}%'
def pctn(k, n): return '<3' if n < 3 else pct(k / n)   # waarde ook afschermen bij n < 3
def med(xs): return '' if not xs else str(round(st.median(xs)))
def keyset(c): return frozenset(map(str, c)) if isinstance(c, list) else frozenset([str(c)])
def verdict(fires, n):
    if n < N_MIN: return 'te weinig data'
    return 'ja' if fires else 'nee'

def laad(a, L):
    seen, ev = set(), []
    test = {c.strip().upper() for c in a.test.split(',') if c.strip()}
    with open(a.csv, newline='', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            t, cls, eid = when(r.get('received')), (r.get('class') or '').upper(), r.get('eid') or ''
            if not t or t < DATA_FROM or cls.startswith('TST') or cls in test or r.get('type') not in PUPIL or cls == 'GEEN': continue
            if a.klas and cls != a.klas.upper(): continue
            if eid:
                if eid in seen: continue
                seen.add(eid)
            try: d = json.loads(r.get('data') or '{}')
            except ValueError: continue
            ev.append((t, r['type'], r['product'], cls, r['session'], d))
    ev.sort(key=lambda x: x[0])
    S = {}
    for t, typ, prod, cls, ses, d in ev:
        s = S.setdefault((prod, ses), {'prod': prod, 'cls': cls, 'ans': {}, 'rooms': [], 'lock': [], 'chk': {}})
        if typ == 'answer' and (d.get('room'), d.get('q')) not in s['ans']: s['ans'][(d.get('room'), d.get('q'))] = d
        elif typ == 'room' and d.get('room') not in s['rooms']: s['rooms'].append(d.get('room'))
        elif typ == 'lock': s['lock'].append(bool(d.get('opened')))
        elif typ == 'check' and d.get('phase') not in s['chk']: s['chk'][d.get('phase')] = d
    return list(S.values()), len(ev)

def rapport(prod, ss, les, out):
    rows = []   # (vraag, indicator, waarde, n, regel, geldt)
    def add(*r): rows.append(r)
    if les:
        rooms = [r['id'] for r in les['rooms']]
        qinfo = {(r['id'], q['id']): q for r in les['rooms'] for q in r['questions']}
    else:
        rooms, qinfo = sorted({k[0] for s in ss for k in s['ans']}), {}
    nroom = len(rooms)
    # 1. Tijdsduur: laatste kamer bereikt (per klas), slot open, mediaan seconden per vraag
    reg = 'minder dan 60% bereikt kamer 4 in 2 of meer klassen: 2 vragen per kamer'
    per = defaultdict(list)
    for s in ss: per[s['cls']].append(s)
    low = [c for c, v in per.items() if len(v) >= N_MIN and sum(1 for s in v if len(s['rooms']) >= nroom - 1) / len(v) < REACH4]
    enough = sum(1 for v in per.values() if len(v) >= N_MIN)
    k4 = sum(1 for s in ss if len(s['rooms']) >= nroom - 1)
    add('alle kamers', f'aandeel tweetallen in kamer {nroom} (per klas gemeten, {cnt(len(per))} klassen)', pctn(k4, len(ss)), len(ss), reg,
        'te weinig data' if enough < 2 else ('ja' if len(low) >= 2 else 'nee'))
    if any(s['lock'] for s in ss) or prod.endswith('verzekerd'):
        reached = [s for s in ss if len(s['rooms']) >= nroom]
        op = sum(1 for s in reached if any(s['lock']))
        add('slot', 'aandeel dat het slot opent (van wie alle kamers deed)', pctn(op, len(reached)), len(reached), 'geen regel (beschrijvend)', 'n.v.t.')
    secs = [x['sec'] for s in ss for x in s['ans'].values() if isinstance(x.get('sec'), (int, float))]
    add('alle vragen', 'mediaan seconden per vraag', med(secs), len(secs), 'geen regel (beschrijvend)', 'n.v.t.')
    # 2. Multi tegenover enkel, per kamer
    per_item = {}
    for k in {k for s in ss for k in s['ans']}:
        A = [s['ans'][k] for s in ss if k in s['ans']]
        per_item[k] = A
    def eerste(A): return sum(1 for x in A if x.get('first') and not x.get('hint'))
    reg = 'multi 20 punten lager dan enkel in dezelfde kamer en foute eerste antwoorden meestal deelverzameling: ja/nee per stelling'
    for rid in rooms:
        multi = [k for k in per_item if k[0] == rid and qinfo.get(k, {}).get('type') == 'multi']
        single = [k for k in per_item if k[0] == rid and qinfo.get(k, {}).get('type') == 'single']
        if not multi or not single: continue
        nm, ns = sum(len(per_item[k]) for k in multi), sum(len(per_item[k]) for k in single)
        pm, ps = sum(eerste(per_item[k]) for k in multi) / nm, sum(eerste(per_item[k]) for k in single) / ns
        sub = tot = 0
        for k in multi:
            key = keyset(qinfo[k]['correct'])
            wr = Counter(keyset(x['choice']) for x in per_item[k] if not x.get('first') and 'choice' in x)
            if wr:
                tot += 1; top = wr.most_common(1)[0][0]
                if top < key: sub += 1
        subset = tot > 0 and sub / tot > 0.5
        n = min(nm, ns)
        add(f'kamer {rid}', f'1e keer goed multi {pctn(round(pm * nm), nm)} tegen enkel {pctn(round(ps * ns), ns)}; meest gekozen fout is deelverzameling van de sleutel bij {sub} van {tot} multi-vragen',
            f'verschil {round(100 * (ps - pm))} punten', n, reg, verdict(ps - pm >= MULTI_GAP and subset, n))
    # 3. Lina "app" en bsa
    k = ('kaart', 'havo')
    if prod.endswith('route-18') and k in per_item:
        A = [x for x in per_item[k] if 'choice' in x]
        app = sum(1 for x in A if keyset(x['choice']) == APP_SET)
        add('kaart/havo', 'aandeel waarvan het eerste antwoord precies de drie app-opleidingen is', pctn(app, len(A)), len(A),
            'boven 25%: intro en tabel herschrijven', verdict(len(A) and app / len(A) > APP_SHARE, len(A)))
    k = ('eerstejaar', 'bsa')
    if k in per_item:
        A = per_item[k]; h = sum(1 for x in A if x.get('hint'))
        add('eerstejaar/bsa', f'1e keer goed {pctn(eerste(A), len(A))}; hint bij {pctn(h, len(A))}', pctn(eerste(A), len(A)), len(A), 'geen regel (beschrijvend)', 'n.v.t.')
    # 4. Startcheck boven 80%
    items = defaultdict(list)
    for s in ss:
        d = s['chk'].get('start')
        if d:
            for it in d.get('items', []): items[(d.get('form'), it.get('q'))].append(bool(it.get('right')))
    for (fm, q), xs in sorted(items.items(), key=lambda kv: (str(kv[0][0]), str(kv[0][1]))):
        add(f'startcheck {fm}/{q}', 'aandeel goed bij de start', pctn(sum(xs), len(xs)), len(xs), 'boven 80%: niet informatief, vervangen in de volgende versie',
            verdict(sum(xs) / len(xs) > CEIL, len(xs)))
    # 5. Gokken onder tijdsdruk: snel fout per vraag en stijging kamer 1 naar laatste
    reg = '25% of meer van een vraag fout binnen 8 s: slot toevoegen, kamer inkorten'
    def snel(A): return sum(1 for x in A if not x.get('first') and isinstance(x.get('sec'), (int, float)) and x['sec'] < FAST_SEC)
    for k in sorted(per_item, key=lambda k: (rooms.index(k[0]) if k[0] in rooms else 99, str(k[1]))):
        A = per_item[k]
        add(f'{k[0]}/{k[1]}', f'fout binnen {FAST_SEC} s (benadering, zie noot)', pctn(snel(A), len(A)), len(A), reg,
            verdict(snel(A) / len(A) >= FAST_SHARE, len(A)))
    kam = {}
    for rid in (rooms[0], rooms[-1]) if rooms else ():
        A = [x for k, v in per_item.items() if k[0] == rid for x in v]
        kam[rid] = (snel(A), len(A))
    if len(kam) == 2:
        (r1, (k1, n1)), (r4, (k4_, n4)) = list(kam.items())
        stijg = '' if n1 < 3 or n4 < 3 else f'{round(100 * (k4_ / n4 - k1 / n1)):+d} punten'
        add(f'{r1} naar {r4}', f'snel fout kamer 1: {pctn(k1, n1)}, laatste kamer: {pctn(k4_, n4)}; stijging', stijg, min(n1, n4), 'beschrijvend (stijging)', 'n.v.t.')
    # 6. Na een fout antwoord: pogingen en seconden (slot alleen in verzekerd)
    W = [x for v in per_item.values() for x in v if not x.get('first')]
    add('alle vragen', 'na een fout eerste antwoord: gemiddeld aantal pogingen; mediaan seconden op de vraag',
        (f"{st.mean([x.get('tries') or 1 for x in W]):.1f} pogingen; {med([x['sec'] for x in W if isinstance(x.get('sec'), (int, float))])} s" if len(W) >= 3 else '<3'),
        len(W), 'alleen beschrijvend: verzekerd (slot) en Route 18 (geen slot) zijn verschillende lessen', 'n.v.t.')
    # 7. Uitlegschermen
    add('uitlegschermen', 'seconden tussen antwoord en "volgende"', 'niet afleidbaar', 0,
        'mediaan onder 5 s: uitleg inkorten', 'niet afleidbaar (de export logt de tijd op de vraag, niet op het uitlegscherm)')
    out(f'\n## {prod.replace("escape18-", "")}: {cnt(len(ss))} tweetallen in {len(per)} klas(sen)\n')
    out('| Vraag | Indicator | Waarde | n | Voorgestelde beslisregel | Regel geldt? |\n|---|---|---|---|---|---|')
    for v, ind, w, n, reg, g in rows:
        out(f'| {v} | {ind} | {w} | {cnt(n) if isinstance(n, int) else n} | {reg} | {g} |')

def main(argv=None):
    ap = argparse.ArgumentParser(description=LABEL)
    ap.add_argument('csv'); ap.add_argument('--les', action='append', default=[]); ap.add_argument('--klas', default=''); ap.add_argument('--test', default='')
    a = ap.parse_args(argv)
    L = {}
    for p in a.les:
        d = lesdata(p); L['escape18-' + d['slug']] = d
    S, nev = laad(a, L)
    out = print
    out(f'# Verkennende itemanalyse Escape 18 ({LABEL})\n')
    out(f'Status: {LABEL}. Verandert geen vooraf geregistreerde uitkomst. Eenheid: tweetal. {nev} leerlingevents na filter. '
        f'Aantallen onder 3 staan als "<3"; onder {N_MIN} tweetallen staat "te weinig data". Geen persoonsgegevens, geen sessiecodes.')
    by = defaultdict(list)
    for s in S: by[s['prod']].append(s)
    if not by: out('\nGeen leerlingdata na filter.')
    for prod, ss in sorted(by.items()): rapport(prod, ss, L.get(prod), out)
    out('\nNoot: "fout binnen 8 s" is gemeten op de totale tijd op de vraag (sec), dus een tweede poging telt mee in die tijd; het is een benadering. '
        'Alle beslisregels zijn voorstellen uit de evidence review (par. 5c), geen vooraf geregistreerde criteria.')

if __name__ == '__main__':
    main()
