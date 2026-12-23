#!/usr/bin/env python3
"""Builds docenten/reeksen.html, docenten/week-van-het-geld.html and the four one-page plans docenten/reeksen/<niveau>.pdf.
Run from the repo root:  python3 tools/reeksen.py            (HTML pages + PDFs; the PDFs need Python Playwright, Chrome and qpdf)
                         python3 tools/reeksen.py --html     (HTML pages only)
The CSP hashes of the two pages are set at the end (tools/csp.py --write).
Lessons and levels come from lessons.json; every re-test question is copied word for word from the check (form A or B) of the lesson
page itself, so nothing here is written by hand except the planning text and the one-line reasons for the order."""
import html, json, os, re, subprocess, sys, shutil

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LESSONS = {l['slug']: l for l in json.load(open(os.path.join(ROOT, 'lessons.json'), encoding='utf-8'))['lessons']}
esc = html.escape

# Per level: key (file name), label, class years, the three lessons in order, why that order, and the two re-test questions
# (form, id) from lesson 1 and from lesson 2. Lesson 3 needs no questions: nothing comes after it.
SERIES = [
    dict(key='havo-vwo', label='Havo en vwo bovenbouw', years='havo 4-5, vwo 5-6', find='havo',
         intro='Van je eerste loon naar je eerste belastingzaken.',
         lessons=[('eerste-bijbaan', 'Begin bij het werk zelf: contract, uurloon, rooster en loonheffingskorting.',
                   [('A', 'A1'), ('A', 'A4')]),
                  ('maandbudget', 'Daarna komt het loon binnen. Wat doe je ermee?', [('A', 'A1'), ('A', 'A3')]),
                  ('belasting-terug', 'Als laatste de belasting over wat je verdiend hebt. Dit sluit aan op het loon uit les 1.', [])],
         single='maandbudget'),
    dict(key='vmbo', label='Vmbo bovenbouw', years='vmbo 3-4', find='vmbo',
         intro='Van je baan naar je rechten, en dan alles bij elkaar.',
         lessons=[('eerste-bijbaan-mbo', 'Begin bij je loon en je rooster, in een leerbaan, stage of bijbaan.', [('A', 'A1'), ('A', 'A4')]),
                  ('werk-rechten', 'Daarna je rechten op je werk: ziek, vakantie, oproepwerk en pauze.', [('A', 'C1'), ('A', 'C4')]),
                  ('je-eerste-maand-vmbo', 'Als laatste alles bij elkaar: zorgbrief, loonstrook, nepbericht en aanmelden bij het mbo.', [])],
         single='je-eerste-maand-vmbo'),
    dict(key='mbo-1-2', label='Mbo 1-2', years='mbo niveau 2', find='mbo niveau 2',
         note='De catalogus noemt voor deze lessen mbo niveau 2 tot en met 4. Over niveau 1 staat niets in de catalogus: kijk de lessen dan eerst zelf door.',
         intro='Van je maandbudget naar veilig bankieren en slim kopen.',
         lessons=[('maandbudget', 'Begin bij je geld: wat gaat er vast af en wat blijft er over?', [('A', 'A1'), ('A', 'A2')]),
                  ('bankzaken', 'Daarna je pas, je bank-app en je rekening veilig houden.', [('A', 'A1'), ('A', 'A3')]),
                  ('kopen-onder-druk', 'Als laatste: koop je niet onder druk. Dit past bij een budget dat je al kent.', [])],
         single='maandbudget'),
    dict(key='mbo-3-4', label='Mbo 3-4', years='mbo niveau 3-4', find='mbo niveau 3',
         intro='Van je loon naar je zorgpremie en je schulden.',
         lessons=[('eerste-bijbaan-mbo', 'Begin bij je loon en je rooster, in een leerbaan, stage of bijbaan.', [('A', 'A1'), ('A', 'A4')]),
                  ('zorgpremie-achterstand', 'Daarna wat je vanaf je 18e zelf betaalt: de zorgpremie.', [('A', 'C1'), ('A', 'C2')]),
                  ('lenen-en-rood-staan', 'Als laatste: wat als het geld niet genoeg is? Rood staan of lenen.', [])],
         single='eerste-bijbaan-mbo',
         swap='Heeft uw klas een bol-opleiding en gaat het vooral over 18 worden? Ruil dan les 2 voor de les Studiefinanciering voor mbo (studiefinanciering-mbo). Die les heeft geen herhaalvragen in dit plan.'),
]

_cache = {}
def check_of(slug):
    if slug not in _cache:
        t = open(os.path.join(ROOT, slug, 'index.html'), encoding='utf-8').read()
        m = re.search(r'window\.E18_LESSON=(\{.*?\});\s*(?:\n|</script>)', t, re.S)
        _cache[slug] = json.loads(m.group(1))['check']
    return _cache[slug]

def question(slug, form, qid):
    for q in check_of(slug)[form]:
        if q['id'] == qid and not q.get('control'):
            return q
    raise SystemExit('no check question %s %s in %s' % (form, qid, slug))

def title(slug): return LESSONS[slug]['title']
def link(slug, text=None): return '<a href="../%s/">%s</a>' % (slug, esc(text or title(slug)))

def qhtml(slug, form, qid):
    q = question(slug, form, qid)
    opts = ''.join('<li>%s</li>' % esc(o[1]) for o in q['options'])
    good = next(o[1] for o in q['options'] if o[0] == q['correct'])
    return ('<li class="rq" data-lesson="%s" data-form="%s" data-q="%s"><p class="qp">%s</p><ol class="qo" type="a">%s</ol>'
            '<p class="qa">Goed antwoord: <span class="ans">%s</span></p></li>') % (slug, form, qid, esc(q['prompt']), opts, esc(good))

WEEKS = ['Week 1', 'Week 3 of 4', 'Week 6 tot 8']

def opener(s, i):
    prev = s['lessons'][i - 1]
    qs = ''.join(qhtml(prev[0], f, q) for f, q in prev[2])
    return ('<div class="op"><h4>Opener voor les %d (5 minuten)</h4>'
            '<p class="st">Twee vragen uit les %d, %s. Leerlingen schrijven de letter op papier. Zonder spieken, zonder cijfer.</p>'
            '<ol class="rqs">%s</ol></div>') % (i + 1, i, esc(title(prev[0])), qs)

def series_html(s, pdf_link=True, h='h2'):
    rows = ''
    for i, (slug, why, _) in enumerate(s['lessons']):
        rows += ('<tr><td>Les %d</td><td>%s</td><td>%s<br><span class="d">%s</span><br><span class="w">%s</span></td></tr>'
                 % (i + 1, WEEKS[i], link(slug), esc(LESSONS[slug]['description']), esc(why)))
    note = '<p class="note">%s</p>' % esc(s['note']) if s.get('note') else ''
    swap = '<p class="note">%s</p>' % esc(s['swap']) if s.get('swap') else ''
    pdf = ('<p class="pdf"><a href="reeksen/%s.pdf">Plan van 1 pagina (PDF)</a></p>' % s['key']) if pdf_link else ''
    return ('<section class="ser" id="%s" data-level="%s" data-find="%s"><%s>%s</%s><p class="sub">%s Voor %s.</p>%s'
            '<table><thead><tr><th scope="col">Les</th><th scope="col">Wanneer</th><th scope="col">Welke les en waarom nu</th></tr></thead><tbody>%s</tbody></table>'
            '%s<div class="ops">%s%s</div>%s</section>') % (
        s['key'], s['key'], esc(s['find']), h, esc(s['label']), h, esc(s['intro']), esc(s['years']), note, rows, swap,
        opener(s, 1), opener(s, 2), pdf)

CSS = """*{box-sizing:border-box}
body{margin:0 auto;max-width:186mm;font:9.6pt/1.35 'Atkinson Hyperlegible',Arial,sans-serif;color:#10262f;background:#fff}
@media screen{body{max-width:980px;padding:18px 14px 30px;font-size:15px}}
a{color:#036b66}
.top{display:flex;align-items:flex-start;gap:10px;border-bottom:2px solid #036b66;padding-bottom:6px}
.badge{flex:none;width:30px;height:30px;margin-top:3px;border-radius:7px;background:#f2b43c;color:#2a1d00;font:700 13pt/30px Archivo,Arial,sans-serif;text-align:center}
.tt{flex:1}
.eyebrow{font:600 7pt 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#036b66}
h1{font:700 18pt/1.1 Archivo,Arial,sans-serif;margin:1px 0 3px}
h2{margin:14px 0 2px;font:700 14pt/1.15 Archivo,Arial,sans-serif;color:#10262f}
h3,h4{margin:8px 0 2px;font:700 8.6pt Archivo,Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#036b66}
.sub{font-size:9pt;color:#33474e;margin:2px 0 4px}
table{width:100%;border-collapse:collapse;margin-top:4px}
th{text-align:left;font:700 8.2pt Archivo,Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#036b66;border-bottom:1.5px solid #036b66;padding:3px 6px 3px 0}
td{vertical-align:top;border-bottom:1px solid #c9d6d3;padding:4px 8px 4px 0;font-size:9pt}
td:first-child{font-weight:700;width:9%}td:nth-child(2){width:15%}
.d{color:#33474e}.w{font-weight:700}
.note{margin:6px 0 0;border:1.3px solid #f2b43c;background:#fdf1d8;border-radius:7px;padding:5px 9px;font-size:9pt}
.ops{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}
@media screen and (max-width:700px){.ops{grid-template-columns:1fr}}
.op{border:1.3px solid #c9d6d3;border-radius:7px;padding:4px 9px 6px}
.op h4{margin-top:3px}.st{margin:2px 0 4px;font-size:8.6pt;color:#33474e}
.rqs{margin:0;padding-left:16px}.rq{margin:0 0 6px}
.qp{margin:0 0 2px;font-weight:700;font-size:8.8pt}
.qo{margin:0;padding-left:16px;font-size:8.6pt}.qo li{margin:0}
.qa{margin:2px 0 0;font-size:8.4pt;color:#036b66}.ans{font-weight:700}
.pdf{margin:6px 0 0;font-size:9pt}
.box{margin-top:8px;border:1.3px solid #036b66;border-radius:7px;padding:6px 10px;font-size:9.4pt}
.box ul{margin:2px 0 0;padding-left:18px}
nav.chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0;padding:0;list-style:none}
nav.chips a{display:inline-block;border:1.3px solid #036b66;border-radius:99px;padding:3px 10px;font-weight:700;font-size:9pt;text-decoration:none}
.foot{margin-top:12px;padding-top:4px;border-top:1px solid #c9d6d3;font-size:7.8pt;color:#33474e}
"""

def head(title_, desc, extra_meta='', css=CSS):
    src = open(os.path.join(ROOT, 'docenten', 'bij-storing.html'), encoding='utf-8').read()
    icon = re.search(r'<link rel="icon"[^>]*>', src).group(0)
    return ('<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'sha256-x\'; font-src data:; img-src data:; base-uri \'none\'; form-action \'none\'">\n'
            '<meta name="referrer" content="no-referrer">%s\n<title>%s</title>\n%s<meta name="description" content="%s">\n<style>%s</style></head><body>\n'
            % (icon, esc(title_), extra_meta, esc(desc), css))

FOOT = ('<div class="foot">Escape 18 is gratis lesmateriaal. Gemaakt door Olivier Runge, student Erasmus Universiteit Rotterdam. '
        'ollie0409.github.io/escape18/docenten/</div>\n')

def top(eyebrow, h1, sub):
    return ('<div class="top"><div class="badge">18</div><div class="tt"><div class="eyebrow">%s</div><h1>%s</h1><div class="sub">%s</div></div></div>\n'
            % (esc(eyebrow), esc(h1), esc(sub)))

def reeksen_page():
    chips = ''.join('<li><a href="#%s">%s</a></li>' % (s['key'], esc(s['label'])) for s in SERIES)
    out = head('Reeksen van drie lessen per niveau | Escape 18',
               'Vier reeksen van drie Escape 18-lessen, één per niveau, met een plan voor 8 weken en een opener van 5 minuten met herhaalvragen.')
    out += top('Escape 18 · Voor docenten', 'Reeksen van drie lessen',
               'Wat leerlingen in één les leren, vergeten ze snel weer. Drie lessen na elkaar, met tijd ertussen en een korte herhaling aan het begin, werken beter. '
               'Hier staat per niveau een reeks van drie lessen die al in Escape 18 zitten. Alles is gratis, elke les duurt 45 minuten en leerlingen hebben geen account nodig.')
    out += ('<div class="box"><b>Zo werkt een reeks</b><ul>'
            '<li>Plan les 1 in week 1, les 2 in week 3 of 4 en les 3 in week 6 tot 8. Tussen twee lessen zitten 2 tot 4 weken.</li>'
            '<li>Begin les 2 en les 3 met een opener van 5 minuten: twee vragen uit de vorige les, op papier, zonder spieken en zonder cijfer.</li>'
            '<li>De vragen komen letterlijk uit de start- en eindcheck van de vorige les. Het goede antwoord staat erbij.</li>'
            '<li>Elke les blijft los te geven: de reeks is een voorstel voor de volgorde, geen verplichting.</li></ul></div>\n')
    out += '<nav aria-label="Reeksen per niveau"><ul class="chips">%s</ul></nav>\n' % chips
    for s in SERIES:
        out += series_html(s) + '\n'
    out += FOOT + '</body></html>\n'
    return out

def week_page():
    out = head('Week van het geld: lessen voor uw klas | Escape 18',
               'Menu voor de Week van het geld, 15 tot en met 19 maart 2027: per niveau de beste losse les van 45 minuten en een reeks van drie.',
               extra_meta='<meta name="robots" content="noindex">\n', css=CSS + """
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:10px}
@media screen and (max-width:900px){.g{grid-template-columns:1fr 1fr}}
@media screen and (max-width:520px){.g{grid-template-columns:1fr}}
.c{border:1.5px solid #036b66;border-radius:9px;padding:8px 10px;font-size:13px;line-height:1.3}
.c h2{margin:0 0 4px;font-size:13.5pt}
.c h3{margin:7px 0 1px}.c p{margin:0}.c ol{margin:2px 0 0;padding-left:17px}
.chip{display:inline-block;background:#fdf1d8;border:1.3px solid #f2b43c;border-radius:99px;padding:2px 10px;font-weight:700;font-size:12px;margin:0 4px 4px 0}
@media screen{.top h1{font-size:24px}.top .sub{font-size:14px}}
""")
    out += top('Escape 18 · Voor docenten', 'Week van het geld: 15 tot en met 19 maart 2027',
               'Zoekt uw school lessen over geld voor die week? Deze Escape 18-lessen passen erin. Kies per niveau één les, of begin die week met een reeks van drie.')
    out += '<p><span class="chip">45 minuten per les</span><span class="chip">Gratis</span><span class="chip">Geen leerlingaccount</span><span class="chip">U geeft de les zelf</span></p>\n<div class="g">'
    for s in SERIES:
        one = s['single']
        trio = ''.join('<li>%s</li>' % link(l[0]) for l in s['lessons'])
        out += ('<section class="c" data-level="%s"><h2>%s</h2><p class="sub">%s</p>'
                '<h3>Beste losse les</h3><p>%s<br><span class="d">%s</span></p>'
                '<h3>Of de reeks van drie</h3><ol>%s</ol><p><a href="reeksen.html#%s">Plan en herhaalvragen</a></p></section>'
                % (s['key'], esc(s['label']), esc(s['years']), link(one), esc(LESSONS[one]['description']), trio, s['key']))
    out += '</div>\n<p class="sub">Begint u in de Week van het geld met een reeks? Dan komt les 2 na 2 tot 4 weken en les 3 na 6 tot 8 weken. '
    out += 'Escape 18 hoort niet bij de organisatie van de Week van het geld.</p>\n' + FOOT + '</body></html>\n'
    return out

PDF_CSS = CSS + """
@page{size:A4;margin:11mm 12mm 13mm}
body{max-width:none;margin:0;font-size:10pt;line-height:1.32}
h1{font-size:22pt}h2{margin:0;font-size:15pt}
.ops{gap:10px}.ops>*{min-width:0}.op{padding:6px 10px 8px}.qo{font-size:9.4pt}.qp{font-size:9.8pt}.qa{font-size:9.2pt}.rq{margin-bottom:8px}
.st{font-size:9.4pt}td{font-size:9.8pt}.sub{font-size:9.6pt}.note{font-size:9.8pt}.box{font-size:9.8pt}
"""

def pdf_template(s):
    out = head('%s: reeks van drie lessen | Escape 18' % s['label'], 'Plan van 1 pagina voor de reeks van drie lessen.', extra_meta='<meta name="robots" content="noindex">\n', css=PDF_CSS)
    out += top('Escape 18 · Reeks van drie lessen', s['label'], 'Gratis, 45 minuten per les, geen leerlingaccount. Plan: week 1, week 3 of 4, week 6 tot 8.')
    out += ('<div class="box"><b>Zo gebruikt u dit plan</b><ul>'
            '<li>Tussen twee lessen zitten 2 tot 4 weken. Elke les is los te geven en duurt 45 minuten.</li>'
            '<li>Begin les 2 en 3 met de opener: lees de vraag voor of zet hem op het bord. Leerlingen schrijven de letter op papier.</li>'
            '<li>Laat daarna het goede antwoord zien. Ging een vraag vaak fout? Bespreek hem 1 minuut en start dan de les.</li></ul></div>\n')
    out += series_html(s, pdf_link=False, h='h2').replace('<h2>%s</h2>' % esc(s['label']), '') + '\n'
    out += '<div class="foot">Escape 18, ollie0409.github.io/escape18/docenten/reeksen.html</div></body></html>\n'
    out = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n', '', out)  # the template is only printed, never served as a page
    return out.replace('href="../', 'href="https://ollie0409.github.io/escape18/')

def main():
    for name, content in (('reeksen.html', reeksen_page()), ('week-van-het-geld.html', week_page())):
        assert chr(8212) not in content and chr(8211) not in content, name  # no em-dash or en-dash
        open(os.path.join(ROOT, 'docenten', name), 'w', encoding='utf-8').write(content)
        print('wrote docenten/' + name)
    subprocess.run(['python3', os.path.join(ROOT, 'tools', 'csp.py'), '--write', os.path.join(ROOT, 'docenten', 'reeksen.html'),
                    os.path.join(ROOT, 'docenten', 'week-van-het-geld.html')], check=True)
    if '--html' in sys.argv: return
    os.makedirs(os.path.join(ROOT, 'docenten', 'reeksen'), exist_ok=True)
    tmp = os.path.join(ROOT, 'tools', '_reeksen_tmp')
    os.makedirs(tmp, exist_ok=True)
    try:
        for s in SERIES:
            t = os.path.join(tmp, s['key'] + '.html')
            open(t, 'w', encoding='utf-8').write(pdf_template(s))
            raw = os.path.join(tmp, s['key'] + '.raw.pdf')
            subprocess.run(['python3', os.path.join(ROOT, 'tools', 'html2pdf.py'), t, raw], check=True, cwd=ROOT)
            subprocess.run(['qpdf', '--object-streams=generate', '--compression-level=9', '--recompress-flate', raw,
                            os.path.join(ROOT, 'docenten', 'reeksen', s['key'] + '.pdf')], check=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

if __name__ == '__main__':
    main()
