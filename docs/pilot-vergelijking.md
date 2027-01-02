# Vormen van Route 18 vergelijken

In januari spelen klassen verschillende vormen van Route 18. `tools/pilot_versies.py` zet ze naast elkaar en past regels toe die op 26 december 2026 zijn vastgelegd, voor de eerste les met twee vormen. Verander de regels niet nadat u uitkomsten hebt gezien. Moet het toch, zet dan de datum en de reden onderaan dit stuk.

Deze vergelijking staat los van de voorregistratie. De hoofdanalyse blijft `tools/e18_analyse.py`, ongewijzigd.

## Draaien

```
python3 tools/pilot_versies.py events.csv --register register.csv --stembriefjes stembriefjes.csv
```

Het verslag komt op het scherm. Het script schrijft geen bestand en verstuurt niets. Bewaar de drie bestanden buiten de repository: de repository is openbaar.

| Bestand | Kolommen |
| --- | --- |
| events.csv | De export van de tab events. Zet de kolom `received` eerst op Datum en tijd. Met alleen een datum zijn stille gaten niet te meten. |
| register.csv | `klascode,week,docent,volgorde,versie,leerlingen,handen,keuze,vast` |
| stembriefjes.csv | `klascode,letter,v1,v2,v3,v4,v5,v6`, een regel per briefje: woorden, of het nummer van het hokje |

In het register is `docent` een letter en `volgorde` de hoeveelste les van die docent in die week. `handen` is het aantal handen bij "mijn stap heeft een dag". De laatste twee kolommen zijn niet verplicht, maar zonder `keuze` komt er nooit een winnaar:
- `keuze`: de vorm die de docent aan al zijn of haar groepen zou geven, of `geen`. Een keer per docent is genoeg.
- `vast`: het aantal tweetallen dat de docent langer dan 2 minuten zag vastzitten. Nodig bij een vorm die geen losse opdrachten meet.

Voorbeeld met een verzonnen klascode: `QWERA,2,A,1,v1.3,26,14,v1.3,0`. Schoolnamen en namen horen er niet in: het script stopt bij zo'n kolom. In het verslag heet een klas naar docent en les, bijvoorbeeld A1, nooit naar de klascode.

Een nieuwe vorm toevoegen: een regel in de tabel `VERSIES` bovenaan het script. Een versie die daar niet staat, heet in het verslag onbekend. Het script waarschuwt dan en telt haar niet mee.

## Wat wordt vergeleken

- **Vorm tegen vorm, alleen binnen een docent die beide vormen gaf.** Tussen docenten verschillen ook de school, het niveau en de week. De klassen worden gehusseld, niet de tweetallen: een klas is een meting. Bij weinig klassen rekent het script alle verdelingen na.
- **Letter a tegen letter b, alleen binnen de klas.** De laptop loot de letter per tweetal. De letters worden binnen elke klas gehusseld.

Al het andere in het verslag is beschrijving.

## De regels voor twee vormen

X is de vorm die de meeste docenten kiezen van wie beide vormen in de klas waren. Het script loopt deze stappen af en stopt bij de eerste die niet klopt.

| Stap | Eis | Zo niet |
| --- | --- | --- |
| 1 | Minstens 2 klassen per vorm, en minstens 10 manieren om de klassen te verdelen (3 tegen 2 geeft er 10) | onbeslist |
| 2 | Meer dan de helft van de docenten kiest X | onbeslist |
| 3 | Plezier wijst niet naar de andere vorm. Plezier wijst een vorm aan bij 0,4 punt verschil of meer, als elke klas van die vorm boven elke klas van de andere ligt | onbeslist |
| 4 | X liep schoon: 90% van de tweetallen heeft beide checks, hoogstens 1 op de 20 tweetallen zat langer dan 2 minuten vast, en geen les is gestopt (in elke groep haalde de helft of meer de eindcheck) | combineer als plezier ook naar X wijst, anders onbeslist |
| 5 | Geen getal spreekt tegen X: de eindcheck (deel met 3 of 4 goed) is minder dan 20 procentpunt lager, en hoogstens 30% van de tweetallen is niet af | onbeslist |
| 6 | Stap 3 tot en met 5 gelden ook zonder de eerste les van elke docent | onbeslist |

- **Kies X:** alle stappen kloppen. Dat is een keuze voor een product, geen bewijs dat X beter werkt.
- **Combineer:** X wordt de standaard, de andere vorm de reserve. X wordt hersteld en gaat opnieuw de klas in.
- **Onbeslist:** de volgende groepen krijgen weer beide vormen. Moet er eind januari toch een besluit komen, dan tellen eerst de docenten en daarna tijd en stilte. Het script noemt een vorm alleen als die twee dezelfde kant op wijzen.

Is iets niet gemeten, dan geldt de stap als niet gehaald. Een klas in het register zonder gegevens telt dus ook mee, als gat.

## De regel voor de letters

Een letter wint als hij minstens een halve minuut per opdracht sneller is en dat in twee derde van de klassen zo is. Er zijn minstens 5 klassen nodig, met 2 tweetallen per letter. Wijst plezier (0,4 punt) of de eindcheck (15 procentpunt) naar de andere letter, dan blijft het onbeslist.

## Hoe vaak vergist dit zich?

Nagerekend met verzonnen klassen van ongeveer 13 tweetallen. "Vooraf" is de rekensom waarop de regels rusten, "script" is dit script, van events tot uitslag (`python3 tests/pilot/test_pilot_versies.py --kracht`).

| Regel voor plezier | Echt verschil | Vooraf | Script |
| --- | --- | --- | --- |
| 3 tegen 2 klassen, wijst een vorm aan | geen (dus fout) | 7% en 8% | 8% en 8% |
| | 0,5 punt | 35% | 35% |
| | 1 punt | 70% | 72% |
| 5 tegen 4 klassen | geen (dus fout) | 1% en 0% | 1% en 1% |
| | 1 punt | 45% | 44% |
| Letter, 5 klassen | geen (dus fout) | 7% | 7% en 8% |
| | 0,5 punt | 49% | 53% |
| Letter, 9 klassen | geen (dus fout) | 4% | 5% en 4% |

Bij twee percentages staat elke kant apart. Met 3 tegen 2 klassen is de kleinste p die kan 0,20. De cijfers kunnen dan nooit alleen een winnaar aanwijzen: de docent kiest, en de cijfers kunnen die keuze alleen tegenhouden.

**Hoe vaak houdt een getal de keuze van de docent tegen?** Hieronder zijn de twee vormen precies even goed en liep de gekozen vorm schoon. Elke keer dat een getal de keuze dan tegenhoudt, is toeval. De uitkomst is dan onbeslist, nooit de andere vorm.

| Klassen | Tegengehouden | door plezier (stap 3) | door de eindcheck (stap 5) | pas zonder de eerste les (stap 6) |
| --- | --- | --- | --- | --- |
| 3 tegen 2 | 3 op de 10 (30% tot 31%) | 8% tot 9% | 13% tot 14% | 8% tot 9% |
| 5 tegen 4 | 1 op de 10 (10% tot 12%) | 0% tot 1% | 7% tot 8% | 3% |

De twee getallen per vak horen bij een keuze voor de vorm met de meeste of met de minste klassen. Is de gekozen vorm echt 1 punt leuker, dan houdt een getal de keuze bij 3 tegen 2 klassen nog in 20% tot 22% van de keren tegen. "Onbeslist" betekent dus vaak: te weinig klassen, niet: een slechte vorm.

**Waarom 1 op de 20 tweetallen vast mag zitten.** In elke klas gaat er weleens een laptop dicht. Drie klassen hebben samen ongeveer 39 tweetallen, dus dan mag er 1 vastzitten.

| Kans dat een tweetal vastzit | Vorm liep schoon als niemand vast mag | Vorm liep schoon als 1 op de 20 mag |
| --- | --- | --- |
| 2% (een goede les) | 45% | 82% |
| 10% (een les met een probleem) | 2% | 9% |

De oude eis keurde een goede les in ruim de helft van de gevallen af. De nieuwe eis houdt een les met een probleem nog steeds in 9 van de 10 gevallen tegen.

## Let op bij het lezen

- Berichten van de laptop komen per 15 seconden binnen. Een gat kan dus 15 seconden langer of korter lijken, en wegvallende wifi lijkt op stilte.
- Eén klascode voor twee groepen: het script splitst ze als het register twee regels met die code heeft. Anders telt de klas niet mee.
- Een tweetal mag van stand wisselen. De letter zegt alleen hoe de les opende.

## Wijzigingen na het vastleggen

- **26 december 2026, later op de dag, voor de eerste les met twee vormen.** Stap 4 zei: geen tweetal zit langer dan 2 minuten vast, en elke groep komt tot het eind. Nu: hoogstens 1 op de 20 tweetallen, en geen les is gestopt. Reden: de berekening hierboven. Er waren nog geen gegevens van een les met twee vormen.
