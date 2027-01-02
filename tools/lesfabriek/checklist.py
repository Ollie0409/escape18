#!/usr/bin/env python3
"""checklist.py [slug ...]: write site/docenten/checklist-dag-1-<slug>.pdf from out/<slug>.json (A4, headless Chromium)."""
import sys, os, json, html, re, subprocess, tempfile
F = os.path.dirname(os.path.abspath(__file__))
SLUGS = ['zorgpremie-achterstand','lenen-en-rood-staan','huurder-rechten','toeslag-terugbetalen','studieschuld','werk-rechten']
REPO = os.environ.get('CL_REPO', os.path.dirname(os.path.dirname(F)))  # 1 Dec 2026: docent.pdf page count read from here
OUT = os.environ.get('CL_OUT', f'{F}/site/docenten')
LEVEL = {s: 'havo en vwo' for s in ['belasting-terug','eerste-bijbaan','op-kamers','rekening-blijft-liggen','route-18','studiefinanciering','verzekerd']}
WORD = {1: 'Eén pagina', 2: "Twee pagina's", 3: "Drie pagina's", 4: "Vier pagina's", 5: "Vijf pagina's", 6: "Zes pagina's", 7: "Zeven pagina's"}  # 6 and 7: Verzekerd v1.2 (19 Dec 2026)
BASE = 'ollie0409.github.io/escape18'
CONTACT = 'olivierrunge@gmail.com'  # 3 Dec 2026 (overzichtschat, H-PDF-CONTACT): one contact address everywhere
e = lambda x: html.escape(str(x), quote=False)
FONTS = open(f'{F}/checklist_fonts.css').read()
CSS = FONTS + '''
@page{size:A4;margin:8mm 12mm 6mm}
*{box-sizing:border-box}
body{margin:0;font:9pt/1.3 'Atkinson Hyperlegible',Arial,sans-serif;color:#10262f}
.mono{font-family:'IBM Plex Mono',monospace}
.top{display:flex;align-items:flex-start;gap:12px;border-bottom:2px solid #036b66;padding-bottom:6px}
.badge{flex:none;width:30px;height:30px;margin-top:4px;border-radius:7px;background:#f2b43c;color:#2a1d00;font:700 14pt/30px Archivo,Arial,sans-serif;text-align:center}
.tt{flex:1}
h1{font:700 21pt/1.05 Archivo,Arial,sans-serif;margin:0 0 3px}
.sub{font-size:8.8pt;color:#33474e}.sub b{color:#10262f}
.stop{flex:none;text-align:right;padding-top:5px}
.stop small{display:block;font:600 6.6pt 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#036b66;margin-bottom:3px}
.stop span{display:inline-block;font:700 12.5pt Archivo,Arial,sans-serif;border:1.5px solid #f2b43c;background:#fdf1d8;border-radius:8px;padding:1px 9px}
.meta{display:flex;gap:26px;margin:9px 0 2px;font-size:8.8pt}
.meta div{flex:1;border-bottom:1px solid #10262f;padding-bottom:2px;height:15px}
.meta div:nth-child(3){flex:1.15}
h2{display:flex;justify-content:space-between;align-items:baseline;margin:8px 0 3px;font:700 10.5pt Archivo,Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#036b66}
h2 small{font:600 7pt 'IBM Plex Mono',monospace;letter-spacing:.02em;text-transform:none;color:#33474e}
.it{display:flex;gap:7px;margin:0 0 2.5px;align-items:flex-start}
.cb{display:inline-block;flex:none;width:11px;height:11px;border:1.3px solid #10262f;border-radius:2px;margin-top:2.5px}
.it b{font-weight:700}
.note{font-size:7.8pt;color:#33474e;margin:3px 0 0}
table{width:100%;border-collapse:collapse}
th{font:600 6.8pt 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#036b66;text-align:left;padding:0 0 2px;border-bottom:1px solid #c9d6d3}
td{vertical-align:top;padding:2.5px 0 2.5px;border-bottom:1px solid #c9d6d3}
td.c{width:19px}td.m{width:66px;font:600 7.8pt 'IBM Plex Mono',monospace;padding-top:3.5px}
tr.stoprow td{background:#fdf1d8}tr.fb td{background:#dcefec;border-bottom:0}
tr.stoprow td.c,tr.fb td.c{padding-left:2px}
.help{margin-top:7px;border:1.3px solid #f2b43c;background:#fdf1d8;border-radius:8px;padding:6px 10px;font-size:8.6pt}
.care{margin-top:6px;font-size:8pt;color:#33474e}
.foot{display:flex;justify-content:space-between;gap:30px;margin-top:8px;padding-top:5px;border-top:1px solid #c9d6d3;font-size:7.3pt;color:#33474e}
.foot div:last-child{text-align:right}
'''

def first_sentence(s): return re.split(r'(?<=[.!?])\s', s.strip())[0]

def build(slug, short_care=0):
    d = json.load(open(f"{os.environ.get('CL_SRC', F + '/src/lesdata')}/{slug}.json", encoding='utf8')); t = d['teacher']  # CL_SRC: lesson data taken from a page (P0 on live main)
    ctl = any(q.get('control') for q in (d.get('check') or {}).get('A', []))
    level = t.get('level') or LEVEL[d.get('slug') if d.get('adres') else slug]
    npg = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', f'{REPO}/{slug}/docent.pdf'], capture_output=True, text=True).stdout).group(1))
    url = f'{BASE}/{slug}'
    plan = t['plan']
    stop = next(p['at'] for p in plan if 'at' in p)
    total = max(p.get('to', 0) for p in plan)
    slip = (d.get('slip') or {}).get('title')
    mats = ' '.join(t['materials'])
    extra = []
    for m in t['materials']:
        if 'rekenmachine' in m:
            extra.append(f'<div class="it"><span class="cb"></span><span><b>Leg klaar:</b> een rekenmachine (mag, ook op de telefoon).</span></div>')
    cb = '<span class="cb"></span>'
    def it(body): return f'<div class="it">{cb}<span>{body}</span></div>'
    sents = lambda x: re.split(r'(?<=[.!?])\s+', x.strip())
    def pick(x, *keys):
        ss = sents(x); keep = [any(k in z for k in keys) for z in ss]
        for i in range(len(ss) - 1):  # 1 Dec 2026: a picked question keeps the sentence that answers it
            if keep[i] and ss[i].endswith('?'): keep[i + 1] = True
        return ' '.join(z for z, k in zip(ss, keep) if k)
    G = {'Klassikale start': ('Apparaten aan, daarna schermen even dicht. Stel een of twee open vragen. Schrijf op het bord wat de klas al weet.', ('Vraag niet', 'Loopt het inloggen', 'Sla deze')),
         'Uitleg en inloggen': ('Link en klascode staan op het bord. Leerlingen openen de korte link (of de link uit Magister, Teams of Classroom) en typen de klascode. Twee leerlingen op één scherm. Zeg: de verhalen zijn verzonnen, de regels zijn echt.' + (' Spreek af: wie leest voor, wie klikt. Wissel per kamer.' if any('Wissel per kamer' in p.get('text', '') for p in plan) else ''), ('Vraag niemand','oefenschermen','Deel de papiertjes')),
         'Escape': ('Start de klastimer. Loop rond. Wijs naar de regel, niet naar het antwoord.', ('alle 4 kamers', 'alle vier kamers', 'Heb je 50 minuten', 'Hebt u 50 minuten', 'timer van 30','Klaar voor de tijd','Klaar vóór de tijd','eerder klaar','extra','rekenmachine')),
         **({'Startcheck': ('Elk tweetal beantwoordt vier vragen en een controlevraag, voordat de timer start. Geef geen hints.', ()),  # audit 4 Dec block 2
             'Eindcheck': ('De andere vorm: vier vragen en een controlevraag. Daarna ziet elk tweetal wat het goed had, voor en na.', ())} if ctl else {}),
         'Stop en eindcheck': ('Vier andere vragen over dezelfde regels. Daarna ziet elk tweetal wat het goed had, voor en na.', ()),
         'Nabespreken': ('Begin bij de kamer die het lastigst was. De gespreksvragen staan op het docentenscherm.', ('Vraag niet', 'kamer 4'))}
    rows = []
    for p in plan:
        if 'at' in p:
            m = str(p['at']); cls = ' class="stoprow"'
            skip = 'Naar het eindscherm' if 'Naar het eindscherm' in p['text'] else 'Naar de eindcheck'
            esc0 = next((q['from'] for q in plan if q.get('title') == 'Escape' and 'from' in q), p['at'] - 26)
            t30 = f' (timer van 30 minuten: minuut {esc0 + 30})' if 'timer van 30 minuten' in p['text'] else ''  # audit 4 Dec: escape 22, so not at + 4
            head = f'<b>Stop op minuut {p["at"]}</b>{t30}.' if t30 else f'<b>Stop op minuut {p["at"]}.</b>'
            body = f'{head} {e(p["text"])}' if d.get('v13') else f'{head} Tik op Stop de escape. Iedereen stopt, ook wie nog niet klaar is. Lees de code niet voor: laat iedereen op We stoppen tikken en dan op {skip}. {e(pick(p["text"], "Noem"))}'
        else:
            m = f'{p["from"]} tot {p["to"]}'; cls = ''
            if p['title'] in G:
                g, keys = G[p['title']]
                if p['title'] == 'Nabespreken' and 'vier stellingen' in p['text']:  # Route 18 v1.2, ronde leren en belang (19 Dec 2026): four statements to vote on
                    g, keys = 'Score met handopsteken. Dan de vier stellingen van het eindscherm: iedereen stemt tegelijk (1 vinger klopt, 2 vingers klopt niet), een leerling zegt waarom, dan het antwoord. Alle vier kloppen niet; de antwoorden staan op het docentenscherm, het antwoordblad en de spelleiderskaart.', ('Zaak 4 niet gehaald', 'Kort de nabespreking')
                if p['title'] == 'Klassikale start' and 'klasvideo' in p['text']:  # Route 18 v1.2 (19 Dec 2026): the klasvideo, not open questions
                    g, keys = 'Apparaten aan, daarna schermen even dicht. Speel de klasvideo, of lees de tekst van de spelleiderskaart voor.', ('Noem nog geen', 'Loopt het inloggen', 'Sla deze')
                elif p['title'] == 'Klassikale start' and 'Lees de tekst op de spelleiderskaart voor' in p['text']:  # Verzekerd v1.2 (review 19 Dec 2026): no video yet, read aloud
                    g, keys = 'Apparaten aan, daarna schermen even dicht. Lees de tekst van de spelleiderskaart voor; er is nog geen video voor deze versie.', ('Noem nog geen', 'Loopt het inloggen', 'Sla deze')
                txt = g + ' ' + (pick(p['text'], *keys) if keys else '')
                if p['title'] == 'Uitleg en inloggen': txt = txt.replace('Zeg: de verhalen', 'Zeg: de verhalen')
            else: txt = p['text']
            if d.get('v13'): txt = p['text']  # v1.3: the lesson plan itself; the short texts above describe the older lessons
            body = f'<b>{e(p["title"])}.</b> {e(txt.strip())}'
        rows.append(f'<tr{cls}><td class="c">{cb}</td><td class="m">{m}</td><td>{body}</td></tr>')
    rows.append(f'<tr class="fb"><td class="c">{cb}</td><td class="m">na de les</td><td><b>Feedback.</b> Vul Hoe ging de les? in op het docentenscherm (een minuut). Papieren evaluatie? Stuur een foto naar {CONTACT}.</td></tr>')
    care = ''
    if t.get('care'):
        care = f'<div class="care"><b>Let op:</b> {e(first_sentence(t["care"][0]))} {e(first_sentence(t["care"][1])) if len(t["care"])>1 and not short_care else ""} Meer staat in het docentblad.</div>'
    v13 = bool(d.get('v13'))  # Route 18 v1.3: one card and one print file
    h = f'''<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Checklist dag 1: {e(d["title"])}</title><style>{CSS}</style></head><body>
<div class="top"><div class="badge">18</div><div class="tt"><h1>Checklist dag 1</h1><div class="sub"><b>{e(d["title"])}</b> · {e(level)} · {total} minuten · {url}/</div></div><div class="stop"><small>Stopmoment</small><span>minuut {stop}</span></div></div>
<div class="meta"><div>Datum en lesuur:</div><div>Klas:</div><div>Ja of Nee bij delen:</div></div>
<h2>Dit moet <small>de leerlingtest minstens een week vooraf, de rest de dag ervoor</small></h2>
{it(f"<b>Test één Chromebook of laptop met een leerling-account op het schoolnetwerk.</b> Open {url}/. Zie je het startscherm? Dan werkt het. Zo niet: vraag ICT om ollie0409.github.io toe te staan (bij Ja ook script.google.com en script.googleusercontent.com).")}
{it(f"<b>Lees de spelleiderskaart</b> (één A4, voor en achter): {url}/spelleiderskaart.pdf. Het docentblad is voor wie meer wil weten.") if v13 else it(f"<b>Lees het docentblad.</b> {WORD[npg]}: {url}/docent.pdf")}
{it(f"<b>Print het printpakket</b> (spelleiderskaart, antwoorden en strookjes, 4 per A4): {url}/printpakket.pdf. Zet de antwoorden niet op het bord.") if v13 else it("<b>Print het antwoordblad</b> (knop Print het antwoordblad op het docentenscherm). Zet het niet op het bord.")}
{it(f"<b>Test de link op een computer van school.</b> Open {url}/#docent via het netwerk van school. Zie je het docentenscherm? Dan werkt het.")}
{it("<b>Zet vooraf alleen de korte link zonder klascode in Magister, Teams of Classroom.</b> Start de les pas in het lokaal.")}
{'' if v13 else it(f"<b>Print de exit tickets en de evaluatie</b> (8 A4 voor 30 leerlingen, evaluatie 1 A4): {BASE}/docenten/. Ook als je Ja kiest.")}
{'' if v13 else (it(f'<b>Print de papiertjes "{e(slip)}"</b>, één per leerling: knop Print de papiertjes op het docentenscherm.') if slip else '')}
<div class="note">Nodig: een opgeladen laptop of Chromebook per tweetal (telefoon alleen als de school dat toestaat), een digibord of beamer, pen en papier.</div>
<h2>Dit mag <small>extra zekerheid, als je tijd hebt</small></h2>
{it("<b>Print Zaken op papier (leerlingen) als reserve</b>, één per tweetal. Antwoorden (docent) één keer voor jezelf.") if v13 else it("<b>Print Kamers op papier (leerlingen) als reserve</b>, één per tweetal (9 tot 13 A4 per tweetal). Antwoorden (docent) één keer voor jezelf.")}
{it(f"<b>Print de exit tickets en de evaluatie</b> (8 A4 voor 30 leerlingen, evaluatie 1 A4): {BASE}/docenten/. Ook als je Ja kiest.") if v13 else ""}
{"".join(extra)}
{it("<b>Probeer je de les vooraf uit?</b> Tik daarna voor je echte klas op Nieuwe klascode (nieuwe klas).")}
<div class="note">Blokkeert het schoolnetwerk het versturen van antwoorden? Dan werkt de les hetzelfde, maar de antwoorden komen niet aan. Daarom de exit tickets.</div>
<h2>Vlak voor de les <small>5 minuten</small></h2>
{it(f"Open <b>{url}/#docent</b> op het digibord. Laat de tweetallen hun apparaat aanzetten en de link openen vóór de bel.")}
{it("Kies Ja of Nee bij delen en tik op Start de les. Dan zie je de klascode van 5 tekens, de korte link en een QR-code. Twijfel je bij delen? Kies Nee.")}
{it("Zet het bord in <b>Projectiemodus</b>: groot, met de klascode, de QR-code en de klok.")}
<h2>De les <small>de minuten van het lesplan in het docentblad</small></h2>
<table><tr><th></th><th>Minuut</th><th>Wat doe je</th></tr>{"".join(rows)}</table>
<div class="help"><b>Gaat er iets mis?</b> Kijk bij <b>Probleem?</b> op het docentenscherm. Geen internet? Wie de les al open heeft, speelt door: ververs niet. Te weinig laptops? Twee tweetallen per scherm. Geen laptops? {'Zaken' if v13 else 'Kamers'} op papier. Vragen? {CONTACT}</div>
{care}
{'<div class="foot"><div>Gratis, nog geen effectonderzoek. Lesmateriaal CC BY-NC-SA 4.0. Gemaakt door Olivier Runge (Erasmus Universiteit Rotterdam) met hulp van AI (Claude).</div></div>' if short_care > 1 else '<div class="foot"><div>Escape 18 is gratis. Er is nog geen onderzoek naar het effect.<br>Lesmateriaal CC BY-NC-SA 4.0.</div><div>Gemaakt door Olivier Runge, student Erasmus Universiteit<br>Rotterdam, met hulp van AI (Claude).</div></div>'}
</body></html>'''
    out = f'{OUT}/checklist-dag-1.pdf' if d.get('adres') else f'{OUT}/checklist-dag-1-{slug}.pdf'  # a lesson on its own address keeps its files in its own folder
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        hp = f'{td}/c.html'; open(hp, 'w').write(h)
        subprocess.run(['/usr/bin/google-chrome','--headless','--no-sandbox','--disable-gpu','--no-pdf-header-footer','--export-tagged-pdf','--generate-pdf-document-outline',f'--print-to-pdf={out}',f'file://{hp}'],check=True,capture_output=True)
    pages = re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo',out],capture_output=True,text=True).stdout).group(1)
    if pages != '1' and short_care < 2: return build(slug, short_care + 1)  # audit 4 Dec: keep it on one page (1: short care line, 2: one-line footer)
    print(slug, 'pages', pages)

if __name__ == '__main__':
    for s in (sys.argv[1:] or SLUGS): build(s)
