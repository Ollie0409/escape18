# Zeker weten? (Route 18, concept)

Een les van 45 minuten op `route-18-zeker/`: leerlingen (`/`), bord (`#bord`), docent (`#docent`). Zie afwijking 25 in `docs/pilot-afwijkingen.md`. Niet in een klas vóór een geslaagde speeltest.

| Bestand | Wat |
|---|---|
| `inhoud.json` | alle tekst: twee sets (A en B), de losse berichten, de stemregels, de bronnen per zaak |
| `src/kern.js` | regels zonder scherm: punten, set per klascode, startwoorden, tijdplan |
| `src/leerling.js`, `bord.js`, `docent.js` | de drie schermen; `hoop.js` tekent de hoop, `geluid.js` maakt de geluiden |
| `docent-a4.tpl` | de bladzijde voor de docent |
| `maak.py` | maakt lesdata, sjabloon, pagina, `stemmen.html` en `docent-a4.html`; `--check` vergelijkt alleen |
| `controle.py` | geen zaak is een checkvraag, bronnen, data, bedragen, vorm, hoogstens 40 woorden per zaak, oefenen zonder lesinhoud |
| `sim.mjs` | loont gokken of nooit durven? Duizenden gespeelde lessen, met 72 manieren om niets te lezen |
| `test/klas.mjs` | een hele klas op een nepklok: bord en drie tweetallen met een tijdmodel (`GOK=1`: met twee tweetallen die niets lezen) |
| `test/bord.mjs`, `test/pdf.mjs` | foto's van elke stap van het bord; de twee pdf's |

## Iets veranderen

1. Verander `inhoud.json` of `src/`. Niet de gemaakte bestanden.
2. `python3 tools/zeker/maak.py && python3 tools/zeker/controle.py && node tools/zeker/sim.mjs`
3. `node tools/zeker/test/pdf.mjs` (nodig: Playwright in `tests/e2e/node_modules`, of `E18_REPO` met een map waar dat staat)
4. `python3 tools/lesfabriek/make.py check` en `npx playwright test zeker` in `tests/e2e`

## Hoe bord en laptops gelijk lopen

Er is geen verbinding. De klascode bepaalt de set, de volgorde van de antwoorden en drie startwoorden. Het bord kiest bij het begin van ronde 1 het tijdplan dat nog past (gewoon, kort, heel kort) en toont het woord dat daarbij hoort. De laptop leest uit het woord welk plan het is. Loopt een tweetal achter, dan tikt het op de ronde die op het bord staat.

## Adressen

- `?klas=CODE`: klascode ingevuld. `&log=0`: verstuurt niets (code na Nee).
- `?stap=1`: alleen ronde 4, voor de eigen telefoon. Geen code, geen events.
- `?speeltest=1`: verstuurt niets en toont aan het eind een kaart voor de begeleider.

## Stemmen

Zonder stemmen werkt de les ook: de tekst staat op het bord. Regels, namen en lengtes staan in `route-18-zeker/stemmen.pdf`. Zet de bestanden (m4a of mp3) in `route-18-zeker/stem/` en draai `maak.py`. Vraag iedereen die inspreekt om toestemming en zet geen namen in de bestanden.
