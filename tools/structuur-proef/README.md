# Structuurproef "Gok, kijk, doe" (concept, 20 december 2026)

Een andere lesstructuur voor Route 18: per zaak eerst een klasbriefing van ongeveer 2 minuten op het bord (met één gok voor de hele klas), dan een missie op de laptop. Vier keer. Het verhaal, de archiefkast, de eindbaas en het eindscherm van versie 1.3 blijven. Achtergrond, vergelijking van vijf structuren en scores: `lessen-fun/structuur-verkenning.md` (buiten de repo). Concept-afwijking 13 in `docs/pilot-afwijkingen.md`.

**Status: gemerged op 23 december 2026 (PR #152).** Live op `route-18-cycli/`, nergens gelinkt, `noindex`. Besluit Olivier (20 december 2026): in één school krijgen drie van de vijf groepen deze les, de andere groepen houden 1.2 op `route-18/`.

## De les

| Adres | Wat |
|---|---|
| `route-18-cycli/` | De les voor de leerlingen (en `#docent` voor het docentscherm, met de knop naar het klasbord). Gebouwd door de lesfabriek: `python3 tools/lesfabriek/build_all.py route-18-cycli` |
| `route-18-cycli/bord.html` | Het klasbord voor de computer van het digibord: klastijd, intro, briefings (video of Voorlezen), gok, missieklok, slot dat opengaat, kast, eindcheck, eindbaas met klasrecord, eindscherm, nabespreking, strookje. Geen verbinding met de laptops |
| `route-18-cycli/docent-a4.pdf` (en `.html`) | De docent-A4: klaarzetten in minder dan 10 minuten (met "geluid via het bord werkt"), minuut voor minuut, toetsen, als het anders loopt, de vier stellingen |
| `route-18-cycli/voorleesscript.html` (en `.pdf`) | Het script van de vier briefings om voor te lezen (zonder geluid of video) |

Minuutplan (bord, met de echte duur van de video's en 10 s per gok): intro 0:00, inloggen 2:00, startcheck 4:00, briefing 1 6:00, missie 1 8:13, briefing 2 12:23, missie 2 14:29, briefing 3 18:39, missie 3 20:34, briefing 4 24:14, missie 4 25:59, kast 28:59, eindcheck 30:00, eindbaas 32:00, eindscherm 34:00, nabespreken 35:00, strookje 41:00, einde 45:00.

## Bronnen en bouw

| Pad | Wat |
|---|---|
| `lesdata/cycli.json` | Bron van de cyclusversie: de vier missies (stappen, Turbo, samenvatting, gok), het minuutplan voor de docent en de nabespreking. Elk feit uit de `_bron` van de zaak |
| `maak_lesdata.py` | Zet `cycli.json` op de lesdata van v1.3 en schrijft `tools/lesfabriek/src/lesdata/route-18-cycli.json`. Controleert dat de checks byte voor byte die van v1.2 zijn |
| `motor/cycli.js`, `motor/cycli.css` | Het blok van de motor: missies, missieklok, Terugkijken, events in de vorm van bestaande puzzeltypen, opslag bij herladen |
| `maak_motor.py` | Maakt `tools/lesfabriek/src/engine/route-18-cycli.html.tpl` uit het sjabloon van v1.3 plus het blok en 24 haakjes (elk anker precies één keer). Zo blijft één motor de bron |
| `maak_bord.py` | Schrijft `route-18-cycli/bord-data.js` (plan, briefings, gok, pauzemoment in de video) en `voorleesscript.html` |
| `maak_a4.py` | Schrijft `route-18-cycli/docent-a4.html`; `test/a4-pdf.mjs` maakt de pdf's |
| `zaak1-script.md`, `zaak2-4-script.md` | Draaiboek en script per briefing (B1, bron per blok, tekst voor de stem) |
| `video/` | Montage van de briefings: `storyboard.py` (alle vier), `bouw.py`, `render.mjs`, `stage.html`, `stage.js`, `stage-proef.js`, `check_script.py` |

```
python3 tools/structuur-proef/maak_lesdata.py && python3 tools/structuur-proef/maak_motor.py
python3 tools/lesfabriek/build_all.py route-18-cycli
python3 tools/structuur-proef/maak_bord.py && python3 tools/structuur-proef/maak_a4.py
python3 tools/structuur-proef/video/check_script.py            # 0 treffers
python3 tools/lesfabriek/checkoverlap.py tools/lesfabriek/src/lesdata/route-18-cycli.json
cd tools/structuur-proef/video && python3 bouw.py zaak2          # video (concept zonder stem) buiten de repo
```

## Video's

Niet in de repo. Het klasbord staat standaard op **Voorlezen**: de docent leest `voorleesscript.html` voor en het bord toont de gok, het antwoord, de samenvatting en de missie met de startcode. De les werkt helemaal zonder video. Video kan pas als alle vier de definitieve video's met stem er zijn: het bord zoekt ze als `assets/video/lessen/route-18-cycli/briefing-zaakN-stem.mp4`. De concepten zonder stem (ondertitels, piepjes, label CONCEPT · ZONDER STEM) staan in `$E18_PROEF_OUT` (standaard `/home/claude/lessen-fun/structuur-proef/video/briefing-zaakN-concept-zonder-stem.mp4`) en verschijnen alleen als een docent ze zelf laadt op Klaarzetten; het bord zegt dan dat het een concept is. Met stem: zie `zaak2-4-script.md`.

## Basis en merge

`basis/` houdt een vaste kopie van de motor en de lesdata van v1.3 (`BRON.md`, `BRON.txt`). Een merge van deze branch voegt alleen `route-18-cycli/`, `tools/structuur-proef/`, de twee bronbestanden van deze les, de sleutel `route-18-cycli` in `pages.json` en afwijking 13 in `docs/pilot-afwijkingen.md` toe. `route-18/` (1.2) en zijn bronnen blijven byte voor byte gelijk aan main: `controle.py` stap 6 controleert dat tegen `origin/main`.

## Tests

Serveer de root van de repo (`python3 -m http.server 8766 --bind 127.0.0.1`), dan:

- `node tools/structuur-proef/test/run-missies.mjs <map>`: rookproef van de vier missies (muis, toetsenbord, telefoon 360 px, tijd op, herladen, minder beweging, Terugkijken, axe-core, vorm van de events, alleen eigen bestanden; sinds 20 december 2026 ook J startcode, M wacht van 15 s op de echte klok, N klascode, O typefouten en vraag bij overslaan, P herladen op het eindscherm (echte klok), K Tijd! naar de eindcheck en einde eindbaas, L nepmail voor iedereen, S schuif op 360 px).
- `node tools/structuur-proef/test/run-les.mjs <map> [sterk zwak sterk-dec zwak-dec]`: de hele les met een tijdmodel op de nepklok, tegen het 45-minutenplan; schrijft ook `events.csv` voor `tools/e18_analyse.py`.
- `node tools/structuur-proef/test/run-bord.mjs <map>`: het klasbord op 1920x1080 door alle fasen, in Voorlezen, met de startcodes (gelijk aan de lespagina), de kast die vanzelf naar de eindcheck gaat, de stellingen (twee kloppen) en de waarschuwing bij een zelf geladen conceptvideo.
- `node tools/structuur-proef/test/run-missie.mjs <map>`: het eerste prototype van missie 1 (`missie/`, los van de les).

- `python3 tools/structuur-proef/vergelijk_meting.py`: bij een herstel tijdens de pilot. Laat zien dat de checks, events, startcodes, codes en netwerkaanroepen gelijk zijn aan main (pilotafwijking 18). In de browser: `tests/e2e/specs/gok-kijk-doe-herstel.spec.mjs`.

Alles wat naar buiten wil, wordt in de tests tegengehouden en geteld; `config.js` krijgt een nepadres, dus er gaat niets naar de echte server.
