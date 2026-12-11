#!/usr/bin/env python3
"""studentstart_mentor.py [outdir]: write mentor.pdf, mentorkaart.pdf, scorebord.pdf, turflijst.pdf, organisatoren.pdf and kamers-op-papier.pdf
(the paper backup rooms, body in studentstart_papier.py) for the hidden lesson studentstart (default outdir: studentstart/ in this repository).

Facts come from tools/lesfabriek/src/lesdata/studentstart.json (lesson, plan, answers, check forms). Fonts and colours come from
studentstart/index.html (Archivo and Atkinson Hyperlegible are embedded there as woff2). Needs Python Playwright with Chromium
(PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers). Shared code (docentpdf.py) is not touched."""
import sys, os, re, json, html
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import studentstart_papier

F = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(F))
L = json.load(open(f'{F}/src/lesdata/studentstart.json', encoding='utf-8'))
PAGE = open(f'{REPO}/studentstart/index.html', encoding='utf-8').read()
FONTS = ''.join(re.findall(r"@font-face\{font-family:'(?:Archivo|Atkinson Hyperlegible)'[^}]*\}", PAGE))
e = lambda x: html.escape(str(x), quote=False)
b = lambda x: re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', e(x))
URL = 'https://ollie0409.github.io/escape18/studentstart/'
MENTORURL = URL + '#docent'
PAPERURL = URL + 'kamers-op-papier.pdf'
MAIL = 'olivierrunge@gmail.com'
SITE = 'https://ollie0409.github.io/escape18/'
VIDEOS = [(SITE + 'assets/video/lessen/studentstart/' + f) for f in ('mentorvideo.mp4', 'opbouwvideo.mp4', 'groepsvideo.mp4')]
ROOMS = L['rooms']
CODE = ''.join(r['digit'] for r in ROOMS)
PLAN = L['teacher']['plan']
STOP = next(p['at'] for p in PLAN if 'at' in p)
CHECKED = '11 december 2026'
UNTIL = '31 december 2027'
assert (CODE, STOP) == ('5431', 29), (CODE, STOP)  # the texts below quote the lesson; fail loudly when the lesson changes

CSS = FONTS + '''
*{box-sizing:border-box}
body{font:9.6pt/1.4 'Atkinson Hyperlegible',Arial,sans-serif;color:#10262f;margin:0}
h1,h2,h3,.eyebrow,th,.num{font-family:'Archivo','Atkinson Hyperlegible',Arial,sans-serif}
.eyebrow{font-weight:700;font-size:7.5pt;letter-spacing:.09em;text-transform:uppercase;color:#036b66;margin-bottom:4px}
h1{font-size:21pt;line-height:1.08;margin:0 0 4px;font-weight:800}
h2{font-size:10.5pt;letter-spacing:.04em;text-transform:uppercase;color:#036b66;margin:11px 0 5px;font-weight:800}
h3{margin:0 0 3px;font-size:9.4pt;text-transform:uppercase;letter-spacing:.04em}
p{margin:0 0 5px}
.sub{color:#52666d;margin:0 0 6px}
hr.rule{border:0;border-top:2px solid #036b66;margin:6px 0 8px}
.small{font-size:8.3pt}.muted{color:#52666d}
table{border-collapse:collapse;width:100%;font-size:9pt}
th,td{border:1px solid #9fb0b3;padding:3px 6px;vertical-align:top;text-align:left}
th{background:#e8efed;font-size:8.3pt}
tr{break-inside:avoid}
td.n{text-align:center;white-space:nowrap}
tr.stoprow td{background:#f8dfe1}
.steps{list-style:none;counter-reset:s;padding:0;margin:0}
.steps li{counter-increment:s;position:relative;padding-left:26px;margin:0 0 5px}
.steps li:before{content:counter(s);position:absolute;left:0;top:0;width:18px;height:18px;border-radius:50%;background:#036b66;color:#fff;font:800 9pt/18px 'Archivo',Arial,sans-serif;text-align:center}
.card{border:2px solid #036b66;border-radius:8px;padding:6px 10px;margin:8px 0;break-inside:avoid}
.card.stop{border-color:#a3313a;background:#fbf0f1}.card.stop h3{color:#a3313a}
.card.sun{border-color:#f2b43c;background:#fdf6e4}
.cols{display:flex;gap:9px}.cols>*{flex:1}
ul.bul{margin:0;padding-left:16px}ul.bul li{margin:0 0 3px}
.pb{break-before:page}
.foot{position:fixed;bottom:0;left:0;right:0;border-top:1px solid #9fb0b3;padding-top:3px;font-size:7.3pt;color:#52666d;display:flex;justify-content:space-between;gap:10px}
.foot b{color:#036b66}
.box{display:inline-block;width:10px;height:10px;border:1.3px solid #10262f;border-radius:2px;margin-right:4px;vertical-align:-1px}
.code{font:800 22pt/1.1 'Archivo',monospace;letter-spacing:.2em}
'''

def foot(extra=''):
    return (f'<div class="foot"><span>Educatief materiaal, geen financieel of juridisch advies. Regels gecontroleerd op {CHECKED}, geldig tot {UNTIL}. {extra}</span>'
            f'<span><b>{URL}</b> · {MAIL} · CC BY-NC-SA 4.0</span></div>')

def head(title, eyebrow, sub=''):
    return f'<div class="eyebrow">Escape 18 · {e(eyebrow)}</div><h1>{e(title)}</h1>' + (f'<p class="sub">{sub}</p>' if sub else '') + '<hr class="rule">'

# ---------------------------------------------------------------- mentor.pdf
def mentor():
    P = []
    P.append(head('Mentorblad: Je eerste maand als student', 'Voor de studentmentor',
                  'Een gratis les van ongeveer 45 minuten voor een groep van ongeveer 15 eerstejaars, in teams van 3 of 4 (2 mag ook) met een telefoon of laptop per team. Dit mentorblad is het hoofdblad voor mentoren; het docentblad van de les is de algemene versie voor docenten.'))
    P.append(f'''<div class="card"><h3>Wat is de les?</h3>
<p>Een escape in vier kamers. Teams lezen echte soorten teksten (een advertentie, een chat, een brief) en beantwoorden vragen. Elke kamer geeft een cijfer; samen vormen die het slot van vier cijfers. De onderwerpen: een kamer en de gemeente, zorgverzekering en zorgtoeslag, DUO en een budget, en de bsa met de studieadviseur.</p>
<p class="small">De personen, Kamerplein, de brief van de zorgverzekeraar, de opleiding en de meeste bedragen zijn verzonnen. De regels komen van de Rijksoverheid, DUO, de Belastingdienst en de Fraudehelpdesk. De bedragen van DUO en het eigen risico zijn echt. Je geeft geen les: je start, bewaakt de tijd en leidt de nabespreking vanaf het mentorscherm.</p></div>''')
    P.append('<h2>Voorbereiding in 5 stappen</h2><ol class="steps">'
             '<li><b>Print</b> dit blad, de mentorkaart, het scorebord en de turflijst. Print als reserve ook <b>Kamers op papier</b> (pagina 1 tot en met 5, een set per team). Neem pen mee. Speel de les als je kunt een keer zelf door op je telefoon (de timer is 22 minuten).</li>'
             f'<li><b>Open het mentorscherm.</b> Dat is het lesadres met <b>#docent</b> erachter ({e(MENTORURL)}). Open het op je telefoon of laptop; zet het op een scherm of beamer als er een is. Daar staat ook <i>Projectiemodus</i>: groot, met de code, de QR-code en de timer.</li>'
             '<li><b>Kies Ja of Nee</b> bij "Antwoorden van deze klas zonder namen delen met Escape 18?" Twijfel je? De les zegt: kies Nee. Tik dan op <b>Start de les</b>. Je ziet de klascode, de korte link en een QR-code voor de teams.</li>'
             '<li><b>Vorm de teams</b> van 3 of 4 (2 mag ook), met een telefoon of laptop per team. Laat elk team een naam kiezen en schrijf die op het scorebord. Zet de link vooraf alleen in de groepsapp en start de les pas in de zaal.</li>'
             '<li><b>Leg uit</b> (twee minuten). Zeg: de mensen, de opleiding en de meeste bedragen zijn verzonnen, de regels zijn echt. Spreek af wie voorleest en wie tikt, en wissel per kamer. Toon de slotcode nooit en lees hem niet voor.</li></ol>')
    rows = ''
    for p in PLAN:
        if 'at' in p:
            rows += f'<tr class="stoprow"><td><b>{p["at"]}</b></td><td class="n"></td><td><b>Stop.</b> Tik op het mentorscherm op <i>Stop de escape</i>. Iedereen stopt, ook wie niet klaar is. Laat iedereen op <i>We stoppen</i> tikken en dan op <i>Naar de eindcheck</i>.</td></tr>'
        else:
            what = {
                'Klassikale start': 'Laat de teams hun telefoon pakken. Een of twee open vragen aan de groep, bijvoorbeeld: wat moet je in je eerste maand regelen? Geen vragen over eigen ervaringen. Loopt het inloggen nog? Sla dit dan over.',
                'Uitleg en inloggen': 'Uitleg en teams, zie stap 4 en 5.',
                'Startcheck': 'Elk team beantwoordt vier vragen en een controlevraag. <b>Geen hints.</b> Teams zien nu nog niet wat goed is: turf nog niet.',
                'Escape': 'Start de timer (in de Projectiemodus als er een scherm is). Teams spelen vier kamers en schrijven elk cijfer op. Loopt een team achter? Wijs naar de regel, niet naar het antwoord. Noteer op het scorebord welke kamer een team bereikt.',
                'Eindcheck': 'De andere vorm, over dezelfde regels. Daarna ziet elk team op het eindscherm per vraag goed of fout, voor en na.',
                'Turven': 'Loop langs de teams. Op het eindscherm staat een blok <i>Voor</i> en een blok <i>Na</i>, elk met vier vragen in dezelfde volgorde. Turf rij 1, 2 en 4 van beide blokken op de turflijst. Deze 2 minuten gaan van het nabespreken af. Geen turflijst? Begin dan meteen met nabespreken.',
                'Nabespreken': 'Zie blad 2. Begin bij de kamer die het lastigst was.',
                'Mijn eerste maand': 'Iedereen kiest een eigen plan of vult het papiertje in. Niemand hoeft voor te lezen. Daarna de slotvraag: <i>Noem één ding dat je deze week regelt.</i>',
                'Reserve': 'Voor inloggen dat uitloopt.'}[p['title']]
            rows += f'<tr><td><b>{p["from"]} tot {p["to"]}</b></td><td class="n">{p["to"]-p["from"]}</td><td><b>{e(p["title"])}.</b> {what}</td></tr>'
    P.append('<h2>Tijdplan voor een blok van 45 minuten</h2><table><tr><th style="width:15%">Minuut</th><th style="width:7%">Min.</th><th>Wat je doet</th></tr>' + rows + '</table>')
    # page 2
    P.append('<div class="pb"></div>' + head('Nabespreking, noodplan en hulp', 'Mentorblad, blad 2'))
    P.append('<h2>Nabespreking per kamer</h2><p class="small">Je hebt 5 minuten (na 2 minuten turven): kies 1 of 2 kamers en begin bij de lastigste.</p>')
    say = {'kamer': ['Zeg erbij: Sam, Mark en Kamerplein zijn verzonnen. Veel eerstejaars zoeken een kamer via groepsapps; daar gelden dezelfde signalen.', 'Hoe check je een verhuurder die je niet kent?', 'Waarom vraagt een oplichter vaak om vandaag nog te betalen?'],
           'zorg': ['Zeg erbij: Lina en de brief zijn verzonnen; het eigen risico van € 400 in 2027 is echt. Geef geen advies over een verzekeraar.', 'Wat kan er misgaan als je een nieuwe bijbaan niet doorgeeft?', 'Waar check je of je zorgtoeslag kunt krijgen?'],
           'geld': ['Zeg erbij: het budget van Sam is verzonnen; de bedragen van DUO zijn echt (2027). Geef geen advies over een bank of over lenen.', 'Hoe zorg je dat je in de introductieweek niet je hele budget uitgeeft?', 'Wat doe je als je aan het eind van de maand geld tekortkomt?'],
           'bsa': ['Zeg erbij: de OER en de norm van 45 punten zijn verzonnen. De echte norm verschilt per opleiding; kijk in de OER van je eigen opleiding.', 'Wat zou jou tegenhouden om naar een studieadviseur te gaan?', 'Waar vind je de studieadviseur van je eigen opleiding?']}
    tr = ''
    for i, r in enumerate(ROOMS, 1):
        s = say[r['id']]
        # the second question per room must be the lesson's own discuss line
        assert s[2] == r['discuss'][0], (r['id'], r['discuss'])
        tr += f'<tr><td class="n"><b>{i}</b></td><td><b>{e(r["title"])}.</b> {e(s[0])}</td><td>1. {e(s[1])}<br>2. {e(s[2])}</td></tr>'
    P.append('<table><tr><th>Kamer</th><th style="width:48%">Onderwerp en wat je erbij zegt</th><th>Vragen</th></tr>' + tr + '</table>')
    P.append('<div class="cols"><div class="card"><h3>Als telefoons niet werken</h3><ul class="bul">'
             '<li><b>Eén telefoon valt uit:</b> het team kijkt mee op het scherm van een ander team. De les staat 2 tot 4 per scherm toe.</li>'
             '<li><b>Geen of trage wifi:</b> vraag teams om mobiele data. Loopt het inloggen op minuut 4 nog? Sla de klassikale start over.</li>'
             '<li><b>Het scherm van een team hangt:</b> laad de pagina opnieuw met dezelfde link en klascode. Het mentorscherm opnieuw openen met dezelfde link kan ook; binnen 3 uur staan dezelfde klascode en keuze er weer.</li>'
             '<li><b>Lukt het helemaal niet:</b> speel <i>Kamers op papier</i> (kamers-op-papier.pdf): pagina 1 tot en met 5 voor de teams, pagina 6 alleen voor jou. Loop rond, want op papier is er geen tip. Startcheck en eindcheck vallen weg.</li></ul></div>'
             '<div class="card"><h3>Hulp en doorverwijzen</h3><p>Dit zijn de hulpplekken die de les zelf noemt:</p><ul class="bul"><li>Inschrijven: je gemeente</li><li>Studiefinanciering: Mijn DUO</li><li>Toeslagen: de BelastingTelefoon</li><li>De studie en de bsa: je studieadviseur (en een studentendecaan bij zorgen)</li></ul>'
             '<p class="small" style="margin-top:4px">Over deze les of een fout gevonden: ' + MAIL + '.</p></div></div>')
    P.append('<div class="card stop"><h3>Let op</h3><ul class="bul">'
             '<li>Vraag niet naar eigen ervaringen of naar geld. Praat alleen over Sam en Lina. Sommige studenten hebben weinig geld, schulden of geen steun van thuis.</li>'
             '<li>Vertelt iemand toch iets over geldzorgen of problemen thuis? Zeg: dank dat je het zegt. Wijs na de les op de studieadviseur of de studentendecaan.</li>'
             '<li>Geen advies over een verzekeraar, een bank of een studiekeuze. Verwijs naar DUO, de Belastingdienst en de studieadviseur.</li>'
             '<li>Studenten uit het buitenland hebben andere stappen, zoals een eerste inschrijving en een BSN. Deze Nederlandse versie behandelt die niet; een Engelse versie is er nog niet. Verwijs naar de internationale pagina\'s van de opleiding.</li>'
             '<li>Na twee foute antwoorden gaan de antwoorden op slot: de les stuurt het team terug naar de tekst en geeft het goede antwoord pas na 8 seconden vrij. Zeg: goed lezen gaat sneller.</li></ul></div>')
    # page 3: answers (docent.pdf contains the key, so the mentor sheet follows the same rule)
    an = L['teacher']['answers']
    P.append('<div class="pb"></div>' + head('Antwoorden', 'Mentorblad, blad 3', '<b>Niet op het bord tonen en niet uitdelen.</b> Dezelfde antwoorden staan op het docentblad van de les.'))
    P.append('<table><tr>' + ''.join(f'<th>{e(h)}</th>' for h in an.get('head', ['Kamer', 'Vraag', 'Goed antwoord'])) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{b(c)}</td>' for c in r) + '</tr>' for r in an['rows']) + '</table>')
    if an.get('after'): P.append(f'<p class="small" style="margin-top:6px">{b(an["after"])}</p>')
    P.append(f'<div class="card sun"><h3>Slotcode</h3><div class="code">{CODE}</div><p class="small">Niet voorlezen en niet tonen. Teams schrijven de cijfers zelf op. Noem bij vragen over toeslagen de BelastingTelefoon, over studiefinanciering Mijn DUO en over de studie de studieadviseur.</p></div>')
    P.append(f'<div class="card"><h3>Snel klaar?</h3><p><b>Vraag:</b> {e(L["fast"]["q"])}</p><p><b>Antwoord:</b> {e(L["fast"]["a"])}</p></div>')
    names = ('Mentorvideo', 'Opbouwvideo', 'Groepsvideo')
    P.append(f'<div class="card"><h3>Reserve en uitlegvideo\'s</h3><ul class="bul"><li>Kamers op papier (pagina 6 niet uitdelen): <a href="{PAPERURL}">{PAPERURL}</a></li>' + ''.join(f'<li>{n}: <a href="{u}">{u}</a></li>' for n, u in zip(names, VIDEOS)) + '</ul></div>')
    P.append(foot('Nieuw en nog niet getest.'))
    return ''.join(P), 'A4', False

# ---------------------------------------------------------------- mentorkaart.pdf (A5, 2 sides)
def kaart():
    css = '<style>body{font-size:9.2pt;line-height:1.33}h1{font-size:16pt}.steps li{margin-bottom:4px}.pb{break-before:page}</style>'
    P = [css, head('Mentorkaart', 'Je eerste maand als student'),
         '<ol class="steps">'
         f'<li><b>Open het mentorscherm:</b> de les met <b>#docent</b> erachter ({e(MENTORURL)}).</li>'
         '<li><b>Start de les.</b> Delen met Escape 18? Twijfel je: kies Nee. Tik op Start de les en laat de klascode of QR-code zien (Projectiemodus). Teams van 3 of 4 (2 mag ook), een telefoon of laptop per team, teamnaam op het scorebord.</li>'
         '<li><b>Leg uit (minuut 2 tot 4).</b> Mensen, opleiding en de meeste bedragen zijn verzonnen, de regels zijn echt. Wie leest voor, wie tikt: wissel per kamer.</li>'
         '<li><b>Startcheck (minuut 4 tot 7).</b> Vier vragen per team, geen hints. Nog niet turven: teams zien nog niet wat goed is.</li>'
         '<li><b>Spelen (minuut 7 tot 29).</b> Wijs naar de regel, niet naar het antwoord. Scorebord bijhouden. <b>Minuut 29: stop.</b> Tik op <i>Stop de escape</i>. Alle teams op <i>We stoppen</i>, dan <i>Naar de eindcheck</i>. Slotcode niet voorlezen.</li>'
         '<li><b>Eindcheck, turven, nabespreken (minuut 29 tot 39).</b> Na de eindcheck: loop langs de teams en turf rij 1, 2 en 4 van <i>Voor</i> en <i>Na</i> op het eindscherm (2 minuten). Daarna 1 of 2 vragen per kamer, begin bij de lastigste. Minuut 39 tot 44: iedereen kiest een plan. Slotvraag: <i>Noem één ding dat je deze week regelt.</i></li></ol>',
         '<div class="pb"></div>', head('Achterkant', 'Mentorkaart'),
         '<div class="card"><h3>Vragen per kamer</h3><ul class="bul">'
         '<li><b>1 Kamer:</b> Waarom vraagt een oplichter vaak om vandaag nog te betalen?</li>'
         '<li><b>2 Zorg:</b> Wat kan er misgaan als je een nieuwe bijbaan niet doorgeeft?</li>'
         '<li><b>3 Geld:</b> Wat doe je als je aan het eind van de maand geld tekortkomt?</li>'
         '<li><b>4 Bsa:</b> Wat zou jou tegenhouden om naar een studieadviseur te gaan?</li></ul></div>'
         '<div class="card stop"><h3>Wat je niet doet</h3><ul class="bul"><li>Niet vragen naar eigen ervaringen of geld. Praat over Sam en Lina.</li><li>Geen advies over een verzekeraar, een bank of een studiekeuze.</li><li>De slotcode niet voorlezen of tonen.</li></ul></div>'
         '<div class="card"><h3>Hulp</h3><p>Inschrijven: je gemeente. Studiefinanciering: Mijn DUO. Toeslagen: de BelastingTelefoon. De studie en de bsa: je studieadviseur. Zorgen: de studentendecaan.</p></div>'
         '<div class="card"><h3>Telefoon werkt niet?</h3><p>Kijk mee bij een ander team, gebruik mobiele data, of laad de pagina opnieuw met dezelfde link. Lukt niets: speel Kamers op papier (kamers-op-papier.pdf, pagina 1 tot en met 5 voor de teams, pagina 6 alleen voor jou).</p></div>',
         foot()]
    return ''.join(P), 'A5', False

# ---------------------------------------------------------------- scorebord.pdf (A4 landscape)
def scorebord():
    rows = ''.join('<tr style="height:15mm"><td></td><td class="n">' + ' '.join(f'<span style="display:inline-block;width:9mm;height:9mm;border:1.3px solid #10262f;border-radius:50%;text-align:center;line-height:9mm;font-weight:700">{k}</span>' for k in range(1, 5)) + '</td><td class="n"><span class="box"></span>Ja &nbsp; <span class="box"></span>Nee</td></tr>' for _ in range(8))
    h = head('Scorebord', 'Je eerste maand als student', 'Groepsnummer: ............ &nbsp;&nbsp; Datum: ............ &nbsp;&nbsp; Alleen teamnamen, geen namen van studenten.')
    t = ('<table style="font-size:10.5pt"><tr><th style="width:38%">Teamnaam</th><th style="width:34%">Kamer bereikt (omcirkel de laatste)</th>'
         '<th>Slot open?</th></tr>' + rows + '</table>')
    n = f'<p class="small muted" style="margin-top:6px">Het slot opent met een code van vier cijfers, een cijfer per kamer. Het telt hoeveel vragen een team in één keer goed heeft, niet hoe snel het is; daarom staat er geen tijd op dit bord. De les stopt op minuut {STOP}.</p>'
    return h + t + n + foot(), 'A4 landscape', True

# ---------------------------------------------------------------- turflijst.pdf
def turflijst():
    A, B = L['check']['A'], L['check']['B']
    pick = [0, 1, 3]  # verhuizing, premie, studieadviseur (question 3, toeslag, and the control question are not tallied)
    topics = ['Verhuizing doorgeven (rij 1)', 'Vanaf wanneer eigen premie (rij 2)', 'Wanneer naar de studieadviseur (rij 4)']
    cell = '<td style="height:17mm"></td>'
    rows = ''.join(f'<tr><td><b>{i+1}. {t}</b><br><span class="small muted">Vorm A: {e(A[k]["prompt"])}<br>Vorm B: {e(B[k]["prompt"])}</span></td>{cell}{cell}</tr>' for i, (t, k) in enumerate(zip(topics, pick)))
    h = head('Turflijst', 'Start- en eindcheck', 'Een lijst per groep. Turf <b>na de eindcheck</b>. Tel <b>teams</b>, geen personen. Zet nergens een naam.')
    meta = '<table style="margin-bottom:8px"><tr><td style="width:34%">Groepsnummer: </td><td style="width:33%">Aantal teams: </td><td>Teams met slot open: </td></tr></table>'
    t = ('<table><tr><th>Vraag (tel het aantal teams dat het goed had)</th><th style="width:22%">Startcheck: aantal teams goed</th><th style="width:22%">Eindcheck: aantal teams goed</th></tr>' + rows + '</table>')
    note = ('<p class="small" style="margin-top:8px"><b>Zo turf je.</b> Bij de startcheck ziet een team nog niet wat goed is. Pas na de eindcheck staat op het eindscherm van elk team een blok <i>Voor</i> (startcheck) en een blok <i>Na</i> (eindcheck), '
            'elk met vier vragen in dezelfde volgorde en per vraag goed of fout. Loop langs de teams en turf rij 1, 2 en 4 van <i>Voor</i> in de kolom startcheck en van <i>Na</i> in de kolom eindcheck. '
            'Vorm A en vorm B hebben dezelfde onderwerpen in dezelfde volgorde, dus de vorm maakt niet uit. Rij 3 (zorgtoeslag) en de extra vraag turf je niet. Schrijf alleen aantallen op en geef de lijst af zoals met de organisatie is afgesproken.</p>')
    return h + meta + t + note + foot(), 'A4', False

# ---------------------------------------------------------------- organisatoren.pdf
def organisatoren():
    h = head('Je eerste maand als student', 'Voor organisatoren van een introductieweek', 'Een gratis les voor eerstejaars, geleid door een studentmentor.')
    body = f'''
<h2>Wat is het?</h2>
<p>Een spel van 45 minuten in teams van 3 of 4 (2 mag ook) op een telefoon of laptop, in de browser, zonder account. Teams lezen echte soorten teksten en lossen vier kamers op over een kamer en de gemeente, zorgverzekering en zorgtoeslag, DUO en een budget, en de bsa met de studieadviseur. Een start- en eindcheck laat zien wat de groep erbij heeft geleerd. De les is gratis.</p>
<div class="cols"><div>
<h2>Wat jullie nodig hebben</h2><ul class="bul"><li>Een ruimte per groep van ongeveer 15 studenten, voor 45 minuten.</li><li>Een scherm of beamer voor de mentor, als dat er is.</li><li>Per groep een studentmentor met een telefoon, en wifi of mobiele data voor de teams.</li><li>Printwerk: mentorblad, mentorkaart, scorebord en turflijst, een setje per groep.</li></ul></div>
<div><h2>Wat mentors krijgen</h2><ul class="bul"><li>Een mentorblad van 3 pagina\'s met voorbereiding, tijdplan, nabespreking en antwoorden. Dat is hun hoofdblad.</li><li>Een mentorkaart (A5) met de 6 stappen.</li><li>Een scorebord en een turflijst voor start- en eindcheck, per groep.</li><li>Geen docent nodig: de mentor leidt de les vanaf het mentorscherm.</li></ul></div></div>
<h2>Privacy in een regel</h2>
<p>Geen account en geen namen: de les bewaart alleen welke antwoorden een groep kiest, nooit wie het was, en alleen als de mentor Ja kiest. De mentor mag altijd Nee kiezen.</p>
<h2>Waar staat de les nu?</h2>
<p>De les is nieuw, nog niet getest en niet openbaar. Hij is bedoeld voor na de schoolpilot. Escape 18 biedt hem voor het eerst aan na het pilotrapport van 26 februari 2027. Tot dan is er geen aanbod en geen toezegging. De regels in de les zijn gecontroleerd op {CHECKED} (Rijksoverheid, DUO, Belastingdienst, Fraudehelpdesk) en worden vooraf opnieuw bekeken; de les is geldig tot {UNTIL}. De les is voor studenten die in Nederland gaan wonen en gaat niet in op een eerste inschrijving of BSN voor studenten uit het buitenland; een Engelse versie is er nog niet.</p>
<div class="card"><h3>Contact</h3><p>Olivier Runge, Escape 18: <b>{MAIL}</b>. Vragen, een proefgroep of een fout gevonden? Stuur een bericht.</p></div>
'''
    f = f'<div class="foot"><span>Educatief materiaal, geen financieel of juridisch advies. Met steun van het RSM Hummingbird Fund.</span><span><b>{URL}</b> · {MAIL}</span></div>'
    return h + body + f, 'A4', False

def papier():
    return studentstart_papier.papier(L, 'nl', dict(head=head, foot=foot, code=CODE))

DOCS = {'mentor.pdf': mentor, 'mentorkaart.pdf': kaart, 'scorebord.pdf': scorebord, 'turflijst.pdf': turflijst, 'organisatoren.pdf': organisatoren, 'kamers-op-papier.pdf': papier}

def main(outdir):
    os.makedirs(outdir, exist_ok=True)
    with sync_playwright() as p:
        br = p.chromium.launch(); pg = br.new_page(); pg.emulate_media(media='print')
        for name, fn in DOCS.items():
            body, size, land = fn()
            doc = f'<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>{name}</title><style>{CSS}</style></head><body>{body}</body></html>'
            assert not re.search('[–—]', doc), name  # no em or en dashes
            pg.set_content(doc, wait_until='load'); pg.evaluate('document.fonts.ready')
            pg.pdf(path=os.path.join(outdir, name), format='A5' if size == 'A5' else 'A4', landscape=land, print_background=True, tagged=True, outline=True,
                   margin={'top': '11mm' if size == 'A5' else '13mm', 'bottom': '15mm', 'left': '10mm' if size == 'A5' else '15mm', 'right': '10mm' if size == 'A5' else '15mm'})
            if name == 'kamers-op-papier.pdf': studentstart_papier.check_pages(os.path.join(outdir, name), L, 'nl')
            print(os.path.join(outdir, name))
        br.close()

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else f'{REPO}/studentstart')
