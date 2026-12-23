# Basis van de cyclusversie (vaste kopie)

`route-18-v13.html.tpl` en `route-18-v13.json` zijn kopieën van `tools/lesfabriek/src/engine/route-18.html.tpl` en
`tools/lesfabriek/src/lesdata/route-18.json` op de branch `claude/route18-v13-quickwins` (d65bb82, 23 december 2026: Route 18 v1.3 met
de snelle verbeteringen: agendabestand, QR-code, Papierberg, telefoontje, zeker of gok, spoedzaken, eindsprint en leesbare kaarten in het donkere thema). Versie 1.0 van deze les
was gebouwd op `claude/route18-v13` (d21b4dc) en staat vast op `route-18-cycli-v10/`. `maak_motor.py` en `maak_lesdata.py` lezen deze kopie, niet een andere branch. Zo:

- hangt "Gok, kijk, doe" niet af van de merge van v1.3;
- verandert een merge van deze branch niets aan `route-18/` (v1.2 op main) of aan zijn lesdata en sjabloon (`controle.py`, stap 6, toont dat);
- is een fix in v1.3 hier pas actief als iemand de twee bestanden opnieuw kopieert en `maak_motor.py`, `maak_lesdata.py` en `build_all.py route-18-cycli` draait.

Bron: commit staat in `BRON.txt` (één regel, gezet bij elke nieuwe kopie).
