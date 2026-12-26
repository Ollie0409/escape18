# Eindreview "Je studentenjob" (derde Vlaamse demo, les 3)

Datum: 23 december 2026. Reviewer: onafhankelijke agent, bouw niet gezien. Getoetst: de alleen-lezen kopie `wt-vl-lees` op commit d4ac6a3 (`vl-studentenjob/index.html`, `tools/lesfabriek/src/lesdata/vl-studentenjob.json`, lesversie 1.0 op de v1.3-engine, `docs/expansie/vl-les3-feitencontrole.md`). Het leerkrachtenblad (pdf) bestaat nog niet en is niet beoordeeld. Vergeleken met "Klaar voor 18" v1.3 op dezelfde commit. Niets in de repo gewijzigd.

## Oordeel

**GO** om door een Vlaamse leerkracht te laten nalezen. **NO-GO** voor klasgebruik en KlasCement zolang de zes punten onder MOET open staan.

| Feiten | Plezier | Leren | Belang | Taal |
|---|---|---|---|---|
| 7,5 | 7,5 | 7 | 9 | 7 |

Dit is inhoudelijk de sterkste van de drie Vlaamse lessen: het onderwerp raakt bijna elke leerling van de derde graad, de feitencontrole heeft letterlijke citaten, en de uitgewerkte voorbeelden helpen. Het feitencijfer blijft onder de 8 door de tijdlijn in de eindbaas (MOET 1), de onwaarschijnlijke lonen in zaak 4 (MOET 2) en omdat de belastinggrenzen niet bij de FOD Financiën zelf zijn bevestigd.

## 1. Feiten

### Zelf opnieuw geopend op 23 december 2026

Drie van de vier toegestane bronnen, via WebFetch (samenvattend model, opgeslagen kopieën van 22 en 23 december; citaten dus niet teken voor teken vergeleken).

| # | Bron | Wat ik terugvond | Gevolg |
|---|---|---|---|
| 1 | FOD Werkgelegenheid, studentenovereenkomst (hoofdpagina) | Opzeg: verbintenis tot 1 maand: 3 dagen (werkgever) en 1 dag (student); langer: 7 en 3 dagen. "Het is dus het ogenblik van de beëindiging dat telt, en niet de oorspronkelijk overeengekomen duur". Start "de maandag volgend op de week waarin de opzeggingstermijn werd betekend". Proefperiode: de drie eerste werkdagen, beëindigen kan dan door beide partijen. | Regel 2.3 en 2.4, z2b, z2c en `b-opzeg` kloppen. Mijn twijfel of de contractduur telt in plaats van de gewerkte tijd is hiermee weg. |
| 2 | FOD Werkgelegenheid, verplichte vermeldingen | Begin- en einddatum, loon, arbeidsduur per dag en per week, korte functiebeschrijving, plaats, tijdstip van betaling, duur en regels van de proeftijd, en meer. De pagina zegt niets over opzeg. | Regel 2.2 klopt ("onder meer"). In de feitencontrole staan J9 en J10 met "idem" onder deze pagina; de opzeg staat op de hoofdpagina (bron 1). De les zelf verwijst wel juist (`fodStudent`). |
| 3 | Wikifin, Je bent student | Aangifte "ongeacht hoeveel je verdient"; geen bedrijfsvoorheffing onder voorwaarden; belastingvrije som € 11.550 voor aanslagjaar 2027; **geen bedrag voor "ten laste"**; en: per kalenderjaar "in geen geval meer dan 650 uur werken". | Draagt regel 4.1 en de zin over bedrijfsvoorheffing. De twee grenzen (€ 15.971,43 en € 22.385) staan hier niet; ze komen alleen van Student at work. De zin over "in geen geval" botst met stelling 3 (MOET 3). |

### Sommen en data, zelf nagerekend

| Plek | Som | Uitkomst |
|---|---|---|
| Voorbeeld zaak 1 | 240 + 60 = 300; 650 - 300 | 350, klopt |
| z1a | 310 + 205 = 515; 650 - 515 | 135, klopt (12 en 8 tellen niet mee) |
| z1b | 55 + 35 | 90, meer dan 80, klopt; "10 uur minder" geeft 80 en 80 mag |
| A1, B1 | 650 - 500; 650 - 470 | 150 en 180, klopt; afleiders zijn telkens één werkgever vergeten |
| z2b | 2de werkdag: geen; 3 weken: 1 dag; 6 weken en 2 maanden: 3 dagen | klopt met bron 1 |
| z2c | gezegd op woensdag 7 juli 2027 | maandag 12 juli, klopt |
| Weekdagen | 5 juli en 12 juli 2027 maandag; 7 juli woensdag; 8 juli donderdag; 10 juli en 8 mei zaterdag; 1 augustus zondag | allemaal juist |
| Loonbrief mei | 80 × 12,50 | 1.000, klopt |
| z3a | 2,71 % van 1.000 = 27,10 | 972,90, klopt; afleiders 869,30 (13,07 %), 918,70 (2,71 + 5,42 %), 997,29 (€ 2,71) zijn echte fouten |
| Voorbeeld zaak 3 | 100 - 2,71 | 97,29, klopt |
| z3b | 20 × 13 = 260; 5,42 % van 260 | 14,09, klopt |
| z3c | 13,07 % van 1.000 | 130,70; verschil met 27,10 is 103,60, "ruim € 100" klopt. Invoer "130,7" wordt aanvaard |
| z4a | 9.400 en 2.300 onder 15.971,43; 17.200 ertussen; 23.100 boven 22.385 | klopt |
| z4c | 22.385 - 17.200 | 5.185, klopt |
| Kast | pen 3, kaart 2, klok 8, oog 4 | 3284, klopt; speelvolgorde 8324 wordt geweigerd |

### Fout, eenzijdig of zwak

- **Eindbaas, tijdlijn `b-lijn`**: "Je stopt na het secundair: tot dan nog jobstudent" hoort bij 31 augustus. De eigen feitencontrole (J17) zegt dat dit de datum van het **Groeipakket** is en dat de RSZ voor de solidariteitsbijdrage 30 september noemt voor wie in juni een diploma haalt. Een zesdejaars leest hier dat hij na 31 augustus geen jobstudent meer kan zijn. Dat is precies de doelgroep, en het staat in geen regel van de vier zaken. MOET 1.
- **Zaak 4, lonen**: Amira € 17.200 en Kaat € 23.100 "loon als jobstudent". Met 650 uur is dat € 26,46 en € 35,54 per uur. Het minimumloon in de leerkrachtentekst is € 10,7158; Milan krijgt € 12,50. Een leerkracht economie ziet dit meteen. Erger: de les wekt de indruk dat een gewone jobstudent makkelijk zelf belastingen betaalt of zijn ouders geld kost, terwijl 650 uur aan € 15 maar € 9.750 is. Dat kan leerlingen afschrikken om te werken. MOET 2.
- **Stelling 3 en A3/B3 tegenover Wikifin**: de les volgt de RSZ ("meer werken mag"). Wikifin, de site die Vlaamse leerkrachten economie het meest gebruiken, zegt het omgekeerde. De feitencontrole weet dit, de verbetersleutel en de FAQ zwijgen erover. MOET 3.
- **Eenzijdig vanuit de werknemer bekeken** (wat een vakbond zou zeggen): de leerlingtekst geeft alleen de plichten van de student bij opzeg (1 of 3 dagen), niet dat de werkgever 3 of 7 dagen moet respecteren; niets over minimumloon (staat alleen in de leerkrachtentekst); niets over wat de verlaagde bijdrage kost (geen vakantiegeld staat er, geen pensioen- of werkloosheidsopbouw niet). "Pakket op" wordt alleen als verlies getoond ("schrikt in het najaar van zijn loon"). De vakbond staat wel als hulp op het papiertje en in de zorgtekst: goed. MOET 4.
- **"Wie zomaar wegblijft, krijgt ruzie met zijn werkgever"** (`z2b.consequence`): juridisch is het gevolg een vergoeding, niet ruzie. Niet nagekeken; KAN 6.
- **"Elke jobstudent doet een belastingaangifte"**: klopt met Wikifin. Veel studenten krijgen in de praktijk een voorstel van vereenvoudigde aangifte dat ze alleen nakijken (eigen kennis, niet nagekeken). KAN 7.
- **Zaak 1, verhaal**: Ines heeft op 5 juli nog 135 uur en "wil in de zomer nog veel werken", maar haar pakket is pas "op in oktober". Kan, maar wringt.
- **Loonbrief met "Uren in het pakket nog over: 420"**: staat niet op een echte loonbrief; die teller staat in Student at work. Gelabeld als verzonnen. KAN 8.

## 2. Toetsitems

De pagina schudt de antwoorden; positie is geen aanwijzing.

| Item | Sleutel herkenbaar aan lengte? | Zonder les te beantwoorden? | Kopie van een puzzel? |
|---|---|---|---|
| A1, B1 | Nee (vier keer 11 tekens) | Nee, 650 staat niet in de vraag | **Ja**: zelfde som als het uitgewerkte voorbeeld van zaak 1 (Tuur), z1a en "Weet je nog?" van zaak 2. Drie keer geoefend voor de eindcheck |
| A2, B2 | Nee (48 tegen 44 tot 51; B2 50 gedeeld langste) | Deels: B2-afleider "hij moet zelf een contract schrijven" valt weg | Ja: voorbeeld zaak 2 (Mats) en stelling 2 |
| A3, B3 | Nee | Deels: A3-afleider "Hij krijgt vanaf dan geen loon meer" valt weg | Regel 3.2 en z3c; redelijke transfer |
| A4, B4 | Nee (B4 sleutel 34 tegen 39: iets korter) | Nee, de afleider "dat doen haar ouders" is geloofwaardig | Ja: bericht t1 van z4b en het briefje van zaak 4 |
| z1b | Nee | Nee | n.v.t. Sterk item: twee soorten uren optellen |
| z4b t5 | n.v.t. | Nee | Steunt op regel 1.4, niet op de regels van zaak 4; de hint vangt het op |
| Eindbaas `b-lijn` | n.v.t. | Nee | **Toetst stof die in geen zaak staat** (31 augustus, 30 september) |
| Eindbaas `b-schuif` | n.v.t. | Nee | Zesde herhaling van "650" |
| Eindbaas `b-rekening`, `rek` in de mail | n.v.t. | Deels | "Je rekening laten gebruiken" staat niet in de nepmail van zaak 2; nieuw in de eindbaas, met uitleg. Aanvaardbaar |

Vorm A en B zijn gelijk in bouw en moeilijkheid, met eigen afleiders per vorm (beter dan les 1 en 2, waar de vier antwoorden identiek waren). Blijft: drie van de vier eindcheckvragen zijn een puzzel of voorbeeld met andere getallen. De winst "voor 2, na 4" meet herkenning. KAN 1.

## 3. Overlap met "Klaar voor 18"

- Zelfde regels in zaak 1 van beide lessen: 650 uur, 80 uur per maand, loon telt niet, onder 18 verandert er niets, Student at work. Les 3 voegt toe: alle werkgevers samen, alleen gewerkte uren, 1 januari, attest, en het optellen van twee soorten uren. Ongeveer een kwart van les 3 is herhaling.
- Geen tegenspraak meer: Klaar voor 18 v1.3 zegt nu "een gewone arbeidsovereenkomst" in plaats van "interim", en les 3 zegt dat jobstudent via een interimkantoor kan. Kleine oneffenheid: Klaar voor 18 regel 1.1 "ook in de maand waarin je 18 wordt", les 3 regel 1.4 "Ben je 18 of ouder?". De leerkrachtentekst van les 3 zegt "tot en met de maand".
- Zelfde kader: jeugdhuis De Kaai, Inge die "op cursus" is, Magazijn Kerkstraat, eindbaas "Het spreekuur" met dezelfde rangen. Voor een klas die beide doet voelt de tweede les als een herhaling van het decor.
- **Kan een klas beide doen? Ja**, in de volgorde Klaar voor 18 (breed) en dan Je studentenjob (diep), met enkele weken ertussen. Twee kanttekeningen: de startcheck van les 3 (A1/B1) is dan al bekend, dus de voor-en-nameting van les 3 is voor die klas niet bruikbaar; en de leerkracht moet weten dat zaak 1 herhaling is (staat al in `teacher.audience[0]`). Voor de test van maart: niet beide lessen in dezelfde klas meten. KAN 2.
- Terzijde, niet deze les: in Klaar voor 18 v1.3 staan "digibord" en "5e en 6e jaar" nog (MOET 5 van de vorige review).

## 4. Plezier, leren, belang en tijd

- **Doorloop** (Python Playwright, Chrome, 1366 × 768, nl-BE): leerkrachtenscherm, start, startcheck (twee fout), proloog, vier zaken met uitgewerkt voorbeeld, drie keer een eerste fout met hint, alle bonuspuzzels, nepmail na zaak 2, drie keer "Weet je nog?", kast (speelvolgorde geweigerd, 3284 open), onthulling met de map van Inge, eindcheck, eindbaas (veegkaarten, nepmail, tijdlijn, schuif; 16 van 16), eindscherm in drie stappen. Geen blokkade, geen JS- of consolefout. 390 × 844: geen horizontale scroll.
- **Techniek en privacy**: zes verzoeken, alle naar de eigen server (pagina en `config.js`); nul naar een andere host; nul cookies; localStorage alleen `e18-tstate-vl-studentenjob` en `e18-boss-best-vl-studentenjob`.
- **Plezier (7,5)**: de klasklok met richttijd per zaak, doelen die "half gehaald" tonen, de map van Inge met de afloop per jongere en het briefje "En jullie eigen contract, waar ligt dat?" geven de kast eindelijk een ontknoping. Tijdlijn en schuif zijn welkome afwisseling. Minpunt: twee nepmails met dezelfde drie tekens (Gmail, geen gesprek, eerst betalen) in één les.
- **Leren (7)**: het uitgewerkte voorbeeld voor elke zaak is de beste toevoeging; z1b en z3b vragen echt denkwerk. Zwak: de eindcheck herhaalt, de tijdlijn toetst niet-behandelde stof, en zaak 4 leert rekenen met bedragen die een jobstudent niet haalt.
- **Belang (9)**: contract, loonbrief en urenteller zijn voor een 17- of 18-jarige direct bruikbaar. De stap "Jouw plan" met drie routes is concreet. Let op: "Wat past bij jou? Ik heb een studentenjob" wordt gevraagd op een scherm dat twee leerlingen delen, terwijl de zorgtekst zegt niet te vragen wie werkt. KAN 9.
- **Tijd**: leerlingtekst per zaak zonder bonus 473, 609, 446 en 470 woorden, plus vier voorbeelden (146 woorden) en de nepmail (136 woorden): samen ongeveer 2.280 woorden tegen ongeveer 1.900 in Klaar voor 18, in dezelfde 22 minuten. Zaak 2 telt met voorbeeld en nepmail 784 woorden en heeft een richttijd van 4 minuten (17:00 naar 13:00); hardop lezen alleen al kost daar 5 tot 6 minuten. Mijn inschatting, geen meting: een gemiddeld duo zit bij 00:00 in zaak 3 of aan het begin van zaak 4 en ziet de kast, de map van Inge en de eindbaas niet. De les als geheel past in 45 minuten omdat de escape vanzelf stopt, maar het eindscherm in drie stappen (bereikt, nabespreken, plan) vraagt meer dan de 13 minuten die het lesplan ervoor heeft. MOET 6.

## 5. Taal

- Geen gedachtestreepjes in de lesdata of op de schermen. Geen "tweetal" of "docent" op een scherm dat ik zag.
- Goed Vlaams: loonbrief, bedrijfsvoorheffing, fiche, tearoom, ijssalon, interimkantoor, onderhoudsgeld, storten, nakijken, ten laatste, badge, PAV, "Oei".
- Klinkt Nederlands of is onduidelijk (MOET 5): "Zeg tegen je maatje" (enginetekst, staat ook in de twee andere Vlaamse pagina's), "digibord", "5e en 6e jaar", "op cursus", "De valse job wist ze" (leest als "wist" van weten).
- Twijfel: "nepmail" en "tekens van nep" (41 keer; de politiebron zegt "oplichting", Safeonweb "valse berichten"); "Je bent aangenomen" (ook "aangeworven"); "Klasstrook" op het eindscherm is voor een leerling onbegrijpelijk.
- B1: "solidariteitsbijdrage", "bedrijfsvoorheffing" en "ten laste" worden uitgelegd. Niet uitgelegd: "attest" (regel 1.3), "fiche" (regel 4.1), "exemplaar" (regel 2.1). Regel 1.4 is lang maar door z1b en het gesprek erna goed gedragen.

## MOET (blokkerend voor klasgebruik en KlasCement, niet voor nalezen)

**1. Tijdlijn in de eindbaas leert een datum die voor schoolverlaters niet klopt.** `boss.items` `b-lijn`.

- Rij `sec`. Nu: "Je stopt na het secundair: tot dan nog jobstudent". Wordt: "Je stopt na het secundair: tot dan gelden de studentenregels van het Groeipakket".
- Rij `hoger`. Nu: "Je stopt na hoger onderwijs: tot dan nog jobstudent". Wordt: "Je stopt na hoger onderwijs: tot dan gelden de studentenregels van het Groeipakket".
- `fix`. Nu: "Teller: 1 januari. Na het secundair tot 31 augustus, na hoger onderwijs tot 30 september (voor het Groeipakket)." Wordt: "Teller: 1 januari. Groeipakket: na het secundair tot 31 augustus, na hoger onderwijs tot 30 september. Als jobstudent werken kan na je diploma in juni nog tot 30 september."
- Of, eenvoudiger: haal `line` uit `boss.order` (vervang door `tf`) tot de regel in een zaak staat.

**2. Zaak 4 rekent met lonen die een jobstudent niet haalt en zegt niet dat de meesten ver onder de grenzen blijven.**

- `rooms[3].docs.loon.note`. Nu: "Verzonnen. Ze hebben geen ander inkomen." Wordt: "Verzonnen. Ze hebben geen ander inkomen. Amira en Kaat werkten het hele jaar door, ook na hun 650 uur."
- `rooms[3].rules.lines[3]` (r4), toevoegen aan het eind: " Ter vergelijking: 650 uur aan € 15 per uur is € 9.750. Dan blijf je onder de twee grenzen."
- Laat vóór publicatie bij de FOD Financiën bevestigen dat de twee grenzen ook gelden voor loon na de 650 uur (regel 4.4 zegt "als je alleen loon als jobstudent hebt"). Geldt dat niet, verlaag dan de bedragen in de tabel en in z4a en z4c.

**3. Stelling 3 botst met Wikifin; de leerkracht moet dat vooraf weten.**

- `teacher.answers.rows` (laatste rij), deel over stelling 3. Nu: "3: je mag verder werken, maar je betaalt meer bijdragen en telt je uren per maand." Wordt: "3: je mag verder werken, maar je betaalt meer bijdragen en telt je uren per maand. Let op: Wikifin schrijft dat je in geen geval meer dan 650 uur mag werken; de RSZ (Student at work), die bevoegd is, schrijft dat het mag. De les volgt de RSZ."
- `teacher.faq`, nieuwe vraag. "Wikifin zegt dat je niet meer dan 650 uur mag werken. Wie heeft gelijk?" Antwoord: "De RSZ, die de regel uitvoert, schrijft op studentatwork.be dat meer werken mag, tegen de normale sociale bijdragen. De les volgt de RSZ. Gelezen op 23 december 2026."

**4. De rechten van de student staan alleen in de leerkrachtentekst.**

- `rooms[1].rules.lines[3]` (r4), toevoegen aan het eind: " Wil je werkgever dat jij stopt? Dan is zijn termijn langer: 3 of 7 dagen."
- `rooms[1].rules.lines[0]` (r1), toevoegen aan het eind: " Is er geen contract op papier? Dan mag jij op elk moment stoppen."
- `rooms[2].rules.lines[3]` (r4), toevoegen aan het eind: " Er bestaat een minimumloon. Hoeveel dat is, hangt af van je sector en je leeftijd."
- `rooms[2].questions[2].consequence`. Nu: "Wie dit niet weet, schrikt in het najaar van zijn loon." Wordt: "Wie dit niet weet, schrikt in het najaar van zijn loon. Met de gewone bijdragen bouw je wel rechten op, zoals vakantiegeld."

**5. Woorden die Nederlands klinken of dubbelzinnig zijn.**

- Enginetekst op het eindscherm, stap 2 (`tools/lesfabriek/vl_tpl.py`; ook in `vl-klaar-voor-18` en `vl-verzekerd`). Nu: "Zeg tegen je maatje één ding dat je onthoudt." Wordt: "Zeg tegen je buur één ding dat je onthoudt."
- `v13.reveal.lines[1]`. Nu: "Yana tekent pas als haar loon en einddatum erin staan. De valse job wist ze." Wordt: "Yana tekent pas als haar loon en einddatum erin staan. De valse mail gooide ze weg."
- `prologue.story[0]`. Nu: "maar vandaag is ze op cursus." Wordt: "maar vandaag volgt ze een opleiding."
- `teacher.audience[0]`. Nu: "(5e en 6e jaar)". Wordt: "(5de en 6de jaar)". `teacher.groupExample`. Nu: "6e jaar". Wordt: "6de jaar".
- `teacher.materials[1]`. Nu: "een digibord of beamer voor de klastimer". Wordt: "een digitaal bord of beamer voor de klastimer".

**6. Te veel tekst voor 22 minuten; de nieuwe onderdelen staan niet in het lesplan.**

- Haal de nepmail uit de hoofdroute: verwijder `rooms[1].v13.scam`. De eindbaas heeft al een nepmail met dezelfde tekens. Pas `teacher.plan[3].text` aan: schrap "Na zaak 2 tikt elk duo de tekens van een nepmail aan." en `v13.reveal.lines[1]` wordt dan: "Yana tekent pas als haar loon en einddatum erin staan."
- Of houd de nepmail en zet de klastimer op 25 minuten (`teacher.timers`, `minutes`) met dit lesplan voor een lesuur van 50 minuten: 0 tot 2 start; 2 tot 5 inloggen; 5 tot 8 startcheck; 8 tot 33 escape; 33 tot 37 eindcheck en eindbaas; 37 tot 44 nabespreken; 44 tot 49 jouw plan; 49 tot 50 reserve.
- Speel de les in beide gevallen één keer met twee echte duo's voor ze naar een klas gaat; de tijd is nu een schatting.

## KAN (verbetert, blokkeert niet)

1. Eindcheck minder een kopie maken. `check.A[0].prompt`. Nu: "Robin is jobstudent bij twee werkgevers. Dit jaar werkte hij 300 uur bij de ene en 200 uur bij de andere. Hoeveel uur heeft hij nog?" Wordt: "Robin is jobstudent. Dit jaar werkte hij 300 uur in een winkel. Hij kreeg ook 16 uur betaald voor twee feestdagen. In december vorig jaar werkte hij 40 uur. Hoeveel uur heeft hij nog?" met opties "Nog 350 uur" (sleutel) / "Nog 334 uur" / "Nog 310 uur" / "Nog 294 uur". `check.B[0]` op dezelfde manier: 250 uur, 8 uur ziektedag, 30 uur vorig jaar: "Nog 400 uur" (sleutel) / "Nog 392 uur" / "Nog 370 uur" / "Nog 362 uur". Pas `teacher.answers.after` aan.
2. `teacher.audience[0]`, toevoegen: " Doe je beide lessen in één klas? Gebruik de voor-en-nameting dan maar bij één van de twee."
3. Zwakke afleiders vervangen. `check.A[2].options[2]`. Nu: "Hij krijgt vanaf dan geen loon meer". Wordt: "Hij betaalt vanaf dan dubbel zoveel belastingen". `check.B[1].options[3]`. Nu: "Dat mag niet: hij moet zelf een contract schrijven". Wordt: "Dat mag niet: zijn ouders moesten eerst tekenen".
4. Eindbaas `b-schuif` vraagt voor de zesde keer naar 650. Wordt: prompt "Hoeveel uur per maand is de grens voor het Groeipakket, als je pakket op is?", `min` 40, `max` 120, `step` 10, `start` 60, `answer` 80, `near` 10.
5. Geef de eindbaas een eigen naam, zodat een klas die beide lessen doet niet twee keer "Het spreekuur" speelt. `boss.title`. Nu: "Het spreekuur". Wordt: "De zomerrij".
6. `rooms[1].questions[1].consequence`. Nu: "Wie zomaar wegblijft, krijgt ruzie met zijn werkgever." Wordt: "Wie zomaar wegblijft, houdt zich niet aan zijn contract. Dat kan geld kosten." (laten nakijken).
7. `rooms[3].rules.lines[0]` (r1), toevoegen na bevestiging: " Vaak krijg je een voorstel dat al ingevuld is. Kijk het na."
8. `rooms[2].docs.loon.rows[3]`. Nu: "Uren in het pakket nog over" / "420". Een loonbrief toont dat niet. Wordt: verplaats naar de intro: "Milan (18) werkte in mei 80 uur als jobstudent in een magazijn. In Student at work heeft hij nog 420 uur. Nu heeft hij zijn loonbrief. Klopt wat eraf gaat?"
9. Eindscherm stap 3, `v13.transfer.lead`. Nu: "Heb je nog geen job? Kies dan wat je later wilt." Wordt: "Kies samen één route. Je hoeft niet te zeggen of je zelf werkt." En `teacher.plan[7].text`: "Elk duo past één regel toe op zichzelf" wordt "Elk duo kiest één route en één stap".
10. `rooms[0].intro`. Nu: "Ze wil in de zomer nog veel werken." Wordt: "Ze wil dit jaar nog veel werken." (past bij "pakket op in oktober").
11. Moeilijke woorden aanvullen. `rooms[0].docs.uren.plain`, toevoegen: " Attest: een papier dat iets bewijst." `rooms[3].docs.loon.plain`, toevoegen: " Fiche: een overzicht van wat je bij een werkgever verdiende."
12. `docs/expansie/vl-les3-feitencontrole.md`: bij J9 en J10 de hoofdpagina van de FOD noemen in plaats van "idem"; het citaat "Het is dus het ogenblik van de beëindiging dat telt, en niet de oorspronkelijk overeengekomen duur" toevoegen.
13. Hulp concreter maken. `slip.footer`, toevoegen na bevestiging door een vakbond: " Bij de vakbonden is lidmaatschap voor studenten vaak gratis."

## Niet te verifiëren

1. **De twee belastinggrenzen (€ 15.971,43 en € 22.385)**: alleen bij Student at work bevestigd (feitencontrole), niet bij de FOD Financiën (captcha, niet omzeild). Wikifin noemt alleen de belastingvrije som van € 11.550 en geen bedrag voor "ten laste".
2. **Of die grenzen gelden voor loon na de 650 uur** en of de grens voor "ten laste" voor alle gezinnen dezelfde is: niet gevonden.
3. **30 september voor de RSZ na een diploma in juni**: overgenomen uit de eigen feitencontrole (J17), niet zelf geopend.
4. **Vlaanderen.be en de Groeipakketgids (J6)**: niet opnieuw geopend; de regel "samen hoogstens 80 uur" steunt op de citaten van 23 december.
5. **Gevolg van wegblijven zonder opzeg** (vergoeding) en **voorstel van vereenvoudigde aangifte voor jobstudenten**: eigen kennis, geen bron geopend.
6. **Minimumloon € 10,7158** (leerkrachtentekst) en de regel voor 15-jarigen sinds 4 mei 2026: niet nagekeken.
7. **Gratis lidmaatschap van een vakbond voor studenten**: niet nagekeken.
8. **Politie.be (J18)**: de feitencontrole las die bron zelf al via een samenvattend model; niet opnieuw geopend.
9. **Tijd**: geen meting met echte duo's; de inschatting in deel 4 is een woordtelling plus oordeel.
10. **Leerkrachtenblad (pdf)**: bestaat nog niet.
11. Mijn drie citaten zijn gelezen via een samenvattend model uit een opgeslagen kopie (22 en 23 december 2026), niet teken voor teken vergeleken.
