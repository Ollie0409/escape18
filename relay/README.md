# Escape 18 relay

De relay verbindt het docentenscherm met de teams in een klas: de docent maakt een klas aan, teams doen mee met de klascode, de relay houdt per team de voortgang bij en stuurt timer en lesstatus door. De spelregels staan in `../live/core/relay-core.js`; dit mapje is de verpakking eromheen. Sinds F1 volgt de relay PLAN v3 (`docs/wedstrijdmodus-v3/PLAN-v3.md`, hoofdstuk 4 en 5).

| Bestand | Wat |
|---|---|
| `src/worker.js` | Cloudflare Worker met de routes, plus de Durable Objects `ClassRoom` (één per klas) en `Beheer` (dagteller en noodknop) |
| `src/room.js` | De logica van één klasobject: slaapveilig, zonder Cloudflare-imports, zodat Node hem ook draait |
| `src/beheer.js` | De logica van het beheerobject: dagplafond, noodknop, meldingen bij 50 en 80 procent |
| `src/shared.js` | Routes, CORS, herkomstcheck, invoercontrole, pilotslot, plafonds en meldgrenzen |
| `node-host.mjs` | Draait `room.js` en `beheer.js` in Node zoals Cloudflare dat doet: SQLite (`node:sqlite`), sockets met bijlagen, alarm, en desgewenst slapen tussen elke gebeurtenis |
| `dev-server.mjs` | Dezelfde relay in Node voor lokaal spelen en de e2e-tests, plus alleen-lezen `live/`, de lesmappen en de root-`config.js` |
| `bench/capacity.mjs` | De capaciteitspoort, lokaal gemeten in workerd |
| `bench/s1-check.mjs` | Controle op regel S1: geen timers in `src/` |
| `smoke.mjs` | Rooktest tegen een draaiende relay (lokaal of na deploy) |
| `wrangler.toml` | Cloudflare-instellingen |

## Routes (PLAN v3 4.1)

- `POST /api/klas` met `{lesson, minutes, mode}` geeft `{code, key, recovery, expiresAt}`. Eerst: herkomst, de rate-limitbinding `KLAS_LIMIET` (10 per minuut per IP; Cloudflare telt, wij bewaren niets), les (Route 18 en Verzekerd nooit), pilotslot, noodknop en dagplafond. Daarna een klascode van 7 tekens (5 plus 2 controletekens met het geheim `CODE_GEHEIM`), een docentsleutel van 256 bits en een herstelcode (8 plus 2 controletekens). Het klasobject bewaart van sleutel en herstelcode alleen een hash.
- `GET /api/klas/{code}/ws`: de WebSocket. Er staat niets geheims in de URL. Het eerste bericht is `{t:'sleutel', key}` (docent) of `{t:'hello', team}` (team). Een docentopdracht zonder geldige sleutel wordt geweigerd (`docent`) en geteld.
- `POST /api/klas/{code}/zend` en `GET /api/klas/{code}/stand`: de terugval (VE5). Alleen korte verzoeken die meteen antwoord krijgen; geen long polling meer (S7). De docent stuurt de sleutel in de header `X-Docentsleutel`.
- `POST /api/klas/{code}/herstel` met `{herstel}` geeft een nieuwe docentsleutel ("Les overnemen"). De oude docentverbinding sluit (`taken`). Na 5 foute codes is overnemen 10 minuten dicht; dat tijdstip staat in SQLite, er loopt geen timer.
- `GET /api/netwerktest`: `{ok: true}`, en als WebSocket één `{"t":"pong"}`. Raakt geen object. Dit is ook de relaycheck op het docentenscherm.
- `GET /api/status`: plan en of nieuwe klassen kunnen starten; met `X-Beheersleutel` ook de telling van vandaag en de meldingen. `POST /api/beheer {nieuweKlassen: false|true}` met `X-Beheersleutel`: de noodknop met de hand.

Een klascode met foute controletekens bereikt nooit een object en telt als mislukte poging (`CODE_LIMIET`). De oude routes (`/api/class`, `/ws?code=..&key=..`, `/api/poll`) bestaan niet meer.

## Slaapveilig klasobject (PLAN v3 4.3)

- **S1**: geen `setTimeout`, `setInterval` of wachtende beloftes in `src/`. `npm run s1` controleert dat, ook in CI.
- **S2**: tijd komt van één alarm: harde stop 30 seconden nadat de timer op 0 staat, wissen 10 minuten na het einde, uiterlijk na 12 uur. De deadlines volgen uit de klasrij in SQLite; het alarm verschuift als die rij verandert.
- **S3**: alle toestand staat in SQLite (tabel `klas`: één rij met klasgegevens; tabel `team`: één rij per team) of in de bijlage van een socket. Het geheugen is een cache die de constructor opnieuw opbouwt.
- **S4**: per verwerkt bericht gaat er hooguit één compact bericht naar de docent. De docentpagina tekent zelf hooguit één keer per seconde. Er is geen timer meer die docentupdates samenvoegt.
- **S5**: de leerlingshell bundelt lesgebeurtenissen: hooguit één bericht per 5 seconden.
- **S6**: pings beantwoordt Cloudflare zelf; ze wekken het object niet.
- **S8**: een nieuw team krijgt meteen een rij. Daarna schrijft de relay een teamrij hooguit eens per 90 seconden, bij een bericht van dat team zelf, en altijd bij het einde en als de socket sluit. S8 staat één schrijfbeurt per 60 seconden toe; 90 seconden houdt een klas binnen de rijen van 5.2. Tussendoor staat de nieuwste stand van het team in de bijlage van zijn socket, zodat slapen niets kost. Een ack (`{t:'ack', upto, s}`) komt pas als de teamrij het bericht bevat. De client houdt alles wat nog geen ack heeft en stuurt het opnieuw: na een nieuwe verbinding, na 185 seconden, en bij de terugval bij elk verzoek. De relay telt een volgnummer nooit twee keer. Een team op de terugval heeft geen socket: zijn gebeurtenissen wachten in het geheugen, een naamwissel gaat meteen naar SQLite.
- Limieten (VE3): 20 teams per klas, door de docent op te hogen tot 30; 1 bericht per seconde per verbinding met pieken tot 10 (wie blijft overspoelen, wordt gesloten); na de start op slot, nieuwe teams wachten tot de docent ze toelaat (VE2).

**Rechtzetting.** Deze README en `live/docs/architecture.html` zeiden vóór F1 dat het object tussen berichten sliep. Dat klopte niet: de flushtimer van 12 seconden, de docenttimer van 0,5 seconde en long polling hielden het object wakker. Nu is het gemeten: na stilte slaapt het object en wordt het met dezelfde stand weer wakker.

## Gemeten capaciteit (lokaal, F1)

`npm run capaciteit` draait `src/worker.js` in workerd met een botklas van 15 teams en een docent over 40 klasminuten (5 aanmelden, 25 spelen, 10 na het einde tot het wissen), 30 keer versneld. Elk team stuurt 60 berichten (aanname 5.2). Halverwege is iedereen 12 seconden stil. Uitslag van 12 december 2026:

| Per klas | Gemeten | v3 5.2 | VE9-poort |
|---|---|---|---|
| Worker-verzoeken | 17 | circa 36 | |
| Durable Object-verzoeken | 66 (16 sockets, 922 berichten / 20, 1 aanmaak, 1 beheer, 1 alarm) | circa 85 | hooguit 150 |
| Aanroepen waarin het object werkt | 957 | circa 970 | |
| Duur | 0,37 GB-s (3 ms per aanroep gemeten); 6,1 GB-s als elke aanroep 50 ms zou duren | circa 6 | hooguit 30 |
| Geschreven rijen | 332 | circa 340 | hooguit 700 |
| CPU per aanroep (hele workerd-proces) | 1,6 ms | | onder 10 ms |
| Bericht van team tot docent | 3 ms (p50), 8 ms (p99) | | |
| Slapen | ja: na 12 s stilte een nieuwe constructor-aanroep, stand gelijk | | |
| Terugvalklas (alles via korte verzoeken) | 3.523 verzoeken (Worker en Durable Object elk), 266 rijen | circa 3.650 | hooguit 4.000 |

**Klassen per dag op het gratis plan** (100.000 verzoeken, 13.000 GB-s en 100.000 geschreven rijen per dag): via WebSocket bindt het aantal rijen, circa 300 klassen per dag (100.000 / 332). Een klas die helemaal via de terugval speelt, kost circa 3.500 verzoeken: dan passen er circa 28 per dag. Speelt een kwart van de klassen via de terugval, dan zijn het er circa 100. Het dagplafond van 60 nieuwe klassen blijft daar ruim onder.

Kanttekeningen: dit is workerd op één computer, niet Cloudflare zelf. Hoe Cloudflare duur, verzoeken en rijen telt, volgt de prijspagina (gelezen 11 december 2026); de echte meting op staging komt vóór de dunne proefles (v3 5.5). De duur is een schatting: aantal aanroepen keer de gemeten tijd per aanroep. Een rij schrijven telt lokaal via `rowsWritten` van SQLite.

De bench faalt als hij boven 5.2 of de VE9-poort uitkomt, of als het object niet slaapt. Hij draait ook in CI (job `relay`).

## Dagplafond, noodknop en meldingen (VE10)

- Het beheerobject telt nieuwe klassen per UTC-dag: 60 op het gratis plan, 600 op Workers Paid (`PLAN` in `wrangler.toml`). Bij het plafond gaat de knop voor nieuwe klassen vanzelf uit tot 00.00 uur UTC; lopende klassen spelen door. De docent ziet: "De live-modus is vandaag vol. Speel de les gewoon of gebruik de bordroute."
- De noodknop kan ook uit met `NIEUWE_KLASSEN = "uit"` (bij deploy) of met `POST /api/beheer`.
- Bij 50 en 80 procent van het plafond (of van een daglimiet van het gratis plan, gerekend met de gemeten kosten per klas) gaat er één melding per niveau per dag. Nu wordt die melding alleen in het beheerobject vastgelegd en via `GET /api/status` getoond; de GitHub Action die het team waarschuwt, komt in F6.
- Het beheerobject bewaart alleen tellingen, en alleen van vandaag en gisteren.

## Lokaal draaien

```
cd relay
npm install
npm run dev
```

Open daarna `http://localhost:8787/live/docent/` (docent) en in een ander venster `http://localhost:8787/live/speel/` (leerling). De dev-server serveert alleen `live/`, de lesmappen uit `live/catalog.json` en de root-`config.js`; de rest van de repo (ook `platform/`) geeft 404. `live/core/config.js` gaat eruit met `relay: 'ws://localhost:8787'`.

- Met `--hibernate` slaapt elk klasobject tussen alle berichten (opnieuw opgebouwd uit SQLite en bijlagen). De e2e-tests draaien zo.
- Andere poort: `--port 9000`. Alleen de relay, zonder site: `--no-static`. Vanaf een ander apparaat: `--host 0.0.0.0 --origins http://<ip>`.
- Klassen staan alleen in het geheugen; na een herstart zijn ze weg. Er is geen pilotslot en geen rate-limit (dat doet Cloudflare).

De echte Worker lokaal: `npx wrangler dev --var JURISDICTION: --var CODE_GEHEIM:lokaal --var OPEN_VANAF:2000-01-01 --var OPENBAAR:aan`, daarna `node smoke.mjs http://localhost:8787`.

## Testen

```
npm run s1          # S1: geen timers in src/
npm run check       # node --check op de relay en live/, plus S1
npm test            # alle tests, ook workerd, padbewaker en pilotpoort
npm run test:fast   # zonder de workerd-tests
npm run capaciteit  # de capaciteitspoort (ongeveer 3 minuten)
```

- `test/room.test.mjs`: het klasobject, elke test twee keer (wakker, en slapend tussen elke gebeurtenis): controlepunten en acks, alarm (harde stop, wissen, 12 uur), sleutel in het eerste bericht, herstelcode met pogingen, slot en toelaten, limieten, overspoelen, terugval, "Nu wissen".
- `test/storage.test.mjs`: 15 botteams en 40 minuten (`test/classsim.mjs`): rijenbudget, slechtste geval, herstarts met stand alleen in bijlagen, en het slaapharnas (bij elke gebeurtenis opnieuw opgebouwd) dat precies dezelfde klas en dezelfde berichten moet geven.
- `test/worker.test.mjs`: `src/worker.js` in workerd: klasverloop, herstel, terugval, controletekens, rate-limitbinding, overspoelen, pilotslot, beheer.
- `test/dev-server.test.mjs`: dezelfde scenario's tegen de dev-server (slapend), plus statische bestanden.
- `test/shared.test.mjs`, `test/beheer.test.mjs`: routes, codes, hashes, pilotslot, Nederlandse datum, plafond en meldingen, de S1-check.
- `test/relay-core.test.mjs`, `test/wedstrijd.test.mjs`, `test/score.test.mjs`, `test/resultcode.test.mjs`, `test/board.test.mjs`: spelregels, klasmodus, namen, score en resultaatcodes.

## Wat Olivier doet voor de deploy (pas na akkoord)

1. Inloggen bij Cloudflare: `npx wrangler login`, of een API-token in `CLOUDFLARE_API_TOKEN` (plus `CLOUDFLARE_ACCOUNT_ID`).
2. Geheimen zetten: `npx wrangler secret put CODE_GEHEIM`, `PROEF_SLEUTEL` en `BEHEER_SLEUTEL` (elk minstens 16 willekeurige tekens).
3. `cd relay && npm install && npx wrangler deploy`, alleen vanaf de bouwbranch, met testsleutel; vóór 26 februari 2027 komt niets hiervan op main (PLAN v3 4.8). Staging op workers.dev mag met testsleutel en bots.
4. Controleren: `PROEF_SLEUTEL=... node smoke.mjs https://escape18-relay.<subdomein>.workers.dev`, daarna de capaciteitsmeting op staging met de verbruiksanalyse van Cloudflare (v3 5.5). Meldt Cloudflare dat EU-jurisdictie niet kan op het gratis plan, dan is dat een besluit, geen technische fix.
5. Nieuwe les in `live/catalog.json`? Dan opnieuw deployen; de Worker kent alleen de lessen van de deploy.
