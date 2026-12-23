#!/usr/bin/env python3
"""beelden.py vl|de [--bron MAP]: maakt per les een schermbeeld (eerste puzzel van zaak 1) uit dist/<editie> en zet het als webp in beelden/<editie>/.
Eerst build.py draaien, daarna dit, daarna build.py opnieuw. Nodig: Node, Playwright (tests/e2e/node_modules) en Pillow."""
import argparse, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
import server
HIER = Path(__file__).resolve().parent
p = argparse.ArgumentParser(); p.add_argument('editie', choices=['vl', 'de']); p.add_argument('--bron', default=str(HIER.parent.parent)); a = p.parse_args()
dist = HIER / 'dist' / a.editie
with server.start(dist, 8611) as (basis, _), tempfile.TemporaryDirectory() as t:
    for m in sorted(x.parent for x in dist.glob('*/index.html')):
        png = f'{t}/{m.name}.png'
        r = subprocess.run(['node', str(HIER / 'speel.mjs'), basis, m.name, f'{a.bron}/tests/e2e/rookproef/play.mjs', '--beeld', png], capture_output=True, text=True)
        if r.returncode: sys.exit(r.stdout + r.stderr)
        uit = HIER / 'beelden' / a.editie / f'{m.name}.webp'; uit.parent.mkdir(parents=True, exist_ok=True)
        Image.open(png).convert('RGB').save(uit, 'WEBP', quality=78, method=6); print(uit, uit.stat().st_size // 1000, 'kB')
