#!/usr/bin/env python3
"""vl_poort1.py: write the two paper documents of Poort 1 (expansieplan v2, 4.7, 6.1 to 6.3) for the Flemish feasibility test.
  docs/expansie/poort1/klasblad.pdf        1 A4: count with raised hands, no names, nothing is sent (besluit 5, optie a)
  docs/expansie/poort1/directiebrief.pdf   1 A4: letter to the school head with the written agreement (M6)
Concept, not published and not sent. Everything between square brackets is a placeholder for Olivier (besluit 3 and 6).
The quoted words are the words on step 1 of the end screen of the lesson (cabinet, Startcheck, Eindcheck, "Per vraag bekijken", "Extra vraag").
Run: python3 tools/lesfabriek/vl_poort1.py"""
import os
from playwright.sync_api import sync_playwright

F = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(os.path.dirname(F)), 'docs', 'expansie', 'poort1')
MAIL, ORG = '[projectmailadres]', '[naam stichting]'

CSS = """*{box-sizing:border-box}body{margin:0;font:10pt/1.38 'Liberation Sans',Arial,sans-serif;color:#10262f}
@page{size:A4;margin:13mm 16mm 17mm}h1{font-size:17pt;line-height:1.15;margin:0}h2{font-size:10pt;letter-spacing:.03em;text-transform:uppercase;color:#036b66;margin:11px 0 4px}
.hd{display:flex;align-items:flex-end;gap:10px;border-bottom:2px solid #036b66;padding-bottom:6px;margin-bottom:8px}.hd .r{margin-left:auto;text-align:right;color:#33474e}
p{margin:0 0 7px}ul{margin:2px 0 7px;padding-left:17px}li{margin:2px 0}.box{display:inline-block;width:11px;height:11px;border:1.4px solid #10262f;border-radius:2px;vertical-align:-1px;margin:0 5px 0 10px}
table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #b9c8c5;padding:5px 4px;text-align:left;vertical-align:bottom}td.v{width:24mm;border:1.4px solid #10262f}
.m{display:grid;grid-template-columns:1fr 1fr;gap:9px 14px;margin:8px 0}.m div{border-bottom:1px solid #10262f;padding-bottom:3px;min-height:7mm;display:flex;align-items:flex-end}
.l{border-bottom:1px solid #10262f;height:7.2mm}.c{display:inline-block;min-width:16mm;border-bottom:1px solid #10262f;margin:0 8px 0 4px}
.n th,.n td{text-align:center;border:1.2px solid #10262f;height:7mm;padding:2px}.n td:first-child,.n th:first-child{text-align:left;border:0;width:62mm}
.ak{border:2px solid #036b66;border-radius:7px;padding:9px 12px;margin-top:10px;break-inside:avoid}"""

B = '<i class="box"></i>'
KLASBLAD = f"""<div class="hd"><h1>Klasblad "Klaar voor 18"</h1><span class="r">Voor de leerkracht. 3 minuten.<br><b>Geen namen van leerlingen.</b></span></div>
<div class="m"><div>Datum:</div><div>Leerjaar en vak:</div><div>Finaliteit: {B}doorstroom {B}dubbel {B}arbeidsmarkt</div><div>Toestellen: {B}laptop {B}Chromebook {B}andere</div></div>
<h2>1. Tel handen, na de eindcheck</h2>
<p>De duo's kijken op hun eindscherm, bij stap 1 "Wat jullie bereikten". Eén hand per duo. Zeg: "Hand op als jullie ..."</p>
<table><tr><td>... met de les gestart zijn (alle duo's)</td><td class="v"></td></tr><tr><td>... "De kast is open!" zien staan</td><td class="v"></td></tr>
<tr><td>... bij "Startcheck" (<b>vóór</b> de les) 3 of 4 van 4 goed hebben</td><td class="v"></td></tr><tr><td>... bij "Eindcheck" (<b>na</b> de les) 3 of 4 van 4 goed hebben</td><td class="v"></td></tr></table>
<p style="margin:7px 0">Zeg dan: "Tik op Per vraag bekijken en kijk bovenaan bij Extra vraag. Hand op als daar ..."</p>
<table><tr><td>... "vóór goed" staat</td><td class="v"></td></tr><tr><td>... "ná goed" staat</td><td class="v"></td></tr></table>
<p style="margin-top:7px">Elk duo steekt 1 tot 5 vingers op (1 is weinig, 5 is veel). Schrijf het aantal duo's in elk vak.</p>
<table class="n"><tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr><tr><td>Hoe leuk was de les?</td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>Hoeveel hebben jullie geleerd?</td><td></td><td></td><td></td><td></td><td></td></tr></table>
<h2>2. Werkt het?</h2>
<p>Paste alles in één lesuur? {B}ja {B}nee &nbsp;&nbsp; Minuten kwijt aan openen of techniek: <span class="c"></span></p>
<p>Gebeurde er iets dat de tellingen kan beïnvloeden (hulp bij de vragen, antwoorden doorgegeven)? {B}nee {B}ja</p>
<h2>3. Klopt het?</h2>
<p>Welk bedrag of welke regel klopt volgens u niet? In welke zaak?</p><div class="l"></div><div class="l"></div>
<p style="margin-top:7px">Past de les bij eindterm 11.01 (budget en aankopen)? {B}ja {B}deels {B}nee<br>Past de les bij eindterm 11.03 (werken met een arbeidsovereenkomst)? {B}ja {B}deels {B}nee</p>
<h2>4. Voelt het Vlaams?</h2>
<p>Welke woorden of situaties voelden niet Vlaams, voor u of voor de leerlingen?</p><div class="l"></div><div class="l"></div>
<h2>5. Tot slot</h2>
<p>Zou u deze les opnieuw geven? {B}ja {B}twijfel {B}nee</p>
<div style="display:flex;gap:6px;align-items:flex-end;margin-bottom:9px"><span>Waar vond u de les?</span><span style="flex:1;border-bottom:1px solid #10262f;height:6mm"></span></div>
<p style="margin:0">Mail een foto van dit blad naar <b>{MAIL}</b>. Zet er geen namen van leerlingen op.</p>"""

BRIEF = f"""<div class="hd"><h1>Een les uitproberen:<br>"Klaar voor 18"</h1><span class="r">{ORG}<br>[vestigingsadres]<br>KvK (Nederland) [nummer]<br>{MAIL}</span></div>
<p>[Plaats], [datum]</p><p>Geachte directie,</p>
<p>[Naam leerkracht] wil met [klas] een nieuwe les uitproberen. Daarvoor vragen we eerst uw schriftelijke akkoord. Op deze bladzijde leest u wat er in de klas gebeurt en wat wij te weten komen.</p>
<h2>De les</h2>
<p>"Klaar voor 18" is een gratis digitale escaperoom van één lesuur voor de derde graad. In duo's lossen leerlingen vier zaken op, over een studentenjob, achteraf betalen, de mutualiteit en een kot. De les sluit aan bij de eindtermen 11.01 en 11.03. De personen en bedrijven in de les zijn verzonnen, de regels zijn echt.</p>
<h2>Wat we vragen</h2>
<p>We willen weten of de les werkt in één lesuur, of de inhoud klopt en of de taal Vlaams aanvoelt. De les is nog niet eerder in een Vlaamse klas gespeeld. We doen dus geen uitspraak over het effect.</p>
<h2>Wat we te weten komen</h2>
<ul><li>Leerlingen maken geen account en geven geen naam in. De les stuurt geen antwoorden door.</li>
<li>De leerkracht telt handen en vult één blad in: hoeveel duo's de vragen goed hadden, hoe leuk ze de les vonden en wat beter kan. Het gaat om aantallen per klas. Dat klasblad zit bij deze brief.</li>
<li>Wie een webpagina opent, stuurt altijd een IP-adres naar de server. De les staat bij [hoster en land]. Wij gebruiken die gegevens niet om leerlingen te volgen.</li>
<li>In ons verslag noemen we uw school alleen als u dat hieronder aankruist.</li></ul>
<h2>Wat u mag verwachten</h2>
<ul><li>De les en het leerkrachtenblad zijn gratis. Er is geen reclame en geen sponsor.</li>
<li>U krijgt het verslag van de test, één bladzijde, zodra het klaar is.</li>
<li>De school kan op elk moment stoppen, ook tijdens de les en zonder reden. Een mail naar {MAIL} volstaat. Een ingevuld klasblad verwijderen we dan als u dat vraagt.</li>
<li>De les is gemaakt met behulp van kunstmatige intelligentie. Verantwoordelijk voor de inhoud is {ORG}. [AI-zin, te bevestigen]</li></ul>
<p>Hebt u vragen? Mail gerust naar {MAIL}.</p>
<p style="margin-bottom:0">Met vriendelijke groet,<br>[naam ondertekenaar], {ORG}</p>
<div class="ak"><b>Akkoord van de directie</b>
<p style="margin:5px 0 3px">De school gaat akkoord met de les en met het klasblad zoals hierboven beschreven.<br>Onze school mag met naam in het verslag staan: {B}ja {B}nee</p>
<div class="m" style="margin-bottom:0"><div>School:</div><div>Naam en functie:</div><div>Datum:</div><div>Handtekening:</div></div></div>"""

DOCS = {'klasblad': ('Klasblad Klaar voor 18 (concept)', KLASBLAD, 'Lesmateriaal, geen financieel of juridisch advies. Licentie CC BY-NC-SA 4.0.'),
        'directiebrief': ('Brief voor de directie (concept)', BRIEF, f'We bewaren dit akkoord tot [datum, voorstel 31 december 2027] en gebruiken het alleen voor deze test. Privacytekst: [eigen domein]/vl-klaar-voor-18/privacy.html')}


def main():
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('E18_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        for name, (title, body, foot) in DOCS.items():
            assert not any(c in body + foot for c in ('\u2014', '\u2013')) and 'docent' not in body.lower() and 'gmail' not in body.lower()
            pg = b.new_page()
            pg.set_content(f'<!doctype html><html lang="nl-BE"><head><meta charset="utf-8"><title>{title}</title><style>{CSS}</style></head><body>{body}</body></html>')
            ft = f'<div style="width:100%;font:7.5pt Liberation Sans,Arial,sans-serif;color:#33474e;padding:0 16mm">{foot} Concept, nog niet gebruiken.</div>'
            pg.pdf(path=f'{OUT}/{name}.pdf', prefer_css_page_size=True, print_background=True, tagged=True, outline=True, display_header_footer=True, header_template='<span></span>', footer_template=ft)
            pg.close(); print(f'{OUT}/{name}.pdf')
        b.close()


if __name__ == '__main__':
    main()
