# Inventaris: Escape 18 naar Opgeregeld

Gegenereerd door `python3 tools/hernoem.py --inventaris` op commit `ddfa1e2`. Er is nog niets hernoemd. Indeling per plek in `tools/hernoem-regels.json`: pas een regel aan of zet er een bovenaan om een plek te verplaatsen.

## Samenvatting

| Groep | Betekenis | Treffers | Bestanden |
|---|---|---:|---:|
| (a) | zichtbare merktekst, wordt hernoemd | 4756 | 166 |
| (b) | mag NIET veranderen | 275 | 82 |
| (c) | onduidelijk, mens beslist | 179 | 16 |

Daarnaast staan er 7887 code-ids, URL-paden en e-mailadressen met "escape18" of "e18" (groep b, hieronder per soort; ze bevatten geen spatie en geen "Escape 18" en worden dus nooit door de vervanging geraakt).

## Groep (a): zichtbare merktekst die verandert

### Per soort tekst

| Soort | Treffers | Bestanden |
|---|---:|---:|
| html-script | 3708 | 53 |
| html-tekst | 402 | 81 |
| html-meta | 240 | 68 |
| html-attribuut | 185 | 46 |
| html-titel | 138 | 134 |
| py-tekst | 43 | 11 |
| js-tekst | 21 | 9 |
| document | 10 | 8 |
| webmanifest | 4 | 2 |
| html-json-ld | 3 | 1 |
| json-tekst | 2 | 2 |

### Per rol van het bestand (bepaalt welke build daarna moet draaien)

| Rol | Treffers | Bestanden |
|---|---:|---:|
| gebouwd-lesfabriek | 2849 | 37 |
| lesfabriek-bron | 770 | 10 |
| handmatig | 566 | 51 |
| catalogus | 358 | 23 |
| gebouwd-vmbo-a2 | 86 | 2 |
| generator-tool | 69 | 19 |
| platform | 28 | 8 |
| test | 18 | 10 |
| document | 7 | 5 |
| backend | 5 | 1 |

### Meest voorkomende omgevingen (45 tekens voor en na, samengevoegd per gelijke omgeving)

- 94x `\n indexTitle: '[[Escape 18]]', indexDesc: 'Escape 18: `
- 80x `x.html" aria-label="[[Escape 18]], naar de homepage"><svg vi`
- 50x ` een gratis les van [[Escape 18]]. Leerlingen hebben geen ac`
- 49x `imiseerde gegevens; [[Escape 18]] behandelt ze als persoonsg`
- 49x `s persoonsgegevens. [[Escape 18]] is dus geen verwerker van `
- 48x `(AVG art. 4 lid 7): [[Escape 18]] bepaalt welke gegevens, wa`
- 48x `s (GDPR Art. 4(7)): [[Escape 18]] decides which data, for wh`
- 48x `pseudonymised data; [[Escape 18]] treats them as personal da`
- 48x `s personal data. So [[Escape 18]] is not a processor for the`
- 47x `der namen delen met [[Escape 18]]?', shareDoubt: 'Twijfelt u`
- 47x `amen.', shareWhat: '[[Escape 18]] ontvangt dan alleen de ant`
- 47x `{n}',\n consent: '[[Escape 18]] bewaart alleen welke antw`
- 47x `rowStart: (n, m) => '[[Escape 18]] · ${n} kamers · ongeveer `
- 47x `der namen delen met [[Escape 18]]: ', on: 'aan', off: 'uit',`
- 47x `na de les. Zo wordt [[Escape 18]] beter. Het kost ongeveer e`
- 47x `w feedback gaat naar [[Escape 18]], los van uw keuze over de`
- 47x `ck gaat alleen naar [[Escape 18]] als u dat hieronder bevest`
- 47x ` mijn feedback naar [[Escape 18]].', fbNeeErr: 'U koos Nee b`
- 47x ` feedback toch naar [[Escape 18]] mag.', fbPay: 'Zou uw scho`
- 47x `feedback wordt naar [[Escape 18]] verstuurd.', fbOffline: '<`
- 47x `', sheetCode: c => '[[Escape 18]]. Code van het slot: <b>${c`
- 47x `, tSub: (m, lv) => '[[Escape 18]] · ${lv || 'havo en vwo'} ·`
- 47x `le: t => 'Lesverslag [[Escape 18]]: ${t}', vsLDate: d => 'Da`
- 47x `t stuurt alleen naar [[Escape 18]]: welke les, wanneer ongev`
- 47x `ckHome: 'Terug naar [[Escape 18]]',\n indexTitle: 'Esca`

### Titels en meta-tags (voorbeelden)

- html-titel, `18-check.html:12`: `at moet je regelen rond je 18e verjaardag? · [[Escape 18]]</title>\n<meta name="description" content="Een gratis c`
- html-meta, `18-check.html:17`: `_NL">\n<meta property="og:site_name" content="[[Escape 18]]">\n<meta property="og:title" content="De 18-check: wat `
- html-titel, `404.html:14`: `="light dark">\n<title>Pagina niet gevonden · [[Escape 18]]</title>\n<script>(function(){try{var t=localStorage.get`
- webmanifest, `assets/img/site.webmanifest:2`: `{\n  "name": "[[Escape 18]], Klaar voor Later",\n  "short_name": "Escape 18",\n  "la`
- html-titel, `bankzaken/index.html:12`: `content="32">\n<title>Je eigen bankrekening · [[Escape 18]]</title><link rel="icon" href="data:image/svg+xml,%3Csv`
- html-titel, `belasting-terug/index.html:12`: `>\n<title>Geld terug van de Belastingdienst · [[Escape 18]]</title><link rel="icon" href="data:image/svg+xml,%3Csv`
- html-titel, `curriculum.html:12`: `rk)">\n<title>Aansluiting op het curriculum · [[Escape 18]]</title>\n<meta name="description" content="Per les: voo`
- html-meta, `curriculum.html:17`: `_NL">\n<meta property="og:site_name" content="[[Escape 18]]">\n<meta property="og:title" content="Aansluiting op he`
- html-titel, `docenten/begeleidersblad-jongerenwerk.html:3`: `ontent="no-referrer"><title>Begeleidersblad: [[Escape 18]] in het jongerenwerk | Escape 18</title><meta name="des`
- html-meta, `docenten/begeleidersblad-jongerenwerk.html:3`: `e="description" content="Begeleidersblad van [[Escape 18]] voor jongerenwerk, bibliotheek en jongerenloket: draai`
- html-titel, `eerste-bijbaan-mbo/index.html:12`: ` content="28">\n<title>Je eerste baan (mbo) · [[Escape 18]]</title><link rel="icon" href="data:image/svg+xml,%3Csv`
- html-titel, `eerste-bijbaan/index.html:12`: `op" content="33">\n<title>Je eerste bijbaan · [[Escape 18]]</title><link rel="icon" href="data:image/svg+xml,%3Csv`
- html-titel, `eerste-maand/index.html:6`: `ver">\n<title>Je eerste maand als 18-jarige · [[Escape 18]]</title><link rel="icon" href="data:image/svg+xml,%3Csv`
- html-titel, `en/belasting-terug/index.html:11`: `rom the Belastingdienst (Dutch tax office) · [[Escape 18]]</title><link rel="icon" href="data:image/svg+xml,%3Csv`

### Top 40 bestanden

-   77  `bankzaken/index.html`
-   77  `belasting-terug/index.html`
-   77  `eerste-bijbaan-mbo/index.html`
-   77  `eerste-bijbaan/index.html`
-   77  `en/belasting-terug/index.html`
-   77  `en/eerste-bijbaan/index.html`
-   77  `en/op-kamers/index.html`
-   77  `en/rekening-blijft-liggen/index.html`
-   77  `en/studiefinanciering/index.html`
-   77  `en/verzekerd/index.html`
-   77  `g/rotterdam/eerste-bijbaan-mbo/index.html`
-   77  `g/rotterdam/op-kamers/index.html`
-   77  `g/rotterdam/rekening-blijft-liggen/index.html`
-   77  `g/rotterdam/studiefinanciering-mbo/index.html`
-   77  `g/rotterdam/verzekerd/index.html`
-   77  `huurder-rechten/index.html`
-   77  `je-eerste-contract/index.html`
-   77  `je-eerste-papieren/index.html`
-   77  `je-eerste-stem/index.html`
-   77  `kopen-onder-druk/index.html`
-   77  `lenen-en-rood-staan/index.html`
-   77  `maandbudget/index.html`
-   77  `mag-ik-werken/index.html`
-   77  `nu-kopen-later-betalen/index.html`
-   77  `op-kamers/index.html`
-   77  `rekening-blijft-liggen/index.html`
-   77  `route-18/index.html`
-   77  `samenwonen/index.html`
-   77  `studiefinanciering-mbo/index.html`
-   77  `studiefinanciering/index.html`
-   77  `studieschuld/index.html`
-   77  `toeslag-terugbetalen/index.html`
-   77  `tools/lesfabriek/src/engine/belasting-terug.html.tpl`
-   77  `tools/lesfabriek/src/engine/eerste-bijbaan-mbo.html.tpl`
-   77  `tools/lesfabriek/src/engine/eerste-bijbaan.html.tpl`
-   77  `tools/lesfabriek/src/engine/en__belasting-terug.html.tpl`
-   77  `tools/lesfabriek/src/engine/en__eerste-bijbaan.html.tpl`
-   77  `tools/lesfabriek/src/engine/en__op-kamers.html.tpl`
-   77  `tools/lesfabriek/src/engine/g__rotterdam__eerste-bijbaan-mbo.html.tpl`
-   77  `tools/lesfabriek/src/engine/huurder-rechten.html.tpl`

Alle 4756 treffers per bestand en regel: `--inventaris --volledig`; het exacte diff: `--naar X --droog`.

## Groep (b): mag NIET veranderen

### Treffers van "Escape 18" die toch niet mee mogen

| Reden (regel) | Treffers | Bestanden | Voorbeeld |
|---|---:|---:|---|
| commentaar: code- en html-commentaar en docstrings: niet zichtbaar voor leerlingen of docenten (mag later mee, zet dan een regel met groep a erboven) | 219 | 78 | `assets/catalogus.js:1` |
| historische-verwijzing: historische notitie over de oorsprong van code (bouwomgeving d32) of een eerdere naam | 48 | 48 | `bankzaken/index.html:1275` |
| licentietekst: licentietekst en naamsvermelding van de rechthebbende blijven; licentievoorwaarden zijn onder deze naam verleend | 5 | 1 | `LICENSE:1` |
| licentie-naamsvermelding: naamsvermelding bij de CC BY-NC-SA-licentie in dezelfde zin; reeds verspreid materiaal draagt deze naam | 3 | 3 | `assets/fonts/LICENSES.txt:1` |

### Code-ids, URL-pad en e-mail (bevatten escape18/e18, nooit geraakt)

| Soort | Aantal | Bestanden |
|---|---:|---:|
| URL-pad ollie0409.github.io/escape18 en /escape18/ | 1047 | 167 |
| e-mailadressen met merknaam | 4 | 1 |
| E18_* (constanten, globals) | 803 | 82 |
| e18-* (CSS-klassen, data-attributen, gebeurtenissen) | 3375 | 121 |
| e18* overig (functies, variabelen, bestandsnamen) | 2401 | 141 |
| escape18-* (product-ids, UID's, bestandsnamen) | 255 | 85 |
| anker-id's escape-18-* | 2 | 2 |

E-mailadressen: `escape18nl@outlook.com`

Opslagsleutels (localStorage, sessionStorage, cookie): 6 verschillende, 586 plekken: `e18-`, `e18-ord`, `e18-read`, `e18-test-beacons`, `e18-theme`, `e18q`

Gebeurtenisnamen met e18/escape18: `e18log`

### Namen die op het merk lijken en blijven

| Naam | Treffers | Bestanden |
|---|---:|---:|
| Route 18 | 153 | 39 |
| 18-check | 114 | 14 |
| Expeditie 18 | 7 | 4 |

"Route 18" en "18-check" zijn lesnamen, "Expeditie 18" is het product van een andere organisatie. Ze bevatten het woord Escape niet en worden niet gematcht; de test controleert dat ze na het toepassen onveranderd zijn.

## Groep (c): onduidelijk, voor een mens

179 treffers. Verplaats ze via `tools/hernoem-regels.json`.

### juridische-tekst (162 treffers in 6 bestanden)

privacyverklaring, voorwaarden en privacy-informatie voor scholen noemen het merk als verwerkingsverantwoordelijke of aanbieder; afspraken en verwerkersinformatie die al bij scholen liggen gebruiken de oude naam. Beslis samen met Olivier of hier een datum en 'voorheen Escape 18' bij moet

- `privacy.html` (51x), bijv. regel 13: `efers-color-scheme: dark)">\n<title>Privacy · [[Escape 18]]</title>\n<meta name="description" content="Privacyverkl`
- `ict-en-privacy.html` (32x), bijv. regel 12: `dark)">\n<title>ICT en privacy voor scholen · [[Escape 18]]</title>\n<meta name="description" content="Voor de ICT-`
- `en/privacy.html` (30x), bijv. regel 8: `wport-fit=cover">\n<title>Privacy statement · [[Escape 18]]</title>\n<meta name="description" content="Escape 18 pr`
- `voorwaarden.html` (24x), bijv. regel 13: `>\n<title>Gebruiksvoorwaarden en disclaimer · [[Escape 18]]</title>\n<meta name="description" content="Gebruiksvoor`
- `platform/docs/privacy.html` (19x), bijv. regel 1: `"width=device-width, initial-scale=1"><title>[[Escape\n18]]: privacy voor\nscholen</title><link rel="stylesheet" hr`
- `tools/ict-en-privacy.html` (6x), bijv. regel 10: `oindex">\n<title>ICT en privacy in het kort · [[Escape 18]]</title>\n<style>\n@font-face{font-family:'Atkinson Hyper`

### andere-organisatie-in-de-buurt (6 treffers in 3 bestanden)

de zin noemt ook Expeditie 18 (product van een andere organisatie); controleer of de vergelijking nog klopt

- `faq.html` (3x), bijv. regel 46: `.</p></div></details><details><summary>Hoort [[Escape 18]] bij Expeditie 18?</summary><div class="a mdbody"><p>Es`
- `docenten/index.html` (2x), bijv. regel 175: ` class="small muted" style="margin-top:12px">[[Escape 18]] is niet verbonden aan Expeditie 18, het bordspel van W`
- `over.html` (1x), bijv. regel 46: ` geen officieel project van de universiteit. [[Escape 18]] is ook niet verbonden aan Expeditie 18, het bordspel v`

### weekoverzicht-mailonderwerp (4 treffers in 2 bestanden)

onderwerp van de wekelijkse digest-mail en de verwijderprocedure (31 augustus 2027) die op dat onderwerp wijst: reeds verstuurde mails houden het oude onderwerp, dus de procedure moet beide namen noemen. Eerst met Olivier afstemmen

- `backend/Code.gs` (3x), bijv. regel 1163: `Sheet (ook uit de prullenbak) en alle mails "[[Escape 18]] weekoverzicht", en zet een regel in het statusdoc. Che`
- `backend/tests/backend.test.mjs` (1x), bijv. regel 54: `assert.match(b, /removeTriggers.*hele Sheet.*[[Escape 18]] weekoverzicht.*statusdoc/);\n  assert.match(at('2027-09`

### url-codering (3 treffers in 3 bestanden)

merk in een URL-parameter (mailto-onderwerp): voor de ontvanger zichtbaar, maar het zit in een URL. De tool kan het gecodeerd vervangen als je dit naar groep a verplaatst

- `18-check.html` (1x), bijv. regel 144: ` href="mailto:?subject=De%2018-check%20van%20[[Escape%2018]]&amp;body=Kijk%20eens%20naar%20deze%20gratis%20check%20`
- `docenten/index.html` (1x), bijv. regel 170: `@gmail.com?subject=Aanmelden%20nieuwsbrief%20[[Escape%2018]]">Aanmelden per mail</a></p></div>\n</div></section>\n\n<s`
- `docenten/klasrapport.html` (1x), bijv. regel 61: `gmail.com?subject=Hoe%20ging%20de%20les%3F%20[[Escape%2018]]">Hoe ging het? Mail Olivier in 30 seconden</a></p>\n<p `

### logo-bestand (3 treffers in 2 bestanden)

alleen het aria-label of de titel; de letters zelf zijn SVG-paden en moeten door een nieuw logo worden vervangen

- `assets/img/logo.svg` (2x), bijv. regel 1: `0 -0.63 156.46 41.00" role="img" aria-label="[[Escape 18]]"><title>Escape 18</title><path d="M2.4 28.5V7.2H20V11.`
- `platform/icons/icon.svg` (1x), bijv. regel 1: `viewBox="0 0 512 512" role="img" aria-label="[[Escape 18]]">\n  <rect width="512" height="512" rx="96" fill="#036b`

### ondertitels (1 treffers in 1 bestanden)

ondertitelbestand hoort bij een video waarin de merknaam wordt gesproken en getoond; video en ondertitel moeten samen opnieuw

- `assets/video/escape18-uitleg.nl.vtt` (1x), bijv. regel 13: `slagen.\n\n3\n00:00:08.750 --> 00:00:11.850\nMet [[Escape 18]] oefenen ze dat in één lesuur.\n\n4\n00:00:13.200 --> 00:0`

### Niet-tekst: staat het merk in, maar de tekstvervanging raakt het niet

- Logo: de letters "Escape" en het gele blok met "18" zijn als SVG-paden getekend, inline in 53 pagina's (`<svg viewBox="0 -0.63 156.46 41.00" class="logo">`) en in `assets/img/logo.svg`, `platform/icons/icon.svg`. Alleen het aria-label verandert door de tool; een nieuw logo moet apart worden gemaakt en op al die plekken worden vervangen.
- Favicon: 74 pagina's hebben een data-URI-favicon met het "18"-blokje (en `assets/img/` pictogrammen). Idem: nieuw ontwerp nodig.
- PDF-bestanden (docent.pdf, checklists, pilotpakketten, ouders-thuis): merknaam gerenderd in de pagina's: 106 bestanden, bijv. `bankzaken/docent.pdf`, `zorgpremie-achterstand/docent.pdf`. Niet door tekstvervanging te wijzigen.
- Open Graph-afbeeldingen (assets/img/og-*.png): merknaam/logo in de afbeelding: 31 bestanden, bijv. `assets/img/og-docenten.png`, `assets/img/og-team.png`. Niet door tekstvervanging te wijzigen.
- Video en poster van de uitleg (assets/video/, walkthrough.*): gesproken en getoonde merknaam: 6 bestanden, bijv. `assets/video/escape18-uitleg-poster.jpg`, `walkthrough.webm`. Niet door tekstvervanging te wijzigen.
- Pictogrammen en favicons (platform/icons, assets/img/*icon*, *favicon*): 7 bestanden, bijv. `assets/img/apple-touch-icon.png`, `platform/icons/icon.svg`. Niet door tekstvervanging te wijzigen.
- Bestandsnamen met escape18 of e18 (`assets/e18.css`, `assets/video/escape18-uitleg*`, `docenten/escape18-docenten.pdf`, `tools/e18_analyse.py`) blijven bewust zo: ze staan in URL's en in tests.

### Bouwstappen die de echte hernoeming moet draaien (afgeleid met een proefnaam)

```
Bouwstappen na het toepassen (in deze volgorde):
  1. [lesfabriek] python3 tools/lesfabriek/make.py build
       bouwt alle motor-pagina's uit tools/lesfabriek/src opnieuw (inclusief CSP-controle). De lesdata-sha1 verandert, dus elke lessenbouw krijgt een nieuwe E18_BUILD-versie. Daarna: python3 tools/lesfabriek/build_all.py --verify (moet zonder verschil eindigen) en python3 tools/lesfabriek/make.py check.
  2. [catalogus] python3 tools/catalogus.py
       schrijft de catalogusblokken in index.html, lessen.html en les/*.html opnieuw uit lessons.json en tools/catalogus.py (die zijn al hernoemd; de uitvoer moet gelijk zijn aan de hernoemde pagina's).
  3. [vmbo/a2] python3 tools/lesfabriek/make_vmbo_eerste_maand.py . && python3 tools/lesfabriek/make_a2_eerste_maand.py .
       maakt je-eerste-maand-vmbo en -a2 opnieuw uit eerste-maand/index.html (controle: geen extra diff).
  4. [csp] python3 tools/csp.py --write 18-check.html bankzaken/index.html belasting-terug/index.html docenten/klasrapport.html eerste-bijbaan-mbo/index.html eerste-bijbaan/index.html eerste-maand/index.html en/belasting-terug/index.html en/eerste-bijbaan/index.html en/op-kamers/index.html en/rekening-blijft-liggen/index.html en/studiefinanciering/index.html en/verzekerd/index.html g/rotterdam/eerste-bijbaan-mbo/index.html g/rotterdam/op-kamers/index.html g/rotterdam/rekening-blijft-liggen/index.html g/rotterdam/studiefinanciering-mbo/index.html g/rotterdam/verzekerd/index.html huurder-rechten/index.html je-eerste-contract/index.html je-eerste-maand-a2/index.html je-eerste-maand-vmbo/index.html je-eerste-papieren/index.html je-eerste-stem/index.html kopen-onder-druk/index.html lenen-en-rood-staan/index.html maandbudget/index.html mag-ik-werken/index.html nu-kopen-later-betalen/index.html op-kamers/index.html rekening-blijft-liggen/index.html route-18/index.html samenwonen/index.html studiefinanciering-mbo/index.html studiefinanciering/index.html studieschuld/index.html toeslag-terugbetalen/index.html veilig-op-stage/index.html verzekerd/index.html werk-rechten/index.html werkproef-1/index.html zorgpremie-achterstand/index.html
       de inline script- of stijlblokken van 42 pagina's veranderen, dus hun sha256-hashes in de CSP ook (niet op pagina's zonder CSP draaien: dan komt er een standaardbeleid bij). Controle: python3 tools/csp.py <zelfde bestanden>.
  5. [pdf] python3 tools/lesfabriek/make.py pdf bankzaken belasting-terug eerste-bijbaan eerste-bijbaan-mbo eerste-maand huurder-rechten je-eerste-maand-vmbo je-eerste-papieren je-eerste-stem kopen-onder-druk lenen-en-rood-staan maandbudget mag-ik-werken op-kamers rekening-blijft-liggen route-18 samenwonen studiefinanciering studiefinanciering-mbo studieschuld toeslag-terugbetalen veilig-op-stage verzekerd werk-rechten zorgpremie-achterstand
       docent.pdf, checklist dag 1 en pilotpakket per les bevatten het merk en dragen de les-build als stempel; dates.spec.mjs faalt als pdf en pagina niet bij elkaar passen. Handgemaakte pakketten (pilotpakket/eerste-maand.pdf, tools/*.html naar pdf via tools/html2pdf.py) moeten apart opnieuw: zie het rapport, sectie niet-tekst.
  6. [platform] bouwtool van het platform (buiten deze repo): platform/precache-manifest.json en de cacheversie in platform/sw.js
       hash en versie van de platformbestanden: platform/demo/index.html, platform/docent/hulp.html, platform/docent/index.html, platform/docs/architecture.html, platform/index.html, platform/manifest.webmanifest ...
  7. [backend] handmatig: backend/Code.gs in het Apps Script-project plakken en een nieuwe versie uitrollen
       het merk staat in mailonderwerp en afzendernaam; zonder uitrol blijven mails "Escape 18" heten.
  8. [sitemap] python3 tools/sitemap.py   (na het committen; lastmod volgt de laatste commit per bestand)
       alleen datums, geen merknaam.
  9. [controle] python3 tests/test_hernoem.py  &&  python3 tools/hernoem.py --inventaris
       groep (a) moet 0 zijn; de rest staat in b of c. Daarna de e2e-specs content, lesfabriek, dates, english en audit-seo draaien.
```

## Aandachtspunten voor februari

- Elke (a)-wijziging in lesdata of sjabloon verandert de sha1 en dus de `E18_BUILD`-versie van alle motor-pagina's, ook van Route 18. De pilotafspraak (README lesfabriek): Route 18 blijft v1.0 tot eind februari behalve S1/S2-fixes. Kies de datum van de rename daarop.
- `backend/Code.gs` moet handmatig opnieuw worden uitgerold; tot dan stuurt de live backend mails en een health-tekst ("results endpoint") met de oude naam en zijn de rookproef en backend-tests (die al op de nieuwe naam staan) niet gelijk aan live.
- Wekelijkse digest-mail en verwijderprocedure (groep c, weekoverzicht): reeds verstuurde mails houden het oude onderwerp.
- De omschrijving "escape-lessen" (lesvorm, geen merknaam) blijft staan; meta-descriptions worden 1 teken langer ("Escape 18" is 9, "Opgeregeld" is 10 tekens) en teksten als "een Escape 18-bestand" worden "een Opgeregeld-bestand".
- Na het toepassen moet `python3 tools/hernoem.py --inventaris` groep (a) = 0 geven; wat dan nog in c staat is een bewuste keuze.
