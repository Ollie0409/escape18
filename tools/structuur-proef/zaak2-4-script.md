# Briefings zaak 2 tot 4: script

De zinnen en het beeld staan in `video/storyboard.py` (`ZAAK2`, `ZAAK3`, `ZAAK4`). Dat is de enige bron: pas daar aan en draai `maak_bord.py`.

- Voorlezen: `route-18-cycli/voorleesscript.html` (gemaakt door `maak_bord.py`).
- Bron van de feiten: de zaken in de lesdata, blok `_bron`, en `lesdata/cycli.json`. "Dit neem je mee" komt uit `cycli.missions[i].sum`.
- Controle: `python3 video/check_script.py`.

## Stem (niet gemaakt, wacht op het besluit over ElevenLabs)

Per briefing één bestand per blok in `$E18_PROEF_OUT/stem/briefing-zaakN/` (`Z1.mp3` enzovoort), dan `python3 video/bouw.py zaakN`. Tekst voor de stem: veld `tts` in het storyboard. Stem Okafor of Daan, `eleven_multilingual_v2`, stabiliteit 0,40, stijl 0,35, snelheid 1,0 tot 1,08.
