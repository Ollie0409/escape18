# De bron: hoe je hem bijhoudt

De bron (`bron/`) is een openbare lijst met bedragen, leeftijden en datums rond je 18e. Bij elk feit staat de waarde van vandaag, de volgende waarde, de officiële zin, de link en de dag waarop we keken. De pagina staat open en in de sitemap. Onze andere pagina's linken er nog niet naar.

Dit document is voor iemand zonder technische kennis die samenwerkt met een AI-hulp in deze map.

## Wat staat waar?

| Plek | Wat |
|---|---|
| `feiten/*.json` | De feitenbank. Staat een feit ook in onze lessen? Wijzig het hier. Zie `docs/feitenbank.md`. |
| `tools/bron/bron.json` | Maakt de feiten uit de bank klaar voor deze pagina, en extra feiten die alleen hier staan. |
| `tools/bron/januarilijst.json` | De januarilijst, ongewijzigd overgenomen. Citaten en links komen hieruit. |
| `tools/bron/januari-koppeling.json` | Welke punten uit de januarilijst op de pagina staan, en waarom de andere niet. |
| `tools/bron/uitzonderingen.json` | Per feit: waar we zochten naar uitzonderingen, wat we vonden, en de officiële zin daarbij. |
| `tools/bron/instellingen.json` | Is de pagina open of verborgen, en op welk adres meld je een fout. |
| `tools/bron/logboek.json` | Wat wij verbeterden op de pagina, met datum. |
| `tools/bron/bouw.py` | Maakt `bron/`. Wijzig nooit iets in `bron/` met de hand. |
| `tools/bron/nakijken.py` | Opent elke officiële pagina en kijkt of onze zin er nog letterlijk staat. |

## De regels

1. Geen officiële zin, dan geen feit. Het bedrag dat we groot tonen moet in die zin staan, anders stopt het bouwen.
2. Alleen sites van de overheid of van een organisatie die een wet uitvoert. De lijst staat in `tools/bron/laad.py`.
3. Een periode heeft een begin, een einde en een laatste dag waarop we hem vertrouwen. Dat is nooit langer dan een jaar na het lezen.
4. Is die dag voorbij? Dan gaat het geel weg en staat er: Dit moeten we opnieuw nakijken. Dat is geen storing. Zo hoort het.
5. Geen advies, geen berekening voor een persoon, geen gevoelige onderwerpen.
6. Zoek bij elk feit naar de uitzondering, in de wettekst en niet alleen op de publiekspagina. Lees ook altijd de zin ervoor en de zin erna: daar staat vaak de voorwaarde bij de uitzondering. Kijk naar leeftijd, kind, handicap, partner, wonen, de 1e dag van een maand of kwartaal en tijdelijke regels. Zet het in `uitzonderingen.json`. Zonder regel daar stopt het bouwen. Wat iemand geld kost of iets laat mislopen, hoort in de zin zelf. De rest staat bij Voor wie of Let op. De knop Kopieer zin neemt die twee altijd mee.
7. Staat er bij een feit `buiten_pagina`, met een reden? Dan komt het niet op de pagina. Alle andere regels gelden gewoon.

## De waarden springen vanzelf om

De pagina bevat ook de waarden die later ingaan. Op de dag zelf kiest de pagina de goede, op Nederlandse tijd. Daar hoeft niemand voor op te blijven.

## Een ronde, vier keer per jaar

| Wanneer | Wat |
|---|---|
| 1 januari | Ov-schuld, de boete van het CAK en inschrijven bij de KVK. Die bedragen komen pas op 1 januari online. Tot je ze leest, staat er opnieuw nakijken. |
| 15 december tot 10 januari | Zorg, toeslagen, studiefinanciering, belasting, paspoort en ID-kaart |
| 1 tot 15 juni | Alle regels zonder einddatum. Doe je dit niet, dan staat vanaf 16 juni ongeveer de helft op opnieuw nakijken. |
| Rond 1 juli | Minimumloon, bijstand, kinderbijslag, wettelijke rente |

Zo doe je een ronde:

1. `python3 tools/bron/nakijken.py --lijst 2027-07-15` laat zien wat er vóór die dag gelezen moet worden, met de link.
2. `python3 tools/bron/nakijken.py` kijkt of onze zinnen er nog staan. Staat een zin er niet meer? Lees de pagina zelf.
3. Zet de nieuwe periode erbij in `bron.json` of in de feitenbank. Haal de oude niet weg: die is nodig voor Wat veranderde er.
4. Zet een regel in `logboek.json` als je een fout van ons verbeterde.
5. `python3 tools/bron/bouw.py` en daarna `python3 -m unittest discover -s tests/bron`.
6. Een tweede mens opent de links van alles wat veranderde en vergelijkt het getal, het jaar en de groep.

## Openzetten

Alleen na een ja van Olivier. Er is één ding nodig: een echt e-mailadres waar mensen een fout melden.

1. `python3 tools/bron/openzetten.py adres` zet het adres en `open` in `instellingen.json`, haalt `noindex` weg, zet de pagina in `sitemap.xml` en bouwt opnieuw. Is het adres niet echt, dan verandert er niets.
2. `python3 -m unittest discover -s tests/bron` kijkt of alles bij elkaar past. De testen lezen zelf in `instellingen.json` of de pagina open of dicht hoort te zijn.
3. De prijzen van het CBR en de tandarts staan niet op de pagina: die sites laten ons niet toe. Opent een mens ze zelf? Haal dan `buiten_pagina` weg bij die feiten in `bron.json`.

Bovenaan staat de dag waarop er echt gelezen is. Die datum komt uit de gegevens en schuift nooit mee met vandaag.
