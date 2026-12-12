# Claimcheck (fase 4a, 12 december 2026)

Wat: alle nieuwe en gewijzigde regels op de branch ten opzichte van main (`git diff origin/main...HEAD`), in html-, js-, mjs- en md-bestanden onder `platform/` en `tools/`: 42 bestanden, ongeveer 5.400 toegevoegde regels, inclusief de teksten van fase 4a.

## Gezocht op

| Zoektocht | Hoe | Gevonden |
|---|---|---|
| Lange en halve streepjes (em en en dash) | grep op de twee tekens in alle toegevoegde regels | 1 treffer, in een test die juist controleert dat teamnamen geen streepje hebben. Geen in tekst. |
| Streepje met spaties als gedachtestreepje | grep op letter, spatie, streepje, spatie, letter | Alleen code (`x - y`). Geen in tekst. |
| Effectclaims | grep op onder meer verbeter, bewezen, effect, effectief, helpt, leert meer, motiveert, motivatie, leerwinst, aantoonbaar, betrokkenheid, stimuleert, zorgt voor, en Engels improve, proven, boost, engage, learn more | Geen. Daarna met de hand nagelezen: elke "werkt" gaat over de verbinding ("Live verbinding werkt", "of de EU-jurisdictie werkt"), niet over het effect van de les. |
| Schoolnamen | grep op college, lyceum, gymnasium, ROC, scholengemeenschap, montessori, christelijk, katholiek, Erasmus, "school" plus een naam | Geen. Alleen algemene woorden (school, schoolnetwerk, schoolproxy). |
| Persoonsnamen van leerlingen | grep op veelvoorkomende voornamen | Geen. Wel "Olivier" (eigenaar van het project, bij wat alleen hij kan doen en bij het akkoord). |
| Beloftes over wat niet gebouwd is | nagelezen: privacy.html paragraaf 8, privacy-site-concept.md, docentuitleg.html | Wat afhangt van de deploy staat als nog te controleren (EU-jurisdictie op het gratis plan, verwerkersvoorwaarden van Cloudflare, logs van Cloudflare zelf). De docentuitleg zegt onderaan dat de modus nog niet aan staat voor scholen. |

## Aangepast

- Niets in bestaande teksten: de zoektochten vonden niets om te herstellen.
- In de nieuwe teksten van fase 4a is tijdens het schrijven al gelet op dezelfde regels. "Gokken loont dus niet" in de docentuitleg beschrijft de puntenregel (alleen de eerste poging telt), geen effect van de les.

## Buiten deze diff, wel gezien

- `platform/docent/index.html`, blokje "Wat gebeurt er met de gegevens?": "Teams heten Team 1, Team 2 en zo verder, met een kleur." Dat klopt niet in een wedstrijd (daar een naam uit de vaste lijst). Deze tekst staat al op main en is in fase 4a niet aangepast; bijwerken samen met de privacytekst na akkoord van Olivier (ook genoemd in privacy-site-concept.md).
- In hetzelfde blokje en in de lead van het docentscherm staat dat live meekijken in deze testversie uit staat. Dat klopt zolang `relay: ''` in `platform/core/config.js` staat.
