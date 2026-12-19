# Synthetische gebruikerstest: drie persona's (fase 1 MVP)

Datum: 19 december 2026, klok in de test op 19 december 2026. Dit is geen test met jongeren. Een agent speelde drie verzonnen
persona's na in Chromium (Playwright, `tests/e2e/specs/opgeregeld.spec.mjs`, blok "synthetische gebruikerstest") en las daarna elk scherm
als beoordelaar, met de vragen uit 7.3 van het plan: lukt een lijst zonder hulp, staat de belangrijkste datum bovenaan, snap je waarom
een taak er staat, lukt één taak in de agenda. De echte jongerentest (maart, met toestemming) blijft nodig.

Ernst: 1 = blokkeert, 2 = verwart of mist iets belangrijks, 3 = schoonheid.

## Persona 1: havo 5, gaat studeren (geboren maart 2009, na school hbo, geen bijbaan)

- Lijst na 2 verplichte en 2 optionele vragen; script 5 seconden, geschat voor een mens 40 tot 70 seconden.
- 11 taken. Vandaag: 1) numerus fixus tot en met 15 januari 2027, 2) zorgverzekering vóór de verjaardag in maart 2027, 3) DigiD.
  Eerstvolgende datum: 15 januari 2027. Maart 2027 heeft het label "Je wordt 18" met eigen risico, zorgtoeslag en stemmen op 17 maart.
  Mei: studiefinanciering, het liefst vóór 7 juli 2027 (8 weken voor 1 september).
- "Waarom zie ik dit?" geeft bij fixus "omdat je na school naar hbo wilt": klopt en is te snappen.
- Agenda: alles in één bestand gaat; fixus staat op 15 januari met een melding een week ervoor.

Bevindingen:
- (2) Fixus staat voor iedereen die hbo of universiteit kiest bovenaan, terwijl de meeste opleidingen geen numerus fixus hebben. Dat kan
  onnodig schrikken. Voorstel fase 2: één extra vraag of de taak als "alleen als" tonen onder de 1 mei-taak.
- (3) "Tegemoetkoming scholieren" en "overbrugging" zijn moeilijke woorden zonder uitleg op de kaart (begrippenlijst is fase 4).

## Persona 2: mbo 2 met bijbaan (geboren juni 2008, bol, gemeente Voorbeeldstad)

- 12 taken, waarvan 9 in "Nu regelen", omdat hij al 18 is. Vandaag: 1) studiefinanciering mbo ("je hebt er al recht op sinds 1 juli 2026,
  nog niet aangevraagd? vóór 31 juli 2027"), 2) zorgverzekering, 3) "Check je loon".
  In maart 2027: aangifte vanaf 1 maart (bijbaan) en stemmen op 17 maart. Onderaan "Als het zover is": reisproduct stopzetten, met de
  ov-schuld per halve maand.
- Hulp: de gemeente uit het profiel staat meteen gekozen, zonder dat die in het adres komt.

Bevindingen:
- (2) Negen taken tegelijk in "Nu regelen" is veel voor iemand die al 18 is en de helft waarschijnlijk al deed. Al aangepast in deze ronde:
  weetjes (eigen risico, je mag stemmen) staan nu onderaan en nooit in Vandaag. Voorstel fase 2: bij de eerste keer "Wat heb je al geregeld?"
  met vinkjes in één scherm.
- (3) De titel "Check je loon als je 18 wordt" leest vreemd als je al 18 bent; de tekst eronder klopt wel ("Nu: je bent al 18").
- (2) Lokale hulp is in deze branch alleen de verzonnen Voorbeeldstad. Met de echte 18 Hulp-inhoud (30 gemeenten) is de keuzelijst echt.

## Persona 3: vmbo 4, twijfelt (geboren januari 2010, weet nog niet wat na school)

- 8 taken. Vandaag: 1) aanmelden mbo uiterlijk 1 april 2027, 2) DigiD, 3) "Twijfel je? Doe een gratis keuzetest" (KiesMBO en
  Studiekeuze123, geen eigen test). De 18-taken staan in oktober 2027 en januari 2028, met "Je wordt 18".
- Zij is 16: de app is gemaakt voor 17 tot 19, maar voor een vmbo 4-leerling is 1 april nu al de belangrijkste datum. Dat werkt.

Bevindingen:
- (2) Wie na vmbo naar havo wil, ziet niets over doorstromen; daar is geen landelijke datum voor (per school). Hooguit een link in fase 2.
- (3) Vraag 3 tot en met 6 overslaan mag; zonder antwoord op "na school" ziet een vmbo 4-leerling toch 1 april. Dat is bewust.

## Voor alle drie

- Toegankelijkheid: axe 0 schendingen op 9 schermen, licht en donker; alles met alleen het toetsenbord; geen horizontaal scrollen op
  320 px, 360 px en bij 200 procent zoom (683 bij 384).
- Opslag: alleen de acht profielvelden, vinkjes met datum en eventueel brieven; geen naam of dag van geboorte. Alleen nu laat localStorage leeg.
- (2) De brievenhulp heeft in deze branch één verzonnen voorbeeldbrief. De haak "ik snap deze brief niet" is pas te testen met de echte
  inhoud (buiten de repo) en hoort in de jongerentest van maart.
- (3) Een paar woorden blijven moeilijk voor B1 (numerus fixus, loonheffingskorting, studentenreisproduct). Het zijn de officiële namen die
  de jongere op de brief en de site terugziet; uitleg per woord komt met de gedeelde begrippenlijst.

Ruwe uitvoer van de test (per persona een JSON en een schermafbeelding) komt in `tests/e2e/test-results/opgeregeld/` en staat niet in de repo.
