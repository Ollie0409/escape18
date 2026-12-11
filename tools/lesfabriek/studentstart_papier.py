#!/usr/bin/env python3
"""studentstart_papier.py: the body of kamers-op-papier.pdf (NL) and rooms-on-paper.pdf (EN) of the hidden lesson studentstart.

Not run on its own: studentstart_mentor.py imports papier(L, lang, ctx) and writes the PDF with the same fonts and page set-up as the rest of
the mentor kit. The paper rooms are the backup for a session where phones or wifi fail: one cover page, then per room the documents, the
rules, the three questions with their options and the lock digit question as printable A4 pages for the teams, and one answer page for the
mentor only (marked "niet uitdelen" / "do not hand out"). All content comes from the lesson data (L['rooms']); nothing is retyped here.
The shared generators (docentpdf.py, pilotpack.py) are not touched."""
import re, html

e = lambda x: html.escape(str(x), quote=False)

T = {
    'nl': dict(
        title='Kamers op papier', eyebrow='Reservebladen voor de teams',
        cover_h='Zo werkt het', team='Teamnaam', date='Groep',
        steps=['Lees de tekst van elke kamer en de regels. Alles wat je nodig hebt staat op de pagina.',
               'Beantwoord de drie vragen. Zet een kruisje bij je keuze. Bij een rekenvraag schrijf je het getal op.',
               'Elke kamer geeft één cijfer voor het slot. Schrijf het in het vakje onder aan de kamer.',
               'Hebben alle vier de kamers een cijfer? Schrijf de vier cijfers hieronder in de goede volgorde. Laat ze aan je mentor zien.'],
        note='Op papier laat niets zien of een antwoord goed is. Je mentor loopt rond en kijkt mee. Vast? Lees de regels nog eens.',
        fict='Verzonnen personen en teksten: zie de notitie onder elk document.',
        lock='Het slot', lock_intro='Schrijf het cijfer van elke kamer. Laat de vier cijfers aan je mentor zien.', room='Kamer', digit_of='Cijfer {k} van het slot',
        rules='Regels', words='Woorden uitgelegd', q='Vraag', one='Kies één antwoord.', multi='Kies er {n}.', answer='Antwoord', docs='Teksten',
        pages='Pagina {i} van {n}', of_lock='van het slot',
        key_h='Antwoorden voor de mentor', key_eyebrow='Alleen voor de mentor', key_ban='NIET UITDELEN',
        key_sub='Alleen voor de mentor. Deze pagina hoort niet bij de bladen voor de teams. Print pagina 1 tot en met {n} voor de teams en bewaar deze laatste pagina voor jezelf.',
        code='Slotcode', code_note='Niet voorlezen en niet tonen. Teams vullen de cijfers zelf in.',
        col=('Kamer', 'Vraag', 'Goed antwoord', 'Tip om voor te zeggen bij een fout antwoord'), digit_row='Cijfer voor het slot',
        extra='Op papier valt de tip na twee foute antwoorden weg: loop rond en zeg de tip hardop. Startcheck en eindcheck staan niet op papier: sla ze over en turf niet. De nabespreking blijft zoals op mentor.pdf.',
        units_pre={'€': '€ '}, fmt=lambda v: ('%s' % v).replace('.', ',')),
    'en': dict(
        title='Rooms on paper', eyebrow='Backup sheets for the teams',
        cover_h='How it works', team='Team name', date='Group',
        steps=['Read the text of each room and the rules. Everything you need is on the page.',
               'Answer the three questions. Tick your choice. For a calculation, write the number.',
               'Each room gives one digit of the lock. Write it in the box at the bottom of the room.',
               'Does every room have a digit? Write the four digits below in the right order. Show them to your mentor.'],
        note='On paper nothing shows whether an answer is right. Your mentor walks around and looks along. Stuck? Read the rules again.',
        fict='Made-up people and texts: see the note under each document.',
        lock='The lock', lock_intro='Write the digit of each room. Show the four digits to your mentor.', room='Room', digit_of='Digit {k} of the lock',
        rules='Rules', words='Words explained', q='Question', one='Choose one answer.', multi='Choose {n}.', answer='Answer', docs='Texts',
        pages='Page {i} of {n}', of_lock='of the lock',
        key_h='Answers for the mentor', key_eyebrow='Mentor only', key_ban='DO NOT HAND OUT',
        key_sub='For the mentor only. This page does not belong with the sheets for the teams. Print pages 1 to {n} for the teams and keep this last page for yourself.',
        code='Lock code', code_note='Do not read it out and do not show it. Teams fill in the digits themselves.',
        col=('Room', 'Question', 'Right answer', 'Tip to say out loud after a wrong answer'), digit_row='Digit for the lock',
        extra='On paper the tip after two wrong answers is not shown: walk around and say the tip out loud. The start check and the end check are not on paper: skip them and do not tally. The debrief stays as on mentor.pdf.',
        units_pre={'€': '€ '}, fmt=lambda v: ('%s' % v)),
}

CSS = '''<style>
.pp{break-before:page}
.pp h1{font-size:16pt}.pp h2{margin:6px 0 3px}
.pp .intro{font-size:9.6pt;margin:0 0 4px}
.docs2{display:grid;grid-template-columns:1fr 1fr;gap:0 8px;align-items:start}.docs2>.doc:last-child:nth-child(odd){grid-column:1/-1}
.doc{border:1.2px solid #52666d;border-radius:6px;padding:4px 8px;margin:4px 0;break-inside:avoid;font-size:9pt;line-height:1.3}.doc p{margin:0 0 3px}
.doc .dh{font:800 8pt 'Archivo',Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:#52666d;margin-bottom:3px}
.doc .dt{font:800 10.5pt 'Archivo',Arial,sans-serif;margin-bottom:3px}
.doc ul{margin:0;padding-left:15px}.doc li{margin:0 0 2px}
.doc .dn{font-size:7.8pt;color:#52666d;margin-top:3px}
.doc table td,.doc table th{padding:2px 5px;font-size:9.2pt}
.doc .lt{white-space:pre-line}
.doc .bub{border:1px solid #9fb0b3;border-radius:8px;padding:2px 7px;margin:3px 0;max-width:86%}
.doc .bub.me{margin-left:auto;background:#e8efed}
.doc .bub small{color:#52666d;font-size:7pt;margin-left:6px}
.rules{border:2px solid #036b66;border-radius:6px;padding:4px 9px;margin:5px 0;break-inside:avoid;font-size:9pt;line-height:1.3}
.rules h3{color:#036b66;margin:0 0 3px}.rules ol{margin:0;padding-left:17px}.rules li{margin:0 0 2px}
.gl{font-size:7.6pt;line-height:1.25;color:#52666d;margin:3px 0}
.qq{margin:5px 0;break-inside:avoid;font-size:9.6pt;line-height:1.3}
.qq .pr{font-weight:700;margin:0 0 2px}.qq .si{margin:0 0 2px}
.qq ul{list-style:none;margin:2px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:1px 12px}.qq li{margin:0;padding-left:17px;position:relative;flex:1 1 44%}.qq ul.wide li{flex-basis:100%}
.qq li:before{content:'';position:absolute;left:0;top:2px;width:10px;height:10px;border:1.4px solid #10262f;border-radius:2px}
.qq.single li:before{border-radius:50%}
.qq .lg{font-size:8.4pt;color:#52666d;margin:0}
.ln{display:inline-block;min-width:34mm;border-bottom:1.4px solid #10262f;height:1em;vertical-align:baseline;margin:0 4px}
.dig{border:2px solid #f2b43c;background:#fdf6e4;border-radius:8px;padding:5px 10px;margin:6px 0;break-inside:avoid;font-size:9.8pt}
.dig b.k{font-family:'Archivo',Arial,sans-serif;text-transform:uppercase;font-size:8.6pt;letter-spacing:.04em}
.big{display:inline-block;width:12mm;height:12mm;border:2px solid #10262f;border-radius:5px;margin:0 3px;vertical-align:middle}
.small .big{width:9mm;height:10mm}
.teamline{display:flex;gap:10px;margin:8px 0}.teamline>div{flex:1;border-bottom:1.4px solid #10262f;padding-bottom:12px;font-size:9pt;color:#52666d}
.ban{background:#a3313a;color:#fff;font:800 15pt 'Archivo',Arial,sans-serif;letter-spacing:.12em;text-align:center;padding:5px;border-radius:5px;margin:0 0 8px}
table.key td,table.key th{font-size:8.3pt;padding:2px 5px}table.key tr.dr td{background:#fdf6e4}
</style>'''


def doc_html(d, tt):
    ty = d['type']
    if ty == 'listing':
        body = f'<div class="dh">{e(d["site"])}</div><div class="dt">{e(d["title"])}</div><ul>' + ''.join(f'<li>{e(x[1])}</li>' for x in d['lines']) + '</ul>'
    elif ty == 'chat':
        body = f'<div class="dh">{e(d["name"])}' + (f' · {e(d["sub"])}' if d.get('sub') else '') + '</div>' + ''.join(
            f'<div class="bub{" me" if m[1] == "me" else ""}">{e(m[2])}<small>{e(m[3])}</small></div>' for m in d['messages'])
    elif ty == 'letter':
        body = (f'<div class="dh">{e(d.get("kind", ""))}</div><div class="dt">{e(d.get("from", ""))}' + (f' · {e(d["place"])}' if d.get('place') else '') + '</div>'
                + (f'<p>{e(d["greeting"])}</p>' if d.get('greeting') else '') + ''.join(f'<p>{e(x[1])}</p>' for x in d['lines']) + (f'<p>{e(d["sign"])}</p>' if d.get('sign') else ''))
    elif ty == 'table':
        body = (f'<div class="dh">{e(d.get("from", ""))}</div><div class="dt">{e(d["title"])}</div><table>'
                + ''.join('<tr>' + ''.join(f'<td>{e(c)}</td>' for c in r[1:]) + '</tr>' for r in d['rows']) + '</table>')
    else:
        raise SystemExit(f'studentstart_papier: unknown document type {ty!r}')
    return f'<div class="doc">{body}' + (f'<div class="dn">{e(d["note"])}</div>' if d.get('note') else '') + '</div>'


def option_text(Q, ids):
    m = {k: v for k, v in Q['options']}
    return '; '.join(m[i] for i in (ids if isinstance(ids, list) else [ids]))


def answer_text(Q, tt):
    if Q['type'] == 'number':
        return (tt['units_pre'].get(Q.get('unit'), '') + tt['fmt'](Q['correct']) + ('' if Q.get('unit') in tt['units_pre'] or not Q.get('unit') else ' ' + Q['unit']))
    return option_text(Q, Q['correct'])


def question_html(Q, n, tt):
    s = f'<div class="qq {"single" if Q["type"] == "single" else ""}">'
    if Q.get('situ'): s += f'<p class="si">{e(Q["situ"])}</p>'
    s += f'<p class="pr">{tt["q"]} {n}. {e(Q["prompt"])}</p>'
    if Q['type'] == 'number':
        s += f'<p>{tt["answer"]}:<span class="ln"></span>{e(Q.get("unit", ""))}</p>'
    else:
        k = len(Q['correct']) if isinstance(Q['correct'], list) else 1
        num = {'nl': {2: 'twee', 3: 'drie'}, 'en': {2: 'two', 3: 'three'}}
        s += '<p class="lg">' + (e(Q.get('legend') or tt['multi'].format(n=num[tt['lang']].get(k, k))) if k > 1 else tt['one']) + '</p>'
        wide = max(len(o[1]) for o in Q['options']) > 42
        s += f'<ul class="{"wide" if wide else ""}">' + ''.join(f'<li>{e(o[1])}</li>' for o in Q['options']) + '</ul>'
    return s + '</div>'


def clue_text(R, lang):
    c = str(R['clue'])
    if lang == 'nl':
        return re.sub(r'^Het \d+e cijfers?(?: van het slot)?(?::| is)\s+', '', c)
    return re.sub(r'^(?:The )?\d+(?:st|nd|rd|th) digits?(?: of the lock)?(?::| is)\s+', '', c, flags=re.I)


def papier(L, lang, ctx):
    """Return (body html, 'A4', False). ctx: dict(head=callable(title, eyebrow, sub), foot=callable(extra), code=str)."""
    tt = dict(T[lang]); tt['lang'] = lang
    rooms = L['rooms']
    n_rooms = len(rooms)
    out = [CSS]
    # page 1: cover
    out.append(ctx['head'](tt['title'] + ': ' + L['title'], tt['eyebrow'], e(L['fictional'])))
    out.append(f'<div class="teamline"><div>{tt["team"]}</div><div style="max-width:42mm">{tt["date"]}</div></div>')
    out.append(f'<h2>{tt["cover_h"]}</h2><ol class="steps">' + ''.join(f'<li>{e(s)}</li>' for s in tt['steps']) + '</ol>')
    out.append(f'<div class="card"><p class="small" style="margin:0">{e(tt["note"])}</p></div>')
    out.append(f'<div class="dig"><b class="k">{tt["lock"]}</b><p>{e(tt["lock_intro"])}</p><p>'
               + ''.join(f'<span class="big"></span>' for _ in rooms) + '</p><p class="small muted" style="margin:0">'
               + ' &nbsp; '.join(f'{tt["room"]} {i}' for i in range(1, n_rooms + 1)) + '</p></div>')
    out.append(ctx['foot']())
    # rooms: one A4 per room
    for i, R in enumerate(rooms, 1):
        out.append('<div class="pp"></div>')
        out.append(ctx['head'](f'{tt["room"]} {i}: {R["title"]}', f'{tt["title"]} · {R["where"]}', ''))
        out.append(f'<p class="intro">{e(R["intro"])}</p>')
        docs = [doc_html(d, tt) for d in R['docs'].values()]
        out.append('<div class="docs2">' + ''.join(docs) + '</div>' if len(docs) > 1 else ''.join(docs))
        out.append(f'<div class="rules"><h3>{R["rules"].get("title") or tt["rules"]}</h3><ol>' + ''.join(f'<li>{e(x[1])}</li>' for x in R['rules']['lines']) + '</ol></div>')
        gl = ' '.join(d['plain'] for d in R['docs'].values() if d.get('plain'))
        if gl: out.append(f'<p class="gl"><b>{tt["words"]}.</b> {e(gl)}</p>')
        out.extend(question_html(Q, n, tt) for n, Q in enumerate(R['questions'], 1))
        at = sum(len(x['digit']) for x in rooms[:i - 1]) + 1
        out.append(f'<div class="dig"><b class="k">{tt["digit_of"].format(k=at)}</b><br>{e(clue_text(R, lang))} <span class="big"></span></div>')
        out.append(ctx['foot']())
    # the mentor's answer page (last page, never part of the sheets for the teams)
    out.append('<div class="pp"></div>')
    out.append(f'<div class="ban">{tt["key_ban"]}</div>')
    out.append(ctx['head'](tt['key_h'], tt['key_eyebrow'], e(tt['key_sub'].format(n=1 + n_rooms))))
    c = tt['col']
    rows = ''
    for i, R in enumerate(rooms, 1):
        for n, Q in enumerate(R['questions'], 1):
            rows += (f'<tr><td class="n"><b>{i}.{n}</b></td><td>{e(Q.get("short") or Q["prompt"])}</td><td><b>{e(answer_text(Q, tt))}</b></td><td class="muted">{e(Q["hint"])}</td></tr>')
        at = sum(len(x['digit']) for x in rooms[:i - 1]) + 1
        rows += f'<tr class="dr"><td class="n"><b>{i}</b></td><td>{tt["digit_row"]} {at}</td><td><b>{e(R["digit"])}</b></td><td class="muted">{e(R["clue"])}</td></tr>'
    out.append('<table class="key"><tr><th style="width:8%">' + c[0] + '</th><th style="width:25%">' + c[1] + '</th><th style="width:30%">' + c[2] + '</th><th>' + c[3] + '</th></tr>' + rows + '</table>')
    out.append(f'<div class="card sun"><h3>{tt["code"]}</h3><div class="code">{e(ctx["code"])}</div><p class="small" style="margin:0">{e(tt["code_note"])}</p></div>')
    out.append(f'<p class="small">{e(tt["extra"])}</p>')
    out.append(ctx['foot']())
    return ''.join(out), 'A4', False


def check_pages(path, L, lang):
    """One cover page, one A4 per room and one answer page: fail loudly when a room overflows (the print range in mentor.pdf says so)."""
    import subprocess
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', path], capture_output=True, text=True, check=True).stdout).group(1))
    assert n == 2 + len(L['rooms']), f'{path}: {n} pages, expected {2 + len(L["rooms"])} (a room does not fit on one A4)'
