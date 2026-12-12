# R3: De Nederlandse schoolrealiteit die de wedstrijdmodus moet overleven

Onderzoekslaan R3 voor wedstrijdmodus v2 van Escape 18. Leesdatum van alle bronnen: 12-12-2026. Waar een bron niet te openen was of een bewering niet bevestigd kon worden, staat dat er letterlijk bij. Niets in dit document is juridisch advies.

## 0. Leeswijzer en betrouwbaarheid

Wat wel gelukt is: Rijksoverheid, VO-raad, Cloudflare-documentatie, het Convenant Digitale Onderwijsmiddelen en Privacy 3.0 (via Cito), de Kennisnet-verwerkersovereenkomst (pdf), WCAG 2.2 (W3C), GDPR-tekst (gdpr-info.eu) en enkele leveranciers- en schoolpagina's.

Wat niet gelukt is, en dus niet als bron is gebruikt:
- autoriteitpersoonsgegevens.nl: drie pagina's (AVG-toepassing, cookies, privacy van kinderen) gaven een clientfout. Niet omheen gewerkt.
- kennisnet.nl (HTML-pagina's): robots.txt onbereikbaar, pagina niet opgehaald. Alleen Kennisnet-pdf's zijn gelezen.
- acm.nl cookiepagina en een rijksoverheid.nl AVG-pagina: clientfout.
- privacyconvenant.nl noemt het onderwerp, maar de pagina die ik kreeg noemt "Model Verwerkersovereenkomst 4.0" niet. Die naam staat wel in de Kennisnet-pdf hieronder.
- EUR-Lex gaf eerst een rate limit en daarna alleen de eerste 100.000 tekens (overweging 26 wel, artikel 8 en 28 niet). Voor artikel 8 en 4 is gdpr-info.eu gebruikt (Engelstalige, niet-officiële weergave).

Regel in dit document: wat een bron zegt, staat met URL erbij. Wat ik zelf afleid of niet kon bevestigen, staat onder het kopje "Niet bevestigd" of is als aanname gemarkeerd.

## 1. Apparaten in het vo en mbo

### 1.1 Telefoonafspraak in het vo

- De landelijke afspraak: mobiele telefoons, tablets en smartwatches mogen niet worden gebruikt in de klas, het gaat om niet-educatief gebruik. Scholen maken zelf afspraken met leraren, ouders en leerlingen. Sinds 1 januari 2024 geldt dit in het voortgezet onderwijs. Bron: https://www.rijksoverheid.nl/onderwerpen/voortgezet-onderwijs/mobiele-apparaten-in-de-klas (gelezen 12-12-2026).
- Uitzonderingen volgens dezelfde pagina: een lesdoel (voorbeeld: een les mediawijsheid), medische redenen of een beperking, en in het speciaal onderwijs vaker. Dezelfde pagina noemt het mbo niet. Over het mbo is hieruit dus niets te zeggen.
- Naleving: volgens de VO-raad heeft 99% van de schoolleiders beleid in lijn met de afspraak, en ruim 57% van die scholen hanteert "thuis of in de kluis". Bron: https://vo-raad.nl/nieuws/vrijwel-alle-vo-scholen-volgen-landelijke-afspraak-over-smartphonegebruik-in-de-klas (gelezen 12-12-2026, bericht van 7 juli 2025).
- In de nulmeting van november 2023 had 80% van de vo-scholen al beleid in lijn met de afspraak. Bron: https://vo-raad.nl/nieuws/nulmeting-smartphonebeleid-leerlingen-onderling-socialer-en-geconcentreerder-in-de-lessen (gelezen 12-12-2026).
- OCW meldde in juli 2024 dat alle meegedane middelbare scholen maatregelen hadden genomen en dat in de zomer van 2025 werd bekeken of aanvullende maatregelen, zoals een wettelijk verbod, nodig zijn. Bron: https://www.rijksoverheid.nl/actueel/nieuws/2024/07/12/ocw-onderzoek-leerlingen-socialer-en-geconcentreerder-door-mobieltjesafspraak (gelezen 12-12-2026).

Wat dit voor een spel op telefoons betekent:
1. Op ruim de helft van de scholen ligt de telefoon fysiek in een kluis of thuis. Een les die telefoons nodig heeft, werkt daar alleen als de docent ze actief vrijgeeft. Dat is een extra stap voor de docent en een bewuste uitzondering op schoolbeleid ("lesdoel").
2. De uitzondering "lesdoel" is bedoeld voor lessen waarin de telefoon inhoudelijk nodig is. Een geldles die op een telefoon wordt gespeeld, is een grensgeval. Dit is een inschatting van mij, geen bronuitspraak. De school beslist.
3. Voorspelbaar knelpunt (aanname): het ophalen van telefoons uit kluisjes kost lestijd en kan frictie geven. De laptopvariant moet daarom volwaardig zijn, geen terugvaloptie.
4. Het risico van een mislukte les is groter dan het voordeel van "telefoon als speelapparaat". Een docent die voor een gratis les zijn schoolregel moet doorbreken, doet dat waarschijnlijk maar één keer.

### 1.2 Laptops en Chromebooks in vo en mbo

- Bij Gilde Opleidingen (mbo) zijn Chromebooks en Windows 11 in S-modus niet toegestaan, omdat de examensoftware alleen op Windows 10 of hoger of macOS werkt. VPN-software binnen het Gilde-netwerk is niet toegestaan, en internetbeveiligingspakketten van derden kunnen Gilde-sites blokkeren. Bron: https://www.gildeopleidingen.nl/sites/default/files/2026-08/Laptopeisen%20Studenten%20-%202026%202027.pdf (gelezen 12-12-2026). Dit is één mbo-instelling, geen landelijk beeld. Het laat wel zien dat in het mbo studenten vaak een eigen Windows- of macOS-laptop moeten meenemen.
- Kennisnet ICT-monitor mbo 2021: scholen beheerden gemiddeld ongeveer 0,24 devices per student (vaste pc's ongeveer 0,13, laptops en tablets ongeveer 0,11). Dit gaat over schoolapparaten en is cijfermatig oud. Bron: https://www.kennisnet.nl/app/uploads/Kennisnet-ict-monitor-mbo-2021.pdf (gelezen 12-12-2026). Over BYOD-percentages, Chromebooks en wifi gaf de gelezen tekst niets (de pdf was afgekapt na 100.000 tekens).
- Voor het vo heb ik geen betrouwbare, actuele verdeling gevonden tussen schoollaptops, Chromebooks, iPads en eigen devices. De Monitor Digitalisering Onderwijs (november 2025, ruim 5.000 respondenten, 19% vo) bleek in de samenvatting niets over devices te melden. Bron: https://www.vo-raad.nl/nieuws/monitor-digitalisering-onderwijs-beleid-wel-op-papier-maar-evaluatie-kan-beter (gelezen 12-12-2026).

Conclusie voor het ontwerp (afgeleid): de wedstrijdmodus moet werken op een Chromebook, een Windows-laptop, een iPad en een telefoon, in de gangbare browsers, zonder installatie, zonder app en zonder account. Dat past ook bij hoe vergelijkbare quiztools zichzelf presenteren: leerlingen doen mee zonder app of account via een link of QR-code, terwijl de docent het spel op een groot scherm toont (Kahoot-vergelijking van AhaSlides, een concurrent, dus met voorzichtigheid te lezen). Bron: https://ahaslides.com/nl/blog/kahoot-vs-blooket-vs-gimkit/ (gelezen 12-12-2026).

## 2. Schoolnetwerken: WebSockets, filters, eduroam, workers.dev

### 2.1 Wat de bronnen wel zeggen

- Cloudflare: WebSockets worden op alle plannen ondersteund en Durable Objects kunnen als WebSocket-eindpunt dienen. Idle-verbindingen worden gesloten, Cloudflare adviseert een client-side heartbeat (ping/pong). Bron: https://developers.cloudflare.com/network/websockets/ (gelezen 12-12-2026).
- Een derde partij noemt een idle-timeout van 100 seconden bij de CDN-proxy en adviseert heartbeats van 30 tot 60 seconden. Die pagina spreekt zichzelf deels tegen over configureerbaarheid en is geen officiële Cloudflarebron. Bron: https://websocket.org/guides/infrastructure/cloudflare/ (gelezen 12-12-2026).
- Waarom WebSockets falen: bedrijfsfirewalls kunnen de Upgrade-header strippen, transparante HTTP-proxies (volgens die bron gebruikelijk op scholen, hotels en openbare wifi) kunnen een upgrade niet doorgeven, en mobiele providers kunnen inactieve verbindingen na 30 tot 60 seconden afkappen. Remedie: terugval op HTTP long polling, wss:// gebruiken, keepalive. Bron: https://dev.to/magithar/why-your-unity-webgl-multiplayer-breaks-on-some-networks-1462 (gelezen 12-12-2026). Dit is een blogartikel zonder frequentiecijfers, dus het bewijst het risico, niet de omvang.
- Een leerplatform voor scholen (Grok Learning) documenteert dezelfde klasse problemen: de blokkade zit bij de school of het apparaat, de oplossing is dat een netwerkbeheerder WebSockets deblokkeert, en leerkrachten krijgen een testpagina om te laten zien wat er geblokkeerd wordt. Bron: https://docs.groklearning.io/article/9-websockets-are-blocked (gelezen 12-12-2026). Dat is een Australisch platform. Voor Nederland bewijst het niets over frequentie.
- Cloudflare Durable Objects met jurisdictie "eu": het object draait en slaat gegevens alleen in de EU op. Maar: toegang is niet beperkt (Workers kunnen het object van overal bereiken), en het DurableObjectId wordt voor facturering en debugging buiten de EU gelogd. Bron: https://developers.cloudflare.com/durable-objects/reference/data-location/ (gelezen 12-12-2026, opgehaald uit opgeslagen kopie).
- Limieten gratis plan: alleen SQLite-backed Durable Objects, 5 GB totale opslag, 100 klassen per account. Bron: https://developers.cloudflare.com/durable-objects/platform/limits/ (gelezen 12-12-2026; de pagina spreekt zichzelf tegen over de opslag per object, dus niet op steunen).

### 2.2 Niet bevestigd

- Of Nederlandse schoolnetwerken of contentfilters (zoals Jamf Safe Internet, Cisco Umbrella, Smoothwall, Blocksi) het domein workers.dev of pages.dev blokkeren: ik heb hier geen bron voor gevonden. Zoekresultaten gaven alleen leveranciersbrochures. Dit moet in de pilot getest worden, niet aangenomen.
- Of eduroam in het vo gebruikt wordt: geen bron gevonden. Eduroam is vooral een hoger-onderwijs- en onderzoeksnetwerk (algemene kennis, niet bevestigd via een bron in deze ronde). SURF is niet bevraagd omdat de pagina's niet zijn opgehaald. Voor het vo en mbo is het beeld: een schoolwifi met filter, soms gescheiden gastnetwerk voor eigen apparaten.
- Hoe vaak WebSockets in Nederlandse scholen echt blokkeren: onbekend.

### 2.3 Wat dit betekent voor het ontwerp (afgeleid)

1. Gebruik een eigen, neutraal, "gewoon" domein (bijvoorbeeld onder het eigen merk) in plaats van een kale workers.dev- of pages.dev-naam voor de leerling- en digiboardpagina's. Contentfilters werken vaak op domeincategorie, en onbekende of "gratis hosting"-domeinen vallen vaak in de verdachte categorie. Dit is een aanname, niet door een bron bevestigd.
2. Bouw de relay met twee transportlagen: WebSocket als eerste keus, automatische terugval op HTTPS long polling of server-sent events, achter dezelfde URL en poort 443. Test dat met een echte schoolfilter in de pilot.
3. Heartbeat elke 20 tot 30 seconden zodat verbindingen niet door idle-timeouts sneuvelen, ook niet bij telefoons in zakken of schermvergrendeling.
4. Een diagnosepagina ("Netwerktest", één knop, groen of rood) die docent en school-ICT in 10 seconden laat zien wat blokkeert, naar het model van Grok. Daarmee verschuift het gesprek van "het werkt niet" naar "dit domein moet door".
5. De terugval zonder verbinding met resultaatcodes (al in de planning) is geen luxe maar kernfunctie: het is de realistische uitkomst in een deel van de klassen.
6. Geen afhankelijkheid van derde domeinen (fonts, CDN, analytics) op leerlingpagina's: elke extra host is een extra kans op blokkade, en een extra verwerker.

## 3. Digibord, lokaal en lestijd

- Digibord: ik heb geen bron gevonden over typen digiborden, browsers erop of hoe docenten ze koppelen. Aanname: de docent opent de digiboardpagina in de browser van de les-pc of een eigen laptop. Dit moet bij de pilotscholen gecontroleerd worden (welke browser, welke versie, geluid aan of uit, resolutie).
- Lesduur vo: scholen bepalen hun eigen lesduur. Een voorbeeld: een vo-school verkortte lessen van 45 naar 40 minuten. Bron: https://vo-raad.nl/artikelen/minder-kwantiteit-meer-kwaliteit (gelezen 12-12-2026). De pagina zegt niets over wisseltijd of een standaardlengte. De projectcontext gaat uit van 45 minuten. Als lessen 40 minuten duren, mist de wedstrijdmodus nog eens vijf minuten.
- Lesduur mbo: de verplichte onderwijstijd rekent met lesuren van 60 minuten, maar de school bepaalt zelf hoeveel minuten een les duurt (vastgelegd in de OER). Bron: https://www.rijksoverheid.nl/themas/onderwijs/middelbaar-beroepsonderwijs/vraag-en-antwoord/schooltijden-en-onderwijstijd/hoeveel-lesuren-moet-ik-krijgen-in-het-middelbaar-beroepsonderwijs-mbo (gelezen 12-12-2026).

Afgeleid voor het ontwerp (aannames):
1. De echte speeltijd is korter dan 45 minuten: binnenkomen, laptops opstarten, inloggen op wifi, uitleg, afronden. Ontwerp op ongeveer 30 tot 35 minuten spelen, met een duidelijke pauzeer- en hervatknop zodat de docent halverwege de les kan stoppen en de volgende dag verder kan.
2. Een les moet "droog" starten: docent opent een link, toont een code of QR, leerlingen doen mee. Elke extra klik kost minuten die er niet zijn.
3. Een timer die doorloopt terwijl de docent iets uitlegt, is een bron van irritatie. De docent moet kunnen pauzeren (en dat moet zichtbaar zijn op het digibord).
4. Eindmoment: de ranglijst moet binnen een minuut afgerond en weggeklikt zijn. Een lange prijsuitreiking past niet in een wisseltijd.

## 4. Docentenwerkdruk en wat docenten van tools willen

Gevonden bronnen zijn algemeen en niet specifiek gericht op lesspellen:
- UWV noemt als oorzaken van werkdruk bij leraren: het lerarentekort (grotere klassen en meer taken), extra rollen rond opvoeding en burgerschap, en meer administratie voor externe partijen. Als oplossingen: een digitale leeromgeving die overzicht geeft en handmatig nakijken scheelt. Bron: https://www.uwv.nl/nl/ervaringsverhalen/oplossingen-voor-werkdruk-bij-leraren (gelezen 12-12-2026).
- CNV Onderwijs vraagt om "laagdrempelige software", wijst op uitval van verouderde apparatuur en onvoldoende software, en wil dat besluiten over digitalisering bij onderwijsteams liggen. Bron: https://www.cnv.nl/onderwijs/digitalisering-in-het-onderwijs/ (gelezen 12-12-2026). Dit is een vakbondsstandpunt, geen docentenenquête.

Afgeleid (aanname, niet bronvast):
1. Docenten willen geen voorbereiding: één link, geen account, geen import van klassenlijsten, geen nieuw wachtwoord.
2. Docenten willen niet dat een tool hen als leerlingbeheerder neerzet. Geen leerlinglijsten, dat past ook bij de harde grens "geen persoonsgegevens".
3. Docenten willen controle over lawaai en tempo: een stille modus, een pauzeknop, de ranglijst verbergbaar (staat al in de planning).
4. Docenten willen een plan B als iets faalt: een gedrukte of digitale terugvalles zonder de relay. Een mislukte les in een lokaal vol vijftienjarigen wordt niet vergeven.
5. Docenten willen achteraf iets bruikbaars (een samenvatting van de les of resultaatcode) zonder dat het een leerlingvolgsysteem wordt. De inhoud hiervoor moet anoniem blijven (teamnaam uit de lijst van 40, geen persoon).

## 5. Privacy en verwerkersovereenkomst

### 5.1 Wanneer is een verwerkersovereenkomst nodig?

- Volgens het Convenant Digitale Onderwijsmiddelen en Privacy 3.0 (in werking 1 april 2018) blijft de school verwerkingsverantwoordelijke en zijn leveranciers verwerkers, en geldt het convenant alleen als de leverancier niet zelf verwerkingsverantwoordelijke is. Leveranciers gebruiken het Model Verwerkersovereenkomst en de privacybijsluiter. Bron: https://www.cito.nl/media/lmlptz2y/cito_convenant_digitale_onderwijsmiddelen_en_privacy.pdf (gelezen 12-12-2026).
- Kennisnet: een verwerkersovereenkomst (volgens artikel 28 AVG) is nodig als een schoolbestuur (verwerkingsverantwoordelijke) een overeenkomst heeft met een leverancier (verwerker) die persoonsgegevens voor de school verwerkt. De Kennisnet-overeenkomst regelt onder meer subverwerkers (school heeft zes weken om bezwaar te maken), doorgifte buiten de EER (alleen met uitdrukkelijke schriftelijke toestemming), beveiliging, datalekmelding zonder onredelijke vertraging en teruggave of vernietiging bij einde. Bron: https://www.kennisnet.nl/app/uploads/Verwerkersovereenkomst-diensten-Kennisnet-4.0-versie-2.1.pdf (gelezen 12-12-2026). Let op: dat is de overeenkomst voor één specifieke Kennisnet-dienst, niet het generieke model. Ik las de hele tekst niet (afgekapt op 100.000 van 141.953 tekens).
- privacyconvenant.nl presenteert zich als het Convenant digitale onderwijsmiddelen en privacy, met deelnemers (leveranciers met een positieve toetsverklaring in een register) en medestanders (partijen die handelen naar de uitgangspunten). Bron: https://privacyconvenant.nl (gelezen 12-12-2026).
- Het convenant eist dataminimalisatie (alleen gegevens die nodig zijn voor het afgesproken doel), pseudoniemen als standaard, en verbiedt verwerking voor reclame of ongevraagde aanbiedingen door leveranciers. Leerlingen in po en vo worden als kwetsbare groep beschreven. Bron: dezelfde Cito-pdf (gelezen 12-12-2026). Het convenant zelf is volgens de tekst in het algemeen niet juridisch afdwingbaar, maar de verwerkersovereenkomst kan veel afspraken bindend maken.

### 5.2 Heeft een gratis tool zonder persoonsgegevens een overeenkomst nodig?

Kernvraag: als er echt geen persoonsgegevens worden verwerkt, is er geen verwerker en dus geen verwerkersovereenkomst nodig (afgeleide redenering uit de definities hieronder, geen letterlijke bronuitspraak). Maar het hangt af van wat "persoonsgegeven" is.

- AVG-definitie: elke informatie over een geïdentificeerde of identificeerbare natuurlijke persoon, met als voorbeeld "an online identifier". Bron: https://gdpr-info.eu/art-4-gdpr/ (gelezen 12-12-2026).
- Gepseudonimiseerde gegevens: persoonsgegevens die zonder aanvullende informatie niet meer aan een persoon zijn toe te schrijven, waarbij die extra informatie apart en beveiligd wordt bewaard. Zelfde bron. Overweging 26 AVG: gepseudonimiseerde gegevens die met aanvullende informatie aan een persoon kunnen worden gekoppeld, moeten als gegevens over een identificeerbare persoon worden beschouwd. Bron: https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679 (gelezen 12-12-2026).

Toepassing op de wedstrijdmodus (mijn analyse, geen juridisch oordeel):
1. Teamnamen uit een vaste lijst van 40 zijn geen persoonsgegevens: ze zeggen niets over wie speelt. Maar een tweetal dat "Gele Giraf" heet, in een klas die de docent kent, is voor de docent wel herleidbaar. Dat is geen gegeven dat de dienst zelf kan koppelen, en het blijft in het lokaal.
2. IP-adressen zijn de zwakke plek. Een websocket naar Cloudflare onthult het IP-adres van de school (of van de telefoon via mobiel). Cloudflare verwerkt het IP-adres technisch altijd. Of dat voor ons een "verwerking van persoonsgegevens van leerlingen" is, is een juridische vraag (zie onder "Open vragen"). Mitigatie: IP-adressen niet opslaan, niet loggen in onze eigen code, geen IP in de les-data.
3. Een willekeurige, kortlevende sessie- of team-ID is een pseudoniem als hij te koppelen is aan een persoon. In onze opzet is hij dat niet, zolang er geen koppeling is met naam, account of apparaat-ID. Zorg dat er geen apparaat-ID of fingerprint in de relay komt.
4. Alles wissen na de les (staat al in de planning) is de beste privacymaatregel en ook het sterkste verkoopargument richting school-ICT. Technisch: Durable Object storage expliciet verwijderen (deleteAll) en een alarm als vangnet, ook voor lessen die vroegtijdig stoppen.
5. EU-data: jurisdictie "eu" houdt het object en de opslag in de EU, maar het DurableObjectId wordt buiten de EU gelogd (voor facturering en debugging) en toegang is niet beperkt tot de EU (zie 2.1). Maak het ID dus uit niet-herleidbare, willekeurige tekens, niet uit een klasnaam of schoolnaam. De les-code mag geen schoolnaam bevatten.
6. Praktijk: scholen vragen vaak om een verwerkersovereenkomst of een privacyverklaring "voor de zekerheid", ook bij een tool zonder accounts (aanname uit de praktijk, geen bron). Het gratis, volledig anonieme karakter kan dit omzeilen, maar alleen als er een duidelijke, korte privacyverklaring en een uitspraak "we verwerken geen persoonsgegevens, en waarom" klaarligt voor school-ICT.
7. Verleiding om te vermijden: een leerlingnaam, vrije tekst, e-mailadres, of "opslaan voor volgende keer". Een enkele vrije-tekst-invoer maakt de hele dienst een persoonsgegevensverwerker. Dat staat al als harde grens, handhaaf het.

### 5.3 Cookies en lokale opslag

Geen bron opgehaald (ACM-pagina en AP-pagina gaven een fout). Niet bevestigd: de Nederlandse cookiebepaling (artikel 11.7a Telecommunicatiewet) vraagt toestemming voor het plaatsen of uitlezen van gegevens op het apparaat, behalve voor strikt noodzakelijke of functionele doeleinden (uit algemene kennis, niet via bron bevestigd in deze ronde). Praktisch ontwerp: geen cookies voor tracking, geen analytics, geen derde partijen. Voor de terugval (resultaatcodes) en sessieherstel kan localStorage nodig zijn: houd dat tot het strikt noodzakelijke, beschrijf het in de privacyverklaring, en leg het voor aan een jurist.

### 5.4 Minderjarigen en toestemming

- AVG artikel 8: bij een rechtstreeks aanbod van diensten van de informatiemaatschappij aan een kind is toestemming rechtmatig vanaf 16 jaar, lidstaten mogen dat verlagen, maar niet onder 13. Bron: https://gdpr-info.eu/art-8-gdpr/ (gelezen 12-12-2026). De Nederlandse lidstaatkeuze heb ik niet kunnen bevestigen.
- Voor ons geldt: als er geen persoonsgegevens zijn en geen toestemming nodig is, speelt dit niet. Zodra een leerling zelf iets invoert, wel. Leerlingen in vo, havo/vwo en mbo-niveau 2 tot 4 zijn grotendeels 12 tot 18 jaar, mbo-studenten soms 18 of ouder, vmbo-leerlingen vanaf ongeveer 12. De dienst moet dus voor 12-jarigen werken zonder ouderlijke toestemming. Dat lukt alleen met echte anonimiteit.
- Een niet-onderbouwde claim: "scholen hoeven geen toestemming te vragen". Niet bevestigd. Voor de pilot loopt dit via de school (docent kiest, school is verantwoordelijk als gebruiker).

## 6. Toegankelijkheid

Wettelijk kader (wat ik kon bevestigen en wat niet):
- Het Besluit digitale toegankelijkheid overheid verwijst naar WCAG 2.1 niveau AA. De pagina die ik las (digitoegankelijk.nl, 2021) zegt niet dat onderwijsinstellingen eronder vallen. Wel noemt ze dat de Wet gelijke behandeling op grond van handicap of chronische ziekte (Wgbh/cz) voor onderwijs geldt, en dat inkopers WCAG 2.1 AA in contracten kunnen eisen. Bron: https://digitoegankelijk.nl/sites/default/files/2021-03/Digitale Toegankelijkheid in jouw Organisatie.pdf (gelezen 12-12-2026). Het is dus niet bevestigd dat dit voor een gratis lesspel een wettelijke plicht is, maar scholen kunnen er in aanbesteding of intake om vragen. Ook de Europese toegankelijkheidswet (EAA, vanaf juni 2025) is niet via een bron bevestigd en kan hier afhankelijk van status van de aanbieder en soort dienst relevant zijn. Dat is een jurist-vraag.
- WCAG 2.2 (W3C, Nederlandse vertaling) bevat de volgende voor ons relevante criteria: 1.4.3 contrast minimum (niveau AA, 4,5:1 voor tekst, 3:1 voor grote tekst), 1.4.1 gebruik van kleur (A, kleur mag niet de enige manier zijn om informatie te geven), 1.4.4 herschalen van tekst tot 200% (AA), 2.5.8 minimale grootte van aanwijsgebied (AA), 2.2.1 timing aanpasbaar (A), 1.2.2 ondertitels voor vooraf opgenomen media (A) en 1.2.4 live ondertitels (AA). Bron: https://www.w3.org/Translations/WCAG22-nl/ (gelezen 12-12-2026).

Wat dit voor de wedstrijdmodus concreet betekent (afgeleid van WCAG, niet van een onderwijsbron):
1. Kleurenblindheid: goed/fout en teamkleuren in de racebaan nooit alleen via kleur (rood/groen) tonen. Gebruik vorm, icoon, patroon en tekst ("Goed", "Fout"). Teams moeten onderscheidbaar zijn op de racebaan met teamnaam en vorm, niet met kleur alleen.
2. Dyslexie: duidelijke, niet-schreefloze letter, ruime regelafstand, korte zinnen (B1 is al een harde grens), geen lange blokken tekst op tijdsdruk, geen onnodige hoofdletters. Zorg dat het beeld van de timer niet het lezen verstoort.
3. Tijdsdruk: tijd is alleen tiebreak (staat al), en dat helpt directe leerlingen met dyslexie of ADHD. Voeg een opties-schakelaar toe: "extra tijd" of "geen timer zichtbaar" voor het eigen scherm (WCAG 2.2.1 noemt aanpasbare timing).
4. Gehoor: geen geluid als enige informatiedrager. Alle geluidseffecten krijgen een visuele tegenhanger, alle spraak (als die komt) krijgt ondertiteling. Het digibord moet ook zonder geluid volledig te volgen zijn, want veel lokalen staan op mute.
5. Motoriek en touch: grote tikdoelen op telefoon (WCAG 2.5.8), geen drag-and-drop als enige manier, ondersteuning voor toetsenbord op laptop.
6. Beweging: de livebaan met bewegende teams mag niet te veel flikkeren of bewegen, en een "minder beweging"-optie (prefers-reduced-motion) hoort erbij. Aanname: leerlingen met epilepsie of vestibulaire klachten zijn zeldzaam, maar de kosten zijn laag.
7. Digibord op afstand: tekst op het digibord moet leesbaar zijn vanaf de achterste rij. Contrast en grootte op het digibord zijn belangrijker dan op het schermpje van een leerling (aanname).
8. Publiceer een korte toegankelijkheidsverklaring, ook al is die niet verplicht: school-ICT vraagt er soms naar. Niet bevestigd, maar goedkoop.

## 7. Verschillen tussen vmbo, mbo en havo/vwo bij klasspellen

Wat ik wel kon vinden is beperkt. Er is geen bron gevonden die vmbo, mbo en havo/vwo direct vergelijkt voor klasspellen. De onderstaande onderzoeksresultaten gaan over gamification algemeen (en niet over Nederlandse niveaus):
- Een bachelorscriptie-overzicht (RUG) meldt dat gamified quizzen met punten en ranglijsten in een Duitse universitaire cursus tot hogere intrinsieke motivatie leidden (Sailer & Sailer 2020), maar ook dat een systeem met badges en ranglijst (Hanus & Fox 2014) de intrinsieke motivatie juist liet dalen. De auteurs benadrukken dat het onduidelijk is welk spelelement het effect veroorzaakt. Bron: https://gmwpublic.studenttheses.ub.rug.nl/2059/1/Bachelorscriptie%20Nina%20Arends%20%28S4492579%29.pdf (gelezen 12-12-2026). Dit is een bachelorscriptie die studies samenvat, over basisschool, Pools secundair onderwijs en universiteit. De pagina zegt niets over vmbo versus havo/vwo.

Dit mag dus niet als "bewezen" in materiaal komen (harde grens: geen effectclaims). Gebruik het alleen als reden om de ranglijst verbergbaar te maken en de wedstrijd laagdrempelig te houden.

Afgeleide hypotheses (niet bronvast, in de pilot toetsen):
- Vmbo: korte opdrachten, veel visueel, actie en tempo werken waarschijnlijk beter dan veel tekst. Leesniveau is hier de grootste drempel (B1 blijkt dan eerder B1-laag). Een publieke ranglijst kan hier sterk motiveren, maar ook leiden tot ruzie of afhaken bij onderaan staan. Verbergbaar en "top 3 plus iedereen klaar" houdt dit hanteerbaar.
- Havo/vwo: tolereert meer tekst, maar kan sneller "gokken" of de regels testen (de scoreregel dat gokken niet loont, is hier relevant). Meer behoefte aan inhoudelijke uitleg achteraf dan aan spelelementen. Cynisme tegenover "gamified" lessen is mogelijk.
- Mbo: grotere leeftijdsspreiding (16 tot 20 en ouder, sommigen werken al), meer praktijkgerichte vragen ("wat doe jij als je eerste zorgtoeslag...") werken beter dan schoolse vragen. Lestijden zijn langer en gaan vaak over meerdere uren, apparaten zijn vaker eigen laptops (zie Gilde), en de les moet los kunnen staan van een rooster. Mbo-studenten van 18 plus zijn de directe doelgroep: de les gaat over hun eigen situatie.
- Tweetallen op één telefoon: één leerling beheert het scherm, de ander kijkt mee. Dat leidt vaak tot een dominante speler. Een "wissel elke kamer"-prompt kan dit verzachten (ontwerp-idee, niet getoetst).

## 8. Eisen (must-haves)

Technisch en netwerk
1. Werkt in de gangbare browsers op Chromebook, Windows, macOS, iPad, Android en iOS, zonder installatie, zonder app, zonder account.
2. Alleen HTTPS op poort 443, geen andere poorten, geen derde domeinen (geen CDN-fonts, geen analytics, geen embeds) op leerling- en digiboardpagina's.
3. Eigen, neutraal domein voor de relay en pagina's, niet een kale workers.dev- of pages.dev-naam, en een korte lijst "dit domein moet door het filter" voor school-ICT.
4. Automatische terugval van WebSocket naar long polling of server-sent events, heartbeat elke 20 tot 30 seconden, automatisch opnieuw verbinden en hervatten zonder voortgangsverlies.
5. Netwerktestpagina voor docent en ICT (groen of rood in 10 seconden).
6. Terugval zonder verbinding met resultaatcodes en een lesvariant die zonder relay speelbaar blijft (staat al, blijft prioriteit).
7. Speeltijd 30 tot 35 minuten, pauzeerknop voor de docent, hervatten dezelfde dag of de volgende dag.
8. De laptopvariant is volwaardig, want op ruim de helft van de vo-scholen liggen telefoons in de kluis of thuis. Op telefoon speelbaar zonder dat dit de enige route is.

Privacy
9. Geen persoonsgegevens, geen vrije tekst, geen accounts, geen e-mailadressen, geen apparaat-ID, geen fingerprint, geen tracking, geen cookies buiten het strikt noodzakelijke.
10. Teamnamen alleen uit de vaste lijst. Les- en sessiecodes willekeurig, zonder school- of klasnaam (Durable Object-ID wordt buiten de EU gelogd).
11. Jurisdictie "eu" voor Durable Objects, IP-adressen niet opslaan of loggen in eigen code, alle lesgegevens wissen na de les met vangnetalarm.
12. Korte privacyverklaring in B1-Nederlands plus een A4 voor school-ICT: wat wordt verwerkt, wat niet, waar, hoe lang, welke leverancier (Cloudflare), en een uitspraak dat er geen persoonsgegevens worden verwerkt (na jurist-akkoord).

Toegankelijkheid
13. Informatie nooit alleen met kleur of alleen met geluid, contrast minimaal 4,5:1 (3:1 voor grote tekst), tekst tot 200% schaalbaar, grote tikdoelen, toetsenbordbediening, "minder beweging"-optie, digibord leesbaar zonder geluid.
14. Optie voor extra tijd of verborgen timer op het eigen scherm. Tijd blijft alleen tiebreak.

Didactiek en docent
15. Eén link en een code of QR om te starten, geen voorbereiding, geen leerlinglijsten.
16. Ranglijst verbergbaar, stille modus, pauzeknop, docent houdt de regie.
17. Geen effectclaims in welk materiaal ook ("bewezen", "effectief"), B1 in alle leerlingteksten.

## 9. Risico's

1. WebSockets of het domein worden op een deel van de scholen geblokkeerd, en pas in de les ontdekt. Impact hoog, kans onbekend. Mitigatie: terugval, netwerktest, vooraf testen op de pilotscholen.
2. Telefoons zijn niet beschikbaar (kluis of thuis), en de docent wil of mag geen uitzondering maken. Impact hoog. Mitigatie: volwaardige laptopvariant, docentinstructie over "lesdoel"-uitzondering.
3. Chromebooks met schoolbeheer of mbo-laptops met eigen beveiligingspakketten blokkeren onbekende sites (Gilde noemt zelf dat beveiligingspakketten sites kunnen blokkeren). Mitigatie: IT-lijst, test.
4. Een school-ICT vraagt om een verwerkersovereenkomst en wij kunnen die niet of onvolledig bieden. Impact: school haakt af. Mitigatie: heldere "geen persoonsgegevens"-onderbouwing, jurist-akkoord, eventueel een lichte eigen overeenkomst op basis van het Model.
5. IP-adressen en Cloudflare-logging maken de claim "geen persoonsgegevens" kwetsbaar. Mitigatie: jurist, formulering "we slaan geen persoonsgegevens op" in plaats van "er is geen verwerking".
6. DurableObjectId buiten de EU gelogd: een kritische ICT-er kan dit zien als doorgifte buiten de EER. Mitigatie: willekeurige ID's en eerlijke vermelding.
7. De les loopt uit (45 minuten of minder, wisseltijd), de wedstrijd is niet af. Mitigatie: speeltijd 30 tot 35 minuten, pauzeren.
8. Ranglijst veroorzaakt onrust, uitlachen of afhaken, vooral in vmbo en bij zwakkere lezers. Mitigatie: verbergbaar, top 3 in plaats van volledige lijst, positieve framing, geen "laatste" tonen.
9. Gokken en "regels testen" ondermijnen de wedstrijd (de scoreregels zijn hiertegen ontworpen), maar tweetallen kunnen elkaar nog steeds overnemen of kopiëren tussen teams. Mitigatie: willekeurige vraagvolgorde per team (idee).
10. Toegankelijkheid: kleurenblinde leerlingen of leerlingen met dyslexie vallen uit door ontwerpkeuzes in de racebaan. Mitigatie: WCAG-checklist en test met simulatietools.
11. Bewering over onderzoek: de wetenschappelijke literatuur over ranglijsten is gemengd (zie 7). Elke claim over "motivatie" of "leren" is een risico.
12. Afhankelijkheid van één leverancier (Cloudflare gratis plan): limieten of voorwaarden kunnen veranderen. Mitigatie: monitoren, exportplan.
13. Dit onderzoek heeft veel gaten (AP, Kennisnet-HTML, ACM niet bereikbaar). Beslissingen op basis van dit document zonder jurist- en ICT-validatie zijn een risico.

## 10. Open vragen voor een jurist of school-ICT

Voor een jurist (privacy en onderwijsrecht)
1. Is een IP-adres dat tijdelijk door Cloudflare wordt verwerkt bij een WebSocket-verbinding van een leerling een persoonsgegeven in de zin van de AVG, en maakt het ons (of Cloudflare) een verwerker voor de school? Zo ja, kunnen wij volstaan met een verwijzing naar Cloudflare als subverwerker?
2. Is de wedstrijdmodus, met teamnaam uit een vaste lijst, sessiecode en voortgang, volledig buiten de AVG, of is er sprake van pseudonieme gegevens (overweging 26) zolang de docent weet wie welk team is?
3. Moeten wij zelf een verwerkersovereenkomst aanbieden (op basis van het Model Verwerkersovereenkomst) of is een privacyverklaring met "geen persoonsgegevens" voldoende voor scholen die zich aan het Privacyconvenant Onderwijs houden? Moeten wij zelf aansluiten als "deelnemer" of "medestander" bij het convenant, en wat is het effect op scholen?
4. Is het gebruik van het DurableObjectId (buiten de EU gelogd) een doorgifte buiten de EER en wat is dan nodig (SCC's, Data Privacy Framework van Cloudflare)?
5. Is localStorage of sessionStorage voor sessieherstel "strikt noodzakelijk" onder artikel 11.7a Telecommunicatiewet, of is toestemming nodig? Geldt dit anders voor minderjarigen?
6. Welke leeftijdsgrens voor toestemming geldt in Nederland onder artikel 8 AVG (UAVG), en speelt dit voor een dienst zonder accounts?
7. Valt een gratis, door een stichting aangeboden lesspel onder het Besluit digitale toegankelijkheid overheid, de Wgbh/cz of de Europese toegankelijkheidswet (EAA), en is een toegankelijkheidsverklaring verplicht?
8. Zijn de stichting of het team aansprakelijk als een les door een storing uitvalt of als een leerling aanstoot neemt aan een teamnaam?
9. Wat is de status van een gratis dienst in aanbestedingsregels van scholen, en is een DPIA nodig bij scholen die ons gebruiken? Wie moet die doen?

Voor school-ICT (pilot, ook te gebruiken in de intake)
1. Welke browsers en versies draaien op de leerlinglaptops, Chromebooks en digiborden?
2. Wordt het domein (eigen domein, workers.dev, pages.dev) door het contentfilter geblokkeerd, en onder welke categorie valt het?
3. Zijn WebSocket-verbindingen (wss) naar externe domeinen toegestaan op het leerlingnetwerk en het gastnetwerk, en zit er een transparante proxy of SSL-inspectie tussen?
4. Is er een apart netwerk voor eigen apparaten (BYOD), en mogen leerlingen daarop? Is eduroam in gebruik (vooral relevant voor het mbo en hoger onderwijs)?
5. Wat is het schoolbeleid voor telefoons in de les, en hoe vraagt een docent een uitzondering aan?
6. Heeft de school een eigen toets voor nieuwe leermiddelen (privacy, informatiebeveiliging), en welke documenten wilt u van ons zien?
7. Hoe lang duurt een les werkelijk (40, 45, 50 minuten) en hoeveel van de eerste minuten gaan verloren aan opstarten?
8. Welke digitale toegankelijkheidsafspraken heeft de school (leerlingen met dyslexie, kleurenblindheid, gehoorbeperkingen)?
