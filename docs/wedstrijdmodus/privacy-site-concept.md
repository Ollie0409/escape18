<!-- CONCEPT, wacht op akkoord van Olivier. Niet in de privacy.html van de site zetten voor zijn akkoord, voor de juristvragen en voor de live-modus online staat. -->

# Concept: blok over de live-modus voor de privacypagina van de site

**Concept, wacht op akkoord van Olivier.** Dit is een voorstel voor een blok op de privacypagina van de gewone site (`privacy.html` in de root, op GitHub Pages). Die pagina is niet aangeraakt. De volledige tekst voor scholen staat in de live-modus zelf: `live/docs/privacy.html` (PLAN v3 6.2, variant A). Dit blok vat die samen en verwijst ernaar. Beide teksten gaan pas online na het akkoord van Olivier en nadat een jurist de vier vragen onderaan heeft beantwoord (PLAN v3 6.6, poort vóór openbaar gebruik).

Plek: een nieuw blok "Live-modus" na het blok over het docentendashboard. Schrijfwijze zoals de rest van die pagina.

Feiten komen uit de code op branch `claude/wedstrijdmodus` (relay/src/worker.js, room.js, tellingen.js, beheer.js, wrangler.toml, live/core/relay-core.js) en worden getest in relay/test/f5.test.mjs en relay/test/tellingen.test.mjs.

---

## Nederlands

### Live-modus

In de live-modus spelen teams van leerlingen tegelijk dezelfde escape-les, met een klasdoel op het bord. Leerlingen maken geen account en typen geen naam. Tijdens de les bewaren we zo weinig mogelijk, opgeslagen in de EU. Na de les bewaren we alleen anonieme tellingen per week. Al het andere wissen we.

**Welke bedrijven doen mee?**

- **Cloudflare** (een Amerikaans bedrijf). Cloudflare levert de pagina's van de live-modus en de lessen die u in de live-modus speelt. Cloudflare regelt ook de verbinding tussen de apparaten en bewaart de lesgegevens tijdens de les. Cloudflare doet dat voor ons. De lesgegevens en de tellingen worden opgeslagen in de EU.
- **GitHub** (een Amerikaans bedrijf). GitHub host deze gewone website van Escape 18. Opent u de live-modus via deze website, dan laadt uw browser eerst een pagina van GitHub. Leerlingen die meedoen met de QR-code of de korte link, komen niet bij GitHub.
- **Google** doet in de live-modus niet mee. Bij de gewone lessen kan een docent kiezen of de antwoorden zonder namen naar een Google Sheet van Escape 18 gaan. De live-modus zelf stuurt nooit iets naar Google.
- **Proef in pilotklassen** (sinds 19 december 2026, concept). Route 18 en Verzekerd kunnen met de race alleen als proef in een pilotklas, als de docent daarvoor kiest. Kiest de docent ook voor de gegevens voor het pilotonderzoek, dan stuurt de les zelf de antwoorden op de begin- en eindvragen naar het pilotonderzoek, precies zoals in elke pilotles. Er komt niets bij.
- Verder niemand: geen statistieken, geen advertenties, geen lettertypen of scripts van anderen.

**Wat we tijdens de les gebruiken.** Een klascode zonder school of klas erin, de les, de instellingen en de tijden van aanmaken, starten, pauzeren en stoppen. Per team een willekeurige teamcode, een nummer, een kleur en een teamnaam uit een vaste lijst. Wat elk team in de les doet: wanneer het meedeed, welke kamer open is, welk antwoord het team kiest, hoe vaak het een vraag probeert, hoe vaak het in één keer goed is, of het een hint gebruikt en hoeveel punten het heeft. Ook hoe vaak de verbinding opnieuw begon, wanneer het team laatst is opgeslagen en technische volgnummers van berichten. Is het team klaar, dan ook hoe lang het over de hele les deed. Haalt de docent een team uit de les, dan bewaren we dat. Verder: teams die wachten om mee te doen, mislukte pogingen om de les over te nemen, geweigerde opdrachten en de docentsleutel en herstelcode als hash (versleuteld). Van het antwoord bewaren we per vraag alleen de eerste keuze, als code van de optie (bijvoorbeeld "b"), nooit getypte tekst. Hoe lang een team over een vraag doet, sturen we niet mee. De vragen aan het begin en het eind van een les en de vragen naar een mening van 1 tot 5 gaan niet naar ons.

**De vraag na de les.** Elk team krijgt na de les één vraag: "Maakte de race de les leuker?" (Ja, Een beetje of Nee). Dat antwoord bewaren we bij het team tot we de les wissen. De docent ziet alleen de telling van de klas, vanaf 5 antwoorden, nooit welk team wat koos. Na de les telt het alleen mee in de anonieme tellingen, als minstens 5 teams van de klas antwoordden.

**Wat we na de les bewaren.** Alleen anonieme tellingen. Een telling is een getal: hoe vaak iets gebeurde in één les in één kalenderweek. In een telling staat geen klascode, geen teamnaam, geen school, geen plaats, geen dag en geen tijdstip. We tellen niet mee: lessen waarin de docent het tellen uitzette (het staat standaard aan), lessen met minder dan 5 teams, oefenlessen, lessen in pilotklassen die vóór 26 februari 2027 starten en lessen met alleen het bord. In een rustige week kan een telling van één les uit één klas komen. Aan een telling is niet te zien welke klas dat was. Daarom delen we buiten ons team alleen cijfers over minstens 5 lessen. We bewaren de tellingen 12 maanden en gebruiken ze alleen om de lessen te verbeteren en te evalueren.

**Hoe lang.** 10 minuten na het einde wissen we alles bij Cloudflare, behalve de tellingen. De docent kan ook meteen op "Nu wissen" drukken. Sluit niemand de les af? Dan wissen we alles na 12 uur. Cloudflare kan gewiste opslag technisch nog tot 30 dagen terugzetten. Dat doen wij niet.

**Wat we nooit vragen of bewaren.** Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen. Dus ook geen e-mailadressen, IP-adressen, gegevens over het apparaat, de plek waar iemand is of tekst die iemand typt. Om een verbinding te maken, ziet Cloudflare het IP-adres van elk apparaat; GitHub ziet het IP-adres van wie deze website opent. Wij slaan die adressen niet op.

**Rollen (voorstel voor de jurist).** Escape 18 bepaalt doel en middelen en is verwerkingsverantwoordelijke; Cloudflare verwerkt de gegevens voor Escape 18. De school kiest alleen of een docent de live-modus gebruikt. Wil uw school een verwerkersovereenkomst of meer uitleg over onze rol? Mail ons.

Meer: de privacytekst in de live-modus zelf ([domein]/live/docs/privacy.html).

---

## Juristvragen: poort vóór openbaar gebruik (PLAN v3 6.6)

1. Is een IP-adres dat Cloudflare en GitHub technisch verwerken een persoonsgegeven waardoor wij of zij een rol krijgen tegenover de school, en volstaat het hen te noemen zoals in deze tekst?
2. Zijn teamnaam, klascode en voortgang tijdens de les pseudonieme gegevens (overweging 26 AVG) zolang de docent weet wie welk team is?
3. Moeten we scholen een verwerkersovereenkomst aanbieden, of volstaan de privacytekst en het aanbod "Mail ons"?
10. Zijn de weektellingen (ISO-week, les, variant, spelvorm, vraag; minimaal 5 teams per les) anonieme gegevens buiten de AVG, ook in een week met één klas?

## Checks voor deze tekst live gaat

1. Opslag in de EU (jurisdictie EU) op het gratis plan van Cloudflare: werkt het bij de eerste deploy? Zo niet, dan klopt "opgeslagen in de EU" niet (besluit Olivier: Workers Paid of geen live-modus).
2. Welke verwerkersvoorwaarden van Cloudflare gelden voor het account, en hoe Cloudflare doorgifte buiten de EER regelt.
3. Wat Cloudflare zelf bijhoudt met de logs van de Worker en Logpush uit.
4. Afwijking van PLAN v3 6.2: de bordroute stuurt aan het eind geen tellingen (de klas is daar één team; we tellen pas vanaf 5 teams). De tekst zegt dat. Geaccepteerd door de controlekamer op 12 december 2026.
5. Gedaan in F6 (besluit controlekamer 12 december 2026): de lesmodus zonder wedstrijd (live meekijken) is uit de live-modus en de relay gehaald. De relay neemt geen checkscores en geen mening van 1 tot 5 meer aan; de alinea daarover in `live/docs/privacy.html` is vervallen.
6. Akkoord van Olivier op deze tekst, `live/docs/privacy.html`, het A4 voor school-ICT en de toegankelijkheidsverklaring (PLAN v3 14, besluit 6).
7. Proef in pilotklassen (19 december 2026): akkoord van Olivier op de tekst voor pilotscholen (`docs/wedstrijdmodus/privacy-pilotscholen-race.md`), op het A4 `live/docs/race-proef.html` en op de vraag na de les. Exporteert de proef met de bestaande regel (cellen pas vanaf 5 lessen per week) waarschijnlijk niets, dan is een andere drempel voor de export een apart besluit.
