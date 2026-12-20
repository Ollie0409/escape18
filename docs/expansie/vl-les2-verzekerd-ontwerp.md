# Tweede Vlaamse les: "Verzekerd voor Vlaanderen" (inhoudsontwerp)

**Stand 20 december 2026: gebouwd** als `vl-verzekerd/` op branch `claude/demo-vlaanderen` (concept-PR #130), op verzoek van Olivier (doel 4), vóór Poort 0 en 1b. Niet gepubliceerd, noindex, niet in de sitemap of `lessons.json`. Feitencontrole met citaten: `vl-les2-feitencontrole.md`. F7 en F11 zijn opgelost (zie de tabel). Wat de bouw anders deed dan dit ontwerp, staat onderaan. Een Vlaamse leerkracht moet de les nog nalezen.

19 december 2026. Expansieplan v2, 2.4 en M10: de tweede Vlaamse pilotles is een aangepaste versie van "Verzekerd" (type A), eindterm 11.04, zonder overlap met "Klaar voor 18". Dit is alleen het ontwerp met een feitentabel. Bouwen gebeurt pas na Poort 0 (26 februari 2027) en de keuze van de lessen voor de najaarspilot (Poort 1b, 11 juni 2027). De Nederlandse les "Verzekerd" (v1.1, pilotafwijking 5) blijft ongewijzigd.

## Doel en aansluiting

- **Eindterm 11.04** (derde graad, alle finaliteiten): "De leerlingen lichten verantwoordelijkheid en aansprakelijkheid bij een schadegeval toe." ([Codex, decreet onderwijsdoelen](https://codex.vlaanderen.be/PrintDocument.ashx?geannoteerd=false&id=1038726), gelezen 19 december 2026)
- **Leerdoelen.** 1. De leerling legt uit wanneer je aansprakelijk bent: fout, schade en een verband tussen beide. 2. De leerling weet wat de familiale verzekering (BA privéleven) dekt en wat niet (geen auto-ongevallen). 3. De leerling weet dat je op kot aansprakelijk blijft voor schade aan het kot, en hoe dat verzekerd kan zijn. 4. De leerling onderscheidt de verplichte ziekteverzekering via de mutualiteit van een hospitalisatieverzekering.
- **Geen overlap met "Klaar voor 18".** Die demo gaat over Groeipakket, kotwaarborg, mutualiteit (ten laste tot 25) en achteraf betalen. "Verzekerd voor Vlaanderen" gaat over schade en verzekeringen. Alleen het kot komt in beide voor: daar is het hier de schade, niet de waarborg. De checkvragen mogen geen sleutel of afleider van "Klaar voor 18" overnemen (controle met `checkoverlap.py` op beide lessen).

## Opzet (zelfde vorm als Route 18 v1.2 en de Vlaamse demo 1.2)

Verhaal: "Het spreekuur van de verzekeringsmakelaar" is te commercieel (KBS-fonds en Wikifin: geen productreclame). Voorstel: weer de infobalie van jeugdhuis De Kaai (verzonnen), nu met vier schadegevallen in de mailbox. Zelfde Inge, zodat de leerlingen de vorm kennen.

| Zaak | Situatie (verzonnen) | Puzzels (2 gewone + 1 bonus) | Briefje | Feit(en) |
|---|---|---|---|---|
| 1. Wie betaalt de schade? | Jonas fietst tegen een geparkeerde auto; Lisa's hond bijt een broek kapot; een bal door een ruit bij het voetbal; een ongeval met de auto van mama | Sorteren: fout ja of nee, schade ja of nee, verband ja of nee; keuze: welk geval dekt de familiale niet (auto) ; bonus: fabels aantikken | Aantal gevallen met aansprakelijkheid | F1, F2, F3 |
| 2. Familiale verzekering | Een gezinspolis (verzonnen, met "(verzonnen)") en vier schadegevallen in het weekend | Getal: hoeveel betaalt de verzekering na een vrijstelling (verzonnen bedrag in de polis); sorteren: privéleven of niet; bonus: chat met vriend | Cijfer uit de polis | F2, F4 |
| 3. Op kot | De kraan blijft open; water loopt naar de kamer eronder (Wikifin-voorbeeld: herstel € 1.500) | Keuze: wie is aansprakelijk; tik aan: drie manieren om het kot te verzekeren; bonus: inboedel en diefstal | Cijfer uit het voorbeeld | F5, F6, F7 |
| 4. Ziekenhuis | Lien breekt haar enkel; factuur met tussenkomst mutualiteit en een supplement voor een eenpersoonskamer | Getal: wat blijft over na de mutualiteit; sorteren: wat dekt een hospitalisatieverzekering vaak wel of niet; bonus: kamerkeuze | Cijfer van de factuur | F8, F9 |

Eindbaas: zelfde regels als de demo; nepmail van een "verzekeraar" die een premie terugbetaalt via een link (tekens uit de EBA-gids). Rang: Vrijwilliger, Medewerker, Jeugdwerker, Topjeugdwerker.

Start- en eindcheck (vorm A en B, 4 vragen en 1 controlevraag): één vraag per leerdoel; nieuwe namen en bedragen; niets uit "Klaar voor 18".

## Feitentabel (gelezen op 19 december 2026)

| # | Feit | Bron | Citaat | Status |
|---|---|---|---|---|
| F1 | Aansprakelijk ben je pas bij fout, schade en een oorzakelijk verband | [Wikifin, BA Familiale](https://www.wikifin.be/nl/budget-betalen-lenen-en-verzekeren/verzekeren/familie/ba-familiale) (aangepast 20 augustus 2026) | "Om voor een ongeval aansprakelijk te worden gesteld, moeten drie voorwaarden vervuld zijn: je moet een fout hebben begaan, anderen moeten schade hebben geleden en de schade moet het gevolg zijn van die fout." | Bevestigd. De wettelijke basis (Boek 6 van het nieuwe Burgerlijk Wetboek, sinds 1 januari 2025) nog bij een primaire wettekst nakijken: ejustice gaf geen toegang |
| F2 | De familiale (BA privéleven) betaalt schade die je in je privéleven aan anderen veroorzaakt | Wikifin, BA Familiale | "Een verzekering BA Familiale neemt (een deel van) de vergoeding op zich die je moet betalen als je in je privéleven schade veroorzaakt aan derden." | Bevestigd |
| F3 | Geen dekking voor wat een andere verplichte BA moet dekken, zoals auto-ongevallen | Wikifin, BA Familiale | "De verzekering BA Familiale biedt echter geen bescherming tegen de risico's die door een andere verplichte BA-verzekering gedekt moeten zijn, zoals auto-ongevallen. Hiervoor heb je een BA Auto nodig." | Bevestigd |
| F4 | Ouders zijn verantwoordelijk voor hun minderjarige kinderen; de polis dekt ook schade door mensen, dieren en goederen waarvoor je verantwoordelijk bent | Wikifin, BA Familiale | "Dat geldt zowel voor de schade die je zelf berokkent als voor de schade die veroorzaakt wordt door mensen, dieren en goederen voor wie je verantwoordelijk bent. Zo zijn ouders verantwoordelijk voor hun minderjarige kinderen" | Bevestigd |
| F5 | Ook als de eigenaar een woonverzekering heeft, blijft de student als huurder aansprakelijk voor schade aan het kot | [Wikifin, woonverzekering voor een kotstudent](https://www.wikifin.be/nl/budget-betalen-lenen-en-verzekeren/verzekeren/wonen/moet-je-voor-een-kotstudent-een-woonverzekering) (aangepast 8 juni 2026) | "Zelfs als de eigenaar van het pand een woonverzekering heeft, blijft je zoon als huurder aansprakelijk voor de schade." | Bevestigd |
| F6 | Drie manieren om een kot te verzekeren: polis van de ouders (als het kind daar gedomicilieerd is), eigen woonverzekering, of afstand van verhaal bij de verhuurder | Wikifin, kotstudent | "Ofwel is het kot gedekt door de woonverzekering van de ouders als het kind nog bij hen gedomicilieerd is. (...) Ofwel kan de student-huurder zelf een woonverzekering afsluiten. Ofwel kan de verhuurder een woonverzekering afsluiten met de optie 'afstand van verhaal' tegenover de huurders." | Bevestigd |
| F7 | Bij een gewone woninghuur moet de huurder zijn aansprakelijkheid voor brand en waterschade verzekeren | [Codex, Vlaams Woninghuurdecreet](https://codex.vlaanderen.be/PrintDocument.ashx?id=1029963), art. 29 | "De huurder is aansprakelijk voor brand en waterschade, tenzij hij bewijst dat de brand buiten zijn schuld is ontstaan. Hij is verplicht zijn aansprakelijkheid voor brand en waterschade te verzekeren" | Bevestigd voor gewone huur. **Opgelost op 20 december 2026:** titel III (art. 53 tot 65) maakt alleen artikel 8, 9, 12, 25 tot 28, 39 en hoofdstuk 5 van titel II van toepassing, artikel 29 niet; de brochure van Wonen-Vlaanderen over studentenhuur zegt "Beide partijen sluiten dan ook best een brandverzekering af". De les zegt alleen dat de plicht niet in de regels voor studentenhuur staat en dat de overheid het aanraadt (`vl-les2-feitencontrole.md`) |
| F8 | Een hospitalisatieverzekering is een aanvulling op de verplichte ziekteverzekering; ze betaalt pas na de mutualiteit | [Wikifin, wat dekt de hospitalisatieverzekering](https://www.wikifin.be/nl/budget-betalen-lenen-en-verzekeren/verzekeren/gezondheid/de-hospitalisatieverzekering/wat-dekt-de) (aangepast 23 januari 2026) | "De hospitalisatieverzekering vormt een aanvulling op de verplichte verzekering 'gezondheidszorg'. De kosten die je moet betalen, worden dus pas na tussenkomst van je mutualiteit of de Hulpkas terugbetaald." | Bevestigd |
| F9 | Kies je een duurdere kamer dan je polis dekt, dan betaalt de verzekering de supplementen niet | Wikifin, hospitalisatie | "Je verzekeringscontract dekt een tweepersoonskamer. Als je in het ziekenhuis aankomt, kies je voor een eenpersoonskamer. De supplementen die het ziekenhuis dan voor een eenpersoonskamer aanrekent, worden niet door je hospitalisatieverzekering terugbetaald." | Bevestigd |
| F10 | Tot 25 kun je ten laste van een ouder bij de mutualiteit blijven | RIZIV (zie `vl-feitencontrole.md`) | "Kind ten laste (onder de 25 jaar)" | Bevestigd; alleen als achtergrond, want dit zit al in "Klaar voor 18" |
| F11 | Klachten over een verzekering: Ombudsman van de Verzekeringen | [ombudsman-insurance.be](https://www.ombudsman-insurance.be/nl/klacht-indienen/) | "Bespreek eerst het probleem met de tussenpersoon in verzekeringen of met de verzekeringsonderneming in kwestie." "Blijft er een geschil? Contacteer ons." | Bevestigd op 20 december 2026 (ombudsman.as gaf een certificaatfout) |

Wat niet in de les komt: premies en prijzen van echte verzekeraars, merknamen, advies om een product te kopen (KBS en Wikifin: geen commerciële inhoud). Alle polissen en bedragen in de documenten zijn verzonnen en zo gelabeld.

## Schatting en volgorde

- Bouwen: ongeveer 9 agent-uren (type A, plan 7.2), plus 1 tot 2 uur aparte feitencontrole en 1 tot 2 uur verwerken van de Vlaamse review.
- Volgorde: na Poort 0 de Nederlandse uitkomsten van "Verzekerd" bekijken (welke checkvragen waren zwak), dan pas de Vlaamse zaken definitief maken; F7 en F11 eerst bevestigen.
- Leerkracht: een Vlaamse leerkracht leest het ontwerp vóór het bouwen (Poort 1b vraagt "Verzekerd" door een Vlaamse leerkracht nagelezen).

## Gebouwd op 20 december 2026: afwijkingen van dit ontwerp

- **Zaak 1**: zes gevallen in plaats van vier, allemaal jongeren van 18 of ouder (dan hangt "wie is aansprakelijk" niet af van de aansprakelijkheid van ouders). Sorteren: aansprakelijk of niet; keuze: welke schade betaalt de familiale niet (de auto); bonus: fabels aantikken. Briefje 4 (vier aansprakelijk).
- **Zaak 2**: getal (schade min franchise, € 900 min € 250), sorteren (familiale betaalt of niet: ook werk en iets wat je huurt vallen erbuiten, Wikifin) en bonus chat met een vriendin. Briefje 2 (franchise € 250).
- **Zaak 3**: de schade is aan het kot zelf, niet aan de kamer eronder. Reden: de familiale dekt geen schade "in het kader van een contractuele relatie" (Wikifin), maar schade aan een andere woning kan daarbuiten vallen; zo blijft het antwoord eenduidig. Keuze: wie is aansprakelijk; fouten aantikken in het lijstje van Robbe (drie manieren, en twee fouten); bonus: verplicht of aangeraden (F7). Briefje 3 (drie manieren).
- **Zaak 4**: getal (wat na het ziekenfonds overblijft), sorteren per polis (verzekering of Lien zelf: supplement, franchise, 1 maand voor en 3 maanden na) en bonus kamerkeuze op de opnameverklaring (RIZIV). Briefje 6 (€ 600).
- **Kast**: code 3264 in de volgorde van de checklist (sleutel, pen, hart, oog); de volgorde van spelen is 4236.
- **Checks**: A1 en B1 aansprakelijkheid (vaas, laptop), A2 en B2 auto en familiale, A3 en B3 kot en verzekerde eigenaar, A4 en B4 wie eerst betaalt in het ziekenhuis; controlevragen over provincies (Grondwet, artikel 5). Geen overlap van 5 woorden met de les of met "Klaar voor 18" (`checkoverlap.py` en de nieuwe spec).
- **Eindbaas**: zelfde regels en tijden; nepmail van de verzonnen Verzekeringen Zandloper ("je krijgt geld terug"), afzender met een streepje voor @gmail.com. Geen enkel eindbaasitem gaat over de auto of over wie eerst betaalt (sleutels van A2, B2, A4, B4).
- **Sjabloon**: dezelfde Vlaamse kopie als "Klaar voor 18" (`vl-klaar-voor-18.html.tpl`), zonder wijziging; daarom ook dezelfde vaste teksten ("Eindbaas: het spreekuur", "Jongere ... van ..." in de rij).

