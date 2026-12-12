"""Tests voor 'Zet in mijn agenda' op briefpagina's (hulp/agenda.js = tools/hulp_ics.js + tools/hulp_agenda.js).

Logica in node, de pagina in Chromium via file:// (geen server).

  python3 -m unittest discover -s tests/hulp -v
"""
import json
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
JS = REPO / 'hulp' / 'agenda.js'
PAGINA = REPO / 'hulp' / 'brief' / 'voorbeeld-incasso' / 'index.html'

NODE = r"""
const A = require(process.argv[1]);
const d = s => { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd); };
const f = x => [x.getFullYear(), x.getMonth() + 1, x.getDate()].join('-');
let teller = 0;
const rnd = n => Array.from({length: n}, () => (teller++ * 37) % 256);
const nu = new Date(Date.UTC(2026, 11, 12, 10));
const v = d('2026-12-12');
console.log(JSON.stringify({
  ver: A.data(d('2027-01-10'), v).map(x => [f(x.datum), x.wanneer]),
  dichtbij: A.data(d('2026-12-13'), v).map(x => [f(x.datum), x.wanneer]),
  vandaag: A.data(d('2026-12-12'), v).map(x => [f(x.datum), x.wanneer]),
  voorbij: A.data(d('2026-12-11'), v).length,
  neutraal: A.maakIcs(d('2027-01-10'), {vandaag: v, neutraal: true, nu, rnd, titel: 'Brief van Incassobureau Grijsveld'}),
  open: A.maakIcs(d('2027-01-10'), {vandaag: v, neutraal: false, nu, rnd, titel: 'Brief van Incassobureau Grijsveld'}),
  lees: [A.lees('2027-02-28'), A.lees('2027-02-30'), A.lees(''), A.lees('10-01-2027'), A.lees('1/2/2027'), A.lees('31.12.2027'),
         A.lees('0027-01-10'), A.lees('2027-1-1')].map(x => x ? [x.getFullYear(), x.getMonth() + 1, x.getDate()].join('-') : null),
  controle: ['2026-12-11', '2026-12-12', '2028-12-12', '2028-12-13'].map(x => A.controleer(d(x), v)),
  leeg: A.controleer(null, v),
  dst: ['2027-03-31', '2027-09-08', '2027-10-31', '2027-03-28'].map(x => A.data(d(x), v).map(y => f(y.datum))),
  lang: A.maakIcs(d('2027-01-10'), {vandaag: v, neutraal: false, nu, rnd, titel: 'Een heel lange titel met ë en é '.repeat(6)}).tekst,
}));
"""


def heeft(*mods):
    if not shutil.which('node'):
        return False
    return all(subprocess.run(['node', '-e', 'require("%s")' % m], capture_output=True).returncode == 0 for m in mods)


@unittest.skipUnless(shutil.which('node'), 'node ontbreekt')
class AgendaLogicaTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        r = subprocess.run(['node', '-e', NODE, str(JS)], capture_output=True, text=True, timeout=60)
        assert r.returncode == 0, r.stderr
        cls.u = json.loads(r.stdout)

    def test_datums(self):
        self.assertEqual(self.u['ver'], [['2027-1-7', 'voor'], ['2027-1-10', 'dag']])
        self.assertEqual(self.u['dichtbij'], [['2026-12-13', 'dag']])
        self.assertEqual(self.u['vandaag'], [['2026-12-12', 'dag']])
        self.assertEqual(self.u['voorbij'], 0)
        self.assertEqual(self.u['lees'], ['2027-2-28', None, None, '2027-1-10', '2027-2-1', '2027-12-31', '27-1-10', None])
        self.assertEqual([('fout' in c) for c in self.u['controle']], [True, False, False, True])
        self.assertIn('al voorbij', self.u['controle'][0]['fout'])
        self.assertIn('2 jaar', self.u['controle'][3]['fout'])
        self.assertIn('Vul de laatste dag in', self.u['leeg']['fout'])
        self.assertEqual(self.u['dst'], [['2027-3-28', '2027-3-31'], ['2027-9-5', '2027-9-8'], ['2027-10-28', '2027-10-31'],
                                         ['2027-3-25', '2027-3-28']])

    def test_ics(self):
        n, o = self.u['neutraal'], self.u['open']
        self.assertEqual((n['aantal'], o['aantal']), (2, 2))
        t = n['tekst']
        self.assertTrue(t.startswith('BEGIN:VCALENDAR\r\n') and t.endswith('END:VCALENDAR\r\n'))
        self.assertIn('SUMMARY:Iets regelen (nog 3 dagen)', t)
        self.assertIn('SUMMARY:Iets regelen (vandaag)', t)
        self.assertNotRegex(t, r'(?i)18 ?hulp|escape|incasso|grijsveld')
        self.assertIn('DTSTART;VALUE=DATE:20270107', t)
        self.assertIn('DTSTART;VALUE=DATE:20270110', t)
        self.assertEqual(t.count('TRIGGER;RELATED=START:PT9H'), 2)
        self.assertEqual(len(set(re.findall(r'UID:(\w+)@', t))), 2)
        self.assertIn('Over: Brief van Incassobureau Grijsveld.', o['tekst'].replace('\r\n ', ''))
        self.assertIn('DTEND;VALUE=DATE:20270108', t)
        self.assertIn('DTEND;VALUE=DATE:20270111', t)
        for regel in self.u['lang'].split('\r\n'):
            self.assertLessEqual(len(regel.encode('utf-8')), 75)

    def test_andere_tijdzones(self):
        for tz in ('Europe/Amsterdam', 'America/Santiago', 'Pacific/Apia'):
            r = subprocess.run([shutil.which('node'), '-e', NODE, str(JS)], capture_output=True, text=True, timeout=60, env={'TZ': tz})
            self.assertEqual(r.returncode, 0, r.stderr)
            u = json.loads(r.stdout)
            self.assertEqual((u['ver'], u['dst']), (self.u['ver'], self.u['dst']), tz)

    def test_geen_dubbele_code(self):
        bron = (REPO / 'tools' / 'hulp_agenda.js').read_text(encoding='utf-8') + (REPO / 'tools' / 'hulp_checklist.js').read_text(encoding='utf-8')
        for naam in ('function vouw', 'function esc', 'function hex', 'BEGIN:VCALENDAR', 'createObjectURL'):
            self.assertNotIn(naam, bron, naam)


@unittest.skipUnless(heeft('playwright'), 'node of playwright ontbreekt')
class AgendaBrowserTest(unittest.TestCase):
    def test_pagina(self):
        js = r"""
const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch();
  const uit = {};
  const z = await b.newPage({javaScriptEnabled: false});
  await z.goto(process.argv[2]);
  uit.zonderJs = await z.isVisible('#ag-vak');
  const p = await b.newPage({acceptDownloads: true});
  const fouten = []; p.on('pageerror', e => fouten.push(String(e)));
  const verzoeken = []; p.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('blob:')) verzoeken.push(r.url()); });
  await p.goto(process.argv[2]);
  uit.metJs = await p.isVisible('#ag-vak');
  uit.dicht = [await p.isVisible('#ag-paneel'), await p.getAttribute('#ag-open', 'aria-expanded')];
  await p.click('#ag-open');
  uit.paneelOpen = [await p.isVisible('#ag-paneel'), await p.getAttribute('#ag-open', 'aria-expanded'), await p.evaluate(() => document.activeElement.id)];
  await p.click('#ag-ics'); await p.waitForTimeout(200);
  uit.leeg = await p.textContent('#ag-status');
  uit.ongeldig = await p.getAttribute('#ag-datum', 'aria-invalid');
  await p.fill('#ag-datum', '2020-01-01'); await p.click('#ag-ics'); await p.waitForTimeout(200);
  uit.voorbij = await p.textContent('#ag-status');
  const d = new Date(); d.setDate(d.getDate() + 20);
  const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  await p.fill('#ag-datum', iso);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#ag-ics')]);
  uit.naam = dl.suggestedFilename();
  uit.inhoud = require('fs').readFileSync(await dl.path(), 'utf8');
  await p.waitForTimeout(200);
  uit.klaar = await p.textContent('#ag-status');
  uit.naGoed = await p.getAttribute('#ag-datum', 'aria-invalid');
  uit.min = await p.getAttribute('#ag-datum', 'min'); uit.max = await p.getAttribute('#ag-datum', 'max');
  await p.uncheck('#ag-neutraal');
  const [dl2] = await Promise.all([p.waitForEvent('download'), p.click('#ag-ics')]);
  uit.open = require('fs').readFileSync(await dl2.path(), 'utf8');
  uit.opslag = await p.evaluate(() => localStorage.length + sessionStorage.length);
  uit.fouten = fouten; uit.verzoeken = verzoeken;
  console.log(JSON.stringify(uit)); await b.close();
})();
"""
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / 'a.js'
            f.write_text(js)
            r = subprocess.run(['node', str(f), PAGINA.as_uri()], capture_output=True, text=True, timeout=90, cwd=tmp)
        self.assertEqual(r.returncode, 0, r.stderr)
        u = json.loads(r.stdout.strip().splitlines()[-1])
        self.assertFalse(u['zonderJs'])
        self.assertTrue(u['metJs'])
        self.assertEqual(u['dicht'], [False, 'false'])
        self.assertEqual(u['paneelOpen'], [True, 'true', 'ag-datum'])
        self.assertEqual(u['leeg'], 'Vul de laatste dag in die op je brief staat, bijvoorbeeld 31-01-2027.')
        self.assertIsNone(u['naGoed'])
        self.assertEqual((u['min'] is not None, u['max'] is not None), (True, True))
        self.assertIn('Over: Brief van Incassobureau Grijsveld', u['open'].replace('\r\n ', ''))
        self.assertIn('SUMMARY:18 Hulp: laatste dag voor je brief', u['open'])
        self.assertEqual(u['ongeldig'], 'true')
        self.assertIn('Is de termijn al voorbij?', u['voorbij'])
        self.assertEqual(u['naam'], 'herinnering.ics')
        self.assertEqual(u['inhoud'].count('BEGIN:VEVENT'), 2)
        self.assertIn('SUMMARY:Iets regelen (vandaag)', u['inhoud'])
        self.assertRegex(u['klaar'], r'^In het bestand staan 2 dagen: \d+ \w+ \d{4} en \d+ \w+ \d{4}\. Open het bestand')
        self.assertEqual((u['opslag'], u['fouten'], u['verzoeken']), (0, [], []))


if __name__ == '__main__':
    unittest.main()


class AgendaVlagTest(unittest.TestCase):
    """Spec v1.6: het blok staat er alleen bij agenda: "ja", nooit bij nepberichten."""

    def bouw(self, vervang):
        import io
        import sys
        from contextlib import redirect_stderr, redirect_stdout
        sys.path.insert(0, str(REPO / 'tools'))
        import hulp_build
        tmp = tempfile.mkdtemp()
        inhoud = Path(tmp) / 'inhoud'
        shutil.copytree(REPO / 'hulp' / 'voorbeeld-inhoud', inhoud)
        f = inhoud / 'brieven' / 'voorbeeld-incasso.md'
        t = f.read_text(encoding='utf-8')
        for a, b in vervang:
            assert a in t
            t = t.replace(a, b)
        f.write_text(t, encoding='utf-8')
        uit = io.StringIO()
        with redirect_stdout(uit), redirect_stderr(io.StringIO()):
            code = hulp_build.main(['--inhoud', str(inhoud), '--repo-modus', '--vandaag', '2026-12-12', '--html', str(Path(tmp) / 'site')])
        pagina = Path(tmp) / 'site' / 'brief' / 'voorbeeld-incasso' / 'index.html'
        html = pagina.read_text(encoding='utf-8') if pagina.exists() else ''
        shutil.rmtree(tmp)
        return code, uit.getvalue(), html

    def test_zonder_vlag_geen_agenda(self):
        code, _, html = self.bouw([('agenda: "ja"\n', '')])
        self.assertEqual(code, 0)
        self.assertNotIn('id="ag-vak"', html)
        self.assertNotIn('agenda.js', html)

    def test_foute_waarde_en_nep(self):
        code, uit, _ = self.bouw([('agenda: "ja"', 'agenda: "misschien"')])
        self.assertEqual(code, 1)
        self.assertIn('agenda moet', uit)
        code, uit, _ = self.bouw([('afzender: "incassobureau"', 'afzender: "nep"')])
        self.assertEqual(code, 1)
        self.assertIn('geen agenda bij nepberichten', uit)

    def test_met_vlag_wel(self):
        html = (REPO / 'hulp' / 'brief' / 'voorbeeld-incasso' / 'index.html').read_text(encoding='utf-8')
        self.assertIn('id="ag-vak"', html)
        self.assertIn('aria-expanded="false"', html)
