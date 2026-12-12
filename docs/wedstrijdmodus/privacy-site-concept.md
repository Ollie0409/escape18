<!-- CONCEPT, wacht op akkoord van Olivier. Niet in de live privacy.html zetten voor zijn akkoord en voor de relay online staat. -->

# Concept: tekst voor de privacypagina van de site (wedstrijdmodus en live verbinding)

**Concept, wacht op akkoord van Olivier.** Dit is een voorstel voor de privacypagina van de live site (`privacy.html` in de root). Die pagina is in fase 4a niet aangeraakt. Zet deze tekst er pas in als de relay online gaat, na de checks onderaan.

Plek: een nieuw blok na "Het docentendashboard (testversie)" en voor "Als u meer informatie over een les vraagt". Nieuw item in de inhoudslijst: "Live en wedstrijd". Schrijfwijze zoals de rest van de pagina: ik-vorm, u-vorm voor de lezer.

Feiten komen uit de code op branch `claude/wedstrijdmodus` (platform/relay/worker.js, room.js, shared.js, wrangler.toml, platform/core/protocol.js, relay-core.js, resultcode.js en transport.js) en staan uitgebreider in platform/docs/privacy.html, paragraaf 8. Nagelezen in de compliancetoets van 12 december 2026 (compliancetoets.md).

---

## Nederlands

### Live meekijken en de wedstrijd

Bij een les via het platform kan de docent live meekijken. In de wedstrijdmodus spelen tweetallen als team tegelijk dezelfde les, met een scorebord op het digibord. Daarvoor sturen de leerlingschermen hun voortgang naar een kleine server, de relay. De relay geeft de stand door aan het docentenscherm. In de wedstrijdmodus staat het onderzoekslogboek altijd uit: er gaat dan niets naar de Google Sheet.

**Wat de relay bewaart.** Per klas: de klascode, een geheime sleutel voor het docentenscherm, welke les, de speeltijd, de timer en of de les bezig of afgerond is. Per team: een willekeurige code, een teamnummer en een kleur. In de wedstrijd ook een teamnaam uit een vaste lijst van 40 namen. Daarvan bewaart de relay alleen het nummer; een team kan geen eigen naam typen. Verder per team: per vraag of het eerste antwoord goed was en of er een hint bij was, hoeveel pogingen, in de wedstrijd ook welke antwoordoptie het team als eerste koos (alleen de code van de optie, nooit een getypt antwoord; alleen de docent ziet het, als percentage per vraag), in welke kamer het team is, welke kamers klaar zijn, of het slot openging, of de les uitgespeeld is, de speeltijd, en de tijdstippen van binnenkomen, het laatste bericht, de laatste punten en klaar zijn. Die tijdstippen zijn er voor het overzicht van de docent en voor de rangorde bij een gelijke stand. In een gewone les bewaart de relay ook de score van de start- en eindcheck (bijvoorbeeld 3 van 4) en, als het tweetal die geeft, de twee scores van 1 tot 5 aan het eind. In de wedstrijd bewaart de relay die niet: ze tellen daar niet mee.

**Wat de relay niet bewaart.** Welke optie een team koos, hoeveel seconden een vraag duurde, welk onderwerp het tweetal nog wil leren, namen, e-mailadressen, tekst die leerlingen typen, IP-adressen. Er zijn geen accounts en geen cookies.

**Waar.** Bij Cloudflare: een Cloudflare Worker en per klas één opslagobject (Durable Object), ingesteld op opslag binnen de EU. Cloudflare verwerkt de klas voor mij, als verwerker. Een verbinding komt eerst binnen bij het netwerk van Cloudflare, dat datacentra over de hele wereld heeft. Dat kan ook buiten de EU zijn. Cloudflare is een Amerikaans bedrijf en kan gegevens ook buiten de Europese Economische Ruimte verwerken. [Na de controle invullen: hoe Cloudflare dat regelt, bijvoorbeeld standaardcontractbepalingen en het EU-VS Data Privacy Framework.]

**Internetadres.** Zoals elke webserver krijgt Cloudflare het internetadres (IP-adres) van het apparaat. De relay gebruikt dat adres alleen kort in het werkgeheugen, om te tellen hoeveel klassen en verbindingen er per adres bijkomen in 10 minuten, als grens tegen misbruik. Ik bewaar het niet. Het logboek van de relay staat uit.

**Hoe lang.** Tien minuten nadat de docent op Les afronden drukt, wist de relay de hele klas. Rondt de docent niet af, dan gebeurt dat 12 uur nadat de klas is aangemaakt. Daarna bestaat de klascode niet meer.

**Op het apparaat.** De browser bewaart de teamcode, de eigen voortgang en punten en berichten die nog niet zijn aangekomen in de sessieopslag van het tabblad. Die verdwijnt als het tabblad sluit. De les zelf bewaart haar voortgang op het apparaat zoals hierboven beschreven.

**Zonder verbinding.** Werkt de verbinding niet, dan laat elk team aan het eind een resultaatcode zien. Daarin staan alleen getallen: de les, aantallen goed, hints en kamers, de speeltijd, in een gewone les de checkscores, en in de wedstrijd het nummer van de teamnaam. De docent typt de code over. Die gaat niet naar een server.

**Grondslag.** Gerechtvaardigd belang (AVG art. 6 lid 1 onder f): de docent kan de les live volgen en de klas kan een wedstrijd spelen. De leerlingen zijn vaak jonger dan 18 en soms jonger dan 16. Daarom bewaart de relay geen namen en geen tekst, alleen wat nodig is, en zijn de gegevens kort na de les weg.

---

## English (same content, for the English part of the page)

### Live view and the class competition

In a lesson through the platform the teacher can follow the class live. In competition mode, pairs play the same lesson at the same time as teams, with a scoreboard on the classroom screen. For this, the pupil screens send their progress to a small server, the relay. The relay passes the scores on to the teacher screen. In competition mode the research log is always off: nothing goes to the Google Sheet.

**What the relay keeps.** Per class: the class code, a secret key for the teacher screen, which lesson, the playing time, the timer and whether the lesson is running or ended. Per team: a random code, a team number and a colour. In the competition also a team name from a fixed list of 40 names. The relay keeps only its number; a team cannot type a name of its own. Also per team: per question whether the first answer was right and whether a hint was used, the number of tries, which room the team is in, which rooms are done, whether the lock opened, whether the lesson was finished, the playing time, and the times of joining, the last message, the last points and finishing. These times are for the teacher's overview and to rank teams with equal points. In a regular lesson the relay also keeps the score of the start and end check (for example 3 of 4) and, if the pair gives them, the two scores from 1 to 5 at the end. In the competition the relay does not keep these: they do not count there.

**What the relay does not keep.** Which option a team chose, how many seconds a question took, which topic the pair still wants to learn, names, email addresses, text that pupils type, IP addresses. There are no accounts and no cookies.

**Where.** At Cloudflare: a Cloudflare Worker and one storage object (Durable Object) per class, set to storage within the EU. Cloudflare processes the class for me, as a processor. A connection first reaches the Cloudflare network, which has data centres around the world. That can also be outside the EU. Cloudflare is a US company and may also process data outside the European Economic Area. [Fill in after the check: how Cloudflare arranges this, for example standard contractual clauses and the EU-U.S. Data Privacy Framework.]

**Internet address.** Like any web server, Cloudflare receives the internet address (IP address) of the device. The relay uses that address only briefly in memory, to count how many classes and connections come from one address in 10 minutes, as a limit against misuse. I do not keep it. The relay's log is off.

**How long.** Ten minutes after the teacher taps End lesson, the relay deletes the whole class. If the teacher does not end it, this happens 12 hours after the class was created. After that the class code no longer exists.

**On the device.** The browser keeps the team code, the team's own progress and points and messages that have not arrived yet in the tab's session storage. It is gone when the tab closes. The lesson itself keeps its progress on the device as described above.

**Without a connection.** If the connection does not work, each team shows a result code at the end. It holds only numbers: the lesson, counts of right answers, hints and rooms, the playing time, in a regular lesson the check scores, and in the competition the number of the team name. The teacher types the code in. It is not sent to a server.

**Legal basis.** Legitimate interest (GDPR Art. 6(1)(f)): the teacher can follow the lesson live and the class can play a competition. The pupils are often under 18 and some under 16. That is why the relay keeps no names and no text, only what is needed, and the data are gone shortly after the lesson.

---

## Checks voor deze tekst live gaat

1. EU-jurisdictie op het gratis plan van Cloudflare: werkt `CLASSES.jurisdiction('eu')` bij de eerste deploy? Zo niet, dan klopt "opslag binnen de EU" niet en moet de zin eruit of moet het betaalde plan aan (besluit Olivier).
2. Verwerkersvoorwaarden van Cloudflare voor een gratis account: gelden ze automatisch? Pas dan klopt "als verwerker" zonder voorbehoud. Vul daarbij de zin tussen haken in bij **Waar** (doorgifte buiten de EER).
3. Wat Cloudflare zelf aan technische logs bijhoudt met `observability` uit: niet getoetst.
4. Grondslag en rol: voorstel, besluit van Olivier.
5. Het privacyblokje op het docentscherm (platform/docent/index.html) noemt sinds de compliancetoets beide manieren van teamnamen zodra de wedstrijdkeuze aan staat. Controleer bij livegang of het nog klopt met deze tekst.
