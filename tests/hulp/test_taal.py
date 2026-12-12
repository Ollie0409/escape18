"""Taal en omvang van wat de build zelf schrijft (knoppen, meldingen, vaste zinnen), naast de inhoudspoorten.

- Geen gedachtestreepjes, geen u-vorm, geen 'altijd', 'gegarandeerd', 'bewezen', 'nooit', geen 'check' (we zeggen 'kijk').
- Zinnen hooguit 20 woorden.
- Omvang: een briefpagina met CSS en scripts hooguit 40 kB gezipt; alles voor offline (met letters) hooguit 300 kB gezipt.
  HULP_MAP=<map> meet een andere gebouwde map (de privé preview).

  python3 -m unittest discover -s tests/hulp -v
"""
import gzip
import html
import json
import os
import re
import sys
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
HULP = REPO / 'hulp'
MAP = Path(os.environ.get('HULP_MAP') or HULP)
sys.path.insert(0, str(REPO / 'tools'))
import hulp_build  # noqa: E402
import hulp_html  # noqa: E402

VERBODEN = re.compile(r'(?i)\b(altijd|gegarandeerd|bewezen|nooit|check|checken)\b')
U_VORM = re.compile(r'\b(u|uw|U|Uw)\b')


def zichtbare_tekst(s):
    s = re.sub(r'(?s)<(script|style)[^>]*>.*?</\1>', ' ', s)
    s = re.sub(r'(?s)<blockquote.*?</blockquote>', ' ', s)  # citaten mogen de u-vorm
    s = re.sub(r'<[^>]+>', ' \n', s)
    return html.unescape(s)


def js_zinnen():
    uit = []
    for naam in ('hulp_app.js', 'hulp_agenda.js', 'hulp_gemeente.js', 'hulp_zoek.js', 'hulp_checklist.js', 'hulp_ics.js'):
        code = (REPO / 'tools' / naam).read_text(encoding='utf-8')
        code = re.sub(r'(?s)/\*.*?\*/', ' ', code)
        uit += [m for m in re.findall(r"'([^'\\]*(?:\\.[^'\\]*)*)'", code) if ' ' in m and re.search(r'[a-z]{3}', m)]
    return uit


def zinnen(tekst):
    for blok in tekst.split('\n'):
        for z in re.split(r'(?<=[.?!])\s+', blok.strip()):
            if z.strip():
                yield z.strip()


class TaalTest(unittest.TestCase):
    def teksten(self):
        stukken = [('PRIVACY', zichtbare_tekst(hulp_html.PRIVACY)), ('ZOEK_START', zichtbare_tekst(hulp_html.ZOEK_START)),
                   ('agenda', zichtbare_tekst(hulp_html.agenda_html('x'))), ('gemeente', zichtbare_tekst(hulp_html.gemeente_html(True)))]
        for p in sorted(HULP.rglob('index.html')):
            if 'voorbeeld-inhoud' not in p.parts:
                stukken.append((str(p.relative_to(HULP)), zichtbare_tekst(p.read_text(encoding='utf-8'))))
        stukken += [('js', z) for z in js_zinnen()]
        return stukken

    def test_regels(self):
        fouten = []
        for waar, t in self.teksten():
            for ch in hulp_build.STREEPJES:
                if ch in t:
                    fouten.append('%s: streepje' % waar)
            for m in VERBODEN.finditer(t):
                fouten.append('%s: %s' % (waar, m.group(0)))
            for m in U_VORM.finditer(t):
                fouten.append('%s: u-vorm %r' % (waar, t[max(0, m.start() - 30):m.end() + 10]))
            for z in zinnen(t):
                n = len(re.findall(r"[\wÀ-ɏ'’-]+", z))
                if n > 20:
                    fouten.append('%s: zin van %d woorden: %s' % (waar, n, z[:80]))
        self.assertEqual(fouten, [])


class OmvangTest(unittest.TestCase):
    def gz(self, p):
        return len(gzip.compress(p.read_bytes(), 9))

    def test_briefpagina_en_offline(self):
        css = self.gz(MAP / 'hulp.css')
        for p in sorted((MAP / 'brief').rglob('index.html')):
            s = p.read_text(encoding='utf-8')
            scripts = [MAP / x.split('?')[0].lstrip('./') for x in re.findall(r'<script src="(?:\.\./)*([^"]+)"', s)]
            totaal = self.gz(p) + css + sum(self.gz(x) for x in scripts)
            self.assertLess(totaal, 40000, '%s: %d bytes gezipt' % (p.relative_to(MAP), totaal))
        sw = (MAP / 'sw.js').read_text(encoding='utf-8')
        lijst = json.loads(re.search(r'var BESTANDEN = (\[.*?\]);', sw).group(1)) + json.loads(re.search(r'var LETTERS = (\[.*?\]);', sw).group(1))
        totaal = 0
        for b in lijst:
            pad = (MAP / b.split('?')[0])
            pad = pad / 'index.html' if b.endswith('/') else pad
            pad = pad if pad.exists() else (REPO / 'hulp' / b.split('?')[0])  # letters staan naast de repo-hulp
            totaal += self.gz(pad.resolve())
        self.assertLess(totaal, 300000, 'offline: %d bytes gezipt' % totaal)


if __name__ == '__main__':
    unittest.main()
