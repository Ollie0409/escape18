#!/usr/bin/env python3
"""One-off (8 Dec 2026): the handmade pack pilotpakket/eerste-maand.pdf has no build script. This replaces page 30 (blad 07b, Bij storing) with the
corrected docenten/bij-storing.pdf (the real control is the button "Naar het leerlingscherm" at the top, not a tab under the QR code), redraws
the pack header "bladzijde n van N" and keeps the metadata and the build stamp. Same helpers as eerste_maand_pakket_2026_12_07.py.
Usage: eerste_maand_storing_2026_12_08.py <repo>"""
import sys, os
REPO = sys.argv[1]
sys.path.insert(0, f'{REPO}/tools/lesfabriek')
import eerste_maand_pakket_2026_12_07 as M
from pypdf import PdfReader, PdfWriter
P = M.P
pack = f'{REPO}/pilotpakket/eerste-maand.pdf'
r = PdfReader(pack)
i = next(k for k, p in enumerate(r.pages) if 'BIJ STORING' in (p.extract_text() or '').upper())
new = PdfReader(f'{REPO}/docenten/bij-storing.pdf').pages[0]
assert 'Naar het leerlingscherm' in new.extract_text()
pages = [new if k == i else p for k, p in enumerate(r.pages)]
removed = [M.strip_header(p) for p in pages]
assert all(x <= 1 for x in removed), removed
w = PdfWriter()
for p in pages: w.add_page(p)
P.stamp(w, M.TITLE)
for p in w.pages: p.compress_content_streams()
w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
w.add_metadata({k: v for k, v in (r.metadata or {}).items()})
with open(pack + '.new', 'wb') as fh: w.write(fh)
os.replace(pack + '.new', pack)
print(f'blad 07b (page {i + 1}) replaced; header "van {len(pages)}" on all pages')
