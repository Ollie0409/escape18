#!/usr/bin/env python3
"""Vergelijkt de letters a en b van Route 18 v1.3b (Gok, kijk, doe) binnen elke klas (26 december 2026). Schrijft niets en verstuurt niets.

  python3 tools/structuur-proef/vergelijk_letters.py events.csv [--van JJJJ-MM-DD] [--tot JJJJ-MM-DD] [--testcodes X,Y] [--overslaan KLASCODE,...] [--trekkingen 5000]

events.csv is de export van de tab events (zoals voor tools/e18_analyse.py; dit script leest hem met dezelfde functie en verandert daar niets aan).
De letter is het laatste stuk van de versie: route-18-vcycli-1.2-<datum>-<hash>-a. a: de les opent in Kort, b: in Gewoon. Een tweetal mag wisselen, en de events zeggen niet
of het dat deed. Dit vergelijkt dus de stand waarin de les opent, niet Kort met Gewoon.

Per tweetal: plezier en geleerd (1 tot 5), lesvragen goed in de eindcheck (0 tot 4) en de winst sinds de startcheck, minuten per missie (tot het cijfer: event room), keer
hulp gebruikt (hint in answer), opdrachten in een keer goed, en gaten: keren dat er in een missie langer dan 60 seconden niets kwam, de tijd op de opdracht zelf niet meegeteld.
Per klas: gemiddelde van a min gemiddelde van b. Samen: het gewogen gemiddelde over de klassen (gewicht na x nb / (na + nb)), zodat een verschil tussen klassen niet meetelt.
Het interval (90%) is dat van een t-verdeling met de spreiding binnen klas en letter (zoals een regressie met een vast effect per klas); p komt uit het husselen van de letters
binnen elke klas.
Regels: een klas telt mee vanaf 2 tweetallen per letter; cijfers per klas staan er pas vanaf 3 per letter; klassen heten klas 1, klas 2 (volgorde van spelen), nooit hun
code. Kreeg een klas de letter uit de link (?letter=a), dan is er niet geloot: laat die klas weg met --overslaan.
"""
import argparse, math, os, random, re, sys
from collections import defaultdict
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import e18_analyse as E
LETTER = re.compile(r'-vcycli-.*-([ab])$')
ZAKEN = ['z1-kiezen', 'z2-beginnen', 'z3-aanmelden', 'z4-kijken']
GAT = 60
MATEN = [('plezier', 'plezier (1 tot 5)', 1, 0.5), ('geleerd', 'geleerd (1 tot 5)', 1, 0.5), ('eind', 'eindcheck, goed (0 tot 4)', 1, 0.6), ('winst', 'winst sinds de startcheck', 1, 0.6)] \
    + [(f'min{i}', f'minuten missie {i}', 2, 0.5) for i in range(1, 5)] + [('minuten', 'minuten per missie, gemiddeld', 2, 0.5), ('hulp', 'keer hulp gebruikt', 1, 1.0), ('eerste', 'opdrachten in een keer goed (deel)', 2, 0.1), ('gaten', 'gaten langer dan 60 s', 1, 0.5)]


def getal(x, d=1, plus=False):
    return '-' if x is None else (f'{x:+.{d}f}' if plus else f'{x:.{d}f}').replace('.', ',')


def check_goed(d):
    it = [i for i in d.get('items') or [] if not i.get('ctl') and not str(i.get('q', '')).startswith('X')]
    return sum(bool(i.get('right')) for i in it) if it else d.get('score')


def tweetallen(ev, overslaan=()):
    """One row per pair with a letter. A session with two letters (cannot happen in one run) is left out and counted."""
    S = defaultdict(lambda: {'letters': set(), 'ev': [], 'klas': None, 't': None}); zonder = 0
    for e in ev:
        if e['slug'] != 'route-18' or e['type'] not in E.PUPIL or e['cls'] == 'GEEN' or '-vcycli-' not in e['version'] or e['cls'] in overslaan:
            continue
        m = LETTER.search(e['version'])
        if not m:
            zonder += 1; continue
        s = S[(e['cls'], e['session'])]; s['letters'].add(m.group(1)); s['ev'].append(e); s['klas'] = e['cls']; s['t'] = s['t'] or e['t']
    out, gemengd = [], 0
    for s in S.values():
        if len(s['letters']) != 1:
            gemengd += 1; continue
        r = {'klas': s['klas'], 'letter': next(iter(s['letters'])), 't': s['t']}; goed, hulp, eerste, gaten, vorig = {}, 0, [], 0, None
        for e in s['ev']:
            d, typ = e['data'], e['type']
            if typ == 'check' and d.get('phase') in ('start', 'end'):
                goed.setdefault(d['phase'], check_goed(d))
            elif typ == 'pupil_feedback':
                r.setdefault('plezier', d.get('fun')); r.setdefault('geleerd', d.get('learned'))
            elif typ == 'room' and d.get('room') in ZAKEN and isinstance(d.get('sec'), (int, float)):
                r.setdefault(f"min{ZAKEN.index(d['room']) + 1}", d['sec'] / 60)
            elif typ == 'answer':
                hulp += d.get('hint') is True; eerste.append(bool(d.get('first')))
            if vorig and typ in ('answer', 'room') and vorig['type'] in ('answer', 'room') and d.get('room') == vorig['data'].get('room'):
                gaten += (e['t'] - vorig['t']).total_seconds() - (d.get('sec') or 0 if typ == 'answer' else 0) > GAT
            vorig = e
        r['eind'] = goed.get('end'); r['winst'] = goed['end'] - goed['start'] if goed.get('end') is not None and goed.get('start') is not None else None
        M = [r[f'min{i}'] for i in range(1, 5) if f'min{i}' in r]; r['minuten'] = E.gem(M)
        r['hulp'] = hulp if eerste else None; r['eerste'] = E.gem(eerste); r['gaten'] = gaten if eerste else None
        out.append(r)
    return out, zonder, gemengd


def samen(K, maat, breed=False):
    """Weighted mean of the differences a min b within the classes; None when no class has 2 of each. breed: also half the width of the 90% interval."""
    num = den = ss = df = 0
    for A, B in K:
        a, b = [x[maat] for x in A if x.get(maat) is not None], [x[maat] for x in B if x.get(maat) is not None]
        if len(a) >= 2 and len(b) >= 2:
            w = len(a) * len(b) / (len(a) + len(b)); num += w * (sum(a) / len(a) - sum(b) / len(b)); den += w
            ss += sum((x - sum(a) / len(a)) ** 2 for x in a) + sum((x - sum(b) / len(b)) ** 2 for x in b); df += len(a) + len(b) - 2
    if not den:
        return (None, None) if breed else None
    z = 1.6449  # t with df degrees of freedom, from the normal (Cornish and Fisher, first two terms)
    return (num / den, (z + (z ** 3 + z) / (4 * df) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * df ** 2)) * math.sqrt(ss / df / den)) if breed else num / den


def analyse(P, trek=5000, zaad=20261226):
    rng = random.Random(zaad); codes = {}
    for r in sorted(P, key=lambda r: r['t']):
        codes.setdefault(r['klas'], f'klas {len(codes) + 1}')
    K = {n: ([r for r in P if r['klas'] == k and r['letter'] == 'a'], [r for r in P if r['klas'] == k and r['letter'] == 'b']) for k, n in codes.items()}
    out = {'klassen': K, 'maten': {}}
    for m, *_ in MATEN:
        d, breed = samen(K.values(), m, True)
        if d is None:
            continue
        mis = 0
        for _ in range(trek):
            H = []
            for A, B in K.values():
                L = A + B; rng.shuffle(L); H.append((L[:len(A)], L[len(A):]))
            x = samen(H, m); mis += x is not None and abs(x) >= abs(d) - 1e-12
        out['maten'][m] = {'d': d, 'lo': d - breed, 'hi': d + breed, 'p': (mis + 1) / (trek + 1),
                           'a': E.gem([r.get(m) for A, _ in K.values() for r in A]), 'b': E.gem([r.get(m) for _, B in K.values() for r in B])}
    return out


def verslag(R, zonder=0, gemengd=0):
    K = R['klassen']; na, nb = sum(len(A) for A, _ in K.values()), sum(len(B) for _, B in K.values()); T = []
    T.append(f'Letters in Route 18 v1.3b: {len(K)} klassen, {na} tweetallen met a (opent in Kort), {nb} met b (opent in Gewoon).')
    if zonder: T.append(f'Niet meegeteld: {zonder} regels van v1.3b zonder letter (een oudere bouw).')
    if gemengd: T.append(f'Niet meegeteld: {gemengd} tweetallen met twee letters.')
    if not R['maten']:
        return '\n'.join(T + ['Te weinig tweetallen: geen enkele klas heeft er 2 per letter.'])
    T += ['', 'Tweetallen per klas (a / b): ' + ', '.join(f'{n} {len(A)} / {len(B)}' for n, (A, B) in K.items()), '', f"{'maat':37s} {'a':>6s} {'b':>6s} {'a min b':>8s}  {'90% interval':>16s} {'p':>5s}  per klas (a min b)"]
    for m, naam, d, _ in MATEN:
        X = R['maten'].get(m)
        if not X: continue
        per = []
        for n, (A, B) in K.items():
            a, b = [r[m] for r in A if r.get(m) is not None], [r[m] for r in B if r.get(m) is not None]
            per.append(getal(sum(a) / len(a) - sum(b) / len(b), d, True) if len(a) >= 3 and len(b) >= 3 else '.')
        T.append(f"{naam:37s} {getal(X['a'], d):>6s} {getal(X['b'], d):>6s} {getal(X['d'], d, True):>8s}  {getal(X['lo'], d, True) + ' tot ' + getal(X['hi'], d, True):>16s} {getal(X['p'], 2):>5s}  {'  '.join(per)}")
    T += ['', 'Lezen:']
    X = R['maten'].get('minuten')
    if X:
        T.append(f"- Tijd: afgesproken is dat 0,5 minuut per missie telt. Gemeten {getal(X['d'], 2, True)} (interval {getal(X['lo'], 2, True)} tot {getal(X['hi'], 2, True)}): " + ('a is sneller, en genoeg om Kort de standaard te maken.' if X['d'] <= -.5 and X['hi'] < 0 else 'b is sneller, en genoeg om Gewoon de standaard te maken.' if X['d'] >= .5 and X['lo'] > 0 else 'geen verschil van een halve minuut aangetoond.'))
    ruis = [f"{naam.split(' (')[0]} {getal((R['maten'][m]['hi'] - R['maten'][m]['lo']) / 2, d)}" for m, naam, d, grens in MATEN if m in R['maten'] and (R['maten'][m]['hi'] - R['maten'][m]['lo']) / 2 > grens]
    if ruis: T.append('- Te weinig tweetallen voor een uitspraak over een klein verschil. Halve breedte van het interval: ' + '; '.join(ruis) + '.')
    T.append(f"- Er staan {len(R['maten'])} maten. Bij toeval heeft er al snel een p onder 0,10. Tijd is vooraf gekozen als maat om op te beslissen; de rest is beschrijving.")
    T.append('- Een tweetal mocht wisselen. Wisselden veel tweetallen, dan is het echte verschil tussen Kort en Gewoon groter dan dit.')
    return '\n'.join(T)


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('events'); p.add_argument('--van', default='2027-01-01'); p.add_argument('--tot', default=None); p.add_argument('--testcodes', default=''); p.add_argument('--us', action='store_true', help='datums als maand/dag/jaar')
    p.add_argument('--overslaan', default='', help='klascodes met een letter uit de link'); p.add_argument('--trekkingen', type=int, default=5000)
    a = p.parse_args(argv); C = lambda x: {c.strip().upper() for c in x.split(',') if c.strip()}; log = []
    ev = E.lees_events(a.events, a.us, E.lees_datum(a.van), E.lees_datum(a.tot + ' 23:59:59') if a.tot else None, C(a.testcodes), log)
    P, zonder, gemengd = tweetallen(ev, C(a.overslaan)); R = analyse(P, a.trekkingen) if P else {'klassen': {}, 'maten': {}}
    print('\n'.join(log)); print(verslag(R, zonder, gemengd)); return R


if __name__ == '__main__':
    main()
