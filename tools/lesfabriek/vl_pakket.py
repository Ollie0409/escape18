#!/usr/bin/env python3
"""vl_pakket.py: write docs/expansie/vl-leerkrachtenpakket.pdf (3 pages A4), what a first Flemish teacher reads before the hidden Flemish demos.
Page 1: the three lessons on one page, mapped to the eindtermen of the decree of 14 July 2023 (tweede and derde graad, all finaliteiten).
Page 2: five precise questions, with room to write. Page 3: an honest status page (what is checked, by whom, and what is not).
Nothing is published or sent; name, address and link are placeholders (besluit 3 of the expansieplan). Codes and versions come from the lesson data.
Run: python3 tools/lesfabriek/vl_pakket.py   (after make.py build of the three lessons)"""
import json, os
from playwright.sync_api import sync_playwright

F = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(F))
OUT = f'{REPO}/docs/expansie/vl-leerkrachtenpakket.pdf'
L = {k: json.load(open(f'{F}/src/lesdata/{k}.json', encoding='utf-8')) for k in ('vl-klaar-voor-18', 'vl-verzekerd', 'vl-studentenjob')}
CODE = {k: ''.join(next(r['digit'] for r in v['rooms'] if r['id'] == i) for i in v['kast']['order']) for k, v in L.items()}
V = {k: v['lessonVersion'] for k, v in L.items()}

CSS = """@page{size:A4;margin:13mm 14mm 12mm}*{box-sizing:border-box}body{font:10.2pt/1.38 'Liberation Sans',Arial,sans-serif;color:#10262f;margin:0}
.p{break-after:page;position:relative}.p:last-child{break-after:auto}.k{font-weight:700;color:#036b66;letter-spacing:.06em;text-transform:uppercase;font-size:8.6pt;margin:0}
h1{font-size:19pt;line-height:1.12;margin:1mm 0 2mm}h2{font-size:12pt;margin:4mm 0 1.4mm;color:#036b66}p{margin:0 0 1.8mm}ul{margin:0 0 2mm;padding-left:5mm}li{margin:.5mm 0}
table{border-collapse:collapse;width:100%;font-size:9.1pt;line-height:1.32}th,td{border:1px solid #9fb0b3;padding:1.4mm 1.8mm;text-align:left;vertical-align:top}th{background:#e8efed}
.box{background:#fff6df;border-left:4px solid #f2b43c;padding:2mm 3mm;border-radius:2mm;margin:2mm 0}.q{border:1.4px solid #036b66;border-radius:3mm;padding:2.4mm 3.4mm;margin:0 0 3mm;break-inside:avoid}
.q b.n{display:inline-block;width:6.4mm;height:6.4mm;line-height:6.4mm;text-align:center;border-radius:50%;background:#036b66;color:#fff;margin-right:1.6mm}.l{border-bottom:1px solid #9fb0b3;height:6.4mm}
.ja{color:#036b66;font-weight:700}.nee{color:#a3313a;font-weight:700}  .p3{font-size:9.6pt;line-height:1.32}.p3 table{font-size:8.7pt;line-height:1.26}.p3 td,.p3 th{padding:1mm 1.6mm}.p3 h2{margin:3mm 0 1mm}
.f{font-size:8pt;color:#33474e;margin-top:2.4mm}"""

P1 = f"""<section class="p"><p class="k">Escape 18 in Vlaanderen · concept voor een eerste leerkracht · blad 1 van 3</p><h1>Drie lessen over geld en papieren rond je 18de</h1>
<p>Leerlingen nemen in duo's de infobalie van een (verzonnen) jeugdhuis over. In vier zaken helpen ze jongeren met echte Belgische regels. Vier cijfers openen een archiefkast. Elke les duurt <b>45 minuten</b> en vraagt een laptop of Chromebook per duo. Geen account, geen namen: de les stuurt niets.</p>
<table><tr><th style="width:23%">Les</th><th>De vier zaken</th><th style="width:33%">Na de les kan een leerling</th><th style="width:11%">Eindterm</th></tr>
<tr><td><b>1. Klaar voor 18</b><br>versie {V['vl-klaar-voor-18']}, code {CODE['vl-klaar-voor-18']}</td><td>Studentenjob en Groeipakket; achteraf betalen en kredietkaart; mutualiteit en studietoelage; waarborg van een kot</td><td>open betalingen optellen, gratis hulp vinden, een waarborg narekenen</td><td>11.01 (deels)<br>11.03 (deels)</td></tr>
<tr><td><b>2. Verzekerd voor Vlaanderen</b><br>versie {V['vl-verzekerd']}, code {CODE['vl-verzekerd']}</td><td>Wie betaalt de schade; de familiale verzekering; een kot verzekeren; in het ziekenhuis</td><td>uitleggen wanneer je aansprakelijk bent, en een polis lezen</td><td>11.04</td></tr>
<tr><td><b>3. Je studentenjob</b><br>versie {V['vl-studentenjob']}, code {CODE['vl-studentenjob']}</td><td>De urenteller en het Groeipakket; het contract; de loonbrief; belastingen en ten laste zijn</td><td>uren tellen, een contract en een loonbrief nakijken, weten dat je aangifte doet</td><td>11.03</td></tr></table>
<h2>Hoe passen de lessen bij de minimumdoelen?</h2>
<p>Bron: decreet van 14 juli 2023 over de onderwijsdoelen, sleutelcompetentie 11 "Financiële en economische competenties" (Codex Vlaanderen, gelezen op 23 december 2026).</p>
<table><tr><th style="width:36%">Derde graad (5de en 6de jaar)</th><th>Doorstroom</th><th>Dubbel</th><th>Arbeidsmarkt</th></tr>
<tr><td><b>11.01</b> keuzes bij aankopen, totale kostprijs, consumentenkrediet</td><td>les 1, deels</td><td>les 1, deels</td><td>les 1, deels</td></tr>
<tr><td><b>11.03</b> gevolgen van werken met een arbeidsovereenkomst</td><td>les 3, les 1 deels</td><td>les 3, les 1 deels</td><td>les 3, les 1 deels. Hier hoort ook "de toegang tot de arbeidsmarkt" bij: dat zit <b>niet</b> in de les</td></tr>
<tr><td><b>11.04</b> verantwoordelijkheid en aansprakelijkheid bij schade</td><td>les 2</td><td>les 2</td><td>les 2</td></tr>
<tr><td><b>Niet behandeld</b></td><td>11.02 sparen en beleggen, 11.05 markt, 11.06 overheid</td><td>11.02, 11.05, 11.06</td><td>11.02, 11.05 overheid</td></tr></table>
<div class="box"><b>Tweede graad (3de en 4de jaar): geen minimumdoel.</b> In het decreet staat onder sleutelcompetentie 11 voor de tweede graad geen enkele eindterm, in geen enkele finaliteit. De lessen dekken daar dus niets. Les 3 kan er wel nuttig zijn: vanaf 15 jaar mag je jobstudent zijn. We zeggen dan niet dat ze een doel bereikt.</div>
<h2>Het lesuur in vijf stukken</h2>
<table><tr><th>0 tot 6 min</th><th>6 tot 30 min</th><th>30 tot 33 min</th><th>33 tot 40 min</th><th>40 tot 45 min</th></tr><tr><td>Uitleg en startcheck (5 vragen)</td><td>Escape: vier zaken, kast, eindbaas. Stopt vanzelf op 00:00</td><td>Eindcheck (5 vragen)</td><td>Nabespreken met vier stellingen</td><td>Eigen plan met een datum, reserve</td></tr></table>
<p class="f">Dit is les 1. De escape duurt 25 minuten in les 2 en 22 minuten in les 3; het nabespreken wordt dan korter of langer. Bij elke les hoort een leerkrachtenblad (pdf) met lesplan, verbetersleutel, gevoelige punten en alle bronnen. Er is ook een versie op papier.</p></section>"""

QS = [('Taal.', 'Welke woorden of zinnen klinken Nederlands, of zou jij anders zeggen? Kijk vooral naar: <i>duo, gewoon contract, loonbrief, urenpakket, ten laatste, archiefkast</i>. Schrijf het woord en jouw voorstel.', 3),
      ('Juistheid.', 'Zie je een regel die niet klopt of te kort door de bocht is? Noem les, zaak en regel. Kijk vooral naar les 2, zaak 3, regel 3: of de familiale schade aan je kot dekt, verschilt per polis (bronnen: AXA en het KB van 12 januari 1984). Is dat zo duidelijk genoeg voor een leerling?', 3),
      ('Niveau.', 'Voor welke klas werkt dit: welk jaar, welke finaliteit, welke richting? Op welke plek haakt een leerling in de arbeidsmarktfinaliteit het eerst af?', 3),
      ('Leerplan.', 'Welk leerplandoel van jouw onderwijsnet en welk vak past bij elke les? Ken jij voor de tweede graad een leerplandoel dat wij missen?', 3),
      ('Zou je het doen?', 'Zou je een van deze lessen geven zoals ze nu is? Ja of nee. Bij nee: wat is het ene ding dat eerst moet veranderen?', 3)]
P2 = """<section class="p"><p class="k">Escape 18 in Vlaanderen · concept · blad 2 van 3</p><h1>Vijf vragen aan jou</h1>
<p>Speel één les zelf, als leerling. Dat duurt ongeveer 25 minuten. Kies de les die het dichtst bij jouw vak ligt. Bekijk daarna het leerkrachtenblad. Speel ze nog <b>niet</b> met een klas: daarvoor is ze nog niet klaar (zie blad 3).</p>
<p><b>Zo open je de les:</b> bewaar het bestand "Les Klaar voor 18.html" en dubbelklik erop. Ze opent in je browser en stuurt niets. Klascode: laat het vak leeg. Liever lezen dan spelen? In het naleesblad (Word) staat elke zin met een nummer.</p><p>Antwoord gewoon op het bericht waarmee je dit kreeg. Kort is prima. Een kruisje of één woord helpt ook.</p>""" + ''.join(
    f'<div class="q"><p><b class="n">{i}</b><b>{h}</b> {t}</p>' + '<div class="l"></div>' * n + '</div>' for i, (h, t, n) in enumerate(QS, 1)) + """
<p class="f">We bewaren alleen wat je ons zelf stuurt en noemen je naam of school nergens zonder je akkoord. We vragen geen gegevens van leerlingen.</p></section>"""

ROWS = [('Regels en bedragen', '<span class="ja">Ja</span>, op 23 december 2026, met bron en citaat, bij Belgische en Vlaamse overheidsbronnen', 'Door AI en door een tweede, onafhankelijke AI. Niet door een mens met Belgische vakkennis'),
        ('Belgische jurist', '<span class="nee">Nee</span>', 'Vooral nodig voor: aansprakelijkheid op kot, wat de familiale niet dekt, of een kot verzekerd moet zijn'),
        ('Vlaamse leerkracht', '<span class="nee">Nee</span>', 'Taal, niveau en vakinhoud. Daarom vragen we het jou'),
        ('Gespeeld in een Vlaamse klas', '<span class="nee">Nee</span>', 'We weten nog niet of 45 minuten klopt en of leerlingen het leuk vinden. Volgens een rekenmodel haalt de helft tot negen op de tien duo\'s de kast'),
        ('Leren leerlingen er iets van?', '<span class="nee">Niet gemeten</span>', 'We beloven geen effect. De start- en eindcheck zijn voor het duo zelf'),
        ('Belastinggrenzen (les 3)', '<span class="ja">Ja</span>, bij de RSZ en bij een tweede bron, voor loon van 2026', 'De site van de FOD Financiën konden we niet openen. De bedragen voor loon van 2027 waren er nog niet'),
        ('Eindtermen', '<span class="ja">Ja</span>, in de tekst van het decreet', 'De leerplannen van de netten zijn niet nagekeken'),
        ('Techniek', '<span class="ja">Ja</span>, automatische tests in Chrome', 'Niet getest op toestellen van een Vlaamse school of met Smartschool'),
        ('Privacy', 'De les stuurt niets en vraagt geen namen', 'De privacytekst is een concept. De plek waar de les definitief komt, is nog niet gekozen')]
P3 = """<section class="p p3"><p class="k">Escape 18 in Vlaanderen · concept · blad 3 van 3</p><h1>Eerlijk: wat is klaar en wat niet?</h1>
<p>Stand op 23 december 2026. De drie lessen zijn verborgen demo's. Ze staan niet op de site, niet op KlasCement en niet in zoekmachines.</p>
<table><tr><th style="width:23%">Wat</th><th style="width:36%">Nagekeken?</th><th>Wat je moet weten</th></tr>""" + ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>' for a, b, c in ROWS) + """</table>
<h2>Twee twijfels nagekeken, en één verschil tussen bronnen</h2>
<ul><li><b>Les 2:</b> dekt de familiale schade aan je kot? Dat verschilt per polis. AXA (voorwaarden, versie 10.2021) dekt de gehuurde studentenkamer bij tijdelijk verblijf, en het KB van 12 januari 1984 laat verzekeraars zelf kiezen of ze gehuurde dingen uitsluiten. De les zegt nu: niet altijd, vraag het na.</li>
<li><b>Les 3:</b> uren na de 650 en uren met een gewoon contract tel je per maand samen op. Twee bronnen zeggen dat (Vlaanderen.be en Securex).</li><li><b>Les 3:</b> Wikifin schrijft dat een jobstudent "in geen geval" meer dan 650 uur mag werken. De RSZ, die de regel uitvoert, schrijft dat het mag, met gewone sociale bijdragen. De les volgt de RSZ.</li></ul>
<h2>Fouten die we zelf vonden</h2>
<ul><li>Les 1: werken via interim zou nooit onder de 650 uur vallen, en voltijdse studenten zouden een flexi-job kunnen doen. Les 3: 31 augustus als einde van het jobstudent zijn. Alle drie fout en verbeterd.</li></ul>
<h2>Wie en hoe</h2>
<ul><li>Escape 18 is een Nederlands project van studenten. Gratis, zonder reclame en zonder sponsors in de les. Verantwoordelijk: een stichting in oprichting in Rotterdam.</li>
<li>De lessen zijn gemaakt met behulp van kunstmatige intelligentie (Claude van Anthropic).</li>
<li>Lesmateriaal, geen financieel of juridisch advies. Geldig tot en met 31 augustus 2027.</li></ul>
<div class="box"><b>Wat er moet gebeuren voor een klas ermee speelt:</b> een Vlaamse leerkracht leest de taal en de inhoud na, een Belgische jurist bekijkt de punten hierboven, en de les krijgt een vaste plek met een echte afzender.</div></section>"""


def main():
    html = f'<!doctype html><html lang="nl-BE"><head><meta charset="utf-8"><title>Escape 18 in Vlaanderen: pakket voor een eerste leerkracht</title><style>{CSS}</style></head><body>{P1}{P2}{P3}</body></html>'
    assert '\u2014' not in html and '\u2013' not in html, 'dash'
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(); pg.set_content(html, wait_until='load')
        pg.pdf(path=OUT, format='A4', print_background=True, tagged=True, prefer_css_page_size=True); b.close()
    print(OUT)


if __name__ == '__main__':
    main()
