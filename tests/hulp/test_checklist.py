"""Tests voor de 18-checklist (hulp/checklist.js): datumregels, .ics en de pagina in een echte browser (file://).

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
JS = REPO / 'hulp' / 'checklist.js'
PAGINA = REPO / 'hulp' / 'checklist' / 'index.html'

NODE = r"""
const C = require(process.argv[1]);
let teller = 0;
const rnd = n => Array.from({length: n}, () => (teller++ * 37) % 256);
const d = s => { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd); };
const f = x => x ? [x.getFullYear(), x.getMonth() + 1, x.getDate()].join('-') : null;
const start = d('2027-03-01'), vandaag = d('2026-12-12');
const laat = C.maakIcs([{id: 'x', titel: 'Laat', herinnering: 'maand-6 dag 1', herhaal: 'geen'}], {start, vandaag, neutraal: false, nu: new Date(Date.UTC(2026, 11, 12, 10)), rnd});
const punten = [
  {id: 'a', titel: 'DigiD', herinnering: 'maand-2 dag 1', herhaal: 'geen'},
  {id: 'b', titel: 'Post', herinnering: 'maand+0 dag 1', herhaal: 'wekelijks-zondag'},
  {id: 'c', titel: 'Aangifte', herinnering: 'datum 04-15', herhaal: 'jaarlijks'},
  {id: 'd', titel: 'Voorbij', herinnering: 'maand-6 dag 1', herhaal: 'geen'},
  {id: 'e', titel: 'Geen', herinnering: 'geen', herhaal: 'geen'},
];
const uit = {
  digid: f(C.datumVoor('maand-2 dag 1', start)),
  plus: f(C.datumVoor('maand+1 dag 15', start)),
  datumVoor: f(C.datumVoor('datum 04-15', start)),
  datumNa: f(C.datumVoor('datum 01-15', start)),
  geen: f(C.datumVoor('geen', start)),
  zondag: f(C.plan(start, 'wekelijks-zondag', vandaag).datum),
  voorbij: f(C.plan(d('2026-09-01'), 'geen', vandaag).datum),
  voorbijLaat: C.plan(d('2026-09-01'), 'geen', vandaag).laat,
  jaarlijksVoorbij: f(C.plan(d('2026-04-15'), 'jaarlijks', vandaag).datum),
  laat: laat.tekst,
  geldig: [C.geldig({maand: '3', jaar: '2027', klaar: []}), C.geldig({klaar: 5}), C.geldig({maand: '13', jaar: '2027', klaar: []}), C.geldig(null), C.geldig({maand: '3', jaar: '2027', klaar: 'abc'})],
  neutraal: C.maakIcs(punten, {start, vandaag, neutraal: true, nu: new Date(Date.UTC(2026, 11, 12, 10)), rnd}),
  open: C.maakIcs(punten, {start, vandaag, neutraal: false, nu: new Date(Date.UTC(2026, 11, 12, 10)), rnd}),
  slot: C.SLOT,
};
console.log(JSON.stringify(uit));
"""


def node_uit():
    r = subprocess.run(['node', '-e', NODE, str(JS)], capture_output=True, text=True, timeout=60)
    if r.returncode:
        raise AssertionError(r.stderr)
    return json.loads(r.stdout)


@unittest.skipUnless(shutil.which('node'), 'node ontbreekt')
class IcsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.u = node_uit()

    def test_datumregels(self):
        u = self.u
        self.assertEqual(u['digid'], '2027-1-1')
        self.assertEqual(u['plus'], '2027-4-15')
        self.assertEqual(u['datumVoor'], '2027-4-15')
        self.assertEqual(u['datumNa'], '2028-1-15')
        self.assertIsNone(u['geen'])
        self.assertEqual(u['zondag'], '2027-3-7')
        self.assertEqual(u['voorbij'], '2026-12-13')  # al voorbij en eenmalig: morgen, zo snel mogelijk
        self.assertTrue(u['voorbijLaat'])
        self.assertIn('(zo snel mogelijk)', u['laat'])
        self.assertEqual(u['geldig'], [True, False, False, False, False])
        self.assertEqual(u['jaarlijksVoorbij'], '2027-4-15')

    def test_neutraal_met_puntnummer(self):
        js = ("const C = require(process.argv[1]); const d = new Date(2027, 2, 1);"
              "const r = C.maakIcs([{id: 'a', nr: '3', titel: 'DigiD', herinnering: 'maand+0 dag 1', herhaal: 'geen'}],"
              "{start: d, vandaag: new Date(2026, 11, 12), neutraal: true, nu: new Date(Date.UTC(2026, 11, 12)), rnd: n => Array(n).fill(7)});"
              "console.log(JSON.stringify(r.tekst));")
        r = subprocess.run(['node', '-e', js, str(JS)], capture_output=True, text=True, timeout=60)
        t = json.loads(r.stdout)
        self.assertIn('SUMMARY:Iets regelen (punt 3)', t)
        self.assertIn('Kijk bij punt 3 van je checklist.', t)
        self.assertNotIn('DigiD', t)
        pagina = PAGINA.read_text(encoding='utf-8')
        nrs = [int(x) for x in re.findall(r'data-nr="(\d+)"', pagina)]
        self.assertEqual(nrs, list(range(1, len(nrs) + 1)))

    def test_ics_vorm(self):
        for soort in ('neutraal', 'open'):
            ics = self.u[soort]
            t = ics['tekst']
            self.assertEqual(ics['aantal'], 4, soort)  # 'Geen' valt weg; 'Voorbij' komt op morgen
            self.assertTrue(t.startswith('BEGIN:VCALENDAR\r\n') and t.endswith('END:VCALENDAR\r\n'))
            self.assertNotIn('\n', t.replace('\r\n', ''))
            for regel in t.split('\r\n'):
                self.assertLessEqual(len(regel.encode('utf-8')), 75, regel)
            ontvouwen = t.replace('\r\n ', '')
            uids = re.findall(r'^UID:([^\r]+)', ontvouwen, re.M)
            self.assertEqual(len(uids), 4)
            self.assertEqual(len(set(uids)), 4)
            self.assertTrue(all(re.match(r'^[0-9a-f]{32}@herinnering$', x) for x in uids))
            self.assertIn('DTSTART;VALUE=DATE:20270101', ontvouwen)
            self.assertIn('RRULE:FREQ=WEEKLY;BYDAY=SU;COUNT=26', ontvouwen)
            self.assertIn('RRULE:FREQ=YEARLY', ontvouwen)
            self.assertEqual(ontvouwen.count('BEGIN:VALARM'), 4)
            self.assertEqual(ontvouwen.count(self.u['slot'].replace(',', '\\,')), 4)
        neutraal = self.u['neutraal']['tekst'].replace('\r\n ', '')
        self.assertNotIn('DigiD', neutraal)
        self.assertNotRegex(neutraal, r'(?i)18 ?hulp|escape|checklist')
        self.assertEqual(neutraal.count('SUMMARY:Iets regelen'), 4)
        self.assertIn('SUMMARY:18 Hulp: DigiD', self.u['open']['tekst'].replace('\r\n ', ''))


class PaginaTest(unittest.TestCase):
    """De pagina in Chromium via file:// (geen server). Niets opslaan zonder opt-in; Wis alles vraagt eerst."""

    def test_pagina_in_browser(self):
        try:
            from playwright.sync_api import sync_playwright
        except ImportError:
            self.skipTest('playwright ontbreekt')
        with sync_playwright() as pw:
            b = pw.chromium.launch()
            ctx = b.new_context(accept_downloads=True, viewport={'width': 390, 'height': 844})
            p = ctx.new_page()
            fouten = []
            p.on('pageerror', lambda e: fouten.append(str(e)))
            p.goto(PAGINA.as_uri())
            self.assertTrue(p.is_visible('#ck-form'), 'formulier zichtbaar met JavaScript')
            p.select_option('#ck-maand', '3')
            p.select_option('#ck-jaar', '2027')
            self.assertEqual(p.evaluate('localStorage.length'), 0, 'niets opgeslagen zonder opt-in')
            self.assertIn('Herinnering:', p.inner_text('main'))
            with p.expect_download() as dl:
                p.click('#ck-ics')
            pad = Path(tempfile.mkdtemp()) / 'h.ics'
            dl.value.save_as(pad)
            self.assertIn('BEGIN:VEVENT', pad.read_text(encoding='utf-8'))
            p.check('#ck-onthoud')
            self.assertEqual(p.evaluate('localStorage.length'), 1, 'opgeslagen na opt-in')
            p.click('#ck-wis')
            self.assertTrue(p.is_visible('#ck-wisvraag'))
            self.assertEqual(p.evaluate('localStorage.length'), 1, 'nog niet gewist voor bevestiging')
            p.click('#ck-wisja')
            self.assertEqual(p.evaluate('localStorage.length'), 0)
            self.assertEqual(p.input_value('#ck-jaar'), '')
            # kapotte opgeslagen gegevens: pagina blijft werken en ruimt ze op
            p.evaluate("localStorage.setItem('18hulp-checklist', JSON.stringify({klaar: 5}))")
            p.reload()
            self.assertEqual(p.evaluate('localStorage.length'), 0)
            p.click('#ck-ics')
            self.assertIn('Kies de maand', p.inner_text('#ck-status') or p.wait_for_timeout(200) or p.inner_text('#ck-status'))
            self.assertEqual(p.evaluate('document.documentElement.scrollWidth'), 390)
            self.assertEqual(fouten, [])
            b.close()

    def test_zonder_javascript_leesbaar(self):
        s = PAGINA.read_text(encoding='utf-8')
        self.assertIn('<form id="ck-form" class="snel" hidden autocomplete="off">', s)
        self.assertGreaterEqual(s.count('class="kaart" data-id='), 3)


if __name__ == '__main__':
    unittest.main()
