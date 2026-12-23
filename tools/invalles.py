#!/usr/bin/env python3
"""Invalles: two cover-lesson sheets (front: instructions, back: exit slips) for the lesson Kopen onder druk.
Usage, from the repo root: python3 tools/invalles.py   (writes tools/invalles-*.html and docenten/invalles/*.pdf)
Facts about the lesson come from kopen-onder-druk/docent.pdf and the lesson screens (checked 23 December 2026)."""
import os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
URL = 'ollie0409.github.io/escape18/kopen-onder-druk/'

def font(fam, weight, f):
    return "@font-face{font-family:'%s';font-weight:%s;src:url(../assets/fonts/%s) format('woff2')}" % (fam, weight, f)

CSS = ''.join([
    font('Archivo', '100 900', 'Archivo-100_900-normal-0.woff2'),
    font('Atkinson Hyperlegible', '400', 'AtkinsonHyperlegible-400-normal-1.woff2'),
    font('Atkinson Hyperlegible', '700', 'AtkinsonHyperlegible-700-normal-2.woff2'),
]) + """
@page{size:A4;margin:9mm 11mm 10mm}
*{box-sizing:border-box}
body{margin:0;font:9.2pt/1.28 'Atkinson Hyperlegible',Arial,sans-serif;color:#10262f}
h1{font:750 21pt/1.05 Archivo,Arial,sans-serif;margin:1px 0 2px}
h2{margin:8px 0 3px;font:750 9.4pt Archivo,Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#036b66}
p{margin:2px 0}
.top{display:flex;gap:10px;border-bottom:2.5px solid #036b66;padding-bottom:5px}
.badge{flex:none;width:34px;height:34px;margin-top:3px;border-radius:8px;background:#f2b43c;color:#2a1d00;font:750 15pt/34px Archivo,Arial,sans-serif;text-align:center}
.eyebrow{font:700 7.6pt Archivo,Arial,sans-serif;letter-spacing:.11em;text-transform:uppercase;color:#036b66}
.board{display:flex;gap:10px;align-items:center;margin-top:7px;border:2px solid #10262f;border-radius:9px;padding:6px 10px}
.board .t{flex:1}
.board .url{font:750 15.5pt/1.25 Archivo,Arial,sans-serif}
.board .l{font-size:11pt}
.board img{width:25mm;height:25mm}
.board figure{margin:0;text-align:center;font-size:7pt;line-height:1.1}
.step{display:flex;gap:9px;margin-top:5px}
.n{flex:none;width:24px;height:24px;border-radius:50%;background:#036b66;color:#fff;font:750 12pt/24px Archivo,Arial,sans-serif;text-align:center}
.step b.h{font:750 10.6pt Archivo,Arial,sans-serif}
.say{color:#024b47;font-weight:700}
table{width:100%;border-collapse:collapse}
td{vertical-align:top;border-bottom:1px solid #c9d6d3;padding:2.4px 7px 2.4px 0;font-size:8.7pt}
td:first-child{font-weight:700;width:25%}
.note{margin-top:6px;border:1.3px solid #f2b43c;background:#fdf1d8;border-radius:7px;padding:5px 9px;font-size:8.7pt}
.foot{margin-top:5px;font-size:7.4pt;color:#33474e}
.back{break-before:page}
.back .intro{font-size:9pt;border-bottom:2px solid #036b66;padding-bottom:4px}
.slips{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:84mm}
.slip{border-right:1px dashed #66797f;border-bottom:1px dashed #66797f;padding:5mm 5mm 3mm}
.slip:nth-child(2n){border-right:0}
.slip h3{margin:0;font:750 13pt Archivo,Arial,sans-serif}
.slip small{display:block;color:#33474e;font-size:8pt}
.slip p{margin-top:4mm;font-weight:700;font-size:9.4pt}
.slip i{display:block;border-bottom:1px solid #66797f;height:8mm}
"""

def head(kind, need):
    return """<div class="top"><div class="badge">18</div><div>
<div class="eyebrow">Escape 18 · Invalles · %s</div>
<h1>Kopen onder druk</h1>
<div>Een escapeles van 45 minuten over reclame, afteltimers, groepsdruk en later betalen. Voor havo 4 en 5, vwo en mbo niveau 2 tot en met 4. <b>Niets voorbereiden. %s</b></div></div></div>""" % (kind, need)

def step(n, title, body):
    return '<div class="step"><div class="n">%d</div><div><b class="h">%s</b>%s</div></div>' % (n, title, body)

def table(rows):
    return '<table>' + ''.join('<tr><td>%s</td><td>%s</td></tr>' % r for r in rows) + '</table>'

TALK = ('Praat met de klas over twee vragen: <span class="say">"Welke druk herken je het meest: reclame, een timer, vrienden of later betalen?"</span> '
        'en <span class="say">"Wat helpt jou om zelf te kiezen?"</span> Vraag niet naar geld thuis.')

NOTE = """<div class="note"><b>Let op.</b> Sommige leerlingen hebben thuis weinig geld of schulden. Praat alleen over de mensen in de les. Vertelt een leerling toch iets? Zeg: "Dank dat je het zegt, we praten er straks apart over." Verwijs naar de mentor, de zorgcoördinator of Geldfit (geldfit.nl, 0800-8115).</div>"""

FOOT = """<div class="foot">Nieuwe, gratis les uit een studentenproject (Olivier Runge, Erasmus Universiteit Rotterdam). Geen accounts, leerlingen typen geen namen. Lesinhoud gecontroleerd op 4 december 2026, geldig tot en met 31 augustus 2027. Fout gevonden of iets onduidelijk? olivierrunge@gmail.com</div>"""

NOISE = ('Te veel lawaai', 'Tel hardop af van 3 en zeg: "Alleen je buur hoeft je te horen."')
MONEY_Q = ('Vraag over "extra vraag"', 'Het eindscherm zegt dat de docent het antwoord later vertelt. Die vraag hoort niet bij de les. U hoeft niets uit te leggen.')
DONE = ('Snel klaar', 'Laat ze de vraag "Snel klaar?" op het eindscherm doen. Goed is ongeveer: een code met haar naam betekent vaak dat ze eraan verdient, dus moet er bij staan dat het reclame is. Daarna een ander tweetal helpen, zonder antwoorden te zeggen.')

def laptops():
    return (head('Met laptops', 'Niets printen, geen docentenscherm openen.') +
    '<p><b>Nodig:</b> 1 laptop of Chromebook per tweetal, internet, pen en een blaadje, een klok.</p>'
    '<h2>Schrijf dit op het bord</h2><div class="board"><div class="t"><div class="url">%s</div>' % URL +
    '<div class="l">Klascode: <b>leeg laten</b> · Met z\'n tweeën op 1 laptop</div><div class="l">We stoppen om <b>____ : ____</b> (begintijd plus 29 minuten)</div></div>'
    '<figure><img src="invalles-qr.svg" alt="QR-code naar de les"><figcaption>alleen voor telefoons</figcaption></figure></div>'
    '<h2>Drie stappen</h2>' +
    step(1, 'Starten (minuut 0 tot 5)', '<p>Laptops open, tweetallen. Zeg: <span class="say">"Typ dit adres, laat Klascode leeg en tik op Start. De mensen en bedragen zijn verzonnen, de regels zijn echt."</span></p>') +
    step(2, 'Spelen (minuut 5 tot 29)', '<p>U loopt rond. Zeg niet het antwoord, wijs naar het blok <b>Regels</b> op het scherm. Rond minuut 10 hoort ieder tweetal in kamer 1 te zijn. Komt u iemand tegen die nog niet begonnen is: help met het adres.</p>') +
    step(3, 'Stoppen en afsluiten (minuut 29 tot 45)', '<p>Op de afgesproken tijd, ook als ze niet klaar zijn: <span class="say">"Tik onderaan op We stoppen, dan Ja, we stoppen, dan Naar de eindcheck."</span> Daarna maken ze de eindcheck en kiezen ze onderaan een plan (printen hoeft niet). Staat er "Vul je strookje in"? Dat is de exit slip. ' 'Rond minuut 37: ' + TALK + ' Minuut 43: exit slip (achterkant), laptops dicht.</p>') +
    '<p>Korter lesuur van 40 minuten? Stop op minuut 25 en praat korter.</p>'
    '<h2>Wat de leerlingen doen</h2><p>Eerst 5 vragen zonder goed of fout (gokken mag; vraag 5 gaat over iets anders, dat hoort zo). Dan 4 kamers: een berichtje, webshop, groepsapp en betaalapp lezen en vragen beantwoorden. Elke kamer geeft een cijfer om <b>op te schrijven</b>. Met de 4 cijfers in volgorde gaat het slot open. Eén leest voor, één klikt, per kamer wisselen.</p>'
    '<h2>Als iets niet gaat</h2>' + table([
        ('Geen internet', 'Wie de les open heeft speelt door: <b>niet verversen</b>. Komt niemand erin? ' + 'Schrijf op het bord: "Een influencer deelt een kortingscode met haar naam. Reclame?" (ja, dat moet ze erbij zetten) en "Een webshop zegt: nog 10 minuten. Wat doe je?" (niet haasten, een dag wachten). Stel daarna de twee vragen uit stap 3.'),
        ('Te weinig laptops', '3 of 4 leerlingen per laptop. Telefoons alleen als de school dat toestaat. Of speel met de hele klas op het bord: open het adres daar, tweetallen steken 1 tot 4 vingers op (1 = bovenste antwoord), u klikt wat de meesten kiezen.'),
        ('Adres werkt niet', 'Controleer de streepjes. Lukt het niet, laat het tweetal aanschuiven.'),
        ('"Je was al bezig"', 'Van een andere klas: <b>Opnieuw beginnen</b>. Van henzelf: <b>Verder waar je was</b>.'),
        ('"Het zit vast"', 'Knop <b>Hint</b>. Na twee fouten: <b>Toon waar het staat</b>, lezen, 8 seconden wachten. Dat is geen storing. Reageert <b>Klaar</b> niet? Dan is een vraag nog leeg.'),
        ('Per ongeluk gestopt', 'Tik op <b>Terug naar de escape</b>.'),
        ('Slot gaat niet open', 'Typ de vier cijfers van het blaadje in de volgorde van de kamers: eerst kamer 1.'),
        NOISE, DONE, MONEY_Q]) + NOTE + FOOT)

def bord():
    return (head('Alleen het bord', 'Geen laptops nodig.') +
    '<p><b>Nodig:</b> 1 computer met internet aan het digibord of de beamer, pen en een blaadje, een klok.</p>'
    '<h2>Open dit op de computer aan het bord</h2><div class="board"><div class="t"><div class="url">%s</div>' % URL +
    '<div class="l">Vak Klascode <b>leeg laten</b>, tik op <b>Start</b>. Tekst te klein? Ctrl en + tegelijk.</div><div class="l">We stoppen om <b>____ : ____</b> (begintijd plus 29 minuten)</div></div></div>'
    '<h2>Drie stappen</h2>' +
    step(1, 'Starten (minuut 0 tot 5)', '<p>Maak tweetallen met een blaadje. Zeg: <span class="say">"We spelen dit samen. De mensen en bedragen zijn verzonnen, de regels zijn echt. Bij elke vraag overlegt ieder tweetal en steekt daarna 1 tot 4 vingers op: 1 is het bovenste antwoord."</span></p>') +
    step(2, 'Samen spelen (minuut 5 tot 29)', '<p>Een leerling leest voor, per kamer een andere. Geef 30 seconden overleg, tel "3, 2, 1, vingers". Klik wat de meesten kiezen. Moet er een getal in of mogen er meer antwoorden? Vraag het een paar tweetallen. Eerst komen 5 vragen zonder goed of fout (vraag 5 gaat over iets anders, dat hoort zo). Dan 4 kamers met elk een cijfer: <b>iedereen schrijft het op</b>. Met de 4 cijfers gaat het slot open: laat een tweetal de code noemen.</p>') +
    step(3, 'Stoppen en afsluiten (minuut 29 tot 45)', '<p>Niet klaar op de afgesproken tijd? Tik onderaan op <b>We stoppen</b>, <b>Ja, we stoppen</b>, <b>Naar de eindcheck</b>. Doe de eindcheck weer met vingers en kies samen een plan. Rond minuut 37: ' + TALK + ' Minuut 43: exit slip (achterkant).</p>') +
    '<p>Korter lesuur van 40 minuten? Stop op minuut 25 en praat korter.</p>'
    '<h2>Als iets niet gaat</h2>' + table([
        ('Internet valt weg', 'Staat de les al open, speel door en <b>ververs niet</b>.'),
        ('Helemaal geen internet', 'Schrijf op het bord: "Een influencer deelt een kortingscode met haar naam. Is dat reclame?" (ja, dat moet ze erbij zetten). "Een webshop zegt: nog 10 minuten. Wat doe je?" (niet haasten, een dag wachten). "Je vrienden kopen nieuwe schoenen, jij hebt te weinig geld. Wat zeg je?" (nee zeggen mag, stel iets anders voor). Tweetallen 3 minuten per vraag, dan bespreken.'),
        ('Antwoord fout', 'Lees de tip voor en stem opnieuw. Na twee fouten: <b>Toon waar het staat</b>, voorlezen, 8 seconden wachten.'),
        ('"Je was al bezig"', 'Kies <b>Opnieuw beginnen</b>.'),
        NOISE,
        ('Tijd over', 'Stel de vraag "Snel klaar?" van het eindscherm: waarom moet een influencer met een eigen kortingscode zeggen dat het reclame is? (Ze verdient er vaak aan.)'),
        MONEY_Q]) +
    '<h2>Liever op papier? Alleen als u vóór de les nog kunt printen</h2><p>Open <b>%s#docent</b>. Print <b>Kamers op papier (leerlingen)</b>, ongeveer 10 bladzijden per tweetal, en <b>Antwoorden (docent)</b> één keer. Op papier is er geen tip bij een fout antwoord.</p>' % URL
    + NOTE + FOOT)

def slips():
    one = """<div class="slip"><h3>Exit slip · Mijn keuze</h3><small>Dit is van jou. Niet inleveren, geen naam nodig.</small>
<p>Een soort druk die ik laatst zag (reclame, timer, vrienden of later betalen):</p><i></i>
<p>De vraag die mij het meest helpt voor ik iets koop:</p><i></i>
<p>Zo zeg ik nee tegen vrienden, zonder gedoe:</p><i></i><i></i></div>"""
    return ('<div class="back"><div class="intro"><b>Voor de invaller:</b> knip in zes. Niet genoeg of geen printer? Zet de drie regels van een slip op het bord, ze schrijven op hun blaadje.</div>'
            '<div class="slips">%s</div></div>' % (one * 6))

for name, fn, title in (('met-laptops', laptops, 'met laptops'), ('alleen-bord', bord, 'alleen het bord')):
    src = os.path.join(ROOT, 'tools', 'invalles-%s.html' % name)
    with open(src, 'w', encoding='utf-8') as f:
        f.write('<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="robots" content="noindex">'
                '<title>Invalles Kopen onder druk, %s</title><style>%s</style></head><body>\n%s\n%s\n</body></html>\n' % (title, CSS, fn(), slips()))
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'html2pdf.py'), src, os.path.join(ROOT, 'docenten', 'invalles', 'invalles-%s.pdf' % name)], check=True)
