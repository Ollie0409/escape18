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
