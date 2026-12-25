# Klaar voor 18, sessie 1: "De maand dat Noa 18 wordt" (concept, 23 december 2026)

Een speelbaar concept van het grotere idee: 3 tot 4 sessies rond één leven, in plaats van losse lessen. Alleen sessie 1 is gebouwd. **Verborgen:** `noindex`, nergens gelinkt, niet in de sitemap of `lessons.json`. Het woord concept staat alleen op de docentpagina. Er is geen meting: de pagina's versturen niets (`connect-src 'none'`). Bestaande lessen en de motor zijn niet aangeraakt.

| Adres | Wat |
|---|---|
| `klaar-voor-18/sessie-1/docent.html` | **Begin hier.** Links, minuutplan, noodcodes, antwoorden, herhaling na 1 tot 2 weken, bronnen, kaarten voor thuis (print) |
| `klaar-voor-18/sessie-1/bord.html` | Het klasbord: speelt de 45 minuten |
| `klaar-voor-18/sessie-1/index.html` | De leerlingpagina, per tweetal |
| `klaar-voor-18/sessie-1/index.html?proef=1` | Zelf spelen zonder bord: de uitleg staat op de laptop, de klok is uit |
| `klaar-voor-18/sessie-1/plan.html` | De planner voor de eigen telefoon (QR-code in de les) |

Losse bestanden om met dubbelklikken te openen (demo, zonder server): `python3 tools/klaar-voor-18/losse_bestanden.py <map>`.

## Minuutplan

De bron is `PLAN` in `data.js`.

| Tijd | Fase | Duur |
|---|---|---|
| 0:00 | Intro op het bord, daarna laptops en rollen | 3:30 |
| 3:30 | Ronde 1: gok 0:50, uitleg 1:10, missie 4:00, handen 0:30 | 6:30 |
| 10:00 | Ronde 2: gok 0:45, uitleg 1:10, missie 4:30, handen 0:30 | 6:55 |
| 16:55 | Ronde 3: gok 0:45, uitleg 1:10, missie 4:30, handen 0:30 | 6:55 |
| 23:50 | **Doe het nu**: DigiD, plan met tijd en plek, of proefberekening | 9:00 |
| 32:50 | De deur (code uit de missies) | 1:00 |
| 33:50 | Eindbaas: klas tegen de Papierberg, laatste 45 s dubbel | 2:30 |
| 36:20 | Klappen tellen per rij, laatste klap samen | 1:20 |
| 37:40 | Terugblik met Yusuf | 3:00 |
| 40:40 | De vraag voor thuis | 1:50 |
| 42:30 | Speling | 2:30 |

Het blok Doe het nu staat vóór de eindbaas: loopt een les uit, dan vervalt een stuk van het spel en niet de echte stap.

## Keuzes die afwijken van S4 (Gok, kijk, doe)

- **Een verhaal met gevolgen.** Drie keuzes voor Noa veranderen geld en stress (`maand()` in `gedeeld.js`). Aan het eind kan het tweetal andere keuzes proberen (Wat als?).
- **De gok is per tweetal, met zeker of gok.** Een zekere fout komt terug bij de uitleg, in de eindbaas en in de terugblik.
- **Geen klascode.** De startcode heeft een vaste sleutel, want er is geen meting. Hij zet de laptop gelijk met het bord. Noodcodes staan op de docentpagina.
- **Niemand valt buiten het eind.** Is de missietijd om, dan komt alleen de keuze voor Noa nog. Deur, eindbaas en terugblik zijn er voor iedereen.
- **De klassenmeter werkt zonder netwerk.** Rijen tellen hun getallen op, de docent typt een getal per rij. Zo hoort niemand het laagste getal van een tweetal.
- **Spiekbriefje**: de drie zinnen van de uitleg, altijd gratis (S4 rekende er een ster voor).
- **Geluid**: bord aan, laptop uit met één schakelaar.
- **DigiD: geen link en geen QR-code.** Leerlingen typen zelf digid.nl, want dat leert de les net. De enige QR-code gaat naar onze eigen planner.

## Bestanden

`data.js` (plan, bronnen, gok, uitleg), `missies.js` (missies, deur, eindbaas, terugblik), `gedeeld.js` (geluid, startcode, Noa, geldmodel, scenes), `les.js` en `rest.js` (laptop), `bord.js`, `plan.js` (agendabestand), `docent.js`. `vormen.js` en `vormen.css` zijn kopieën van `tools/structuur-proef/missie/` (S4). `qr-plan.svg` is gemaakt met segno.

## Tests

```
node tools/klaar-voor-18/test/inhoud.mjs                          # bronnen, plan, codes, rekenwerk, taal, privacy
JSDOM=<jsdom/lib/api.js> node tools/klaar-voor-18/test/tijdmodel.mjs   # 45 minuten met vier tweetallen, zonder browser
node tools/klaar-voor-18/test/beelden.mjs <map> 1280x720      # elk scherm van de laptop
node tools/klaar-voor-18/test/bordbeelden.mjs <map> 1920x1080 # elke fase van het bord
```

De tests starten hun eigen server en houden elk verzoek naar buiten tegen.
