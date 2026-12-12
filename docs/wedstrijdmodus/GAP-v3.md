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
| 1 | Score zonder snelheid en gokvoordeel | AANPASSEN | Nu 30 in één keer goed, 15 in één keer goed met hint, anders 0; kamer 50, finish 100; tijd als tiebreak. Moet: 30 min 15 per foute poging of hint, nooit onder 0; plek op zorgscore (gemiddelde per afgeronde vraag); kamers en finish alleen voor het klasdoel; geen tijd. | core/score.js, core/relay-core.js (`qs`), core/resultcode.js |
| 2 | Geen banen, geen onderkant | WEG | Bord toont een race per team (kamers open) en de knop "Alle teams" met plekken 1e tot en met de laatste en punten. Moet weg; alleen klasdoel of top 3. | core/board.js, docent/bord.js, docent/bord.css |
| 3 | Klasdoel standaard | NIEUW | Er is geen klasdoel. Standaard is nu de race met top 3. | |
| 4 | Speeltijd uit eindtijd, 25 minuten | NIEUW | Docent kiest minuten, standaard 45; geen eindtijd, geen aftrek van 8 minuten, geen botcheck van 25 minuten per les. | docent/app.js (`minutes: 45`) |
| 5 | Capaciteit, slaapveilig | KLAAR (F1, lokaal) | Geen timers meer in het object (CI-check S1); deadlines via één alarm; teamstand in SQLite of socketbijlage; korte terugval in plaats van long polling; dagplafond met noodknop; capaciteitspoort lokaal in workerd gehaald (zie b2). Open: meting op Cloudflare zelf (staging), draaiboek Workers Paid (F6). | relay/src/room.js, relay/src/beheer.js, relay/bench/capacity.mjs |
| 6 | Docentsleutel en herstel | KLAAR (F1) | Sleutel van 256 bits, alleen een hash in de klas, in het eerste bericht (socket) of de header `X-Docentsleutel` (terugval). Herstelcode van 8 plus 2 controletekens, "Kopieer herstelcode" en "Toon 10 seconden", "Les overnemen" in een nieuw tabblad, 5 pogingen dan 10 minuten dicht. E2e: herladen houdt de regie, nieuw tabblad neemt over. Open: bordvenster via BroadcastChannel (F2). | live/core/relay-core.js, relay/src/room.js, live/docent/app.js |
| 7 | Klassen aanmaken begrensd | KLAAR (F1, bewaking F6) | IP-teller weg. Rate-limitbinding van Cloudflare (`KLAS_LIMIET`, 10 per minuut per IP; wij bewaren niets), dagplafond 60 (gratis) of 600 (betaald) in het beheerobject, noodknop gaat vanzelf om bij het plafond, meldingen bij 50 en 80 procent vastgelegd in het beheerobject. Open: de GitHub Action die meldt (F6). | relay/src/worker.js, relay/src/beheer.js |
| 8 | Privacytekst exact | AANPASSEN | Paragraaf 8 in docs/privacy.html en privacy-site-concept.md zijn getoetst (compliancetoets.md), maar zeggen dingen die v3 anders wil: de relay telt IP-adressen in het werkgeheugen, er is een onderzoekslogboek in de gewone les, geen tellingen, geen GitHub-blok. Vervangen door de letterlijke tekst uit v3 6.2. | docs/privacy.html, docs/wedstrijdmodus/privacy-site-concept.md |
| 9 | Tellingen per ISO-week, drempel 5 | NIEUW | Er zijn nog geen tellingen. | |
| 10 | Nabespreking overleeft het wissen | AANPASSEN | Wissen 10 minuten na het einde en na 12 uur met `deleteAll` staat er. Eindstand één keer naar het docentapparaat en een lokale nabespreking ontbreken. | relay/room.js (`alarm`) |
| 11 | Uitlichten pas bij 80 procent | NIEUW | Geen uitlichten. | |
| 12 | Bordroute licht, geen service worker | NIEUW | Geen bordroute. De branch wijzigt wel de service worker van `platform/` (zie WEG-lijst). | |
| 13 | Eigen kort domein | NIEUW | Relay op `workers.dev`, pagina's op GitHub Pages (`ALLOWED_ORIGINS`). Geblokkeerd op het geldbesluit. | relay/wrangler.toml |
| 14 | Pilot dicht | AANPASSEN | Vlag `wedstrijd: false` en padbewaker staan er. Maar de branch wijzigt `platform/` (ook `sw.js`, `precache-manifest.json`, `catalog.json`, `core/config.js`), en dat is in v3 een beschermd pad op de pilotoorsprong. CI-pilotpoort, testsleutel en datumslot ontbreken. | tools/padbewaker.py, sw.js, precache-manifest.json |
| 15 | Lesgebeurtenissen getoetst | AANPASSEN | E2e met echte lessen in een iframe op dezelfde oorsprong (Chromium) bewijst `answer` (kamer, vraag, eerste keer goed, pogingen, hint, keuze, seconden), kamer en einde. Niet getoetst: Firefox en WebKit, of `choice` de eerste keuze is, en laden vanaf een eigen oorsprong. | tests/e2e/specs/wedstrijd.spec.mjs |
| 16 | Schatting en volgorde | AANPASSEN | De branch volgde de fasen van v2 (relay, score, UI, terugval, teksten). Volgorde wordt die van v3; zie hoofdstuk c. | ONTWERP.md, LOG.md |
| 17 | Klikbaar model naar drie docenten | NIEUW | Niet gedaan. | |

### a2. MUST-lijst

| Code | Eis (v3) | Fase | Status | Wat er staat en hoe het anders moet | Bestanden |
|---|---|---|---|---|---|
| SP1 | Score 30, min 15 per fout of hint, zorgscore | F2 | AANPASSEN | Zie punt 1. Ook: "alleen de eerste poging telt" vervalt (tweede poging goed is 15). Botsimulatie met 1.000 seeds en de drie eigenschapstests ontbreken; `classsim.mjs` is een basis. | core/score.js, relay/test/score.test.mjs, relay/test/classsim.mjs |
| SP2 | Klasdoel standaard, rustige stand, "Ik val in" | F2 | NIEUW | | |
| BO1 | Klasdoel plus top 3, alles te verbergen | F2 | AANPASSEN | Top 3 en "Stand verbergen" staan er. Klasdoelbalk, "Bord leeg", hooguit 6 namen bij gedeelde plekken, top 3 pas na 3 teams met kamer 1 ontbreken. Race per team weg. | core/board.js, docent/bord.js |
| BO2 | Nooit een onderkant | F2 | AANPASSEN | Bord: "Alle teams" en race weg. Docentenscherm (van main) toont per team voortgang, punten en "Zit vast" met naam; in de live-modus alfabetisch zonder punten. Scantest ontbreekt. | docent/app.js (`isStuck`, rasters), core/board.js |
| BO4 | Leesbaar op elk digibord | F5 | AANPASSEN | Schermafdruk op 1920x1080 en axe. Ontbreekt: 1024x768, contrast 7:1, fletsfilter. | docs/wedstrijdmodus/bord-1920.png |
| BO5 | Scoreregel in één zin | F2 | NIEUW | De docentuitleg legt de oude regel uit; die tekst moet weg. | docs/wedstrijdmodus/docentuitleg.html |
| BO6 | Eindvolgorde | F2 | AANPASSEN | Podium plus alle teams met punten. Moet: podium hooguit 20 s en over te slaan, dan klasresultaat en nabespreking; nooit een volledige lijst. | docent/bord.js |
| LE1 | QR, korte link, code van 7 tekens | F2 | AANPASSEN | QR lokaal (docent/qr.js) en code van 5 tekens zonder 0, O, 1, I (wel L). Moet: 5 plus 2 controletekens, zonder L, korte link op het eigen domein. Alleen Chromium getest. | core/protocol.js (`CODE_RE`, `ALPH`) |
| LE2 | Teamnaam uit de vaste lijst | F2 | AANPASSEN | 40 namen, door de relay toegekend, getoetst in teamnamen-toets.md: herbruikbaar. Naam wisselen in de lobby (5 keer) moet weg (backlog LE5). Controle door een echte docent ontbreekt. | core/protocol.js (`TEAM_NAMES`, `MAX_NAME_SWITCHES`) |
| LE3 | Statusbalk zonder rang | F2 | AANPASSEN | Teamnaam en eigen punten zonder plek staan er. Zorgscore, klasdoelbalk en meldingen via de live-regio ontbreken. | speel/app.js |
| LE4 | Herladen zonder verlies | F2 | AANPASSEN | Teamtoken in sessionStorage, niet bevestigde gebeurtenissen opnieuw met volgnummers, geen dubbeltelling: klaar en getest. Ontbreekt: test "na het einde staat niets meer op het apparaat". | core/transport.js, relay/test/storage.test.mjs |
| DO1 | Klaarzetten in 60 s | F3 | AANPASSEN | Keuze les en "Gewone les" of "Wedstrijd". Ontbreekt: eindtijd, speeltijd terugrekenen, variant, "Ziet de klas uw scherm?", route, tellen aan of uit, testsleutel, "Ik val in", meting van 60 s. | docent/app.js, docent/index.html |
| DO2 | Netwerktest | F4 | AANPASSEN | Relaycheck op het docentenscherm met drie uitslagen. Moet een eigen pagina worden met vier onderdelen (domein, HTTPS, WebSocket, terugval) en een domeinlijst voor ICT. | docent/app.js |
| DO3 | Heatmap per vraag | F3 | NIEUW | Het raster van main is per team, niet per vraag. | |
| DO5 | Pauze: kijk naar het bord | F2 | AANPASSEN | Pauze via de timer met een laag "Pauze" over de les. Moet: tekst "Kijk even naar het bord", klasdoel stopt, bord toont "Pauze", focus in de laag. | speel/app.js, docent/app.js |
| DO6 | Uitlichten zonder verklappen | F3 | NIEUW | | |
| DO7 | Nabespreking van drie begrippen | F3 | NIEUW | Ook de nabesprekingsbestanden per les ontbreken. | |
| DO8 | Timer en harde stop | F2 | AANPASSEN | Timer in de relay met `endsAt`, klokverschil per bericht, +5 minuten: herbruikbaar. Moet: harde stop via het alarm (nu stopt de relay niet zelf), 30 s "Maak je vraag af", meldingen bij 5 en 1 minuut zonder seconden. | core/relay-core.js, relay/room.js |
| DO9 | Teambeheer licht | F3 | NIEUW | Verwijderen bestaat alleen voor ingetypte codes. | |
| DO10 | Docentuitleg van één A4 | F5 | AANPASSEN | docentuitleg.html bestaat en past op één A4. Herschrijven: nieuwe scoreregel, laptops eerst, "computer aan het bord", oneven klassen en laatkomers, voorleesfunctie, privacy in drie zinnen. | docs/wedstrijdmodus/docentuitleg.html |
| DO16 | Docentsleutel en herstelcode | F1 | KLAAR (F1) | Zie punt 6. Nog open: bordvenster apart via BroadcastChannel (nu een weergave in het docenttabblad); dat hoort bij het bord in F2. | core/relay-core.js, core/transport.js, docent/app.js, relay/src/room.js |
| IF1 | Eén laptop per team | F4 | AANPASSEN | Werkt op laptopmaat in Chromium. Firefox, WebKit en een beheerde Chromebook in gastmodus niet getest (geen browsers in deze omgeving). | tests/e2e/ |
| IF2 | Bordroute licht | F4 | NIEUW | | |
| IF3 | Wedstrijdcheck per les | F5 | AANPASSEN | Vlag `wedstrijd` per les bestaat, maar staat voor 19 lessen aan. Moet: standaard uit, alleen de drie lessen van de eerste release na de vijf criteria, CI-test. | catalog.json, core/config.js |
| IF4 | Vmbo- en mbo-varianten | F2 | AANPASSEN | Varianten zijn nu losse lessen in de catalogus (`eerste-bijbaan-mbo`, `je-eerste-maand-vmbo`). Moet: variantkeuze bij één les; klasdoel schaalt mee. | catalog.json |
| VE1 | Geen vrije tekst | F1 | AANPASSEN | Witte lijst (`cleanEvent`) en naam als index staan er en zijn getest; docentopdrachten zijn een vaste lijst (`TEACHER_ONLY`). Nog open: fuzz-test; het veld `sec` (seconden) en check- en meningevents moet de shell niet meer versturen (F2, met de nieuwe score). | core/protocol.js |
| VE2 | Klas op slot na de start | F1 | KLAAR (relay, F1) | De start zet de klas op slot; een nieuw team wacht (`wait`), de docent ziet "1 team wacht" en laat toe met één klik. Slot kan ook eerder aan (`lock`). Volledige teambeheerlaag in F3 (DO9). | core/relay-core.js, docent/app.js |
| VE3 | Limieten per klas | F1 | KLAAR (F1) | 20 teams, door de docent op te hogen tot 30 (`teams`); 1 bericht per seconde per verbinding met pieken tot 10, overspoelen wordt geweigerd en de verbinding gesloten; mislukte codepogingen tellen tegen `CODE_LIMIET`. UI voor ophogen in F3. | core/protocol.js, relay/src/room.js |
| VE4 | Codes met controletekens | F1 | KLAAR (F1) | 5 plus 2 controletekens (HMAC met `CODE_GEHEIM`), zonder 0, O, 1, I en L; de Worker controleert ze vóór een object. De les krijgt de eerste 5 tekens. | core/protocol.js, relay/src/worker.js, speel/app.js |
| VE5 | WebSocket plus korte terugval | F1 | KLAAR (F1) | Long polling is weg. Terugval met korte verzoeken: `POST zend` en `GET stand`, teams elke 10 s, docent elke 3 s, na het einde niet meer; socket die niet binnen 5 s opent of twee keer meteen wegvalt: terugval; elke 2 minuten terug proberen. Gemeten: circa 3.500 verzoeken per terugvalklas. Afwijking: de pauze bereikt een team op de terugval pas bij zijn volgende verzoek (hooguit 10 s), DO5 vraagt 5 s. | core/transport.js, relay/src/room.js |
| VE6 | Offline en resultaatcodes | F4 | AANPASSEN | Wedstrijdcode van 12 tekens die precies de punten geeft, met tests. Moet de nieuwe score dragen (pogingen per vraag in plaats van eerste goed, met hint); kopie naar `live/core/`. | core/resultcode.js, relay/test/resultcode.test.mjs |
| VE7 | Pilotslot en pilotpoort | F0, F1 | KLAAR (F1) | Runtime-slot in de Worker: vóór `OPEN_VANAF` (2027-02-26, Nederlandse datum) alleen met `PROEF_SLEUTEL` (header `X-Proefsleutel`), daarna `OPENBAAR` of de sleutel; Route 18 en Verzekerd altijd geweigerd; noodknop `NIEUWE_KLASSEN`. Getest in workerd. Open: invoerveld voor de testsleutel op de klaarzetpagina (DO1, F3); nu via sessionStorage `e18p.proef`. | relay/src/shared.js, relay/src/worker.js |
| VE8 | Eigen kort domein | F4 | NIEUW | Geblokkeerd op het geldbesluit. | |
| VE9 | Slaapveilig en capaciteitspoort | F1 | KLAAR (F1, lokaal) | S1-check in CI, alarmen, bijlagen, slaapharnas (object bij elke gebeurtenis opnieuw opgebouwd: zelfde klas, zelfde berichten), capaciteitspoort lokaal gehaald en in CI (zie b2). Open: meting op staging met de verbruiksanalyse van Cloudflare, vóór de dunne proefles. | relay/src/room.js, relay/bench/ |
| VE10 | Rate-limit, dagplafond, bewaking | F1, F6 | KLAAR (F1-deel) | Zie punt 7. Open in F6: de geplande GitHub Action die verbruik leest en meldt. | relay/src/beheer.js, relay/src/worker.js |
| VE11 | Overstap Workers Paid getest | F6 | NIEUW | Geen schakelaar `PLAN`. | |
| DM1 | Nooit-opslaan-lijst als test | F5 | AANPASSEN | `observability` uit en geen logregels in worker.js, room.js en shared.js. Ontbreekt: test op alle sleutels in de objecten, Logpush, `console.log`-check. | relay/wrangler.toml |
| DM2 | Wissen en "Nu wissen" | F1 | KLAAR (F1, zonder tellingen) | Alarm 10 minuten na het einde en na 12 uur; "Nu wissen" (`wipe`); alle verbindingen dicht met `gone`; daarna nul tabellen en nul rijen (getest); de code zegt "Deze les bestaat niet meer". Open: tellingenbijdrage vóór het wissen (DM5, F5). | relay/src/room.js |
| DM3 | Geen externe verzoeken | F5 | AANPASSEN | In een wedstrijd laadt de les zonder `r=1`. Maar de shell kent nog het onderzoekslogboek en `core/config.js` heeft het Google-adres. In `live/` moet dat er helemaal uit; CSP en verzoektest ontbreken. | speel/app.js (`&r=1`), core/config.js |
| DM4 | Privacypagina en A4 voor ICT | F5 | AANPASSEN | Zie punt 8. A4 voor ICT en de test die pagina en code vergelijkt ontbreken. | docs/privacy.html |
| DM5 | Anonieme tellingen licht | F5 | NIEUW | Tellingenobject ontbreekt. | |
| T-eisen | TO1 tot en met TO7 als eisen | F2 tot F5 | AANPASSEN | Axe zonder meldingen op wachtruimte, bord, relaycheck en codeveld. Ontbreekt: toetsenbordscript hele les, 200 procent zoom, 320 pixels, minder beweging, aanwijsgebieden. | tests/e2e/specs/wedstrijd.spec.mjs |
| TO8 | Statusberichten basis | F5 | AANPASSEN | Deels live-regio's in de shell; tekstversie van klasdoel en top 3 ontbreekt. | speel/app.js, docent/bord.js |
| TO9 | Toegankelijkheidsverklaring | F5 | NIEUW | | |

### a3. Architectuur, slaapregels en pilotpoort

| Onderdeel (v3) | Status | Wat er staat en hoe het anders moet | Bestanden |
|---|---|---|---|
| Code in `live/` en `relay/`; `platform/` blijft gelijk aan main (4.8 regel 2) | KLAAR (F0) | Alles staat nu in `platform/` (relay, core, docent, speel, docs). Verhuizen naar `relay/` en `live/` (met `live/core/` als kopie met herkomstregel) en `platform/` terugzetten naar main. | platform/ (59 bestanden) |
| Eén Worker met statische bestanden en byte-identieke lessenkopie | NIEUW | De dev-server serveert de repo lokaal; de Worker serveert niets statisch. Hashcontrole ontbreekt. | relay/dev-server.mjs |
| Routes `/api/klas`, `/ws`, `/zend`, `/stand`, `/herstel`, `/netwerktest`, `/export`, `/status` | KLAAR (F1, behalve `/export`) | `POST /api/klas`, `GET /api/klas/{code}/ws`, `POST .../zend`, `GET .../stand`, `POST .../herstel`, `GET /api/netwerktest`, `GET /api/status`, `POST /api/beheer`. `/export` komt met de tellingen (F5). | relay/src/worker.js |
| Klasobject: SQLite, jurisdictie `eu`, hibernation, alarm | KLAAR | Werkt en is in workerd getest (EU-jurisdictie lokaal niet te testen). | relay/worker.js, relay/room.js |
| Beheerobject (dagteller, noodknop) | KLAAR (F1) | `Beheer`: telling per UTC-dag (2 dagen bewaard), plafond, noodknop, meldingen. | relay/src/beheer.js |
| Tellingenobject | NIEUW | | |
| Bordvenster via BroadcastChannel, zonder bediening | AANPASSEN | Bord is nu een weergave in het docenttabblad (knop en sneltoets B). | docent/bord.js |
| Vlaggen 4.7 (`LIVE_AAN`, `OPEN_VANAF`, `OPENBAAR`, `NIEUWE_KLASSEN`, `PLAN`, `STATISCH_VIA`, `TELLINGEN`, geheimen) | AANPASSEN | Alleen `wedstrijd` in core/config.js en per les in catalog.json. | core/config.js, catalog.json |
| S1 geen timers of wachtende beloftes in de relay | KLAAR (F1) | Geen timers meer in `relay/src/`; `bench/s1-check.mjs` in `npm run check` en als eigen stap in CI. | relay/bench/s1-check.mjs |
| S2 tijd uit alarmen, deadlines in SQLite | KLAAR (F1) | Eén alarm: harde stop 30 s na 0, wissen 10 minuten na het einde, vangnet 12 uur; deadlines volgen uit de klasrij. | relay/src/room.js |
| S3 toestand in SQLite of bijlage | KLAAR (F1) | Klasrij plus één rij per team; nieuwere teamstand in de socketbijlage (onder 2 KB, getest). Slaapharnas bewijst het. | relay/src/room.js |
| S4 bijwerking per gebeurtenis, nooit op een tik | KLAAR (F1) | Eén teambericht per verwerkt bericht; de docentpagina tekent hooguit één keer per seconde. | relay/src/room.js, docent/app.js |
| S5 teams bundelen, hooguit één bericht per 5 s | KLAAR (F1) | De transportlaag bundelt lesgebeurtenissen per 5 s. | core/transport.js |
| S6 hartslag via automatisch antwoord | KLAAR | `setWebSocketAutoResponse` ping en pong. | relay/worker.js r. 148 |
| S7 geen long polling | KLAAR (F1) | Long polling en `makePollHub` verwijderd; de terugval geeft elk verzoek meteen antwoord (e2e: geen verzoek langer dan 1 s open). | relay/src/room.js, core/transport.js |
| S8 controlepunt met bevestigd volgnummer | KLAAR (F1) | Teamrij hooguit eens per 90 s (S8 staat 60 toe; 90 houdt de rijen onder 5.2), bij een eigen bericht, het einde of sluiten; ack pas als de rij het bericht heeft; client stuurt opnieuw. Twee echte fouten gevonden en hersteld met het slaapharnas en de evictietest (gedeelde volgnummerlijst gaf te vroege acks). | relay/src/room.js, core/relay-core.js |
| S9 top 3 en heatmap uit bijlagen en rijen | NIEUW | | |
| S10 CPU onder 10 ms per aanroep, gemeten | KLAAR (F1, lokaal) | Gemeten: 1,6 ms per aanroep (hele workerd-proces, bovengrens). Op Cloudflare opnieuw meten. | relay/bench/capacity.mjs |
| Pilotpoort regel 1 (datum, `live/` en `relay/` naar main) | KLAAR (F0) | | |
| Pilotpoort regel 2 (beschermde paden incl. `platform/`) | KLAAR (F0) | padbewaker dekt lesmappen, `les/`, root-`config.js`, `backend/`, `tools/lesfabriek/src/`, met tests. `platform/` toevoegen. | tools/padbewaker.py, relay/test/padbewaker.test.mjs |
| Pilotpoort regels 3 tot en met 6 (vlaggen uit, Route 18 en Verzekerd, geen service worker, lessenkopie identiek) | KLAAR (F0; regel 6 n.v.t. tot de bundel er is) | | |
| CI op GitHub Actions | KLAAR (F0) | `.github/workflows/wedstrijdmodus.yml` op de bouwbranch, zie e. | |

### a4. Wat weg moet (gebouwd, v3 verbiedt of schrapt het)

| Onderdeel | Status | Waarom (v3) | Bestanden |
|---|---|---|---|
| Racebanen per team op het bord | WEG | BO1, BO2, punt 2 | core/board.js, docent/bord.js, docent/bord.css |
| "Alle teams" met plekken en punten, en alle teams bij het einde | WEG | BO2, BO6 | core/board.js (`view: 'alle'`), docent/bord.js |
| Kamerpunten 50 en finishbonus 100 | WEG | SP1, punt 1 | core/score.js (`POINTS`) |
| Tijd als tiebreak (eerder klaar, eerdere voortgang) | WEG | SP1 | core/score.js (`rank`), core/relay-core.js (`finishedAt`, `lastProgressAt`) |
| Long polling als terugval | WEG (gedaan in F1) | S7, VE5 | relay/src/shared.js, core/transport.js, relay/test/poll*.test.mjs |
| Flushtimer en docenttimer in het object | WEG (gedaan in F1) | S1 | relay/src/room.js, relay/src/shared.js |
| IP-teller in het geheugen van de Worker | WEG (gedaan in F1) | 6.2: "Wij zien en bewaren die adressen niet"; rate-limitbinding in de plaats | relay/src/shared.js, relay/src/worker.js |
| Naam wisselen in de lobby | WEG | LE2; staat als LE5 in de backlog | core/relay-core.js (`name`), core/protocol.js, speel/app.js |
| Wijzigingen aan de service worker en precache van `platform/` | WEG (gedaan in F0) | 4.8 regels 2 en 5; pilotoorsprong | sw.js, precache-manifest.json |
| Onderzoekslogboek (Google) en "gewone les" via de relay in de live-modus | WEG | DM3, 6.2 ("Google doet niet mee") | core/config.js, speel/app.js, docent/app.js |
| "Zit vast" met teamnaam en per-team punten op het docentenscherm van de live-modus | WEG | BO2, backlog DO4 en groep C | docent/app.js (`isStuck`, rasters) |
| Wedstrijdvlag aan voor 19 lessen | WEG | IF3: standaard uit | catalog.json |

### a5. Fasen

| Fase (v3) | Dagen v3 | Status | Toelichting |
|---|---|---|---|
| F0 Fundament | 2,5 | AANPASSEN | Testbasis (node:test, Playwright, workerd, bots) staat. Ontbreekt: CI, pilotpoort, verhuizing naar `live/` en `relay/`, proef in drie browsers. |
| F1 Relay | 5,5 | KLAAR (lokaal) | Gebouwd en getest; capaciteitspoort lokaal gehaald. Open: meting op staging, fuzz-test VE1, bordvenster, UI voor ophogen tot 30 teams en de testsleutel. |
| F2 Wedstrijdkern | 6 | AANPASSEN | Score, bord, namen en statusbalk bestaan in v2-vorm; klasdoel en rustige stand ontbreken. |
| F3 Docentregie | 6 | NIEUW | Alleen klaarzetten bestaat in eenvoudige vorm. |
| F4 Zonder telefoon | 4 | AANPASSEN | Resultaatcodes en relaycheck herbruikbaar; bordroute en domein ontbreken. |
| F5 Privacy, meten, toegankelijkheid, inhoud | 6 | AANPASSEN | Teksten en compliancetoets herbruikbaar als bron; tellingen en nabesprekingsbestanden ontbreken. |
| F6 Integratie | 3,5 | NIEUW | |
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
| 13 | F6 | Volledige matrix, chaos, belasting, bewaking (GitHub Action), overstaptest `PLAN` | 3,5 | bewaking vraagt een leestoken; overstap zelf vraagt het besluit Workers Paid |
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
- Regel 6 van de pilotpoort wacht op de deploybundel (F4).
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
