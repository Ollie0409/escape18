# Feitenbank: één plek voor alles wat verandert rond je 18e

Elk jaar veranderen in januari en juli bedragen en regels. Hetzelfde feit staat bij ons op veel plekken: in lessen, op pagina's en op werkbladen. De feitenbank is één lijst met die feiten, met bron, citaat en datum. Een hulpprogramma zoekt waar elk feit staat en meldt verschillen.

Dit document is voor een bestuurslid of nieuwe vrijwilliger zonder technische kennis. Je werkt samen met een AI-hulp (zoals Claude Code) die in deze map kan werken.

## Wat staat waar?

| Plek | Wat |
|---|---|
| `feiten/*.json` | De bank: 60 feiten, één bestand per thema. Dit is de enige plek waar je een feit wijzigt. |
| `feiten/index.html` | De openbare lijst "Wat verandert er rond je 18e". Verborgen: niet gelinkt, noindex. Wordt gemaakt, nooit met de hand wijzigen. |
| `feiten/download/` | Dezelfde lijst als csv (Excel) en json. Wordt gemaakt. |
| `tools/feiten/zoek.py` | Zoekt waar elk feit staat en wat afwijkt. |
| `tools/feiten/check.py` | Zegt wat te laat, verlopen of fout is. |
| `tools/feiten/bouw.py` | Maakt de pagina en de downloads. |
| `tools/feiten/uitzonderingen.json` | Plekken waar met opzet een ander getal staat, met de reden. |

## De januarironde: in twee uur

Plan de ronde tussen 15 december en 10 januari. Doe hem met twee mensen als dat kan: één leest de bron, één kijkt mee.

**Wat je nodig hebt:** toegang tot de map op GitHub, een AI-hulp met die map open, en een browser.

### Stap 1. Maak de werklijst (10 minuten)

Vraag de AI-hulp: *"Lees docs/feitenbank.md. Maak een nieuwe tak voor de januarironde. Draai `check.py --netwerk` en `check.py --werklijst` met de datum 10 januari. Laat me de lijst zien, hoogste risico eerst. Verander nog niets."*

Met `--netwerk` kijkt het programma zelf of elke bron nog bestaat en of ons citaat er nog staat. Staat het citaat er niet meer? Dan is de bron veranderd: begin daar.

### Stap 2. Lees de bronnen (60 minuten)

De AI-hulp leest elke bron en stelt per feit een nieuwe waarde voor, met een letterlijk citaat. **Jij opent zelf elke bron met risico hoog** en vergelijkt vier dingen:

- [ ] Het getal of de datum is hetzelfde als in het voorstel.
- [ ] Het jaar klopt. Veel pagina's noemen het oude en het nieuwe bedrag naast elkaar.
- [ ] De groep klopt: leeftijd, thuis of op jezelf, mbo of hbo, met of zonder toeslagpartner.
- [ ] De site is officieel: rijksoverheid.nl, belastingdienst.nl, duo.nl, digid.nl, hetcak.nl, kiesraad.nl of een andere overheidssite. Geen nieuwsbericht, vergelijkingssite of antwoord van een AI.

Bij risico midden en laag kijk je een paar feiten na. Is er iets mis? Kijk ze dan allemaal na.

Is het nieuwe bedrag nog niet bekend? Laat het oude staan en zet `volgende_check` twee weken later. Gok nooit.

### Stap 3. Werk de bank bij (15 minuten)

Vraag de AI-hulp: *"Verwerk de goedgekeurde waarden. Zet de oude waarde in `eerder`. Pas waarde, zin, geldig_van, geldig_tot, citaat, gelezen en volgende_check aan. Draai zoek.py, dan zoek.py --schrijf, dan bouw.py, dan check.py."*

### Stap 4. Los de verschillen op (30 minuten)

`check.py` noemt nu elke plek waar nog het oude bedrag staat. Per plek kies je:

1. **Aanpassen.** De AI-hulp past de les aan in `tools/lesfabriek/src/lesdata/`, controleert de antwoorden en maakt de les en de pdf opnieuw.
2. **Zo laten.** Het verhaal speelt in het oude jaar. Zet het in `uitzonderingen.json`, met de reden.
3. **De les even weghalen.** Doe dit als een fout een leerling geld kan kosten en je het vandaag niet kunt oplossen.

Let op: verandert een bedrag in een vraag? Dan verandert soms ook het juiste antwoord, de cijfercode en het antwoordblad. Speel die kamer zelf een keer.

### Stap 5. Afronden (5 minuten)

- [ ] `check.py` geeft 0 fout.
- [ ] `python3 -m unittest discover -s tests/feiten` is groen.
- [ ] Je hebt `feiten/index.html` bekeken en drie bedragen vergeleken met de bron.
- [ ] Iemand anders keurt de wijziging op GitHub goed. Pas daarna gaat hij live.

## Wat een mens altijd zelf doet

- Elke bron met risico hoog openen en vergelijken.
- Beslissen of een les live blijft.
- Goedkeuren op GitHub.
- Twijfel oplossen. Zeggen twee officiële bronnen iets anders? Kies de wet of de organisatie die het uitvoert, en schrijf het verschil bij `letop`.

## Het jaar rond

| Wanneer | Wat |
|---|---|
| Begin januari 2027 | Ov-schuld: DUO zet het bedrag van 2027 dan op de site |
| 18 maart 2027 | Verkiezingen zijn voorbij: nieuw feit kiezen |
| 15 juni tot 10 juli | Julironde: minimumloon per 1 juli, lesgeld, regels die het hele jaar gelden |
| 15 december tot 10 januari | Januarironde: zorg, toeslagen, studiefinanciering, belasting, aanmelddatums |

Draai `check.py` elke maand één keer. Zo mis je niets.

## Een feit toevoegen

Voeg alleen feiten toe die echt op een pagina staan. `python3 tools/feiten/zoek.py --wezen` toont zinnen met een getal en een officiële bron die nog niet in de bank staan.

```json
{
  "id": "verhuizing-doorgeven",
  "thema": "wonen",
  "titel": "Verhuizing doorgeven",
  "zin": "Geef je verhuizing door aan je nieuwe gemeente, uiterlijk 5 dagen nadat je bent verhuisd.",
  "waarde": 5, "eenheid": "dagen",
  "geldig_van": null, "geldig_tot": null,
  "voor_wie": "Iedereen die verhuist.",
  "bron": {"naam": "Rijksoverheid, Verhuizing doorgeven", "url": "https://www.rijksoverheid.nl/..."},
  "citaat": "Doe dit uiterlijk 5 dagen nadat u bent verhuisd.",
  "gelezen": "2026-12-23", "volgende_check": "2027-06-15", "risico": "midden",
  "zoek": {"patronen": ["(?:uiterlijk|binnen) {getal} dagen nadat"], "context": "verhui"},
  "gebruikt": []
}
```

| Veld | Uitleg |
|---|---|
| `id` | Korte naam, verandert nooit |
| `thema` | zorg, loon, studie, wonen, belasting, geldzorgen, digid, stemmen of hulp |
| `titel`, `zin` | Taalniveau B1, zonder gedachtestreepjes |
| `waarde`, `eenheid` | Een getal met punt (9.56) en "euro per uur", of een tekst zoals "1 april" met "datum" |
| `geldig_van`, `geldig_tot` | Datum als jjjj-mm-dd, of `null` als er geen begin of eind bekend is |
| `citaat` | Letterlijk van de bronpagina, hoogstens 14 woorden |
| `gelezen` | De dag waarop iemand de bron echt las. Nooit bijwerken zonder te lezen |
| `risico` | **hoog**: kost geld, een recht of een plek op school. **midden**: verwarrend, te herstellen. **laag**: achtergrond |
| `eerder` | Oude waarden, met `van`, `tot`, `citaat` en `url`. Zo herkent het programma een oud bedrag |
| `letop` | Wat een lezer ook moet weten (mag weg) |
| `uitzondering` | De bron van een uitzondering die in `zin`, `voor_wie` of `letop` staat: `naam`, `url` en letterlijk `citaat` (mag weg). Zoek bij elk feit voor wie het níét geldt: leeftijd, kind, handicap, partner, eerste dag van een kwartaal |
| `zoek.patronen` | Hoe het feit in een zin staat. `{euro}`, `{procent}`, `{getal}`, `{datum}`, `{dag}` en `{tel}` staan voor de waarde, `{..}` voor een paar woorden ertussen |
| `zoek.context` | Woord dat in de buurt moet staan. `zoek.ook_goed`: andere waarden die ook kloppen |
| `gebruikt` | Vult `zoek.py --schrijf` in: bestand en veld (of regel) |

Laat de AI-hulp de patronen maken. Kijk daarna met `zoek.py --feit <id>` of de gevonden zinnen kloppen.

## Wat de bank niet ziet

- Pdf's, video's en plaatjes. Die maak je opnieuw uit de les of uit `tools/*.html`.
- Zinnen die een feit heel anders zeggen. Lees daarom elke les nog een keer per schooljaar.
- Andere takken en mappen. Kijk daar zo: `zoek.py --tak origin/claude/opgeregeld-mvp` (de app) of `zoek.py --map <map>` (de brieven van 18 Hulp).
- Vlaanderen en Duitsland. Daar gelden andere regels. Die krijgen eigen feiten (veld `land`) als die demo's doorgaan.

De gemiddelde zorgpremie staat niet in de bank: geen enkele pagina noemt een echt bedrag. De lessen zeggen dat hun premie verzonnen is.

## Later: lessen lezen uit de bank

Tot en met 26 februari 2027 verandert er niets aan lessen, sjablonen, de motor of de gemeten vragen. Tot die tijd vergelijkt de bank alleen. Daarna, in kleine stappen:

1. **Docentteksten.** In `teacherDetail`, `teacherNote` en `teacher.faq` komt `{{feit:eigen-risico}}` in plaats van het getal. De lesfabriek vult de waarde in bij het bouwen. Eis: de gebouwde pagina is precies gelijk aan die van ervoor.
2. **Regels, uitleg en onthoudzinnen.** Eerst één les (Zorgpremie niet betaald), daarna de rest.
3. **Vragen en antwoorden.** Alleen met een rekencontrole: verandert een bedrag, dan moeten het goede antwoord, de foute antwoorden en de cijfercode nog kloppen. Gemeten start- en eindchecks pas nadat de analyse van de pilot klaar is.
4. **Losse pagina's.** 18-check, gereedschap, Klopt mijn loon? en de jaarwisselronde lezen dezelfde bank.
5. **App en 18 Hulp.** Die nemen `feiten/download/feitenbank.json` over.

Een bedrag staat dan nog op één plek. Het verhaal in een les blijft mensenwerk.

## Dit beslist Olivier

- **Licentie.** Voorstel: CC BY 4.0 voor de lijst (niet voor de lessen, die blijven CC BY-NC-SA 4.0). Tot die keuze staat op de pagina dat overnemen eerst gevraagd moet worden.
- **Openbaar maken.** De pagina is klaar, maar nergens gelinkt.
- **Wie doet de ronde** als Olivier dat niet meer doet, en wie kijkt mee.
