#!/usr/bin/env python3
"""brieven.py [--no-pdf]: build "Wat wil deze brief?" / "Was will dieser Brief?" (hidden proof, 23 Dec 2026).

One method (five questions, five fingers) and four invented letters at about A2, for newcomers and weak readers in three countries.
All texts are in brieven.json. "nl" and "de" hold full texts; "vl" is "nl" plus a list of word replacements and its own help lines:
that list is the whole country layer. No national rule, amount or deadline is needed, except the help lines (checked 23 Dec 2026).
Output in brieven/: index.html, <file>.html (projected page: opens from disk, no requests, nothing stored), <file>.pdf (teacher sheet with
answers, four pupil sheets, one page of cards) and <file>.docx (the pupil sheets, editable).
The build stops on a dash, a sentence of more than 16 words in a letter, a wrong mark, or a PDF that is not six pages.
Run: python3 tools/lesfabriek/brieven.py"""
import copy, html, json, os, re, sys

F = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(F))
OUT = f'{REPO}/brieven'
sys.path.insert(0, f'{REPO}/tools')
import csp

POLICY = "default-src 'none'; script-src; style-src; font-src data:; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'"
e = lambda s: html.escape(str(s), quote=True)


def load():
    raw = json.load(open(f'{F}/brieven.json', encoding='utf-8'))
    out = {}
    for k, v in raw.items():
        if 'base' in v:
            b = {**copy.deepcopy(raw[v['base']]), **v['set']}
            s = json.dumps(b, ensure_ascii=False)
            for a, c in v['replace']:
                assert a in s, (k, 'word not found', a)
                s = s.replace(a, c)
            v = json.loads(s)
        assert not re.search('[\u2012-\u2015]', json.dumps(v, ensure_ascii=False)), (k, 'dash')
        for L in v['letters']:
            ids = {'from'} | {p for p, _ in L['body']}
            assert len(L['q']) == 5 == len(v['fingers'])
            for q in L['q']:
                assert set(q['m']) <= ids and 0 <= q['a'] < len(q['o']) <= 3, (k, L['id'], q)
            for _, t in L['body']:
                for z in re.split(r'(?<=[a-zé€)][.!?:]) ', t):
                    assert len(z.split()) <= 16, (k, L['id'], z)
        out[k] = v
    return out


def fonts():
    s = open(f'{F}/checklist_fonts.css', encoding='utf-8').read()
    b = re.findall(r'@font-face\s*\{[^}]*\}', s)
    assert len(b) >= 3
    return ''.join(b)


BASE = """
:root{--teal:#036b66;--deep:#03403d;--sun:#f2b43c;--sun-ink:#2a1d00;--ink:#10262f;--paper:#f3f6f5;--white:#fff;--ok:#14603a;
--display:'Archivo',system-ui,sans-serif;--body:'Atkinson Hyperlegible',system-ui,sans-serif}
*{box-sizing:border-box}html,body{margin:0;padding:0}
body{font-family:var(--body);color:var(--ink);background:var(--paper)}
h1,h2,h3{font-family:var(--display);font-stretch:112%;line-height:1.1;margin:0;text-wrap:balance}p{margin:0}
.mark{flex:none;width:42px;height:42px;border-radius:10px;background:var(--sun);color:var(--sun-ink);display:grid;place-items:center;font:800 22px/1 var(--display)}
.letter{background:#fff;border:1px solid #c9d3d1;box-shadow:0 10px 26px rgba(16,38,47,.16);padding:1.3em 1.7em;line-height:1.4;display:flex;flex-direction:column;gap:.62em}
.letter .head{display:flex;justify-content:space-between;gap:1em;align-items:flex-start}
.letter .from{font-weight:700;font-size:1.1em}.letter .small{font-size:.8em;color:#3d5157}
.letter .subject{font-weight:700;border-bottom:2px solid var(--ink);padding-bottom:.3em}
.letter span{border-radius:4px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.letter .hit{background:#ffe08a;outline:3px solid #b77900;outline-offset:2px}
.qr{width:4.6em;height:4.6em;display:block;margin:.2em 0}
"""
PLAY = """
body{background:var(--teal)}
.screen{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;gap:1.8vh;padding:2.2vh 3vw;color:#fff;background:var(--teal)}
.screen[hidden]{display:none}
.top{display:flex;align-items:center;gap:14px;font:700 clamp(15px,1.4vw,21px)/1.2 var(--body)}.top .name{margin-right:auto}
.hand{display:flex;gap:6px;flex-wrap:wrap}.hand i{font-style:normal;padding:4px 12px;border-radius:99px;border:2px solid #fff;font-size:clamp(13px,1.15vw,18px)}
.hand i.now{background:var(--sun);border-color:var(--sun);color:var(--sun-ink)}.hand i.done{background:#fff;color:var(--deep)}
.main{flex:1;outline:none;display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:2.6vw;align-items:center}
.main.one{grid-template-columns:minmax(0,1fr);justify-items:center;align-content:center;gap:2vh}
.letter{color:var(--ink);font-size:clamp(16px,min(1.55vw,2.6vh),30px);width:100%}
.letter.fake{font-size:clamp(16px,min(1.5vw,2.45vh),28px)}
.one .letter{max-width:1050px;font-size:clamp(16px,min(1.9vw,2.75vh),34px)}
.one .letter.fake{font-size:clamp(15px,min(1.8vw,2.55vh),32px)}
.right{display:flex;flex-direction:column;gap:1.8vh}
.right h2{font-size:clamp(30px,min(3.7vw,7vh),66px);font-weight:800}
.right .sub{font-size:clamp(18px,min(1.9vw,3.3vh),32px)}
ol.opts{list-style:none;margin:0;padding:0;display:grid;gap:1.3vh}
.opts li{display:flex;align-items:center;gap:16px;background:#fff;color:var(--ink);border-radius:16px;padding:1.2vh 18px 1.2vh 12px;font-weight:700;font-size:clamp(19px,min(1.9vw,3.4vh),34px);line-height:1.2;border:5px solid #fff}
.opts b{flex:none;display:grid;place-items:center;width:1.8em;height:1.8em;border-radius:12px;background:var(--sun);color:var(--sun-ink);font:800 1.05em/1 var(--display)}
.opts li.off{background:transparent;color:#fff;border-color:rgba(255,255,255,.55);font-weight:400}
.opts li.off b{background:transparent;color:#fff;border:2px solid #fff}
.opts li.yes{border-color:var(--sun)}.opts li.yes::after{content:"\\2713";margin-left:auto;font-size:1.5em;line-height:1;color:var(--ok)}
.why{background:var(--deep);border-left:12px solid var(--sun);border-radius:0 14px 14px 0;padding:1.5vh 22px;font-size:clamp(19px,min(1.85vw,3.4vh),34px);line-height:1.3}
.say{font:800 clamp(30px,min(4.4vw,8vh),76px)/1.15 var(--display);max-width:24ch;text-align:center}
.say.ex{background:#fff;color:var(--ink);border-radius:22px;padding:3vh 40px}
.tip{font-size:clamp(17px,1.6vw,26px)}
.row{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center}
button{font:700 clamp(17px,1.5vw,22px)/1.2 var(--body);min-height:52px;border-radius:12px;border:3px solid currentColor;background:transparent;color:inherit;padding:8px 22px;cursor:pointer}
button.go{background:var(--sun);border-color:var(--sun);color:var(--sun-ink)}
:focus-visible{outline:4px solid var(--sun);outline-offset:3px}.main:focus-visible{outline:none}
.cover h1{font-size:clamp(44px,min(7.4vw,13vh),130px);font-weight:800;text-align:center}
.cover .lead{font-size:clamp(20px,2.1vw,34px);text-align:center}
.pick{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;width:100%;max-width:1280px}
.pick button{min-height:15vh;background:#fff;color:var(--ink);border-color:#fff;font-size:clamp(19px,1.8vw,30px);display:flex;flex-direction:column;gap:8px;align-items:flex-start;justify-content:center;text-align:left}
.pick button b{font:800 1.5em/1 var(--display);color:var(--teal)}
.fingers{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;list-style:none;margin:0;padding:0}
.fingers li{background:var(--deep);border-radius:14px;padding:10px 18px;font-weight:700;font-size:clamp(17px,1.6vw,26px)}.fingers li b{color:var(--sun);margin-right:8px}
.help{max-width:1000px;font-size:clamp(17px,1.6vw,25px);line-height:1.4;text-align:center}
noscript p{padding:24px;background:#fff;color:var(--ink);font-size:20px}
@media (max-width:760px){.main{grid-template-columns:minmax(0,1fr);align-items:start}.pick{grid-template-columns:1fr 1fr}.top{flex-wrap:wrap}.screen{padding:14px 16px}.hand i{padding:2px 8px}.row button{flex:1 1 40%}.letter{padding:1.1em}.say.ex{padding:20px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
"""
JS = """
(function(){
var s=[].slice.call(document.querySelectorAll('.screen')),at=0;
function show(i){if(i<0||i>=s.length)return;s[at].hidden=true;at=i;s[at].hidden=false;window.scrollTo(0,0);s[at].querySelector('.main').focus({preventScroll:true})}
function to(id){for(var i=0;i<s.length;i++)if(s[i].id===id)show(i)}
document.addEventListener('click',function(v){var b=v.target.closest('button');if(!b)return;var w=b.getAttribute('data-do');
if(w==='next')show(at+1);else if(w==='back')show(at-1);else if(w==='full'){if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(function(){})}
else to(b.getAttribute('data-to'))});
document.addEventListener('keydown',function(v){if(v.altKey||v.ctrlKey||v.metaKey)return;if(v.key===' '&&v.target.closest('button'))return;
var last=s[at].hasAttribute('data-last');
if(v.key===' '||v.key==='ArrowRight'||v.key==='PageDown'){v.preventDefault();if(!v.repeat&&at>0){if(last)to('start');else show(at+1)}}
else if(v.key==='ArrowLeft'||v.key==='PageUp'){v.preventDefault();if(!v.repeat)show(at-1)}});
})();
"""


def qr():
    """A drawing that looks like a code but is not one: no finder squares in the right place, so no phone can read it."""
    bits, x = [], 7
    for i in range(121):
        x = (x * 73 + 41) % 1009
        if x % 2:
            bits.append(f'M{i % 11} {i // 11}h1v1h-1z')
    return f'<svg class="qr" viewBox="-1 -1 13 13" aria-hidden="true"><path fill="#fff" d="M-1-1h13v13h-13z"/><path fill="#10262f" d="{"".join(bits)}"/></svg>'


def letter(L, ui, hit=()):
    m = lambda k, t: f'<span class="hit">{e(t)}</span>' if k in hit else e(t)
    head = f'<div><p class="from">{m("from", L["from"])}</p><p class="small">{e(L["addr"])}</p></div><p class="small">{e(L["date"])}</p>'
    to = f'<p class="small">{e(L["to"])}</p>' if L['to'] else ''
    body = ''.join(f'<p>{m(k, t)}</p>' + (qr() if k == 'code' else '') for k, t in L['body'])
    return f'<article class="letter{" fake" if L.get("fake") else ""}"><div class="head">{head}</div>{to}<p class="subject">{e(L["subject"])}</p>{body}</article>'


def page(lang, title, css, body, js=''):
    return (f'<!DOCTYPE html>\n<html lang="{lang}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<meta name="robots" content="noindex, nofollow">\n<meta name="referrer" content="no-referrer">\n'
            f'<title>{e(title)}</title>\n<link rel="icon" href="data:,">\n<style>{css}</style>\n</head>\n<body>\n{body}\n' + (f'<script>{js}</script>\n' if js else '') + '</body>\n</html>\n')


def play(v):
    u = v['ui']
    btn = lambda do, t, c='': f'<button type="button" data-do="{do}"{c}>{e(t)}</button>'
    go = ' class="go"'
    out = [f'<section class="screen cover" id="start"><header class="top"><span class="mark" aria-hidden="true">18</span><span class="name">{e(v["place"])}</span>{btn("full", u["full"])}</header>'
           f'<div class="main one" tabindex="-1"><h1>{e(v["title"])}</h1><p class="lead">{e(v["lead"])}</p><ul class="fingers">'
           + ''.join(f'<li><b>{i + 1}</b>{e(f)}</li>' for i, f in enumerate(v['fingers'])) + f'</ul><div class="pick" role="group" aria-label="{e(u["pick"])}">'
           + ''.join(f'<button type="button" data-to="{L["id"]}"><b>{i + 1}</b>{e(L["name"])}</button>' for i, L in enumerate(v['letters']))
           + f'</div><div class="help"><p><b>{e(u["end"])}:</b> {e(v["home"])}</p></div></div></section>']
    for n, L in enumerate(v['letters']):
        def top(now):
            hand = ''.join(f'<i class="{"now" if i == now else "done" if i < now else ""}">{i + 1} {e(f)}</i>' for i, f in enumerate(v['fingers']))
            return f'<header class="top"><span class="mark" aria-hidden="true">{n + 1}</span><span class="name">{e(L["name"])}</span><span class="hand" aria-hidden="true">{hand}</span></header>'
        out.append(f'<section class="screen" id="{L["id"]}" hidden>{top(-1)}<div class="main one" tabindex="-1">{letter(L, u)}<p class="tip">{e(u["readTip"])}</p></div>'
                   f'<div class="row"><button type="button" data-to="start">{e(u["other"])}</button>{btn("next", u["ask"], go)}</div></section>')
        for i, q in enumerate(L['q']):
            for shown in (False, True):
                cls = lambda j: '' if not shown else ' class="yes"' if j == q['a'] else ' class="off"'
                opts = ''.join(f'<li{cls(j)}><b>{j + 1}</b>{e(o)}</li>' for j, o in enumerate(q['o']))
                why = f'<p class="why">{e(q["w"])}</p>' if shown else ''
                out.append(f'<section class="screen {"reveal" if shown else "ask"}" hidden>{top(i)}<div class="main" tabindex="-1">{letter(L, u, q["m"] if shown else ())}'
                           f'<div class="right"><h2>{e(v["fingers"][i])}</h2><p class="sub">{e(q.get("p", v["fingersLong"][i]))}</p><ol class="opts">{opts}</ol>{why}</div></div>'
                           f'<div class="row">{btn("back", u["back"])}{btn("next", u["next"] if shown and i < 4 else u["sayT"] if shown else u["show"], go)}</div></section>')
        out.append(f'<section class="screen" hidden>{top(5)}<div class="main one" tabindex="-1"><p class="say">{e(u["say"])}</p></div>'
                   f'<div class="row">{btn("back", u["back"])}{btn("next", u["showSay"], go)}</div></section>')
        out.append(f'<section class="screen" data-last hidden>{top(5)}<div class="main one" tabindex="-1"><p class="say ex">{e(L["say"])}</p>'
                   '<div class="help">' + ''.join(f'<p>{e(h["text"])}</p>' for h in v['help']) + '</div></div>'
                   f'<div class="row">{btn("back", u["back"])}<button type="button" class="go" data-to="start">{e(u["other"])}</button></div></section>')
    body = f'<noscript><p>{e(v["file"])}.pdf</p></noscript>\n' + '\n'.join(out)
    return page(v['lang'], f'{v["title"]} ({v["place"]})', fonts() + BASE + PLAY, body, JS)


SHEET = """
@page{size:A4;margin:12mm 13mm}
body{background:#fff;font-size:11pt;line-height:1.38;width:184mm}
.p{page-break-after:always;break-after:page}.p:last-child{page-break-after:auto;break-after:auto}
.bar{display:flex;align-items:center;gap:10px;border-bottom:3px solid var(--teal);padding-bottom:6px;margin-bottom:9px}.bar h1{font-size:19pt}
h2{font-size:13pt;margin:10px 0 4px;color:var(--teal)}
ol{margin:4px 0 6px;padding-left:18px}
table{width:100%;border-collapse:collapse;font-size:9.5pt}td,th{border:1px solid #b9c9c6;padding:4px 6px;text-align:left;vertical-align:top}th{background:#e8efed}
.letter{font-size:14pt;box-shadow:none;border:1.5px solid #6d8380;padding:12px 16px;gap:6px}.letter .small{color:#30444a}
.qs{display:grid;gap:9px;margin-top:10px}.qs div{display:grid;grid-template-columns:44mm 1fr;align-items:end;gap:8px;font-weight:700;font-size:12pt}.qs i{border-bottom:1.5px solid #6d8380;height:10mm}
.words td{height:9mm;font-size:10.5pt}.words td:first-child{font-weight:700}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:0}.card{border:1.5px dashed #6d8380;padding:7mm 8mm;height:87mm;display:flex;flex-direction:column;gap:5px;font-size:12pt}.card h2{color:var(--ink);font-size:14pt;margin:0 0 4px}.card b{display:inline-grid;place-items:center;width:7mm;height:7mm;border-radius:4px;background:var(--sun);margin-right:7px}
footer{font-size:8.5pt;color:#30444a;margin-top:8px}
"""


def sheet(v):
    s, u = v['sheet'], v['ui']
    bar = lambda t: f'<div class="bar"><span class="mark">18</span><h1>{e(t)}</h1></div>'
    key = ''.join(f'<tr><th>{i + 1}. {e(L["name"])}</th>' + ''.join(f'<td>{e(q["o"][q["a"]])}</td>' for q in L['q']) + '</tr>' for i, L in enumerate(v['letters']))
    out = [f'<section class="p">{bar(v["title"])}<p><b>{e(s["teacher"])}.</b> {e(s["for"])}</p><ol>' + ''.join(f'<li>{e(x)}</li>' for x in s['plan']) + '</ol>'
           f'<p>{e(s["privacy"])}</p><p>{e(s["warn"])}</p><h2>{e(s["key"])}</h2><table><tr><th></th>' + ''.join(f'<th>{i + 1} {e(f)}</th>' for i, f in enumerate(v['fingers'])) + f'</tr>{key}</table>'
           f'<h2>{e(u["sayT"])}</h2><ol>' + ''.join(f'<li>{e(L["say"])}</li>' for L in v['letters']) + f'</ol><h2>{e(u["end"])}</h2><p>{e(v["home"])}</p>'
           + ''.join(f'<p>{e(h["text"])}</p>' for h in v['help']) + f'<footer>{e(v["note"])}</footer></section>']
    for i, L in enumerate(v['letters']):
        out.append(f'<section class="p">{bar(f"{i + 1}. " + L["name"])}{letter(L, u)}<h2>{e(s["pupil"])}</h2><div class="qs">'
                   + ''.join(f'<div><span>{j + 1} {e(f)}</span><i></i></div>' for j, f in enumerate(v['fingers']))
                   + f'<div><span>{e(s["sentence"])}</span><i></i></div></div><h2>{e(s["words"])}</h2><table class="words"><colgroup><col style="width:42mm"><col><col style="width:50mm"></colgroup>'
                   f'<tr><th></th><th></th><th>{e(s["mine"])}</th></tr>' + ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td><td></td></tr>' for a, b in L['words']) + '</table></section>')
    card = f'<div class="card"><h2>{e(s["card"])}</h2>' + ''.join(f'<p><b>{i + 1}</b>{e(f)}</p>' for i, f in enumerate(v['fingersLong'])) + '</div>'
    out.append(f'<section class="p"><div class="cards">{card * 6}</div></section>')
    return page(v['lang'], v['title'], fonts() + BASE + SHEET, ''.join(out))


def word(v, path):
    from docx import Document
    from docx.shared import Mm, Pt, RGBColor
    d, s = Document(), v['sheet']
    sec = d.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.left_margin = sec.right_margin = Mm(18)
    sec.top_margin = sec.bottom_margin = Mm(14)
    d.styles['Normal'].font.name, d.styles['Normal'].font.size = 'Calibri', Pt(13)
    for n, z in (('Heading 1', 18), ('Heading 2', 13)):
        d.styles[n].font.size, d.styles[n].font.color.rgb = Pt(z), RGBColor(3, 107, 102)
    d.core_properties.title, d.core_properties.author, d.core_properties.language = v['title'], 'Escape 18', v['lang']
    for i, L in enumerate(v['letters']):
        h = d.add_heading(f'{i + 1}. {L["name"]}', 1)
        h.paragraph_format.page_break_before = i > 0
        t = d.add_table(rows=1, cols=1, style='Table Grid').rows[0].cells[0]
        t.paragraphs[0].add_run(L['from']).bold = True
        for x in (L['addr'], L['date'], L['to']):
            if x:
                t.add_paragraph(x)
        t.add_paragraph().add_run(L['subject']).bold = True
        for k, x in L['body']:
            t.add_paragraph(x + (f' [{v["ui"]["code"]}]' if k == 'code' else ''))
        d.add_heading(s['pupil'], 2)
        for j, f in enumerate(v['fingers']):
            d.add_paragraph(f'{j + 1} {f} ' + '.' * 60)
        d.add_paragraph(s['sentence'] + ' ' + '.' * 40)
        d.add_heading(s['words'], 2)
        for a, b in L['words']:
            d.add_paragraph().add_run(f'{a}: {b}').font.size = Pt(11)
    d.add_paragraph().add_run(v['note']).font.size = Pt(8)
    d.save(path)


INDEX = """main{max-width:880px;margin:0 auto;padding:28px 20px}h1{font-size:clamp(32px,6vw,52px);margin:14px 0}p{font-size:19px;line-height:1.45}
ul{list-style:none;padding:0;display:grid;gap:14px}li{background:#fff;border-left:12px solid var(--teal);border-radius:14px;padding:16px 20px;display:flex;flex-wrap:wrap;gap:12px;align-items:center}li h2{font-size:23px;margin-right:auto}
a{display:inline-flex;align-items:center;min-height:48px;padding:8px 18px;border:3px solid var(--teal);border-radius:12px;color:var(--teal);font-weight:700;text-decoration:none}a.go{background:var(--teal);color:#fff}a:focus-visible{outline:4px solid var(--ink);outline-offset:3px}"""


def main(argv):
    V = load()
    os.makedirs(OUT, exist_ok=True)

    def put(name, text):
        open(f'{OUT}/{name}', 'w', encoding='utf-8').write(text)
        st, probs = csp.write(f'{OUT}/{name}', POLICY)
        assert st == 'OK', (name, probs)
    rows = ''.join(f'<li><h2 lang="{v["lang"]}">{e(v["place"])}: {e(v["title"])}</h2><a class="go" href="{v["file"]}.html">Bord</a><a href="{v["file"]}.pdf">Blad (pdf)</a><a href="{v["file"]}.docx">Word</a></li>' for v in V.values())
    put('index.html', page('nl', 'Wat wil deze brief? Drie landen', fonts() + BASE + INDEX, f'<main><span class="mark">18</span><h1>Wat wil deze brief?</h1><p>Proef: één manier om elke brief te lezen, in drie landen. Verborgen, nog niet in een klas getest.</p><ul>{rows}</ul></main>'))
    for v in V.values():
        put(f'{v["file"]}.html', play(v))
        word(v, f'{OUT}/{v["file"]}.docx')
    if '--no-pdf' not in argv:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=os.environ.get('E18_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
            pg = b.new_page()
            pg.route('**/*', lambda r: r.abort())
            for v in V.values():
                pg.set_content(sheet(v))
                pg.evaluate('document.fonts.ready')
                pg.pdf(path=f'{OUT}/{v["file"]}.pdf', prefer_css_page_size=True, print_background=True, tagged=True)
                n = len(re.findall(rb'/Type\s*/Page\b', open(f'{OUT}/{v["file"]}.pdf', 'rb').read()))
                assert n == 6, (v['file'], n, 'pages')
            b.close()
    print('brieven:', ', '.join(v['file'] for v in V.values()))


if __name__ == '__main__':
    main(sys.argv[1:])
