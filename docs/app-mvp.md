# App rond je 18e (testversie)

Stand: 23 december 2026. Fase 1 (tijdlijn, brievenhulp, lokale hulp) is op 19 december beoordeeld (`review-mvp.md`, GO MET EISEN; alle
tien MOET-punten verwerkt). Fase 2 voegt toe: de start in drie stappen, Kiezen, Ik met sleutelbos en mapje, en een losse testversie in
één bestand. Fase 2 is nog niet door een onafhankelijke reviewer of door jongeren bekeken.
Werktitel intern; in de app staat alleen de beschrijving "Rond je 18e" (constante `APP_NAAM` in `tools/app_html.py`), geen merk.
Niet gedeployed, niet gelinkt vanaf de site, elke pagina `noindex`.

## Nooit de repo-build aan jongeren laten zien

`app/` in de repo is gebouwd uit de verzonnen voorbeeldinhoud van 18 Hulp (een verzonnen incassobrief en een verzonnen loket).
Elke pagina draagt daarom de stempel **Voorbeeld, niet gebruiken**. Een test met jongeren draait alleen op de build met de echte
inhoud (`--inhoud`), naar een map buiten de repo, met `--testperiode` en een echt contactadres (`--contact`). Zolang Olivier geen
contactadres koos, kan dat alleen met `--concept`: dan staat op elke pagina **Testversie, concept** en de plaatshouder
`[CONTACTADRES]`. Zo'n build is ook niet voor jongeren.

## Voor de volgende eigenaar

1. **Inhoud apart, app apart.** Brieven, routes, begrippen en `hulp.json` komen uit `--inhoud <map>`. De app kent geen brief-id's of aantallen;
   de tests ook niet. Nieuwe brieven: alleen opnieuw bouwen. Een taak wijst naar een brief met het veld `brief` in `tools/app/taken.json`;
   bestaat die brief niet in de inhoud, dan valt de link weg (geen fout). Kreeg een brief een andere id, pas dat veld dan aan.
2. **Een brief in iemands lijst bewaart de id.** Verdwijnt een brief-id uit de inhoud, dan blijft hij wel in de lijst staan, maar de link
   werkt niet meer en een kopie met die id wordt bij terugzetten geweigerd. Verander id's dus liever niet na de eerste test.
3. **Bedragen vervallen vanzelf.** De start, Mijn lijst en Ik tonen alleen bedragen waarvan `geldig_tot` nog niet voorbij is (nu 1 december
   2027). Nieuwe bedragen: feit en citaat in `taken.json`, bedrag in `schermen.json`. De build eist dat het bedrag letterlijk in het citaat staat (S02).
4. **Opslag heeft versie 1 met nieuwe velden** (`kiezen`, `map`, `weg`, `instellingen.later`, `instellingen.dag`). `App18.vul` zet ze bij oude
   gegevens leeg neer. Een nieuw veld: eerst `leeg()`, `vul()` en `geldig()` in `tools/app_kern.js`, anders wist de app iemands gegevens.
5. **Vrije tekst bestaat op één plek**: de naam van een school of opleiding bij Kiezen (hoogstens 60 tekens). `App18.tekstFout` weigert
   mailadressen, reeksen van 7 of meer cijfers en rekeningnummers, ook bij het terugzetten van een kopie. Houd dat zo.
6. **Nog open**: contactadres (besluit Olivier, zie A14), de bedragen in de brieven voor 2027 (tabel onderaan), een review van fase 2, een
   test op een echte iPhone en Android, en de test met jongeren. `maat` bij een taak ("Klein klusje") is onze eigen schatting, geen feit.

## Wat het is

Een statische PWA in `app/`, gebouwd uit `tools/app/taken.json` (tijdlijn, feiten en bronnen), `tools/app/schermen.json` (start, Kiezen, Ik) en de
18 Hulp-inhoud (brieven en lokale hulp). Vijf tabs onderin, bij je duim; op een breed scherm bovenaan.

| Scherm | Pad | Wat |
|---|---|---|
| De start | `app/` zonder gegevens | Drie stappen, zes tikken. Eén: geboortemaand en jaar. Twee: meteen iets over jezelf (de scheurkalender met nog zoveel dagen, en bedragen met bron), dan school en klas of niveau. Drie: wat je samen per maand kunt krijgen, en aantikken wat je al hebt. Bewaren op dit toestel of Alleen nu. Er staat niets opgeslagen tot de laatste knop |
| Mijn lijst | `app/` | Scheurkalender (elke dag gaat er een blaadje af), geld dat je nog kunt aanvragen, voortgang met je sleutels, de eerstvolgende open dag, de tijdlijn (de eerste taak groot, de rest kort met Meer), één vraag tegelijk om de lijst scherper te maken, Niet voor mij, Waar of niet waar, alles in je agenda |
| Kiezen | `app/kiezen/` | Jouw aanmelddatum (15 januari, 1 april of 1 mei, met dagen, agenda en officiële link), je eigen open dagen, drie opleidingen naast elkaar met je eigen scores, een munt opgooien, en vragen om mee te nemen |
| Ik | `app/ik/` | Een zin over wie je nu bent, je sleutelbos, wat eraan komt, geld dat er voor je kan zijn, je mapje, en je gegevens: wat er staat, kopie, terugzetten, wissen, privacy |
| Jouw antwoorden | `app/start/` | Alle vragen op één scherm, om aan te passen (en voor wie direct op dit adres komt) |
| Taak | `app/taak/<id>/` | Wat, waarom, wanneer, hoe, officiële link, bronnen met leesdatum, controledatum, en "Voor jou" (je eigen datum, het bedrag, afvinken, agenda) |
| Brieven | `app/brieven/`, `app/brief/...` | De 18 Hulp-pagina's met de app-navigatie; op een briefpagina "Zet in mijn lijst" |
| Hulp | `app/gratis-hulp/` | Hulp voor heel Nederland en voor alle gemeenten uit `hulp.json`: geverifieerde hulp met controledatum, deels gecontroleerde hulp met label (zonder telefoonnummer of kosten), altijd de site van de gemeente. De gemeente uit je profiel staat al gekozen, zonder in het adres te komen |
| Echte hulp | `app/route/echte-hulp/` | Voor wie het niet goed gaat: 112, 113 Zelfmoordpreventie, In je bol, De Kindertelefoon, Geldfit en schuldhulp. Uit `tools/echte_hulp.json`, in elke build, bereikbaar vanaf elk scherm |
| Wat is deze app? | `app/route/over/` | Van Escape 18 (begon als studentenproject van team Klaar voor Later in de RSM-minor Entrepreneurship, nu voortgezet door Olivier Runge), testversie, geen overheid, wat er met gegevens gebeurt, contact |

### Keuzes in fase 2

- **De datum die telt.** Kiezen rekent met het jaar waarin je klaar bent met je school. Alleen bij hbo of universiteit staat 15 januari erbij,
  met de vraag of je studie een numerus fixus heeft; zeg je Ja, dan is dat je datum. Havo of mbo naar de universiteit: eerst het hbo, dus geen
  fixusvraag. Naar de havo of werken: geen landelijke datum, en dat staat er. Na de datum staat er wat nog kan, met bron.
- **Open dagen halen we niet op.** We linken naar de kalender van Studiekeuze123 (hbo en universiteit) en van KiesMBO; de jongere zet zelf een dag
  neer. Agenda: twee meldingen om 16.00 uur (een week ervoor en de dag ervoor; binnen een week: de dag ervoor en de ochtend zelf), met de gekozen vragen.
- **Vergelijken zonder eindcijfer.** Zes vragen, score 1 tot en met 5, hoogstens twee sterren voor wat jij belangrijk vindt. De zin eronder zegt alleen
  wat je zelf invulde. De munt beslist niets: hij vraagt wat je voelt als hij valt.
- **Sleutels in plaats van punten.** Een sleutel krijg je alleen voor iets wat je deed (een taak afgevinkt, bij een school geweest, drie opleidingen
  gescoord, een brief afgehandeld, je mapje compleet). Geen reeksen, geen dagdoel, niets raakt kwijt als je wegblijft. Sleutels worden berekend, niet opgeslagen.
- **Mijn mapje** bewaart per papier alleen `true`. De opslag weigert elke andere waarde.

## Regels die de code afdwingt

- Alles op het toestel: één object `rond18-v1` in localStorage (bewaren) of sessionStorage (Alleen nu), elke toegang in try/catch,
  gegevens met een verkeerde vorm worden gewist. Geen account, geen server, geen tellers, geen cookies, geen verzoek naar een ander domein.
- Nooit naam, BSN, DigiD of bankgegevens: er is geen tekstveld voor persoonsgegevens. Wel een zoekveld op Brieven en Zoek (hoogstens
  100 tekens; wat je typt blijft in de browser, via `window.name`, niet in het adres) en bij Kiezen de naam van een school of opleiding
  (hoogstens 60 tekens, met controle, zie boven). Verder alleen keuzes, vinkjes, een datum, een tijd en een bestand. Bij het terugzetten van een kopie komt de titel van een brief uit de eigen inhoud; een onbekende brief wordt geweigerd.
- Geboortemaand en jaar, geen dag. De 18e verjaardag rekent met de eerste dag van die maand (voorzichtig).
- Elke externe link `rel="noreferrer noopener"`, `meta referrer no-referrer`, CSP met `script-src 'self'`, geen inline script of stijl.
- Elke zin in de tijdlijninhoud eindigt op een tag: `[f:feit]` (feit met bron, letterlijk citaat, periode en `geldig_tot`) of `[advies]`.
  `tools/app_build.py` controleert dat (codes A01 tot en met A13, en S01 tot en met S05 voor `schermen.json`) en schrijft `docs/app-feitentabel.md`.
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
python3 tools/app_build.py --inhoud <map> --uit <buiten de repo> --feitentabel /tmp/f.md --concept --los <pad>/rond-je-18e.html
                                                 # ook alles in één bestand: dubbelklik om te openen, geen server nodig (tools/app_los.py)
python3 -m unittest discover -s tests/app -v      # inhoud, schermen, feitentabel, build, privacyregels, lokale hulp, tijdlijn en rekenwerk (node)
APP_INHOUD=<map> python3 -m unittest discover -s tests/app   # plus de test op de echte inhoud (bouwt met --concept)
cd tests/e2e && npx playwright test specs/opgeregeld.spec.mjs specs/app-fase2.spec.mjs --project=chromium   # @cross ook in Firefox en WebKit
E18_APP_ECHT=<uitvoermap> npx playwright test specs/opgeregeld.spec.mjs   # plus de tests op de echte inhoud (/escape18/app-echt/)
```

De losse testversie is voor de maker en een begeleider. Hij doet geen enkel verzoek (`connect-src 'none'`), opent officiële sites in een nieuw
tabblad, en laat de links naar de lessen weg. Mag de browser niets bewaren, dan onthoudt hij alles tot je hem sluit.

Testuitslag op 23 december 2026: 41 unittests groen met de echte inhoud, 114 van 18 Hulp groen, 62 van 62 browsertests in Chromium en 44 van 44
`@cross`-tests in Firefox en WebKit (inhoud uit `18hulp-inhoud-v42`, zoals die toen was). Daarin: axe zonder schendingen op alle schermen en vellen
in licht en donker, 320 en 360 px, minder beweging, offline via de service worker, en de losse testversie via `file://` en in een afgeschermd frame.

## Bewust niet gedaan (niet besloten of buiten deze fase)

- Geen naam, domein, host of accounts (besluit 1). Geen drager of stichting genoemd (besluit 5). Niets tellen (besluit 3). Geen uitgaven.
- Geen eigen interessetest: de taak "Twijfel je?" verwijst naar KiesMBO en Studiekeuze123 (besluit 4, keuze b).
- Geen echte 18 Hulp-brieven in de repo: in `app/` staat alleen de verzonnen voorbeeldbrief. De echte inhoud staat buiten de repo
  en is getest via `--inhoud`; de koppeling taak naar brief (zorgverzekering, eigen risico, zorgtoeslag, huurtoeslag, studiefinanciering,
  aangifte, reisproduct stopzetten) werkt dan. De route Echte hulp komt niet uit de inhoud maar uit `tools/echte_hulp.json` (in de repo,
  ook voor 18 Hulp), zodat geen enkele build een verzonnen lijn kan tonen.
- Geen meldingen buiten het toestel. Terugkomen gaat via de agenda en via de zin "Je volgende stap begint in ..." als er nu niets hoeft.
- Geen pushmeldingen, geen QR-export, geen versleutelde kopie, geen begrippenlijst bij de taken, geen A2-versie, geen Engels.
- Service worker en installeren zijn gebouwd (zelfde aanpak als 18 Hulp, cache `app18-`). De review heeft de worker op localhost
  getest (offline openen werkt; sinds fase 2 ook in `app-fase2.spec.mjs`); op https nog niet. De lettertypen staan nu in `app/fonts/` (met hun
  licentie) en dus ook in de offline lijst, ook in een build naar een losse map.

## Vóór de test met jongeren: inhoud opnieuw lezen (MOET 2)

Op 19 december 2026 noemen DUO en de Belastingdienst nog geen bedragen voor 2027 (gelezen: ov-schuld en verrekening "in 2026",
aanmaningskosten DUO 9 euro, CJIB 9 euro administratiekosten, rente toeslagen 4,3 procent sinds 1 januari 2026, aangifte vanaf 58 en
19 euro, verzuimboete 469 euro, boete BRP tot 325 euro). Dit kan dus pas in januari 2027. `python3 tools/app_build.py --inhoud <map>
--concept --testperiode 2027-03-01:2027-03-31` noemt op 23 december 36 punten (A15); de build met echte inhoud faalt vanaf 1 januari 2027 ook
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

Inhoud: `tools/app/taken.json` (taken, feiten, bronnen), `tools/app/schermen.json` (bedragen, data, vragen, documenten, sleutels, stellingen).
Bouw: `tools/app_build.py` (controle, feitentabel), `tools/app_html.py` (pagina's), `tools/app_stijl.css` (stijl), `tools/app_los.py` (één bestand).
Scripts: `tools/app_kern.js` (opslag, briefknop), `tools/app_tijdlijn.js` (motor), `tools/app_groei.js` (bedragen, data, vergelijken, sleutels, agenda van
eigen dagen; puur rekenwerk), `tools/app_delen.js` (scheurkalender, sleutels, melding, vel van onderen), `tools/app_begin.js` (de start), `tools/app_ui.js`
(Mijn lijst, antwoorden, taak), `tools/app_kiezen.js`, `tools/app_ik.js`. Gedeeld met 18 Hulp: `tools/hulp_ics.js` en `tools/hulp_gemeente.js`.
Synthetische gebruikerstest van fase 1: `docs/app-gebruikerstest.md`.
