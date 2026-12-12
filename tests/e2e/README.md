# Escape 18 end-to-end tests

Playwright tests for the whole product: teacher screen, pupil screens, all 21 lessons, class report, network and storage failures,
devices and zoom, accessibility, links and content, English pages. Nothing is ever sent to Google.

## Run

```sh
cd tests/e2e
npm ci                                   # @playwright/test 1.63.0, axe-core, jsqr, pngjs
npx playwright install chromium firefox webkit   # skip where the browsers are already installed
npx playwright test --project=chromium   # everything in Chromium (about 15 minutes with 4 workers)
npx playwright test                      # plus the @cross tests in Firefox and WebKit
npx playwright test specs/pupil.spec.mjs -g "route-18"   # one file, one lesson
npx playwright show-report               # HTML report (playwright-report/)
```

Backend unit tests (no browser): from the repo root, `node --test backend/tests/backend.test.mjs backend/tests/class-sim.test.mjs`.

## How it works

- `lib/global-setup.mjs` serves the repo root at `http://127.0.0.1:8018/escape18/` (like GitHub Pages: folder index, 404.html) and starts a
  trap proxy on port 8019. Every browser uses the trap as its proxy, so a request that escapes routing cannot leave the machine: the trap
  refuses everything and prints what it refused at the end of the run. Expected: only `script.google.com:443` from requests Chromium sends
  while a page unloads (keepalive fetch on `visibilitychange`), which Playwright routing cannot see. Any other host fails the run.
- `lib/backend-mock.mjs` answers `script.google.com` and `script.googleusercontent.com` with the real `backend/Code.gs` (`doPost`, `doGet`)
  running in a Node vm with an in-memory Sheet and CacheService. Modes: `ok`, `down` (500), `busy`, `html` (school block page),
  `timeout`, `blocked`, `slow`. `seedClass()` fills the Sheet with a class for the teacher results and the class report.
- `lib/fixtures.mjs`: every test fails on a CSP violation, an uncaught JS error, a console error or a request to another host.
  `navigator.sendBeacon` to Google is recorded in `localStorage['e18-test-beacons']` instead of sent (Chromium does not route beacons
  sent on `pagehide`). Helpers: `teacherStart`, `playLesson` (plays any topic lesson from its `window.E18_LESSON` data: right, wrong first,
  wrong twice, hints, wrong lock codes, stop early), `playOldEngine` (eerste-maand, build E18-D39), `decodeQr` (jsQR on the QR shown).
- Scenarios: `teacher`, `pupil`, `class` (12 pairs at once), `lessons` (all 21), `network`, `storage`, `report` (klasrapport),
  `viewports` (digibord, projector, Chromebook, phone, tablet, 200 % zoom), `a11y` (axe-core from node_modules, keyboard only, focus ring,
  dark mode), `content` (links, lessons.json, 15 januari, contact address, CSP hashes, print), `english`,
  `wedstrijd` (live mode in live/: starts relay/dev-server.mjs in the test on a free port, 13 headless bot teams from
  `lib/relay-bots.mjs` plus 2 pupil pages, board, name choice, overlays, relay stopped mid-lesson, axe; needs `npm ci` in relay/).
  Its own config `playwright.live.config.mjs` runs it in Chromium, Firefox and WebKit:
  `npx playwright test -c playwright.live.config.mjs --project=chromium` (CI: .github/workflows/wedstrijdmodus.yml).
- Tests tagged `@cross` also run in Firefox and WebKit.
- Known bugs that are not fixed yet are tests marked `test.fail(true, '<ID>')` (IDs as in the test report). When a fix lands, Playwright
  reports "expected to fail but passed": then remove the marker.
- Screenshots and print PDFs go to `E18_SHOTS` (default `../../../e18test-report/screens`, outside the repo). Ports: `E18_PORT`, `E18_TRAP`.

## Not covered here

The real Apps Script 302 redirect to `script.googleusercontent.com` (Playwright does not route a request after a fulfilled redirect),
a real school network or managed pupil Chromebook, real touch hardware, and browser zoom itself (emulated as a 683 x 384 viewport at
device scale 2).
