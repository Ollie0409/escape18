# Gemeente-edities (tools/gemeente)

A local edition for a municipality as a repeatable job: one research file per municipality, one build command, one spec.
It reuses the mechanism of the Rotterdam edition and the Voorne aan Zee demo (`tools/lesfabriek/gemeente.py`, `build_all.py`,
`src/gemeenten/<id>.json`, the edition engine template). Nothing here changes a lesson or an engine file: the lesson data of an edition is always
the national lesson plus a few local texts, so a fix in a national lesson reaches every edition on the next build.

## Add a municipality

```
python3 tools/gemeente/edities.py new <id> "<Naam>" https://www.gemeente.nl/     # 1. start the data file (no help items yet)
# 2. research step (below): fill "items" in tools/gemeente/data/<id>.json, list what you skipped in REVIEW.md
python3 tools/gemeente/edities.py build <id>                                      # 3. one command builds everything
cd tests/e2e && npx playwright test gemeente-edities --project=chromium           # 4. spec
```

`build <id>` validates the data file and then makes, for that municipality only:

| File | What |
|---|---|
| `tools/lesfabriek/src/gemeenten/<id>.json` | byte copy of `data/<id>.json` (the schema of `voorne-aan-zee.json`: `edition`, `lessons`, `template`, `local`) |
| `g/<id>/<lesson>/index.html` (5) | the lessons with the "Hulp in <gemeente>" card, built by `tools/lesfabriek/gemeente.py` (also writes `src/lesdata/g__<id>__*.json` and `pages.json`) |
| `g/<id>/18-check/index.html` | the 18-check with this municipality's help, made from `18-check.html` at build time (that file is not changed) |
| `g/<id>/index.html` | overview page with the demo links and the sources, from `overzicht.html.tpl` |
| `tools/gemeente/voorstellen/<id>.pdf` | one A4 "voorstel" from `voorstel.html.tpl` via `tools/html2pdf.py`, then `qpdf --object-streams=generate --compression-level=9 --recompress-flate`; the price tier follows from `population` in the data file (below 50.000: 750 setup and 1.500 a year; 50.000 to 150.000: 1.500 and 3.000; above 150.000: 3.000 and 6.000; excl. btw; 3-year total and the introduction offer are printed) |

`build --all` does every file in `data/`. `build <id> --no-pdf` skips the PDF (no Chrome needed). `check --all` validates and compares the
generated files with what the build makes now (the spec runs it). All generated pages are `noindex`, linked from nowhere, and not in
`sitemap.xml`. They are still reachable by URL; do not give the link to anyone but the municipality it is made for.

`population` (value, date, source, retrieved) is a required top-level field of each data file (CBS, 1 January of the latest published year); the lesson build ignores it.

## The research step (about 45 minutes per municipality)

Use only what you read on an official page, on the day you read it. Fetch every page (WebFetch or a browser), do not work from search snippets.

1. **The municipality's own page** on money help / schuldhulp (often under "geldzaken", "schulden", "hulp bij geldzorgen", "werk en inkomen").
   Many small municipalities send people to a regional organisation (Stroomopwaarts, Orionis, a Budgetloket): then that organisation is the item,
   with the municipality page as one of the sources.
2. **Youth**: jongerenloket, jongerenwerk, the "18 worden" page, Centrum voor Jeugd en Gezin. Not found? Skip it and say so in REVIEW.md.
3. **Juridisch Loket**: copy the item from any other data file (it is national: `"national": true`).
4. **Bibliotheek**: Informatiepunt Digitale Overheid (or Digisterker) with the spreekuur times if the page prints them.
5. **Well-known local help**: Schuldhulpmaatje, the wijkteam, a Formulierenbrigade, a local jongerenwerk organisation. Not banks, not insurers
   (the validation rejects them), not foodbanks or crowdfunding.
6. **Per item** the fields `id`, `who`, `what`, `how`, `url`, `source` (the URL(s) you read; several are joined with " en "), `checked` (the day you
   fetched it; if the tool says "stored copy", use the date it names), and `phone` only if that number is printed on an official page. `for` is
   `tot 18`, `vanaf 18` or `iedereen`. Write `what` and `how` for pupils ("je"); the card says "Hulp in <gemeente>".
7. **Never copy** a personal mobile number or e-mail of a named worker, an address you did not see, or opening hours from a search result. No e-mail
   addresses at all unless the domain is on the `allowExample` list in `tests/e2e/specs/content.spec.mjs` (the validation reads that list).
8. When two official pages disagree (two phone numbers), use the organisation's own page and put the conflict in REVIEW.md.
9. `edition.checked` is the oldest `checked` of the items. No dash characters (en dash, em dash) anywhere; formal "u" in municipal texts.
10. The local texts in `local` replace the fictional "Dorpsveen" in the lesson Op kamers with the municipality's name; copy them from another
    file with `new` (it does that for you).

Then update `REVIEW.md`: what you could not verify, what you skipped and why, conflicts. Run `build`, then the spec.

## Keeping it true

The data are valid until `edition.validUntil` (1 July 2027); after that the card tells pupils to look on the municipality's website. A yearly
check in June means: run the research step again for every file, change `checked`, `validUntil`, and build. `python3 tools/lesfabriek/make.py check`
fails when an edition no longer matches the national lessons; `python3 tools/gemeente/edities.py build --all` repairs that.

Requirements: Python 3.10+, Python Playwright with Chrome (for the PDF), `qpdf`, `pdftotext` and `pdfinfo` (spec). No school name is written
anywhere in this directory; to check that none appears, run the spec with `E18_SCHOOLNAMES="Name one,Name two"` in your own environment.

## Voorpagina per gemeente

De losse voorbeeldpagina (`gemeente/<id>/`, PR #167) heeft een eigen script, `voorpagina.py`, met eigen gegevens in `voorbeeld/data/`. Zie `voorbeeld/README.md`.
