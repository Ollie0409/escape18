#!/usr/bin/env python3
"""Maakt de docent-A4 van 'Gok, kijk, doe' (Route 18 cyclusversie, concept): route-18-cycli/docent-a4.html (één A4, voorkant).
De pdf maakt test/a4-pdf.mjs (Chrome, page.pdf). Tijden uit route-18-cycli/bord-data.js (maak_bord.py), stellingen uit de lesdata.

  python3 maak_a4.py
"""
import os, json, re, html
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
e = html.escape
MAX = 642  # words on the A4 of version 1.1: a new moment in the lesson may not make it longer


def main():
    js = open(os.path.join(REPO, 'route-18-cycli', 'bord-data.js'), encoding='utf-8').read()
    D = json.loads(js[js.index('{'):js.rindex('}') + 1].replace('\\u003c', '<'))
    at = {k: s for k, s, x in D['plan']}; mm = lambda s: f'{s // 60}:{s % 60:02d}'
    rows = [
        (at['intro'], 'Kai is net 18', 'Laptops dicht. De klas steekt 1 of 2 vingers op. <b>Typ wat het grootste deel kiest</b>, of niets.'),
        (at['login'], 'Inloggen', 'Scan de <b>QR-code op het bord</b> of typ de klascode. Links tikt, rechts vraagt: waarom?'),
        (at['startcheck'], 'Startcheck', 'Spatie. Op de laptop, geen hulp.'),
        (at['brief1'], 'Briefing 1', 'De klas <b>roept een bod</b>. Spatie: het prijskaartje. Lees dan elke zin voor, met spatie ertussen. Bij <b>Vingers op</b>: 1 of 2.'),
        (at['mis1'], 'Missie 1', 'Tweetallen typen de <b>startcode</b> van het bord. Loop rond. Eerder stoppen: <b>twee keer spatie</b>.'),
        (at['reveal2'], 'Slot 1 open', '<b>Tel de handen en typ het getal, of sla over</b> (spatie). Zo ook bij slot 2, 3 en 4.'),
        (at['brief2'], f"Briefing 2, missie 2 om {mm(at['mis2'])}", f"Om {mm(at['reveal3'])} een nepmail: de klas roept wat er niet klopt."),
        (at['brief3'], 'Briefing 3 en 4', f"Net zo. Missie 3 om {mm(at['mis3'])}, briefing 4 om {mm(at['brief4'])}, missie 4 om {mm(at['mis4'])}."),
        (at['kast'], 'Archiefkast', 'Lees de code niet voor. Vanaf hier gaat het bord vanzelf.'),
        (at['eindcheck'], 'Eindcheck, eindbaas', 'Geen hulp.'),
        (at['klasronde'], 'Klasronde', 'Zeg: <i>vinger boven de knop</i>. Spatie: 3, 2, 1, <b>NU</b>. Na vijf berichten: typ het aantal handen. Spatie: allemaal één klap.'),
        (at['eindscherm'], 'Feedback', 'Zeg: <i>tik nu op Verstuur</i>.'),
        (at['nabespreken'], 'Nabespreken', 'Twee stellingen, allebei fout. Overleg, spatie: vingers, spatie: antwoord.'),
        (at['strook'], 'Van Kai naar jou', 'Iedereen één echte stap: laptop, <b>eigen telefoon</b> (QR-code) of strookje. Halverwege zegt het bord: wissel.'),
        (at['laatzien'], 'Laat zien', 'Staat er een dag op? Typ de handen, spatie, het aantal leerlingen. Schrijf op: ...... van ......'),
        (at['einde'], 'Einde', 'Het bord sluit de les.'),
    ]
    li = lambda xs, kort=False: ''.join(f"<li><b>{e(s)}</b> {e(a.split('.')[0] + '.' if kort else a)}</li>" for s, a, y in xs)
    page = f'''<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>Docent-A4 · Route 18 · Gok, kijk, doe</title><link rel="stylesheet" href="docent-a4.css"></head><body>
<header><h1>Gok, kijk, doe: 45 minuten</h1>
<p>Route 18, versie 1.2. Vier keer uitleg op het bord, dan een missie op de laptop. U drukt op <b>spatie</b>. Onderaan het bord staat steeds wat u doet.</p></header>
<section class="prep"><h2>Klaarzetten: minder dan 10 minuten</h2><ul class="tick">
<li>Lees deze A4 (3 minuten).</li>
<li>Print per leerling één strookje <i>Mijn volgende stap</i> (pilotpakket/route-18-strookje.pdf, 4 per A4). Leg ze bij de laptops.</li>
<li>Open op de computer van het digibord <b>{e(D['url'])}#docent</b>. Kies Ja of Nee bij delen. Tik pas in de klas op Start de les: u krijgt de <b>klascode</b>.</li>
<li>Tik op <b>Open het klasbord</b>. Controleer de klascode.</li>
<li>Druk op <b>Test geluid</b>. Zet het <b>aantal tweetallen</b> en de <b>minuten tot de bel</b> goed. Tik op Start de les op het bord.</li></ul></section>
<section><h2>Minuut voor minuut</h2><table><tbody>{''.join(f'<tr><th>{mm(s)}</th><td><b>{e(t)}.</b> {x}</td></tr>' for s, t, x in rows)}</tbody></table></section>
<section><h2>Toetsen</h2><p><b>Spatie</b> volgende · <b>pijl omhoog</b> stap terug · <b>pijl rechts/links</b> fase vooruit/terug · <b>P</b> pauze (laptops lopen door) · <b>M</b> geluid · <b>F</b> volledig scherm</p>
<h2>Als het anders loopt</h2><ul>
<li><b>De klas loopt uit (tot 8 minuten):</b> u doet niets. Het bord haalt zelf in: niet tellen, missie 4 korter, een of geen stelling. De echte stap blijft.</li>
<li><b>Verkeerde toets:</b> pijl omhoog. <b>Valse start bij NU:</b> pijl links, dan spatie.</li>
<li><b>Een tweetal is te laat:</b> u doet niets. De les geeft het cijfer en daarna een korte missie.</li>
<li><b>Geen geluid of geen bord:</b> lees voor uit {e(D['url'])}voorleesscript.html. De laptops gaan door. De startcodes staan op het docentscherm.</li>
<li><b>Vast:</b> <i>Terugkijken</i> op de laptop. Na drie foute startcodes: 15 seconden wachten.</li></ul></section>
<section><h2>De twee stellingen</h2><ol class="stel">{li(D['debrief'])}</ol><h2>Reserve, als u tijd over heeft</h2><ul class="stel">{li(D['debriefReserve'], True)}</ul></section>
<p class="small">Het bord verstuurt niets. De laptops sturen alleen anonieme antwoorden, en alleen als u Ja koos. Nog niet getest met leerlingen.</p>
</body></html>
'''
    if re.search('[\u2013\u2014]', page):
        raise SystemExit('gedachtestreepje')
    n = len(html.unescape(re.sub(r'<[^>]+>', ' ', page[page.index('<body'):])).split())
    if n > MAX:
        raise SystemExit(f'A4: {n} woorden, hoogstens {MAX}')
    open(os.path.join(REPO, 'route-18-cycli', 'docent-a4.html'), 'w', encoding='utf-8').write(page)
    print(f'geschreven: route-18-cycli/docent-a4.html ({n} woorden)')


if __name__ == '__main__':
    main()
