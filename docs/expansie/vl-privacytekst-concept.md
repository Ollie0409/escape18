# Privacy bij de Vlaamse demoles "Klaar voor 18" (concept)

Concept van 19 december 2026, aangevuld op 23 december 2026 (eindscherm en geluid van versie 1.3). Geldt voor de drie Vlaamse lessen. Nog niet goedgekeurd en niet gepubliceerd. Alles tussen vierkante haken is een plaatshouder: dat beslist Olivier (expansieplan v2, besluit 3 en 6). Geen juridisch advies; laten nalezen vóór publicatie.

## Wie is verantwoordelijk?

[naam stichting], [vestigingsadres], ingeschreven bij de Kamer van Koophandel (Nederland) onder nummer [KvK-nummer]. Vragen over privacy: [projectmailadres].

## Wat deze les verstuurt

Niets. De les stuurt geen antwoorden, geen namen, geen klascodes en geen feedback naar Escape 18 of naar iemand anders. Leerlingen maken geen account en geven geen naam in. De leerkracht kiest niet tussen Ja en Nee: in deze versie is er niets om te delen.

## Wat de les op het toestel bewaart

De les gebruikt de opslag van de browser op het toestel zelf (localStorage en sessionStorage). Die gegevens blijven op het toestel en gaan nergens heen.

| Wat | Waar | Hoe lang |
|---|---|---|
| Waar een duo in de les is (zaak, puzzel, sterren), zodat het na een hapering verder kan | sessionStorage en localStorage | Tot het duo klaar is of een nieuwe les start. Na 60 minuten gebruikt de les het niet meer en wist ze het bij de volgende keer openen |
| Leerkrachtenscherm: de klascode, de timer en of de les gestart is | localStorage | 3 uur na de laatste wijziging; Nieuwe klascode wist het |
| Eindbaas: de stand van een lopende ronde | sessionStorage | Hoogstens 60 minuten |
| Eindbaas: het hoogste getal (record), zonder naam of code | localStorage | Tot iemand de sitegegevens van de browser wist |
| Eindscherm: de vinkjes, de gekozen stap en datum van "Jouw plan" en wat iemand daar typt | sessionStorage van dit tabblad | Hoogstens een uur, of tot het tabblad sluit |
| Of het geluid van de les aan staat | localStorage | Tot iemand de sitegegevens wist |
| Een willekeurige code die de volgorde van de antwoorden bepaalt | sessionStorage van dit tabblad | Tot het tabblad sluit |
| Leeshulp: de gekozen lettergrootte | sessionStorage van dit tabblad | Tot het tabblad sluit |

Er zijn geen cookies. De les laadt geen lettertypes, scripts of afbeeldingen van andere sites. Wissen kan via de instellingen van de browser (sitegegevens wissen).

## Wat de hoster ziet

Wie een webpagina opent, stuurt altijd het IP-adres van het toestel en enkele technische gegevens (browser, tijdstip, gevraagde pagina) naar de server die de pagina levert. Deze les staat bij [hoster en land]. Die bewaart zulke logbestanden [termijn], om de dienst te laten werken en te beveiligen. Met de hoster is een verwerkersovereenkomst gesloten op naam van [naam stichting]. Escape 18 gebruikt die logbestanden niet om leerlingen te volgen.

Let op (voor Olivier, niet voor publicatie): op het moment van schrijven staat de demo nog op GitHub Pages (Verenigde Staten), zonder verwerkersovereenkomst. Deze tekst klopt pas na de verhuizing naar een eigen domein bij een EU-hoster (expansieplan v2, 4.6).

## Jongeren en toestemming

In België mag een jongere vanaf 13 jaar zelf toestemming geven voor een online dienst (artikel 7 van de wet van 30 juli 2018; Gegevensbeschermingsautoriteit). Deze les vraagt geen toestemming, omdat ze geen persoonsgegevens verzamelt. De school beslist of de les in de klas gebruikt wordt.

## Uw rechten

U kunt ons vragen welke gegevens we van u hebben; bij deze les zijn dat er geen. Hebt u een klacht? Mail [projectmailadres]. U kunt ook terecht bij de Gegevensbeschermingsautoriteit (gegevensbeschermingsautoriteit.be).

## Bronnen

- Gegevensbeschermingsautoriteit, Het beginsel van de toestemming (wet van 30 juli 2018): "de Verordening heeft de lidstaten de mogelijkheid gelaten om de leeftijdsgrens te verlagen tot 13 jaar; dit is ook de grens die door de Belgische wet is vastgesteld" (gelezen op 19 december 2026).
- De bewaarde gegevens komen uit de code van de les (`tools/lesfabriek/src/engine/vl-klaar-voor-18.html.tpl`, gelezen op 19 december 2026).

Nog te bevestigen vóór publicatie: de termijn voor logbestanden bij de gekozen hoster; of de Belgische informatieplicht voor websites (Wetboek van economisch recht) iets extra vraagt (economie.fgov.be gaf een captcha); en de AI-zin (besluit 3).
