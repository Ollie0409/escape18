# Vastlegging bij de voorregistratie v1.0, vóór de eerste pilotgegevens

Vastgelegd op vrijdag 11 december 2026, vóór de eerste pilotles (woensdag 16 december 2026). Er zijn op dit moment geen pilotgegevens. Akkoord: Olivier Runge (besluit op 11 december 2026 gedelegeerd aan Claude, de AI-assistent die het project ondersteunt; vastgelegd in het statusdocument van het project).

De voorregistratie zelf (`tools/voorregistratie.html`, v1.0, 8 december 2026) blijft ongewijzigd. Dit document legt één afwijking en tien verduidelijkingen vast. Het rapport (uiterlijk 26 februari 2027) noemt ze onder "Afwijkingen van wat we vooraf vastlegden".

## Afwijking: einddatum terugblik

De voorregistratie sluit de gegevens op 12 februari 2027. Voor de terugblik (H3, onthouden na 3 tot 5 weken) tellen terugblikgegevens mee tot en met 19 februari 2027. Voor alle andere uitkomsten, waaronder H1, blijft 12 februari 2027 de einddatum.

Waarom: bij een droogloop met testgegevens op 8 december 2026 bleek dat klassen die de les half januari krijgen hun terugblik pas tussen ongeveer 5 en 19 februari doen. Met 12 februari zouden die terugblikken wegvallen, terwijl de voorregistratie juist een terugblik na 3 tot 5 weken vraagt. De wijziging volgt uit de opzet, niet uit uitkomsten.

Niet veranderd: de drempels (doel +25 procentpunt met een ondergrens boven 0; stopsignaal +10 procentpunt of minder in klassen onder 80 procent vooraf), de regels voor wie meetelt (vanaf 3 tweetallen met beide checks; uitspraak per les vanaf 3 klassen van 2 scholen) en de analyse (`tools/e18_analyse.py`), behalve een eigen einddatum voor terugblikrijen.

## Tien verduidelijkingen

Waar de voorregistratie niet zegt hoe iets berekend wordt, geldt het volgende. Steeds de eenvoudigste lezing die het dichtst bij H1 blijft.

1. **Overlap met een controlevraag:** een vaste lijst (klas, les, vraag), gemaakt uit de lesdata vóór 16 december 2026; niets toevoegen na de eerste gegevens.
2. **Overlap en H1:** het hoofdoordeel H1 blijft op 3 van 4. De voorregistratie zegt letterlijk "H1 wordt dan minstens 2 van 3"; "2 van 3 zonder de overlappende vraag" wordt daarom ernaast gerapporteerd als gevoeligheidscontrole, alleen voor Ja-klassen (Nee-klassen: niet berekend, zo vermeld). Dit is een afwijking en staat zo in het rapport, met beide waarden.
3. **H2, welke Ja-klassen tellen:** alle Ja-klassen met de controlevraag in beide checks; geen nieuwe drempel. Wijkt de telling af, dan alleen beschrijvend.
4. **H2, "nog 3 opties":** een les telt niet mee voor H2 als een van haar checkvragen 3 in plaats van 4 antwoordopties heeft.
5. **H3, onthouden:** per klas met de drempel uit de voorregistratie, het gemiddelde ernaast. Waar de tekst zwijgt (gemiddelde of mediaan, en het minimum van 3 tweetallen bij de terugblik), alleen beschrijvend en zo vermeld.
6. **H4, telling:** alleen beschrijvend (aantal antwoorden van docenten, aandeel 'ja'); de drempel van twee derde wordt getoond.
7. **Gewogen naar tweetallen:** alleen beschrijvend naast het ongewogen gemiddelde; een afwijkend gewogen oordeel wordt genoemd.
8. **Volgorde A-B en B-A:** alleen beschrijvend, met aantallen; elke klas weegt even zwaar.
9. **Overlaplijst, rijen 'waarschijnlijk':** alleen als gevoeligheidscontrole; het hoofdoordeel gebruikt alleen rijen 'zeker'. Een overlap telt alleen als de klas de andere les eerder kreeg.
10. **Je eerste maand (vmbo):** als twee lesvragen kunnen overlappen, is '2 van 3' niet toe te passen; de overlapcontrole is dan alleen beschrijvend. Deze les heeft geen controlevraag en telt niet mee voor H2.

## Rapport

Kern van 2 pagina's plus een bijlage met alle tabellen, deze vastlegging en het wijzigingslog.
