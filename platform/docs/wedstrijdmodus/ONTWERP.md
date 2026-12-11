# Wedstrijdmodus: ontwerp (fase 0, 11 december 2026)

Status: concept op branch `claude/wedstrijdmodus`. Niets gedeployd, niets gemerged. Alleen de platformchat merget, pas na 9 januari.

## Wat
Een klassikale live-modus: tweetallen spelen als team tegelijk dezelfde escape-les. Op het digibord staan een live scorebord, de timer en de voortgang per team. Teamnamen komen uit een vaste lijst. Geen persoonsgegevens, geen vrije tekst.

## Harde grenzen
- Gemeten pilotlessen (`route-18`, `verzekerd`) en de lesmotor (`les/`, de lessen zelf, root-`config.js`) worden niet aangeraakt. De wedstrijdmodus leest alleen de events die de brug al verstuurt (`start`, `answer`, `room`, `lock`, `end`).
- Wedstrijdmodus is niet te kiezen voor `route-18` en `verzekerd` (lijst `WEDSTRIJD_UIT` in `core/score.js`, omkeerbaar na het pilotrapport van 26 februari). Onderzoekslog staat in wedstrijdmodus altijd uit: competitie verandert de meetsituatie.
- Geen namen, accounts, cookies of vrije tekst. Teamnaam kiest de relay uit een vaste lijst, op volgorde van binnenkomst.
- Gratis: GitHub Pages plus een Cloudflare Worker met een SQLite Durable Object per klas (gratis plan, EU-jurisdictie, WebSocket Hibernation). Deploy pas na akkoord van Olivier, met zijn toegang.

## Wat er al staat (main)
`platform/core` heeft protocol, een pure relay-state-machine (`relay-core.js`), transport (ws en lokaal), docent- en speelapp met teams, timer en live raster. Lokale modus werkt alleen binnen één apparaat. De echte relay (`relay/worker.js`) bestaat nog niet; er zijn geen platformtests.

## Bijgewerkt 11 december 23.40 (brief ontvangen als projectdoc)
De echte brief (projectdoc claude/escape18-wedstrijdmodus-brief.md) gaat voor. Waar die afwijkt van de keuzes hieronder:
- Score: tijd alleen als tiebreak, geen tijdbonus (gokken mag niet lonen). Punten per kamer voor goed in één keer, minder na hint, vaste bonus voor finish.
- Flags in plaats van een lijst: `wedstrijd: false` in platform/core/config.js en per les `wedstrijd: true/false` in catalog.json; route-18 en verzekerd `false` tot na 26 februari. Pilotklassen krijgen de modus ook met andere lessen niet vóór 26 februari.
- Namen: vaste lijst van 40, toegekend door de relay; een team mag in de lobby wisselen naar een andere vrije naam uit de lijst (alleen een index, geen tekst).
- Bord: race per team (kamers open) en top 3 als standaard; docent kan de ranglijst verbergen. Start, pauze en einde als overlay in de shell, zonder enginewijziging.
- Opslag: hooguit 250 geschreven rijen per klas (15 teams, 45 minuten), zonder verlies of dubbeltelling.
- Padbewaker `tools/padbewaker.py`: faalt bij wijziging in lesmappen, les/, root-config.js, backend/ of tools/lesfabriek/src/.
- Keuze (omkeerbaar): de relay staat in platform/relay/ in plaats van relay/ op het hoogste niveau.

## Score (definitief, fase 2a)
Eén pure functie in `platform/core/score.js` (`score`, `rank`, `track`). Docent, bord en speelapp rekenen ermee, dus overal staat hetzelfde getal. Dit gaat voor punt 3 van de keuzes hieronder.

Punten per team:
- Vraag in één keer goed, zonder hint: 30 punten.
- Vraag in één keer goed, met een hint: 15 punten.
- Anders 0 punten. Een fout antwoord kost niets extra, maar levert ook niets op. Gokken (a, b, c en d proberen) loont dus niet: een vraag telt alleen als de eerste poging goed is.
- Alleen het eerste antwoord per vraag telt. Wie de les opnieuw speelt, krijgt voor dezelfde vraag geen punten erbij.
- Kamer voltooid: 50 punten per kamer.
- Klaar (het einde van de les gehaald): een vaste bonus van 100 punten.
- Begin- en eindcheck en de feedback van leerlingen tellen nooit mee.
- Alleen kamers en vragen die in de catalogus bij de les staan, tellen.

Voorbeeld: `eerste-bijbaan` heeft 14 vragen en 4 kamers, dus hooguit 14 x 30 + 4 x 50 + 100 = 720 punten.

Rangorde. Tijd telt alleen bij een gelijke stand:
1. De meeste punten.
2. Bij gelijke punten: meer kamers voltooid.
3. Daarna: eerder klaar. Een team dat klaar is, staat boven een team dat nog bezig is.
4. Daarna: eerdere laatste voortgang (het moment van de laatste punten of de laatste kamer).

Teams die op alle vier gelijk staan, delen een plek. De tijden zijn relaytijden (`finishedAt`, `lastProgressAt`), zodat alle teams dezelfde klok hebben. De speelapp rekent later met dezelfde regels uit haar eigen events (`track`). Er is geen lijst `WEDSTRIJD_UIT`: de vlag `wedstrijd` per les in `catalog.json` beslist.

## Fase 2a: protocol en opslag (gebouwd)
- `createClass` en `POST /api/class` krijgen het optionele veld `mode` (`les` of `wedstrijd`, standaard `les`). De relay weigert `wedstrijd` voor een les zonder `wedstrijd: true` (fout `wedstrijd`) en een onbekende mode (fout `mode`). In wedstrijdmodus staat onderzoekslog altijd uit. `mode` staat in `cls`, `welcome` en `snapshot`.
- Teamnamen: `P.TEAM_NAMES` (40 namen). De relay geeft elk nieuw team de eerste vrije naam; die wordt ook het `label` dat de docent ziet. In de lobby mag een team wisselen met `{t:'name', i}` naar een vrije naam. Alleen een index, nooit tekst. Antwoord: `{t:'name', i, label}` aan het team, `{t:'names', taken}` aan alle teams, of de fout `name`. Meer dan 40 teams: de rest houdt "Team n kleur".
- Opslag: de hele klas is één rij. De relay schrijft hooguit eens per 12 seconden als er iets veranderd is, en meteen bij start, pauze en einde. Een ack voor events gaat pas weg na de schrijfbeurt die ze bewaart; de client houdt niet bevestigde events vast en stuurt ze opnieuw. Gemeten met 15 teams en 45 minuten: eerst ongeveer 380 rijen per klas, nu 170 tot 180, en 227 in het zwaarste geval (elk team elke 2 seconden een bericht).
- `tools/padbewaker.py` controleert dat de branch geen lesmappen, `les/`, root-`config.js`, `backend/` of `tools/lesfabriek/src/` raakt.

## Keuzes (eerste versie)
1. **Klasmodus** `mode: 'les' | 'wedstrijd'` als optioneel veld bij `createClass`, opgeslagen in `cls.mode` en meegestuurd in `welcome` en `snapshot`. Protocolversie blijft 1; oude clients negeren het veld.
2. **Teamnamen**: in wedstrijdmodus wordt `label` een naam uit `P.TEAM_NAMES` (60 neutrale dier- en natuurnamen, geen woordgrappen over mensen). Kleur blijft zoals nu.
3. **Score** in één pure functie `core/score.js`, gebruikt door docent, bord en speelapp (zelfde getal overal):
   - kamer opgelost: 100
   - vraag in één keer goed: 25
   - hint: min 10 (nooit onder 0 per vraag)
   - klaar: vaste bonus (zie bijgewerkt: geen tijdbonus)
   - begin- en eindcheck en feedback tellen nooit mee
   - gelijke stand: meer kamers, dan eerder klaar of eerder laatste voortgang
4. **Bordweergave** in de docentapp (knop en sneltoets B), schermvullend, groot lettertype, hoog contrast. Toont timer, voortgang per team en de stand. Verbergt docentinformatie (vastgelopen teams, checkscores). Docent kiest: top 3, top 5 (standaard), iedereen of geen stand. Teams buiten de top staan op naam met alleen voortgang, zonder plek. Optie "stand bevriezen" in de laatste minuten; aan het eind een podium voor de top 3.
5. **Speelapp** toont in wedstrijdmodus de teamnaam en de eigen punten, geen plek.
6. **Relay**: `platform/relay/worker.js` (Worker plus Durable Object, hibernation, alarm voor opruimen), `platform/relay/dev-server.mjs` (Node, `ws`) voor lokaal spelen en tests. Beide om dezelfde `relay-core.js` heen.

## Fasen
| Fase | Wat | Wie |
|---|---|---|
| 0 | Dit ontwerp, log, branch | Opus |
| 1 | Relay: dev-server, worker, wrangler-config, node-tests voor relay-core en worker (miniflare) | Opus bouwt, Sonnet review |
| 2 | Wedstrijd in core: mode, namen, `score.js`, rangorde, tests | Opus |
| 3 | UI: keuze bij les starten, bordweergave, speelapp; Playwright met docent plus 3 teams tegen de dev-server | Opus bouwt, Sonnet tests |
| 4 | Privacytekst, architectuurdoc, toegankelijkheid, digibordcheck (1920x1080, 1280x720) | Sonnet, Opus check |
| 5 | Eindreview en concept-PR | Fable |
| 6 | Deploy en testles op een echt schoolnetwerk | na akkoord Olivier |

## Wat alleen Olivier kan doen
Cloudflare-toegang (account of API-token), akkoord op deploy en privacytekst, één testles op een echt schoolnetwerk buiten de pilotklassen.
