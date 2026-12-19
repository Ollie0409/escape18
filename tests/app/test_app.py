"""Tests voor de app rond je 18e (fase 1 MVP): inhoudscontrole, feitentabel, build en tijdlijnmotor.

  python3 -m unittest discover -s tests/app -v       (de browser-tests staan in tests/e2e/specs/opgeregeld.spec.mjs)
"""
import copy
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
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
        primair = ('rijksoverheid.nl', 'duo.nl', 'belastingdienst.nl', 'digid.nl', 'zorgverzekeringsinformatie.nl', 'studiekeuze123.nl')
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
        }
        for code, kapot in gevallen.items():
            d = copy.deepcopy(self.data)
            kapot(d)
            self.assertIn(code, self.codes(d), code)
        d = copy.deepcopy(self.data)
        d['taken'][0]['kort'] = 'Bel uw ouders. [advies]'
        self.assertIn('A09', self.codes(d))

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

    def test_weigert_repo_als_uitvoermap(self):
        r = subprocess.run([sys.executable, str(REPO / 'tools' / 'app_build.py'), '--uit', str(REPO), '--feitentabel', '/dev/null'],
                           capture_output=True, text=True)
        self.assertNotEqual(r.returncode, 0)
        self.assertTrue((REPO / 'index.html').exists())


MOTOR = r"""
const T = require(process.argv[2]);
const src = require('fs').readFileSync(process.argv[3], 'utf8');
const TAKEN = (new Function(src + '; return TAKEN;'))();
const d = s => { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd); };
const f = x => x ? [x.getFullYear(), x.getMonth() + 1, x.getDate()].join('-') : null;
const v = d('2026-12-19');
const P = {
  havo5: {geboren: '2009-03', school: 'havo', leerjaar: 5, leerweg: null, daarna: 'hbo', bijbaan: 'nee', wonen: 'thuis', gemeente: ''},
  mbo2: {geboren: '2008-06', school: 'mbo', leerjaar: 2, leerweg: 'bol', daarna: '', bijbaan: 'ja', wonen: 'thuis', gemeente: 'voorbeeldstad'},
  vmbo4: {geboren: '2010-01', school: 'vmbo', leerjaar: 4, leerweg: null, daarna: 'weetniet', bijbaan: '', wonen: '', gemeente: ''},
  bbl: {geboren: '2008-09', school: 'mbo', leerjaar: 3, leerweg: 'bbl', daarna: '', bijbaan: '', wonen: 'kamers', gemeente: ''},
  april09: {geboren: '2009-04', school: 'vwo', leerjaar: 6, leerweg: null, daarna: 'wo', bijbaan: '', wonen: '', gemeente: ''},
};
const uit = {};
for (const k in P) {
  const r = T.maak(P[k], TAKEN, v, {}, []);
  uit[k] = {ids: r.items.map(i => i.id), vandaag: r.vandaagLijst.map(i => i.id), volgende: r.volgende && r.volgende.id,
    m18: f(r.m18), groepen: r.groepen.map(g => g.titel),
    data: Object.fromEntries(r.items.map(i => [i.id, [f(i.start), f(i.eind), i.hard, i.voorbij]]))};
}
uit.ongeldig = [
  {}, {geboren: '2009-13', school: 'havo', leerjaar: 5}, {geboren: '2009-03', school: 'havo', leerjaar: 6},
  {geboren: '2009-03', school: 'havo', leerjaar: 5, naam: 'x', daarna: 'mars'}, {geboren: '2009-03', school: 'mbo', leerjaar: 2},
  {geboren: '2009-03-12', school: 'werk', leerjaar: null}, null, [], 'havo'
].map(T.geldigProfiel);
uit.geldig = T.geldigProfiel({geboren: '2009-03', school: 'werk', leerjaar: null, leerweg: null});
uit.klaar = T.maak(P.havo5, TAKEN, v, {digid: {klaar: '2026-12-19'}}, []).voortgang;
uit.verouderd = [T.maak(P.havo5, TAKEN, d('2027-06-30'), {}, []).verouderd, T.maak(P.havo5, TAKEN, d('2027-07-01'), {}, []).verouderd];
uit.stemNa = T.maak(P.havo5, TAKEN, d('2027-03-18'), {}, []).items.some(i => i.id === 'stemmen-2027');
const br = T.maak(P.havo5, TAKEN, v, {}, [{id: 'cak', titel: 'Brief van het CAK', datum: '2027-01-10', klaar: false}]);
uit.brief = br.items.filter(i => i.id === 'brief-cak').map(i => [f(i.eind), i.taak.gevoelig])[0];
uit.agenda = ['fixus', 'digid', 'reisproduct-stoppen'].map(id => f(T.agendaDatum(T.maak(P.havo5, TAKEN, v, {}, []).items.concat(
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
        self.assertEqual(h['vandaag'][0], 'fixus')
        self.assertEqual(h['volgende'], 'fixus')
        self.assertEqual(h['data']['fixus'][1:], ['2027-1-15', True, False])
        self.assertEqual(h['data']['aanmelden-ho'][1], '2027-5-1')
        self.assertEqual(h['data']['zorgverzekering'][1:3], ['2027-3-1', True])
        self.assertEqual(h['data']['tegemoetkoming'][1], '2027-7-31')
        self.assertEqual(h['data']['stufi-ho'][1], '2027-7-7')  # 8 weken voor 1 september
        for niet in ('aanmelden-mbo', 'aangifte', 'stufi-mbo', 'huurtoeslag', 'kiezen', 'stemmen'):
            self.assertNotIn(niet, h['ids'])
        self.assertIn('stemmen-2027', h['ids'])
        self.assertEqual(h['groepen'][0], 'Nu regelen')
        self.assertIn('Maart 2027', h['groepen'])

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
