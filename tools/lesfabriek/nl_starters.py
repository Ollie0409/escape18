#!/usr/bin/env python3
"""nl_starters.py [--no-pdf]: build "Klopt het?", the 7-minute lesson starters for Dutch secondary school and mbo (hidden, 23 Dec 2026).

One data file per starter in starters/*.json (schema: docs/starters-schema.md); sources in docs/starters-bronnen.md and the lesson data.
Output in starters/:
  index.html           overview per theme, both levels
  <slug>.html          the projected page: one self-contained file, opens from disk, no requests, nothing sent or stored
  <slug>.pdf           A4, one page: the starter without any screen (Chromium print)
  <slug>.docx          the same sheet, editable (python-docx)
The build stops if a text shares 5 words in a row with a check question or debrief statement of Route 18 or Verzekerd (measured in the
pilot), or 8 words with one of another Dutch lesson, if a starter does
not have 6 statements with 3 true and 3 false, if it contains a dash, or if a PDF is not one page.
Same look and behaviour as the Flemish generator (branch claude/vl-starters), copied, not imported.
Run: python3 tools/lesfabriek/nl_starters.py"""
import glob, html, json, os, re, sys

F = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(F))
OUT = f'{REPO}/starters'
sys.path.insert(0, F)
sys.path.insert(0, f'{REPO}/tools')
import checkoverlap as CO
import csp

MONTHS = 'januari februari maart april mei juni juli augustus september oktober november december'.split()
NIVEAUS = ('vmbo en mbo', 'havo en vwo')
THEMES = ('Bijbaan en loon', 'Achteraf betalen', 'Huren', 'Zorgverzekering', 'Studiefinanciering', 'DigiD en nepberichten')
CONTACT = 'olivierrunge@gmail.com'  # the public contact of the Dutch site (config.js, docent PDFs)
POLICY = "default-src 'none'; script-src; style-src; font-src data:; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'"
VOTE = 'Stem: 1 vinger is klopt, 2 vingers is klopt niet'
NOTE = ('Concept, nog niet in een klas getest. Gemaakt met behulp van kunstmatige intelligentie (Claude van Anthropic). '
        f'Van Escape 18. Vragen of een fout gevonden? {CONTACT}. Licentie CC BY-NC-SA 4.0.')
e = lambda s: html.escape(str(s), quote=False)


def nl_date(iso):
    y, m, d = map(int, iso.split('-'))
    return f'{d} {MONTHS[m - 1]} {y}'


PILOT = ('route-18.json', 'verzekerd.json')  # measured in the running pilot: no 5 words in a row


def taken_grams(names=None, n=5):
    """n-grams of the check questions and debrief statements of the Dutch lessons (all, or only `names`)."""
    taken = set()
    for f in sorted(glob.glob(f'{F}/src/lesdata/*.json')):
        if os.path.basename(f).startswith(('vl-', 'en__')) or (names and os.path.basename(f) not in names):
            continue
        L = json.load(open(f, encoding='utf-8'))
        for _, _, parts in CO.check_parts(L):
            for _, txt in parts:
                taken |= CO.grams(CO.words(txt), n)
        for line in L.get('debrief', []):
            if line.startswith('Stelling '):
                taken |= CO.grams(CO.words(line.split('.', 1)[1]), n)
    return taken


def load():
    starters = [json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob(f'{F}/starters/*.json'))]
    pilot, other = taken_grams(PILOT, 5), taken_grams(None, 8)
    for st in starters:
        assert st['niveau'] in NIVEAUS, (st['slug'], st['niveau'])
        keys = [s['klopt'] for s in st['statements']]
        assert len(keys) == 6 and sum(keys) == 3, (st['slug'], keys)
        assert not re.search('[\u2012-\u2015]', json.dumps(st, ensure_ascii=False)), (st['slug'], 'dash')
        for s in st['statements']:
            assert s['bron_url'].startswith('https://'), s['bron_url']
            s['date'] = nl_date(s['gelezen'])
            assert len(s['why'].split()) <= 20, (st['slug'], s['why'])
        for t in [x for s in st['statements'] for x in (s['text'], s['why'], s['talk'])] + [st['action']] + st['help']:
            hit = (CO.grams(CO.words(t), 5) & pilot) | (CO.grams(CO.words(t), 8) & other)
            assert not hit, (st['slug'], 'takes over a check or debrief text', t, hit)
    order = lambda st: (THEMES.index(st['theme']) if st['theme'] in THEMES else len(THEMES), st['theme'], NIVEAUS.index(st['niveau']))
    return sorted(starters, key=order)


def fonts():
    s = open(f'{F}/checklist_fonts.css', encoding='utf-8').read()
    blocks = re.findall(r'@font-face\s*\{[^}]*\}', s)
    assert len(blocks) >= 3
    return ''.join(blocks)


BASE = """
:root{--teal:#036b66;--deep:#03403d;--sun:#f2b43c;--sun-ink:#2a1d00;--ink:#10262f;--paper:#f3f6f5;--white:#fff;--ok:#14603a;--no:#8f2630;
--display:'Archivo',system-ui,sans-serif;--body:'Atkinson Hyperlegible',system-ui,sans-serif;--mono:'IBM Plex Mono',ui-monospace,monospace}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{font-family:var(--body);color:var(--ink);background:var(--paper)}
h1,h2,h3{font-family:var(--display);font-stretch:112%;line-height:1.1;margin:0;text-wrap:balance}
p{margin:0}
.mark{flex:none;width:42px;height:42px;border-radius:10px;background:var(--sun);color:var(--sun-ink);display:grid;place-items:center;font:800 22px/1 var(--display);font-stretch:112%}
"""

PLAY = """
body{background:var(--teal)}
.screen{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;padding:2.6vh 4vw;gap:2vh;background:var(--teal);color:var(--white)}
.screen[hidden]{display:none}
.top{display:flex;align-items:center;gap:14px;font:600 clamp(15px,1.5vw,22px)/1.3 var(--mono)}
.top .name{margin-right:auto}
.dots{display:flex;gap:6px}
.dots i{width:clamp(10px,2.2vw,34px);height:8px;border-radius:4px;border:2px solid currentColor}
.dots i.done{background:currentColor}
.dots i.now{background:var(--sun);border-color:var(--sun)}
.main{flex:1;display:flex;flex-direction:column;justify-content:center;gap:3.2vh;outline:none;width:100%;max-width:1500px;margin:0 auto}
.statement{font-size:clamp(34px,min(6vw,11vh),104px);font-weight:800}
.vote{display:flex;flex-wrap:wrap;align-items:center;gap:12px 28px;font-size:clamp(20px,2.4vw,36px);font-weight:700}
.vote .say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.opt{display:flex;align-items:center;gap:16px;background:var(--white);color:var(--ink);border-radius:18px;padding:1.6vh 28px 1.6vh 14px}
.opt b{display:grid;place-items:center;width:1.9em;height:1.9em;border-radius:12px;background:var(--sun);color:var(--sun-ink);font:800 1.15em/1 var(--display)}
.opt small{display:block;font-weight:400;font-size:.7em}
.count{font:800 clamp(56px,13vh,150px)/1 var(--display);color:var(--white);min-height:1em}
.count.text{font-size:clamp(36px,8vh,90px)}
.count.tick{animation:tick .3s ease-out}
@keyframes tick{from{transform:scale(1.25)}to{transform:scale(1)}}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.row.nav{justify-content:space-between}
button,.btn,input{font:700 clamp(17px,1.5vw,22px)/1.2 var(--body);min-height:52px;border-radius:12px;border:3px solid currentColor;background:transparent;color:inherit;padding:8px 22px}
button,.btn{cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
button.go{background:var(--sun);border-color:var(--sun);color:var(--sun-ink)}
:focus-visible{outline:4px solid var(--sun);outline-offset:3px}
.main:focus-visible{outline:none}
.reveal,.end{background:var(--paper);color:var(--ink)}
.reveal :focus-visible,.end :focus-visible{outline-color:var(--teal)}
.reveal button.go,.end button.go{background:var(--teal);border-color:var(--teal);color:var(--white)}
.said{font-size:clamp(19px,2.2vw,32px);max-width:52ch}
.verdict{display:flex;align-items:center;gap:24px;align-self:flex-start;border-radius:20px;padding:1.4vh 40px 1.4vh 22px;color:var(--white);background:var(--ok);font-size:clamp(44px,min(7vw,10.5vh),120px);animation:in .25s ease-out}
.verdict.no{background:var(--no);border:6px dashed var(--white);box-shadow:0 0 0 6px var(--no);margin:6px}
.verdict svg{width:1.05em;height:1.05em;fill:none;stroke:currentColor;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}
@keyframes in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.reveal .main{gap:2.2vh}
.why{font-size:clamp(24px,min(3.6vw,5.6vh),60px);font-weight:700;line-height:1.2;max-width:34ch}
.talk{background:var(--sun);color:var(--sun-ink);border-radius:18px;padding:1.6vh 28px;font-size:clamp(21px,min(2.5vw,4.3vh),40px);line-height:1.25}
.talk span{display:block;font:600 .55em/1.6 var(--mono);text-transform:uppercase;letter-spacing:.06em}
.meta{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 32px;align-items:center}
.tally{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:clamp(16px,1.4vw,20px)}
.tally label{margin-right:6px}
.tally input{width:4em;text-align:center}
.tally button,.tally input{min-height:46px}
.tally button{width:52px;padding:0}
.source{font:400 clamp(13px,1.1vw,17px)/1.4 var(--mono)}
.cover h1{font-size:clamp(54px,min(11vw,19vh),190px);font-weight:800}
.cover .sub{font:800 clamp(26px,3.6vw,54px)/1.2 var(--display);color:var(--white)}
.how{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;counter-reset:n}
.how li{counter-increment:n;background:var(--deep);border-radius:18px;padding:2.2vh 22px;font-size:clamp(19px,2vw,30px);line-height:1.3}
.how li::before{content:counter(n);display:block;font:800 1.7em/1.1 var(--display);color:var(--sun)}
.alt{font-size:clamp(17px,1.6vw,24px)}
.end h2{font-size:clamp(34px,5vw,76px);font-weight:800}
.action{font-size:clamp(28px,min(3.9vw,7vh),62px);font-weight:700;line-height:1.2;border-left:14px solid var(--sun);padding-left:28px;max-width:32ch}
.help{font-size:clamp(20px,2.2vw,32px);line-height:1.4}
.help p{margin-top:8px}
noscript p{padding:24px;background:var(--white);color:var(--ink);font-size:20px}
@media (max-width:700px){
.screen{padding:16px 18px;gap:14px}
.top{flex-wrap:wrap;gap:10px}
.top .name{flex:1 1 60%}
.verdict{font-size:44px;white-space:nowrap}
.tally label{flex-basis:100%}
.how{grid-template-columns:1fr}
.how li{display:flex;gap:14px;align-items:center}
.opt{width:100%}
.row.nav button{flex:1 1 40%;padding:8px 10px}
.verdict{gap:14px;padding-right:24px}
.verdict.no{font-size:40px}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
"""

JS = """
(function(){
var screens=[].slice.call(document.querySelectorAll('.screen')),at=0,timer=null;
function stop(){clearInterval(timer);timer=null}
function show(i){
  if(i<0||i>=screens.length)return;
  stop();screens[at].hidden=true;at=i;var s=screens[at];s.hidden=false;
  var c=s.querySelector('.count');if(c){c.textContent='';c.className='count';c.hidden=true}
  window.scrollTo(0,0);s.querySelector('.main').focus({preventScroll:true});
}
function count(){
  var c=screens[at].querySelector('.count');if(!c)return;
  stop();var n=10;c.hidden=false;
  function paint(){c.className='count';void c.offsetWidth;if(n>0){c.textContent=n;c.classList.add('tick')}else{c.textContent='Nu stemmen';c.classList.add('text');stop()}}
  paint();timer=setInterval(function(){n--;paint()},1000);
}
function full(){
  var d=document;
  if(d.fullscreenElement){d.exitFullscreen()}else if(d.documentElement.requestFullscreen){d.documentElement.requestFullscreen().catch(function(){})}
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest('button[data-do]');if(!b)return;
  var w=b.getAttribute('data-do');
  if(w==='next')show(at+1);else if(w==='back')show(at-1);else if(w==='count')count();else if(w==='full')full();else if(w==='again')show(0);
  else{var f=b.parentNode.querySelector('input'),v=parseInt(f.value,10);v=isNaN(v)?0:v;f.value=Math.max(0,Math.min(99,v+(w==='plus'?1:-1)))}
});
document.addEventListener('keydown',function(ev){
  if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.target.tagName==='INPUT')return;
  if(ev.key===' '&&ev.target.closest('button,a'))return;
  if(ev.key===' '||ev.key==='ArrowRight'||ev.key==='PageDown'){ev.preventDefault();if(!ev.repeat)show(at+1)}
  else if(ev.key==='ArrowLeft'||ev.key==='PageUp'){ev.preventDefault();if(!ev.repeat)show(at-1)}
});
})();
"""

ICON = {True: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 13l5.5 5.5L20.5 6"/></svg>',
        False: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'}
word = lambda k: 'Klopt' if k else 'Klopt niet'


def page(title, css, body, js=''):
    return ('<!DOCTYPE html>\n<html lang="nl">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<meta name="robots" content="noindex, nofollow">\n<meta name="referrer" content="no-referrer">\n'
            f'<title>{e(title)}</title>\n<link rel="icon" href="data:,">\n<style>{css}</style>\n</head>\n<body>\n{body}\n'
            + (f'<script>{js}</script>\n' if js else '') + '</body>\n</html>\n')


def top(st, now=None, done=0):
    dots = ''.join(f'<i class="{"now" if i == now else "done" if i < done else ""}"></i>' for i in range(6))
    where = f'<span>{now + 1} van 6</span>' if now is not None else ''
    return (f'<header class="top"><span class="mark" aria-hidden="true">18</span><span class="name">Klopt het? {e(st["title"])} ({e(st["niveau"])})</span>'
            f'{where}<span class="dots" aria-hidden="true">{dots}</span></header>')


def nav(label, extra=''):
    return (f'<div class="row nav"><button type="button" data-do="back">Terug</button><div class="row">{extra}'
            f'<button type="button" class="go" data-do="next">{label}</button></div></div>')


def play(st):
    out = [f'<section class="screen cover">{top(st)}<div class="main" tabindex="-1"><h1>Klopt het?</h1>'
           f'<p class="sub">{e(st["title"])}, {e(st["niveau"])}: 6 stellingen, 7 minuten</p>'
           '<ol class="how"><li>Lees de stelling hardop.</li><li>Iedereen stemt tegelijk: 1 vinger is klopt, 2 vingers is klopt niet.</li>'
           '<li>Toon het antwoord en laat 30 seconden praten.</li></ol>'
           '<p class="alt">Liever met het hele lijf? Staan is klopt, blijven zitten is klopt niet.</p></div>'
           '<div class="row nav"><button type="button" data-do="full">Volledig scherm</button>'
           '<button type="button" class="go" data-do="next">Start</button></div></section>']
    for i, s in enumerate(st['statements']):
        out.append(
            f'<section class="screen ask" hidden>{top(st, i, i)}<div class="main" tabindex="-1">'
            f'<h2 class="statement">{e(s["text"])}</h2>'
            f'<div class="vote"><p class="say">{VOTE}</p>'
            '<span class="opt" aria-hidden="true"><b>1</b><span>Klopt<small>1 vinger</small></span></span>'
            '<span class="opt" aria-hidden="true"><b>2</b><span>Klopt niet<small>2 vingers</small></span></span>'
            '<span class="count" role="status" hidden></span></div></div>'
            + nav('Toon het antwoord', '<button type="button" data-do="count">Tel 10 seconden</button>') + '</section>')
        out.append(
            f'<section class="screen reveal" hidden>{top(st, i, i + 1)}<div class="main" tabindex="-1">'
            f'<p class="said">{e(s["text"])}</p>'
            f'<h2 class="verdict{"" if s["klopt"] else " no"}">{ICON[s["klopt"]]}<span>{word(s["klopt"])}</span></h2>'
            f'<p class="why">{e(s["why"])}</p>'
            f'<p class="talk"><span>Praat 30 seconden</span>{e(s["talk"])}</p>'
            f'<div class="meta"><div class="tally"><label for="t{i}">Hoeveel stemden juist? (mag)</label>'
            '<button type="button" data-do="minus" aria-label="1 minder">-</button>'
            f'<input id="t{i}" type="text" inputmode="numeric" maxlength="2" autocomplete="off">'
            '<button type="button" data-do="plus" aria-label="1 meer">+</button></div>'
            f'<p class="source">Bron: {e(s["label"])}, {s["date"]}</p></div></div>'
            + nav('Volgende stelling' if i < 5 else 'Afronden') + '</section>')
    out.append(
        f'<section class="screen end" hidden>{top(st, None, 6)}<div class="main" tabindex="-1">'
        f'<h2>Dit doe je deze week</h2><p class="action">{e(st["action"])}</p>'
        '<div class="help">' + ''.join(f'<p>{e(h)}</p>' for h in st['help']) + '</div></div>'
        '<div class="row nav"><button type="button" data-do="back">Terug</button>'
        '<button type="button" data-do="again">Opnieuw beginnen</button></div></section>')
    body = (f'<noscript><p>Deze pagina heeft JavaScript nodig. Gebruik anders het blad: {st["slug"]}.pdf</p></noscript>\n' + '\n'.join(out))
    return page(f'Klopt het? {st["title"]} ({st["niveau"]})', fonts() + BASE + PLAY, body, JS)


INTRO = 'Lesstarter van 7 minuten. Zonder scherm: u leest voor, de klas stemt met vingers.'
PLAN = [('0:00 tot 0:30', 'Spreek af: 1 vinger is klopt, 2 vingers is klopt niet. Of: staan is klopt, zitten is klopt niet.'),
        ('0:30 tot 6:30, 1 minuut per stelling', 'Lees de stelling twee keer voor. Tel stil tot 5. Iedereen stemt tegelijk. Geef het antwoord en de reden. '
         'Laat 30 seconden praten per twee. Houd de rechterkolom voor uzelf.'),
        ('6:30 tot 7:00', 'Lees "Dit doe je deze week" voor. Niemand hoeft iets over zichzelf te vertellen.')]


def word_sheet(st, path):
    """The editable version of the teacher sheet: same content, plain Word styles, A4."""
    from docx import Document
    from docx.enum.table import WD_TABLE_ALIGNMENT
    from docx.shared import Mm, Pt, RGBColor
    d = Document()
    sec = d.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.left_margin = sec.right_margin = Mm(15)
    sec.top_margin = sec.bottom_margin = Mm(10)
    normal = d.styles['Normal']
    normal.font.name, normal.font.size = 'Calibri', Pt(10)
    normal.paragraph_format.space_after = Pt(2)
    for name, size in (('Heading 1', 18), ('Heading 2', 12)):
        d.styles[name].font.size = Pt(size)
        d.styles[name].font.color.rgb = RGBColor(0x03, 0x6B, 0x66)
    d.core_properties.title = f'Klopt het? {st["title"]} ({st["niveau"]})'
    d.core_properties.author = 'Escape 18'
    d.core_properties.language = 'nl'
    d.add_heading(f'Klopt het? {st["title"]} ({st["niveau"]})', 1)
    d.add_paragraph(INTRO)
    for when, what in PLAN:
        p = d.add_paragraph()
        p.add_run(when + ': ').bold = True
        p.add_run(what)
    t = d.add_table(rows=1, cols=3, style='Table Grid')
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    widths = (Mm(9), Mm(106), Mm(65))
    for c, text in zip(t.rows[0].cells, ('Nr', 'Lees voor', 'Antwoord en bron')):
        c.paragraphs[0].add_run(text).bold = True
    for i, s in enumerate(st['statements']):
        a, b, c = t.add_row().cells
        a.paragraphs[0].add_run(str(i + 1)).bold = True
        r = b.paragraphs[0].add_run(s['text'])
        r.bold, r.font.size = True, Pt(12.5)
        q = b.add_paragraph()
        q.add_run('Praat 30 s: ').bold = True
        q.add_run(s['talk'])
        c.paragraphs[0].add_run(word(s['klopt']).upper()).bold = True
        c.add_paragraph(s['why'])
        c.add_paragraph().add_run(f'{s["label"]}, {s["date"]}').font.size = Pt(8)
    t.autofit = False
    for col, w in zip(t.columns, widths):  # Word reads the cells, LibreOffice and Google Docs read the grid
        col.width = w
    for row in t.rows:
        for c, w in zip(row.cells, widths):
            c.width = w
    d.add_heading('Dit doe je deze week', 2)
    d.add_paragraph(st['action'])
    d.add_paragraph(' '.join(st['help']))
    for text in [t for t in (st.get('goals'), NOTE) if t]:
        d.add_paragraph().add_run(text).font.size = Pt(8)
    d.save(path)


SHEET = """
@page{size:A4;margin:10mm 11mm}
body{background:#fff;font-size:9pt;line-height:1.3;width:188mm}
header{display:flex;align-items:center;gap:10px;border-bottom:3px solid var(--teal);padding-bottom:6px}
header h1{font-size:19pt}
header p{font-size:9.5pt}
.plan{display:grid;grid-template-columns:1fr 1.7fr 1fr;gap:6px;margin:7px 0}
.plan div{background:#e8efed;border-radius:6px;padding:5px 8px}
.plan b{display:block;font:600 8.5pt var(--mono);color:var(--teal)}
table{width:100%;border-collapse:collapse;table-layout:fixed}
th{font:600 8pt var(--mono);text-align:left;text-transform:uppercase;color:var(--teal);padding:2px 8px 3px}
td{border-top:1px solid #b9c9c6;vertical-align:top;padding:8px 8px}
td.n{font:800 16pt var(--display);color:var(--teal);padding-left:0}
td.s .t{font-size:15pt;font-weight:700;line-height:1.22}
td.s .q{margin-top:5px;font-size:10.5pt}
td.a{background:#f3f6f5;border-left:2px solid var(--teal);font-size:9.5pt}
td.a b{display:block;font:800 11.5pt var(--display);text-transform:uppercase}
td.a .src{margin-top:3px;font:400 7pt/1.3 var(--mono);color:#44585e}
.week{margin-top:7px;border:2px solid var(--sun);border-radius:8px;padding:6px 10px;font-size:10pt}
.week h2{font-size:11.5pt;margin-bottom:2px}
.goal{margin-top:6px;font-size:8pt}
footer{margin-top:4px;font-size:7pt;color:#44585e}
"""


def sheet(st):
    rows = ''.join(
        f'<tr><td class="n">{i + 1}</td><td class="s"><p class="t">{e(s["text"])}</p><p class="q"><b>Praat 30 s:</b> {e(s["talk"])}</p></td>'
        f'<td class="a"><b>{word(s["klopt"])}</b><p>{e(s["why"])}</p><p class="src">{e(s["label"])}, {s["date"]}</p></td></tr>'
        for i, s in enumerate(st['statements']))
    body = (f'<header><span class="mark" aria-hidden="true">18</span><div><h1>Klopt het? {e(st["title"])} ({e(st["niveau"])})</h1>'
            f'<p>{e(INTRO)}</p></div></header>'
            '<div class="plan">' + ''.join(f'<div><b>{e(w)}</b>{e(t)}</div>' for w, t in PLAN) + '</div>'
            '<table><colgroup><col style="width:8mm"><col style="width:112mm"><col></colgroup>'
            '<thead><tr><th></th><th>Lees voor</th><th>Antwoord en bron</th></tr></thead>'
            f'<tbody>{rows}</tbody></table>'
            f'<div class="week"><h2>Dit doe je deze week</h2><p>{e(st["action"])}</p><p>{e(" ".join(st["help"]))}</p></div>'
            f'<p class="goal">{e(st.get("goals", ""))}</p><footer>{e(NOTE)}</footer>')
    return page(f'Klopt het? {st["title"]}: blad voor de docent', fonts() + BASE + SHEET, body)


INDEX = """
main{max-width:960px;margin:0 auto;padding:28px 20px}
header{display:flex;gap:14px;align-items:center}
h1{font-size:clamp(34px,6vw,54px)}
.lead{font-size:20px;line-height:1.45;margin:14px 0 22px;max-width:60ch}
ul{list-style:none;margin:0;padding:0;display:grid;gap:14px}
li{background:#fff;border-radius:16px;border-left:12px solid var(--teal);padding:18px 22px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}
h2{font-size:25px;margin:26px 0 12px}
h3{font-family:var(--display);font-size:21px;margin:0}
li p{font-size:17px;margin-top:6px}
.links{display:flex;flex-wrap:wrap;gap:10px}
a{display:inline-flex;align-items:center;min-height:48px;padding:8px 18px;border-radius:12px;border:3px solid var(--teal);color:var(--teal);font-weight:700;text-decoration:none}
a.go{background:var(--teal);color:#fff}
a:focus-visible{outline:4px solid var(--ink);outline-offset:3px}
footer{margin-top:24px;font-size:14px;line-height:1.5}
"""


def index(starters):
    cards = ''
    for theme in dict.fromkeys(st['theme'] for st in starters):
        rows = ''.join(
            f'<li><div><h3>{e(st["niveau"])}</h3><p>{e(st.get("lead", ""))}</p></div><div class="links">'
            f'<a class="go" href="{st["slug"]}.html" aria-label="Start op het bord: {e(theme)}, {st["niveau"]}">Start op het bord</a>'
            f'<a href="{st["slug"]}.pdf" aria-label="Blad zonder scherm: {e(theme)}, {st["niveau"]}">Blad zonder scherm (pdf)</a>'
            f'<a href="{st["slug"]}.docx" aria-label="Aanpasbaar blad in Word: {e(theme)}, {st["niveau"]}">Aanpassen (Word)</a></div></li>'
            for st in starters if st['theme'] == theme)
        cards += f'<h2>{e(theme)}</h2><ul>{rows}</ul>'
    body = ('<main><header><span class="mark" aria-hidden="true">18</span><h1>Klopt het?</h1></header>'
            '<p class="lead">Een lesstarter van 7 minuten over geld en papieren. Kies een onderwerp en een niveau. '
            'Met een beamer, of met alleen het blad. Leerlingen hebben niets nodig: ze stemmen met hun vingers. '
            'Er wordt niets verstuurd of bewaard.</p>'
            f'{cards}<footer>{e(NOTE)}</footer></main>')
    return page('Klopt het? Lesstarters', fonts() + BASE + INDEX, body)


def put(path, text):
    open(path, 'w', encoding='utf-8').write(text)


def secure(path):
    st, probs = csp.write(path, POLICY)
    assert st == 'OK', (path, probs)


def main(argv):
    starters = load()
    os.makedirs(OUT, exist_ok=True)
    put(f'{OUT}/index.html', index(starters))
    secure(f'{OUT}/index.html')
    for st in starters:
        put(f'{OUT}/{st["slug"]}.html', play(st))
        secure(f'{OUT}/{st["slug"]}.html')
        word_sheet(st, f'{OUT}/{st["slug"]}.docx')
    if '--no-pdf' not in argv:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=os.environ.get('E18_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
            pg = b.new_page()
            pg.route('**/*', lambda r: r.abort())
            for st in starters:
                pg.set_content(sheet(st))
                pg.evaluate('document.fonts.ready')
                out = f'{OUT}/{st["slug"]}.pdf'
                pg.pdf(path=out, prefer_css_page_size=True, print_background=True, tagged=True)
                n = len(re.findall(rb'/Type\s*/Page\b', open(out, 'rb').read()))
                assert n == 1, (out, f'{n} pages')
            b.close()
    print('starters:', ', '.join(st['slug'] for st in starters))


if __name__ == '__main__':
    main(sys.argv[1:])
