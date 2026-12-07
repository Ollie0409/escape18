#!/usr/bin/env python3
"""Je eerste maand (handmade pilot pack, older engine): re-render only blad 08, the information letter (page 18), with
"zonder namen en zonder antwoorden per tweetal" instead of "nooit wat één tweetal antwoordde", and splice it into
pilotpakket/eerste-maand.pdf. Everything else of the pack, its page 1 build stamp and its metadata stay as they are.
Usage: eerste_maand_brief_2026_12_07.py <repo> [--old OUT.pdf]  (--old renders the current text, to prove the page is reproduced)"""
import sys, os, io, html
REPO = sys.argv[1]
sys.path.insert(0, f'{REPO}/tools/lesfabriek')
import pilotpack as P
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from playwright.sync_api import sync_playwright

TITLE = 'Je eerste maand als 18-jarige'
LEAD = 'Een brief van de zorgverzekeraar lezen, je loonstrook nakijken, een nepbericht herkennen en op tijd aanmelden.'
OLD = 'Je docent ziet na de les alleen een samenvatting van de hele klas, nooit wat één tweetal antwoordde.'
NEW = 'Je docent ziet na de les alleen een samenvatting van de hele klas, zonder namen en zonder antwoorden per tweetal.'
# The letter of this pack (19 Nov build) differs from pilotpack.INFO in three places; P.INFO_JA_OLD is the field list of this engine.
INFO = P.INFO.replace('{JA}', P.INFO_JA_OLD)
for a, b in [('Het is een escape room van {M} minuten.', 'Het is een escape room van 45 minuten (of een korte les van 32 minuten).'),
             (' De les is gratis. De eerste scholen geven de lessen in december en januari. Er is', ' De les is gratis. Er is'),
             ('Het apparaat onthoudt tijdens de les waar jullie waren, zodat je verder kunt na een storing.',
              'De browser onthoudt in dat tabblad waar jullie waren, zodat je na verversen verder kunt.'),
             (P.INFO[P.INFO.index('<p>Je docent ziet'):P.INFO.index(' Wie de klascode kent')], '<p>' + OLD)]:
    assert INFO.count(a) == 1, a
    INFO = INFO.replace(a, b)
e = lambda x: html.escape(str(x), quote=False)
# The 19 Nov letter was printed with a larger body text and wider side margins than pilotpack.CSS today; this matches it.
OLDCSS = '<style>' + (sys.argv[sys.argv.index('--css') + 1] if '--css' in sys.argv else '@page{margin:11mm 13mm 11mm}body{font-size:9.6pt;line-height:1.35}h2{font-size:10.5pt}') + '</style>'


def page_html(new):
    body = INFO.replace(OLD, NEW) if new else INFO
    h = P.head('Informatie', 'Informatie over de les', f'{e(TITLE)} · voor leerlingen en hun ouders of verzorgers', None)
    return P.doc(OLDCSS + h + body.format(T=e(TITLE), LEAD=e(LEAD), S=P.SITE, M=45, C=P.CONTACT, P=P.PCONTACT))


def render(htm, out):
    with sync_playwright() as pw:
        br = pw.chromium.launch(); pg = br.new_page(); pg.set_content(htm); pg.wait_for_timeout(150)
        pg.pdf(path=out, prefer_css_page_size=True, print_background=True, display_header_footer=True,
               header_template='<div></div>', footer_template=P.FOOT.format(title=e(TITLE)))
        br.close()
    assert len(PdfReader(out).pages) == 1, 'letter is longer than one page'


if __name__ == '__main__':
    if '--old' in sys.argv:
        render(page_html(False), sys.argv[sys.argv.index('--old') + 1]); sys.exit(0)
    pack = f'{REPO}/pilotpakket/eerste-maand.pdf'
    r = PdfReader(pack); N = len(r.pages); i = 17
    txt = r.pages[i].extract_text().replace('\n', ' ')
    assert 'Informatie over de les' in txt and 'nooit wat' in txt, 'page 18 is not the old letter (already replaced?)'
    import tempfile; tmp = os.path.join(tempfile.mkdtemp(prefix='em-letter-'), 'letter.pdf'); render(page_html(True), tmp)
    newp = PdfReader(tmp).pages[0]
    # the pack header, as pilotpack.stamp draws it; this pack says "van 29" on every page (two sheets were added at the end on 5 Dec)
    w_, h_ = float(newp.mediabox.width), float(newp.mediabox.height)
    buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(w_, h_)); c.setFont(P.FONT, 6); c.setFillGray(0.35)
    c.drawRightString(w_ - 34, h_ - 14, f'Pilotpakket {TITLE} · bladzijde 18 van 29'); c.save(); buf.seek(0)
    newp.merge_page(PdfReader(buf).pages[0])
    w = PdfWriter()
    for k, p in enumerate(r.pages): w.add_page(newp if k == i else p)
    w.add_metadata({k: v for k, v in (r.metadata or {}).items()})
    with open(pack + '.new', 'wb') as fh: w.write(fh)
    os.replace(pack + '.new', pack)
    print('page 18 replaced;', len(PdfReader(pack).pages), 'pages')
