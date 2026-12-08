<!doctype html>
<!-- Template of the one-page voorstel per municipality (tools/gemeente/voorstellen/<id>.pdf). Filled by tools/gemeente/edities.py.
     Formal "u". Prices come from the tier table in edities.py (population from the data file). No school names, no pilot results. -->
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Voorstel lokale editie Escape 18 voor @@NAAM@@</title>
<style>
@font-face{font-family:'Atkinson Hyperlegible';font-weight:400;src:url(../../assets/fonts/AtkinsonHyperlegible-400-normal-1.woff2) format('woff2')}
@font-face{font-family:'Atkinson Hyperlegible';font-weight:700;src:url(../../assets/fonts/AtkinsonHyperlegible-700-normal-2.woff2) format('woff2')}
@page{size:A4;margin:13mm 16mm 12mm}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font:9.8pt/1.38 'Atkinson Hyperlegible',Arial,sans-serif;color:#0b1c23}
.head{display:flex;align-items:center;justify-content:space-between;border-bottom:2.5pt solid #f2b43c;padding-bottom:6pt;margin-bottom:9pt}
.logo{height:22pt;width:auto}
.tag{font-size:9pt;color:#2a4a55;text-transform:uppercase;letter-spacing:.06em;font-weight:700}
h1{font-size:19pt;line-height:1.12;margin:0 0 5pt}
h2{font-size:11.5pt;margin:9pt 0 3pt;color:#036b66}
p{margin:0 0 4pt}
ul{margin:0 0 3pt;padding-left:14pt}
li{margin:0 0 2.5pt}
.demo{border:1pt solid #c9d6d3;border-left:4pt solid #036b66;border-radius:5pt;padding:6pt 10pt;margin:8pt 0 0;break-inside:avoid}
.demo b{word-break:break-all}
table{border-collapse:collapse;width:100%;margin:2pt 0 4pt}
td{border:1pt solid #c9d6d3;padding:3pt 7pt}
td:last-child{width:36mm;text-align:center;font-weight:700}
.small{font-size:8.6pt;color:#2a4a55}
.foot{margin-top:8pt;padding-top:5pt;border-top:1pt solid #c9d6d3;font-size:8.6pt;color:#2a4a55}
</style>
</head>
<body>
<div class="head">@@LOGO@@<span class="tag">Voorstel voor de gemeente @@NAAM@@</span></div>
<h1>Een lokale editie van Escape 18 voor @@NAAM@@</h1>
<p>Escape 18 geeft jongeren een gratis les van 45 minuten over geld en regelzaken rond hun 18e: de zorgverzekering, studiefinanciering, een eerste baan, op kamers gaan en de rekening die blijft liggen. In een lokale editie staat de hulp uit uw gemeente op de plek waar een jongere die nodig heeft.</p>
<h2>Wat de lokale editie is</h2>
<ul>
<li><b>Een hulpkaart aan het einde van vijf lessen.</b> De kaart &ldquo;Hulp in @@NAAM@@&rdquo; noemt @@N@@ plekken waar een jongere terechtkan, zoals schuldhulp, jongerenwerk, de bibliotheek en het Juridisch Loket. Bij elke verwijzing hoort een bron en een controledatum.</li>
<li><b>Een lokale 18-check.</b> Een check van drie minuten die een jongere een persoonlijke lijst geeft van wat er rond de 18e verjaardag te regelen valt, met de hulp uit uw gemeente eronder, op papier of in de agenda.</li>
<li><b>Een overzicht per gemeente, op verzoek.</b> Hoeveel klassen de lessen gaven en wat leerlingen het lastigst vonden. Alleen klasaantallen, nooit gegevens van leerlingen.</li>
</ul>
<h2>Wat uw gemeente krijgt</h2>
<ul>
<li>De lessen blijven gratis voor de scholen in uw gemeente. De school betaalt niets.</li>
<li>De lokale editie van de lessen en de 18-check, met uw hulp erin en uw gemeente als naam op de kaart.</li>
<li>Elk jaar in juni een controle van alle hulpgegevens, zodat telefoonnummers en bedragen kloppen.</li>
<li>Op verzoek het overzicht per gemeente hierboven.</li>
<li>Hulp bij het aanbieden van de lessen aan scholen in uw gemeente, per e-mail.</li>
</ul>
<div class="demo"><p><b>Bekijk de demo: @@LINK@@</b></p>
<p class="small">De demo is niet gemaakt in opdracht van de gemeente @@NAAM@@. De @@N@@ verwijzingen komen van openbare websites en zijn gecontroleerd op @@GECHECKT@@. Het laat zien hoe de editie eruit komt te zien, niet wat uw gemeente zelf wil vermelden.</p></div>
<h2>Wat het kost</h2>
<p>Uw gemeente heeft @@INWONERS@@ inwoners (CBS, 1 januari 2026) en valt in de categorie @@CATEGORIE@@. Alle bedragen zijn exclusief eventuele btw.</p>
<table>
<tr><td>Opzet van de lokale editie met uw hulpgegevens (eenmalig)</td><td>@@OPZET@@</td></tr>
<tr><td>Jaarlijks tarief (lokale editie en 18-check bijgehouden, elk jaar in juni gecontroleerd, overzicht op verzoek, hulp bij het aanbieden op scholen)</td><td>@@JAAR@@ per jaar</td></tr>
<tr><td>Totaal over drie jaar (opzet plus drie keer het jaarlijkse tarief)</td><td>@@TOTAAL@@</td></tr>
</table>
<p><b>Introductieaanbod.</b> Voor de eerste drie gemeenten vervalt de opzet, in ruil voor het delen van evaluatiegegevens (alleen klasaantallen, nooit gegevens van leerlingen). Het totaal over drie jaar is dan @@TOTAAL_INTRO@@.</p>
<p class="small">De lessen blijven gratis voor scholen. Escape 18 is nog geen rechtspersoon: een betaalde opdracht gaat pas in zodra er een stichting is (gepland voor het voorjaar van 2027).</p>
<h2>Eerlijk over wat nog niet vaststaat</h2>
<p>Escape 18 is een pilot. Wat leerlingen ervan leren, staat op 26 februari 2027 in het pilotrapport, ook als het tegenvalt. Een les van 45 minuten voorkomt geen schulden; het is een eerste stap op het juiste moment, met de weg naar hulp erbij. Scholen kiezen zelf of ze de lessen geven.</p>
<div class="foot">Escape 18 is een eigen project van Olivier Runge, student aan de Erasmus Universiteit Rotterdam, geen project van de universiteit. Contact: olivierrunge@gmail.com. Gegevens geldig tot @@GELDIG@@.</div>
</body>
</html>
