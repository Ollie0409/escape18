# src/vmbo: de lessen voor vmbo 3 en 4

Verborgen conceptlessen (noindex, nergens gelinkt), gebouwd met `tools/lesfabriek/vmbo_les.py`.

| Bestand | Wat |
|---|---|
| `lesdata/<slug>.json` | De les: verhaal, 4 missies, kluis, laatste ronde, Doe het nu, klasbord, docentpagina, bronnen. |
| `les.html.tpl`, `les.css`, `les.js`, `iconen.json` | Een eigen kleine motor. Leerlingscherm, `#bord` (klasbord) en `#docent` in een bestand. |

```
python3 tools/lesfabriek/vmbo_les.py build   # pagina's en tools/lesplannen-vmbo/*.html
python3 tools/lesfabriek/vmbo_les.py pdf     # ook <slug>/lesplan.pdf (1 A4)
python3 tools/lesfabriek/vmbo_les.py check   # tekstregels, en gebouwd = bron
cd tests/e2e && npx playwright test specs/vmbo-lessen.spec.mjs --project=chromium
```

**Waarom een eigen motor.** De andere sjablonen horen bij de pilot: ze hebben een klascode, een start- en eindcheck en sturen resultaten.
Deze lessen doen dat niet. Er zit geen netwerkcode in, en de CSP heeft `connect-src 'none'`. Daarom staan ze ook niet in `src/pages.json`
en niet los in `src/lesdata/`: de tests van de pilotmotoren lopen die lijsten af en eisen daar de resultatencode.
De stand (missie, sterren, gekozen antwoorden) staat alleen in `sessionStorage` van dat tabblad.

**Vormen.** `tik` (tik regels aan op een papier), `sorteer` (veeg of kies een bak), `lijn` (leg op volgorde), `kal` (kies een dag), `getal`,
`budget` (bouw een maand), `bericht` (bouw een bericht), `chat` (kies een antwoord, hooguit 3 per les).

**Regels die `check` bewaakt.** Hooguit 2 zinnen per tekst en 14 woorden per zin, geen gedachtestreepjes, 4 missies, een kluiscode die niet
bij een andere les hoort, minstens 5 vormen, een goed antwoord dat niet het langste of kortste is, bij elke foute keuze een uitleg, en
minstens 2 sporen bij Doe het nu.
