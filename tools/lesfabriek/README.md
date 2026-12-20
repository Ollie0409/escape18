# Lesson factory (tools/lesfabriek)

The build chain of the Escape 18 lessons, in the repository since 5 December 2026 (audit blok 4 item 1). Before that it lived only in
the lesson factory's own workspace.

## One command

```
python3 tools/lesfabriek/make.py check            # all checks, writes nothing (about 2 seconds)
python3 tools/lesfabriek/make.py build [page ...] # topic-engine pages from src into the repository, then the CSP check
python3 tools/lesfabriek/make.py pdf <slug> ...   # docent.pdf (+ checklist dag 1 and pilot pack for listed lessons), then the stamp
```

`check` does four things: (1) rebuilds every topic-engine page from `src/` in a temporary folder and compares it byte for byte with the
page in the repository; (2) runs `validate.py` on the lesson data of the new-format lessons; (3) runs `tools/csp.py` on every page with
a CSP meta tag and checks that every `les/` page has one; (4) runs `linkcheck.py` on every relative href and src of the site. The e2e
spec `tests/e2e/specs/lesfabriek.spec.mjs` runs it too.

## What is here

| File | What it does |
|---|---|
| `src/engine/*.html.tpl` | Topic-engine templates (one per engine variant, with placeholders for the lesson data, title, build and CSP hash). Not served as pages. |
| `src/lesdata/<page>.json` | Lesson data per page (`en__x` = `en/x`, `g__rotterdam__x` = `g/rotterdam/x`). |
| `src/pages.json` | Per page: engine template, build version, sha1 of data and engine. Keeps the event version stable between rebuilds. |
| `build_all.py` | Template + lesson data -> `<page>/index.html` (CSP hash, canonical to `les/<page>.html` when that page exists). `--verify` compares. |
| `validate.py` | Static checks for new lessons (4 options, one control question, option shapes, sentence length, unique lock code, sources). |
| `docentpdf.py`, `checklist.py`, `pilotpack.py` | Docentblad, checklist dag 1 and pilot pack (Python Playwright with Chromium). |
| `stamp.py` | Build stamp on page 1 of every lesson PDF ("Les-build ... · slotcode ... · gecontroleerd ..."); `dates.spec.mjs` checks it. |
| `make_vmbo_eerste_maand.py`, `make_a2_eerste_maand.py`, `vmbo_docentpdf.py`, `vmbo_pack_2026_12_05.py` | Older engine: the vmbo and A2 versions of Je eerste maand are made from `eerste-maand/index.html` (edited in place). The vmbo pack opens the lesson at its site address, served from the repository by Playwright routing (no local server, no local address in the prints). |
| `eerste_maand_brief_2026_12_07.py` | One-off (7 Dec 2026): the handmade pack `pilotpakket/eerste-maand.pdf` has no build script; this re-renders only its information letter (page 18) and splices it in. |
| `eerste_maand_pakket_2026_12_07.py` | One-off (7 Dec 2026): same pack, blad 07 (privacy) with the fields this engine sends, and the header "bladzijde n van N" redrawn with the real number of pages. |
| `linkcheck.py` | Static link check of the site (runtime links are covered by the e2e link specs). |
| `checkoverlap.py` | No lesson on the test (Route 18 v1.2, pilotafwijking 4; Verzekerd v1.2, concept-afwijking 8): per check question, no pupil text in the lesson takes over 5 or more words of the question or its options, plus a fixed list of phrases per lesson (`BLOCKS`, by `slug`). Comments under keys that start with `_` do not count. Step 5 of `make.py check`, for route-18 and verzekerd. |
| `vormen.py` | Interactive forms of the eindbaas and lesson puzzles (Veeg, Tijdlijn, Schuif; concept-afwijking 11): one source in `src/vormen/`, a copy in each template that uses them. `vormen.py check` compares the copies and the CSP style hashes; `vormen.py sync <template>` puts them in. |
| `lespagina.py` | The blocks "Wat leerlingen doen, zaak voor zaak" and "Wat u nodig hebt" of `les/<slug>.html` from the lesson data of a lesson with zaken (`lespagina.py route-18 verzekerd [--check]`). `lespagina_route18.py` is the old name for route-18 and calls it. |
| `tijdbot.py` | Time model for Route 18: calibrated on the real v1.0 times (`--data` the events csv, kept outside the repository), then a simulation of v1.2 per case, with the bonus offer and the rank. A model, not a measurement. |
| `../csp.py` | CSP check; `--write` sets the hashes of a page (or adds a default policy to a page without one). |

Requirements: Python 3.10+, `pypdf`, `reportlab`, Python `playwright` with Chromium (only for `pdf`). The stamp uses Liberation Sans when
installed, otherwise Helvetica.

## Rules that bite

- Any change to lesson data or a template changes the event version: run `pdf` for that lesson, or `dates.spec.mjs` fails.
- Pilot freeze (overzichtschat, 4 Dec 2026): no engine-template changes on main from 12 to 17 December and from 2 to 9 January; Route 18
  stays v1.0 until the end of February apart from S1/S2 fixes.
- Exception (Olivier, 18 Dec 2026; `docs/pilot-afwijkingen.md`, afwijking 2): Route 18 v1.1 "nauwkeurigheid telt" from the first January
  lesson. Route 18 has its own engine variant `src/engine/route-18.html.tpl` (a copy of `belasting-terug.html.tpl` plus code that only runs
  with the lesson fields `accuracy` and `guideMin`), so the five other lessons on `belasting-terug.html.tpl` keep their bytes and versions.
  A fix to `belasting-terug.html.tpl` must be copied into `route-18.html.tpl` too (diff the two files: the difference is only the v1.1 code).
- Route 18 v1.2 (pilotafwijking 4) is built on `route-18.html.tpl` (code only with the lesson field `prologue`). The v1.1 reserve address
  `route-18-v11/` is a frozen copy: `src/engine/route-18-v11.html.tpl` and `src/lesdata/route-18-v11.json`, with its version pinned in
  `src/pages.json` (`route-18-v1.1-20261218-3151163`). Do not edit them; a change would change the version in its events.
- Verzekerd v1.2 (concept-afwijking 8, 19 Dec 2026) uses `route-18.html.tpl` as it is: the zaken engine of Route 18 v1.2 is data-driven, so a second
  lesson needs only its own lesson data (prologue, rooms with puzzles, kast, boss, recall, examples). No copy of the template. A change to
  `route-18.html.tpl` now changes the version of both Route 18 and Verzekerd: run `pdf` for both. Verzekerd v1.1 stays on the reserve address
  `verzekerd-v11/`: `src/lesdata/verzekerd-v11.json` on `belasting-terug.html.tpl`, with `"reserve": "1.1"` in `src/pages.json` (build_all.py adds a
  robots noindex line and the version in the title; the version is computed from the engine file as it is, so it equals v1.1 on main). Do not edit
  that lesson data. A fix to `belasting-terug.html.tpl` changes its version, like that of the four other lessons on that engine.
- Je eerste maand (vmbo) and Je eerste baan (mbo) v1.2 (concept-afwijking 9 and 10, 20 Dec 2026) run on `src/engine/zaken.html.tpl`, made by
  copying `route-18.html.tpl` and adding fields that only act when a lesson sets them: `ui` (screen texts per lesson), `ui` per puzzle,
  `useRules` (the rule box shows only those rules), `introIcon` and a third field (a drawing) per sort bucket, `situ` and `docs` in check
  questions, `checkOrder: 'fixed'` and `boss.softStart` (the first N boss questions cost no time when wrong). `route-18.html.tpl` stays as it is, so
  Route 18 and Verzekerd keep their bytes; the event field list of both templates is the same text (vmbo-mbo-v12.spec.mjs). A fix to
  `route-18.html.tpl` that should reach these two lessons must be copied into `zaken.html.tpl`. Reserve addresses: `je-eerste-maand-vmbo-v11/`
  (the older engine E18-D40, written by `make_vmbo_eerste_maand.py`, which `make_a2_eerste_maand.py` still reads) and `eerste-bijbaan-mbo-v11/`
  (`src/lesdata/eerste-bijbaan-mbo-v11.json` on `eerste-bijbaan-mbo.html.tpl`, `"reserve": "1.1"`). Do not edit either. After the review of 20 Dec 2026 `zaken.html.tpl` also has the forms of `src/vormen/` (run `vormen.py sync zaken.html.tpl` after a change there) and
  these lesson fields: `form: 'swipe'` or `form: 'line'` on a sort puzzle (Veeg or Tijdlijn; same data, grading and event as a sort), `recallAll` (Weet je nog?
  for every pair, a short form `recall.short` for a pair behind, shuffled options), `classClock` (class clock on the pupil screen and Tijd! at 00:00, ported
  from Route 18 v1.3), `own` (one own-situation step on the end screen that feeds the plan card, page memory only) and `boss.swipe`, `boss.capDropSec`,
  `boss.won` (ported from `claude/boss-interactie`). `antwoordlengte.py --strikt` and `checkoverlap.py --n 4` pass on both lessons.
- Unlisted lessons use the `nu-kopen-later-betalen.html.tpl` template (it carries `noindex`); listing a lesson needs lessons.json,
  catalogue, les page, sitemap, menus and counts, and the slug in the platform's SLUGS (see claude/platform-release-runbook.md).
- Not here: the platform's precache manifest (`platform/precache-manifest.json`) is built by the platform chat's own tool.
