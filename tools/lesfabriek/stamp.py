#!/usr/bin/env python3
"""Pilots 4 Dec 2026, P0c (R3 F-07, 5.3): build stamp in every lesson PDF, so a pack or docentblad older than its lesson shows.
Stamps docent.pdf, pilotpakket/<slug>.pdf and docenten/checklist-dag-1-<slug>.pdf of every lesson folder:
  visible line on page 1 (bottom margin): "Les-build <version> · slotcode <code> · gecontroleerd <yyyy-mm-dd>"
  metadata /Keywords: "e18stamp=<version>|<code>|<checked>"
version = window.E18_BUILD.version (topic engine) or VERSIONS.build-VERSIONS.content (older engine), the same string the
lesson sends with its events; code = the lock code; checked = E18_LESSON.checked (older engine: lessons.json last_checked).
A PDF that already carries the same stamp is left alone; one with another stamp is refused (rebuild it first).
tests/e2e/specs/dates.spec.mjs checks every stamp against the lesson. Usage: stamp.py <repo> [slug ...]"""
import sys, os, re, io, json, glob
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
_LIB = '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'  # fallback: Helvetica (built into reportlab)
FONT = 'LibSans' if os.path.exists(_LIB) else 'Helvetica'
if FONT == 'LibSans': pdfmetrics.registerFont(TTFont('LibSans', _LIB))
repo = sys.argv[1]; only = sys.argv[2:]


def lesson_info(slug):
    s = open(f'{repo}/{slug}/index.html', encoding='utf-8').read()
    m = re.search(r'window\.E18_BUILD=\{"version":"([^"]+)"\}', s)
    if m:
        L = json.loads(re.search(r'window\.E18_LESSON=(\{.*?\});\s', s).group(1))
        # Route 18 v1.2 (pilotafwijking 4): the cabinet's code follows the planner (kast.order), not the order of play
        return m.group(1), ''.join(next(str(r['digit']) for r in L['rooms'] if r['id'] == i) for i in L['kast']['order']) if L.get('kast') else ''.join(str(r['digit']) for r in L['rooms']), L['checked']
    v = re.search(r'const VERSIONS=\{build:"([^"]+)",content:"([^"]+)"', s)
    if not v: return None
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
        pg.goto(f'file://{repo}/{slug}/index.html'); pg.wait_for_function('() => window.E18 && window.E18.escaperun')
        code = pg.evaluate('() => String(window.E18.escaperun.CODE)'); b.close()
    lj = json.load(open(f'{repo}/lessons.json', encoding='utf-8'))
    row = next((l for l in lj['lessons'] if l['slug'] == slug), None)
    checked = row.get('last_checked') if row else None
    return f'{v.group(1)}-{v.group(2)}', code, checked


def stamp(path, text, key):
    r = PdfReader(path); old = (r.metadata or {}).get('/Keywords', '') or ''
    if 'e18stamp=' in old:
        if key in old: return 'same'
        raise SystemExit(f'{path}: other stamp {old!r}; rebuild this PDF first')
    w = PdfWriter(path, incremental=True); pg = w.pages[0]  # incremental: the original bytes stay, the stamp is appended (small git delta)
    W, H = float(pg.mediabox.width), float(pg.mediabox.height)
    buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(W, H)); c.setFont(FONT, 6.5); c.setFillGray(0.35)
    c.drawString(28, 7, text); c.save(); buf.seek(0)
    pg.merge_page(PdfReader(buf).pages[0])
    w.add_metadata({'/Keywords': (old + ' ' if old else '') + key})
    with open(path + '.s', 'wb') as f: w.write(f)
    os.replace(path + '.s', path)
    return 'stamped'


slugs = only or sorted(os.path.basename(os.path.dirname(p)) for p in glob.glob(f'{repo}/*/docent.pdf'))
for slug in slugs:
    info = lesson_info(slug)
    if not info: print('skip', slug); continue
    version, code, checked = info
    text = f'Les-build {version} · slotcode {code} · gecontroleerd {checked}'
    key = f'e18stamp={version}|{code}|{checked}'
    out = []
    for p in (f'{repo}/{slug}/docent.pdf', f'{repo}/pilotpakket/{slug}.pdf', f'{repo}/docenten/checklist-dag-1-{slug}.pdf', f'{repo}/{slug}/checklist-dag-1.pdf'):
        if os.path.exists(p): out.append(os.path.relpath(p, repo) + ':' + stamp(p, text, key))
    print(slug, version, code, checked, ' '.join(out))
