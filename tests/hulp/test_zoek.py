"""Tests voor stap 6: uitgelegde woorden koppelen (Koppelaar) en de zoekpagina 'Van wie komt je brief?' (hulp/zoek/).

  python3 -m unittest discover -s tests/hulp -v
"""
import re
import shutil
import sys
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
HULP = REPO / 'hulp'
sys.path.insert(0, str(REPO / 'tools'))
import hulp_html  # noqa: E402


class KoppelaarTest(unittest.TestCase):
    def k(self, html, woorden):
        return hulp_html.Koppelaar(woorden)(html)

    def test_alleen_de_eerste_keer(self):
        uit = self.k('<p>Een aanmaning. Nog een aanmaning.</p>', [('aanmaning', 'Aanmaning')])
        self.assertEqual(uit, '<p>Een <a class="begrip" id="terug-aanmaning" href="#woord-aanmaning">aanmaning</a>. Nog een aanmaning.</p>')

    def test_over_alineas_heen_en_volgorde(self):
        k = hulp_html.Koppelaar([('a', 'Beslag'), ('b', 'Deurwaarder')])
        een = k('<p>De deurwaarder komt.</p>')
        twee = k('<p>Een deurwaarder legt beslag.</p>')
        self.assertIn('href="#woord-b">deurwaarder</a> komt', een)
        self.assertNotIn('#woord-b', twee)
        self.assertIn('href="#woord-a">beslag</a>', twee)

    def test_meervoud_maar_geen_ander_woord(self):
        self.assertIn('>toeslagen</a>', self.k('<p>Je toeslagen stoppen.</p>', [('t', 'Toeslag')]))
        self.assertEqual(self.k('<p>beslagvrije voet</p>', [('b', 'Beslag')]), '<p>beslagvrije voet</p>')
        self.assertEqual(self.k('<p>polisblad</p>', [('p', 'Polis')]), '<p>polisblad</p>')

    def test_niet_in_een_link_of_tag(self):
        html = '<p><a href="../x/#beslag">Beslag hier</a> en <span title="beslag">tekst</span></p>'
        self.assertEqual(self.k(html, [('b', 'Beslag')]), html)

    def test_namen_domeinen_en_samenstellingen(self):
        w = [('t', 'Toeslag')]
        self.assertNotIn('<a', self.k('<p>Log in op Mijn toeslagen of bel Dienst Toeslagen.</p>', w))
        self.assertIn('>Toeslagen</a> zijn', self.k('<p>Kijk goed. Toeslagen zijn geld.</p>', w))
        self.assertNotIn('<a', self.k('<p>Ga naar cjib.nl om te betalen.</p>', [('c', 'CJIB')]))
        self.assertIn('>DigiD</a>-code', self.k('<p>Je DigiD-code.</p>', [('d', 'DigiD')]))
        self.assertIn('>CAK&#x27;s</a>', self.k('<p>Twee CAK&#x27;s.</p>', [('c', 'CAK')]))

    def test_andere_tags_en_entiteiten(self):
        uit = self.k('<p><abbr title="x">abc</abbr></abbr> beslag &amp; meer</p>', [('b', 'Beslag')])
        self.assertIn('>beslag</a> &amp; meer', uit)

    def test_hoogstens_zes(self):
        k = hulp_html.Koppelaar([(str(i), w) for i, w in enumerate('aap noot mies wim zus jet teun'.split())])
        k('<p>aap noot mies wim zus jet teun</p>')
        self.assertEqual(len(k.gekoppeld), 6)

    def test_hoofdletters_en_meer_woorden(self):
        uit = self.k('<p>Het CAK en je eigen risico.</p>', [('het-cak', 'CAK'), ('er', 'Eigen risico')])
        self.assertIn('id="terug-het-cak" href="#woord-het-cak">CAK</a>', uit)
        self.assertIn('id="terug-er" href="#woord-er">eigen risico</a>', uit)


class ZoekPaginaTest(unittest.TestCase):
    def setUp(self):
        self.s = (HULP / 'zoek' / 'index.html').read_text(encoding='utf-8')

    def test_elke_brief_is_te_vinden(self):
        for f in (HULP / 'brief').iterdir():
            self.assertIn('href="../brief/%s/"' % f.name, self.s)

    def test_woorden_uit_zoek_en_begrippen(self):
        z = re.findall(r'data-z="([^"]+)"', self.s)
        self.assertEqual(z, sorted(z))
        for w in ('incasso', 'grijsveld', 'incassokosten', 'incassobureau'):
            self.assertIn(w, z)

    def test_tegels_naar_de_zoekpagina(self):
        self.assertIn('<a href="zoek/">Weet ik niet', (HULP / 'index.html').read_text(encoding='utf-8'))
        self.assertIn('href="../../zoek/"', (HULP / 'afzender' / 'incassobureau' / 'index.html').read_text(encoding='utf-8'))

    def test_zonder_javascript_en_letters(self):
        self.assertRegex(self.s, r'<form id="zk-form"[^>]* hidden')
        for l in re.findall(r'href="#(letter-[^"]+)"', self.s):
            self.assertIn('id="%s"' % l, self.s)
        self.assertIn('<nav class="letters" aria-label="Spring naar letter">', self.s)

    def test_brief_heeft_ankers_voor_de_woorden(self):
        s = (HULP / 'brief' / 'voorbeeld-incasso' / 'index.html').read_text(encoding='utf-8')
        for doel in set(re.findall(r'class="begrip" href="#(woord-[^"]+)"', s)):
            self.assertIn('id="%s"' % doel, s)
        self.assertIn('class="begrip"', s)
        for bid in re.findall(r'class="begrip" id="terug-([^"]+)"', s):
            self.assertIn('<a class="terug-tekst" href="#terug-%s">Terug naar de tekst<span class="vh"> bij ' % bid, s)
        # de uitleg van woorden staat na de hoofdtekst, vlak voor de bronnen
        self.assertLess(s.index('id="woorden"'), s.index('class="bronnen"'))
        self.assertGreater(s.index('id="woorden"'), s.index('id="gratis-hulp"'))


def heeft_playwright():
    import subprocess
    return bool(shutil.which('node')) and subprocess.run(['node', '-e', 'require("playwright")'], capture_output=True).returncode == 0


@unittest.skipUnless(heeft_playwright(), 'node of playwright ontbreekt')
class ZoekBrowserTest(unittest.TestCase):
    """Het filter in een echte browser via file:// (geen server)."""
    def test_filter(self):
        import subprocess
        import tempfile
        js = r"""
const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const fouten = []; p.on('pageerror', e => fouten.push(String(e)));
  await p.goto(process.argv[2]);
  const uit = {form: await p.isVisible('#zk-form')};
  await p.fill('#zk', 'GRIJS'); await p.waitForTimeout(500);
  uit.zichtbaar = await p.$$eval('.zk-lijst > li', l => l.filter(x => !x.hidden).map(x => x.dataset.z));
  uit.focus = await p.evaluate(() => document.activeElement.id);
  uit.status = await p.textContent('#zk-status');
  await p.fill('#zk', 'grijs'); await p.waitForTimeout(100);
  uit.naTypen = await p.evaluate(() => location.hash);
  uit.status = await p.textContent('#zk-status');
  uit.letters = await p.isVisible('.letters');
  await p.fill('#zk', 'Centraal Justitieel Incassobureau'); await p.waitForTimeout(100);
  uit.lang = await p.$$eval('.zk-lijst > li', l => l.filter(x => !x.hidden).map(x => x.dataset.z));
  await p.fill('#zk', 'grijsvéld'); await p.waitForTimeout(100);
  uit.accent = await p.$$eval('.zk-lijst > li', l => l.filter(x => !x.hidden).map(x => x.dataset.z));
  await p.fill('#zk', 'qqq'); await p.waitForTimeout(500);
  uit.niets = await p.isVisible('#zk-niets');
  await p.fill('#zk', ''); await p.waitForTimeout(100);
  uit.alles = await p.$$eval('.zk-lijst > li', l => l.filter(x => !x.hidden).length);
  uit.totaal = await p.$$eval('.zk-lijst > li', l => l.length);
  uit.opslag = await p.evaluate(() => { try { return localStorage.length; } catch (e) { return 0; } });
  uit.fouten = fouten;
  console.log(JSON.stringify(uit)); await b.close();
})();
"""
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / 'z.js'
            f.write_text(js)
            r = subprocess.run(['node', str(f), (HULP / 'zoek' / 'index.html').as_uri()], capture_output=True, text=True,
                               timeout=60, cwd=tmp)
        self.assertEqual(r.returncode, 0, r.stderr)
        import json
        u = json.loads(r.stdout.strip().splitlines()[-1])
        self.assertTrue(u['form'])
        self.assertEqual(u['zichtbaar'], ['grijsveld'])
        self.assertEqual(u['status'], '1 woord gevonden voor \u201eGRIJS\u201d.')
        self.assertFalse(u['letters'])
        self.assertTrue(u['niets'])
        self.assertEqual(u['lang'], ['incasso', 'incassobureau'])
        self.assertEqual(u['accent'], ['grijsveld'])
        self.assertEqual(u['alles'], u['totaal'])
        self.assertEqual((u['opslag'], u['fouten']), (0, []))


    def test_zoekveld_op_de_start(self):
        import json
        import subprocess
        import tempfile
        js = r"""
const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch(); const uit = {};
  const z = await b.newPage({javaScriptEnabled: false}); await z.goto(process.argv[2]);
  uit.zonderJs = [await z.isVisible('#zs-form'), await z.isVisible('a[href="zoek/"]')];
  const p = await b.newPage();
  const verzoeken = []; p.on('request', r => { if (!r.url().startsWith('file:')) verzoeken.push(r.url()); });
  await p.goto(process.argv[2]);
  // alleen met toetsen: Tab tot het zoekveld, typen, Enter
  for (let i = 0; i < 60 && await p.evaluate(() => document.activeElement && document.activeElement.id) !== 'zs'; i++) await p.keyboard.press('Tab');
  await p.keyboard.type('Centraal Justitieel Incassobureau'); await p.keyboard.press('Enter');
  await p.waitForURL(/zoek\/index\.html#q=|zoek\/#q=/); await p.waitForTimeout(600);
  uit.adres = p.url().split('#')[1];
  uit.veld = await p.inputValue('#zk');
  uit.zichtbaar = await p.$$eval('.zk-lijst > li', l => l.filter(x => !x.hidden).map(x => x.dataset.z));
  uit.focus = await p.evaluate(() => document.activeElement.id);
  uit.status = await p.textContent('#zk-status');
  await p.fill('#zk', 'grijs'); await p.waitForTimeout(100);
  uit.naTypen = await p.evaluate(() => location.hash);
  await p.goto(process.argv[3] + '#q=%E0%A4%A');  // kapotte codering: geen fout, leeg veld
  uit.kapot = await p.inputValue('#zk');
  uit.verzoeken = verzoeken;
  console.log(JSON.stringify(uit)); await b.close();
})();
"""
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / 'z.js'
            f.write_text(js)
            r = subprocess.run(['node', str(f), (HULP / 'index.html').as_uri(), (HULP / 'zoek' / 'index.html').as_uri()],
                               capture_output=True, text=True, timeout=60, cwd=tmp)
        self.assertEqual(r.returncode, 0, r.stderr)
        u = json.loads(r.stdout.strip().splitlines()[-1])
        self.assertEqual(u['zonderJs'], [False, True])
        self.assertTrue(u['adres'].startswith('q=Centraal'))
        self.assertEqual(u['veld'], 'Centraal Justitieel Incassobureau')
        self.assertEqual(u['zichtbaar'], ['incasso', 'incassobureau'])
        self.assertEqual(u['focus'], 'zk')
        self.assertEqual(u['status'], '2 woorden gevonden voor \u201eCentraal Justitieel Incassobureau\u201d.')
        self.assertEqual(u['naTypen'], '#q=grijs')
        self.assertEqual((u['kapot'], u['verzoeken']), ('', []))


if __name__ == '__main__':
    unittest.main()
