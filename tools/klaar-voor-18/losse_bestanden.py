#!/usr/bin/env python3
"""Maakt van "Klaar voor 18", sessie 1, losse html-bestanden die je met dubbelklikken opent (zonder server, letters en code zitten erin).
Voor een demo; de bron blijft klaar-voor-18/sessie-1/.  python3 tools/klaar-voor-18/losse_bestanden.py <map>"""
import base64, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); D = os.path.join(ROOT, 'klaar-voor-18', 'sessie-1'); UIT = sys.argv[1]; os.makedirs(UIT, exist_ok=True)
lees = lambda p: open(os.path.join(D, p), encoding='utf-8').read()
data = lambda p, t: f"data:{t};base64," + base64.b64encode(open(os.path.join(D, p), 'rb').read()).decode()
NAAM = {'docent.html': '1-begin-hier-docent.html', 'index.html?proef=1': '2-zelf-spelen.html', 'bord.html': '3-klasbord.html', 'index.html': '4-leerlingpagina.html', 'plan.html': '5-planner-telefoon.html'}
for bron, naam in NAAM.items():
    h = lees(bron.split('?')[0]); proef = 'proef' in bron
    h = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; font-src data:; img-src data: blob:; connect-src \'none\'">', h)
    h = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>' + re.sub(r'url\((\.\./\.\./assets/[^)]+)\)', lambda u: 'url(' + data(u[1], 'font/woff2') + ')', lees(m[1])) + '</style>', h)
    def js(m):
        t = lees(m[1]).replace('qr-plan.svg', data('qr-plan.svg', 'image/svg+xml'))
        assert '</script' not in t, m[1]
        return '<script>' + t + '</script>'
    h = re.sub(r'<script src="([^"]+)"></script>', js, h)
    if proef: h = h.replace('<html lang="nl">', '<html lang="nl" data-proef="1">')
    if bron == 'docent.html':
        for a, b in (('index.html?proef=1', NAAM['index.html?proef=1']), ('index.html', NAAM['index.html']), ('bord.html', NAAM['bord.html'])): h = h.replace(f'href="{a}"', f'href="{b}"')
    open(os.path.join(UIT, naam), 'w', encoding='utf-8').write(h); print(naam, os.path.getsize(os.path.join(UIT, naam)) // 1024, 'kB')
