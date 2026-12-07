#!/usr/bin/env python3
"""Je eerste maand (handmade pilot pack, older engine), 7 Dec 2026, two fixes in pilotpakket/eerste-maand.pdf:
1. Blad 07 (Privacy in het kort, page 16) re-rendered with the list of what is kept as this engine really sends it
   (pilotpack.PRIV_BEWAARD_OLD); the rest of the page keeps the text of this pack (45 or 32 minutes, the tab storage line).
2. The pack header on every page says "bladzijde n van N" with N the real number of pages (it said "van 29" on 31 pages, and the
   two sheets added at the end on 5 Dec had none): the old header text is removed from each page and drawn again with pilotpack.stamp.
Everything else of the pack, the build stamp on page 1 and the metadata stay as they are. Running it again gives the same pack.
Usage: eerste_maand_pakket_2026_12_07.py <repo> [--old OUT.pdf]  (--old renders page 16 with the list it had, to compare)"""
import sys, os, re, html, tempfile
REPO = sys.argv[1]
sys.path.insert(0, f'{REPO}/tools/lesfabriek')
import pilotpack as P
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject
from playwright.sync_api import sync_playwright

TITLE = 'Je eerste maand als 18-jarige'
e = lambda x: html.escape(str(x), quote=False)
# the list on page 16 before this script (19 Nov build), for --old
OLD_LIST = ('<ul><li>Welke les, welke versie en taal; de klascode (5 tekens); een willekeurige code voor één keer spelen; het tijdstip waarop een regel binnenkomt.</li>'
            '<li>Per vraag: het eerst gekozen antwoord (een letter of getal), goed in één keer, aantal pogingen, hint, seconden. Per kamer en bij het slot: seconden, slot open.</li>'
            '<li>Start- en eindcheck: vorm A of B, welke vragen goed, de score; als het tweetal wil per vraag hoe zeker het was.</li>'
            '<li>Als het tweetal wil: twee tikken van 1 tot 5 en een onderwerp uit een vaste lijst.</li>'
            '<li>Docent, alleen als die het verstuurt: het feedbackformulier (opnieuw geven, hoeveel gebruikt, aantal leerlingen, minuten en twee vakken vrije tekst; e-mailadressen en '
            'telefoonnummers worden weggehaald) met de klascode erbij, ook na Nee. En "Ik ga dit geven" (les, wanneer ongeveer, niveau). Bij Ja ook dat de klastimer start, met de '
            'gekozen kamers, en of die op hetzelfde apparaat al eerder gestart is.</li></ul>')
# The 19 Nov page of this pack differs from pilotpack.PRIV in these places (same layout as pilotpack.sec_priv).
SWAP = [('Een gratis online les van {M} minuten (een escape room)', 'Een gratis online les van 45 minuten (of een korte les van 32 minuten) (een escape room)'),
        ('Escape 18 is geen bedrijf of stichting.', 'Escape 18 is een gratis project, geen bedrijf of stichting.'),
        ('Op het apparaat van een tweetal blijft de voortgang tot een uur bruikbaar, zodat het verder kan na een storing.',
         'Op het apparaat van een tweetal blijft de voortgang in dat tabblad van de browser, tot het tabblad dicht gaat, zodat het verder kan na een storing.'),
        (' Het docentenscherm onthoudt ook 3 uur lang de klascode, de keuze Ja of Nee en de klastimer; Nieuwe klascode wist dat.', '')]
SIZE = {'old': 8.9, 'new': 8.7}  # pilotpack.sec_priv: 8.9 pt before 7 Dec, 8.7 pt since (the longer list of the topic engine)


def page_html(lst, size):
    body = P.PRIV
    for a, b in SWAP:
        assert body.count(a) == 1, a
        body = body.replace(a, b)
    h = P.head('Voor de school', 'Privacy in het kort', f'Voor de schoolleiding en de privacy officer (FG) · les {e(TITLE)}', None)
    return P.doc(f'<style>body{{font-size:{size}pt;line-height:1.25}}</style>' + h + body.format(T=e(TITLE), S=P.SITE, M=45, C=P.CONTACT, P=P.PCONTACT, BEWAARD=lst))


def render(htm, out):
    with sync_playwright() as pw:
        br = pw.chromium.launch(); pg = br.new_page(); pg.set_content(htm); pg.wait_for_timeout(150)
        pg.pdf(path=out, prefer_css_page_size=True, print_background=True, display_header_footer=True,
               header_template='<div></div>', footer_template=P.FOOT.format(title=e(TITLE)))
        br.close()
    assert len(PdfReader(out).pages) == 1, 'blad 07 is longer than one page'


# ---- the pack header: find it in any content stream (reportlab writes 1-byte text, Chromium 2-byte glyph ids) and remove it ----
BLOCK = re.compile(rb'(?<![A-Za-z0-9])BT(?![A-Za-z])(.*?)(?<![A-Za-z0-9\\])ET(?![A-Za-z])', re.S)
STR = re.compile(rb'<([0-9a-fA-F\s]*)>|\(((?:[^()\\]|\\.)*)\)', re.S)
ESC = {b'n': b'\n', b'r': b'\r', b't': b'\t', b'b': b'\b', b'f': b'\f', b'(': b'(', b')': b')', b'\\': b'\\'}
HDR = re.compile(r'^Pilotpakket Je eerste maand als 18.jarige . bladzijde \d+ van \d+$')


def lit(b):
    out = bytearray(); i = 0
    while i < len(b):
        if b[i:i+1] == b'\\':
            n = b[i+1:i+2]
            if n in ESC: out += ESC[n]; i += 2; continue
            m = re.match(rb'[0-7]{1,3}', b[i+1:i+4])
            if m: out.append(int(m.group(0), 8) & 255); i += 1 + len(m.group(0)); continue
            i += 2; continue
        out += b[i:i+1]; i += 1
    return bytes(out)


def is_header(block):
    raw = b''.join(bytes.fromhex(re.sub(rb'\s', b'', h).decode()) if h else lit(l) for h, l in STR.findall(block))
    one = raw.decode('latin1').strip()
    two = ''.join(chr(c + 29) if 3 <= c <= 93 else '?' for c in (int.from_bytes(raw[i:i+2], 'big') for i in range(0, len(raw) - 1, 2))).strip()  # Liberation/Arial glyph order
    return bool(HDR.match(one) or HDR.match(two))


def content_streams(page):
    c = page['/Contents'].get_object()
    return [x.get_object() for x in c] if isinstance(c, ArrayObject) else [c]


def strip_header(page):
    n = 0
    for s in content_streams(page):
        d = s.get_data(); keep = []; last = 0
        for m in BLOCK.finditer(d):
            if is_header(m.group(1)): keep.append(d[last:m.start()]); last = m.end(); n += 1
        if last: s.set_data(b''.join(keep) + d[last:])
    return n


if __name__ == '__main__':
    if '--old' in sys.argv:
        render(page_html(OLD_LIST, SIZE['old']), sys.argv[sys.argv.index('--old') + 1]); sys.exit(0)
    pack = f'{REPO}/pilotpakket/eerste-maand.pdf'
    r = PdfReader(pack)
    i = 15
    assert 'Privacy in het kort' in (r.pages[i].extract_text() or ''), 'page 16 is not blad 07'
    tmp = os.path.join(tempfile.mkdtemp(prefix='em-pakket-'), 'blad07.pdf'); render(page_html(P.PRIV_BEWAARD_OLD, SIZE['new']), tmp)
    pages = [PdfReader(tmp).pages[0] if k == i else p for k, p in enumerate(r.pages)]
    removed = [strip_header(p) for p in pages]
    assert all(x <= 1 for x in removed), removed
    w = PdfWriter()
    for p in pages: w.add_page(p)
    P.stamp(w, TITLE)  # "Pilotpakket <title> · bladzijde n van N" on every page, N = the real number of pages
    for p in w.pages: p.compress_content_streams()  # set_data and merge_page leave the content uncompressed
    w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)  # and the replaced streams would stay in the file (7 MB instead of 2)
    w.add_metadata({k: v for k, v in (r.metadata or {}).items()})
    with open(pack + '.new', 'wb') as fh: w.write(fh)
    os.replace(pack + '.new', pack)
    print(f'blad 07 replaced; old headers removed on {sum(removed)} pages; header "van {len(pages)}" on all {len(pages)} pages')
