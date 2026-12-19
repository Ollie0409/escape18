# factory/src: build source for the shared-engine lesson pages

Extracted on 22 Nov 2026 from the live site (repo clone /home/claude/w5/repo at commit 50399ad).
It contains everything needed to rebuild every lesson page that uses the shared lesson engine
(an inline `window.E18_LESSON=` JSON blob), byte for byte, so a rebuild can no longer roll back
the quality fixes of 19 and 20 Nov. Live is the truth: if live changes outside this factory,
re-extract (see below) before building.

## Layout

- `lesdata/<page path, / replaced by __>.json`: the lesson data of each page, e.g. `verzekerd.json`,
  `en__verzekerd.json`, `g__rotterdam__verzekerd.json` (UTF-8, indent=1). This is the file to edit.
- `engine/<variant>.html`: one template per distinct engine variant. It is the live page with the
  per-page fields replaced by placeholders: `@@E18_LESSON@@` (the blob), `@@E18_DESC@@` (meta
  description = lesson `lead`), `@@E18_TITLE@@` (meta e18-title and `<title>`), `@@E18_BUILD@@`
  (E18_BUILD version) and `@@E18_CSP@@` (sha256 of the lesson script in the CSP). These are the
  same fields build.py replaces. Variants are named after one page that uses them.
- `pages.json`: page path -> engine variant, live E18_BUILD version, sha1 of the lesson data.

## Engine variants (9 variants, 30 pages)

| engine/ | pages |
|---|---|
| nu-kopen-later-betalen.html | nu-kopen-later-betalen, huurder-rechten, je-eerste-contract, lenen-en-rood-staan, studieschuld, toeslag-terugbetalen, werk-rechten, zorgpremie-achterstand |
| belasting-terug.html | belasting-terug, je-eerste-stem, rekening-blijft-liggen, studiefinanciering-mbo, verzekerd (route-18 until 18 Dec 2026) |
| route-18.html | route-18 (since 18 Dec 2026, v1.1: belasting-terug plus the code behind the lesson fields `accuracy` and `guideMin`) |
| eerste-bijbaan.html | eerste-bijbaan, op-kamers, studiefinanciering |
| eerste-bijbaan-mbo.html | eerste-bijbaan-mbo |
| en__belasting-terug.html | en/belasting-terug, en/rekening-blijft-liggen, en/verzekerd |
| en__eerste-bijbaan.html | en/eerste-bijbaan |
| en__op-kamers.html | en/op-kamers, en/studiefinanciering |
| g__rotterdam__eerste-bijbaan-mbo.html | g/rotterdam/eerste-bijbaan-mbo, op-kamers, rekening-blijft-liggen, studiefinanciering-mbo, verzekerd |
| werkproef-1.html | werkproef-1 |

What separates them: `<html lang>`, the `e18-stop` meta (28, 29, 32 or 33), the inline style hash
(en/op-kamers group), the Rotterdam edition block (g/rotterdam), and engine code:
- the nu-kopen-later-betalen and en variants have the optional lesson field `lang`; the others do not;
- all 9 variants now have the money-parse fix `"€ 820,-" is 820 (examiner 19 Nov 2026)` and the
  examiner quick-start lead ("... loopt mee. Je ziet hem terug in het lesverslag op dit scherm.");
  the nu-kopen-later-betalen and werkproef-1 variants got them on 22 Nov (see "Money-parse fix port").

## Money-parse fix port (22 Nov 2026)

The nu-kopen-later-betalen and werkproef-1 variants missed both engine changes of the examiner
commit c2c9b59 (19 Nov), which changed exactly two engine lines in every page it touched:
1. `parseNum`: `.replace(/[,.]-+$/, '')` after the `€|euro|\s` strip, so "€ 820,-" and "820,-" are 820
   (before: "Typ alleen een getal"; "€820" and "820,00" already worked).
2. `qsLead` (Klaar in 15 minuten): "De bereidingstijd loopt mee. Je ziet hem terug in het lesverslag op dit scherm."
Both lines were copied byte for byte from the fixed variants into engine/nu-kopen-later-betalen.html
and engine/werkproef-1.html. Nothing else differed in the JS: after the port nu-kopen-later-betalen
equals en__belasting-terug except `<html lang>`, and werkproef-1 equals belasting-terug except the
`e18-stop` meta. The rest of the nu-kopen-later-betalen difference (optional lesson field `lang`,
English number format/parse, extra en strings) is a variant feature, not a missing fix.

Rebuilt with build_all.py into /home/claude/w5/build and copied into /home/claude/w5/repo (9 pages):
nu-kopen-later-betalen, huurder-rechten, je-eerste-contract, lenen-en-rood-staan, studieschuld,
toeslag-terugbetalen, werk-rechten, zorgpremie-achterstand, werkproef-1. Each differs from the
previous live page in 3 lines only: CSP hash, qsLead, parseNum. `--verify`: 30/30 identical to the repo.
E18_BUILD is unchanged on these pages: build_all.py keeps the live version while the lesson data is
unchanged, so logged events before and after the port carry the same version string.

Tests (factory/site with the 9 rebuilt pages; replaced files backed up in
factory/work/site_backup_moneyfix_20261122/):
- `e2e.py` zorgpremie-achterstand lenen-en-rood-staan huurder-rechten toeslag-terugbetalen studieschuld
  werk-rechten nu-kopen-later-betalen je-eerste-contract: 23/23 each.
- `factory/e2e_money.py` (new): every € number question, one fresh browser per form "€ N,-", "N,-", "€N",
  "N,00" (plus "€ N.NNN,-" when N >= 1000): wrong value (N+7) in that form gets the retry nudge, the
  correct value is accepted (feedback ok), zero console errors: all PASS on the 8 lessons (200 checks);
  werkproef-1 (no number questions): loads, teacher screen, start check to room 1, zero console
  errors and CSP violations: 5/5. Control run against the old live clone /home/claude/escape18 fails on
  "€ N,-" and "N,-" (format error), so the check catches the bug.

Do not "unify" variants without checking each page; the proof below holds per variant.

## Rebuild

```
python3 /home/claude/factory/build_all.py                      # all 30 pages -> /home/claude/w5/build
python3 /home/claude/factory/build_all.py --out DIR en/verzekerd g/rotterdam/op-kamers
python3 /home/claude/factory/build_all.py --verify             # also compare with /home/claude/w5/repo
python3 /home/claude/factory/build_all.py --verify=OTHER_LIVE_DIR
python3 /home/claude/factory/build.py <slug> [json]            # new NL lesson -> factory/site/<slug>/
python3 /home/claude/factory/extract_src.py [LIVE_DIR]         # re-sync src from live (overwrites src/lesdata, src/engine, src/pages.json)
```

- Blob format: compact JSON, UTF-8, `<` written as `<` (as on live; keeps `</script>` out).
- E18_BUILD: while the lesson data has the sha1 in pages.json, the live version is kept; after
  an edit it becomes `<slug>-<YYYYMMDD>-<sha1[:7]>` (a note is printed). The CSP hash is always
  recomputed.
- build.py now takes its template from `engine/nu-kopen-later-betalen.html` (TPL), not from a
  repo clone, and renders through build_all.py. Its CLI is unchanged (run_all.sh still works).

## Proof (22 Nov 2026, before the money-parse fix port; the 9 ported pages now differ from the old live on purpose)

- `build_all.py` rebuilt all 30 shared-engine pages into /home/claude/w5/build; `cmp` against
  /home/claude/w5/repo: 30/30 byte-identical (also `--verify`: 30/30).
- `build.py` rebuilt the six new lessons (huurder-rechten, lenen-en-rood-staan, studieschuld,
  toeslag-terugbetalen, werk-rechten, zorgpremie-achterstand) from factory/out/*.json, plus
  nu-kopen-later-betalen from lesdata, into a temp dir: 7/7 byte-identical to live.

Quality fixes present in src (all present):
- eerste-bijbaan-mbo night rule "ook in de zorg": lesdata/eerste-bijbaan-mbo.json and g__rotterdam__eerste-bijbaan-mbo.json
- wage row 15 jaar € 4,59 in "Minimumloon per uur, vanaf 1 januari 2027": both eerste-bijbaan-mbo files
- 15-year-old rules (school day 2 h, school week 12 h, 07:00 to 19:00, light work only): both eerste-bijbaan-mbo files
- en/verzekerd eigen risico 2027 € 400 (€ 385 only as the 2026 amount): lesdata/en__verzekerd.json
- answer shuffle ("Answer order (quality review 19 Nov 2026)"): all 9 engine variants
- AVG privacy line ("Volgens de AVG zijn dat persoonsgegevens" / "Under the GDPR they count as personal data"): all 9 engine variants

## Not covered

Pages without an `E18_LESSON` blob are not in src and must still be edited on the live clone:
eerste-maand (its own page format; holds the sources and weekday fixes), index.html, en/index.html,
docenten/, platform/ (index, demo, docent, speel), les/*.html (17 pages), faq, fondsen, lessen,
onderbouwing, ouders, pilot, privacy, team, plus non-HTML assets (lessons.json, specs/,
pilotpakket/ PDFs, backend/, assets/). route-18 and werkproef-1 do use the shared engine and are covered.

## The hub's own build files are not here

The hub's build files (kamers-engine, build.js, dp/build.py, tests/spec-compare.js) are not in
this environment, so they were not checked and may hold older lesson data or an older engine.
Anyone building from those must first sync their inputs from src/lesdata (or straight from the
live pages) and check the result against live with a byte compare; otherwise a hub build can
roll back the 19 and 20 Nov quality fixes.
