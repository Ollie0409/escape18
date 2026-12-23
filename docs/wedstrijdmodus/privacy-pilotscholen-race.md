<!-- CONCEPT, wacht op akkoord van Olivier (19 december 2026). Niet versturen en niet op de site zetten zonder akkoord van Olivier. -->

# Concept: privacytekst voor pilotscholen, proef met de race

**Concept, wacht op akkoord van Olivier.** Deze tekst is voor pilotscholen waarvan een docent meedoet aan de proef met de race (besluit Olivier, 19 december 2026). Hij komt bij de privacytekst van de pilot die de scholen al kennen: als blok op `privacy.html` van de site en als bijlage bij de mail aan de docent. De volledige tekst over de live-modus staat in `live/docs/privacy.html`. De feiten komen uit de code op branch `claude/wedstrijdmodus` en worden getest in `relay/test/proef.test.mjs` en `relay/test/f5.test.mjs`.

---

## Proef met de race in de pilot

Sommige docenten in de pilot spelen Route 18 of Verzekerd met een race op het bord. Dat is een proef. De docent kiest daar zelf voor. Doet een docent niet mee, dan verandert er niets.

**De les blijft dezelfde.** De les, de begin- en eindvragen en het pilotonderzoek blijven precies zoals ze waren. Kiest de docent voor de gegevens voor het pilotonderzoek? Dan stuurt de les die gegevens zoals in elke pilotles. Er komt niets bij.

**Wat er voor de race bijkomt.** Voor de race gebruiken we Cloudflare. Cloudflare werkt voor ons als verwerker. Cloudflare regelt de verbinding tussen de apparaten en het bord. Cloudflare bewaart de gegevens van de race tijdens de les, opgeslagen in de EU. Dit zijn de gegevens:

- een klascode die wij maken, zonder school of klas erin;
- de les, de spelvorm, de instellingen en de tijden van aanmaken, starten, pauzeren en stoppen;
- per team een willekeurige teamcode, een nummer, een kleur en een teamnaam uit een vaste lijst, zoals "De Spaarmuizen";
- per team wanneer het meedeed, hoe vaak de verbinding opnieuw begon en wanneer het laatst is opgeslagen;
- per team de kamers, de punten per vraag en de eerste keuze per vraag als code van de optie;
- per team hoe vaak het een vraag probeerde, hoe vaak het in één keer goed was en hoe vaak het een hint gebruikte;
- per team of het klaar is en hoe lang het over de hele les deed, of de docent het uit de les haalde, en technische volgnummers van berichten;
- per team het antwoord op één vraag na de les: "Maakte de race de les leuker?" (Ja, Een beetje of Nee);
- teams die wachten om mee te doen, mislukte pogingen om de les over te nemen en geweigerde opdrachten, als teamcode of aantal;
- de docentsleutel en de herstelcode, alleen versleuteld als hash;
- of het een proefles is, of de docent koos voor het pilotonderzoek en de klascode van de les.

**Wissen na de les.** 10 minuten na het einde wissen we alles bij Cloudflare. De docent kan ook meteen op "Nu wissen" drukken. Sluit niemand de les af, dan wissen we alles na 12 uur. Cloudflare kan gewiste opslag technisch nog tot 30 dagen terugzetten. Dat doen wij niet. Lessen in pilotklassen die vóór 26 februari 2027 starten, tellen we nooit mee. Vanaf die datum blijven alleen anonieme tellingen per week, zonder klascode, teamnaam, school, plaats, dag of tijdstip. De vraag na de les tellen we dan alleen als minstens 5 teams van de klas antwoordden.

**Wat de docent ziet.** De docent ziet alleen hoeveel teams Ja, Een beetje of Nee kozen, vanaf 5 antwoorden. Nooit welk team wat koos.

**Wat we nooit vragen of bewaren.** Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen. Dus ook geen e-mailadressen, IP-adressen, gegevens over het apparaat of tekst die iemand typt. Om een verbinding te maken, ziet Cloudflare het IP-adres van elk apparaat. Wij slaan die adressen niet op.

**Vragen?** Mail naar [projectadres Escape 18]. Wil uw school een verwerkersovereenkomst of meer uitleg over onze rol? Mail ons.

---

## Wat Olivier nog moet doen voor deze tekst gebruikt wordt

1. Akkoord op deze tekst en op `live/docs/privacy.html` (paragraaf "Proef in pilotklassen").
2. Bij de eerste deploy nagaan of opslag in de EU werkt op het plan van het Cloudflare-account en welke verwerkersvoorwaarden van Cloudflare gelden. Zo niet, dan klopt "opgeslagen in de EU" niet.
3. Het projectadres invullen.
