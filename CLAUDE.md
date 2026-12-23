# CLAUDE.md

Guidance for Claude Code sessions and agents working in this repository. Keep it short; details live in the READMEs linked below.

## What this is

Escape 18: free Dutch escape-room lessons of 45 minutes about turning 18, for havo, vwo and mbo. Static site on GitHub Pages
(https://ollie0409.github.io/escape18/), no server of our own. Pilot in school year 2026-2027 (lessons given in December and January).
Lesson content is CC BY-NC-SA 4.0, code is all rights reserved (see [LICENSE](LICENSE), [README.md](README.md)).

Layout:
- Lesson pages: one folder per lesson (`route-18/`, `verzekerd/`, ...), `les/` (pages for sharing), `en/` (English), `g/<gemeente>/` (municipal pages).
- `lessons.json`: catalogue and last-checked dates. `sitemap.xml`, `robots.txt`.
- `tools/lesfabriek/`: build chain for the lessons (templates in `src/engine`, lesson data in `src/lesdata`). See [tools/lesfabriek/README.md](tools/lesfabriek/README.md).
- `backend/`: Google Apps Script (`Code.gs`) that receives the anonymous results payload.
- `tests/e2e/`: Playwright suite. See [tests/e2e/README.md](tests/e2e/README.md).
- `.github/workflows/`: `ci.yml` (checks on PR and push) and `wekelijks.yml` (weekly link and date checks).

## Build and test

Run from the repo root unless stated. Python 3.10+ and Node 20 are enough; `pdftotext` (poppler-utils) is needed by `dates.spec`.

```
python3 tools/lesfabriek/make.py check                # about 2 s: rebuild equals repo, validate, CSP, relative links
python3 tools/lesfabriek/make.py build [page ...]     # topic-engine pages from src/ into the repo
node --test backend/tests/backend.test.mjs backend/tests/class-sim.test.mjs   # backend unit tests, no browser

cd tests/e2e
npm ci
npx playwright install --with-deps chromium
npx playwright test --project=chromium specs/content.spec.mjs specs/a11y.spec.mjs specs/lessons.spec.mjs \
  specs/dates.spec.mjs specs/check18.spec.mjs specs/lesfabriek.spec.mjs    # fast set, about 5 min on 2 workers
npx playwright test --project=chromium                # full suite, about 15 min on 4 workers
python3 tools/check_links.py                          # external links; always exits 0, read the printed list
```

Notes:
- The e2e suite serves the repo at `http://127.0.0.1:8018/escape18/` and sends nothing to Google (trap proxy, mocked backend).
- Any change to lesson data or a template changes the event version: regenerate the PDFs with `make.py pdf <slug>` or `dates.spec` fails.
- Tests marked `test.fail(true, '<ID>')` are known open bugs; remove the marker when the fix lands.
- CI: `ci.yml` runs `make.py check` and the fast e2e set on pull requests, the full suite on push to main. `wekelijks.yml` runs on Mondays.
- Do not commit `node_modules`, `test-results/` or `playwright-report/`.

## Pilot freeze

No engine-template changes on main from 12 to 17 December and from 2 to 9 January. Route 18 stays v1.0 until the end of February,
apart from S1/S2 fixes. Source of truth: "Rules that bite" in [tools/lesfabriek/README.md](tools/lesfabriek/README.md). When a PR touches
frozen files, or must wait for another reason, start the title with `[pas mergen na <datum>]`. Outside the freeze, content and tooling
work is fine. When unsure whether something is frozen, ask.

## House rules

- No pupil personal data anywhere. The results payload stays anonymous: no names, no email, no class lists, nothing that identifies a pupil.
- Never name pilot schools or class numbers in public files (pages, PDFs, sitemap, commit messages, PR text).
- Texts to teachers in Dutch use the formal "u". Pupil-facing texts may use "je".
- No em-dashes or en-dashes as punctuation, in any language or file type. Use commas, colons, periods or parentheses.
- Municipal pages under `g/` stay `noindex` until the municipality has approved.
- Every fact with an amount or a date needs a source and a date test (see `dates.spec.mjs`, `lessons.json` `last_checked`).
  One control date per lesson: screen, lesson text, docent.pdf and `lessons.json` must agree.
- Every page keeps its CSP meta tag; after editing inline scripts or styles, run `python3 tools/csp.py --write <page>` and `make.py check`.
- Unlisted lessons use the `nu-kopen-later-betalen` template (carries `noindex`). Listing a lesson touches lessons.json, catalogue,
  les page, sitemap, menus and counts (see the README).
- Generated files (topic-engine pages, PDFs) are made by the tools, not edited by hand. Change `src/` and rebuild.

## Pull requests

- One topic per PR, never push to `main` directly, never force-push, never merge yourself. Olivier merges.
- Title in Dutch. Frozen or waiting work gets the prefix `[pas mergen na <datum>]`.
- Body in Dutch, formal "u", no em-dashes or en-dashes. Say what changed, what you ran, and what the reader must do.
- Run `make.py check` and at least the fast e2e set before opening the PR. Say which checks you ran and the result.
- Commits end with the Co-Authored-By and session lines the session asks for.
- Workflow files need a token with the `workflow` scope; if the push is refused, put the YAML in the PR body instead.
- Scope: do not do meetings, calls, spending or commitments on Olivier's behalf. Ask him.
