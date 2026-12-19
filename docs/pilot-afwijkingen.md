# Afwijkingen tijdens de pilot

Afwijkingen van de lessen ten opzichte van de voorregistratie (`tools/voorregistratie.html`, v1.0, 8 december 2026). De voorregistratie zelf blijft ongewijzigd. Nieuwe afwijkingen komen onderaan, met datum en reden.

## 1. Woordkeuze in kamerteksten Route 18 en Verzekerd na je 18e (10 december 2026)

- **Wanneer:** 10 december 2026, branch `claude/pilot-wording-fixes`. Samengevoegd vóór de eerste pilotles van woensdag 16 december 2026.
- Gemerged: 11 december 2026, via PR #124 (commit 265f8ac)
- **Wat:** alleen teksten in de kamers, niet in wat gemeten wordt.
  - Route 18, kamer 1 (vraag `havo`, Lina): situatie, vraag en uitleg onder de vraag maken duidelijk dat het om haar diploma gaat, niet om wat ze leuk vindt.
  - Route 18, kamer 2: uitleg van vraag `laat` legt "studiekeuzecheck" uit; "Dit neem je mee" zegt dat dezelfde data gelden in het eigen examenjaar voor wie nog geen eindexamen doet.
  - Route 18, kamer 3 (vraag `bsa`): de vraag zegt dat twee zinnen kloppen, de hint noemt dat aantal niet meer. "Dit neem je mee" zegt duidelijker wat er met de maanden studiefinanciering gebeurt.
  - Route 18, "Snel klaar?": de naam Noor is Mila geworden (Noor hoort bij Verzekerd).
  - Verzekerd, kamer 3: vraag `vrijwillig` vergelijkt met "zonder vrijwillig eigen risico" in plaats van "nu" en noemt de premiekorting; vraag `verwacht` zet de uitleg van "verwacht schadebedrag" in de situatie.
- **Niet veranderd:** start- en eindcheck vorm A en B (C1 tot C4, XA, B1 tot B4, XB), de terugblik, alle antwoordopties, alle goede antwoorden, de slotcijfers en de slotcodes (Route 18: 4379, Verzekerd: 2348). Gecontroleerd met een diff tegen `main` (36401ea): het deel `check` van beide lesbestanden is byte voor byte gelijk.
- **Waarom:** feedback van een docent die Route 18 in de klas zag (Lina, bsa) en de inhoudelijke review en de review van lesontwerp van 10 december 2026. De pilot loopt van havo 4 en vwo 4 tot vwo 6, dus een zin in kamer 2 gaat nu ook over wie nog geen eindexamen doet.
- **Gevolg voor de meting:** geen gevolg voor H1 tot H4. H1 en H2 gebruiken de start- en eindcheck, H3 gebruikt de terugblik en H4 gebruikt de docentvraag (`tools/voorregistratie.html`). De gewijzigde kamerteksten horen bij geen van die vier, dus er verandert geen invoer van een hypothese. De beschrijvende cijfers per kamervraag in het klasrapport (zoals "in één keer goed") horen bij deze tekst. Omdat de wijziging vóór de eerste les is gedaan, krijgen alle pilotklassen dezelfde versie.
- **Versies in de logs:** `route-18-v1.0-20261211-6a96b40` en `verzekerd-20261210-c00fdb5-e700e45`. Docentblad, Kamers op papier, pilotpakket en checklist dag 1 van beide lessen zijn opnieuw gemaakt.
- **Oude PDF's:** docenten kunnen sinds 7 december PDF's met de oude kamerteksten hebben ontvangen of geprint. Het verschil zit alleen in de woorden van de kamers, niet in antwoorden, codes of gemeten vragen. Het nieuwe pilotpakket en docent.pdf staan online op hetzelfde adres.

## 2. Route 18 versie 1.1 "nauwkeurigheid telt" en de spelleiderskaart (18 december 2026, ingaand bij de eerste januariles)

- **Wanneer:** besloten op 18 december 2026 door Olivier ("Build now, live in January"). Branch `claude/route18-v11`, concept-PR #142 "Route 18 v1.1: nauwkeurigheid telt (pilotafwijking januari)". Geldt vanaf de eerste pilotles van januari 2027, voor alle januariklassen met Route 18.
- Gemerged: 18 december 2026, via PR #142 (squash-merge naar main). Let op: `tools/lesfabriek/README.md` noemt een bevriezing van de lessjablonen van 2 tot en met 9 januari. Merge dus vóór 2 januari, of leg een uitzondering vast.
- **Versies in de logs:** tot nu `route-18-v1.0-20261211-6a96b40`; vanaf deze afwijking `route-18-v1.1-20261218-3151163` (de precieze waarde staat in `tools/lesfabriek/src/pages.json`, sleutel `route-18`, veld `build`). Elk event draagt zijn versie in de kolom `version`.

### Wat verandert

**A. De les (versie 1.1, alleen Route 18).** Route 18 heeft een eigen lessjabloon gekregen (`tools/lesfabriek/src/engine/route-18.html.tpl`, een kopie van `belasting-terug.html.tpl`). De nieuwe code werkt alleen met de velden `accuracy` en `guideMin` in de lesdata van Route 18. De vijf andere lessen op `belasting-terug.html.tpl` zijn byte voor byte gelijk gebleven, met dezelfde versie in de logs.

1. **Sterren in beeld (B1).** Bovenaan in de balk staat "★ 7 van 9": vragen in één keer goed, zonder hint, van de gemaakte vragen. Een ster is dus hetzelfde als "In één keer goed (zonder hint)" op het eindscherm van v1.0. Na een goed antwoord in één keer staat er "Een ster erbij!" en vliegt een ster naar de teller. Op een scherm smaller dan 480 px vliegt de ster alleen als de balk in beeld is; anders popt alleen "Een ster erbij!". Goed na een fout geeft een rustig vinkje zonder ster; een fout geeft een korte schud, zonder rood flitsen. Bij de knop Hint staat "Een hint kost de ster van deze vraag."
2. **Rang op nauwkeurigheid, nooit op tijd (B1).** Goud vanaf 90 procent van de vragen in één keer goed (bij 12 vragen: 11 of 12), zilver vanaf 75 procent (9 of 10), anders brons. Gestopt voor het slot? Dan telt het aandeel van de gemaakte vragen, en alleen als minstens de helft gemaakt is. Onderbouwd met de eerste lesdata van december; de cijfers staan in het interne pilotregister en komen in het rapport van 26 februari.
3. **"Kijk hier" pas na tikken (B2).** Na één fout verschijnt "Kijk hier" niet meer vanzelf. Pas na een tik op "Toon waar het staat", en dat telt als hint: `hint: true` in het event `answer` (bestaand veld, geen nieuw veld). Na twee fouten blijft alles zoals in v1.0: "Toon waar het staat", 8 seconden lezen, dan het goede antwoord. Die tik telt niet als hint, zoals in v1.0.
4. **Een fout kost tijd (B3).** Na een fout leest het tweetal eerst 10 seconden ("Lees eerst de regel.", zonder getal in de tekst; de ring telt de seconden af). De antwoorden zijn dan op slot, net als bij de bestaande wachtstap na twee fouten. Daarna: "Kies nu opnieuw." De statusregel is een `aria-live`-regio. Een ring telt de seconden af. Er knippert niets; bij `prefers-reduced-motion` beweegt de ring niet, de seconden en de tekst blijven.
5. **Richttijd op het bord (B9).** In de projectiemodus is de richttijd 4 minuten per kamer in plaats van 6: kamer 1 klaar bij 20:00, kamer 2 bij 16:00, kamer 3 bij 12:00, kamer 4 bij 08:00. Daarna de regel "Eindcheck, daarna Snel klaar?" tot 00:00. De klastimer blijft 24 minuten (met de timer van 30 minuten ook 4 minuten per kamer).
6. **Een echt einde: de rangkaart (B10).** Gaat het slot open, dan volgt een korte scène van ongeveer 3,5 seconden: de wieltjes van een hangslot rollen naar vier sterren, het slot springt open met een korte explosie van deeltjes, dan komt de rangkaart: "Route 18", een medaille (brons, zilver of goud), de sterren die één voor één vollopen en het aantal, bijvoorbeeld "11 van 12 in één keer goed". Daarna komt de knop "Naar de eindcheck" en die krijgt de focus. Een tik op het scherm slaat de scène over. Bij `prefers-reduced-motion` staat de kaart er meteen, zonder beweging, en komt de knop na 1,5 seconden. De slotcode staat nergens in de scène, ook niet op de wieltjes: die tonen alleen vormen en sterren (besluit controlekamer, 18 december: buren kunnen meekijken). Ook de kaart en het eindscherm tonen geen slotcode. De kaart is gemaakt om aan de docent of aan elkaar te laten zien en past op een foto. Er staan geen namen, geen klascode, geen school en geen slotcode op. Er is geen deelknop en er zijn geen links. Het eindscherm toont dezelfde kaart, in plaats van de grote slotcijfers van v1.0.
7. **Teksten.** "Zo werkt het" op het startscherm, de regels op het bord, "Probleem? Een tweetal zit vast" op het docentenscherm, de tip voor de docent (docentblad en pilotpakket) en de richttijd in het pilotpakket beschrijven nu v1.1. Docentblad, checklist dag 1 en pilotpakket van Route 18 zijn opnieuw gemaakt.

**B. De docent: de spelleiderskaart.** Eén A4 om voor te lezen en te volgen: `pilotpakket/route-18-spelleiderskaart.pdf` (bron: `tools/spelleiderskaart-route-18.html`). Hij past de kaart uit de plezieranalyse van 18 december aan op v1.1:
- missie, sterren en rang, doeltijd (slot open voordat de timer op 08:00 staat, gelijk aan de richttijd op het bord) en de regel "overleg eerst";
- de sterren staan nu in beeld, dus de streepjes op papier zijn weg; "Kijk hier" komt pas na een tik;
- taken voor snelle tweetallen (valkuil, expert, strookje) zonder nieuwe feiten;
- **klasuitdaging zonder geld:** het doel is zo veel mogelijk tweetallen met goud. Bij "Score" gaan de handen omhoog voor goud (alleen goud, geen vraag naar brons), en de docent schrijft het aantal tweetallen met goud op het bord, zonder namen. De docent kiest zelf of hij er iets kleins aan toevoegt. Geldprijzen horen niet bij deze afwijking (apart besluit van Olivier);
- bij de startcheck één zin over het waartoe van de beginvragen (toezegging van Olivier aan een docent): "De eerste vier vragen laten zien wat je nu al weet. Aan het eind krijg je vergelijkbare vragen. Dan zie je wat je geleerd hebt.";
- 3 vaste minuten feedback aan het eind, na de nabespreking, met laptops open;
- niet doen: geen nieuwe data of regels, de slotcode niet voorlezen, geen namen bij de rang.

### Waarom

Onderbouwd met de eerste lesdata van december; de cijfers staan in het interne pilotregister en komen in het rapport van 26 februari. In v1.0 stonden tijd en score niet in beeld, gaf het bord 6 minuten per kamer en leidde een open slot meteen naar een toets.

De eerste lesdata zijn een signaal, geen bewijs. Deze afwijking gaat over plezier en manier van spelen; ze is geen bewering over wat de les oplevert.

### Wat gelijk blijft

- De start- en eindcheck, vorm A en B (C1 tot C4, XA, B1 tot B4, XB): tekst, opties, sleutels en volgorde, byte voor byte.
- De kamervragen: vraagteksten, antwoord-ids, opties, goede antwoorden, de slotcijfers en de slotcode 4379. Het hele deel `rooms` van de lesdata is byte voor byte gelijk.
- De vorm van de events: dezelfde types en alleen bestaande velden met hetzelfde type. Er is geen veld bij gekomen.
- De terugblik, Kamers op papier, het antwoordblad, de klastimer van 24 minuten en het lesplan.
- Bewijs: `tests/e2e/specs/route18-v11.spec.mjs` vergelijkt de checks en de kamervragen van v1.1 met een bevroren kopie van `main` (2b0b5e6, `tests/e2e/lib/route-18-v1.0-frozen.json`) en, als de git-geschiedenis er is, met `main` zelf. sha256 van het deel `check` zoals het in de pagina staat: `5b093514d1279705edb8d351f62da4661bc8968024bee3692c4503e5a440dcf8`; van het deel `rooms`: `8b1c1fcf29e970f35cf5cacce870ac59328daad55c62cd9592ffbf40d674652a`. Beide zijn gelijk in v1.0 en v1.1.

### Gevolg voor de meting en hoe de analyse dit scheidt

- **Twee condities.** v1.0 zonder spelleiderskaart (de klassen van 18 december) en v1.1 met spelleiderskaart (de januariklassen). In januari komen de les en de kaart samen. Hun effecten zijn dus niet van elkaar te scheiden; we rapporteren ze als één conditie. Gebruikt een docent in januari de kaart niet, dan noteren we dat per klas in het pilotregister (kolom "spelleiderskaart: ja/nee") en wordt die klas een eigen conditie.
- **Leren (H1 en H2).** De gemeten vragen zijn gelijk, maar de conditie kan het leren beïnvloeden ("overleg eerst", minder gokken). Het vooraf vastgelegde script (`tools/e18_analyse.py`) draait ongewijzigd over alle klassen; dat blijft de hoofdanalyse. Daarnaast rapporteren we beschrijvend per versie (kolom `version`: begint met `route-18-v1.0-` of `route-18-v1.1-`; het script toont al de versie per klas) en per conditie. Geen uitspraak op basis van alleen één conditie zonder dat te zeggen.
- **Plezier en "geleerd".** In de klassen met de kaart komt de feedback pas na de nabespreking, in 3 vaste minuten. Die cijfers zijn dus niet vergelijkbaar met de cijfers van december. We rapporteren plezier en "geleerd" alleen per versie en conditie, nooit samengevoegd en nooit als "voor en na de verbetering".
- **Kamercijfers.** "In één keer goed", hints, pogingen en tijden per vraag en per kamer zijn tussen v1.0 en v1.1 niet vergelijkbaar: na één fout is "Toon waar het staat" nu een hint, en elke fout kost 10 seconden. De itemanalyse (`tools/itemanalyse.py`) en de klasresultaten rapporteren we per versie.
- **H3 en H4** (terugblik en docentvraag) gebruiken geen invoer die verandert. We noteren wel per klas de conditie.

## 3. Rustige stijl op de les/-infopagina's en een startzin voor docenten (januari 2027)

- **Wanneer:** vanaf de merge van PR #143 (branch `claude/site-kwaliteit`), vóór de pilotlessen van januari 2027.
- Gemerged: 18 december 2026, via PR #143 (squash-merge naar main)
- **Wat, onderdeel a (stijl en beweging):** de nieuwe stijl en beweging (`assets/polish.css` en `assets/polish.js`) gelden ook op de `les/`-infopagina's voor docenten. De lesschermen van leerlingen (zoals `route-18/index.html` en `verzekerd/index.html`) laden polish niet. Voor leerlingen verandert er dus niets. De HTML van de `les/`-pagina's is niet gewijzigd.
- **Wat, onderdeel b (startzin):** de startzin voor docenten staat vanaf de merge op `docenten/index.html` en `en/teachers.html`, en in de docentenmaterialen en docentmails voor lessen vanaf januari 2027. De zin is: "Zeg bij de start: de eerste vier vragen laten zien wat je nu al weet. Aan het eind krijg je vergelijkbare vragen. Dan zie je wat je geleerd hebt." Dit geldt voor alle lessen, ook Verzekerd. Lessen in december 2026 kregen de zin niet.
- **Niet veranderd:** de vragen, de antwoorden, de start- en eindcheck, de slotcodes en de meting zelf.
- **Waarom:** de rustigere stijl maakt de infopagina's beter leesbaar (geen tekst die onzichtbaar is tot je scrolt) en is makkelijker te onderhouden. De startzin zegt leerlingen vooraf dat er aan het eind vergelijkbare vragen komen.
- **Gevolg voor de meting en de analyse:** de startzin is een verandering in de docentinstructie bij een gemeten onderdeel (H1 en H2). Per les wordt in het pilotregister vastgelegd of de startzin is gebruikt. In het rapport worden de resultaten met en zonder startzin apart getoond. De vooraf vastgelegde maat en de drempels veranderen niet.
- **Beperking:** de stijlwijziging op `les/` heeft geen gemeten onderdeel geraakt. Er wordt geen bewering gedaan over wat de startzin oplevert.

## 5. Verzekerd na je 18e versie 1.1: alleen teksten in de kamers (besloten 18 december 2026)

- **Wanneer:** besloten op 18 december 2026 (plan voor de lessen van januari). Branch `claude/verzekerd-teksten`, concept-PR #145. Gemerged: [datum bij de merge], via PR #145 (squash-merge naar main). Geldt voor alle pilotlessen Verzekerd na de merge. Nummer 4 is Route 18 versie 1.2; die afwijking staat in een eigen PR (#146). Wordt die niet gemerged, dan blijft nummer 4 leeg en houdt deze afwijking nummer 5, zodat verwijzingen blijven kloppen.
- **Versies in de logs:** tot nu `verzekerd-20261210-c00fdb5-e700e45`; vanaf deze afwijking `verzekerd-v1.1-20261218-1ac41ac` (sleutel `verzekerd` in `tools/lesfabriek/src/pages.json`, veld `build`). De naam heeft nu de vorm van Route 18: les, lesversie, datum en een hash. Elk event draagt zijn versie in de kolom `version`.

### Wat verandert

Alleen teksten in de kamers van `verzekerd/`. Het lessjabloon is niet veranderd.

1. Bij de drie vragen met meer antwoorden staat hoeveel antwoorden goed zijn: "Tik er twee aan."
2. Bij vijf vragen noemt de tip na een fout de denkfout die het vaakst voorkwam, zoals "Kwam je op € 470? Dat kosten de ziekenhuisrekeningen samen." De tip bij de meldtermijn zegt na de factcheck van 18 december 2026 dat je 7 dagen ná 1 oktober telt: "Op 1 oktober zelf melden mag ook. Maar wat is de laatste dag? Tel 7 dagen na 1 oktober."
3. De vraag over het melden van schade zegt eerst dat Noor al een paar dingen heeft.
4. De intro van kamer 1, 2 en 3 is korter: hoogstens drie zinnen. De feiten die een vraag nodig heeft, blijven staan.
5. Het docentenscherm toont lesversie 1.1 en de lijst van wijzigingen. Docentblad, checklist dag 1 en pilotpakket zijn opnieuw gemaakt.

### Wat gelijk blijft

- De start- en eindcheck, vorm A en B: tekst, opties, sleutels en volgorde, byte voor byte. sha256 van het deel `check` zoals het in de pagina staat: `1cd74ce37b3246c20133652147eb664f299a733d1b67e7abefe35bb9a8b61507`.
- Alle antwoordopties en goede antwoorden, de volgorde van de vragen, de cijfers per kamer en de slotcode 2348.
- Het sjabloon `belasting-terug.html.tpl` en de andere vier lessen op dat sjabloon, met hun versies. De Rotterdamse en de Engelse versie van Verzekerd veranderen niet.
- De vorm van de events, `tools/e18_analyse.py`, de terugblik, de klastimer en het lesplan.
- Bewijs: `tests/e2e/specs/verzekerd-teksten.spec.mjs` vergelijkt de checks, de antwoorden en de slotcode met een bevroren kopie van `main` (aae3ecd, `tests/e2e/lib/verzekerd-v1.0-frozen.json`) en, als de git-geschiedenis er is, met `main` zelf.

### Gevolg voor de meting en hoe de analyse dit scheidt

- **Leren (H1 en H2).** De gemeten vragen zijn gelijk. De tips en de kortere intro's kunnen wel invloed hebben op wat tweetallen leren. Het vooraf vastgelegde script draait ongewijzigd over alle klassen; dat blijft de hoofdanalyse. Daarnaast rapporteren we per versie, beschrijvend. Op het moment van dit besluit waren er van Verzekerd geen pilotgegevens met gedeelde antwoorden.
- **Kamercijfers.** "In één keer goed", pogingen en tijden per vraag zijn tussen de versies niet vergelijkbaar. De itemanalyse draait per versie.
- **Analyse.** Het script leest de versie als tekst en toont hem per klas. Een droogloop met verzonnen events van beide versies gaf geen fouten en toonde per klas de juiste versie.
- **Geen wissel op uitkomst.** We wisselen niet van versie op basis van resultaten.

### Waarom

Onderbouwd met de eerste lesdata van december en met exittickets van leerlingen: vragen met meer antwoorden werden vaak met één antwoord beantwoord, bij twee rekenvragen werd vaak dezelfde stap vergeten, en lange intro's kostten leestijd. De cijfers staan in het interne pilotregister en komen in het rapport van 26 februari. Deze afwijking gaat over duidelijkheid van de teksten. Ze is geen bewering over wat de les oplevert.
