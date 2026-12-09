#!/usr/bin/env python3
"""Actiekaarten: one action card per lesson (versie 0.1, nog niet getest in de klas).

  python3 tools/actiekaart.py              write docenten/actiekaarten/<slug>.html (4 cards per A4) and index.html
  python3 tools/actiekaart.py --check      check tools/actiekaarten.json against the lessons, write nothing
  python3 tools/actiekaart.py --pdf [slug] make the PDFs with tools/html2pdf.py, then compress them with qpdf
  python3 tools/actiekaart.py --source SLUG  print the source text of one lesson (used by the e2e spec)

Source of a lesson: tools/lesfabriek/src/lesdata/<slug>.json (every string in it); for the two older-engine lessons
(eerste-maand, je-eerste-maand-vmbo) the escape module inside <slug>/index.html. The card content is tools/actiekaarten.json:
per lesson a title, 1 to 3 actions (each with a 'basis': the piece of lesson text that backs it) and the key of a source that
the lesson already uses ('hulp'; its name and site are read from the lesson, never typed here).
Rules checked by --check: only 1 to 3 actions, no em-dash or en-dash, every basis occurs in the lesson, every number on a card
occurs in the lesson, the help source exists in the lesson, every lesson of lessons.json has a card. Standard library only."""
import html, json, os, re, shutil, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.join(ROOT, 'docenten', 'actiekaarten')
DATA = os.path.join(ROOT, 'tools', 'actiekaarten.json')
LESDATA = os.path.join(ROOT, 'tools', 'lesfabriek', 'src', 'lesdata')
DASHES = ('\u2014', '\u2013')
OLD_ENGINE = ('eerste-maand', 'je-eerste-maand-vmbo')
NUM = re.compile(r'\d+(?:[.,:]\d+)*')


def norm(s):
    return re.sub(r'\s+', ' ', s.replace('\u2019', "'").replace('\u2018', "'")).strip()


def strings(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for v in x.values():
            yield from strings(v)
    elif isinstance(x, list):
        for v in x:
            yield from strings(v)


def js_unescape(s):
    return re.sub(r'\\(["\'`\\/])', r'\1', s)


def old_module(slug):
    t = open(os.path.join(ROOT, slug, 'index.html'), encoding='utf-8').read()
    a = t.index('const ID="ESC-MAAND"')
    return t[a:t.index('E18.escaperun=', a)]


def source_text(slug):
    if slug in OLD_ENGINE:
        return norm(js_unescape(old_module(slug)))
    d = json.load(open(os.path.join(LESDATA, slug + '.json'), encoding='utf-8'))
    return norm('\n'.join(strings(d)))


def help_source(slug, key):
    """(name, site) of a source the lesson already uses, or None."""
    if slug in OLD_ENGINE:
        m = re.search(r'\b' + re.escape(key) + r':\{title:"([^"]+)",site:"([^"]+)"', old_module(slug))
        return (m.group(1), m.group(2)) if m else None
    d = json.load(open(os.path.join(LESDATA, slug + '.json'), encoding='utf-8'))
    s = d.get('sources', {}).get(key)
    if not s:
        return None
    return s['name'], re.sub(r'^www\.', '', re.sub(r'^https?://', '', s['url']).split('/')[0])


def load():
    cards = json.load(open(DATA, encoding='utf-8'))
    lessons = json.load(open(os.path.join(ROOT, 'lessons.json'), encoding='utf-8'))['lessons']
    return cards, lessons


def card_text(card):
    return [card['titel']] + [a['tekst'] for a in card['acties']]


def check():
    cards, lessons = load()
    probs, by = [], {c['slug']: c for c in cards['kaarten']}
    for l in lessons:
        if l['slug'] not in by:
            probs.append('%s: no card' % l['slug'])
    for s in by:
        if s not in {l['slug'] for l in lessons}:
            probs.append('%s: card for a lesson that is not in lessons.json' % s)
    for slug, c in by.items():
        if slug not in {l['slug'] for l in lessons}:
            continue
        src = source_text(slug)
        if not 1 <= len(c['acties']) <= 3:
            probs.append('%s: %d actions' % (slug, len(c['acties'])))
        for t in card_text(c) + [a['basis'] for a in c['acties']]:
            if any(d in t for d in DASHES):
                probs.append('%s: dash in %r' % (slug, t[:40]))
        for a in c['acties']:
            if len(norm(a.get('basis', ''))) < 15:
                probs.append('%s: action without a verbatim basis quote: %r' % (slug, a['tekst'][:40]))
            elif norm(a['basis']) not in src:
                probs.append('%s: basis not in lesson: %r' % (slug, a['basis'][:60]))
        for t in card_text(c):
            for n in NUM.findall(t):
                if not re.search(r'(?<![\w.,:])' + re.escape(n) + r'(?![\w])', src):
                    probs.append('%s: number %s not in lesson (%r)' % (slug, n, t[:40]))
        if not help_source(slug, c['hulp']):
            probs.append('%s: help source %r not in lesson' % (slug, c['hulp']))
    return probs


CSS = """@font-face{font-family:'Archivo';font-style:normal;font-weight:100 900;font-stretch:62% 125%;font-display:swap;src:url(../../assets/fonts/Archivo-100_900-normal-0.woff2) format('woff2')}
@font-face{font-family:'Atkinson Hyperlegible';font-style:normal;font-weight:400;font-display:swap;src:url(../../assets/fonts/AtkinsonHyperlegible-400-normal-1.woff2) format('woff2')}
@font-face{font-family:'Atkinson Hyperlegible';font-style:normal;font-weight:700;font-display:swap;src:url(../../assets/fonts/AtkinsonHyperlegible-700-normal-2.woff2) format('woff2')}
@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:600;font-display:swap;src:url(../../assets/fonts/IBMPlexMono-600-normal-4.woff2) format('woff2')}
@page{size:A4;margin:8mm 8mm 12mm}
*{box-sizing:border-box}
body{margin:0 auto;max-width:194mm;font:9.4pt/1.35 'Atkinson Hyperlegible',Arial,sans-serif;color:#10262f;background:#fff}
@media screen{body{padding:18px 14px 30px}}
a{color:#036b66}
h1{font:700 15pt/1.15 Archivo,Arial,sans-serif;margin:0 0 4px}
.kn{margin:0 0 2mm;font-size:7.6pt;color:#33474e;height:4mm}
@media print{h1:not(.ix),.screen{display:none}}
.sheet{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;width:194mm;height:266mm;break-inside:avoid}
.card{display:flex;flex-direction:column;padding:6mm 6mm 4.5mm;border:.35mm dashed #7a8b90;margin:-.17mm;overflow:hidden}
.eye{font:600 6.6pt 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#036b66}
h2{font:700 15.5pt/1.12 Archivo,Arial,sans-serif;margin:1.5mm 0 2mm}
.wk{font-size:8.8pt;color:#33474e;margin:0 0 2.2mm}
ul.act{list-style:none;margin:0;padding:0;display:grid;gap:3.4mm}
ul.act li{display:flex;gap:2.8mm;align-items:flex-start;font-size:10.6pt;line-height:1.32}
.box{flex:none;width:4.6mm;height:4.6mm;margin-top:.3mm;border:.5mm solid #10262f;border-radius:1mm}
.dat{margin:3mm 0 0;font-size:8pt;color:#33474e}
.dat span{display:inline-block;width:32mm;border-bottom:.3mm solid #10262f;margin-left:1.5mm}
.hulp{margin-top:auto;border:.35mm solid #c9d6d3;background:#eef6f4;border-radius:2mm;padding:2mm 2.6mm;font-size:8.6pt;line-height:1.3}
.hulp b{font:700 8.4pt Archivo,Arial,sans-serif;color:#036b66}
.vv{margin:2.2mm 0 0;font-size:6.9pt;line-height:1.3;color:#33474e}
.vv b{color:#7a3b00}
table{border-collapse:collapse;width:100%;margin:3mm 0}
th{font:600 7pt 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#036b66;text-align:left;border-bottom:1px solid #c9d6d3;padding:2px 6px 3px 0}
td{border-bottom:1px solid #c9d6d3;padding:4px 6px 4px 0;vertical-align:top;font-size:9pt}
"""

HEAD = ('<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex, nofollow">'
        '<title>%s | Escape 18</title><meta name="description" content="%s"><style>%s</style></head><body>\n')


def esc(s):
    return html.escape(s, quote=True)


def card_html(slug, c, label):
    name, site = help_source(slug, c['hulp'])
    acts = ''.join('<li><span class="box" aria-hidden="true"></span><span>%s</span></li>' % esc(a['tekst']) for a in c['acties'])
    return ('<section class="card" aria-label="Actiekaart"><div class="eye">Escape 18 \u00b7 Actiekaart</div><h2>%s</h2>'
            '<p class="wk">Doe dit binnen een week. Vink af als je het gedaan hebt.</p><ul class="act">%s</ul>'
            '<p class="dat">Ik doe het v\u00f3\u00f3r:<span></span></p>'
            '<div class="hulp"><b>Hulp nodig?</b> %s (%s)</div>'
            '<p class="vv"><b>%s</b>. Escape 18, Olivier Runge. Licentie CC BY-NC-SA 4.0.</p></section>'
            % (esc(c['titel']), acts, esc(name), esc(site), esc(label)))


def lesson_page(l, c, label):
    title = 'Actiekaart: %s' % l['title']
    desc = 'Actiekaart bij de les %s van Escape 18: 1 tot 3 acties voor binnen een week, 4 kaarten op een A4 om uit te knippen. %s.' % (l['title'], label[0].upper() + label[1:])
    body = ('<h1>%s</h1><p class="kn screen">Print op A4 en knip langs de stippellijnen. <a href="index.html">Alle actiekaarten</a> \u00b7 '
            '<a href="%s.pdf">PDF</a></p><p class="kn">Knip langs de stippellijnen.</p>' % (esc(title), esc(l['slug'])))
    return HEAD % (esc(title), esc(desc), CSS) + body + '<div class="sheet">' + ''.join([card_html(l['slug'], c, label)] * 4) + '</div></body></html>\n'


def index_page(lessons, by, label):
    rows = ''.join('<tr><td><a href="%s.html">%s</a></td><td>%s</td><td><a href="%s.pdf">PDF</a></td></tr>'
                   % (esc(l['slug']), esc(l['title']), esc(l.get('niveau', '')), esc(l['slug'])) for l in lessons if l['slug'] in by)
    body = ('<h1 class="ix">Actiekaarten per les</h1><p>Een kaart per les met 1 tot 3 acties die een leerling binnen een week kan doen. '
            'Print een pagina op A4: er staan 4 kaarten op, knip langs de stippellijnen. <b>%s.</b></p>'
            '<table><thead><tr><th>Les</th><th>Niveau</th><th>Print</th></tr></thead><tbody>%s</tbody></table>' % (esc(label), rows))
    return (HEAD % ('Actiekaarten per les', 'Actiekaarten per les van Escape 18, om te printen op A4. %s.' % esc(label), CSS)
            + body + '</body></html>\n')


def build():
    cards, lessons = load()
    label, by = cards['label'], {c['slug']: c for c in cards['kaarten']}
    os.makedirs(OUT, exist_ok=True)
    for l in lessons:
        if l['slug'] in by:
            open(os.path.join(OUT, l['slug'] + '.html'), 'w', encoding='utf-8').write(lesson_page(l, by[l['slug']], label))
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(index_page(lessons, by, label))
    print('wrote %d cards and the index in docenten/actiekaarten/' % len(by))


def pdf(only=None):
    cards, lessons = load()
    for l in lessons:
        if only and l['slug'] != only:
            continue
        h, p = (os.path.join(OUT, l['slug'] + e) for e in ('.html', '.pdf'))
        subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'html2pdf.py'), h, p], check=True, cwd=ROOT)
        tmp = p + '.tmp'
        subprocess.run(['qpdf', '--object-streams=generate', '--compression-level=9', '--recompress-flate', p, tmp], check=True)
        shutil.move(tmp, p)


def main(argv):
    if argv[:1] == ['--check']:
        probs = check()
        print('\n'.join(probs) or 'actiekaarten: OK')
        return 1 if probs else 0
    if argv[:1] == ['--source']:
        print(source_text(argv[1]))
        return 0
    if argv[:1] == ['--pdf']:
        pdf(argv[1] if len(argv) > 1 else None)
        return 0
    probs = check()
    if probs:
        print('\n'.join(probs))
        return 1
    build()
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
