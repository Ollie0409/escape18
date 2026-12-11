# Wedstrijdmodus: log

Kopie in de branch: platform/docs/wedstrijdmodus/LOG.md (dit pad verdwijnt met de container; de branch is de bewaarde versie).

## 11 december 2026
- 21.53 UTC: start bouwchat (geplande taak). Briefbestanden /home/claude/team/summit/BRIEF-wedstrijdmodus.md en groot-bouwproject.md bestaan niet in deze container; gewerkt vanuit de taakopdracht, projectdocs (controlekamer, masterplan) en platform/ op main.
- Repo-stand: platform/core heeft protocol, relay-core, transport, docent- en speelapp. Geen relay/worker.js, geen platformtests.
- Worktree /home/claude/wedstrijdmodus/wt op branch claude/wedstrijdmodus (vanaf origin/main f2da35f). Clone in /home/claude/escape18 blijft op main.
- Fase 0: ontwerp in platform/docs/wedstrijdmodus/ONTWERP.md. Keuzes: mode-veld, vaste namenlijst in protocol, score in core/score.js, bordweergave in docentapp, wedstrijd niet voor route-18 en verzekerd, research uit in wedstrijdmodus.
- Begroeting aan Olivier gestuurd (wat alleen hij kan doen).
- 22.10 UTC, fase 1 (Opus): relay gebouwd in platform/relay/: worker.js + room.js (Worker, Durable Object per klas, hibernation, SQLite, alarm), dev-server.mjs (Node, ws, serveert ook de site), wrangler.toml (EU, logging uit), README, rooktest. relay-core: twee optionele hooks (vaste klascode, resume na hibernation). worker.js echt gedraaid in workerd via wrangler; 37 tests groen.
- 22.25 UTC, review fase 1 (Sonnet): opslag per frame i.p.v. vertraagd (geen verlies of dubbeltelling bij eviction, getest), rate limit POST /api/class (20 per IP per 10 min, 300/min globaal, geen IP's bewaard), body max 2 KB, docentupdates max 2 per seconde, max 140 sockets per klas. 47 tests groen.
- Open (fase 1): EU-jurisdictie op gratis plan nog checken bij deploy; catalogus zit in de Worker (nieuwe les = redeploy); schrijven per frame geeft ruwweg 150 klassen per dag op het gratis plan (ruim genoeg voor de pilotschaal, herzien bij groei); kleine punten: Origin-loze /ws toegestaan (code en sleutel blijven verplicht), geen frame-floodlimiet, sleutelvergelijking niet constant-time.
- Volgende: fase 2 (mode, vaste namenlijst, core/score.js, rangorde, tests).
- Fase 2a (Opus, kern): `mode` (les of wedstrijd) met vlaggen (`wedstrijd: false` in core/config.js, per les in catalog.json; route-18 en verzekerd uit), 40 teamnamen met wissel in de lobby (alleen index), `core/score.js` (30, 15, 50, 100; tijd alleen als tiebreak), opslag als één rij per klas met acks na de schrijfbeurt (380 naar ongeveer 175 rijen per klas, budget 250), `tools/padbewaker.py`. 72 tests groen, workerd inbegrepen.
- Open na 2a: catalog.json met de hand bijgewerkt (tools/build.mjs staat niet in de repo); precache-stempel in sw.js niet opgehoogd; score vertrouwt de events van de client (een team met devtools kan kamers claimen); UI (fase 3) moet `name`, `names` en `mode` nog tonen.
