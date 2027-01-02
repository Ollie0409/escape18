# Structuurproef "Gok, kijk, doe" (concept, 20 december 2026)

Een andere lesstructuur voor Route 18: per zaak eerst een klasbriefing van ongeveer anderhalve minuut op het bord (met één gok voor de hele klas), dan een missie op de laptop. Vier keer. Het verhaal, de archiefkast, de eindbaas en het eindscherm van versie 1.3 blijven. Achtergrond, vergelijking van vijf structuren en scores: `lessen-fun/structuur-verkenning.md` (buiten de repo). Concept-afwijking 13 in `docs/pilot-afwijkingen.md`.

**Status:** versie 1.0 is gemerged op 23 december 2026 (PR #152) en staat live op `route-18-cycli/`, nergens gelinkt, `noindex`. Versie 1.3b (in de code en in de events `cycli-1.2`, branch `claude/gkd-v12`) is een concept, niet op main. Reserveadres van 1.0: `route-18-cycli-v10/`. Zie afwijking 13 in `docs/pilot-afwijkingen.md`.

## De les

| Adres | Wat |
|---|---|
| `route-18-cycli/` | De les voor de leerlingen (en `#docent` voor het docentscherm, met de knop naar het klasbord). Gebouwd door de lesfabriek: `python3 tools/lesfabriek/build_all.py route-18-cycli` |
| `route-18-cycli/bord.html` | Het klasbord voor de computer van het digibord: klastijd, intro, briefings per zin, gok, missieklok, slot dat opengaat, kast, eindcheck, eindbaas, klas tegen de Papierberg, nabespreking, Doe het nu. Geen verbinding met de laptops |
| `route-18-cycli/docent-a4.pdf` (en `.html`) | De docent-A4: klaarzetten in minder dan 10 minuten (met "geluid via het bord werkt"), minuut voor minuut, toetsen, als het anders loopt, de twee stellingen en twee als reserve |
| `route-18-cycli/voorleesscript.html` (en `.pdf`) | Het script van de vier briefings om voor te lezen (zonder geluid of video) |

Minuutplan van 1.2 (`cycli.plan` in de lesdata, `route-18-cycli/bord-data.js`): Kai is net 18 0:00, inloggen 2:00, startcheck 4:00, briefing 1 6:00, missie 1 7:32, briefing 2 11:20, missie 2 12:53, nepmail 16:43, briefing 3 17:16, missie 3 18:48, briefing 4 22:06, missie 4 23:33, archiefkast 26:28, eindcheck 27:57, eindbaas 29:57, klasronde 33:30, feedback 35:15, nabespreken (twee stellingen) 36:00, Van Kai naar jou 38:30, Laat zien 43:30, einde 45:00. Vanaf de archiefkast loopt het bord vanzelf, behalve de start van de klasronde en de stellingen.

Nieuwe blokken in `lesdata/cycli.json` voor het bord: `plan` (alle tijden), `kai` (opening), `prijs` (prijskaartje per zaak), `klasronde` (ook voor de laptop), `bordbaas` (het bord tijdens de eindbaas), `vankai` en `laatzien`. Voor de stem: zie Stem op het bord, hieronder.

## Bronnen en bouw

| Pad | Wat |
|---|---|
| `lesdata/cycli.json` | Bron van de cyclusversie: de vier missies (stappen, Turbo, samenvatting, gok), het minuutplan voor de docent en de nabespreking. Elk feit uit de `_bron` van de zaak |
| `maak_lesdata.py` | Zet `cycli.json` op de lesdata van v1.3 en schrijft `tools/lesfabriek/src/lesdata/route-18-cycli.json`. Controleert dat de checks byte voor byte die van v1.2 zijn |
| `motor/cycli.js`, `motor/cycli.css` | Het blok van de motor: missies, missieklok, Terugkijken, events in de vorm van bestaande puzzeltypen, opslag bij herladen |
| `maak_motor.py` | Maakt `tools/lesfabriek/src/engine/route-18-cycli.html.tpl` uit het sjabloon van v1.3 plus het blok en 24 haakjes (elk anker precies één keer). Zo blijft één motor de bron |
| `maak_bord.py` | Schrijft `route-18-cycli/bord-data.js` (plan, briefings, gok, pauzemoment in de video) en `voorleesscript.html` |
| `maak_a4.py` | Schrijft `route-18-cycli/docent-a4.html`; `test/a4-pdf.mjs` maakt de pdf's |
| `zaak1-script.md`, `zaak2-4-script.md` | Korte verwijzing: het script staat in `video/storyboard.py` |
| `video/` | Montage van de briefings: `storyboard.py` (alle vier), `bouw.py`, `render.mjs`, `stage.html`, `stage.js`, `stage-proef.js`, `check_script.py` |

```
python3 tools/structuur-proef/maak_lesdata.py && python3 tools/structuur-proef/maak_motor.py
python3 tools/lesfabriek/build_all.py route-18-cycli
python3 tools/structuur-proef/maak_bord.py && python3 tools/structuur-proef/maak_a4.py
python3 tools/structuur-proef/video/check_script.py            # 0 treffers
python3 tools/lesfabriek/checkoverlap.py tools/lesfabriek/src/lesdata/route-18-cycli.json
cd tools/structuur-proef/video && python3 bouw.py zaak2          # video (concept zonder stem) buiten de repo
```

## Briefings en video's

Het bord toont per zin bewegend beeld (`briefing.html`, gemaakt door `maak_bord.py`) met de zin eronder; de docent leest voor. `voorleesscript.html` is de reserve op papier. De les werkt zonder video. Video's staan niet in de repo. Video kan pas als alle vier de definitieve video's met stem er zijn (`assets/video/lessen/route-18-cycli/briefing-zaakN-stem.mp4`). Een concept zonder stem verschijnt alleen als een docent het zelf laadt.

## Stem op het bord (26 december 2026)

Vijf bestanden: de opening en vier briefings. `stemscript.md` is de exacte tekst per bestand, met de namen en hoe u opneemt. Zonder bestand toont het bord dezelfde zinnen als stille tekst.

```
python3 tools/structuur-proef/stem.py meet <map met opnames>     # mp3 naar route-18-cycli/stem/, begintijd per zin naar lesdata/stem.json
python3 tools/structuur-proef/maak_bord.py                       # tijden naar bord-data.js
python3 tools/structuur-proef/maak_a4.py && node tools/structuur-proef/test/a4-pdf.mjs   # de A4 zegt dan: de stem leest voor
python3 tools/structuur-proef/stem.py controle                   # lengte (60 tot 75 seconden), tekst, minuutplan
```

Verandert een zin na de opname, dan gaat dat bestand niet mee en leest de docent dat deel voor. `stem.py weg` haalt alle tijden weg. `cycli.plan.briefSec` houdt de tijden op de A4 vast, met of zonder stem.

## Letter en gok (26 december 2026)

- Letter a opent in Kort, b in Gewoon (`motor/v12.js`, `CY_LETTER`). In de link: `?letter=a` of `?letter=b`. In de events: het laatste stuk van de versie. Vergelijken: `python3 tools/structuur-proef/vergelijk_letters.py events.csv`.
- De gok per tweetal: `cycli.gok` in de lesdata, `cyGok...` in `motor/v12.js`. Er wordt niets verstuurd.

## Basis en merge

`basis/` houdt een vaste kopie van de motor en de lesdata van v1.3 (`BRON.md`, `BRON.txt`). Een merge van deze branch voegt alleen `route-18-cycli/`, `tools/structuur-proef/`, de twee bronbestanden van deze les, de sleutel `route-18-cycli` in `pages.json` en afwijking 13 in `docs/pilot-afwijkingen.md` toe. `route-18/` (1.2) en zijn bronnen blijven byte voor byte gelijk aan main: `controle.py` stap 6 controleert dat tegen `origin/main`.

## Tests

Serveer de root van de repo (`python3 -m http.server 8766 --bind 127.0.0.1`), dan:

- `node tools/structuur-proef/test/run-missies.mjs <map>`: rookproef van de vier missies (muis, toetsenbord, telefoon 360 px, tijd op, herladen, minder beweging, Terugkijken, axe-core, vorm van de events, alleen eigen bestanden; sinds 20 december 2026 ook J startcode, M wacht van 15 s op de echte klok, N klascode, O typefouten en vraag bij overslaan, P herladen op het eindscherm (echte klok), K Tijd! naar de eindcheck en einde eindbaas, L nepmail voor iedereen, S schuif op 360 px).
- `node tools/structuur-proef/test/run-les.mjs <map> [sterk zwak sterk-dec zwak-dec keurmidden keurtraag gokker keursterk]`: de hele les met een tijdmodel op de nepklok, tegen het 45-minutenplan; schrijft ook `events.csv` voor `tools/e18_analyse.py`.
- `node tools/structuur-proef/test/run-tijd.mjs [keurmidden:gewoon keurmidden:kort ...]`: hoeveel seconden een tweetal per missie nodig heeft als het alles afmaakt, naast het plan. Draai dit voordat u tijd tussen missies verschuift.
- `node tools/structuur-proef/test/sim-gered.mjs`: de teller Gered nagerekend zonder browser, met de regel uit `motor/v12.js`: een gokker, een midden-tweetal en een sterk tweetal, 20.000 lessen elk.
- `node tools/structuur-proef/test/run-bord.mjs <map> [K1 K2 K3 K12 les]`: het klasbord. `les` speelt de hele les op 1920x1080; K1 (opening), K2 (prijskaartje en uitleg bij de foute gok), K3 (eindbaas en klasronde) en K12 (twee stellingen, Van Kai naar jou, Laat zien) kijken naar elk scherm op 1366x768 en 1920x1080, met en zonder toetsen, terug, herladen en minder beweging (`bord-delen.mjs`).
- `node tools/structuur-proef/test/run-klasronde.mjs <map>`: een bord en zeven laptops zonder verbinding: staat overal hetzelfde bericht?
- `node tools/structuur-proef/test/run-v11.mjs <map> [Q R T]`: de nieuwe delen van 1.1: Doe het nu met agendabestand en QR-code, stap 1 van het eindscherm, de eindsprint en het geluid.
- `node tools/structuur-proef/test/run-missie.mjs <map>`: het eerste prototype van missie 1 (`missie/`, los van de les).

- `node tools/structuur-proef/test/run-gok.mjs <map> [LETTER GOK EIND CODES]`: de letter, de gok per tweetal, de letter op het eindscherm, en de vier startcodes van het docentscherm als het bord dood is.
- `python3 tools/structuur-proef/test/maak_proefstem.py /tmp/snel 0.3`, hetzelfde met `/tmp/echt 1`, dan `node tools/structuur-proef/test/run-stem.mjs <map> /tmp/snel /tmp/echt`: het klasbord met verzonnen opnames (piepjes in het ritme van spraak), op de echte klok.
- `python3 tools/structuur-proef/test/letters_proef.py`: `vergelijk_letters.py` op verzonnen events, en `tools/e18_analyse.py` met en zonder letter.

- `python3 tools/structuur-proef/vergelijk_meting.py`: bij een herstel tijdens de pilot. Laat zien dat de checks, events, startcodes, codes en netwerkaanroepen gelijk zijn aan main (pilotafwijking 18). In de browser: `tests/e2e/specs/gok-kijk-doe-herstel.spec.mjs`.

Alles wat naar buiten wil, wordt in de tests tegengehouden en geteld; `config.js` krijgt een nepadres, dus er gaat niets naar de echte server.
