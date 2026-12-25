# Verzekerd na je 18e in "Gok, kijk, doe" (les 2, conceptversie 0.2, 23 december 2026)

**Aparte conceptversie voor na 26 februari 2027. Niet de les uit de pilot en niet gebruiken in een pilotklas.**

Tweede les in de structuur van `route-18-cycli/`. Staat in `verzekerd-cycli/`: noindex, nergens gelinkt, verstuurt niets (geen events, `connect-src 'none'`).
De les `verzekerd/` en de gemeten checkvragen blijven zoals ze zijn; deze les gebruikt andere situaties en `maak.py` keurt elke woordgroep van 5 woorden uit een checkvraag af.

| Adres | Wat |
|---|---|
| `verzekerd-cycli/` | De laptop van een tweetal |
| `verzekerd-cycli/bord.html` | Het klasbord (spatie = verder) |
| `verzekerd-cycli/doen.html` | Doe het nu, los, voor de telefoon |
| `verzekerd-cycli/docent-a4.pdf`, `voorleesscript.pdf` | Voor de docent |

## Minutenplan (44 minuten, 1 minuut over)

intro 0:00 · laptops klaar 1:00 · ronde 1 3:00 · ronde 2 8:30 · ronde 3 14:00 · ronde 4 19:30 · De Kleine Letter 25:15 (gevecht 25:45 tot 28:30, samen slaan tot 29:30) · Doe het nu 29:30 tot 37:30 · nabespreken 37:30 · slot 42:30 · einde 44:00.
Elke ronde: gok 45 s, uitleg 75 s (62 tot 75 s voorlezen bij 2,4 woorden per seconde, per zin op het bord), missie 210 s (ronde 4: 225 s).

## Wat hergebruikt is en wat nieuw is

- Hergebruikt, door `maak.py` overgenomen zonder wijziging: het blok VORM (Veeg, Schuif), kleuren en knoppen uit de motor van route-18-cycli, `route-18-cycli/bord.css`, `platform/docent/qr.js`. Het idee van startcodes (nu zonder klascode, omdat er niets verstuurd wordt). Aan de gedeelde bronnen is niets veranderd.
- Nieuw: zeker of gok per tweetal, een herstelstap bij zeker en fout (en die ronde komt als eerste terug bij de baas), vaste rollen die per ronde wisselen, twee terugblikvragen in missie 3 en 4, oefenvragen voor snelle tweetallen, de klas tegen een meter, Doe het nu met agendabestand en QR.
- De klasmeter: bord en laptops praten niet met elkaar. Het bord vraagt vier keer om handen (10, 20, 30, 40 schade of meer), de docent typt het aantal. Niemand roept een getal. Niet verslagen? De vier stellingen geven de laatste klappen.
- De baas heeft vier soorten vragen: kiezen, aantikken, volgorde, rekenen. Goed +2 of +3, fout 1 eraf en 5 seconden wachten, laatste 45 seconden dubbel.
- Snelle tweetallen: Turbo, spoedzaak, daarna coach of oefenen.
- Stem: het bord kan de zinnen laten voorlezen door een Nederlandse stem die op de computer staat (`localService`). Geen stem op het apparaat? Dan is de knop uit en leest de docent voor.
- Overgenomen als idee uit versie 1.1 (`claude/gkd-v11`, alleen gelezen): startcodes die ook tegen omgewisselde cijfers kunnen, uitleg per zin, handen in plaats van roepen.

## Bouwen en testen

```
python3 tools/verzekerd-cycli/maak.py            # of --check
python3 tools/structuur-proef/test/serve.py 8766 &
node tools/verzekerd-cycli/test/run-les.mjs /tmp/les      # hele les, bord en twee tweetallen, tijdmodel van structuur-proef
AXE=<axe.min.js> JSQR=<map met jsqr en pngjs> node tools/verzekerd-cycli/test/run-rook.mjs /tmp/rook
node tools/verzekerd-cycli/test/pdf.mjs
```

De bron is `lesdata.json`; per ronde staat in `_bron` waar elk feit vandaan komt. In januari 2027 opnieuw lezen: eigen risico, premie, tabel en grens zorgtoeslag, DigiD-termijn.
