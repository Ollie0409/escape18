# Expansie Vlaanderen en NRW: stand van zaken (23 december 2026)

Hoort bij het expansieplan v2 (18 december 2026, buiten de repository). Niets is gepubliceerd, geüpload of verstuurd. PR #130 (Vlaanderen) en #132 (NRW) blijven concept. Geen naam, adres of domein van Olivier ingevuld: overal staan plaatshouders tussen vierkante haken.

Omkeerbare keuzes van de controlekamer, hier gevolgd: eerst Vlaanderen, dan NRW; KA210 niet aanvragen in 2027; licentie CC BY-NC-SA 4.0; in het buitenland meten zonder netwerk en beschrijvend (de les stuurt niets).

**Lees eerst:** `vl-instapplan-1blad.md` (wat er nu kan en wat Olivier beslist) en `vl-leerkrachtenpakket.pdf` (3 bladen voor een eerste Vlaamse leerkracht).

## Versies en tijd (bijgewerkt 23 december 2026)

Klaar voor 18 v1.8 (timer 24 minuten), Verzekerd voor Vlaanderen v1.5 (25), Je studentenjob v1.5 (22), telkens in een les van 45 minuten. Volgens het tijdmodel opent na de inkortingen ongeveer 90 procent van de duo's de kast bij stil lezen en ongeveer de helft bij hardop lezen: dat is een model, geen meting.

| Nieuw bestand | Inhoud |
|---|---|
| `tijdmodel.md` | Tijdmodel en inkortingen |
| `twijfels-opgelost.md` | Drie twijfels nagekeken: familiale en kot, 80 uur, belastinggrenzen |
| `vraag-vlaanderen.md` | Wat Vlaamse leraren oppakken (aanbod, leerplandoelen, kalender) |
| `vl-starters/`, `vl-starters-uploadtekst.md`, `vl-starters-lezer.md` | Lesstarters "Klopt het?": drie keer 7 minuten, voor het bord, als pdf en in Word, met uploadtekst en leesvraag |
| `routes-en-aanbod.md` | Routes naar Vlaanderen en NRW, bestaand aanbod |
| `fondsen-expansie.md` | Fondsen |
| `site-uploaden.md` | De twee sites online zetten (pakket uit `tools/expansie-site/`, branch `claude/expansie-site`) |
| `poort1/berichten.md` | Berichten voor een eerste Vlaamse lezer, niet verstuurd |

## Wat af is

### Vlaanderen (branch `claude/demo-vlaanderen`, concept-PR #130)

| Wat | Waar | Stand op 23 december 2026 |
|---|---|---|
| Les 1 "Klaar voor 18", versie 1.8, kastcode 3861 | `vl-klaar-voor-18/` | Op het niveau van Route 18 v1.3: drie doelen, klastijd en Tijd!, uitgewerkt voorbeeld per zaak, tabbladen, "Weet je nog?" voor elk duo, nepmail na zaak 2, eindbaas met veegkaart, tijdlijn en schuif, eindscherm in drie stappen met plankaart. Twee inhoudelijke fouten hersteld (interim, flexi-job) |
| Les 2 "Verzekerd voor Vlaanderen", versie 1.5, kastcode 3264 | `vl-verzekerd/` | Zelfde onderdelen. Regel over een kot volgt de letterlijke zin van Wikifin. Of de familiale schade aan je kot dekt, staat er nu als: verschilt per polis (AXA, Assuralia) |
| Les 3 "Je studentenjob", versie 1.5, kastcode 3284 (nieuw) | `vl-studentenjob/` | Verborgen (noindex, niet in sitemap of `lessons.json`). Vier zaken: urenteller en Groeipakket, contract, loonbrief, belastingen en ten laste. Eindterm 11.03 |
| Leerkrachtenblad per les, met verbetersleutel en bronnen | `<les>/leerkrachtenblad.pdf` | Opnieuw gemaakt voor deze builds |
| Pakket voor een eerste leerkracht: overzicht met minimumdoelen, vijf vragen, eerlijke status | `vl-leerkrachtenpakket.pdf` (gemaakt met `tools/lesfabriek/vl_pakket.py`) | Klaar om te laten lezen, na het invullen van de link en het adres |
| Feitencontrole per les, met citaat en datum | `vl-feitencontrole.md`, `vl-les2-feitencontrole.md`, `vl-les3-feitencontrole.md` | Alle eerder gesloten bronnen zijn geopend, behalve de FOD Financiën (captcha) |
| Bedragen die op 1 januari 2027 kunnen veranderen | `vl-bedragen-2027.md` | Volgende controle half januari 2027 |
| Instapplan van één blad | `vl-instapplan-1blad.md` | Vier warme of gepubliceerde routes |
| Taalkeuzes, privacyconcept, KlasCement-tekst | `vl-taalkeuzes.md`, `vl-privacytekst-concept.md`, `klascement-uploadtekst.md` | Bijgewerkt |

Het Vlaamse sjabloon komt nu uit Route 18 v1.3. Die versie staat nog niet op main (concept-PR #153): opnieuw maken kan met `python3 tools/lesfabriek/vl_tpl.py --rev origin/claude/route18-v13`. Geen Nederlandse les, sjabloon of lesdata is veranderd.

**Minimumdoelen, eerlijk:** in de tweede graad staat onder sleutelcompetentie 11 geen enkele eindterm. De lessen horen bij de derde graad (11.01 deels, 11.03, 11.04).

### NRW (branch `claude/expansie-de`; stand uit `docs/expansie/de-overzicht.md` daar)

| Wat | Stand op 23 december 2026 |
|---|---|
| Les 1 "Akte Azubi" v2.2, code 9046 (`de-akte-azubi/`) | Herbouwd op de motor van Route 18 v1.3 |
| Les 2 "Dein erstes Gehalt" v1.2, code 2651 (`de-erstes-gehalt/`) | Nieuw |
| Les 3 "Deine erste Steuererklärung", code 7048 | Geparkeerd tot een fiscalist meelas; niet op de site |
| Lehrkräfteblatt per les, statuspagina, feitencontrole, taalkeuzes, vragen en instapplan, Impressum en Datenschutz (Entwurf) | Klaar als concept, met plaatshouders |

De Duitse teksten zeggen "Einheit" in plaats van "Lektion". Nog nodig vóór een Duitse school: Duitse leraar, moedertaalcorrectie, jurist (Steuerberater voor les 2), Impressum, eigen domein, licentiekeuze, merkcheck en een proef in een klas. Niets gepubliceerd; PR #132 blijft concept.

### Klaargezet, niet verstuurd

| Wat | Waar |
|---|---|
| Berichten voor een eerste Vlaamse lezer (WhatsApp, leerkracht, UGent) | `poort1/berichten.md` |
| Informatieve vragen aan KBS (vervallen: alleen Belgische aanvragers), KlasCement, Materialkompass (Duits), Epos en het Nationaal Agentschap | `vragen/01-kbs.md` tot `vragen/05-nationaal-agentschap.md`, overzicht in `vragen/README.md` |
| KlasCement-uploadtekst | `klascement-uploadtekst.md` |

## Tests (23 december 2026)

Vlaanderen, branch `claude/demo-vlaanderen`: `make.py check` OK, alle Playwright-tests van de drie Vlaamse lessen in Chromium geslaagd, rookproef met drie gesimuleerde duo's per les. Er is nog geen automatische controle op GitHub (branch `claude/ci-en-claude-md` staat niet op main); de volledige testreeks is lokaal gedraaid, zie de PR-tekst. Een model of een bot is geen klas: er speelde nog geen enkele echte leerling mee.

## Wat Olivier moet besluiten of doen

1. **Eerste Vlaamse leerkracht** kiezen uit het eigen netwerk. Zonder die persoon begint niets.
2. **Naam op KlasCement.** Voor- en familienaam blijven bij elke bijdrage staan, ook na uitschrijven. Onomkeerbaar.
3. **Eén vraag aan Wikifin en aan UCLL:** mag die weg, en met welke afzender?
4. **Budget** voor een leerkracht of een Belgische jurist (geen offerte gevraagd).
5. **Afzender, adres, domein, AI-zin (besluit 3):** staan als plaatshouder in alle teksten.
6. De vijf vragen in `vragen/` pas versturen na de oprichting van de stichting.

Nog door een mens na te kijken: de belastinggrenzen bij de FOD Financiën (fin.belgium.be vraagt een captcha), de eigen lezing van titel III (studentenhuur) in les 2, de Belgische informatieplicht voor websites. Voor NRW: § 18 Abs. 2 MStV en § 25 TDDDG.

## Afwijkingen van het plan

- Het plan zette de Duitse concepten van Impressum en Datenschutzerklärung bij "bewust niet vóór 1 maart" (8.3). De opdracht van 19 december vroeg ze wel, als concept met plaatshouders. Ze zijn gemaakt, niet gepubliceerd.
- Het plan zei: geen engine-ombouw vóór Poort 1. De Vlaamse demo kreeg wel de lesfeatures van Route 18 v1.2, maar via een eigen kopie van het sjabloon (zoals de Duitse demo), niet via een ombouw van de gedeelde engine.
- De rookproef `smoke.mjs` vraagt een Ja/Nee-keuze en 21 lessen in `lessons.json`; de demo's hebben dat niet. Daarom een aparte `demo.mjs`.
- Het ontwerp van les 2 zei: bouwen pas na Poort 0 (26 februari 2027) en Poort 1b. Olivier vroeg op 20 december om de les nu te bouwen (doel 4). Ze is gebouwd als verborgen concept; de keuze voor de najaarspilot en de Vlaamse review blijven bij Poort 1b.
