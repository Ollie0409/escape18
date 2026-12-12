# Samenvatting wedstrijdmodus v3

Escape 18, 12 december 2026. Samenvatting van PLAN-v3.md, het plan na de strenge review van PLAN-v2. Er is nog niets gebouwd.

## Wat er besloten is

De controlekamer nam alle 17 punten onder "Moet anders" uit de review over. Vastgelegd wordt alleen de kleinere MUST-lijst van de review: **36,5 Claude Code-dagen** (bandbreedte 31 tot 46). Dat is 0,5 dag meer dan de review, omdat main nog geen CI heeft. De rest staat in een gerangschikte backlog met instapvoorwaarden; na de testles kiezen we daar hooguit 15 dagen uit.

## Wat de live-modus doet

Tweetallen spelen dezelfde escape-les tegelijk. Het bord toont standaard één klasdoel; met één klik komt er een top 3 bij. De docent pauzeert, ziet in een heatmap welke vraag de klas mist, licht een vraag uit en sluit af met een nabespreking van drie begrippen. Eén laptop of Chromebook per team volstaat; zonder leerlingapparaten is er een noodroute op het bord.

## De belangrijkste veranderingen

1. **Score zonder snelheid en zonder gokvoordeel.** Goed in één keer is 30 punten. Een hint of een foute poging kost 15. Vanaf de derde poging 0. De plek in de top 3 gaat op de zorgscore: het gemiddelde per afgeronde vraag. Een even zorgvuldig maar sneller team heeft dus geen voordeel. Kamers en finish tellen alleen voor het klasdoel. Tijd is geen tiebreak; bij gelijke stand delen teams de plek. Een botsimulatie toetst dat een zorgvuldig, traag team boven een snelle gokker eindigt.
2. **Nooit een onderkant.** Geen racebanen en geen volledige ranglijst, nergens, ook niet voor de docent. Alleen klasdoel, of klasdoel plus top 3. "Bord leeg" verbergt alles met één klik.
3. **Klasdoel is de standaard** voor iedereen. Race is één klik.
4. **Speeltijd past in de les.** De docent geeft de eindtijd van de les; de speeltijd is die tijd min 8 minuten voor de nabespreking, standaard 25. Een les krijgt alleen de wedstrijdvlag als het mediane botteam binnen 25 minuten finisht.
5. **Docentsleutel en herstelcode.** Elk docentbericht vraagt een sleutel; herladen kost de regie niet. Is het tabblad weg, dan neemt de docent over met een herstelcode die niet vanzelf op het bord verschijnt.
6. **Niets verklappen.** Verdeling per optie en foute opties pas tonen als 80 procent van de teams de vraag voorbij is.
7. **Nabespreking los van het wissen.** De eindstand gaat één keer naar het docentapparaat; de nabespreking draait daar lokaal door.
8. **Eén eigen kort domein op Cloudflare** voor de hele live-modus, ook de lessen (byte-identieke kopie), want de lessen herkennen de shell alleen op dezelfde oorsprong. Dat geeft een korte link, één domein voor ICT en een ongewijzigde pilotsite.

## Techniek: slaapveilig op het gratis plan

Een Durable Object dat mag slapen kost geen duur. Daarom: geen long polling, geen timers in het object, timers op de client, alarmen voor stop en wissen, alle toestand in SQLite of de WebSocket-bijlage, berichten alleen bij een gebeurtenis en gebundeld.

Per klas van 15 teams: circa 85 verzoeken, 6 GB-s en 340 geschreven rijen. Op het gratis plan passen dan circa 290 klassen per dag; met een kwart van de klassen in de terugval circa 100. Daarom een dagplafond van 60 nieuwe klassen dat de noodknop zelf omzet, een rate-limitregel en een melding bij 50 en 80 procent van een daglimiet. Een capaciteitspoort aan het eind van F1 meet het echte verbruik; zonder geslaagde meting bouwen we niet verder.

De overstap naar **Workers Paid** (circa 5 dollar per maand) staat als getest draaiboek klaar. Het haalt de daglimiet weg die anders alle klassen tegelijk stillegt; zelfs bij 600 klassen per schooldag circa 7,50 dollar per maand. Alleen de projectleider keurt de overstap goed.

## Privacy

De nieuwe privacytekst noemt elke dienst. Cloudflare levert de live-modus en bewaart de lesgegevens tijdens de les, opgeslagen in de EU. GitHub host de gewone website; leerlingen die met QR-code of korte link meedoen, komen er niet. Google doet in de live-modus niet mee. Na de les blijven alleen anonieme tellingen per les, per vraag en per kalenderweek, zonder klascode, teamnaam, school, plaats, dag of tijdstip. Ze komen van alle live-lessen behalve lessen waarin de docent het tellen uitzette (standaard aan), lessen met minder dan 5 teams en oefenlessen. De tekst zegt eerlijk dat een telling in een rustige week uit één klas kan komen. Bewaartermijn 12 maanden. Nieuw: "Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen." Vier juristvragen zijn een poort vóór openbaar.

## Pilot blijft dicht

Geen merge van live-code naar main vóór 26 februari 2027, want GitHub Pages publiceert alles op main. Proeflessen draaien vanaf de bouwbranch, met testsleutel, op het eigen domein, buiten de pilotscholen. Een CI-check (pilotpoort) faalt bij live-code naar main vóór die datum, bij wijzigingen in lessen of `platform/`, bij vlaggen die standaard aan staan, bij Route 18 of Verzekerd met wedstrijdvlag en bij een service worker. In februari gaat het pilotrapport voor.

## Planning

F0 fundament en pilotpoort (2,5), F1 relay (5,5), F2 wedstrijdkern (6), F3 docentregie (6), F4 laptop, domein en bordroute (4), F5 privacy, tellingen, toegankelijkheid en inhoud (6), F6 integratie (3,5), F7 testles en herstel (3). F0 tot en met F2 vóór half januari; klikbaar model naar drie docenten vóór F3; dunne proefles eind januari; merges na 26 februari; volledige testles eind maart; openbaar op zijn vroegst in april 2027. Eerste lessen: Je eerste maandbudget, Je eerste bijbaan (met mbo-variant) en Je eerste maand als 18-jarige (met vmbo-variant), met Kopen onder druk als reserve.

## Wat de projectleider moet beslissen

1. Cloudflare-account en een beperkt token, liefst vóór 23 december.
2. Eigen kort domein, circa 10 tot 15 euro per jaar, vóór 10 januari.
3. Workers Paid, circa 5 dollar per maand; voorstel: vanaf de maand van openbaar.
4. Jurist (betaald of pro bono) voor vier vragen, vóór half maart.
5. Akkoord op de eerste deploy en later op privacytekst, A4 en toegankelijkheidsverklaring.
6. Afspraken voor de proeflessen waarbij een teamlid aanwezig is.
