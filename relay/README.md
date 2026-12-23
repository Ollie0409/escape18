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
| `bundle.mjs` | De deploybundel (F4): `live/` plus een byte-identieke kopie van de lessen met de wedstrijdvlag en de root-`config.js`, uit git (`origin/main`). Uitvoer in `dist/site/` (niet in git) |
| `wrangler.toml` | Cloudflare-instellingen; het eigen domein is daar één regel |

## Routes (PLAN v3 4.1)

- `POST /api/klas` met `{lesson, minutes, mode, tellen, onderzoek, lescode}` geeft `{code, key, recovery, expiresAt}`. Eerst: herkomst, de rate-limitbinding `KLAS_LIMIET` (10 per minuut per IP; Cloudflare telt, wij bewaren niets), les (Route 18, het reserveadres `route-18-v11` en Verzekerd alleen met `wedstrijd: "proef"` in de catalogus: de proef in pilotklassen, besluit Olivier 19 december 2026), pilotslot (een proefles vraagt altijd een sleutel, ook na 26 februari), noodknop en dagplafond. `onderzoek` en `lescode` gelden alleen in een proefles: de les stuurt dan haar eigen onderzoeksgegevens onder de klascode van haar eigen docentenpagina (`lescode`, 5 tekens), zoals in elke pilotles. Daarna een klascode van 7 tekens (5 plus 2 controletekens met het geheim `CODE_GEHEIM`), een docentsleutel van 256 bits en een herstelcode (8 plus 2 controletekens). Het klasobject bewaart van sleutel en herstelcode alleen een hash.
- `GET /api/klas/{code}/ws`: de WebSocket. Er staat niets geheims in de URL. Het eerste bericht is `{t:'sleutel', key}` (docent) of `{t:'hello', team}` (team). Een docentopdracht zonder geldige sleutel wordt geweigerd (`docent`) en geteld.
- `POST /api/klas/{code}/zend` en `GET /api/klas/{code}/stand`: de terugval (VE5). Alleen korte verzoeken die meteen antwoord krijgen; geen long polling meer (S7). De docent stuurt de sleutel in de header `X-Docentsleutel`.
- `POST /api/klas/{code}/herstel` met `{herstel}` geeft een nieuwe docentsleutel ("Les overnemen"). De oude docentverbinding sluit (`taken`). Na 5 foute codes is overnemen 10 minuten dicht; dat tijdstip staat in SQLite, er loopt geen timer.
- `GET /api/netwerktest`: `{ok: true}`, en als WebSocket één `{"t":"pong"}`. Raakt geen object. Dit is ook de relaycheck op het docentenscherm.
- `GET /api/status`: plan en of nieuwe klassen kunnen starten; met `X-Beheersleutel` ook de telling van vandaag en de meldingen. `POST /api/beheer {nieuweKlassen: false|true}` met `X-Beheersleutel`: de noodknop met de hand.

Pagina's (F4, VE8): de Worker serveert de deploybundel als statische bestanden op dezelfde oorsprong als de relay: `/live/` (docent, leerling, bordroute, netwerktest), de lesmappen en `config.js`. `/` en `/k` gaan naar `/live/`; de korte link `/k/<klascode>` gaat naar de leerlingpagina met die code (spaties, streepjes en kleine letters mogen). Een pagina van de Worker zelf mag altijd een klas maken, dus het domein hoeft niet in `ALLOWED_ORIGINS`.

Een klascode met foute controletekens bereikt nooit een object en telt als mislukte poging (`CODE_LIMIET`). De oude routes (`/api/class`, `/ws?code=..&key=..`, `/api/poll`) bestaan niet meer.

## Slaapveilig klasobject (PLAN v3 4.3)

- **S1**: geen `setTimeout`, `setInterval` of wachtende beloftes in `src/`. `npm run s1` controleert dat, ook in CI.
- **S2**: tijd komt van één alarm: harde stop 30 seconden nadat de timer op 0 staat, wissen 10 minuten na het einde, uiterlijk na 12 uur. De deadlines volgen uit de klasrij in SQLite; het alarm verschuift als die rij verandert.
- **S3**: alle toestand staat in SQLite (tabel `klas`: één rij met klasgegevens; tabel `team`: één rij per team) of in de bijlage van een socket. Het geheugen is een cache die de constructor opnieuw opbouwt.
- **S4**: per verwerkt bericht gaat er hooguit één compact bericht naar de docent. De docentpagina tekent zelf hooguit één keer per seconde. Er is geen timer meer die docentupdates samenvoegt.
- **S5**: de leerlingshell bundelt lesgebeurtenissen: hooguit één bericht per 5 seconden.
- **S6**: pings beantwoordt Cloudflare zelf; ze wekken het object niet.
- **S8**: een nieuw team krijgt meteen een rij. Daarna schrijft de relay een teamrij hooguit eens per 90 seconden, bij een bericht van dat team zelf, en altijd bij het einde en als de socket sluit. S8 staat één schrijfbeurt per 60 seconden toe; 90 seconden houdt een klas binnen de rijen van 5.2. Tussendoor staat de nieuwste stand van het team in de bijlage van zijn socket, zodat slapen niets kost. Een ack (`{t:'ack', upto, s}`) komt pas als de teamrij het bericht bevat. De client houdt alles wat nog geen ack heeft en stuurt het opnieuw: na een nieuwe verbinding, na 185 seconden, en bij de terugval bij elk verzoek. De relay telt een volgnummer nooit twee keer. Een team op de terugval heeft geen socket: zijn gebeurtenissen wachten in het geheugen, een naamwissel gaat meteen naar SQLite.
- Vol met verbindingen (70 per klas): een verbinding die nooit zei wie ze is, maakt plaats. Is er geen, dan is het antwoord `druk`: de client probeert het opnieuw en gaat anders naar de terugval. Na een netwerkstoring stuurt een team zijn wachtrij gespreid (6 berichten meteen, daarna één per 1,5 seconde), zodat de limiet niets weigert.
- Lesgebeurtenissen tellen alleen tijdens de les en tot 1 minuut na het einde. De relay kan niet controleren of een antwoord echt is: de top 3 is niet bestand tegen vals spelen en staat zo in de docentuitleg.
- Limieten (VE3): 20 teams per klas (een verwijderd team telt niet mee), door de docent op te hogen tot 30; 1 bericht per seconde per verbinding met pieken tot 10 (wie blijft overspoelen, wordt gesloten); na de start op slot, nieuwe teams wachten tot de docent ze toelaat (VE2).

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
- Bij 50 en 80 procent van het plafond (of van een daglimiet van het gratis plan, gerekend met de gemeten kosten per klas) gaat er één melding per niveau per dag. Nu wordt die melding alleen in het beheerobject vastgelegd en via `GET /api/status` getoond; de GitHub Action die het team waarschuwt staat klaar maar uit (zie "Gebruiksmelding" hieronder).
- Het beheerobject bewaart alleen tellingen, en alleen van vandaag en gisteren.

## Gebruiksmelding (VE10, F6): staat klaar, staat uit

`gebruiksmelding.mjs` en `.github/workflows/gebruiksmelding.yml` waarschuwen het team vóórdat een daglimiet van het gratis plan vol is: een issue bij 50 procent en bij 80 procent van een van de daglimieten (Durable Object-verzoeken, duur, geschreven en gelezen rijen, Workers-verzoeken; per UTC-dag voor het hele account). Op Workers Paid vraagt hij in plaats daarvan of de geschatte maandrekening boven 10 dollar komt. Hij leest alleen totalen van het account; er zit geen klas- of leerlinggegeven in.

Nu doet hij niets: er is nog geen Cloudflare-account, de workflow draait alleen met de hand (`workflow_dispatch`) en eindigt zonder geheimen meteen goed zonder iets te doen. Een test (`test/gebruiksmelding.test.mjs`) draait hem tegen een vast voorbeeldantwoord.

**Wat Olivier doet, pas als het account er is (zie ook draaiboek A3):**

1. Cloudflare-dashboard, My Profile, API Tokens, Create Token, Create Custom Token. Naam bijvoorbeeld `escape18-gebruik-lezen`.
2. Rechten: precies één rij, **Account, Account Analytics, Read**. Geen Edit, geen Workers-rechten, geen zone-rechten. Account Resources: alleen dit ene account. Eventueel een eindatum en een IP-beperking (de runners van GitHub wisselen, dus laat IP leeg).
3. GitHub, Settings, Secrets and variables, Actions, New repository secret: `CF_API_TOKEN` (de token) en `CF_ACCOUNT_ID` (het account-id uit het dashboard, rechts op de overzichtspagina). Plak de token nooit in een chat.
4. Draai de workflow eenmaal met de hand (Actions, gebruiksmelding, Run workflow). Staat er een fout over een onbekend veld, dan hebben de datasets van Cloudflare een andere naam: laat Claude `query()` in `gebruiksmelding.mjs` aanpassen. Een lege dag geeft "Geen melding."
5. Haal in de workflow de commentaartekens weg bij `schedule:` (op schooldagen elk uur van 06 tot en met 15 uur UTC, dus 07 tot 16 uur in de winter). Na de overstap naar Workers Paid: zet bij de run `plan` op `betaald`, of zet `PLAN` in de workflow vast.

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

Ook: `http://localhost:8787/live/netwerktest/` (netwerktest, DO2), `http://localhost:8787/live/bordroute/?les=maandbudget` (alleen het bord, IF2) en de korte link `http://localhost:8787/k/<klascode>`.

De echte Worker lokaal: eerst `npm run bundel` (wrangler wil de map `dist/site`), dan `npx wrangler dev --var JURISDICTION: --var CODE_GEHEIM:lokaal --var OPEN_VANAF:2000-01-01 --var OPENBAAR:aan`, daarna `node smoke.mjs http://localhost:8787`.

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
- `test/f4.test.mjs`: de deploybundel (lessen, byte voor byte, nooit Route 18 of Verzekerd, pilotpoort regel 6), de korte link, dezelfde oorsprong, de helpers van de bordroute en een scan van `live/` op camera, sensoren en localStorage.
- `test/gebruiksmelding.test.mjs`: de gebruiksmelding tegen een vast voorbeeldantwoord; `test/fuzz.test.mjs`: fuzztest van het protocol (zaad vast, `E18_FUZZ_SEED` om verder te zoeken); `test/shared.test.mjs`, `test/beheer.test.mjs`: routes, codes, hashes, pilotslot, Nederlandse datum, plafond en meldingen, de S1-check.
- `test/relay-core.test.mjs`, `test/wedstrijd.test.mjs`, `test/score.test.mjs`, `test/resultcode.test.mjs`, `test/board.test.mjs`: spelregels, klasmodus, namen, score en resultaatcodes.

## Deploybundel (F4)

```
npm run bundel                                   # maakt dist/site/ en dist/bundel.json
python3 ../tools/pilotpoort.py --bundle dist/site  # regel 6: lessenkopie byte-identiek aan main, verder alleen live/
```

- In de bundel: `live/` van deze branch (zonder `live/sim/`), de lessen met de wedstrijdvlag uit `live/catalog.json` (nu alleen `maandbudget`; de hele bundel is circa 1,25 MB), de root-`config.js` en `_headers` (nosniff, geen referrer, geen camera of sensoren). Route 18 en Verzekerd nooit, ook niet met `--lessen alle`.
- De lessen en `config.js` komen blob voor blob uit git (`--ref`, standaard `origin/main`), dus precies zoals de pilotsite ze heeft. Twee bestanden worden gemaakt: `live/core/config.js` (relay = de eigen oorsprong van de pagina) en `live/catalog.json` (alleen de lessen in de bundel).
- CI bouwt de bundel in de job `pilotpoort` en draait regel 6 erop. Er wordt niets gedeployd.
- `npm run deploy` doet: bundel maken, pilotpoort met `--bundle`, `wrangler deploy`. Faalt een stap, dan gaat er niets online.

## Draaiboek voor Olivier: staging en eigen domein (pas na akkoord)

Claude deployt niets zonder akkoord, en heeft nooit een token of wachtwoord nodig. **Plak nooit een token, wachtwoord of geheim in een chat**, ook niet in een chat met Claude, en zet het nooit in de repo. Alles hieronder doe je op je eigen computer, in je eigen terminal of in het dashboard van Cloudflare. Is er per ongeluk toch een token ergens geplakt: trek hem meteen in (dashboard, My Profile, API Tokens, Roll of Delete).

**Vooraf: wat er op je computer moet staan**

- Node.js versie 22 of hoger (nodejs.org, de LTS-versie) en Git (git-scm.com). Controle in een terminal: `node --version` en `git --version`.
- Python 3 (python.org). Controle: `python3 --version`. Op Windows heet het vaak `python`; werkt `python3` daar niet, gebruik dan WSL of een Mac, want `npm run deploy` roept `python3` aan.
- De code, eenmalig: `git clone https://github.com/Ollie0409/escape18.git`, dan `cd escape18`, dan `git checkout claude/wedstrijdmodus`.
- Vóór elke deploy: `git pull` en `git fetch origin main` (de lessen in de bundel komen van `origin/main`), en dan `cd relay`.

**A. Eenmalig: account en inloggen**

1. Maak een Cloudflare-account op het projectadres (gratis plan). Zet tweestapsverificatie aan.
2. Op je eigen computer, in deze map: `npm ci`, dan `npx wrangler login`. Dat opent de browser; je logt daar in. Er is dan geen API-token nodig.
3. Wil je later toch een token (bijvoorbeeld voor een GitHub Action): maak in het dashboard een token met het sjabloon "Edit Cloudflare Workers", beperkt tot dit ene account en (als het domein er is) die ene zone. Haal de rechten voor KV en R2 weg; die gebruikt de relay niet. Voor de verbruiksbewaking (F6) een apart token met alleen "Account Analytics: Read". Zet een token alleen als geheim in GitHub (Settings, Secrets) of in je eigen terminal als `CLOUDFLARE_API_TOKEN`, nooit in een bestand in de repo.

**Korte weg (sinds 23 december 2026).** Olivier zet twee geheimen in GitHub (`CLOUDFLARE_API_TOKEN` en `E18_PROEF_SLEUTEL`); daarna doet de workflow `relay-staging` alles van B. Zie `STAGING.md`. De stappen hieronder zijn de weg met de hand.

**B. Staging op workers.dev (met testsleutel, zonder domein)**

1. Geheimen zetten. Cloudflare toont een geheim later nooit meer, dus wat je zelf nog nodig hebt, bewaar je eerst in je wachtwoordbeheerder. Vraagt wrangler of hij een nieuwe Worker mag maken: ja.
   - `CODE_GEHEIM` heb je zelf nooit nodig. Dit commando maakt en zet hem zonder hem te tonen:
     `node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))" | npx wrangler secret put CODE_GEHEIM`
   - `BEHEER_SLEUTEL` (de noodknop en de telling van vandaag): laat je wachtwoordbeheerder een wachtwoord van 32 letters en cijfers maken en bewaar het. Dan `npx wrangler secret put BEHEER_SLEUTEL` en plak het wachtwoord als de terminal erom vraagt.
   - `EXPORT_SLEUTEL` (de export van de anonieme tellingen, `GET /api/export`; alleen voor het team): op dezelfde manier.
   - `npx wrangler secret put PROEF_SLEUTEL`: hier typ je zelf een sleutel van minstens 16 tekens en bewaar je hem in je wachtwoordbeheerder; die sleutel geef je alleen aan docenten van een proefles. Een klas met deze sleutel is een oefenklas en telt nooit mee.
   - `npx wrangler secret put PILOT_SLEUTEL` (proef met de race in pilotklassen, 19 december 2026): een andere sleutel van minstens 16 tekens. Die geef je per mail aan docenten van pilotklassen die meedoen aan de proef. Een klas met deze sleutel die vóór 26 februari 2027 (Nederlandse datum) is gemaakt, telt nooit mee. Vanaf die dag wel (anonieme tellingen, ook de vraag na de les).
2. `npm run deploy`, alleen vanaf de bouwbranch `claude/wedstrijdmodus`. Vóór 26 februari 2027 komt hiervan niets op main (PLAN v3 4.8). `OPENBAAR` blijft `uit`.
3. Controleren, met het adres dat wrangler toont (`https://escape18-relay.<jouw-subdomein>.workers.dev`):
   - `<adres>/api/netwerktest` geeft `{"ok":true}`;
   - `<adres>/live/netwerktest/`: knop "Test het netwerk" geeft groen;
   - `<adres>/k/ABCDE23` gaat naar de leerlingpagina; `<adres>/platform/` geeft 404 (Route 18 en Verzekerd zitten sinds 19 december wel in de bundel, alleen voor de proef met sleutel);
   - een klas starten: open `<adres>/live/docent/?wedstrijd=1`. Zonder `?wedstrijd=1` toont de pagina alleen de route met resultaatcodes, want live staat standaard uit. Kies Je eerste maandbudget, vul de testsleutel in en druk op Klas aanmaken. Docenten van een proefles krijgen ook het adres mét `?wedstrijd=1`;
   - `PROEF_SLEUTEL=... node smoke.mjs <adres>` (de sleutel alleen in je eigen terminal; dit werkt op Mac, Linux en WSL. In PowerShell: eerst `$env:PROEF_SLEUTEL="..."`, dan `node smoke.mjs <adres>`);
   - daarna de capaciteitsmeting op staging met de verbruiksanalyse van Cloudflare (v3 5.5). Meldt Cloudflare dat EU-jurisdictie niet kan op het gratis plan, dan is dat een besluit, geen technische fix.

**C. Het eigen korte domein (na het geldbesluit, circa 10 tot 15 euro per jaar)**

1. Koop een korte, neutrale naam. Voeg hem in het dashboard toe als site (gratis plan) en zet bij de registrar de naamservers op die van Cloudflare. Wacht tot Cloudflare "Active" meldt.
2. In `wrangler.toml` staat het domein op één regel. Haal het `#` weg en vul de naam in:
   `routes = [{ pattern = "kort.nl", custom_domain = true }]`
   Verder hoeft er niets te veranderen: pagina's, lessen en relay draaien op dezelfde oorsprong, dus `ALLOWED_ORIGINS`, de korte link en de QR volgen vanzelf.
3. `npm run deploy`. Cloudflare maakt zelf de DNS-regel en het certificaat.
4. Geen eigen rate-limitregel in het dashboard maken. Op het gratis plan kan zo'n regel niet op POST of per minuut filteren, en een regel op het pad `/api/klas` kan een hele school achter één IP-adres blokkeren. De Worker begrenst het aanmaken van klassen zelf (`KLAS_LIMIET`, 10 per minuut per IP).
5. Controleren: `https://kort.nl/live/netwerktest/` geeft groen; een docent ziet op het bord `kort.nl/k/<code>` en de QR opent dezelfde pagina; `https://kort.nl/route-18/` geeft 404.
6. Voor ICT: de domeinlijst is die ene naam, alleen poort 443 (HTTPS en WebSocket). De netwerktest toont die lijst ook.
7. Als het domein werkt, kan `workers_dev = false` in `wrangler.toml` (dan is het workers.dev-adres weg). Wil je staging houden, laat het dan aan.

**Deploy alleen buiten schooltijd.** Een deploy verbreekt alle open verbindingen. Teams komen vanzelf terug en er gaat geen antwoord verloren, maar het geeft onrust in de klas.

**Nieuwe les met de wedstrijdvlag?** Opnieuw `npm run deploy`: de Worker en de bundel kennen alleen de lessen van die deploy.

**Nieuwe versie van een les op main (zoals Route 18 versie 1.2)?** De relay telt alleen kamers en vragen uit `live/catalog.json`. `npm run deploy` stopt als de catalogus niet klopt met de les op `origin/main`. Draai dan `node lescheck.mjs --schrijf` (in deze map), controleer de wijziging in `live/catalog.json` en commit hem. Het reserveadres `route-18-v11` houdt de kamers van versie 1.1. Zonder `--schrijf` controleert `node lescheck.mjs` alleen.
