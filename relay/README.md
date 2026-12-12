# Escape 18 relay

De relay verbindt het docentdashboard met de teams in een klas: de docent maakt een klas aan, teams sluiten aan met de klascode, de relay houdt per team de voortgang bij en stuurt timer en lesstatus door. Alle regels staan in `../live/core/relay-core.js`; dit mapje is alleen de verpakking eromheen.

Sinds F0 (PLAN v3 4.8) staat de live-modus los van het pilotplatform: de relay in `relay/`, de pagina's (docent, bord, leerlingshell) in `live/`. `platform/` is gelijk aan main en blijft ongemoeid; `live/core/` is een kopie met per bestand een herkomstregel.

| Bestand | Wat |
|---|---|
| `src/worker.js` | Cloudflare Worker plus Durable Object `ClassRoom`: één object per klas (naam = klascode), EU-jurisdictie, WebSocket Hibernation, opslag in SQLite |
| `src/room.js` | De logica van één klasobject (zonder Cloudflare-imports, zodat tests hem kunnen draaien) |
| `dev-server.mjs` | Dezelfde relay in Node voor lokaal spelen en tests, plus alleen-lezen `live/`, de lesmappen uit `live/catalog.json` en de root-`config.js` |
| `src/shared.js` | CORS, herkomstcheck, invoercontrole, doorsturen en long-polling (`makePollHub`), gedeeld door beide |
| `smoke.mjs` | Rooktest tegen een draaiende relay (lokaal of na deploy) |
| `wrangler.toml` | Cloudflare-instellingen |

Routes (zoals `live/core/transport.js` ze verwacht): `POST /api/class`, `GET /ws?code=..&role=teacher&key=..` of `&role=pupil&team=..`, `POST` en `GET /api/poll` (reservekanaal, zie hieronder), en `GET /health`. Voor de relaycheck op het docentenscherm: `GET /ws?probe=1` (socket met één `pong`) en `GET /api/poll?probe=1` (`{"ok":true}`). Geen van beide raakt een klasobject.

## Reservekanaal: long-polling

Sommige schoolnetwerken blokkeren WebSockets. Dan schakelt `live/core/transport.js` vanzelf over op long-polling naar dezelfde Worker, met precies dezelfde berichten: dezelfde `seq` en ontdubbeling, acks pas na de schrijfbeurt, dezelfde controle op klascode plus sleutel of team, dezelfde herkomstcheck. De apps merken alleen een statuswaarde (`client.via()`: `ws` of `poll`).

- `POST /api/poll?code=..&role=..&key=..|team=..` met body `{frames:[...]}` (als `text/plain`, zodat de browser geen extra preflight-verzoek stuurt). Zonder `sid` opent dit een sessie. Het antwoord bevat de sessie (`sid`) en alle berichten die er al klaarliggen, bijvoorbeeld de welkom en acks.
- `GET /api/poll?...&sid=..&since=N` bevestigt alles tot bericht N en wacht tot er iets nieuws is (na 40 ms bundelen), of hooguit 20 seconden. Dan komt een lege lijst terug en vraagt de client opnieuw.
- Een sessie zonder verzoek gedurende 45 seconden sluit; het team staat dan offline, zoals bij een gesloten socket. Sessies staan alleen in het geheugen. Na een herstart van het object krijgt de client `sid` als fout, opent een nieuwe sessie en stuurt zijn niet bevestigde events opnieuw.
- Grenzen: 50 frames per POST, body hooguit 256 KB, 300 verzoeken per sessie per minuut (gewone client: minder dan 60), 400 onbevestigde berichten per sessie, 600 nieuwe sessies per IP per 10 minuten (een school deelt één IP). Sessies tellen mee voor het maximum van 140 verbindingen per klas.
- Opslag: een poll verandert niets aan de klas en schrijft dus nooit een rij. Het budget van 250 rijen per klas blijft gelden (gemeten 169 met 15 teams over long-polling, 176 met 4 evictions; `test/room-poll.test.mjs`).
- Terug naar WebSocket: de client probeert elke 2 minuten of `/ws?probe=1` weer werkt en stapt dan over.

### Kosten op het gratis plan (15 teams, 45 minuten, alles via long-polling)

Gratis plan (Cloudflare-documentatie, gelezen 11 december 2026): Workers 100.000 verzoeken per dag, Durable Objects 100.000 verzoeken per dag, 13.000 GB-s looptijd per dag (128 MB per object), 100.000 geschreven rijen per dag.

| | per klas | klassen per dag |
|---|---|---|
| Verzoeken (gemeten in `test/room-poll.test.mjs`: 15 teams plus de docent) | ongeveer 2.900, dus 2.900 Worker-verzoeken plus 2.900 Durable Object-verzoeken (ongeveer 180 per client) | 100.000 / 2.900 = ongeveer 34 |
| Looptijd: een openstaand GET-verzoek houdt het object wakker, dus de hele les plus wachtruimte, zo'n 50 minuten | 3.000 s x 0,125 GB = 375 GB-s | 13.000 / 375 = ongeveer 34 |
| Geschreven rijen | 169 | ongeveer 590 |

Dus: hooguit ongeveer 30 klassen per dag die (deels) via het reservekanaal spelen. Eén team op long-polling houdt het object al wakker; de looptijd telt dan voor de hele klas, de verzoeken per client. Ter vergelijking: met WebSockets slaapt het object tussen berichten (hibernation, pings kosten niets) en is de looptijd een fractie daarvan. Wordt het reservekanaal vaak gebruikt, dan is Workers Paid (5 dollar per maand) de uitweg; dat is een besluit voor Olivier.

## Lokaal draaien

```
cd relay
npm install
npm run dev
```

Open daarna `http://localhost:8787/live/docent/` (docent) en in een ander venster `http://localhost:8787/live/speel/` (leerling). De dev-server serveert alleen `live/`, de lesmappen uit `live/catalog.json` en de root-`config.js` die de lessen laden, zoals de Worker dat later met statische bestanden doet; de rest van de repo (ook `platform/`) geeft 404. `live/core/config.js` gaat eruit met `relay: 'ws://localhost:8787'`. Het bestand zelf verandert niet.

- Andere poort: `node dev-server.mjs --port 9000`. Alleen de relay, zonder site: `--no-static`.
- Vanaf een ander apparaat in hetzelfde netwerk: `node dev-server.mjs --host 0.0.0.0 --origins http://<ip-van-deze-computer>` en open `http://<ip-van-deze-computer>:8787/live/speel/`. Zonder `--origins` weigert de relay dat adres.
- Klassen staan alleen in het geheugen. Na een herstart zijn ze weg.
- De live-modus heeft geen service worker (PLAN v3 IF2; de pilotpoort controleert dat).

De echte Worker lokaal (workerd, zonder EU-jurisdictie, want die bestaat lokaal niet):

```
npx wrangler dev --var JURISDICTION:
node smoke.mjs http://localhost:8787
```

## Testen

```
npm run check      # node --check op de relay en op live/
npm test           # alle tests, ook src/worker.js in workerd, padbewaker en pilotpoort
npm run test:fast  # zonder de workerd-tests
```

- `test/relay-core.test.mjs`: de state machine (klas maken, hello, events, dubbele seq, timer, status, volle klas, verkeerde sleutel, einde, opruimen, dump en load).
- `test/dev-server.test.mjs`: echte WebSockets tegen de dev-server, docent plus 3 teams, CORS en statische bestanden (alleen `live/`, lessen en `config.js`).
- `test/padbewaker.test.mjs` en `test/pilotpoort.test.mjs`: `tools/padbewaker.py` en `tools/pilotpoort.py` op wegwerprepo's, elke verboden wijziging faalt.
- `test/room.test.mjs`: het klasobject met een nagebootste Cloudflare-omgeving. Test opslag, wakker worden na hibernation en de opruim-alarm.
- `test/worker.test.mjs`: `src/worker.js` in workerd via wrangler, hetzelfde klasverloop als bij de dev-server (met `FLUSH_MS` op 50 ms).
- `test/storage.test.mjs`: opslagbudget met 15 botteams en 45 minuten (`test/classsim.mjs`), ook met evictions vóór een schrijfbeurt.
- `test/wedstrijd.test.mjs` en `test/score.test.mjs`: klasmodus, vlaggen, teamnamen en score (`../live/core/score.js`).
- `test/padbewaker.test.mjs`: `../../tools/padbewaker.py` op een tijdelijke repo.
- `test/poll.test.mjs`, `test/room-poll.test.mjs` en de laatste tests in `test/worker.test.mjs`: long-polling op de dev-server, in het nagebootste klasobject (ook de kostenmeting) en in workerd.
- `test/resultcode.test.mjs`: de lange resultaatcode van de wedstrijd (12 tekens) geeft precies de punten van `../live/core/score.js`; oude codes van 8 tekens blijven werken.

## Keuzes voor het gratis plan

- Hibernation: het object slaapt tussen berichten. Pings beantwoordt Cloudflare zelf (`{"t":"pong"}`), zodat ze het object niet wekken. Een client haalt zijn klokverschil dan uit `welcome` en `snapshot`.
- Opslag: de hele klas staat in één rij (`class`: stand van alle teams plus de al geziene `seq`-nummers, compact per team). Wijzigingen staan in het geheugen en gaan hooguit eens per 12 seconden naar SQLite (`FLUSH_MS` in `src/room.js`), meteen bij start, pauze, hervatten en einde. Een ack voor events gaat pas weg na de schrijfbeurt die ze bewaart. De client houdt niet bevestigde events vast en stuurt ze opnieuw (na een nieuwe verbinding, of na 45 seconden zonder ack), en de relay telt een `seq` nooit twee keer. Verdwijnt het object vóór een schrijfbeurt, dan gaat dus niets verloren en telt niets dubbel. Budget: hooguit 250 rijen per klas (15 teams, 45 minuten); gemeten 170 tot 180, zwaarste geval 227 (`test/storage.test.mjs`). Eerder (één rij per frame) was dat ongeveer 380.
- Docentupdates: `team`-berichten naar de docent worden per team samengevoegd (laatste stand wint) en per klas hooguit twee keer per seconde verstuurd; de eerste na een stille periode gaat direct. Een lopende timer van maximaal 0,5 s houdt het object kort wakker. Staat/timer/acks zijn nooit vertraagd.
- Aanmaken: `POST /api/class` mag maximaal 20 keer per 10 minuten per IP en 300 per minuut in totaal (`CREATE_LIMIT` in `wrangler.toml` of als var overschrijft het IP-getal), en een body van maximaal 2048 bytes. Dit is best-effort: tellers staan alleen in het geheugen van één Worker-isolate (een nieuwe isolate begint op nul), IP-adressen worden nergens bewaard of gelogd.
- Opruimen: één alarm per klas. Tien minuten na "einde" of uiterlijk na 12 uur verdwijnt de klas met alle opslag.
- Geen logboek: `observability` staat uit (de docentsleutel zit in de socket-URL). De code logt geen berichten, sleutels, team-id's of IP-adressen.
- Alleen pagina's van `https://ollie0409.github.io` en localhost mogen een klas maken of verbinden (`ALLOWED_ORIGINS` in `wrangler.toml`).

## Wat Olivier doet voor de deploy (pas na akkoord)

1. Inloggen bij Cloudflare: `npx wrangler login` (browser), of een API-token (sjabloon "Edit Cloudflare Workers") in de omgevingsvariabele `CLOUDFLARE_API_TOKEN` (plus `CLOUDFLARE_ACCOUNT_ID`).
2. `cd relay && npm install && npx wrangler deploy` (alleen vanaf de bouwbranch, met testsleutel; vóór 26 februari 2027 komt niets hiervan op main, PLAN v3 4.8). Wrangler toont de URL, bijvoorbeeld `https://escape18-relay.<subdomein>.workers.dev`.
3. Controleren: `node smoke.mjs https://escape18-relay.<subdomein>.workers.dev`. Meldt Cloudflare bij de eerste klas dat EU-jurisdictie niet kan op het gratis plan, dan is de keuze Workers Paid of zonder jurisdictie. Dat is een besluit, geen technische fix.
4. De relay-URL invullen in `live/core/config.js`: `relay: 'wss://escape18-relay.<subdomein>.workers.dev'`. Dat gebeurt in een aparte PR, pas na de testles.
5. Nieuwe les in `live/catalog.json`? Dan opnieuw `npx wrangler deploy`, want de Worker kent alleen de lessen die bij de deploy in de catalogus stonden.
