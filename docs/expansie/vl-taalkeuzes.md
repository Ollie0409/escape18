# Vlaamse taalkeuzes in "Klaar voor 18" (demo 1.2)

19 december 2026. Regel: een woord gaat alleen naar het Vlaams als een Vlaamse bron of taaladvies het onderbouwt. Wat hier niet staat, blijft zoals het was. Een Vlaamse leerkracht leest de les nog na (Poort 1).

| Nederlands (sjabloon) | Vlaams (demo) | Waar | Bron en citaat (gelezen 19 december 2026) |
|---|---|---|---|
| docent, docenten, Docent | leerkracht, leerkrachten, Leerkracht | Alle teksten van het leerkrachtenscherm en de leerlingschermen (via `vl_tpl.py`, behalve het adres `#docent` en links naar `/docenten/`) | Wikifin School (FSMA, Belgische toezichthouder): "Leerkrachten ontdekken tijdens deze week hoe ze met ons materiaal (...) met hun leerlingen kunnen praten over geld." en "opleidingen aan leerkrachten" ([wikifin.be/nl/wikifin-school](https://www.wikifin.be/nl/wikifin-school)) |
| docentenscherm, docentblad, docentlink | leerkrachtenscherm, leerkrachtenblad, leerkrachtenlink | Idem, afgeleid van de regel hierboven | Zelfde bron |
| antwoordblad, Antwoorden (docent) | verbetersleutel, Verbetersleutel (leerkracht) | Knop en tekst bij de papieren versie, leerkrachtenblad blad 2 | Wikifin School: "Zeer praktische lessuggesties met verbetersleutels" (zelfde pagina) |
| GSM-abonnement (demo 1.0) | gsm-abonnement | Zaak 2 | CAW: "wanneer je geen belkrediet hebt op je gsm" ([caw.be/contacteer-ons](https://www.caw.be/contacteer-ons/)); kleine letters zoals de Vlaamse bron |
| Docentblad (pdf) | Leerkrachtenblad (pdf) | `vl-klaar-voor-18/leerkrachtenblad.pdf` | Afgeleid van "leerkracht" |
| havo 5 (voorbeeldklas) | 6e jaar | Lesverslag op het leerkrachtenscherm (`teacher.groupExample`) | Geen taalkeuze maar inhoud: derde graad, 5e en 6e jaar (Codex, decreet onderwijsdoelen, bijlage 2) |

Al Vlaams sinds demo 1.0 (PR #130) en niet veranderd: kot, mutualiteit, studentenjob, Groeipakket, studietoelage, klastitularis, CLB, OCMW, CAW, duo's.

## Bewust niet veranderd (geen bron gevonden, of niet nodig)

- **tweetal** naast **duo**: beide komen voor; de engine zegt "tweetal", de lesdata zegt "duo". Een Vlaamse leerkracht beslist.
- **printen**: volgens de Taalunie standaardtaal in het hele taalgebied; "afprinten" is daarnaast standaardtaal in België ([taaladvies.net](https://taaladvies.net/afprinten-of-afdrukken-of-uitprinten-of-printen/): "Afprinten is standaardtaal in België. Standaardtaal in het hele taalgebied zijn printen, uitprinten en afdrukken."). Dus geen wijziging nodig.
- **mentor, decaan, LOB**: komen in deze les niet voor.
- VRT Taal (vrttaal.net) gaf "Access Denied"; daar is niets uit gebruikt.

## Tweede les "Verzekerd voor Vlaanderen" (20 december 2026)

Zelfde sjabloon, dus dezelfde woorden op het leerkrachtenscherm (leerkracht, verbetersleutel). Nieuwe woorden in de lesdata, alle uit de Belgische bron die het feit draagt (gelezen 20 december 2026):

| Woord in de les | Waar | Bron en citaat |
|---|---|---|
| familiale (verzekering), BA Familiale, BA Auto | Zaak 1, 2, 3 | Wikifin, BA Familiale: "Een verzekering BA Familiale neemt (een deel van) de vergoeding op zich"; "Hiervoor heb je een BA Auto nodig." |
| franchise (vrijstelling) | Zaak 2, 4 | Wikifin, BA Familiale: "Over het algemeen voorzien verzekeraars een franchise (vrijstelling)". In Nederland heet dit "eigen risico"; dat woord staat niet in de les |
| gedomicilieerd, afstand van verhaal, kotgenoot, inboedel | Zaak 3 | Wikifin, kotstudent: "als het kind nog bij hen gedomicilieerd is"; "met de optie 'afstand van verhaal' tegenover de huurders"; "een van zijn of haar kotgenoten"; "de inboedel van het studentenkot" |
| hospitalisatieverzekering, mutualiteit, ziekenfonds | Zaak 4 | Wikifin, hospitalisatieverzekering: "pas na tussenkomst van je mutualiteit"; RIZIV: "rechtstreeks aan uw ziekenfonds" |
| eenpersoonskamer, tweepersoonskamer, gemeenschappelijke kamer, opnameverklaring, kamersupplement | Zaak 4 | RIZIV, Verzorging in ziekenhuizen: "gemeenschappelijke kamer, tweepersoonskamer, eenpersoonskamer"; "op de opnameverklaring"; "kamersupplementen" |
| jaarpremie | Polis in zaak 2 | Wikifin gebruikt "premie" ("Kies een contract in functie van de premie"); "jaarpremie" is een samenstelling daarvan |

Niet gebruikt, want geen Vlaamse bron gevonden of niet nodig: "kine" en "kinesitherapeut" (de les zegt "een controle bij de arts"), "zetel" (de les zegt "jas" en "laptop"). VRT Taal is niet opnieuw geprobeerd; Taalunie was niet nodig.

## Hoe het technisch werkt

`tools/lesfabriek/vl_tpl.py` maakt `src/engine/vl-klaar-voor-18.html.tpl` uit `route-18.html.tpl`. De woordregels staan in `VL_WORDS` en werken op elke Nederlandse tekst van de pagina (tabellen `nl` en `V12S`). Het sjabloon van Route 18 zelf verandert niet; de Nederlandse lessen krijgen geen nieuwe bytes (`make.py check`, stap 1). De tweede demo `vl-verzekerd` gebruikt hetzelfde sjabloon zonder wijziging (`src/pages.json`, engine `vl-klaar-voor-18.html.tpl`).
