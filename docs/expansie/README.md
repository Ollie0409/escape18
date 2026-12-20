# Expansie Vlaanderen en NRW: stand van zaken (20 december 2026)

Hoort bij het expansieplan v2 (18 december 2026, buiten de repository; samenvatting in de concept-PR's #130 en #132). Niets is gepubliceerd, geüpload of verstuurd. Beide PR's blijven concept. Geen naam, adres of domein van Olivier ingevuld: overal staan plaatshouders tussen vierkante haken (besluit 3 en 6).

Omkeerbare keuzes van de controlekamer, hier gevolgd: eerst Vlaanderen, dan NRW; KA210 niet aanvragen in 2027; licentie CC BY-NC-SA 4.0; in het buitenland meten zonder netwerk en beschrijvend (besluit 5, optie a). Olivier kan elk daarvan terugdraaien.

## Wat af is

### Vlaanderen (branch `claude/demo-vlaanderen`, concept-PR #130)

| Wat | Waar | Stand |
|---|---|---|
| Demo op het niveau van Route 18 v1.2: infobalie van een jeugdhuis, vier zaken met puzzels in vier vormen (getal, sorteren, keuze, fouten aantikken), sterren en rang, bonuspuzzels, Weet je nog?, archiefkast met vier sloten (code 3861 in de volgorde van de checklist), animaties en voortgang van v1.2, eindbaas Het spreekuur na de eindcheck met een nepmail | `vl-klaar-voor-18/`, `tools/lesfabriek/vl_tpl.py`, `src/lesdata/vl-klaar-voor-18.json` | Gebouwd en getest. Het sjabloon is een kopie van `route-18.html.tpl`; geen Nederlands sjabloon of Nederlandse les veranderd |
| De les stuurt niets (optie a) | idem | Geen Ja/Nee op het leerkrachtenscherm, 0 verzoeken naar Google (spec en rookproef) |
| Vlaams taalgebruik: leerkracht, verbetersleutel, gsm, alleen met bron | `vl-taalkeuzes.md` | Klaar; een Vlaamse leerkracht moet nog nalezen |
| Leerkrachtenblad als pdf, met verbetersleutel, bronnenlijst en plaatshouders | `vl-klaar-voor-18/leerkrachtenblad.pdf`, `tools/lesfabriek/vl_leerkrachtenblad.py` | Klaar (5 bladzijden); vervangt `docent.pdf` |
| Vlaamse privacytekst (concept) | `vl-privacytekst-concept.md` en `vl-klaar-voor-18/privacy.html` (noindex, "Concept") | Concept met plaatshouders |
| Onafhankelijke feitencontrole van de 12 bronnen, met datum en citaat | `vl-feitencontrole.md` | Klaar. Alles klopt; A2 en B2 preciezer ("energie en water" in plaats van "kosten"); 4 bronnen op vlaanderen.be niet bereikbaar (Access Denied), daar is via Codex, RIZIV, Parentia of CAW bevestigd of staat "niet opnieuw bevestigd" |
| Tweede Vlaamse les "Verzekerd voor Vlaanderen" (20 december 2026, doel 4 van Olivier): zelfde infobalie, vier zaken (aansprakelijkheid, de familiale, op kot, het ziekenhuis), puzzels in vier vormen, sterren, Weet je nog?, archiefkast (code 3264 in de volgorde van de checklist), eindbaas Het spreekuur na de eindcheck met een nepmail van een verzonnen verzekeraar, nabespreking met vier stellingen, strookje, start- en eindcheck (vorm A en B, eindterm 11.04, controlevraag over provincies) | `vl-verzekerd/`, `src/lesdata/vl-verzekerd.json`, ontwerp `vl-les2-verzekerd-ontwerp.md` | Gebouwd en getest op hetzelfde Vlaamse sjabloon (ongewijzigd); noindex, niet in sitemap of `lessons.json`; de les stuurt niets. Leerkrachtenblad `vl-verzekerd/leerkrachtenblad.pdf` (5 bladzijden), privacyconcept `vl-verzekerd/privacy.html`. Een Vlaamse leerkracht moet nalezen |
| Feitencontrole les 2, met het open punt F7 opgelost | `vl-les2-feitencontrole.md` | Alle feiten uit Wikifin, RIZIV, Codex Vlaanderen, Wonen-Vlaanderen en de Ombudsman van de Verzekeringen, met citaat (20 december). F7: titel III van het Woninghuurdecreet maakt artikel 29 niet van toepassing; de overheid raadt een brandverzekering aan. Na de eindreview van 20 december zegt de les niet meer "niet verplicht": Wikifin zegt dat een kot goed verzekerd moet zijn en regel 4 van zaak 3 stuurt naar het huurcontract (zie `review-vl-les2.md`, "Herstel na review"). F11 (Ombudsman) bevestigd |

### NRW (branch `claude/demo-deutschland`, concept-PR #132)

| Wat | Waar | Stand |
|---|---|---|
| Impressum (Entwurf) | `docs/expansie/de-impressum-konzept.md`, `de-auf-eigenen-beinen/impressum.html` (op de Duitse branch) | Concept met plaatshouders; § 5 DDG gecontroleerd |
| Datenschutzerklärung (Entwurf) | `docs/expansie/de-datenschutz-konzept.md`, `de-auf-eigenen-beinen/datenschutz.html` | Concept met plaatshouders; de privacylink van de les wijst er nu naar |
| Lehrkräfteblatt als pdf | `de-auf-eigenen-beinen/lehrkraefteblatt.pdf`, `tools/lesfabriek/de_lehrkraefteblatt.py` | Klaar (5 bladzijden) |
| Feitencontrole Ausbildungsvertrag, Lohnabrechnung, Schufa, Handyvertrag | `docs/expansie/de-faktencheck.md` | Klaar. Alles klopt; één bron droeg haar feit niet (VZ NRW gratis), bron Köln toegevoegd |

### Klaargezet, niet verstuurd

| Wat | Waar |
|---|---|
| Informatieve vragen aan KBS, KlasCement, Materialkompass (Duits), Epos en het Nationaal Agentschap | `vragen/01-kbs.md` tot `vragen/05-nationaal-agentschap.md`, overzicht in `vragen/README.md` |
| KlasCement-uploadtekst | `klascement-uploadtekst.md` |

## Tests (20 december 2026, les 2)

- `python3 tools/lesfabriek/make.py check`: OK (stap 1: elke lespagina, ook elke Nederlandse, byte voor byte gelijk na een rebuild; stap 2: `vl-verzekerd` nu ook strikt gevalideerd, 0 fouten; stap 5: `checkoverlap.py` ook op `vl-verzekerd`).
- Nieuwe spec `vl-verzekerd.spec.mjs` (8 tests): gegevens, eindbaas, geen les op de toets en geen overlap met "Klaar voor 18", **geen Nederlandse les, Nederlands sjabloon of andere lesdata veranderd** (git-diff tegen de merge-basis met main; in `src/pages.json` alleen de Vlaamse sleutels nieuw), spelen tot en met de eindbaas met 0 verzoeken, kast weigert de speelvolgorde, leerkrachtenscherm zonder "docent", leerkrachtenblad en privacyconcept. Groen, samen met `vl-klaar-voor-18.spec.mjs`, `route18-v11`, `content`, `lf-pilots`, `lesfabriek` en `dates` (82 tests).
- Rookproef `demo.mjs --local vl-klaar-voor-18:3861 vl-verzekerd:3264`: GO voor beide.
- Volledige Chromium-suite (678 tests, load 10 tot 17): 677 groen. Eén fout: `route18-v12` 685 (snelheid op een vertraagde Chromebook, 235 ms tegen 100 ms), dezelfde test die op 19 december onder belasting ook op main faalde; alleen herhaald: groen.
- Gevonden en opgelost: in het leerkrachtenblad liep de laatste regel van een bladzijde in de voettekst (de CSS-marge van `docentpdf` was 16 mm, de Vlaamse voettekst heeft tot 5 regels). Nu 25 mm, alleen in `vl_leerkrachtenblad.py`; het leerkrachtenblad van "Klaar voor 18" is daarom ook opnieuw gemaakt (zelfde build, zelfde inhoud, 5 bladzijden).

## Tests (19 december 2026)

- `python3 tools/lesfabriek/make.py check`: OK op beide branches (stap 1 bewijst dat elke Nederlandse lespagina byte voor byte gelijk blijft; stap 5 nu ook voor de Vlaamse demo).
- `vl-klaar-voor-18.spec.mjs` (6 tests) en `de-auf-eigenen-beinen.spec.mjs` (5 tests): groen in Chromium.
- Rookproef voor de demo's (`tests/e2e/rookproef/demo.mjs`, nieuw, naast `smoke.mjs` dat ongewijzigd blijft): GO voor `vl-klaar-voor-18:3861` en `de-auf-eigenen-beinen:4201`.
- Vlaamse branch, volledige Chromium-suite (669 tests) onder zware belasting van de machine (load 35 tot 46, meerdere suites tegelijk): alles groen behalve tests van Route 18 die op time-out of snelheid vallen. Route 18 is op deze branch byte voor byte gelijk aan main; drie van die tests (`route18-boss` 178, `class` 5, `route18-v12` 685) falen onder dezelfde belasting ook op main, de andere vier slagen bij een herhaling. Twee echte fouten gevonden en opgelost: `route18-v11.spec.mjs` kende de kopie van het sjabloon nog niet, en `content.spec.mjs` de nepafzender en de ontvangers van de conceptvragen.
- Duitse branch: deelsuite lesfabriek, dates, audit-seo, lessons, didactiek, readaid, leerdoelen: 91 groen.

## Wat Olivier moet besluiten of doen

Besluiten (uit het plan, hoofdstuk 9; niets hiervan is uitgevoerd):

1. **Gezicht, adres, domein en AI-zin (besluit 3).** Vul in: naam en vestigingsadres van de stichting, KvK-nummer, projectmailadres, eigen domein, wie zich verantwoordelijk noemt, de AI-zin. Die plaatshouders staan in de privacytekst, het Impressum, de Datenschutzerklärung, het leerkrachtenblad, het Lehrkräfteblatt, de vijf vragen en de KlasCement-tekst.
2. **Wie uploadt op KlasCement (besluit 3d).** Voor- en achternaam blijven bij elke bijdrage staan, ook na uitschrijven. Onomkeerbaar.
3. **Budget (besluit 6).** Vlaamse moedertaalreview, zakelijk adres, EU-hoster en domein (nog niet geoffreerd), professionele merkcheck.
4. **Wanneer de vijf vragen weg mogen.** Advies: na de oprichting van de stichting, zodat de afzender bestaat; KlasCement-vraag uiterlijk begin februari voor de uploadpoort van 1 maart.
5. **Volgorde, KA210, licentie, meten (besluit 1, 2, 4, 5).** De controlekamer koos: Vlaanderen eerst, KA210 stop in 2027, CC BY-NC-SA, optie a. Terugdraaien kan.

Doen (vraagt hem persoonlijk of geld):

6. De stichting laten oprichten, met het adres in de notarisopdracht.
7. Een Vlaamse leerkracht en een Duitse Lehrkraft vinden die de demo's nalezen (betaald of medestudent).
8. vlaanderen.be zelf openen en de vier niet bereikbare bronnen bevestigen (Groeipakket, studietoelage, OCMW, leefloon); de agent kreeg "Access Denied" en heeft dat niet omzeild. Op 20 december opnieuw geprobeerd (pagina's over studentenhuurovereenkomsten): weer 403 "Access Denied". Les 2 heeft vlaanderen.be niet nodig (wel publicaties.vlaanderen.be, die werkte).
9. Laten bevestigen (juridisch): § 18 Abs. 2 MStV, § 25 TDDDG voor localStorage, de Belgische informatieplicht voor websites. Voor F7 (verzekeringsplicht voor een kot) is de wettekst nu nagekeken (titel III verwijst niet naar artikel 29); een jurist kan nog bevestigen dat er ook buiten het decreet geen plicht is. De les beweert dat niet.

## Afwijkingen van het plan

- Het plan zette de Duitse concepten van Impressum en Datenschutzerklärung bij "bewust niet vóór 1 maart" (8.3). De opdracht van 19 december vroeg ze wel, als concept met plaatshouders. Ze zijn gemaakt, niet gepubliceerd.
- Het plan zei: geen engine-ombouw vóór Poort 1. De Vlaamse demo kreeg wel de lesfeatures van Route 18 v1.2, maar via een eigen kopie van het sjabloon (zoals de Duitse demo), niet via een ombouw van de gedeelde engine.
- De rookproef `smoke.mjs` vraagt een Ja/Nee-keuze en 21 lessen in `lessons.json`; de demo's hebben dat niet. Daarom een aparte `demo.mjs`.
- Het ontwerp van les 2 zei: bouwen pas na Poort 0 (26 februari 2027) en Poort 1b. Olivier vroeg op 20 december om de les nu te bouwen (doel 4). Ze is gebouwd als verborgen concept; de keuze voor de najaarspilot en de Vlaamse review blijven bij Poort 1b.
