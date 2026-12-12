# Botsimulatie wedstrijdscore en lesduur (F2)

Escape 18, 12 december 2026. Uitkomst van `live/sim/sim.mjs` (PLAN v3 SP1 en IF3). Opnieuw maken: `cd relay && npm run sim`; met `node ../live/sim/sim.mjs --schrijf` zet het script ook de vlaggen in `live/catalog.json`. De test `relay/test/sim.test.mjs` draait bij elke `npm test` en in CI, en faalt als de vlaggen in de catalogus niet meer kloppen met de simulatie.

## Wat de simulatie doet

- Per les de echte opbouw: kamers en vraag-id's uit `live/catalog.json`, en uit het lesbestand (alleen lezen) per vraag het soort vraag, het aantal opties en het aantal woorden dat een team leest. Lessen zijn niet aangepast.
- Elk team speelt met de echte score (`live/core/score.js`) en de regels van de les: hooguit twee pogingen per vraag, daarna toont de les het antwoord. Een hint of een foute poging kost 15 punten, vanaf de derde poging 0.
- Je eerste maand en de vmbo-variant gebruiken een andere lesmotor. Die heeft geen databestand dat het script kan lezen en stuurt niet mee of een antwoord uiteindelijk goed was (`right`). Voor die twee lessen schat het script de opbouw (4 opties per vraag, gemiddelde woorden van de andere lessen) en telt een getoond antwoord als goed bij de tweede poging (15). In de tabel staat dan "geschat".
- Teamprofielen: zorgvuldig (80 procent goed in één keer, leest 1,5 keer zo traag), gokker (kiest willekeurig, leest niets), hintgebruiker (hint bij 60 procent van de vragen), gemiddeld (60 procent goed in één keer). Een klas van 15 teams is voor de helft gemiddeld, verder 20 procent zorgvuldig, 15 procent hintgebruiker en 15 procent gokker. Elk team heeft ook een eigen tempo.
- Tempo (aanname): een tweetal leest samen 130 woorden per minuut; documenten in een kamer telt het script voor de helft. Per vraag 20 seconden denken, 5 seconden per poging, 5 seconden voor de uitleg na het antwoord plus de woorden van die uitleg; per kamer 20 seconden om te beginnen en 25 voor het cijfer van de kamer; 60 seconden aan het begin, 30 voor het slot, 60 aan het eind; de begin- en eindcheck met hun woorden plus 8 seconden per vraag.

## De drie toetsen van SP1

1. Zorgvuldig en traag (haalt 2 van de 4 kamers) eindigt in minstens 99 procent van 1.000 runs boven de snelle gokker (haalt alle kamers), op zorgscore. **Gehaald voor alle 21 lessen** (99,7 tot 100 procent).
2. Tempo-neutraal: twee teams met dezelfde nauwkeurigheid maar ander tempo verschillen over 10.000 runs gemiddeld minder dan 1 punt zorgscore. **Gehaald voor alle lessen** (verschil tussen 0,01 en 0,90).
3. Per vraag, met het echte aantal opties: de verwachte zorgscore van gokken ligt onder die van een team dat 70 procent in één keer goed heeft. **Gehaald voor elke vraag van elke les**, ook bij de twee lessen zonder `right`.

Gemiddelde zorgscore: zorgvuldig circa 88, gokker tussen 18 (Je eerste maandbudget, veel rekenvragen) en 62 (Je eerste maand, geschat, zonder `right`).

## Lesduur en wedstrijdvlag

Regel (IF3, punt 2): de vlag gaat alleen aan als het mediane team van een realistische klas binnen 25 minuten finisht. Route 18 en Verzekerd nooit.

| Les | Vragen | Stuurt `right` | Zorgvuldig boven gokker | Zorgscore zorgvuldig (mediaan) | Zorgscore gokker (mediaan) | Tempoverschil zorgscore | Gokken loont bij | Mediaan klas (min) | Gemiddeld team (min) | Mediaan bij 170 woorden/min | Vlag |
|---|---|---|---|---|---|---|---|---|---|---|---|
| eerste-maand (geschat) | 14 | nee | 99,7% | 88 | 61 | -0,05 | geen vraag | 30,3 | 29,4 | 26,6 | uit |
| verzekerd | 12 | ja | 100,0% | 92 | 29 | -0,15 | geen vraag | 32,9 | 32,1 | 28,4 | nooit |
| eerste-bijbaan | 14 | ja | 99,7% | 93 | 43 | -0,28 | geen vraag | 32,0 | 31,1 | 28,0 | uit |
| op-kamers | 12 | ja | 100,0% | 92 | 33 | 0,05 | geen vraag | 28,0 | 27,4 | 24,7 | uit |
| studiefinanciering | 12 | ja | 99,9% | 92 | 38 | -0,10 | geen vraag | 27,4 | 26,9 | 24,2 | uit |
| route-18 | 12 | ja | 100,0% | 92 | 38 | -0,31 | geen vraag | 32,2 | 31,4 | 27,8 | nooit |
| belasting-terug | 12 | ja | 100,0% | 92 | 33 | 0,90 | geen vraag | 34,2 | 33,4 | 29,4 | uit |
| eerste-bijbaan-mbo | 12 | ja | 100,0% | 92 | 38 | 0,04 | geen vraag | 27,2 | 26,5 | 24,0 | uit |
| rekening-blijft-liggen | 12 | ja | 100,0% | 92 | 38 | 0,04 | geen vraag | 27,4 | 26,8 | 24,1 | uit |
| studiefinanciering-mbo | 12 | ja | 100,0% | 92 | 33 | 0,33 | geen vraag | 26,8 | 26,2 | 23,7 | uit |
| je-eerste-stem | 12 | ja | 100,0% | 92 | 38 | 0,01 | geen vraag | 28,7 | 28,1 | 25,2 | uit |
| zorgpremie-achterstand | 12 | ja | 100,0% | 92 | 29 | 0,39 | geen vraag | 28,3 | 27,7 | 24,9 | uit |
| lenen-en-rood-staan | 12 | ja | 100,0% | 92 | 29 | 0,01 | geen vraag | 28,3 | 27,7 | 24,9 | uit |
| huurder-rechten | 12 | ja | 100,0% | 92 | 33 | 0,23 | geen vraag | 27,8 | 27,0 | 24,5 | uit |
| toeslag-terugbetalen | 12 | ja | 100,0% | 92 | 29 | 0,04 | geen vraag | 26,6 | 26,0 | 23,6 | uit |
| studieschuld | 12 | ja | 100,0% | 92 | 29 | 0,04 | geen vraag | 26,9 | 26,4 | 23,9 | uit |
| werk-rechten | 12 | ja | 100,0% | 92 | 25 | 0,31 | geen vraag | 27,5 | 27,0 | 24,3 | uit |
| maandbudget | 12 | ja | 100,0% | 92 | 17 | 0,08 | geen vraag | 24,7 | 24,1 | 22,1 | aan |
| bankzaken | 12 | ja | 100,0% | 92 | 33 | 0,39 | geen vraag | 28,1 | 27,5 | 24,8 | uit |
| kopen-onder-druk | 12 | ja | 100,0% | 92 | 25 | 0,54 | geen vraag | 27,1 | 26,4 | 24,0 | uit |
| je-eerste-maand-vmbo (geschat) | 14 | nee | 99,7% | 88 | 61 | -0,05 | geen vraag | 30,3 | 29,4 | 26,6 | uit |

Kolommen: "Mediaan klas" is het mediane team van 200 gesimuleerde klassen van 15 teams. "Gemiddeld team" is de mediaan van alleen het gemiddelde profiel. "Mediaan bij 170 woorden/min" laat zien hoe gevoelig de uitkomst is voor de leessnelheid.

## Uitkomst

- **Alleen Je eerste maandbudget krijgt de wedstrijdvlag** (mediaan 24,7 minuten). Alle andere lessen staan nu uit in `live/catalog.json`; voorheen stonden 19 lessen aan.
- Van de eerste release in v3 (3.0) halen Je eerste bijbaan (32,0), Je eerste baan mbo (27,2) en Je eerste maand met de vmbo-variant (30,3, geschat) de grens niet. De reserve Kopen onder druk ook niet (27,1).
- De uitkomst hangt sterk af van de leessnelheid. Bij 170 woorden per minuut halen 14 lessen de grens, waaronder Je eerste baan mbo en Kopen onder druk; Je eerste bijbaan en Je eerste maand nog steeds niet.
- De lesmakers schatten zelf 22 minuten per les (zonder checks). Het model komt voor Je eerste maandbudget dicht in de buurt; voor langere lessen ligt het hoger.

## Wat dit betekent en wat open is

- De 25-minutenregel uit v3 is nu een model, geen meting. De dunne proefles na F2 (Je eerste maandbudget) meet de echte tijd. Daarna stellen we de leessnelheid in het model bij en draaien de simulatie opnieuw; de vlaggen volgen dan vanzelf (test).
- Besluit voor de controlekamer: de eerste release uit v3 (drie lessen) haalt de grens in dit model niet. Mogelijke keuzes: (a) de regel houden en de release beginnen met Je eerste maandbudget; (b) na de proefles bijstellen; (c) een kortere wedstrijdvariant van een les (vraagt een lesmaker, buiten deze branch). Claude kiest niet zelf.
- Je eerste maand en de vmbo-variant: de lesmotor stuurt geen `right`. Een getoond antwoord na twee foute pogingen telt daar als 15 in plaats van 0. Gokken loont in de simulatie ook daar niet, maar het verschil is kleiner. Een engine-haak kan pas na de pilot (lessen zijn beschermd).
- De overige voorwaarden van IF3 (uitleg na elk antwoord, nabesprekingsbestand, bronnencheck) zijn F5 en niet door deze simulatie getoetst.
