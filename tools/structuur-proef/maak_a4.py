#!/usr/bin/env python3
"""Maakt de docent-A4 van 'Gok, kijk, doe' (Route 18 cyclusversie, concept): route-18-cycli/docent-a4.html (één A4, voorkant).
De pdf maakt test/a4-pdf.mjs (Chrome, page.pdf). Tijden uit route-18-cycli/bord-data.js (maak_bord.py), stellingen uit de lesdata.

  python3 maak_a4.py
"""
import os, json, re, html
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
e = html.escape


def main():
    js = open(os.path.join(REPO, 'route-18-cycli', 'bord-data.js'), encoding='utf-8').read()
    D = json.loads(js[js.index('{'):js.rindex('}') + 1].replace('\\u003c', '<'))
    at = {k: s for k, s, x in D['plan']}; mm = lambda s: f'{s // 60}:{s % 60:02d}'
    rows = [
        (at['intro'], 'Intro', 'Loopt vanzelf. Laptops dicht.'),
        (at['login'], 'Inloggen', 'Scan de <b>QR-code op het bord</b> of typ de klascode. Links tikt, rechts vraagt: waarom?'),
        (at['startcheck'], 'Startcheck', 'Spatie. Op de laptop, geen hulp.'),
        (at['brief1'], 'Briefing 1', 'Lees de zin onder het beeld voor, spatie is de volgende. Bij <b>Vingers op</b> steekt de klas 1 of 2 vingers op.'),
        (at['mis1'], 'Missie 1', 'Tweetallen typen de <b>startcode</b> van het bord. Loop rond. Snel klaar? De les heeft extra werk. Eerder stoppen: <b>twee keer spatie</b>.'),
        (at['reveal2'], 'Slot 1 open', '<b>Tel de handen en typ het getal, of sla over</b> (spatie). Zo ook bij slot 2, 3 en 4.'),
        (at['brief2'], f"Briefing 2, missie 2 om {mm(at['mis2'])}", f"Om {mm(at['reveal3'])} een nepmail: de klas roept wat er niet klopt."),
        (at['brief3'], 'Briefing 3 en 4', f"Net zo. Missie 3 om {mm(at['mis3'])}, briefing 4 om {mm(at['brief4'])}, missie 4 om {mm(at['mis4'])}."),
        (at['kast'], 'Archiefkast', f"De code volgt de jaarplanner. Lees hem niet voor. Na 2 minuten gaat het bord verder."),
        (at['eindcheck'], 'Eindcheck', 'Geen hulp.'),
        (at['eindbaas'], 'Eindbaas', 'Op de laptops. De laatste 30 seconden tellen dubbel.'),
        (at['eindscherm'], 'Eindscherm', 'Feedback op de laptop. Zeg: <i>tik nu op Verstuur</i>.'),
        (at['berg'], 'Papierberg', 'Vraag: <i>wie hielp 5 leerlingen of meer?</i> Typ het aantal. Spatie: allemaal één klap. Overslaan: pijl rechts.'),
        (at['nabespreken'], 'Nabespreken', 'Vier stellingen. Spatie: aftellen, vingers, antwoord. Stelling 2 vraagt twee regels.'),
        (at['strook'], 'Doe het nu', 'Elke leerling doet één echte stap op de laptop. De ander vult het strookje in. Halverwege: <i>wissel</i>. Schrijf op: ...... deden de stap, ...... kozen een dag.'),
        (at['einde'], 'Einde', 'Het bord sluit de les.'),
    ]
    stel = ''.join(f'<li><b>{e(s)}</b> {e(a)}</li>' for s, a, y in D['debrief'])
    page = f'''<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>Docent-A4 · Route 18 · Gok, kijk, doe</title><link rel="stylesheet" href="docent-a4.css"></head><body>
<header><h1>Gok, kijk, doe: 45 minuten</h1>
<p>Route 18, versie 1.1. Vier keer uitleg op het bord, dan een missie op de laptop. U drukt op <b>spatie</b>.</p></header>
<section class="prep"><h2>Klaarzetten: minder dan 10 minuten</h2><ul class="tick">
<li>Lees deze A4 (3 minuten).</li>
<li>Print per leerling één strookje <i>Mijn volgende stap</i> (pilotpakket/route-18-strookje.pdf, 4 per A4). Leg ze bij de laptops.</li>
<li>Open op de computer van het digibord <b>{e(D['url'])}#docent</b>. Kies Ja of Nee bij delen. Tik pas in de klas op Start de les: u krijgt de <b>klascode</b>.</li>
<li>Tik op <b>Open het klasbord</b>. Controleer de klascode.</li>
<li>Druk op <b>Test geluid</b>. Zet het <b>aantal tweetallen</b> en de <b>minuten tot de bel</b> goed. Tik op Start de les op het bord.</li></ul></section>
<section><h2>Minuut voor minuut</h2><table><tbody>{''.join(f'<tr><th>{mm(s)}</th><td><b>{e(t)}.</b> {x}</td></tr>' for s, t, x in rows)}</tbody></table></section>
<section><h2>Toetsen</h2><p><b>Spatie</b> volgende · <b>pijl omhoog</b> zin terug · <b>pijl rechts/links</b> fase vooruit/terug · <b>P</b> pauze (laptops lopen door) · <b>M</b> geluid · <b>F</b> volledig scherm</p>
<h2>Als het anders loopt</h2><ul>
<li><b>De klas loopt uit (tot 8 minuten):</b> u doet niets. Het bord haalt zelf in: niet tellen bij de sloten, missie 4 korter, twee of drie stellingen, Doe het nu korter. Onderaan het bord staat wat u overslaat.</li>
<li><b>Een tweetal is te laat:</b> u doet niets. De les geeft het cijfer en daarna een korte missie.</li>
<li><b>Geen geluid of geen bord:</b> lees voor uit {e(D['url'])}voorleesscript.html. De laptops gaan door. De startcodes staan op het docentscherm.</li>
<li><b>Vast:</b> <i>Terugkijken</i> op de laptop. Na drie foute startcodes: 15 seconden wachten.</li></ul></section>
<section><h2>De vier stellingen</h2><ol class="stel">{stel}</ol></section>
<p class="small">Het bord verstuurt niets. De laptops sturen alleen anonieme antwoorden, en alleen als u Ja koos. Nog niet getest met leerlingen.</p>
</body></html>
'''
    if re.search('[\u2013\u2014]', page):
        raise SystemExit('gedachtestreepje')
    open(os.path.join(REPO, 'route-18-cycli', 'docent-a4.html'), 'w', encoding='utf-8').write(page)
    print('geschreven: route-18-cycli/docent-a4.html')


if __name__ == '__main__':
    main()
