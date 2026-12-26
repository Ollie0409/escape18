#!/usr/bin/env python3
"""docentpdf.py <slug> [json]: write site/<slug>/docent.pdf (A4, Chromium print) from the lesson JSON."""
import sys, os, json, html, re
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
F = os.path.dirname(os.path.abspath(__file__))
MONTHS = ['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december']
e = lambda x: html.escape(str(x), quote=False)
def nl_date(iso):
    y, m, d = iso.split('-'); return f'{int(d)} {MONTHS[int(m)-1]} {y}'

CSS = '''
@page{size:A4;margin:14mm 15mm 16mm}
*{box-sizing:border-box}
body{font:9.4pt/1.38 "Liberation Sans",Arial,Helvetica,sans-serif;color:#10262f;margin:0}
.eyebrow{font:700 7.5pt/1 "Liberation Sans",Arial,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:#036b66;margin-bottom:5px}
h1{font-size:21pt;line-height:1.1;margin:0 0 4px;font-weight:800}
.sub{margin:0 0 8px;color:#33474e}
.head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.badge{flex:none;background:#036b66;color:#fff;border-radius:8px;text-align:center;padding:4px 9px;font-weight:700;font-size:10pt;line-height:1.1}
.badge small{display:block;font-size:7pt;font-weight:600}
hr.rule{border:0;border-top:2px solid #036b66;margin:6px 0 8px}
h2{font-size:10.5pt;letter-spacing:.04em;text-transform:uppercase;color:#036b66;margin:12px 0 5px;font-weight:800}
h2 small{font-size:8pt;font-weight:700;letter-spacing:.02em;text-transform:none;color:#036b66}
p{margin:0 0 5px}
.boxes{display:flex;gap:9px;margin:8px 0}
.box{flex:1;border:2px solid #036b66;border-radius:8px;padding:7px 10px;break-inside:avoid}
.box.stop{border-color:#a3313a;background:#fbf0f1}
.box h3{margin:0 0 4px;font-size:9.5pt;text-transform:uppercase;letter-spacing:.04em;color:#a3313a}
.box.code h3{color:#10262f}
.code .digits{font:800 26pt/1.1 "Liberation Mono","Courier New",monospace;letter-spacing:.25em;margin:2px 0 3px}
.small{font-size:8.2pt}
table{border-collapse:collapse;width:100%;font-size:8.8pt}
th,td{border:1px solid #9fb0b3;padding:3px 6px;vertical-align:top;text-align:left}
th{background:#e8efed;font-size:8.3pt}
td.n{text-align:center;white-space:nowrap}
tr.stoprow td{background:#f8dfe1}
tr{break-inside:avoid}
.chk{list-style:none;padding:0;margin:0}
.chk li{padding-left:18px;position:relative;margin:0 0 3px}
.chk li:before{content:"";position:absolute;left:1px;top:3px;width:9px;height:9px;border:1.3px solid #10262f;border-radius:2px}
.q{margin:0 0 3px}
.card{border:2px solid #036b66;border-radius:8px;padding:6px 10px;margin:8px 0;break-inside:avoid}
.card h3{margin:0 0 3px;font-size:9.2pt;text-transform:uppercase;letter-spacing:.04em}
ul.bul{margin:0;padding-left:16px}ul.bul li{margin:0 0 3px}
.foot{position:fixed;bottom:0;left:0;right:0;border-top:1px solid #9fb0b3;padding-top:4px;display:flex;justify-content:space-between;align-items:flex-end;font-size:7.8pt;color:#33474e}
.foot b{color:#036b66;font-size:9.5pt}
.pb{break-before:page}
'''

def lc1(w):
    return w[:1].lower() + w[1:] if len(w) > 1 and w[0].isupper() and w[1].islower() else w


NODIG1 = [True]


def render(L):
    t = L['teacher']; rooms = L['rooms']
    code = ''.join(next(str(r['digit']) for r in L['rooms'] if r['id'] == i) for i in L['kast']['order']) if L.get('kast') else ''.join(str(r['digit']) for r in L['rooms'])  # Route 18 v1.2: the cabinet's code follows the planner
    noun = 'zaak' if L.get('prologue') else 'kamer'
    stop = next((p for p in t['plan'] if 'at' in p), None)  # audit 4 Dec block 2: the stop minute comes from the plan (28 since the 22-minute escape)
    stopm = stop['at'] if stop else 28
    parts = []
    A = t.get('audience') or [L.get('lead', '')]
    apo = '’' if any('z’n' in p['text'] for p in t['plan']) else "'"  # 2 Dec 2026: same apostrophe as the lesplan
    parts.append(f'<div class="head"><div><div class="eyebrow">Escape 18 · Docentblad</div><h1>{e(L["title"])}</h1><p class="sub"><b>Voor wie en wanneer.</b> {e(A[0])} Leerlingen werken met z{apo}n tweeën op één scherm. Les van 45 minuten.</p></div><div class="badge">45<small>minuten</small></div></div><hr class="rule">')
    more_aud = ' '.join(A[1:])  # audit 4 Dec (didactiek #9): curriculum and Nibud text goes to the end
    stop_text = e(stop['text']) if stop else f'Op minuut {stopm} stopt iedereen, ook wie nog niet klaar is.'
    t30 = ' (timer 30 minuten: minuut 36)' if stop and 'timer van 30 minuten' in stop['text'] else ''
    digs = ' · '.join(f'{noun} {i+1}: <b>{e(r["digit"])}</b>' for i, r in enumerate(rooms)) + (('. De code volgt de jaarplanner op de kast, niet de volgorde van de zaken' if L['kast']['order'] != [r['id'] for r in rooms]
         else '. De code volgt de planner op de kast; dat is ook de volgorde van de zaken') if L.get('kast') else '')  # vmbo en mbo v1.2 (afwijking 9 en 10): planner gelijk aan de speelvolgorde
    # gok, kijk, doe (concept-afwijking 14): het klasbord houdt de tijd bij, er is geen stopmoment
    stopbox = ('<div class="box stop"><h3>Het bord houdt de tijd bij</h3><p>U hoeft niets te stoppen. Op 0:00 krijgt elk tweetal het cijfer en gaat het bord verder.</p><p class="small">Pauze: toets P. Vooruit of terug: pijltjes.</p></div>' if L.get('cycli')
               else f'<div class="box stop"><h3>Stop de escape</h3><p>{stop_text}</p><p class="small">De escape stopt altijd op minuut {stopm}{t30}.</p></div>')
    parts.append(f'<div class="boxes">{stopbox}'
                 f'<div class="box code"><h3>{"Code van de archiefkast" if L.get("kast") else "Code van het slot"}</h3><div class="digits">{e(code)}</div><p class="small">{digs}. Niet voorlezen en niet op het bord tonen.</p></div></div>')
    # lesplan
    rows = []; tot = []
    for p in t['plan']:
        if 'at' in p:
            rows.append(f'<tr class="stoprow"><td><b>{p["at"]}</b></td><td class="n"></td><td><b>{e(p["title"])}:</b> {e(p["text"])}</td></tr>')
        else:
            mins = p['to'] - p['from']; tot.append(mins)
            rows.append(f'<tr><td><b>{p["from"]} tot {p["to"]}</b></td><td class="n">{mins}</td><td><b>{e(p["title"])}:</b> {e(p["text"])}</td></tr>')
    parts.append('<h2>Lesplan</h2><table><tr><th>Lesminuut</th><th>Min.</th><th>Wat je doet</th></tr>' + ''.join(rows) + '</table>')
    parts.append(f'<p class="small">{" + ".join(str(x) for x in tot)} = {sum(tot)} minuten.</p>')
    nodig = '<h2>Nodig</h2><ul class="chk">' + ''.join(f'<li>{e(m)}</li>' for m in t['materials']) + '</ul>' + (f'<p class="small" style="margin-top:6px"><b>Tip.</b> {e(t["tip"])}</p>' if t.get('tip') else '')
    if NODIG1[0]: parts.append(nodig); nodig = ''  # audit 4 Dec: blad 1 stays one page; make() moves Nodig to blad 2 when it does not fit
    # page 2: the answers (audit 4 Dec, didactiek #9: a substitute needs them on one sheet)
    an = t.get('answers') or {}
    bold = lambda x: re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', e(x))
    if an.get('rows'):
        parts.append('<div class="pb"></div><div class="eyebrow">Escape 18 · Docentblad · Blad 2</div><h1 style="font-size:17pt">' + e(L['title']) + ': antwoorden</h1><p class="small">Niet op het bord tonen en niet uitdelen.</p>')
        parts.append('<table><tr>' + ''.join(f'<th>{e(h)}</th>' for h in an.get('head', ['Zaak' if L.get('cycli') else 'Kamer', 'Vraag', 'Goed antwoord'])) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{bold(c)}</td>' for c in r) + '</tr>' for r in an['rows']) + '</table>')
        if an.get('after'): parts.append(f'<p class="small">{bold(an["after"])}</p>')
        if L.get('fast'): parts.append(f'<div class="card"><h3>Snel klaar?</h3><p><b>Vraag:</b> {e(L["fast"]["q"])}</p><p><b>Antwoord:</b> {e(L["fast"].get("a", ""))}</p></div>')
    if nodig: parts.append(nodig)
    parts.append('<div class="card"><h3>Differentiëren</h3><ul class="bul">'
                 '<li><b>Leeshulp:</b> de knop bovenaan de les maakt de tekst groter. Met een Nederlandse stem op het apparaat leest Lees voor de tekst voor; geef dan een koptelefoon of splitter. Geen stem? Gebruik de voorleesfunctie van het apparaat (op een Chromebook: Select-to-speak).</li>'
                 '<li><b>Tweetallen:</b> zet een zwakke lezer naast een sterke lezer en laat de zwakke lezer klikken. Wissel per ' + noun + ' wie voorleest en wie klikt.</li>'
                 + (f'<li><b>Snel klaar?</b> Tweetallen die klaar zijn, doen de Snel klaar?-vraag op het eindscherm. Het antwoord staat hierboven.</li>' if L.get('fast') else '') + '</ul></div>')
    # page 3
    parts.append('<div class="pb"></div><div class="eyebrow">Escape 18 · Docentblad · Blad ' + ('3' if an.get('rows') else '2') + '</div><h1 style="font-size:17pt">' + e(L['title']) + '</h1>')
    if t.get('goal'): parts.append('<div style="break-inside:avoid;page-break-inside:avoid"><h2>Leerdoelen</h2><p class="small">' + e(t['goal']) + '</p></div>')  # 4 Dec review G4: on blad 2, heading with its text
    rr = []
    for i, r in enumerate(rooms, 1):
        note = r.get('teacherNote', '')
        rr.append(f'<tr><td class="n"><b>{i}</b></td><td><b>{e(r["title"])} ({e(lc1(r.get("where", "")))}).</b> {e(note)}</td></tr>')
    Kamer = 'Zaak' if L.get('cycli') else 'Kamer'  # gok, kijk, doe speaks of zaken (must-fix 9c); other lessons keep their sheet as it is
    parts.append('<h2>De vier ' + ('zaken' if L.get('cycli') else 'kamers') + '</h2><table>' + ''.join(rr) + '</table>')
    if t.get('faq'): parts.append('<h2>Dit wordt vaak gevraagd</h2><table>' + ''.join(f'<tr><td style="width:32%"><b>{e(f["q"])}</b></td><td>{e(f["a"])}</td></tr>' for f in t['faq']) + '</table>')
    parts.append('<h2>Gespreksvragen voor het nabespreken <small>Kies er één of twee als de tijd kort is.</small></h2>')
    for q in L.get('debrief', []): parts.append(f'<p class="q"><b>Algemeen:</b> {e(q)}</p>')
    for i, r in enumerate(rooms, 1):
        for q in r.get('discuss', []) or []: parts.append(f'<p class="q"><b>{Kamer} {i}:</b> {e(q)}</p>')
    if t.get('closing'): parts.append(f'<div class="card"><h3>Slotvraag</h3><p>{e(t["closing"])}</p></div>')
    sl = L.get('slip')
    if sl:
        fields = '; '.join(f['label'].rstrip(':').rstrip().lower() if False else f['label'].rstrip(':') for f in sl['fields'])
        parts.append(f'<div class="card"><h3>Papiertje {e(sl["title"])} (als je het gebruikt)</h3><p>Eén per leerling, vooraf printen. Velden: {e(fields)}. Niet inleveren.</p></div>')
    if t.get('care'): parts.append('<h2>Let op</h2><ul class="bul">' + ''.join(f'<li>{e(c)}</li>' for c in t['care']) + '</ul>')
    mb = t.get('mbo')  # 4 Dec 2026: mbo burgerschap variant of the teacher text (same as the closed block on the teacher screen)
    if mb:
        parts.append(f'<h2>{e(mb["title"])}</h2><p class="small">{e(mb["fit"])}</p><ul class="bul">' + ''.join(f'<li><b>{e(c["title"])}.</b> {e(c["text"])}</li>' for c in mb['cases']) + '</ul>'
                     + (f'<p class="q"><b>Vraag aan de klas:</b> {e(mb["ask"])}</p>' if mb.get('ask') else '') + (f'<p class="small">{e(mb["note"])}</p>' if mb.get('note') else ''))
    if more_aud: parts.append(f'<h2>Curriculum en Nibud</h2><p class="small">{e(more_aud)}</p>')
    foot = (f'<div class="foot"><div>Educatief materiaal, geen financieel of juridisch advies.<br>Gecontroleerd op {nl_date(L["checked"])}. Geldig tot {nl_date(L["validUntil"])}.</div>'
            f'<b>https://ollie0409.github.io/escape18/{e(L["slug"])}/</b></div>')
    return f'<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>{e(L["title"])} docentblad</title><style>{CSS}</style></head><body>{"".join(parts)}</body></html>'

def make(slug, jpath=None, out=None):
    L = json.load(open(jpath or f'{F}/out/{slug}.json', encoding='utf-8'))
    out = out or f'{F}/site/{slug}/docent.pdf'
    if slug == L['slug'] + '-v13': L = dict(L, slug=slug)  # version 1.3 on its own address: the sheet names that one
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        pg.set_viewport_size({'width': 680, 'height': 990}); pg.emulate_media(media='print')  # A4 minus 15 mm margins
        NODIG1[0] = True; pg.set_content(render(L), wait_until='load')
        # A4 at 15 mm margins: blad 1 must end before the first page break (about 1000 css px of content per page)
        if pg.evaluate("() => { const b = document.querySelector('.pb'); return b ? b.getBoundingClientRect().top : 0; }") > 1005:
            NODIG1[0] = False; pg.set_content(render(L), wait_until='load')
        ft = ('<div style="width:100%;font:7.5pt Liberation Sans,Arial,sans-serif;color:#33474e;padding:0 15mm;display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #9fb0b3">'
              f'<span>Educatief materiaal, geen financieel of juridisch advies.<br>' + (f'Lesversie {L["lessonVersion"]} · ' if L.get('lessonVersion') else '') + f'Gecontroleerd op {nl_date(L["checked"])}. Geldig tot {nl_date(L["validUntil"])}.</span>'
              f'<span style="text-align:right"><b style="color:#036b66;font-size:9pt">https://ollie0409.github.io/escape18/{e(L["slug"])}/</b><br>Vragen of een fout gevonden? olivierrunge@gmail.com · Licentie CC BY-NC-SA 4.0</span></div>')  # 4 Dec review G1
        pg.pdf(path=out, format='A4', print_background=True, tagged=True, outline=True, display_header_footer=True, header_template='<span></span>', footer_template=ft, margin={'top': '14mm', 'bottom': '20mm', 'left': '15mm', 'right': '15mm'})
        b.close()
    return out

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    print(make(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None, sys.argv[3] if len(sys.argv) > 3 else None))
