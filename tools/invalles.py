#!/usr/bin/env python3
"""Invalles: two cover-lesson sheets (front: what to do, back: the rest and what to write on the board) for the lesson Kopen onder druk.
Usage, from the repo root: python3 tools/invalles.py   (writes tools/invalles-*.html and docenten/invalles/*.pdf)
Facts about the lesson come from kopen-onder-druk/docent.pdf and the lesson screens (checked 23 December 2026)."""
import os, subprocess, sys
import csp

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
URL = 'ollie0409.github.io/escape18/kopen-onder-druk/'

def font(fam, weight, f):
    return "@font-face{font-family:'%s';font-weight:%s;src:url(../assets/fonts/%s) format('woff2')}" % (fam, weight, f)

CSS = ''.join([
    font('Archivo', '100 900', 'Archivo-100_900-normal-0.woff2'),
    font('Atkinson Hyperlegible', '400', 'AtkinsonHyperlegible-400-normal-1.woff2'),
    font('Atkinson Hyperlegible', '700', 'AtkinsonHyperlegible-700-normal-2.woff2'),
]) + """
@page{size:A4;margin:10mm 12mm 11mm}
*{box-sizing:border-box}
body{margin:0;font:12pt/1.34 'Atkinson Hyperlegible',Arial,sans-serif;color:#10262f}
h1{font:750 25pt/1.05 Archivo,Arial,sans-serif;margin:1px 0 2px}
h2{margin:11px 0 4px;font:750 11.5pt Archivo,Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#036b66}
p{margin:3px 0}
.top{display:flex;gap:11px;border-bottom:2.5px solid #036b66;padding-bottom:6px}
.badge{flex:none;width:38px;height:38px;margin-top:5px;border-radius:9px;background:#f2b43c;color:#2a1d00;font:750 17pt/38px Archivo,Arial,sans-serif;text-align:center}
.eyebrow{font:700 11pt Archivo,Arial,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:#036b66}
.board{display:flex;gap:10px;align-items:center;border:2.5px solid #10262f;border-radius:10px;padding:9px 12px}
.board .t{flex:1}
.board .url{font:750 22pt/1.2 Archivo,Arial,sans-serif;margin-bottom:3px}
.board .l{font-size:13.5pt}
.board img{width:25mm;height:25mm}
.board figure{margin:0;text-align:center;font-size:11pt;line-height:1.1}
.url span{white-space:nowrap}
.step{display:flex;gap:10px;margin-top:9px;font-size:13pt}
.n{flex:none;width:28px;height:28px;border-radius:50%;background:#036b66;color:#fff;font:750 14pt/28px Archivo,Arial,sans-serif;text-align:center}
.step b.h{font:750 14pt Archivo,Arial,sans-serif}
.say{color:#024b47;font-weight:700}
table{width:100%;border-collapse:collapse}
td{vertical-align:top;border-bottom:1px solid #c9d6d3;padding:4px 8px 4px 0}
td:first-child{font-weight:700;width:27%}
.note{margin-top:10px;border:1.5px solid #f2b43c;background:#fdf1d8;border-radius:8px;padding:7px 11px}
.write{margin-top:11px;border:2.5px solid #036b66;border-radius:10px;padding:8px 12px}
.write h2{margin:0 0 4px}
.write ol{margin:3px 0;padding-left:20px;font-weight:700;font-size:13pt}
.foot{margin-top:10px;color:#33474e}
.back{break-before:page}
.leave{font-weight:700;border-bottom:2.5px solid #036b66;padding-bottom:6px}
"""

def head(kind, who):
    return """<div class="top"><div class="badge">18</div><div>
<div class="eyebrow">Invalles · %s</div>
<h1>Kopen onder druk</h1>
<div>%s</div></div></div>""" % (kind, who)

WHO = 'Escapeles, 45 minuten. Havo 4 en 5, vwo, mbo niveau 2 tot en met 4.'

def step(n, title, body, say):
    return ('<div class="step"><div class="n">%d</div><div><b class="h">%s</b><p>%s</p><p class="say">%s</p></div></div>'
            % (n, title, body, say))

def table(rows):
    return '<table>' + ''.join('<tr><td>%s</td><td>%s</td></tr>' % r for r in rows) + '</table>'

def address(lines, qr=False):
    fig = '<figure><img src="invalles-qr.svg" alt="QR-code naar de les"><figcaption>voor telefoons</figcaption></figure>' if qr else ''
    return ('<div class="board"><div class="t"><div class="url"><span>ollie0409.github.io</span><wbr><span>/escape18/kopen-onder-druk/</span></div>'
            + ''.join('<div class="l">%s</div>' % x for x in lines) + '</div>' + fig + '</div>')

STOP_AT = 'We stoppen om <b>____ : ____</b> (begintijd plus 29 minuten)'

NOTE = """<div class="note"><b>Let op.</b> Sommige leerlingen hebben thuis weinig geld of schulden. Praat alleen over de mensen in de les. Vertelt een leerling toch iets? Zeg: "Dank dat je het zegt, we praten er straks apart over." Verwijs naar de mentor, de zorgcoördinator of Geldfit (geldfit.nl, 0800-8115).</div>"""

TALK = ('<h2>Rond minuut 37: twee vragen aan de klas</h2>'
        '<p class="say">"Welke druk herken je het meest: reclame, een timer, vrienden of later betalen?"<br>"Wat helpt jou om zelf te kiezen?"</p>'
        '<p>Vraag niet naar geld thuis. Lesuur van 40 minuten? Stop op minuut 25 en praat korter.</p>')

WRITE = """<div class="write"><h2>Schrijf dit in minuut 43 op het bord</h2>
<ol><li>Een soort druk die ik laatst zag (reclame, timer, vrienden of later betalen):</li>
<li>De vraag die mij het meest helpt voor ik iets koop:</li>
<li>Zo zeg ik nee tegen vrienden, zonder gedoe:</li></ol>
<p>Leerlingen schrijven op hun eigen papier en houden het. Niet inleveren. Zegt het scherm "Vul je strookje in"? Dit is het.</p></div>"""

FOOT = """<p class="foot">Nieuwe, gratis les uit een studentenproject (Olivier Runge, Erasmus Universiteit Rotterdam). Geen accounts, leerlingen typen geen namen. Lesinhoud gecontroleerd op 4 december 2026, geldig tot en met 31 augustus 2027. Fout gevonden of iets onduidelijk? olivierrunge@gmail.com</p>"""

NOISE = ('Te veel lawaai', 'Tel hardop af van 3. Zeg: "Alleen je buur hoeft je te horen."')
EXTRA = ('Vraag over "extra vraag"', 'Het eindscherm zegt dat de docent het antwoord later vertelt. Die vraag hoort niet bij de les. U hoeft niets uit te leggen.')

def two_questions(three=False):
    q = ('<p>"Een influencer deelt een kortingscode met haar naam. Is dat reclame?" (Ja, dat moet ze erbij zetten.)<br>'
         '"Een webshop zegt: nog 10 minuten. Wat doe je?" (Niet haasten, een dag wachten.)')
    if three:
        q += '<br>"Je vrienden kopen nieuwe schoenen, jij hebt te weinig geld. Wat zeg je?" (Nee zeggen mag, stel iets anders voor.)'
    return '<h2>Geen internet: zet dit op het bord</h2>' + q + '</p>'

def laptops():
    front = (head('Met laptops', WHO) +
    '<p><b>Nodig:</b> 1 laptop per tweetal, internet, pen en papier, een klok.</p>'
    '<h2>Schrijf dit op het bord</h2>' +
    address(["Klascode: <b>leeg laten</b> · 2 leerlingen op 1 laptop", STOP_AT], qr=True) +
    '<h2>Drie stappen</h2>' +
    step(1, 'Starten (minuut 0 tot 5)', 'Niets printen, geen docentenscherm. Laptops open, tweetallen.',
         '"Typ dit adres, laat Klascode leeg en tik op Start. De mensen en bedragen zijn verzonnen, de regels zijn echt."') +
    step(2, 'Spelen (minuut 5 tot 29)', 'Loop rond en zeg geen antwoorden. Wijs naar <b>Regels</b> op het scherm.',
         '"Schrijf na elke kamer jullie cijfer op."') +
    step(3, 'Stoppen (minuut 29 tot 45)', 'Stop ook wie niet klaar is. Daarna volgen eindcheck, plan en de achterkant.',
         '"Tik onderaan op We stoppen, dan Ja, we stoppen, dan Naar de eindcheck."') +
    '<h2>Als iets niet gaat</h2>' + table([
        ('Geen internet', 'Les al open: speel door, <b>niet verversen</b>. Anders: de vragen achterop.'),
        ('Te weinig laptops', '3 of 4 per laptop, of samen op het bord: vingers 1 tot 4 (1 = bovenste antwoord). Telefoon alleen als de school dat toestaat.'),
        ('"Het zit vast"', 'Knop <b>Hint</b>. Na twee fouten: <b>Toon waar het staat</b>, lezen, 8 seconden wachten.'),
        ('Per ongeluk gestopt', 'Tik op <b>Terug naar de escape</b>.')]) + NOTE)
    back = ('<p class="leave">Leg dit blad bij uw invalmap. Werkt het? Geef het door aan een collega.</p>' + WRITE + TALK +
    '<h2>Wat de leerlingen doen</h2><p>Eerst 5 vragen zonder goed of fout (gokken mag; vraag 5 gaat over iets anders, dat hoort zo). Dan 4 kamers: een berichtje, webshop, groepsapp en betaalapp. Elke kamer geeft een cijfer. Met de 4 cijfers gaat het slot open. Eén leest voor, één klikt, per kamer wisselen. Rond minuut 10 zit ieder tweetal in kamer 1. Het plan op het eind hoeft niet geprint.</p>'
    '<h2>Ook handig</h2>' + table([
        ('Snel klaar', 'Vraag "Snel klaar?" op het eindscherm. Goed is ongeveer: een code met haar naam betekent vaak dat ze eraan verdient, dus moet er staan dat het reclame is. Daarna helpen, zonder antwoorden te zeggen.'),
        ('Adres werkt niet', 'Controleer de streepjes. Lukt het niet: aanschuiven.'),
        ('"Je was al bezig"', 'Andere klas: <b>Opnieuw beginnen</b>. Zijzelf: <b>Verder waar je was</b>.'),
        ('Klaar doet niets', 'Een vraag is nog leeg.'),
        ('Slot gaat niet open', 'Cijfers in de volgorde van de kamers, eerst kamer 1.'),
        NOISE, EXTRA]) + two_questions() + FOOT)
    return front, back

def bord():
    front = (head('Alleen het bord', WHO) +
    '<p><b>Nodig:</b> computer met internet aan het digibord, pen en papier, een klok.</p>'
    '<h2>Open dit op de computer aan het bord</h2>' +
    address(['Klascode <b>leeg laten</b>, tik op <b>Start</b>. Te klein? Ctrl en +.', STOP_AT]) +
    '<h2>Drie stappen</h2>' +
    step(1, 'Starten (minuut 0 tot 5)', 'Niets printen, geen laptops nodig. Maak tweetallen met een blaadje.',
         '"We spelen samen. Overleg per vraag en steek dan 1 tot 4 vingers op: 1 is het bovenste antwoord."') +
    step(2, 'Samen spelen (minuut 5 tot 29)', 'Laat per kamer een andere leerling voorlezen. Klik wat de meesten kiezen.',
         '"30 seconden overleg. 3, 2, 1, vingers!"') +
    step(3, 'Stoppen (minuut 29 tot 45)', 'Niet klaar? Tik op <b>We stoppen</b>, <b>Ja, we stoppen</b>, <b>Naar de eindcheck</b>; daarna de achterkant.',
         '"We doen de eindcheck weer met vingers."') +
    '<h2>Als iets niet gaat</h2>' + table([
        ('Geen internet', 'Les al open: speel door, <b>niet verversen</b>. Anders: de vragen achterop.'),
        ('Antwoord fout', 'Lees de tip voor, stem opnieuw. Na twee fouten: <b>Toon waar het staat</b>, voorlezen, 8 seconden wachten.'),
        ('"Je was al bezig"', 'Kies <b>Opnieuw beginnen</b>.'),
        ('Tijd over', 'Vraag: waarom moet een influencer met een eigen kortingscode zeggen dat het reclame is? (Ze verdient er vaak aan.)')]) + NOTE)
    back = (WRITE + TALK +
    '<h2>Wat de leerlingen doen</h2><p>Eerst 5 vragen zonder goed of fout (vraag 5 gaat over iets anders, dat hoort zo). Dan 4 kamers. Iedereen schrijft het cijfer van elke kamer op; met de 4 cijfers gaat het slot open. Moet er een getal in of mogen er meer antwoorden? Vraag het een paar tweetallen. Kies aan het eind samen een plan.</p>'
    '<h2>Ook handig</h2>' + table([NOISE, EXTRA]) + two_questions(three=True) +
    '<h2>Op papier (alleen als u vooraf kunt printen)</h2><p>Open het adres met <b>#docent</b> erachter. Print <b>Kamers op papier (leerlingen)</b>, ongeveer 10 bladzijden per tweetal, en <b>Antwoorden (docent)</b> één keer. Op papier is er geen tip bij een fout.</p>' + FOOT)
    return front, back

for name, fn, title in (('met-laptops', laptops, 'met laptops'), ('alleen-bord', bord, 'alleen het bord')):
    src = os.path.join(ROOT, 'tools', 'invalles-%s.html' % name)
    with open(src, 'w', encoding='utf-8') as f:
        f.write('<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="%s"><meta name="robots" content="noindex">'
                '<title>Invalles Kopen onder druk, %s</title><style>%s</style></head><body>\n%s\n<div class="back">%s</div>\n</body></html>\n' % ((csp.DEFAULT_POLICY, title, CSS) + fn()))
    csp.write(src)  # sha256 of the inline style, same as the other pages in tools/
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'html2pdf.py'), src, os.path.join(ROOT, 'docenten', 'invalles', 'invalles-%s.pdf' % name)], check=True)
