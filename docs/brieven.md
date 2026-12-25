# Wat wil deze brief? (verborgen proef, 23 december 2026)

Eén manier om elke brief te lezen: vijf vragen op vijf vingers (Van wie? Wat doen? Wanneer? Echt? Hulp?). De stukken van de brief zijn genummerd. De klas antwoordt op "Waar staat het?" met zoveel vingers als het nummer. Een vuist betekent: het staat er niet.

Acht verzonnen brieven: vier korte (ongeveer A2) en vier in echte brieventaal (B1 tot B2). Brief 4 en 8 zijn nep. Bouwen: `python3 tools/lesfabriek/brieven.py`. Teksten: `tools/lesfabriek/brieven.json`. De Vlaamse versie is de Nederlandse plus een woordenlijst en twee hulpregels.

`<land>-eigen-brief.html`: een docent plakt een eigen brief, wijst de vijf antwoorden aan en gebruikt hetzelfde bord en blad. Er wordt niets verstuurd. Bewaren kan alleen als bestand op de eigen computer.

## Waarom geen meerkeuze

Een klein taalmodel kreeg de vragen zonder de brieven. Zo zie je of gezond verstand genoeg is. Het is een snelle toets met één model, geen meting bij leerlingen.

| Versie | Goed zonder brief | Goed met brief |
|---|---|---|
| Meerkeuze, eerste versie (kans is ongeveer 15) | 29 van 40 | 40 van 40 |
| Meerkeuze, foute antwoorden uit de brief zelf | 33 van 40 | 38 van 40 |
| "Waar staat het?", eerste volgorde | 29 van 40 met een vast patroon (1, 3, 3, vuist, 5) | Nederlands 39, Duits 38 van 40 |
| "Waar staat het?", volgorde per brief anders | 25 van 40 met het beste vaste patroon | niet opnieuw gemeten |

De twee vragen waar het model afweek, zijn daarna aangepast.

**Let op:** ook een nummer kun je dus gokken. Van de 25 komen er 14 uit "Van wie?" (altijd stuk 1) en "Echt?" (meestal een vuist). Daarom leest iemand na het vingers opsteken de woorden voor. Het nummer alleen bewijst niet dat een leerling de brief snapt.

## Nog controleren

- Geen docent las of gebruikte dit. De Vlaamse en Duitse tekst zijn niet door een docent uit dat land gelezen.
- Of de genoemde Vlaamse ontwikkelingsdoelen voor nieuwkomers de geldende versie zijn, is niet bevestigd.
- Bronnen van de hulpregels staan bij `help` in het databestand (gelezen op 23 december 2026).

Hieronder de twee kritische controles van eerdere versies. Ze gaan deels over de meerkeuzeversie. Alle MUST-punten zijn verwerkt of met de meerkeuze verdwenen.

## Eerste controle

Note: brieven.py asserts that every vl replace source still occurs, so remove pairs whose nl source changes.

### MUST

| file key | letter id | old | new | reason |
|---|---|---|---|---|
| vl | sheet (set.replace) | ISK ... -> "OKAN, PAV en Nederlands in de B-finaliteit, buso en NT2" | "OKAN, PAV en Nederlands in de arbeidsmarktfinaliteit, buso en NT2" | "B-finaliteit" bestaat niet: doorstroom, dubbele en arbeidsmarktfinaliteit. |
| vl | replace list | pairs Gemeente->Stad (both), gemeentehuis->stadhuis, De gemeente->De stad, de gemeente->de stad | delete these 5 pairs; replace "Raadhuisplein 1" -> "Gemeenteplein 1" | "Stad Lindedorp" is wrong for a village. "Gemeente" and "gemeentehuis" are normal Flemish. |
| nl | tandarts q3 | (no p) | p: "Wanneer is de afspraak?" | The hand question also asks "vóór welke dag", so 8 maart can be defended. |
| de | zahnarzt q3 | (no p) | p: "Wann ist der Termin?" | Same: 8. März can be defended. |
| nl | tandarts q4 w | De naam van Sam staat erin. Er is geen haast en geen code. Twijfel je? Bel de tandarts zelf. | De naam van Sam staat erin. Sam hoeft nu niets te betalen. Er is geen code. Twijfel je? Zoek zelf het nummer en bel. | There is a deadline and a fee, so "geen haast" is arguable. Do not trust a number from the letter. |
| de | zahnarzt q4 w | Sams Name steht darin. Es gibt keine Eile und keinen Code. Unsicher? Ruf selbst beim Zahnarzt an. | Sams Name steht darin. Sam muss jetzt nichts zahlen. Es gibt keinen Code. Unsicher? Such selbst die Nummer und ruf an. | Same. |
| nl | tandarts words | uiterlijk maandag / maandag mag nog, dinsdag is te laat | uiterlijk maandag om 10 uur / om 10 uur mag het nog, later niet | False here: Monday after 10 is already too late. |
| de | zahnarzt words | spätestens am Montag / Montag geht noch, Dienstag ist zu spät | spätestens am Montag um 10 Uhr / um 10 Uhr geht es noch, später nicht | Same. |
| nl | overzicht wat | Dit is een overzicht. Het is geen rekening. | Dit is een overzicht. Het is alleen informatie. | "Rekening" (bill) beside "spaarrekening" (account) blocks A2 readers. |
| nl | waarschuwing q3 o[1] | Sam neemt de tijd om het na te kijken | Eerst rustig controleren | Only full sentence among short options: gives the answer away. |
| de | warnung q3 o[1] | Sam nimmt sich Zeit und prüft den Brief | Erst in Ruhe prüfen | Same. |
| nl | waarschuwing q3 w | Haast is een teken van nep. | Grote haast is vaak een teken van nep. | Not strictly true: real letters have deadlines. |
| de | warnung q3 w | Eile ist ein Zeichen für Betrug. | Große Eile ist oft ein Zeichen für Betrug. | Same. |
| nl | waarschuwing q4 w | Eén teken zegt niet alles. Vier samen is genoeg om te stoppen. | Eén teken zegt niet alles. Vier samen is genoeg om te stoppen. Ook echte brieven hebben soms een code. Controleer dus altijd. | Newcomers must not learn that a code means ignore: real fine letters can carry a payment code. |
| de | warnung q4 w | Ein Zeichen reicht nicht. Vier zusammen reichen, um zu stoppen. | Ein Zeichen reicht nicht. Vier zusammen reichen, um zu stoppen. Auch echte Briefe haben manchmal einen Code. Prüf immer. | Same. |
| de | zahnarzt q4, sportpass q4, uebersicht q4, warnung q4 (o) | Er sieht falsch aus | Er sieht nicht echt aus | "Falsch aussehen" means looks wrong or incorrect, not forged. |
| de | uebersicht wat | Das ist eine Übersicht. Es ist keine Rechnung. | das ist eine Übersicht. Es ist keine Rechnung. | After "Guten Tag ...," German continues in lower case. |
| de | uebersicht q3 w | Im Brief stehen zwei Daten. An beiden Tagen muss Sam nichts tun. | Im Brief stehen der 3. März und der 31. Dezember. Bis zu diesen Tagen muss Sam nichts tun. | "Daten" reads as "data" to learners. |
| nl | (top) home | Neem thuis een brief of een mail. Doe de vijf vragen. Laat hem niet in de klas zien. | Wil je thuis oefenen? Stel de vijf vragen bij een brief of mail. Het hoeft niet. Neem de brief niet mee naar school. | Home post can be about asylum or debt. "Doe de vragen" is unnatural. |
| de | (top) home | Nimm zu Hause einen Brief oder eine Mail. Stell die fünf Fragen. Zeig ihn nicht in der Klasse. | Willst du zu Hause üben? Stell die fünf Fragen zu einem Brief oder einer Mail. Du musst nicht. Bring den Brief nicht mit in die Schule. | Same; "ihn" did not fit "Mail". |

### SHOULD

| file key | letter id | old | new | reason |
|---|---|---|---|---|
| nl | tandarts mee | Kom 10 minuten te vroeg. | Kom 10 minuten eerder. | "Te vroeg" means too early. |
| nl | tandarts q2 w | Sam betaalt alleen als hij te laat afbelt. | Sam heeft een afspraak, dus Sam gaat. Sam hoeft nu niets te betalen. | The letter says nothing about not showing up. |
| nl | tandarts q5 o[1] | Op tijd bellen naar de tandarts | Op tijd de tandarts bellen | More natural. |
| de | zahnarzt niet | um 10 Uhr an. | bis 10 Uhr an. | "Um" can mean: call at exactly 10. |
| nl | sportpas wat | U vroeg een sportpas aan. | U hebt een sportpas aangevraagd. | Perfect tense is easier and more natural. |
| nl | sportpas gevolg | Dan stopt uw aanvraag. | Dan stoppen wij met uw aanvraag. | Natural Dutch. |
| de | sportpass gevolg | Dann endet Ihr Antrag. | Dann gilt Ihr Antrag nicht mehr. | An Antrag does not "end". |
| nl | sportpas q2 w | Er mist één papier. De rest is al klaar. | De gemeente mist nog één papier. Dat stuurt Sam op. | "De rest is al klaar" is not in the letter. |
| de | sportpass q2 w | Es fehlt nur ein Papier. Der Rest ist fertig. | Der Stadt fehlt noch ein Papier. Das schickt Sam. | Same. |
| nl | overzicht q3 w | Bij geen van de twee moet Sam iets doen. | Op die dagen hoeft Sam niets te doen. | Simpler than "geen van de twee". |
| nl | overzicht q5 o[0] (also delete the vl pair zijn bankpas, else the build assert fails) | Het nummer op zijn bankpas bellen | Zelf het nummer van de bank zoeken en bellen | Assumes a card with a number on it; new text matches w. |
| de | uebersicht q5 o[0] | Die Nummer auf seiner Bankkarte anrufen | Selbst die Nummer der Bank suchen und anrufen | Same. |
| nl | waarschuwing q5 o[0] | Het nummer in de brief bellen | Aan de Centrale Betaaldienst meer tijd vragen | Letter 4 has no number. |
| de | warnung q5 o[0] | Die Nummer im Brief anrufen | Beim Zahlungsdienst um mehr Zeit bitten | Same. |
| nl | waarschuwing q5 o[2] | Niemand vertellen dat hij schrok | Er met niemand over praten | "Schrok" is above A2. |
| nl | waarschuwing words boete | geld dat je betaalt omdat je een regel brak | geld dat je moet betalen omdat je iets fout deed | "Brak" is above A2. |
| de | warnung gevolg | Dann holen wir morgen Ihre Sachen. | Dann holen wir morgen Ihre Sachen ab. | More natural. |
| nl | tandarts q5 p | Sam kan die dag niet. Wat doet hij? | Sam kan die dag niet. Wat doet Sam? | Sam has no stated gender. Do likewise in every "hij" line (sportpas q5, overzicht q5 and say, waarschuwing q5, say). |
| de | zahnarzt q5 p | Sam kann an dem Tag nicht. Was tut er? | Sam kann an dem Tag nicht. Was tut Sam? | Same for er/seiner/dem er lines (zahnarzt q2 w, sportpass q5, uebersicht q5 and say, warnung q5, say). |
| de | sheet plan | Am Board wird die Stelle gelb. | An der Tafel wird die Stelle gelb. | Natural. |
| de | (top) help | Ist eine Mail vielleicht falsch? | Ist eine Mail vielleicht nicht echt? | Same as "Er sieht falsch aus". |
| de | sheet warn | Manche falschen Briefe sehen sehr gut aus | Manche Betrugsbriefe sehen sehr echt aus | Clearer. |
| vl | replace list | (none) | add ["Met vriendelijke groet,", "Met vriendelijke groeten,"] | Usual Flemish closing (own knowledge, not looked up). |
| nl | sheet privacy | Alle namen en afzenders zijn verzonnen. | Alle namen en afzenders zijn verzonnen. Zeg dat vooraf. Niet iedereen heeft een bankrekening; het gaat om Sam. | Letter 4 can frighten; no assumption about accounts. |
| de | sheet privacy | Alle Namen und Absender sind erfunden. | Alle Namen und Absender sind erfunden. Sagen Sie das vorher. Nicht alle haben ein Konto; es geht um Sam. | Same. |

### 6. Strongest reason not to use it

"Echt?" can teach false confidence: three tidy letters are called real from their looks alone, and the fake one is so obvious (red capitals, no name, 24 hours, threat) that pupils learn scams look clumsy. The teacher sheet warns otherwise, but pupils never see that. Cheapest change: make hand question 4 in fingersLong "Lijkt hij echt? Let op haast, dreigen en een code. Zeker weten? Zoek zelf." (de: "Sieht er echt aus? Achte auf Eile, Drohungen und einen Code. Sicher sein? Such selbst.").

### Other answers

- German "vor dem 19. März": correct and natural, and "der 18. März ist der letzte Tag" is right. Offices more often write "bis zum 18. März", but keeping "vor" makes a good question. Keep it.
- Dentist fee of 35 euro: plausible as a late cancellation fee; the words fix above is enough. No claim about insurance is needed.
- Letter 4 as a scam template: not materially. No real brand, address, account, link or number, and qr() in brieven.py draws a non-scannable pattern. Nothing to soften. Keep it that way.
- Outside the JSON: the .letter.fake CSS in brieven.py prints the subject in red, which gives away question 4. Consider the same style as the other letters on the first reading screen.
- Verification limits: "B-finaliteit" was checked by one search (results name arbeidsmarktfinaliteit; the official structure page did not load). German points rest on my own knowledge. Nothing was built or edited.

## Tweede controle "Wat wil deze brief?", brieven 5 tot 8 en de maker (23 december 2026)

Niets aangepast. "vl" volgt "nl" via vl.replace. Verander je een nl-zin waarin een zoekterm van vl.replace staat, controleer dan of de build die term nog vindt.

Bronnen: [R] rijksoverheid.nl, straffen voor jongeren. [B] rabobank.nl/veiligbankieren/fraude-herkennen/geldezels. [P] politie.be, brochure geldezels voor begeleiders. [W] eigen juridische of taalkennis, niet online nagekeken. [T] volgt uit de tekst of code zelf.

### MUST

| plek | oud | nieuw | reden en bron |
|---|---|---|---|
| Brief 7, vraag 4, w (nl) | Sam had die dag echt een afspraak. Klopt de reden niet? Bel dan eerst en betaal nog niet. | De brief vraagt geen code en stuurt geen betaallink. Klopt de reden niet? Reageer vóór 26 april, liefst per mail. Doe niet niets. | "Betaal nog niet" is een riskant advies: de termijn loopt door en er kunnen kosten bijkomen [W]. "Echt een afspraak" kun je niet uit deze brief halen [T]. |
| Brief 7, vraag 4, w (de) | Sam hatte an diesem Tag wirklich einen Termin. Stimmt der Grund nicht? Dann ruf zuerst an und zahl noch nicht. | Der Brief will keinen Code und schickt keinen Zahlungslink. Stimmt der Grund nicht? Dann widersprich vor dem 26. April, am besten per Mail. Tu nicht einfach nichts. | Idem [W] [T]. |
| Brief 7, vraag 5, w (nl) | Bellen helpt vaak. Wachten maakt het meestal duurder. | Bel op tijd. In de brief staat dat jullie samen een oplossing zoeken. Wachten kan extra kosten geven. | "Vaak" en "meestal" zijn niet te bewijzen [W]; de toezegging staat wel in de brief [T]. |
| Brief 7, vraag 5, w (de) | Anrufen hilft oft. Warten macht es meistens teurer. | Ruf rechtzeitig an. Im Brief steht: Ihr sucht gemeinsam eine Lösung. Warten kann extra kosten. | Idem. |
| Brief 6, vraag 5, w (nl, vl) | De hulp is gratis en staat in de brief. | De bibliotheek biedt de hulp aan. Dat staat in de brief. | Onwaar: de brief zegt nergens "gratis" [T]. |
| Brief 5, say (nl, vl) | De ouders van Sam bevestigen uiterlijk 15 maart. Ze komen op 18 maart naar school. | Sam geeft de brief aan de ouders. Zij bevestigen uiterlijk 15 maart en komen op 18 maart, met Sam. | De vraag is "wat doet Sam", en de brief wil het gesprek "met u en Sam" [T]. Een leerling antwoordt terecht dat Sam ook moet komen. |
| Brief 5, say (de) | Die Eltern von Sam bestätigen bis zum 15. März. Sie kommen am 18. März in die Schule. | Sam gibt den Eltern den Brief. Sie bestätigen bis zum 15. März und kommen am 18. März, mit Sam. | Idem. |
| Brief 5, to en aanhef (nl, vl) | Aan de ouders van Sam de Wit / Geachte ouders, | Aan de ouders of verzorgers van Sam de Wit / Geachte ouders of verzorgers, | Gebruikelijke schooltaal [W]. Nieuwkomers hebben soms een voogd en geen ouders hier. |
| Brief 5, to en aanhef (de) | An die Eltern von Sam Weber / Sehr geehrte Eltern, | An die Eltern oder Erziehungsberechtigten von Sam Weber / Sehr geehrte Eltern und Erziehungsberechtigte, | Idem [W]. |
| Brief 5, bevestig (nl; vl via replace) | Wij verzoeken u uiterlijk maandag 15 maart telefonisch of per e-mail te bevestigen dat u aanwezig bent, bij mevrouw Vermeer, de mentor van Sam. | Wij verzoeken u uiterlijk maandag 15 maart telefonisch of per e-mail aan mevrouw Vermeer, de mentor van Sam, te bevestigen dat u aanwezig zult zijn. | "Bevestigen dat u aanwezig bent, bij mevrouw Vermeer" is scheef Nederlands [W]. |
| Brief 8, subject, name, vraag 3 (vl) | Flexibele bijbaan / De bijbaan / Een echte baan is er morgen ook nog. | Flexibele studentenjob / De studentenjob / Neem eerst de tijd. | "Bijbaan" en "baan" zijn niet Vlaams [W]. |
| Brief 8, vraag 3, w (nl; de) | Een echte baan is er morgen ook nog. / Einen echten Job gibt es auch morgen noch. | Neem eerst de tijd. / Nimm dir erst Zeit. | Onwaar als algemene regel: echte vacatures sluiten ook [W]. |
| Brief 8, vraag 5, w (nl; de) | Zoek zelf het nummer van de bank. Vertel het ook aan iemand die je vertrouwt. / Such selbst die Nummer der Bank. Erzähl es auch jemandem, dem du vertraust. | Zoek zelf het nummer van de bank. Vertel het iemand die je vertrouwt. Hulp vragen mag altijd. / Such selbst die Nummer der Bank. Erzähl es jemandem, dem du vertraust. Hilfe holen darfst du immer. | Na "dan kun je zelf straf krijgen" durft wie al meedeed niets meer te zeggen. |
| Docentblad, sheet.hard | (ontbreekt) | nl: Vraag niet wie zelf zo'n brief kreeg of dit kent. Deel brief 8 nooit los uit. Wie zich zorgen maakt, kan na de les bij u terecht. de: Fragen Sie nicht, wer so einen Brief bekam oder das kennt. Teilen Sie Brief 8 nie einzeln aus. Wer sich Sorgen macht, kann nach der Stunde zu Ihnen kommen. | Spijbelen en geldezels kunnen over iemand in de klas gaan. |
| Elk leerlingblad en Word-bestand (brieven.py: sheet en word) | (geen merkteken) | Kleine voetregel: Verzonnen brief voor de les. / Erfundener Brief für den Unterricht. | Het blad van brief 8 is los een nette wervingstekst (200 euro per week, 10 procent). De regel op elk blad verraadt het antwoord niet. |
| Maker, printen | Blad wordt alleen gevuld na de knop "Print het leerlingblad" | Ook vullen bij window 'beforeprint' | Ctrl+P of het browsermenu geeft een leeg briefvak [T]. |
| Maker, "Tekst aanpassen" en "Vul een voorbeeld in" | Wist alle vijf markeringen of de eigen tekst zonder vraag | Markeringen houden als het stuk tekst nog bestaat (indexOf); anders eerst vragen | Werk kwijt na één klik [T]. |
| Maker, bewaren | Na sluiten of herladen is alles weg | Knoppen "Bewaar als bestand" en "Open bestand" (tekst en markeringen, lokaal) | Zonder dit maakt een docent de les niet twee keer [T]. |
| Maker, waarschuwing | Haal eerst alle echte namen, adressen en nummers weg. Deze pagina verstuurt niets en bewaart niets. | Gebruik geen brief van een leerling of ouder. Haal namen, adressen, geboortedatum, BSN, rekeningnummer en kenmerk weg. Deze pagina verstuurt niets. (vl: rijksregisternummer; de: Steuer-ID, Aktenzeichen) | De browser kan tekst in het veld terugzetten na herstel van een sessie, dus "bewaart niets" is te sterk [W]. Zet ook autocomplete="off" op het tekstvak. |

### SHOULD

1. Brief 5, subject: "in de periode januari tot en met maart 2027" wordt "vanaf januari 2027" (brief is van 8 maart) [T]. de: "Fehlzeiten seit Januar 2027".
2. Brief 5, vl: "zonder dat wij daarvan een melding ontvingen" wordt "zonder dat die afwezigheid gewettigd werd"; "inmiddels verklaard" wordt "intussen gewettigd" [W].
3. Brief 7, vl: "inmiddels" wordt "intussen" [W].
4. Brief 7, nl: "Hoogachtend" wordt "Met vriendelijke groet" (gewoner voor een tandarts) [W]. Pas dan op met de vl-replace, die dat vanzelf meeneemt.
5. Brief 7, words: "doe alsof je deze brief niet kreeg" wordt "heb je al betaald? Dan hoef je niets te doen". de klopt al ongeveer: voeg "als je al betaald hebt" toe.
6. Brief 8, vraag 4, vl: "Dan kun je zelf straf krijgen" wordt "Dan kun je zelf voor de jeugdrechter komen" [W].
7. Maker, bord: de knop zegt niets over 1, 2, 3 vingers en er staan geen keuzes. Zet in de uitleg: "Op dit bord staan geen keuzes. Leerlingen wijzen het antwoord aan."
8. Maker, taal: "Verder" wordt "Klaar met typen". Meld dat een papieren brief overgetypt moet worden en dat je deze pagina als bestand kunt bewaren.
9. Toetsenbord: de gele focusrand (#f2b43c) is op de lichte pagina slecht te zien, gebruik daar #036b66. Na "Verder", "Tekst aanpassen", "voorbeeld" en "Wis" verdwijnt de focus; zet hem op het volgende element. Een alleen-lezen tekstvak toont in veel browsers geen cursor, dus selecteren met Shift en pijltjes is blind. Geel op het bord: gebruik mark in plaats van span en roep scrollIntoView aan, anders staat een antwoord in een lange brief buiten beeld [T] [W].

### Juridische punten die kloppen

1. "Dan kun je zelf straf krijgen": mag. Nederland vanaf 12 jaar via jeugdstrafrecht [R], en geldezel zijn is strafbaar [B]. Duitsland vanaf 14 (par. 19 en 261 StGB) [W]. België: minderjarigen vallen onder jeugdrecht; [P] zegt alleen dat ouders aansprakelijk kunnen zijn [W voor de rest].
2. "Als niet verzonden beschouwen" is gewone brieventaal. "Bis spätestens" is gewoon Duits [W].
3. Brief 1 en 7 zijn onderling consistent (datum, termijn, 35 euro) [T].

### Toetsenbord, wat wel werkt

Alle knoppen zijn echte knoppen, het tekstvak heeft een label, het bord maakt de rest inert, focus gaat naar "Toon het antwoord", Escape sluit en zet de focus terug, pijltjes bladeren [T].
