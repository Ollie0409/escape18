#!/usr/bin/env python3
"""printpakket.py [repo]: one print file for the teacher of Route 18 v1.3 (concept-afwijking 12, "Klaar in 10 minuten").

Writes pilotpakket/route-18-printpakket.pdf from three PDFs that already exist and are built elsewhere, in this order:
  1. pilotpakket/route-18-spelleiderskaart.pdf   the teacher's A4, front and back (tools/spelleiderskaart-route-18.html)
  2. route-18/docent.pdf, the answer pages        the pages from "Route 18: antwoorden" up to the next docentblad page (make.py pdf route-18)
  3. pilotpakket/route-18-strookje.pdf           the slips Mijn volgende stap, four per A4 (tools/strookje-route-18.html)
Run it after make.py pdf route-18 and the two html2pdf builds. No new content: only pages of those files.
"""
import sys, os
from pypdf import PdfReader, PdfWriter

REPO = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
card = PdfReader(f'{REPO}/pilotpakket/route-18-spelleiderskaart.pdf')
doc = PdfReader(f'{REPO}/route-18/docent.pdf')
slip = PdfReader(f'{REPO}/pilotpakket/route-18-strookje.pdf')
texts = [p.extract_text() or '' for p in doc.pages]
start = next(i for i, x in enumerate(texts) if 'Route 18: antwoorden' in x)
end = next((i for i in range(start + 1, len(texts)) if 'DOCENTBLAD' in texts[i]), len(texts))
w = PdfWriter()
for p in card.pages: w.add_page(p)
for p in doc.pages[start:end]: w.add_page(p)
for p in slip.pages: w.add_page(p)
w.add_metadata({'/Title': 'Route 18: printpakket (spelleiderskaart, antwoorden, strookjes)', '/Author': 'Escape 18'})
out = f'{REPO}/pilotpakket/route-18-printpakket.pdf'
with open(out, 'wb') as f: w.write(f)
print(out, len(card.pages), end - start, len(slip.pages))
