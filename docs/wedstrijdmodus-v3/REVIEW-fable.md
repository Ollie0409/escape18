# Review PLAN-v2 wedstrijdmodus (examinator, 12 december 2026)

Gelezen: CONTEXT.md, PLAN-v2.md volledig, SAMENVATTING.md, R2 ontwerpregels, R3 en R4 op punten. Eén externe controle: de prijspagina van Cloudflare Durable Objects (opgeslagen kopie van 11 december 2026).

## Oordeel

Niet bouwen in deze vorm. De kern is goed gekozen (regie, heatmap, uitlichten, nabespreking, klasdoel, geen vrije tekst), maar het plan legt 99 dagen vast voordat één echte klas een wedstrijdles heeft gespeeld, en "tien keer zo groot" is een doel in aantallen functies, geen behoefte van docenten. Er zitten vijf inhoudelijke fouten in die vóór de bouw weg moeten: (1) de score beloont in de praktijk wel snelheid en gokken, (2) de racebanen tonen wel een laatste team, (3) de capaciteitsberekening is verkeerd gemodelleerd en de terugval via long polling maakt het probleem zelf, (4) de privacytekst zegt dingen die niet kloppen (GitHub ontbreekt, "opgeteld over alle klassen" is op een dag met één klas onwaar, "alles in de EU" spreekt 6.11 tegen), (5) de docent heeft geen sleutel en geen herstel na herladen. Advies: nu alleen een kleinere MUST vastleggen (circa 36 dagen inclusief buffer), SHOULD en COULD pas beslissen na de testles, en de testles naar voren halen.

## Moet anders

1. **Score beloont snelheid en gokken (SP1, P2, BO5, 13.14).** Kamer 50 en finish 100 zijn bij een harde stop na 30 minuten gewoon snelheidspunten. Rekenvoorbeeld met 5 kamers van 4 vragen: een gokkend team dat finisht haalt 20 x 15 + 250 + 100 = 650, een zorgvuldig team dat 3 kamers haalt 12 x 30 + 150 = 510. Daarnaast kost gokken evenveel als een hint (15) en zijn verdere fouten gratis; dat botst met R2 regel 10. De eigenschapstest ("gokken levert minder op dan één keer goed") is te zwak. Fix: ranglijst alleen op vraagpunten; kamers en finish tellen voor het klasdoel. Derde poging of later 0 punten. Acceptatietest: in de botsimulatie eindigt profiel "zorgvuldig, traag" boven profiel "gokker, snel". Lukt dat niet binnen de vaste puntentelling uit CONTEXT, dan de zin "Snel zijn telt alleen bij gelijke stand" schrappen, want die is dan onwaar.

2. **Racebanen tonen wel een onderkant (BO1, BO2, P3).** Een baan per team met open kamers is een volledige ranglijst in een andere vorm; alfabetische volgorde verbergt de kortste baan niet. De grens "boven 15 teams alleen top 3" helpt niet: een klas van 30 is precies 15 teams. Botst met R2 regel 6. Fix: standaardbord is klasdoelbalk plus top 3. Banen per team alleen als bewuste keuze van de docent, standaard uit. Scheelt ook bouwtijd in F2.

3. **Standaard spelvorm ontbreekt (DO1, SP2).** R4 noemt klas tegen de klok de veilige standaard voor vmbo, mbo en invallers; het plan maakt het alleen standaard bij "Ik val in". Fix: klasdoel is de standaard voor iedereen, race is één klik. Het onderzoek voor de race is zwak tot gemengd, de schade bij een minderheid is het best onderbouwde punt.

4. **Lesduur klopt niet (DO8, IF3, P15).** IF3 laat lessen toe waarvan een botrun 30 tot 35 minuten duurt, de timer stopt standaard op 30. Dan finisht de meerderheid niet (R2 regel 21). En 30 minuten spelen plus start plus 5 tot 10 minuten nabespreking past niet in 40 of 45 minuten. Fix: wedstrijdvlag alleen als het mediane botteam binnen 25 minuten finisht; DO1 vraagt "Hoe laat eindigt de les?" en rekent de speeltijd terug (eindtijd min 8 minuten); standaard 25.

5. **Capaciteit verkeerd gemodelleerd (6.10, VE5, 6.3, 6.11, risico 3, 13.7).** Het gaat om duur (GB-s wandkloktijd), niet om CPU. Volgens de prijspagina wordt een object dat mag slapen niet voor duur aangeslagen, ook niet vóór het echt slaapt. De 300 GB-s per klas geldt dus alleen als het ontwerp slapen verhindert, en dat doet het plan op drie plekken: (a) long polling houdt een verzoek 25 seconden open en een open verzoek houdt het object actief, (b) "hooguit één bijwerking per seconde" en de timer nodigen uit tot setInterval in het object, (c) "tijden binnen de les in het geheugen van het klasobject" gaan verloren bij slapen, dus óf het vastzit-signaal breekt óf het object slaapt nooit. Verder: de limiet geldt voor het hele account, reset om 01.00 uur Nederlandse tijd, en bij overschrijding falen alle klassen tegelijk, midden op de schooldag. Fix in drie delen:
   - Ontwerpregels in F1: geen setTimeout of setInterval in het object; timer op de client met een starttijdstip van de server; alle toestand in SQLite of in de WebSocket-bijlage; bijwerkingen sturen bij een gebeurtenis, niet op een tik; teams bundelen tot één bericht per 5 seconden.
   - Terugval zonder open verzoeken: teams sturen gebundelde gebeurtenissen met een gewone POST en krijgen pauze, einde en klasdoel in het antwoord terug (elke 10 seconden); alleen het docentapparaat pollt elke 2 tot 3 seconden. Eis "bord binnen 2 seconden" wordt in de terugval 5 seconden. Dit is eenvoudiger dan VE5 nu.
   - Harde poort in F1: gemeten GB-s en verzoeken per botklas van 15 teams, doel hooguit 30 GB-s via WebSocket. En het geldbesluit nu nemen in plaats van "na meting in F7": Workers Paid (circa 5 dollar per maand) vanaf de maand dat `OPENBAAR` aangaat. Dat is de goedkoopste robuuste oplossing: 400.000 GB-s per maand inbegrepen, daarna 12,50 dollar per miljoen GB-s, dus zelfs een slecht geval van 307 GB-s kost minder dan een halve cent per klas, en de harde foutgrens verdwijnt. Eén testles in F7 zegt niets over een piekdag.

6. **Docent heeft geen sleutel en geen herstel (6.2, 6.3, DO1, LE4).** Nergens staat hoe de relay weet wie de docent is. Zonder docentsleutel kan elke leerling met de klascode een `opdracht` sturen. En als de browser aan het bord herlaadt of vastloopt, is de regie weg. Fix: docentsleutel bij `POST /api/klas`, in sessionStorage, vereist voor elk docentbericht; herstelcode die één keer in beeld komt; e2e-test "docent herlaadt in minuut 12".

7. **Klassen aanmaken is onbeperkt (VE3, `POST /api/klas`).** Limieten staan "per klascode, niet per IP". Een script dat klassen aanmaakt, maakt de daglimiet op en legt alle lessen plat. Fix: een rate-limitregel van Cloudflare zelf op dit pad (werkt op IP aan de rand, wij slaan niets op; wel noemen in 7.2), een dagplafond op nieuwe klassen dat de noodknop automatisch omzet, en een dagelijkse controle van verbruik met een melding aan het team bij 50 procent. Nu is er geen enkele bewaking, want logs en foutmeldingen staan uit (W18).

8. **Privacytekst zegt dingen die niet kloppen (7.2, 7.6, 6.11).**
   - "Wij gebruiken geen andere diensten" terwijl de pagina's op GitHub Pages staan (Amerikaans, kan verzoeken met IP loggen, staat wel in 6.11). Fix: GitHub noemen onder "Wat we niet zelf in de hand hebben", of beter: `platform/` als statische bestanden vanaf dezelfde Worker en hetzelfde domein serveren. Dan is er één verwerker en één domein voor ICT.
   - "Alles staat in de EU bij Cloudflare" (7.6) spreekt 6.11 en 7.2 tegen. Fix: "De lesgegevens worden opgeslagen in de EU."
   - "Opgeteld over alle klassen" is onwaar op een dag waarop één klas een les speelt; dan is de rij de uitslag van die ene klas, twaalf maanden bewaard, en het team weet vaak welke school die dag speelde. Fix: zie punt 9, en de zin wordt "opgeteld per week over alle klassen die de les speelden. In een rustige week kan dat één klas zijn."
   - "We slaan geen persoonsgegevens op" en "daarom geen verwerkersovereenkomst" (7.3) lopen vooruit op juristvraag 2 en 3. Een teamnaam plus antwoorden van een tweetal dat de docent kent, is tijdens de les waarschijnlijk pseudoniem, en het staat tot 12 uur in SQLite. Fix: "Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen." In de A4: "Wil uw school een verwerkersovereenkomst? Mail ons." Juristvragen 1, 2, 3 en 10 zijn een poort vóór `OPENBAAR`, geen "liefst".

9. **Tellingen zijn te fijn (DM5, 6.5, D3, 13.10).** Sleutel per dag plus teamband plus duurblok plus spelvorm maakt één les herkenbaar. Fix: per ISO-week in plaats van per dag (grover dan een datum, dus binnen besluit a); teambanden en duurblokken schrappen; drempel 5 teams per klas in plaats van 3; export toont alleen cellen met minstens 5 lessen. DM1 controleert ook dat `wrangler.toml` logs uit heeft en dat nergens een `console.log` met berichtinhoud staat. Let op bij DM7 later: antwoorden van één docent in een week met één les zijn gegevens over een persoon.

10. **"Na de les" wist de nabespreking (DM2, BO6, DO7, DO13).** Wissen 10 minuten na het einde van het spel valt midden in de nabespreking van 5 tot 10 minuten en vóór het klasrapport. Fix: bij het einde gaat de eindstand één keer naar het docentapparaat; nabespreking en rapport draaien daarna lokaal; de klok van 10 minuten mag blijven.

11. **Uitlichten tijdens het spel verklapt antwoorden (DO6).** De verdeling per optie op het bord, terwijl teams die vraag nog moeten maken, geeft 30 punten cadeau. Fix: tijdens het spel alleen uitlichten als minstens 80 procent van de teams de vraag voorbij is, of zonder verdeling en zonder goed antwoord; volledig in de nabespreking.

12. **Bordmodus is in de klas niet uitvoerbaar zoals beschreven (IF2, 6.8).** Per vraag stemkaarten tellen en per letter intikken, 20 tot 40 keer in 30 minuten, doet geen docent. "Volledig zonder netwerk zodra de pagina één keer geladen is" hangt aan een service worker die op schoolcomputers met gewiste profielen of gastmodus niet blijft staan. Fix: MUST is de lichte vorm: de klas speelt samen op het bord, de docent klikt het klasantwoord, tellen is optioneel en alleen bij uitlichten; heatmap op goed of fout in één keer. Tekst: "werkt zonder leerlingapparaten; het bord heeft bij de start internet nodig." Noem het een noodroute, geen volwaardige spelvorm.

13. **De laptoproute mist een korte link (IF1, LE1, VE8, 13.4).** Op een laptop zonder camera moet een team eerst een webadres typen. Een lang GitHub- of workers.dev-adres kost minuten en is juist wat filters blokkeren. Fix: VE8 (eigen kort domein, 10 tot 15 euro per jaar) wordt MUST en het geldbesluit valt nu, niet "bij blokkade".

14. **Pilot is niet dicht (VE7, 9.5, 9.6, 10.8, 6.1).** (a) PR1 tot PR3 gaan in januari naar main terwijl de pilot op dezelfde site loopt; een service worker of shellwijziging op die oorsprong kan gemeten lessen raken. Fix: tot het einde van de pilotmeting geen service worker en geen shellcode die vanaf pilot-URL's laadt, met een test daarop; of mergen pas na de laatste pilotles. (b) "Buiten de pilotklassen" moet "buiten de pilotscholen" zijn; collega's en leerlingen praten. (c) Bouwen in januari en februari concurreert met het rapport van 26 februari; zeg welke gaat voor.

15. **Aanname over lesgebeurtenissen is niet getoetst (6.2 stap 3, F0).** Het hele plan hangt aan gebeurtenissen die de bestaande, byte-identieke lessen vanuit een iframe uitzenden (antwoord, eerste poging, hint, kamer). Fix: dag 1 van F0 is een proef met twee echte lessen in drie browsers. Ontbreekt een veld, dan eerst herplannen.

16. **Schatting en volgorde (9.2, 9.7, 11.1).** Functies van 0,25 dag met tests in drie browsers en vijf schermmaten zijn te krap; F6 (2 dagen integratie voor 48 functies) en F7 (0,5 dag voor deploy plus testles) hebben geen ruimte voor herstel na de testles. Het inhoudswerk voor de nabespreking (begrip, uitlegzin en bespreekvraag per vraag, met feitencheck) zit verstopt in IF3 voor 1 dag en heeft geen aantal lessen. Fix: zie de herziene lijst; eerste release met twee of drie met naam genoemde lessen; 3 dagen herstel na de testles; een dunne versie (relay, klasdoel, top 3, pauze, timer) na F2 al in een echte klas buiten de pilotscholen, met testsleutel, zodat F3 tot F5 op waarneming rusten.

17. **Geen docent gevraagd (2.2, 13).** Alle docentbehoeften zijn afgeleid uit bureauonderzoek. Fix: vóór F3 een klikbaar model van klaarzetten, bord en nabespreking aan twee of drie docenten buiten de pilotscholen (vmbo, mbo, havo) laten zien. Kost een halve dag en voorkomt dagen aan regie die niemand gebruikt.

## Zou beter zijn

- DO4 vastzit-signaal: met gespiegeld scherm ziet de docent alleen "2 teams in kamer 3" en weet niet welke. Alleen als telling bouwen (staat al in 9.8) of naar SHOULD.
- BO3 rustige modus is klasdoel plus ranglijst uit; samenvoegen met SP2 in plaats van een eigen functie.
- SP5 "Grootste stijger" laat zien wie laag stond; schrappen.
- TO1 tot TO7 zijn ontwerpeisen voor onderdelen die toch gebouwd worden, geen losse functies met eigen dagen. De lessen zelf zijn niet toegankelijk getoetst, dus een AA-verklaring voor alleen de laag eromheen is weinig waard; zeg dat bovenaan in TO9.
- Oneven klassen, drietallen, laatkomers en een afwezige partner staan nergens; één alinea in DO10.
- Digiborden met een ingebouwde, oude browser: BroadcastChannel en service worker testen of in DO10 zeggen "gebruik de computer, niet de browser van het bord".
- Wie onderhoudt dit na de bouw? Een funder wil een regel over beheerlast en eigenaar per kwartaal.
- 13.5: jurist alleen voor vragen 1, 2, 3 en 10; de rest kan wachten.
- Meten (hoofdstuk 12): leg de drempels vast vóór de eerste data, anders lijkt het sturen achteraf.

## Schrappen of uitstellen

- **Schrappen uit dit plan:** SP7 eindbaas en IF7 vragenbank (samen 6 dagen plus inhoud plus betaalde feitencheck, geen vraag van een docent), IF5 papieren race (codes, printkits, docent als flessenhals), SP9, TO12, TO13, IF10, IF11, IF12, BO10, DO15, SP8, IF8 themalaag, BO9, SP4, IF9.
- **Uitstellen tot na de testles, dan per stuk beslissen:** DO11, DO13, DO14, SP3, SP6, SP10 (goedkoop en mogelijk nodig na punt 1), LE5, LE6, DM7, DM8, BO7, BO8, TO10, TO11, IF6, IF13, IF14, overzetten uit DO9, namen in DO4.
- **Uit MUST halen:** DM6 als eigen functie (drie tellers meenemen in DM5), overzetcode in DO9, telpaneel gekoppeld aan heatmap in IF2, banen per team als standaard in BO1.
- Niet 99 dagen vastleggen. Leg circa 36 vast en houd hooguit 15 dagen als optie voor de eerste golf na de testles.

## Herziene MUST-lijst en schatting

Behouden (aangepast waar hierboven genoemd): SP1, SP2 (met rustige stand), DO1, DO2, DO3, DO5, DO6, DO7, DO8, DO9 (alleen verwijderen, toelaten, hernoemen), DO10, BO1 (klasdoel plus top 3), BO2, BO4, BO5, BO6, LE1 tot LE4, TO1 tot TO7 als eisen, TO8 basis, TO9, IF1, IF2 licht, IF3, IF4, VE1 tot VE7, VE8 (nieuw in MUST), DM1 tot DM4, DM5 licht (week, drie betrouwbaarheidstellers erin).

Nieuw in MUST: docentsleutel en herstel; plafond en bewaking op klassen aanmaken en verbruik; proef met lesgebeurtenissen in F0; capaciteitspoort in F1; herstelronde na de testles.

| Fase | Inhoud | Dagen |
|---|---|---|
| F0 | fundament, testbasis, proef lesgebeurtenissen | 2 |
| F1 | relay, docentsleutel, slot, limieten, eenvoudige terugval, wissen, pilotslot, capaciteitspoort | 5,5 |
| F2 | score, namen, statusbalk, klasdoel, top 3, eindvolgorde, varianten; daarna dunne proefles | 5,5 |
| F3 | klaarzetten, pauze, timer, heatmap, uitlichten, nabespreking, teambeheer licht | 6,5 |
| F4 | laptoproute, eigen domein, bordmodus licht, offline en resultaatcodes, netwerktest | 4 |
| F5 | tellingen licht, privacypagina en A4, toegankelijkheid, wedstrijdcheck en begrippen voor 2 tot 3 lessen, docentuitleg | 6 |
| F6 | integratie, chaos, belasting | 3,5 |
| F7 | deploy, testles, herstelronde | 3 |
| **Totaal MUST** | | **36 (bandbreedte 31 tot 46)** |

Het totaal is ongeveer gelijk aan het plan, maar met minder functies en met de buffer en de herstelronde die het plan mist. Vaste kosten: circa 5 dollar per maand Workers Paid vanaf openbaar, 10 tot 15 euro per jaar domein, jurist voor vier vragen.
