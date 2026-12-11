# Escape 18 relay

De relay verbindt het docentdashboard met de teams in een klas: de docent maakt een klas aan, teams sluiten aan met de klascode, de relay houdt per team de voortgang bij en stuurt timer en lesstatus door. Alle regels staan in `../core/relay-core.js`; dit mapje is alleen de verpakking eromheen.

| Bestand | Wat |
|---|---|
| `worker.js` | Cloudflare Worker plus Durable Object `ClassRoom`: één object per klas (naam = klascode), EU-jurisdictie, WebSocket Hibernation, opslag in SQLite |
| `room.js` | De logica van één klasobject (zonder Cloudflare-imports, zodat tests hem kunnen draaien) |
| `dev-server.mjs` | Dezelfde relay in Node voor lokaal spelen en tests, plus de statische site |
| `shared.js` | CORS, herkomstcheck, invoercontrole en doorsturen, gedeeld door beide |
| `smoke.mjs` | Rooktest tegen een draaiende relay (lokaal of na deploy) |
| `wrangler.toml` | Cloudflare-instellingen |

Routes (zoals `core/transport.js` ze verwacht): `POST /api/class`, `GET /ws?code=..&role=teacher&key=..` of `&role=pupil&team=..`, en `GET /health`.

## Lokaal draaien

```
cd platform/relay
npm install
npm run dev
```

Open daarna `http://localhost:8787/platform/docent/` (docent) en in een ander venster `http://localhost:8787/platform/speel/` (leerling). De dev-server serveert de hele repo en geeft `platform/core/config.js` uit met `relay: 'ws://localhost:8787'`. Het bestand zelf verandert niet.

- Andere poort: `node dev-server.mjs --port 9000`. Alleen de relay, zonder site: `--no-static`.
- Vanaf een ander apparaat in hetzelfde netwerk: `node dev-server.mjs --host 0.0.0.0 --origins http://<ip-van-deze-computer>` en open `http://<ip-van-deze-computer>:8787/platform/speel/`. Zonder `--origins` weigert de relay dat adres.
- Klassen staan alleen in het geheugen. Na een herstart zijn ze weg.
- Zie je toch `relay: ''`? Dan geeft de service worker een oude `config.js` uit de cache. Eén keer herladen of een privévenster helpt.

De echte Worker lokaal (workerd, zonder EU-jurisdictie, want die bestaat lokaal niet):

```
npx wrangler dev --var JURISDICTION:
node smoke.mjs http://localhost:8787
```

## Testen

```
npm run check      # node --check op alle relay-bestanden
npm test           # alle tests, ook worker.js in workerd
npm run test:fast  # zonder de workerd-tests
```

- `test/relay-core.test.mjs`: de state machine (klas maken, hello, events, dubbele seq, timer, status, volle klas, verkeerde sleutel, einde, opruimen, dump en load).
- `test/dev-server.test.mjs`: echte WebSockets tegen de dev-server, docent plus 3 teams, CORS en statische bestanden.
- `test/room.test.mjs`: het klasobject met een nagebootste Cloudflare-omgeving. Test opslag, wakker worden na hibernation en de opruim-alarm.
- `test/worker.test.mjs`: `worker.js` in workerd via wrangler, hetzelfde klasverloop als bij de dev-server (met `FLUSH_MS` op 50 ms).
- `test/storage.test.mjs`: opslagbudget met 15 botteams en 45 minuten (`test/classsim.mjs`), ook met evictions vóór een schrijfbeurt.
- `test/wedstrijd.test.mjs` en `test/score.test.mjs`: klasmodus, vlaggen, teamnamen en score (`../core/score.js`).
- `test/padbewaker.test.mjs`: `../../tools/padbewaker.py` op een tijdelijke repo.

## Keuzes voor het gratis plan

- Hibernation: het object slaapt tussen berichten. Pings beantwoordt Cloudflare zelf (`{"t":"pong"}`), zodat ze het object niet wekken. Een client haalt zijn klokverschil dan uit `welcome` en `snapshot`.
- Opslag: de hele klas staat in één rij (`class`: stand van alle teams plus de al geziene `seq`-nummers, compact per team). Wijzigingen staan in het geheugen en gaan hooguit eens per 12 seconden naar SQLite (`FLUSH_MS` in `room.js`), meteen bij start, pauze, hervatten en einde. Een ack voor events gaat pas weg na de schrijfbeurt die ze bewaart. De client houdt niet bevestigde events vast en stuurt ze opnieuw (na een nieuwe verbinding, of na 45 seconden zonder ack), en de relay telt een `seq` nooit twee keer. Verdwijnt het object vóór een schrijfbeurt, dan gaat dus niets verloren en telt niets dubbel. Budget: hooguit 250 rijen per klas (15 teams, 45 minuten); gemeten 170 tot 180, zwaarste geval 227 (`test/storage.test.mjs`). Eerder (één rij per frame) was dat ongeveer 380.
- Docentupdates: `team`-berichten naar de docent worden per team samengevoegd (laatste stand wint) en per klas hooguit twee keer per seconde verstuurd; de eerste na een stille periode gaat direct. Een lopende timer van maximaal 0,5 s houdt het object kort wakker. Staat/timer/acks zijn nooit vertraagd.
- Aanmaken: `POST /api/class` mag maximaal 20 keer per 10 minuten per IP en 300 per minuut in totaal (`CREATE_LIMIT` in `wrangler.toml` of als var overschrijft het IP-getal), en een body van maximaal 2048 bytes. Dit is best-effort: tellers staan alleen in het geheugen van één Worker-isolate (een nieuwe isolate begint op nul), IP-adressen worden nergens bewaard of gelogd.
- Opruimen: één alarm per klas. Tien minuten na "einde" of uiterlijk na 12 uur verdwijnt de klas met alle opslag.
- Geen logboek: `observability` staat uit (de docentsleutel zit in de socket-URL). De code logt geen berichten, sleutels, team-id's of IP-adressen.
- Alleen pagina's van `https://ollie0409.github.io` en localhost mogen een klas maken of verbinden (`ALLOWED_ORIGINS` in `wrangler.toml`).

## Wat Olivier doet voor de deploy (pas na akkoord)

1. Inloggen bij Cloudflare: `npx wrangler login` (browser), of een API-token (sjabloon "Edit Cloudflare Workers") in de omgevingsvariabele `CLOUDFLARE_API_TOKEN` (plus `CLOUDFLARE_ACCOUNT_ID`).
2. `cd platform/relay && npm install && npx wrangler deploy`. Wrangler toont de URL, bijvoorbeeld `https://escape18-relay.<subdomein>.workers.dev`.
3. Controleren: `node smoke.mjs https://escape18-relay.<subdomein>.workers.dev`. Meldt Cloudflare bij de eerste klas dat EU-jurisdictie niet kan op het gratis plan, dan is de keuze Workers Paid of zonder jurisdictie. Dat is een besluit, geen technische fix.
4. De relay-URL invullen in `platform/core/config.js`: `relay: 'wss://escape18-relay.<subdomein>.workers.dev'`. Dat gebeurt in een aparte PR, pas na de testles.
5. Nieuwe les in `platform/catalog.json`? Dan opnieuw `npx wrangler deploy`, want de Worker kent alleen de lessen die bij de deploy in de catalogus stonden.
