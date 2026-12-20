# Structuurproef "Gok, kijk, doe" (concept, 20 december 2026)

Prototype voor één zaak (zaak 1 van Route 18, De routekaart) van een andere lesstructuur: per zaak eerst een klasbriefing van ongeveer 2 minuten op het bord (met één gok voor de hele klas), dan een missie van 4 minuten op de laptop. Het verhaal, de archiefkast en de eindbaas blijven. Achtergrond, vergelijking van vijf structuren en scores: `lessen-fun/structuur-verkenning.md` (buiten de repo).

**Status: concept. Niet live, nergens gelinkt, `noindex`. Geen pilotafwijking, geen besluit.** Olivier beslist of dit verder gaat.

## Wat staat hier

| Pad | Wat |
|---|---|
| `zaak1-script.md` | Draaiboek en script van de briefing (B1, bron per zin, waarom zo, hoe de stem erin moet) |
| `video/storyboard.py` | Het draaiboek als data (blokken, segmenten, shots, tekst voor de stem) |
| `video/bouw.py`, `render.mjs`, `stage.html`, `stage.js` | Kopie van de montage van de v1.2-video's (`lessen-fun/videos-v12/bouw/tools`), aangepast: uitvoer buiten de repo, pauze per blok, 24 fps, 1280x720, CRF 23, één werker |
| `video/stage-proef.js` | Nieuwe beeldsoorten: deuren, diploma met pijlen, gok met aftellen, route met punten, samenvatting |
| `video/check_script.py` | Controle: geen woordgroep van 5 woorden uit een checkvraag, geen zin uit de blokkadelijst van `checkoverlap.py`, geen gedachtestreepjes |
| `missie/` | Missie 1 op de laptop: `index.html`, `missie.js`, `missie.css`, plus `vormen.js` en `vormen.css` ongewijzigd gekopieerd van `claude/boss-interactie` (6ccc81d) |
| `test/run-missie.mjs` | Rookproef in Chrome: hele missie, telefoon, toetsenbord, tijd om, minder beweging, verzoeken naar buiten |

## Bouwen en bekijken

```
cd tools/structuur-proef/video
python3 check_script.py                    # 0 treffers
python3 bouw.py zaak1 --alleen-tijden      # tijden per blok (nu 2:03 geschat)
python3 bouw.py zaak1                      # video, ondertitels, markers en poster in $E18_PROEF_OUT (standaard /home/claude/lessen-fun/structuur-proef/video)
```

Zonder stembestanden heet de uitvoer `briefing-zaak1-concept-zonder-stem.mp4`: ondertitels in beeld, een dubbel piepje waar elk stemblok begint, tijdelijke geluidsmomenten (zelf gemaakt), en het rode label CONCEPT · ZONDER STEM. Met stembestanden in `$E18_PROEF_OUT/stem/briefing-zaak1/` (`Z1.mp3` tot `Z8.mp3` en `Z5b.mp3`) bouwt hetzelfde commando de versie met stem (zie `zaak1-script.md`). Video's staan niet in de repo.

Missie: serveer de root van de repo (`python3 -m http.server 8765`) en open `http://127.0.0.1:8765/tools/structuur-proef/missie/`. Testen met `?tijd=30` (korte missie) en `?stil=1` (geen geluid). Rookproef: `node tools/structuur-proef/test/run-missie.mjs /tmp/missie-shots`.

## Wat de missie doet

1. **Veeg** (6 kaarten uit de inbox van zaak 1): mag deze leerling meteen naar deze opleiding, of eerst een omweg? Op elke kaart staan het diploma en de soort opleiding, dus geen twee documenten naast elkaar lezen. Na elke kaart meteen goed of fout met waarom. Foute kaarten komen één keer terug. Daarna het briefje met het cijfer 4 (zoals in v1.2).
2. **Tijdlijn**: bouw de route van Lina (zelfde wensen als z1b) met zes kaarten op Juni, September, Na jaar 1, Daarna en Past niet. Fout gelegde kaarten krijgen hun waarom en gaan terug. Na de tweede fout staat de goede route er, zonder ster.
3. **Slot 1 open**, Dit neem je mee (de `remember` van zaak 1), en voor wie tijd over heeft **Turbo**: de twee fabels in de groepsapp (z1c, bonus).
4. **Terugkijken** (kost de ster, net als een hint in v1.2): de samenvatting van de briefing.
5. **Klok** van 4 minuten. Om 0:00: Tijd! Kijk naar het bord. Het slot gaat half open en het cijfer komt toch, zodat niemand meer dan één missie achter raakt.

## Wat niet verandert

- Start- en eindcheck, de events en hun velden, `tools/e18_analyse.py`, de lesdata en de sjablonen: niet aangeraakt. Deze map staat los van de lesfabriek.
- De missie verstuurt niets en bewaart niets: geen fetch, geen opslag, CSP met `connect-src 'none'`. Herladen begint opnieuw (voor een echte les moet de stand bewaard worden zoals in Route 18).
- Geen merken, geen logo's, geen echte personen, geen beeld van buiten. Alle namen zijn verzonnen.
