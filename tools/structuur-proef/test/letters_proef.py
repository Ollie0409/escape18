#!/usr/bin/env python3
"""Proef van vergelijk_letters.py op verzonnen events (geen gegevens van leerlingen), en van de vraag of tools/e18_analyse.py de les met een letter nog gelijk groepeert.

  python3 tools/structuur-proef/test/letters_proef.py [--schrijf events.csv]

1. Vijf klassen van 13 tweetallen met een verstopt verschil: a is 40 seconden per missie sneller en vraagt 1 keer minder hulp; plezier, geleerd en eindcheck zijn gelijk; de klassen
   verschillen onderling veel (tot 2 minuten per missie). Het script moet het verschil vinden en de rest niet.   2. Zonder verschil: over 40 loterijen is p onder 0,10 in ongeveer een op tien.
3. e18_analyse.py (ongewijzigd) geeft met en zonder letter dezelfde uitkomst; alleen de kolom versies verschilt.   4. Randen: een klas met 1 tweetal b, regels zonder letter,
   een andere les, een testcode, een dubbele regel, een overgeslagen klas.
"""
import csv, contextlib, difflib, io, json, os, random, re, subprocess, sys, tempfile
from datetime import datetime, timedelta
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
import vergelijk_letters as V
L = json.load(open(os.path.join(REPO, 'tools/lesfabriek/src/lesdata/route-18-cycli.json'), encoding='utf-8')); BOUW = json.load(open(os.path.join(REPO, 'tools/lesfabriek/src/pages.json')))['route-18-cycli']['build']
AZ = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; bad = []


def ok(c, w):
    print('ok  ' if c else 'FOUT', w); bad.extend([] if c else [w])


def maak(rng, klassen=5, n=13, sneller=40, hulp=1.0, wissel=0.0):
    rows = []; eid = lambda: ''.join(rng.choice('abcdefghijklmnopqrstuvwxyz0123456789') for _ in range(8))
    for k in range(klassen):
        code = ''.join(rng.choice(AZ) for _ in range(4)) + '7'; t0 = datetime(2027, 1, 12 + k // 3, 9 + 2 * (k % 3), 0); traag, leuk = rng.uniform(-60, 60), rng.gauss(0, .3)
        rows.append([t0, 'teacher_start', BOUW, code, 'D' * 10, {'variant': 'basis', 'rooms': 4, 'lang': 'nl'}])
        for _ in range(n):
            s = ''.join(rng.choice(AZ.lower() + '0123456789') for _ in range(10)); l = rng.choice('ab'); v = f'{BOUW}-{l}'; t = t0 + timedelta(seconds=240 + rng.uniform(0, 30)); eigen = rng.gauss(0, 25); add = lambda typ, d: rows.append([t, typ, v, code, s, d])
            chk = lambda f, p: [{'q': Q['id'], 'right': (r := rng.random() < p), 'choice': Q['correct'] if r else next(o[0] for o in Q['options'] if o[0] != Q['correct']), **({'ctl': True} if Q.get('control') else {})} for Q in L['check'][f]]
            add('start', {'variant': 'basis', 'lang': 'nl'}); t += timedelta(seconds=rng.uniform(70, 130)); I = chk('A', .45); add('check', {'phase': 'start', 'form': 'A', 'score': sum(i['right'] for i in I if not i.get('ctl')), 'max': 4, 'items': I})
            for i, M in enumerate(L['cycli']['missions']):
                t = max(t, t0 + timedelta(seconds=452 + 310 * i)); mis = t; sec = max(25, 95 + traag + eigen + rng.gauss(0, 12) - (sneller if l == 'a' else 0)); z = V.ZAKEN[i]
                for j, S in enumerate(M['steps']):
                    d = int(sec if j == 0 else sec * .7); stil = 90 if rng.random() < .1 and j else 0; t += timedelta(seconds=d + 4 + stil); add('answer', {'room': z, 'q': S['id'], 'choice': 'x', 'first': rng.random() < .68, 'tries': 1, 'hint': rng.random() < (.15 + (hulp / 8 if l == 'b' else 0)), 'sec': d, 'right': True})
                    if j == 0: add('room', {'room': z, 'sec': int((t - mis).total_seconds())})
            t = t0 + timedelta(seconds=1600); add('lock', {'opened': True, 'sec': 1240}); t += timedelta(seconds=110); I = chk('B', .7); add('check', {'phase': 'end', 'form': 'B', 'score': sum(i['right'] for i in I if not i.get('ctl')), 'max': 4, 'items': I}); add('end', {'sec': 1350})
            t += timedelta(seconds=500); klem = lambda x: max(1, min(5, round(x))); add('pupil_feedback', {'fun': klem(3.8 + leuk + rng.gauss(0, .8)), 'learned': klem(3.7 + rng.gauss(0, .8))})
    rows.sort(key=lambda r: r[0]); return [[r[0].strftime('%Y-%m-%dT%H:%M:%S.000Z'), r[1], 'escape18-route-18', r[2], r[3], r[4], json.dumps(r[5]), eid()] for r in rows]


def schrijf(pad, rows):
    with open(pad, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(V.E.HEAD); w.writerows(rows)


def stil(f, *a):
    b = io.StringIO()
    with contextlib.redirect_stdout(b): r = f(*a)
    return r, b.getvalue()


def main():
    rng = random.Random(1826); tmp = tempfile.mkdtemp(prefix='letters-'); p = os.path.join(tmp, 'events.csv'); rows = maak(rng); schrijf(p, rows)
    if '--schrijf' in sys.argv: schrijf(sys.argv[sys.argv.index('--schrijf') + 1], rows)
    ok(len(f'{BOUW}-a') <= 60, f'versie met letter: {BOUW}-a ({len(BOUW) + 2} tekens, hoogstens 60)')
    R, uit = stil(V.main, [p, '--trekkingen', '2000']); print(uit); M = R['maten']
    ok(set(M) == {m[0] for m in V.MATEN}, 'alle maten staan er'); ok(-.95 < M['minuten']['d'] < -.4 and M['minuten']['hi'] < 0 and M['minuten']['p'] < .01, f"het verstopte verschil van 40 seconden is gevonden: {M['minuten']['d'] * 60:.0f} s, p {M['minuten']['p']:.3f}")
    ok(M['hulp']['d'] < -.3 and M['hulp']['p'] < .05, f"minder hulp bij a: {M['hulp']['d']:.1f}"); ok(all(M[m]['p'] > .05 for m in ('plezier', 'geleerd', 'eind')), 'plezier, geleerd en eindcheck: geen verschil gemeld'); ok('a is sneller' in uit, 'het verslag past de afgesproken grens van een halve minuut toe')
    ok(not any(r[4] in uit for r in rows), 'geen klascode in het verslag'); ok(M['gaten']['a'] + M['gaten']['b'] > .1, f"gaten geteld: a {M['gaten']['a']:.1f}, b {M['gaten']['b']:.1f}")
    n = sum(V.analyse(V.tweetallen(lees(tmp, maak(random.Random(z), sneller=0, hulp=0)))[0], 300)['maten']['minuten']['p'] < .1 for z in range(40)); ok(n <= 9, f'zonder verschil: {n} van de 40 keer p onder 0,10 (verwacht ongeveer 4)')
    # e18_analyse.py, unchanged, with and without the letter
    kaal = [r[:3] + [re.sub(r'-[ab]$', '', r[3])] + r[4:] for r in rows]; T = []
    for naam, R0 in (('met', rows), ('zonder', kaal)):
        u = os.path.join(tmp, naam); os.makedirs(u); q = os.path.join(u, 'events.csv'); schrijf(q, R0); x = subprocess.run([sys.executable, '-I', os.path.join(REPO, 'tools/e18_analyse.py'), q, '--lessen', REPO, '--uit', u, '--trekkingen', '500'], capture_output=True, text=True)
        if x.returncode: ok(False, 'e18_analyse.py: ' + x.stderr[-300:]); return
        T.append((open(f'{u}/resultaten.md', encoding='utf-8').read(), list(csv.DictReader(open(f'{u}/klassen.csv', encoding='utf-8')))))
    schoon = lambda t: re.sub(r'(route-18-vcycli-[\w.-]+?)(?:-[ab])?(?=[,\s|;)]|$)', r'\1', re.sub(re.escape(tmp) + r'/\w+', '', t)); uniek = lambda t: re.sub(r'(route-18-vcycli-[\w.-]+)(?:, \1)+', r'\1', schoon(t))
    if uniek(T[0][0]) != uniek(T[1][0]): print('\n'.join(difflib.unified_diff(uniek(T[1][0]).splitlines(), uniek(T[0][0]).splitlines(), lineterm='', n=0))[:1500])
    ok(uniek(T[0][0]) == uniek(T[1][0]), 'e18_analyse.py: hetzelfde rapport met en zonder letter'); ok(len(T[0][1]) == len(T[1][1]) == 5 and all({k: v for k, v in a.items() if 'versie' not in k} == {k: v for k, v in b.items() if 'versie' not in k} for a, b in zip(T[0][1], T[1][1])), 'e18_analyse.py: vijf klassen, dezelfde getallen per klas')
    # edges
    x = maak(random.Random(5), klassen=1); een = [r for r in x if not r[3].endswith('-b')] ; b1 = next(r[5] for r in x if r[3].endswith('-b')); een += [r for r in x if r[5] == b1]
    P, _, _ = V.tweetallen(lees(tmp, een)); ok(not V.analyse(P, 50)['maten'], 'een klas met 1 tweetal b telt niet mee'); ok('Te weinig tweetallen' in V.verslag(V.analyse(P, 50)), 'en het verslag zegt dat')
    P, z, _ = V.tweetallen(lees(tmp, kaal)); ok(not P and z > 100, f'regels zonder letter: niet meegeteld, wel gemeld ({z})'); ok(not V.tweetallen(lees(tmp, [r[:2] + ['escape18-verzekerd'] + r[3:] for r in rows]))[0], 'een andere les telt niet')
    ok(len(V.tweetallen(lees(tmp, rows + rows))[0]) == len(V.tweetallen(lees(tmp, rows))[0]) == 65, 'een dubbele regel (zelfde eid) telt een keer'); k = rows[0][4]; ok(len(V.tweetallen(lees(tmp, rows), {k})[0]) == 52, 'een klas overslaan kan'); ok(len(V.tweetallen(lees(tmp, [r[:4] + ['TST' + r[4][3:]] + r[5:] for r in rows]))[0]) == 0, 'testcodes tellen niet')


def lees(tmp, rows):
    p = os.path.join(tmp, 'x.csv'); schrijf(p, rows); return V.E.lees_events(p, False, None, None, set(), [])


if __name__ == '__main__':
    main(); print('letters:', 'OK' if not bad else f'{len(bad)} fout'); sys.exit(1 if bad else 0)
