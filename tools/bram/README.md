# Stuur Bram (Route 18, concept)

Een les van 45 minuten op `route-18-bram/`: laptops, een klasbord en papier. Zie `docs/pilot-afwijkingen.md`, nummer 26. Niet in een klas gebruiken vóór een geslaagde speeltest.

| Bestand | Wat |
| --- | --- |
| `inhoud.py` | Alles wat leerlingen lezen: laatjes, bellers (set A en B), finale, oom Ton, examen, stemmen, minutenplan. Elk laatje noemt zijn bron. |
| `motor/` | Regels en score, tekeningen, geluid, het spel op de laptop en de haken in de motor van versie 1.3b. |
| `bord/` | Het klasbord, de docent-A4 en de reserve op papier. |
| `maak.py` | Maakt de lesdata, het sjabloon, de bordbestanden, `kaarten.html` en `stemmen.md`. |
| `pdf.mjs` | Maakt `docent-a4.pdf` en `kaarten.pdf`. |
| `sim.mjs` | Speelt duizenden tweetallen na: verschilt gokken van weten? |
| `test/` | Een nagespeeld tweetal (`speler.mjs`), schermfoto's en het tijdmodel. |

Na een wijziging, vanuit de hoofdmap:

```
python3 tools/bram/maak.py
python3 tools/lesfabriek/make.py build route-18-bram
node tools/bram/pdf.mjs
python3 tools/bram/maak.py --check
python3 tools/lesfabriek/make.py check
cd tests/e2e && npx playwright test --project=chromium specs/stuur-bram.spec.mjs
```

Stemmen: zet de bestanden met de namen uit `stemmen.md` in `route-18-bram/stem/` en draai `maak.py`. Zonder bestanden toont het bord alleen tekst.

Afspraken: geen beller lijkt op een vraag uit de start- of eindcheck, geen gedachtestrepen, "je" voor leerlingen en "u" voor docenten, geen namen van scholen of klassen.
