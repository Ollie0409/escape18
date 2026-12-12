# Compliancetoets live-modus v3 (na F1 tot en met F5, 12 december 2026)

Wie: Marc, compliancetoets voor Escape 18. Geen jurist: dit is een toets van tekst tegen code en een voorstel voor de AVG, geen juridisch advies.

Wat: de privacy- en docentteksten en de ICT-tekst van de live-modus tegen de code op branch `claude/wedstrijdmodus`, na plan v3 fase F1 tot en met F5. Vorige toets: `compliancetoets.md` (v2, fase 4a). Kader: PLAN-v3.md 6.1 tot en met 6.7 en de juristpoort (6.6, 7.1).

Code nagelezen: `live/core/protocol.js` (velden per event), `live/core/relay-core.js` (wat per team blijft, eerste keuze, wissen), `live/core/transport.js` (opslag in het tabblad, BroadcastChannel), `relay/src/worker.js`, `room.js`, `beheer.js`, `tellingen.js`, `shared.js`, `relay/wrangler.toml` (jurisdictie, logs, rate limits), `relay/bundle.mjs` (wat gepubliceerd wordt, `_headers`), de pagina's in `live/` (opslag, CSP) en de lesbrug in de root-`config.js` en de les `maandbudget/` (alleen gelezen).

## Oordeel per tekst

| Tekst | Oordeel |
|---|---|
| `live/docs/privacy.html` | Akkoord na wijziging (gedaan). Online pas na akkoord van Olivier en na de juristvragen. |
| `docs/wedstrijdmodus/privacy-site-concept.md` | Akkoord na wijziging (gedaan). |
| `live/docs/ict.html` (A4 voor school-ICT) | Akkoord na wijziging (gedaan). Past nog op één A4 (e2e). |
| `live/docs/toegankelijkheid.html` | Akkoord. Wat er staat over tests klopt met CI (axe in drie browsers, ernstig of kritiek laat falen). |
| `live/docs/docentuitleg.html` | Akkoord na wijziging (gedaan). Past nog op één A4 (e2e). |
| `live/docent/hulp.html` (Hulp en ICT-checklist) | Was niet akkoord: onderzoek met Google, "Team 1, Team 2", "uiterlijk na 12 uur" en een knop die niet bestaat. De gegevensclaims zijn aangepast; de pagina als geheel is een verouderde kopie uit `platform/` (zie punt 5 onderaan). |
| `live/docent/index.html` (privacyblok, tellen, dialogen) | Akkoord na wijziging (gedaan: dialoog "Nu wissen"). |
| `live/index.html`, `live/speel/`, `live/bordroute/`, `live/netwerktest/` | Akkoord. |

## Wat klopt (gecontroleerd in de code)

- **Velden.** De relay neemt alleen events uit de vaste lijst van `protocol.js` aan (`cleanEvent`); een antwoord heeft kamer, vraag, keuze, eerste keer goed, pogingen, hint en goed. Geen seconden per vraag, geen vrije tekst. Een teamnaam is een nummer uit de lijst.
- **Eerste keuze per vraag.** `relay-core.js` bewaart in een wedstrijd alleen de eerste keuze, alleen voor vragen van de les, alleen als code van een optie (een getypt getal valt weg). Die staat in de teamrij en gaat weg met `deleteAll()` bij het wissen. In de tellingen alleen als letter (`optionCode`).
- **Tellingen.** `tellingen.js bijdrage()`: alleen een gestarte wedstrijd, tellen aan (standaard aan: `tellen !== false` en het vinkje staat aan), geen oefenklas (gemaakt met de testsleutel), minstens 5 teams (teams die de docent uit de les haalde tellen niet), een vraag pas vanaf 5 antwoorden. Sleutel: ISO-week, les, variant, spelvorm (en vraag). Geen klascode, teamnaam, team-id, school, plaats, dag of tijd; `cleanBijdrage` bouwt alles opnieuw op uit de toegestane velden. 12 maanden via het eigen alarm van het object. Export alleen met een sleutel van minstens 16 tekens, alleen cellen vanaf 5 lessen. Schakelaar `TELLINGEN` in wrangler.toml.
- **Wissen.** 10 minuten na het einde (`ENDED_TTL_MS`), meteen met "Nu wissen", anders 12 uur na het aanmaken (`HARD_TTL_MS`). Eerst de telling (mislukt die, dan vervalt hij), dan `deleteAll()`. De eindstand gaat één keer naar het docenttabblad.
- **IP-adressen.** De Worker leest `CF-Connecting-IP` alleen als sleutel voor de rate-limitbindingen `KLAS_LIMIET` (nieuwe klas) en `CODE_LIMIET` (verkeerde klas- of herstelcode). Niets naar opslag. Geen `console.*` in `relay/src`, `[observability] enabled = false`, `logpush = false` (getest).
- **Geen cookies.** Geen cookiecode in `live/`. Docent: sessieopslag (instellingen, docentsleutel, herstelcode). Leerling: sessieopslag (teamcode, eigen stand, nog niet bevestigde berichten, resultaatcode), na het einde door de pagina gewist. Alleen de les zelf gebruikt de opslag van de browser (eigen voortgang en haar eventwachtrij); de tekst noemt dat. Het bordvenster krijgt de stand via BroadcastChannel, wist zijn gekopieerde sessieopslag en heeft `connect-src 'none'`. De bordroute slaat niets op.
- **Diensten.** Alle drie de objecten (klas, beheer, tellingen) in jurisdictie EU (`JURISDICTION = "eu"`). Pagina's en lessen via Workers static assets op één domein. GitHub Pages alleen voor de gewone site. Geen Google: pilotpoort regel 7 en een tweede CSP `connect-src 'self'` per lesmap in de bundel. De interne architectuurnotitie gaat niet mee in de bundel.

## Wat niet klopte, en wat is aangepast

Code (breekt een harde regel uit 6.2 of DM1):

1. **De leerlingshell stuurde de ruwe events van de les door.** Per antwoord ging het aantal seconden mee (`sec`), en in een wedstrijd ook de check-items en de mening van 1 tot 5. De relay gooide dat weg, maar het ging wel over de lijn naar Cloudflare. Dat brak "Hoe lang een team over een vraag doet, sturen we niet mee". Nu haalt `live/speel/app.js` elk event door dezelfde `cleanEvent` als de relay voordat het verstuurd wordt, en stuurt in een wedstrijd geen check en geen mening. De eigen punten op het apparaat gebruiken nog de ruwe events. E2e in `wedstrijd-f5.spec.mjs` kijkt naar de WebSocket-berichten (zonder de wijziging faalde de test op `sec`).
2. **Tellingen: twee exports konden van elkaar worden afgetrokken.** Een cel met 5 lessen en later dezelfde cel met 6 lessen geeft samen precies de cijfers van één klas. Nu exporteert `tellingen.js` alleen gesloten weken (2 dagen na het einde van de week) en neemt het object daarna geen bijdragen meer aan voor die week. Een cel verandert dus niet meer zodra hij zichtbaar kan zijn. Een klas draagt bij bij het wissen, uiterlijk 12 uur na het aanmaken, dus 2 dagen marge is ruim. Tests in `tellingen.test.mjs` (met klok) en `worker.test.mjs` (workerd: open week blijft verborgen, vijf bijdragen opgeslagen).

Teksten:

3. `privacy.html`: het voorbeeld "De Toeslagtijgers" staat niet (meer) in de lijst; vervangen door "De Tegoedtijgers" (zie teamnamen-toets.md). Ook in hulp.html.
4. `privacy.html` en het siteconcept: de relay bewaart ook hoe lang een team over de hele les deed (`sec` bij het einde, getoond als "Klaar in N min"). Toegevoegd. In de tabel ook: wanneer een team meedeed en hoe vaak de verbinding opnieuw begon.
5. `privacy.html`: op het teamapparaat staan naast de teamcode ook de eigen stand en antwoorden die nog niet zijn aangekomen. Toegevoegd, in de lijst en in de tabel.
6. `privacy.html` "Misbruik voorkomen": Cloudflare telt per IP-adres ook verkeerde codes, niet alleen nieuwe lessen. Aangevuld.
7. `privacy.html` Rollen: doorgifte buiten de EER stond alleen als open check. Nu een eigen punt in het voorstel.
8. `ict.html`: "Alleen sessieopslag van het tabblad" klopte niet voor de les zelf. Nu: de live-modus gebruikt alleen sessieopslag; de les bewaart haar voortgang ook in de browser, daarvan gaat niets naar ons. "Geen CDN" wordt "Geen ander CDN" (Cloudflare levert de pagina's).
9. `docentuitleg.html`: "de gegevens staan bij Cloudflare in de EU" lijkt op "alles staat in de EU" (6.7). Nu: "worden de lesgegevens bij Cloudflare opgeslagen in de EU".
10. `live/docent/index.html`, dialoog "Nu wissen": "Alles van deze les gaat nu van de server af" zonder de tellingen. Aangevuld: "Alleen de anonieme tellingen blijven, als het tellen aanstaat."
11. `live/docent/hulp.html`: weg zijn het vinkje voor onderzoek (bestaat niet meer, DM3), "uiterlijk na 12 uur", "Teams heten Team 1, Team 2" en de knop "Maak klaar voor offline" (bestaat niet in `live/`). Privacy in 4 regels herschreven naar de code.

## Herleidbaarheid van de tellingen

Risico: per les, variant, spelvorm, vraag en ISO-week kan een cel in een rustige week uit één klas komen. Wie weet dat een klas die week die les speelde, leest dan de cijfers van die klas: hoeveel teams welk antwoord eerst kozen. Als alle teams hetzelfde kozen, weet je wat elk team koos. Teams zijn voor ons niet aan leerlingen te koppelen; voor de docent wel.

Maatregelen in de code, na deze toets:

- In een cel staat geen klascode, school, plaats, dag of tijd. Een cel ontstaat pas bij 5 teams, een vraag pas bij 5 antwoorden.
- De export toont alleen cellen vanaf 5 lessen (dat zijn 5 klassen: elke klas draagt één keer bij). Nieuw: alleen van gesloten weken, en een gesloten week verandert niet meer. Verschillen tussen exports verraden dus geen klas.
- Oefenklassen (testsleutel) en alle pilotklassen vóór 26 februari tellen nooit mee.

Oordeel: met de nieuwe regel voldoende voor de export. Wat overblijft:

- **Vijf lessen kunnen van één school komen** (een docent met vijf klassen in één week). Dan zegt de cel iets over een school, niet over een leerling. Een drempel op scholen kan niet: de relay kent geen school, en dat is beter zo. Geen wijziging.
- **De opgeslagen cellen zelf.** Het object bewaart ook cellen van één klas, 12 maanden. De export is de enige route in de code, maar wie in het Cloudflare-account kan, kan opslag mogelijk direct bekijken. Aanbeveling: alleen Olivier in het account, met tweestapsverificatie.
- **De zin "Wij weten niet welke klas dat was."** Klopt aan de telling, maar een docent kan Olivier vertellen wanneer de klas speelde. Eerlijker: "Aan een telling is niet te zien welke klas dat was." Het tellingenblok verandert niet zonder besluit, dus niet zelf aangepast (punt 3 onderaan).
- **Grovere tijdseenheid.** Voor privacy niet nodig met de regels hierboven. Per maand exporteren zou in rustige maanden wel bruikbare cijfers geven; dat is een nuttigheidsvraag, met dezelfde drempel van 5 lessen. Niet nu.

## De bordroute zonder tellingen

De bordroute stuurt niets, ook geen tellingen (`live/bordroute/app.js`: geen relay, geen opslag; CSP `connect-src 'self'`). Plan 6.2 zegt letterlijk "Aan het eind sturen we alleen de tellingen". Aanbeveling: zo houden en de afwijking accepteren. Redenen: op het bord is de klas één team, onder de drempel van 5; een telling van de bordroute zou de keuzes van precies één klas per cel opslaan; en de route moet na het laden zonder netwerk werken. De tekst zegt het eerlijk. Wil Escape 18 later toch bordlessen tellen, dan als eigen soort cel die pas vanaf 5 bordlessen per week bestaat, met nieuw besluit.

Besluit controlekamer 12 december 2026, 13.10: afwijking van 6.2 geaccepteerd. `live/docs/privacy.html` noemt het besluit bij de bordroute.

## De gewone les in `live/`

Het docentenscherm kan in de testversie nog een gewone les met live meekijken starten. De relay bewaart dan ook de score van de start- en eindcheck en twee scores van 1 tot 5 (de wens bewaart hij niet). Die les telt niet mee en wordt net zo gewist. V3 eist dat hij weg is vóór `OPENBAAR` (GAP-v3, rij "Onderzoekslogboek en gewone les"). Weghalen raakt relay-core, het docentenscherm en veel tests: niet eenvoudig, dus niet gedaan. Aanbeveling: weghalen in F6, vóór `OPENBAAR`. Tot dan noemt `privacy.html` hem apart als testversie; dat is voldoende zolang alleen pilotklassen met de testsleutel spelen.

## AVG in het kort (voorstel, geen juridische zekerheid)

- **Rollen.** Escape 18 bepaalt doel en middelen en is verwerkingsverantwoordelijke. Zolang de stichting niet bestaat, is dat Olivier zelf. Cloudflare is verwerker voor Escape 18. GitHub host alleen de gewone site. De school levert geen gegevens aan en kiest alleen of een docent de live-modus gebruikt (juristvraag 3).
- **Verwerkersvoorwaarden op het gratis plan.** Waarschijnlijk geldt de verwerkersovereenkomst (DPA) van Cloudflare ook voor een gratis account, via de self-serve voorwaarden. Niet nagegaan in de voorwaarden zelf: controleren bij het aanmaken van het account en de geldende versie bewaren. Geldt hij niet: Workers Paid of geen live-modus.
- **Doorgifte buiten de EER.** Opslag in de EU, maar de Worker draait in het dichtstbijzijnde datacenter en Cloudflare is Amerikaans; ook het technische nummer van elk object staat buiten de EU. De basis (EU-VS Data Privacy Framework of standaardcontractbepalingen in de DPA) controleren en in de tekst noemen zodra bekend.
- **Minderjarigen.** Leerlingen van 15 tot 18, soms jonger dan 16. Grondslag gerechtvaardigd belang, geen toestemming; de leeftijdsgrens van 16 speelt dan niet. Het belang van kinderen weegt zwaar: daarom geen namen, geen vrije tekst, wissen na 10 minuten en tellingen pas vanaf 5 teams. Informatieplicht: de leerling ziet "Geen account, geen namen" en een link naar de privacytekst.
- **Minimalisatie.** Na deze toets gaat alleen over de lijn wat de relay mag bewaren. De totale speeltijd en het moment van meedoen blijven tijdens de les staan; het docentenscherm gebruikt de speeltijd ("Klaar in N min"). Acceptabel, ze gaan weg met de klas.
- **Rechten en DPIA.** Wij kunnen een leerling niet herkennen (artikel 11 AVG), dus inzage per leerling kan niet; dat eerlijk zeggen als iemand erom vraagt. Een volledige DPIA lijkt niet nodig: geen profilering, geen besluiten, korte bewaartermijn. Een korte afweging (6.5) staat in het plan.
- **Juristpoort.** Vragen 1, 2, 3 en 10 uit 6.6 blijven de poort vóór `OPENBAAR`. Bij vraag 10 meegeven: alleen gesloten weken worden geëxporteerd.

## Wat niet is aangepast (en waarom)

- Het tellingenblok van 6.2 (bevroren zonder besluit), behalve wat al met de code moest kloppen.
- `live/speel/index.html` laat `connect-src` naar elk HTTPS- en WebSocket-adres toe (voor een relay op een ander domein). In de bundel is de relay de eigen oorsprong; geen gegevensclaim geraakt. Kan bij `OPENBAAR` naar `'self'`.
- `live/docent/hulp.html` buiten de gegevensclaims (speeltijd 5 tot 90 minuten, "testversie staat live meekijken uit"): verouderd, zie punt 5.

## Gedraaid

`cd relay && npm test` (202 tests, workerd inbegrepen) en `npm run check`; bundel gebouwd, `pilotpoort --bundle` en padbewaker groen; live-specs in Chromium (35, plus de nieuwe controle op de WebSocket-berichten).

## Voor de controlekamer of Olivier

1. Juristvragen 1, 2, 3 en 10 blijven de poort; aanbeveling: jurist vóór half maart, en bij vraag 10 de regel "alleen gesloten weken" meegeven.
2. Bordroute stuurt geen tellingen (afwijking van 6.2); aanbeveling: akkoord, zo houden.
3. Tellingenblok: "Wij weten niet welke klas dat was." wordt "Aan een telling is niet te zien welke klas dat was."; aanbeveling: akkoord geven.
4. Gewone les met live meekijken zit nog in `live/` en de relay; aanbeveling: weghalen in F6, vóór `OPENBAAR`.
5. `live/docent/hulp.html` is een verouderde kopie uit `platform/`; aanbeveling: vervangen door de docentuitleg vóór `OPENBAAR`.
6. Cloudflare-account: rol tot de stichting bestaat, DPA en doorgifte; aanbeveling: Olivier als verantwoordelijke, DPA-versie bewaren, alleen hij in het account met tweestapsverificatie.

## Besluiten controlekamer 12 december 2026, 13.10 (verwerkt in F6a)

1. Bordroute zonder tellingen: geaccepteerd als afwijking van 6.2. Genoteerd in `live/docs/privacy.html` (bij de bordroute) en hierboven.
2. De zin over de klas is nu overal "Aan een telling is niet te zien welke klas dat was." (`live/docs/privacy.html`, `privacy-site-concept.md`; geen andere UI had de zin). `relay/test/f5.test.mjs` controleert dat de oude zin nergens in `live/` en de teksten staat.
3. Gewone les met live meekijken weg uit `live/` en de relay (dataminimalisatie): geen klasmodus `les` meer (`MODES = ['wedstrijd']`), geen gebeurtenissen `check` en `pupil_feedback` in de whitelist, geen `pre`, `post`, `fun` en `learned` in de teamstatus, geen korte resultaatcode van 8 tekens (een code draagt nooit een checkscore), geen voortgangsraster, vastzitfilter en checkkolommen op het docentenscherm. De privacytekst zegt: "De live-modus kent alleen de wedstrijd."
4. `live/docent/hulp.html` stuurt alleen nog door naar de docentuitleg, die naar `live/docs/docentuitleg.html` is verhuisd (in de bundel).
5. Tellingen per ISO-week in Nederlandse tijd (Europe/Amsterdam, zomer- en wintertijd) in plaats van UTC; tests voor zondag 23.30 en de jaarwisseling in `relay/test/tellingen.test.mjs`.
