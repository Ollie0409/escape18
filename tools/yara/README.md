# "Opnieuw, Yara" (concept, 26 december 2026)

Een eigen vorm van Route 18 voor havo 5 en vwo 6, 45 minuten, één laptop per tweetal en een klein bord. Yara beleeft steeds dezelfde maandag in
oktober. De klas helpt haar aan drie hele jaren: aanmelden, het eerste studiejaar, kiezen en kijken. Daarna zoekt elke leerling één eigen echte dag.
Zie afwijking 27 in `docs/pilot-afwijkingen.md`. Niet in een klas vóór een geslaagde speeltest. Nergens gelinkt, `noindex`.

| Adres | Wat |
|---|---|
| `route-18-yara/` | De les voor een tweetal. `?klas=CODE` vult de klascode in, `?log=0` verstuurt nooit iets |
| `route-18-yara/#docent` | Docentscherm: klascode, delen ja of nee, plan, antwoorden, feedback |
| `route-18-yara/?klas=CODE#bord` | Het klasbord: loopt op eigen klok, verstuurt niets, ongeveer 14 toetsen, met een val van een tweetal 18 |
| `route-18-yara/?stap=1` | Alleen de eigen dag, voor op een telefoon. Bewaart en verstuurt niets |
| `route-18-yara/docent-a4.pdf` | Alles voor de docent op één blad |
| `route-18-yara/stemscript.pdf` | De zinnen van Yara, met bestandsnamen en lengte, om in te spreken |

## Bestanden

| Pad | Wat |
|---|---|
| `inhoud.py` | Alle teksten, data en bedragen, met bij elk blok de bron (sleutels van `sources` in de lesdata van 1.3b) |
| `maak.py` | Maakt lesdata, sjabloon, docent-A4 (html en css) en stemscript. `--check` vergelijkt alleen |
| `docentblad.py` | De docent-A4 |
| `motor/regels.js` | De regels van de lus: fasen, wat een fout is, punten, titel, events. Geen beeld, dus los te simuleren |
| `motor/spel.js`, `eigen.js`, `bord.js`, `docent.js`, `start.js` | Leerlingscherm, eigen dag, bord, docentscherm, welke kant op |
| `motor/kern.js`, `beeld.js`, `geluid.js`, `stijl.css`, `letters.css` | Opslag en klascode, tekeningen, geluid, stijl, lettertypen |
| `motor/e18log.js`, `e18qr.js` | Woordelijk dezelfde code als in versie 1.3b (`controle.py` stap 2) |

## Bouwen en controleren

```
python3 tools/yara/maak.py && python3 tools/lesfabriek/build_all.py route-18-yara
node tools/yara/test/a4-pdf.mjs                    # docent-a4.pdf (moet 1 pagina zijn) en stemscript.pdf
python3 tools/yara/controle.py                     # checks, feiten, weekdagen, bedragen, bronnen, twee sets, geen casus uit de check
node tools/yara/test/sim.mjs 3000                  # tweetallen met een kennismodel: oktobers, punten, titels
node tools/yara/test/truc.mjs                      # loont het om altijd meteen aan te melden zonder de dag te weten? (nee)
node tools/yara/test/run-les.mjs /tmp/les 2        # de hele les met bord en drie tweetallen op een nepklok, met events.csv
node tools/yara/test/run-schermen.mjs /tmp/scherm midden 360 740   # elk soort scherm, woorden en wat buiten beeld valt
cd tests/e2e && npx playwright test --project=chromium specs/route-18-yara.spec.mjs
```

## Een stem toevoegen

1. Een jongere spreekt de zinnen uit `stemscript.pdf` in, één bestand per zin. Vraag vooraf toestemming, onder de 18 ook aan een ouder.
2. Zet de mp3's in `route-18-yara/stem/` en de namen (zonder `.mp3`) in `STEM_KLAAR` in `inhoud.py`. Bouw opnieuw.
3. Wat er niet staat, blijft stil. De zin staat altijd op het scherm, dus de les werkt ook zonder.

## Wat vast ligt

- Eerst kijken, dan ruim op tijd, met de goede laatste dag: goud. Meteen op 5 oktober is veilig en iets minder waard. De allerlaatste dag is het minst waard.
- De laatste dag telt: een foute dag voor Lina of Ravi scheurt het jaar, en `first` is dan nooit waar.
- De code van een val (`regels.js`, `valCode` en `valVan`): wie zegt het (1 tot 4), waarover (1 tot 3), deur en dag (1 tot 6). Hoogstens één fout.
- 1 februari zelf is nergens een dag om te stoppen. De bron zegt "vóór 1 februari": per 1 januari of eerder is op tijd, per 1 maart is te laat.
- Zeker of gok, het klasjaar, de titel en de eigen dag gaan nooit het apparaat af.
- Tijden en scores komen uit een tijdmodel. Er is nog geen leerling bij geweest.
