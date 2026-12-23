# Halen tweetallen de kast? Tijdmodel voor de Vlaamse en Duitse lessen

23 december 2026. **Dit is een model, geen meting.** Geen van deze lessen is met jongeren gespeeld. Het rust op één gemeten klas en op aannames. Lees de percentages als "ruim", "krap" of "te vol", niet als voorspelling op een procent. Gereedschap: `tools/lesfabriek/tijdmodel_expansie.py`.

## Uitkomst

Doel: ongeveer 70 procent van de tweetallen opent de kast voor 00:00 bij stil lezen, en minstens de helft bij hardop lezen. Tussen haakjes: P10 tot P90 van de uitkomst over 300 trekkingen van de aannames.

| Les | Woorden | Timer | Kast open, stil | Kast open, hardop | Na inkorten (stil / hardop) | Met het voorstel (stil / hardop) |
|---|---|---|---|---|---|---|
| Klaar voor 18 (VL) | 2225 | 22 | 67% (47 tot 84) | 22% (10 tot 39) | 77% / 32% | 91% / 55% |
| Verzekerd voor Vlaanderen (VL) | 2448 | 22 | 41% (27 tot 59) | 7% (1 tot 21) | 52% / 12% | 89% / 50% |
| Je studentenjob (VL) | 1967 | 22 | 85% (65 tot 97) | 43% (28 tot 62) | 90% / 51% | alleen inkorten |
| Auf eigenen Beinen (DE) | 1795 | 24 | 97% (82 tot 100) | 72% (50 tot 88) | niet nodig | geen wijziging |
| Dein erstes Gehalt (DE) | 1741 | 24 | 97% (81 tot 100) | 72% (51 tot 88) | niet nodig | geen wijziging |

- **De Duitse lessen halen het doel.**
- **Je studentenjob haalt het doel na 22 kleine inkortingen**, met de timer op 22 minuten. Hardop is er geen reserve.
- **Klaar voor 18 heeft inkortingen en een timer van 24 minuten nodig.** 
- **Verzekerd voor Vlaanderen is te vol.** Nodig: de inkortingen, de nepmail uit zaak 2 weg en een timer van 25 minuten.

Hardop telt zwaar mee: de motor zegt zelf "Lezer (links) leest zacht voor".

| Les | Lezers 15% trager (stil / hardop) | Klas zo snel als die van Route 18 (stil / hardop) |
|---|---|---|
| Klaar voor 18 (VL) | 40% / 7% | 96% / 69% |
| Verzekerd voor Vlaanderen (VL) | 18% / 2% | 87% / 45% |
| Je studentenjob (VL) | 65% / 19% | 99% / 88% |
| Auf eigenen Beinen (DE) | 87% / 44% | 100% / 97% |
| Dein erstes Gehalt (DE) | 87% / 44% | 100% / 97% |

Lezen leerlingen 15 procent trager (denkbaar in de arbeidsmarktfinaliteit of een Berufsschule, een aanname), dan zakken ook de Duitse lessen hardop onder de helft.

## Tijd per zaak

Per zaak: woorden (w), dan P20 / P50 / P80 in minuten bij stil lezen, dan de mediaan hardop. Zonder inkortingen. De laatste kolom telt ook de proloog en de kast.

| Les | Zaak 1 | Zaak 2 | Zaak 3 | Zaak 4 | Kast open na |
|---|---|---|---|---|---|
| Klaar voor 18 (VL) | 458 w; 4,0 / 4,6 / 5,3; hardop 5,5 | 619 w; 4,8 / 5,5 / 6,2; hardop 6,5 | 521 w; 4,3 / 4,8 / 5,6; hardop 5,8 | 426 w; 3,6 / 4,0 / 4,6; hardop 4,7 | 18,3 / 20,7 / 23,6; hardop 24,7 |
| Verzekerd voor Vlaanderen (VL) | 493 w; 4,1 / 4,7 / 5,4; hardop 5,7 | 658 w; 5,7 / 6,5 / 7,4; hardop 7,6 | 619 w; 4,4 / 5,1 / 5,9; hardop 6,2 | 493 w; 4,1 / 4,7 / 5,4; hardop 5,6 | 20,0 / 22,7 / 25,8; hardop 27,3 |
| Je studentenjob (VL) | 471 w; 3,7 / 4,2 / 4,9; hardop 5,1 | 417 w; 4,0 / 4,5 / 5,1; hardop 5,2 | 428 w; 3,9 / 4,3 / 4,9; hardop 4,9 | 471 w; 4,2 / 4,6 / 5,2; hardop 5,3 | 17,8 / 19,1 / 21,6; hardop 22,5 |
| Auf eigenen Beinen (DE) | 326 w; 3,2 / 3,5 / 4,0; hardop 4,1 | 545 w; 5,3 / 5,8 / 6,5; hardop 6,7 | 360 w; 3,8 / 4,2 / 4,7; hardop 4,5 | 422 w; 4,1 / 4,5 / 5,1; hardop 5,0 | 18,7 / 19,4 / 21,2; hardop 22,1 |
| Dein erstes Gehalt (DE) | 284 w; 3,2 / 3,6 / 4,1; hardop 4,1 | 492 w; 5,1 / 5,6 / 6,2; hardop 6,4 | 434 w; 3,9 / 4,3 / 4,8; hardop 4,9 | 382 w; 4,0 / 4,4 / 4,9; hardop 4,9 | 18,4 / 19,2 / 21,2; hardop 22,0 |

| Les | Grootste tijdvreters (middelste tweetal, stil; s = seconden, w = woorden die daar nieuw zijn) |
|---|---|
| Klaar voor 18 (VL) | zaak 3 `z3a-mutu` 119 s, 178 w; zaak 1 `z1a-uren` 114 s, 214 w; zaak 2 `z2a-totaal` 105 s, 185 w; zaak 1 `z1b-maand` 105 s, 82 w |
| Verzekerd voor Vlaanderen (VL) | zaak 1 `z1a-wie` 157 s, 270 w; zaak 2 `z2a-franchise` 132 s, 270 w; zaak 2 `z2b-prive` 117 s, 93 w; zaak 3 `z3a-wie` 116 s, 252 w |
| Je studentenjob (VL) | zaak 4 `z4a-grenzen` 116 s, 213 w; zaak 2 `z2a-contract` 108 s, 195 w; zaak 1 `z1a-teller` 107 s, 187 w; zaak 3 `z3a-bijdrage` 97 s, 174 w |
| Auf eigenen Beinen (DE) | zaak 2 `f2a-jonas` 107 s, 196 w; zaak 4 `f4a-kopie` 103 s, 158 w; zaak 1 `f1a-vertrag` 89 s, 105 w; zaak 3 `f3a-aufpreis` 88 s, 113 w |
| Dein erstes Gehalt (DE) | zaak 1 `g1a-fehler` 98 s, 136 w; zaak 4 `g4a-karten` 92 s, 85 w; zaak 2 `g2a-can` 92 s, 149 w; zaak 2 `g2b-klassen` 91 s, 60 w |

Zaak 2 kost overal de meeste tijd, behalve in Je studentenjob: daar is dat zaak 4. Vooral de eerste puzzel vreet tijd: daar leest het tweetal ook het document en de regels voor het eerst.

## Hoe het model werkt

1. **Woorden.** Geteld per scherm, zoals het sjabloon het toont, van de proloog tot de kast. Elk stuk telt vol als het voor het eerst nodig is en daarna voor 20 tot 40 procent (tijdbot: 30). Moeilijke woorden en noten tellen voor 30 tot 80 procent en de uitleg na een antwoord voor de helft. In een browser nagespeeld: alle getelde tekst stond in beeld. De motor zelf toont nog 500 tot 550 woorden (knoppen, stappen); die zitten in de basistijd.
2. **Tijd.** Zoals `tijdbot.py`: 3 tot 7 seconden per scherm, woorden gedeeld door leessnelheid, 4 tot 8 seconden per denkstap, 1,2 seconde per tik. Een fout kost minstens 10 seconden lezen, opnieuw denken en soms de poort van 8 seconden. De kans op in één keer goed is een aanname (47 tot 72 procent per vorm).
3. **Bonus** alleen voor wie minstens 90 seconden voorligt op de richttijd.
4. **Leessnelheid**: 160 tot 200 woorden per minuut stil. Hardop maal 0,75. Duits maal 0,89, omdat Duitse woorden langer zijn.
5. **IJking op een meting** (`docs/pilot-afwijkingen.md`, afwijking 10): Verzekerd v1.0, één klas, 17 tweetallen, 9 open binnen 22 minuten, mediaan van die 9 is 21 minuten. Het model hoefde daarvoor bijna niet te schuiven (tempo maal 1,02).

## Controle op de Nederlandse lessen

De repository noemt geen voorspelling voor Route 18 v1.3, wel voor v1.2 en voor Verzekerd v1.2 (speltests op echte schermen).

| Les | Repository | Dit model | Verschil |
|---|---|---|---|
| Verzekerd v1.2, havo 4 | 21:14 | 22,6 min | +6% |
| Route 18 v1.2, havo 5, omgerekend naar het tempo van die klassen | 14:22 | 15,6 min | +8% |
| Route 18 v1.2, zonder omrekenen | 14:22 | 20,6 min | +43% |
| Route 18 v1.3 | geen | 19,9 min, 91% open (hardop 53%) | niet te toetsen |
| Verzekerd v1.0, gemeten | 53% open | 45% open | gebruikt voor de ijking |

De derde rij is belangrijk. Volgens de repository speelden de klassen van Route 18 sneller dan de klas van Verzekerd (tijdfactor 0,735 tegen 0,9; ik neem aan dat die factoren vergelijkbaar zijn). Ik reken met de trage klas, omdat een te korte timer meer schade doet dan een paar minuten over. In een snelle klas halen de Vlaamse lessen het doel nu al, op Verzekerd hardop na.

## Inkortingen

De zeven grootste per les; alle inkortingen staan op volgorde van winst in `tijdmodel-inkortingen.json`. `seconds` is de winst van het middelste tweetal bij stil lezen.

**Klaar voor 18 (VL)**: 32 inkortingen, samen 53 s stil en ongeveer 71 s hardop.

| s | Pad | Nu | Korter |
|---|---|---|---|
| 3,8 | `rooms[0].intro` | In de mailbox van Inge: Sam (18) werkt in het weekend in een magazijn. Hij en zijn vrienden willen weten wat hun job doet met het Groeipakket van hun ouders. | Sam (18) werkt in het weekend in een magazijn. Wat doet zijn job met het Groeipakket van zijn ouders? |
| 3,1 | `rooms[0].rules.lines[0][1]` | Ben je jonger dan 18? Dan heeft werken geen invloed op het Groeipakket. Dat geldt ook in de maand waarin je 18 wordt. | Tot en met de maand waarin je 18 wordt, heeft werken geen invloed op het Groeipakket. |
| 2,7 | `rooms[1].rules.lines[2][1]` | Kom je er niet uit met je rekeningen? Vraag op tijd hulp. Het CAW helpt gratis en vertrouwelijk. Bel 0800 13 500. Ben je tussen 12 en 25? Ook het JAC helpt. | Lukt betalen niet? Vraag op tijd hulp. Het CAW helpt gratis en vertrouwelijk. Bel 0800 13 500. Tussen 12 en 25 jaar helpt ook het JAC. |
| 2,4 | `rooms[0].questions[1].task` | Kijk per jongere naar de leeftijd, het soort contract en de uren. Kies dan per regel. | Kijk naar de leeftijd, het contract en de uren. |
| 2,4 | `rooms[0].remember` | Werk je met een studentenovereenkomst? Kijk je resterende uren na in My Student at work. Bij een gewoon contract tel je je uren per maand. | Jobstudent? Kijk je resterende uren na in My Student at work. Gewoon contract? Tel je uren per maand. |
| 2,4 | `rooms[1].remember` | Tel je open betalingen op en zet de laatste dag in je agenda. Kom je er niet uit? Vraag op tijd hulp: het CAW (gratis, 0800 13 500), het JAC en het OCMW helpen. | Tel je betalingen op en zet de laatste dag in je agenda. Lukt het niet? Vraag op tijd hulp: CAW (gratis, 0800 13 500), JAC of OCMW. |
| 2,1 | `prologue.story[0]` | Dinsdag 18 mei 2027. Inge werkt aan de infobalie van jeugdhuis De Kaai. Ze helpt jongeren met papieren en geld. Deze week volgt ze een opleiding. | Dinsdag 18 mei 2027. Inge helpt jongeren aan de infobalie van jeugdhuis De Kaai. Deze week volgt ze een opleiding. |

**Verzekerd voor Vlaanderen (VL)**: 33 inkortingen, samen 54 s stil en ongeveer 71 s hardop.

| s | Pad | Nu | Korter |
|---|---|---|---|
| 4,0 | `rooms[1].rules.lines[0][1]` | De familiale verzekering betaalt schade die jij of je gezin in het privéleven aan anderen doet. Ook schade door kinderen en dieren van het gezin telt mee. | De familiale verzekering betaalt schade die jij, je gezin of jullie dieren in het privéleven aan anderen doen. |
| 3,8 | `rooms[2].intro` | Robbe (19) woont op kot in Leuven. Hij liet de kraan openstaan en ging naar de les. Zijn kot liep onder water: de vloer en een muur zijn beschadigd. Wie betaalt dat? | Robbe (19) liet op zijn kot in Leuven de kraan openstaan. De vloer en een muur zijn beschadigd. Wie betaalt dat? |
| 3,1 | `rooms[0].docs.gevallen.rows[3][2]` | Trapt in de tuin een bal hard tegen de ruit van de buren. De ruit breekt. | Trapt een bal door de ruit van de buren. |
| 3,1 | `rooms[2].rules.lines[3][1]` | Bij een gewone huurwoning is een brandverzekering verplicht. Ook een kot moet goed verzekerd zijn, zegt Wikifin, een site van de overheid over geld. Kijk in je huurcontract wat jij moet regelen. Vraag aan je verhuurder of ouders: is je kot verzekerd, en door wie? | Bij een gewone huurwoning is een brandverzekering verplicht. Ook een kot moet goed verzekerd zijn, zegt Wikifin. Kijk in je huurcontract wat jij moet regelen. Vraag aan je verhuurder of ouders: is je kot verzekerd, en door wie? |
| 3,1 | `rooms[2].questions[1].task` | Robbe schreef op hoe een kot verzekerd kan zijn. Er staan 2 fouten in. Tik ze aan. | Er staan 2 fouten in. Tik ze aan. |
| 2,7 | `rooms[0].questions[0].task` | Kijk per geval: is er een fout, schade bij een ander en een verband? Alleen dan is iemand aansprakelijk. | Is er een fout, schade bij een ander en een verband? |
| 2,2 | `rooms[3].rules.lines[0][1]` | De ziekteverzekering via je mutualiteit (ziekenfonds) is verplicht. Bij een opname stuurt het ziekenhuis een deel van de factuur rechtstreeks naar je ziekenfonds. | De ziekteverzekering via je mutualiteit (ziekenfonds) is verplicht. Een deel van je ziekenhuisfactuur gaat rechtstreeks naar je ziekenfonds. |

**Je studentenjob (VL)**: 22 inkortingen, samen 32 s stil en ongeveer 42 s hardop.

| s | Pad | Nu | Korter |
|---|---|---|---|
| 2,4 | `rooms[0].questions[1].prompt` | Ines is 19. Haar pakket is op in oktober. Dit is haar plan voor november. Is er die maand recht op het Groeipakket? | Ines (19) heeft in oktober haar pakket op. Is er in november recht op het Groeipakket? |
| 2,2 | `rooms[2].rules.lines[0][1]` | Werk je als jobstudent binnen je 650 uur? Dan gaat er alleen een solidariteitsbijdrage van je brutoloon af: 2,71 procent. | Binnen je 650 uur gaat er alleen een solidariteitsbijdrage van je brutoloon af: 2,71 procent. |
| 2,1 | `rooms[0].questions[0].task` | Tel de uren die Ines echt werkte. Hoeveel blijft er over van haar pakket? | Tel alleen de uren die Ines echt werkte. |
| 2,1 | `rooms[0].intro` | Ines (19) werkt als jobstudent in een supermarkt en een tearoom. Ze wil dit jaar nog veel werken. Ze vraagt Inge: hoeveel uur heb ik nog? | Ines (19) is jobstudent in een supermarkt en een tearoom. Ze vraagt Inge: hoeveel uur heb ik dit jaar nog? |
| 2,1 | `rooms[3].intro` | Vier vrienden kregen een brief over de belastingen. Ze werkten in 2026 als jobstudent. Wie moet betalen? En wat merken hun ouders? | Vier vrienden werkten in 2026 als jobstudent. Wie moet belastingen betalen? En wat merken hun ouders? |
| 1,8 | `rooms[1].rules.lines[0][1]` | Een studentenovereenkomst staat op papier. Jij en je werkgever tekenen ze ten laatste op het moment dat je begint. Je krijgt zelf een exemplaar. Is er geen contract op papier? Dan mag jij op elk moment stoppen. | Een studentenovereenkomst staat op papier. Jij en je werkgever tekenen ze ten laatste op het moment dat je begint. Je krijgt zelf een exemplaar. Geen contract op papier? Dan mag jij altijd stoppen. |
| 1,8 | `rooms[1].rules.lines[3][1]` | Stop je later? Dan is er een opzegtermijn. Werk je er hoogstens 1 maand: 1 dag. Werk je er langer: 3 dagen. De termijn begint op de maandag na de week waarin je het zegt. Wil je werkgever dat jij stopt? Dan is zijn termijn langer: 3 of 7 dagen. | Stop je later? Dan is er een opzegtermijn. Werk je er hoogstens 1 maand: 1 dag. Werk je er langer: 3 dagen. De termijn begint op de maandag na de week waarin je het zegt. Zegt je werkgever op? Dan is het 3 of 7 dagen. |

Gecontroleerd met `--check`: de oude tekst klopt letterlijk, de getallen blijven gelijk, en geen inkorting raakt een check, de eindbaas, een aanwijzing, een cijfer, een antwoordoptie of een sleutelregel. `checkoverlap.py` geeft geen overlap op de ingekorte lessen, `validate.py` geen fouten, en de letterlijke zinnen uit de testbestanden staan er nog. De browsertests zelf zijn niet gedraaid op de ingekorte lessen.

## Wat verder nodig is

- **Klaar voor 18:** `minutes` 24 en `guideAt` [5, 11, 16, 20]. Route 18 v1.2 en Verzekerd v1.2 gebruiken ook 24 minuten binnen 45.
- **Verzekerd:** `minutes` 25, `guideAt` [6, 11, 16, 21] en `rooms[1].v13.scam` weg. Dezelfde truc zit in de nepmail van de eindbaas. Pas dan ook `v13.reveal.lines[1]` aan (pincode). Het lesplan met 25 minuten staat in `review-vl-les3.md`, punt 6 (lesuur van 50 minuten).
- **Na elke wijziging:** lesplan, leerkrachtenblad en pdf's opnieuw maken en de tests draaien.
- **Meten.** Noteer in de eerste klas per tweetal de tijd bij de open kast.

## Grenzen

- De ijking rust op 17 Nederlandse tweetallen. Vlaamse en Duitse leerlingen zijn niet gemeten.
- Onbekend is of die klas stil of hardop las. Las ze al deels hardop, dan is de kolom hardop te streng.
- Denktijd en foutkans zijn aannames.

## Bronnen

- Leessnelheid klas 10 en 12, stil, per kwartiel (127, 162, 190, 259 en 128, 163, 200, 275 woorden per minuut): Journal of Eye Movement Research, 2017, bop.unibe.ch/JEMR/article/view/3791. Amerikaanse leerlingen.
- Stil 238, hardop 183 woorden per minuut bij volwassenen, verhouding 0,77: Brysbaert, 2019.
- Nederlands 202, Duits 179 woorden per minuut (IReST): overgenomen van irisreading.com, niet in het oorspronkelijke artikel nagekeken.
