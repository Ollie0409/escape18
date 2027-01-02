"""Tests voor De bron. Draaien: python3 -m unittest discover -s tests/bron   (alleen standaardbibliotheek, geen internet)."""
import copy, datetime, json, re, shutil, subprocess, sys, tempfile, unittest
from pathlib import Path
WORTEL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(WORTEL / 'tools' / 'bron'))
import laad, bouw, kern  # noqa: E402

T, F = laad.laad()
OP = {f['id']: f for f in F}
ziet = lambda i, d: laad.toestand(OP[i], d)


class Poort(unittest.TestCase):
    def test_geen_fouten_in_de_feiten(self):
        self.assertEqual(laad.fouten(*laad.laad(alles=True)), [])
        self.assertGreaterEqual(len(F), 100)

    def test_een_tikfout_in_een_bedrag_komt_er_niet_door(self):
        f = copy.deepcopy(F)
        p = next(x for x in f if x['id'] == 'eigen-risico')['periodes'][-1]
        p['w'] = '€ 410'
        self.assertTrue(any('410 staat niet in de officiële zin' in x for x in laad.fouten(T, f)))

    def test_zonder_officiele_zin_of_met_een_andere_site_komt_het_er_niet_door(self):
        f = copy.deepcopy(F)
        f[0]['periodes'][0]['citaat'] = ''
        f[1]['periodes'][0]['url'] = 'https://www.independer.nl/zorg'
        x = ' '.join(laad.fouten(T, f))
        self.assertIn('zonder letterlijke officiële zin', x)
        self.assertIn('geen officiële bron', x)

    def test_waarden_gelijk_aan_de_feitenbank(self):
        """De feitenbank en De bron mogen elkaar nooit tegenspreken."""
        los = {'huurcontract-duur'}
        for b in kern.laad_bank():
            if isinstance(b['waarde'], str) or b['id'] in los:
                continue
            nu = b['geldig_van'] or '2027-01-01'
            tekst = ' '.join(laad._zonderpunt(p['w'] + ' ' + p['bij'] + ' ' + p['zin']) for p in OP[b['id']]['periodes'] if not p['van'] or p['van'] <= nu)
            getal = laad._zonderpunt(re.sub(r'[^\d.,]', '', kern.toon(b['waarde'], 'x')).strip('.,'))
            self.assertRegex(tekst, r'(?<!\d)' + re.escape(getal), b['id'])


class Klok(unittest.TestCase):
    def test_oud_en_nieuw(self):
        for i, oud, nieuw in (('minimumloon-18', '€\u00a07,50', '€\u00a09,56'), ('eigen-risico', '€\u00a0385', '€\u00a0400'), ('zorgtoeslag-hoogste', '€\u00a0129', '€\u00a0140'), ('toeslag-achteraf-2025', '31 december 2026', 'meestal niet'),
                              ('rente-studieschuld', '2,33%', '2,70%'), ('idkaart-vanaf-18', '€\u00a080,10', '€\u00a081,90')):
            self.assertEqual((ziet(i, '2026-12-31')[0], ziet(i, '2026-12-31')[1]['w']), ('nu', oud), i)
            self.assertEqual((ziet(i, '2027-01-01')[0], ziet(i, '2027-01-01')[1]['w']), ('nu', nieuw), i)

    def test_onbekend_bedrag_is_niet_het_oude_bedrag(self):
        for i in ('ov-schuld-eerste-maand', 'ov-schuld-daarna', 'onverzekerd-boete'):
            self.assertEqual(ziet(i, '2027-12-31')[0], 'nu', i)
            self.assertEqual(ziet(i, '2028-01-01')[0], 'check', i)

    def test_bedragen_die_op_1_januari_2027_online_kwamen(self):
        for i, oud, nieuw in (('ov-schuld-eerste-maand', '96,09', '99,31'), ('ov-schuld-daarna', '192,21', '198,65'), ('ov-schuld-verrekenen', '215,64', '222,67'), ('onverzekerd-boete', '529,74', '571,50'), ('kvk-inschrijving', '85,15', '87,55')):
            self.assertEqual((ziet(i, '2026-12-31')[1]['w'], ziet(i, '2027-01-01')), ('€\u00a0' + oud, ('nu', next(p for p in OP[i]['periodes'] if p['w'] == '€\u00a0' + nieuw))), i)

    def test_zomer(self):
        self.assertEqual(ziet('aanvullende-beurs-mbo-thuis', '2027-07-31')[1]['w'], '€\u00a0452,81')
        self.assertEqual(ziet('aanvullende-beurs-mbo-thuis', '2027-08-01')[1]['w'], '€\u00a0456,39')
        self.assertEqual(ziet('lesgeld-mbo', '2027-08-01')[1]['w'], '€\u00a01.554')
        self.assertEqual(ziet('collegegeld', '2027-08-31')[1]['w'], '€\u00a02.694')
        self.assertEqual(ziet('collegegeld', '2027-09-01')[1]['w'], '€\u00a02.771')
        self.assertEqual(ziet('minimumloon-18', '2027-07-01')[0], 'check')

    def test_niets_blijft_langer_dan_een_jaar_geel(self):
        for f in F:
            for p in f['periodes']:
                self.assertLessEqual((kern.datum(p['na']) - kern.datum(p['gelezen'])).days, 365, f['id'])
                if p['tot']:
                    self.assertLessEqual(p['na'], p['tot'], f['id'])


class Uitzonderingen(unittest.TestCase):
    """De fout die een controle op 24 december vond, was steeds dezelfde: het citaat klopte, maar het was niet de hele regel."""
    def test_bij_elk_feit_is_gezocht(self):
        _, f = laad.laad(alles=True)
        self.assertEqual({x['id'] for x in f}, set(json.loads(laad.UITZ.read_text(encoding='utf-8'))['feiten']))
        f = copy.deepcopy(F)
        f[0]['uitz'] = None
        self.assertTrue(any('niemand zocht naar uitzonderingen' in x for x in laad.fouten(T, f)))

    def test_de_bekende_uitzonderingen_staan_er(self):
        for i, dag, woorden in (('huurtoeslag-huur-jong', '2026-12-31', ('kind', 'handicap', '932,93')), ('huurtoeslag-huur-jong', '2027-01-01', ('kind', 'handicap', '959,71')), ('huurtoeslag-leeftijd', '2027-01-01', ('kind', 'handicap')),
                                ('studiefinanciering-mbo-start', '2027-01-01', ('1 januari, 1 april, 1 juli of 1 oktober',)), ('kinderbijslag', '2027-01-01', ('1 januari, 1 april, 1 juli of 1 oktober',)),
                                ('toeslag-achteraf-2025', '2027-01-01', ('meestal', 'uitstel')), ('toeslag-achteraf', '2027-01-01', ('uitstel',)), ('duo-aanmaning', '2026-12-31', ('€\u00a0500',)),
                                ('onderhoudsplicht', '2027-01-01', ('handicap',)), ('eigen-risico', '2027-01-01', ('vanaf 18 jaar',)), ('borg-terug', '2027-01-01', ('30 dagen',))):
            for w in woorden:
                self.assertIn(w, ziet(i, dag)[1]['zin'], i)
        for i in ('onverzekerd-auto', 'onverzekerd-brommer', 'apk-boete'):
            self.assertIn('geschorst', OP[i]['letop'], i)

    def test_de_voorwaarde_bij_de_uitzondering_staat_er_ook(self):
        """De derde controle (24 december, ochtend): het citaat stopte steeds net voor de zin die de uitzondering weer inperkt."""
        _, alles = laad.laad(alles=True)
        op = {f['id']: f for f in alles}
        for i, letop, citaat in (('bijstand-zoektijd', ('partner van 27 of ouder', 'nog wel zelf 4 weken'), 'U moet wel zelf 4 weken op zoek gaan'),
                                 ('toeslag-achteraf-2025', ('in 2025 al', 'in dat jaar stop'), 'alleen opnieuw aanvragen voor het jaar waarin u deze hebt stopgezet'),
                                 ('toeslag-achteraf', ('in 2026 al', 'in dat jaar stop'), 'alleen opnieuw aanvragen voor het jaar waarin u deze hebt stopgezet'),
                                 ('wmo-bijdrage', ('partner', 'bij je ouders', 'CAK'), 'bloedverwant in de eerste graad'), ('basisbeurs-ho-thuis', ('nog geen 18',), 'geen minimumleeftijd'), ('basisbeurs-ho-uit', ('nog geen 18',), 'geen minimumleeftijd'),
                                 ('scholieren-thuis', ('1 januari, 1 april, 1 juli of 1 oktober',), 'Dan gaat de tegemoetkoming meteen in.'), ('scholieren-uit', ('1 januari, 1 april, 1 juli of 1 oktober',), 'Dan gaat de tegemoetkoming meteen in.'),
                                 ('duo-aanmaning', ('€\u00a020',), '€\u00a0500 of meer'), ('cak-achterstand', ('4 weken', 'schuldhulp'), 'schuldhulpverlener')):
            for w in letop:
                self.assertIn(w, op[i]['letop'], i)
            self.assertIn(citaat, ' '.join(c[2] for c in op[i]['uitz']['citaten']), i)
        self.assertNotIn('huishouden', ziet('wmo-bijdrage', '2027-01-01')[1]['zin'])
        for i in ('minimumloon-15', 'minimumloon-16', 'minimumloon-17'):
            self.assertNotIn('Wajong', op[i]['letop'], i)

    def test_boetes_van_de_belastingdienst_hebben_een_einddag(self):
        for i in ('aangifte-boete', 'aangifte-boete-hoogste'):
            self.assertEqual((ziet(i, '2026-12-31')[0], ziet(i, '2027-01-01')[0]), ('nu', 'check'), i)


class Januarilijst(unittest.TestCase):
    def test_ontbreekt_hij_dan_werkt_alles_nog(self):
        t, f = laad.laad(januari=Path(tempfile.gettempdir()) / 'bestaat-niet.json')
        self.assertEqual(laad.fouten(t, f), [])
        self.assertLess(len(f), len(F))

    def test_over_elk_punt_is_besloten(self):
        self.assertEqual(laad.januari_open(), [])

    def test_alleen_zekere_punten(self):
        kop = json.loads(laad.KOPPELING.read_text(encoding='utf-8'))
        pun = {p['id']: p for p in json.loads(laad.JANUARI.read_text(encoding='utf-8'))['punten']}
        self.assertEqual([x['punt'] for x in kop['feiten'] if pun[x['punt']]['zekerheid'] != 'hoog'], [])


class Pagina(unittest.TestCase):
    def test_bij(self):
        for n, t in bouw.bestanden(T, F).items():
            self.assertEqual((WORTEL / 'bron' / n).read_bytes().decode('utf-8'), t, f'{n} loopt achter: draai python3 tools/bron/bouw.py')

    def test_compleet_zonder_script(self):
        s = (WORTEL / 'bron' / 'index.html').read_text(encoding='utf-8')
        for f in F:
            self.assertEqual(s.count(f'id="{f["id"]}"'), 1, f['id'])
            for p in f['periodes']:
                self.assertIn(bouw.e(p['url']), s)
        self.assertNotRegex(re.sub(r'<blockquote>.*?</blockquote>|<a [^>]*>.*?</a>|<span class="tp".*?</span>', '', s, flags=re.S), '[\u2013\u2014]')
        self.assertNotRegex(s, r'(?:src|href)="(?:https?:)?//(?!)')

    def test_helemaal_dicht_of_helemaal_open(self):
        """instellingen.json zegt of de pagina open is. noindex, het meldadres en de sitemap horen daar altijd bij te passen."""
        inst, s = bouw.instellingen(), (WORTEL / 'bron' / 'index.html').read_text(encoding='utf-8')
        kaart = (WORTEL / 'sitemap.xml').read_text(encoding='utf-8')
        if inst['open']:
            self.assertEqual(bouw.poort(inst, s), [])
            self.assertNotIn('noindex', s)
            self.assertIn('mailto:' + inst['contact'], s)
            self.assertEqual(kaart.count('/escape18/bron/</loc>'), 1)
        else:
            self.assertIn('<meta name="robots" content="noindex">', s)
            self.assertNotIn('/bron/', kaart)

    def test_eerlijk_bovenaan(self):
        """Wie het maakte en wanneer er echt gelezen is, staat voor het eerste feit. De datum is die van het lezen, nooit die van vandaag."""
        s = (WORTEL / 'bron' / 'index.html').read_text(encoding='utf-8')
        kop = s[:s.index('<main')]
        self.assertIn('Eén student maakte deze lijst met AI, en nog geen vakmens heeft hem nagekeken.', kop)
        laatst = max(p['gelezen'] for f in F for p in f['periodes'])
        self.assertRegex(kop, 'id="nagelezen">Laatst nagelezen op ' + laad.dag(laatst))
        self.assertNotIn('Stand van', s)
        self.assertEqual(laad.HIER.joinpath('bron.js').read_text(encoding='utf-8').count("$('#nagelezen')"), 0)

    def test_gaat_niet_open_zonder_echt_meldadres(self):
        for c in ('[CONTACTADRES]', '', 'info', 'naam@example.nl', 'fout@voorbeeld.nl', 'a@b'):
            inst = {'open': True, 'contact': c}
            self.assertTrue(bouw.moet_dicht(inst, bouw.bestanden(T, F, inst)['index.html']), c)
        echt = {'open': True, 'contact': 'fouten@escape18-proef.nl'}
        s = bouw.bestanden(T, F, echt)['index.html']
        self.assertEqual(bouw.moet_dicht(echt, s), [])
        self.assertNotIn('noindex', s)
        self.assertIn('mailto:fouten@escape18-proef.nl', s)
        # Ook met de hand noindex weghalen helpt niet.
        dicht = {'open': False, 'contact': '[CONTACTADRES]'}
        s = bouw.bestanden(T, F, dicht)['index.html']
        self.assertEqual(bouw.moet_dicht(dicht, s), [])
        self.assertTrue(bouw.moet_dicht(dicht, s.replace('content="noindex"', 'content="all"')))

    def test_het_script_zelf_weigert_en_schrijft_niets(self):
        with tempfile.TemporaryDirectory() as m:
            for d in ('tools/bron', 'tools/feiten', 'feiten', 'bron'):
                shutil.copytree(WORTEL / d, Path(m) / d)
            p = Path(m) / 'tools/bron/instellingen.json'
            p.write_text(json.dumps({'open': True, 'contact': '[CONTACTADRES]'}), encoding='utf-8')
            voor = (Path(m) / 'bron/index.html').read_bytes()
            r = subprocess.run([sys.executable, str(Path(m) / 'tools/bron/bouw.py')], capture_output=True, text=True)
            self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
            self.assertIn('Geweigerd', r.stdout)
            self.assertEqual((Path(m) / 'bron/index.html').read_bytes(), voor)

    def test_nergens_gelinkt(self):
        for p in WORTEL.rglob('*.html'):
            if 'node_modules' in p.parts or p.parent.name == 'bron':
                continue
            self.assertNotRegex(p.read_text(encoding='utf-8', errors='replace'), r'href="[^"]*/?bron/(?:index\.html)?["#]', str(p))


if __name__ == '__main__':
    unittest.main()
