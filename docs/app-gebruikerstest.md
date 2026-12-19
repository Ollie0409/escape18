# Synthetische gebruikerstest: drie persona's (fase 1 MVP)

Datum: 19 december 2026, klok in de test op 19 december 2026. Dit is geen test met jongeren. Een agent speelde drie verzonnen
persona's na in Chromium (Playwright, `tests/e2e/specs/opgeregeld.spec.mjs`, blok "synthetische gebruikerstest") en las daarna elk scherm
als beoordelaar, met de vragen uit 7.3 van het plan: lukt een lijst zonder hulp, staat de belangrijkste datum bovenaan, snap je waarom
een taak er staat, lukt één taak in de agenda. De echte jongerentest (maart, met toestemming) blijft nodig.

Ernst: 1 = blokkeert, 2 = verwart of mist iets belangrijks, 3 = schoonheid.

Dit is ronde 2. Ronde 1 (eerder op 19 december) vond drie punten van ernst 2. De controlekamer koos de oplossingen (omkeerbaar);
ze zitten in deze build en de drie persona's zijn opnieuw gedraaid:

| Bevinding ronde 1 | Oplossing in ronde 2 | Uitkomst |
|---|---|---|
| Fixus bovenaan voor iedereen die hbo of universiteit kiest | Optionele vraag bij vraag 3: "Heeft jouw studie een numerus fixus of selectie? Ja, Nee, Weet ik niet". Alleen bij Ja de taak met 15 januari. Bij Weet ik niet of geen antwoord: één taak "Check of je studie een numerus fixus heeft" met link naar het overzicht op Studiekeuze123 en dezelfde vraag op de kaart en de taakpagina. Die taak verdwijnt na 15 januari | Havo 5 ziet geen fixusdatum meer bovenaan; wie Ja kiest, ziet 15 januari wel bovenaan |
| Negen taken tegelijk in "Nu regelen" voor wie al 18 is | Hoogstens 3 taken onder "Nu regelen", op urgentie en gevolg: eerst een harde datum, dan wat geld kost als je het mist. De rest staat onder "Deze maand" | Mbo 2 ziet 3 taken bovenaan |
| Niets over doorstromen na vmbo of mbo | Na vmbo kun je bij vraag 3 "havo" kiezen (hbo en universiteit staan dan niet in de lijst). Taken "Van vmbo naar havo" (Rijksoverheid, hoe zit het vmbo in elkaar) en "Van mbo naar hbo" (Rijksoverheid, met welke diploma's naar hogeschool of universiteit) | Beide taken verschijnen; geen verzonnen landelijke datum voor de havo |

## Ronde 3: de vijf persona's uit de review (19 december 2026)

Na de review (`review-mvp.md`, GO MET EISEN) zijn de tien MOET-punten en een deel van de ZOU-punten verwerkt. De vijf persona's van de
review zijn opnieuw gespeeld op 360 px met de klok op 19 december 2026 (`tests/e2e/specs/opgeregeld.spec.mjs`, blok "review: vijf
persona's opnieuw"; 3 en 5 ook op de echte inhoud, blok "echte 18 Hulp-inhoud"). Uitvoer per persona: `test-results/opgeregeld/review-*.json`.

| Persona | Nu | Wat de review vond | Uitkomst ronde 3 |
|---|---|---|---|
| Havo 5 naar hbo, fixus Ja (mei 2009) | 11 taken. Vandaag: fixus 15 januari, DigiD, MijnOverheid | Kopjes lezen als deadlines | Kopjes heten "Begin in januari 2027" enzovoort. Geen dubbele "eerstvolgende datum" (15 januari staat al bovenaan) |
| Vwo 6 naar universiteit, net 18, bijbaan (november 2008) | 13 taken. Vandaag: tegemoetkoming, zorgverzekering, zorgtoeslag | "Het liefst vóór 6 november 2026"; dubbele datum bij stemmen | "Het liefst zo snel mogelijk". Geen eerstvolgende datum als er drie dingen nu moeten en die datum pas over meer dan een maand is |
| Mbo 2 bol met bijbaan, 18 (Rotterdam op de echte inhoud) | 12 taken. Vandaag: studiefinanciering, zorgverzekering, zorgtoeslag | Sterkste lijst; 5400 px lang | Ongewijzigd sterk. Bovenaan Hulp nu de link naar Echte hulp. De lijst is nog steeds lang (5500 px): zie open punten |
| Vmbo 4 naar havo (september 2010) | 8 taken. Vandaag: DigiD, van vmbo naar havo, MijnOverheid | Dun, weinig reden om terug te komen | Taak zegt nu ook "Vraag je mentor of dit met jouw leerweg kan". Na de drie taken: "Alles wat nu moet, is geregeld" en "Je volgende stap begint in juni 2028" |
| Net 18, werkt, brief van het CJIB | 9 taken. Vandaag: zorgverzekering, zorgtoeslag, loonheffingskorting | "Ik werk" gaf geen werktaken; "Zet in mijn lijst" verstopt; "We bewaren je datum niet" klopte niet | Werktaken staan erin ("Je ziet dit omdat je werkt."), geen bijbaanvraag meer. Briefpagina: "Zet in mijn agenda of lijst", daarin twee knoppen naast elkaar en de zin "dan staat de datum alleen op dit toestel" |

Nieuw voor iedereen: na de startvragen het scherm "Wat heb je al geregeld?" (vinkjes in één keer, daarna "Goed begin: 2 van 12 heb je
al geregeld"), uitleg van numerus fixus, loonheffingskorting, tegemoetkoming en overbrugging op de kaart zelf (met bron), en in de kop
van elke pagina "Gaat het niet goed?" naar Echte hulp.

Nog open na ronde 3: de lijst blijft lang op een telefoon (4400 tot 6000 px); tijd per taak en "wat het oplevert" staan er nog niet
in (dat vraagt per taak een bron); tussenjaar, jeugdhulp en jongeren zonder Nederlandse nationaliteit (waterschap) hebben nog geen taak.

## Persona 1: havo 5, gaat studeren (geboren maart 2009, na school hbo, fixusvraag niet ingevuld, geen bijbaan)

- Lijst na 2 verplichte en 2 optionele vragen; script 5 seconden, geschat voor een mens 40 tot 70 seconden.
- 11 taken. Vandaag: 1) zorgverzekering vóór de verjaardag in maart 2027, 2) DigiD, 3) "Check of je studie een numerus fixus heeft".
  Eerstvolgende datum: 1 maart 2027 (zorgverzekering). Januari 2027: aanmelden vóór 1 mei. Maart 2027 heeft het label "Je wordt 18"
  met eigen risico, zorgtoeslag en stemmen op 17 maart. Mei: studiefinanciering, het liefst vóór 7 juli 2027.
- Op de checkkaart staat de vraag met Ja en Nee. Ja: de checkkaart verdwijnt, "Numerus fixus: aanmelden tot en met 15 januari" staat
  bovenaan in Vandaag en als eerstvolgende datum, de focus gaat naar de kop van de lijst en een melding zegt dat de lijst is aangepast.
- "Waarom zie ik dit?" bij de check: "omdat je na school naar hbo wilt en je nog niet invulde of je studie een numerus fixus of selectie heeft".

Bevindingen:
- Opgelost: fixus staat niet meer bovenaan zonder antwoord.
- (3) "Aanmelden hbo of universiteit vóór 1 mei" staat onder januari, omdat de taak vier maanden vooraf in beeld komt. Klopt, maar een
  lezer kan denken dat het in januari moet. De kaart zegt zelf "Uiterlijk 1 mei 2027".
- (3) "Tegemoetkoming scholieren" en "overbrugging" blijven moeilijke woorden zonder uitleg op de kaart (begrippenlijst is fase 4).

## Persona 2: mbo 2 met bijbaan (geboren juni 2008, bol, gemeente Voorbeeldstad)

- 12 taken. "Nu regelen" heeft er 3: studiefinanciering mbo (al recht sinds 1 juli 2026, aanvragen vóór 31 juli 2027), zorgverzekering,
  zorgtoeslag. "Deze maand": loonheffingskorting, minimumloon, DigiD, MijnOverheid, studentenreisproduct en eigen risico.
  Maart 2027: aangifte vanaf 1 maart en stemmen op 17 maart.
- De minimumloontaak heet voor wie al 18 is "Check of je het minimumloon voor 18 jaar krijgt" (was: "als je 18 wordt").
- Hulp: de gemeente uit het profiel staat meteen gekozen, zonder dat die in het adres komt. Met de echte inhoud (zie onder) werkt dat
  voor alle 30 gemeenten.

Bevindingen:
- Opgelost: 3 in plaats van 9 taken bovenaan; de titel van de loontaak klopt nu.
- (2) Een "Wat heb je al geregeld?"-scherm met vinkjes in één keer is er nog niet. Met 3 bovenaan is de druk lager; het blijft een
  kandidaat voor fase 2.

## Persona 3: vmbo 4, twijfelt (geboren januari 2010, weet nog niet wat na school)

- 8 taken. Vandaag: 1) aanmelden mbo uiterlijk 1 april 2027, 2) DigiD, 3) "Twijfel je? Doe een keuzetest" (KiesMBO en Studiekeuze123;
  het woord "gratis" is weg, omdat die pagina's dat niet zeggen). De 18-taken staan in oktober 2027 en januari 2028.
- Kiest zij bij vraag 3 "havo": "Van vmbo naar havo" (extra vak naast het eindexamen, anders de toelatingseisen van de school; vraag de
  school tot wanneer je je aanmeldt), geen mbo-aanmelding, en de tegemoetkoming scholieren komt terug omdat ze dan op school zit als ze 18 wordt.

Bevindingen:
- Opgelost: doorstromen naar de havo is een taak met een primaire bron. Een landelijke aanmelddatum voor de havo bestaat volgens de
  gelezen bronnen niet; de app noemt er geen.
- (3) Wie bij vraag 3 "Weet ik nog niet" kiest, ziet de havo-route niet. Bewust: de keuzetest en 1 april zijn dan belangrijker.

## Echte 18 Hulp-inhoud (v4.5, buiten de repo)

Gebouwd met `python3 tools/app_build.py --inhoud <map>` naar een map buiten de repo en getest met `E18_APP_ECHT=<map>` (blok
"echte 18 Hulp-inhoud" in de e2e-spec, ook in Firefox en WebKit) en `APP_INHOUD=<map>` (unittest).

- Brievenhulp: alle 16 brieven, routes en begrippen. Taken linken naar de echte brief (bijvoorbeeld zorgverzekering naar de brief van het
  CAK, aangifte naar de uitnodiging van de Belastingdienst). "Zet in mijn lijst" werkt op een echte brief.
- Lokale hulp: alle 30 gemeenten in de keuzelijst bij de start en bij Hulp. Per gemeente de geverifieerde hulp met controledatum,
  daarna hulp die deels is gecontroleerd (met label, zonder telefoonnummer of kosten), en altijd de site van de gemeente. Zes gemeenten
  hebben nog geen geverifieerde hulp (Amsterdam, Leiden, Middelburg, Veere, Vlissingen, Westland); die tonen de site van de gemeente.
- Persona 3 met gemeente Rotterdam (16 jaar) ziet het Jongerenloket Rotterdam gewoon, met "Voor 18 tot en met 26 jaar" als uitleg.
  Geen dienst wordt verborgen op leeftijd.
- "Gratis" staat alleen bij hulp met kosten gratis en een kosten_bron (poort P19). De pagina heet in de app "Hulp", niet "Gratis hulp".
- Geen claim met NIET TE VERIFIËREN als feit: de build weigert een tag naar zo'n claim (P03), en geen pagina bevat de claimtabel of de
  statuswoorden.
- axe: 0 schendingen op brieven, een echte brief, Hulp, een route en Westland.

## Voor alle drie

- Toegankelijkheid: axe 0 schendingen op 9 schermen, licht en donker; alles met alleen het toetsenbord; geen horizontaal scrollen op
  320 px, 360 px en bij 200 procent zoom (683 bij 384).
- Opslag: alleen de negen profielvelden (nieuw: fixus), vinkjes met datum en eventueel brieven; geen naam of dag van geboorte. Alleen nu
  laat localStorage leeg. Een antwoord op de vraag bij een taak gaat naar hetzelfde profiel op het toestel.
- (Opgelost in ronde 3) De route Echte hulp komt nu uit `tools/echte_hulp.json` en staat in elke build, ook met de echte inhoud.
- (3) Een paar woorden blijven moeilijk voor B1 (numerus fixus, loonheffingskorting, studentenreisproduct). Het zijn de officiële namen die
  de jongere op de brief en de site terugziet; uitleg per woord komt met de gedeelde begrippenlijst.

Ruwe uitvoer van de test (per persona een JSON en een schermafbeelding) komt in `tests/e2e/test-results/opgeregeld/` en staat niet in de repo.
