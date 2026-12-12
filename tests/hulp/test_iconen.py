"""Tests voor de app-iconen (tools/hulp_iconen.py): vast, zonder lettertype, juiste maten, in manifest en kop.

  python3 -m unittest discover -s tests/hulp -v
"""
import json
import re
import struct
import subprocess
import sys
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
HULP = REPO / 'hulp'
sys.path.insert(0, str(REPO / 'tools'))
import hulp_iconen  # noqa: E402


def maat(png):
    assert png[:8] == b'\x89PNG\r\n\x1a\n'
    return struct.unpack('>II', png[16:24])


class IconenTest(unittest.TestCase):
    def test_vastgelegd_gelijk_aan_de_vorm(self):
        r = subprocess.run([sys.executable, str(REPO / 'tools' / 'hulp_iconen.py'), '--controle'], capture_output=True, text=True, timeout=120)
        self.assertEqual(r.returncode, 0, r.stderr)

    def test_maten_en_kopie_in_hulp(self):
        for naam, (g, _) in hulp_iconen.GROOTTES.items():
            data = (HULP / naam).read_bytes()
            self.assertEqual(data, (hulp_iconen.MAP / naam).read_bytes(), naam)
            self.assertEqual(maat(data), (g, g), naam)
            self.assertLess(len(data), 20000, naam)

    def test_manifest_en_kop(self):
        m = json.loads((HULP / 'manifest.webmanifest').read_text(encoding='utf-8'))
        soorten = {(i['src'], i['sizes'], i['purpose']) for i in m['icons']}
        self.assertIn(('icoon-192.png', '192x192', 'any'), soorten)
        self.assertIn(('icoon-512.png', '512x512', 'any'), soorten)
        self.assertIn(('icoon-maskable-512.png', '512x512', 'maskable'), soorten)
        for p in [HULP / 'index.html', HULP / 'brief' / 'voorbeeld-incasso' / 'index.html']:
            s = p.read_text(encoding='utf-8')
            self.assertRegex(s, r'<link rel="apple-touch-icon" href="(\.\./)*apple-touch-icon\.png">')

    def test_svg_zonder_tekst_of_lettertype(self):
        s = (HULP / 'icoon.svg').read_text(encoding='utf-8')
        self.assertNotIn('<text', s)
        self.assertNotIn('font', s)
        self.assertEqual(s, hulp_iconen.svg())

    def test_merk_binnen_de_veilige_zone(self):
        """Maskable: alles van het merk ligt binnen een cirkel met straal 40 rond het midden."""
        punten = [(hulp_iconen.STAM[0], hulp_iconen.STAM[1]), (hulp_iconen.STAM[2], hulp_iconen.STAM[3]),
                  (hulp_iconen.STAM[0], hulp_iconen.STAM[3])] + list(hulp_iconen.VLAG)
        for (cx, cy), r1, _ in hulp_iconen.RINGEN:
            punten += [(cx + r1, cy), (cx, cy - r1), (cx, cy + r1), (cx + r1 * 0.7071, cy - r1 * 0.7071), (cx + r1 * 0.7071, cy + r1 * 0.7071)]
        for x, y in punten:
            self.assertLessEqual(((x - 50) ** 2 + (y - 50) ** 2) ** 0.5, 40, (x, y))


if __name__ == '__main__':
    unittest.main()
