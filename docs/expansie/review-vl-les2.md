# Eindreview "Verzekerd voor Vlaanderen" (tweede Vlaamse demo)

Datum: 20 december 2026. Reviewer: onafhankelijke agent, bouw niet gezien. Getoetst: commit 1905292 op `claude/demo-vlaanderen` (`vl-verzekerd/`, `tools/lesfabriek/src/lesdata/vl-verzekerd.json`, `vl-les2-feitencontrole.md`, `vl-taalkeuzes.md`, README). Vergeleken met "Klaar voor 18" (zelfde branch) en de Nederlandse lesdata op main.

## Oordeel

**GO** als demo die een Vlaamse leerkracht mag nalezen. **Geen GO** voor klasgebruik of publicatie zolang de punten onder MOET open staan.

| Feiten | Plezier | Leren | Belang | Taal |
|---|---|---|---|---|
| 7 | 7,5 | 7 | 8 | 7,5 |

Het feitencijfer is begrensd doordat ik maar drie van de negen bronnen zelf kon openen (zie "Niet te verifiëren").

## 1. Feiten

Zelf geopend op 20 december 2026 (WebFetch, antwoord via een samenvattend model, dus citaten niet teken voor teken vergeleken):

- **Wikifin, BA Familiale**: drie voorwaarden, niet opletten, dieren, minderjarige kinderen, kotstudenten verzekerd, geen auto, geen contractuele relatie, geen beroepsactiviteit, franchise, "sterk aanbevolen", "Aangepast op 20 augustus 2026". Draagt F1 tot F4e. De pagina zegt niets over wanneer een kind niet meer onder de polis van de ouders valt.
- **Wikifin, kotstudent**: huurder blijft aansprakelijk, drie manieren, inboedel, kotgenoot en domicilie, € 1.500. Draagt F5, F6, F6b. Twee kanttekeningen:
  - De pagina zegt volgens het opgehaalde antwoord dat een studentenverblijf, "net als bij de huur van een woning", "aangepast verzekerd" **moet** zijn. Dat schuurt met regel 4 en bonuspuzzel z3c ("Niet verplicht in de huurregels"). De feitencontrole noemt deze zin niet.
  - In het voorbeeld van Wikifin zit de schade in de eigen badkamer én in het plafond van de verdieping eronder. De les maakte er alleen schade aan het eigen kot van; dat is verdedigbaar en staat in het ontwerp.
- **Wikifin, hospitalisatieverzekering**: aanvulling, pas na mutualiteit of Hulpkas, 1 maand voor en 3 maanden na, vaak franchise, voorbeeld eenpersoonskamer. Draagt F8, F8b, F9.

Geen inhoudelijke fout gevonden in de leerlingtekst. Wel zijn dit afleidingen, geen citaten:

- `rooms[2].rules r3`, zin 5 van het lijstje, recall van zaak 4 en eindbaasitem `b-welke`: "de familiale betaalt geen schade aan je kot zelf". Afgeleid uit "contractuele relatie" bij Wikifin (voorbeeld: vakantiehuis). Geen bron zegt dit letterlijk over een kot.
- `rooms[2].rules r4` en z3c: "niet verplicht in de huurregels" is een eigen lezing van titel III van het decreet.

De opdracht vroeg extra aandacht voor twee punten die de les niet behandelt:

- **Wanneer valt een jongere niet meer onder de familiale van de ouders?** De les zegt alleen "als je nog bij je ouders gedomicilieerd bent" (kotgenoot). Geen primaire bron gevonden; het hangt af van de polis.
- **Ziekenfonds en aansluiting rond 18**: zit niet in deze les (wel "ten laste tot 25" in Klaar voor 18).

## 2. Taal

- Geen gedachtestreepjes in lesdata, `index.html`, `privacy.html`, leerkrachtenblad en de docs.
- Geen zorgtoeslag, eigen risico, DigiD, BSN, zorgverzekeraar, zorgverzekering, docent, havo, mbo of hbo in de lesdata.
- Vlaamse termen hebben een bron in `vl-taalkeuzes.md`. Niet door mij bevestigd: de RIZIV-termen (opnameverklaring, kamersupplement).
- B1-knelpunten:
  - "afstand van verhaal tegenover de huurders" (regel 2 van zaak 3, zin 4 van het lijstje, eindbaas `b-kot`) wordt nergens uitgelegd, ook niet bij "Moeilijke woorden". Leerlingen kunnen zin 4 alleen op woordbeeld beoordelen.
  - Regel 4 van zaak 3 is dubbelzinnig: "In de regels voor studentenhuur staat geen verplichte brandverzekering, zoals bij een gewone huurwoning." Een leerling kan lezen dat het bij een gewone huurwoning ook niet verplicht is. Voorstel: "Bij een gewone huurwoning is een brandverzekering verplicht. In de regels voor studentenhuur staat die plicht niet."
- Klein: "tweetal" (engine, leerkrachtenblad "Tweetallen") naast "duo"; u en je door elkaar in de leerkrachtentekst; `kast.planner.from` "verzekerd op eigen benen (verzonnen)" zonder hoofdletter en zonder duidelijke betekenis; "sleutelcompetentie 11 (financiële en economische competenties)" in `teacher.faq[6]`: de officiële naam en volgorde laten nakijken.

## 3. Didactiek en plezier

- Zelfde boog als v1.2: proloog met doel (kast open voor 00:00), vier zaken, briefje per zaak, kast met checklistvolgorde 3264 (speelvolgorde 4236 wordt geweigerd met uitleg), eindcheck, eindbaas met nepmail. Een tweetal weet steeds wat de volgende stap is (balk "Puzzel 1 van 2. Daarna nog 1, dan slot 2").
- Variatie: getal, sorteren, keuze, fouten aantikken; in elke zaak twee vormen plus bonus. Elke puzzel heeft retry, gevolg in het verhaal, hint en uitleg met de reden.
- Omvang per zaak (696 tot 825 woorden) is gelijk aan Klaar voor 18 (655 tot 772) en lager dan Route 18 v1.2 (904 tot 1420). Acht verplichte puzzels in 22 minuten is haalbaar voor een gemiddeld aso/tso-tweetal; zaak 2 (polis, tabel, zes sorteerkaarten) is de krapste. Geen meting: `tijdbot.py` vraagt echte eventdata en is niet gedraaid.
- `checkoverlap.py` (versie op de branch; op main staat het onder `tools/lesfabriek/`, niet onder `tools/`): exit 0, geen overlap van 5 woorden.
- `antwoordlengte.py` (main): alle 18 vragen "ok", het goede antwoord is nergens het langste. Maar omgekeerd: bij A3, A4, B3 en B4 is de sleutel het **kortste** antwoord (37 tegen 46 tot 58 tekens; 30 tegen 37 tot 63). Dat is ook een toetswijze aanwijzing en het hulpmiddel meet dat niet.
- Vorm A en B gebruiken per vraag dezelfde vier antwoorden met een andere naam. Goed voor vergelijkbaarheid, maar de startcheck toont zo letterlijk de antwoorden van de eindcheck. Bij Route 18 v1.2 verschillen de opties tussen de vormen.
- A3/B3 hebben dezelfde bouw en dezelfde drie afleiders (eigenaar verzekerd, student, expres) als puzzel z3a. Geen woordoverlap, wel nabije transfer.
- Sleutelposities vorm B: a, a, d, a.
- Bonus z3c leert als kernzin "niet verplicht". Dat is de zwakste boodschap van de les: veel leerlingen onthouden "hoeft niet", terwijl een kotcontract het kan eisen (zegt de leerkrachtentekst zelf, "niet nagekeken").

## 4. Techniek en privacy

- Eigen Playwright-doorloop (Chrome, 1366 × 768, nl-BE): start, startcheck, proloog, vier zaken met bonus en "Weet je nog?", kast met 3264, eindcheck, eindbaas (200 punten, rang Medewerker), slotscherm. **Twee verzoeken in totaal**, beide naar dezelfde server: de pagina en `config.js`. Nul verzoeken naar een andere host, nul cookies, nul JS- of consolefouten. Na afloop in localStorage alleen `e18-boss-best-vl-verzekerd`.
- `vl-verzekerd.spec.mjs`: 8 van 8 groen. `demo.mjs --local vl-verzekerd:3264`: GO. `make.py check`: OK.
- `noindex` op `index.html` en `privacy.html`; `vl-verzekerd` staat niet in `sitemap.xml` of `lessons.json`.
- `privacy.html` klopt met wat ik zag (niets verstuurd, geen cookies, record van de eindbaas in localStorage). Ze zegt "laadt geen scripts van andere sites": klopt, `config.js` komt van de eigen site. Plaatshouders en "Concept" staan er duidelijk.
- Leerkrachtenblad als afbeelding bekeken: 5 bladzijden, leesbaar, code 3264, verbetersleutel, bronnen met datum. De voettekst is klein en krap ("Licentie CC BY-NC-" breekt af naar "SA 4.0") maar loopt niet meer door de tekst.
- `git diff main...HEAD`: buiten `docs/expansie`, `tests`, `vl-klaar-voor-18/` en `vl-verzekerd/` alleen nieuwe Vlaamse bestanden onder `tools/lesfabriek/` plus `make.py` (twee Vlaamse slugs in STRICT, twee extra overlapcontroles), `pages.json` (alleen twee Vlaamse sleutels) en `README.md`. Geen Nederlandse les, Nederlands sjabloon of Nederlandse lesdata gewijzigd.

## 5. Juridisch: nog na te lezen door een Vlaamse jurist of leerkracht

Ik doe hier geen uitspraak; dit zijn vragen.

1. Geldt voor een kot echt geen wettelijke verzekeringsplicht (decreet titel III, Burgerlijk Wetboek, gemeentelijke kotreglementen), en hoe vaak eist een kotcontract het? Hoe rijmt dat met de "moet"-zin van Wikifin?
2. Dekt een familiale in de regel geen schade aan het gehuurde kot zelf, en wel schade bij de onderbuur of een kotgenoot?
3. Tot wanneer is een jongere verzekerd onder de familiale en de woonverzekering van de ouders (domicilie, eigen inkomen, leeftijd)?
4. Aansprakelijkheid in zaak 1 (Boek 6 van het nieuwe Burgerlijk Wetboek is niet nagekeken): klopt "fout, schade, verband" zo voor 18-jarigen, en is "Lars is aansprakelijk" juist geformuleerd bij een geleende auto?
5. Eindterm 11.04: nummer, tekst, naam van de sleutelcompetentie en het decreet van 14 juli 2023.
6. Privacytekst: Belgische informatieplicht voor websites, leeftijdsgrens 13 jaar (staat al als open punt in het concept).

## MOET (blokkerend voor klasgebruik en publicatie, niet voor nalezen)

1. Regel 4 van zaak 3 ondubbelzinnig maken (voorstel hierboven).
2. "Afstand van verhaal" uitleggen in gewone woorden bij "Moeilijke woorden" van zaak 3.
3. Bonus z3c en regel 4 laten nalezen door een jurist; tot dan de boodschap ombuigen naar "kijk in je huurcontract" in plaats van "niet verplicht", en de "moet"-zin van Wikifin in de feitencontrole opnemen en verklaren.
4. De zes bronnen die ik niet kon openen (zie hieronder) door een mens laten bevestigen, met name RIZIV (kamerkeuze, bedragen € 34,59 en € 7,32) en Codex (titel III, eindterm 11.04).
5. Nalezen door een Vlaamse leerkracht (staat al in de README).

## KAN

1. Sleutels van A3, A4, B3, B4 even lang maken als de afleiders; `antwoordlengte.py` ook op "kortste" laten letten.
2. Vorm B andere afleiders geven dan vorm A; sleutelposities van vorm B spreiden.
3. Een zin toevoegen over wanneer je een eigen familiale nodig hebt (eigen domicilie), zodra er een bron is.
4. "duo" of "tweetal" kiezen; u of je in de leerkrachtentekst; `kast.planner.from` herschrijven.
5. Voettekst van het leerkrachtenblad iets breder zetten.
6. De overlap met de nepmail van Klaar voor 18 (zelfde vijf tekens) noemen in het leerkrachtenblad voor klassen die beide lessen doen.

## Zelf hersteld

Niets. Ik heb geen les, lesdata of sjabloon gewijzigd; alleen dit bestand is toegevoegd.

## Niet te verifiëren

Na drie serveronderbrekingen mocht ik geen WebFetch meer gebruiken; WebSearch gaf alleen titels en adressen, geen tekst. Niets is omzeild. Daardoor **niet zelf bevestigd** (alleen de citaten in `vl-les2-feitencontrole.md` gelezen):

- RIZIV, Verzorging in ziekenhuizen (F9b, bedragen in de leerkrachtentekst). De pagina bestaat volgens de zoekresultaten.
- Codex Vlaanderen, Woninghuurdecreet artikel 29 en titel III (F7), en het decreet onderwijsdoelen (eindterm 11.04).
- Wonen-Vlaanderen, brochure studentenhuur (F7) en de FAQ titel III.
- Ombudsman van de Verzekeringen (F11).
- Wikifin, Is een verzekering verplicht? (F4e, tweede bron).
- EBA-gids (nepmail) en de Grondwet artikel 5 (controlevragen; de provincies kloppen naar algemene kennis).
- vlaanderen.be en FSMA of belgium.be: niet geprobeerd na het verbod; de bouwer meldde 403 op vlaanderen.be.
