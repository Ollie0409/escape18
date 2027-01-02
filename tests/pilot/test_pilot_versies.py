"""Tests voor tools/pilot_versies.py, op verzonnen gegevens. Geen echte klas, geen uitkomst van de pilot, geen internet.

  python3 -m unittest discover -s tests/pilot          alle tests (ongeveer 15 seconden; ook stap 6 van make.py check)
  python3 tests/pilot/test_pilot_versies.py --kracht    hoe vaak de regels een vorm of letter aanwijzen, bij een bekend verschil (3 minuten)

De verzonnen klassen: 13 tweetallen (soms wat meer of minder), plezier rond het midden van de schaal, drie van de vier tweetallen geven een cijfer,
de helft haalt 3 of 4 goed (dat geeft de meeste ruis), en een tiende van alle verschil zit tussen klassen. Alles is gekozen, niets is gemeten.
"""
import contextlib, csv, io, json, math, random, re, sys, tempfile, unittest
from datetime import datetime, timedelta
from pathlib import Path

WORTEL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(WORTEL / 'tools')); sys.dont_write_bytecode = True
import pilot_versies as V  # noqa: E402

V12, V13, GOK = 'route-18-v1.2-20270101-aaaaaaa', 'route-18-v1.3-20270101-bbbbbbb', 'route-18-vcycli-1.2-20270101-ccccccc'
YARA = 'route-18-vyara-1.0-20270101-ddddddd'
CODES = ['QWERA', 'QWERB', 'QWERC', 'QWERD', 'QWERE', 'QWERF', 'QWERG', 'QWERH', 'QWERJ']
KAMERS = ['z1-kiezen', 'z2-beginnen', 'z3-aanmelden', 'z4-kijken']
AZ = 'abcdefghijklmnopqrstuvwxyz0123456789'
SD, ICC = 1.05, 0.10


def check(rng, vorm, fase, goed):
    zeker = rng.randint(1, 3); juist = set(rng.sample(range(4), goed)); naam = 'C' if vorm == 'A' else 'B'
    items = [{'q': f'{naam}{i + 1}', 'right': i in juist, 'choice': 'x', 'conf': zeker} for i in range(4)] + [{'q': 'X' + vorm, 'right': True, 'choice': 'x', 'ctl': True}]
    return {'phase': fase, 'form': vorm, 'score': goed, 'max': 4, 'items': items}


def les(rng, code, versie, begin, n=13, plezier=3.0, slaag=0.5, uit=0.0, vast=0, letters=False, sneller=0.0, opdrachten=True, geef=0.75, klas_ruis=True, stop=0.0):
    """Events of one made-up class. plezier: true mean; slaag: chance of 3 or 4 right; vast: pairs with a silence of 3 minutes; sneller: seconds per task faster with letter a."""
    ev, s = [], math.sqrt(ICC) if klas_ruis else 0
    leuk, slaag = plezier + rng.gauss(0, s * SD), min(.98, max(.02, slaag + rng.gauss(0, s * .5))) if klas_ruis else slaag
    for i in range(n):
        sessie = ''.join(rng.choice(AZ) for _ in range(10)); l = rng.choice('ab') if letters else ''; v = f'{versie}-{l}' if l else versie
        t = begin + timedelta(seconds=rng.uniform(0, 60)); T0 = [t]
        def bij(typ, data, na=0.0):
            T0[0] += timedelta(seconds=na)
            ev.append({'t': T0[0], 'type': typ, 'slug': 'route-18', 'version': v, 'cls': code, 'session': sessie, 'data': data})
        bij('start', {'variant': 'basis', 'lang': 'nl'}); bij('check', check(rng, 'A', 'start', rng.randint(0, 3)), 90); klok = T0[0]
        if opdrachten:
            for z, kamer in enumerate(KAMERS):
                sec = max(40, rng.gauss(200, 20) - (sneller if l == 'a' else 0))
                for q in range(3):
                    bij('answer', {'room': kamer, 'q': f'q{q}', 'choice': 'x', 'first': rng.random() < .65, 'tries': 1, 'hint': False, 'sec': round(sec / 3), 'right': True}, sec / 3 + 3 + (180 if i < vast and z == 1 and q == 1 else 0))
                bij('room', {'room': kamer, 'sec': round(sec)}, 2)
        weg = rng.random() < stop; af = not (rng.random() < uit)
        bij('lock', {'opened': af, 'sec': 1200}, 60)
        if not weg:
            bij('check', check(rng, 'B', 'end', rng.randint(3, 4) if rng.random() < slaag else rng.randint(0, 2)), 90); bij('end', {'sec': round((T0[0] - klok).total_seconds())})
            if rng.random() < geef:
                bij('pupil_feedback', {'fun': max(1, min(5, round(rng.gauss(leuk, math.sqrt(1 - s * s) * SD)))), 'learned': rng.randint(2, 5)}, 40)
    return ev


def week(rng, vormen, **per_vorm):
    """One teacher, one week: a class per form in the order given. per_vorm: settings per form, e.g. gok=dict(plezier=4)."""
    naam = {V13: 'v13', GOK: 'gok', V12: 'v12', YARA: 'yara'}; ev = []
    for i, v in enumerate(vormen):
        ev += les(rng, CODES[i], v, datetime(2027, 1, 11 + i // 2, 9 + 3 * (i % 2)), **per_vorm.get(naam[v], {}))
    return sorted(ev, key=lambda e: e['t'])


def register(vormen, keuze=None, docent='B', **extra):
    return [{**V.LEEG, 'code': CODES[i], 'docent': docent, 'week': 2, 'volgorde': i + 1, 'versie': V.versie_van(v), 'leerlingen': 26, 'handen': 13, 'regel': i + 2,
             'keuze': keuze if i == 0 else None, **extra} for i, v in enumerate(vormen)]


OM_EN_OM = [GOK, V13, GOK, V13, GOK]


def oordeel(rng, vormen=OM_EN_OM, keuze='Gok kijk doe', reg=None, X='Gok kijk doe', Y='v1.3', **k):
    K = V.klassen(V.tweetallen(week(rng, vormen, **k)), reg or register(vormen, keuze), [], [])
    return V.besluit(K, X, Y), K


def schrijf_events(pad, ev, tijd=True):
    with open(pad, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(V.E.HEAD)
        for i, e in enumerate(ev):
            t = e['t']; w.writerow([f'{t.month}/{t.day}/{t.year}' + (f' {t.hour}:{t:%M:%S}' if tijd else ''), e['type'], 'escape18-' + e['slug'], e['version'], e['cls'], e['session'], json.dumps(e['data']), f'e{i:07d}'])


def schrijf(pad, kop, rijen):
    Path(pad).write_text('\n'.join([kop] + [','.join(map(str, r)) for r in rijen]) + '\n', encoding='utf-8')


def draai(*args):
    b = io.StringIO()
    with contextlib.redirect_stdout(b):
        code = V.main([str(a) for a in args])
    return code, b.getvalue()


REG_KOP, BRIEF_KOP = 'klascode,week,docent,volgorde,versie,leerlingen,handen,keuze', 'klascode,letter,v1,v2,v3,v4,v5,v6'
RUSTIG = dict(klas_ruis=False, geef=1.0)


class Tabel(unittest.TestCase):
    def test_versies(self):
        for v, naam in ((V12, 'v1.2'), (V13, 'v1.3'), (GOK, 'Gok kijk doe'), (GOK + '-a', 'Gok kijk doe'), (YARA, 'Yara'), ('route-18-vbram-1.0-20270101-abc', 'Bram'),
                        ('route-18-vzeker-1.0-20270101-abc', 'Zeker weten'), ('route-18-vcycli-1.0-20270101-abc', None), ('route-18-v1.0-20261211-6a96b40', 'v1.0'), ('route-18-v1.1-20261218-3151163', 'v1.1'), ('route-18-v1.2-20261225-ed211f6', 'v1.2'),
                        ('route-18-v1.3-20261226-f03b3d5', 'v1.3'), ('route-18-vcycli-1.2-20261226-1275cc8-a', 'Gok kijk doe'), ('route-18-vcycli-1.2-20261226-1275cc8-b', 'Gok kijk doe'),
                        ('route-18-vbram-1.0-20261226-c29d623', 'Bram'), ('route-18-vzeker-1.0-20261226-55ca751', 'Zeker weten'), ('route-18-vyara-1.0-20261226-244f198', 'Yara'),
                        ('route-18-v1.4-20270101-abc', None), ('route-18-vnieuw-1.0-20270101-abc', None), ('onbekend', None), ('', None)):
            self.assertEqual(V.versie_van(v), naam, v)
        for v, naam in (('v1.3b', 'Gok kijk doe'), ('Gok, kijk, doe', 'Gok kijk doe'), ('1.3', 'v1.3'), ('zeker', 'Zeker weten'), ('v9', None)):
            self.assertEqual(V.versie_uit_register(v), naam, v)
        self.assertEqual(V.LETTER.search(GOK + '-b').group(1), 'b'); self.assertIsNone(V.LETTER.search(GOK))

    def test_builds_in_de_repo(self):
        """The version strings of the pages that are in the repository now: a form with a new string may not become unknown."""
        P = json.loads((WORTEL / 'tools' / 'lesfabriek' / 'src' / 'pages.json').read_text(encoding='utf-8')); gezien = 0
        for pagina, naam in (('route-18', 'v1.2'), ('route-18-v11', 'v1.1'), ('route-18-v13', 'v1.3'), ('route-18-cycli', 'Gok kijk doe'), ('route-18-bram', 'Bram'), ('route-18-zeker', 'Zeker weten'), ('route-18-yara', 'Yara')):
            b = (P.get(pagina) or {}).get('build')
            if b and '-vcycli-1.0-' not in b:  # 1.0 was de proefles van december
                gezien += 1; self.assertEqual(V.versie_van(b), naam, b); self.assertEqual(V.versie_van(b + '-a'), naam, b)
        self.assertGreaterEqual(gezien, 2)

    def test_briefje(self):
        self.assertEqual([V.hokje('v1', '4'), V.hokje('v1', '6'), V.hokje('v2', 'maakt me niet uit'), V.hokje('v2', '3'), V.hokje('v4', 'Te Veel'), V.hokje('v5', 'mijn eigen'), V.hokje('v5', '')],
                         ['4', None, 'maakt me niet uit', 'nee', 'te veel', 'mijn eigen stap', None])


class Tweetal(unittest.TestCase):
    """Every number of one pair, counted by hand."""
    def ev(self, rijen):
        t = datetime(2027, 1, 12, 9); uit = []
        for sec, typ, d in rijen:
            uit.append({'t': t + timedelta(seconds=sec), 'type': typ, 'slug': 'route-18', 'version': V12, 'cls': 'QWERA', 'session': 's1', 'data': d})
        return uit

    def test_maten(self):
        rng = random.Random(1); eind = check(rng, 'B', 'end', 3)
        for i in eind['items']:
            i['conf'] = 3 if not i.get('ctl') else 1
        a = lambda q, first, sec: {'room': 'z1-kiezen', 'q': q, 'first': first, 'tries': 1, 'hint': False, 'sec': sec, 'right': True}
        p, = V.tweetallen(self.ev([(0, 'start', {}), (60, 'check', check(rng, 'A', 'start', 1)), (100, 'answer', a('q1', True, 30)), (230, 'answer', a('q2', False, 60)), (400, 'answer', a('q3', True, 45)),
                                   (410, 'room', {'room': 'z1-kiezen', 'sec': 330}), (700, 'answer', {**a('q4', True, 20), 'room': 'z2-beginnen'}), (720, 'lock', {'opened': False, 'sec': 600}),
                                   (730, 'lock', {'opened': True, 'sec': 610}), (960, 'check', eind), (960, 'end', {'sec': 900}), (990, 'pupil_feedback', {'fun': 4, 'learned': 2})]))
        self.assertEqual((p['plezier'], p['geleerd'], p['eind'], p['eind3'], p['winst'], p['zekerfout'], p['eerste'], p['minuten'], p['uit'], p['missie']), (4, 2, 3, True, 2, .25, .75, 15, False, 5.5))
        self.assertEqual((p['gaten'], p['vast']), (2, True))       # 130 - 60 = 70 s en 170 - 45 = 125 s; de sprong naar zaak 2 telt niet

    def test_niet_af(self):
        rng = random.Random(2); s = [(0, 'start', {}), (60, 'check', check(rng, 'A', 'start', 1))]
        p, = V.tweetallen(self.ev(s + [(900, 'lock', {'opened': False, 'sec': 800}), (990, 'check', check(rng, 'B', 'end', 2))])); self.assertTrue(p['uit'] and p['beide'])
        p, = V.tweetallen(self.ev(s + [(900, 'lock', {'opened': True, 'sec': 800})])); self.assertTrue(p['uit'] and not p['beide'])
        p, = V.tweetallen(self.ev(s + [(990, 'check', check(rng, 'B', 'end', 2)), (1500, 'lock', {'opened': True, 'sec': 1400})])); self.assertFalse(p['uit'])  # slot na de eindcheck mag ook
        self.assertIsNone(p.get('gaten')); self.assertIsNone(p['eerste'])


class Husselen(unittest.TestCase):
    def test_exact(self):
        r = V.vergelijk([([4.0, 4.2, 4.4], [3.0, 3.5])])
        self.assertEqual((r['n'], r['exact'], round(r['p'], 3), round(r['dek'], 3)), (10, True, .2, .8))
        self.assertAlmostEqual(r['lo'], 4.0 - 3.5); self.assertAlmostEqual(r['hi'], 4.4 - 3.0)     # laagste min hoogste, en hoogste min laagste
        self.assertIsNone(V.vergelijk([([1.0], [])])); self.assertIsNone(V.vergelijk([([4.0], [3.0])])['dek'])
        self.assertEqual(V.vergelijk([([4.0], [3.0])] * 4)['n'], 16)

    def test_interval_dekt(self):
        rng = random.Random(5); raak = 0
        for _ in range(1500):
            r = V.vergelijk([([.5 + rng.gauss(0, 1) for _ in range(3)], [rng.gauss(0, 1) for _ in range(2)])]); raak += r['lo'] <= .5 <= r['hi']
        self.assertAlmostEqual(raak / 1500, .8, delta=.04)

    def test_loten(self):
        rng = random.Random(6); raak = laag = 0
        for _ in range(150):
            L = [([rng.gauss(m + .5, 1) for _ in range(6)], [rng.gauss(m, 1) for _ in range(7)]) for m in (0, 3, -2, 1, 5)]
            r = V.vergelijk(L, 400); raak += r['lo'] <= .5 <= r['hi']; laag += r['p'] < .1; self.assertFalse(r['exact'])
        self.assertGreater(raak / 150, .82); self.assertGreater(laag / 150, .3)


class Besluit(unittest.TestCase):
    def test_grenzen_liggen_vast(self):
        """The limits were fixed before the first lesson with two forms. A change needs a date and a reason in docs/pilot-vergelijking.md."""
        self.assertEqual((V.G_PLEZIER, V.G_EIND, V.G_UIT, V.G_BEIDE, V.G_GROEP, V.GAT, V.VAST, V.G_VAST, V.MIN_VORM, V.MIN_VERDELINGEN, V.MIN_PAREN, V.MIN_BRIEFJES), (.4, .2, .3, .9, .5, 60, 120, .05, 2, 10, 3, 8))
        self.assertEqual((V.L_KLASSEN, V.L_PER_LETTER, V.L_DEEL, V.L_GRENS), (5, 2, 2 / 3, {'missie': .5, 'plezier': .4, 'eind3': .15}))
        self.assertEqual(V.regel_plezier([([3.5, 3.6, 3.7], [3.2, 3.4])]), 0); self.assertEqual(V.regel_plezier([([3.7, 3.8, 3.9], [3.2, 3.6])]), 1)      # 0,3 punt is te weinig; 0,4 of meer telt
        self.assertEqual(V.regel_plezier([([3.5, 4.4, 4.6], [3.2, 3.6])]), 0); self.assertEqual(V.regel_plezier([([3.2, 3.4, 3.5], [3.9, 4.0])]), -1)    # een klas door elkaar: geen uitslag

    def test_kies(self):
        B, _ = oordeel(random.Random(11), gok=dict(plezier=4.3, slaag=.7, **RUSTIG), v13=dict(plezier=3.0, slaag=.6, **RUSTIG))
        self.assertEqual((B['uitkomst'], B['wie']), ('kies', 'Gok kijk doe'), B['reden']); self.assertIn('geen getal spreekt ertegen', B['reden'])

    def test_kies_andersom(self):  # de vorm met twee klassen kan ook winnen, en de volgorde van X en Y maakt niet uit
        k = dict(gok=dict(plezier=3.0, **RUSTIG), v13=dict(plezier=3.4, **RUSTIG))
        for X, Y in (('Gok kijk doe', 'v1.3'), ('v1.3', 'Gok kijk doe')):
            B, _ = oordeel(random.Random(3), keuze='v1.3', X=X, Y=Y, **k); self.assertEqual((B['uitkomst'], B['wie']), ('kies', 'v1.3'), B['reden'])

    def onbeslist(self, stuk, zaad=11, **k):
        k.setdefault('gok', dict(plezier=4.3, slaag=.7, **RUSTIG)); k.setdefault('v13', dict(plezier=3.0, slaag=.6, **RUSTIG)); B, _ = oordeel(random.Random(zaad), **k)
        self.assertEqual((B['uitkomst'], B['wie']), ('onbeslist', None), B['reden']); self.assertIn(stuk, B['reden']); self.assertEqual(B['reden'].count('\n'), 0)

    def test_geen_keuze(self):
        self.onbeslist('de keuze van de docent ontbreekt', keuze=None); self.onbeslist('geen voorkeur', keuze='geen')

    def test_docent_en_plezier_oneens(self):
        self.onbeslist('maar plezier wijst naar v1.3', gok=dict(plezier=2.0, **RUSTIG), v13=dict(plezier=4.3, **RUSTIG))

    def test_getallen_tegen(self):
        self.onbeslist('de eindcheck is', gok=dict(plezier=4.3, slaag=.2, **RUSTIG), v13=dict(plezier=3.0, slaag=.9, **RUSTIG))
        self.onbeslist('was niet op tijd af', gok=dict(plezier=4.3, slaag=.7, uit=.6, **RUSTIG))

    def test_te_weinig(self):
        self.onbeslist('1 tegen 1 klassen is te weinig', vormen=[GOK, V13]); self.onbeslist('2 tegen 2 klassen is te weinig', vormen=[GOK, V13, GOK, V13]); self.onbeslist('4 tegen 1', vormen=[GOK, V13, GOK, GOK, GOK])

    def test_andere_docent(self):
        reg = register(OM_EN_OM, 'Gok kijk doe')
        for r in reg:
            r['docent'] = 'C' if r['versie'] == 'v1.3' else 'B'
        self.onbeslist('geen docent gaf beide vormen', reg=reg)

    def test_combineer(self):
        B, _ = oordeel(random.Random(11), gok=dict(plezier=4.3, vast=1, **RUSTIG), v13=dict(plezier=2.5, **RUSTIG)); self.assertEqual((B['uitkomst'], B['wie']), ('combineer', 'Gok kijk doe'), B['reden'])
        self.assertIn('v1.3 de reserve', B['reden']); self.onbeslist('liep niet schoon', gok=dict(plezier=3.3, vast=1, **RUSTIG)); self.onbeslist('beide checks', gok=dict(plezier=3.2, stop=.3, **RUSTIG))

    def test_een_op_de_twintig_vast(self):
        """1 of 39 pairs stuck is allowed, 2 of 39 is not; and a lesson that stopped is never clean."""
        k = dict(gok=dict(plezier=3.3, slaag=.7, **RUSTIG), v13=dict(plezier=3.0, slaag=.6, **RUSTIG))
        for n, uitkomst in ((0, 'kies'), (1, 'kies'), (2, 'combineer')):
            reg = register(OM_EN_OM, 'Gok kijk doe'); reg[2]['vast'] = n; B, _ = oordeel(random.Random(11), reg=reg, **k); self.assertEqual(B['uitkomst'], uitkomst, B['reden'])
        self.assertIn('2 van de 39 tweetallen zaten langer dan 2 minuten vast, en hoogstens 1 op de 20 mag', B['reden'])
        ev = week(random.Random(11), OM_EN_OM, **k); weg = {e['session'] for e in ev if e['cls'] == CODES[4]}; weg = set(sorted(weg)[:7])
        K = V.klassen(V.tweetallen([e for e in ev if not (e['session'] in weg and e['type'] in ('check', 'end', 'pupil_feedback', 'lock') and e['data'].get('phase') != 'start')]), register(OM_EN_OM, 'Gok kijk doe'), [], [])
        self.assertIn('B5 stopte voor de eindcheck', V.besluit(K, 'Gok kijk doe', 'v1.3')['reden'])

    def test_zonder_eerste_les(self):
        """Lesson 1 alone hides that the end check of the chosen form is low."""
        rng = random.Random(4); ev = []
        for i, v in enumerate(OM_EN_OM):
            ev += les(rng, CODES[i], v, datetime(2027, 1, 11 + i), n=20, slaag={0: 1.0, 1: .6, 2: .45, 3: .6, 4: .4}[i], plezier=3.0, **RUSTIG)
        B = V.besluit(V.klassen(V.tweetallen(ev), register(OM_EN_OM, 'Gok kijk doe'), [], []), 'Gok kijk doe', 'v1.3'); self.assertEqual(B['uitkomst'], 'onbeslist'); self.assertIn('zonder de eerste les', B['reden'])
        self.onbeslist('zonder volgorde', reg=register(OM_EN_OM, 'Gok kijk doe', volgorde=None))

    def test_lege_klas(self):
        reg = register(OM_EN_OM + [GOK], 'Gok kijk doe'); self.onbeslist('geen bruikbare gegevens uit B6', reg=reg)   # een les zonder gegevens mag niet stil verdwijnen

    def test_vorm_zonder_opdrachten(self):
        V5 = [YARA, V13, YARA, V13, YARA]; k = dict(vormen=V5, X='Yara', Y='v1.3', yara=dict(plezier=4.2, slaag=.7, opdrachten=False, **RUSTIG), v13=dict(plezier=3.0, slaag=.6, **RUSTIG))
        B, K = oordeel(random.Random(11), keuze='Yara', **k); self.assertEqual(B['uitkomst'], 'onbeslist'); self.assertIn('niet gemeten (vul de kolom vast in)', B['reden']); self.assertIsNone(V.waarde(K[0], 'eerste'))
        B, _ = oordeel(random.Random(11), reg=register(V5, 'Yara', vast=0), **k); self.assertEqual((B['uitkomst'], B['wie']), ('kies', 'Yara'), B['reden'])
        B, _ = oordeel(random.Random(11), reg=register(V5, 'Yara', vast=1), **k); self.assertEqual(B['uitkomst'], 'combineer', B['reden'])

    def test_meer_docenten(self):
        """Two teachers with both forms: compared within each teacher, and the votes have to agree."""
        rng = random.Random(8); vormen = [GOK, V13, GOK, V13, GOK, GOK, V13]; ev = week(rng, vormen, gok=dict(plezier=4.3, slaag=.7, **RUSTIG), v13=dict(plezier=3.0, slaag=.6, **RUSTIG)); P = V.tweetallen(ev)
        reg = register(vormen, 'Gok kijk doe')
        for r, n in ((reg[5], 1), (reg[6], 2)):
            r['docent'], r['volgorde'] = 'C', n
        self.assertEqual(V.besluit(V.klassen(P, reg, [], []), 'v1.3', 'Gok kijk doe')['wie'], 'Gok kijk doe'); reg[6]['keuze'] = 'v1.3'
        self.assertIn('kiezen niet dezelfde vorm', V.besluit(V.klassen(P, reg, [], []), 'v1.3', 'Gok kijk doe')['reden'])


class Letters(unittest.TestCase):
    def r(self, zaad, vormen=(GOK,) * 5, **k):
        return V.letters(V.klassen(V.tweetallen(week(random.Random(zaad), vormen, gok=dict(letters=True, **k))), [], [], []), 'Gok kijk doe')

    def test_bekend_verschil(self):
        R = self.r(21, sneller=45, n=16); self.assertEqual(R['uit'][:2], ('kies', 'a'), R['uit']); q = V.vergelijk(R['lagen']['missie'], 1000)
        self.assertLess(q['lo'], -.75); self.assertGreater(q['hi'], -.75); self.assertLess(q['p'], .01)

    def test_geen_verschil_en_te_weinig(self):
        self.assertEqual(self.r(22)['uit'][0], 'onbeslist'); R = self.r(23, vormen=(GOK,) * 3, sneller=45); self.assertEqual(R['uit'][0], 'onbeslist'); self.assertIn('de regel vraagt er 5', R['uit'][2])
        self.assertIsNone(V.letters([], 'v1.3'))


class Bestanden(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.TemporaryDirectory(); d = Path(self.d.name); self.ev, self.reg, self.br = d / 'events.csv', d / 'register.csv', d / 'briefjes.csv'; rng = random.Random(11)
        self.e = week(rng, OM_EN_OM, gok=dict(plezier=4.3, slaag=.7, letters=True, **RUSTIG), v13=dict(plezier=3.0, slaag=.6, **RUSTIG)); schrijf_events(self.ev, self.e)
        self.rijen = [[CODES[i], '2027-02', 'B', i + 1, 'v1.3b' if v == GOK else 'v1.3', 26, 15 + i, 'v1.3b' if i == 0 else ''] for i, v in enumerate(OM_EN_OM)]; schrijf(self.reg, REG_KOP, self.rijen)
        schrijf(self.br, BRIEF_KOP, [[CODES[i], rng.choice('ab') if v == GOK else '', rng.randint(3, 5), 'ja', 'precies goed', rng.choice(['te veel', 'precies goed']), 'eindspel', ''] for i, v in enumerate(OM_EN_OM) for _ in range(24)])

    def tearDown(self):
        self.d.cleanup()

    def test_alles(self):
        c, uit = draai(self.ev, '--register', self.reg, '--stembriefjes', self.br, '--trekkingen', 300); self.assertEqual(c, 0)
        for stuk in ('Uitkomst: KIES Gok kijk doe', 'Het bewijst niet dat deze vorm beter werkt', '10 manieren om ze te verdelen', 'De kleinste p die kan is 0,20', 'eindspel (100%)', '3 klassen met beide letters', '51 van 78', 'maand/dag/jaar'):
            self.assertIn(stuk, uit)
        for geheim in CODES + [e['session'] for e in self.e]:
            self.assertNotIn(geheim, uit)
        self.assertNotRegex(uit, '[\u2013\u2014]'); self.assertEqual(sorted(p.name for p in Path(self.d.name).iterdir()), ['briefjes.csv', 'events.csv', 'register.csv'])

    def test_ontbrekende_bestanden(self):
        c, uit = draai(self.ev, '--trekkingen', 50); self.assertEqual(c, 0); self.assertIn('Geen register meegegeven', uit); self.assertIn('geen docent gaf beide vormen', uit); self.assertNotIn('KIES', uit)
        c, uit = draai('weg.csv', '--register', self.reg, '--stembriefjes', self.br); self.assertEqual(c, 0); self.assertIn('Geen events gevonden', uit); self.assertIn('51 van 78', uit); self.assertIn('Uitkomst: ONBESLIST', uit); self.assertNotIn('KIES', uit)
        c, uit = draai('--stembriefjes', self.br); self.assertEqual(c, 0); self.assertIn('eindspel (100%)', uit); self.assertEqual(draai()[0], 1); self.assertEqual(draai('weg.csv', '--register', 'weg.csv')[0], 1)

    def test_weigert_namen(self):
        for kop, rij in ((REG_KOP + ',school', self.rijen[0] + ['x']), ('klascode,naam', ['QWERA', 'x']), (REG_KOP, ['QWERA', 2, 'mevrouw X', 1, 'v1.3', 26, 1, ''])):
            schrijf(self.reg, kop, [rij]); c, uit = draai(self.ev, '--register', self.reg); self.assertEqual(c, 2); self.assertIn('Gestopt', uit); self.assertNotIn('mevrouw', uit)

    def test_zonder_kloktijd(self):
        schrijf_events(self.ev, self.e, tijd=False); c, uit = draai(self.ev, '--register', self.reg, '--trekkingen', 50); self.assertIn('alleen een datum', uit); self.assertIn('Uitkomst: ONBESLIST', uit); self.assertIn('niet gemeten (vul de kolom vast in)', uit)
        schrijf(self.reg, REG_KOP + ',vast', [r + [0] for r in self.rijen]); self.assertIn('KIES Gok kijk doe', draai(self.ev, '--register', self.reg, '--trekkingen', 50)[1])

    def test_datums(self):  # 6 januari staat in de export als 1/6/2027; dat is niet 1 juni
        for e in self.e:
            e['t'] -= timedelta(days=7)
        schrijf_events(self.ev, self.e); self.assertIn(f'Events gelezen: {len(self.e)} ', draai(self.ev, '--trekkingen', 50)[1])

    def test_puntkomma_en_onbekende_versie(self):
        self.reg.write_text(self.reg.read_text().replace(',', ';')); self.assertIn('KIES', draai(self.ev, '--register', self.reg, '--trekkingen', 50)[1])
        for e in self.e:
            e['version'] = e['version'].replace('cycli-1.2', 'nieuw-1.0')
        schrijf_events(self.ev, self.e); uit = draai(self.ev, '--register', self.reg, '--trekkingen', 50)[1]; self.assertIn('Zet hem in de tabel VERSIES', uit); self.assertNotIn('KIES', uit)

    def test_een_code_voor_twee_groepen(self):
        rng = random.Random(12); t = datetime(2027, 1, 12, 9); ev = les(rng, 'QWERA', GOK, t) + les(rng, 'QWERA', V13, t + timedelta(hours=2)); reg = register([GOK, V13]); log = []
        K = V.klassen(V.tweetallen(ev), reg[:1], [], log); self.assertTrue(K[0]['weg'] and any('twee groepen' in x for x in log))
        reg[1]['code'] = 'QWERA'; K = V.klassen(V.tweetallen(ev), reg, [], log); self.assertEqual([(k['versie'], len(k['paren']), k['weg']) for k in K], [('Gok kijk doe', 13, None), ('v1.3', 13, None)])
        ev = les(rng, 'QWERA', GOK, t) + les(rng, 'QWERA', GOK, t + timedelta(hours=8), n=1); K = V.klassen(V.tweetallen(ev), register([GOK]), [], log); self.assertEqual((len(K[0]['paren']), K[0]['weg']), (13, None))
        ev = les(rng, 'QWERA', GOK, t, n=7) + les(rng, 'QWERA', V13, t, n=6); self.assertEqual(V.klassen(V.tweetallen(ev), register([GOK]), [], log)[0]['weg'], 'twee vormen door elkaar')

    def test_verstuurt_en_schrijft_niets(self):
        bron = (WORTEL / 'tools' / 'pilot_versies.py').read_text(encoding='utf-8'); self.assertNotRegex(bron, r"urllib|http\.|socket|requests|subprocess|open\([^)]*'[wax]|write_text"); self.assertNotRegex(bron, '[\u2013\u2014]')


# ---------- hoe vaak wijzen de regels iets aan? (het hele pad: events, tweetallen, klassen, regel) ----------
def klasmaat(rng):
    return max(6, int(rng.gauss(13, 2)))


def tussen(rng, keren, nx, ny, verschil=0.0, eind=0.0):
    """Fun rule for nx classes X against ny classes Y of one teacher: share that calls X, share that calls Y; and how often a number stops a choice for X."""
    n = [0, 0, 0]; vormen = [GOK] * nx + [V13] * ny
    for _ in range(keren):
        ev = [e for i, v in enumerate(vormen) for e in les(rng, CODES[i], v, datetime(2027, 1, 11 + i), n=klasmaat(rng), plezier=3.0 + (verschil if v == GOK else 0), slaag=.5 + (eind if v == GOK else 0), opdrachten=False)]
        D = V.docenten_met_beide(V.klassen(V.tweetallen(ev), register(vormen), [], []), 'Gok kijk doe', 'v1.3'); L = V.plezierlagen(D); r = V.regel_plezier(L) if L else 0
        n[0] += r > 0; n[1] += r < 0; n[2] += bool(V.tegen(D)[0])
    return [x / keren for x in n]


def binnen(rng, keren, k, verschil=0.0):
    """Letter rule on fun within k classes: share that calls a and share that calls b. The letter a gets the true gap."""
    n = [0, 0]
    for _ in range(keren):
        ev = []
        for i in range(k):
            E = les(rng, CODES[i], GOK, datetime(2027, 1, 11 + i), n=klasmaat(rng), letters=True, opdrachten=False, geef=0); laatste = {}
            for e in E:
                laatste[e['session']] = e
            m = 3.0 + rng.gauss(0, math.sqrt(ICC) * SD)
            ev += E + [{**e, 'type': 'pupil_feedback', 'data': {'fun': max(1, min(5, round(rng.gauss(m + (verschil if e['version'].endswith('a') else 0), math.sqrt(1 - ICC) * SD)))), 'learned': 3}} for e in laatste.values() if rng.random() < .75]
        R = V.letters(V.klassen(V.tweetallen(ev), [], [], []), 'Gok kijk doe'); n[0] += R['regels']['plezier'] > 0; n[1] += R['regels']['plezier'] < 0
    return [x / keren for x in n]


def keuze(rng, keren, vormen, kiest, verschil=0.0):
    """The teacher picks a form that ran clean: how often do the numbers block that pick, and which? verschil: true fun gap for the picked form."""
    n = {'plezier': 0, 'eindcheck': 0, 'zonder de eerste les': 0}
    for _ in range(keren):
        ev = [e for i, v in enumerate(vormen) for e in les(rng, CODES[i], v, datetime(2027, 1, 11 + i), n=klasmaat(rng), plezier=3.0 + (verschil if V.versie_van(v) == kiest else 0), opdrachten=False)]
        B = V.besluit(V.klassen(V.tweetallen(ev), register(vormen, kiest, vast=0), [], []), 'Gok kijk doe', 'v1.3')
        if B['uitkomst'] != 'kies':
            n['plezier' if 'plezier wijst naar' in B['reden'] else 'zonder de eerste les' if 'zonder de eerste les' in B['reden'] else 'eindcheck'] += 1
    return {k: x / keren for k, x in n.items()}


class ValseUitslag(unittest.TestCase):
    """The power sum made before January: 3 against 2 classes with no true gap calls a form 7% of the time each way, 70% at a gap of 1 point;
    5 against 4: 1%; a letter within 5 classes: 7%. The script has to land close to that."""
    def test_vorm(self):
        x, y, _ = tussen(random.Random(31), 700, 3, 2); self.assertTrue(.045 <= x <= .115 and .045 <= y <= .115, (x, y))
        x, y, _ = tussen(random.Random(32), 400, 3, 2, verschil=1.0); self.assertTrue(.60 <= x <= .80 and y <= .01, (x, y))
        x, y, _ = tussen(random.Random(33), 300, 5, 4); self.assertTrue(x <= .03 and y <= .03, (x, y))

    def test_keuze_tegengehouden(self):
        n = keuze(random.Random(35), 300, OM_EN_OM, 'Gok kijk doe'); self.assertTrue(.18 <= sum(n.values()) <= .42, n)

    def test_letter(self):
        x, y = binnen(random.Random(34), 500, 5); self.assertTrue(.03 <= x <= .115 and .03 <= y <= .115, (x, y))


def kracht(keren=2000):
    print(f'Verzonnen klassen, {keren} keer per regel. Deel van de keren dat de regel iets aanwijst.\n'); rng = random.Random(18)
    for nx, ny in ((3, 2), (5, 4)):
        for d in (0, .5, 1.0):
            x, y, stop = tussen(rng, keren, nx, ny, d); print(f'plezierregel, {nx} tegen {ny}, echt verschil {d}: goede vorm {x:.0%}, andere vorm {y:.0%}; een getal houdt een keuze voor de goede vorm tegen: {stop:.0%}')
    print()
    for vormen, naam in ((OM_EN_OM, '3 tegen 2'), (OM_EN_OM + [V13, GOK, V13, GOK], '5 tegen 4')):
        for kiest in ('Gok kijk doe', 'v1.3'):
            for d in (0, 1.0):
                n = keuze(rng, keren, vormen, kiest, d); print(f'docent kiest de vorm met de {"meeste" if kiest == "Gok kijk doe" else "minste"} klassen, {naam}, echt verschil {d}: tegengehouden {sum(n.values()):.0%} (' + ', '.join(f'{k} {x:.0%}' for k, x in n.items()) + ')')
    print()
    for k in (5, 9):
        for d in (0, .5, .8):
            x, y = binnen(rng, keren // 2, k, d); print(f'letterregel (plezier), {k} klassen, echt verschil {d}: goede letter {x:.0%}, andere letter {y:.0%}')


if __name__ == '__main__':
    if '--kracht' in sys.argv:
        kracht()
    else:
        unittest.main()
