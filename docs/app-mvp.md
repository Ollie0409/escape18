# App rond je 18e: fase 1 MVP (testversie)

Stand: 19 december 2026. Werktitel intern; in de app staat alleen de beschrijving "Rond je 18e" (constante `APP_NAAM` in
`tools/app_html.py`), geen merk. Niet gedeployed, niet gelinkt vanaf de site, elke pagina `noindex`.

## Wat het is

Een statische PWA in `app/`, gebouwd uit `tools/app/taken.json` (tijdlijn) en de 18 Hulp-inhoud (brieven en lokale hulp).
Vijf schermen, zoals hoofdstuk 4.3 van het plan:

| Scherm | Pad | Wat |
|---|---|---|
| Mijn lijst | `app/` | Zonder profiel: uitleg, twee knoppen (lijst maken, brief snappen), alle taken. Met profiel: voortgang, Vandaag (3 taken en de eerstvolgende datum), tijdlijn per maand met de maand van je 18e, afvinken met een kleine beloning, alles of één taak in je agenda (.ics) |
| Je lijst in 1 minuut | `app/start/` | Twee verplichte vragen (geboortemaand en jaar; school en leerjaar of mbo-niveau en leerweg), vier optionele (na school, bijbaan, wonen, gemeente als keuzelijst). Bij hbo of universiteit een extra optionele vraag: numerus fixus of selectie (Ja, Nee, Weet ik niet). Na vmbo staat havo in de lijst, hbo en universiteit niet. Bewaren op dit toestel of Alleen nu |
| Taak | `app/taak/<id>/` | Wat, waarom, wanneer, hoe, officiële link, bronnen met leesdatum, controledatum, disclaimer, en "Voor jou" (je eigen datum, afvinken, agenda) |
| Brieven | `app/brieven/`, `app/brief/...` | De 18 Hulp-pagina's met de app-navigatie; op een briefpagina "Zet in mijn lijst" (de laatste dag die je zelf invult) |
| Hulp | `app/gratis-hulp/` | Hulp voor heel Nederland en voor alle gemeenten uit `hulp.json`: geverifieerde hulp met controledatum, deels gecontroleerde hulp met label (zonder telefoonnummer of kosten), altijd de site van de gemeente. De gemeente uit je profiel staat al gekozen, zonder in het adres te komen |
| Ik | `app/ik/` | Wat er op het toestel staat, kopie downloaden (.json), kopie terugzetten (met controle op vorm en versie), alles wissen, privacy in gewone taal, "wij zijn geen overheid", foutmelding per mail met waarschuwing |

## Regels die de code afdwingt

- Alles op het toestel: één object `rond18-v1` in localStorage (bewaren) of sessionStorage (Alleen nu), elke toegang in try/catch,
  gegevens met een verkeerde vorm worden gewist. Geen account, geen server, geen tellers, geen cookies, geen verzoek naar een ander domein.
- Nooit naam, BSN, DigiD of bankgegevens: er bestaat geen tekstveld in de app (alleen keuzelijsten, keuzerondjes, een datum en een bestand).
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
- 'Gratis' staat alleen waar de bron het zegt: in de tijdlijn alleen in een zin met een feit (code A13), bij hulp alleen bij kosten gratis
  met een kosten_bron (P19). Een dienst wordt nooit verborgen op leeftijd; de leeftijd staat er als uitleg bij. Een claim met
  NIET TE VERIFIËREN kan niet als feit in de tekst (P03).

## Bouwen en testen

```
python3 tools/app_build.py                       # controleer en bouw app/ en docs/app-feitentabel.md (voorbeeldinhoud 18 Hulp)
python3 tools/app_build.py --inhoud <map> --uit <buiten de repo> --feitentabel /tmp/f.md   # brieven en lokale hulp uit de echte 18 Hulp-inhoud
python3 tools/app_build.py --alleen-brieven --uit <map>   # terugval: alleen de brievenhulp
python3 -m unittest discover -s tests/app -v      # inhoud, feitentabel, build, privacyregels, lokale hulp, tijdlijnmotor (node)
APP_INHOUD=<map> python3 -m unittest discover -s tests/app   # plus de test op de echte inhoud
cd tests/e2e && npx playwright test specs/opgeregeld.spec.mjs --project=chromium   # 27 tests; @cross ook in Firefox en WebKit
E18_APP_ECHT=<uitvoermap> npx playwright test specs/opgeregeld.spec.mjs   # plus 3 tests op de echte inhoud (/escape18/app-echt/)
```

## Bewust niet gedaan (niet besloten of buiten fase 1)

- Geen naam, domein, host of accounts (besluit 1). Geen drager of stichting genoemd (besluit 5). Niets tellen (besluit 3). Geen uitgaven.
- Geen eigen interessetest: de taak "Twijfel je?" verwijst naar KiesMBO en Studiekeuze123 (besluit 4, keuze b).
- Geen echte 18 Hulp-brieven in de repo: in `app/` staat alleen de verzonnen voorbeeldbrief. De echte inhoud (v4.5) staat buiten de repo
  en is getest via `--inhoud`; de koppeling taak naar brief (zorgverzekering, eigen risico, zorgtoeslag, huurtoeslag, studiefinanciering,
  aangifte, reisproduct stopzetten) werkt dan. De echte inhoud heeft nog geen route Echte hulp.
- Geen pushmeldingen, geen QR-export, geen versleutelde kopie, geen begrippenlijst bij de taken, geen A2-versie, geen Engels.
- Service worker en installeren zijn gebouwd (zelfde aanpak als 18 Hulp, cache `app18-`), maar niet in een browser op https getest:
  de testserver draait op 127.0.0.1, waar de worker zich niet aanmeldt.

## Waar het staat

`tools/app/taken.json` (inhoud), `tools/app_build.py` (controle, feitentabel, build), `tools/app_html.py` (pagina's), `tools/app_tijdlijn.js`
(motor), `tools/app_ui.js` (schermen), `tools/app_kern.js` (opslag en briefknop). Gedeeld met 18 Hulp: `tools/hulp_ics.js` (optionele
melding een week vooraf) en `tools/hulp_gemeente.js` (gemeente uit het profiel). Synthetische gebruikerstest: `docs/app-gebruikerstest.md`.
