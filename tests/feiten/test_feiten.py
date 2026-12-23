"""Tests voor de feitenbank. Draaien: python3 -m unittest discover -s tests/feiten   (alleen standaardbibliotheek, geen internet).
De tests gebruiken een vaste peildatum, zodat ze niet vanzelf rood worden als een feit verloopt. Dat is het werk van check.py."""
import contextlib, copy, csv, io, json, sys, tempfile, unittest
from pathlib import Path

WORTEL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(WORTEL / 'tools' / 'feiten'))
sys.dont_write_bytecode = True
import bouw, check, kern, zoek  # noqa: E402

FEIT = {'id': 'eigen-risico', 'thema': 'zorg', 'titel': 'Eigen risico', 'zin': 'Het verplicht eigen risico is € 400 per jaar.', 'waarde': 400, 'eenheid': 'euro per jaar',
        'geldig_van': '2027-01-01', 'geldig_tot': '2027-12-31', 'voor_wie': 'Iedereen van 18 of ouder.', 'bron': {'naam': 'Rijksoverheid', 'url': 'https://www.rijksoverheid.nl/x'},
        'citaat': 'Vanaf 2027 is dat € 400.', 'gelezen': '2026-12-23', 'volgende_check': '2027-12-15', 'risico': 'hoog', 'zoek': {'patronen': ['eigen risico(?: in 2027)? is {euro}']}, 'gebruikt': [],
        'eerder': [{'waarde': 385, 'van': '2026-01-01', 'tot': '2026-12-31', 'citaat': 'voor 2026 is € 385', 'url': 'https://www.rijksoverheid.nl/x'}]}


def feit(**k):
    return dict(copy.deepcopy(FEIT), _bestand='zorg.json', **k) if not set(k) & set(FEIT) else {**copy.deepcopy(FEIT), '_bestand': 'zorg.json', **k}


def stuk(tekst, veld='rooms[0].remember', verhaal=False, bestand='les.json'):
    return {'bestand': bestand, 'veld': veld, 'tekst': tekst, 'omgeving': tekst, 'verhaal': verhaal}


def oordelen(f, *teksten, **k):
    return [t['oordeel'] for t in kern.zoek_feit(f, [stuk(t, **k) for t in teksten])]


class Waarden(unittest.TestCase):
    def test_getal(self):
        for s, n in {'€ 1.511': 1511, '9,56': 9.56, '9.56': 9.56, '43,017': 43017, '43.017': 43017, '1.154,60': 1154.6, '1,154.60': 1154.6, 'vier': 4, 'één': 1, '2,70': 2.7}.items():
            self.assertEqual(kern.getal(s), n, s)
        self.assertIsNone(kern.getal('veel'))

    def test_norm(self):
        self.assertEqual(kern.norm('1 May'), kern.norm('1 mei'))
        self.assertEqual(kern.norm('15th of January'), '15 januari')
        self.assertEqual(kern.norm('May 1'), '1 mei')
        self.assertEqual(kern.norm('0800-8115', 'telefoonnummer'), kern.norm('0800 81 15', 'telefoonnummer'))

    def test_toon(self):
        self.assertEqual(kern.toon(9.56, 'euro per uur'), '€\u00a09,56 per uur')
        self.assertEqual(kern.toon(43017, 'euro per jaar'), '€\u00a043.017 per jaar')
        self.assertEqual(kern.toon(2.7, 'procent'), '2,70%')
        self.assertEqual(kern.toon(1, 'maanden'), '1 maand')

    def test_letterlijk_alleen_bij_een_eigen_waarde(self):
        self.assertIsNone(kern.letterlijk(400, 'euro'))
        self.assertIsNone(kern.letterlijk(14, 'dagen'))
        p = kern.letterlijk(9.56, 'euro per uur')
        self.assertTrue(p.search('minstens € 9,56 per uur') and p.search('€9.56'))
        self.assertFalse(p.search('19,56') or p.search('9,567') or p.search('109,56'))
        self.assertTrue(kern.letterlijk(43017, 'euro').search('43,017'))


class Herkennen(unittest.TestCase):
    def test_goed_oud_en_anders(self):
        f = feit()
        self.assertEqual(oordelen(f, 'Het eigen risico is € 400 per jaar.'), [kern.GOED])
        self.assertEqual(oordelen(f, 'In 2026 was het eigen risico lager: het eigen risico is € 385.'), [kern.OUD])
        self.assertEqual(oordelen(f, 'Het eigen risico is € 385 per jaar.'), [kern.OUD_KAAL])
        self.assertEqual(oordelen(f, 'Het eigen risico is € 450 per jaar.'), [kern.ANDERS])

    def test_verhaal_mag_verzonnen_zijn(self):
        self.assertEqual(oordelen(feit(), 'Het eigen risico is € 450.', verhaal=True), [kern.VERHAALTJE])
        self.assertEqual(zoek.verschillen([{'oordeel': kern.VERHAALTJE}]), [])

    def test_oud_naast_nieuw_is_een_vergelijking(self):
        f = feit(waarde=9.56, eenheid='euro per uur', zoek={'patronen': [], 'context': 'minimumloon'}, eerder=[dict(FEIT['eerder'][0], waarde=7.5)])
        self.assertCountEqual(oordelen(f, 'Minimumloon per uur, 18 jaar: € 7,50 € 9,56 en verder niets bijzonders.'), [kern.OUD, kern.GOED])
        self.assertEqual(oordelen(f, 'Een broodje kost € 7,50 en een ander broodje € 9,56.'), [])

    def test_gebruikt_en_uitzondering(self):
        ts = kern.zoek_feit(feit(), [stuk('Het eigen risico is € 400.', f'rooms[{i}].a') for i in (10, 2)] + [stuk('Het eigen risico is € 50 per schade.')])
        self.assertEqual(kern.gebruikt(ts), [{'bestand': 'les.json', 'velden': ['rooms[2].a', 'rooms[10].a']}])
        u = [{'feit': 'eigen-*', 'bestand': 'les*.json', 'tekst': 'per schade', 'reden': 'laptop'}]
        self.assertEqual([bool(kern.uitzondering(t, u)) for t in ts], [False, False, True])

    def test_wezen(self):
        s = [stuk('De boete is hoogstens € 325 (Rijksoverheid).'), stuk('Een pizza kost € 12.'), stuk('Het eigen risico is € 400 (Rijksoverheid).')]
        self.assertEqual([w['getal'] for w in zoek.wezen(s, kern.zoek_feit(feit(), s))], ['€ 325'])


class Lezen(unittest.TestCase):
    def test_json_velden(self):
        d = {'sources': {'a': {'name': '€ 400'}}, 'rooms': [{'remember': 'Het is <b>€&nbsp;400</b>.', '_bron': {'x': '€ 400'}, 'docs': {'brief': {'lines': [['1', '€ 9 korting']]}}}]}
        s = list(kern.stukken_json('x.json', json.dumps(d)))
        self.assertEqual([(x['veld'], x['tekst'], x['verhaal']) for x in s if '€' in x['tekst']],
                         [('rooms[0].remember', 'Het is € 400 .', False), ('rooms[0].docs.brief.lines[0][1]', '€ 9 korting', True)])

    def test_html_regels(self):
        t = '<style>a{top:9px}</style>\n<p>Je krijgt 14 dagen</p>\n<script>var a="' + 'x' * 1600 + '","binnen 21 dagen";</script>'
        s = [(x['veld'], x['tekst']) for x in kern.stukken_tekst('a.html', t)]
        self.assertIn(('regel 2', 'Je krijgt 14 dagen'), s)
        self.assertIn(('regel 3', 'binnen 21 dagen'), s)
        self.assertFalse(any('9px' in x for _, x in s))

    def test_gebouwde_les_telt_niet_dubbel(self):
        namen = {'verzekerd/index.html', 'g/rotterdam/verzekerd/index.html', 'eerste-maand/index.html', kern.LESDATA + 'verzekerd.json', kern.LESDATA + 'g__rotterdam__verzekerd.json', 'feiten/index.html'}
        self.assertEqual({n for n in namen if kern._mee(n, namen)}, {'eerste-maand/index.html', kern.LESDATA + 'verzekerd.json', kern.LESDATA + 'g__rotterdam__verzekerd.json'})


class Schema(unittest.TestCase):
    def test_goed_feit(self):
        self.assertEqual(kern.schemafouten([feit()]), [])

    def test_fouten(self):
        for k, wat in ((dict(risico='groot'), 'risico'), (dict(citaat='een twee ' * 8), 'citaat'), (dict(gelezen='23-12-2026'), 'gelezen'), (dict(thema='sport'), 'thema'),
                       (dict(geldig_tot='2026-01-01'), 'geldig_van'), (dict(zin='Een zin \u2014 met streep'), 'gedachtestreepjes'), (dict(zoek={'patronen': ['zonder waarde']}), 'patroon'),
                       (dict(bron={'naam': 'x', 'url': 'http://x'}), 'bron')):
            self.assertTrue(any(wat in f for f in kern.schemafouten([feit(**k)])), k)
        self.assertTrue(any('bestaat al' in f for f in kern.schemafouten([feit(), feit()])))

    def test_schrijven_verandert_niets(self):
        with tempfile.TemporaryDirectory() as d:
            kern.schrijf_bank(kern.laad_bank(), d)
            for p in kern.BANK.glob('*.json'):
                self.assertEqual((Path(d) / p.name).read_text(encoding='utf-8'), p.read_text(encoding='utf-8'), p.name)


class Controle(unittest.TestCase):
    def test_datums(self):
        soort = lambda f, d: [e for e, _ in check.datumregels([f], kern.datum(d))]
        self.assertEqual(soort(feit(), '2027-12-15'), [])
        self.assertEqual(soort(feit(), '2027-12-16'), [check.FOUT])
        self.assertEqual(soort(feit(risico='midden'), '2027-12-16'), [check.LETOP])
        self.assertEqual(soort(feit(geldig_tot='2027-06-30'), '2027-07-01'), [check.FOUT])

    def test_paginas(self):
        f = feit()
        ts = zoek.zoek_alles([f], [stuk('Het eigen risico is € 450.'), stuk('Voor 2026: het eigen risico is € 385.', bestand='oud.json')], [])
        self.assertEqual([e for e, _ in check.paginaregels([f], ts, kern.datum('2026-12-23'))], [check.FOUT])
        self.assertEqual([e for e, _ in check.paginaregels([f], ts, kern.datum('2027-01-01'))], [check.FOUT, check.LETOP])

    def test_netwerk_zonder_internet(self):
        antw = lambda s, t='': lambda url: (s, t)
        r = lambda s, t='', **k: [e for e, _ in check.netwerkregels([feit(**k)], antw(s, t))]
        self.assertEqual(r(200, '<p>Vanaf 2027 is dat <b>&euro;&nbsp;400.</b></p>'), [])
        self.assertEqual(r(200, 'iets anders'), [check.FOUT])
        self.assertEqual(r(200, 'iets anders', risico='laag'), [check.LETOP])
        self.assertEqual(r(404), [check.FOUT])
        self.assertEqual(r(403), [check.LETOP])
        self.assertEqual(r(None), [check.LETOP])


class EchteBank(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.feiten = kern.laad_bank()

    def test_vorm_en_aantal(self):
        self.assertEqual(kern.schemafouten(self.feiten), [])
        self.assertGreaterEqual(len(self.feiten), 40)

    def test_bank_en_paginas_kloppen(self):
        """Op de dag van de laatste lezing: geen fouten. Zo valt een nieuw verschil meteen op, maar wordt de test niet vanzelf rood."""
        uit = io.StringIO()
        with contextlib.redirect_stdout(uit):
            code = check.main(['--datum', max(f['gelezen'] for f in self.feiten)])
        self.assertEqual(code, 0, uit.getvalue())

    def test_downloads(self):
        m = bouw.bestanden(self.feiten)
        r = list(csv.reader(io.StringIO(m['feiten/download/feitenbank.csv'].lstrip('\ufeff')), delimiter=';'))
        self.assertEqual(r[0], bouw.KOLOMMEN)
        self.assertEqual({len(x) for x in r}, {len(bouw.KOLOMMEN)})
        self.assertEqual(len(r) - 1, len(self.feiten))
        j = json.loads(m['feiten/download/feitenbank.json'])
        self.assertEqual([f['id'] for f in j['feiten']], [x[0] for x in r[1:]])
        self.assertIn('Nog niet besloten', j['licentie'])

    def test_werklijst(self):
        w = check.werklijst(self.feiten, kern.datum('2027-01-10'))
        self.assertIn('ov-schuld-daarna', w)
        self.assertNotIn('eigen-risico', w)


if __name__ == '__main__':
    unittest.main()
