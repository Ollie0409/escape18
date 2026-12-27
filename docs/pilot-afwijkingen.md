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

- **Wanneer:** voorbereid op 18 december 2026 (plan voor de lessen van januari). Mergeregel van Olivier: v1.2 gaat alleen live als hij op elk punt minstens gelijk is aan v1.1 en duidelijk beter op uitdaging en afwisseling. Branch `claude/route18-v12`, concept-PR #146. Gemerged: 19 december 2026, via PR #146 (squash-merge naar main). Geldt voor alle pilotlessen Route 18 na de merge. Wordt er niet gemerged vóór een klas, dan speelt die klas v1.1 (afwijking 2). Een merge na 2 januari alleen als de tests minstens 4 schooldagen vóór de eerste les van een school groen zijn, de speeltest gedaan is en de docent het nieuwe materiaal minstens 3 schooldagen vóór de les heeft. Anders speelt die school v1.1. Dit ligt vast vóór de januaridata, zodat het geen keuze op uitkomst wordt.
- **Versies in de logs:** tot nu `route-18-v1.0-...` en `route-18-v1.1-20261218-3151163`; vanaf deze afwijking `route-18-v1.2-20261218-` met de hash van data en sjabloon, nu `route-18-v1.2-20261218-41d0707` (na de ronde leren en belang van 19 december, A14; daarvoor `958534e`, `a4f9d2f` en `d346547`, nooit in een klas gebruikt) (sleutel `route-18` in `tools/lesfabriek/src/pages.json`, veld `build`). Elk event draagt zijn versie in de kolom `version`.
- **Reserveadres:** v1.1 blijft bereikbaar op `route-18-v11/`. Die pagina heeft precies de lesdata en de lesschermen van v1.1, dezelfde versie in de events (`route-18-v1.1-20261218-3151163`) en hetzelfde product (`escape18-route-18`). Ze staat niet in de sitemap, heeft geen link op de site en heeft `noindex`. Het adres staat op de achterkant van de A4 voor de docent.

### Wat verandert

**A. Route 18, lesschermen versie 1.2.** Het deel `rooms` van de lesdata is nieuw. De kamers heten zaken en hebben nieuwe ids, net als alle puzzels, zodat de tabellen per vraag van v1.0, v1.1 en v1.2 nooit mengen.
1. Een korte proloog na de startcheck: het verhaal (het tweetal neemt het kantoor van de decaan over) en het waartoe. De rollen (lezer en klikker, wissel per zaak) staan bij zaak 1, de spelregels op het startscherm, vóór de klastimer. Boven de startcheck staat de startzin van afwijking 3 nu ook op het scherm, en de zin erboven zegt "voordat jullie aan de zaken beginnen" in plaats van "de kamers in gaan". De checkvragen zelf veranderen niet.
2. Vier zaken in deze volgorde: de routekaart (diploma en vervolgopleiding), het archief (stoppen vóór 1 februari), de deadlines (aanmelddata) en kijken en proeven (open dag, meeloopdag, proefstuderen). De zaak over stoppen vóór 1 februari staat bewust vooraan, zodat bijna elk tweetal hem speelt.
3. Elke zaak heeft twee puzzels voor iedereen en één bonuspuzzel. De puzzels hebben vier vormen: sorteren (elke regel in een vak), fouten aantikken in een document (het aantal fouten staat er altijd bij), een keuze met voorwaarden of een antwoord in een chat, en twee zinnen kiezen. De documenten komen van verzonnen afzenders; er is geen nagemaakt scherm van DUO, Studielink of de overheid.
4. Na een fout ziet het tweetal hoeveel delen goed waren, een tip en een zin over het gevolg in het verhaal. De keuzes blijven staan. Daarna 10 seconden lezen, zoals in v1.1. Bij sorteren en fouten aantikken kan het tweetal dan op Toon wat nog niet klopt tikken: de regels of tikken van de eerste poging die niet klopten, worden gemarkeerd (niet live bij een nieuwe keuze). Dat telt als hint, net als Toon waar het staat in v1.1, en gaat zo in het bestaande veld `hint` van het event; de ster was na de fout al weg, en een halve ster (A7) is er dan ook niet meer. Na twee fouten het goede antwoord, per regel.
5. Een bonuspuzzel krijgt alleen een tweetal dat minstens 90 seconden voor ligt op de richttijd (`bonusLeadSec` 90). Een tweetal dat achter ligt of er net op zit, ziet hem niet. Een bonuspuzzel kan de rang alleen hoger maken, nooit lager.
6. Elke zaak eindigt met een briefje met een cijfer en "Dit neem je mee", zonder invulveld. De archiefkast gaat open met de cijfers in de volgorde van een jaarplanner op de kast. De slotcode blijft 4379.
7. Sterren en rang op nauwkeurigheid. In één keer goed zonder hint: een ster. Pas bij de tweede poging goed, zonder hint en zonder hulpknop (Toon waar het staat, Toon wat nog niet klopt): een halve ster. De rang telt punten (ster 1, halve ster 0,5) per aantal gemaakte puzzels: goud vanaf 75 procent (6 van 8), zilver vanaf 50 procent (4 van 8). Telt het met de bonuspuzzels hoger uit, dan telt dat. Zodra een bonuspuzzel gemaakt is, noemen de sterren bovenaan en de rangkaart beide drempels en beide tellingen (bijvoorbeeld "Goud vanaf 6 sterren in de 8 gewone puzzels, of 9 in alle 11"), zodat getal en rang elkaar niet tegenspreken. In v1.1 telde alleen een hele ster, goud vanaf 90 procent en zilver vanaf 75 procent. Gestopt voor de kast? Dan telt het aandeel van de gemaakte puzzels, als minstens de helft gemaakt is. De halve ster volgt uit de bestaande velden `tries` en `hint` van het event `answer`; er komt geen veld bij.
8. Eén klastimer van 24 minuten (de keuze voor 20, 30 of 40 minuten is weg) en één stopmoment: staat de klastimer op 00:00, dan gaat elk tweetal via We stoppen naar de eindcheck. Op het bord een richttijd per zaak (klaar bij 19:00, 15:00, 11:00 en 07:00).
9. Speeltestmodus (`?speeltest=1`): voor een speeltest buiten de pilot. Er wordt niets verstuurd of bewaard.
10. Leesbaarheid voor trage en zwakke lezers (review 18 december 2026): bij sorteren en fouten aantikken staan de regels boven de puzzel en de knop Controleer eronder, op een Chromebook (1366 x 768) binnen ongeveer twee schermen (zaak 2, met het uitgewerkte voorbeeld, is 1,75 scherm); korte regels staan vanaf 861 px op één rij; op een telefoon staan de vakken naast elkaar. Kortere teksten in B1 (proloog, opdrachten, tips, gevolgen, uitleg, Dit neem je mee). Na een antwoord staan de bronnen achter één tik (Bronnen) en de lijst per regel alleen na een fout. Geen feit dat een checkvraag nodig heeft, is weggehaald (`checkoverlap.py` blijft groen).
11. Inhoud na de factcheck van 18 december 2026: de 1-februariregel noemt de prestatiebeurs van dat eerste jaar (basisbeurs, aanvullende beurs en reisproduct) en dat de gewone regel een diploma binnen 10 jaar vraagt; het studiejaar is dat van hbo en universiteit; te laat aanmelden geeft "meestal" geen recht meer op toelating (bij het mbo geldt de weigergrond niet voor wie kwalificatieplichtig is); zaak 1 vraagt naar het juiste diploma (Fysiotherapie heeft een numerus fixus); de flyer in bonus 4c is te controleren met de open dag op de site van De Duinen.
12. Beloning en voortgang (review 19 december 2026): bovenaan staan vier sloten van de archiefkast; elk briefje opent er één ("2 van 4 open"). Onder de kop staat na elke stap één regel: waar het tweetal is, wat het net bereikte en wat nu komt, met wie er leest (de lezer wisselt per zaak van links naar rechts). Het intro van elke zaak toont een voortgangsbalk. Korte animaties (200 tot 600 ms, nooit wachten, klikken kan meteen): bij goed een stempel en kleine punten bij de ster, een slot dat opengaat, en een korte overgang tussen puzzels en zaken; bij fout alleen een rustige overgang. Met beweging uit alleen een korte fade. De score bij de kast (punten, gemaakte puzzels, rang, seconden over) staat in de pagina klaar voor een latere ronde na de kast; er wordt niets extra verstuurd.
13. Eindbaas "Het spreekuur" (Olivier, 19 december 2026; afgesteld na de eindreview van 19 december). Alleen voor een tweetal dat de kast opende, en pas **na de eindcheck**: de eindcheck komt dus op hetzelfde moment als zonder eindbaas, er gaat geen tijd van af en er zit geen extra oefening vlak voor de meting. Snelle vragen tegen de klok, in vier vormen: waar of niet waar, aantikken (het aantal staat erbij; de opties staan elke ronde in een andere volgorde), sorteren, en een nepmail van "DUO" waarin het tweetal de 5 tekens van nep aantikt (afzender, haast, een link om in te loggen, een vraag om gegevens, een taalfout). De rij begint met drie korte vragen en dan de nepmail, zodat ook een traag tweetal de mail haalt. **Starttijd:** 60 seconden plus 5 per ster uit de zaken (een halve ster telt half), hoogstens 120, en nooit meer dan de klastimer bij de open kast nog had. Die starttijd staat vast zodra de kast opengaat en staat daar op het scherm ("Jullie eindbaastijd staat vast: ... Neem de tijd: dat kost geen eindbaastijd."). **Uitloop:** na de klastimer loopt de eindbaas door met de tijd die het tweetal aan de eindcheck besteedde (van de open kast tot het event `end`), hoogstens 3 minuten: de minuten waarin de rest van de klas de eindcheck doet, dus uiterlijk lesminuut 33. Zo heeft elk tweetal na de eindcheck precies de klastijd die er bij de open kast nog was, of de eindcheck nu 30 seconden of 3 minuten duurde, en de eerste ronde krijgt altijd haar hele starttijd. Haast bij de eindcheck levert dus geen speeltijd op. Alleen een tweetal dat de kast laat opende en daarna langer dan 3 minuten over de eindcheck deed, speelt zijn starttijd nog uit na lesminuut 33 (hooguit de starttijd); met minder dan 30 seconden op de klastimer bij de open kast slaat de eindbaas over, met een vriendelijke zin, en dat staat al bij de open kast. Is er na de eindcheck minder ruimte dan de starttijd plus een minuut, dan begint de eindbaas meteen, met één regel uitleg boven de eerste vraag. **Goed:** 15 seconden erbij, maar de klok komt nooit boven de starttijd, en punten; meer goed op rij geeft meer punten per vraag (keer 2 vanaf 3 op rij, keer 3 vanaf 6). **Fout:** bij waar of niet waar 15 seconden eraf (gokken is daar de helft van de keren goed), bij de andere vormen 5; de uitleg blijft staan. In de rij staan evenveel ware als onware uitspraken. De nepmail heeft een eigen klok van 60 seconden; de klok van de rij wacht dan, en na de mail staat de klok stil terwijl het tweetal de tekens leest, met de bron per teken. **Verslagen** is de eindbaas alleen als het tweetal minstens 12 van de 16 leerlingen hielp voordat de tijd op was; dan telt elke seconde over als punt. Is de rij op met minder goed, dan staat er "De rij is klaar", zonder tijdbonus. Op het eind: punten, een rang (Stagiair, Assistent vanaf 60, Decaan vanaf 250, Topdecaan vanaf 500; een rang boven Stagiair vraagt ook meer dan de helft van de antwoorden en tikken goed, zodat geluk met altijd Waar geen rang oplevert), het record op dit apparaat en wat het tweetal nog kan leren; met tijd over kan het tweetal nog een keer spelen, tot het einde van de uitloop. Een knop Pauze zet de klok stil en verbergt de vraag; vanuit de pauze kan het tweetal ook stoppen. Herladen tijdens de eindbaas brengt het tweetal terug in de eindbaas (een lopende ronde gepauzeerd, met de klok zoals die nu staat) of op het eindscherm van de eindbaas, nooit op het startscherm; daarvoor bewaart het tabblad de voortgang tot het eindscherm (sessionStorage, hooguit 60 minuten), en er gaat niets opnieuw weg. Op het bord, in de regels op het startscherm, in de proloog, bovenaan bij de sterren ("eindbaas 85 s", groeit met elke ster) en bij de open kast staat dat de eindbaas komt en dat elke ster tijd oplevert; nergens staat een aansporing om de eindcheck snel te doen. De feiten in de vragen komen uit de zaken, met dezelfde bronnen; de nepmail alleen uit primaire bronnen (duo.nl, fraudehelpdesk.nl, rijksoverheid.nl), met de bron per teken in de lesdata. De mail draagt de stempel "Oefening", heeft geen logo, kleur of huisstijl van DUO en geen link: de knop is een grijs vlak, en er staat alleen de naam duo.nl in een gewone zin ("Vragen? Kijk op duo.nl."); het Gmail-adres heeft een streepje en kan dus niet bestaan. **Er wordt niets van de eindbaas verstuurd**: geen event en geen veld. Alleen het hoogste getal blijft als record in de browser van het apparaat (alleen een getal, zonder code of naam); de privacyteksten zeggen dat op vier plekken. De uitkomst staat in de pagina klaar als `window.E18_BOSS_SCORE`, voor een latere wedstrijdmodus; die stuurt nu niets. De stempel en de klokchip na een antwoord bewegen alleen (schalen en schuiven), ze vervagen niet, zodat hun tekst steeds genoeg contrast heeft; met beweging uit staan ze stil.

14. Leren en belang (review van 19 december 2026, wijzigingen W1, W3, W4, W6, W7, W9, W10 en W11 uit de analyse "leren en belang"; vóór de eerste klas met v1.2, dus geen v1.3). Elke nieuwe zin voor leerlingen staat met een citaat uit een primaire bron (duo.nl, rijksoverheid.nl, studiekeuze123.nl, gelezen op 19 december 2026) in een commentaar `_bron` in de lesdata.
    - **Geen toetstruc (W1).** De tip na een fout in bonuspuzzel 1c zei "Let op woorden als nooit en alleen"; in de les waren 6 van de 7 uitspraken met zulke woorden onwaar, en de foute opties van C1, B1, C3 en B3 zeggen "alleen". De tip wijst nu naar de regels. In de eindbaas is één ware uitspraak met "nooit" (`b-home`: DUO zet nooit een link om in te loggen in een mail).
    - **Waarom en weerleggen (W3).** De uitleg na zaak 2, puzzel 1 zegt waarom de regel bestaat (in je eerste jaar mag je kijken of de opleiding past) en waarom Joep (nieuw studiejaar) wel en Mo (hetzelfde studiejaar) niet. Zaak 3, puzzel 1: selectie of loting bij te veel aanmeldingen, en "dus niet alles gaat via Studielink tot 1 mei". Zaak 4, puzzel 1: een open dag is breed kijken, dus geen meeloopdag. De keuze voor deze drie punten volgt uit de uitkomsten van december (die staan in het besloten logboek tot 26 februari 2027).
    - **Zelf stopzetten (W4).** In de chat met Fenna, in Dit neem je mee van zaak 2 en in twee eindbaasvragen (`b-ov`, `b-stop`): je zet je studiefinanciering zelf stop in Mijn DUO en je studentenreisproduct zelf bij een ophaalautomaat; te laat stopzetten en er toch mee reizen geeft een schuld. Geen bedrag in leerlingtekst; het docentdeel noemt de ov-schuld die DUO op 19 december 2026 gaf (€ 96,09 per halve maand in de eerste maand, daarna € 192,21), met de opmerking dat die per jaar kan wijzigen.
    - **Minder gelijk aan de checks (W6).** Twee eindbaasvragen leken inhoudelijk op C1 en C3: `b-vwo` (met vwo ook naar het mbo, de sleutel van C1) is vervangen door `b-prop` (een hbo-propedeuse kan je soms naar de universiteit brengen), en `b-feb` vraagt nu waaróm de 1-februariregel in drie gevallen niet helpt (na 1 februari, al eerder prestatiebeurs, zelfde studiejaar). Geen rij lijkt meer op C3 of B3.
    - **Zaak 4, puzzel 1 op doel (W7).** De wensen gebruikten bijna de woorden van de kieswijzer; overschrijven werkte. Nu zegt elke leerling in de puzzel wat die wil weten (nog geen keuze, een normale dag tussen de studenten, de stof testen zonder echte les). Nieuwe puzzel-id `z4a-doelen`; geen drie woorden op rij uit een wens staan in de kieswijzer. Wens 3 blijft proefstuderen, dus het cijfer 3 en de slotcode 4379 blijven.
    - **Weet je nog? (W9).** Aan het begin van zaak 2, 3 en 4 één vraag over de vorige zaak (de route van havo naar de universiteit, wat je zelf stopzet, wat aanmelden na 1 mei betekent), zonder documenten of regels in beeld, zonder ster en zonder straf. Na de tik volgen het goede antwoord en één zin waarom. Alleen als het tweetal hoogstens een halve minuut achter ligt op de richttijd van de vorige zaak (`recallLagSec` 30), zodat een traag tweetal de kast er niet door mist. De tijd op die vraag (hoogstens 30 seconden per vraag) telt niet mee voor het bonusaanbod, zodat Weet je nog? geen bonuspuzzel kost. Er wordt niets van verstuurd; het antwoord blijft alleen in de bewaarde stand van de escape op het apparaat, net als de rest van de escape. Geen van de drie vragen lijkt op een checkvraag.
    - **Uitgewerkt voorbeeld (W10).** Boven de kaartjes van zaak 2 staat een voorbeeld dat al is uitgewerkt (Lotte, stopt per 1 maart: punt 2 klopt niet, dus de regel geldt niet). Bewust een geval waarin de regel niet geldt, zodat het niet op C3 of B3 lijkt.
    - **Doel 3 eerlijk (W11).** Doel 3 belooft niet meer dat iedereen uitlegt wat een bsa is (dat oefent alleen de bonuspuzzel), maar dat de leerling weet wat een negatief bsa betekent; dat komt voor iedereen terug in de nabespreking (afwijking 7). Docentenscherm, `les/route-18.html`, `lessons.json` en de leerdoelenkaart zijn gelijk getrokken.
    - **Factcheck propedeuse.** Studiekeuze123 schrijft sinds 15 december 2026 dat een hbo-propedeuse "bij sommige universitaire opleidingen" toegang geeft en geen toelatingsrecht is. Regel 4 van zaak 1 en de uitleg zeggen daarom "soms" in plaats van "meestal", met "vraag het vooraf na bij de universiteit". De antwoorden en het cijfer van zaak 1 veranderen niet.
    - **Niet in v1.2:** "Jouw route" op het eindscherm (W8) is niet gebouwd. Hij komt als v1.3 na 26 februari, met een eigen speeltest.

**B. De docent: één A4.** `pilotpakket/route-18-spelleiderskaart.pdf` (bron `tools/spelleiderskaart-route-18.html`), voor en achter: de spelleiderskaart voor v1.2 (45 minuten, met de eindbaas na de eindcheck en bij Score een klasrecord op het bord: het hoogste getal, zonder naam; bij de open kast zegt de docent "Neem de tijd, je eindbaastijd staat vast", en een lopende eindbaas stopt vanzelf, uiterlijk ongeveer 3 minuten na 00:00, in de minuten waarin de rest de eindcheck doet, zodat de nabespreking op minuut 33 begint en de les 45 minuten blijft; minuut 0 tot 2 de klasvideo of de voorleestekst daarvan, zonder datum of regel vóór de startcheck, gelijk aan het lesplan op het docentenscherm), het waartoe, de startzin, een haak aan LOB (een voorstel, geen koppeling aan een examenprogramma), een activiteit ervoor en erna, en wat de docent doet als de les uitvalt. Versie 1.2 is voor havo en vwo, niet voor vmbo-t. Docentblad, checklist dag 1 en pilotpakket zijn opnieuw gemaakt.

### Wat gelijk blijft

- De start- en eindcheck, vorm A en B (C1 tot C4, XA, B1 tot B4, XB): tekst, opties, sleutels en volgorde, byte voor byte. sha256 van het deel `check` zoals het in de pagina staat: `5b093514d1279705edb8d351f62da4661bc8968024bee3692c4503e5a440dcf8` (gelijk in v1.0, v1.1 en v1.2).
- De vorm van de events: dezelfde types en alleen bestaande velden met hetzelfde type. De lijst met toegestane velden in het sjabloon is tekst voor tekst gelijk. Bij sorteren is `choice` een lijst korte codes (regel en vak), bij fouten aantikken een lijst regelcodes; dat paste al in het veld. Het optionele veld `clue` in het event `room` stuurt v1.2 niet, omdat er geen invulveld per zaak is. De privacytekst zegt dat nu ook op vier plekken (`privacy.html`, `en/privacy.html`, `ict-en-privacy.html` en het docentenscherm): het eerst gekozen antwoord is een letter, een getal of een lijstje korte codes, nooit getypte tekst. Wat er wordt bewaard, is gelijk aan v1.1.
- `tools/e18_analyse.py`, de slotcode 4379, de leerdoelen, de terugblik en het feedbackblok.
- Weet je nog? (A14) stuurt niets: geen event en geen veld. De vorm van de events en de lijst met toegestane velden zijn gelijk.
- Het moment van de eindcheck: de eindbaas komt pas na het event `end`, en dat event heeft dezelfde vorm en hetzelfde moment als zonder eindbaas. Tijdens en na de eindbaas wordt niets verstuurd, ook niet na herladen: geen tweede `start` en geen tweede `end` (`tests/e2e/specs/route18-boss.spec.mjs` telt de events).
- De vijf andere lessen op `belasting-terug.html.tpl`: dezelfde bytes en versies.
- Bewijs: `tests/e2e/specs/route18-v12.spec.mjs` (checks tegen een bevroren kopie van `main` en tegen `main` zelf, events, alle puzzelvormen, toetsenbord, axe, 360 px, beweging uit, trage processor), `tests/e2e/specs/route18-boss.spec.mjs` (eindbaas: na de eindcheck, niets verstuurd, tijd en punten, starttijd vast bij de open kast en uitloop na de klastimer gelijk aan de tijd van de eindcheck, blind klikken wint niet, herladen, record zonder opslag, toetsenbord, axe ook tijdens de stempel, 360 px en 200 procent, beweging uit, bronnen van de nepmail) en `tests/e2e/specs/route18-v11.spec.mjs` op het reserveadres.

### Geen les op de toets

De puzzels oefenen dezelfde begrippen als de checks, maar nemen geen formuleringen, sleutels of afleiders van de checkvragen over. `tools/lesfabriek/checkoverlap.py` toont per checkvraag dat geen tekst die leerlingen in de les zien een woordgroep van 5 of meer woorden uit die vraag of zijn opties overneemt, plus een vaste lijst woordgroepen uit de review (zoals "sfeer proeven" en "speciaal voor"). `make.py check` draait die controle. De regel "na mbo 4 kun je ook verder in het mbo" is bewust niet toegevoegd: die zou de sleutel van B1 aanleren. Dezelfde controle vindt in de kamers van v1.0 en v1.1 wel woordgroepen uit zes checkvragen; dat geldt dus ook voor de klassen van december. Sinds A14 lijkt ook inhoudelijk geen eindbaasvraag meer op een checkvraag (`b-vwo` en `b-feb`, zie A14), en de vragen van Weet je nog? en de stellingen van de nabespreking (afwijking 7) zijn langs dezelfde controle gehaald, ook met de teksten voor de docent en de spelleiderskaart erbij.

### Gevolg voor de meting en hoe de analyse dit scheidt

Deze regels liggen vast vóór de eerste gegevens van januari.

- **Hoofduitkomst.** De vooraf vastgelegde analyse (`tools/e18_analyse.py`, H1 en H2) blijft de hoofduitkomst en draait ongewijzigd over alle klassen van Route 18, alle versies samen. Dat is "Route 18 in meer versies", niet één les; zo schrijven we het ook op.
- **Per versie, beschrijvend.** Daarnaast rapporteren we per versie (v1.0, v1.1 als die gespeeld is, v1.2): de uitkomst op de checks, de uitval en de speeltijd. Een uitspraak over v1.2 apart doen we alleen bij minstens 3 meetellende klassen met v1.2 van minstens 2 scholen (dezelfde regel als in paragraaf 5 van de voorregistratie, nu per versie); anders alleen cijfers per klas. De regel "3 klassen van 2 scholen" voor een uitspraak over Route 18 als les blijft gelden over alle versies samen.
- **Hoe de inhoud tot stand kwam.** De nieuwe puzzels zijn ontworpen nadat we de resultaten per checkvraag van december hadden gezien, en geven extra oefening bij de begrippen die toen het zwakst waren. Daarom vergelijken we de versies niet als effect, en zeggen we nergens dat v1.2 beter werkt of leuker is.
- **Meer speeltijd, later meten.** De speeltijd tot het slot wordt naar verwachting ruim anderhalf keer zo lang als in v1.0. De eindcheck valt daardoor later in de les. Ook dat kan de uitkomst raken. A14 maakt de zaken langer: in het tijdmodel (dezelfde zeven synthetische tweetallen en afstelling als bij A13) opent een tweetal de kast 40 seconden tot ongeveer 2 minuten en 45 seconden later (havo 5 op een Chromebook 14:22 in plaats van 12:44; Weet je nog? kost 30 tot 105 seconden, de rest is het voorbeeld en de langere uitleg). Starttijd, punten en rang van de eindbaas veranderen in het model niet merkbaar, en een gehaaste eindcheck levert nog steeds niets op. Het traagste tweetal (zwakke lezers, precies) op een telefoon opent de kast in het model niet meer vóór 00:00 (was 23:29, toen al zonder eindbaas); dat tweetal krijgt geen Weet je nog?, omdat het te ver achter ligt.
- **Niet iedereen oefent alles.** De bonuspuzzels krijgt alleen wie voor ligt, en wie bij 00:00 niet klaar is, stopt. Het bsa wordt alleen in een bonuspuzzel (2c) geoefend; op de standaardroute staat het in Dit neem je mee van zaak 2 ("Bsa: na jaar 1 hoor je of je door mag. Negatief? Een andere opleiding mag meestal wel."). Sinds A14 komt het bsa voor iedereen terug in de nabespreking (stelling 4, afwijking 7), maar dat is na de eindcheck. Weet je nog? (A14) krijgt alleen een tweetal dat niet ver achter ligt; dat is extra ophalen vóór de eindcheck en hoort bij de conditie v1.2. Uitval (tweetallen zonder eindcheck) en de tijd tot de eindcheck rapporteren we per versie. De maat rekent over tweetallen met beide checks; als in een versie meer tweetallen uitvallen, zeggen we dat erbij.
- **v1.1 is misschien nergens gespeeld.** Gaat v1.2 live voor de eerste januariles, dan is v1.1 mogelijk in geen enkele klas gespeeld. Dat staat dan in het rapport.
- **Rang.** De drempels en de halve ster zijn anders dan in v1.1 (zie A7). Sterren en rang zijn tussen versies niet vergelijkbaar.
- **Startzin.** In v1.2 staat de startzin voor elke klas op het scherm. Een vergelijking met en zonder startzin is bij Route 18 v1.2 dus niet mogelijk.
- **Plezier, "geleerd" en kamercijfers.** Alleen per versie, nooit samengevoegd, nooit als "voor en na de verbetering".
- **Eindbaas.** Hij komt na de eindcheck, dus H1 en H2 krijgen geen extra oefening vóór de meting en geen latere eindcheck. Wel kan een tweetal de eindcheck sneller invullen om bij de eindbaas te komen. Dat levert niets op: de starttijd staat bij de open kast vast, de eerste ronde krijgt die hele starttijd, ook na een lange eindcheck, en de eindbaas loopt na de klastimer door met de tijd van de eindcheck (hoogstens 3 minuten), zodat de speeltijd na de eindcheck niet afhangt van hoe snel de eindcheck ging; geen scherm, bord of docenttekst spoort tot haast aan. Toch rapporteren we per versie de duur van de eindcheck (sec van `end` min sec van `lock`, bestaande velden) en het aandeel goed per checkvraag. Vooraf vastgelegde grens: is de mediane duur van de eindcheck in v1.2 meer dan een kwart korter dan in v1.0, dan staat dat als waarschuwing bij H1 en H2. Plezier en "geleerd" komen na de eindbaas; die cijfers horen bij v1.2 met eindbaas. De eindbaas herhaalt de begrippen na de eindcheck en kan zo de terugblik na 3 tot 5 weken (H3) raken; dat hoort bij de conditie v1.2 en rapporteren we zo. Wie niet aan de eindbaas toekwam (kast niet open, of minder dan 30 seconden op de klastimer bij de open kast), zien we niet in de data, want er wordt niets verstuurd. De nepmail is een nieuw onderwerp; daar meten we niets van. Een klasrecord op het bord gebruikt geen namen.
- **H3 en H4.** De activiteit erna kan de terugblik raken. Per klas leggen we vast of die is gedaan; H3 rapporteren we per conditie.
- **Geen wissel op uitkomst.** We wisselen niet van versie op basis van resultaten. Alleen bij een technische storing gaat een klas naar het reserveadres (v1.1) of naar papier; dat staat per klas in het pilotregister. Kiest Olivier ervoor om bij één school een deel van de klassen v1.1 en een deel v1.2 te laten spelen, dan gebeurt de verdeling door loting vóór de eerste les van die school, en staat dat hier en in het pilotregister.

### Waarom

Onderbouwd met de eerste lesdata van december, de exittickets en een docentmail (die staan in het besloten logboek tot 26 februari 2027). De aanpassingen gaan over moeilijkheid, afwisseling, tijdgebruik en de start van de les. De eindbaas (A13) volgt op de vraag van Olivier van 19 december om beloning en betrokkenheid: ergens naartoe werken, weten wat er gebeurt, tijdsdruk met leuke vragen en niet alleen meerkeuze. Deze afwijking gaat over de manier van spelen. Ze is geen bewering over wat de les oplevert.

### Beperking

Versie 1.2 is vóór januari niet in een klas gespeeld. Dat geldt ook voor de eindbaas: die is getest met geautomatiseerde tests en met het tijdmodel (zeven synthetische tweetallen en een tweetal dat blind klikt; de leestijden van het model zijn met factor 0,735 afgesteld op de echte tijden van v1.0), niet met jongeren. In het model krijgt het sterkste tweetal nog steeds geen klok onder de 30 seconden; strakker afstellen kost havo 4 en havo 5 de overwinning. Dat blijft dus een poort van de speeltest; de speeltest met jongeren speelt ook de eindbaas, en daarna kunnen de rangdrempels van de eindbaas nog worden bijgesteld (vóór de merge, niet tijdens de pilot). Wel getest met geautomatiseerde tests en een tijdmodel dat is afgesteld op de tijden van v1.0. De speeltest met jongeren buiten de pilot (datum en uitkomst in het pilotregister, zonder gegevens te bewaren) is een voorwaarde voor de merge.

### Opnieuw draaien, per versie

- Hoofdanalyse, ongewijzigd: `python3 -I tools/e18_analyse.py events.csv --us --lessen . --uit resultaten`.
- Itemanalyse per versie: filter `events_iso.csv` op de kolom `version` (begint met `route-18-v1.0-`, `route-18-v1.1-` of `route-18-v1.2-`) en draai `tools/itemanalyse.py` met `--les` naar de pagina van die versie: v1.0 `git show 2b0b5e6:route-18/index.html`, v1.1 `route-18-v11/index.html`, v1.2 `route-18/index.html`.

## 5. Verzekerd na je 18e versie 1.1: alleen teksten in de kamers (besloten 18 december 2026)

- **Wanneer:** besloten op 18 december 2026 (plan voor de lessen van januari). Branch `claude/verzekerd-teksten`, concept-PR #145. Gemerged: 19 december 2026, via PR #145 (squash-merge naar main). Geldt voor alle pilotlessen Verzekerd na de merge. Nummer 4 is Route 18 versie 1.2; die afwijking staat in een eigen PR (#146). Wordt die niet gemerged, dan blijft nummer 4 leeg en houdt deze afwijking nummer 5, zodat verwijzingen blijven kloppen.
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

Onderbouwd met de eerste lesdata van december en met exittickets van leerlingen (die staan in het besloten logboek tot 26 februari 2027). De aanpassingen gaan over vragen met meer antwoorden, de stappen bij rekenvragen en de lengte van de intro's. Deze afwijking gaat over duidelijkheid van de teksten. Ze is geen bewering over wat de les oplevert.

## 7. Route 18: nabespreking met vier stellingen en strookje 2.0 (voorbereid 19 december 2026, ingaand met v1.2)

- **Nummer.** Afwijking 5 (Verzekerd) en afwijking 6 (het concept voor de wedstrijdmodus) staan op andere branches; deze afwijking heeft daarom nummer 7.
- **Wanneer:** voorbereid op 19 december 2026, op branch `claude/route18-v12` (concept-PR #146), samen met A14 van afwijking 4. Geldt voor alle klassen die Route 18 v1.2 spelen, vanaf de eerste januariles met v1.2. Eén conditie: geen loting tussen klassen. Gemerged: 19 december 2026, via PR #146 (squash-merge naar main).
- **Bron:** de analyse "leren en belang" van 19 december 2026 (wijzigingen W2 en W5) en de uitkomsten van december (die staan in het besloten logboek tot 26 februari 2027). De aanpassingen: drie misvattingen nog een keer ophalen, het bsa voor iedereen laten terugkomen (het zat alleen in een bonuspuzzel) en de strookjes vooraf klaarleggen.

### Wat verandert

**A. Nabespreking met vier stellingen (W2).** Na de score (1 minuut) leest de docent vier stellingen voor. Ze staan ook op het eindscherm van de leerlingen, onder "Praat erover met je buur", zodat snelle tweetallen ze al samen bespreken. Iedereen stemt tegelijk met de vingers (1 is klopt, 2 is klopt niet), één leerling legt uit waarom, dan geeft de docent het antwoord. Alle vier kloppen niet:
1. "Voor elke opleiding meld je je aan via Studielink, uiterlijk 1 mei." Het mbo gaat via de site van de school, uiterlijk 1 april; een numerus fixus uiterlijk 15 januari.
2. "Stop je in jaar 1 vóór 1 februari? Dan wordt alles wat je van DUO kreeg een gift." Een lening betaal je altijd terug.
3. "Op een open dag zie je hoe een gewone lesdag gaat." Dat is een meeloopdag; een open dag geeft een breed eerste beeld.
4. "Met een negatief bsa mag je nergens meer studeren." Je mag niet verder met die opleiding, maar een andere opleiding mag meestal wel.

Daarna de bestaande vraag "Welke datum geldt voor jou?". De nabespreking blijft van minuut 33 tot 40 en is nooit korter dan 5 minuten; de les blijft 45 minuten. De antwoorden en het waarom staan op het docentenscherm (lesplan en antwoordblad), in het docentblad, in de checklist en op de spelleiderskaart. De bronnen per antwoord staan in de lesdata (`_bron`).

**B. Strookje 2.0 (W5).** Het papieren strookje "Mijn volgende stap" vraagt nu: mijn jaar (havo 4, havo 5, vwo 4, vwo 5 of vwo 6, omcirkelen), mijn stap (open dag, meeloopdag, proefstuderen, toelatingseisen checken of aanmelden), bij welke opleiding en school, een datum (weet je die nog niet, dan de dag waarop je hem opzoekt), mijn eigen aanmelddatum in mijn examenjaar, wie wanneer vraagt of het gelukt is, en één zin: voor wie is dit belangrijk, en waarom? Er passen nog steeds twee strookjes op één A4. De strookjes liggen vooraf bij de laptops. Het strookje blijft van de leerling: Escape 18 ziet het niet en de docent neemt het niet in. Los af te drukken als bijlage voor docenten: `pilotpakket/route-18-strookje.pdf` (bron: `tools/strookje-route-18.html`), vier strookjes op één A4 met kniplijnen, met dezelfde tekst als het strookje op het docentenscherm.

### Wat er gemeten wordt

- **Stap met datum.** Op minuut 40 tot 44 zegt de docent: "Hand op als je stap een datum heeft." De docent schrijft het aantal handen en het aantal leerlingen in het vak STAP MET DATUM op de spelleiderskaart. We vragen het getal in de mail na de les (samen met het leerjaar van de klas en de minuten nabespreking). Er komt geen nieuw veld in de events, geen nieuwe vraag in het feedbackblok en geen wijziging aan de klasstrook (die is voor alle lessen gelijk; de minuten nabespreking staan er al op).
- **Rapportage.** Het aandeel leerlingen met een stap met datum rapporteren we per klas en per versie, beschrijvend (zelfrapportage met handopsteken). Streefwaarde 70 procent, ondergrens 50 procent; dat zijn richtwaarden, geen hypothese. Van v1.0 is dit getal er niet. Klassen die terugvallen op het reserveadres (v1.1) gebruiken dezelfde spelleiderskaart; we noteren dan per klas dat de stellingen niet op het eindscherm stonden.

### Gevolg voor de meting

- **H1 en H2** veranderen niet: de stellingen en het strookje komen na de eindcheck.
- **H3** (terugblik na 3 tot 5 weken) kan hoger uitvallen, omdat de stellingen de begrippen nog een keer ophalen. Dat hoort bij de conditie v1.2 en rapporteren we zo, per versie.
- **Plezier en "geleerd"** komen in de 3 feedbackminuten na de nabespreking. De stellingen kunnen ze raken; we rapporteren ze dus alleen per versie en conditie, nooit samengevoegd.
- **H4** (de docentvraag) gebruikt geen invoer die verandert.
- **Geen les op de toets.** De stellingen en het strookje zijn langs `checkoverlap.py` gehaald (0 woordgroepen van 5 of meer woorden uit een checkvraag), ook in de tekst voor de docent en op de spelleiderskaart.


## 8. Verzekerd na je 18e versie 1.2 "Het kantoor van de geldcoach" (concept, voorbereid 19 december 2026)

- **Status:** gemerged op 19 december 2026, via PR #147 (squash-merge naar main). Nog nergens in een klas gebruikt. Branch `claude/verzekerd-v12`. Nummer 6 is het concept voor de wedstrijdmodus op een andere branch, nummer 7 hoort bij Route 18; deze afwijking heeft daarom nummer 8.
- **Mergeregel**, gelijk aan die van Route 18 v1.2 (afwijking 4): versie 1.2 gaat alleen live als ze op elk punt minstens gelijk is aan versie 1.1 en duidelijk beter op plezier, leren en belang. Een merge na 2 januari alleen als de tests minstens 4 schooldagen vóór de eerste les van een school groen zijn, de speeltest met jongeren gedaan is en de docent het nieuwe materiaal minstens 3 schooldagen vóór de les heeft. Anders speelt die school versie 1.1. Dit ligt vast vóór de januaridata, zodat het geen keuze op uitkomst wordt.
- **Versies in de logs:** tot nu `verzekerd-v1.1-20261218-1ac41ac`; vanaf deze afwijking `verzekerd-v1.2-20261219-` met de hash van data en sjabloon, nu `verzekerd-v1.2-20261219-737adfa` (na de review en de hertoets van 19 december 2026; daarvoor `2f71aaa` en `c5669e7`, nergens gebruikt; de precieze waarde staat in `tools/lesfabriek/src/pages.json`, sleutel `verzekerd`, veld `build`). Elk event draagt zijn versie in de kolom `version`. Het product blijft `escape18-verzekerd`.
- **Reserveadres:** versie 1.1 blijft bereikbaar op `verzekerd-v11/`, met precies de lesdata en de lesschermen van v1.1 op main, dezelfde versie in de events (`verzekerd-v1.1-20261218-1ac41ac`) en hetzelfde product. Anders dan bij Route 18 is er geen bevroren kopie van het sjabloon nodig: v1.1 draait op `belasting-terug.html.tpl`, dat niet verandert. De lesfabriek zet er een regel `noindex` en "reserve versie 1.1" in de titel bij (`build_all.py`, veld `reserve` in `pages.json`). Niet in de sitemap, niet in `lessons.json`, geen link op de site; het adres staat op de achterkant van de A4 voor de docent.

### Wat verandert

**A. Verzekerd, lesschermen versie 1.2.** Verzekerd gebruikt nu hetzelfde lessjabloon als Route 18 v1.2 (`src/engine/route-18.html.tpl`), zonder kopie en zonder één gewijzigd teken. Route 18 blijft byte voor byte gelijk (pagina, sjabloon, lesdata, versie). Een wijziging aan dat sjabloon verandert voortaan de versie van beide lessen. Het deel `rooms` van de lesdata is nieuw, met nieuwe ids voor zaken en puzzels, zodat de tabellen per vraag van v1.0, v1.1 en v1.2 nooit mengen.

1. Een proloog na de startcheck: het tweetal neemt het kantoor over van de geldcoach van het Zeestad College en moet zijn archiefkast openen. Boven de startcheck de startzin van afwijking 3. De checkvragen zelf veranderen niet.
2. Vier zaken: Moet of mag? (verplicht of vrijwillig, en wat je regelt als je 18 wordt), Valt het onder de polis? (aansprakelijkheid), Schade melden (termijn, bewijs, eerlijk) en Eigen risico rekenen. Schade melden komt nu vóór het rekenen: wie het slot niet haalt, mist vooral de laatste kamer (de uitkomsten van december staan in het besloten logboek tot 26 februari 2027). In v1.1 was dat melden (gemeten met C4 en B4); nu is dat het zwaarste rekenwerk.
3. Elke zaak heeft twee puzzels voor iedereen en één bonuspuzzel, in de vormen van Route 18 v1.2: sorteren, fouten aantikken, een keuze, een antwoord in een chat, en een getal. **Vragen met meer antwoorden zijn sorteerpuzzels** (zo moet een tweetal bij elke regel kiezen): elke regel krijgt een vak, en Controleer vraagt eerst een vak voor elke regel. Bij melden zijn het drie vakken: heeft ze al, moet nog, hoeft niet of mag niet. In zaak 4 zijn de twee puzzels voor iedereen sinds de review: welke rijen van Mijn Wadlicht meetellen voor het eigen risico (nieuw, `z4r-rijen`), en hoeveel Wadlicht betaalt; het vrijwillig eigen risico (`z4b-vrijwillig`) is de bonuspuzzel. Zie "Na de review".
4. **Rekenen met een uitgewerkt voorbeeld en stappen** (de uitkomsten per vraag van december staan in het besloten logboek tot 26 februari 2027): boven de som van Wadlicht en die van het vrijwillig eigen risico (sinds de review een bonuspuzzel) staat een al uitgewerkt voorbeeld met andere bedragen, en de opdracht noemt de stappen (eerst het eigen risico). Ook bij de termijn (7 dagen na de dag van ontdekken) en bij de kaartjes van zaak 2 staat een uitgewerkt voorbeeld. Geen voorbeeld rekent een totaal eigen risico met € 100 of € 300 vrijwillig uit (de gevallen van C3 en B3).
5. Na een fout: hoeveel delen goed waren, een tip, een gevolg in het verhaal, 10 seconden lezen, en bij sorteren en aantikken de knop Toon wat nog niet klopt (telt als hint), zoals bij Route 18 v1.2.
6. Sterren en rang zoals bij Route 18 v1.2: een ster in één keer goed zonder hint, een halve ster bij de tweede poging zonder hulp; goud vanaf 6 van de 8, zilver vanaf 4. Een bonuspuzzel kan de rang alleen hoger maken. Bonus alleen voor wie 90 seconden voorligt op de richttijd.
7. Weet je nog? aan het begin van zaak 2, 3 en 4: één vraag over de vorige zaak, zonder documenten in beeld, zonder ster en zonder straf, alleen als het tweetal hoogstens een halve minuut achter ligt. Er wordt niets van verstuurd. Geen van de drie vragen lijkt op een checkvraag.
8. Briefjes en archiefkast: elke zaak geeft een briefje met een cijfer; de kast gaat open met de cijfers in de volgorde van de jaarplanner op de kast (wegwijzer, oog, studentenpet, pen). De slotcode blijft 2348. In de volgorde van spelen is het 2384; dat geeft een eigen tip.
9. Eén klastimer van 24 minuten (was 22) en één stopmoment. Richttijd per zaak op het bord: klaar bij 19:00, 14:00, 09:00 en 05:00 (zaak 4 was 04:00; sinds de review is zaak 4 korter, en wie bij 05:00 niet ruim voorligt, krijgt in zaak 4 geen bonus, zodat de bonus de tijd voor de kast niet opeet).
10. Nieuwe inhoud, elk met een citaat uit een primaire bron in `_bron` in de lesdata (rijksoverheid.nl, het Verbond van Verzekeraars, fraudehelpdesk.nl, gelezen op 19 december 2026): onder 18 geen premie; ben je 18, dan heb je een eigen zorgverzekering nodig en kijk je na of die geregeld is (of een polis vanzelf doorloopt, verschilt per zorgverzekeraar, dus de les zegt niet "doe je niks, dan een boete"); niet verzekerd: een brief van het CAK, binnen 3 maanden regelen, anders een boete, en zorg betaal je dan zelf; zorgtoeslag nakijken; een betalingsregeling voor het eigen risico; bij fraude kan een verzekeraar ook de polis stoppen en je registreren als fraudeur. De rest van de feiten is die van v1.1, met de bronnen van v1.1.
11. Eindbaas Het spreekuur, na de eindcheck, met dezelfde motor en dezelfde regels als bij Route 18 v1.2 (afwijking 4, A13): starttijd vast bij de open kast, uitloop na de klastimer gelijk aan de tijd van de eindcheck (hoogstens 3 minuten), goed +15 seconden, fout -5 (bij waar of niet waar -15), verslagen vanaf 12 van de 16, rangen Stagiair, Assistent, Adviseur en Topadviseur. Evenveel ware als onware uitspraken, en een ware uitspraak met "nooit". Een nepmail van de verzonnen zorgverzekeraar Wadlicht met 5 tekens van nep (te mooi om waar te zijn, haast, een link naar een ander adres, een vraag om DigiD en bankgegevens, een taalfout), elk met een bron (fraudehelpdesk.nl en rijksoverheid.nl). De stempel "Oefening", geen logo, geen echte verzekeraar, geen link; de adressen eindigen op `.example`. **Er wordt niets van de eindbaas verstuurd.** Alleen het hoogste getal blijft als record in de browser; de privacyteksten noemen dat nu ook voor Verzekerd (`privacy.html`, `en/privacy.html`, `ict-en-privacy.html`; de tekst op het docentenscherm is algemeen).
12. Nabespreking met vier stellingen op het eindscherm (alle vier kloppen niet: inboedel moet op kamers; voor de huisarts betaal je eigen risico; met 18 blijft je zorgverzekering gratis zolang je thuis woont; een hoger vrijwillig eigen risico is altijd voordeliger) en het papiertje "Mijn verzekeringscheck" 2.0: een check, een datum en met wie, en één zin over voor wie het belangrijk is.
13. Leerdoel 3 eerlijk: uitrekenen wat de verzekeraar betaalt, oefent iedereen; een vrijwillig eigen risico afwegen oefenen de bonuspuzzel van zaak 4 en stelling 4; een verwacht schadebedrag berekenen staat alleen in Snel klaar? op het eindscherm (sinds de review, zie hieronder). Docentenscherm, `les/verzekerd.html`, `lessons.json`, de leerdoelen en de leerdoelenkaart zijn gelijk getrokken. Doel 1 noemt nu ook dat je op je 18e een eigen zorgverzekering regelt.

**B. De docent: één A4.** `pilotpakket/verzekerd-spelleiderskaart.pdf` (bron `tools/spelleiderskaart-verzekerd.html`), gemaakt zoals die van Route 18 v1.2: 45 minuten, het bord in projectiemodus voordat de klas meekijkt, de voorleestekst zonder regel of bedrag vóór de startcheck als enige start (er is nog geen video voor v1.2; `docenten/videos.html` zegt bij Verzekerd dat de drie video's bij v1.1 horen), de eindbaas na de eindcheck met een klasrecord zonder naam, de vier stellingen met antwoorden, CHECK MET DATUM, en op de achterkant het waartoe, de haak aan economie en het mentoruur, ervoor en erna, en het reserveadres. Versie 1.2 is voor havo en vwo, niet voor vmbo-t en mbo 2. Docentblad, checklist dag 1 en pilotpakket zijn opnieuw gemaakt; het antwoordblad staat in het pakket weer op bladzijde 9.

### Wat gelijk blijft

- De start- en eindcheck, vorm A en B (C1 tot C4, XA, B1 tot B4, XB): tekst, opties, sleutels en volgorde, byte voor byte. sha256 van het deel `check` zoals het in de pagina staat: `1cd74ce37b3246c20133652147eb664f299a733d1b67e7abefe35bb9a8b61507` (gelijk in v1.0, v1.1, het reserveadres en v1.2).
- De vorm van de events: dezelfde types en alleen bestaande velden, want het sjabloon is dat van Route 18 v1.2. Bij sorteren is `choice` een lijst korte codes; dat paste al in het veld, en de privacyteksten zeggen het al.
- `tools/e18_analyse.py`, de slotcode 2348, de terugblik, de klasstrook en het feedbackblok. De Rotterdamse en de Engelse versie van Verzekerd veranderen niet.
- Route 18: pagina, reserveadres, sjabloon en lesdata byte voor byte gelijk aan main. De vijf lessen op `belasting-terug.html.tpl` houden hun bytes en versies.
- Bewijs: `tests/e2e/specs/verzekerd-v12.spec.mjs` (checks tegen de bevroren kopie en tegen main, Route 18 tegen main, events, alle puzzelvormen, kast, Weet je nog?, eindbaas zonder verzending, toetsenbord, axe licht en donker, 360 px en 200 procent, beweging uit, docent en A4) en `tests/e2e/specs/verzekerd-teksten.spec.mjs` op het reserveadres.

### Geen les op de toets

`checkoverlap.py` kent nu per les een eigen vaste lijst (sleutel `slug`). Voor Verzekerd: de woorden van de controlevragen (bsa, OER, studiepunten, stemhulp, partij) en korte sleutelzinnen en gevallen uit de checks (eigen laptop, laptop vallen, fietstas, kleine leugen, telefoon van een vriendin, van tafel, dat hij gestolen is). Uitkomst: 0 woordgroepen van 5 of meer woorden uit een checkvraag en 0 treffers op de lijst, ook met het lesplan, de tip en de A4 erbij. `make.py check` draait de controle voor Route 18 en Verzekerd. Ook inhoudelijk is gezocht naar gelijkenis: geen puzzel, voorbeeld of eindbaasvraag gebruikt de gevallen van de checks (een brommer op je naam, je eigen laptop die valt, een telefoon van een vriendin, een verzonnen fietstas, een kapotte telefoon die gestolen heet, € 100 of € 300 vrijwillig erbij). De regel "scooter, brommer, motor of auto" staat in een andere volgorde, omdat hij letterlijk in B1 staat. Het begrip achter de checks wordt wel geoefend; dat is het leerdoel. De uitkomsten per checkvraag van december staan in het besloten logboek tot 26 februari 2027.

### Gevolg voor de meting en hoe de analyse dit scheidt

Deze regels liggen vast vóór de eerste gegevens van januari.

- **Hoofduitkomst.** `tools/e18_analyse.py` (H1 en H2) draait ongewijzigd over alle klassen van Verzekerd, alle versies samen: "Verzekerd in meer versies". Per versie rapporteren we beschrijvend de checks, de uitval en de speeltijd; een uitspraak over v1.2 apart alleen bij minstens 3 meetellende klassen van minstens 2 scholen.
- **Hoe de inhoud tot stand kwam.** De nieuwe puzzels zijn ontworpen na de resultaten per vraag van december (staan in het besloten logboek tot 26 februari 2027), en geven extra steun bij wat toen het zwakst was. We vergelijken de versies dus niet als effect en zeggen nergens dat v1.2 beter werkt of leuker is.
- **Volgorde en speeltijd.** Melden staat nu vóór rekenen, en de klastimer is 24 in plaats van 22 minuten. Wie bij 00:00 niet klaar is, mist nu het rekenen in plaats van het melden. Per versie rapporteren we welke zaak of kamer tweetallen bereikten. Sinds de review is `z4b-vrijwillig` een bonuspuzzel: in de tabel per vraag komt die alleen van tweetallen die voorlagen, dus een kleinere en snellere groep. `z4r-rijen` is nieuw en heeft geen tegenhanger in v1.0 of v1.1.
- **Weet je nog? en uitgewerkte voorbeelden** zijn extra steun vóór de eindcheck; ze horen bij de conditie v1.2.
- **Nieuwe inhoud vóór de eindcheck** (18 worden, CAK, betalingsregeling, fraude) raakt geen checkvraag: de controlevragen van Verzekerd gaan over het bsa en een stemhulp.
- **Eindbaas en stellingen** komen na de eindcheck: H1 en H2 krijgen geen extra oefening, de terugblik (H3) wel. Per versie de duur van de eindcheck (sec van `end` min sec van `lock`); is de mediane duur in v1.2 meer dan een kwart korter dan in v1.0 of v1.1, dan staat dat als waarschuwing bij H1 en H2. Van de eindbaas zien we niets in de data.
- **Plezier, "geleerd" en kamercijfers** alleen per versie en conditie, nooit samengevoegd, nooit als "voor en na de verbetering".
- **Geen wissel op uitkomst.** Alleen bij een technische storing gaat een klas naar het reserveadres of naar papier; dat staat per klas in het pilotregister.

### Wat we testen, waar, en wat we in de vervolgmail vragen (voorstel)

Vast te leggen door Olivier vóór de eerste school, en zo in de vervolgmails op te nemen:
- Welke klassen Verzekerd v1.2 spelen en welke v1.1 (reserveadres). Zonder besluit: elke havo- en vwo-klas die na de merge Verzekerd speelt, speelt v1.2; vmbo-t en mbo 2 spelen v1.1.
- Vragen voor de vervolgmail aan de docent (kort): kwamen de tweetallen bij de kast, en bij welke zaak stopten de anderen? Werkte het sorteren bij vragen met meer antwoorden? Hielp het voorbeeld bij het rekenen? Bleef de eindcheck serieus vóór de eindbaas? Hoeveel leerlingen hadden een check met een datum?
- Niet getest en niet gemeten: de eindbaas en de nepmail (er wordt niets verstuurd). Er is nog geen klasvideo voor v1.2: de docent leest de tekst van de A4 voor.

### Waarom

Onderbouwd met de lesdata van december: de uitkomsten per vraag, de speeltijd en de feedback (die staan in het besloten logboek tot 26 februari 2027). De aanpassingen richten zich op vragen met meer antwoorden, rekenen, bewijs bij schade en tijd voor het slot. En met de keuzes en reviews van Route 18 v1.2 (afwijking 4 en 7). Deze afwijking gaat over de manier van spelen, steun bij lezen en rekenen, en de inhoud die het meest telt na je 18e. Ze is geen bewering over wat de les oplevert.

### Beperking

Versie 1.2 is niet in een klas gespeeld en niet met jongeren getest. Getest met geautomatiseerde tests en een synthetische speltest: de persona's, de tijdmotor en het eindbaasmodel van de hertoets van Route 18 v1.2, met eigen foutpatronen, vooraf vastgelegd. Het tijdmodel is geijkt op de speeltijden van december (die staan in het besloten logboek tot 26 februari 2027). De review corrigeerde de eerste ijking van de bouwer en rekent voor het gemiddelde havo 4-tweetal met tijdfactor 0,9. De rubriek voor plezier, leren en belang telt kenmerken van de les die een tweetal tegenkomt en meet geen plezier of leren. De speeltest met jongeren buiten de pilot, met een gemiddeld havo 4-tweetal, een trage lezer, een sterk vwo-tweetal en een tweetal op een telefoon, is een voorwaarde voor de merge; noteer per tweetal de tijd bij de open kast en de seconden eindbaas. Er is nog geen klasvideo en geen docentvideo voor v1.2; tot die er zijn, leest de docent de tekst van de A4 voor.

### Na de review (19 december 2026)

Een onafhankelijke review gaf GO MET EISEN. Zo zijn de eisen opgelost, vóór de merge:

1. **Feit over 18 en niets doen.** "Doe je niks? Dan krijg je een brief van het CAK" klopte niet met de bron: die gaat over wie niet verzekerd is, en wie 18 wordt en niets doet, is niet vanzelf onverzekerd. Opnieuw gelezen op rijksoverheid.nl (19 december 2026): "Als u niet verzekerd bent, stuurt het CAK u daarover een brief." en "Heeft u medische zorg nodig terwijl u nog geen verzekering heeft? Dan betaalt u de kosten zelf." De chat, het goede antwoord en de uitleg van z1b, het gevolg, Dit neem je mee, Weet je nog? van zaak 2, eindbaasvraag `b-niet`, stelling 3 en de antwoorden op het antwoordblad en de A4 spreken nu over niet verzekerd zijn; afleider d van z1b ("voor de zorgverzekering bestaat geen boete") is nu helemaal fout. Nieuwe docentvraag: loopt mijn verzekering vanzelf door als ik 18 word? Dat verschilt per zorgverzekeraar.
2. **Uitlegvideo.** De A4 en het lesplan verwezen naar een klasvideo van v1.2 die niet bestaat. Nu: de voorleestekst van de A4 is de enige start; `docenten/videos.html` zegt bij Verzekerd dat de drie video's bij v1.1 horen (kamers, slot, 22 minuten). Een klasvideo voor v1.2 blijft open.
3. **Haalbaarheid: `z4b-vrijwillig` is een bonuspuzzel.** De vooraf vastgelegde poort (bonus als het gemiddelde havo 4-tweetal de kast niet haalt) is daarmee vervangen door een besluit vóór de speeltest. Twee gevolgen van de motor, die niet verandert: (a) de motor biedt per zaak één bonuspuzzel aan, dus de tweede bonus van zaak 4 (verwacht schadebedrag) is de vraag Snel klaar? op het eindscherm geworden; (b) de motor zegt bij elke zaak "2 puzzels", dus zaak 4 kreeg een korte nieuwe eerste puzzel: welke rijen van Mijn Wadlicht tellen mee voor het eigen risico (regel 3 en 4, geen nieuw feit; dezelfde rijen staan op het briefje). Zo blijven 8 puzzels voor iedereen en goud vanaf 6. De richttijd van zaak 4 ging van 04:00 naar 05:00, zodat de bonus van zaak 4 alleen komt voor wie ruim voorligt. In de speltest van de review (tijdfactor 0,9, 360 px en 1366 x 768): havo 4 opent de kast op 21:14 op een Chromebook en op 22:25 op een telefoon (eerst 22:48 en niet); 10 procent trager 22:28 en 24:14. havo 5 19:40 en 22:35, vwo 5 14:28 en 16:07, snel 11:10 en 11:35. vmbo-t en mbo 2 maken alle zaken af op een Chromebook maar openen de kast niet voor 00:00; de zwakke lezer stopt in zaak 4. De eindbaas van havo 4 duurt nu 1,5 tot 2 minuten (eerst 68 seconden). vmbo-t en mbo 2 blijven op v1.1.
4. **main bijgewerkt** met een gewone merge van #148 (geen rebase).
5. **Taalfout:** eindbaasvraag `b-wie`, rij 2: "Je rijdt met je scooter de spiegel van een auto eraf."

**Na de merge: twee teksten.** De chatregel na z1b is nu "Een eigen verzekering? Dat klinkt duur." (antwoord b noemt geen premie meer; geen nieuw feit) en de dubbele punt in Weet je nog? van zaak 2 is weg (de drie opties eindigen zonder punt, de motor zet er een). Start- en eindchecks, event-vormen, slotcode 2348 en Route 18 zijn byte voor byte gelijk. Nieuwe build `verzekerd-v1.2-20261219-534c600` (was `737adfa`).

### Opnieuw draaien, per versie

- Hoofdanalyse, ongewijzigd: `python3 -I tools/e18_analyse.py events.csv --us --lessen . --uit resultaten`.
- Itemanalyse per versie: filter `events_iso.csv` op de kolom `version` (begint met `verzekerd-` zonder `-v1.`, met `verzekerd-v1.1-` of met `verzekerd-v1.2-`) en draai `tools/itemanalyse.py` met `--les` naar de pagina van die versie: v1.0 `git show aae3ecd:verzekerd/index.html`, v1.1 `verzekerd-v11/index.html`, v1.2 `verzekerd/index.html`.

## 11. Eindbaas met meer vormen en meer spanning (CONCEPT, voorbereid 20 december 2026, niet gemerged)

- **Status (26 december 2026): alleen in versie 1.3, op `route-18-v13/` (afwijking 12).** `route-18/` en Verzekerd houden de eindbaas van 1.2. Voorbereid op branch `claude/boss-interactie`; nergens in een klas gebruikt. Nummer 6 (wedstrijdmodus) en 9 en 10 (vmbo en mbo) horen bij andere branches; deze afwijking heeft daarom nummer 11.
- **Mergeregel:** alleen vóór 2 januari 2027 als een onafhankelijke review deze versie duidelijk beter én veilig vindt, met groene tests. Anders niet vóór de eerste januariklassen (sjabloonstop 2 tot 9 januari) en gaat ze als vastgelegde proef naar latere pilotklassen; de keuze welke klassen dat zijn, ligt vast vóór hun eerste les en staat in het pilotregister. Geen wissel op uitkomst.
- **Wanneer de vraag kwam:** Olivier (20 december 2026): de nepmail was maar een voorbeeld van een opdracht die geen meerkeuze is; meer vormen mogen, als ze leuker en leerzamer zijn (werk je ergens naartoe, ben je betrokken, weet je wat er gebeurt, word je genoeg uitgedaagd; animaties bij goed en fout; energie zoals bij Kahoot). Daarna vier punten van een onafhankelijke beoordelaar die Route 18 v1.2 speelde (punt C6, B3, C3 en I1).
- **Versies in de logs:** het sjabloon `route-18.html.tpl` en de lesdata veranderen, dus de versie in de events verandert bij beide lessen op dat sjabloon: nu `route-18-v1.2-20261220-` en `verzekerd-v1.2-20261220-` met de hash in `tools/lesfabriek/src/pages.json` (veld `build`). Het voorvoegsel `-v1.2-` blijft, want de gemeten delen zijn gelijk; de datum 20261220 scheidt deze versie van die van 18 en 19 december.

### Wat verandert

Alleen de eindbaas, die pas na de eindcheck komt. Elke nieuwe vorm staat alleen aan als de lesdata erom vraagt; Verzekerd vraagt er niet om.

1. **Veeg (Route 18).** Waar of niet waar is een kaart: naar rechts vegen is waar, naar links niet waar. De twee knoppen blijven (nu "← Niet waar" links en "Waar →" rechts) en de pijltjes op het toetsenbord doen hetzelfde; één druk is één antwoord. Bij de eerste twee kaarten een regel uitleg. De kaart vliegt weg met ✓ of ✗. Veld `boss.swipe: true`.
2. **Tijdlijn (Route 18).** Het tweetal zet drie opleidingen bij hun laatste aanmelddatum op een tijdlijn (15 januari, 1 februari als afleider, 1 april, 1 mei, en aan het eind "September: je opleiding begint"). De volgende kaart staat steeds klaar; een tik op de datum zet hem neer. Slepen kan met een muis (en met een vinger op een breed scherm). Vervangt de sorteervraag `b-datum` met precies dezelfde drie opleidingen en data; geen nieuw feit. Telt als één antwoord, net als sorteren.
3. **Schuif (Route 18).** "Vanaf welke leeftijd kun je soms een toelatingsonderzoek doen?": een schuif van 16 tot 30 jaar, die op 18 begint. Precies goed is goed (+15 seconden, punten), één jaar ernaast is "Bijna" (de helft van de punten, geen tijd erbij of eraf, de reeks blijft, telt niet als goed of fout en niet als geholpen), verder ernaast is fout (-5 seconden). Daarna een kleine schaal met het antwoord van het tweetal en het goede antwoord. Vervangt de vraag waar of niet waar `b-21`; hetzelfde feit (regel r5 van zaak 1).
4. **De rij** heeft dezelfde 16 plekken, met de nepmail op plek 4 zoals nu. De tijdlijn staat op plek 7 en de schuif op plek 9, zodat een gemiddeld tweetal ze haalt. Er staan nu 8 vragen waar of niet waar in de rij, net als voorheen.
5. **Spanning voor elk niveau (beoordelaar, punt C6).** Een sterk tweetal zat de hele eindbaas op 1:55 tot 1:58, want goed gaf +15 seconden tot de starttijd. Nu kan de klok per leerling in de rij 5 seconden minder vasthouden: nooit meer dan de starttijd en nooit meer dan 120 min 5 per leerling, nooit minder dan 30 (`boss.capDropSec: 5`). Een witte streep op de balk laat die grens zien, en de regels op het startscherm zeggen het. Een tweetal met weinig tijd zit onder die grens en speelt als voorheen.
6. **Na een antwoord één regel boven de volgende vraag (punt B3 en I1, voor beide lessen).** Goed: "Goed! +20" en de reeks. Fout: "−15 s", "Niet goed." en één regel waarom (het veld `fix` van de vraag, met dezelfde bronnen). De stempel lag eerst 650 ms over de volgende vraag; nu staat de uitkomst in de pagina, boven de vraag, en bedekt niets. De regel "Vorige vraag" onder de vraag is daarmee weg.
7. **Winnen is een feest (punt C3, voor beide lessen).** "Eindbaas verslagen!" staat nu op een donkere kaart zoals de open kast, met een beker, een regel die het verhaal afmaakt (Route 18: "Het spreekuur is leeg. Mevrouw Bakker kan eindelijk naar huis. Dankzij jullie!", veld `boss.won`), een korte uitbarsting van snippers en een rang die oppopt. Met beweging uit staat alles stil. Een eindbaas die niet verslagen is, houdt de gewone kaart.
8. **Herbruikbaar.** De drie vormen staan op één plek, `tools/lesfabriek/src/vormen/` (uitleg in de README daar), en `tools/lesfabriek/vormen.py sync` zet ze in elk sjabloon; `vormen.py check` bewaakt dat de kopieën gelijk zijn. Ze gebruiken de gegevensvormen van bestaande puzzels (sorteren en getal), zodat de vmbo- en mbo-lessen (afwijking 9 en 10) ze later ook in de zaken kunnen gebruiken zonder dat de vorm van de events verandert.

### Wat gelijk blijft

- Start- en eindcheck, vorm A en B: tekst, opties, sleutels en volgorde, byte voor byte (sha256 van het deel `check` in de pagina: `5b093514d1279705edb8d351f62da4661bc8968024bee3692c4503e5a440dcf8`, gelijk aan v1.0 tot en met v1.2). De zaken, de kast, de proloog, de nabespreking en het strookje: gelijk aan main (alleen de delen `boss` en `changes` van de lesdata veranderen).
- De vorm van de events, de lijst met toegestane velden, `tools/e18_analyse.py` en de slotcodes 4379 (Route 18) en 2348 (Verzekerd).
- **De eindbaas stuurt niets**: geen event en geen veld, ook niet van de nieuwe vormen. `window.E18_BOSS_SCORE` heeft dezelfde velden. Alleen het record blijft als getal op het apparaat, zoals nu.
- Starttijd (60 plus 5 per ster, hoogstens 120, vast bij de open kast), uitloop (hoogstens 3 minuten), goed +15 en fout -15 of -5 seconden, punten, reeks, rangen en de regel "verslagen vanaf 12 van de 16". De les blijft 45 minuten; de eindbaas stopt nog steeds uiterlijk ongeveer op lesminuut 33.
- Verzekerd: dezelfde vragen, dezelfde klok (geen `capDropSec`), geen veeg, tijdlijn of schuif. Alleen de weergave van punt 6 en 7 is daar ook nieuw.

### Geen les op de toets

De tijdlijn en de schuif gebruiken alleen feiten die al in de eindbaas stonden (`b-datum` en `b-21`), met dezelfde bronnen; de eindbaas komt na de eindcheck. `checkoverlap.py` blijft groen (geen woordgroep van 5 of meer woorden uit een checkvraag).

### Gevolg voor de meting

Geen voor H1 en H2: alles gebeurt na de eindcheck en er wordt niets verstuurd. De eindbaas herhaalt dezelfde begrippen als nu, dus voor de terugblik (H3) verandert de conditie v1.2 niet merkbaar; klassen met deze versie herkennen we aan de datum 20261220 in de versie. Hoe lang een tweetal over de eindcheck doet (sec van `end` min sec van `lock`), rapporteren we zoals in afwijking 4.

### Tijd (tijdmodel op de echte schermen, 20 december 2026)

Drie synthetische tweetallen met de leestijden en denkstappen van het tijdmodel van afwijking 4 (factor 0,735), elk met 3 volgordes, op de echte schermen met een stilgezette klok, main tegen deze branch. Duur van de eindbaas (van Start tot het eindscherm):

| tweetal | main | deze branch | verschil |
|---|---|---|---|
| snel (vwo, starttijd 100 s) | 168 tot 175 s, klok 59 tot 100 s, verslagen | 162 tot 167 s, klok zakt van 100 naar 39 tot 50 s, verslagen | 6 tot 8 s korter |
| gemiddeld (starttijd 80 s) | 193 tot 227 s, 10 tot 12 leerlingen, tijd op | 205 tot 236 s, 12 tot 13 leerlingen, tijd op | per volgorde -4, +12 en +21 s: het tweetal komt 0 tot 2 leerlingen verder (een foute schuif of tijdlijn kost 5 s, een foute vraag waar of niet waar 15 s) |
| traag (starttijd 60 s) | 157 tot 167 s, 6 leerlingen, tijd op | 163 tot 168 s, 6 leerlingen, tijd op | gelijk |

Het venster van de eindbaas (klastijd plus de uitloop van hoogstens 3 minuten) verandert niet, dus de les wordt niet langer. Het snelle tweetal krijgt minder tijdbonus (45 in plaats van 89 tot 100 punten) en houdt dezelfde rang. Een traag tweetal haalt de tijdlijn en de schuif niet (dat gold ook voor de sorteervragen); het speelt de veegkaarten en de nepmail.

### Beperking

Getest met geautomatiseerde tests en het tijdmodel, niet met jongeren. Of vegen en de tijdlijn in een klas echt leuker zijn en of tweetallen de witte streep begrijpen, toont pas een speeltest. De punten 6 en 7 veranderen ook de eindbaas van Verzekerd v1.2.

## 12. Route 18 versie 1.3 op een eigen adres (voorbereid 20 december 2026, ingaand bij de merge; niet besloten voor een klas)

- **Status.** Versie 1.3 staat op een eigen adres, `route-18-v13/`: `noindex`, nergens gelinkt, niet in de sitemap. `route-18/` blijft versie 1.2, met het eigen sjabloon en de eigen lesdata, byte voor byte. Welke klas 1.3 krijgt, beslist Olivier vóór de eerste les van die klas en staat in het pilotregister. Branch `claude/v13-eigen-adres`. Wat hieronder over `route-18/` als adres van 1.3 staat, gold vóór de zesde ronde.
- **Nummer.** Afwijking 9 en 10 (vmbo en mbo) en 11 (nieuwe vormen in de eindbaas) staan op andere branches; deze afwijking heeft daarom nummer 12.
- **Samen met afwijking 11.** De branch `claude/boss-interactie` (afwijking 11) is op 20 december 2026 in deze branch gemerged, zodat versie 1.3 de nieuwe eindbaas al heeft. Gaat 11 eerder live dan 12, dan is dat de 1.2 die klassen spelen; het reserveadres `route-18-v12/` moet dan opnieuw gekopieerd worden uit main op dat moment (lesdata en sjabloon), zodat het gelijk blijft aan wat klassen speelden. Besluit Olivier 12 zonder 11, dan moet de merge eruit.
- **Versies in de logs:** `route-18-v1.3-20261220-` met de hash van data en sjabloon (sleutel `route-18` in `tools/lesfabriek/src/pages.json`). Elk event draagt zijn versie in de kolom `version`.
- **Reserveadres (vervallen in de zesde ronde: 1.2 staat gewoon op `route-18/`):** versie 1.2 blijft bereikbaar op `route-18-v12/`, met precies de lesdata en het sjabloon van 1.2 (bevroren kopie: `src/engine/route-18-v12.html.tpl`, `src/lesdata/route-18-v12.json`) en dezelfde versie in de events (eerst `route-18-v1.2-20261218-41d0707`; sinds de vijfde ronde die van januari). `noindex`, niet in de sitemap. De spelleiderskaart noemt dit adres als terugval. Het klasrapport leest een klas van 1.2 uit dit adres.
- **Bron:** de beoordeling met rubric v1 van 20 december 2026 en de prioriteiten van Olivier: ergens naartoe werken en weten wat er gebeurt, hoeveel je leert, of het ertoe doet.

### Wat verandert (alleen bij de lesdata met het veld `v13`)

1. **Drie doelen.** Op het startscherm en in de proloog: "Na deze les kun je" met drie doelen, zonder datum of regel (de startcheck blijft schoon). Bij elk briefje staat welk doel gehaald is. Op het eindscherm vinkt het tweetal zelf aan wat het nu kan. Niets daarvan wordt verstuurd.
2. **Klastijd en Tijd!.** In de regel onder de kop staat de klastijd (24 minuten vanaf het eind van de startcheck, dezelfde klok die de eindbaas al gebruikt) en de richttijd van de zaak ("zaak 2 klaar bij 15:00"). Ligt een tweetal meer dan een minuut achter op de richttijd, dan staat er een korte tip. Op 1 minuut staat er "Nog 1 minuut!" (met een gong als geluid aan staat). Om 00:00 stopt de escape vanzelf met het scherm Tijd!; de knop daar is dezelfde als bij We stoppen, dus hetzelfde event `lock` met `opened: false`. De docent hoeft niet meer te zeggen dat iedereen moet stoppen; wie later begon, stopt met We stoppen.
3. **Geluid.** Korte tonen bij goed, fout, een open slot, de open kast, Tijd! en een verslagen eindbaas, gemaakt in de browser (WebAudio, geen bestanden). Standaard staat het uit (besluit controlekamer 20 december 2026: 30 laptops tegelijk is te luid); een tweetal zet het aan met de knop Geluid (de keuze blijft als één vlag op het apparaat, `e18-geluid`). Op het bord staat geluid uit; met Geluid op het bord klinkt alleen een gong bij elke richttijd en bij 00:00. Met beweging uit bewegen de nieuwe onderdelen niet.
4. **Minder tekst en minder scrollen.** Documenten als tabbladen (toetsenbord: pijltjes, Home en End); Controleer blijft onderaan in beeld, met Hint ernaast; bij de kaartjes van zaak 2 krijgt de puzzel meer breedte dan het document; knoppen minstens 44 px; per zaak minder woorden (alle tekst die een leerling in de zaak kan zien, zonder papier en docent): zaak 1 van 723 naar 563 (min 22 procent), zaak 2 van 1068 naar 942 (min 12 procent, of min 22 procent zonder de nieuwe nepmail), zaak 3 van 753 naar 676 (min 10 procent), zaak 4 van 820 naar 737 (min 10 procent). In zaak 1 noemen de mails nu zelf het diploma en de soort opleiding (geen inbox en kaart meer naast elkaar voor de eerste puzzel). Nieuwe puzzel-id `z1a-mails`, zodat de tabellen per vraag niet mengen; de antwoorden en het cijfer 4 blijven.
5. **Voorbeeld en opbouw.** Elke zaak begint met een uitgewerkt voorbeeld (zaak 2: Lotte, was boven de kaartjes) en wat er op het spel staat. Elke puzzel heeft een niveau (opwarmer, pittig, expert voor de bonus). In zaak 2 komt de chat met Fenna nu eerst (opwarmer), dan de kaartjes.
6. **Weet je nog?** voor elk tweetal, ook als het achterligt. Wie meer dan een halve minuut achterligt op de richttijd van de vorige zaak, krijgt een korte versie: één uitspraak en Klopt of Klopt niet. In puzzel 2 van zaak 1 en 3 staan de regels dicht ("probeer het eerst zonder"); na een fout gaan ze vanzelf open. Er wordt niets van verstuurd.
7. **Nepmail voor iedereen.** Na zaak 2 stuurt Fenna een nepmail van "DUO" door; het tweetal tikt de 3 tekens van nep aan. Zonder ster, zonder straf, niets verstuurd. Stempel Oefening, geen logo, geen link, een Gmail-adres dat niet kan bestaan; bronnen per teken (duo.nl, fraudehelpdesk.nl, rijksoverheid.nl), dezelfde als de nepmail van de eindbaas.
8. **Verhaal.** Bij de open kast staat wat het tweetal redde (alleen de zaken die het sloot) en een briefje van mevrouw Bakker.
9. **Eindscherm in drie stappen, in de volgorde van de les** (zo ook op het docentenscherm en de spelleiderskaart). 1 wat jullie bereikten (rang, doelen afvinken, start- en eindcheck in één regel, eindbaas) met op hetzelfde scherm de feedback zoals voorheen (Hoe leuk, Hoeveel geleerd, Verstuur: geen klik nodig), 2 nabespreken (de vier stellingen van afwijking 7, Snel klaar?), 3 jouw plan (één regel op jezelf toepassen: je route, je examenjaar en je eigen aanmelddatum, met uitleg; dan een stap met een datum als plankaart om te printen of als pdf te bewaren). Is de aanmelddatum in het gekozen examenjaar al voorbij (datum van het apparaat), dan zegt het scherm dat en wat je dan doet; de plankaart neemt geen datum in het verleden aan. Plankaart, vinkjes en feedbackkeuzes blijven bij herladen staan: alleen in dit tabblad (sessionStorage, hooguit een uur), nooit verstuurd; een nieuwe start wist ze. Het papieren strookje blijft.
10. **Docent.** "Klaar in 10 minuten" in vier stappen met één printpakket (`pilotpakket/route-18-printpakket.pdf`: spelleiderskaart, antwoorden, strookjes). Op het docentenscherm staat geen "kamer" of "het slot" meer waar leerlingen "zaak" en "archiefkast" zien. De projectiemodus blijft.
11. **Terugblik.** Op de docentkant van de terugblik (`tools/terugblik-route-18.html`) een extra handopsteken na de vijf vragen: "Heb je je stap gedaan?", per leerling, alleen tellen, op papier. Het vak Getallen heeft er een kolom voor. De vijf vragen en hun telling veranderen niet.

### Wat gelijk blijft

- De start- en eindcheck (vorm A en B), byte voor byte; sha256 van het deel `check` in de pagina gelijk aan 1.0 tot en met 1.2.
- De vorm van de events en de lijst met toegestane velden; er komt geen event en geen veld bij. `tools/e18_analyse.py` en de slotcode 4379 zijn niet veranderd.
- Wat er wordt verstuurd. Nieuw op het apparaat: de vlag `e18-geluid` en, alleen in het tabblad en hooguit een uur, het eindscherm (`e18-endrun-route-18` in sessionStorage).
- De andere lessen. Sinds de derde ronde (23 december 2026) draait Verzekerd v1.2 op het bevroren sjabloon van Route 18 v1.2 (`route-18-v12.html.tpl`, byte voor byte het sjabloon van main): de pagina, de lesdata en de versie in de events van Verzekerd zijn gelijk aan main. Daarvoor deelde Verzekerd het nieuwe sjabloon en veranderde zijn eindbaas mee (afwijking 11, punt 6 en 7); dat gebeurt bij deze merge dus niet.

### Geen les op de toets

`checkoverlap.py` vindt 0 woordgroepen van 5 of meer woorden uit een checkvraag, ook in de nieuwe teksten (doelen, voorbeelden, nepmail, plankaart, overdracht). `antwoordlengte.py --strikt`: in geen enkele meerkeuzevraag van de les is het goede antwoord het langste of het kortste. De overdracht (stap 3 van het eindscherm) en de nepmail komen na de eindcheck of gaan niet over een checkvraag; de korte versie van Weet je nog? is een uitspraak, geen checkvraag.

### Gevolg voor de meting en hoe de analyse dit scheidt

- **Tijd!** stopt de escape om 00:00 op het scherm. Tweetallen die eerder doorspeelden tot de docent stop zei, doen de eindcheck nu op tijd. Dat kan de eindcheck iets eerder laten vallen dan in 1.2. We rapporteren per versie de tijd tot het event `end` en het aandeel met beide checks.
- **Weet je nog? voor iedereen** is extra ophalen vóór de eindcheck, ook voor trage tweetallen. Dat hoort bij de conditie 1.3; we vergelijken versies niet als effect.
- **Minder tekst, voorbeeld, nepmail** veranderen de oefening vóór de eindcheck. Hoofdanalyse ongewijzigd over alle versies samen; per versie alleen beschrijvend, met dezelfde regel als afwijking 4 (minstens 3 klassen van 2 scholen).
- **Plankaart en stap met datum:** de telling met handopsteken (afwijking 7) blijft de maat; de plankaart wordt niet gemeten.
- **Feedback op stap 1:** de vragen en het event `pupil_feedback` zijn gelijk, maar de meeste tweetallen geven hun oordeel nu vóór de nabespreking (in 1.2 kon dat ook, onderaan het eindscherm). Doel: meer antwoorden. Plezier en geleerd rapporteren we per versie beschrijvend, niet als effect.
- **Terugblik:** de vraag "Heb je je stap gedaan?" is zelfrapportage met handopsteken, beschrijvend per klas, geen hypothese.

### Fixes na de beoordeling van 20 december 2026 (68,4 van 100)

De MOETs van die beoordeling: (1) "15 januari" werd in zaak 3, puzzel 1 op 1366 px afgekapt tot "15 janu": de datumrijen houden de smalle kolom van 1.2 en een datum breekt naar een nieuwe regel in plaats van af te kappen (test op 1366 px); (2) Jouw datum en de plankaart tonen nooit een datum in het verleden (zie 9); (3) de twee zinnen over de gift zijn voorwaardelijk en kloppen met het infoblad: "alleen nog een gift als ze binnen 10 jaar een diploma haalt" (zaak 2) en "niet meteen een gift" (zaak 4); (4) en (5) volgorde en feedback (zie 9); (6) herladen op het eindscherm (zie 9); (7) geluid standaard uit (zie 3). Start- en eindcheck, de vorm van de events, `tools/e18_analyse.py` en 4379 zijn niet veranderd.

### Tweede ronde: quick wins (23 december 2026, branch `claude/route18-v13-quickwins`)

Gaat boven de punten hierboven waar die iets anders zeggen. Start- en eindcheck, de vorm van de events, `tools/e18_analyse.py` en 4379 zijn niet veranderd; er wordt niets nieuws verstuurd.

- **Zeker of gok.** Het eerste antwoord op elke puzzel sluit met Zeker of Gok. Na een zekere fout staat bij de uitleg "Je was zeker, maar ..." met de regel. Zeker en goed is een voltreffer; zeker en fout haalt er een af. De keuze staat niet in de events.
- **Waarom?** Voor elk slot maakt een van de twee hardop een zin af; op het briefje staat hoe je het kunt zeggen.
- **Ophalen.** In zaak 3 en 4 belt iemand met een vraag over zaak 1 en zaak 2 (geen ster, geen straf). Puzzel 2 van zaak 4 is nieuw (`z4d-balie`): zes vragen uit zaak 1 tot en met 4 om te vegen. `z4b-meeloop` is nu de bonus; `z4c-flyer` en `z2c-bsa` zijn weg; nieuw is bonus `z2d-mirthe`.
- **Vormen in de zaken.** Zaak 1 puzzel 1 en zaak 4 puzzel 2 zijn veegkaarten, zaak 3 puzzel 1 is de tijdlijn (met 1 februari als afleider). Het antwoord in het event houdt de vorm van een sorteervraag.
- **Rollen.** Bestuurder en checker, wisselen per zaak. **Joker:** een per tweetal, houdt na een fout de hele ster in het spel (`first` en `tries` in het event blijven eerlijk).
- **Tempo.** De escape duurt 20 minuten in plaats van 24 (richttijden 5, 9, 13 en 16). Wie meer dan een minuut achterligt, krijgt per zaak een puzzel: die tweetallen sturen dus minder `answer`-events. Wie de kast opent met nog 4 minuten of meer, krijgt vijf spoedzaken voor de eindcheck (niet in de events).
- **Eindbaas.** De laatste 45 seconden en de laatste 4 leerlingen tellen dubbel. `b-bsa` is vervangen door `b-vwombo`.
- **Klas tegen de Papierberg** op het bord, een **klasintro** op het bord en geluid op het bord standaard aan (een knop). De docent telt handen en typt punten; de stand staat hooguit 3 uur op de computer van het bord, zonder namen.
- **Doe het nu** (minuut 35 tot 43, stap 3 van het eindscherm): per leerling de eigen aanmelddatum, een officiele site om een open dag of opleiding te zoeken, een stap met dag, tijd en plek, en een agendabestand met twee meldingen per afspraak dat op het apparaat wordt gemaakt.
- **Nabespreking.** Stelling 2 en 4 kloppen nu, 1 en 3 niet. De doelen om af te vinken staan nu op stap 2 van het eindscherm; op stap 1 staan de klaspunten. Het bsa en de OER zijn uit de les.
- **Gevolg voor de meting.** Andere puzzels, vier minuten korter en meer ophalen voor de eindcheck: 1.3 is een andere conditie dan 1.2. Per versie alleen beschrijven.
- **Nog niet bijgewerkt:** zie de derde ronde.

### Derde ronde (23 december 2026, branch `claude/route18-v13-r3`)

Na de onafhankelijke beoordeling van de tweede ronde (69,5 van 100, NO-GO). Gaat boven de punten hierboven waar die iets anders zeggen. Start- en eindcheck, de vorm van de events, `tools/e18_analyse.py` en 4379 zijn niet veranderd; er wordt niets nieuws verstuurd. Main (met afwijking 13) is in de branch gemerged; `route-18-cycli/` en zijn bronnen zijn byte voor byte die van main.

- **Klasintro op het bord.** Een getekend filmpje van acht beelden, samen 79 seconden, gemaakt in de pagina (SVG en CSS, geen bestanden): berichtjes, de Papierberg, het doel, de rollen, zeker of gok, de klas samen, drie dingen om op te letten, en schermen open. Per beeld leest de docent een zin voor; de woorden lichten op in leestempo. Geluid en een zachte beat uit WebAudio, met de knop van het bord. Geen datum, geen regel. Met beweging uit staat elk beeld stil en compleet. Er is een lege plek voor een stem: een bestand naast de pagina, met de starttijd per beeld in `v13.voice`; de CSP laat alleen geluid van het eigen adres toe.
- **Stopregels.** Docentenscherm en bord zeggen nu overal dat de schermen om 00:00 vanzelf stoppen.
- **Een minuut extra voor de kast.** Zijn om 00:00 alle vier de sloten open (of is de laatste puzzel net goed), dan krijgt het tweetal nog 60 seconden voor de code. Het event `lock` heeft dan `opened: true` met `sec` tussen 1200 en 1260.
- **Een eindbaas voor elk tweetal.** Wie de kast laat of niet opent, speelt na de eindcheck een korte eindbaas: 45 tot 60 seconden, makkelijke vragen eerst, verslagen bij 3 geholpen leerlingen, zonder rang en record. Hij begint tot hooguit 4,5 minuut na 00:00 van de eigen klok. De gewone eindbaas loopt uiterlijk 4 minuten na 00:00 (was 3). In het lesplan duurt de eindcheck nu van minuut 26 tot 30 en de nabespreking van 30 tot 35; die eindigt dus op dezelfde minuut als eerst.
- **Tempo.** Het begin van een zaak toont geen documenten en regels meer; die komen bij de puzzel die ze nodig heeft, en puzzel 1 van zaak 1 en 3 toont alleen de regels die erbij horen. De korte versie van een zaak gaat nu ook in als puzzel 1 meer dan 72 procent van de tijd van die zaak kostte. Wie ver achterligt, krijgt geen Weet je nog? (zaak 2 en 3: meer dan 150 seconden; zaak 4: elke achterstand) en ziet de nepmail met de drie tekens al aangewezen. Zaak 2 en 4 hebben minder woorden. De dialoog na `z2b-fenna` is weg; wat je zelf stopzet, staat bij Dit neem je mee.
- **Spelregels een voor een.** Het startscherm heeft drie regels. Zeker of gok komt in zaak 1, de joker in zaak 2, de tijd per ster voor de eindbaas in zaak 4.
- **Papierberg met handen.** Niemand roept nog punten. De docent telt handen per slot, voor de kast, voor de eindbaas en voor een stap met een datum; alleen het totaal van de klas staat op het bord.
- **De wachtrij.** Een tweetal met tijd over krijgt op stap 1 van het eindscherm steeds nieuwe leerlingen (diploma, wens, datum van vandaag) met vijf vaste antwoorden, en telt hoeveel er op rij goed zijn. De regels zijn die van zaak 1 en 3. Na de eindcheck, tot de nabespreking begint; niets wordt verstuurd.
- **Doe het nu.** Een aanmelding na de eigen laatste aanmelddag wordt niet aangenomen; een andere stap na die dag krijgt een waarschuwing op de plankaart.
- **Kleiner.** Geen "Eindcheck: 0 of 1 van 4 goed" meer voor een zwak tweetal (per vraag bekijken kan nog). De kop op een telefoon is ongeveer 75 pixels lager en de sterren duwen de sloten niet meer van het scherm. De knoppen bedekken de datums van de tijdlijn niet meer. Het bord past op 1366 x 768.
- **Feiten (feitencheck van 23 december 2026).** De eindbaas zegt niet meer dat aanmelden voor een open dag vaak niet hoeft (bron: Studiekeuze123, gelezen op 23 december 2026). De docenttekst bij zaak 2 noemt de ov-schuld als bedrag van 2026 en zegt dat te laat stopzetten pas vanaf de volgende maand werkt.
- **Tijdmodel op de echte pagina** (`tests/e2e/rookproef/tijdmodel.mjs`; een model, geen meting): zie de tabel hieronder.
- **Gevolg voor de meting.** Tweetallen die ver achterliggen, halen minder op voor de eindcheck en maken minder puzzels dan tweetallen op schema; `answer`-events per tweetal verschillen dus met het tempo. Per versie alleen beschrijven.
- **Docentmateriaal.** Spelleiderskaart, docentenblad, printpakket, pilotpakket, checklist, strookje, leerdoelenkaart, `les/route-18.html` en `lessons.json` zijn op 23 december 2026 opnieuw gemaakt voor deze versie. De bestanden van versie 1.2 staan bij het reserveadres in `route-18-v12/`. De vijf vragen van de terugblik zijn niet veranderd.

**Tijdmodel.** Vier verzonnen tweetallen spelen de echte pagina met een stilgezette klok, elk twee keer. Per scherm telt het script de woorden, de keuzes en de tikken. Sterk en gemiddeld op een Chromebook (240 en 180 woorden per minuut), traag en heel traag op een telefoon van 360 pixels (125 en 100 woorden per minuut, 40 tot 50 procent fout bij de eerste keer). Het tempo x 0,6 is gekozen op de uitkomst van de onafhankelijke beoordeling (sterk tweetal na ongeveer 10 minuten bij de kast in het snelle tempo). Tijden vanaf het eind van de startcheck.

| tempo | tweetal | sloten | kast open | eindcheck begint | vragen in de eindbaas | stap 1 klaar |
|---|---|---|---|---|---|---|
| Snel (x 0,6) | sterk | 4 en 4 | 10:17 en 11:20 | 12:30 en 13:33 | 16 en 16 | 16:04 en 17:04 |
| Snel (x 0,6) | gemiddeld | 4 en 4 | 15:54 en 15:29 | 19:00 en 18:35 | 16 en 16 | 23:51 en 23:28 |
| Snel (x 0,6) | traag | 4 en 4 | 19:05 en 16:56 | 19:34 en 17:44 | 4 en 8 | 23:13 en 23:37 |
| Snel (x 0,6) | heel traag | 4 en 4 | 17:59 en 18:34 | 18:58 en 19:13 | 5 en 3 | 24:34 en 24:22 |
| stress (x 1) | sterk | 4 en 4 | 16:22 en 16:56 | 16:59 en 17:33 | 16 en 14 | 22:42 en 23:04 |
| stress (x 1) | gemiddeld | 4 en 4 | 17:02 en 18:34 | 17:51 en 19:07 | 7 en 3 | 24:02 en 23:39 |
| stress (x 1) | traag | 4 en 4 | 19:08 en 19:10 | 19:56 en 19:59 | 3 en 2 | 25:30 en 25:37 |
| stress (x 1) | heel traag | 2 en 3 | Tijd! en Tijd! | 20:06 en 20:07 | 1 en 1 | 26:48 en 26:57 |

Elk tweetal begint op tijd aan de eindcheck en speelt een eindbaas. In het snelle tempo opent ook het traagste tweetal de kast. In het stresstempo opent het traagste tweetal hem niet, en is het langzame tweetal rond lesminuut 32 klaar met stap 1: de docent begint dan al met de Papierberg.

### Vierde ronde (23 december 2026, branch `claude/route18-v13-r3`)

Na de onafhankelijke beoordeling van de derde ronde (72,8 van 100). Gaat boven de punten hierboven waar die iets anders zeggen. Start- en eindcheck, de vorm van de events, `tools/e18_analyse.py` en 4379 zijn niet veranderd; er wordt niets nieuws verstuurd.

- **Papierberg.** Het laatste deel valt pas bij de handen met een stap met een datum (nodig: de helft van het aantal tweetallen). De klasintro, de docenttekst en de spelleiderskaart zeggen hetzelfde.
- **Eindbaas.** Een tweetal op de laagste rang dat hem niet verslaat, leest een vriendelijk eind: geen punten, rang of record. Nog eens spelen kan.
- **De wachtrij.** Wie vroeg klaar is, krijgt eerst drie leerlingen, direct onder de kast.
- **Scherm.** Een meter in de kop (sloten en goud). Minder woorden in zaak 1 en 3. Op een telefoon is het document ingeklapt. Per puzzel een voorleesknop, alleen met een Nederlandse stem op het apparaat. Zaak 4 puzzel 1 is kaartje voor kaartje tikken (zelfde antwoorden, zelfde event). De knoppen van de tijdlijn plakken niet meer.
- **Doe het nu.** Een open dag met plek "thuis" wordt niet aangenomen.
- **Spelleiderskaart.** De voorkant is genoeg om de les te geven; de achterkant is naslag.
- **Tijdmodel.** Snel (x 0,6): elk tweetal opent de kast; stap 1 klaar rond 15:20 tot 16:20 (sterk), 22:25 tot 23:05 (gemiddeld), 23:35 (traag), 24:00 tot 24:30 (heel traag). Stress (x 1): het heel trage tweetal opent de kast niet (ook niet in de derde ronde); het trage tweetal opende hem in 1 van 2 runs niet (derde ronde: wel). Oorzaak volgens het model: zaak 1 is korter, waardoor zo'n tweetal minder vaak de korte zaak 2 krijgt. Een model, geen meting.
- **Gevolg voor de meting.** Minder tekst vóór de eindcheck verandert de oefening; per versie alleen beschrijven.

### Vijfde ronde: de herstellingen van januari (26 december 2026, branch `claude/v13-januari`)

Gaat boven de punten hierboven waar die iets anders zeggen. De herstellingen die de lessen van januari kregen (afwijking 16, 17, 21, 22 en 23) zitten nu ook in 1.3. Start- en eindcheck, de vorm van de events, `tools/e18_analyse.py` en 4379 zijn niet veranderd; er wordt niets nieuws verstuurd.

- **Versies in de logs:** 1.3 heet nu `route-18-v1.3-20261226-` met de hash van data en sjabloon (sleutel `route-18` in `tools/lesfabriek/src/pages.json`).
- **Reserveadres `route-18-v12/`:** dit is nu versie 1.2 zoals de januariklassen hem spelen, met dezelfde versie in de events (`route-18-v1.2-20261225-ed211f6`) en dezelfde pdf's. Verzekerd draait op hetzelfde bevroren sjabloon; pagina, lesdata en versie zijn byte voor byte die van januari.
- **Zoals in 1.2:** de knop Nieuwe klascode bovenaan na Stop, de vraag dezelfde klas of een nieuwe klas (bij openen, op een scherm dat open blijft staan en bij Opnieuw), dezelfde `teacher_start` na 2 uur, de klascode op het leerlingscherm, de waarschuwing bij een leeg vak, 0,4 seconde rust na een nieuw scherm, de sorteerpuzzel zonder grid, de bron `skFeb` en de docentzin bij zaak 3.
- **Eigen aan 1.3, omdat 1.2 deze delen niet heeft:**
  - Ook de volgende veegkaart of tikkaart, en Zeker of Gok na de laatste kaart, krijgen 0,4 seconde rust. Zonder die rust beantwoordde een dubbeltik ook de kaart erna. Vegen en toetsen veranderen niet.
  - Na Nieuwe klascode begint de volgende klas met een hele Papierberg en een klok van Doe het nu op 08:00.
  - De vraag dezelfde klas of een nieuwe klas wacht zolang de klasintro speelt, en tot 3 minuten na de klok van Doe het nu (de laatste klap).
  - De klascode staat ook bij de telefoontjes, de spoedzaken en Tijd!. Niet bij de open kast, de eindbaas en het eindscherm.
  - Bij Probleem? houdt 1.3 de eigen tekst over de archiefkast.
- **Bewijs:** `tests/e2e/specs/route18-v13-januari.spec.mjs` en `python3 tools/lesfabriek/vergelijk_meting.py --oud 8a52d88b` (alleen de bronnen en die ene docentzin zijn anders).

### Zesde ronde: eigen adres, regels dicht, een reden per fout (26 december 2026, branch `claude/v13-eigen-adres`)

Gaat boven de punten hierboven waar die iets anders zeggen. Start- en eindcheck, de vorm van de events, `tools/e18_analyse.py` en 4379 zijn niet veranderd; er wordt niets nieuws verstuurd.

- **Eigen adres.** `route-18-v13/`, met eigen sjabloon (`route-18-v13.html.tpl`) en eigen lesdata (`route-18-v13.json`, veld `adres`). `route-18/`, zijn sjabloon, lesdata en pdf's zijn gelijk aan het januaripakket. Docentenscherm, bord, spelleiderskaart, strookje, docentenblad, checklist, printpakket en terugblik van 1.3 staan in de map van het nieuwe adres. Het reserveadres `route-18-v12/` is niet meer nodig: de terugval is `route-18/`.
- **Versie in de logs:** `route-18-v1.3-20261226-` met de hash van data en sjabloon (sleutel `route-18-v13` in `tools/lesfabriek/src/pages.json`). Het product blijft `escape18-route-18`.
- **Op het apparaat** bewaart 1.3 alles onder het eigen adres (klas, voortgang, record). Op één computer lezen 1.2 en 1.3 dus nooit elkaars klas. Wie halverwege terugvalt op 1.2, krijgt een nieuwe klascode.
- **Klasrapport.** Een klas van 1.3 leest de vragen uit `route-18-v13/` (herkend aan de puzzel-id's). Voor 1.2 verandert er niets.
- **Regels dicht.** Elke zaak begint met de regels: het tweetal leest ze samen, dan gaan ze dicht. In de puzzels stonden de regels of het infoblad naast de vraag; nu niet meer. Het Spiekblad openen mag vóór het eerste antwoord en kost een halve ster. In het event staat dan `hint: true` (bestaand veld, zoals bij Hint en Toon waar het staat). Na een fout gaan de regels vanzelf open. Het voorbeeld staat op het spiekblad.
- **Een reden per fout antwoord.** Na een fout staat er waarom juist het gekozen antwoord niet klopt, in plaats van een algemene regel: in de puzzels, bij Weet je nog?, de telefoontjes, de spoedzaken, De wachtrij en de eindbaas. Bij sorteren en aantikken gaat het over één fout tegelijk.
- **Minder lezen.** Hoogstens 60 woorden vóór de eerste tik op elk scherm, in de puzzels meestal 20 tot 30. Dat waren er tot 229. De start- en eindcheck zijn niet veranderd. De kaartjes van zaak 2 komen een voor een. De opleidingen in de tijdlijn hebben hun soort erbij; de overzichtstabel is weg.
- **Minder vaktaal.** "Bachelor" is "opleiding op hbo of universiteit", "propedeuse" is "jaar 1 van het hbo gehaald". Bij moeilijke woorden in de regels toont een tik de betekenis.
- **Minder makkelijk te raden.** Foute antwoorden die niemand koos als hij de vraag las, zijn vervangen (Fenna, Sami en drie keer Weet je nog?). Bij de bonus staat niet meer dat fout niets kost.
- **Vroeg klaar.** Met meer dan 8 minuten over vraagt De wachtrij eerst 8 leerlingen (anders 3). Daarna begint het tweetal alvast met Doe het nu: leerling links, en met meer dan 7 minuten over allebei. Wie in het klassikale deel klaar is, zoekt een tweede dag.
- **Tijdmodel.** `tests/e2e/rookproef/tijdmodel.mjs` liep vast: de rust van 0,4 seconde na een nieuw scherm ging op de stilgezette klok nooit voorbij. Dat is hersteld en er is een test voor. Het model toont nu ook de minuten per fase.
- **Gevolg voor de meting.** Puzzels uit het hoofd en een reden per fout zijn een andere oefening dan in 1.2. `hint` telt in 1.3 ook het spiekblad mee. Per versie alleen beschrijven.
- **Bewijs:** `tests/e2e/specs/route18-v13-adres.spec.mjs`; dezelfde speelbeurt geeft vóór en na deze ronde dezelfde events (`route18-v13-januari.spec.mjs`, laatste test).

### Beperking

Versie 1.3 is niet met jongeren gespeeld. Getest met geautomatiseerde tests en met het tijdmodel van de beoordeling (een sterk tweetal op een Chromebook en een traag tweetal met zwakke lezers op een telefoon). De klasvideo met stem is er nog niet; de proloog en de voorleestekst op de spelleiderskaart werken zonder video. Een speeltest met jongeren buiten de pilot is een voorwaarde voor de merge, zoals bij 1.2.

## 13. Route 18 "Gok, kijk, doe": briefing op het bord, missie op de laptop (voorbereid 20 december 2026; besloten voor drie groepen van één school, gemerged 23 december 2026)

- **Status.** Besluit Olivier (20 december 2026): in één school krijgen drie van de vijf groepen deze les; de twee andere groepen (dezelfde docent, dezelfde week) en de andere school houden 1.2 op `route-18/`. Branch `claude/structuur-proef`, PR #152, gemerged op 23 december 2026 (squash-merge naar main). De les staat live, met `noindex` en nergens gelinkt. Het pilotregister noemt per groep de versie vóór de eerste les.
- **Nummer.** Afwijking 9 tot en met 12 staan op andere branches (vmbo en mbo, de eindbaasvormen, versie 1.3). Deze heeft daarom nummer 13.
- **Adres en versie:** `route-18-cycli/` (leerlingen, met `#docent` voor de docent) en `route-18-cycli/bord.html` (het klasbord). `noindex`, nergens gelinkt, niet in de sitemap. Slug `route-18`, dus hetzelfde product `escape18-route-18` in de events, met een eigen versie: `route-18-vcycli-1.0-20261220-` met de hash van data en sjabloon (sleutel `route-18-cycli` in `tools/lesfabriek/src/pages.json`).
- **Gebouwd op versie 1.3** (branch `claude/route18-v13`, d21b4dc: 1.3 met de fixes van 20 december 2026 en de eindbaas van afwijking 11), als vaste kopie in `tools/structuur-proef/basis/` (zie `BRON.md`): het sjabloon `route-18-cycli.html.tpl` maakt `tools/structuur-proef/maak_motor.py` uit die kopie plus één blok; de lesdata maakt `maak_lesdata.py` uit de kopie plus het veld `cycli`. Zo hangt deze les niet af van de merge van 1.3, en voegt een merge alleen deze les toe: `route-18/` (1.2) en zijn lesdata en sjabloon blijven byte voor byte gelijk aan main (`controle.py`, stap 6). Doelen, geluid, eindscherm in drie stappen, plankaart en eindbaas zijn dus die van 1.3.
- **Bron:** de verkenning van vijf structuren van 20 december 2026 (`lessen-fun/structuur-verkenning.md`, structuur S4) en de vraag van Olivier: leren, plezier, en een stap zetten.

### Wat verandert (alleen op `route-18-cycli/`)

1. **Vier cycli van gok, kijk, doe** tussen de startcheck en de kast. Per zaak eerst een briefing op het bord van 1,5 tot 2 minuten (video met ondertitels in beeld, of de docent leest het script voor), met één gok voor de hele klas: de video stopt, iedereen steekt 1 of 2 vingers op, de docent drukt op spatie voor het antwoord. Er wordt niets geteld of verstuurd. Dan een missie op de laptop van 4, 4, 3,5 en 3 minuten.
2. **De missie** heeft twee opdrachten in de nieuwe vormen (vegen, tijdlijn, schuif, plus kiezen, aantikken en een chat), een briefje met het cijfer, voor snelle tweetallen een Turbo (bonus) en Terugkijken: de samenvatting van de briefing, die de ster van die opdracht kost (zoals een hint). Missie 2 tot en met 4 beginnen met Weet je nog? (Klopt of Klopt niet, niet verstuurd, zoals in 1.2). Dezelfde fictieve leerlingen, dezelfde regels en dezelfde antwoorden als de puzzels van de zaak; de nepmail van zaak 2 is de Turbo van missie 2 (en blijft in de eindbaas voor iedereen).
3. **Missieklok.** Om 0:00 krijgt elk tweetal het cijfer toch (het slot gaat half open) en staat er: kijk naar het bord. Niemand loopt meer dan één missie achter. De klastimer van 24 minuten van 1.3 staat uit: het bord houdt de tijd bij, en de startcode zet de missieklok gelijk met het bord (fix 1 hieronder).
4. **Klasbord** (`bord.html`): klastijd van 45 minuten, een intro van ruim een minuut zonder inhoud (verhaal, gok, kijk, doe, de drie doelen, de eindbaas), de klascode, de briefings, de missieklok, het slot dat opengaat tussen de cycli ("hand op: wie deed het zonder Terugkijken?"), de kast met de jaarplanner, de eindcheck, de eindbaas met klasrecord (alleen op het bord), het eindscherm, de nabespreking met de vier stellingen (tellen, vingers, antwoord) en het strookje. Geluid (WebAudio, geen bestanden) met een knop Test geluid. Het bord en de laptops zijn los van elkaar: geen verbinding, niets verstuurd (`connect-src 'none'`).
5. **Docent.** Eén A4 (`docent-a4.pdf`, klaar in minder dan 10 minuten, met de regel "geluid via het bord werkt") en een voorleesscript van de vier briefings voor als er geen geluid of video is.
6. **Eindbaas.** Starttijd zoals 1.3 (60 seconden plus 5 per ster, hoogstens 120), maar nooit voorbij ongeveer 33:30 (4,5 minuten na missie 4, zie fix 3), zodat stap 1 van het eindscherm af is als de nabespreking om 35:00 begint.

### Fixes na de beoordeling van 20 december 2026 (73,4 van 100)

De MOETs van `rubric-grade-route18-cycli.md`, met de basis van 1.3 na zijn eigen fixes (d21b4dc):

1. **Bord en laptops lopen gelijk, zonder verbinding.** Bij elke missie toont het bord een **startcode** van drie cijfers; het tweetal typt hem in en pas dan opent de missie. De code komt uit de klascode (op het bord en op elke laptop), het missienummer en het blok van 15 seconden van de missieklok; elk blok heeft een eigen code. De laptop vindt het blok en zet zijn missieklok op de tijd van het bord (binnen 15 seconden). Een code van een latere missie opent die missie; de missies ertussen tellen als half open (cijfer gegeven, geen event). Drie foute codes: 15 seconden wachten. Er gaat niets heen en weer: dezelfde functie staat in `bord.js` en in het motorblok, en `test/run-bord.mjs` toont dat ze dezelfde codes geven. Het docentscherm toont de vier startcodes als het bord uitvalt.
2. **Snelle tweetallen.** Na de Turbo een **coach-ronde**: een ander tweetal helpen met een vraag (nooit het antwoord), of praten over de vraag van de zaak (`discuss` uit de lesdata), of samen een eigen kaart bedenken voor de nabespreking. De Turbo van missie 2 is nu de bonuspuzzel over de OER uit 1.3 (z2c-bsa). Geen nieuw feit.
3. **Iedereen klaar voor 35:00.** Na missie 4 (de klok uit de startcode) gaat een tweetal dat nog niet bij de eindcheck is, met Tijd! naar de eindcheck: na 60 seconden (om 30:00, zoals het bord), 30 seconden later als het de code van de kast al typt, en al na 30 seconden als missie 4 half open eindigde. Dat is het lock-event van We stoppen (`opened: false`). De eindbaas stopt ongeveer om 33:30, ook bij de eerste keer. Stap 1 van het eindscherm is in deze les kort (rang, de feedback, de checks; de twee vrije vragen klappen open, de doelen om af te vinken staan op stap 2). In het tijdmodel van de beoordeling heeft elk tweetal stap 1 met de feedback af voor 35:00.
4. **Schuif op een telefoon:** de knoppen - en + vallen nergens meer onder de balk met Controleer (geen plakbalk bij de schuif; de doorzichtige rand van de balk vangt geen tik).
5. **De nepmail voor elk tweetal**, in missie 2 zodra het slot open is en vóór de Turbo (dezelfde mail en bronnen als in 1.3; geen ster, geen event). Loopt de tijd op vóór de mail, dan toont het scherm met het halve slot de mail met de drie tekens al aangewezen en wat je doet.
6. **Nabespreking:** twee stellingen kloppen, twee niet (1 klopt niet, 2 klopt, 3 klopt, 4 klopt niet), met bronnen in `cycli._bron.debrief`; het bord kleurt het goede antwoord per stelling; de antwoorden staan op het docentscherm (lesplan en antwoordblad), op de A4 en op het bord.
7. **Video's.** Geen video in de repo. Het bord staat standaard op **Voorlezen** en de les werkt helemaal zonder video; Video kan pas als alle vier de definitieve video's er zijn (`briefing-zaakN-stem.mp4`). Een conceptvideo zonder stem (met CONCEPT in beeld) verschijnt alleen als een docent hem zelf laadt, en dan zegt Klaarzetten dat het een concept is. Geen "(concept)" meer in de titels die een klas ziet.

Ook: het eindscherm volgt de volgorde van 1.3 na de fix (1 bereikt met feedback, 2 nabespreken, 3 plankaart), geluid op de laptops staat standaard uit, en de afdruk Klaar in 10 minuten verwijst naar de strookjes (`pilotpakket/route-18-strookje.pdf`) en de A4, niet naar het printpakket van 1.3.

### Fixes na de tweede beoordeling (74,5; 20 december 2026)

- **Wachttijd van 15 seconden.** Na drie foute startcodes is het veld precies 15 seconden dicht, met een zichtbare aftelling, en komt daarna vanzelf terug. Het einde van de wacht staat in de bewaarde voortgang: herladen verlengt of verkort de wacht niet.
- **Klascode.** Op het startscherm is een leeg of fout klascodeveld een fout (5 tekens, zonder I, O, 0 en 1). Het briefscherm toont de klascode van de laptop en laat het tweetal die aanpassen, zonder voortgang te verliezen. Events daarna gaan onder de nieuwe klascode; events van vóór de aanpassing blijven onder de oude. Het docentscherm toont de startcodes voor de eigen klascode en voor elke andere geldige klascode die de docent typt.
- **Codes en typefouten.** De startcodes zijn de 90 getallen abc (a van 1 tot 9, a+b+c een tiental): twee codes verschillen altijd in minstens 2 cijfers, dus een typefout van één cijfer is nooit een andere geldige code. Elke klascode heeft zijn eigen volgorde; elke missie heeft 22 slots (88 van de 90). Een code van een latere missie vraagt eerst "Je slaat missie X over. Zeker?", met een duidelijke weg terug.
- **Eindscherm herladen.** Dat werkte al als in v1.3 (sessionStorage, hooguit 60 minuten, nooit verstuurd). De eerdere meting was een neveneffect van de nepklok in de test. Nu getest op de echte klok.

### Herkeuring van 23 december 2026 (vóór de merge)

De vijf fixes hierboven zijn opnieuw getest in een echte browser, de wacht en het herladen op de echte klok (de hele les tot en met het eindscherm). Alles werkte, op één gat na: wie dezelfde klascode opnieuw bewaarde, hief de wacht van 15 seconden op. Dat is dicht: alleen een andere klascode heft de wacht op. Verder alleen tekst, geen nieuw feit; start- en eindcheck, events, `tools/e18_analyse.py` en de codes van de sloten zijn gelijk:

- **Antwoordlengte.** In twee aantikopdrachten van missie 2 (de Turbo over het bsa en de nepmail) was een foute regel als enige de langste of de kortste. Drie andere regels zijn langer of korter gemaakt. `controle.py` stap 3 keurt dit nu af. In de eindbaas houden drie vragen waarbij je alle goede woorden aantikt (data, beurzen, manieren van kijken) hun vaste woorden.
- **Regels met hun voorwaarden.** Briefing 2: "nog nooit prestatiebeurs voor hbo of universiteit" (ook op de kaart Dit neem je mee), "dan kan de regel nog gelden" en "als de drie punten kloppen". Briefing 3: Noors opleiding heeft "bij haar universiteit" geen numerus fixus. Briefing 4: op een meeloopdag loop je "meestal" een gewone lesdag mee. Turbo missie 2: na een negatief bsa mag je "meestal" naar een andere opleiding.
- **Bekende grens.** Verwisselde cijfers (145 en 154) zijn wel allebei een code. Meestal wijst de laptop zo'n code af of vraagt hij "Zeker?", maar in ongeveer 1 op de 4 gevallen start de missie met een klok die niet gelijk loopt met het bord. Hetzelfde kan bij een verkeerde klascode op de laptop; die staat daarom boven het codeveld.

### Versie 1.3b (concept, 23 december 2026)

**Status.** Concept, niet gemerged. Olivier noemt deze versie 1.3b. In de data heet hij `cycli-1.2`, in de events `route-18-vcycli-1.2-20261223-` met de hash van data en sjabloon (de volledige string staat in `route-18-cycli/index.html`). Versie 1.1 is nooit naar een klas gegaan; alles wat daarvan over is, zit hierin. Groepen die 1.0 is beloofd, houden 1.0 op `route-18-cycli-v10/` (dezelfde bytes als in januari, `controle.py` stap 6e). Basis: `tools/structuur-proef/basis/BRON.md`.

**Wat verandert vóór de eindcheck**

1. **Opening op het bord, vóór de startcheck** (Kai is net 18): vier berichten, de klas kiest met de vingers. Geen datum, geen regel uit de les, geen woord uit een checkvraag.
2. **Kort of Gewoon.** Het tweetal kiest op het startscherm hoe het leest. Kort toont dezelfde opdrachten met hoogstens 20 woorden voor de eerste tik, en leest voor als het apparaat zelf een Nederlandse stem heeft. De checks zijn in beide hetzelfde.
3. **Hulp.** Steunwoorden na de eerste fout. Even samen kijken na 40 seconden zonder tik of twee fouten: één kaart tegelijk, gratis.
4. **Prijskaartje en teller Gered.** Elke briefing begint met een bedrag dat de klas schat. De laptop telt wat het tweetal zelf oploste. Missie 4 is De spijtbalie: dezelfde vraag-id's, vakken en antwoorden, andere tekst op de kaarten.
5. **Uitleg na een fout** hoort bij het foute antwoord dat is gekozen, in elke missie en in de eindbaas.
6. **Voor wie voor ligt:** extra zaken, 5 seconden extra voor de eindbaas per goede zaak. Dit vervangt de rang in de kop, de wachtrij en de coach-ronde.
7. **Voor wie achterligt:** de korte vorm met één puzzel; is er een minuut over, dan kan de tweede puzzel alsnog. Wie in missie 1 alleen puzzel 1 afkreeg, speelt missie 2 gewoon. `m1-route` heeft 4 kaarten (1.0: 6).
8. **Tijden.** Missies 3:30, 3:50, 2:50 en 2:45. De eindcheck begint om 27:57 (1.0: 30:00). De startcheck blijft om 4:00.

**Wat verandert na de eindcheck**

1. **Eindbaas** tot 33:20, dan 6 seconden Tijd! met hoeveel leerlingen het tweetal hielp. Elke ster geeft echt 5 seconden. Er is geen vast minimum meer: wie geen tijd heeft, gaat meteen naar de klasronde.
2. **Klasronde** (33:30 tot 35:15). Bord en laptops tonen tegelijk vijf berichten aan Kai, zonder verbinding: iedereen tikt op NU en elk scherm rekent zelf verder.
3. **Feedback** (twee tikken en Verstuur) na de klasronde, om 35:15. Het aantal van de eindbaas staat erboven. De regel Start en Nu (startcheck en eindcheck) komt pas na Verstuur, dus na de mening.
4. **Nabespreken** met twee stellingen (36:00), een klopt en een klopt niet. Twee andere staan als reserve op de A4.
5. **Van Kai naar jou** (38:30 tot 43:30): twee leerlingen tegelijk een echte stap, op de laptop, op de eigen telefoon (`?stap=1`, geen klascode, er wordt niets verstuurd) of op papier. Daarna Laat zien: het maatje vraagt op welke dag de leerling zijn stap zet. Alleen die dag telt, niet de laatste aanmelddag. De docent telt handen; de getallen worden niet bewaard.

**Gevolg voor de meting van deze versie**

- Nooit samenvoegen met 1.0 of 1.2. De versiestring houdt ze uit elkaar.
- De vraag naar plezier (`pupil_feedback`) komt nu na het hoogtepunt van de les. Vergelijk die cijfers niet met eerdere versies.
- De events zeggen niet wie Kort speelde: er komt geen veld bij. Antwoorden per puzzel zijn dus gemengd.
- `hint` in `answer` is ook waar bij gratis hulp. Het betekent: het tweetal keek naar de hulpkaart.
- In de korte vorm zijn er minder `answer`-events. Een ontbrekend antwoord is geen fout antwoord. De tweede puzzel kan na het event `room` komen.
- Vraag-id's: nieuw sinds 1.0 zijn `m2-mirthe` en `m4-balie`, weg zijn `m2-bsa` en `m4-flyer`. Kaarten zijn veranderd, dus vergelijk per versie.

**Bekende grenzen.** Niet getest met leerlingen of een docent, en niet op Safari, Firefox, echte Chromebooks of met een schermlezer door een persoon. Een pauze op het bord pauzeert de laptops niet. De tijden komen uit een model met vier soorten tweetallen.

**De herstellingen van januari (26 december 2026, branch `claude/v13b-januari`).** Wat versie 1.0 voor januari kreeg (afwijking 16, 18, 19, 21, 22 en 23) zit nu ook in 1.3b. In de events heet 1.3b nu `route-18-vcycli-1.2-20261226-` met de hash van data en sjabloon. Missies, startcodes, klasbord, A4, checks, events en 4379 zijn niet veranderd (`python3 tools/structuur-proef/vergelijk_meting.py --oud 706d9294`: alleen de bronnen en een docentzin zijn anders).

- `route-18-cycli-v10/` is nu versie 1.0 zoals de januarigroepen hem spelen, met dezelfde versie in de events (`route-18-vcycli-1.0-20261225-4e21210`).
- Zoals in 1.0: de knop Nieuwe klascode bovenaan het docentscherm, de vraag dezelfde klas of een nieuwe klas, dezelfde `teacher_start` na 2 uur, de klascode bij de start- en eindcheck, 0,4 seconde rust na een nieuw scherm (niet bij de volgende kaart in een missie, zie afwijking 19), de sorteerpuzzel zonder grid.
- Alleen in 1.3b: blijft het docentscherm in beeld staan, dan vraagt het ook uit zichzelf, maar alleen op een andere dag. Zo komt de vraag nooit midden in een les. Zolang het vraagt, is de knop Open het klasbord uit.
- Alleen in 1.3b: de hulp bij een verkeerde klascode zegt dat de laptop een typefout meestal zelf merkt.
- Bewijs: `tests/e2e/specs/gok-kijk-doe-v13b-januari.spec.mjs`.

**Letter, gok per tweetal en stem (26 december 2026, branch `claude/v13b-eigen`, ingaand bij de merge).** Alleen op `route-18-cycli/`, dat nog geen klas speelde als 1.3b. In de events: `route-18-vcycli-1.2-20261226-` met een nieuwe hash en daarachter de letter, bijvoorbeeld `...-a`. `route-18/` (1.2), `route-18-cycli-v10/` en hun sjablonen blijven byte voor byte gelijk.

- **Letter.** Elk apparaat loot een keer de letter a of b en houdt die in dit tabblad, ook na herladen. Sluit het tabblad, dan is de letter weg; een les die binnen een uur verdergaat, houdt zijn letter. Bij a opent de knop Start de les in Kort, bij b in Gewoon. Dat is het enige verschil. Eerst koos het tweetal tussen twee gelijke knoppen; nu is er een grote knop Start met daaronder een kleine knop voor de andere stand, en wisselen kan op elk scherm. De letter staat aan het eind van de versie in elke regel van een tweetal, niet in de regels van het docentscherm. Geen nieuw event en geen nieuw veld. `?letter=a` of `?letter=b` in de link zet de letter vast (voor een docent of een test); zo'n klas is niet geloot en telt niet mee in de vergelijking.
- **Letter op het eindscherm.** Boven de eigen stap staat "Jullie letter: a". Leerlingen zetten die op een papieren uitgangskaartje zonder naam. De letter zegt niets over een leerling. Op de eigen telefoon (`?stap=1`) staat geen letter, het docentscherm toont geen lijst.
- **Vergelijken.** Binnen elke klas a tegen b: `tools/structuur-proef/vergelijk_letters.py`. Vooraf vastgelegd: tijd per missie is de maat om op te beslissen, vanaf een halve minuut. Plezier, geleerd, eindcheck, hulp en gaten zijn beschrijving. Het gaat om de stand waarin de les opent; of een tweetal wisselde, staat niet in de events.
- **Gok per tweetal.** De vraag van Gok eerst staat ook op het scherm Kijk naar het bord. Het tweetal tikt 1 of 2 en dan Zeker of Gok, tijdens de briefing, dus zonder missietijd. De uitslag komt pas met de startcode, na het antwoord op het bord: seconden voor de eindbaas (zeker en goed plus 5, gegokt en goed plus 2, zeker en fout min 5, gegokt en fout niets; samen nooit meer dan 10 eraf). De klas steekt daarna nog steeds vingers op. Er wordt niets van de gok verstuurd: als `answer` zou hij in elke tabel meetellen als antwoord op een puzzel.
- **Stem.** Het klasbord kan een geluidsbestand per briefing en voor de opening afspelen; de zinnen volgen dan de stem en het bord gaat vanzelf verder. Zonder bestand, of als het niet speelt, blijft het stille tekst en leest de docent voor. Er zijn nog geen bestanden. De vier briefings en de opening zijn korter gemaakt (hoogstens 75 seconden hardop). Voorbeeld Lotte is nu een zin, "Vraag het dus vooraf na" en "Yara? Uiterlijk 1 april" staan alleen nog in beeld. Geen regel die een missie nodig heeft, is weg, en er is geen nieuw feit.
- **Klascode op het klasbord.** Een klascode die de docent zelf typte, was weg als hij niet op Zet tikte maar meteen op Start of een andere knop, en een code met een teken dat niet bestaat (I, O, 0 of 1) gaf geen melding. Nu telt het veld zodra er een klascode staat, blijft staan wat er getypt is, en zegt het bord wat er mis is. Na herladen geldt de getypte code, niet die uit de link. De startcode op het bord wisselt elke 15 seconden, en elke eerdere code van dezelfde missie blijft werken; dat was al zo en heeft nu een test.
- **Tijden.** Missie 1 tot en met 4 duren even lang als eerst. Briefing 2 is 11 seconden korter en briefing 3 en 4 zijn 4 en 7 seconden langer. Missie 1 en 4, de kast en alles daarna beginnen op dezelfde tijd als eerst.
- **Gelijk:** start- en eindcheck (byte voor byte), vragen en antwoorden van de missies, soorten events en velden, `tools/e18_analyse.py`, `backend/Code.gs`, startcodes en 4379.
- **Gevolg voor de meting:** de starttijd van de eindbaas hangt nu ook van de gok af; van de eindbaas wordt niets verstuurd. `tools/e18_analyse.py` groepeert per klas en leest de letter niet: met en zonder letter geeft het hetzelfde rapport.
- **Bewijs:** `tests/e2e/specs/gok-kijk-doe-v13b-letter.spec.mjs`, `tools/structuur-proef/test/run-gok.mjs`, `run-stem.mjs` en `letters_proef.py`.

**Vijf herstellingen na een onafhankelijke keuring (26 december 2026, zelfde branch, ingaand bij de merge).** De keuring vond geen fout die de les tegenhoudt, wel vijf dingen die beter moesten. In de events krijgt de versie een nieuwe hash.

- **Gered telt wat in één keer goed is.** De teller telde sloten die op tijd opengingen. Een tweetal dat zonder lezen tikte, eindigde daardoor met het hoogste bedrag (€ 14.393 en 6 jaar) en een zorgvuldig midden-tweetal met het laagste. Nu is elke opdracht van missie 1 tot en met 3 een gelijk deel van de zaak waard: meteen goed het hele deel, één fout de helft, meer fouten niets. In de korte vorm is er een opdracht, die telt voor alles. Wat af is, telt ook bij een half slot. Missie 4 telt alleen de studenten die in één keer goed teruggaan. De regel staat vóór missie 1 op de laptop, op elk slot dat opengaat en op het bord. Van deze teller wordt niets verstuurd.
- **Nagerekend.** Dezelfde tweetallen als in de keuring: gokker € 6.369 en 2½ jaar, midden € 13.566 en 5½ jaar, sterk € 14.393 en 6 jaar. In 20.000 nagespeelde lessen (`sim-gered.mjs`, met aangenomen kansen) redt wie gokt gemiddeld € 4.501 en 1,6 jaar en een midden-tweetal € 11.978 en 4,8 jaar; de gokker haalt het midden-tweetal in 1,4% van de lessen in.
- **Meer tijd per missie.** De missies duren nu 3:35, 3:50, 3:05 en 2:55 (eerst 3:30, 3:50, 2:50 en 2:45). De halve minuut komt uit de archiefkast: die duurt anderhalve minuut in plaats van twee. Missie 4 heeft vier in plaats van zes vragen aan de balie. Weg zijn de inloglink van DUO (staat al in de nepmail en in de klasronde) en de meeloopdag (is al de gok en de eerste opdracht van die missie). In het tijdmodel houdt een midden-tweetal met een fout in drie opdrachten 10 tot 18 seconden per missie over en ziet het alle acht de opdrachten. De eindcheck blijft op 27:57 en de klasronde op 33:30.
- **Controleer.** De balk met de knop blijft alleen in beeld als er iets te controleren is. Eerst lag hij op 1366 x 768 na een fout antwoord op het eerste vak van de tijdlijn.
- **Klasronde.** Bij de ov-schuld staat geen bedrag meer: DUO kan het elk jaar veranderen.
- **Prijskaartje 2.** Gebruikte woorden van checkvraag C3 en B3, vóór de eindcheck. Nu gaat het over een andere persoon, in andere woorden, met dezelfde regel en hetzelfde bedrag.
- **Gelijk:** start- en eindcheck (byte voor byte), soorten events en velden, startcodes en 4379. **Anders voor de meting:** `m4-balie` heeft vier in plaats van zes keuzes in `choice` (`i1`, `i2`, `i4` en `i6`). Vergelijk die vraag dus niet met een eerdere versie.
- **Bewijs:** `tests/e2e/specs/gok-kijk-doe-v13b-keuring.spec.mjs`, `tools/structuur-proef/test/sim-gered.mjs`, `run-tijd.mjs`, `run-les.mjs` en blok GERED van `run-v12.mjs`.

### Wat gelijk blijft

- De start- en eindcheck (vorm A en B), byte voor byte; sha256 van het deel `check` gelijk aan 1.0 tot en met 1.3 (`4a18515feed86707...`, gecontroleerd door `maak_lesdata.py`). Op dezelfde minuut: startcheck 4 tot 6, eindcheck vanaf 30.
- De vorm van de events en de lijst met toegestane velden; er komt geen event en geen veld bij. De missies sturen `answer` en `room` in de vorm van bestaande puzzeltypen (vegen, kiezen en tijdlijn zoals sorteren, aantikken zoals spot, chat zoals een keuze, schuif een getal), met eigen vraag-id's (`m1-veeg` tot `m4-flyer`), zodat de tabellen per vraag niet mengen met 1.2. `tools/e18_analyse.py` leest ze ongewijzigd; slotcode 4379.
- Wat er wordt bewaard en verstuurd: hetzelfde als 1.3. Het bord bewaart alleen zijn eigen stand in sessionStorage van de bordcomputer.

### Geen les op de toets

`checkoverlap.py` op de lesdata (met alle missieteksten): 0 woordgroepen van 5 of meer woorden uit een checkvraag. `video/check_script.py` op de vier scripts en alle tekst in beeld: 0. In geen enkele keuzeopdracht van de missies is het goede antwoord het langste of het kortste, en bij aantikken zijn de foute regels niet de kortste of langste.

### Gevolg voor de meting en hoe de analyse dit scheidt

- De oefening tussen de checks is anders (uitleg op het bord eerst, dan toepassen) en de gok op het bord is een vooraf-vraag. Dat hoort bij de conditie; we vergelijken structuren niet als effect zonder genoeg klassen. Per versie alleen beschrijvend, met de bestaande regel (minstens 3 klassen van 2 scholen).
- Elke klas krijgt hoogstens één proef: geen klas speelt zowel 1.3 als deze structuur.
- Nieuw beschrijvend: per missie het aandeel tweetallen met het event `room` vóór de missieklok op 0 stond (uit `sec` in `room`), en het aandeel met Terugkijken (`hint` in `answer`).

### Beperking

Niet met jongeren gespeeld. Getest met geautomatiseerde tests en het tijdmodel van de beoordeling (sterk tweetal op een Chromebook, traag tweetal met zwakke lezers op een telefoon). De video's zijn concepten zonder stem (ondertitels en piepjes); de stem wacht op het besluit over ElevenLabs. Tot die er is, rust de briefing op ondertitels of op de docent die voorleest, en dat brengt een deel van de leeslast terug. Een speeltest met jongeren buiten de pilot is een voorwaarde voor een klas, zoals bij 1.2.

## 18. Route 18 "Gok, kijk, doe": volgende klas en klascode (24 december 2026, ingaand bij de merge; hoort bij afwijking 13 en staat daarom hier)

- **Wanneer:** 24 december 2026, vóór de eerste januariles. Branch `claude/januari-pakket`. Mergen vóór 2 januari.
- **Versie in de logs:** `route-18-vcycli-1.0-20261220-5770c73` wordt `route-18-vcycli-1.0-20261224-31aaff2`. De lesversie blijft cycli-1.0.
- **Volgende klas (docentscherm):** zelfde fout als in afwijking 17, met een eigen oorzaak: hier werkt de docent op het klasbord en tikt niet op Stop. De knop Nieuwe klascode (nieuwe klas) stond op 1.762 tot 1.956 pixels en staat nu bovenaan, met één zin waarom. Opent het docentscherm (of komt het tabblad weer in beeld) met een les die klaar is, dan vraagt het eerst: dezelfde klas of een nieuwe klas? Klaar is: gestopt, de timer op 00:00, of 45 minuten niets veranderd. Zolang het vraagt, staat er geen code, link of startcode in beeld.
- **Klascode (leerlingscherm):** de klascode staat nu ook in de kop van de startcheck en de eindcheck. Op het scherm Kijk naar het bord stond hij al, met een knop om hem aan te passen. Wie de fout pas daar zag, had de startcheck al onder de verkeerde code verstuurd. Een leeg vak was in deze les al een fout.
- **Hulp (docentscherm):** twee tips klopten niet voor deze les ("laat het vak leeg", "de les werkt gewoon"). Op een laptop met een verkeerde klascode opent een startcode van het bord bij missie 1 in ongeveer 1 op de 5 gevallen de goede missie; in 3 op de 5 vraagt de laptop om een missie over te slaan en anders weigert hij de code (nagerekend met 4.000 willekeurige paren klascodes). Na Stop staat er niet meer "Typ ze in", want het stopscherm heeft geen invulveld.
- **Gelijk:** start- en eindcheck (byte voor byte), alle andere lesdata behalve het wijzigingslogboek, missies, startcodes, klasbord, A4, events, toegestane velden, `tools/e18_analyse.py`, slotcode 4379 en netwerkverkeer. Bewijs: `python3 tools/structuur-proef/vergelijk_meting.py` en `tests/e2e/specs/gok-kijk-doe-herstel.spec.mjs` (dezelfde ronde geeft op de oude en de nieuwe pagina dezelfde events; een klas die op de oude pagina loopt, gaat door op de nieuwe).
- **Gevolg voor de meting:** de vragen en de telling veranderen niet. Er kunnen minder tweetallen uit de meting vallen door een verkeerde code, en twee klassen onder één code komen minder voor.
- **Analyse:** klassen met de oude en de nieuwe versiestring horen bij dezelfde conditie (Gok, kijk, doe).

## 19. Route 18 "Gok, kijk, doe": 0,4 seconde rust na een nieuw scherm (24 december 2026, ingaand bij de merge; hoort bij afwijking 13)

- **Wanneer:** 24 december 2026, vóór de eerste januariles. Branch `claude/januari-pakket`. Mergen vóór 2 januari. Zelfde wijziging als deel 2 van afwijking 17, voor deze les.
- **Versie in de logs:** `route-18-vcycli-1.0-20261224-31aaff2` (nummer 18) wordt `route-18-vcycli-1.0-20261224-989f22c`. De lesversie blijft cycli-1.0.
- **Wat (raakt hoe een antwoord binnenkomt):** op de leerlingschermen doen tikken in de eerste 400 milliseconden na een nieuw scherm niets. Een dubbelklik op Start, met een getypte klascode, vulde soms meteen een antwoord in van de startcheck. De volgende kaart in een missie is geen nieuw scherm: daar geldt geen rust. Vegen en toetsen veranderen niet.
- **Gelijk:** start- en eindcheck (byte voor byte), missies, startcodes, events, velden, sleutels, slotcode en netwerkverkeer (`python3 tools/structuur-proef/vergelijk_meting.py`).
- **Gevolg voor de meting:** minder antwoorden in de startcheck die niemand koos. Klassen van vóór deze wijziging speelden zonder deze rust; `version` laat zien welke. Bij een vergelijking tussen versies noemen we dit.
- **Analyse:** klassen met de oude en de nieuwe versiestring horen bij dezelfde conditie (Gok, kijk, doe).

## 15. Route 18 v1.2 en Verzekerd v1.2: sloten op de telefoon en drie zinnen rechtgezet (23 december 2026, ingaand bij de merge)

- **Wanneer:** 23 december 2026, vóór de eerste januariles. Branch `claude/route18-v12-fix`. Mergen vóór 2 januari.
- **Versies in de logs:** `route-18-v1.2-20261218-41d0707` wordt `route-18-v1.2-20261223-8e70fca`; `verzekerd-v1.2-20261219-534c600` wordt `verzekerd-v1.2-20261223-a9790be`. De lesversie blijft 1.2.
- **Telefoon (beide lessen):** met een bonusster duwde de sterrenteller de sloten uit beeld (schermen van 360 en 390 px breed). De teller breekt nu af op meer regels. Alleen CSS onder 640 px; op een Chromebook verandert niets.
- **Route 18, open dag:** de regel dat je je voor een open dag vaak niet hoeft aan te melden was niet onderbouwd en botste met het advies van Studiekeuze123. Aangepast in zaak 4 (regel w4) en bij twee eindbaasvragen (`b-open`, `b-vooraf`). De goede antwoorden zijn gelijk.
- **Route 18, docenttekst zaak 2:** de bedragen van de ov-schuld staan er nu als bedragen van 2026 (duo.nl, gelezen 23 december 2026). Te laat stopzetten: dat kan dan pas vanaf de volgende maand (duo.nl, gelezen 23 december 2026). Er stond dat DUO geld kan terugvragen.
- **Gelijk:** start- en eindcheck, events, toegestane velden, `tools/e18_analyse.py`, slotcodes, puzzels in de zaken en de tijden.
- **Analyse:** klassen met de oude en de nieuwe versiestring horen bij dezelfde conditie v1.2.

## 16. Route 18 v1.2: de regel over aanmelden op de jaarplanner (24 december 2026, ingaand bij de merge)

- **Wanneer:** 24 december 2026, vóór de eerste januariles. Branch `claude/route18-planner-regel`. Mergen vóór 2 januari.
- **Versie in de logs:** `route-18-v1.2-20261223-8e70fca` wordt `route-18-v1.2-20261224-ded07ce`. De lesversie blijft 1.2.
- **Wat:** op de jaarplanner van de archiefkast (scherm, docentblad en pilotpakket) stond "15 januari tot 1 mei: aanmelden". Daar staat nu "Uiterlijk 15 januari, 1 april of 1 mei: aanmelden".
- **Waarom:** leerlingen konden lezen dat aanmelden op 15 januari begint. Het is juist de laatste dag bij een numerus fixus; 1 april is de laatste dag voor het mbo en 1 mei voor andere bachelors. De les noemt die data al zo.
- **Gelijk:** start- en eindcheck, events, toegestane velden, `tools/e18_analyse.py`, slotcodes, antwoorden, de puzzels en de tijden.
- **Analyse:** klassen met de oude en de nieuwe versiestring horen bij dezelfde conditie v1.2.

## 17. Route 18 v1.2 en Verzekerd v1.2: docentscherm, klascode op het leerlingscherm en de hulp bij de archiefkast (24 december 2026, ingaand bij de merge)

- **Wanneer:** 24 december 2026, vóór de eerste januariles. Branch `claude/docentscherm-herstel`. Mergen vóór 2 januari. Nummer 16 is van branch `claude/route18-planner-regel`.
- **Versies in de logs:** `route-18-v1.2-20261224-ded07ce` (nummer 16) wordt `route-18-v1.2-20261224-1e1b2ce` (met alleen deel 1: `route-18-v1.2-20261224-9ca4b65`; zonder nummer 16: `route-18-v1.2-20261224-9acbca9`); `verzekerd-v1.2-20261223-a9790be` wordt `verzekerd-v1.2-20261224-b25cc56` (met alleen deel 1: `verzekerd-v1.2-20261224-25517b7`). De lesversie blijft 1.2.
- **Volgende klas (docentscherm):** na Stop staat Nieuwe klascode (nieuwe klas) bovenaan, groot, met één zin waarom. Eerst stond die knop twee schermen lager. Opent het docentscherm of het bord met een les die al klaar is (gestopt, of de klastimer op 00:00), dan vraagt het eerst: dezelfde klas of een nieuwe klas? Zo speelt een tweede klas niet onder de code van de eerste.
- **Klascode (leerlingscherm):** de klascode staat klein in de kop, van de startcheck tot en met de eindcheck. Niet op de rangkaart, bij de eindbaas of op het eindscherm. Is het vak leeg, dan staat erbij: "Zonder code tellen jullie antwoorden niet mee." Starten kan dan gewoon. De raad "of laat het vak leeg" zonder uitleg is weg.
- **Hulp (docentscherm, `docenten/bij-storing`):** bij de archiefkast geldt de volgorde van de jaarplanner, niet die van de zaken. Na Stop staat er niet meer "Typ ze in", want het stopscherm heeft geen invulveld. In het pilotpakket is de zin over de knop 30 min weg, want die knop bestaat niet in v1.2.
- **Deel 2, rust na een nieuw scherm (raakt hoe een antwoord binnenkomt):** op de leerlingschermen doen tikken in de eerste 400 milliseconden na een nieuw scherm niets. Een dubbelklik op Start of Volgende puzzel vulde soms meteen een antwoord in op het volgende scherm, ook in de startcheck. Vragen, opties, volgorde, sleutels, events en velden blijven gelijk. Gevolg: minder antwoorden die niemand koos, in de startcheck, bij de puzzels en bij Weet je nog?. Bij de eindbaas geldt de rust ook; daar wordt niets van verstuurd. Klassen van vóór deze wijziging speelden zonder deze rust; `version` laat zien welke. Bij een vergelijking tussen versies noemen we dit.
- **Gelijk:** start- en eindcheck (byte voor byte), alle andere lesdata behalve het wijzigingslogboek, events, toegestane velden, `tools/e18_analyse.py`, slotcodes (4379 en 2348) en netwerkverkeer. Bewijs: `python3 tools/lesfabriek/vergelijk_meting.py` en `tests/e2e/specs/docentscherm-herstel.spec.mjs` (dezelfde ronde geeft op de oude en de nieuwe pagina dezelfde events; een klas die op de oude pagina loopt, gaat door op de nieuwe).
- **Gevolg voor de meting (deel 1):** de vragen en de telling veranderen niet. Er kunnen minder tweetallen uit de meting vallen door een lege of verkeerde code, en twee klassen onder één code komen minder voor.
- **Analyse:** klassen met de oude en de nieuwe versiestring horen bij dezelfde conditie v1.2.

## 21. Route 18 v1.2, Verzekerd v1.2 en Route 18 "Gok, kijk, doe": het docentenscherm dat open blijft staan (25 december 2026, ingaand bij de merge)

- **Wanneer:** 25 december 2026, vóór de eerste januariles. Branch `claude/docentscherm-dag`. Mergen na #183 en vóór 2 januari. Nummer 20 is van de branch met de regels van het pilotverslag.
- **Versies in de logs:** `route-18-v1.2-20261224-1e1b2ce` wordt `route-18-v1.2-20261225-f10b7ce`; `verzekerd-v1.2-20261224-b25cc56` wordt `verzekerd-v1.2-20261225-21d0f86`; `route-18-vcycli-1.0-20261224-989f22c` wordt `route-18-vcycli-1.0-20261225-548fb86`. De lesversies blijven 1.2 en cycli-1.0.
- **Waarom:** gevonden in de generale repetitie van de januaripilot, met verzonnen klassen. (1) Bleef het docentenscherm open tussen twee klassen of tot de volgende dag, dan kwam de vraag van afwijking 17 niet, want die kwam alleen bij het openen. De volgende klas speelde onder de oude code. (2) Tikte de docent een dag eerder op Start, dan bewaarde de server niets van de klas: hij neemt antwoorden tot 6 uur na de start aan. De laptops kregen toch te horen dat alles goed was.
- **Vraag bij een open scherm (Route 18 v1.2 en Verzekerd v1.2):** staat de klas er nog, dan vraagt ook een open docentenscherm of bord: dezelfde klas of een nieuwe klas? Dat gebeurt 15 minuten na Stop of 00:00 (lesminuut 45), op een andere dag, of een uur na Start als de klastimer niet liep. Ook Opnieuw vraagt het na Stop of 00:00. Het vraagt niets zolang de klastimer loopt, en niet terwijl de docent feedback typt. "Gok, kijk, doe" vroeg dit al bij terugkomst op het docentenscherm (afwijking 18).
- **Dezelfde klas (alle drie):** is de start 2 uur geleden of langer, dan stuurt het docentenscherm na Dezelfde klas dezelfde `teacher_start` nog een keer: zelfde klascode, zelfde sessie, zelfde velden, alleen bij Ja. De server geeft dan ook vrij wat er minder dan 2 uur op wachtte.
- **Midden in een les verversen:** de klascode blijft. Alleen de docent kan met Nieuwe klas een nieuwe code maken.
- **Gelijk:** alle leerlingschermen, start- en eindcheck (byte voor byte), alle andere lesdata behalve het wijzigingslogboek, soorten events en velden, `tools/e18_analyse.py`, `backend/Code.gs`, slotcodes en startcodes. Bewijs: `python3 tools/lesfabriek/vergelijk_meting.py --oud 3266a342`, `python3 tools/structuur-proef/vergelijk_meting.py --oud 3266a342` en `tests/e2e/specs/docentscherm-dag.spec.mjs`. Beide scripts benoemen de ene nieuwe aanroep en vergelijken de rest zoals voorheen.
- **Gevolg voor de meting:** de vragen en de telling veranderen niet. Er kan een regel `teacher_start` meer in de Sheet staan; het rekenscript telt die niet. Er vallen minder klassen weg.
- **Analyse:** klassen met de oude en de nieuwe versiestring horen bij dezelfde conditie.
- **Niet opgelost:** staat alleen het klasbord van "Gok, kijk, doe" nog open, dan vraagt dat niets. Heeft de docent een link van de dag ervoor gedeeld en opent hij in de les een nieuw docentenscherm, dan is de oude code nog steeds te oud.

## 22. Route 18 v1.2, Verzekerd v1.2 en Route 18 "Gok, kijk, doe": de sorteerpuzzel in Safari (25 december 2026, ingaand bij de merge)

- **Wanneer:** 25 december 2026, vóór de eerste januariles. Branch `claude/januari-pakket-2`, bovenop nummer 21. Mergen vóór 2 januari.
- **Versies in de logs:** `route-18-v1.2-20261225-f10b7ce` (nummer 21) wordt `route-18-v1.2-20261225-976b7e3`; `verzekerd-v1.2-20261225-21d0f86` wordt `verzekerd-v1.2-20261225-043edb5`; `route-18-vcycli-1.0-20261225-548fb86` wordt `route-18-vcycli-1.0-20261225-ea1450e`. De lesversies blijven 1.2 en cycli-1.0.
- **Waarom:** gevonden in WebKit (de motor van Safari), ook in de grootte van een iPad. Vanaf 861 px breed stonden in de sorteerpuzzel de twee knoppen onder elkaar in een smalle eerste kolom, met woorden van een paar letters per regel. Safari negeert grid op een veld met een kopregel (`fieldset` met `legend`). Zaak 1 van Route 18 begint met zo'n puzzel.
- **Wat:** alleen CSS. De regel staat links, de knoppen ernaast, zonder grid. Onder 861 px staat de regel in Safari nu binnen het kader, zoals in Chrome.
- **Gelijk:** start- en eindcheck (byte voor byte), alle andere lesdata behalve het wijzigingslogboek, events, toegestane velden, `tools/e18_analyse.py`, `backend/Code.gs`, slotcodes en startcodes. Bewijs: `python3 tools/lesfabriek/vergelijk_meting.py --oud 3266a342` en `python3 tools/structuur-proef/vergelijk_meting.py --oud 3266a342`.
- **Niet getest:** op een echte iPad of Mac.
- **Analyse:** klassen met de oude en de nieuwe versiestring horen bij dezelfde conditie.

## 23. Route 18 v1.2 en Route 18 "Gok, kijk, doe": twee bronnen en een zin in de docenttekst (25 december 2026, ingaand bij de merge)

- **Wanneer:** 25 december 2026, vóór de eerste januariles. Branch `claude/januari-pakket-2`, na nummer 22. Mergen vóór 2 januari.
- **Versies in de logs:** `route-18-v1.2-20261225-976b7e3` (nummer 22) wordt `route-18-v1.2-20261225-ed211f6`; `route-18-vcycli-1.0-20261225-ea1450e` wordt `route-18-vcycli-1.0-20261225-4e21210`. Verzekerd blijft `verzekerd-v1.2-20261225-043edb5`.
- **Wat:** de bron `skFeb` wees naar een algemene pagina en wijst nu naar Studiekeuze123, "Stoppen met je studie". De bron `skMboHbo` (nergens gebruikt) wijst nu naar "Welke leerroutes zijn er in het onderwijs?". In de docenttekst van zaak 3 is de zin "Voor instroom in februari is er geen landelijke datum." weg: daar is geen bron meer voor. De reserve `route-18-v11` blijft byte voor byte gelijk.
- **Gelijk:** alle vragen, antwoorden, start- en eindcheck (byte voor byte), events, velden, slotcodes en startcodes.
- **Analyse:** klassen met de oude en de nieuwe versiestring horen bij dezelfde conditie.

## 27. Route 18 "Opnieuw, Yara": de klas helpt iemand uit een tijdlus (concept, 26 december 2026, versie 1.1 van 27 december 2026; niet in een klas vóór een geslaagde speeltest)

- **Status.** Concept op branch `claude/route-18-yara`, bovenop `claude/v13b-januari`. Niet gemerged, nergens gelinkt, `noindex`. Eerst een speeltest met een klein groepje. Pas daarna, met een besluit van Olivier en een regel hier, kan een klas deze les krijgen.
- **Adres en versie:** `route-18-yara/` voor de leerlingen, met `#docent` voor het docentscherm, `#bord` voor het klasbord en `?stap=1` voor alleen de eigen dag op een telefoon. Slug `route-18`, dus hetzelfde product `escape18-route-18`, met een eigen versie: `route-18-vyara-1.1-` met datum en hash (sleutel `route-18-yara` in `tools/lesfabriek/src/pages.json`).
- **Gebouwd als eigen les.** `tools/yara/maak.py` maakt de lesdata, het sjabloon `route-18-yara.html.tpl`, de docent-A4 en het stemscript uit `tools/yara/inhoud.py` en `tools/yara/motor/`. Start- en eindcheck, bronnen en strookje komen uit de lesdata van 1.3b. `route-18/`, `route-18-cycli/` en de andere lessen en hun sjablonen zijn niet aangeraakt.
- **Waarom:** laten beleven wat een te late dag of een verkeerde deur doet, en meteen opnieuw mogen. Een fout kost een maandag en nooit een beurt, en de regel staat in het briefje dat Yara zichzelf na elke fout schrijft.

### Wat anders is (alleen op `route-18-yara/`)

1. **Het verhaal.** Yara, 17, wordt steeds wakker op maandag 5 oktober 2026. Ze komt eruit met drie hele jaren. De eerste anderhalve minuut gaat alleen over de lus, zonder een woord over studeren.
2. **Drie delen op de laptop, tot minuut 24.** Aanmelden (mbo, numerus fixus, andere bachelor: welke dag en welke deur), het eerste studiejaar (een oefenmail, op tijd stoppen, wat je zelf moet stopzetten, de lening) en kiezen en kijken. Snelle tweetallen helpen daarna Sami en Lina, maken een val voor de klas en spelen tien levens op een rij.
3. **De laatste dag telt.** Na elke aanmelding vraagt Lina haar laatste dag, en in het eerste jaar vraagt Ravi vóór welke dag hij moet stoppen. Is die dag fout, dan gaat het bij hen mis en scheurt het jaar, ook als Yara zelf op tijd was.
4. **Zeker of gok** in plaats van sterren en hints. Zeker en fout kost twee maandagen. Na een fout doet het tweetal meteen dezelfde droom opnieuw. Bij de derde poging staat de regel erbij (dan kan het jaar heel worden, maar niet goud, en het event krijgt `hint: true`). Eerst kijken en dan ruim op tijd is een gouden jaar. Meteen op 5 oktober is veilig en iets minder waard. De allerlaatste dag is heel op het nippertje en het minst waard.
5. **Klasjaar op het bord, minuut 24 tot 31.** Zeven momenten voor de hele klas. De vraag staat alleen op het bord, de laptop toont alleen de stem (1, 2 of 3). Een fout van de klas is een oktober van de klas, met daarna een tweede vraag. De vier cijfers van het slot (4379) komen hier vrij. De docent mag met één toets eerder beginnen, vanaf 17:00. Typt iemand de drie cijfers van een val, dan is dat bericht het eerste moment. Iedereen leest hier één keer dat je na de laatste dag nog mag vragen, en dat een school nee mag zeggen.
6. **Volgorde.** Klascode en startcheck staan na de opening. De eindcheck en de twee tikken (leuk, geleerd) staan vóór de eigen dag en vóór "Klopt? Klop!", zoals het bord de tijd geeft.
7. **De eigen dag** heet "Jij hebt één oktober". Elke leerling kiest zelf de laatste dag uit drie, zoekt één echte dag op een officiële site en zet die in de eigen agenda. Teksten, datums en adressen zijn die van stap 3 van versie 1.3b. Er wordt niets van verstuurd.
8. **Twee sets.** De klascode bepaalt welke dromen, data en vragen de klas krijgt. "Nieuwe klas" geeft altijd de andere set.
9. **Stemmen.** De les werkt zonder stem. `route-18-yara/stemscript.pdf` geeft de zinnen, de bestandsnamen en de lengte voor als een jongere ze inspreekt.
10. **Eén zin bij de startcheck is anders:** "voordat jullie Yara helpen". De vragen, de antwoorden en de volgorde zijn gelijk.

### Wat gelijk blijft

- Start- en eindcheck, vorm A en B (byte voor byte), de slotcode, de bronnen en de controledatum.
- De soorten events en hun velden, `backend/Code.gs` en `tools/e18_analyse.py`. Zeker of gok, het klasjaar, de titel en de eigen dag blijven op het apparaat.
- Geen casus is een vraag uit de start- of eindcheck: `tools/yara/controle.py` controleert dat, met `tools/lesfabriek/checkoverlap.py`.
- De les noemt 1 februari nooit als dag om te stoppen. De bron zegt "vóór 1 februari", dus op tijd is per 1 januari of eerder.

### Na een onafhankelijke keuring (27 december 2026, versie 1.1)

- De truc "altijd meteen aanmelden en elke laatste dag fout kiezen" gaf eerst de hoogste titel. Nu geeft hij geen heel jaar en geen punten (`tools/yara/test/truc.mjs`).
- Het beeld van te laat stoppen is geen dure brief meer, maar Mijn DUO: nog geen gift, en terugbetalen als er binnen 10 jaar geen diploma is. Bij het bedrag staat wat het is: het aantal maanden basisbeurs, op kamers, bedragen 2026-2027.
- Vanaf de tweede oktober spoelt één knop de kalender door naar december of januari. Er zijn vier kalenderzinnen per blad.
- Een tweetal dat van de briefjes leerde, krijgt een andere titel dan een tweetal dat bleef gokken.
- "Uitschrijven via Studielink" staat niet in de les: daar is in de lesdata geen bron voor.
- Het stembriefje staat in `pilotpakket/route-18-stembriefje.pdf`, gelijk aan dat van het januaripakket.

### Gevolg voor de meting

- Klassen met `route-18-vyara-` zijn een eigen conditie. Voeg ze niet samen met 1.2, cycli-1.0 of 1.3b.
- De vraagnamen zijn eigen (`y1-` tot en met `y3-`) in de bestaande kamers. Ze zijn niet te vergelijken met de puzzels van andere versies. De start- en eindcheck wel.
- `first` is bij de aanmeldvragen (`y1-`) en bij `y2-stop` alleen waar als de dag, de deur en de laatste dag in één keer goed waren. In versie yara-1.0 telde een foute laatste dag nog niet mee. Die versie is nooit in een klas gebruikt.
- Per opdracht gaat er één `answer`, met de eerste keuze en het aantal pogingen. Een tweetal kan zo'n opdracht in een nieuwe oktober nog eens doen: dat telt als poging.
- De val voor de klas is een code van drie cijfers voor een bericht over een laatste dag. Er zit geen naam of klas in en er wordt niets van verstuurd.
- Tijden en scores komen uit een tijdmodel en een simulatie van de maker. Er is nog geen leerling bij geweest.

## 28. Route 18 v1.2: wat snelle tweetallen doen tot de nabespreking (27 december 2026, geldt voor alle klassen met v1.2 vanaf januari)

- **Waarom:** in december waren tweetallen met versie 1.0 na ongeveer 10 van de 24 minuten klaar. Volgens onze eigen berekening is versie 1.2 langer, maar een snel tweetal wacht waarschijnlijk nog 5 tot 9 minuten.
- **Wat:** alleen de mail aan de docent krijgt een extra punt. Een tweetal dat de eindcheck en de eindbaas af heeft, zet de eigen aanmelddatum met dag en tijd in de agenda. Daarna bedenkt het op papier een leerling voor wie twee regels tegelijk gelden, met één fout erin. In de nabespreking zoekt de klas die fout.
- **Wat vervalt:** de tip op de spelleiderskaart om tijdens de escape een valkuil met de regel op het bord te schrijven. Andere tweetallen doen dan nog de eindcheck en kunnen het antwoord lezen.
- **Wat gelijk blijft:** de les, de start- en eindcheck, de slotcode, de events en de tijden. Alles gebeurt na de eindcheck van dat tweetal.
- **Gevolg voor de meting:** alle klassen met v1.2 krijgen dezelfde tekst, dus zij blijven onderling te vergelijken. Vergelijk de cijfers voor plezier van v1.2 en v1.0 niet alsof alleen de les verschilt.
