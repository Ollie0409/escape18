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
    D_sec = [b['sec'] for b in D['brief']]
    rows = [
        (0, 'Intro op het bord', 'Druk op <b>Start de les</b>. Het intro loopt vanzelf (ruim een minuut). Nog geen datum of regel. Laptops dicht.'),
        (at['login'], 'Inloggen', 'Scan de QR-code op het bord of typ de klascode. Links tikt, rechts vraagt: waarom? Leg de strookjes neer.'),
        (at['startcheck'], 'Startcheck', 'Spatie. Vier vragen en een extra vraag op de laptop. Geen hulp.'),
        (at['brief1'], 'Vier keer gok, kijk, doe', f"<b>Briefing</b> (anderhalve minuut): het bord speelt beeld met een zin eronder. Lees de zin voor, spatie is de volgende. Bij <b>Vingers op</b> steekt de klas 1 of 2 vingers op; spatie geeft het antwoord. <b>Missie</b>: het bord toont de <b>startcode</b>, tweetallen typen hem in, hun klok loopt gelijk ({', '.join(mm(m) for m in D_sec)}). Om 0:00 krijgt iedereen het cijfer. Snel klaar: Turbo, spoedzaak, coach. <b>Slot open</b>: tel de handen en typ het getal; de Papierberg krimpt (overslaan mag). Na missie 2 toont het bord een nepmail: de klas roept wat er niet klopt. Missies {', '.join(mm(at[f'mis{i}']) for i in range(1, 5))}."),
        (at['kast'], 'De archiefkast', 'De twist: de code volgt de jaarplanner, niet de zaken. Lees de code niet voor; na drie foute codes toont de laptop hem. Kast open? Meteen door naar de eindcheck. Na 2 minuten gaat iedereen.'),
        (at['eindcheck'], 'Eindcheck, dan eindbaas', f"Zelfde soort vragen, geen hulp. Daarna vanzelf de eindbaas, tot ongeveer {mm(at['eindscherm'])}. De laatste 30 seconden zijn de eindsprint."),
        (at['eindscherm'], 'Eindscherm', 'Op de laptop stap 1: twee tikken feedback. Zeg: <i>tik nu op Verstuur</i>.'),
        (at['berg'], 'Klas tegen de Papierberg', 'Eén minuut, samen. <i>Hand op: wie hielp 5 leerlingen of meer?</i> Typ het aantal. Spatie: de laatste klap, op drie slaat iedereen op tafel. Niemand roept een getal. Overslaan: pijl rechts.'),
        (at['nabespreken'], 'Nabespreken', 'Stap 2 op de laptop. Spatie per stelling: overleg, aftellen, vingers (1 klopt, 2 klopt niet), het antwoord. Twee kloppen, twee niet. Nooit korter dan 5 minuten.'),
        (at['strook'], 'Doe het nu', 'Stap 3 op de laptop: elke leerling zet één echte stap (route, eigen dag, een officiële site, de agenda). De ander vult het strookje in. Halverwege zegt het bord: <i>wissel</i>. Laatste halve minuut, handen op: wie deed de stap al? Wie koos een dag? Noteer: ... en ... Om 45:00 sluit het bord de les.'),
    ]
    stel = ''.join(f'<li><b>{e(s)}</b> {e(a)}</li>' for s, a, y in D['debrief'])
    page = f'''<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>Docent-A4 · Route 18 · Gok, kijk, doe</title><link rel="stylesheet" href="docent-a4.css"></head><body>
<header><p class="k">Route 18 · gok, kijk, doe · afwijking 13</p><h1>Docent-A4: 45 minuten, één klasbord</h1>
<p>Per zaak eerst een korte uitleg op het bord, met één gok voor de hele klas. Dan een missie op de laptop. Vier keer. Dan de kast, de eindcheck, de eindbaas en één echte stap. Het klasbord telt de tijd. U drukt vooral op de <b>spatiebalk</b>.</p></header>
<section class="prep"><h2>Klaarzetten: minder dan 10 minuten</h2><ul class="tick">
<li>Lees deze A4 (3 minuten).</li>
<li>Print de strookjes Mijn volgende stap, één per leerling (pilotpakket/route-18-strookje.pdf, 4 per A4).</li>
<li>Open op de computer van het digibord <b>{e(D['url'])}#docent</b>. Kies Ja of Nee bij delen, tik op Start de les. U krijgt de klascode.</li>
<li>Tik op <b>Open het klasbord</b>. Het bord toont de klascode en bij elke missie de startcode. Werkt het bord niet? De startcodes staan ook op het docentscherm.</li>
<li><b>Geluid via het bord werkt:</b> druk op Test geluid. Hoort u de toon achter in de klas?</li>
<li>Voorleesscript printen hoeft niet: elke zin staat op het bord. Zet het aantal tweetallen goed.</li></ul></section>
<section><h2>Minuut voor minuut</h2><table><tbody>{''.join(f'<tr><th>{mm(s)}</th><td><b>{e(t)}</b> {x}</td></tr>' for s, t, x in rows)}</tbody></table></section>
<section class="two"><div><h2>Toetsen op het bord</h2><p><b>Spatie</b>: de volgende stap · <b>pijl rechts of links</b>: fase vooruit of terug · <b>pijl omhoog</b>: een zin terug · <b>P</b>: pauze (de laptops lopen door) · <b>M</b>: geluid · <b>F</b>: volledig scherm. Alles kan ook met de knoppen bovenaan.</p>
<h2>Als het anders loopt</h2><ul><li><b>Geen beeld in een briefing:</b> de zinnen staan er dan los. Lees ze voor; de laptops werken hetzelfde.</li>
<li><b>Een tweetal loopt achter:</b> om 0:00 krijgt het het cijfer toch. De volgende missie krijgt het in een korte vorm.</li>
<li><b>Coach</b> helpt met een vraag, nooit met het antwoord.</li><li><b>Startcode:</b> elke code van het bord werkt. Na drie foute codes wacht de laptop 15 seconden en het veld komt vanzelf terug. Een code van een latere missie vraagt eerst "Zeker?".</li><li><b>Vast in een missie:</b> Terugkijken op de laptop toont de kaart van het bord (kost de ster).</li>
</ul></div>
<div><h2>De vier stellingen (twee kloppen, twee niet)</h2><ol class="stel">{stel}</ol><p class="small">Privacy: het klasbord verstuurt niets en praat niet met de laptops. De laptops sturen alleen anonieme antwoorden, en alleen als u Ja koos. Verzonnen mensen, echte regels.</p></div></section>
</body></html>
'''
    if re.search('[\u2013\u2014]', page):
        raise SystemExit('gedachtestreepje')
    open(os.path.join(REPO, 'route-18-cycli', 'docent-a4.html'), 'w', encoding='utf-8').write(page)
    print('geschreven: route-18-cycli/docent-a4.html')


if __name__ == '__main__':
    main()
