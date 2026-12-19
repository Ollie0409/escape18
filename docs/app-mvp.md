# App rond je 18e: fase 1 MVP (testversie)

Stand: 19 december 2026 (na de review `review-mvp.md`, oordeel GO MET EISEN; alle tien MOET-punten verwerkt, zie onder).
Werktitel intern; in de app staat alleen de beschrijving "Rond je 18e" (constante `APP_NAAM` in `tools/app_html.py`), geen merk.
Niet gedeployed, niet gelinkt vanaf de site, elke pagina `noindex`.

## Nooit de repo-build aan jongeren laten zien

`app/` in de repo is gebouwd uit de verzonnen voorbeeldinhoud van 18 Hulp (een verzonnen incassobrief en een verzonnen loket).
Elke pagina draagt daarom de stempel **Voorbeeld, niet gebruiken**. Een test met jongeren draait alleen op de build met de echte
inhoud (`--inhoud`), naar een map buiten de repo, met `--testperiode` en een echt contactadres (`--contact`). Zolang Olivier geen
contactadres koos, kan dat alleen met `--concept`: dan staat op elke pagina **Testversie, concept** en de plaatshouder
`[CONTACTADRES]`. Zo'n build is ook niet voor jongeren.

## Wat het is

Een statische PWA in `app/`, gebouwd uit `tools/app/taken.json` (tijdlijn) en de 18 Hulp-inhoud (brieven en lokale hulp).
Vijf schermen, zoals hoofdstuk 4.3 van het plan:

| Scherm | Pad | Wat |
|---|---|---|
| Mijn lijst | `app/` | Zonder profiel: uitleg, twee knoppen (lijst maken, brief snappen), alle taken. Met profiel: voortgang, Vandaag (3 taken en de eerstvolgende datum), tijdlijn per maand met de maand van je 18e, afvinken met een kleine beloning, alles of één taak in je agenda (.ics) |
| Je lijst in 1 minuut | `app/start/` | Twee verplichte vragen (geboortemaand en jaar; school en leerjaar of mbo-niveau en leerweg), vier optionele (na school, bijbaan, wonen, gemeente als keuzelijst). Bij hbo of universiteit een extra optionele vraag: numerus fixus of selectie (Ja, Nee, Weet ik niet). Na vmbo staat havo in de lijst, hbo en universiteit niet. Bewaren op dit toestel of Alleen nu |
| Taak | `app/taak/<id>/` | Wat, waarom, wanneer, hoe, officiële link, bronnen met leesdatum, controledatum, disclaimer, en "Voor jou" (je eigen datum, afvinken, agenda) |
| Brieven | `app/brieven/`, `app/brief/...` | De 18 Hulp-pagina's met de app-navigatie; op een briefpagina "Zet in mijn lijst" (de laatste dag die je zelf invult) |
| Echte hulp | `app/route/echte-hulp/` | Voor wie het niet goed gaat: 112, 113 Zelfmoordpreventie (bellen en chat, dag en nacht), In je bol (16 tot en met 27 jaar), De Kindertelefoon (tot 18), Geldfit en schuldhulp van de gemeente. Uit `tools/echte_hulp.json`, in elke build. Bereikbaar via "Gaat het niet goed?" in de kop van elke pagina, de voet van elke pagina, bovenaan Hulp (waar "Ik snap het niet of durf niet" uitkomt) en Meer uitleg bij Brieven |
| Wat is deze app? | `app/route/over/` | Eigen tekst: van Escape 18 (begon als studentenproject van team Klaar voor Later in de RSM-minor Entrepreneurship, nu voortgezet door Olivier Runge), testversie, geen overheid, wat er wel en niet met gegevens gebeurt, contact |
| Hulp | `app/gratis-hulp/` | Hulp voor heel Nederland en voor alle gemeenten uit `hulp.json`: geverifieerde hulp met controledatum, deels gecontroleerde hulp met label (zonder telefoonnummer of kosten), altijd de site van de gemeente. De gemeente uit je profiel staat al gekozen, zonder in het adres te komen |
| Ik | `app/ik/` | Wat er op het toestel staat, kopie downloaden (.json), kopie terugzetten (met controle op vorm en versie), alles wissen, privacy in gewone taal, "wij zijn geen overheid", foutmelding per mail met waarschuwing |

## Regels die de code afdwingt

- Alles op het toestel: één object `rond18-v1` in localStorage (bewaren) of sessionStorage (Alleen nu), elke toegang in try/catch,
  gegevens met een verkeerde vorm worden gewist. Geen account, geen server, geen tellers, geen cookies, geen verzoek naar een ander domein.
- Nooit naam, BSN, DigiD of bankgegevens: er is geen tekstveld voor persoonsgegevens. Wel een zoekveld op Brieven en Zoek (hoogstens
  100 tekens); wat je typt blijft in de browser (via `window.name`, niet in het adres). Verder alleen keuzelijsten, keuzerondjes, vinkjes,
  een datum en een bestand. Bij het terugzetten van een kopie komt de titel van een brief uit de eigen inhoud; een onbekende brief wordt geweigerd.
- Geboortemaand en jaar, geen dag. De 18e verjaardag rekent met de eerste dag van die maand (voorzichtig).
- Elke externe link `rel="noreferrer noopener"`, `meta referrer no-referrer`, CSP met `script-src 'self'`, geen inline script of stijl.
- Elke zin in de tijdlijninhoud eindigt op een tag: `[f:feit]` (feit met bron, letterlijk citaat, periode en `geldig_tot`) of `[advies]`.
  `tools/app_build.py` controleert dat (codes A01 tot en met A12) en schrijft `docs/app-feitentabel.md`.
- Verouderd: een taak na zijn `geldig_tot` krijgt een label, de lijst een balk, de taakpagina de balk van 18 Hulp. Een verkiezing na de dag zelf
  verdwijnt. Agenda-afspraken zeggen dat ze niet worden bijgewerkt en dat de brief of de officiële site voorgaat.
- Brieven in de agenda krijgen altijd een neutrale titel ("Iets regelen (1)"); voor de hele lijst kan de jongere dat zelf aanzetten.
- Fixus: de taak met 15 januari staat alleen in de lijst als de jongere Ja antwoordt (bij de start of op de kaart "Check of je studie een
  numerus fixus heeft"). Zonder antwoord of bij Weet ik niet staat die checktaak er, met link naar Studiekeuze123; na 15 januari verdwijnt hij.
- Wie al 18 is, ziet hoogstens 3 taken onder "Nu regelen" (eerst een harde datum, dan wat geld kost als je het mist); de rest staat
  onder "Deze maand".
- Echte hulp (codes E01 tot en met E08, `tools/echte_hulp.py`): elk nummer, elke tijd, elke leeftijd en elk "gratis" of "anoniem" staat in
  een citaat van de eigen site van die organisatie of van rijksoverheid.nl, met leesdatum. Een verzonnen lijn (voorbeeld, verzonnen,
  example.org) is een bouwfout, ook in de voorbeeldbuild en in 18 Hulp. De build faalt ook als de pagina een lijn of nummer mist.
- Contact (A14): de app gebruikt geen persoonlijk adres. Zonder `--contact` toont hij `[CONTACTADRES]` en faalt de build met echte
  inhoud, behalve met `--concept`. Een Gmail-, Hotmail- of ander persoonlijk adres geeft ook A14.
- Testperiode (A15): met `--testperiode VAN:TOT` faalt de build als een taak, brief, route, begrip, de lokale hulp, de echte hulp of
  een claim (P08) vóór het einde van de testperiode verloopt. Op de testdag staat dan nergens de balk "misschien oud".
- Nooit een advies-datum in het verleden: ligt "het liefst vóór" al achter je, dan staat er "het liefst zo snel mogelijk".
- Havo of mbo met daarna universiteit: eerst de taak "Naar de universiteit: eerst je propedeuse op het hbo" (vwo-diploma of
  hbo-propedeuse), geen fixusvraag of fixuscheck. "Ik werk" krijgt de werktaken (minimumloon, loonheffingskorting, aangifte) en geen
  bijbaanvraag. De fixusvraag gaat alleen over een numerus fixus; voor andere selectie verwijst de app naar de site van de opleiding.
- 'Gratis' staat alleen waar de bron het zegt: in de tijdlijn alleen in een zin met een feit (code A13), bij hulp alleen bij kosten gratis
  met een kosten_bron (P19). Een dienst wordt nooit verborgen op leeftijd; de leeftijd staat er als uitleg bij. Een claim met
  NIET TE VERIFIËREN kan niet als feit in de tekst (P03).

## Bouwen en testen

```
python3 tools/app_build.py                       # controleer en bouw app/ en docs/app-feitentabel.md (voorbeeldinhoud 18 Hulp)
python3 tools/app_build.py --inhoud <map> --uit <buiten de repo> --feitentabel /tmp/f.md --contact <adres> --testperiode 2027-03-01:2027-03-31
                                                 # de build voor een test met jongeren (contactadres: besluit Olivier)
python3 tools/app_build.py --inhoud <map> --uit <buiten de repo> --feitentabel /tmp/f.md --concept   # zonder contactadres, niet voor jongeren
python3 tools/app_build.py --alleen-brieven --uit <map>   # terugval: alleen de brievenhulp
python3 -m unittest discover -s tests/app -v      # inhoud, feitentabel, build, privacyregels, lokale hulp, tijdlijnmotor (node)
APP_INHOUD=<map> python3 -m unittest discover -s tests/app   # plus de test op de echte inhoud (bouwt met --concept)
cd tests/e2e && npx playwright test specs/opgeregeld.spec.mjs --project=chromium   # 36 tests; @cross ook in Firefox en WebKit
E18_APP_ECHT=<uitvoermap> npx playwright test specs/opgeregeld.spec.mjs   # plus 5 tests op de echte inhoud (/escape18/app-echt/)
```

## Bewust niet gedaan (niet besloten of buiten fase 1)

- Geen naam, domein, host of accounts (besluit 1). Geen drager of stichting genoemd (besluit 5). Niets tellen (besluit 3). Geen uitgaven.
- Geen eigen interessetest: de taak "Twijfel je?" verwijst naar KiesMBO en Studiekeuze123 (besluit 4, keuze b).
- Geen echte 18 Hulp-brieven in de repo: in `app/` staat alleen de verzonnen voorbeeldbrief. De echte inhoud (v4.5) staat buiten de repo
  en is getest via `--inhoud`; de koppeling taak naar brief (zorgverzekering, eigen risico, zorgtoeslag, huurtoeslag, studiefinanciering,
  aangifte, reisproduct stopzetten) werkt dan. De route Echte hulp komt niet uit de inhoud maar uit `tools/echte_hulp.json` (in de repo,
  ook voor 18 Hulp), zodat geen enkele build een verzonnen lijn kan tonen.
- Geen meldingen buiten het toestel. Terugkomen gaat via de agenda en via de zin "Je volgende stap begint in ..." als er nu niets hoeft.
- Geen pushmeldingen, geen QR-export, geen versleutelde kopie, geen begrippenlijst bij de taken, geen A2-versie, geen Engels.
- Service worker en installeren zijn gebouwd (zelfde aanpak als 18 Hulp, cache `app18-`). De review heeft de worker op localhost
  getest (81 bestanden in de cache, offline openen werkt); op https nog niet. De lettertypen staan nu in `app/fonts/` (met hun
  licentie) en dus ook in de offline lijst, ook in een build naar een losse map.

## Vóór de test met jongeren: inhoud opnieuw lezen (MOET 2)

Op 19 december 2026 noemen DUO en de Belastingdienst nog geen bedragen voor 2027 (gelezen: ov-schuld en verrekening "in 2026",
aanmaningskosten DUO 9 euro, CJIB 9 euro administratiekosten, rente toeslagen 4,3 procent sinds 1 januari 2026, aangifte vanaf 58 en
19 euro, verzuimboete 469 euro, boete BRP tot 325 euro). Dit kan dus pas in januari 2027. `python3 tools/app_build.py --inhoud <map>
--concept --testperiode 2027-03-01:2027-03-31` noemt nu 36 punten (A15); de build met echte inhoud faalt vanaf 1 januari 2027 ook
zonder testperiode (P08), tot dit gedaan is:

| Bestand (echte inhoud) | Wat opnieuw lezen voor 2027 | Nu geldig tot |
|---|---|---|
| brieven/studentenreisproduct.md | srp-c7 ov-schuld per halve maand (D12, D13) | 31 december 2026 |
| checklist/aangifte-elk-jaar.md | chk-c8 (toeslag over 2025 tot 31-12-2026): vervangen of weghalen | 31 december 2026 |
| checklist/zorgtoeslag-aanvragen.md | claim met periode 2026 | claim 2026 |
| brieven/belastingdienst-aangifte.md | bd-c2 tot bd-c6: 58 en 19 euro, 1 mei, aanmaning, verzuimboete (B7, B8, B9) | 31 januari 2027 |
| brieven/cjib-boete.md | cjib-c6: administratiekosten (R14) | 31 januari 2027 |
| brieven/duo-studiefinanciering.md | duo-c6 ov-schuld en verrekening, duo-c8 aanmaningskosten (D4, D7, D8) | 31 januari 2027 |
| brieven/eigen-risico-rekening.md | er-c3 (385 euro in 2026): alleen 2027 noemen (er-c11, 400 euro) | 31 januari 2027 |
| brieven/gemeente-belasting-brp.md | gem-c4 boete BRP (R5) | 31 januari 2027 |
| brieven/toeslagen-voorschot-terugvordering.md | toe-c5 rente (B3) | 31 januari 2027 |
| brieven/zorgverzekeraar-aanmaning.md | zv-c6 bestuursrechtelijke premie CAK (J2, O4) | 31 januari 2027 |
| brieven/deurwaarder-beslag.md, brieven/incassobureau.md | alle claims tijdloos: bronnen opnieuw lezen, geldig_tot doorzetten | 31 januari 2027 |

In de tijdlijn (`tools/app/taken.json`) noemt de taak "Studentenreisproduct stopzetten" geen bedrag meer, alleen dat de ov-schuld per
halve maand oploopt (bron DUO, geldig tot 30 juni 2027); de bedragen staan in de brief. Zo heeft hetzelfde bedrag geen twee
houdbaarheden meer (MOET 3).

## Waar het staat

`tools/app/taken.json` (inhoud), `tools/app_build.py` (controle, feitentabel, build), `tools/app_html.py` (pagina's), `tools/app_tijdlijn.js`
(motor), `tools/app_ui.js` (schermen), `tools/app_kern.js` (opslag en briefknop). Gedeeld met 18 Hulp: `tools/hulp_ics.js` (optionele
melding een week vooraf) en `tools/hulp_gemeente.js` (gemeente uit het profiel). Synthetische gebruikerstest: `docs/app-gebruikerstest.md`.
