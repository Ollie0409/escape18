# Compliancetoets wedstrijdmodus (fase 4a, 12 december 2026)

Wie: Marc, onafhankelijke compliancetoets voor Escape 18. Geen jurist; dit is een toets van tekst tegen code en een voorstel voor de AVG, geen juridisch advies.

Wat: de privacy- en docentteksten van de wedstrijdmodus tegen de code op branch `claude/wedstrijdmodus`, voordat Olivier om akkoord wordt gevraagd.

Code die is nagelezen: platform/core/protocol.js (velden, TTL's), relay-core.js (wat per team blijft), resultcode.js, transport.js (sessionStorage), platform/relay/worker.js, room.js, shared.js, dev-server.mjs, wrangler.toml, platform/speel/app.js, platform/docent/app.js en de lesbrug in de root-config.js (alleen gelezen).

## Oordeel per tekst

| Tekst | Oordeel |
|---|---|
| platform/docs/privacy.html, paragraaf 8 (concept) | Akkoord na wijziging (gedaan) |
| platform/docs/wedstrijdmodus/privacy-site-concept.md | Akkoord na wijziging (gedaan). Eén zin over doorgifte buiten de EER staat tussen haken en wordt pas ingevuld na de controle bij Cloudflare. |
| platform/docs/wedstrijdmodus/docentuitleg.html | Akkoord na wijziging (gedaan). Past nog op één A4 (gecontroleerd met een pdf-afdruk). |
| platform/docs/architecture.html, paragraaf 2b | Akkoord na wijziging (gedaan) |
| Nederlandse teksten in platform/docent/ en platform/speel/ | Akkoord na wijziging (gedaan): het privacyblokje op het docentscherm. De overige nieuwe teksten kloppen met de code. |

## Wat klopt (gecontroleerd in de code)

- Geen vrije tekst: de relay neemt alleen events uit een vaste lijst aan (`cleanEvent`), onbekende velden vallen weg. Een teamnaam gaat alleen als nummer (`{t:'name', i}`), nooit als tekst.
- Bewaartermijn: één wekker per klas, 12 uur na aanmaken of 10 minuten na Les afronden (plus 1 seconde). De wekker wist alles met `deleteAll()`.
- Logboek: `observability` staat uit; worker.js, room.js en shared.js loggen niets. De lokale dev-server logt alleen de startregel.
- Geen cookies: er is geen cookiecode in platform/. Leerling- en docentscherm gebruiken alleen sessionStorage.
- EU: `JURISDICTION = "eu"` in wrangler.toml, klasobjecten via `CLASSES.jurisdiction('eu')`.
- Onderzoekslogboek uit in een wedstrijd: relay-core zet `research` op false, het leerlingscherm laadt de les dan zonder `&r=1`, en de lesbrug stuurt zonder `&r=1` niets naar de Google Sheet.
- IP-adres: de Worker leest alleen `CF-Connecting-IP`, en alleen als sleutel voor de tellers tegen misbruik. Het gaat niet naar de database.

## Wat niet klopte, en wat is aangepast

Teksten:

1. privacy.html 8.3: de tabel miste gegevens die de relay wel bewaart: huidige kamer, tellingen per kamer, wanneer een team voor het laatst iets stuurde, of het verbonden is, berichtnummers, hoe vaak een team van naam wisselde, aanmaak- en vervaltijd en stand van de klas. Ook ontbrak bij "gooit de relay weg" het onderwerp dat het tweetal nog wil leren (`wish`). Aangevuld.
2. privacy.html 8.3: "meteen bij start, pauze en einde" was te smal; ook een wijziging van de timer (+5 min) en van de les wordt meteen opgeslagen. Aangepast.
3. privacy.html 8.4 en de sitetekst: "de tellers verdwijnen vanzelf" klopte maar half. Een IP-adres bleef in het werkgeheugen tot hetzelfde adres terugkwam, de lijst vol was (2000) of Cloudflare het geheugen opruimde; dat kan uren zijn. Code aangepast (zie hieronder), tekst nu precies. Ook de grens voor het reservekanaal (600 per 10 minuten per adres) en dat de docentsleutel in het adres van de verbinding staat, zijn toegevoegd.
4. privacy.html 8.5: "uiterlijk 12 uur" belooft meer dan Escape 18 kan sturen: de wekker staat op 12 uur plus 1 seconde en kan bij Cloudflare later afgaan. Nu: "12 uur nadat die is aangemaakt", met die kanttekening. Zelfde aanpassing in de docentuitleg.
5. privacy.html 8.6: de lijst van wat in sessionStorage staat was onvolledig (ook les, soort les, nummer van de teamnaam, vinkje onderzoekslogboek). Niet genoemd was dat de les zelf haar voortgang in localStorage bewaart (bestaand gedrag, beschreven op de privacypagina van de site). Aangevuld, plus een zin over de CSV die de docent kan downloaden.
6. privacy.html 8.7: de inhoud van de resultaatcode was onvolledig (ook kamers totaal, percentage eerste keer goed, hints, maximum van de check). Aangevuld.
7. privacy.html 8.2 en de sitetekst: doorgifte buiten de EER ontbrak (Cloudflare is Amerikaans; de Worker kan in elk datacentrum draaien). Toegevoegd, met de controle als open punt.
8. privacy.html 8.1 en 8.8: minderjarigen (ook jonger dan 16) en de rollen waren niet uitgewerkt. Toegevoegd als voorstel.
9. Docentscherm, privacyblokje: "Teams heten Team 1, Team 2" klopt niet in een wedstrijd. Nu: zodra de wedstrijdkeuze aan staat, noemt het blokje beide manieren (gewone les: Team 1, Team 2; wedstrijd: een naam uit een vaste lijst, geen eigen naam). Zonder wedstrijdkeuze blijft de oude zin. E2e-test in wedstrijd.spec.mjs.
10. Docentuitleg: "Een fout antwoord kost niets ... Gokken loont dus niet" sprak zichzelf tegen. Nu: "Wie gokt en het fout heeft, krijgt voor die vraag geen punten meer."
11. architecture.html 2b: de docentsleutel staat ook in de query van `/api/poll`; de IP-regel en de nieuwe keuze hieronder zijn bijgewerkt.

Code (met tests, alles groen):

- Keuze (omkeerbaar): in een wedstrijd bewaart de relay de score van de start- en eindcheck en de twee scores van 1 tot 5 niet meer. Die tellen niet voor punten, het bord toont ze niet, en de mening werd nergens op het docentscherm getoond. relay-core negeert in een wedstrijd de events `check` en `pupil_feedback` (het bericht wordt wel bevestigd). Het docentscherm toont in een live wedstrijd geen kolommen Voortoets en Natoets (ook niet in de CSV), en de wedstrijdresultaatcode van 12 tekens draagt geen checkscores meer. De les zelf is niet aangeraakt; een gewone les werkt als voorheen. Terugdraaien: de twee regels `if (isWedstrijd(C)) return false;` in relay-core.js, `checksCol()` in docent/app.js en `pre: null, post: null` in speel/app.js. Tests: wedstrijd.test.mjs (relay) en wedstrijd.spec.mjs (code en tabel).
- Teller tegen misbruik (shared.js `makeRateLimiter`): een IP-adres valt nu uit het werkgeheugen bij het eerste verzoek nadat de telling van 10 minuten voorbij is. Test in shared.test.mjs. Dit hoort bij de harde regel over wissen.
- Precache-stempel opgehoogd, omdat schermbestanden veranderden.

Niet aangepast, wel gezien: privacy.html paragraaf 1 tot 3 (al goedgekeurde tekst) zeggen nog "16 tot 18 jaar", "relay-geheugen", alleen "Team 3 Oranje" als teamlabel en "geen live relay". Dat klopt zolang de relay uit staat, maar niet meer zodra hij aangaat. Opgenomen als punt d in 8.9.

## AVG in het kort (voorstel, geen juridische zekerheid)

- **Persoonsgegevens:** voor Escape 18 zijn team-id en teamnaam niet aan een persoon te koppelen, voor de docent binnen de klas wel. Het IP-adres is een persoonsgegeven. Dus: behandelen als mogelijk persoonsgegevens.
- **Rollen:** Escape 18 bepaalt doel en middelen van de relay en is zelfstandig verwerkingsverantwoordelijke, in lijn met het besluit van 1 december 2026. Cloudflare is verwerker van Escape 18. De school levert geen gegevens aan.
- **Verwerker op een gratis account:** Cloudflare heeft een Data Processing Addendum. Of dat automatisch geldt voor een gratis account, is niet nagegaan. Eerst controleren.
- **Doorgifte:** opslag van het klasobject in de EU (als de jurisdictie op het gratis plan werkt). De Worker kan in elk datacentrum draaien, en Cloudflare is een Amerikaans bedrijf. Doorgifte buiten de EER is dus mogelijk; de basis daarvoor (standaardcontractbepalingen, EU-VS Data Privacy Framework) moet uit de voorwaarden van Cloudflare blijken.
- **IP-adressen:** elke webserver verwerkt ze kort om te kunnen antwoorden. Eerlijk zeggen: Cloudflare ziet ze, de relay telt er kort mee in het werkgeheugen, Escape 18 bewaart ze niet.
- **Minderjarigen:** grondslag gerechtvaardigd belang, niet toestemming; de leeftijdsgrens van 16 voor toestemming speelt dan niet. Het belang van kinderen weegt wel extra zwaar, en dat pleit voor de minimalisatie hierboven.
- **DPIA:** geen profilering of beoordeling met gevolgen; korte bewaartermijn; geen identiteit. Een volledige DPIA lijkt niet nodig, zoals in paragraaf 4.

## Voor Olivier om te beslissen

1. Rol en grondslag uit 8.8: Escape 18 verwerkingsverantwoordelijke, Cloudflare verwerker, gerechtvaardigd belang. Akkoord?
2. Als de EU-jurisdictie of de verwerkersvoorwaarden niet gelden op het gratis plan: Workers Paid (5 dollar per maand) of geen live relay?
3. Keuze (omkeerbaar): geen checkscores en geen mening in de wedstrijd bewaren. Houden of terugdraaien?
4. In een gewone les bewaart de relay de twee scores van 1 tot 5 wel, maar het docentscherm toont ze nergens. Ook daar weglaten?
5. Bij livegang: paragraaf 1 tot 3 van de privacynotitie en de privacypagina van de site samen bijwerken.
