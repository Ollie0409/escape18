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
- **Vervangen door afwijking 4** zodra die is gemerged: de lesschermen van v1.1 blijven bereikbaar op het reserveadres `route-18-v11/`. Sterren, leestijd, "Kijk hier" na een tik en de rangkaart zitten ook in v1.2; de drempels van de rang veranderen (afwijking 4).

## 3. Rustige stijl op de les/-infopagina's en een startzin voor docenten (januari 2027)

- **Wanneer:** vanaf de merge van PR #143 (branch `claude/site-kwaliteit`), vóór de pilotlessen van januari 2027.
- Gemerged: 18 december 2026, via PR #143 (squash-merge naar main)
- **Wat, onderdeel a (stijl en beweging):** de nieuwe stijl en beweging (`assets/polish.css` en `assets/polish.js`) gelden ook op de `les/`-infopagina's voor docenten. De lesschermen van leerlingen (zoals `route-18/index.html` en `verzekerd/index.html`) laden polish niet. Voor leerlingen verandert er dus niets. De HTML van de `les/`-pagina's is niet gewijzigd.
- **Wat, onderdeel b (startzin):** de startzin voor docenten staat vanaf de merge op `docenten/index.html` en `en/teachers.html`, en in de docentenmaterialen en docentmails voor lessen vanaf januari 2027. De zin is: "Zeg bij de start: de eerste vier vragen laten zien wat je nu al weet. Aan het eind krijg je vergelijkbare vragen. Dan zie je wat je geleerd hebt." Dit geldt voor alle lessen, ook Verzekerd. Lessen in december 2026 kregen de zin niet.
- **Niet veranderd:** de vragen, de antwoorden, de start- en eindcheck, de slotcodes en de meting zelf.
- **Waarom:** de rustigere stijl maakt de infopagina's beter leesbaar (geen tekst die onzichtbaar is tot je scrolt) en is makkelijker te onderhouden. De startzin zegt leerlingen vooraf dat er aan het eind vergelijkbare vragen komen.
- **Gevolg voor de meting en de analyse:** de startzin is een verandering in de docentinstructie bij een gemeten onderdeel (H1 en H2). Per les wordt in het pilotregister vastgelegd of de startzin is gebruikt. In het rapport worden de resultaten met en zonder startzin apart getoond. De vooraf vastgelegde maat en de drempels veranderen niet.
- **Beperking:** de stijlwijziging op `les/` heeft geen gemeten onderdeel geraakt. Er wordt geen bewering gedaan over wat de startzin oplevert.

## 4. Route 18 versie 1.2 "Het kantoor van de decaan" en één A4 voor de docent (voorbereid 18 december 2026, ingaand bij de merge)

- **Wanneer:** voorbereid op 18 december 2026 (plan voor de lessen van januari). Mergeregel van Olivier: v1.2 gaat alleen live als hij op elk punt minstens gelijk is aan v1.1 en duidelijk beter op uitdaging en afwisseling. Branch `claude/route18-v12`, concept-PR #146. Besloten en gemerged: [datum en PR-nummer bij de merge]. Geldt voor alle pilotlessen Route 18 na de merge. Wordt er niet gemerged vóór een klas, dan speelt die klas v1.1 (afwijking 2). Een merge na 2 januari alleen als de tests minstens 4 schooldagen vóór de eerste les van een school groen zijn, de speeltest gedaan is en de docent het nieuwe materiaal minstens 3 schooldagen vóór de les heeft. Anders speelt die school v1.1. Dit ligt vast vóór de januaridata, zodat het geen keuze op uitkomst wordt.
- **Versies in de logs:** tot nu `route-18-v1.0-...` en `route-18-v1.1-20261218-3151163`; vanaf deze afwijking `route-18-v1.2-20261218-` met de hash van data en sjabloon, nu `route-18-v1.2-20261218-d346547` (sleutel `route-18` in `tools/lesfabriek/src/pages.json`, veld `build`). Elk event draagt zijn versie in de kolom `version`.
- **Reserveadres:** v1.1 blijft bereikbaar op `route-18-v11/`. Die pagina heeft precies de lesdata en de lesschermen van v1.1, dezelfde versie in de events (`route-18-v1.1-20261218-3151163`) en hetzelfde product (`escape18-route-18`). Ze staat niet in de sitemap, heeft geen link op de site en heeft `noindex`. Het adres staat op de achterkant van de A4 voor de docent.

### Wat verandert

**A. Route 18, lesschermen versie 1.2.** Het deel `rooms` van de lesdata is nieuw. De kamers heten zaken en hebben nieuwe ids, net als alle puzzels, zodat de tabellen per vraag van v1.0, v1.1 en v1.2 nooit mengen.
1. Een korte proloog na de startcheck: het verhaal (het tweetal neemt het kantoor van de decaan over) en het waartoe. De rollen (lezer en klikker, wissel per zaak) staan bij zaak 1, de spelregels op het startscherm, vóór de klastimer. Boven de startcheck staat de startzin van afwijking 3 nu ook op het scherm, en de zin erboven zegt "voordat jullie aan de zaken beginnen" in plaats van "de kamers in gaan". De checkvragen zelf veranderen niet.
2. Vier zaken in deze volgorde: de routekaart (diploma en vervolgopleiding), het archief (stoppen vóór 1 februari), de deadlines (aanmelddata) en kijken en proeven (open dag, meeloopdag, proefstuderen). De zaak over stoppen vóór 1 februari staat bewust vooraan, zodat bijna elk tweetal hem speelt.
3. Elke zaak heeft twee puzzels voor iedereen en één bonuspuzzel. De puzzels hebben vier vormen: sorteren (elke regel in een vak), fouten aantikken in een document (het aantal fouten staat er altijd bij), een keuze met voorwaarden of een antwoord in een chat, en twee zinnen kiezen. De documenten komen van verzonnen afzenders; er is geen nagemaakt scherm van DUO, Studielink of de overheid.
4. Na een fout ziet het tweetal hoeveel delen goed waren, een tip en een zin over het gevolg in het verhaal. De keuzes blijven staan. Daarna 10 seconden lezen, zoals in v1.1. Bij sorteren en fouten aantikken kan het tweetal dan op Toon wat nog niet klopt tikken: de regels of tikken van de eerste poging die niet klopten, worden gemarkeerd (niet live bij een nieuwe keuze). Dat telt als hint, net als Toon waar het staat in v1.1, en gaat zo in het bestaande veld `hint` van het event; de ster was na de fout al weg, en een halve ster (A7) is er dan ook niet meer. Na twee fouten het goede antwoord, per regel.
5. Een bonuspuzzel krijgt alleen een tweetal dat minstens 90 seconden voor ligt op de richttijd (`bonusLeadSec` 90). Een tweetal dat achter ligt of er net op zit, ziet hem niet. Een bonuspuzzel kan de rang alleen hoger maken, nooit lager.
6. Elke zaak eindigt met een briefje met een cijfer en "Dit neem je mee", zonder invulveld. De archiefkast gaat open met de cijfers in de volgorde van een jaarplanner op de kast. De slotcode blijft 4379.
7. Sterren en rang op nauwkeurigheid. In één keer goed zonder hint: een ster. Pas bij de tweede poging goed, zonder hint en zonder hulpknop (Toon waar het staat, Toon wat nog niet klopt): een halve ster. De rang telt punten (ster 1, halve ster 0,5) per aantal gemaakte puzzels: goud vanaf 75 procent (6 van 8), zilver vanaf 50 procent (4 van 8). Telt het met de bonuspuzzels hoger uit, dan telt dat. In v1.1 telde alleen een hele ster, goud vanaf 90 procent en zilver vanaf 75 procent. Gestopt voor de kast? Dan telt het aandeel van de gemaakte puzzels, als minstens de helft gemaakt is. De halve ster volgt uit de bestaande velden `tries` en `hint` van het event `answer`; er komt geen veld bij.
8. Eén klastimer van 24 minuten (de keuze voor 20, 30 of 40 minuten is weg) en één stopmoment: staat de klastimer op 00:00, dan gaat elk tweetal via We stoppen naar de eindcheck. Op het bord een richttijd per zaak (klaar bij 19:00, 15:00, 11:00 en 07:00).
9. Speeltestmodus (`?speeltest=1`): voor een speeltest buiten de pilot. Er wordt niets verstuurd of bewaard.
10. Leesbaarheid voor trage en zwakke lezers (review 18 december 2026): bij sorteren en fouten aantikken staan de regels boven de puzzel en de knop Controleer eronder, op een Chromebook (1366 x 768) binnen anderhalf scherm; korte regels staan vanaf 861 px op één rij; op een telefoon staan de vakken naast elkaar. Kortere teksten in B1 (proloog, opdrachten, tips, gevolgen, uitleg, Dit neem je mee). Na een antwoord staan de bronnen achter één tik (Bronnen) en de lijst per regel alleen na een fout. Geen feit dat een checkvraag nodig heeft, is weggehaald (`checkoverlap.py` blijft groen).
11. Inhoud na de factcheck van 18 december 2026: de 1-februariregel noemt de prestatiebeurs van dat eerste jaar (basisbeurs, aanvullende beurs en reisproduct) en dat de gewone regel een diploma binnen 10 jaar vraagt; het studiejaar is dat van hbo en universiteit; te laat aanmelden geeft "meestal" geen recht meer op toelating (bij het mbo geldt de weigergrond niet voor wie kwalificatieplichtig is); zaak 1 vraagt naar het juiste diploma (Fysiotherapie heeft een numerus fixus); de flyer in bonus 4c is te controleren met de open dag op de site van De Duinen.
12. Beloning en voortgang (review 19 december 2026): bovenaan staan vier sloten van de archiefkast; elk briefje opent er één ("2 van 4 open"). Onder de kop staat na elke stap één regel: waar het tweetal is, wat het net bereikte en wat nu komt, met wie er leest (de lezer wisselt per zaak van links naar rechts). Het intro van elke zaak toont een voortgangsbalk. Korte animaties (200 tot 600 ms, nooit wachten, klikken kan meteen): bij goed een stempel en kleine punten bij de ster, een slot dat opengaat, en een korte overgang tussen puzzels en zaken; bij fout alleen een rustige overgang. Met beweging uit alleen een korte fade. De score bij de kast (punten, gemaakte puzzels, rang, seconden over) staat in de pagina klaar voor een latere ronde na de kast; er wordt niets extra verstuurd.

**B. De docent: één A4.** `pilotpakket/route-18-spelleiderskaart.pdf` (bron `tools/spelleiderskaart-route-18.html`), voor en achter: de spelleiderskaart voor v1.2 (45 minuten; minuut 0 tot 2 de klasvideo of de voorleestekst daarvan, zonder datum of regel vóór de startcheck, gelijk aan het lesplan op het docentenscherm), het waartoe, de startzin, een haak aan LOB (een voorstel, geen koppeling aan een examenprogramma), een activiteit ervoor en erna, en wat de docent doet als de les uitvalt. Versie 1.2 is voor havo en vwo, niet voor vmbo-t. Docentblad, checklist dag 1 en pilotpakket zijn opnieuw gemaakt.

### Wat gelijk blijft

- De start- en eindcheck, vorm A en B (C1 tot C4, XA, B1 tot B4, XB): tekst, opties, sleutels en volgorde, byte voor byte. sha256 van het deel `check` zoals het in de pagina staat: `5b093514d1279705edb8d351f62da4661bc8968024bee3692c4503e5a440dcf8` (gelijk in v1.0, v1.1 en v1.2).
- De vorm van de events: dezelfde types en alleen bestaande velden met hetzelfde type. De lijst met toegestane velden in het sjabloon is tekst voor tekst gelijk. Bij sorteren is `choice` een lijst korte codes (regel en vak), bij fouten aantikken een lijst regelcodes; dat paste al in het veld. Het optionele veld `clue` in het event `room` stuurt v1.2 niet, omdat er geen invulveld per zaak is. De privacytekst zegt dat nu ook op vier plekken (`privacy.html`, `en/privacy.html`, `ict-en-privacy.html` en het docentenscherm): het eerst gekozen antwoord is een letter, een getal of een lijstje korte codes, nooit getypte tekst. Wat er wordt bewaard, is gelijk aan v1.1.
- `tools/e18_analyse.py`, de slotcode 4379, de leerdoelen, de terugblik en het feedbackblok.
- De vijf andere lessen op `belasting-terug.html.tpl`: dezelfde bytes en versies.
- Bewijs: `tests/e2e/specs/route18-v12.spec.mjs` (checks tegen een bevroren kopie van `main` en tegen `main` zelf, events, alle puzzelvormen, toetsenbord, axe, 360 px, beweging uit, trage processor) en `tests/e2e/specs/route18-v11.spec.mjs` op het reserveadres.

### Geen les op de toets

De puzzels oefenen dezelfde begrippen als de checks, maar nemen geen formuleringen, sleutels of afleiders van de checkvragen over. `tools/lesfabriek/checkoverlap.py` toont per checkvraag dat geen tekst die leerlingen in de les zien een woordgroep van 5 of meer woorden uit die vraag of zijn opties overneemt, plus een vaste lijst woordgroepen uit de review (zoals "sfeer proeven" en "speciaal voor"). `make.py check` draait die controle. De regel "na mbo 4 kun je ook verder in het mbo" is bewust niet toegevoegd: die zou de sleutel van B1 aanleren. Dezelfde controle vindt in de kamers van v1.0 en v1.1 wel woordgroepen uit zes checkvragen; dat geldt dus ook voor de klassen van december.

### Gevolg voor de meting en hoe de analyse dit scheidt

Deze regels liggen vast vóór de eerste gegevens van januari.

- **Hoofduitkomst.** De vooraf vastgelegde analyse (`tools/e18_analyse.py`, H1 en H2) blijft de hoofduitkomst en draait ongewijzigd over alle klassen van Route 18, alle versies samen. Dat is "Route 18 in meer versies", niet één les; zo schrijven we het ook op.
- **Per versie, beschrijvend.** Daarnaast rapporteren we per versie (v1.0, v1.1 als die gespeeld is, v1.2): de uitkomst op de checks, de uitval en de speeltijd. Een uitspraak over v1.2 apart doen we alleen bij minstens 3 meetellende klassen met v1.2 van minstens 2 scholen (dezelfde regel als in paragraaf 5 van de voorregistratie, nu per versie); anders alleen cijfers per klas. De regel "3 klassen van 2 scholen" voor een uitspraak over Route 18 als les blijft gelden over alle versies samen.
- **Hoe de inhoud tot stand kwam.** De nieuwe puzzels zijn ontworpen nadat we de resultaten per checkvraag van december hadden gezien, en geven extra oefening bij de begrippen die toen het zwakst waren. Daarom vergelijken we de versies niet als effect, en zeggen we nergens dat v1.2 beter werkt of leuker is.
- **Meer speeltijd, later meten.** De speeltijd tot het slot wordt naar verwachting ruim anderhalf keer zo lang als in v1.0. De eindcheck valt daardoor later in de les. Ook dat kan de uitkomst raken.
- **Niet iedereen oefent alles.** De bonuspuzzels krijgt alleen wie voor ligt, en wie bij 00:00 niet klaar is, stopt. Het bsa wordt alleen in een bonuspuzzel (2c) geoefend; op de standaardroute staat het in Dit neem je mee van zaak 2 ("Bsa: na jaar 1 hoor je of je door mag. Negatief? Een andere opleiding mag meestal wel."). Uitval (tweetallen zonder eindcheck) en de tijd tot de eindcheck rapporteren we per versie. De maat rekent over tweetallen met beide checks; als in een versie meer tweetallen uitvallen, zeggen we dat erbij.
- **v1.1 is misschien nergens gespeeld.** Gaat v1.2 live voor de eerste januariles, dan is v1.1 mogelijk in geen enkele klas gespeeld. Dat staat dan in het rapport.
- **Rang.** De drempels en de halve ster zijn anders dan in v1.1 (zie A7). Sterren en rang zijn tussen versies niet vergelijkbaar.
- **Startzin.** In v1.2 staat de startzin voor elke klas op het scherm. Een vergelijking met en zonder startzin is bij Route 18 v1.2 dus niet mogelijk.
- **Plezier, "geleerd" en kamercijfers.** Alleen per versie, nooit samengevoegd, nooit als "voor en na de verbetering".
- **H3 en H4.** De activiteit erna kan de terugblik raken. Per klas leggen we vast of die is gedaan; H3 rapporteren we per conditie.
- **Geen wissel op uitkomst.** We wisselen niet van versie op basis van resultaten. Alleen bij een technische storing gaat een klas naar het reserveadres (v1.1) of naar papier; dat staat per klas in het pilotregister. Kiest Olivier ervoor om bij één school een deel van de klassen v1.1 en een deel v1.2 te laten spelen, dan gebeurt de verdeling door loting vóór de eerste les van die school, en staat dat hier en in het pilotregister.

### Waarom

Onderbouwd met de eerste lesdata van december, de exittickets en een docentmail: voor een deel van de tweetallen te makkelijk, weinig afwisseling, veel tijd over, een onduidelijke start. De cijfers staan in het interne pilotregister en komen in het rapport van 26 februari. Deze afwijking gaat over de manier van spelen. Ze is geen bewering over wat de les oplevert.

### Beperking

Versie 1.2 is vóór januari niet in een klas gespeeld. Wel getest met geautomatiseerde tests en een tijdmodel dat is afgesteld op de tijden van v1.0. De speeltest met jongeren buiten de pilot (datum en uitkomst in het pilotregister, zonder gegevens te bewaren) is een voorwaarde voor de merge.

### Opnieuw draaien, per versie

- Hoofdanalyse, ongewijzigd: `python3 -I tools/e18_analyse.py events.csv --us --lessen . --uit resultaten`.
- Itemanalyse per versie: filter `events_iso.csv` op de kolom `version` (begint met `route-18-v1.0-`, `route-18-v1.1-` of `route-18-v1.2-`) en draai `tools/itemanalyse.py` met `--les` naar de pagina van die versie: v1.0 `git show 2b0b5e6:route-18/index.html`, v1.1 `route-18-v11/index.html`, v1.2 `route-18/index.html`.
