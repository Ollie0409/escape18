#!/usr/bin/env python3
"""brieven.py [--no-pdf]: build "Wat wil deze brief?" / "Was will dieser Brief?" (hidden proof, 23 Dec 2026).

One method (five questions; the class answers "where does it say that?" with the number of the part, a fist is "not in the letter") and eight invented letters: four at about A2, four in real official language ("level": 2).
For newcomers and weak readers in three countries.
All texts are in brieven.json. "nl" and "de" hold full texts; "vl" is "nl" plus a list of word replacements and its own help lines:
that list is the whole country layer. No national rule, amount or deadline is needed, except the help lines (checked 23 Dec 2026).
Output in brieven/: index.html, <file>.html (projected page: opens from disk, no requests, nothing stored), <file>.pdf (teacher sheet with
answers on two pages, eight pupil sheets, one page of cards), <file>.docx (the pupil sheets, editable) and <file>-eigen-brief.html (the
maker: a teacher pastes any letter, marks the five answers, and gets the same board and sheet; nothing is sent or stored).
The build stops on a dash, a sentence of more than 16 words in a short letter, a wrong mark, or a PDF that is not eleven pages.
Run: python3 tools/lesfabriek/brieven.py"""
import copy, html, json, os, re, sys

F = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(F))
OUT = f'{REPO}/brieven'
sys.path.insert(0, f'{REPO}/tools')
import csp

POLICY = "default-src 'none'; script-src; style-src; font-src data:; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'"
e = lambda s: html.escape(str(s), quote=True)


def segs(part):
    return [part] if isinstance(part[0], str) else part


def numbered(L):
    """[(number or None, part)]: the sender is part 1, the greeting has no number."""
    n, out = 1, []
    for part in L['body']:
        n += segs(part)[0][0] != 'hallo'
        out.append((None if segs(part)[0][0] == 'hallo' else n, part))
    return out


def where(L, q):
    """The numbers that count as right for one question; an empty list is a fist."""
    return ([1] if 'from' in q['m'] else []) + [n for n, part in numbered(L) if n and {k for k, _ in segs(part)} & set(q['m'])]


def place(v, L, q, short=False):
    u, w = v['ui'], where(L, q)
    return f'{u["part"]} {f" {u["or_"]} ".join(map(str, w))}' if w else u['short' if short else 'none']


def plain(L):
    return ' '.join(t for part in L['body'] for _, t in segs(part))


def needed(L):
    """How many words of the letter the five answers need (every marked passage once), and how many there are."""
    marks = {m for q in L['q'] for m in q['m']}
    n = sum(len(t.split()) for part in L['body'] for k, t in segs(part) if k in marks) + (len(L['from'].split()) if 'from' in marks else 0)
    return n, len(plain(L).split()) + len(L['from'].split())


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
            ids = {'from'} | {k for part in L['body'] for k, _ in segs(part)}
            assert len(L['q']) == 5 == len(v['fingers'])
            for q in L['q']:
                assert set(q['m']) <= ids and q['ans'] and q['w'] and set(q) <= {'p', 'ans', 'm', 'w'}, (k, L['id'], q)
            for t in [t for part in L['body'] for _, t in segs(part)] if L.get('level') != 2 else []:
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
.letter{background:#fff;border:1px solid #c9d3d1;box-shadow:0 10px 26px rgba(16,38,47,.16);padding:1.3em 1.7em 1.3em 2.9em;line-height:1.4;display:flex;flex-direction:column;gap:.62em}
.letter .head{display:flex;justify-content:space-between;gap:1em;align-items:flex-start}
.letter .from{font-weight:700;font-size:1.1em}.letter .small{font-size:.8em;color:#3d5157}
.letter .subject{font-weight:700;border-bottom:2px solid var(--ink);padding-bottom:.3em}
.letter span{border-radius:4px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.letter .hit{background:#ffe08a;outline:3px solid #b77900;outline-offset:2px}
.letter .nr{position:relative}.letter .n{position:absolute;left:-2.05em;top:.02em;display:grid;place-items:center;width:1.45em;height:1.45em;border-radius:50%;background:var(--teal);color:#fff;font:800 .92em/1 var(--display)}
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
.letter.long{font-size:clamp(14px,min(1.38vw,2.34vh),27px);line-height:1.34;gap:.5em;padding:1.1em 1.4em 1.1em 2.8em}
.letter .pre{white-space:pre-wrap}
.one .letter{max-width:1050px;font-size:clamp(16px,min(1.9vw,2.75vh),34px)}
.one .letter.fake{font-size:clamp(15px,min(1.8vw,2.55vh),32px)}
.one .letter.long{font-size:clamp(14px,min(1.55vw,2.3vh),28px);max-width:1180px}
.right{display:flex;flex-direction:column;gap:1.8vh}
.right h2{font-size:clamp(30px,min(3.7vw,7vh),66px);font-weight:800}
.right .sub{font-size:clamp(18px,min(1.9vw,3.3vh),32px)}
.where{background:#fff;color:var(--ink);border-radius:18px;padding:2.2vh 26px;font-weight:700;font-size:clamp(21px,min(2.3vw,4.1vh),42px);line-height:1.22}
.where small{display:block;font-weight:400;font-size:.76em;margin-top:.5em}
.place{align-self:flex-start;background:var(--sun);color:var(--sun-ink);border-radius:14px;padding:.8vh 22px;font:800 clamp(24px,min(2.7vw,4.8vh),48px)/1.15 var(--display)}
.ans{font-weight:700;font-size:clamp(22px,min(2.3vw,4.1vh),42px);line-height:1.22}
.why{background:var(--deep);border-left:12px solid var(--sun);border-radius:0 14px 14px 0;padding:1.5vh 22px;font-size:clamp(19px,min(1.85vw,3.4vh),34px);line-height:1.3}
.say{font:800 clamp(30px,min(4.4vw,8vh),76px)/1.15 var(--display);max-width:24ch;text-align:center}
.say.ex{background:#fff;color:var(--ink);border-radius:22px;padding:3vh 40px}
.tip{font-size:clamp(17px,1.6vw,26px)}
.row{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center}
button{font:700 clamp(17px,1.5vw,22px)/1.2 var(--body);min-height:52px;border-radius:12px;border:3px solid currentColor;background:transparent;color:inherit;padding:8px 22px;cursor:pointer}
button.go{background:var(--sun);border-color:var(--sun);color:var(--sun-ink)}
:focus-visible{outline:4px solid var(--sun);outline-offset:3px}.main:focus-visible{outline:none}
.cover h1{font-size:clamp(40px,min(6vw,10.5vh),108px);font-weight:800;text-align:center}
.cover .lead{font-size:clamp(20px,2.1vw,34px);text-align:center}
.pick{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:100%;max-width:1280px}
.pick h2{grid-column:1/-1;font-size:clamp(18px,1.7vw,27px);margin-top:.4vh}
.need{font-size:clamp(20px,2.1vw,34px);font-weight:700;color:var(--sun)}
.pick button{min-height:11.5vh;background:#fff;color:var(--ink);border-color:#fff;font-size:clamp(17px,1.55vw,26px);display:flex;gap:14px;align-items:center;justify-content:flex-start;text-align:left}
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
    num = lambda x: f'<b class="n">{x}</b>' if x else ''
    head = f'<div class="nr">{num(1)}<p class="from">{m("from", L["from"])}</p><p class="small">{e(L["addr"])}</p></div><p class="small">{e(L["date"])}</p>'
    to = f'<p class="small">{e(L["to"])}</p>' if L['to'] else ''
    body = ''.join(f'<div class="nr">{num(x)}<p>' + ' '.join(m(k, t) for k, t in segs(part)) + '</p>' + (qr() if segs(part)[0][0] == 'code' else '') + '</div>' for x, part in numbered(L))
    cls = ' long' if L.get('level') == 2 else ' fake' if L.get('fake') else ''
    return f'<article class="letter{cls}"><div class="head">{head}</div>{to}<p class="subject">{e(L["subject"])}</p>{body}</article>'


def page(lang, title, css, body, js=''):
    return (f'<!DOCTYPE html>\n<html lang="{lang}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<meta name="robots" content="noindex, nofollow">\n<meta name="referrer" content="no-referrer">\n'
            f'<title>{e(title)}</title>\n<link rel="icon" href="data:,">\n<style>{css}</style>\n</head>\n<body>\n{body}\n' + (f'<script>{js}</script>\n' if js else '') + '</body>\n</html>\n')


def when(v, L):
    """Pupils see the date, not what the letter is about: a title like "De afspraak" gives the answer away (guess test, 23 Dec 2026)."""
    return f'{v["ui"]["post"]} {re.sub(r" 20[0-9]{2}$", "", L["date"])}'


def play(v):
    u = v['ui']
    btn = lambda do, t, c='': f'<button type="button" data-do="{do}"{c}>{e(t)}</button>'
    go = ' class="go"'
    out = [f'<section class="screen cover" id="start"><header class="top"><span class="mark" aria-hidden="true">18</span><span class="name">{e(v["place"])}</span>{btn("full", u["full"])}</header>'
           f'<div class="main one" tabindex="-1"><h1>{e(v["title"])}</h1><p class="lead">{e(v["lead"])}</p><ul class="fingers">'
           + ''.join(f'<li><b>{i + 1}</b>{e(f)}</li>' for i, f in enumerate(v['fingers'])) + f'</ul><div class="pick" role="group" aria-label="{e(u["pick"])}">'
           + ''.join((f'<h2>{e(u["easy"] if i == 0 else u["hard"])}</h2>' if i in (0, 4) else '') + f'<button type="button" data-to="{L["id"]}"><b>{i + 1}</b><span>{e(when(v, L))}</span></button>' for i, L in enumerate(v['letters']))
           + f'</div><div class="help"><p><b>{e(u["end"])}:</b> {e(v["home"])}</p></div></div></section>']
    for n, L in enumerate(v['letters']):
        def top(now):
            hand = ''.join(f'<i class="{"now" if i == now else "done" if i < now else ""}">{i + 1} {e(f)}</i>' for i, f in enumerate(v['fingers']))
            return f'<header class="top"><span class="mark" aria-hidden="true">{n + 1}</span><span class="name">{e(when(v, L))}</span><span class="hand" aria-hidden="true">{hand}</span></header>'
        out.append(f'<section class="screen" id="{L["id"]}" hidden>{top(-1)}<div class="main one" tabindex="-1">{letter(L, u)}<p class="tip">{e(u["readTipHard"] if L.get("level") == 2 else u["readTip"])}</p></div>'
                   f'<div class="row"><button type="button" data-to="start">{e(u["other"])}</button>{btn("next", u["ask"], go)}</div></section>')
        for i, q in enumerate(L['q']):
            for shown in (False, True):
                box = (f'<p class="place">{e(place(v, L, q))}</p><p class="ans">{e(q["ans"])}</p><p class="why">{e(q["w"])}</p>' if shown
                       else f'<p class="where">{e(u["where"])}<small>{e(u["fist"])}</small></p>')
                out.append(f'<section class="screen {"reveal" if shown else "ask"}" hidden>{top(i)}<div class="main" tabindex="-1">{letter(L, u, q["m"] if shown else ())}'
                           f'<div class="right"><h2>{e(v["fingers"][i])}</h2><p class="sub">{e(q.get("p", v["fingersLong"][i]))}</p>{box}</div></div>'
                           f'<div class="row">{btn("back", u["back"])}{btn("next", u["next"] if shown and i < 4 else u["sayT"] if shown else u["show"], go)}</div></section>')
        out.append(f'<section class="screen" hidden>{top(5)}<div class="main one" tabindex="-1"><p class="say">{e(u["say"])}</p></div>'
                   f'<div class="row">{btn("back", u["back"])}{btn("next", u["showSay"], go)}</div></section>')
        a, b = needed(L)
        need = f'<p class="need">{e(u["need"].format(a=a, b=b))}</p>' if L.get('level') == 2 else ''
        out.append(f'<section class="screen" data-last hidden>{top(5)}<div class="main one" tabindex="-1"><p class="say ex">{e(L["say"])}</p>{need}'
                   '<div class="help">' + ''.join(f'<p>{e(h["text"])}</p>' for h in v['help']) + '</div></div>'
                   f'<div class="row">{btn("back", u["back"])}<button type="button" class="go" data-to="start">{e(u["other"])}</button></div></section>')
    body = f'<noscript><p>{e(v["file"])}.pdf</p></noscript>\n' + '\n'.join(out)
    return page(v['lang'], f'{v["title"]} ({v["place"]})', fonts() + BASE + PLAY, body, JS)


SHEET = """
@page{size:A4;margin:12mm 13mm}
body{background:#fff;font-size:11pt;line-height:1.38;width:184mm}
.p{page-break-after:always;break-after:page}.p:last-child{page-break-after:auto;break-after:auto}
.bar{display:flex;align-items:center;gap:10px;border-bottom:3px solid var(--teal);padding-bottom:6px;margin-bottom:9px}.bar h1{font-size:19pt}.big{font-size:12.5pt}.big p,.big li{margin-bottom:5px}
h2{font-size:13pt;margin:10px 0 4px;color:var(--teal)}
ol{margin:4px 0 6px;padding-left:18px}
table{width:100%;border-collapse:collapse;font-size:9.5pt}td,th{border:1px solid #b9c9c6;padding:4px 6px;text-align:left;vertical-align:top}th{background:#e8efed}
.letter.long{font-size:11.5pt!important;padding:9px 14px 9px 32px!important;gap:5px!important}.letter{font-size:14pt;box-shadow:none;border:1.5px solid #6d8380;padding:12px 16px 12px 40px;gap:6px}.letter .small{color:#30444a}
.qs{display:grid;gap:9px;margin-top:10px}.qs div{display:grid;grid-template-columns:44mm 1fr;align-items:end;gap:8px;font-weight:700;font-size:12pt}.qs i{border-bottom:1.5px solid #6d8380;height:8.4mm}
.qs .q{grid-template-columns:34mm 27mm 1fr}.qs em{font-style:normal;font-weight:400;font-size:11pt;display:flex;align-items:center;gap:6px}.qs u{display:inline-block;width:10mm;height:8mm;border:1.5px solid #6d8380;border-radius:4px;text-decoration:none}
.words td{height:8mm;font-size:10.5pt}.words td:first-child{font-weight:700}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:0}.card{border:1.5px dashed #6d8380;padding:7mm 8mm;height:87mm;display:flex;flex-direction:column;gap:5px;font-size:12pt}.card h2{color:var(--ink);font-size:14pt;margin:0 0 4px}.card b{display:inline-grid;place-items:center;width:7mm;height:7mm;border-radius:4px;background:var(--sun);margin-right:7px}
footer{font-size:8.5pt;color:#30444a;margin-top:8px}
"""


def sheet(v):
    s, u = v['sheet'], v['ui']
    bar = lambda t: f'<div class="bar"><span class="mark">18</span><h1>{e(t)}</h1></div>'
    key = ''.join(f'<tr><th>{i + 1}. {e(L["name"])}</th>' + ''.join(f'<td><b>{e(place(v, L, q, True))}</b><br>{e(q["ans"])}</td>' for q in L['q']) + '</tr>' for i, L in enumerate(v['letters']))
    out = [f'<section class="p big">{bar(v["title"])}<p><b>{e(s["teacher"])}.</b> {e(s["for"])} {e(s["fit"])}</p><ol>' + ''.join(f'<li>{e(x)}</li>' for x in s['plan']) + '</ol>'
           f'<p>{e(s["privacy"])}</p><h2>{e(u["easy"])}</h2><p>{e(s["warn"])}</p><h2>{e(u["hard"])}</h2><p>{e(s["hard"])}</p><h2>{e(u["end"])}</h2><p>{e(v["home"])}</p>'
           + ''.join(f'<p>{e(h["text"])}</p>' for h in v['help']) + f'<footer>{e(v["note"])}</footer></section>'
           f'<section class="p">{bar(s["key"])}<table><tr><th></th>' + ''.join(f'<th>{i + 1} {e(f)}</th>' for i, f in enumerate(v['fingers'])) + f'</tr>{key}</table>'
           f'<h2>{e(u["sayT"])}</h2><ol>' + ''.join(f'<li>{e(L["say"])}</li>' for L in v['letters']) + '</ol></section>']
    for i, L in enumerate(v['letters']):
        out.append(f'<section class="p">{bar(f"{i + 1}. " + when(v, L))}{letter(L, u)}<h2>{e(s["pupil"])}</h2><div class="qs">'
                   + ''.join(f'<div class="q"><span>{j + 1} {e(f)}</span><em>{e(u["part"])}<u></u></em><i></i></div>' for j, f in enumerate(v['fingers']))
                   + f'<div><span>{e(s["sentence"])}</span><i></i></div></div><h2>{e(s["words"])}</h2><table class="words"><colgroup><col style="width:42mm"><col><col style="width:50mm"></colgroup>'
                   f'<tr><th></th><th></th><th>{e(s["mine"])}</th></tr>' + ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td><td></td></tr>' for a, b in L['words']) + f'</table><footer>{e(s["made"])}</footer></section>')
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
        h = d.add_heading(f'{i + 1}. {when(v, L)}', 1)
        h.paragraph_format.page_break_before = i > 0
        t = d.add_table(rows=1, cols=1, style='Table Grid').rows[0].cells[0]
        t.paragraphs[0].add_run('(1) ' + L['from']).bold = True
        for x in (L['addr'], L['date'], L['to']):
            if x:
                t.add_paragraph(x)
        t.add_paragraph().add_run(L['subject']).bold = True
        for x, part in numbered(L):
            t.add_paragraph((f'({x}) ' if x else '') + ' '.join(x for _, x in segs(part)) + (f' [{v["ui"]["code"]}]' if segs(part)[0][0] == 'code' else ''))
        d.add_heading(s['pupil'], 2)
        for j, f in enumerate(v['fingers']):
            d.add_paragraph(f'{j + 1} {f} {v["ui"]["part"]} .....  ' + '.' * 50)
        d.add_paragraph(s['sentence'] + ' ' + '.' * 40)
        d.add_heading(s['words'], 2)
        for a, b in L['words']:
            d.add_paragraph().add_run(f'{a}: {b}').font.size = Pt(11)
        d.add_paragraph().add_run(s['made']).font.size = Pt(8)
    d.add_paragraph().add_run(v['note']).font.size = Pt(8)
    d.save(path)


MAKER = """
body{background:var(--paper)}main{max-width:1180px;margin:0 auto;padding:24px 20px 60px}h1{font-size:clamp(30px,5vw,48px);margin:10px 0}h2{font-size:22px;margin:24px 0 8px}
p{font-size:18px;line-height:1.45}.warn{background:#fff3d1;border-left:10px solid var(--sun);border-radius:0 12px 12px 0;padding:12px 16px;margin:14px 0;font-weight:700}
textarea{width:100%;min-height:300px;font:18px/1.5 var(--body);padding:16px;border:3px solid #6d8380;border-radius:12px;color:var(--ink);background:#fff}textarea[readonly]{background:#eef4f2}
button{font:700 18px/1.2 var(--body);min-height:50px;border-radius:12px;border:3px solid var(--teal);background:#fff;color:var(--teal);padding:8px 18px;cursor:pointer}button.go{background:var(--teal);color:#fff}button:disabled{opacity:.45;cursor:default}
:focus-visible{outline:4px solid var(--ink);outline-offset:2px}#board :focus-visible{outline-color:var(--sun)}[hidden]{display:none!important}
.row{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0;align-items:center}.two{display:grid;grid-template-columns:1.3fr 1fr;gap:22px}
.tags{display:grid;gap:8px;align-content:start}.tag{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;background:#fff;border-radius:12px;padding:8px}.tag q{font-size:16px;quotes:none;overflow-wrap:anywhere}.tag q.no{color:#4b5f64;font-style:italic}.tag .x{min-height:44px;padding:4px 12px;font-size:16px}
#msg{min-height:1.5em;font-weight:700;color:#8f2630}
#board{position:fixed;inset:0;background:var(--teal);color:#fff;padding:2.2vh 3vw;display:grid;grid-template-rows:1fr auto;gap:1.6vh;overflow:auto}
#board .cols{display:grid;grid-template-columns:1.25fr 1fr;gap:2.6vw;align-items:center;min-height:0}#board .letter{color:var(--ink);white-space:pre-wrap;max-height:86vh;gap:.3em;overflow:auto}
#board h2{font-size:clamp(34px,4.6vw,84px);margin:0 0 2vh;color:#fff}#board p{font-size:clamp(20px,2vw,34px);margin-bottom:2vh}#board .where{background:#fff;color:var(--ink);border-radius:18px;padding:2vh 26px;font-weight:700}#board .where small{display:block;font-weight:400;font-size:.8em;margin-top:.5em}#board .place{display:inline-block;background:var(--sun);color:var(--sun-ink);border-radius:14px;padding:1vh 24px;font:800 clamp(28px,3vw,56px)/1.15 var(--display)}#board .row{justify-content:space-between;margin:0}#board button{background:transparent;color:#fff;border-color:#fff}#board button.go{background:var(--sun);color:var(--sun-ink);border-color:var(--sun)}
#sheet{display:none}@media (max-width:760px){.two,#board .cols{grid-template-columns:1fr}}
@media print{@page{size:A4;margin:13mm}body{background:#fff}main,#board{display:none!important}#sheet{display:block}#sheet .letter{white-space:pre-wrap;gap:3px;font-size:13pt;box-shadow:none;border:1.5px solid #6d8380}#sheet .qs{display:grid;gap:9px;margin-top:14px}#sheet .qs div{display:grid;grid-template-columns:48mm 1fr;align-items:end;gap:8px;font-weight:700;font-size:12pt}#sheet .qs i{border-bottom:1.5px solid #6d8380;height:8.4mm}
"""
MAKERJS = r"""
(function(){
var T=JSON.parse(document.getElementById('t').textContent),$=function(i){return document.getElementById(i)},A=$('text'),M=[null,null,null,null,null],q=0,open=false,K=null,sure=false;
function esc(n,s){n.appendChild(document.createTextNode(s))}
function parts(){var o=[],a=0,k=0;A.value.split('\n').forEach(function(t){if(t.trim())o.push([++k,a,a+t.length]);else o.push([0,a,a+t.length]);a+=t.length+1});return o}
function place(m){if(!m)return T.none2;var p=parts().filter(function(x){return x[0]&&x[1]<m[1]&&x[2]>m[0]}).map(function(x){return x[0]});return T.part+' '+p.join(' '+T.or+' ')}
function paint(n,m){n.textContent='';var s=A.value;parts().forEach(function(x){var r=document.createElement('div');r.className='nr';if(x[0]){var b=document.createElement('b');b.className='n';esc(b,x[0]);r.appendChild(b)}
var a=m?Math.max(m[0],x[1]):0,z=m?Math.min(m[1],x[2]):0;if(m&&a<z){esc(r,s.slice(x[1],a));var h=document.createElement('span');h.className='hit';if(!n.querySelector('.hit'))h.id='hitnow';esc(h,s.slice(a,z));r.appendChild(h);esc(r,s.slice(z,x[2]))}else esc(r,s.slice(x[1],x[2])||'\u00a0');n.appendChild(r)})}
function list(){for(var i=0;i<5;i++){var c=$('q'+i);c.textContent=M[i]?A.value.slice(M[i][0],M[i][1]):T.none;c.className=M[i]?'':'no';$('x'+i).disabled=!M[i]}}
function lock(on){var old=on?null:M.map(function(m){return m&&A.value.slice(m[0],m[1])});if(on&&K)M=K.map(function(x){var p=x?A.value.indexOf(x):-1;return p<0?null:[p,p+x.length]});K=on?null:old;A.readOnly=on;$('step2').hidden=!on;$('step3').hidden=!on;$('lock').hidden=on;$('ex').hidden=on;$('edit').hidden=!on;$('msg').textContent=on&&A.value.length>900?T.long:'';if(!on)M=[null,null,null,null,null];list();(on?$('b0'):A).focus()}
function size(){var n=A.value.length,l=A.value.split('\n').length*55,k=Math.max(n,l);return Math.max(13,Math.min(innerWidth*.0185,innerHeight*(k>1500?.0175:k>1000?.0205:k>600?.024:.03)))+'px'}
function show(){var l=$('bl');l.style.fontSize=size();paint(l,open?M[q]:null);$('bh').textContent=(q+1)+' '+T.f[q];$('bp').textContent=T.fl[q];$('bw').textContent=open?place(M[q]):T.where;$('bf').textContent=open?'':T.fist;$('bw').parentNode.className=open?'place':'where';$('bn').textContent=open?(q<4?T.next:T.close):T.show;var h=$('hitnow');if(h)h.scrollIntoView({block:'nearest'})}
function next(){if(!open){open=true}else if(q<4){q++;open=false}else{shut();return}show()}
function back(){if(open)open=false;else if(q>0){q--;open=true}show()}
function shut(){$('board').hidden=true;document.querySelector('main').inert=false;$('go').focus()}
$('lock').addEventListener('click',function(){if(A.value.trim())lock(true)});$('edit').addEventListener('click',function(){lock(false);A.focus()});
$('ex').addEventListener('click',function(){if(A.value.trim()&&!sure){sure=true;$('msg').textContent=T.over;return}sure=false;K=null;A.value=T.ex;lock(true);T.exm.forEach(function(x,i){var p=x?A.value.indexOf(x):-1;M[i]=p<0?null:[p,p+x.length]});list()});
[0,1,2,3,4].forEach(function(i){$('b'+i).addEventListener('click',function(){var a=A.selectionStart,b=A.selectionEnd,s=A.value;while(a<b&&/\s/.test(s[a]))a++;while(b>a&&/\s/.test(s[b-1]))b--;if(b>a){M[i]=[a,b];$('msg').textContent=''}else $('msg').textContent=T.sel;list()});$('x'+i).addEventListener('click',function(){M[i]=null;list()})});
$('go').addEventListener('click',function(){q=0;open=false;$('board').hidden=false;document.querySelector('main').inert=true;show();$('bn').focus()});
$('bn').addEventListener('click',next);$('bb').addEventListener('click',back);$('bc').addEventListener('click',shut);
$('pr').addEventListener('click',function(){window.print()});window.addEventListener('beforeprint',function(){paint($('sl'),null)});
$('sv').addEventListener('click',function(){var b=new Blob([JSON.stringify({brief:1,text:A.value,marks:M})],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=T.file;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)});
$('op').addEventListener('click',function(){$('fi').click()});$('fi').addEventListener('change',function(){var f=this.files[0];this.value='';if(!f)return;f.text().then(function(s){var o=JSON.parse(s);if(o.brief!==1||typeof o.text!=='string'||!Array.isArray(o.marks))throw 0;K=null;A.value=o.text.slice(0,6000);lock(true);M=[0,1,2,3,4].map(function(i){var m=o.marks[i];return Array.isArray(m)&&m[0]>=0&&m[1]>m[0]&&m[1]<=A.value.length?[+m[0],+m[1]]:null});list()}).catch(function(){$('msg').textContent=T.bad})});
document.addEventListener('keydown',function(v){if($('board').hidden)return;if(v.key==='Escape')shut();else if(v.key==='ArrowRight'||v.key==='PageDown'){v.preventDefault();next()}else if(v.key==='ArrowLeft'||v.key==='PageUp'){v.preventDefault();back()}});
window.addEventListener('resize',function(){if(!$('board').hidden)show()});
})();
"""


def maker(v):
    k, u, L = v['maker'], v['ui'], v['letters'][0]
    ex = '\n'.join([L['from'], L['date'], ''] + [' '.join(t for _, t in segs(p)) for p in L['body']])
    txt = {i: t for part in L['body'] for i, t in segs(part)}
    data = {'f': v['fingers'], 'fl': v['fingersLong'], 'none': k['none'], 'sel': k['sel'], 'long': k['long'], 'close': k['close'], 'over': k['over'], 'bad': k['bad'], 'file': 'brief.json', 'where': u['where'], 'fist': u['fist'], 'none2': u['none'], 'part': u['part'], 'or': u['or_'],
            'next': u['next'], 'show': u['show'], 'ex': ex, 'exm': [L['from'], txt['wat'], txt['dag'], None, txt['niet']]}
    tags = ''.join(f'<div class="tag"><button type="button" id="b{i}">{i + 1} {e(f)}</button><q id="q{i}" class="no">{e(k["none"])}</q><button type="button" class="x" id="x{i}" disabled aria-label="{e(k["clear"])}: {e(f)}">{e(k["clear"])}</button></div>' for i, f in enumerate(v['fingers']))
    body = (f'<main><span class="mark" aria-hidden="true">18</span><h1>{e(k["title"])}</h1><p>{e(k["lead"])}</p><p class="warn">{e(k["warn"])}</p>'
            f'<h2><label for="text">{e(k["s1"])}</label></h2><div class="two"><div><textarea id="text" spellcheck="false" autocomplete="off" placeholder="{e(k["ph"])}"></textarea>'
            f'<div class="row"><button type="button" class="go" id="lock">{e(k["lock"])}</button><button type="button" id="ex">{e(k["example"])}</button><button type="button" id="op">{e(k["open"])}</button><input type="file" id="fi" accept=".json,application/json" hidden><button type="button" id="edit" hidden>{e(k["edit"])}</button></div><p id="msg" role="status"></p></div>'
            f'<div><div id="step2" hidden><h2 style="margin-top:0">{e(k["s2"])}</h2><p>{e(k["s2tip"])}</p><div class="tags">{tags}</div></div>'
            f'<div id="step3" hidden><h2>{e(k["s3"])}</h2><div class="row"><button type="button" class="go" id="go">{e(k["board"])}</button><button type="button" id="pr">{e(k["print"])}</button><button type="button" id="sv">{e(k["save"])}</button></div><p>{e(k["s3tip"])}</p></div></div></div></main>'
            f'<div id="board" role="dialog" aria-modal="true" aria-labelledby="bh" hidden><div class="cols"><div class="letter" id="bl"></div><div><h2 id="bh"></h2><p id="bp"></p><p class="where" aria-live="polite"><span id="bw"></span><small id="bf"></small></p></div></div>'
            f'<div class="row"><button type="button" id="bc">{e(k["close"])}</button><div class="row"><button type="button" id="bb">{e(u["back"])}</button><button type="button" class="go" id="bn"></button></div></div></div>'
            f'<div id="sheet"><div class="letter" id="sl"></div><div class="qs">' + ''.join(f'<div><span>{i + 1} {e(f)}</span><i></i></div>' for i, f in enumerate(v['fingers'])) + f'<div><span>{e(v["sheet"]["sentence"])}</span><i></i></div></div></div>'
            f'<script type="application/json" id="t">{json.dumps(data, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>').replace(' style="margin-top:0"', '')
    return page(v['lang'], f'{k["title"]} ({v["place"]})', fonts() + BASE + MAKER, body, MAKERJS)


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
    rows = ''.join(f'<li><h2 lang="{v["lang"]}">{e(v["place"])}: {e(v["title"])}</h2><a class="go" href="{v["file"]}.html">Bord</a><a href="{v["file"]}.pdf">Blad (pdf)</a><a href="{v["file"]}.docx">Word</a><a href="{v["file"]}-eigen-brief.html">Eigen brief</a></li>' for v in V.values())
    put('index.html', page('nl', 'Wat wil deze brief? Drie landen', fonts() + BASE + INDEX, f'<main><span class="mark">18</span><h1>Wat wil deze brief?</h1><p>Proef: één manier om elke brief te lezen, in drie landen. Verborgen, nog niet in een klas getest.</p><ul>{rows}</ul></main>'))
    for v in V.values():
        put(f'{v["file"]}.html', play(v))
        word(v, f'{OUT}/{v["file"]}.docx')
        put(f'{v["file"]}-eigen-brief.html', maker(v))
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
                assert n == 11, (v['file'], n, 'pages')
            b.close()
    print('brieven:', ', '.join(v['file'] for v in V.values()))


if __name__ == '__main__':
    main(sys.argv[1:])
