# Wat wil deze brief? (verborgen proef, 23 december 2026)

Eén manier om elke brief te lezen: vijf vragen op vijf vingers (Van wie? Wat doen? Wanneer? Echt? Hulp?). Vier verzonnen brieven, taal ongeveer A2, voor nieuwkomers en zwakke lezers. Bouwen: `python3 tools/lesfabriek/brieven.py`. Teksten: `tools/lesfabriek/brieven.json`.

De Vlaamse versie is de Nederlandse plus een woordenlijst (`vl.replace`) en twee hulpregels. Er zit geen bedrag, wet of termijn van een land in de les.

Bronnen van de hulpregels, gelezen op 23 december 2026: de links staan bij `help` in het databestand. Dat een bank nooit om een pincode vraagt, staat bij Wikifin (al gebruikt in de Vlaamse lessen).

Hieronder de kritische controle van de eerste versie. Alle punten onder MUST en bijna alle onder SHOULD zijn verwerkt; brief 4 is daarna vervangen door een nette nepbrief van dezelfde bank als brief 3.

Note: brieven.py asserts that every vl replace source still occurs, so remove pairs whose nl source changes.

## MUST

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

## SHOULD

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

## 6. Strongest reason not to use it

"Echt?" can teach false confidence: three tidy letters are called real from their looks alone, and the fake one is so obvious (red capitals, no name, 24 hours, threat) that pupils learn scams look clumsy. The teacher sheet warns otherwise, but pupils never see that. Cheapest change: make hand question 4 in fingersLong "Lijkt hij echt? Let op haast, dreigen en een code. Zeker weten? Zoek zelf." (de: "Sieht er echt aus? Achte auf Eile, Drohungen und einen Code. Sicher sein? Such selbst.").

## Other answers

- German "vor dem 19. März": correct and natural, and "der 18. März ist der letzte Tag" is right. Offices more often write "bis zum 18. März", but keeping "vor" makes a good question. Keep it.
- Dentist fee of 35 euro: plausible as a late cancellation fee; the words fix above is enough. No claim about insurance is needed.
- Letter 4 as a scam template: not materially. No real brand, address, account, link or number, and qr() in brieven.py draws a non-scannable pattern. Nothing to soften. Keep it that way.
- Outside the JSON: the .letter.fake CSS in brieven.py prints the subject in red, which gives away question 4. Consider the same style as the other letters on the first reading screen.
- Verification limits: "B-finaliteit" was checked by one search (results name arbeidsmarktfinaliteit; the official structure page did not load). German points rest on my own knowledge. Nothing was built or edited.
