# Wedstrijdmodus: verschil tussen de branch en PLAN v3

Escape 18, 12 december 2026. Bouwchat op branch `claude/wedstrijdmodus`. Alleen analyse; er is geen code verwijderd of herschreven.

PLAN v3 staat sinds deze commit ook op deze branch: `docs/wedstrijdmodus-v3/` (PLAN-v3.md, REVIEW-fable.md, SAMENVATTING-v3.md, research R1 tot en met R4). PLAN v3 zegt "Er is nog niets gebouwd". Dat klopt niet: deze branch heeft volgens de oudere brief (v2) al een relay, een score, een bord, een terugval, resultaatcodes en teksten gebouwd, met 102 node-tests en 6 Playwright-tests (Chromium). Dit document zegt per eis van v3 wat er al staat, wat anders moet, wat ontbreekt en wat weg moet.

Statussen:
- **KLAAR**: voldoet aan v3.
- **AANPASSEN**: bestaat, maar wijkt af; de kolom zegt precies hoe.
- **NIEUW**: ontbreekt.
- **WEG**: gebouwd, maar v3 verbiedt of schrapt het.

Paden zonder map stonden bij het schrijven in `platform/`; "relay/" was `platform/relay/`. Sinds F0 (hoofdstuk e) staan ze in `live/` en `relay/`: `core/x.js` is nu `live/core/x.js`, `docent/` is `live/docent/`, `speel/` is `live/speel/`, `catalog.json` is `live/catalog.json`, `relay/x.js` is `relay/src/x.js`, `docs/wedstrijdmodus/` is `docs/wedstrijdmodus/` in de root.

## a. Eisen van v3 tegenover de branch

### a1. De 17 punten onder "Moet anders"

| Nr | Punt (v3) | Status | Wat er op de branch staat en wat er moet gebeuren | Bestanden |
|---|---|---|---|---|
| 1 | Score zonder snelheid en gokvoordeel | KLAAR (F2) | 30 voor goed in één keer, elke hint of foute poging kost 15, nooit onder 0 (`questionPoints`); plek op zorgscore (punten gedeeld door 30 keer de afgeronde vragen); kamers en finish alleen voor het klasdoel; geen tijd, gelijke zorgscore deelt de plek. Botsimulatie: zie SP1. | live/core/score.js, live/core/relay-core.js, live/sim/sim.mjs |
| 2 | Geen banen, geen onderkant | KLAAR (F2) | Racebanen en "Alle teams" zijn weg, ook bij het einde en op het docentenscherm. Alleen klasdoel of klasdoel plus top 3; "Bord leeg". | live/core/board.js, live/docent/bord.js, live/docent/app.js |
| 3 | Klasdoel standaard | KLAAR (F2) | Klasdoel is de standaard spelvorm in de klas (`cls.vorm`), race is één klik. | live/core/relay-core.js, live/docent/app.js |
| 4 | Speeltijd uit eindtijd, 25 minuten | KLAAR (F3) | Klaarzetten vraagt "Hoe laat eindigt de les?"; speeltijd = eindtijd min nu min 8 minuten, naar beneden afgerond, 15 tot 30, zonder eindtijd 25, onder 20 de waarschuwing "Er is weinig tijd. Kies een kortere variant." De lobby rekent mee en de start rekent opnieuw (`playMinutes`). Timer op de apparaten, harde stop via het alarm (F1). Botsimulatie met de 25-minutenregel: alleen Je eerste maandbudget haalt hem (sim-uitkomst.md). | live/core/regie.js, live/docent/app.js, live/sim/sim.mjs |
| 5 | Capaciteit, slaapveilig | KLAAR (F1, lokaal) | Geen timers meer in het object (CI-check S1); deadlines via één alarm; teamstand in SQLite of socketbijlage; korte terugval in plaats van long polling; dagplafond met noodknop; capaciteitspoort lokaal in workerd gehaald (zie b2). Open: meting op Cloudflare zelf (staging), draaiboek Workers Paid (F6). | relay/src/room.js, relay/src/beheer.js, relay/bench/capacity.mjs |
| 6 | Docentsleutel en herstel | KLAAR (F1) | Sleutel van 256 bits, alleen een hash in de klas, in het eerste bericht (socket) of de header `X-Docentsleutel` (terugval). Herstelcode van 8 plus 2 controletekens, "Kopieer herstelcode" en "Toon 10 seconden", "Les overnemen" in een nieuw tabblad, 5 pogingen dan 10 minuten dicht. E2e: herladen houdt de regie, nieuw tabblad neemt over. Open: bordvenster via BroadcastChannel (F2). | live/core/relay-core.js, relay/src/room.js, live/docent/app.js |
| 7 | Klassen aanmaken begrensd | KLAAR (F1, bewaking F6) | IP-teller weg. Rate-limitbinding van Cloudflare (`KLAS_LIMIET`, 10 per minuut per IP; wij bewaren niets), dagplafond 60 (gratis) of 600 (betaald) in het beheerobject, noodknop gaat vanzelf om bij het plafond, meldingen bij 50 en 80 procent vastgelegd in het beheerobject. De GitHub Action die meldt staat klaar maar uit (F6b, zie VE10). | relay/src/worker.js, relay/src/beheer.js |
| 8 | Privacytekst exact | KLAAR (F5, concept) | `live/docs/privacy.html` is nu de tekst uit v3 6.2 (variant A): Cloudflare, GitHub Pages (leerlingen via QR of korte link komen er niet), Google doet niet mee; de eerste keuze per vraag als code van de optie; tellingen met de eerlijke zin over rustige weken; bewaartermijnen; de zin "Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen."; rollen als voorstel voor de jurist; de vier juristvragen als poort. Eén afwijking, gemarkeerd: de bordroute stuurt geen tellingen (zie DM5); geaccepteerd door de controlekamer op 12 december (F6a). Sinds F6a: "Aan een telling is niet te zien welke klas dat was." en "De live-modus kent alleen de wedstrijd." privacy-site-concept.md vat dezelfde feiten samen. Beide "Concept, wacht op akkoord". Test DM4 vergelijkt de getallen met de code. | live/docs/privacy.html, docs/wedstrijdmodus/privacy-site-concept.md, relay/test/f5.test.mjs |
| 9 | Tellingen per ISO-week, drempel 5 | KLAAR (F5, F6a) | Zie DM5. Sinds F6a telt de week in Nederlandse tijd (Europe/Amsterdam, zomer- en wintertijd), niet in UTC. | relay/src/tellingen.js |
| 10 | Nabespreking overleeft het wissen | KLAAR (F3) | Bij het einde stuurt de relay één keer `eindstand` naar het docentapparaat (alleen de docent). Podium, klasresultaat en nabespreking draaien daarna lokaal in het geheugen van dat tabblad; "Nu wissen" en het alarm wissen de klas, de nabespreking blijft staan (e2e). Niets in sessionStorage na het einde. | live/core/relay-core.js, live/docent/app.js |
| 11 | Uitlichten pas bij 80 procent | KLAAR (F3) | Verdeling per optie, goede antwoord en uitlegzin pas als 80 procent van de teams de vraag voorbij is (antwoord, kamer klaar of finish), ook in de heatmap op het docentenscherm; daaronder alleen de vraag en "Bespreek: wat zou jij kiezen, en waarom?". Nooit "vaakst gekozen foute optie" (besluit controlekamer). E2e met 70 en 80 procent. | live/core/regie.js, live/docent/bord.js |
| 12 | Bordroute licht, geen service worker | NIEUW | Geen bordroute. De branch wijzigt wel de service worker van `platform/` (zie WEG-lijst). | |
| 13 | Eigen kort domein | NIEUW | Relay op `workers.dev`, pagina's op GitHub Pages (`ALLOWED_ORIGINS`). Geblokkeerd op het geldbesluit. | relay/wrangler.toml |
| 14 | Pilot dicht | AANPASSEN | Vlag `wedstrijd: false` en padbewaker staan er. Maar de branch wijzigt `platform/` (ook `sw.js`, `precache-manifest.json`, `catalog.json`, `core/config.js`), en dat is in v3 een beschermd pad op de pilotoorsprong. CI-pilotpoort, testsleutel en datumslot ontbreken. | tools/padbewaker.py, sw.js, precache-manifest.json |
| 15 | Lesgebeurtenissen getoetst | AANPASSEN | E2e met echte lessen in een iframe op dezelfde oorsprong (Chromium) bewijst `answer` (kamer, vraag, eerste keer goed, pogingen, hint, keuze, seconden), kamer en einde. Niet getoetst: Firefox en WebKit, of `choice` de eerste keuze is, en laden vanaf een eigen oorsprong. | tests/e2e/specs/wedstrijd.spec.mjs |
| 16 | Schatting en volgorde | AANPASSEN | De branch volgde de fasen van v2 (relay, score, UI, terugval, teksten). Volgorde wordt die van v3; zie hoofdstuk c. | ONTWERP.md, LOG.md |
| 17 | Klikbaar model naar drie docenten | NIEUW (mensen) | Niet gedaan: Claude kan het model maken, maar drie docenten buiten de pilotscholen moeten het bekijken en de vier keuzevragen beantwoorden (v3 9.1, vóór F3). Op aanwijzing van de controlekamer is F3 toch op de branch gebouwd; de uitkomst van het model en de dunne proefles kan F3 nog veranderen. | |

### a2. MUST-lijst

| Code | Eis (v3) | Fase | Status | Wat er staat en hoe het anders moet | Bestanden |
|---|---|---|---|---|---|
| SP1 | Score 30, min 15 per fout of hint, zorgscore | F2 | KLAAR (F2) | `questionPoints` (relay, leerling en simulatie gelijk), zorgscore, gedeelde plekken, geen tijd. Lesgebeurtenis `right` toegevoegd aan de witte lijst (een getoond antwoord is 0); Je eerste maand en de vmbo-variant sturen geen `right`: daar telt een getoond antwoord als goed bij de tweede poging (15), gokken loont ook daar niet. Botsimulatie met 1.000 runs (zorgvuldig boven gokker), 10.000 runs (tempo-neutraal) en per vraag met het echte aantal opties: groen voor alle 21 lessen (sim-uitkomst.md, relay/test/sim.test.mjs). | live/core/score.js, live/sim/sim.mjs, relay/test/score.test.mjs, relay/test/sim.test.mjs |
| SP2 | Klasdoel standaard, rustige stand, "Ik val in" | F2 | KLAAR (F3) | Klasdoel standaard, race met één klik, ook tijdens de les. "Ik val in" op de leskaart: meteen een wedstrijd met het klasdoel (de rustige stand), 25 minuten of tot de eindtijd, 20 teams, "de klas ziet mijn scherm", zonder verdere keuzes (e2e). | live/core/relay-core.js, live/core/board.js, live/docent/app.js, live/speel/app.js |
| BO1 | Klasdoel plus top 3, alles te verbergen | F2 | KLAAR (F2) | Klasdoelstand (lestitel, balk, resterende minuten), racestand met top 3 op zorgscore pas na 3 teams met kamer 1, gelijke plekken samen, hooguit 6 namen en dan "en nog n teams", "Bord leeg" (titel, tijd kan ook weg). Ververst binnen 2 s (e2e). E2e met 5, 15 en 20 bots en met 6 teams op één gedeelde plek, op 1920x1080, 1280x720 en 1024x768: past op het scherm, nergens een naam buiten de top 3. 30 bots vraagt ophogen in de klaarzetpagina (F3). | live/core/board.js, live/docent/bord.js, live/docent/bord.css |
| BO2 | Nooit een onderkant | F2 | KLAAR (F2) | Geen banen, geen plek boven 3, geen "laatste", geen punten naast namen buiten de top 3, ook niet op het docentenscherm: teamlijst alfabetisch met alleen de verbinding, geen "Zit vast", geen resultatentabel of CSV per team in een wedstrijd (alleen het klasresultaat). Scan in e2e (`neverABottom`) en eigenschapstest met 400 willekeurige klassen. | live/docent/app.js, live/core/board.js, relay/test/board.test.mjs |
| BO4 | Leesbaar op elk digibord | F5 | AANPASSEN (F5: 7:1 tijdens het spel) | Schermafdrukken bord-klasdoel.png en bord-top3.png (1920x1080); e2e op 1024x768, 1280x720 en 1920x1080: past op het scherm, tekst minstens 3 procent van de schermhoogte. F5: kopjes en de joinregel op het bord van grijs naar inkt; axe met de AAA-contrastregel (7:1) op het bordvenster tijdens het spel zonder meldingen (e2e). Open: fletsfilter (30 procent minder contrast) en de achterste rij in een proefles. | live/docent/bord.css, tests/e2e/specs/wedstrijd-f5.spec.mjs |
| BO5 | Scoreregel in één zin | F2 | KLAAR (F2) | Beide zinnen letterlijk op het bord: racestand bij de start (tot de top 3 er is) en in elke pauze, klasdoelstand altijd. De oude regel is weg uit de docentuitleg; test op "Snel zijn telt". B1-check van de hele uitleg in F5. | live/core/board.js, live/docs/docentuitleg.html |
| BO6 | Eindvolgorde | F2 | KLAAR (F3) | Racestand: podium van de top 3, hooguit 20 s, over te slaan; daarna het klasresultaat en met één klik de nabespreking (DO7) op het bord en in het bordvenster. Klasdoelstand: geen podium. Nooit een volledige lijst. | live/docent/bord.js, live/docent/app.js |
| LE1 | QR, korte link, code van 7 tekens | F2 | KLAAR (F4, op het domein zelf na) | Code van 7 tekens met controletekens (F1), QR lokaal. F4: de link op bord, QR en kopieerknop is de korte link `<oorsprong>/k/<code>` (`kort: true` in live/core/config.js); Worker en dev-server sturen die door naar `speel/?klas=<code>`, ook met spaties, streepjes of kleine letters; `/k` zonder code gaat naar de startpagina. E2e leest de QR uit en opent de link. Open: de link op het eigen domein zelf (VE8, geldbesluit). | live/core/protocol.js, relay/src/shared.js, live/docent/app.js |
| LE2 | Teamnaam uit de vaste lijst | F2 | KLAAR (F2, op de docentcontrole na) | De relay kent de eerste vrije naam toe; naam wisselen is weg (frame `name` bestaat niet meer, LE5 in de backlog). Open: controle van de lijst door een echte docent vóór de dunne proefles. | live/core/relay-core.js, live/speel/app.js |
| LE3 | Statusbalk zonder rang | F2 | KLAAR (F2) | Teamnaam, eigen punten, in racestand de eigen zorgscore, klasdoel ("Klasdoel: 12 van 30 kamers"), tijd in hele minuten; geen rang, geen seconden. Klasdoel gehaald en meldingen via de live-regio. | live/speel/app.js, live/speel/index.html |
| LE4 | Herladen zonder verlies | F2 | KLAAR (F4) | Teamtoken, volgnummers, geen dubbeltelling: klaar. F4: zegt de relay zelf dat de les voorbij is, dan laadt de shell na 3 s de les uit, stuurt niets meer en haalt alle sleutels van shell, transport en lesbrug (`e18p.*`) en van de les (`e18-*`) uit sessionStorage, plus de lege wachtrij `e18q` van de les; ook bij "Deze les bestaat niet meer". Wat het eindscherm toont (punten, resultaatcode) blijft in het geheugen; de verbinding blijft open (zonder opslag), zodat de docent niet elk team offline ziet gaan. Zonder verbinding blijft alles staan, want dan is de resultaatcode nodig. E2e: na het einde geen sleutel meer. | live/speel/app.js, tests/e2e/specs/wedstrijd-f4.spec.mjs |
| DO1 | Klaarzetten in 60 s | F3 | KLAAR (F3, route in F4, tellen in F5) | Eén scherm na "Start klas" met Wedstrijd: variant (als de catalogus varianten heeft), "Hoe laat eindigt de les?", spelvorm, "Ziet de klas uw scherm?" (standaard ja), tot 20 of 30 teams, testsleutel tot 26 februari 2027; keuzes alleen in sessionStorage. E2e: QR binnen 60 s met hooguit 6 klikken. F4: "Hoe spelen de leerlingen?" met "Op laptops of Chromebooks" (standaard) en "Alleen het bord"; bij het bord verdwijnen spelvorm, "Ziet de klas uw scherm?", teams en testsleutel en gaat de knop naar de bordroute (IF2). F5: "Tellen voor lesverbetering" met één zin uitleg, standaard aan, per klas uit te zetten (alleen bij laptops; "Ik val in" telt mee). Open: drie mensen proberen het zonder uitleg (klikbaar model, 9.1). | live/docent/index.html, live/docent/app.js, live/core/regie.js |
| DO2 | Netwerktest | F4 | KLAAR (F4, op het domein zelf na) | Eigen pagina `live/netwerktest/` met één knop en vier onderdelen: deze website, de live-modus via HTTPS, de snelle verbinding (WebSocket) en de reserveverbinding (een korte POST, zoals de terugval). Groen, oranje ("werkt via de reserveverbinding") of rood, met het woord erbij en één zin B1 per onderdeel; het blok "Voor ICT" noemt het domein (uit de pagina zelf, dus later vanzelf het eigen domein) en poort 443, en licht op bij oranje en rood. Slaat niets op (e2e). Link bovenaan het docentenscherm, op de startpagina en in de hulp. De relaycheck op het docentenscherm blijft. E2e: alles aan groen, WebSocket geblokkeerd oranje, relay geblokkeerd of uit rood. | live/netwerktest/, tests/e2e/specs/wedstrijd-f4.spec.mjs |
| DO3 | Heatmap per vraag | F3 | KLAAR (F3) | Tabel per vraag (nooit per team): voorbij (n van N), in één keer goed, na hint of tweede poging, 0 punten; vanaf 3 antwoorden, afgerond op 10 procent, kleur alleen naast het getal. Keuzes per optie en het goede antwoord pas bij 80 procent voorbij (DO6). Zonder "vaakst gekozen foute optie" (besluit controlekamer; de les stuurt de eerste keuze wel mee: `choice` is `q.first` in de motor van de lessen met een databestand). Teams die de docent uit de les haalde tellen niet mee. Ververst bij elke teamupdate, hooguit eens per seconde. Schermafdruk docent-heatmap.png. | live/core/regie.js, live/docent/app.js |
| DO5 | Pauze: kijk naar het bord | F2 | KLAAR (F2, terugval 10 s) | Laag "Kijk even naar het bord" met focus, les inert, tijd stopt, bord toont "Pauze" met de scoreregel. Open: op de terugval komt de pauze pas bij het volgende verzoek (hooguit 10 s, eis 5 s; besluit gevraagd sinds F1). | live/speel/app.js, live/docent/bord.js |
| DO6 | Uitlichten zonder verklappen | F3 | KLAAR (F3) | Eén klik vanuit de heatmap: de klas gaat op pauze, het bord toont de vraag; onder 80 procent alleen "Bespreek: wat zou jij kiezen, en waarom?", daarboven het deel per optie (afgerond op 10), het goede antwoord met woord en icoon en de uitlegzin. Na het einde altijd volledig. "Klaar met uitlichten" of "Verder" zet het spel terug. Nooit wie wat koos (e2e met 70 en 80 procent, geen teamnaam). | live/core/regie.js, live/docent/bord.js, live/docent/app.js |
| DO7 | Nabespreking van drie begrippen | F3 | KLAAR (F3, inhoud F5) | De drie vragen met het laagste deel goed in één keer (vanaf 3 antwoorden), elk met begrip, één uitlegzin en een bespreekvraag; nooit twee keer dezelfde vraag. Onder 5 teams "Om nog even te bespreken". Werkt na het wissen (e2e). F5: de tekst komt uit het nabesprekingsbestand van de les (`live/nabespreking/<slug>.json`) met de bron eronder ("Bron: Wijzer in geldzaken"); zonder bestand uit het lesbestand. Ook in de bordroute. | live/core/regie.js, live/docent/app.js, live/docent/bord.js, live/bordroute/app.js, live/nabespreking/ |
| DO8 | Timer en harde stop | F2 | KLAAR (F2) | Harde stop door het alarm 30 s na 0 (F1); leerling ziet bij 0 "Maak je vraag af" en speelt door, de afdekking komt pas als het einde niet aankomt; tijd in hele minuten op leerlingschermen en bord; meldingen alleen bij 5 en 1 minuut; wedstrijd standaard 25 minuten. | live/speel/app.js, live/docent/app.js |
| DO9 | Teambeheer licht | F3 | KLAAR (F3) | "Teams beheren": uit de les halen (terug te draaien, punten blijven, telt niet voor klasdoel, top 3 en heatmap; het team ziet "Jullie team doet even niet mee"), terugzetten, andere naam (de eerste vrije uit de lijst, geen vrije tekst). Toelaten na het slot ("1 team wacht") uit F1. Het bord hoeft zich niet te verbergen: beheer staat in een eigen paneel zonder punten, en het bord kan in een eigen venster. Toelaten per team bestaat in de relay, de knop laat nu iedereen toe. | live/core/relay-core.js, live/docent/app.js, live/speel/app.js |
| DO10 | Docentuitleg van één A4 | F5 | KLAAR (F5, concept) | Herschreven: klasdoel standaard, top 3 op zorgscore, nergens een ranglijst, scoreregel in één zin, speeltijd uit de eindtijd (8 minuten nabespreking, 15 tot 30, anders 25), laptops eerst, "computer aan het bord", netwerktest vooraf, teams (oneven klas, drietal, afwezige partner, laatkomers), plan B (resultaatcodes, bordroute als noodroute), voorlezen (Edge en Chromebook), privacy in drie zinnen. E2e (Chromium) maakt er een pdf van: 1 pagina. Claim-, streepjes- en zinslengtecheck in f5.test.mjs. Open: de docent van de testles leest hem vooraf. Sinds F6 in `live/docs/` (in de bundel); `live/docent/hulp.html` stuurt door. | live/docs/docentuitleg.html |
| DO16 | Docentsleutel en herstelcode | F1 | KLAAR (F1, F2, F3) | Zie punt 6. F3: bordvenster `bord.html` via BroadcastChannel: herlaadveilig (vraagt de stand bij het laden), geen sleutel (leest geen opslag, wist een gekopieerde sessionStorage, CSP zonder verbindingen), geen bediening (alleen "Volledig scherm"); e2e controleert alle berichten op sleutel en herstelcode. "Toon 10 seconden" alleen als de klas het scherm niet ziet. | live/docent/bord.html, live/docent/bord-venster.js, live/docent/app.js |
| IF1 | Eén laptop per team | F4 | KLAAR (F4, op de handtest na) | Startpagina, docentenscherm en hulp noemen laptops en Chromebooks eerst; een telefoon "kan ook, als de school dat toestaat" (route T blijft optioneel, er is dus geen blokkade of waarschuwing voor telefoons). E2e op 1366x768 (Chromebook), 1280x800 en 390x844: geen zijwaarts scrollen, les en balk in beeld, meedoen met alleen het toetsenbord, korte link en QR; beheerde Chromebook in gastmodus nagebootst (localStorage geblokkeerd, alleen sessionStorage). Test op `live/`: geen camera, microfoon, sensoren, trilfunctie of locatie, en de leerlingkant schrijft nooit localStorage; de bundel stuurt `Permissions-Policy` zonder camera en sensoren mee. De hele live-suite draait in CI in Chromium, Firefox en WebKit op 1366x768. Open: één handtest op een echte beheerde Chromebook in een proefles (mensen). | live/index.html, live/docent/, tests/e2e/specs/wedstrijd-f4.spec.mjs, relay/test/f4.test.mjs |
| IF2 | Bordroute licht | F4 | KLAAR (F4, licht; tellingen in F5) | `live/bordroute/?les=<slug>`: de klas speelt samen één les op het bord, de docent klikt het antwoord. Vanuit het klaarzetscherm ("Alleen het bord") of direct. De les laadt achter het startscherm, dus na het laden is geen netwerk nodig: geen relay, geen service worker, geen opslag (na het einde ook de sleutels van de les weg). Klasdoel (één klas: afgerond 1 x kamers x 0,6), pauze, 5 minuten erbij, "Verberg de tijd", bij 0 "Maak de vraag af" en 30 s later het einde; einde met klasresultaat, per vraag "in één keer goed: ja, nee of niet gedaan" en "Om nog even te bespreken" (tot drie begrippen, aangevuld met de bespreekvragen van de les). Tekst: "Werkt zonder leerlingapparaten. Het bord heeft bij de start internet nodig."; "Noodroute". Alleen lessen met de wedstrijdvlag, nooit Route 18 of Verzekerd. Stemkaarten A tot en met D (letter plus vorm) als afdrukpagina, opslaan als pdf via Afdrukken. E2e: de echte les Je eerste maandbudget helemaal gespeeld in een browser die na het laden offline gaat; alle bediening met alleen het toetsenbord; tijd met een nagebootste klok; tellingen per vraag; axe. Niet gebouwd, met reden: tellingen aan het eind (DM5 bestaat pas in F5); handen of stemkaarten tellen bij uitlichten (optioneel in v3, niet in deze lichte versie); een stemkaarten-pdf als bestand (de afdrukpagina geeft dezelfde pdf, en een pdf in de bundel zou bij elke tekstwijziging opnieuw gemaakt moeten worden). De les zelf met alleen het toetsenbord spelen is werk van de les (de lessen zijn nog niet getoetst, TO9). | live/bordroute/, live/core/regie.js, live/docent/app.js |
| IF3 | Wedstrijdcheck per les | F5 | AANPASSEN (F5: maandbudget klaar) | Vlag standaard uit; alleen Je eerste maandbudget heeft hem (botsimulatie, 25 minuten). F5: nabesprekingsbestand `live/nabespreking/maandbudget.json` met per vraag (12) een begrip, een uitlegzin en een bespreekvraag (B1), een bron of CONTROLEER, controledatum 12 december 2026. Bronnen alleen wat met WebFetch te openen was: drie pagina's van Wijzer in geldzaken. nibud.nl gaf een fout; vraag maandplan/check ("elke week je saldo checken") staat op CONTROLEER. CI-test: elke les met de vlag heeft een volledig bestand met betrouwbare bronnen, en alle opties zijn letters (wat de tellingen bewaren). Open: inhoudscheck door een mens; de andere twee lessen van de eerste release halen de 25 minuten niet (sim-uitkomst.md), besluit eerste release. | live/nabespreking/, relay/test/f5.test.mjs |
| IF4 | Vmbo- en mbo-varianten | F2 | AANPASSEN (keuze KLAAR in F3) | Catalogus: `variantOf` bij de drie varianten; het klaarzetscherm toont de varianten van een les en laat alleen een variant met de wedstrijdvlag kiezen (e2e met een aangepaste catalogus in de browser). Klasdoel, heatmap en nabespreking volgen de rooms en vragen van de gekozen les. Geen variant heeft nu de wedstrijdvlag (sim-uitkomst.md), dus een echte e2e per variant wacht op het besluit over de eerste release. | live/catalog.json, live/docent/app.js |
| VE1 | Geen vrije tekst | F1 | AANPASSEN | Witte lijst en docentopdrachten als vaste lijst; F2: `sec` per vraag, kamer en slot valt bij binnenkomst weg, `right` (ja of nee) erbij, frame `name` weg, `vorm` alleen uit een vaste lijst. Open: fuzz-test. | live/core/protocol.js |
| VE2 | Klas op slot na de start | F1 | KLAAR (relay, F1) | De start zet de klas op slot; een nieuw team wacht (`wait`), de docent ziet "1 team wacht" en laat toe met één klik. Slot kan ook eerder aan (`lock`). Volledige teambeheerlaag in F3 (DO9). | core/relay-core.js, docent/app.js |
| VE3 | Limieten per klas | F1 | KLAAR (F1, UI F3) | 20 teams, in het klaarzetscherm op te hogen tot 30; 1 bericht per seconde per verbinding met pieken tot 10; mislukte codepogingen tellen tegen `CODE_LIMIET`. Capaciteit bij 30 teams gemeten (zie h). E2e: bord met 30 bots. | live/docent/app.js, relay/src/room.js, relay/bench/capacity.mjs |
| VE4 | Codes met controletekens | F1 | KLAAR (F1) | 5 plus 2 controletekens (HMAC met `CODE_GEHEIM`), zonder 0, O, 1, I en L; de Worker controleert ze vóór een object. De les krijgt de eerste 5 tekens. | core/protocol.js, relay/src/worker.js, speel/app.js |
| VE5 | WebSocket plus korte terugval | F1 | KLAAR (F1) | Long polling is weg. Terugval met korte verzoeken: `POST zend` en `GET stand`, teams elke 10 s, docent elke 3 s, na het einde niet meer; socket die niet binnen 5 s opent of twee keer meteen wegvalt: terugval; elke 2 minuten terug proberen. Gemeten: circa 3.500 verzoeken per terugvalklas. Afwijking: de pauze bereikt een team op de terugval pas bij zijn volgende verzoek (hooguit 10 s), DO5 vraagt 5 s. | core/transport.js, relay/src/room.js |
| VE6 | Offline en resultaatcodes | F4 | KLAAR (F2, F4) | Wedstrijdcode versie 2 (12 tekens): aantallen vragen met 30, 15 en 0 punten, kamers, klaar en naam; geeft precies punten en zorgscore van de leerling (test over alle lessen). Een code van versie 1 wordt duidelijk geweigerd ("oudere versie"). F2: e2e "relay halverwege uit, codes invoeren, eindstand klopt" (wedstrijd.spec.mjs). F4: zonder leerlingapparaten de bordroute (IF2), die na het laden offline werkt; LE4 wist pas als de relay het einde bevestigt, zonder verbinding blijft de code beschikbaar. | live/core/resultcode.js, relay/test/resultcode.test.mjs |
| VE7 | Pilotslot en pilotpoort | F0, F1 | KLAAR (F1, veld F3) | Runtime-slot in de Worker: vóór `OPEN_VANAF` alleen met `PROEF_SLEUTEL`, daarna `OPENBAAR` of de sleutel; Route 18 en Verzekerd altijd geweigerd; noodknop. F3: invoerveld "Testsleutel" (wachtwoordveld, alleen tot 26 februari 2027) in het klaarzetscherm, bewaard in sessionStorage `e18p.proef`. | relay/src/shared.js, relay/src/worker.js, live/docent/app.js |
| VE8 | Eigen kort domein | F4 | AANPASSEN (F4: alles klaar behalve het domein zelf) | Eén Worker voor pagina's, lessen en relay: Workers static assets serveren de deploybundel (`relay/bundle.mjs`, zie a3) op dezelfde oorsprong als de relay; `live/core/config.js` in de bundel neemt de relay van de eigen oorsprong, en de Worker laat pagina's van zijn eigen oorsprong altijd toe. Daardoor is het domein één regel in `relay/wrangler.toml` (`routes = [{ pattern = "...", custom_domain = true }]`, nu met `#`) en staat het nergens anders. Korte link `/k/<code>` (LE1). Tot het domein er is: workers.dev als staging (niet gedeployd, besluit controlekamer) en lokaal. Draaiboek voor Olivier in relay/README.md (account, inloggen zonder token in een chat, token met minimale rechten, geheimen, staging, domein, rate-limitregel, controles). E2e: de bundel geserveerd zoals de Worker dat doet, alle verzoeken van docent, leerling en les naar die ene oorsprong; workerd-test op de paginaroutes. Wacht op Olivier: geldbesluit domein, Cloudflare-account, akkoord eerste deploy. Test "netwerktest groen via het eigen domein" kan pas met het domein. | relay/bundle.mjs, relay/wrangler.toml, relay/src/worker.js, relay/README.md |
| VE9 | Slaapveilig en capaciteitspoort | F1 | KLAAR (F1, lokaal) | S1-check in CI, alarmen, bijlagen, slaapharnas (object bij elke gebeurtenis opnieuw opgebouwd: zelfde klas, zelfde berichten), capaciteitspoort lokaal gehaald en in CI (zie b2). Open: meting op staging met de verbruiksanalyse van Cloudflare, vóór de dunne proefles. | relay/src/room.js, relay/bench/ |
| VE10 | Rate-limit, dagplafond, bewaking | F1, F6 | KLAAR (F1, F6b; staat uit tot er een account is) | Zie punt 7. F6b: `relay/gebruiksmelding.mjs` en `.github/workflows/gebruiksmelding.yml` (alleen met de hand; zonder geheimen eindigt hij goed zonder iets te doen) melden met een issue bij 50 en 80 procent van een daglimiet, of boven een geschatte 10 dollar per maand op Workers Paid; getest tegen een vast voorbeeldantwoord. Open: Olivier maakt een token met alleen Account Analytics: Read en zet de twee geheimen (relay/README.md, Gebruiksmelding); de veldnamen van de Cloudflare-datasets worden bij de eerste run gecontroleerd. | relay/src/beheer.js, relay/src/worker.js, relay/gebruiksmelding.mjs, relay/test/gebruiksmelding.test.mjs |
| VE11 | Overstap Workers Paid getest | F6 | DEELS (F6b) | De schakelaar `PLAN` bestond al (wrangler.toml, `relay/src/shared.js`): één code, alleen het plafond (60 of 600) en de bewaking veranderen. `relay/test/plan.test.mjs` draait de klasstroom en het plafond op beide plannen. Open, met reden: de hele e2e-suite onder beide plannen en de oefening met een gesimuleerde limietfout kunnen pas op staging (Cloudflare-account nodig). | relay/test/plan.test.mjs |
| DM1 | Nooit-opslaan-lijst als test | F5 | KLAAR (F5) | Test na een botles: klasobject (tabellen klas en team, alleen toegestane velden, geen seconden per vraag, geen mening), en het tellingenobject (alleen de kolommen k, week, eind, v en de toegestane velden; geen klascode, team-id of teamnaam). `wrangler.toml`: observability uit en `logpush = false` (getest); geen `console.*` in relay/src (getest). Het beheerobject had al zijn eigen test. | relay/test/tellingen.test.mjs, relay/wrangler.toml |
| DM2 | Wissen en "Nu wissen" | F1 | KLAAR (F1, zonder tellingen) | Alarm 10 minuten na het einde en na 12 uur; "Nu wissen" (`wipe`); alle verbindingen dicht met `gone`; daarna nul tabellen en nul rijen (getest); de code zegt "Deze les bestaat niet meer". Open: tellingenbijdrage vóór het wissen (DM5, F5). | relay/src/room.js |
| DM3 | Geen externe verzoeken | F5 | KLAAR (F5) | Onderzoekslogboek weg uit `live/`: geen Google-adres in config, geen vinkje, nooit `r=1`, relay-core zet `research` altijd op false. Pilotpoort regel 7: geen script.google.com, googleusercontent of googleapis in `live/` en in de bundel buiten de byte-identieke lessenkopie; `_headers` geeft elke lesmap een tweede CSP met `connect-src 'self'`, zodat een les in de bundel Google nooit bereikt. E2e: alle verzoeken van een hele les (docent, bordvenster, leerling met de echte les, met die extra CSP) naar de ene oorsprong, nooit Google. | live/, tools/pilotpoort.py, relay/bundle.mjs, tests/e2e/specs/wedstrijd-f5.spec.mjs |
| DM4 | Privacypagina en A4 voor ICT | F5 | KLAAR (F5, concept) | Privacypagina zie punt 8. A4 voor school-ICT `live/docs/ict.html`: domein als plaatshouder, alleen HTTPS op poort 443, WebSocket met terugval op korte HTTPS-verzoeken, geen CDN of Google, Cloudflare met EU-opslag en logs uit, geen accounts of cookies, wat waar staat, de nooit-lijst, "Mail ons", netwerktest en verklaring; 1 pagina A4 (e2e). Test vergelijkt de getallen op de pagina (5 teams, 5 lessen, 12 maanden, 10 minuten, 12 uur) met de constanten in de code, en `STATISCH_VIA` in wrangler.toml met de variant van de tekst. Online pas na akkoord van Olivier. | live/docs/privacy.html, live/docs/ict.html, relay/test/f5.test.mjs |
| DM5 | Anonieme tellingen licht | F5 | KLAAR (F5, op twee tellers na) | Tellingenobject `Tellingen` (één Durable Object, EU, vaste naam, binding `TELLINGEN_DO`, migratie v3). Bij het wissen ("Nu wissen", 10 minuten na het einde of het vangnet van 12 uur) geeft relay-core de klas één keer aan de host; `bijdrage()` maakt er een telling van en het klasobject stuurt die vóór `deleteAll` (mislukt het, dan vervalt hij). Alleen een gestarte wedstrijd, tellen aan (standaard; uitzetten in het klaarzetscherm), geen oefenklas (gemaakt met de testsleutel), minstens 5 teams; een vraag vanaf 5 antwoorden; eerste keuzes alleen als lettercode. Sleutel ISO-week (in Nederlandse tijd sinds F6a), les, variant, spelvorm (en vraag). les_week: lessen, teams, finish, kamers, hints, einde, terugval, herverbindingen. Wissen: alarm in het object, elke dag zolang er rijen zijn, alles waarvan de week meer dan 12 maanden geleden eindigde. Export `GET /api/export` met `EXPORT_SLEUTEL`, alleen cellen vanaf 5 lessen en (compliancetoets v3) alleen van gesloten weken: 2 dagen na het einde van de week, daarna geen bijdragen meer, dus geen verschil tussen twee exports. Schakelaar `TELLINGEN` in wrangler.toml. Capaciteit: 1 DO-verzoek en 13 rijen per getelde klas. Niet gebouwd, met reden: teller "lessen met ingevoerde resultaatcodes" (de relay ziet die codes niet; v3 7.4 punt 5 laat de betrouwbaarheidstellers als eerste schrappen); tellingen van de bordroute (één team, onder de drempel van 5; de privacytekst zegt dat nu). | relay/src/tellingen.js, relay/src/room.js, relay/src/worker.js, live/core/relay-core.js, relay/test/tellingen.test.mjs |
| T-eisen | TO1 tot en met TO7 als eisen | F2 tot F5 | AANPASSEN (F5: kern getoetst) | F5 e2e: axe (WCAG 2.1 A en AA) zonder ernstige of kritieke meldingen op docent (kiezen, klaarzetten, wachtruimte, spel, nabespreking), bord in het docenttabblad, bordvenster (spel, pauze, nabespreking), leerling (meedoen, wachten, pauze), bordroute, netwerktest, startpagina en de drie docs-pagina's (licht en donker); klaarzetten en meedoen met alleen het toetsenbord met zichtbare focus bij elke stap (het tijdveld kreeg een eigen focusrand); minder beweging op bord, leerling en docent. Open: 200 procent zoom, 320 pixels, kleurenblindfilters, meting van aanwijsgebieden, toetsenbordscript voor een hele les (de lessen zelf zijn niet getoetst). | tests/e2e/specs/wedstrijd-f5.spec.mjs, live/docent/app.css |
| TO8 | Statusberichten basis | F5 | KLAAR (F5, basis) | Pauze als alertdialog met focus op de leerling, `role="status"` voor wachten en pauze op het bord, `role="timer"` voor de tijd, klasdoel als tekst (`bGoalText`) naast de balk, top 3 als tekst, paginataal nl (e2e). | live/speel/, live/docent/bord.js |
| TO9 | Toegankelijkheidsverklaring | F5 | KLAAR (F5, concept) | `live/docs/toegankelijkheid.html`: de zin over de lessen bovenaan, wat, hoe en wanneer getoetst, bekende beperkingen, contact (plaatshouder). Gelinkt vanaf start, privacy en ICT-A4. | live/docs/toegankelijkheid.html |

### a3. Architectuur, slaapregels en pilotpoort

| Onderdeel (v3) | Status | Wat er staat en hoe het anders moet | Bestanden |
|---|---|---|---|
| Code in `live/` en `relay/`; `platform/` blijft gelijk aan main (4.8 regel 2) | KLAAR (F0) | Alles staat nu in `platform/` (relay, core, docent, speel, docs). Verhuizen naar `relay/` en `live/` (met `live/core/` als kopie met herkomstregel) en `platform/` terugzetten naar main. | platform/ (59 bestanden) |
| Eén Worker met statische bestanden en byte-identieke lessenkopie | KLAAR (F4, lokaal en in workerd) | `relay/bundle.mjs` maakt `relay/dist/site/` (niet in git): `live/` zonder `live/sim/`, de lessen met de wedstrijdvlag (nu alleen maandbudget; nooit Route 18 of Verzekerd, ook niet met `--lessen alle`) blob voor blob uit `origin/main`, de root-`config.js`, `_headers`; plus `dist/bundel.json`. `wrangler.toml` `[assets]` serveert die map vóór de Worker; `/`, `/k` en `/k/<code>` gaan naar de Worker. `npm run deploy` = bundel, pilotpoort met `--bundle`, wrangler deploy. Gedeployd is er niets. | relay/bundle.mjs, relay/wrangler.toml, relay/src/worker.js |
| Routes `/api/klas`, `/ws`, `/zend`, `/stand`, `/herstel`, `/netwerktest`, `/export`, `/status` | KLAAR (F1, `/export` in F5) | Alle routes; `GET /api/export` met de exportsleutel (F5). | relay/src/worker.js |
| Klasobject: SQLite, jurisdictie `eu`, hibernation, alarm | KLAAR | Werkt en is in workerd getest (EU-jurisdictie lokaal niet te testen). | relay/worker.js, relay/room.js |
| Beheerobject (dagteller, noodknop) | KLAAR (F1) | `Beheer`: telling per UTC-dag (2 dagen bewaard), plafond, noodknop, meldingen. | relay/src/beheer.js |
| Tellingenobject | KLAAR (F5) | `Tellingen` in relay/src/worker.js om relay/src/tellingen.js; EU, vaste naam, alleen via de interne binding en `/api/export`. | relay/src/tellingen.js, relay/src/worker.js |
| Bordvenster via BroadcastChannel, zonder bediening | KLAAR (F3) | `live/docent/bord.html` met `bord-venster.js`: krijgt de bordhtml van het docenttabblad op kanaal `e18p-bord`, vraagt na herladen de stand, kan niets bedienen, heeft geen sleutel. Het bord in het docenttabblad blijft ook bestaan. | live/docent/bord.html, live/docent/bord-venster.js |
| Vlaggen 4.7 (`LIVE_AAN`, `OPEN_VANAF`, `OPENBAAR`, `NIEUWE_KLASSEN`, `PLAN`, `STATISCH_VIA`, `TELLINGEN`, geheimen) | AANPASSEN (F5: alles behalve de naam LIVE_AAN) | In relay/wrangler.toml: `PLAN`, `OPEN_VANAF`, `OPENBAAR`, `NIEUWE_KLASSEN`, en sinds F5 `TELLINGEN` ("aan") en `STATISCH_VIA` ("cloudflare", getest tegen de variant van de privacytekst). Geheimen: `CODE_GEHEIM`, `PROEF_SLEUTEL`, `BEHEER_SLEUTEL`, `EXPORT_SLEUTEL` (F5). Open: de UI-schakelaar heet nog `wedstrijd` in live/core/config.js in plaats van `LIVE_AAN` (pilotpoort regel 3 controleert beide). | relay/wrangler.toml, live/core/config.js |
| S1 geen timers of wachtende beloftes in de relay | KLAAR (F1) | Geen timers meer in `relay/src/`; `bench/s1-check.mjs` in `npm run check` en als eigen stap in CI. | relay/bench/s1-check.mjs |
| S2 tijd uit alarmen, deadlines in SQLite | KLAAR (F1) | Eén alarm: harde stop 30 s na 0, wissen 10 minuten na het einde, vangnet 12 uur; deadlines volgen uit de klasrij. | relay/src/room.js |
| S3 toestand in SQLite of bijlage | KLAAR (F1) | Klasrij plus één rij per team; nieuwere teamstand in de socketbijlage (onder 2 KB, getest). Slaapharnas bewijst het. | relay/src/room.js |
| S4 bijwerking per gebeurtenis, nooit op een tik | KLAAR (F1) | Eén teambericht per verwerkt bericht; de docentpagina tekent hooguit één keer per seconde. | relay/src/room.js, docent/app.js |
| S5 teams bundelen, hooguit één bericht per 5 s | KLAAR (F1) | De transportlaag bundelt lesgebeurtenissen per 5 s. | core/transport.js |
| S6 hartslag via automatisch antwoord | KLAAR | `setWebSocketAutoResponse` ping en pong. | relay/worker.js r. 148 |
| S7 geen long polling | KLAAR (F1) | Long polling en `makePollHub` verwijderd; de terugval geeft elk verzoek meteen antwoord (e2e: geen verzoek langer dan 1 s open). | relay/src/room.js, core/transport.js |
| S8 controlepunt met bevestigd volgnummer | KLAAR (F1) | Teamrij hooguit eens per 90 s (S8 staat 60 toe; 90 houdt de rijen onder 5.2), bij een eigen bericht, het einde of sluiten; ack pas als de rij het bericht heeft; client stuurt opnieuw. Twee echte fouten gevonden en hersteld met het slaapharnas en de evictietest (gedeelde volgnummerlijst gaf te vroege acks). | relay/src/room.js, core/relay-core.js |
| S9 top 3 en heatmap uit bijlagen en rijen | KLAAR (F3) | Top 3 en heatmap worden op het docentapparaat berekend uit de teamstanden die de relay per gebeurtenis stuurt (punten en eerste keuze per vraag in de teamstand, alleen voor vragen van de les); de relay houdt geen aparte tellers. | live/core/board.js, live/core/regie.js |
| S10 CPU onder 10 ms per aanroep, gemeten | KLAAR (F1, lokaal) | Gemeten: 1,6 ms per aanroep (hele workerd-proces, bovengrens). Op Cloudflare opnieuw meten. | relay/bench/capacity.mjs |
| Pilotpoort regel 1 (datum, `live/` en `relay/` naar main) | KLAAR (F0) | | |
| Pilotpoort regel 2 (beschermde paden incl. `platform/`) | KLAAR (F0) | padbewaker dekt lesmappen, `les/`, root-`config.js`, `backend/`, `tools/lesfabriek/src/`, met tests. `platform/` toevoegen. | tools/padbewaker.py, relay/test/padbewaker.test.mjs |
| Pilotpoort regels 3 tot en met 6 (vlaggen uit, Route 18 en Verzekerd, geen service worker, lessenkopie identiek) | KLAAR (F0; regel 6 aan sinds F4) | Regel 6 draait in CI op een vers gebouwde bundel (job `pilotpoort`): elk lesbestand en `config.js` byte-identiek aan `origin/main`, en verder alleen `live/` (gelijk aan de werkboom, behalve de relay in `config.js` en de catalogus van de bundel), `_headers` en de lesmappen van die catalogus; nooit Route 18 of Verzekerd. Tests met een verkeerde bundel in relay/test/pilotpoort.test.mjs. | tools/pilotpoort.py, .github/workflows/wedstrijdmodus.yml |
| CI op GitHub Actions | KLAAR (F0) | `.github/workflows/wedstrijdmodus.yml` op de bouwbranch, zie e. | |

### a4. Wat weg moet (gebouwd, v3 verbiedt of schrapt het)

| Onderdeel | Status | Waarom (v3) | Bestanden |
|---|---|---|---|
| Racebanen per team op het bord | WEG (gedaan in F2) | BO1, BO2, punt 2 | live/core/board.js, live/docent/bord.js, live/docent/bord.css |
| "Alle teams" met plekken en punten, en alle teams bij het einde | WEG (gedaan in F2) | BO2, BO6 | live/core/board.js, live/docent/bord.js |
| Kamerpunten 50 en finishbonus 100 | WEG (gedaan in F2) | SP1, punt 1 | live/core/score.js |
| Tijd als tiebreak (eerder klaar, eerdere voortgang) | WEG (gedaan in F2) | SP1; `finishedAt` en `lastProgressAt` worden niet meer bewaard | live/core/score.js, live/core/relay-core.js |
| Long polling als terugval | WEG (gedaan in F1) | S7, VE5 | relay/src/shared.js, core/transport.js, relay/test/poll*.test.mjs |
| Flushtimer en docenttimer in het object | WEG (gedaan in F1) | S1 | relay/src/room.js, relay/src/shared.js |
| IP-teller in het geheugen van de Worker | WEG (gedaan in F1) | 6.2: "Wij zien en bewaren die adressen niet"; rate-limitbinding in de plaats | relay/src/shared.js, relay/src/worker.js |
| Naam wisselen in de lobby | WEG (gedaan in F2) | LE2; staat als LE5 in de backlog | live/core/relay-core.js, live/core/protocol.js, live/speel/app.js |
| Wijzigingen aan de service worker en precache van `platform/` | WEG (gedaan in F0) | 4.8 regels 2 en 5; pilotoorsprong | sw.js, precache-manifest.json |
| Onderzoekslogboek (Google) en "gewone les" via de relay in de live-modus | WEG (onderzoekslogboek in F5, gewone les in F6a) | DM3, 6.2 ("Google doet niet mee"), besluit controlekamer 12 december. Weg: klasmodus `les` (`MODES = ['wedstrijd']`), `check` en `pupil_feedback` uit de whitelist, `pre`, `post`, `fun`, `learned` uit de teamstatus, de korte resultaatcode van 8 tekens (`kort`), voortgangsraster, vastzitfilter, checkkolommen en de keuze "Gewone les" op het docentenscherm, de tests ervoor. Alleen lessen met de wedstrijdvlag starten live; elke les kan zonder internet met codes van 12 tekens. | live/docent/app.js, live/core/relay-core.js, live/core/protocol.js, live/core/resultcode.js |
| "Zit vast" met teamnaam en per-team punten op het docentenscherm van de live-modus | WEG (gedaan in F2) | BO2, backlog DO4 en groep C; ook de resultatentabel per team in een wedstrijd | live/docent/app.js |
| Wedstrijdvlag aan voor 19 lessen | WEG (gedaan in F2) | IF3: nu alleen Je eerste maandbudget, volgens de botsimulatie | live/catalog.json |

### a5. Fasen

| Fase (v3) | Dagen v3 | Status | Toelichting |
|---|---|---|---|
| F0 Fundament | 2,5 | AANPASSEN | Testbasis (node:test, Playwright, workerd, bots) staat. Ontbreekt: CI, pilotpoort, verhuizing naar `live/` en `relay/`, proef in drie browsers. |
| F1 Relay | 5,5 | KLAAR (lokaal) | Gebouwd en getest; capaciteitspoort lokaal gehaald. Open: meting op staging, fuzz-test VE1, bordvenster, UI voor ophogen tot 30 teams en de testsleutel. |
| F2 Wedstrijdkern | 6 | AANPASSEN (grotendeels gebouwd) | Gebouwd: score en zorgscore met botsimulatie, klasdoel, top 3, "Bord leeg", nooit een onderkant, scoreregel, eindvolgorde zonder nabespreking, statusbalk, pauze, 30 s en harde stop, wedstrijd 25 minuten, geen naamwissel, herstelcode met geheim. Naar F3 (hangt af van de klaarzetpagina of de docentregie): "Ik val in", eindtijd, variantkeuze, bordvenster via BroadcastChannel, nabespreking. Naar F4: korte link, LE4-test na het einde. Dan staging-deploy, capaciteitspoort op Cloudflare en dunne proefles (besluiten projectleider). |
| F3 Docentregie | 6 | KLAAR (op de branch, zonder mensentoetsen) | Klaarzetten met eindtijd, "Ik val in", varianten, 30 teams, bordvenster, heatmap, uitlichten met de 80-procentregel, nabespreking lokaal, teambeheer licht. Niet gedaan omdat het mensen vraagt: klikbaar model aan drie docenten (vooraf), verwerken van de dunne proefles. Zie h. |
| F4 Zonder telefoon | 4 | KLAAR (F4, op domein en handtest na) | Laptoproute, deploybundel met lessenkopie en regel 6, korte link, netwerktest, bordroute licht, LE4. Wacht op Olivier: domein, account, deploy. Zie hoofdstuk i. |
| F5 Privacy, meten, toegankelijkheid, inhoud | 6 | KLAAR (F5, op mensen en besluiten na) | Zie hoofdstuk j. |
| F6 Integratie | 3,5 | AANPASSEN (F6a en F6b klaar) | F6a dataminimalisatie: gewone les weg, tellingweek in Nederlandse tijd, hulp.html stuurt door naar de docentuitleg (nu in `live/docs/`), privacyzinnen volgens de besluiten van 12 december. F6b: fuzztest van het protocol (ruim 4.900 frames per run, WebSocket en terugval), echte maandbudget-les in het leerlingscherm vanuit de bundel (Playwright), gebruiksmelding als uitgeschakelde GitHub Action met test, overstaptest `PLAN` (plafond 60 en 600). Open: volledige matrix op staging (iPad en Chromebook echt), belasting op Cloudflare zelf, oefening Workers Paid op staging met een gesimuleerde limietfout, token en geheimen voor de gebruiksmelding (Olivier, na het account), echte-mensentests. |
| F7 Live en testles | 3 | NIEUW | |

### a6. Telling

Over de tabellen a1 tot en met a5 (103 regels): **KLAAR 2**, **AANPASSEN 57**, **NIEUW 30**, **WEG 14**. De eisen zelf (a1, a2, a3) staan bijna allemaal op AANPASSEN of NIEUW; KLAAR geldt alleen voor het klasobject en de hartslag. Veel losse onderdelen binnen een AANPASSEN-regel zijn wel klaar (zie b1).

## b. Wat herbruikbaar is en wat de metingen zeggen

### b1. Herbruikbaar zoals het is (na verhuizing naar `relay/` en `live/core/`)

- **Relaykern**: `core/relay-core.js` is een pure toestandsmachine zonder I/O en zonder timers. Basis voor het klasobject; klascode, mode en namen aanpassen.
- **Klasobject en Worker**: `relay/room.js` en `relay/worker.js` met SQLite, EU-jurisdictie, `acceptWebSocket`, `serializeAttachment`, automatisch ping-antwoord, één alarm en `deleteAll`.
- **Volgnummers en acks**: ack pas na de schrijfbeurt, onbevestigde gebeurtenissen in sessionStorage en opnieuw sturen, nooit dubbel tellen (`core/transport.js`, relay-core `seqs`). Dit is precies S8 en LE4.
- **Opslagbudget en tests**: `relay/test/storage.test.mjs` en `classsim.mjs` (15 botteams, 45 minuten, ook met evictions). Uitbreiden tot de capaciteitsmeting en botprofielen van SP1.
- **Testbasis**: 102 node-tests (relay-core, room, worker in workerd, dev-server, score, resultcode, shared), Playwright met bots (`tests/e2e/lib/relay-bots.mjs`, `wedstrijd.spec.mjs`) en axe. De opzet blijft; de beweringen over score en bord veranderen.
- **Dev-server**: `relay/dev-server.mjs` voor lokaal spelen en tests (zonder long polling).
- **Padbewaker**: `tools/padbewaker.py` met tests; basis voor regel 2 van de pilotpoort.
- **Witte lijst**: `core/protocol.js` (`cleanEvent`, validators uit Code.gs).
- **Teamnamen**: 40 namen, elk dier één keer, getoetst in teamnamen-toets.md. Nog een echte docent laten kijken.
- **Resultaatcode**: de codering van 12 tekens met tests en terugwaartse controle; de velden wijzigen voor de nieuwe score.
- **Relaycheck**: de drie uitslagen op het docentenscherm zijn de kern van de netwerktest (DO2).
- **Privacy- en compliancebevindingen** (compliancetoets.md): wat de relay precies bewaart, "12 uur na aanmaken" in plaats van "uiterlijk", lijst van sessionStorage, geen checkscores en geen mening in een wedstrijd, geen Google in een wedstrijd, doorgifte buiten de EER. Input voor DM1 en voor de tabel in 4.6; de tekst zelf wordt die van v3 6.2.
- **Docentuitleg en claimcheck**: opzet van één A4 en de claimcheck blijven; inhoud herschrijven.
- **Wrangler-instellingen**: `observability` uit, migratie `new_sqlite_classes`.

### b2. Aannames van v3 tegenover wat de branch mat

| Onderwerp | v3 neemt aan | Branch mat of bouwde | Oordeel |
|---|---|---|---|
| Geschreven rijen per klas | circa 340 normaal, 600 bovengrens; controlepunt per team per 60 s (S8) | F1 gemeten in workerd: 332 met 15 teams, 60 berichten per team, 40 minuten (controlepunt 90 s; met 60 s was het 392); terugvalklas 266 | Binnen 5.2. Rijen bepalen het aantal klassen per dag: circa 300 op het gratis plan. |
| Timers in het object | geen (S1) | F1: geen; gemeten in workerd: na 12 s stilte slaapt het object (nieuwe constructor-aanroep), stand gelijk | Opgelost. Duur gemeten: 0,37 GB-s per klas (3 ms per aanroep), 6,1 GB-s als elke aanroep 50 ms duurt. |
| Terugval | korte verzoeken: circa 3.650 verzoeken, circa 23 GB-s, circa 27 klassen per dag | F1 gemeten: 3.523 verzoeken, 266 rijen, circa 28 klassen per dag | Binnen VE9 (4.000). Verzoeken bepalen het aantal; dagplafond en Workers Paid blijven nodig bij veel terugval. |
| Docentsleutel | in het eerste bericht, hash in de relay | F1: zo gebouwd | Opgelost; logs blijven uit (DM1). |
| Rate-limit | regel of binding van Cloudflare; "wij zien en bewaren die adressen niet" | F1: rate-limitbinding `KLAS_LIMIET` en `CODE_LIMIET` | Opgelost; de regel op het eigen domein volgt bij de inrichting (F4). |
| Lesgebeurtenissen (risico 1) | onbekend, proef op dag 1 | `answer` met kamer, vraag, eerste keer goed, pogingen, hint, keuze en seconden; kamer en einde komen door vanuit een iframe op dezelfde oorsprong (Chromium) | Grotendeels bevestigd. Nog te toetsen: is `choice` de eerste keuze (nodig voor "vaakst gekozen foute optie"), Firefox en WebKit, laden vanaf een eigen oorsprong. |
| EU-jurisdictie op het gratis plan | werkt | niet te controleren zonder account | Open in beide; eerste punt bij de staging-deploy. |
| Lessen vanaf dezelfde oorsprong als de shell | root-`config.js` vergelijkt `location.origin` | bevestigd: de shell laadt de les in een iframe op dezelfde oorsprong (`lessonBase: '../'`) | Bevestigt de keuze voor één eigen domein met lessenkopie. |
| Service worker | geen in `live/` | `platform/` heeft er een; de branch wijzigde de precache | Bevestigt het risico voor de pilot; in `live/` geen service worker. |

## c. Volgorde van het herwerk

Dagen zijn Claude Code-dagen inclusief tests. Totaal circa 34 dagen in plaats van 36,5: hergebruik bespaart circa 4 dagen in F1, F2, F4 en F5, de verhuizing kost circa 1,5 dag.

### c1. Nu, op de branch (ook tijdens de freeze van 2 tot en met 9 januari)

| Stap | Fase v3 | Wat | Dagen |
|---|---|---|---|
| 1 | F0 | Verhuizen: relay naar `relay/`, shell, docent en bord naar `live/`, `live/core/` als kopie met herkomstregel; `platform/` terug naar main (ook `sw.js`, precache, catalogus, config, privacy.html, architecture.html). Padbewaker uitbreiden met `platform/`. Tests groen na de verhuizing. | 1 |
| 2 | F0 | Pilotpoort als script met eigen tests (zes regels uit 4.8) en een CI-workflow op de branch (padbewaker, pilotpoort, node-tests, Playwright in drie browsers). | 1 |
| 3 | F0 | Proef lesgebeurtenissen: twee echte lessen vanaf een lokale eigen oorsprong; velden vraag, keuze (eerste keuze?), poging, hint, kamer, einde; alle bestanden van één oorsprong. Chromium hier, Firefox en WebKit via CI. Faalt iets, dan eerst herplannen. | 0,5 |
| 4 | F1 | Slaapveilige relay: timers eruit, deadlinetabel en één alarm (harde stop, wissen, vangnet, uitgestelde schrijfbeurt), toestand per team in de bijlage, korte terugval (`zend`, `stand`) in plaats van long polling, CI-check op S1, evictietest, lokale meting van aanroepen, rijen en CPU. | 2,5 |
| 5 | F1 | Codes van 7 tekens met controletekens, docentsleutel van 256 bits als hash in het eerste bericht, herstelcode met pogingenlimiet, slot en toelaten, limieten 20 en 30, beheerobject met dagplafond en noodknop, pilotslot (`PROEF_SLEUTEL`, `OPEN_VANAF`, `OPENBAAR`), IP-teller eruit, "Nu wissen", fuzz-test witte lijst. | 2 |
| 6 | F2 | Score en zorgscore volgens SP1 met botsimulatie (1.000 seeds, drie eigenschapstests); klasdoel, rustige stand, "Ik val in"; bord met klasdoel, top 3 en "Bord leeg" in een apart bordvenster; race, "Alle teams", naam wisselen weg; scoreregel, eindvolgorde, statusbalk; pauze en harde stop; varianten als keuze; catalogusvlag standaard uit. | 5 |

Samen circa 12 dagen. Dat past in de kalender van v3 (F0 tot en met F2 vóór half januari) als de verhuizing direct na de merge van dit document begint.

### c2. Daarna, deels geblokkeerd

| Stap | Fase v3 | Wat | Dagen | Geblokkeerd op |
|---|---|---|---|---|
| 7 | F2 en F1 | Staging-deploy, capaciteitspoort op Cloudflare, EU-jurisdictie controleren | in F1 en F2 | Cloudflare-account en beperkt token; akkoord eerste deploy (projectleider) |
| 8 | F3 vooraf | Klikbaar model naar drie docenten buiten de pilotscholen | 0,5 | staging (stap 7) of een statische pagina; geen besluit nodig voor het mailen |
| 9 | na F2 | Dunne proefles | in F2 | datum en klas buiten de pilotscholen (projectleider); capaciteitspoort gehaald |
| 10 | F3 | Klaarzetten met eindtijd, heatmap, uitlichten met 80-procentregel, nabespreking lokaal, teambeheer licht | 6 | bevindingen proefles en model sturen de details; bouwen kan |
| 11 | F4 | Eigen domein met lessenkopie en hashcontrole, netwerktest uit de relaycheck, bordroute licht, resultaatcodes met de nieuwe score, laptoproute in drie browsers | 3,75 | domein (geldbesluit) en account; de rest kan lokaal |
| 12 | F5 | Tellingen, nooit-opslaan-test, CSP en verzoektest, privacytekst 6.2 en A4, T-eisen, TO8, TO9, BO4, wedstrijdcheck en nabesprekingsbestanden voor drie lessen, docentuitleg | 5,5 | online zetten pas na akkoord privacytekst; jurist (vier vragen) vóór `OPENBAAR` |
| 13 | F6 | Volledige matrix, chaos, belasting, bewaking (GitHub Action), overstaptest `PLAN` | 3,5 | F6a en F6b klaar (chaos = fuzztest, bewaking uitgeschakeld klaar); matrix en belasting op staging; bewaking vraagt een leestoken; overstap zelf vraagt het besluit Workers Paid |
| 14 | F7 | Deploy met `OPENBAAR` uit, volledige testles, herstelronde | 3 | akkoord productie, testles buiten de pilotscholen; geen merge naar main vóór 26 februari 2027 |

## d. Besluit gevraagd

1. Akkoord dat alle code naar `live/` en `relay/` verhuist en `platform/` terug gaat naar de stand van main, zodat de relay de gewone platformles niet bedient?
2. Mag de bouwbranch een eigen CI-workflow krijgen (padbewaker, pilotpoort, tests in Chromium, Firefox en WebKit) zonder merge naar main?
3. Zendt de les de eerste keuze niet uit, dan heatmap en uitlichten zonder "vaakst gekozen foute optie" tot een engine-haak na de pilot: akkoord?
4. Komen Cloudflare-account en beperkt token vóór 23 december, of meten we F1 alleen lokaal en schuift de dunne proefles mee?
5. Werkt de EU-jurisdictie niet op het gratis plan: meteen Workers Paid, of geen live-modus tot er een oplossing is?
6. Mag staging op `workers.dev` draaien (alleen testsleutel en bots) als het eigen domein op 10 januari nog niet staat?

Antwoorden van de controlekamer (12 december, 03.00): 1 ja, 2 ja, 3 ja (heatmap zonder "vaakst gekozen foute optie" tot een engine-haak na de pilot; in een wedstrijd worden geen checkscores of beoordelingen bewaard). Vragen 4 tot en met 6 staan nog open.

## e. Stand na F0 (12 december 2026)

### e1. Indeling

| Map | Wat | Op main? |
|---|---|---|
| `live/` | eigen app: `index.html`, `docent/` (docentenscherm en bord), `speel/` (leerlingshell), `core/`, `catalog.json` (live-catalogus met de vlag `wedstrijd`), `docs/` (privacy- en architectuurconcept) | niet vóór 26 februari 2027 |
| `relay/` | `src/` (Worker, klasobject, gedeelde code), `dev-server.mjs`, `smoke.mjs`, `test/`, `package.json`, `wrangler.toml`, README | niet vóór 26 februari 2027 |
| `docs/wedstrijdmodus/` | ontwerp, log, deze analyse, toetsen, docentuitleg | documentatie |
| `docs/wedstrijdmodus-v3/` | PLAN v3, review, onderzoek | documentatie |
| `tools/padbewaker.py`, `tools/pilotpoort.py` | bewakers, met tests in `relay/test/` | kan mee na 26 februari |
| `tests/e2e/playwright.live.config.mjs`, `specs/wedstrijd.spec.mjs`, `lib/relay-bots.mjs` | live-specs in drie browsers | kan mee na 26 februari |
| `.github/workflows/wedstrijdmodus.yml` | CI van de bouwbranch | wordt later één gedeelde workflow |

`git diff origin/main -- platform/` is leeg. De dev-server serveert alleen `live/`, de lesmappen uit `live/catalog.json` en de root-`config.js` (alleen lezen); `platform/` geeft daar 404. `live/` heeft geen service worker en geen manifest (e2e en pilotpoort regel 5).

### e2. Dubbele code (tot backlog 22, samenvoegen na 26 februari en de testles)

Elk bestand in `live/` noemt zijn herkomst op main (f2da35f) in de eerste regel; JSON kan geen commentaar, daarom staat de herkomst van `live/catalog.json` hier.

| Kopie | Herkomst | Verschil met main |
|---|---|---|
| `live/core/protocol.js`, `relay-core.js`, `transport.js`, `resultcode.js`, `config.js` | `platform/core/` | wijzigingen van deze branch (fase 1 tot en met 4) |
| `live/core/score.js`, `board.js` | nieuw op deze branch | bestaan niet in `platform/` |
| `live/core/catalog.js`, `ui.css` | `platform/core/` | ongewijzigd, op de herkomstregel na |
| `live/docent/app.js`, `app.css`, `index.html`, `bord.js`, `bord.css` | `platform/docent/` | wedstrijd, bord, relaycheck; geen knop "Maak klaar voor offline" en geen service worker |
| `live/docent/hulp.html`, `qr.js` | `platform/docent/` | ongewijzigd |
| `live/speel/app.js`, `app.css`, `index.html` | `platform/speel/` | wedstrijd, overlays, resultaatcode; geen service worker |
| `live/index.html` | `platform/index.html` | geen manifest |
| `live/catalog.json` | `platform/catalog.json` | vlag `wedstrijd` per les (19 aan, route-18 en verzekerd uit) |
| `live/docs/privacy.html`, `architecture.html`, `doc.css` | `platform/docs/` | concepttekst paragraaf 8 en relay (2b); noindex |
| `relay/test/bots.js` | `platform/demo/bots.js` | ongewijzigd |

Niet gekopieerd: `sw.js`, `core/sw-register.js`, `precache-manifest.json`, `manifest.webmanifest`, `offline.html`, `icons/`, `demo/`.

### e3. Wat F0 nog niet deed

- De proef met twee echte lessen in drie browsers vanaf een eigen oorsprong (c1 stap 3): de live-specs draaien nu in CI groen in Chromium, Firefox en WebKit, maar sturen de lesgebeurtenissen nog zelf vanuit het lesframe. Of de les zelf `choice` als eerste keuze uitzendt, is daarmee niet getoetst.
- `LIVE_AAN` in `live/config.js` (v3 4.7) bestaat nog niet; de UI-schakelaar heet nog `wedstrijd` in `live/core/config.js`. De pilotpoort controleert beide namen.
- De slaapcheck S1 op `relay/src/` hoort bij F1: in F1 gedaan (zie hoofdstuk f).
- Regel 6 van de pilotpoort wacht op de deploybundel (F4). Gedaan in F4: regel 6 draait in CI op een vers gebouwde bundel.
- WebKit kan een Escape missen die komt terwijl het bord nog naar volledig scherm gaat; de test drukt dan nog eens. Te controleren in echte Safari (F4).


## f. F1 relay (12 december 2026)

Gebouwd volgens PLAN v3 F1, met tests; niets gedeployd, niets naar main. Status per regel staat in de tabellen hierboven (KLAAR (F1)). Samengevat:

- Slaapveilig klasobject: geen timers (CI-check S1), één alarm voor harde stop, wissen en vangnet, teamstand in SQLite of socketbijlage, controlepunten per team (90 s), acks pas na de schrijfbeurt. Een slaapharnas bouwt het object bij elke gebeurtenis opnieuw op uit opslag en bijlagen; de klas en alle berichten blijven gelijk. De dev-server en de e2e-tests draaien ook zo.
- Long polling en de bijbehorende probes zijn weg; de terugval is korte verzoeken (`zend`, `stand`); de relaycheck gebruikt `/api/netwerktest`.
- Docentsleutel van 256 bits (hash), herstelcode, klascodes van 7 tekens met controletekens, slot en toelaten, 20 tot 30 teams, 1 bericht per seconde per verbinding, rate-limitbinding, dagplafond 60 met noodknop, meldingen bij 50 en 80 procent, pilotslot, "Nu wissen".
- Capaciteitspoort lokaal in workerd (`relay/bench/capacity.mjs`, ook in CI): 17 Worker-verzoeken, 66 Durable Object-verzoeken, 0,37 GB-s, 332 rijen, 1,6 ms CPU per aanroep, slapen bevestigd; terugvalklas 3.523 verzoeken. Circa 300 klassen per dag op het gratis plan via WebSocket, circa 28 als alles via de terugval gaat.

Open na F1:
- Meting op Cloudflare zelf (staging op workers.dev met testsleutel en bots) vóór de dunne proefles; EU-jurisdictie op het gratis plan controleren.
- Pauze bij een team op de terugval: tot 10 s (poll van VE5) tegen 5 s in DO5. Te kiezen: korter pollen (meer verzoeken) of de eis aanpassen.
- Fuzz-test op de witte lijst (VE1); `sec` en check- en meningevents uit de shell (F2).
- Bordvenster via BroadcastChannel (DO16, F2); invoer testsleutel en ophogen tot 30 teams in de klaarzetpagina (F3); teambeheer (DO9, F3).
- Bewaking met een GitHub Action (VE10, F6); tellingenbijdrage vóór het wissen (DM5, F5); `/api/export` (F5).
- `live/docs/architecture.html` beschrijft nog de oude relay (gemarkeerd als verouderd); herschrijven in F5.

## g. F2 wedstrijdkern (12 december 2026)

Gebouwd volgens PLAN v3 F2, met tests; niets gedeployd, niets naar main. Status per regel staat in de tabellen hierboven (KLAAR (F2) of deels). Samengevat:

- Score en zorgscore (SP1), resultaatcode versie 2, botsimulatie over alle lessen met de drie SP1-toetsen en de 25-minutenregel (sim-uitkomst.md); wedstrijdvlag nu alleen voor Je eerste maandbudget.
- Bord: klasdoel standaard, top 3 op zorgscore met één klik, "Bord leeg", scoreregel, pauze, podium en daarna het klasresultaat; nergens banen of een volledige ranglijst, ook niet op het docentenscherm (BO1, BO2, BO5, BO6).
- Leerling: statusbalk met punten, zorgscore in de race, klasdoel en hele minuten; "Kijk even naar het bord"; 30 s "Maak je vraag af"; geen naamwissel (LE2, LE3, DO5, DO8).
- Herstelcode met controletekens uit het geheim: willekeurige pogingen met alleen de klascode kosten geen poging (F1-review).

Naar een latere fase, met reden:
- "Ik val in", eindtijd met terugrekenen, variantkeuze, ophogen tot 30 teams: horen bij de klaarzetpagina (DO1, F3).
- Bordvenster via BroadcastChannel: wat het venster toont, hangt af van "Ziet de klas uw scherm?" en de beheerlaag (DO9), beide F3.
- Nabespreking na het klasresultaat (DO7, F3); korte link op het eigen domein (VE8, F4, geldbesluit); LE4-test na het einde (F4, met de offline-route).
- Eerste release: de drie lessen uit v3 3.0 halen de 25 minuten in het model niet. Besluit van de controlekamer na of vóór de dunne proefles.

## h. F3 docentregie (12 december 2026)

Gebouwd volgens PLAN v3 F3, met tests; niets gedeployd, niets naar main. Status per regel staat in de tabellen hierboven (KLAAR (F3)). Samengevat:

- Klaarzetten (DO1): één scherm met variant, eindtijd, spelvorm, "Ziet de klas uw scherm?", 20 of 30 teams en de testsleutel. Speeltijd = eindtijd min nu min 8 minuten (15 tot 30), zonder eindtijd 25; de start rekent opnieuw. "Ik val in" op de leskaart.
- Bordvenster (DO16): een eigen venster voor het digibord via BroadcastChannel; herlaadveilig, zonder sleutel en zonder bediening.
- Heatmap en uitlichten (DO3, DO6): per vraag, vanaf 3 antwoorden, op 10 procent; keuzes en goed antwoord pas bij 80 procent voorbij; nooit "vaakst gekozen foute optie". De relay bewaart in een wedstrijd de eerste keuze per vraag (alleen optie-id's, alleen vragen van de les; geen getypte getallen).
- Nabespreking (DO7): eindstand één keer naar de docent, drie begrippen lokaal, blijft na "Nu wissen" (nieuwe knop met één bevestiging) en na het wisalarm.
- Teambeheer licht (DO9): uit de les halen en terugzetten, andere naam uit de lijst.
- Review-punten F2: een team met zorgscore 0 staat nooit in de top 3; het commentaar in protocol.js over het klasdoel in de ack klopt nu (de ack bevat geen doel).

Capaciteit (lokaal in workerd, `relay/bench/capacity.mjs`, los gedraaid, niet naast Playwright):

| Klas | DO-verzoeken | Worker-verzoeken | Rijen | Duur (GB-s, bij 50 ms) | CPU per aanroep | Klassen per dag gratis |
|---|---|---|---|---|---|---|
| 15 teams, WebSocket | 66 (v3 85, VE9 150) | 17 | 281 (v3 340, VE9 700) | 0,37 (6,1) | 2,0 ms | circa 355 |
| 30 teams, WebSocket | 126 (grens x2: 170, 300) | 32 | 552 (grens x2: 680, 1.400) | 0,73 (12,2) | 1,6 ms | circa 180 |
| 15 teams, terugval | 3.504 (VE9 4.000) | 3.504 | 265 | | | circa 28 |
| 30 teams, terugval | 6.463 (grens x2: 8.000) | 6.463 | 523 | | | circa 15 |

De meting gebruikt nu alleen echte vraag-id's van de les (een team dat de les opnieuw speelt, beantwoordt dezelfde vragen nog eens). Tot F2 gebruikte ze verzonnen id's; met de eerste keuze erbij paste de teamstand dan niet meer in de socketbijlage en schreef elk frame een rij (446 rijen). Daarom bewaart de relay een keuze alleen voor een vraag uit de catalogus. Verzonnen id's in `qs` (score) blijven mogelijk tot 120 stuks; dat bestond al en kost een aanvaller alleen rijen van zijn eigen klas.

Niet gebouwd in F3, met reden:
- Route "alleen het bord" in het klaarzetscherm: hoort bij de bordroute (IF2, F4).
- "Tellen voor lesverbetering" in het klaarzetscherm: de tellingen bestaan pas in F5 (DM5); een schakelaar die niets doet, zou de docent misleiden.
- Eigen nabesprekingsbestand per les met bronnencheck (IF3, F5); tot dan komen begrip, uitleg en bespreekvraag uit het lesbestand zelf.
- "Vaakst gekozen foute optie": besluit controlekamer, pas na een engine-haak na de pilot.

Vraagt mensen (vóór of tijdens F3 volgens v3):
- Klikbaar model aan drie docenten buiten de pilotscholen (v3 9.1, vóór F3). Niet gedaan; F3 is op aanwijzing van de controlekamer toch gebouwd.
- Drie mensen proberen het klaarzetten zonder uitleg (DO1).
- De dunne proefles na F2 en het verwerken van wat we daar zagen (v3 9.2, deel van F3).
- Leesbaarheid van heatmap en uitgelichte vraag vanaf de achterste rij (BO4, proefles).


## i. F4 zonder telefoon (12 december 2026)

Gebouwd volgens PLAN v3 F4, met tests; niets gedeployd (ook niet naar workers.dev), niets naar main, geen domein gekocht. Status per regel staat in de tabellen hierboven (KLAAR (F4) of deels). Samengevat:

- Laptoproute (IF1): laptops en Chromebooks eerst in alle teksten; telefoons blijven optioneel (route T), zonder blokkade. E2e op 1366x768, 1280x800 en 390x844, meedoen met het toetsenbord, gastmodus met alleen sessionStorage; geen camera, sensoren of locatie in `live/`.
- Bordroute (IF2, licht): `live/bordroute/` vanuit het klaarzetscherm; werkt na het laden zonder netwerk; klasdoel, pauze, tijd, per vraag in één keer goed of niet, nabespreking; stemkaarten als afdrukpagina.
- Deploybundel en eigen domein (VE8, 4.1): `relay/bundle.mjs`, Workers static assets op dezelfde oorsprong, korte link `/k/<code>`, het domein als één regel in `wrangler.toml`, pilotpoort regel 6 aan in CI. Bundel nu: 39 bestanden, 1,25 MB, één les (maandbudget, de enige met de wedstrijdvlag).
- Netwerktest (DO2): eigen pagina met vier onderdelen, groen, oranje of rood, en de domeinlijst voor ICT.
- LE4: na het einde staat niets meer van de klas op het leerlingapparaat.

Wat wacht op Olivier (v3 hoofdstuk 14): geldbesluit en aankoop van het domein; Cloudflare-account; akkoord op de eerste deploy (staging op workers.dev met testsleutel, daarna het domein). Het draaiboek staat in relay/README.md; er hoeft nooit een token of geheim in een chat.

Open, met reden:
- Netwerktest groen via het eigen domein (test van VE8): kan pas als het domein er is.
- Handtest op een echte beheerde Chromebook en de bordroute in een echte klas: mensen, in een proefles.
- Tellingen aan het eind van de bordroute: met DM5 in F5.
- De A4 voor school-ICT (v3 6.4) hoort bij DM4 in F5; de netwerktest heeft nu al de domeinlijst, poort 443 en "Open de live-modus op de computer aan het bord".
- In de bundel staat in `live/core/config.js` nog het Google-adres van het onderzoekslogboek (DM3, F5); de live-modus gebruikt het in een wedstrijd niet.
- Rate-limitregel van Cloudflare op het domein: met de hand bij de inrichting (draaiboek C4).

## j. F5 privacy, meten, toegankelijkheid en inhoud (12 december 2026)

Gebouwd volgens PLAN v3 F5, met tests; niets gedeployd, niets naar main. Status per regel staat in de tabellen hierboven (KLAAR (F5) of deels). Samengevat:

- Geen Google in de live-modus (DM3): onderzoekslogboek en Google-adres weg uit `live/`; pilotpoort regel 7 controleert `live/` en de bundel; de bundel geeft elke lesmap een tweede CSP met `connect-src 'self'`.
- Anonieme tellingen (DM5): één tellingenobject in de EU, één bijdrage per klas vlak voor het wissen, alleen bij minstens 5 teams, tellen aan en geen oefenklas; per ISO-week, les, variant, spelvorm en vraag; 12 maanden, daarna gewist door het eigen alarm; export vanaf 5 lessen met een sleutel. Capaciteit (lokaal, los gedraaid): 15 teams 67 DO-verzoeken (was 66) en 294 rijen (was 281, waarvan 13 tellingen), circa 340 klassen per dag (was 355); 30 teams 127 en 565, circa 176 per dag. Terugvalklas ongewijzigd (3.491 verzoeken).
- Privacy (DM1, DM4): tekst uit v3 6.2 in `live/docs/privacy.html`, samenvatting in privacy-site-concept.md, A4 voor school-ICT; tests vergelijken tekst en code; nooit-opslaan-test na een botles; `logpush = false`.
- Toegankelijkheid: axe op elke live-pagina zonder ernstige meldingen, toetsenbord voor klaarzetten en meedoen, zichtbare focus, live-regio's, minder beweging, contrast 7:1 op het bord tijdens het spel, toegankelijkheidsverklaring.
- Inhoud: nabesprekingsbestand voor Je eerste maandbudget met bronnen; docentuitleg herschreven; docentuitleg en ICT-A4 elk 1 pagina A4.

Niet gebouwd of nog open, met reden:
- Afwijking van de letterlijke tekst 6.2: de bordroute stuurt geen tellingen. Op het bord speelt de klas als één team en DM5 telt pas vanaf 5 teams. De tekst zegt dat; geaccepteerd door de controlekamer op 12 december (F6a).
- Teller "lessen met ingevoerde resultaatcodes": de relay ziet resultaatcodes niet (ze blijven op het docentapparaat). v3 7.4 punt 5 schrapt de betrouwbaarheidstellers als eerste; terugval en herverbindingen worden wel geteld.
- De gewone les met live meekijken: weg in F6a (zie a4).
- `live/docs/architecture.html` beschrijft nog de oude relay (gemarkeerd als verouderd, niet in de bundel). Herschrijven is geen eis van v3; laten staan tot de samenvoeging (backlog 22).
- Bronnen: nibud.nl was niet te openen met WebFetch. De drie gebruikte bronnen zijn van Wijzer in geldzaken. Vraag maandplan/check staat op CONTROLEER.
- Mensen: inhoudscheck van het nabesprekingsbestand, B1-check door een mens (de test meet alleen zinslengte), steekproef met een schermlezer, bord vanaf de achterste rij, docent leest de docentuitleg, jurist (vier vragen), akkoord van Olivier op privacytekst, A4 en verklaring.
- Nog niet automatisch getoetst: 200 procent zoom, 320 pixels, kleurenblindfilters, fletsfilter, aanwijsgebieden.

