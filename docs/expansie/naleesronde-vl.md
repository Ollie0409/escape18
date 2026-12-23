# Naleesronde Vlaamse lessen na het inkorten (23 december 2026)

Er is niets aangepast. Gelezen: de leerlingteksten per scherm, eindcheck, eindbaas en leerkrachttekst. Alle puzzels, ook de bonuspuzzels, zelf opgelost: elke sleutel klopt, de vier kastcodes ook (3861, 3264, 3284). Elke geschreven combinatie van weekdag en datum klopt. Timers (24, 25, 22 minuten), nepmail en verwijzingen naar het eindscherm in de leerkrachttekst passen bij de lesdata. De schermcode van de app zelf is niet bekeken.

## Les 1: Klaar voor 18 (vl-klaar-voor-18.json)

| Soort | JSON-pad | Nu | Voorstel | Waarom |
|---|---|---|---|---|
| MOET | prologue.blocks[0][1] | Je verliest geen Groeipakket, betaalt geen te hoge waarborg en weet waar gratis hulp is. | Ken je deze regels? Dan verlies je geen Groeipakket, betaal je geen te hoge waarborg en weet je waar gratis hulp is. | De voorwaarde viel weg; nu is het een belofte die niet klopt. |
| KAN | prologue.story[2] | Neem haar balie over en open haar archiefkast voor 00:00. Elke zaak opent één slot. | Neem haar balie over en open haar archiefkast voordat de klastimer op 00:00 staat. Elke zaak opent één slot. | "voor 00:00" leest als "voor middernacht". |
| KAN | rooms[1].rules.lines[2][1] | Tussen 12 en 25 jaar helpt ook het JAC. | Ben je tussen 12 en 25 jaar? Dan helpt ook het JAC. | Nu kan het lijken alsof het JAC 13 jaar lang helpt. |

## Les 2: Verzekerd voor Vlaanderen (vl-verzekerd.json)

| Soort | JSON-pad | Nu | Voorstel | Waarom |
|---|---|---|---|---|
| MOET | rooms[0].docs.gevallen.rows[0][2] | Kijkt op zijn gsm en fietst tegen een geparkeerde auto. | Kijkt op zijn gsm en fietst tegen een geparkeerde auto. Deuk in de deur. | Regel 1 eist schade, die staat niet meer op het scherm. Vraag 2 verwijst wel naar "de deuk die Jonas met zijn fiets maakte". |
| MOET | prologue.blocks[0][1] | Je betaalt geen schade die een verzekering draagt, en geen supplement dat niet hoeft. | Weet je dit? Dan betaal je niet zelf wat een verzekering draagt, en geen supplement dat niet hoeft. | Voorwaarde weg; als algemene belofte onjuist. |
| KAN | prologue.story[2] | ... open haar archiefkast voor 00:00. | ... open haar archiefkast voordat de klastimer op 00:00 staat. | Zoals in les 1. |
| KAN | rooms[1].intro | Wat betaalt die na een druk weekend, en wat niet? | Na een druk weekend vraagt ze: wat betaalt die verzekering, en wat niet? | "die" en de plaats van "na een druk weekend" lezen stroef. |
| KAN | rooms[1].docs.polis.plain | Jaarpremie: wat je elk jaar betaalt. | Jaarpremie: wat je elk jaar voor de verzekering betaalt. | Als uitleg nu te ruim. |
| KAN | rooms[2].rules.lines[3][1] | Ook een kot moet goed verzekerd zijn, zegt Wikifin. | Ook een kot moet goed verzekerd zijn, zegt Wikifin, een site van de overheid over geld. | De leerling weet niet meer wat Wikifin is. |
| KAN | rooms[2].remember | Ga je op kot? Vraag hoe het verzekerd is: ... | Ga je op kot? Vraag hoe je kot verzekerd is: ... | "het" heeft geen duidelijk woord om naar te verwijzen. |

## Les 3: Je studentenjob (vl-studentenjob.json)

| Soort | JSON-pad | Nu | Voorstel | Waarom |
|---|---|---|---|---|
| MOET | rooms[3].rules.lines[3][1] | De bedragen zijn bruto, na aftrek van de sociale bijdragen, als je alleen loon als jobstudent hebt. | De bedragen zijn bruto, na aftrek van de sociale bijdragen. Ze gelden als je alleen loon als jobstudent hebt. | De voorwaarde hoort bij het gelden van de grenzen, niet bij "bruto". |
| KAN | prologue.story[2] | ... open haar archiefkast voor 00:00. | ... open haar archiefkast voordat de klastimer op 00:00 staat. | Zoals in les 1. |
| KAN | rooms[1].rules.lines[3][1] | Zegt je werkgever op? Dan is het 3 of 7 dagen. | Zegt je werkgever op? Dan is de termijn 3 of 7 dagen. | "het" verwijst niet naar "de termijn". |
| KAN | rooms[2].v13.stakes | Een fout op je loonbrief kost je elke maand geld. | Zie je een fout op je loonbrief niet? Dan kost ze je geld. | "als je het niet ziet" viel weg; niet elke fout kost elke maand. |
| KAN | rooms[3].docs.loon.plain | Fiche: wat je bij een werkgever verdiende. | Fiche: een overzicht van wat je bij een werkgever verdiende. | Een fiche is het blad, niet het loon. |

## Niet door het inkorten, ter info

- docs/expansie/tijdmodel-inkortingen.json: voor vl-verzekerd prologue.story[0] wijkt de "new" tekst af van de lesdata. De lesdata zelf ("... volgt vandaag een opleiding.") is goed.
