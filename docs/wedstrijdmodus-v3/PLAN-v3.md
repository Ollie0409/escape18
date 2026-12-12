# Wedstrijdmodus v3: plan na de review

Escape 18, 12 december 2026. Concept van Claude als productontwerper van de live-modus. Er is nog niets gebouwd. Dagen zijn Claude Code-dagen: één lange sessie inclusief tests. Dit plan vervangt PLAN-v2 en verwerkt de strenge review van 12 december (REVIEW-fable.md). Onderbouwing uit het onderzoek staat in R1 tot en met R4 en wordt hier niet herhaald. Met "de projectleider" bedoelen we wie de besluiten over geld, accounts en afspraken neemt.

## 0. Besluiten en wat er veranderde

### 0.1 Besluiten van de controlekamer (12 december, gedelegeerd)

1. Alle 17 punten onder "Moet anders" uit de review zijn overgenomen (tabel 0.3).
2. Vastgelegd wordt alleen de herziene MUST-lijst van de review: 36,5 dagen (bandbreedte 31 tot 46). Al het andere staat in een gerangschikte backlog met instapvoorwaarden (hoofdstuk 12).
3. Ontwerp voor het gratis Cloudflare-plan, slaapveilig: geen long polling, geen timers die objecten wakker houden; alarmen en timers op de client. De overstap naar Workers Paid (circa 5 dollar per maand) is beschreven en getest; alleen de projectleider keurt hem goed, want hij kost geld.
4. De score beloont geen snelheid en geen gokken. Nauwkeurigheid en samenwerken gaan voor. Geen kamer- of finishbonus die snelheid beloont.
5. Geen racebeeld dat een laatste team toont: alleen klasdoel of top 3, de rest verborgen; de docent kan alles verbergen.
6. De privacytekst is exact over elke dienst (Cloudflare, GitHub Pages, Google), over waar gegevens staan, over wat "anonieme tellingen" zijn en van welke klassen ze komen.
7. Een docentsleutel, zodat leerlingen de docentbediening niet kunnen overnemen.
8. Pilot blijft dicht: geen merge van live-code die pilotklassen kan bereiken vóór 26 februari 2027; vlag standaard uit; Route 18 en Verzekerd uitgesloten; een controle in CI.

### 0.2 Vaste besluiten uit v2, bijgewerkt

- **(a) Tellingen.** Anonieme tellingen per les en per vraag, 12 maanden, voor lesverbetering en evaluatie. Nieuw: per ISO-week in plaats van per dag (grover, dus binnen het besluit), minimaal 5 teams per les, export alleen cellen met minstens 5 lessen. Tellen staat standaard aan met een uitzetknop voor de docent (besluit v2 13.9); de privacytekst zegt dat precies.
- **(b) Geen telefoon nodig.** Elke functie werkt met één laptop of Chromebook per team. Zonder leerlingapparaten is er de bordroute, nu eerlijk als noodroute (IF2).
- **(c) Pilot blijft zuiver.** Route 18 en Verzekerd doen niet mee. Pilotscholen (niet alleen pilotklassen) krijgen niets vóór 26 februari 2027.

### 0.3 Reviewpunten en wat v3 doet

| Nr | Reviewpunt | Wat v3 doet | Waar |
|---|---|---|---|
| 1 | Score beloont snelheid en gokken | geen kamer- of finishpunten voor de plek; derde poging 0; plek op zorgscore (gemiddelde per vraag), niet op totaal; geen tijd als tiebreak | SP1, BO5 |
| 2 | Banen tonen een onderkant | geen banen; klasdoel of top 3; "Bord leeg" | BO1, BO2 |
| 3 | Standaard spelvorm | klasdoel is standaard voor iedereen; race is één klik | SP2 |
| 4 | Lesduur | speeltijd terugrekenen vanaf eindtijd min 8 minuten, standaard 25; wedstrijdvlag alleen als het mediane botteam binnen 25 minuten finisht | DO1, DO8, IF3 |
| 5 | Capaciteit | slaapregels, geen long polling, client-timer, alarmen, toestand in SQLite en WebSocket-bijlage, capaciteitspoort in F1, geldbesluit Workers Paid nu voorgelegd | 4.3, 5, VE9, VE11 |
| 6 | Docentsleutel en herstel | docentsleutel, herstelcode, e2e "docent herlaadt in minuut 12" | DO16 |
| 7 | Klassen aanmaken onbeperkt | rate-limitregel, dagplafond met automatische noodknop, bewaking met melding bij 50 procent | VE10 |
| 8 | Privacytekst klopt niet | nieuwe tekst per dienst; "opgeslagen in de EU"; tellingen per week met de eerlijke zin over rustige weken; geen "geen persoonsgegevens"; "Wil uw school een verwerkersovereenkomst? Mail ons." | 6.2 |
| 9 | Tellingen te fijn | ISO-week, geen teambanden, geen duurblokken, drempel 5 teams, export vanaf 5 lessen, logs uit als test | DM5, DM1 |
| 10 | Wissen raakt nabespreking | eindstand één keer naar het docentapparaat; nabespreking lokaal | DO7, DM2 |
| 11 | Uitlichten verklapt | verdeling pas als 80 procent van de teams de vraag voorbij is; ook voor de heatmap op een gespiegeld scherm | DO6, DO3 |
| 12 | Bordmodus onuitvoerbaar | lichte noodroute; geen telpaneel per vraag; geen service worker | IF2 |
| 13 | Korte link ontbreekt | eigen kort domein is MUST; geldbesluit nu | VE8, 14 |
| 14 | Pilot niet dicht | eigen domein los van de pilotsite; vóór 26 februari geen merge van live-code; CI-pilotpoort; "buiten de pilotscholen"; het rapport gaat voor | 4.8, 7.1 |
| 15 | Lesgebeurtenissen niet getoetst | dag 1 van F0: proef met twee echte lessen in drie browsers | F0 |
| 16 | Schatting en volgorde | herziene fasen, drie genoemde lessen, dunne proefles na F2, 2 dagen herstel na de testles | 7, 9 |
| 17 | Geen docent gevraagd | klikbaar model naar drie docenten buiten de pilotscholen vóór F3 | 9.1 |

Ook overgenomen uit "Zou beter zijn": vastzit-signaal naar de backlog; rustige modus samengevoegd met het klasdoel; "Grootste stijger" geschrapt; toegankelijkheid als eisen in plaats van losse functies, met de eerlijke kanttekening over de lessen; oneven klassen, drietallen en laatkomers in de docentuitleg; "gebruik de computer, niet de browser van het bord"; een eigenaar voor beheer; jurist alleen voor vier vragen; meetdrempels vooraf vastgelegd.

## 1. Samenvatting

**Wat.** In de live-modus (de wedstrijdmodus) spelen tweetallen dezelfde escape-les tegelijk. Het digibord toont standaard één klasdoel; met één klik ook een top 3 op zorgvuldigheid. De docent pauzeert, ziet welke vraag de klas mist, licht een vraag uit en sluit af met een nabespreking van drie begrippen.

**Waarom kleiner dan v2.** v2 legde 99 dagen en 84 functies vast vóór één echte wedstrijdles. v3 legt 36,5 dagen vast: wat een docent nodig heeft voor een goede, veilige les, plus de techniek die op een schooldag niet mag omvallen. Een dunne versie gaat na F2 al een klas in (buiten de pilotscholen, met testsleutel), en drie docenten zien vóór F3 een klikbaar model. Pas daarna kiezen we uit de backlog.

**Kern van het ontwerp.**
- Plek op zorgvuldigheid: 30 punten voor goed in één keer, elke hint of foute poging kost 15, nooit onder 0. De plek in de top 3 is het gemiddelde per afgeronde vraag, dus sneller spelen levert geen voordeel op. Kamers tellen alleen voor het klasdoel.
- Nooit een onderkant: geen banen, geen volledige ranglijst, nergens.
- Docentsleutel en herstelcode.
- Eigen kort domein op Cloudflare voor de hele live-modus, los van de pilotsite op GitHub Pages.
- Slaapveilige relay: het klasobject is alleen wakker als er een bericht binnenkomt. Capaciteit gemeten in F1 vóór er verder gebouwd wordt.
- Na de les alleen tellingen per week; de privacytekst noemt elke dienst.

**Planning.** F0 tot en met F2 vóór half januari (tijdens de freeze van 2 tot en met 9 januari alleen op de branch). Staging en capaciteitspoort half januari. Dunne proefles eind januari of begin februari. In februari gaat het pilotrapport van 26 februari voor; de live-modus bouwt dan op lager tempo. Merges naar main pas na 26 februari. Volledige testles eind maart, openbaar op zijn vroegst in april 2027, na de poorten in hoofdstuk 7.

**Wat de projectleider moet beslissen** (hoofdstuk 14): Cloudflare-account en token; eigen domein (10 tot 15 euro per jaar); Workers Paid (circa 5 dollar per maand, voorstel vanaf de maand van openbaar); jurist voor vier vragen; akkoord op deploy en privacytekst; afspraken voor de proeflessen.

## 2. Ontwerpprincipes

Bronverwijzingen in de vorm "R2 regel 6" verwijzen naar de onderzoekslanen.

- **P1 Samen in het team, samen als klas.** Het team is de kleinste zichtbare eenheid; het klasdoel is de standaard (R2 regels 1, 2, 3, 19; R4 A2).
- **P2 Zorgvuldig boven snel.** Punten alleen voor juistheid; de plek is een gemiddelde, geen totaal; tijd telt nergens (R2 regels 8 tot 10; R1 Overnemen 1).
- **P3 Nooit een onderkant.** Alleen klasdoel of top 3; geen banen, geen rangnummers boven 3, ook niet voor de docent (R2 regels 5 en 6).
- **P4 Hulp vragen kost iets, nooit meer.** Een hint kost 15, net als een foute poging; geen hint-economie (R2 regels 11 en 12; R4 A5).
- **P5 Uitleg boven punten.** Alleen lessen met uitleg na elk antwoord krijgen de wedstrijdvlag (R2 regels 13 en 14).
- **P6 De les eindigt in een gesprek.** Nabespreking van drie begrippen; die blijft staan, ook na het wissen bij Cloudflare (R2 regels 7, 15, 16).
- **P7 De docent heeft de regie, en alleen de docent.** Pauze, verbergen, slot, teambeheer; elk docentbericht vraagt de docentsleutel.
- **P8 De klas ziet wat de docent ziet.** Ga uit van een gespiegeld scherm; geen informatie op het docentenscherm die een team benadeelt of aanwijst (eigen afleiding, te toetsen in de proeflessen).
- **P9 Werkt zonder telefoon en bij een streng netwerk.** Laptop eerst; WebSocket met een eenvoudige HTTP-terugval; offline doorspelen met resultaatcodes; de bordroute als noodroute (besluit b; R3 1 en 2).
- **P10 Niets over leerlingen, en te controleren.** Geen namen, vrije tekst, accounts, apparaat-id's of IP-opslag; tests vergelijken opslag en privacytekst (R3 5).
- **P11 Slaapveilig en zuinig.** Het klasobject werkt alleen bij een gebeurtenis; alle toestand overleeft slapen; timers op de client (review punt 5).
- **P12 Geen claims.** "Bedoeld om" en "docenten gaven aan"; nooit leereffect (R2 regel 23).

## 3. Vastgelegde scope (MUST)

### 3.0 Leeswijzer en routes

Elke functie heeft een code (codes uit v2 waar ze bestaan), dagen, fase, acceptatiecriteria en tests. Alle functies werken in deze routes:

| Route | Wat er in het lokaal is | Status |
|---|---|---|
| L: laptop | één laptop of Chromebook per team, plus de computer aan het bord | eerste keus in alle teksten |
| T: telefoon | één telefoon per team | optioneel, als de school het toestaat |
| B: bordroute | alleen de computer aan het bord | noodroute (IF2) |
| O: offline | apparaten zonder verbinding | terugval met resultaatcodes (VE6) |

Eerste release: drie lessen, mits ze de wedstrijdcheck (IF3) halen: **Je eerste maandbudget**, **Je eerste bijbaan** met de variant **Je eerste baan (mbo)**, en **Je eerste maand als 18-jarige** met de vmbo-variant. Haalt die laatste de grens van 25 minuten niet, dan valt **Kopen onder druk** in. Route 18 en Verzekerd nooit.

### 3.1 Spel en score

**SP1 Score zonder snelheid en zonder gokvoordeel** · 0,75 · F2
- Punten per vraag: 30 als het team in één keer goed antwoordt zonder hint. Elke foute poging en het gebruik van een hint kosten 15. Nooit minder dan 0. Een vraag levert dus 30, 15 of 0 op; vanaf de derde poging 0.
- De plek in de top 3 gaat op de **zorgscore**: de punten gedeeld door het maximum van de vragen die het team heeft afgerond, in procenten (0 tot 100). Een team telt mee voor de top 3 zodra het de eerste kamer heeft afgerond.
- Kamers en finish geven geen punten voor de plek. Ze tellen alleen voor het klasdoel (SP2).
- Tijd zit nergens in de score en is geen tiebreak. Bij gelijke zorgscore delen teams de plek.
- De relay rekent. Het apparaat toont wat de relay terugstuurt; offline rekent het apparaat voorlopig met dezelfde functie en geldt de resultaatcode.
- Waarom een gemiddelde en geen totaal: met een totaal haalt een even zorgvuldig maar sneller team meer punten omdat het meer vragen maakt. Dat is snelheidsvoordeel. Het gemiddelde is gelijk bij gelijke zorgvuldigheid, ongeacht het tempo.
- **Test:** unit-tests op `score()` en `zorgscore()`. Botsimulatie met 1.000 vaste seeds per wedstrijdles: profiel "zorgvuldig, traag" (80 procent goed in één keer, haalt 2 van 4 kamers) eindigt in minstens 99 procent van de runs boven "gokker, snel" (kiest willekeurig, haalt alle kamers). Snelheidsneutraal: twee profielen met dezelfde nauwkeurigheid maar ander tempo verschillen over 10.000 runs gemiddeld minder dan 1 punt zorgscore. Per vraag, met het echte aantal opties: de verwachte zorgscore van gokken ligt onder die van een team dat 70 procent in één keer goed heeft. Faalt een van deze tests voor een les, dan krijgt die les geen wedstrijdvlag; faalt hij voor alle lessen, dan wordt de regel herzien vóór F3.

**SP2 Klasdoel als standaard, met rustige stand** · 0,5 · F2
- De standaard spelvorm voor iedereen is "Klas tegen de klok": één doel ("Samen 30 kamers open vóór het einde") en één balk. Doel = afgerond(teams × kamers in de variant × 0,6); de factor stellen we bij na de proeflessen. Geen team zichtbaar op de balk.
- Race (klasdoel plus top 3) is één klik, bij het klaarzetten of tijdens de les; terug ook.
- Rustige stand: alleen klasdoel en timer, geen geluid, geen beweging langer dan 1 seconde. Knop "Ik val in" kiest klasdoel en rustige stand.
- **Test:** e2e met 10 bots: doel en balk kloppen, ook bij een variant met minder kamers; omschakelen midden in de les zonder verlies.

### 3.2 Bord

**BO1 Klasdoel plus top 3, alles te verbergen** · 0,75 · F2
- Klasdoelstand: lestitel, klasdoelbalk, resterende minuten. Racestand: daarbij de top 3 op zorgscore; teams met dezelfde score staan samen op één plek; hooguit 6 namen in beeld, daarna "en nog 2 teams". Geen andere teams, geen banen, geen telling per kamer.
- De top 3 verschijnt pas als minstens 3 teams de eerste kamer hebben afgerond.
- "Bord leeg": één klik, dan alleen de lestitel; de timer kan ook weg.
- Ververst binnen 2 seconden via WebSocket, binnen 5 seconden in de terugval.
- **Test:** e2e met 5, 15 en 30 bots; screenshots op 1024x768 en 1920x1080; in geen enkele bordstand een teamnaam buiten de top 3.

**BO2 Nooit een onderkant** · 0,25 · F2
- Nergens rangnummers boven 3, het woord "laatste", nul-scores, "nog niet begonnen" of een volledige ranglijst, ook niet op het docentenscherm. De teamlijst van de docent (DO9) staat alfabetisch, zonder punten.
- **Test:** scan van alle bord- en docentstanden op rangnummers vanaf 4, het woord "laatste" en punten naast namen buiten de top 3.

**BO4 Leesbaar op elk digibord** · in T-eisen · F5
- Belangrijke tekst minstens 3 procent van de schermhoogte; contrast 7:1 op het bord; getest op 1024x768 en met 30 procent minder contrast; geen dunne letters.
- **Test:** contrastcheck in CI, screenshots met fletsfilter, in de proeflessen kijken vanaf de achterste rij.

**BO5 Scoreregel in één zin** · 0,25 · F2
- Racestand, bij de start en in elke pauze: "Goed in één keer: 30 punten. Een hint of een foute poging kost 15 punten. Jullie plek gaat over hoe zorgvuldig je werkt, niet over hoe snel. Elke kamer helpt de klas naar het doel."
- Klasdoelstand: "Elke kamer helpt de klas naar het doel. Goed in één keer: 30 punten voor jullie team."
- **Test:** snapshot en B1-check; de zin "Snel zijn telt alleen bij gelijke stand" komt nergens meer voor.

**BO6 Eindvolgorde** · 0,25 · F2
- Racestand: podium van de top 3, hooguit 20 seconden, over te slaan. Daarna altijd het klasresultaat ("Samen hebben jullie 41 kamers geopend") en de nabespreking (DO7). Klasdoelstand: geen podium. Geen volledige ranglijst, ook niet achteraf.
- **Test:** e2e: volgorde na de harde stop en na handmatig einde, in beide standen.

### 3.3 Leerling

**LE1 Meedoen zonder account of app** · 0,5 · F2
- QR, korte link op het eigen domein (VE8) en een code van 7 tekens (5 plus 2 controletekens, zonder 0, O, 1, I en L). Plakken mag. Werkt in Chrome op Chromebook, Edge op Windows, Safari op iPad en iPhone, Chrome op Android en Firefox. Geen pop-ups, camera of installatie. Van code naar teamnaam binnen 5 seconden.
- **Test:** Playwright in Chromium, WebKit en Firefox op 1366x768, 1280x800 en 390x844.

**LE2 Teamnaam uit de vaste lijst** · 0,25 plus controle · F2
- De relay kent een naam toe uit de lijst van 40, elk met een vaste vorm. Geen vrije tekst. Een echte docent heeft de lijst gecontroleerd vóór de dunne proefles.
- **Test:** geen dubbele namen in een klas; 40 unieke namen met vorm.

**LE3 Eigen statusbalk zonder rang** · 0,5 · F2
- Teamnaam, kamer, eigen punten, in racestand ook de eigen zorgscore, en de klasdoelbalk. Geen rangnummer, geen seconden. Pauze en meldingen komen via deze balk.
- **Test:** snapshot; statuswijzigingen via de live-regio.

**LE4 Herladen zonder verlies** · 0,5 · F2
- Willekeurig teamtoken in sessionStorage, weg als het tabblad sluit. Na herladen dezelfde kamer en punten. Gebeurtenissen die de relay nog niet in een controlepunt heeft bevestigd, blijven op het apparaat en gaan opnieuw, zonder dubbeltelling (volgnummers). Geen localStorage, geen cookies.
- **Test:** e2e: herladen in kamer 3; relay herstart midden in kamer 2; na het einde staat niets meer op het apparaat.

### 3.4 Docent

**DO1 Klaarzetten in 60 seconden** · 1 · F3 (eenvoudige versie in F2)
- Eén scherm: les, variant, "Hoe laat eindigt de les?", spelvorm (klasdoel standaard, race), "Ziet de klas uw scherm?" (standaard ja), route (apparaten of alleen het bord), tellen voor lesverbetering (standaard aan, met één zin uitleg), en tot 26 februari de testsleutel. Knop "Ik val in".
- Speeltijd = eindtijd min startmoment min 8 minuten (nabespreking), naar beneden afgerond, tussen 15 en 30 minuten. Zonder eindtijd: 25. Onder 20 minuten: "Er is weinig tijd. Kies een kortere variant."
- Keuzes alleen in sessionStorage. Een nieuwe gebruiker heeft binnen 60 seconden QR en code op het bord.
- **Test:** Playwright meet klikken en tijd tot de QR; rekentest speeltijd; drie mensen proberen het zonder uitleg (klikbaar model, 9.1).

**DO2 Netwerktest** · 0,5 · F4
- Eén pagina, één knop: eigen domein bereikbaar, HTTPS naar de relay, WebSocket, HTTP-terugval. Uitslag groen, oranje ("werkt via de reserveverbinding") of rood, met één zin B1 per onderdeel; bij rood de domeinlijst en poort 443 voor ICT. Slaat niets op.
- **Test:** geblokkeerde WebSocket geeft oranje, relay uit geeft rood, alles aan geeft groen.

**DO3 Heatmap: welke vraag mist de klas** · 1,25 · F3
- Per vraag het percentage teams dat in één keer goed had, vanaf 3 antwoorden, afgerond op 10 procent, nooit teamnamen, als echte tabel.
- Tijdens het spel zonder optieteksten zolang minder dan 80 procent van de teams de vraag voorbij is, want de klas ziet het scherm mee (P8). Daarna, en in de nabespreking, ook de vaakst gekozen foute optie.
- Ververst bij elke gebeurtenis die de vraag raakt, binnen 2 seconden.
- **Test:** e2e met 15 bots met vaste keuzes; met 2 antwoorden blijft de vraag leeg; geen optietekst onder de 80 procent.

**DO5 Pauze: kijk naar het bord** · 0,5 · F2
- Eén klik: elk leerlingscherm krijgt de laag "Kijk even naar het bord", timer en klasdoel stoppen, het bord toont "Pauze". Hervatten met één klik. Een team zonder verbinding speelt door.
- **Test:** e2e: binnen 2 seconden op 15 botschermen (5 seconden in de terugval); focus blijft in de laag.

**DO6 Vraag uitlichten zonder te verklappen** · 1 · F3
- Eén klik vanuit de heatmap; de klas gaat op pauze.
- Tijdens het spel met de verdeling per optie alleen als minstens 80 procent van de teams de vraag voorbij is. Anders toont het bord alleen de vraag en "Bespreek: wat zou jij kiezen, en waarom?", zonder verdeling en zonder goed antwoord. In de nabespreking altijd volledig.
- Nooit "wie koos dit".
- **Test:** e2e: met 70 procent voorbij geen verdeling en geen goed antwoord in de snapshot; met 80 procent wel; geen teamnaam.

**DO7 Nabespreking: drie begrippen** · 1,25 · F3
- Bij het einde stuurt de relay één keer de eindstand naar het docentapparaat. Daarna draaien podium, klasresultaat en nabespreking lokaal in dat tabblad, los van het wissen bij Cloudflare (DM2).
- Het bord toont de drie vragen met het laagste percentage goed in één keer (vanaf 3 antwoorden), elk als begrip met één uitlegzin en één bespreekvraag uit het nabesprekingsbestand van de les (IF3). Bij minder dan 5 teams heet het blok "Om nog even te bespreken". Blijft staan tot de docent sluit.
- **Test:** unit-test op de selectie; e2e: nabespreking werkt nog als de klas bij Cloudflare al gewist is.

**DO8 Timer en harde stop** · 0,5 · F2
- Speeltijd uit DO1 (standaard 25 minuten). De relay slaat starttijd, eindtijd en pauzes op in SQLite; elk apparaat rekent de resterende tijd zelf, met het tijdverschil met de server uit elk bericht.
- Rustige melding bij 5 en 1 minuut, zonder seconden op leerlingschermen. Bij nul 30 seconden "Maak je vraag af", dan stop. De harde stop komt van een alarm in het klasobject, niet van een timer. Verlengen met 5 minuten of meteen stoppen.
- **Test:** e2e met verschoven klok op het apparaat; alarmtest met tijdreizen; geen seconden op leerlingschermen.

**DO9 Teambeheer, licht** · 0,5 · F3
- Verwijderen (terug te draaien binnen de les), toelaten (wachtrij na het slot, "1 team wacht"), hernoemen (alleen uit de lijst). Alleen in de docentlaag; bij "de klas ziet mijn scherm" verbergt het bord zich tijdens het beheer. Overzetten naar een ander apparaat staat in de backlog.
- **Test:** e2e: verwijderen en terugzetten met gelijke score; laatkomer wacht tot toelating.

**DO10 Docentuitleg van één A4** · 0,5 · F5
- B1. De scoreregel in één zin. Laptops eerst, telefoons alleen als de school het toestaat. "Open de live-modus op de computer die aan het bord hangt, niet in de browser van het digibord zelf." Plan B: offline met resultaatcodes, de bordroute. Eén alinea voor oneven klassen, een drietal, laatkomers en een afwezige partner ("een team is een apparaat: speel met z'n drieën of alleen; laatkomers laat u toe met één klik"). Hoe de ingebouwde voorleesfunctie aangaat. Privacy in drie zinnen. Geen effectclaims.
- **Test:** claimcheck en B1-check; de docent van de testles leest hem vooraf.

**DO16 Docentsleutel en herstelcode** · in F1 (samen met VE4, 1 dag)
- `POST /api/klas` geeft een klascode, een docentsleutel (willekeurig, 256 bits) en een herstelcode (8 tekens plus 2 controletekens). De relay bewaart alleen hashes.
- De docentsleutel staat in sessionStorage op het docentapparaat en is nodig voor elk docentbericht: bij WebSocket in het eerste bericht na het openen (niet in de URL), bij de terugval in een header. Een verbinding zonder geldige sleutel is een leerlingverbinding; docentberichten daarop worden geweigerd en geteld.
- Herladen in hetzelfde tabblad: de sleutel blijft, de regie blijft.
- Tabblad of browser kwijt: "Les overnemen" met de herstelcode. Dat geeft een nieuwe docentsleutel en sluit de oude docentverbinding. Na 5 foute pogingen is overnemen 10 minuten dicht (tijdstip in SQLite, geen timer).
- De herstelcode verschijnt niet vanzelf, want de klas ziet het scherm mee. Knoppen: "Kopieer herstelcode" en "Toon 10 seconden (alleen als de klas niet meekijkt)".
- Het bordvenster krijgt de stand via BroadcastChannel en kan zelf niets bedienen.
- Lukt overnemen niet, dan blijft er een uitweg: de docent beëindigt de les met "Nieuwe les"; teams tonen een resultaatcode (VE6).
- **Test:** e2e "docent herlaadt in minuut 12" (regie blijft, teams merken niets); "docent sluit het tabblad in minuut 12 en neemt over met de herstelcode in een nieuw tabblad"; een leerling met de klascode stuurt `pauze` en wordt geweigerd; 6 foute herstelpogingen.

### 3.5 Routes en inhoud

**IF1 Eén laptop of Chromebook per team** · 0,75 · F4
- Docentuitleg en startscherm noemen laptops eerst. Elke MUST-functie getest op laptopmaten in drie browsers. Geen camera, sensor, trilfunctie of nieuwe browserfuncties zonder terugval. Werkt in gastmodus op een beheerde Chromebook (alleen sessionStorage).
- **Test:** volledige e2e-suite op laptopmaten; één handtest op een echte beheerde Chromebook in een proefles.

**IF2 Bordroute (noodroute)** · 1,25 · F4
- "Alleen het bord" in DO1. De klas speelt samen op het bord. De docent klikt het antwoord dat de klas kiest. Tellen van handen of stemkaarten is optioneel en alleen bij uitlichten. De heatmap is per vraag "goed in één keer" of niet.
- Klasdoel, pauze, timer en nabespreking werken. Geen relay nodig tijdens het spel; aan het eind alleen tellingen, als tellen aan staat en er verbinding is.
- Geen service worker. De tekst zegt: "Werkt zonder leerlingapparaten. Het bord heeft bij de start internet nodig." We noemen het een noodroute, geen volwaardige spelvorm.
- Stemkaarten A tot en met D (letter plus vorm) als printbare pdf.
- **Test:** e2e in een browsercontext die na het laden offline gaat; hele les met alleen het toetsenbord; tellingen kloppen.

**IF3 Wedstrijdcheck per les** · 1,5 inclusief inhoud · F5
- Vlag `wedstrijd` per les in de live-catalogus, standaard uit. Aan alleen als: (1) er uitleg is na elk antwoord; (2) het mediane botteam met realistisch tempo binnen 25 minuten finisht; (3) de tests van SP1 groen zijn; (4) het nabesprekingsbestand klaar is (per vraag een begrip, een uitlegzin en een bespreekvraag, B1, met dezelfde bronnencheck en controledatum als de les); (5) het niet Route 18 of Verzekerd is.
- Inhoud voor de eerste release: drie lessen plus varianten, circa 50 vragen.
- **Test:** CI-test op de catalogus; checklist per les in de PR.

**IF4 Vmbo- en mbo-varianten** · 0,5 · F2
- De variantkeuze werkt; score, kamers, klasdoel, heatmap en nabespreking volgen de variant.
- **Test:** e2e per variant; het klasdoel schaalt mee.

### 3.6 Veiligheid en betrouwbaarheid

**VE1 Geen vrije tekst** · 0,5 · F1
- Elk berichttype in de witte lijst van het protocol; alleen id's, gehele getallen en ja of nee uit vaste lijsten. Een test faalt bij elk tekstveld van een leerling.
- **Test:** unit-test op de witte lijst; fuzz-test met willekeurige velden.

**VE2 Klas op slot na de start** · in F1 (0,75 met VE3 en VE10-plafond)
- Na de start komt een nieuw team alleen binnen als de docent het toelaat. Het slot kan ook eerder aan.

**VE3 Limieten per klas** · F1
- Maximum berichten per verbinding (1 per seconde gemiddeld, korte pieken toegestaan); maximum mislukte codepogingen; standaard 20 teams per klas, door de docent op te hogen tot 30.
- **Test:** e2e: van 40 bots komen er 20 binnen; een overvloed aan berichten van één verbinding wordt geweigerd zonder de klas te raken.

**VE4 Willekeurige codes** · F1
- Klascode van 5 willekeurige tekens plus 2 controletekens met een geheim; de Worker controleert die vóór een object wordt aangesproken. Teamtokens en herstelcodes willekeurig en kortlevend.
- **Test:** een code met foute controletekens bereikt geen object.

**VE5 Verbinding: WebSocket plus eenvoudige terugval** · 0,75 · F1
- Eerst een beveiligde WebSocket met de hibernation-API. Hartslag elke 25 seconden via het automatische antwoord, dat het object niet wekt.
- Opent die niet binnen 5 seconden of valt hij twee keer meteen weg, dan de terugval, zonder open verzoeken: teams sturen gebundelde gebeurtenissen met een gewone POST en krijgen pauze, einde en klasdoel in het antwoord; zonder iets te sturen vragen ze elke 10 seconden de stand. Alleen het docentapparaat vraagt elke 3 seconden de stand. Elk verzoek is meteen klaar.
- Opnieuw verbinden met oplopende, gespreide wachttijd. De leerling ziet hooguit "Even geen verbinding. Je speelt gewoon door."
- **Test:** chaos-tests (8.4).

**VE6 Offline doorspelen en resultaatcodes** · 0,75 · F4
- Zonder verbinding speelt het team door; gebeurtenissen wachten en gaan later, zonder dubbeltelling. Bij een onbereikbare of volle relay toont elk team een resultaatcode die de docent invoert; de code klopt met de score. Logica overgenomen uit de bestaande resultaatcodes van het platform (kopie in `live/`, zie 4.8).
- **Test:** e2e: relay halverwege uit, codes invoeren, eindstand klopt.

**VE7 Pilotslot en pilotpoort** · 0,5 runtime (F1) plus CI (F0)
- Runtime: tot 26 februari 2027 maakt de relay alleen een klas met de geheime testsleutel; daarna alleen als `OPENBAAR` aan staat (besluit controlekamer na de poorten in 7.1). Route 18 en Verzekerd altijd geweigerd, ook met sleutel. Noodknop `NIEUWE_KLASSEN` weigert nieuwe klassen.
- CI: zie 4.8.
- Proeflessen alleen buiten de pilotscholen; geen aankondiging aan pilotdocenten vóór 26 februari.
- **Test:** unit-test op datum, sleutel en lessen; de CI-pilotpoort zelf heeft tests met een verboden diff.

**VE8 Eigen kort domein** · 0,75 · F4 (inrichting al bij de staging-deploy)
- De hele live-modus op een kort, neutraal eigen domein bij Cloudflare: pagina's, lessen en relay. Korte link zoals `domein.nl/k` met de code erachter. Een domeinlijst van één regel voor ICT.
- Geldbesluit nu (10 tot 15 euro per jaar, hoofdstuk 14). Zonder domein: workers.dev met de bekende kans op blokkade en een lang adres om te typen.
- **Test:** netwerktest groen via het eigen domein; alle verzoeken van een les gaan naar dat ene domein.

**VE9 Slaapveilig ontwerp en capaciteitspoort** · in F1 (1,5 klasobject, 0,5 meting)
- De ontwerpregels in 4.3 gelden voor alle relaycode en worden in CI gecontroleerd.
- Capaciteitspoort aan het eind van F1 (en uiterlijk vóór de dunne proefles op staging gemeten): een botklas van 15 teams, 40 minuten. Grenzen per klas: duur hooguit 30 GB-s, Durable Object-verzoeken hooguit 150, geschreven rijen hooguit 700, CPU per bericht onder 10 milliseconden (99e percentiel). Terugvalklas: hooguit 4.000 verzoeken. Haalt het ontwerp dit niet, dan eerst herontwerp, niet verder bouwen.
- **Test:** 8.2 en 8.5.

**VE10 Rate-limit, dagplafond en bewaking** · F1 (plafond) en F6 (bewaking)
- Rate-limitregel van Cloudflare op `POST /api/klas` (aan de rand, per IP; wij slaan niets op; het gratis plan heeft één regel, controleren bij de inrichting). Zonder eigen domein: de rate-limitbinding van Workers.
- Dagplafond op nieuwe klassen, geteld in een klein beheerobject per UTC-dag: 60 op het gratis plan, 600 op Workers Paid. Bij het plafond zet de Worker zelf de noodknop om voor nieuwe klassen; lopende klassen spelen door. De docent ziet: "De live-modus is vandaag vol. Speel de les gewoon of gebruik de bordroute."
- Bewaking: een geplande GitHub Action leest op schooldagen elk uur tussen 7 en 17 uur de verbruikstotalen van het account (alleen totalen, met een token dat alleen mag lezen) en opent een melding voor het team bij 50 en 80 procent van een daglimiet, of bij een geschatte maandrekening boven 10 dollar op Workers Paid.
- **Test:** unit-test plafond en datumgrens (00.00 UTC); e2e: plafond bereikt geeft de vol-melding en raakt lopende klassen niet; de Action draait tegen een vaste voorbeelduitvoer.

**VE11 Overstap naar Workers Paid, beschreven en getest** · in F6 (0,75 met bewaking)
- Draaiboek in 5.6. De code is op beide plannen gelijk; alleen de schakelaar `PLAN` verandert plafond en bewakingsgrenzen.
- **Test:** de hele e2e-suite draait met `PLAN=gratis` en `PLAN=betaald`; een oefening van het draaiboek op staging met een gesimuleerde limietfout.

### 3.7 Privacy en data

**DM1 Nooit-opslaan-lijst als test** · 0,5 · F5
- Eén lijst in code en privacytekst: nooit IP-adressen, user-agents, berichtlogs, namen, vrije tekst, apparaat-id's of locatie. Na een botles leest een test alle sleutels in klasobject, beheerobject en tellingenobject en faalt bij alles buiten de toegestane lijst. Ook: geen seconden per vraag in de opslag; `wrangler.toml` heeft Workers-logs en Logpush uit; nergens staat een `console.log` met berichtinhoud.
- **Test:** draait bij elke PR.

**DM2 Wissen na de les en "Nu wissen"** · 0,5 · F1
- Automatisch 10 minuten na het einde, hard na 12 uur, beide via het alarm. "Nu wissen" met één bevestiging. Wissen is: tellingenbijdrage versturen (als tellen aan staat), alle opslag leeg, alle verbindingen dicht. Daarna zegt de code "Deze les bestaat niet meer". De nabespreking op het docentapparaat loopt door (DO7).
- **Test:** na wissen nul sleutels; alarmtest met verschoven klok.

**DM3 Geen externe verzoeken** · 0,25 · F5
- Lettertypen, beelden en geluiden lokaal; geen CDN, statistiek of foutmeldingsdienst; strikte Content-Security-Policy. Ook geen verzoek naar Google: de keuze om antwoorden naar de Google Sheet van Escape 18 te sturen bestaat in de live-modus niet, en de shell opent een les nooit met de onderzoeksparameter `r=1`.
- **Test:** Playwright registreert alle verzoeken van een hele les en faalt bij elke host buiten het eigen domein.

**DM4 Privacypagina en A4 voor school-ICT** · 0,75 · F5
- De tekst uit 6.2 letterlijk; de A4 uit 6.4; online pas na akkoord van de projectleider. Elke functie die iets aan de verwerking verandert, past de tekst aan.
- **Test:** een test vergelijkt de lijsten op de pagina (diensten, gegevens, bewaartermijnen) met die in de code en de configuratie (`STATISCH_VIA`).

**DM5 Anonieme tellingen, licht** · 1,25 · F5
- Bij het afsluiten telt het klasobject zijn cijfers op bij het tellingenobject. Sleutel: ISO-week, les, variant, spelvorm, en voor vragen ook vraag-id. Nooit klascode, teamnaam, token, datum, tijdstip of IP.
- Alleen lessen met minstens 5 teams en tellen aan; oefen- en botklassen nooit. Een vraag alleen vanaf 5 antwoorden.
- Drie betrouwbaarheidstellers per les-week: lessen met terugval, lessen met ingevoerde resultaatcodes, herverbindingen.
- Wekelijks alarm wist alles ouder dan 12 maanden. Export alleen met de exportsleutel, voor het team, en alleen cellen met minstens 5 lessen. Los van `backend/` en de pilotmeting.
- **Test:** na 5 botlessen precies de verwachte optellingen; geen veld buiten het schema; les met 4 teams telt niet; alarmtest op 12 maanden; export verbergt cellen onder 5 lessen.

### 3.8 Toegankelijkheid

**T-eisen (TO1 tot en met TO7)** gelden voor elk scherm dat we bouwen; geen losse functies met eigen dagen. Nooit alleen kleur (naam plus vorm, icoon plus woord); contrast 4,5:1 en 3:1, 200 procent zoom en 320 pixels breed; alles met het toetsenbord, focus zichtbaar en nooit bedekt, sneltoetsen uit te zetten; aanwijsgebied minstens 24 pixels, doel 44; volgt "minder beweging", nooit meer dan drie flitsen per seconde; geluid nooit de enige drager en standaard uit; nooit seconden op leerlingschermen, "Verberg de tijd" blijft na herladen.

**TO8 Statusberichten, basis** · F5: pauze, kamer open, waarschuwingen en einde één keer via een live-regio; alle knoppen met een toegankelijke naam; een tekstversie van klasdoel en top 3; paginataal Nederlands.

**TO9 Toegankelijkheidsverklaring** · F5: één pagina B1 met wat getoetst is, hoe en wanneer. Bovenaan: "De lessen zelf zijn nog niet op toegankelijkheid getoetst. Deze verklaring gaat over de laag eromheen." Bekende beperkingen en contactadres.

Samen met BO4: 1,25 dag in F5. **Test:** 8.7.

### 3.9 Overzicht

| Groep | Vastgelegd |
|---|---|
| Spel | SP1, SP2 |
| Bord | BO1, BO2, BO4, BO5, BO6 |
| Leerling | LE1, LE2, LE3, LE4 |
| Docent | DO1, DO2, DO3, DO5, DO6, DO7, DO8, DO9 licht, DO10, DO16 |
| Routes en inhoud | IF1, IF2 licht, IF3, IF4 |
| Veiligheid | VE1 tot en met VE11 |
| Data | DM1 tot en met DM5 |
| Toegankelijkheid | T-eisen, TO8, TO9 |

Niet meer in MUST ten opzichte van v2: DO4 vastzit-signaal, BO3 (opgegaan in SP2), DM6 (opgegaan in DM5), overzetten uit DO9, telpaneel per vraag in IF2, banen in BO1, losse dagen per TO-eis.

## 4. Architectuur

### 4.1 Onderdelen

- **Eén Worker op het eigen domein**, met:
  - **Statische bestanden** (Workers static assets): `live/` (leerlingshell, docentenscherm, bordvenster, bordroute, netwerktest, privacy- en toegankelijkheidspagina, stemkaarten) plus bij elke deploy een ongewijzigde kopie van de lessen met de wedstrijdvlag en de root-`config.js`. De deploy controleert met hashes dat de kopie byte-identiek is aan main.
  - **Relay-routes**: `POST /api/klas` (nieuwe klas: noodknop, dagplafond, pilotslot, lesvlag; geeft klascode, docentsleutel, herstelcode), `GET /api/klas/{code}/ws` (WebSocket), `POST /api/klas/{code}/zend` en `GET /api/klas/{code}/stand` (terugval, korte verzoeken), `POST /api/klas/{code}/herstel`, `GET /api/netwerktest`, `GET /api/export` (exportsleutel).
- **Klasobject**: SQLite-backed Durable Object per les, jurisdictie `eu`, WebSocket-hibernation, alarm.
- **Tellingenobject**: één object, jurisdictie `eu`, betekenisloze vaste naam, alleen bereikbaar vanuit klasobjecten via de interne binding.
- **Beheerobject**: één object, jurisdictie `eu`, met de teller nieuwe klassen per UTC-dag (wordt na 2 dagen gewist) en de stand van de noodknop.
- **Clients**: leerlingshell (les in een iframe plus laag), docentenscherm, bordvenster (via BroadcastChannel in dezelfde browser), bordroute (lokaal).

**Waarom alles op één eigen domein.** De bestaande lessen herkennen de shell alleen als die op dezelfde oorsprong staat: de root-`config.js` vergelijkt `location.origin` van les en shell. Een shell op een eigen domein moet de lessen dus van datzelfde domein laden. Dat geeft drie voordelen: één dienst en één domein voor ICT, een korte link, en de pilotsite op GitHub Pages verandert niet, zodat pilotklassen de live-code niet kunnen laden.

**Variant B, alleen als de proef in F0 faalt.** Laden de gekopieerde lessen niet goed vanaf het eigen domein, dan staat de shell op de bestaande site op GitHub Pages en loopt alleen de relay via Cloudflare. Dat kan pas na 26 februari (het is de pilotoorsprong) en vraagt de privacytekst uit 6.3. De schakelaar `STATISCH_VIA` (`cloudflare` of `github`) bepaalt welke tekst online staat; DM4 test dat.

### 4.2 Datastroom

```
Teamapparaat (shell + les)              Computer aan het bord
  WebSocket, of korte POST/GET            docentenscherm (docentsleutel) <> bordvenster
             \                            /
    Worker op het eigen domein: controletekens, sleutel, pilotslot, plafond, limieten
                              |
    Klasobject (EU, per les): toestand in SQLite en WebSocket-bijlagen; alarm voor stop en wissen
                              |  bij afsluiten één optelling zonder klascode
    Tellingenobject (EU, één): per ISO-week; wist na 12 maanden
```

1. **Klaarzetten.** `POST /api/klas` maakt klascode, docentsleutel en herstelcode; het beheerobject telt de klas; het klasobject krijgt les, variant, spelvorm, instellingen en de ISO-week.
2. **Meedoen.** Controletekens, slot en plafond; teamnaam uit de lijst en teamtoken.
3. **Spelen.** De shell vangt de gebeurtenissen die de les al uitzendt (te bevestigen in de proef van F0: antwoord met vraag, keuze, poging en hint; kamer; einde). Alleen die gaan naar de relay, zonder de seconden per vraag; start- en eindcheck en de mening van 1 tot 5 blijven op het apparaat. De shell stuurt ze gebundeld, hooguit één bericht per 5 seconden, met volgnummers. Het klasobject controleert de witte lijst, rekent punten, werkt de bijlage van de verbinding bij en schrijft hooguit één keer per 60 seconden per team een controlepunt naar SQLite.
4. **Regie.** Docentberichten alleen met docentsleutel; het klasobject zendt ze door.
5. **Einde.** Alarm of docent beëindigt; eindstand één keer naar het docentapparaat; podium, klasresultaat en nabespreking lokaal.
6. **Afsluiten.** Na 10 minuten of "Nu wissen": tellingenbijdrage (als tellen aan, geen oefenklas, minstens 5 teams), dan `deleteAll`, verbindingen dicht. Het alarm van 12 uur is het vangnet. Mislukt de bijdrage, dan vervalt die.

### 4.3 Slaapveilige ontwerpregels

Volgens de prijspagina van Cloudflare (gelezen 11 december 2026) wordt een Durable Object dat stil is en mag slapen niet voor duur aangeslagen, ook niet voordat het echt slaapt. Open verzoeken en lopende I/O houden het wakker. Daarom:

- **S1** Geen `setTimeout`, `setInterval` of andere wachtende beloftes in de relaycode. Een CI-check zoekt ernaar in `relay/src/`.
- **S2** Tijd komt van alarmen (harde stop, wissen na 10 minuten, vangnet na 12 uur). Er is één alarm per object; de relay bewaart de deadlines in SQLite en zet het alarm op de vroegste.
- **S3** Alle toestand staat in SQLite of in de bijlage van een WebSocket (`serializeAttachment`). Geheugen is alleen een cache die na wakker worden opnieuw wordt opgebouwd.
- **S4** Bijwerkingen gaan uit bij een gebeurtenis, nooit op een tik. Het docentapparaat tekent hooguit één keer per seconde; de relay verstuurt per verwerkte gebeurtenis hooguit één compact bericht.
- **S5** Teams bundelen gebeurtenissen: hooguit één bericht per 5 seconden, alleen als er iets is.
- **S6** Hartslag via het automatische antwoord van Durable Objects, dat het object niet wekt.
- **S7** Geen long polling. De terugval gebruikt alleen korte verzoeken die meteen antwoord krijgen.
- **S8** Controlepunten: hooguit één SQLite-schrijfactie per team per 60 seconden, plus bij sluiten. De relay bevestigt het volgnummer van het laatste controlepunt; het apparaat bewaart alles daarna en stuurt het opnieuw na een herstart.
- **S9** De heatmap en de top 3 worden berekend uit de bijlagen van open verbindingen en de rijen van teams zonder verbinding, op het moment dat een gebeurtenis binnenkomt. Geen aparte tellers in geheugen.
- **S10** Gratis plan: hooguit 10 milliseconden CPU per aanroep. Elke handler blijft daar ruim onder; gemeten in de capaciteitspoort.

### 4.4 Berichten

| Van | Type | Velden |
|---|---|---|
| Team | `join` | klascode, teamtoken bij herverbinden |
| Team | `gebeurtenissen` | lijst van (soort, volgnummer, kamer-id, vraag-id, keuze-id, poging, hint) |
| Docent | `sleutel` | docentsleutel (eerste bericht na openen) |
| Docent | `opdracht` | soort uit vaste lijst (pauze, hervat, race, klasdoel, rustig, bord leeg, uitlichten, verlengen, stop, toelaten, verwijderen, terugzetten, hernoemen, nu wissen), eventueel vraag-, team- of naam-id, minuten |
| Relay | `stand`, `bijwerking`, `eindstand` | afgeleide getallen en id's, servertijd, bevestigd volgnummer |

Alles in de witte lijst (VE1). Velden zijn id's uit de les-JSON of vaste lijsten, gehele getallen of ja of nee.

### 4.5 Tellingen

- `les_week`, sleutel (ISO-week, les, variant, spelvorm): aantal lessen; teams totaal; teams die finishten; kamers; hints; lessen die de nabespreking bereikten; lessen in racestand en in klasdoelstand; lessen met terugval; lessen met resultaatcodes; herverbindingen.
- `vraag_week`, sleutel (ISO-week, les, variant, spelvorm, vraag): beantwoord; goed in één keer; goed na hint of tweede poging; eerste keuzes per keuze-id.
- Eén transactie per les: één rij `les_week` en circa 15 rijen `vraag_week`.

### 4.6 Wat waar staat en hoe lang

| Gegeven | Waar | Hoe lang | Wie ziet het |
|---|---|---|---|
| Klascode, les, variant, instellingen, start, eind, pauzes | klasobject, Cloudflare, opgeslagen in de EU | 10 minuten na het einde, meteen bij "Nu wissen", uiterlijk 12 uur | docent, relay |
| Hashes van docentsleutel en herstelcode | klasobject | idem | relay |
| Teamnamen uit de lijst, hash van het teamtoken | klasobject | idem | klas (namen) |
| Spelgegevens per team: kamer, punten, per vraag keuze, poging en hint | klasobject (SQLite en bijlage) | idem | docent als klascijfers, bord als klasdoel en top 3 |
| Teamtoken | sessionStorage op het teamapparaat | tot het tabblad sluit | team |
| Instellingen en docentsleutel | sessionStorage op het docentapparaat | tot het tabblad sluit | docent |
| Eindstand voor de nabespreking | geheugen van het docenttabblad | tot het tabblad sluit | docent |
| Bordroute | geheugen van de browser aan het bord | tot de pagina sluit | docent |
| Teller nieuwe klassen per dag | beheerobject, EU | 2 dagen | relay |
| Anonieme tellingen | tellingenobject, EU | 12 maanden | team Escape 18 |
| IP-adres en verbindingsgegevens | netwerk van Cloudflare; wij slaan niets op; logs en Logpush uit; rate-limitregel telt kort per IP | volgens Cloudflare | Cloudflare |
| Technisch id van elk Durable Object | facturering van Cloudflare, ook buiten de EU | volgens Cloudflare | Cloudflare |
| De gewone website | GitHub Pages | GitHub kan verzoeken bijhouden | GitHub |

### 4.7 Vlaggen en schakelaars

| Schakelaar | Plek | Standaard | Wie |
|---|---|---|---|
| `LIVE_AAN` | `live/config.js` | uit; de productiewaarde staat alleen in de Worker-omgeving | Claude bij deploy, na akkoord |
| `wedstrijd` per les | live-catalogus | uit; Route 18 en Verzekerd nooit (CI) | controlekamer via IF3 |
| `PROEF_SLEUTEL`, `CODE_GEHEIM`, `EXPORT_SLEUTEL` | geheimen in de Worker | gezet | Claude bij deploy |
| `OPEN_VANAF` | Worker | 2027-02-26 | alleen met besluit |
| `OPENBAAR` | Worker | uit | controlekamer na de poorten in 7.1 |
| `NIEUWE_KLASSEN` (noodknop) | beheerobject | aan; gaat automatisch uit bij het dagplafond | iedereen met toegang, bij storing |
| `PLAN` | `wrangler.toml` | `gratis` | Claude, alleen na de overstap door de projectleider |
| `STATISCH_VIA` | Worker | `cloudflare` | Claude; `github` alleen in variant B |
| `TELLINGEN` | Worker | aan | controlekamer |
| Tellen per les | DO1 | aan | docent |

### 4.8 Pilotpoort

- **Gescheiden oorsprong.** De pilot draait op GitHub Pages; de live-modus op het eigen domein. Op main komt vóór 26 februari 2027 geen code van de live-modus, omdat GitHub Pages alles op main publiceert (de repo heeft `.nojekyll`).
- **Bouwen en deployen vóór 26 februari** gebeurt vanaf de bouwbranch `claude/wedstrijdmodus`, alleen met testsleutel, alleen op het eigen domein (of staging).
- **CI-check `pilotpoort`** (GitHub Actions; main heeft nog geen CI, dus F0 zet die op of sluit aan op de CI-branch als die eerder gemerged is). Faalt als:
  1. de datum in Nederland vóór 2027-02-26 ligt en een PR naar main iets in `live/`, `relay/` of de deployconfiguratie wijzigt;
  2. een PR iets wijzigt in de beschermde paden: lesmappen, `les/`, root-`config.js`, `platform/`, `backend/`, `tools/lesfabriek/src/` (geldt altijd voor live-werk; `platform/` blijft ongemoeid, de live-modus neemt wat hij nodig heeft over in `live/core/` met een herkomstregel);
  3. `LIVE_AAN` of `OPENBAAR` standaard aan staat in code of configuratie op main;
  4. `route-18` of `verzekerd` de vlag `wedstrijd` heeft;
  5. ergens in `live/` een service worker wordt geregistreerd;
  6. de lessenkopie in de deploybundel niet byte-identiek is aan main.
- **Runtime**: pilotslot (VE7).
- **Na 26 februari** gaan de PR's naar main, met de vlaggen uit en de pilotpoort groen (regels 2 tot en met 6 blijven).

## 5. Capaciteit en kosten

### 5.1 Limieten (prijspagina's Cloudflare, gelezen 11 december 2026)

| | Gratis plan, per dag, voor het hele account | Workers Paid, per maand |
|---|---|---|
| Durable Objects-verzoeken | 100.000 | 1 miljoen inbegrepen, daarna 0,15 dollar per miljoen |
| Duur | 13.000 GB-s | 400.000 GB-s inbegrepen, daarna 12,50 dollar per miljoen |
| Geschreven rijen (SQLite) | 100.000 | 50 miljoen inbegrepen, daarna 1 dollar per miljoen |
| Gelezen rijen | 5 miljoen | 25 miljard inbegrepen |
| Workers-verzoeken | 100.000 | 10 miljoen inbegrepen, daarna 0,30 dollar per miljoen (controleren bij de overstap) |
| CPU per aanroep | 10 milliseconden | ruimer |
| Statische bestanden | gratis en onbeperkt volgens de prijspagina (controleren voor het gratis plan) | idem |

Een WebSocket openen is één verzoek; binnenkomende berichten tellen 20 op 1; uitgaande berichten en de automatische hartslag tellen niet. De daglimieten gaan om 00.00 uur UTC opnieuw in: 01.00 uur Nederlandse tijd in de winter, 02.00 uur in de zomer. Boven een daglimiet faalt alles voor het hele account tot de reset, dus alle klassen tegelijk.

### 5.2 Rekenmodel per klas

Referentieklas: 15 teams en 1 docentapparaat; 40 minuten verbonden (5 start, 25 spelen, 10 nabespreking en afsluiten). Aannames, te meten in de capaciteitspoort: circa 60 berichten per team per les (gebundeld), hooguit 384 door S5; hooguit 50 milliseconden wandkloktijd per aanroep, inclusief SQLite; 128 MB per object.

| Per klas | Normaal (WebSocket, slaapt tussen berichten) | Slecht geval (WebSocket, object slaapt nooit, maximaal berichtentempo) | Terugval (alle teams via korte verzoeken) |
|---|---|---|---|
| Durable Objects-verzoeken | circa 85 (32 verbindingen, 930 berichten gedeeld door 20, alarmen, tellingen) | circa 330 | circa 3.650 (teams elke 10 seconden of bij een gebeurtenis, docent elke 3 seconden) |
| Workers-verzoeken | circa 36 | circa 36 | circa 3.650 |
| Duur | circa 6 GB-s (970 aanroepen × 0,05 s × 0,128 GB) | circa 307 GB-s (2.400 s × 0,128 GB) | circa 23 GB-s |
| Geschreven rijen | circa 340 (aanmelden, controlepunten, klas, alarmen, wissen, tellingen) | circa 600 (bovengrens door S8) | circa 340 |

### 5.3 Klassen per dag op het gratis plan

| Grens | Normaal | Slecht geval | Terugval |
|---|---|---|---|
| Verzoeken (100.000) | circa 1.170 | circa 300 | circa 27 |
| Duur (13.000 GB-s) | circa 2.100 | circa 42 | circa 560 |
| Geschreven rijen (100.000) | circa 290 | circa 165 | circa 290 |
| **Bindend** | **rijen: circa 290** | **duur: circa 42** | **verzoeken: circa 27** |

Op een dag waarop een kwart van de klassen in de terugval speelt, kost een gemiddelde klas circa 975 verzoeken; dan passen er circa 100 klassen op een dag. Het slechte geval bestaat alleen als S1 tot en met S8 niet werken; de capaciteitspoort sluit dat uit vóór er verder gebouwd wordt.

### 5.4 Dagplafond en bewaking

- **Plafond gratis plan: 60 nieuwe klassen per UTC-dag.** Dat is 60 procent van de circa 100 klassen bij een kwart terugval, met ruimte voor herverbindingsgolven, tests en de netwerktest. 60 klassen in het slechtste rijenscenario is 36.000 rijen; lopende klassen blijven dus veilig als het plafond valt.
- **Plafond Workers Paid: 600 per dag.** Dat is een rem op kosten, geen technische grens.
- **Melding** bij 50 en 80 procent van een daglimiet (VE10). Twee meldingen van 50 procent in één schoolweek zijn een reden om de overstap voor te leggen.
- Verwachting voor 2027: weinig klassen per dag; het plafond knelt pas bij een landelijke actie, zoals de Week van het geld (data voor 2027 nog niet bevestigd).

### 5.5 Capaciteitspoort

Meten op staging, met de verbruiksanalyse van Cloudflare per object (duur, verzoeken, geschreven rijen), met een botklas van 15 teams gedurende 40 minuten en een terugvalklas. Grenzen in VE9. Zonder Cloudflare-toegang meet F1 lokaal (aantal aanroepen, rijen via SQL-tellers, CPU per handler) en volgt de echte meting vóór de dunne proefles; zonder geslaagde meting geen proefles.

### 5.6 Overstap naar Workers Paid: draaiboek

1. **Aanleiding** (een van): plafond één keer geraakt; twee meldingen van 50 procent in één schoolweek; een geplande piek; het besluit om `OPENBAAR` aan te zetten. Voorstel: overstappen vanaf de maand waarin `OPENBAAR` aangaat.
2. **Goedkeuring**: alleen de projectleider, omdat het geld kost (minimaal 5 dollar per maand plus gebruik).
3. **Stappen**: (a) de projectleider zet in het Cloudflare-dashboard het account op Workers Paid; (b) Claude zet `PLAN = "betaald"` via een PR; dagplafond 600, bewaking schakelt van daglimieten naar een geschatte maandrekening; (c) deploy; (d) controle: `GET /api/status` toont het plan, één botklas, het dashboard toont Paid.
4. **Kosten.** Normaal blijft alles binnen het inbegrepen deel: circa 5 dollar per maand. Theoretisch maximum bij 600 klassen per schooldag, 22 schooldagen en een kwart terugval: circa 7,50 dollar per maand. Als het object toch nooit slaapt (307 GB-s per klas): circa 0,4 dollarcent per klas, bij datzelfde maximum circa 45 dollar per maand. Daarom blijven slaapregels en capaciteitspoort ook op het betaalde plan gelden.
5. **Getest**: e2e met beide waarden van `PLAN`; oefening op staging met een gesimuleerde limietfout (de vol-melding en resultaatcodes werken); de schakelaar verandert alleen plafond en bewaking.
6. **Terug**: aan het eind van een factuurmaand terug naar het gratis plan en `PLAN = "gratis"`.
7. Workers Paid heeft geen harde uitgavengrens van Cloudflare; het dagplafond in onze Worker en de melding boven 10 dollar zijn de rem.

## 6. Privacy

### 6.1 Uitgangspunt en rollen

Leerlinggegevens blijven buiten de dienst: geen accounts, namen, vrije tekst, apparaat-id's of IP-opslag. Tijdens de les verwerkt de relay een willekeurige klascode, teamnamen uit een lijst en wat elk team in de les doet. Na de les blijven alleen tellingen per week. We schrijven niet meer "we slaan geen persoonsgegevens op": een teamnaam met de antwoorden van een tweetal dat de docent kent, is tijdens de les mogelijk een pseudoniem gegeven (juristvraag 2). We schrijven wel: "Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen." De rol van Escape 18 tegenover scholen volgt het bestaande privacybesluit en wordt getoetst met juristvraag 3.

### 6.2 De privacytekst (letterlijk, B1, variant A)

Online pas na akkoord van de projectleider. Het blok over tellingen verandert niet zonder nieuw besluit.

> **Privacy in de live-modus**
>
> Kort gezegd: leerlingen maken geen account en typen geen naam. Tijdens de les bewaren we zo weinig mogelijk, opgeslagen in de EU. Na de les bewaren we alleen anonieme tellingen per week. Al het andere wissen we.
>
> **Welke bedrijven doen mee?**
> - **Cloudflare** (een Amerikaans bedrijf). Cloudflare levert de pagina's van de live-modus en de lessen die u in de live-modus speelt. Cloudflare regelt ook de verbinding tussen de apparaten en bewaart de lesgegevens tijdens de les. Cloudflare doet dat voor ons.
> - **GitHub** (een Amerikaans bedrijf). GitHub host de gewone website van Escape 18. Opent u de live-modus via die website, dan laadt uw browser eerst een pagina van GitHub. Leerlingen die meedoen met de QR-code of de korte link, komen niet bij GitHub.
> - **Google** doet in de live-modus niet mee. Bij de gewone lessen kan een docent kiezen of de antwoorden zonder namen naar een Google Sheet van Escape 18 gaan. In de live-modus kan dat niet.
> - Verder niemand: geen statistieken, geen advertenties, geen lettertypen of scripts van anderen.
>
> **Wat we tijdens de les gebruiken**
> - Een klascode. Die maken wij. Er staat geen school of klas in.
> - Teamnamen uit een vaste lijst, zoals "De Toeslagtijgers". Leerlingen kunnen nergens zelf tekst typen.
> - Wat elk team in de les doet: welke kamer open is, welk antwoord het team kiest, hoe vaak het een vraag probeert, of het een hint gebruikt en hoeveel punten het heeft. Hoe lang een team over een vraag doet, sturen we niet mee.
> - Een willekeurige code op het apparaat van het team. Daarmee kan het team verder na herladen. Die code is weg als het tabblad sluit.
> - Op het apparaat van de docent: de gekozen instellingen en een docentsleutel. Met die sleutel kan alleen de docent de les bedienen. Ook die zijn weg als het tabblad sluit.
>
> **Waar staan de gegevens?**
> De lesgegevens en de tellingen worden opgeslagen in de EU. Het verkeer loopt via het dichtstbijzijnde datacenter van Cloudflare. Welk datacenter dat is, kunnen wij niet vastleggen.
>
> **Wat we na de les bewaren**
> Alleen anonieme tellingen. Een telling is een getal: hoe vaak iets gebeurde in één les in één kalenderweek. Bijvoorbeeld: "In week 11 kozen bij vraag 4 van de les Maandbudget 23 teams eerst antwoord B." In een telling staat geen klascode, geen teamnaam, geen school, geen plaats, geen dag en geen tijdstip.
>
> We tellen alle live-lessen mee, behalve:
> - lessen waarin de docent het tellen uitzette. Het tellen staat standaard aan. De docent kan het bij het klaarzetten met één klik uitzetten;
> - lessen met minder dan 5 teams;
> - oefenlessen.
>
> In een rustige week kan een telling van één les uit één klas komen. Wij weten niet welke klas dat was. Daarom delen we buiten ons team alleen cijfers over minstens 5 lessen.
>
> We bewaren de tellingen 12 maanden. We gebruiken ze alleen om de lessen te verbeteren en te evalueren.
>
> **Wanneer is "na de les"?**
> Als het spel eindigt, krijgt alleen het apparaat van de docent één keer de eindstand, voor de nabespreking. Die blijft in dat tabblad tot het sluit. 10 minuten na het einde wissen we alles bij Cloudflare, behalve de tellingen. De docent kan ook meteen op "Nu wissen" drukken. Sluit niemand de les af? Dan wissen we alles na 12 uur.
>
> **De bordroute**
> Speelt de klas samen op één computer aan het bord? Dan heeft die computer bij de start internet nodig. Tijdens het spel gaat er niets naar ons. Aan het eind sturen we alleen de tellingen, als het tellen aanstaat.
>
> **Wat we nooit vragen of bewaren**
> Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen. Dus ook geen e-mailadressen, IP-adressen, gegevens over het apparaat, de plek waar iemand is of tekst die iemand typt.
>
> **Misbruik voorkomen**
> Cloudflare telt kort hoe vaak één IP-adres een nieuwe les start. Zo kan niemand heel veel lessen tegelijk starten. Wij zien en bewaren die adressen niet.
>
> **Wat we niet zelf in de hand hebben**
> Om een verbinding te maken, ziet Cloudflare het IP-adres van elk apparaat. GitHub ziet het IP-adres van wie de gewone website opent. Wij slaan die adressen niet op. Cloudflare houdt voor de rekening een technisch nummer van elke les bij, ook buiten de EU. Dat nummer is willekeurig. Het zegt niets over de school, de klas of een leerling.
>
> **Verwerkersovereenkomst?**
> Wil uw school een verwerkersovereenkomst of meer uitleg over onze rol? Mail ons.
>
> **Vragen?**
> Mail naar [projectadres Escape 18].

### 6.3 Variant B (alleen als `STATISCH_VIA = github`, na 26 februari)

De eerste twee punten onder "Welke bedrijven doen mee?" worden:

> - **GitHub** (een Amerikaans bedrijf). GitHub host de website van Escape 18, ook de pagina's van de live-modus en de lessen. Elk apparaat dat meedoet, laadt pagina's van GitHub. GitHub ziet dan het IP-adres en kan verzoeken bijhouden.
> - **Cloudflare** (een Amerikaans bedrijf). Cloudflare regelt de verbinding tussen de apparaten en bewaart de lesgegevens tijdens de les. Cloudflare doet dat voor ons.

En onder "Wat we niet zelf in de hand hebben": "GitHub ziet het IP-adres van elk apparaat dat meedoet."

### 6.4 A4 voor school-ICT

Wat het is (gratis, zonder accounts, code van 7 tekens); één domein voor de live-modus (in te vullen bij deploy), alleen HTTPS op poort 443, WebSocket met als reserve gewone korte HTTPS-verzoeken; de gewone website staat op GitHub Pages; geen CDN, analytics, externe scripts of Google in de live-modus; Cloudflare Workers en Durable Objects met jurisdictie EU, Workers-logs en Logpush uit; de tabel uit 4.6 en de lijst uit DM1; "Wil uw school een verwerkersovereenkomst of meer uitleg over onze rol? Mail ons."; links naar netwerktest en toegankelijkheidsverklaring; "Open de live-modus op de computer aan het bord, niet in de browser van het digibord zelf"; contact.

### 6.5 Korte risicoafweging

| Nr | Risico | Maatregel | Rest |
|---|---|---|---|
| D1 | Herleidbaar op het bord bij weinig antwoorden | drempel 3, afronden op 10 procent, geen "wie koos dit", 80-procentregel | laag |
| D2 | De klas weet welk tweetal achter een naam zit | geen onderkant, alleen top 3 of klasdoel, namen blijven in het lokaal | laag |
| D3 | Tellingen uit een week met één klas | per ISO-week, minimaal 5 teams, export vanaf 5 lessen, geen datum, eerlijke zin in de tekst | zeer laag, juristvraag 10 |
| D4 | IP-adressen bij Cloudflare en GitHub | niets opslaan, logs uit, EU-opslag, eerlijk in de tekst | laag, juristvraag 1 |
| D5 | Technisch id buiten de EU | betekenisloze klascode, eerlijk in de tekst | zeer laag |
| D6 | Vrije tekst via een nieuwe functie | witte lijst met test (VE1) | laag |
| D7 | Leerling neemt docentbediening over | docentsleutel, herstelcode met pogingenlimiet (DO16) | laag |
| D8 | Iemand van buiten doet mee | slot, limieten, controletekens | laag |
| D9 | Tellingen voor een ander doel | doelbinding in de tekst, geen export buiten het team, geen toegang voor banken of verzekeraars | laag |
| D10 | Tekst en code lopen uit elkaar | DM1 en DM4 als test bij elke PR | laag |
| D11 | Wissen faalt | alarm als vangnet, test, steekproef op opslag | laag |

### 6.6 Juristvragen (poort vóór `OPENBAAR`)

Alleen deze vier zijn een poort; de overige vragen uit v2 (7.5) kunnen wachten.

1. Is een IP-adres dat Cloudflare en GitHub technisch verwerken een persoonsgegeven waardoor wij of zij een rol krijgen tegenover de school, en volstaat het hen te noemen zoals in 6.2?
2. Zijn teamnaam, klascode en voortgang tijdens de les pseudonieme gegevens (overweging 26 AVG) zolang de docent weet wie welk team is?
3. Moeten we scholen een verwerkersovereenkomst aanbieden, of volstaan de privacytekst en het aanbod "Mail ons"?
10. Zijn de weektellingen (ISO-week, les, variant, spelvorm, vraag; minimaal 5 teams per les) anonieme gegevens buiten de AVG, ook in een week met één klas?

Betaald of pro bono is een besluit van de projectleider (hoofdstuk 14).

### 6.7 Wat we niet beweren

Nergens: "AVG-proof", "volledig anoniem" voor de les zelf, "er wordt niets verwerkt", "we slaan geen persoonsgegevens op", "alles staat in de EU", "goedgekeurd door", of iets over leereffect. Wel: "De lesgegevens worden opgeslagen in de EU", "Na de les bewaren we alleen anonieme tellingen per week", "Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen".

## 7. Fasering en schatting

### 7.1 Uitgangspunten en poorten

- **Het pilotrapport van 26 februari gaat voor.** In februari bouwt de live-modus op lager tempo (circa 2 dagen per week).
- **Freeze 2 tot en met 9 januari:** alleen bouwen op de branch; niets mergen, niets deployen.
- **Vóór 26 februari:** geen merge van live-code naar main (4.8); deploys alleen vanaf de bouwbranch, met testsleutel, op het eigen domein of staging, na akkoord van de projectleider op de eerste deploy.
- **Na 26 februari:** PR's naar main met vlaggen uit en pilotpoort groen.
- **Poorten vóór `OPENBAAR`:** (1) capaciteitspoort gehaald; (2) volledige testles buiten de pilotscholen geslaagd en herstelronde af; (3) juristvragen 1, 2, 3 en 10 beantwoord en de tekst zo nodig aangepast; (4) akkoord van de projectleider op privacytekst, A4 en verklaring; (5) besluit over Workers Paid genomen (ja of bewust nee); (6) controlekamer zet `OPENBAAR` aan. Route 18 en Verzekerd blijven uit.

### 7.2 Fasen

| Fase | Inhoud | Oplevering en acceptatie | Dagen |
|---|---|---|---|
| F0 Fundament | bouwbranch, testbasis (node:test, Playwright, `wrangler dev`, Workers-testpool, bots tot 30 met profielen); CI met pilotpoort en padbewaker; **dag 1: proef met twee echte lessen in drie browsers** vanaf een lokale kopie op een eigen oorsprong: komen antwoord (vraag, keuze, poging, hint), kamer en einde door, en laden alle bestanden van die ene oorsprong? | ontbreekt een veld of laadt iets van elders: eerst herplannen (variant B of engine-haak na de pilot); pilotpoort faalt op een verboden diff; bots spelen lokaal | 2,5 |
| F1 Relay | klasobject met S1 tot en met S10, codes, docentsleutel en herstel, slot, limieten, dagplafond, terugval, wissen, pilotslot, witte lijst, capaciteitsmeting | 15 bots lokaal; terugval binnen 5 seconden bij geblokkeerde WebSocket; nul sleutels na wissen; docent herlaadt in minuut 12; capaciteitsgrenzen lokaal gehaald | 5,5 |
| F2 Wedstrijdkern | score, klasdoel en rustige stand, namen, statusbalk, herladen, bord met top 3 en "Bord leeg", nooit een onderkant, scoreregel, eindvolgorde, varianten, pauze, timer, eenvoudige klaarzetpagina | botsimulatie SP1 groen; bord binnen 2 seconden; geen rangnummer boven 3; **daarna staging-deploy, capaciteitspoort op Cloudflare, dunne proefles** | 6 |
| F3 Docentregie | klikbaar model aan drie docenten (vooraf), klaarzetten met eindtijd, heatmap, uitlichten met 80-procentregel, nabespreking lokaal, teambeheer licht, verwerken van de dunne proefles | klaarzetten binnen 60 seconden; drempels overal; geen optietekst of verdeling onder 80 procent; nabespreking werkt na wissen | 6 |
| F4 Zonder telefoon | laptoproute, eigen domein met lessenkopie, bordroute licht, offline en resultaatcodes, netwerktest | MUST-suite groen in drie browsers op laptopmaten; bordroute speelt na laden offline; codes kloppen | 4 |
| F5 Privacy, meten, toegankelijkheid, inhoud | tellingen licht, nooit-opslaan-test, geen externe verzoeken, privacypagina en A4, T-eisen, TO8, TO9, BO4, wedstrijdcheck en nabesprekingsbestanden voor drie lessen, docentuitleg | DM-tests groen; axe-core zonder ernstige fouten; claimcheck en B1-check groen; drie lessen door IF3 of vervangen | 6 |
| F6 Integratie | volledige matrix, chaos, belasting, bewaking, overstaptest Workers Paid | hoofdstuk 8 groen behalve mensentests; draaiboek 5.6 geoefend | 3,5 |
| F7 Live en testles | deploy met `OPENBAAR` uit; volledige testles buiten de pilotscholen; herstelronde van 2 dagen | testlescriteria in 9.3 gehaald; bevindingen verwerkt | 3 |
| **Totaal** | | | **36,5 (bandbreedte 31 tot 46)** |

De 0,5 dag boven de review komt van CI en pilotpoort: main heeft nog geen CI. Daarnaast is hooguit 15 dagen optie voor de eerste backlog-golf na de testles; niet vastgelegd.

### 7.3 Indicatieve kalender

| Periode | Bouw | Mensen en poorten |
|---|---|---|
| 14 tot en met 31 december | F0, F1 | projectleider: Cloudflare-account en token; geldbesluit domein |
| 2 tot en met 9 januari (freeze) | F2 op de branch | niets mergen of deployen |
| 10 tot en met 23 januari | staging-deploy en domein; capaciteitspoort; klikbaar model naar drie docenten; F3 begint (teambeheer, klaarzetten) | akkoord eerste deploy; Claude mailt docenten; datum dunne proefles |
| 26 januari tot en met 6 februari | dunne proefles; F3 (heatmap, uitlichten, nabespreking) op basis van wat we zagen | klas buiten de pilotscholen |
| 9 tot en met 26 februari | rapport gaat voor; F4 op lager tempo | geen merges |
| 27 februari tot en met 20 maart | F5, F6; PR's naar main met vlaggen uit | juristvragen; akkoord privacytekst |
| 23 maart tot en met 3 april | F7: deploy, volledige testles, herstelronde | testles buiten de pilotscholen |
| vanaf april | `OPENBAAR` na de poorten; eventueel backlog-golf | besluit Workers Paid |

Een indicatie, geen belofte. Komt Cloudflare-toegang pas eind januari, dan schuift de dunne proefles naar half februari en de volledige testles naar april. De Week van het geld in maart halen we waarschijnlijk niet openbaar.

### 7.4 Wat we schrappen als het uitloopt

In deze volgorde: (1) stemkaarten-pdf in IF2; (2) "Toon 10 seconden" bij de herstelcode (kopiëren blijft); (3) racestand op het bord pas in de eerste golf (klasdoel blijft); (4) derde les in de eerste release; (5) betrouwbaarheidstellers naar de eerste golf. Nooit schrappen: SP1, BO2, DO16, VE1, VE5, VE6, VE7, VE9, VE10, DM1 tot en met DM4, de T-eisen en de basis van IF1.

## 8. Tests

### 8.1 Unit- en eigenschapstests
Met `node:test` op de relaylogica, de tellingen en de clientlogica: klas maken, meedoen, slot, plafond, limieten, volgnummers en dubbele berichten; score, zorgscore, gedeelde plekken, klasdoel; heatmap met drempel, afronding en 80-procentregel; selectie voor de nabespreking; speeltijd uit eindtijd; timer uit starttijd en pauzes; harde stop; wissen en alarmen (10 minuten, 12 uur, 12 maanden); pilotslot op datum, sleutel en lessen; codes met controletekens; docentsleutel, herstel, rotatie en pogingenlimiet; dagplafond rond 00.00 UTC; tellingenbijdrage (week, drempel 5, schema). Eigenschappen: de drie scoretests van SP1; geen reeks berichten levert een rangnummer boven 3 of een naam buiten de top 3 op.

### 8.2 Slaaptests
Statische check op S1 (geen timers of wachtende beloftes in `relay/src/`). Evictietest: het klasobject wordt midden in de les weggegooid; de stand komt terug uit SQLite en bijlagen, teams spelen door, niets telt dubbel. Alarmen met tijdreizen. Een test dat de terugval geen verzoek langer dan 1 seconde openhoudt.

### 8.3 Multi-client e2e met bots
Playwright tegen `wrangler dev`, bots met profielen (zorgvuldig, gokker, traag, valt weg en komt terug, herlaadt). Scenario's: 5, 15 en 30 teams; klasdoel, race, rustige stand; elke variant; pauze, uitlichten, verlengen, harde stop, nabespreking; teambeheer; docent herlaadt in minuut 12; docent neemt over met herstelcode; leerling stuurt een docentopdracht; bordroute offline. Maten: 1366x768, 1280x800, 390x844, 1024x768, 1920x1080; Chromium, WebKit en Firefox. Controles: bord binnen 2 seconden (terugval 5); scores gelijk op apparaat, relay en bord; bij een gespiegeld scherm geen teamnaam buiten de top 3.

### 8.4 Netwerkchaos
Geblokkeerde WebSocket (terugval binnen 5 seconden); stille verbinding na 30 seconden afgekapt; vertraging van 0,5 tot 2 seconden en pakketverlies; relay herstart midden in de les; dubbele en verwisselde berichten; 30 clients die tegelijk herverbinden; gesimuleerde limietfout (resultaatcodes en vol-melding); dagplafond bereikt (lopende klassen spelen door); verkeerde klok op het apparaat. Verwachting: geen voortgangsverlies, geen dubbeltelling, kloppende codes en tellers.

### 8.5 Capaciteitspoort
Zie 5.5: staging, botklas en terugvalklas, verbruik per object uit de verbruiksanalyse van Cloudflare, grenzen uit VE9. Resultaat vastgelegd in de PR van F1 of F2.

### 8.6 Privacy, bij elke PR
Nooit-opslaan-test met logcontrole (DM1); geen externe hosts, ook geen Google (DM3); niets op het apparaat na het einde (LE4); tellingenschema en drempels (DM5); oefenklas schrijft niets; privacytekst tegenover code en `STATISCH_VIA` (DM4); pilotslot (VE7).

### 8.7 Toegankelijkheid
In CI: axe-core op elke schermstand; toetsenbordscript voor een hele les en een bordroute-les; 200 procent zoom en 320 pixels; minder beweging; kleurenblindfilters; contrast met fletsfilter; meting van aanwijsgebieden. Door mensen, in of rond de testles: steekproef met een schermlezer; het bord vanaf de achterste rij.

### 8.8 Pilotpoort
De CI-check uit 4.8 met eigen tests: een diff in `live/` vóór de datum faalt; een diff in een lesmap faalt; `LIVE_AAN: true` faalt; Route 18 met vlag faalt; een service worker in `live/` faalt; een gewijzigde les in de bundel faalt.

### 8.9 Overstaptest Workers Paid
E2e-suite met beide waarden van `PLAN`; draaiboekoefening op staging (5.6).

### 8.10 Echte netwerken
Netwerktest (DO2) vóór elke proefles op thuisnetwerk, mobiel netwerk, gastnetwerk en via school-ICT op het leerlingnetwerk van de proeflesschool. Uitslag per soort netwerk, zonder schoolnaam.

### 8.11 Wanneer is een PR af
Pilotpoort en padbewaker groen; unit- en e2e-tests groen in drie browsers; slaap- en privacytests groen; axe-core zonder ernstige fouten; claimcheck en B1-check op nieuwe teksten; privacypagina en verklaring nog waar; lesbestanden byte-identiek; vlaggen uit op main.

## 9. Docenten en proeflessen

### 9.1 Klikbaar model vóór F3 (0,5 dag)
Een klikbaar model van klaarzetten, bord (klasdoel, top 3, pauze) en nabespreking op staging, met nepdata, zonder relay. Claude mailt het naar drie docenten buiten de pilotscholen (vmbo, mbo, havo) met vier keuzevragen: zou u dit gebruiken; wat is overbodig; wat mist u; klasdoel of race als standaard. Geen gesprek nodig; wil een docent bellen, dan plant de projectleider dat.

### 9.2 Dunne proefles na F2
- **Wat**: relay, klasdoel, top 3, pauze, timer, scoreregel, eindvolgorde, met testsleutel, op het eigen domein (of staging). Eén les uit de eerste release.
- **Wie**: één docent met één klas buiten de pilotscholen. Claude mailt en stuurt een proefleskaart van een halve pagina; een datum waarbij een teamlid aanwezig is, bevestigt de projectleider.
- **Kijken naar** (zonder leerlinggegevens): tijd tot de QR; werkt de verbinding; gokgedrag; reactie op klasdoel en top 3; stilzittende snelle teams; leesbaarheid van het bord; gebruikt de docent de pauze.
- **Na**: vier keuzevragen aan de docent per mail. Bevindingen sturen F3 tot en met F5.

### 9.3 Volledige testles in F7
Eén docent en klas buiten de pilotscholen, route L, bordroute klaar als terugval. Acceptatie: geen storing die het spel stillegt op een echt schoolnetwerk; klaarzetten hooguit 2 minuten; nabespreking bereikt binnen de les; de docent wil het weer doen; geen leerlinggegevens verzameld; geen klacht over de ranglijst die de top 3 niet kan verklaren. Daarna 2 dagen herstel.

## 10. Risico's

| Nr | Risico | Kans | Gevolg | Maatregel |
|---|---|---|---|---|
| 1 | Lessen zenden niet alle gebeurtenissen uit, of laden niet vanaf het eigen domein | middel | hoog | proef op dag 1 van F0; variant B na 26 februari; engine-haak pas na de pilot |
| 2 | Realtime fouten met 30 apparaten maken de schatting te laag | middel | hoog | bandbreedte tot 46, snijvolgorde, dunne proefles vroeg |
| 3 | Een object slaapt niet en de daglimiet valt midden op een schooldag | laag na de poort | hoog | slaapregels in CI, capaciteitspoort, dagplafond, bewaking, Workers Paid voorgelegd |
| 4 | Netwerk blokkeert WebSocket of het domein | onbekend | hoog | terugval, netwerktest, eigen domein, ICT-A4, bordroute |
| 5 | Terugval vreet verzoeken op het gratis plan | middel | middel | korte verzoeken, plafond 60, melding bij 50 procent, Workers Paid |
| 6 | Gespiegeld scherm verklapt of wijst aan | hoog zonder maatregel | middel | 80-procentregel, herstelcode niet in beeld, geen namen buiten top 3 |
| 7 | Gokken blijft lonen bij ja-nee-vragen | middel | laag | zorgscore, test per vraag met echt aantal opties, gokrem in de backlog |
| 8 | Privacytekst en code lopen uit elkaar | middel | hoog | DM1 en DM4 bij elke PR |
| 9 | Live-code raakt de pilot | laag | hoog | eigen domein, geen merge vóór 26 februari, pilotpoort in CI, testsleutel |
| 10 | Cloudflare-toegang, domein of proeflesdatum komt laat | middel | middel | lokaal doorbouwen; proeflessen schuiven, kwaliteit niet |
| 11 | Inhoudsfout in de nabespreking groot op het bord | middel | hoog | bronnencheck en controledatum, IF3 als poort |
| 12 | Te veel opties maken klaarzetten traag | middel | middel | standaarden, "Ik val in", meting van 60 seconden, klikbaar model |
| 13 | Beheerlast na de bouw | middel | middel | eigenaar en kwartaalronde (hoofdstuk 13) |

## 11. Meten (drempels vastgelegd vóór de eerste data)

Alleen met tellingen en, later, docentvragen. Intern een percentage vanaf 5 lessen, naar buiten vanaf 20, altijd met periode en aantal. Nooit leerwinst, scholen, plaatsen of tijdstippen.

| Vraag | Maat | Signaal om bij te sturen |
|---|---|---|
| Komen lessen bij de nabespreking? | aandeel lessen dat die bereikt | onder 80 procent: speeltijd of les herzien |
| Halen teams het eind? | aandeel teams dat finisht, per les | onder 50 procent: les te lang voor de wedstrijd |
| Wordt er gegokt? | aandeel vragen met een derde poging of later | boven 20 procent: gokrem (SP10) uit de backlog |
| Werkt het technisch? | lessen met terugval of resultaatcodes | boven 10 procent: netwerkonderzoek |
| Welke stand kiezen docenten? | aandeel race, klasdoel, bordroute | geen doel; onder 10 procent race: racestand niet uitbreiden |
| Welke vragen moeten beter? | onder 50 procent goed in één keer over minstens 5 lessen | elk kwartaal een lijst voor de lesmakers |

## 12. Backlog met instapvoorwaarden

Gerangschikt. Niets hiervan is vastgelegd. Na de volledige testles kiest de controlekamer hooguit 15 dagen voor de eerste golf, in volgorde, alleen als de instapvoorwaarde waar is. Elke keuze die de verwerking verandert, past eerst de privacytekst aan.

### 12.1 Groep A: kandidaten voor de eerste golf

| Rang | Functie | Dagen | Instapvoorwaarde |
|---|---|---|---|
| 1 | SP10 Gokrem: na de tweede foute poging 10 seconden "Lees de vraag nog eens" | 0,5 | proefles of tellingen tonen meer dan 20 procent derde pogingen |
| 2 | DO13 Printbaar klasrapport, in de browser, zonder teamnamen | 1 | twee docenten vragen erom (model of proefles) |
| 3 | DM7 Drie docentvragen na de les, alleen keuzes, in de tellingen | 0,5 | drempels in 11 aangevuld; privacytekst aangepast |
| 4 | DO11 Klashint door de docent | 1 | in de proeflessen wil de docent ingrijpen bij een struikelvraag |
| 5 | DO12 Proefrit met 10 nepteams | 0,5 | docenten zeggen vooraf te willen zien wat het bord doet |
| 6 | DO4 Vastzit-signaal, alleen als telling per kamer | 0,5 | docenten missen het in de proeflessen |
| 7 | LE6 Afsluitkaart met drie tips en keuzevragen | 0,5 | privacytekst aangepast |
| 8 | SP3 Rollen in het tweetal ("Wissel!") | 0,5 | in de proefles kijkt in veel tweetallen één leerling alleen mee |
| 9 | SP6 Bonuskaarten na de finish, alleen voor het klasdoel | 1,5 plus inhoud | snelle teams zitten in de proefles langer dan 5 minuten stil |
| 10 | DO14 Kamer samen terugspelen | 1,5 | docenten vragen om een langere nabespreking |
| 11 | BO8 Korte viering bij finish en klasdoel | 0,5 | docenten vinden het bord te kaal |
| 12 | BO7 Geluid, standaard uit | 1 | docenten vragen erom |
| 13 | Overzetten naar een ander apparaat (uit DO9) | 0,5 | lege batterijen of crashes in de proeflessen |
| 14 | LE5 Teamnaam kiezen uit drie | 0,5 | leerlingen klagen over hun naam |
| 15 | SP5 Eervolle vermeldingen ("Foutloze kamer", "Meeste goed in één keer"), nooit voor de top 3 | 0,75 | racestand wordt veel gekozen en teams buiten de top 3 haken af |

### 12.2 Groep B: later, op aanvraag

| Rang | Functie | Dagen | Instapvoorwaarde |
|---|---|---|---|
| 16 | DM8 Kwartaaloverzicht voor lesmakers | 0,5 | minstens 20 lessen in de tellingen |
| 17 | TO10 Stand "makkelijker lezen" | 1,5 | platformchat bevestigt dat het binnen "lessen byte-identiek" valt |
| 18 | IF6 Docentkaarten per kamer | 2 plus bronnencheck | nabespreking wordt veel gebruikt en docenten vragen meer |
| 19 | TO11 Voorlezen | 2 | vraag van docenten of scholen; eerst uitleg ingebouwde voorleesfunctie |
| 20 | IF13 Lokale hulp in de nabespreking | 1,5 | data van 18 Hulp wordt onderhouden |
| 21 | IF14 Hintregels in nieuwe lessen [engine] | 1 | lesfabriek voor 2027/28 |
| 22 | Samenvoegen van `live/core/` en `platform/core/` | 1 | na 26 februari en na de testles |

### 12.3 Groep C: de review adviseerde schrappen; alleen met nieuw besluit

SP7 eindbaas en IF7 vragenbank (alleen met budget voor bronnencheck en een vraag van docenten), IF5 papieren race, SP9 zekerheidsinzet, TO12 woordhulp, TO13 andere talen, IF10 klas tegen klas, IF11 schoolweek optellen, IF12 ouderavond, BO10 kaartweergave, DO15 telefoon als afstandsbediening, SP8 reeksen, IF8 themaweken, BO9 openingsscène, SP4 klaskluis, IF9 trainingsmodus, voortgangsbanden per kamer op het bord, namen bij het vastzit-signaal. Instapvoorwaarde voor elk: minstens drie docenten vragen erom na het openbaar gaan, en het past binnen de principes in hoofdstuk 2. De WONT-lijst uit v2 (hoofdstuk 5) blijft geldig.

## 13. Beheer na de bouw

Eigenaar: Claude, met de projectleider als eindverantwoordelijke tot de stichting dat overneemt. Elk kwartaal een onderhoudsronde van circa 0,5 dag: afhankelijkheden en browsers, wijzigingen en prijzen bij Cloudflare, privacytekst nog waar, exporttest van de tellingen, meetnotitie (hoofdstuk 11). Bij een storing: noodknop, melding op de startpagina, resultaatcodes. Voor fondsen: beheerlast circa 2 dagen per jaar plus de kosten in hoofdstuk 14.

## 14. Besluiten van de projectleider

| Nr | Besluit | Waarom nu | Nodig vóór | Voorstel |
|---|---|---|---|---|
| 1 | Cloudflare-account (nieuw, op het projectadres, later naar de stichting) en een API-token met alleen Workers-, Durable Objects- en leesrechten op verbruik | staging en capaciteitspoort | uiterlijk 23 december, anders 10 januari | nieuw account, beperkt token |
| 2 | Geld: eigen kort domein, circa 10 tot 15 euro per jaar, met de naamservers bij Cloudflare | korte link, één domein voor ICT, pilot gescheiden | 10 januari | ja, een neutrale korte naam |
| 3 | Geld: Workers Paid, circa 5 dollar per maand | geen harde daglimiet die alle klassen tegelijk stillegt | besluit vóór `OPENBAAR` | ja, vanaf de maand waarin `OPENBAAR` aangaat; eerder bij een aanleiding uit 5.6 |
| 4 | Geld of netwerk: jurist voor vragen 1, 2, 3 en 10 | poort vóór `OPENBAAR` | half maart | betaald of pro bono, alleen deze vier |
| 5 | Akkoord op de eerste deploy (staging en testsleutel) en later productie met `OPENBAAR` uit | gebruikt het account van de projectleider | 10 januari en eind maart | ja |
| 6 | Akkoord op privacytekst (6.2), A4 en toegankelijkheidsverklaring | poort vóór `OPENBAAR` | half maart | tekst uit 6.2 |
| 7 | Afspraken voor de dunne proefles en de volledige testles, en of een teamlid meekijkt | vraagt mensen en data | januari en maart | Claude mailt docenten en bereidt alles voor; datums met een teamlid bevestigt de projectleider |
| 8 | Bevestigen dat het pilotrapport in februari voorgaat | planning | nu | ja (al zo gepland; overrulen kan) |

## 15. Overige open punten

| Nr | Punt | Wie | Nodig vóór |
|---|---|---|---|
| 1 | Controle van de teamnamenlijst door een echte docent | Claude mailt | dunne proefles |
| 2 | Steekproef met een schermlezer en het bord vanaf de achterste rij | een mens | testles |
| 3 | Data van de Week van het geld 2027 controleren | Claude, met bron | maart |
| 4 | Contactadres op de privacypagina | controlekamer | `OPENBAAR` |
| 5 | Factor van het klasdoel (start 0,6) bijstellen | controlekamer, na de proeflessen | `OPENBAAR` |
| 6 | Rate-limitregel en statische bestanden op het gratis plan controleren | Claude | staging |

## Bronnen

- REVIEW-fable.md (review van 12 december 2026)
- PLAN-v2.md en de onderzoekslanen R1 tot en met R4 van 12 december 2026
- Prijspagina Durable Objects van Cloudflare (developers.cloudflare.com/durable-objects/platform/pricing), opgeslagen kopie gelezen 11 december 2026: limieten gratis en betaald, telling van WebSocket-berichten, geen duur voor objecten die mogen slapen, reset om 00.00 UTC
- Prijspagina Workers van Cloudflare (developers.cloudflare.com/workers/platform/pricing), opgeslagen kopie gelezen 11 december 2026: 100.000 verzoeken per dag gratis, 10 milliseconden CPU, minimaal 5 dollar per maand voor Paid, statische bestanden gratis en onbeperkt
- Repo Escape 18 op main (12 december 2026): root-`config.js` (shell alleen op dezelfde oorsprong), `.nojekyll`, `platform/` met eigen service worker, geen CI-workflows
- Het rekenwerk in 5.2 tot en met 5.6 is eigen werk en wordt in de capaciteitspoort gemeten.
