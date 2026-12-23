#!/usr/bin/env python3
"""printpakket.py [repo]: one print file for the teacher of Route 18 v1.3 (concept-afwijking 12, "Klaar in 10 minuten").

Writes pilotpakket/route-18-printpakket.pdf, in this order:
  1. pilotpakket/route-18-spelleiderskaart.pdf   the teacher's A4, front and back (tools/spelleiderskaart-route-18.html)
  2. the answers, made here from the lesson data   teacher.answers and the Snel klaar? question, in the letter size of the card
  3. pilotpakket/route-18-strookje.pdf           the slips Mijn volgende stap, four per A4 (tools/strookje-route-18.html)
Run it after the two html2pdf builds. No new content: the answers are the lesson data, word for word.
"""
import sys, os, re, json, html, subprocess, tempfile
from pypdf import PdfReader, PdfWriter

REPO = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
L = json.load(open(f'{REPO}/tools/lesfabriek/src/lesdata/route-18.json', encoding='utf-8'))
an = L['teacher']['answers']
e = lambda x: re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(str(x)))
font = lambda n, w, f: f"@font-face{{font-family:'{n}';font-weight:{w};src:url(../assets/fonts/{f}.woff2) format('woff2')}}"
CSS = (font('Atkinson Hyperlegible', 400, 'AtkinsonHyperlegible-400-normal-1') + font('Atkinson Hyperlegible', 700, 'AtkinsonHyperlegible-700-normal-2')
       + font('Archivo', '100 900', 'Archivo-100_900-normal-0')
       + "@page{size:A4;margin:10mm 12mm}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.2 'Atkinson Hyperlegible',Arial,sans-serif;color:#10262f}"
       + 'h1{font:800 14pt/1.1 Archivo,Arial,sans-serif;margin:0;padding-bottom:4px;border-bottom:2px solid #036b66}p{margin:3px 0}'
       + 'table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #c9d6d3;padding:1px 6px 1px 0;text-align:left;vertical-align:top}'
       + 'th{color:#036b66}tr{break-inside:avoid}td:first-child{width:11mm}td:nth-child(2){width:40mm}')
rows = ''.join('<tr>' + ''.join(f'<td>{e(c)}</td>' for c in r) + '</tr>' for r in an['rows'])
fast = L.get('fast') or {}
doc = (f'<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Antwoorden Route 18</title><style>{CSS}</style></head><body>'
       '<h1>Route 18: antwoorden</h1><p><b>Niet op het bord tonen en niet uitdelen.</b></p>'
       '<table><thead><tr>' + ''.join(f'<th>{e(h)}</th>' for h in an['head']) + f'</tr></thead><tbody>{rows}</tbody></table>'
       + (f'<p>{e(an["after"])}</p>' if an.get('after') else '')
       + (f'<p><b>Snel klaar?</b> {e(fast["q"])}<br><b>Antwoord:</b> {e(fast.get("a", ""))}</p>' if fast.get('q') else '')
       + '</body></html>')
# the temporary page stands in tools/, so the fonts load by the same relative path as in the other templates
with tempfile.NamedTemporaryFile('w', suffix='.html', dir=f'{REPO}/tools', delete=False, encoding='utf-8') as f: f.write(doc)
ans = tempfile.mktemp(suffix='.pdf')
try:
    subprocess.run([sys.executable, f'{REPO}/tools/html2pdf.py', f.name, ans], check=True, stdout=subprocess.DEVNULL)
    parts = [PdfReader(f'{REPO}/pilotpakket/route-18-spelleiderskaart.pdf'), PdfReader(ans), PdfReader(f'{REPO}/pilotpakket/route-18-strookje.pdf')]
    w = PdfWriter()
    for p in parts:
        for page in p.pages: w.add_page(page)
    w.add_metadata({'/Title': 'Route 18: printpakket (spelleiderskaart, antwoorden, strookjes)', '/Author': 'Escape 18'})
    out = f'{REPO}/pilotpakket/route-18-printpakket.pdf'
    with open(out, 'wb') as g: w.write(g)
    print(out, *[len(p.pages) for p in parts])
finally:
    os.unlink(f.name)
    if os.path.exists(ans): os.unlink(ans)
