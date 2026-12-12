// Wedstrijdmodus (live/, PLAN v3 F2) against the real relay: relay/dev-server.mjs runs in this process on a free port and
// serves live/ and the lesson folders with a config.js that points at itself. The class object hibernates between all events
// (relay-bots startRelay), so every test here also runs the relay's rebuild from storage and socket attachments (PLAN v3 F1).
// Teacher in wedstrijd mode (?wedstrijd=1), headless bot teams (relay/test/bots.js timelines over WebSocket) plus real pupil
// pages. Checks: names from the list (no switching, LE2), the class goal by default and within 2 s (SP2, BO1), the top 3 on
// care score with one click and "Bord leeg" (BO1), never a bottom on the board or the teacher screen (BO2), the score rule
// (BO5), pause and the 30 s "Maak je vraag af" (DO5, DO8), podium then class result (BO6), own points and care score on the
// pupil bar (LE3), result codes after a relay stop (VE6), the fallback, the teacher key, axe on every board view.
// Lesson events of the real pupils are posted from inside the lesson frame, exactly as the lesson bridge (root config.js) does.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { test as base, expect } from '../lib/fixtures.mjs';
import { startRelay, bot, teamId, ev, play, P } from '../lib/relay-bots.mjs';

const CAT = JSON.parse(fs.readFileSync(new URL('../../../live/catalog.json', import.meta.url), 'utf8'));
const SLUG = 'maandbudget'; // a lesson with the wedstrijd flag (live/sim)
const L = CAT.lessons.find((l) => l.slug === SLUG);
const R = L.rooms;
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const RCODE = createRequire(import.meta.url)('../../../live/core/resultcode.js');
const SCORE = createRequire(import.meta.url)('../../../live/core/score.js');
const SHOTS = process.env.E18_SHOTS; // folder for the board screenshots in docs/wedstrijdmodus (only when asked)

// One relay per test (the offline test stops it).
const test = base.extend({
  relay: async ({}, use) => {
    const S = await startRelay();
    let closed = false;
    const close = S.close;
    S.close = async () => { if (!closed) { closed = true; await close(); } };
    await use(S);
    await S.close();
  }
});

async function teacherWedstrijd(page, relay, { minutes, mirror, max } = {}) {
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).check();
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#vSetup')).toBeVisible(); // F3 (DO1): the set-up screen, with defaults everywhere
  if (mirror) await page.locator(`input[name="suMirror"][value="${mirror}"]`).check();
  if (max) await page.locator(`input[name="suMax"][value="${max}"]`).check();
  await page.locator('#suGo').click();
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  const code = (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
  expect(code).toMatch(P.CLASS_RE);
  expect(relay.exportClass(code).cls.mode).toBe('wedstrijd');
  if (minutes) {
    while ((await page.locator('#minVal').textContent()).trim() !== minutes + ' min') await page.locator('#minDown').click();
  }
  return code;
}
async function pupilJoin(context, relay, code) {
  const p = await context.newPage();
  await p.goto(relay.url + '/live/speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  return p;
}
const pupilState = (p) => p.evaluate(() => window.E18P_Pupil.state());
function lessonFrame(p) { return p.frames().find((f) => f.url().includes('/' + SLUG + '/index.html')); }
// Lesson events come from the lesson frame, as the lesson bridge (root config.js) sends them: parent.postMessage from inside the
// frame. Firefox did not list a lesson frame that loaded late (after a 10 s fallback poll) in Playwright's frame list; then the
// same message is delivered to the shell as a MessageEvent whose source is the lesson window (the lesson's CSP forbids eval).
async function lessonEvents(p, code, list) {
  await p.waitForFunction((slug) => {
    const fr = document.getElementById('lesson');
    try { return !!(fr && fr.contentWindow && fr.contentWindow.location.href.includes('/' + slug + '/index.html') && fr.contentDocument.readyState !== 'loading'); } catch (e) { return false; }
  }, SLUG, { timeout: 15000 });
  const batch = list.map(([type, data]) => ({ type, product: 'escape18-' + SLUG, version: 'test', class: P.lessonCode(code), session: 'Sess000001', data }));
  const f = process.env.E18_NO_FRAME_LIST ? null : lessonFrame(p); // E18_NO_FRAME_LIST=1 tests the second path in any browser
  if (f) { await f.evaluate((b) => parent.postMessage({ e18p: 'events', batch: b }, location.origin), batch); return; }
  await p.evaluate((b) => {
    const w = document.getElementById('lesson').contentWindow;
    window.dispatchEvent(new MessageEvent('message', { data: { e18p: 'events', batch: b }, origin: location.origin, source: w }));
  }, batch);
}
// BO2: no place above 3, no "laatste", no points or care score next to a name outside the top 3 (board and teacher screen).
async function neverABottom(page, relay, code) {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\b([4-9]|[1-3][0-9])e\b/);
  expect(text.toLowerCase()).not.toContain('laatste');
  // The page draws at most once per second (S4) and bots may still be sending: compare once both have settled.
  await expect(async () => {
    const ranked = SCORE.rank(relay.exportClass(code).teams, L.rooms);
    const top = new Set(ranked.filter((r) => r.place <= 3).map((r) => r.label));
    const shown = await page.locator('#board [data-team] .b-name').allTextContents();
    for (const n of shown) expect(top.has(n), n + ' is not in the top 3').toBe(true);
    expect(shown.length).toBeLessThanOrEqual(6);
  }).toPass({ timeout: 6000 });
}
const goalText = (page) => page.locator('#board #bGoalText');
// The teacher closes the board with Escape. The teacher page is brought to the front first: with pupil pages opened later in the
// same context, WebKit sends the key to the page in front (a teacher's own screen always is). WebKit can also swallow an Escape
// that comes while the board is still entering fullscreen (CI run 3); then a second Escape closes it, as a teacher would press
// again. Open point for the real Safari check in F4.
async function closeBoard(page) {
  await page.bringToFront();
  await expect(async () => {
    await page.keyboard.press('Escape');
    await expect(page.locator('#projector')).toBeHidden({ timeout: 1500 });
  }).toPass({ timeout: 10000 });
}

test('mode choice: only with the switch (?wedstrijd=1) and the catalog flag; a les class looks as before', async ({ page, context, relay }) => {
  await page.goto(relay.url + '/live/docent/');
  await expect(page.locator('[data-start]').first()).toBeVisible();
  await expect(page.locator('.modepick')).toHaveCount(0);
  await expect(page.locator('#privTeams')).toHaveText('Teams heten Team 1, Team 2 en zo verder, met een kleur.');
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await expect(page.locator(`input[name="mode-${SLUG}"]`)).toHaveCount(2);
  await expect(page.locator('#privTeams')).toContainText('In een gewone les heten teams Team 1');
  await expect(page.locator('#privTeams')).toContainText('In een wedstrijd krijgt elk team een naam uit een vaste lijst');
  for (const off of CAT.lessons.filter((l) => !l.wedstrijd)) await expect(page.locator(`input[name="mode-${off.slug}"]`)).toHaveCount(0);
  await expect(page.locator(`input[name="mode-${SLUG}"][value="les"]`)).toBeChecked();
  // Gewone les: nothing of the wedstrijd shows, for the teacher or the pupil
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  const code = (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
  expect(relay.exportClass(code).cls.mode).toBe('les');
  await expect(page.locator('#clsMode')).toBeHidden();
  await expect(page.locator('#btnProjectorTxt')).toHaveText('Projectorweergave');
  const p = await pupilJoin(context, relay, code);
  await expect(p.locator('#wait-label')).toHaveText('Team 1 · Oranje');
  await expect(p.locator('#name-pick')).toHaveCount(0);
  await page.locator('#btnStart').click();
  await expect(p.locator('#bar')).toBeVisible();
  await expect(p.locator('#bar-pts')).toBeHidden();
  await expect(p.locator('#bar-goal')).toBeHidden();
  await expect(p.locator('#bar-team-txt')).toContainText('Team 1');
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board')).toBeHidden();
  await expect(page.locator('#pjView')).toBeHidden();
  await expect(page.locator('#projector .pj-body')).toBeVisible();
});

test('wedstrijd with 15 teams: class goal within 2 s, top 3 with one click, Bord leeg, never a bottom, pause, 30 s grace, podium then class result', async ({ page, context, relay }) => {
  test.setTimeout(150000);
  const code = await teacherWedstrijd(page, relay);
  await expect(page.locator('#clsMode')).toHaveText('Wedstrijd');
  await expect(page.locator('#minVal')).toHaveText('25 min'); // DO8: 25 minutes by default

  // Two real pupils: names from the list, no way to switch (LE2)
  const p1 = await pupilJoin(context, relay, code), p2 = await pupilJoin(context, relay, code);
  const s1 = await pupilState(p1), s2 = await pupilState(p2);
  expect(s1.contest).toBe(true);
  expect([s1.name, s2.name]).toEqual([0, 1]);
  await expect(p1.locator('#wait-label')).toHaveText(P.TEAM_NAMES[0]);
  await expect(p1.locator('#wait-status')).toContainText('Wacht op de start.');
  await expect(p1.locator('#name-pick')).toHaveCount(0);

  // 13 bot teams: 12 play the demo timeline, 1 probe measures the board delay
  const bots = [];
  for (let i = 1; i <= 13; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await expect(page.locator('#lobbyTeams li')).toHaveCount(15);
  const lobby = await page.locator('#lobbyTeams li > span:nth-child(2)').allTextContents();
  expect(lobby).toEqual([...lobby].sort((a, b) => a.localeCompare(b, 'nl', { sensitivity: 'base', numeric: true })));

  // Start: the lesson loads under the bar with the team name, 0 points, the class goal and the time in whole minutes
  await page.locator('#btnStart').click();
  const goal = P.classGoal(15, R.length);
  for (const p of [p1, p2]) {
    await expect(p.locator('#bar-pts-n')).toHaveText('0');
    await expect(p.locator('#bar-goal-n')).toHaveText('0 van ' + goal);
    await expect(p.locator('#bar-care')).toBeHidden(); // klasdoel: no care score
    await expect(p.locator('#bar-timer-txt')).toHaveText(/^Nog \d+ min$/);
  }

  // Board: the class goal by default, no team name, the rule in one sentence
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board')).toBeVisible();
  await expect(page.locator('#pjView [data-vorm="klasdoel"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(goalText(page)).toHaveText('Samen 0 van ' + goal + ' kamers open');
  await expect(page.locator('#board .b-rule')).toHaveText('Elke kamer helpt de klas naar het doel. Goed in één keer: 30 punten voor jullie team.');
  await expect(page.locator('#board [data-team]')).toHaveCount(0);
  await expect(page.locator('#board .b-time')).toHaveText(/^Nog 2[45] min$/);
  const probe = bots[12];
  const t0 = Date.now();
  probe.events([ev(L, code, probe.team, 'room', { room: R[0].id })]);
  await expect(goalText(page)).toHaveText('Samen 1 van ' + goal + ' kamers open', { timeout: 2000 });
  expect(Date.now() - t0).toBeLessThan(2000);
  await expect(p1.locator('#bar-goal-n')).toHaveText('1 van ' + goal);

  // Pupil events (from inside the lesson frame): own points on the bar = what the relay scored
  await lessonEvents(p1, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1, right: true }],
    ['answer', { room: R[0].id, q: R[0].questions[1], first: true, tries: 1, hint: true, right: true }], ['answer', { room: R[0].id, q: R[0].questions[2], first: false, tries: 2, right: true }],
    ['room', { room: R[0].id }]]);
  await lessonEvents(p2, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: false, tries: 2, right: false }]]);
  await expect(p1.locator('#bar-pts-n')).toHaveText('60'); // 30 + 15 + 15, no room points
  await expect(p2.locator('#bar-pts-n')).toHaveText('0');
  await expect.poll(() => SCORE.score(relay.exportClass(code).teams.find((t) => t.team === s1.team), L.rooms).points).toBe(60);
  const run = play(bots.slice(0, 12), L, code, 8);

  // One click: klasdoel and top 3. The pupils now also see their own care score.
  await page.locator('#pjView [data-vorm="race"]').click();
  await expect(page.locator('#pjView [data-vorm="race"]')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => relay.exportClass(code).cls.vorm).toBe('race');
  await expect(p1.locator('#bar-care-n')).toHaveText('67'); // 60 of 90
  await expect(page.locator('#board .b-top')).toBeVisible();
  await run.done;
  await expect(page.locator('#board .b-top-list > li').first()).toBeVisible();
  expect(await page.locator('#board .b-top-list > li').count()).toBeLessThanOrEqual(3);
  await expect(page.locator('#board .b-top-list > li').first().locator('.b-place')).toHaveText(/^1e/);
  await neverABottom(page, relay, code);
  await expect(page.locator('#board')).not.toContainText(/vast|Voortoets|Natoets|Hints/);

  // Bord leeg: only the lesson title (and the time, which can go too); one click back
  await page.locator('#pjBlank').click();
  await expect(page.locator('#board .b-blank-title')).toHaveText(L.title);
  await expect(page.locator('#board .b-goal, #board .b-top, #board [data-team]')).toHaveCount(0);
  await expect(page.locator('#board .b-time')).toBeVisible();
  await page.locator('#pjBlankTime').click();
  await expect(page.locator('#board .b-time')).toHaveCount(0);
  await page.locator('#pjBlank').click();
  await expect(page.locator('#board .b-top')).toBeVisible();

  // The teacher screen: teams alphabetical, connection only, no points, no "stuck", no places (BO2)
  await closeBoard(page);
  await expect(page.locator('#teamGrid > li')).toHaveCount(15);
  const grid = await page.locator('#teamGrid h3').allTextContents();
  expect(grid).toEqual([...grid].sort((a, b) => a.localeCompare(b, 'nl', { sensitivity: 'base', numeric: true })));
  await expect(page.locator('#teamGrid')).not.toContainText(/[Pp]unten|Zit vast|kamers klaar|Nu in/);
  await expect(page.locator('label[for="fltStuck"]')).toBeHidden();
  await expect(page.locator('#summary')).toContainText('kamers open voor het klasdoel');
  await neverABottom(page, relay, code);

  // Pause: "Kijk even naar het bord" on the pupil page, the lesson is inert; the board says Pauze
  await page.locator('#btnPause').click();
  for (const p of [p1, p2]) {
    await expect(p.locator('#o-pause')).toBeVisible();
    await expect(p.locator('#h-pause')).toHaveText('Kijk even naar het bord');
    expect(await p.locator('#lesson').evaluate((f) => f.inert)).toBe(true);
  }
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board .b-pause')).toContainText('Pauze');
  await expect(page.locator('#board .b-rule')).toContainText('Jullie plek gaat over hoe zorgvuldig je werkt, niet over hoe snel.');
  await closeBoard(page);
  await page.locator('#btnPause').click();
  await expect(p1.locator('#o-pause')).toBeHidden();
  expect(await p1.locator('#lesson').evaluate((f) => f.inert)).toBe(false);

  // Time at 0 (DO8): 30 seconds "Maak je vraag af", the lesson stays open; more time ends it
  for (let i = 0; i < 5; i++) await page.locator('#btnMinus').click();
  await expect(p1.locator('#bar-timer-txt')).toHaveText('Maak je vraag af');
  await expect(p1.locator('#o-time')).toBeHidden();
  expect(await p1.locator('#lesson').evaluate((f) => f.inert)).toBe(false);
  await page.locator('#btnPlus').click();
  await expect(p1.locator('#bar-timer-txt')).toHaveText(/^Nog \d+ min$/);

  // End: pupils see their own points; the board shows the podium (top 3 only), then the class result
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await expect(p1.locator('#o-end')).toBeVisible();
  await expect(p1.locator('#h-end')).toHaveText('Tijd is om');
  await expect(p1.locator('#end-pts')).toHaveText('Jullie hebben 60 punten.');
  await expect(p1.locator('#end-team')).toHaveText(P.TEAM_NAMES[0]);
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board .podium > li').first()).toBeVisible();
  expect(await page.locator('#board .podium > li').count()).toBeLessThanOrEqual(3);
  await neverABottom(page, relay, code);
  await page.locator('#pjSkip').click();
  const open = relay.exportClass(code).teams.reduce((n, t) => n + t.roomsDone.length, 0);
  await expect(page.locator('#board .b-result-big')).toHaveText('Samen hebben jullie ' + open + ' kamers geopend.');
  await expect(page.locator('#board .podium, #board [data-team]')).toHaveCount(0);
  // "Bord leeg" also holds at the end: no class result, no goal, only the lesson title; one click back
  await page.locator('#pjBlank').click();
  await expect(page.locator('#board .b-blank-title')).toHaveText(L.title);
  await expect(page.locator('#board .b-result, #board .b-goal, #board [data-team]')).toHaveCount(0);
  await page.locator('#pjBlank').click();
  await expect(page.locator('#board .b-result-big')).toBeVisible();
  await closeBoard(page);
  await expect(page.locator('#resWrap table')).toHaveCount(0);
  await expect(page.locator('#resWrap')).toContainText('Samen ' + open + ' kamers open.');
  await expect(page.locator('#btnCsv')).toBeHidden();
  await neverABottom(page, relay, code);
  bots.forEach((b) => b.close());
});

// BO1 test: 5, 20 and 30 bots (30 after "Tot 30 teams" in the set-up, F3); in no board state a team name outside the top 3;
// readable at 1280x720, 1024x768 and 1920x1080.
for (const n of [5, 20, 30, 'gelijk']) {
  test(`board with ${n === 'gelijk' ? '8 bot teams, 6 of them sharing 1e,' : n + ' bot teams:'} every view at three screen sizes, never a name outside the top 3`, async ({ page, relay }) => {
    test.setTimeout(90000);
    // This test is about the layout at each screen size. Without fullscreen the viewport can be set between the views (Firefox
    // leaves fullscreen when the window changes size, which closed the board in CI); fullscreen itself is covered above.
    await page.addInitScript(() => { Element.prototype.requestFullscreen = undefined; });
    const code = await teacherWedstrijd(page, relay, { max: n === 30 ? 30 : undefined });
    if (n === 30) await expect.poll(() => relay.exportClass(code).cls.maxTeams).toBe(30);
    const bots = [];
    for (let i = 1; i <= (n === 'gelijk' ? 8 : n); i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
    await page.locator('#btnStart').click();
    if (n === 'gelijk') { // the most names a place can show: 6 teams with the same care score, then "en nog 1 team"
      bots.forEach((b, i) => b.events([ev(L, code, b.team, 'answer', { room: R[0].id, q: R[0].questions[0], first: i < 7, tries: i < 7 ? 1 : 2, right: true }), ev(L, code, b.team, 'room', { room: R[0].id })]));
      await expect.poll(() => relay.exportClass(code).teams.filter((t) => t.roomsDone.length).length).toBe(8);
    } else await play(bots, L, code, 4).done;
    for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }, { width: 1024, height: 768 }]) {
      await page.setViewportSize(size); // not while the board is in fullscreen
      await page.locator('#btnProjector').click();
      await page.locator('#pjView [data-vorm="klasdoel"]').click();
      await expect(goalText(page)).toBeVisible();
      await expect(page.locator('#board [data-team]')).toHaveCount(0);
      const fits = () => page.locator('#board').evaluate((b) => b.scrollHeight <= b.clientHeight + 1 && b.getBoundingClientRect().bottom <= innerHeight + 1);
      expect(await fits(), 'the class goal view fits the screen').toBe(true);
      if (SHOTS && size.width === 1920 && n === 20) await page.screenshot({ path: SHOTS + '/bord-klasdoel.png' });
      await page.locator('#pjView [data-vorm="race"]').click();
      await expect(page.locator('#board .b-top-list > li').first()).toBeVisible();
      await neverABottom(page, relay, code);
      if (n === 'gelijk') {
        await expect(page.locator('#board .b-top-list > li.p1 .b-names > li')).toHaveCount(6);
        await expect(page.locator('#board .b-more')).toHaveText('en nog 1 team');
      }
      expect(await fits(), 'the race view fits the screen').toBe(true);
      // the important text is at least about 3 percent of the screen height (BO4)
      const fs = await page.locator('#board .b-goal-text').evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
      expect(fs).toBeGreaterThanOrEqual(size.height * 0.03);
      if (SHOTS && size.width === 1920 && n === 20) await page.screenshot({ path: SHOTS + '/bord-top3.png' });
      await page.locator('#pjBlank').click();
      await expect(page.locator('#board [data-team]')).toHaveCount(0);
      await page.locator('#pjBlank').click();
      await closeBoard(page);
    }
    bots.forEach((b) => b.close());
  });
}

// Fase 3 (a): the relay stops mid-lesson. Teams keep playing and get a long result code (version 2: the counts of 30, 15 and 0
// point questions); the teacher types the codes in and the class goal and the top 3 use exactly what the pupil pages show.
test('relay stops mid-lesson: teams keep playing, their result codes give the same points, care score and rooms', async ({ page, context, relay }) => {
  const code = await teacherWedstrijd(page, relay);
  const p1 = await pupilJoin(context, relay, code), p2 = await pupilJoin(context, relay, code);
  const s1 = await pupilState(p1), s2 = await pupilState(p2);
  const bots = [];
  for (let i = 1; i <= 3; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await page.locator('#btnStart').click();
  await page.locator('#btnProjector').click();
  await page.locator('#pjView [data-vorm="race"]').click();
  await expect.poll(() => relay.exportClass(code).cls.vorm).toBe('race');
  await closeBoard(page);
  await lessonEvents(p1, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1, right: true }]]);
  await lessonEvents(p2, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1, hint: true, right: true }]]);
  bots[0].events([ev(L, code, bots[0].team, 'answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1, hint: true, right: true }), ev(L, code, bots[0].team, 'room', { room: R[0].id })]);
  await expect(p1.locator('#bar-pts-n')).toHaveText('30');
  await expect(p1.locator('#bar-care-n')).toHaveText('100');
  await expect(p1.locator('#bar-conn')).toHaveText(/online/);
  await expect.poll(() => relay.exportClass(code).teams.find((t) => t.team === bots[0].team).roomsDone.length).toBe(1);

  await relay.close();
  for (const p of [p1, p2]) await expect(p.locator('#bar-conn')).toContainText('offline');
  await expect(page.locator('#netBadge')).toContainText('Verbinding weg');
  // still playing: no overlay, the lesson is not inert, points keep counting
  await lessonEvents(p1, code, [['answer', { room: R[0].id, q: R[0].questions[1], first: true, tries: 1, right: true }], ['room', { room: R[0].id }]]);
  await expect(p1.locator('#bar-pts-n')).toHaveText('60');
  for (const p of [p1, p2]) {
    await expect(p.locator('#o-pause')).toBeHidden();
    await expect(p.locator('#o-time')).toBeHidden();
    expect(await p.locator('#lesson').evaluate((f) => f.inert)).toBe(false);
  }
  await lessonEvents(p2, code, [['answer', { room: R[0].id, q: R[0].questions[1], first: false, tries: 2, right: true }], ['answer', { room: R[0].id, q: R[0].questions[2], first: true, tries: 1, right: true }],
    ['room', { room: R[0].id }], ['answer', { room: R[1].id, q: R[1].questions[0], first: true, tries: 1, hint: true, right: true }]]);
  await expect(p2.locator('#bar-pts-n')).toHaveText('75'); // 15 + 15 + 30 + 15
  await expect(p2.locator('#bar-care-n')).toHaveText('63'); // 75 of 120

  // p1 finishes the lesson: the end screen shows the long code; p2 opens its result with the bar button
  await lessonEvents(p1, code, [['check', { phase: 'end', score: 4, max: 4 }], ['end', { sec: 600 }]]);
  await expect(p1.locator('#o-end')).toBeVisible();
  await expect(p1.locator('#end-pts')).toHaveText('Jullie hebben 60 punten.'); // no finish bonus
  await p2.locator('#bar-done').click();
  await expect(p2.locator('#o-end')).toBeVisible();
  const CODE12 = /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;
  await expect(p1.locator('#end-code')).toHaveText(CODE12);
  await expect(p2.locator('#end-code')).toHaveText(CODE12);
  const c1 = (await p1.locator('#end-code').textContent()).trim(), c2 = (await p2.locator('#end-code').textContent()).trim();
  expect(RCODE.decode(c1)).toMatchObject({ ok: true, pre: null, post: null, score: { n30: 2, n15: 0, n0: 0 }, roomsDone: 1, name: s1.name });
  expect(RCODE.decode(c2)).toMatchObject({ ok: true, score: { n30: 1, n15: 3, n0: 0 }, roomsDone: 1, name: s2.name });

  // The teacher types both codes while the lesson still runs (one with spaces and lower case). Wrong codes are explained.
  await expect(page.locator('#liveCodeForm')).toBeVisible();
  const add = async (text) => { await page.locator('#liveCodeInput').fill(text); await page.locator('#liveCodeForm button[type=submit]').click(); };
  await add('ABCD-EFGH');
  await expect(page.locator('#liveCodeErr')).not.toBeEmpty();
  await add(c1.slice(0, -1) + (c1.endsWith('A') ? 'B' : 'A'));
  await expect(page.locator('#liveCodeErr')).toContainText('klopt niet');
  await add(c1);
  await expect(page.locator('#resMsg')).toContainText('toegevoegd voor ' + P.TEAM_NAMES[s1.name]);
  await add(c2.toLowerCase().replace(/-/g, ' '));
  await expect(page.locator('#resMsg')).toContainText('toegevoegd voor ' + P.TEAM_NAMES[s2.name]);
  await add(c1);
  await expect(page.locator('#liveCodeErr')).toContainText('al ingevoerd');
  await expect(page.locator('#resWrap thead')).toHaveCount(0); // BO2: no table per team in a wedstrijd

  // The class goal counts the rooms from the codes; the end podium uses the care scores of the codes
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board .podium > li')).toHaveCount(3);
  await expect(page.locator('#board .podium > li.p1 [data-team]')).toHaveAttribute('data-team', s1.team);
  await expect(page.locator('#board .podium > li.p1 .b-care b')).toHaveText('100');
  await expect(page.locator('#board .podium > li.p2 [data-team]')).toHaveAttribute('data-team', s2.team);
  await expect(page.locator('#board .podium > li.p2 .b-care b')).toHaveText('63');
  await page.locator('#pjSkip').click();
  await expect(page.locator('#board .b-result-big')).toHaveText('Samen hebben jullie 3 kamers geopend.');
  bots.forEach((b) => b.close());
});

// F1 (PLAN v3 VE5, S7): a pupil page on a network that blocks WebSockets plays the whole class over the fallback: short
// requests only (POST zend with its frames, GET stand every 10 s), no long polling. Events go in bundles of at most one per 5 s (S5).
const BLOCK_WS = () => {
  window.WebSocket = function BlockedWebSocket() {
    const o = { readyState: 3, send() { throw new Error('blocked'); }, close() {} };
    setTimeout(() => { if (o.onerror) o.onerror({}); if (o.onclose) o.onclose({ code: 1006 }); }, 20);
    return o;
  };
};

test('WebSocket blocked: a pupil plays the whole class over short requests, events on the relay within 6 s, goal on the board', async ({ page, context, relay }) => {
  test.setTimeout(120000);
  const code = await teacherWedstrijd(page, relay);
  const p = await context.newPage();
  const longest = { ms: 0 };
  p.on('requestfinished', async (r) => { if (/\/api\/klas\//.test(r.url())) { const t = r.timing(); longest.ms = Math.max(longest.ms, t.responseEnd); } });
  await p.addInitScript(BLOCK_WS);
  await p.goto(relay.url + '/live/speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  const s = await pupilState(p);
  expect(s.via).toBe('poll');
  await expect(page.locator(`#lobbyTeams [data-team="${s.team}"]`)).toContainText(P.TEAM_NAMES[s.name]);
  const b1 = await bot(relay.wsUrl, code, teamId(1));

  // the start reaches the pupil with its next poll (every 10 s when it sends nothing, VE5)
  await page.locator('#btnStart').click();
  await expect(p.locator('#bar')).toBeVisible({ timeout: 12000 });
  await expect(p.locator('#bar-conn')).toHaveText(/online/);
  const goal = P.classGoal(2, R.length);
  await expect(p.locator('#bar-goal-n')).toHaveText('0 van ' + goal, { timeout: 12000 });
  await page.locator('#btnProjector').click();
  // The fallback team's state waits in the relay's memory until its checkpoint (S8), so the board's class goal shows its rooms.
  let t0 = Date.now();
  await lessonEvents(p, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1, right: true }],
    ['answer', { room: R[0].id, q: R[0].questions[1], first: true, tries: 1, hint: true, right: true }], ['room', { room: R[0].id }]]);
  await expect(goalText(page)).toHaveText('Samen 1 van ' + goal + ' kamers open', { timeout: 6000 });
  expect(Date.now() - t0, 'first bundle on the board').toBeLessThan(6000);
  await expect(p.locator('#bar-pts-n')).toHaveText('45');
  t0 = Date.now();
  await lessonEvents(p, code, [['answer', { room: R[1].id, q: R[1].questions[0], first: true, tries: 1, right: true }],
    ['answer', { room: R[1].id, q: R[1].questions[1], first: false, tries: 2, right: true }], ['room', { room: R[1].id }]]);
  await expect(goalText(page)).toHaveText('Samen 2 van ' + goal + ' kamers open', { timeout: 7000 });
  expect(Date.now() - t0, 'second bundle (waits for the 5 s bundle window) on the board').toBeLessThan(7000);
  await expect(p.locator('#bar-pts-n')).toHaveText('90');
  await expect(p.locator('#bar-goal-n')).toHaveText('2 van ' + goal, { timeout: 12000 });
  // teacher controls reach the pupil with its next poll: pause and resume, then the end with the same points as the relay
  await closeBoard(page);
  await page.locator('#btnPause').click();
  await expect(p.locator('#o-pause')).toBeVisible({ timeout: 12000 });
  await page.locator('#btnPause').click();
  await expect(p.locator('#o-pause')).toBeHidden({ timeout: 12000 });
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await expect(p.locator('#o-end')).toBeVisible({ timeout: 12000 });
  await expect(p.locator('#h-end')).toHaveText('Tijd is om');
  await expect(p.locator('#end-pts')).toHaveText('Jullie hebben 90 punten.');
  expect((await pupilState(p)).via).toBe('poll');
  // the end writes every team: the relay scored exactly what the pupil page shows
  expect(SCORE.score(relay.exportClass(code).teams.find((t) => t.team === s.team), L.rooms).points).toBe(90);
  expect(longest.ms, 'S7: no request is held open').toBeLessThan(1000);
  b1.close();
});

// The relay check on the teacher screen, in its three states (PLAN v3: /api/netwerktest as a socket and as a short request).
test('relay check: live, live over the reserve channel, or no relay (then the class starts with result codes)', async ({ page, context, relay }) => {
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await expect(page.locator('#relayCheck')).toHaveAttribute('data-state', 'ws');
  await expect(page.locator('#relayCheckMsg')).toHaveText('Live verbinding werkt.');

  // WebSockets blocked: the reserve channel; a class started here runs over the fallback for the teacher too (every 3 s)
  const q = await context.newPage();
  await q.addInitScript(BLOCK_WS);
  await q.goto(relay.url + '/live/docent/?wedstrijd=1');
  await expect(q.locator('#relayCheck')).toHaveAttribute('data-state', 'poll');
  await expect(q.locator('#relayCheckMsg')).toContainText('Live via reservekanaal (iets trager)');
  await q.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).check();
  await q.locator(`[data-start="${SLUG}"]`).click();
  await q.locator('#suGo').click();
  await expect(q.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  await expect(q.locator('#netBadge')).toHaveText('Verbonden via reservekanaal');
  const code = (await q.locator('#classCode span[aria-hidden]').textContent()).trim();
  const b = await bot(relay.wsUrl, code, teamId(7));
  await expect(q.locator(`#lobbyTeams [data-team="${b.team}"]`)).toBeVisible({ timeout: 5000 });
  b.close();

  // No relay at all (socket blocked and the reserve channel dropped): the result-code mode
  const r = await context.newPage();
  await r.addInitScript(BLOCK_WS);
  await r.route('**/api/netwerktest**', (route) => route.abort());
  await r.goto(relay.url + '/live/docent/?wedstrijd=1');
  await expect(r.locator('#relayCheck')).toHaveAttribute('data-state', 'none');
  await expect(r.locator('#relayCheckMsg')).toContainText('Geen live verbinding: leerlingen krijgen aan het eind een resultaatcode');
  await expect(r.locator('#relayCheck')).toHaveClass(/warn/);
  await r.locator(`[data-start="${SLUG}"]`).click();
  await expect(r.locator('#vOffline')).toBeVisible();
  await expect(r.locator('#offlineWhy')).toContainText('Geen live verbinding');
  await expect(r.locator('#codeForm')).toBeVisible();
  // the network is back: test again
  await r.unroute('**/api/netwerktest**');
  await r.locator('#btnBackOff').click();
  await r.locator('#btnRelayCheck').click();
  await expect(r.locator('#relayCheck')).toHaveAttribute('data-state', 'poll');
});

// F1 (PLAN v3 DO16): the teacher key stays in the tab (reload keeps control, the teams notice nothing); a closed tab is taken
// over in a new tab with the recovery code, which never shows on its own (the class may see the screen).
test('teacher key and recovery code: a reload keeps control; a new tab takes over with the recovery code', async ({ page, context, relay }) => {
  const code = await teacherWedstrijd(page, relay, { mirror: 'nee' }); // "Toon 10 seconden" only when the class does not see the screen
  const p1 = await pupilJoin(context, relay, code);
  await page.locator('#btnStart').click();
  await expect(p1.locator('#bar')).toBeVisible();
  await page.reload();
  await expect(page.locator('#classCode span[aria-hidden]')).toHaveText(code);
  await expect(page.locator('#netBadge')).toHaveText('Verbonden');
  await page.locator('#btnPause').click();
  await expect(p1.locator('#o-pause')).toBeVisible();
  await page.locator('#btnPause').click();
  await expect(p1.locator('#o-pause')).toBeHidden();
  await expect(page.locator('#recCode')).toBeHidden();
  await page.locator('#recovery summary').click();
  await expect(page.locator('#recCode')).toBeHidden();
  await page.locator('#btnShowRec').click();
  await expect(page.locator('#recCode')).toBeVisible();
  const rec = (await page.locator('#recCode').textContent()).replace(/\s/g, '');
  expect(P.checkRecoveryCode(rec, relay.secret)).toBe(true);
  expect(P.checkRecoveryCode(rec)).toBe(false); // check characters only with the relay's secret (F1 review)
  await page.close();
  const q = await context.newPage(); // a new tab: empty sessionStorage, no key
  await q.goto(relay.url + '/live/docent/?wedstrijd=1');
  await q.locator('#takeover summary').click();
  await q.locator('#toCode').fill(code);
  await q.locator('#toRec').fill(rec.slice(0, 9) + (rec[9] === 'A' ? 'B' : 'A'));
  await q.locator('#takeoverForm button[type=submit]').click();
  await expect(q.locator('#toErr')).toContainText('klopt niet');
  await q.locator('#toRec').fill(rec.toLowerCase());
  await q.locator('#takeoverForm button[type=submit]').click();
  await expect(q.locator('#classCode span[aria-hidden]')).toHaveText(code);
  await expect(q.locator('#clsMode')).toHaveText('Wedstrijd');
  await q.locator('#btnPause').click();
  await expect(p1.locator('#o-pause')).toBeVisible();
  expect((await pupilState(p1)).team).toBeTruthy();
});

// F0 (PLAN v3 4.8 rule 5, IF2): the live app is its own app in live/. No service worker, no web app manifest, and every request of
// the landing page, the teacher screen and the pupil shell stays on the one origin that serves live/ (the dev server here).
test('live/ is a separate app: no service worker, no manifest, every request on its own origin', async ({ page, relay }) => {
  const hosts = new Set();
  page.on('request', (r) => hosts.add(new URL(r.url()).origin));
  for (const path of ['/live/', '/live/docent/?wedstrijd=1', '/live/speel/']) {
    await page.goto(relay.url + path);
    await expect(page.locator('main')).toBeVisible();
    expect(await page.locator('link[rel="manifest"]').count(), path).toBe(0);
    const regs = await page.evaluate(async () => navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).length : 0);
    expect(regs, path).toBe(0);
  }
  expect([...hosts]).toEqual([relay.url]);
  // The pilot platform is not served by the live dev server
  expect((await page.request.get(relay.url + '/platform/docent/')).status()).toBe(404);
});

test.describe('axe', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected; the CSP is checked by the tests above

  async function axe(page, label) {
    await page.addScriptTag({ content: AXE });
    const v = await page.evaluate(async () => {
      const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
      return res.violations.map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length, where: x.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
    });
    test.info().annotations.push({ type: 'axe ' + label, description: v.length ? v.map((x) => `${x.impact} ${x.id} x${x.n}: ${x.where.join(' | ')}`).join('; ') : 'no violations' });
    return v.filter((x) => x.impact === 'serious' || x.impact === 'critical');
  }

  test('teacher lobby, pupil lobby, every board view (class goal, top 3, Bord leeg, pause, podium, class result): no serious or critical violations', async ({ page, context, relay }) => {
    // Without fullscreen: Firefox in CI sometimes left fullscreen while the board opened, which closed it before the next view.
    // Fullscreen and closing with Escape are covered by the tests above.
    await page.addInitScript(() => { Element.prototype.requestFullscreen = undefined; });
    await page.goto(relay.url + '/live/docent/?wedstrijd=1');
    await expect(page.locator('#relayCheck')).toHaveAttribute('data-state', 'ws');
    expect(await axe(page, 'docent lessen met relaycheck')).toEqual([]);
    const code = await teacherWedstrijd(page, relay);
    const p1 = await pupilJoin(context, relay, code);
    const bots = [];
    for (let i = 1; i <= 6; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
    await expect(page.locator('#lobbyTeams li')).toHaveCount(7);
    expect(await axe(page, 'docent lobby wedstrijd')).toEqual([]);
    expect(await axe(p1, 'leerling lobby wedstrijd')).toEqual([]);
    await page.locator('#btnStart').click();
    const run = play(bots, L, code, 3);
    await run.done;
    await expect(p1.locator('#bar-goal')).toBeVisible();
    expect(await axe(p1, 'leerling balk met klasdoel')).toEqual([]);
    expect(await axe(page, 'docent teams alfabetisch')).toEqual([]);
    await page.locator('#btnProjector').click();
    await expect(goalText(page)).toBeVisible();
    expect(await axe(page, 'bord klasdoel')).toEqual([]);
    await page.locator('#pjView [data-vorm="race"]').click();
    await expect(page.locator('#pjView [data-vorm="race"]')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => SCORE.rank(relay.exportClass(code).teams, L.rooms).length).toBeGreaterThanOrEqual(3);
    await expect(page.locator('#board .b-top-list > li').first()).toBeVisible();
    expect(await axe(page, 'bord top 3')).toEqual([]);
    await page.locator('#pjBlank').click();
    expect(await axe(page, 'bord leeg')).toEqual([]);
    await page.locator('#pjBlank').click();
    await closeBoard(page);
    await page.locator('#btnPause').click();
    await page.locator('#btnProjector').click();
    await expect(page.locator('#board .b-pause')).toBeVisible();
    expect(await axe(page, 'bord pauze')).toEqual([]);
    await closeBoard(page);
    await page.locator('#btnEnd').click();
    await page.locator('#dlgEndYes').click();
    await page.locator('#btnProjector').click();
    await expect(page.locator('#board .podium > li').first()).toBeVisible();
    expect(await axe(page, 'bord podium')).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await axe(page, 'bord podium donker')).toEqual([]);
    await page.locator('#pjSkip').click();
    await expect(page.locator('#board .b-result')).toBeVisible();
    expect(await axe(page, 'bord klasresultaat donker')).toEqual([]);
    await page.emulateMedia({ colorScheme: 'light' });
    expect(await axe(page, 'bord klasresultaat')).toEqual([]);
    await closeBoard(page);
    await expect(page.locator('#liveCodeForm')).toBeVisible();
    await page.locator('#liveCodeInput').fill('ABCD');
    await page.locator('#liveCodeForm button[type=submit]').click();
    await expect(page.locator('#liveCodeErr')).not.toBeEmpty();
    expect(await axe(page, 'docent klasresultaat met codeveld')).toEqual([]);
    bots.forEach((b) => b.close());
  });
});
