# Structuurproef "Gok, kijk, doe" (concept, 20 december 2026)

Een andere lesstructuur voor Route 18: per zaak eerst een klasbriefing van ongeveer 2 minuten op het bord (met één gok voor de hele klas), dan een missie op de laptop. Vier keer. Het verhaal, de archiefkast, de eindbaas en het eindscherm van versie 1.3 blijven. Achtergrond, vergelijking van vijf structuren en scores: `lessen-fun/structuur-verkenning.md` (buiten de repo). Concept-afwijking 13 in `docs/pilot-afwijkingen.md`.

**Status: concept. Niet live, nergens gelinkt, `noindex`. Geen besluit.** Olivier beslist of dit in een klas komt.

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

Niet in de repo. Concepten zonder stem (ondertitels in beeld, piepjes waar de stem komt, label CONCEPT · ZONDER STEM) staan in `$E18_PROEF_OUT` (standaard `/home/claude/lessen-fun/structuur-proef/video/briefing-zaakN-concept-zonder-stem.mp4`). Het bord zoekt ze in `assets/video/lessen/route-18-cycli/briefing-zaakN.mp4`; staan ze daar niet, dan kan de docent ze laden van de computer of een USB-stick, of Voorlezen kiezen. Met stem: zie `zaak2-4-script.md`.

## Tests

Serveer de root van de repo (`python3 -m http.server 8766 --bind 127.0.0.1`), dan:

- `node tools/structuur-proef/test/run-missies.mjs <map>`: rookproef van de vier missies (muis, toetsenbord, telefoon 360 px, tijd op, herladen, minder beweging, Terugkijken, axe-core, vorm van de events, alleen eigen bestanden).
- `node tools/structuur-proef/test/run-les.mjs <map> [sterk zwak sterk-dec zwak-dec]`: de hele les met een tijdmodel op de nepklok, tegen het 45-minutenplan; schrijft ook `events.csv` voor `tools/e18_analyse.py`.
- `node tools/structuur-proef/test/run-bord.mjs <map>`: het klasbord op 1920x1080 door alle fasen.
- `node tools/structuur-proef/test/run-missie.mjs <map>`: het eerste prototype van missie 1 (`missie/`, los van de les).

Alles wat naar buiten wil, wordt in de tests tegengehouden en geteld; `config.js` krijgt een nepadres, dus er gaat niets naar de echte server.
