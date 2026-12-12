"""Toegankelijkheid en netwerk voor alle 18 Hulp-pagina's, via file:// (geen server).

- Netwerk en CSP (met de CSP aan): geen verzoek buiten de eigen bestanden, geen fout in de pagina, geen
  CSP-overtreding. Met JavaScript op 390 px en zonder JavaScript op 320 px.
- axe-core (WCAG 2.0, 2.1 en 2.2 A en AA), licht en donker, met de onderdelen die pas met JavaScript verschijnen
  zichtbaar, de verouderingsbalk zichtbaar, en de zoekpagina in de stand 'Niets gevonden'. axe draait in een eigen
  context zonder CSP (anders kan axe niet in de pagina). axe-core komt uit een lokaal pakket, nooit van een CDN:
  tests/e2e/node_modules (npm ci in tests/e2e) of het pad in AXE_CORE. Zonder axe-core slaan de axe-tests over.
- HULP_MAP=<map> test een andere gebouwde map (bijvoorbeeld de privé preview buiten de repo) in plaats van hulp/.
- Niet gedekt: 200% zoom en een volledige toetsenbordronde (zie test_zoek voor het zoekveld met alleen toetsen).

  python3 -m unittest discover -s tests/hulp -v
"""
import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
MAP = Path(os.environ.get('HULP_MAP') or REPO / 'hulp')


def axe_pad():
    for p in (os.environ.get('AXE_CORE'), REPO / 'tests' / 'e2e' / 'node_modules' / 'axe-core' / 'axe.min.js'):
        if p and Path(p).is_file():
            return str(p)
    return None


def heeft_playwright():
    return bool(shutil.which('node')) and subprocess.run(['node', '-e', 'require("playwright")'], capture_output=True).returncode == 0


def paginas():
    return sorted(str(p) for p in MAP.rglob('index.html') if 'voorbeeld-inhoud' not in p.parts)


JS = r"""
const {chromium} = require('playwright');
const fs = require('fs');
(async () => {
  const [lijstPad, axePad] = process.argv.slice(2);
  const lijst = JSON.parse(fs.readFileSync(lijstPad, 'utf8'));
  const AXE = axePad ? fs.readFileSync(axePad, 'utf8') : null;
  const b = await chromium.launch();
  const uit = {verzoeken: [], fouten: [], csp: [], axe: []};
  function volg(p) {
    p.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('blob:') && !u.startsWith('data:')) uit.verzoeken.push(u); });
    p.on('pageerror', e => uit.fouten.push(String(e)));
  }
  // 1. CSP aan: met JavaScript (390 px) en zonder (320 px)
  for (const [js, breed] of [[true, 390], [false, 320]]) {
    const ctx = await b.newContext({javaScriptEnabled: js, viewport: {width: breed, height: 800}});
    await ctx.addInitScript(() => { document.addEventListener('securitypolicyviolation', e => {
      (window.__csp = window.__csp || []).push(e.violatedDirective + ' ' + e.blockedURI); }); });
    const p = await ctx.newPage(); volg(p);
    for (const pad of lijst) {
      await p.goto('file://' + pad);
      if (js) for (const c of await p.evaluate(() => window.__csp || [])) uit.csp.push(pad.split('/').slice(-3).join('/') + ': ' + c);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > breed) uit.fouten.push(pad + ': zijwaarts scrollen bij ' + breed + ' px (' + sw + ')');
    }
    await ctx.close();
  }
  // 2. axe, eigen context zonder CSP
  if (AXE) {
    const extra = lijst.filter(x => /\/zoek\/index\.html$/.test(x)).map(x => x + '#q=qqqxyz');
    for (const schema of ['light', 'dark']) {
      const ctx = await b.newContext({colorScheme: schema, viewport: {width: 390, height: 800}, bypassCSP: true});
      const p = await ctx.newPage();
      for (const pad of lijst.concat(extra)) {
        await p.goto('file://' + pad); await p.waitForTimeout(pad.includes('#q=') ? 500 : 0);
        await p.evaluate(() => { const v = document.getElementById('verouderd'); if (v) v.hidden = false; });
        await p.addScriptTag({content: AXE});
        const r = await p.evaluate(async () => {
          const res = await window.axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']},
            resultTypes: ['violations']});
          return res.violations.map(v => ({id: v.id, impact: v.impact, n: v.nodes.length, doel: v.nodes[0] && v.nodes[0].target.join(' ')}));
        });
        for (const v of r) uit.axe.push(Object.assign({pagina: pad.split('/').slice(-3).join('/'), schema}, v));
      }
      await ctx.close();
    }
  }
  console.log(JSON.stringify(uit)); await b.close();
})();
"""


@unittest.skipUnless(heeft_playwright(), 'node of playwright ontbreekt')
class ToegankelijkTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.lijst = paginas()
        with tempfile.TemporaryDirectory() as tmp:
            l = Path(tmp) / 'lijst.json'
            l.write_text(json.dumps(cls.lijst))
            f = Path(tmp) / 't.js'
            f.write_text(JS)
            r = subprocess.run(['node', str(f), str(l), axe_pad() or ''], capture_output=True, text=True, timeout=600, cwd=tmp)
        assert r.returncode == 0, r.stderr
        cls.u = json.loads(r.stdout.strip().splitlines()[-1])

    def test_er_zijn_paginas(self):
        self.assertGreaterEqual(len(self.lijst), 7)

    def test_geen_verzoeken_naar_buiten_en_geen_fouten(self):
        self.assertEqual(self.u['verzoeken'], [])
        self.assertEqual(self.u['fouten'], [])
        self.assertEqual(self.u['csp'], [])

    @unittest.skipUnless(axe_pad(), 'axe-core niet lokaal gevonden (npm ci in tests/e2e, of AXE_CORE=<pad naar axe.min.js>)')
    def test_axe_geen_overtredingen(self):
        self.assertEqual(self.u['axe'], [], json.dumps(self.u['axe'], indent=1))


if __name__ == '__main__':
    unittest.main()
