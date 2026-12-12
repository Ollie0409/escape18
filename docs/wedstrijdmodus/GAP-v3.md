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
| 5 | Capaciteit, slaapveilig | AANPASSEN | Hibernation, automatisch ping-antwoord en één alarm staan er. Maar: een flushtimer van 12 s en een docenttimer van 0,5 s in het object, en long polling als terugval. Dagplafond, capaciteitspoort en het draaiboek Workers Paid ontbreken. | relay/room.js (`FLUSH_MS`), relay/shared.js, relay/worker.js |
| 6 | Docentsleutel en herstel | AANPASSEN | Sleutel van 24 tekens (ongeveer 143 bits), leesbaar bewaard in de klas, verstuurd in de URL van `/ws` en `/api/poll`. Herladen in hetzelfde tabblad werkt al. Moet: 256 bits, alleen een hash in de relay, sleutel in het eerste bericht of een header. Herstelcode en "Les overnemen" ontbreken. | core/relay-core.js, core/protocol.js (`KEY_RE`), core/transport.js |
| 7 | Klassen aanmaken begrensd | AANPASSEN | Teller per IP in het geheugen van één isolate (20 per 10 minuten, 300 per minuut), best-effort. Moet: rate-limitregel of -binding van Cloudflare, dagplafond van 60 in een beheerobject dat de noodknop omzet, melding bij 50 en 80 procent. | relay/shared.js (`makeRateLimiter`), relay/worker.js |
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
| DO16 | Docentsleutel en herstelcode | F1 | AANPASSEN | Zie punt 6. Ook: bordvenster apart via BroadcastChannel (nu een weergave in het docenttabblad), "Kopieer herstelcode", 5 pogingen dan 10 minuten dicht. | core/relay-core.js, core/transport.js, docent/app.js |
| IF1 | Eén laptop per team | F4 | AANPASSEN | Werkt op laptopmaat in Chromium. Firefox, WebKit en een beheerde Chromebook in gastmodus niet getest (geen browsers in deze omgeving). | tests/e2e/ |
| IF2 | Bordroute licht | F4 | NIEUW | | |
| IF3 | Wedstrijdcheck per les | F5 | AANPASSEN | Vlag `wedstrijd` per les bestaat, maar staat voor 19 lessen aan. Moet: standaard uit, alleen de drie lessen van de eerste release na de vijf criteria, CI-test. | catalog.json, core/config.js |
| IF4 | Vmbo- en mbo-varianten | F2 | AANPASSEN | Varianten zijn nu losse lessen in de catalogus (`eerste-bijbaan-mbo`, `je-eerste-maand-vmbo`). Moet: variantkeuze bij één les; klasdoel schaalt mee. | catalog.json |
| VE1 | Geen vrije tekst | F1 | AANPASSEN | Witte lijst (`cleanEvent`) en naam als index staan er en zijn getest. Ontbreekt: fuzz-test; het veld `sec` (seconden) en check- en meningevents moet de shell niet meer versturen. | core/protocol.js |
| VE2 | Klas op slot na de start | F1 | NIEUW | Teams kunnen nu tot het einde binnenkomen. | |
| VE3 | Limieten per klas | F1 | AANPASSEN | Hooguit 60 teams en 140 sockets; limieten in de terugval. Moet: 20 teams (op te hogen tot 30), 1 bericht per seconde per verbinding, maximum foute codepogingen. | core/protocol.js (`MAX_TEAMS`), relay/room.js |
| VE4 | Codes met controletekens | F1 | AANPASSEN | Willekeurige code van 5 tekens zonder controle; de Worker spreekt het object meteen aan. Moet: 2 controletekens met `CODE_GEHEIM`, controle vóór het object. | core/protocol.js, relay/worker.js |
| VE5 | WebSocket plus korte terugval | F1 | AANPASSEN | WebSocket met hibernation, automatisch antwoord en herverbinden met oplopende wachttijd: klaar. De terugval is long polling (20 s open): moet korte POST en GET worden (teams elke 10 s, docent elke 3 s). | core/transport.js, relay/shared.js (`makePollHub`) |
| VE6 | Offline en resultaatcodes | F4 | AANPASSEN | Wedstrijdcode van 12 tekens die precies de punten geeft, met tests. Moet de nieuwe score dragen (pogingen per vraag in plaats van eerste goed, met hint); kopie naar `live/core/`. | core/resultcode.js, relay/test/resultcode.test.mjs |
| VE7 | Pilotslot en pilotpoort | F0, F1 | AANPASSEN | Vlaggen en padbewaker staan er. Ontbreekt: runtime-slot met `PROEF_SLEUTEL`, `OPEN_VANAF`, `OPENBAAR`, `NIEUWE_KLASSEN`; CI-pilotpoort met de zes regels uit 4.8. | tools/padbewaker.py |
| VE8 | Eigen kort domein | F4 | NIEUW | Geblokkeerd op het geldbesluit. | |
| VE9 | Slaapveilig en capaciteitspoort | F1 | AANPASSEN | Zie b2. Timers en long polling eruit, CI-check op S1, evictietest bestaat al, lokale capaciteitsmeting uitbreiden met aanroepen en CPU. | relay/room.js, relay/shared.js |
| VE10 | Rate-limit, dagplafond, bewaking | F1, F6 | AANPASSEN | Zie punt 7. Beheerobject, dagplafond, GitHub Action voor bewaking ontbreken. | relay/shared.js |
| VE11 | Overstap Workers Paid getest | F6 | NIEUW | Geen schakelaar `PLAN`. | |
| DM1 | Nooit-opslaan-lijst als test | F5 | AANPASSEN | `observability` uit en geen logregels in worker.js, room.js en shared.js. Ontbreekt: test op alle sleutels in de objecten, Logpush, `console.log`-check. | relay/wrangler.toml |
| DM2 | Wissen en "Nu wissen" | F1 | AANPASSEN | Alarm 10 minuten na einde en na 12 uur, `deleteAll`: klaar. Ontbreekt: "Nu wissen", verbindingen dicht, tellingenbijdrage vóór het wissen, melding "Deze les bestaat niet meer". | relay/room.js |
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
| Routes `/api/klas`, `/ws`, `/zend`, `/stand`, `/herstel`, `/netwerktest`, `/export`, `/status` | AANPASSEN | Nu `/api/class`, `/ws?code=..&key=..`, `/api/poll`, `/health`. | relay/worker.js |
| Klasobject: SQLite, jurisdictie `eu`, hibernation, alarm | KLAAR | Werkt en is in workerd getest (EU-jurisdictie lokaal niet te testen). | relay/worker.js, relay/room.js |
| Beheerobject (dagteller, noodknop) | NIEUW | | |
| Tellingenobject | NIEUW | | |
| Bordvenster via BroadcastChannel, zonder bediening | AANPASSEN | Bord is nu een weergave in het docenttabblad (knop en sneltoets B). | docent/bord.js |
| Vlaggen 4.7 (`LIVE_AAN`, `OPEN_VANAF`, `OPENBAAR`, `NIEUWE_KLASSEN`, `PLAN`, `STATISCH_VIA`, `TELLINGEN`, geheimen) | AANPASSEN | Alleen `wedstrijd` in core/config.js en per les in catalog.json. | core/config.js, catalog.json |
| S1 geen timers of wachtende beloftes in de relay | AANPASSEN | `setTimeout` voor flush (12 s), docentupdates (0,5 s) en long polling (20 s, 40 ms bundelen, 45 s sessie). | relay/room.js r. 52 en 161, relay/shared.js r. 85, 119, 204, 250 |
| S2 tijd uit alarmen, deadlines in SQLite | AANPASSEN | Eén alarm voor wissen; geen deadlinetabel, geen harde stop. | relay/room.js |
| S3 toestand in SQLite of bijlage | AANPASSEN | Bijlage bevat alleen verbindingsgegevens; teamstand staat in het geheugen tot de flush. | relay/room.js |
| S4 bijwerking per gebeurtenis, nooit op een tik | AANPASSEN | Docentupdates worden per 0,5 s samengevoegd met een timer. | relay/shared.js |
| S5 teams bundelen, hooguit één bericht per 5 s | AANPASSEN | De lesbrug bundelt, maar er is geen grens van 5 s in de shell. | core/transport.js |
| S6 hartslag via automatisch antwoord | KLAAR | `setWebSocketAutoResponse` ping en pong. | relay/worker.js r. 148 |
| S7 geen long polling | WEG | Het hele reservekanaal met open GET-verzoeken. | relay/shared.js (`makePollHub`), relay/test/poll.test.mjs, room-poll.test.mjs |
| S8 controlepunt met bevestigd volgnummer | AANPASSEN | Ack pas na de schrijfbeurt, opnieuw sturen, nooit dubbel: klaar en getest. Schrijfmoment moet zonder timer (zie b2). | relay/room.js, core/transport.js |
| S9 top 3 en heatmap uit bijlagen en rijen | NIEUW | | |
| S10 CPU onder 10 ms per aanroep, gemeten | NIEUW | Niet gemeten. | |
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
| Long polling als terugval | WEG | S7, VE5 | relay/shared.js (`makePollHub`), core/transport.js |
| Flushtimer en docenttimer in het object | WEG | S1 | relay/room.js (`FLUSH_MS`, `flushT`), relay/shared.js |
| IP-teller in het geheugen van de Worker | WEG | 6.2: "Wij zien en bewaren die adressen niet"; Cloudflare-regel of -binding in de plaats | relay/shared.js (`makeRateLimiter`), relay/worker.js |
| Naam wisselen in de lobby | WEG | LE2; staat als LE5 in de backlog | core/relay-core.js (`name`), core/protocol.js, speel/app.js |
| Wijzigingen aan de service worker en precache van `platform/` | WEG (gedaan in F0) | 4.8 regels 2 en 5; pilotoorsprong | sw.js, precache-manifest.json |
| Onderzoekslogboek (Google) en "gewone les" via de relay in de live-modus | WEG | DM3, 6.2 ("Google doet niet mee") | core/config.js, speel/app.js, docent/app.js |
| "Zit vast" met teamnaam en per-team punten op het docentenscherm van de live-modus | WEG | BO2, backlog DO4 en groep C | docent/app.js (`isStuck`, rasters) |
| Wedstrijdvlag aan voor 19 lessen | WEG | IF3: standaard uit | catalog.json |

### a5. Fasen

| Fase (v3) | Dagen v3 | Status | Toelichting |
|---|---|---|---|
| F0 Fundament | 2,5 | AANPASSEN | Testbasis (node:test, Playwright, workerd, bots) staat. Ontbreekt: CI, pilotpoort, verhuizing naar `live/` en `relay/`, proef in drie browsers. |
| F1 Relay | 5,5 | AANPASSEN | Grootste deel bestaat, maar slaapregels, sleutel, herstel, codes, slot, plafond en terugval moeten anders. |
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
| Geschreven rijen per klas | circa 340 normaal, 600 bovengrens; controlepunt per team per 60 s (S8) | 170 tot 180 met 15 teams en 45 minuten, 227 in het zwaarste geval, 176 met 4 evictions; de hele klas is één rij, flush hooguit elke 12 s | v3 is ruim. Met één klasrij passen op het gratis plan circa 550 klassen op de rijenlimiet in plaats van 290. Maar de branch haalt dat met een timer in het object, en dat mag niet (S1). Voorstel: één klasrij houden, schrijven bij een gebeurtenis als de vorige schrijfbeurt minstens 12 s oud is, en een vangnet via het alarm (deadline in SQLite) voor de laatste wijziging. Opnieuw meten. |
| Timers in het object | geen (S1) | flushtimer 12 s en docenttimer 0,5 s; met 15 actieve teams staat er bijna altijd een timer klaar | Tegenspraak. Het object slaapt dan tijdens het spel waarschijnlijk niet, dus de duur gaat richting het slechte geval van v3 (circa 307 GB-s, circa 42 klassen per dag) in plaats van circa 6 GB-s. De branch heeft de duur over WebSocket nooit gemeten; README en architecture.html zeggen ten onrechte dat het object tussen berichten slaapt. v3 heeft gelijk. |
| Terugval | korte verzoeken: circa 3.650 verzoeken, circa 23 GB-s, circa 27 klassen per dag | long polling gemeten: circa 2.900 verzoeken en circa 375 GB-s per klas, circa 34 klassen per dag | Bevestigt punt 5 van de review: long polling houdt het object wakker. De korte terugval kost iets meer verzoeken maar veel minder duur; beide zijn begrensd door verzoeken. Dagplafond en Workers Paid blijven nodig. |
| Docentsleutel | in het eerste bericht, hash in de relay | in de URL, leesbaar in de klasrij | Tegenspraak; daarom staan logs nu uit. Na de wijziging blijven logs uit (DM1). |
| Rate-limit | regel of binding van Cloudflare; "wij zien en bewaren die adressen niet" | IP-teller in het geheugen van de Worker | Tegenspraak met de privacytekst van v3. Vervangen. |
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
- De slaapcheck S1 op `relay/src/` hoort bij F1: `src/room.js` en `src/shared.js` hebben nog timers en long polling.
- Regel 6 van de pilotpoort wacht op de deploybundel (F4).
- WebKit kan een Escape missen die komt terwijl het bord nog naar volledig scherm gaat; de test drukt dan nog eens. Te controleren in echte Safari (F4).

