"""Tests voor de app rond je 18e (fase 1 MVP): inhoudscontrole, feitentabel, build en tijdlijnmotor.

  python3 -m unittest discover -s tests/app -v       (de browser-tests staan in tests/e2e/specs/opgeregeld.spec.mjs)
"""
import copy
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from html import escape as html_esc
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / 'tools'))
import app_build  # noqa: E402

NODE = shutil.which('node')


def bouw_naar(map_, *extra):
    return subprocess.run([sys.executable, str(REPO / 'tools' / 'app_build.py'), '--uit', str(map_), '--feitentabel', str(Path(map_) / 'feiten.md'),
                           '--vandaag', '2026-12-19', *extra], capture_output=True, text=True)


class Inhoud(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(app_build.TAKEN.read_text(encoding='utf-8'))

    def controle(self, data):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'taken.json'
            p.write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
            return app_build.Inhoud(p, vandaag=app_build.dt.date(2026, 12, 19)).controleer()

    def codes(self, data):
        return {f.split()[0] for f in self.controle(data).fouten}

    def test_echte_inhoud_zonder_fouten(self):
        m = self.controle(self.data)
        self.assertEqual(m.fouten, [])

    def test_elke_taak_heeft_officiele_link_en_bron(self):
        inh = app_build.Inhoud(vandaag=app_build.dt.date(2026, 12, 19))
        for t in inh.als_js_data()['taken']:
            self.assertTrue(t['link']['url'].startswith('https://'), t['id'])
            if t['id'] != 'kiezen':  # alleen advies en links; de data in de tekst hebben wel een bron
                self.assertTrue(t['bronnen'], t['id'])
            self.assertRegex(t['geldig_tot'], r'^\d{4}-\d{2}-\d{2}$')

    def test_feiten_uit_primaire_bronnen(self):
        primair = ('rijksoverheid.nl', 'duo.nl', 'belastingdienst.nl', 'digid.nl', 'studiekeuze123.nl', 'kiesmbo.nl')
        for fid, f in self.data['feiten'].items():
            for b in f['bron']:
                url = self.data['bronnen'][b]['url']
                self.assertTrue(any(re.match(r'^https://(www\.)?' + re.escape(p) + '/', url) for p in primair), '%s: %s' % (fid, url))

    def test_kapotte_voorbeelden(self):
        gevallen = {
            'A02': lambda d: d['taken'][0].__setitem__('wat', 'Een zin zonder tag.'),
            'A03': lambda d: d['taken'][0].__setitem__('wat', 'Een zin. [f:bestaat-niet]'),
            'A04': lambda d: d['feiten']['digid-14'].__setitem__('geldig_tot', ''),
            'A05': lambda d: d['bronnen']['B-digid'].__setitem__('url', 'http://www.digid.nl/'),
            'A06': lambda d: d['taken'][0]['wanneer'].__setitem__('soort', 'ooit'),
            'A07': lambda d: d['taken'][0].__setitem__('voor', [{'schoenmaat': ['42']}]),
            'A08': lambda d: d['taken'][0].__setitem__('link', {'tekst': 'x', 'url': 'http://example.org'}),
            'A09': lambda d: d['taken'][0].__setitem__('kort', 'Regel het nu \u2014 echt. [advies]'),
            'A01': lambda d: d['taken'][0].__setitem__('hoe', []),
            'A13': lambda d: d['taken'][0].__setitem__('kort', 'Vraag gratis hulp bij je gemeente. [advies]'),
        }
        for code, kapot in gevallen.items():
            d = copy.deepcopy(self.data)
            kapot(d)
            self.assertIn(code, self.codes(d), code)
        d = copy.deepcopy(self.data)
        d['taken'][0]['kort'] = 'Bel uw ouders. [advies]'
        self.assertIn('A09', self.codes(d))
        d = copy.deepcopy(self.data)
        d['taken'][0]['titel'] = 'Doe een gratis test'
        self.assertIn('A13', self.codes(d))
        d = copy.deepcopy(self.data)
        d['taken'][0]['vraag'] = {'veld': 'schoenmaat', 'tekst': 'Welke maat?', 'opties': [['42', '42']]}
        self.assertIn('A07', self.codes(d))
        d = copy.deepcopy(self.data)
        d['taken'][0]['vraag'] = {'veld': 'fixus', 'tekst': 'Fixus?', 'opties': [['misschien', 'Misschien']]}
        self.assertIn('A07', self.codes(d))

    def test_gratis_alleen_met_feit(self):
        for t in self.data['taken']:
            for veld in ('titel', 'titel_al18'):
                self.assertNotRegex(t.get(veld, ''), r'(?i)\bgratis\b', t['id'])
        self.assertEqual([f for f in self.controle(self.data).fouten if f.startswith('A13')], [])

    def test_fixus_alleen_met_antwoord(self):
        taken = {t['id']: t for t in self.data['taken']}
        # havo en mbo naar de universiteit: eerst het hbo, dus geen fixuscheck als eerste stap (review MOET 4)
        self.assertEqual(taken['fixus']['voor'], [{'daarna': ['hbo'], 'fixus': ['ja']}, {'daarna': ['wo'], 'school': ['vwo', 'werk', 'anders'], 'fixus': ['ja']}])
        self.assertEqual(taken['fixus-check']['voor'], [{'daarna': ['hbo'], 'fixus': ['weetniet', '']},
                                                         {'daarna': ['wo'], 'school': ['vwo', 'werk', 'anders'], 'fixus': ['weetniet', '']}])
        self.assertNotIn('selectie', taken['fixus-check']['vraag']['tekst'])  # MOET 7: alleen numerus fixus
        self.assertEqual(taken['fixus-check']['vraag']['veld'], 'fixus')
        self.assertIn('studiekeuze123.nl', taken['fixus-check']['link']['url'])

    def test_doorstromen_met_primaire_bron(self):
        inh = app_build.Inhoud(vandaag=app_build.dt.date(2026, 12, 19))
        data = {t['id']: t for t in inh.als_js_data()['taken']}
        self.assertEqual([b['id'] for b in data['doorstromen-havo']['bronnen']][:1], ['B-ro-vmbo'])
        self.assertIn('B-ro-diploma', [b['id'] for b in data['doorstromen-hbo']['bronnen']])
        for t in ('doorstromen-havo', 'doorstromen-hbo'):
            self.assertTrue(data[t]['link']['url'].startswith('https://www.rijksoverheid.nl/'), t)

    def test_herlezen_bronnen(self):
        for b in ('B-ro-ml', 'B-bd-post', 'B-ro-zvw', 'B-ro-ho'):
            self.assertGreaterEqual(self.data['bronnen'][b]['gelezen'], '2026-12-19', b)
            self.assertNotIn('niet opnieuw geopend', self.data['bronnen'][b]['noot'], b)
        self.assertIn('€ 9,56', self.data['feiten']['ml-2027']['citaat'])
        self.assertIn('Berichtenbox van MijnOverheid', self.data['feiten']['post']['citaat'])

    def test_verlopen_geldig_tot_is_fout_in_productie(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'taken.json'
            p.write_text(json.dumps(self.data, ensure_ascii=False), encoding='utf-8')
            m = app_build.Inhoud(p, productie=True, vandaag=app_build.dt.date(2027, 9, 1)).controleer()
            self.assertTrue(any(f.startswith('A11') for f in m.fouten))

    def test_feitentabel_is_actueel(self):
        inh = app_build.Inhoud(vandaag=app_build.dt.date(2026, 12, 19))
        self.assertEqual(app_build.FEITENTABEL.read_text(encoding='utf-8'), inh.feitentabel(),
                         'docs/app-feitentabel.md is niet actueel: draai python3 tools/app_build.py')


class Build(unittest.TestCase):
    def test_build_is_gelijk_aan_repo_en_deterministisch(self):
        with tempfile.TemporaryDirectory() as d:
            r = bouw_naar(d)
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            nieuw = {p.relative_to(d).as_posix(): p.read_bytes() for p in Path(d).rglob('*') if p.is_file() and p.name != 'feiten.md'}
            oud = {p.relative_to(REPO / 'app').as_posix(): p.read_bytes() for p in (REPO / 'app').rglob('*') if p.is_file()}
            self.assertEqual(sorted(nieuw), sorted(oud), 'app/ is niet actueel: draai python3 tools/app_build.py')
            for k in nieuw:
                self.assertEqual(nieuw[k], oud[k], k)

    def test_paginas_privacy_en_veiligheid(self):
        paginas = list((REPO / 'app').rglob('*.html'))
        self.assertGreater(len(paginas), 25)
        for p in paginas:
            h = p.read_text(encoding='utf-8')
            naam = p.relative_to(REPO).as_posix()
            self.assertIn('http-equiv="Content-Security-Policy"', h, naam)
            self.assertIn("script-src 'self'", h, naam)
            self.assertIn('<meta name="robots" content="noindex">', h, naam)
            self.assertIn('<meta name="referrer" content="no-referrer">', h, naam)
            self.assertNotRegex(h, r'<script>(?!</script>)|<script(?![^>]*\bsrc=)[^>]*>\s*\S', naam)  # geen inline script
            self.assertNotRegex(h, r'\sstyle="|<style', naam)
            for a in re.findall(r'<a\s[^>]*href="https?://[^"]*"[^>]*>', h):
                self.assertIn('rel="noreferrer noopener"', a, naam)
            self.assertNotRegex(h, r'(?i)opgeregeld', naam + ': werktitel hoort niet in de app')
            self.assertIn('Wij zijn geen overheid', h, naam)
            self.assertNotRegex(h, r'<input[^>]+type="(text|email|tel|password)"|<textarea', naam)
            self.assertFalse(any(c in h for c in '\u2013\u2014'), naam + ': gedachtestreepje')
            self.assertNotRegex(h, r'(?i)\bmijnoverheid\.nl/inloggen|rijkshuisstijl|rijkslint', naam)

    def test_scripts_praten_met_niemand(self):
        for p in (REPO / 'app').glob('*.js'):
            s = p.read_text(encoding='utf-8')
            self.assertNotRegex(s, r'\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|importScripts', p.name) if p.name != 'sw.js' else None
            self.assertNotRegex(s, r'document\.cookie', p.name)
        sw = (REPO / 'app' / 'sw.js').read_text(encoding='utf-8')
        self.assertIn("'app18-'", sw)
        self.assertIn('u.origin !== self.location.origin', sw)

    def test_terugval_alleen_brievenhulp(self):
        with tempfile.TemporaryDirectory() as d:
            r = bouw_naar(d, '--alleen-brieven')
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            self.assertTrue((Path(d) / 'brief' / 'voorbeeld-incasso' / 'index.html').exists())
            self.assertFalse((Path(d) / 'taak').exists())

    def test_lokale_hulp_alle_gemeenten_niet_op_leeftijd_gratis_alleen_met_bron(self):
        """Met een kopie van de voorbeeldinhoud plus twee gemeenten: een met alleen deels gecontroleerde hulp, een zonder hulp."""
        with tempfile.TemporaryDirectory() as d:
            inhoud = Path(d) / 'inhoud'
            shutil.copytree(REPO / 'hulp' / 'voorbeeld-inhoud', inhoud)
            h = json.loads((inhoud / 'hulp.json').read_text(encoding='utf-8'))
            h['gemeenten']['GM0001'] = {'naam': 'Tweedestad (verzonnen)', 'slug': 'tweedestad', 'site': 'https://example.org/tweede'}
            h['gemeenten']['GM0002'] = {'naam': 'Derdestad (verzonnen)', 'slug': 'derdestad', 'site': 'https://example.org/derde'}
            h['diensten']['tweedeloket'] = dict(h['diensten']['voorbeeldloket'], naam='Tweedeloket (verzonnen)', gemeenten=['GM0001'],
                                                status='deels', contact=[{'kanaal': 'telefoon', 'waarde': '14 0000', 'tijden': None}],
                                                url='https://example.org/tweedeloket')
            (inhoud / 'hulp.json').write_text(json.dumps(h, ensure_ascii=False, indent=1), encoding='utf-8')
            uit = Path(d) / 'app'
            uit.mkdir()
            r = bouw_naar(uit, '--inhoud', str(inhoud))
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            js = (uit / 'gemeente.js').read_text(encoding='utf-8')
            data = json.loads(re.search(r'var GEMEENTEN = (.*);\n', js).group(1))
            self.assertEqual(sorted(data), ['derdestad', 'tweedestad', 'voorbeeldstad'])
            # leeftijd 18 tot en met 26: staat erbij als uitleg, de dienst is niet verborgen
            self.assertIn('Voorbeeldloket', data['voorbeeldstad']['html'])
            self.assertIn('Voor 18 tot en met 26 jaar.', data['voorbeeldstad']['html'])
            # deels gecontroleerd: label, hun site, geen telefoonnummer
            self.assertIn('Nog niet alles gecontroleerd', data['tweedestad']['html'])
            self.assertNotIn('tel:', data['tweedestad']['html'])
            self.assertIn('https://example.org/tweede', data['tweedestad']['html'])
            self.assertIn('site van de gemeente Derdestad', data['derdestad']['html'])
            # 'Gratis.' alleen bij hulp met kosten gratis (en dus een kosten_bron, P19)
            pagina = (uit / 'gratis-hulp' / 'index.html').read_text(encoding='utf-8')
            for kaart in re.findall(r'<div class="kaart"[^>]*>.*?</div>', pagina + js.replace('\\"', '"')):
                naam = re.search(r'<h\d>(.*?)</h\d>', kaart).group(1)
                dienst = next(x for x in h['diensten'].values() if x['naam'] == naam)
                self.assertEqual('Gratis.' in kaart, dienst['kosten'] == 'gratis', naam)
            self.assertNotRegex(pagina, r'<h1>Gratis')
            start = (uit / 'start' / 'index.html').read_text(encoding='utf-8')
            for slug in ('voorbeeldstad', 'tweedestad', 'derdestad'):
                self.assertIn('value="%s"' % slug, start)

    @unittest.skipUnless(os.environ.get('APP_INHOUD'), 'zet APP_INHOUD op de map met de echte 18 Hulp-inhoud (buiten de repo)')
    def test_echte_inhoud(self):
        inhoud = Path(os.environ['APP_INHOUD'])
        h = json.loads((inhoud / 'hulp.json').read_text(encoding='utf-8'))
        with tempfile.TemporaryDirectory() as d:
            uit = Path(d) / 'app'
            uit.mkdir()
            r = bouw_naar(uit, '--inhoud', str(inhoud))
            self.assertEqual(r.returncode, 1, 'zonder contactadres hoort de build met echte inhoud te falen')
            self.assertIn('A14 contact', r.stdout)
            r = bouw_naar(uit, '--inhoud', str(inhoud), '--contact', 'iemand@gmail.com')
            self.assertEqual(r.returncode, 1)
            self.assertIn('A14 contact', r.stdout)
            r = bouw_naar(uit, '--inhoud', str(inhoud), '--concept')
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            for p in uit.rglob('*.html'):
                tekst = p.read_text(encoding='utf-8')
                self.assertIn('Testversie, concept', tekst, p)
                self.assertIn('[CONTACTADRES]', tekst, p)
                self.assertNotRegex(tekst, r'(?i)gmail\.com|18-checklist|\b18 Hulp\b', p)
                self.assertIn('href="%sroute/echte-hulp/">Gaat het niet goed?</a>' % ('../' * (len(p.relative_to(uit).parts) - 1)), tekst, p)
            echt = (uit / 'route' / 'echte-hulp' / 'index.html').read_text(encoding='utf-8')
            for tel in ('tel:113', 'tel:08000432', 'tel:08000450', 'tel:08008115', 'tel:112'):
                self.assertIn('href="%s"' % tel, echt)
            self.assertIn('href="../route/echte-hulp/"', (uit / 'gratis-hulp' / 'index.html').read_text(encoding='utf-8'))
            over = (uit / 'route' / 'over' / 'index.html').read_text(encoding='utf-8')
            for zin in ('Escape 18', 'Olivier Runge', 'minor Entrepreneurship', 'Wij zijn geen overheid', 'testversie'):
                self.assertIn(zin, over)
            brieven = sorted(p.stem for p in (inhoud / 'brieven').glob('*.md'))
            self.assertEqual(sorted(p.name for p in (uit / 'brief').iterdir()), brieven)
            js = (uit / 'gemeente.js').read_text(encoding='utf-8')
            data = json.loads(re.search(r'var GEMEENTEN = (.*);\n', js).group(1))
            self.assertEqual(sorted(data), sorted(g['slug'] for g in h['gemeenten'].values()))  # alle gemeenten
            for did, x in h['diensten'].items():
                if x['bereik'] != 'lokaal' or x['status'] == 'niet-te-lezen':
                    continue
                for code in x['gemeenten']:  # nooit verborgen op leeftijd
                    self.assertIn(html_esc(x['naam']), data[h['gemeenten'][code]['slug']]['html'], did)
            claims_niet = set()
            for md in inhoud.rglob('*.md'):
                claims_niet |= set(re.findall(r'^\| ([a-z0-9-]+) \| [^|]+ \| NIET TE VERIFIËREN \|', md.read_text(encoding='utf-8'), re.M))
            self.assertTrue(claims_niet)
            for p in uit.rglob('*.html'):
                tekst = p.read_text(encoding='utf-8')
                self.assertNotRegex(tekst, r'NIET TE VERIFI|\bKLOPT\b|\bNUANCE\b|\[c:', p.as_posix())
            for p in (uit / 'taak').glob('*/index.html'):
                for b in re.findall(r'href="\.\./\.\./brief/([a-z0-9-]+)/"', p.read_text(encoding='utf-8')):
                    self.assertIn(b, brieven, p.as_posix())
            # elke taak met een brief die in deze inhoud bestaat, linkt ernaar (geen vaste namen: de inhoud groeit)
            for t in json.loads(app_build.TAKEN.read_text(encoding='utf-8'))['taken']:
                if t.get('brief') in brieven:
                    self.assertIn('brief/%s/' % t['brief'], (uit / 'taak' / t['id'] / 'index.html').read_text(encoding='utf-8'))

    def test_echte_hulp_en_voorbeeldstempel_in_de_repo_build(self):
        """MOET 1 en 10: elke pagina heeft de weg naar Echte hulp (kop en voet), de route bestaat met echte, geverifieerde lijnen,
        nooit een verzonnen lijn, en de voorbeeldbuild draagt de stempel 'Voorbeeld, niet gebruiken'."""
        echt = (REPO / 'app' / 'route' / 'echte-hulp' / 'index.html').read_text(encoding='utf-8')
        self.assertIn('href="tel:113"', echt)
        self.assertIn('id="kindertelefoon"', echt)
        for p in (REPO / 'app').rglob('*.html'):
            tekst = p.read_text(encoding='utf-8')
            diep = '../' * (len(p.relative_to(REPO / 'app').parts) - 1)
            self.assertIn('href="%sroute/echte-hulp/">Gaat het niet goed?</a>' % diep, tekst, p)
            self.assertIn('Gaat het niet goed met je? Kijk bij Echte hulp</a>', tekst, p)
            self.assertIn('Voorbeeld, niet gebruiken', tekst, p)
            self.assertNotRegex(tekst, r'(?i)voorbeeldlijn|gmail\.com', p)
        brieven = (REPO / 'app' / 'brieven' / 'index.html').read_text(encoding='utf-8')
        self.assertIn('href="../gratis-hulp/">Ik snap het niet of durf niet</a>', brieven)
        self.assertIn('href="../route/echte-hulp/"', brieven)
        self.assertIn('href="../route/over/">Wat is deze app?</a>', brieven)

    def test_testperiode_en_contact(self):
        """MOET 2: een build met --testperiode faalt als iets binnen de testperiode verloopt (A15)."""
        with tempfile.TemporaryDirectory() as d:
            r = bouw_naar(d, '--testperiode', '2027-12-01:2027-12-31')
            self.assertEqual(r.returncode, 1)
            self.assertIn('A15 taak:', r.stdout)
            self.assertIn('E06 echte_hulp.json', r.stdout)
            r = bouw_naar(d, '--testperiode', '2027-01-05:2027-01-20')
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            r = bouw_naar(d, '--contact', 'olivier@gmail.com')
            self.assertEqual(r.returncode, 1)
            self.assertIn('A14', r.stdout)

    def test_weigert_repo_als_uitvoermap(self):
        r = subprocess.run([sys.executable, str(REPO / 'tools' / 'app_build.py'), '--uit', str(REPO), '--feitentabel', '/dev/null'],
                           capture_output=True, text=True)
        self.assertNotEqual(r.returncode, 0)
        self.assertTrue((REPO / 'index.html').exists())

class Schermen(unittest.TestCase):
    """tools/app/schermen.json: bedragen, data, vragen, documenten, sleutels en stellingen (codes S01 tot en met S05)."""
    def setUp(self):
        self.s = json.loads(app_build.SCHERMEN.read_text(encoding='utf-8'))

    def codes(self, s):
        return {f.split()[0] for f in app_build.Inhoud(vandaag=app_build.dt.date(2026, 12, 23), schermen=s).controleer().fouten}

    def test_echte_schermen_zonder_fouten(self):
        self.assertEqual(self.codes(self.s), set())

    def test_kapotte_schermen(self):
        gevallen = {
            'S01': lambda s: s['vragen'][0].__setitem__('tekst', ''),
            'S02': lambda s: s['bedragen'][0].__setitem__('bedrag', '141'),
            'S03': lambda s: s['documenten'][0].__setitem__('voor', [{'schoenmaat': ['42']}]),
            'S04': lambda s: s['kalenders'][0].__setitem__('url', 'http://www.studiekeuze123.nl/'),
            'S05': lambda s: s['deadlines'][2].__setitem__('dag', 2),
            'A02': lambda s: s['bedragen'][0].__setitem__('uitleg', 'Een zin zonder tag.'),
            'A03': lambda s: s['stellingen'][0].__setitem__('uitleg', 'Een zin. [f:bestaat-niet]'),
            'A09': lambda s: s['criteria'][0].__setitem__('vraag', 'Heeft u er zin in?'),
            'A13': lambda s: s['documenten'][4].__setitem__('tip', 'Download gratis een uittreksel. [advies]'),
        }
        for code, kapot in gevallen.items():
            s = copy.deepcopy(self.s)
            kapot(s)
            self.assertIn(code, self.codes(s), code)
        s = copy.deepcopy(self.s)
        s['sleutels'][0]['taken'] = ['bestaat-niet']
        self.assertIn('S01', self.codes(s))
        s = copy.deepcopy(self.s)
        s['bedragen'][1]['bedrag'] = '52,46'  # een deel van een ander bedrag telt niet
        self.assertIn('S02', self.codes(s))

    def test_elk_bedrag_heeft_bron_en_vervalt(self):
        for x in app_build.Inhoud(vandaag=app_build.dt.date(2026, 12, 23)).schermen_js()['bedragen']:
            self.assertTrue(x['bron'], x['id'])
            self.assertRegex(x['geldig_tot'], r'^2027-')

    def test_kalenders_zijn_alleen_links(self):
        """We nemen geen open dagen over van Studiekeuze123 of KiesMBO: alleen een link naar hun eigen kalender."""
        self.assertEqual(sorted(re.sub(r'^https://(www\.)?([^/]+)/.*', r'\2', k['url']) for k in self.s['kalenders']), ['kiesmbo.nl', 'studiekeuze123.nl'])

    def test_losse_versie_in_een_bestand(self):
        with tempfile.TemporaryDirectory() as d:
            los = Path(d) / 'los.html'
            r = bouw_naar(Path(d), '--los', str(los))
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            t = los.read_text(encoding='utf-8')
            self.assertIn("default-src 'none'", t)
            self.assertIn("connect-src 'none'", t)
            self.assertIn('Voorbeeld, niet gebruiken', t)
            self.assertNotRegex(t, r'<script[^>]+src=|<link[^>]+stylesheet|\.\./les/|location\.hash')
            self.assertFalse((Path(d) / 'app' / 'los.html').exists())


GROEI = r"""
global.Tijdlijn = require(process.argv[2]);
const G = require(process.argv[3]), Ics = (new Function(require('fs').readFileSync(process.argv[4], 'utf8') + '; return Ics;'))();
const TAKEN = (new Function(require('fs').readFileSync(process.argv[5], 'utf8') + '; return TAKEN;'))(), S = TAKEN.schermen;
const d = s => { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd); }, v = d('2026-12-23');
const p = o => Object.assign({geboren: '2009-02', school: 'havo', leerjaar: 5, leerweg: null, daarna: 'hbo', fixus: '', bijbaan: '', wonen: '', gemeente: ''}, o);
const leeg = {taken: {}, brieven: [], kiezen: {dagen: [], opties: [], vragen: [], telt: []}, map: {}, weg: []};
const dl = (q, w) => G.deadlines(S, q, w || v).map(x => [x.id, Tijdlijn.iso(x.datum), x.over, x.hoofd, x.voorbij]);
const o = (id, n) => ({id, naam: id, waar: '', scores: Object.fromEntries(S.criteria.map(c => [c.id, n]))});
const dag = {id: 'd1', soort: 'open', naam: 'X; Y, Z', datum: '2026-12-28', tijd: '', geweest: false};
console.log(JSON.stringify({
  zomertijd: G.nogDagen(d('2027-04-01'), d('2027-03-27')),
  opbrengst: [p(), p({wonen: 'kamers'}), p({school: 'mbo', leerjaar: 2, leerweg: 'bol', daarna: ''}), p({school: 'mbo', leerjaar: 2, leerweg: 'bbl', daarna: ''}), p({school: 'werk', leerjaar: null, daarna: ''})].map(q => [G.opbrengst(S, q, v).perMaand, G.opbrengst(S, q, v).nu.map(x => x.id), G.opbrengst(S, q, v).straks.map(x => x.id)]),
  vervallen: G.opbrengst(S, p(), d('2028-01-01')).perMaand,
  havo: dl(p()), fixus: dl(p({fixus: 'ja'})), nee: dl(p({fixus: 'nee'})), vmbo: dl(p({school: 'vmbo', leerjaar: 4, daarna: ''})), vmbo3: dl(p({school: 'vmbo', leerjaar: 3, daarna: ''})),
  havowo: dl(p({daarna: 'wo'})), mbo2: dl(p({school: 'mbo', leerjaar: 2, leerweg: 'bol', daarna: ''})), werk: dl(p({school: 'werk', leerjaar: null, daarna: ''})), naar_havo: dl(p({school: 'vmbo', leerjaar: 4, daarna: 'havo'})),
  geen: dl(null), na: dl(p(), d('2027-05-02')), dag_zelf: dl(p(), d('2027-05-01')),
  niveaus: [G.niveaus(p()), G.niveaus(p({school: 'vmbo', leerjaar: 4, daarna: ''})), G.niveaus(p({school: 'werk', leerjaar: null, daarna: ''}))],
  vergelijk: [G.vergelijk(S, [], []).stap, G.vergelijk(S, [o('A', 3), {id: 'B', naam: 'B', waar: '', scores: {}}], []).stap, G.vergelijk(S, [o('A', 3), o('B', 4)], []).stap, G.vergelijk(S, [o('A', 3), o('B', 4)], ['reis']), G.vergelijk(S, [o('A', 4), o('B', 4)], ['reis', 'sfeer'])],
  sleutels: G.sleutels(S, p(), Object.assign({}, leeg, {taken: {digid: {klaar: '2026-12-20'}}}), v, ['digid', 'zorgverzekering']).map(s => [s.id, s.heb]),
  ics: G.dagKalender(Ics, S, [dag], ['Vraag 1?'], new Date(2026, 11, 23, 12)).replace(/\r\n /g, ''),
  wie: [G.wieZin(p(), leeg, v), G.wieZin(p({school: 'werk', leerjaar: null, daarna: '', wonen: 'kamers'}), leeg, v)],
  achttien: [G.wanneer18(d('2027-02-01'), v), G.wanneer18(d('2028-02-01'), v), G.wanneer18(d('2026-12-01'), v), G.telZin(d('2026-12-24'), v)]
}));
"""


@unittest.skipUnless(NODE, 'node ontbreekt')
class Rekenwerk(unittest.TestCase):
    """tools/app_groei.js: bedragen, aanmelddata, vergelijken, sleutels en het agendabestand van je eigen dagen."""
    @classmethod
    def setUpClass(cls):
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / 'g.js'
            f.write_text(GROEI, encoding='utf-8')
            t = REPO / 'tools'
            r = subprocess.run([NODE, str(f), str(t / 'app_tijdlijn.js'), str(t / 'app_groei.js'), str(t / 'hulp_ics.js'), str(REPO / 'app' / 'taken.js')],
                               capture_output=True, text=True, env=dict(os.environ, TZ='Europe/Amsterdam'))
        if r.returncode:
            raise AssertionError(r.stderr)
        cls.r = json.loads(r.stdout)

    def test_bedragen_per_persoon(self):
        nb = '\u20ac\u00a0'
        self.assertEqual(self.r['opbrengst'], [
            [nb + '292', ['zorgtoeslag', 'tegemoetkoming'], ['stufi-ho']], [nb + '495', ['zorgtoeslag', 'tegemoetkoming'], ['stufi-ho']],
            [nb + '250', ['zorgtoeslag', 'stufi-mbo'], []], [nb + '140', ['zorgtoeslag'], []], [nb + '140', ['zorgtoeslag'], []]])
        self.assertEqual(self.r['vervallen'], '')  # een verlopen bedrag tonen we niet

    def test_aanmelddata(self):
        r = self.r
        self.assertEqual(r['zomertijd'], 5)
        self.assertEqual(r['havo'], [['fixus', '2027-01-15', 23, False, False], ['ho', '2027-05-01', 129, True, False]])
        self.assertEqual(r['fixus'][0], ['fixus', '2027-01-15', 23, True, False])
        self.assertEqual([x[0] for x in r['nee']], ['ho'])
        self.assertEqual(r['vmbo'], [['mbo', '2027-04-01', 99, True, False]])
        self.assertEqual(r['vmbo3'][0][1], '2028-04-01')
        self.assertEqual([x[0] for x in r['havowo']], ['ho'])  # eerst je propedeuse op het hbo: geen fixusvraag
        self.assertEqual([x[0] for x in r['mbo2']], ['mbo'])
        self.assertEqual((r['werk'], r['naar_havo']), ([], []))
        self.assertEqual([x[0] for x in r['geen']], ['fixus', 'mbo', 'ho'])
        self.assertTrue(all(x[4] for x in r['na']))
        self.assertEqual(r['dag_zelf'][1], ['ho', '2027-05-01', 0, True, False])
        self.assertEqual(r['niveaus'], [['hbo', 'wo'], ['mbo'], ['mbo', 'hbo', 'wo']])

    def test_vergelijken_zonder_eindcijfer(self):
        a = self.r['vergelijk']
        self.assertEqual(a[:3], ['opties', 'scores', 'telt'])
        self.assertEqual(a[3]['zin'], 'Op reistijd geef je B de meeste punten.')
        self.assertEqual(a[4]['zin'], 'Op reistijd en sfeer liggen A en B bij jou gelijk.')

    def test_sleutels_alleen_voor_wat_je_deed(self):
        s = dict(self.r['sleutels'])
        self.assertEqual([k for k, heb in s.items() if heb], ['digid'])
        self.assertIn('zorg', s)
        self.assertNotIn('loon', s)  # geen taak over loon op je lijst: dan ook geen lege plek aan je bos

    def test_agenda_van_eigen_dagen(self):
        ics = self.r['ics']
        self.assertIn('DTSTART;VALUE=DATE:20261228', ics)
        self.assertIn('SUMMARY:Open dag: X\\; Y\\, Z', ics)
        # binnen een week: de dag ervoor om 16.00 uur en de ochtend zelf
        self.assertEqual(re.findall(r'TRIGGER;RELATED=START:(\S+)', ics), ['-PT8H', 'PT8H'])
        self.assertIn('* Vraag 1?', ics)

    def test_zinnen(self):
        self.assertEqual(self.r['wie'], ['Je bent 17, je zit op havo 5 en je wilt naar het hbo.', 'Je bent 17 en je werkt. Je woont op jezelf.'])
        self.assertEqual(self.r['achttien'], ['In februari word je 18', 'In februari 2028 word je 18', 'Je bent 18', 'Nog 1 dag, dan is het december.'])


MOTOR = r"""
const T = require(process.argv[2]);
const src = require('fs').readFileSync(process.argv[3], 'utf8');
const TAKEN = (new Function(src + '; return TAKEN;'))();
const d = s => { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd); };
const f = x => x ? [x.getFullYear(), x.getMonth() + 1, x.getDate()].join('-') : null;
const v = d('2026-12-19');
const P = {
  havo5: {geboren: '2009-03', school: 'havo', leerjaar: 5, leerweg: null, daarna: 'hbo', bijbaan: 'nee', wonen: 'thuis', gemeente: ''},
  havo5fx: {geboren: '2009-03', school: 'havo', leerjaar: 5, leerweg: null, daarna: 'hbo', fixus: 'ja', bijbaan: 'nee', wonen: 'thuis', gemeente: ''},
  havo5nee: {geboren: '2009-03', school: 'havo', leerjaar: 5, leerweg: null, daarna: 'wo', fixus: 'nee', bijbaan: '', wonen: '', gemeente: ''},
  vmbohavo: {geboren: '2010-01', school: 'vmbo', leerjaar: 4, leerweg: null, daarna: 'havo', bijbaan: '', wonen: '', gemeente: ''},
  mbo4hbo: {geboren: '2007-05', school: 'mbo', leerjaar: 4, leerweg: 'bol', daarna: 'hbo', bijbaan: 'ja', wonen: 'kamers', gemeente: ''},
  mbo2: {geboren: '2008-06', school: 'mbo', leerjaar: 2, leerweg: 'bol', daarna: '', bijbaan: 'ja', wonen: 'thuis', gemeente: 'voorbeeldstad'},
  vmbo4: {geboren: '2010-01', school: 'vmbo', leerjaar: 4, leerweg: null, daarna: 'weetniet', bijbaan: '', wonen: '', gemeente: ''},
  bbl: {geboren: '2008-09', school: 'mbo', leerjaar: 3, leerweg: 'bbl', daarna: '', bijbaan: '', wonen: 'kamers', gemeente: ''},
  april09: {geboren: '2009-04', school: 'vwo', leerjaar: 6, leerweg: null, daarna: 'wo', bijbaan: '', wonen: '', gemeente: ''},
  nov08: {geboren: '2008-11', school: 'vwo', leerjaar: 6, leerweg: null, daarna: 'wo', fixus: 'nee', bijbaan: 'ja', wonen: 'thuis', gemeente: ''},
  havo5wo: {geboren: '2009-03', school: 'havo', leerjaar: 5, leerweg: null, daarna: 'wo', fixus: '', bijbaan: '', wonen: '', gemeente: ''},
  mbo4wo: {geboren: '2007-05', school: 'mbo', leerjaar: 4, leerweg: 'bol', daarna: 'wo', fixus: '', bijbaan: '', wonen: '', gemeente: ''},
  werk: {geboren: '2008-09', school: 'werk', leerjaar: null, leerweg: null, daarna: '', bijbaan: '', wonen: 'thuis', gemeente: ''},
};
const uit = {};
for (const k in P) {
  const r = T.maak(P[k], TAKEN, v, {}, []);
  uit[k] = {ids: r.items.map(i => i.id), vandaag: r.vandaagLijst.map(i => i.id), volgende: r.volgende && r.volgende.id,
    m18: f(r.m18), groepen: r.groepen.map(g => g.titel), perGroep: Object.fromEntries(r.groepen.map(g => [g.titel, g.items.map(i => i.id)])),
    titels: Object.fromEntries(r.items.map(i => [i.id, i.titel])), wanneer: Object.fromEntries(r.items.map(i => [i.id, i.wanneer])),
    waarom: Object.fromEntries(r.items.map(i => [i.id, i.waarom])), terug: f(r.terug),
    data: Object.fromEntries(r.items.map(i => [i.id, [f(i.start), f(i.eind), i.hard, i.voorbij]]))};
}
uit.ongeldig = [
  {}, {geboren: '2009-13', school: 'havo', leerjaar: 5}, {geboren: '2009-03', school: 'havo', leerjaar: 6},
  {geboren: '2009-03', school: 'havo', leerjaar: 5, naam: 'x', daarna: 'mars'}, {geboren: '2009-03', school: 'mbo', leerjaar: 2},
  {geboren: '2009-03-12', school: 'werk', leerjaar: null}, null, [], 'havo'
].map(T.geldigProfiel);
uit.geldig = T.geldigProfiel({geboren: '2009-03', school: 'werk', leerjaar: null, leerweg: null});
uit.fixusVorm = [T.geldigProfiel(Object.assign({}, P.havo5, {fixus: 'misschien'})), T.geldigProfiel(P.havo5fx), T.geldigProfiel(P.vmbohavo)];
uit.checkNa15jan = ['2027-01-15', '2027-01-16'].map(x => T.maak(P.havo5, TAKEN, d(x), {}, []).items.some(i => i.id === 'fixus-check'));
uit.klaar = T.maak(P.havo5, TAKEN, v, {digid: {klaar: '2026-12-19'}}, []).voortgang;
uit.verouderd = [T.maak(P.havo5, TAKEN, d('2027-06-30'), {}, []).verouderd, T.maak(P.havo5, TAKEN, d('2027-07-01'), {}, []).verouderd];
uit.stemNa = T.maak(P.havo5, TAKEN, d('2027-03-18'), {}, []).items.some(i => i.id === 'stemmen-2027');
const br = T.maak(P.havo5, TAKEN, v, {}, [{id: 'cak', titel: 'Brief van het CAK', datum: '2027-01-10', klaar: false}]);
uit.brief = br.items.filter(i => i.id === 'brief-cak').map(i => [f(i.eind), i.taak.gevoelig])[0];
uit.agenda = ['fixus', 'digid', 'reisproduct-stoppen'].map(id => f(T.agendaDatum(T.maak(P.havo5fx, TAKEN, v, {}, []).items.concat(
  T.maak(P.mbo2, TAKEN, v, {}, []).items).find(i => i.id === id), v)));
uit.kwartaal = ['2027-01', '2027-03', '2027-04', '2027-12'].map(m => f(T.kwartaalNa(d(m + '-01'))));
console.log(JSON.stringify(uit));
"""


@unittest.skipUnless(NODE, 'node ontbreekt')
class Motor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f:
            f.write(MOTOR)
        r = subprocess.run([NODE, f.name, str(REPO / 'app' / 'tijdlijn.js'), str(REPO / 'app' / 'taken.js')], capture_output=True, text=True)
        assert r.returncode == 0, r.stderr
        cls.r = json.loads(r.stdout)

    def test_havo5_gaat_studeren(self):
        h = self.r['havo5']
        self.assertEqual(h['m18'], '2027-3-1')
        # fixus niet ingevuld: geen deadline 15 januari bovenaan, wel een taak om het te checken
        self.assertNotIn('fixus', h['ids'])
        self.assertIn('fixus-check', h['ids'])
        self.assertIn('fixus-check', h['vandaag'])
        self.assertEqual(h['vandaag'][0], 'zorgverzekering')
        self.assertIsNone(h['volgende'])  # staat al bovenaan in Vandaag: niet nog eens als eerstvolgende datum (ZOU 2)
        self.assertEqual(h['data']['fixus-check'][1:3], [None, False])  # geen harde datum
        self.assertEqual(h['data']['aanmelden-ho'][1], '2027-5-1')
        self.assertEqual(h['data']['zorgverzekering'][1:3], ['2027-3-1', True])
        self.assertEqual(h['data']['tegemoetkoming'][1], '2027-7-31')
        self.assertEqual(h['data']['stufi-ho'][1], '2027-7-7')  # 8 weken voor 1 september
        for niet in ('aanmelden-mbo', 'aangifte', 'stufi-mbo', 'huurtoeslag', 'kiezen', 'stemmen'):
            self.assertNotIn(niet, h['ids'])
        self.assertIn('stemmen-2027', h['ids'])
        self.assertEqual(h['groepen'][0], 'Nu regelen')
        self.assertIn('Begin in maart 2027', h['groepen'])  # een startmaand, geen deadline (ZOU 1)
        # MOET 9: eigen risico vanaf de eerste maand nadat je 18 bent geworden
        self.assertEqual(h['data']['eigen-risico'][0], '2027-4-1')
        self.assertEqual(h['wanneer']['eigen-risico'], 'Vanaf april 2027, de eerste maand nadat je 18 bent geworden.')

    def test_fixus_ja_nee_en_na_15_januari(self):
        fx = self.r['havo5fx']
        self.assertEqual(fx['vandaag'][0], 'fixus')
        self.assertIsNone(fx['volgende'])  # 15 januari staat al bovenaan
        self.assertEqual(fx['data']['fixus'][1:], ['2027-1-15', True, False])
        self.assertNotIn('fixus-check', fx['ids'])
        nee = self.r['havo5nee']
        self.assertNotIn('fixus', nee['ids'])
        self.assertNotIn('fixus-check', nee['ids'])
        self.assertIn('aanmelden-ho', nee['ids'])
        self.assertEqual(self.r['checkNa15jan'], [True, False])
        self.assertEqual(self.r['fixusVorm'], [False, True, True])

    def test_al_18_hoogstens_drie_nu(self):
        for k in ('mbo2', 'mbo4hbo'):
            g = self.r[k]['perGroep']
            self.assertEqual(self.r[k]['groepen'][:2], ['Nu regelen', 'Deze maand'], k)
            self.assertEqual(len(g['Nu regelen']), 3, k)
            self.assertGreater(len(g['Deze maand']), 0, k)
        m = self.r['mbo2']['perGroep']['Nu regelen']
        self.assertEqual(m[0], 'stufi-mbo')  # harde datum eerst
        self.assertIn('zorgverzekering', m)  # kost geld als je het mist
        self.assertEqual(self.r['mbo2']['titels']['minimumloon'], 'Check of je het minimumloon voor 18 jaar krijgt')
        self.assertEqual(self.r['havo5']['groepen'][0], 'Nu regelen')
        self.assertNotIn('Deze maand', self.r['havo5']['groepen'])  # nog geen 18: geen maximum

    def test_doorstromen(self):
        vh = self.r['vmbohavo']
        self.assertIn('doorstromen-havo', vh['ids'])
        self.assertNotIn('aanmelden-mbo', vh['ids'])
        self.assertIn('tegemoetkoming', vh['ids'])  # na het vmbo nog twee jaar op school
        self.assertNotIn('doorstromen-havo', self.r['vmbo4']['ids'])
        mh = self.r['mbo4hbo']
        self.assertIn('doorstromen-hbo', mh['ids'])
        self.assertIn('aanmelden-ho', mh['ids'])
        self.assertNotIn('doorstromen-hbo', self.r['mbo2']['ids'])

    def test_mbo2_met_bijbaan(self):
        m = self.r['mbo2']
        for ja in ('stufi-mbo', 'reisproduct-mbo', 'aangifte', 'loonheffingskorting', 'minimumloon', 'reisproduct-stoppen', 'stemmen-2027'):
            self.assertIn(ja, m['ids'])
        self.assertEqual(m['data']['stufi-mbo'][1:], ['2027-7-31', True, False])  # al 18: aanvragen kan nog dit schooljaar
        self.assertEqual(m['data']['aangifte'][0], '2027-3-1')
        self.assertFalse(m['data']['zorgverzekering'][2])  # al 18: geen harde datum in het verleden

    def test_vmbo4_twijfelt(self):
        v = self.r['vmbo4']
        self.assertEqual(v['vandaag'][0], 'aanmelden-mbo')
        self.assertIn('kiezen', v['ids'])
        self.assertNotIn('tegemoetkoming', v['ids'])  # 18 na het einde van het schooljaar
        self.assertNotIn('stemmen-2027', v['ids'])
        self.assertIn('stemmen', v['ids'])

    def test_bbl_en_kamers(self):
        b = self.r['bbl']
        self.assertNotIn('stufi-mbo', b['ids'])
        self.assertNotIn('reisproduct-mbo', b['ids'])
        self.assertIn('huurtoeslag', b['ids'])

    def test_stemmen_grens_maart_2009(self):
        self.assertIn('stemmen-2027', self.r['havo5']['ids'])      # maart 2009: kan 18 zijn op 17 maart, staat erin met uitleg
        self.assertNotIn('stemmen-2027', self.r['april09']['ids'])  # april 2009: nog geen 18
        self.assertIn('stemmen', self.r['april09']['ids'])
        self.assertFalse(self.r['stemNa'])

    def test_review_moet_punten(self):
        # MOET 6: geen advies-datum in het verleden (vwo 6, 18 geworden in november 2026, klok 19 december 2026)
        n = self.r['nov08']
        for tid, zin in n['wanneer'].items():
            self.assertNotIn('2026, het liefst', zin, tid)
            self.assertNotRegex(zin, r'(?:vóór|voor) (?:[1-9]|1\d|2\d|30) (?:januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november) 2026', tid)
        self.assertIn('het liefst zo snel mogelijk', n['wanneer']['tegemoetkoming'])
        self.assertIsNone(n['volgende'])  # drie taken nu, stemmen pas in maart: geen dubbele eerstvolgende datum
        # MOET 4: havo of mbo naar de universiteit: eerst het hbo
        for k in ('havo5wo', 'mbo4wo'):
            ids = self.r[k]['ids']
            self.assertIn('wo-via-hbo', ids, k)
            self.assertNotIn('fixus-check', ids, k)
            self.assertNotIn('fixus', ids, k)
        self.assertNotIn('wo-via-hbo', self.r['april09']['ids'])  # vwo: wel direct naar de universiteit
        self.assertIn('fixus-check', self.r['april09']['ids'])
        # MOET 5: Ik werk geeft werktaken, en "Waarom zie ik dit?" zegt "je werkt"
        w = self.r['werk']
        for tid in ('aangifte', 'loonheffingskorting', 'minimumloon'):
            self.assertIn(tid, w['ids'])
        self.assertEqual(w['waarom']['aangifte'], 'Je ziet dit omdat je werkt.')

    def test_profielcontrole(self):
        self.assertEqual(self.r['ongeldig'], [False] * 9)
        self.assertTrue(self.r['geldig'])

    def test_voortgang_verouderd_brief_agenda(self):
        self.assertEqual(self.r['klaar']['klaar'], 1)
        self.assertEqual(self.r['verouderd'], [False, True])
        self.assertEqual(self.r['brief'], ['2027-1-10', True])
        self.assertEqual(self.r['agenda'], ['2027-1-15', '2026-12-20', None])
        self.assertEqual(self.r['kwartaal'], ['2027-4-1', '2027-4-1', '2027-7-1', '2028-1-1'])


if __name__ == '__main__':
    unittest.main()
