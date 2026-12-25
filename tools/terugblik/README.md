# Terugblik op het bord

Pagina: `terugblik/` (verborgen: noindex, niet in de sitemap, nergens gelinkt). Een docent opent hem 1 tot 2 weken na een les: 5 vragen en 1 doe-stap, samen 5 tot 7 minuten. `terugblik/#<slug>` opent een les meteen.

Dit is iets anders dan `docenten/terugblik-route-18.pdf` en `docenten/terugblik-verzekerd.pdf`. Die horen bij de meting van de pilot, 3 tot 5 weken na de les. **Een pilotklas doet deze Terugblik pas na dat vervolgmoment.** De pagina zegt dat ook bij Route 18 en Verzekerd.

| Bestand | Wat |
|---|---|
| `vragen/<slug>.json` | De bron. Per vraag: soort, antwoorden, goed, waarom, uitleg bij de fout waar leerlingen zeker van zijn, bronsleutels uit de les, `basis` (item uit `docs/itembank/` of "eigen") en `gelezen` (dag waarop de bronpagina is nagelezen; `null` = alleen de lesdata) |
| `controle.py` | Vorm, taal, bronnen en afstand tot de gemeten vragen. `--getallen` toont getallen die niet in de lesdata staan |
| `bouw.py` | Maakt `terugblik/vragen.js`. `--check` vergelijkt |
| `kies.py` | API-uitvoer naar `docs/itembank/` |
| `lesdata.py`, `oude_motor.mjs` | Lezen van de lesdata, ook van de twee lessen op de oude motor |

Tekst wijzigen: bewerk `vragen/<slug>.json`, dan `controle.py`, dan `bouw.py`, dan `npx playwright test specs/terugblik.spec.mjs --workers=1`.

Op de site zetten (pas na het vervolgmoment van de pilot): noindex weg, link op `docenten/`, regel in `sitemap.xml`, en de eerste test in `terugblik.spec.mjs` aanpassen. De feiten volgen de geldigheid van de les (`valid_until` in `lessons.json`); na die datum waarschuwt de pagina de docent.
