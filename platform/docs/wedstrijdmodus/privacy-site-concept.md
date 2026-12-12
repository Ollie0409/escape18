<!-- CONCEPT, wacht op akkoord van Olivier. Niet in de live privacy.html zetten voor zijn akkoord en voor de relay online staat. -->

# Concept: tekst voor de privacypagina van de site (wedstrijdmodus en live verbinding)

**Concept, wacht op akkoord van Olivier.** Dit is een voorstel voor de privacypagina van de live site (`privacy.html` in de root). Die pagina is in fase 4a niet aangeraakt. Zet deze tekst er pas in als de relay online gaat, na de checks onderaan.

Plek: een nieuw blok na "Het docentendashboard (testversie)" en voor "Als u meer informatie over een les vraagt". Nieuw item in de inhoudslijst: "Live en wedstrijd". Schrijfwijze zoals de rest van de pagina: ik-vorm, u-vorm voor de lezer.

Feiten komen uit de code op branch `claude/wedstrijdmodus` (platform/relay/worker.js, room.js, shared.js, wrangler.toml, platform/core/protocol.js en relay-core.js) en staan uitgebreider in platform/docs/privacy.html, paragraaf 8.

---

## Nederlands

### Live meekijken en de wedstrijd

Bij een les via het platform kan de docent live meekijken. In de wedstrijdmodus spelen tweetallen als team tegelijk dezelfde les, met een scorebord op het digibord. Daarvoor sturen de leerlingschermen hun voortgang naar een kleine server, de relay. De relay geeft de stand door aan het docentenscherm. In de wedstrijdmodus staat het onderzoekslogboek altijd uit: er gaat dan niets naar de Google Sheet.

**Wat de relay bewaart.** Per klas: de klascode, een geheime sleutel voor het docentenscherm, welke les, de speeltijd en de timer. Per team: een willekeurige code, een teamnummer en een kleur. In de wedstrijd ook een teamnaam uit een vaste lijst van 40 namen. Daarvan bewaart de relay alleen het nummer; een team kan geen eigen naam typen. Verder per team: per vraag of het eerste antwoord goed was en of er een hint bij was, hoeveel pogingen, welke kamers klaar zijn, of het slot openging, of de les uitgespeeld is, de speeltijd, de score van de start- en eindcheck (bijvoorbeeld 3 van 4) en, als het tweetal die geeft, de twee scores van 1 tot 5 aan het eind. En de tijdstippen van binnenkomen, de laatste punten en klaar zijn, voor de rangorde bij een gelijke stand.

**Wat de relay niet bewaart.** Welke optie een team koos, hoeveel seconden een vraag duurde, namen, e-mailadressen, tekst die leerlingen typen, IP-adressen. Er zijn geen accounts en geen cookies.

**Waar.** Bij Cloudflare: een Cloudflare Worker en per klas één opslagobject (Durable Object), ingesteld op opslag binnen de EU. Cloudflare verwerkt de klas voor mij, als verwerker. Een verbinding komt eerst binnen bij het netwerk van Cloudflare, dat datacentra over de hele wereld heeft. Cloudflare ziet daarbij technisch het internetadres (IP-adres). De relay gebruikt dat adres alleen even in het werkgeheugen, om te tellen hoeveel klassen en verbindingen er per adres bijkomen, als grens tegen misbruik. Ik bewaar het niet. Het logboek van de relay staat uit.

**Hoe lang.** Tien minuten nadat de docent op Les afronden drukt, wist de relay de hele klas. Rondt de docent niet af, dan gebeurt dat uiterlijk 12 uur nadat de klas is aangemaakt. Daarna bestaat de klascode niet meer.

**Op het apparaat.** De browser bewaart de teamcode, de eigen punten en berichten die nog niet zijn aangekomen in de sessieopslag van het tabblad. Die verdwijnt als het tabblad sluit.

**Zonder verbinding.** Werkt de verbinding niet, dan laat elk team aan het eind een resultaatcode zien. Daarin staan alleen getallen: de les, aantallen goed, hints en kamers, de checkscores, de speeltijd en in de wedstrijd het nummer van de teamnaam. De docent typt de code over. Die gaat niet naar een server.

**Grondslag.** Gerechtvaardigd belang (AVG art. 6 lid 1 onder f): de docent kan de les live volgen en de klas kan een wedstrijd spelen. Daarvoor zijn geen namen nodig, en de gegevens verdwijnen kort na de les.

---

## English (same content, for the English part of the page)

### Live view and the class competition

In a lesson through the platform the teacher can follow the class live. In competition mode, pairs play the same lesson at the same time as teams, with a scoreboard on the classroom screen. For this, the pupil screens send their progress to a small server, the relay. The relay passes the scores on to the teacher screen. In competition mode the research log is always off: nothing goes to the Google Sheet.

**What the relay keeps.** Per class: the class code, a secret key for the teacher screen, which lesson, the playing time and the timer. Per team: a random code, a team number and a colour. In the competition also a team name from a fixed list of 40 names. The relay keeps only its number; a team cannot type a name of its own. Also per team: per question whether the first answer was right and whether a hint was used, the number of tries, which rooms are done, whether the lock opened, whether the lesson was finished, the playing time, the score of the start and end check (for example 3 of 4) and, if the pair gives them, the two scores from 1 to 5 at the end. And the times of joining, the last points and finishing, to rank teams with equal points.

**What the relay does not keep.** Which option a team chose, how many seconds a question took, names, email addresses, text that pupils type, IP addresses. There are no accounts and no cookies.

**Where.** At Cloudflare: a Cloudflare Worker and one storage object (Durable Object) per class, set to storage within the EU. Cloudflare processes the class for me, as a processor. A connection first reaches the Cloudflare network, which has data centres around the world. Cloudflare technically sees the internet address (IP address). The relay uses that address only briefly in memory, to count how many classes and connections come from one address, as a limit against misuse. I do not keep it. The relay's log is off.

**How long.** Ten minutes after the teacher taps End lesson, the relay deletes the whole class. If the teacher does not end it, this happens at the latest 12 hours after the class was created. After that the class code no longer exists.

**On the device.** The browser keeps the team code, the team's own points and messages that have not arrived yet in the tab's session storage. It is gone when the tab closes.

**Without a connection.** If the connection does not work, each team shows a result code at the end. It holds only numbers: the lesson, counts of right answers, hints and rooms, the check scores, the playing time and, in the competition, the number of the team name. The teacher types the code in. It is not sent to a server.

**Legal basis.** Legitimate interest (GDPR Art. 6(1)(f)): the teacher can follow the lesson live and the class can play a competition. No names are needed for this, and the data are gone shortly after the lesson.

---

## Checks voor deze tekst live gaat

1. EU-jurisdictie op het gratis plan van Cloudflare: werkt `CLASSES.jurisdiction('eu')` bij de eerste deploy? Zo niet, dan klopt "opslag binnen de EU" niet en moet de zin eruit of moet het betaalde plan aan (besluit Olivier).
2. Verwerkersvoorwaarden van Cloudflare voor een gratis account: gelden ze automatisch? Pas dan klopt "als verwerker" zonder voorbehoud.
3. Wat Cloudflare zelf aan technische logs bijhoudt met `observability` uit: niet getoetst.
4. Grondslag en rol: voorstel, besluit van Olivier.
5. De zin "Teams heten Team 1, Team 2 en zo verder, met een kleur" in het privacyblokje op het docentscherm (platform/docent/index.html) klopt niet voor de wedstrijd (daar krijgen teams een naam uit de lijst). Bijwerken samen met deze tekst.
