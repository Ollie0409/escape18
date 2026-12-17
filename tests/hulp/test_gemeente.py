"""Tests voor gemeente kiezen (hulp/gemeente.js = gegevens uit de build + tools/hulp_gemeente.js).

Logica in node, de pagina's in Chromium via file:// (geen server).

  python3 -m unittest discover -s tests/hulp -v
"""
import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
HULP = REPO / 'hulp'
JS = HULP / 'gemeente.js'

NODE = r"""
const G = require(process.argv[1]);
console.log(JSON.stringify({
  hash: ['#g=voorbeeldstad', '#x&g=voorbeeldstad', '#g=bestaat-niet', '#voorbeeldstad', '', '#g=VOORBEELDSTAD', '#g=voorbeeldstad&y'].map(G.uitHash),
  bekend: [G.bekend('voorbeeldstad'), G.bekend('constructor'), G.bekend('__proto__'), G.bekend(null)],
  namen: G.namen(),
}));
"""


def heeft_playwright():
    return bool(shutil.which('node')) and subprocess.run(['node', '-e', 'require("playwright")'], capture_output=True).returncode == 0


@unittest.skipUnless(shutil.which('node'), 'node ontbreekt')
class GemeenteLogicaTest(unittest.TestCase):
    def test_hash_en_namen(self):
        r = subprocess.run(['node', '-e', NODE, str(JS)], capture_output=True, text=True, timeout=60)
        self.assertEqual(r.returncode, 0, r.stderr)
        u = json.loads(r.stdout)
        self.assertEqual(u['hash'], ['voorbeeldstad', 'voorbeeldstad', None, None, None, None, 'voorbeeldstad'])
        self.assertEqual(u['bekend'], ['voorbeeldstad', None, None, None])
        self.assertEqual(u['namen'], ['voorbeeldstad'])


class GemeenteHtmlTest(unittest.TestCase):
    def test_slug_botst_niet_met_vaste_ids(self):
        import io
        import sys
        from contextlib import redirect_stderr, redirect_stdout
        sys.path.insert(0, str(REPO / 'tools'))
        import hulp_build
        with tempfile.TemporaryDirectory() as tmp:
            inhoud = Path(tmp) / 'inhoud'
            shutil.copytree(HULP / 'voorbeeld-inhoud', inhoud)
            f = inhoud / 'hulp.json'
            d = json.loads(f.read_text(encoding='utf-8'))
            for g in d['gemeenten'].values():
                g['slug'] = 'buurt'
            f.write_text(json.dumps(d), encoding='utf-8')
            uit = io.StringIO()
            with redirect_stdout(uit), redirect_stderr(io.StringIO()):
                code = hulp_build.main(['--inhoud', str(inhoud), '--repo-modus', '--vandaag', '2026-12-12', '--controleer'])
        self.assertEqual(code, 1)
        self.assertIn('botst met een vaste id', uit.getvalue())

    def test_privacyblok_op_de_pagina_over(self):
        import sys
        sys.path.insert(0, str(REPO / 'tools'))
        import io
        from contextlib import redirect_stderr, redirect_stdout
        import hulp_build
        import hulp_html
        with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
            b = hulp_build.Build(HULP / 'voorbeeld-inhoud', repo_modus=True, vandaag=hulp_build.datum('2026-12-12'))
            b.draai()
        site = hulp_html.Site(b)
        f = site.routes['echt-of-nep']
        f.fm = dict(f.fm, id='over')
        s = site.route(f)
        self.assertIn('<section id="privacy">', s)
        self.assertIn('id="wis-alles"', s)
        self.assertRegex(s, r'<div id="wis-vak" hidden>')
        self.assertNotIn('id="privacy"', (HULP / 'route' / 'echt-of-nep' / 'index.html').read_text(encoding='utf-8'))

    def test_vak_verborgen_en_geen_locatie(self):
        for rel in ('gratis-hulp/index.html', 'brief/voorbeeld-incasso/index.html'):
            s = (HULP / rel).read_text(encoding='utf-8')
            self.assertRegex(s, r'<div id="gm-vak"[^>]* hidden>', rel)
        alles = JS.read_text(encoding='utf-8')
        for verboden in ('geolocation', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'document.cookie'):
            self.assertNotIn(verboden, alles)
        self.assertLess(len(alles.encode('utf-8')), 60000)  # grens; boven 60 kB per gemeente splitsen

    def test_u2028_in_gegevens(self):
        import sys
        sys.path.insert(0, str(REPO / 'tools'))
        import hulp_html

        class B:
            gemeenten = {'GM1': {'naam': 'Stad\u2028Twee', 'slug': 'stad'}}
        site = hulp_html.Site.__new__(hulp_html.Site)
        site.b = B()
        site.diensten = {'d': {'naam': 'Loket\u2029', 'gemeenten': ['GM1'], 'contact': []}}
        out = site.gemeente_js()
        self.assertNotIn('\u2028', out)
        self.assertNotIn('\u2029', out)
        self.assertIn('\\u2028', out)


@unittest.skipUnless(heeft_playwright(), 'node of playwright ontbreekt')
class GemeenteBrowserTest(unittest.TestCase):
    def test_kiezen_onthouden_wissen(self):
        js = r"""
const {chromium} = require('playwright');
(async () => {
  const [brief, hulp] = process.argv.slice(2);
  const b = await chromium.launch(); const ctx = await b.newContext();
  const uit = {};
  const z = await b.newPage({javaScriptEnabled: false}); await z.goto(hulp);
  uit.zonderJs = [await z.isVisible('#gm-vak'), await z.isVisible('#voorbeeldstad')];
  const p = await ctx.newPage();
  const fouten = []; p.on('pageerror', e => fouten.push(String(e)));
  const verzoeken = []; p.on('request', r => { if (!r.url().startsWith('file:')) verzoeken.push(r.url()); });
  await p.goto(brief);
  uit.zichtbaar = await p.isVisible('#gm-vak');
  uit.opties = await p.$$eval('#gm-kies option', o => o.map(x => x.value));
  uit.leeg = await p.innerHTML('#gm-uit');
  await p.selectOption('#gm-kies', 'voorbeeldstad'); await p.waitForTimeout(150);
  uit.kaart = await p.textContent('#gm-uit');
  uit.status = await p.textContent('#gm-status');
  uit.link = await p.$$eval('a', a => a.map(x => x.getAttribute('href')).filter(h => h.includes('gratis-hulp/')));
  uit.opslagZonderOptIn = await p.evaluate(() => localStorage.length);
  await p.check('#gm-onthoud'); await p.waitForTimeout(100);
  uit.opgeslagen = await p.evaluate(() => localStorage.getItem('18hulp-gemeente'));
  const p2 = await ctx.newPage(); await p2.goto(brief);
  uit.terug = [await p2.inputValue('#gm-kies'), await p2.isChecked('#gm-onthoud'), (await p2.textContent('#gm-uit')).length > 0];
  await p2.uncheck('#gm-onthoud'); await p2.waitForTimeout(100);
  uit.naWissen = await p2.evaluate(() => localStorage.length);
  const p3 = await ctx.newPage(); await p3.goto(hulp + '#g=voorbeeldstad');
  uit.viaHash = await p3.inputValue('#gm-kies');
  uit.lijstVerborgen = await p3.evaluate(() => document.getElementById('voorbeeldstad').hidden);
  // opgeslagen gemeente komt niet in het adres, en een binnenkomend anker blijft staan
  await p3.check('#gm-onthoud'); await p3.waitForTimeout(100);
  const p5 = await ctx.newPage(); await p5.goto(brief + '#gratis-hulp');
  uit.anker = [await p5.evaluate(() => location.hash), await p5.inputValue('#gm-kies'),
               (await p5.$$eval('a', a => a.map(x => x.getAttribute('href')))).includes('../../gratis-hulp/')];
  const p6 = await ctx.newPage(); await p6.goto(brief);
  uit.geenAdres = await p6.evaluate(() => location.hash);
  const p7 = await ctx.newPage(); await p7.goto(brief + '#g=voorbeeldstad');
  uit.zelfde = await p7.isChecked('#gm-onthoud');
  await p3.evaluate(() => localStorage.setItem('18hulp-gemeente', '<img src=x onerror=alert(1)>'));
  const p4 = await ctx.newPage(); await p4.goto(brief);
  uit.kapot = [await p4.inputValue('#gm-kies'), await p4.isChecked('#gm-onthoud')];
  uit.fouten = fouten; uit.verzoeken = verzoeken;
  console.log(JSON.stringify(uit)); await b.close();
})();
"""
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / 'g.js'
            f.write_text(js)
            r = subprocess.run(['node', str(f), (HULP / 'brief' / 'voorbeeld-incasso' / 'index.html').as_uri(),
                                (HULP / 'gratis-hulp' / 'index.html').as_uri()], capture_output=True, text=True, timeout=90, cwd=tmp)
        self.assertEqual(r.returncode, 0, r.stderr)
        u = json.loads(r.stdout.strip().splitlines()[-1])
        self.assertEqual(u['zonderJs'], [False, True])
        self.assertTrue(u['zichtbaar'])
        self.assertEqual(u['opties'], ['', 'voorbeeldstad'])
        self.assertEqual(u['leeg'], '')
        self.assertIn('Voorbeeldloket (verzonnen)', u['kaart'])
        self.assertIn('Voorbeeldstad', u['status'])
        self.assertIn('../../gratis-hulp/#g=voorbeeldstad', u['link'])
        self.assertIn('../../gratis-hulp/#voorbeeldhulp', u['link'])  # ankers naar hulpkaarten blijven gelijk
        self.assertEqual(u['opslagZonderOptIn'], 0)
        self.assertEqual(u['opgeslagen'], 'voorbeeldstad')
        self.assertEqual(u['terug'], ['voorbeeldstad', True, True])
        self.assertEqual(u['naWissen'], 0)
        self.assertEqual(u['viaHash'], 'voorbeeldstad')
        self.assertEqual(u['anker'], ['#gratis-hulp', 'voorbeeldstad', True])
        self.assertEqual(u['geenAdres'], '')
        self.assertTrue(u['zelfde'])
        self.assertEqual(u['kapot'], ['', False])
        self.assertEqual(u['lijstVerborgen'], True)
        self.assertEqual((u['fouten'], u['verzoeken']), ([], []))


    def test_link_met_andere_gemeente(self):
        js = r"""
const {chromium} = require('playwright');
(async () => {
  const brief = process.argv[2];
  const b = await chromium.launch(); const ctx = await b.newContext(); const uit = {};
  const p = await ctx.newPage(); await p.goto(brief);
  await p.selectOption('#gm-kies', 'voorbeeldstad'); await p.check('#gm-onthoud'); await p.waitForTimeout(100);
  const q = await ctx.newPage(); await q.goto(brief + '#g=anderstad'); await q.waitForTimeout(150);
  uit.toont = [await q.inputValue('#gm-kies'), await q.isChecked('#gm-onthoud'), await q.textContent('#gm-status')];
  uit.opslag = await q.evaluate(() => localStorage.getItem('18hulp-gemeente'));
  await q.check('#gm-onthoud'); await q.evaluate(() => { location.hash = 'g=voorbeeldstad'; }); await q.waitForTimeout(150);
  uit.naHash = [await q.inputValue('#gm-kies'), await q.evaluate(() => localStorage.getItem('18hulp-gemeente'))];
  console.log(JSON.stringify(uit)); await b.close();
})();
"""
        with tempfile.TemporaryDirectory() as tmp:
            kopie = Path(tmp) / 'hulp'
            shutil.copytree(HULP, kopie, ignore=shutil.ignore_patterns('voorbeeld-inhoud'))
            g = kopie / 'gemeente.js'
            t = g.read_text(encoding='utf-8')
            assert t.count('var GEMEENTEN = {') == 1
            g.write_text(t.replace('var GEMEENTEN = {', 'var GEMEENTEN = {"anderstad": {"html": "<div class=\\"kaart\\"><h4>Ander loket</h4></div>", '
                                   '"naam": "Anderstad"}, '), encoding='utf-8')
            f = Path(tmp) / 'g.js'
            f.write_text(js)
            r = subprocess.run(['node', str(f), (kopie / 'brief' / 'voorbeeld-incasso' / 'index.html').as_uri()],
                               capture_output=True, text=True, timeout=90, cwd=tmp)
        self.assertEqual(r.returncode, 0, r.stderr)
        u = json.loads(r.stdout.strip().splitlines()[-1])
        self.assertEqual(u['toont'][:2], ['anderstad', False])
        self.assertIn('Op dit toestel staat Voorbeeldstad', u['toont'][2])
        self.assertEqual(u['opslag'], 'voorbeeldstad')
        self.assertEqual(u['naHash'], ['voorbeeldstad', 'voorbeeldstad'])


    def test_start_en_link_met_gemeente(self):
        js = r"""
const {chromium} = require('playwright');
(async () => {
  const [start] = process.argv.slice(2);
  const b = await chromium.launch(); const ctx = await b.newContext(); const uit = {};
  const p = await ctx.newPage();
  await p.goto(start);
  uit.zonder = await p.getAttribute('a.knop[href^="gratis-hulp/"]:not(.groen)', 'href');
  await p.goto(start + '#g=voorbeeldstad'); await p.reload();
  uit.metHash = await p.$$eval('a', a => a.map(x => x.getAttribute('href')).filter(h => /gratis-hulp\//.test(h)));
  // file:// kent geen index.html bij een map: volg de link zelf
  const volg = async (pg, h) => { await pg.goto(new URL(h.replace('gratis-hulp/', 'gratis-hulp/index.html'), pg.url()).href); await pg.waitForTimeout(200); };
  await volg(p, await p.getAttribute('a.knop[href^="gratis-hulp/"]:not(.groen)', 'href'));
  uit.daar = [await p.inputValue('#gm-kies'), await p.evaluate(() => location.hash)];
  uit.focusBuurt = await p.evaluate(() => document.activeElement.id);
  uit.opslagNaHash = await p.evaluate(() => localStorage.length);
  const r = await ctx.newPage(); await r.goto(start.replace('index.html', 'brief/voorbeeld-incasso/index.html') + '#g=voorbeeldstad');
  uit.briefLinks = await r.$$eval('a', a => a.map(x => x.getAttribute('href')).filter(h => /gratis-hulp\/(#g|$)/.test(h)));
  const o = await ctx.newPage(); await o.goto(start + '#g=' + 'x'.repeat(80));
  uit.teLang = await o.getAttribute('a.knop[href^="gratis-hulp/"]:not(.groen)', 'href');
  // opgeslagen gemeente: de link op de start blijft zonder gemeente, Gratis hulp toont hem toch
  await p.check('#gm-onthoud'); await p.waitForTimeout(100);
  const q = await ctx.newPage(); await q.goto(start);
  uit.opgeslagenLink = await q.getAttribute('a.knop[href^="gratis-hulp/"]:not(.groen)', 'href');
  await volg(q, uit.opgeslagenLink);
  uit.opgeslagenDaar = [await q.inputValue('#gm-kies'), await q.evaluate(() => location.hash)];
  console.log(JSON.stringify(uit)); await b.close();
})();
"""
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / 'g.js'
            f.write_text(js)
            r = subprocess.run(['node', str(f), (HULP / 'index.html').as_uri()], capture_output=True, text=True, timeout=90, cwd=tmp)
        self.assertEqual(r.returncode, 0, r.stderr)
        u = json.loads(r.stdout.strip().splitlines()[-1])
        self.assertEqual(u['zonder'], 'gratis-hulp/#buurt')
        self.assertIn('gratis-hulp/#g=voorbeeldstad', u['metHash'])
        self.assertNotIn('gratis-hulp/#buurt', u['metHash'])
        self.assertEqual(u['daar'], ['voorbeeldstad', '#g=voorbeeldstad'])
        self.assertEqual(u['focusBuurt'], 'buurt')
        self.assertEqual(u['opslagNaHash'], 0)
        self.assertTrue(u['briefLinks'] and all(h.endswith('gratis-hulp/#g=voorbeeldstad') for h in u['briefLinks']), u['briefLinks'])
        self.assertEqual(u['teLang'], 'gratis-hulp/#buurt')
        self.assertEqual(u['opgeslagenLink'], 'gratis-hulp/#buurt')
        self.assertEqual(u['opgeslagenDaar'], ['voorbeeldstad', '#buurt'])


if __name__ == '__main__':
    unittest.main()


class BouwregelsV4Test(unittest.TestCase):
    """Afspraken bij inhoud v4.2: een dienst nooit verbergen op leeftijd (leeftijd is alleen informatie), en
    kosten_bron mag bij elke kostenwaarde."""

    def test_leeftijd_verbergt_niets_en_kosten_bron_overal(self):
        import io
        import sys
        from contextlib import redirect_stderr, redirect_stdout
        sys.path.insert(0, str(REPO / 'tools'))
        import hulp_build
        with tempfile.TemporaryDirectory() as tmp:
            inhoud = Path(tmp) / 'inhoud'
            shutil.copytree(HULP / 'voorbeeld-inhoud', inhoud)
            f = inhoud / 'hulp.json'
            d = json.loads(f.read_text(encoding='utf-8'))
            for x in d['diensten'].values():
                x['leeftijd_min'], x['leeftijd_max'] = 40, 99  # niemand van 17 tot 21 valt erbinnen
            lokaal = next(x for x in d['diensten'].values() if x['bereik'] == 'lokaal')
            lokaal['kosten'], lokaal['kosten_bron'] = 'lokaal-tarief', 'VB3'
            f.write_text(json.dumps(d), encoding='utf-8')
            with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
                code = hulp_build.main(['--inhoud', str(inhoud), '--repo-modus', '--vandaag', '2026-12-12', '--html', str(Path(tmp) / 'site')])
            self.assertEqual(code, 0)
            g = (Path(tmp) / 'site' / 'gratis-hulp' / 'index.html').read_text(encoding='utf-8')
            js = (Path(tmp) / 'site' / 'gemeente.js').read_text(encoding='utf-8')
        for x in d['diensten'].values():
            # een hulplijn staat alleen op de vaste pagina Echte hulp (P26)
            (self.assertNotIn if x['soort'] == 'echte-hulp' else self.assertIn)(x['naam'], g)
        self.assertIn(lokaal['naam'], js)
        self.assertIn('Voor 40 tot en met 99 jaar.', g)
