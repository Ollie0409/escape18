// Wedstrijdmodus (live/, fase 2b) against the real relay: relay/dev-server.mjs runs in this process on a free port and
// serves live/ and the lesson folders with a config.js that points at itself. The class object hibernates between all events
// (relay-bots startRelay), so every test here also runs the relay's rebuild from storage and socket attachments (PLAN v3 F1). Teacher in wedstrijd mode (?wedstrijd=1), 13 headless
// bot teams (relay/test/bots.js timelines over WebSocket) plus 2 real pupil pages = 15 teams. Checks: names in the lobby (assigned,
// switched, taken names disabled live, switch limit), board updates within 2 s, ranking toggle, pause and time-up overlays,
// end podium, and the same points on a pupil page and on the board. One test stops the relay mid-lesson; one runs axe.
// Lesson events of the real pupils are posted from inside the lesson frame, exactly as the lesson bridge (root config.js) does.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { test as base, expect } from '../lib/fixtures.mjs';
import { startRelay, bot, teamId, ev, play, P } from '../lib/relay-bots.mjs';

const CAT = JSON.parse(fs.readFileSync(new URL('../../../live/catalog.json', import.meta.url), 'utf8'));
const SLUG = 'eerste-bijbaan';
const L = CAT.lessons.find((l) => l.slug === SLUG);
const R = L.rooms;
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const RCODE = createRequire(import.meta.url)('../../../live/core/resultcode.js');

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

async function teacherWedstrijd(page, relay, { minutes } = {}) {
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).check();
  await page.locator(`[data-start="${SLUG}"]`).click();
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
const row = (page, team) => page.locator(`#board .b-rows [data-team="${team}"]`);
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
  // Privacy note: with the wedstrijd choice on it names both ways of naming teams (no "Team 1" promise for a wedstrijd)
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
  await expect(p.locator('#name-pick')).toBeHidden();
  await page.locator('#btnStart').click();
  await expect(p.locator('#bar')).toBeVisible();
  await expect(p.locator('#bar-pts')).toBeHidden();
  await expect(p.locator('#bar-team-txt')).toContainText('Team 1');
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board')).toBeHidden();
  await expect(page.locator('#pjView')).toBeHidden();
  await expect(page.locator('#projector .pj-body')).toBeVisible();
});

test('wedstrijd with 15 teams: names, board within 2 s, ranking toggle, pause, time up, podium, same points as the pupil', async ({ page, context, relay }) => {
  test.setTimeout(150000);
  const code = await teacherWedstrijd(page, relay, { minutes: 5 });
  await expect(page.locator('#clsMode')).toHaveText('Wedstrijd');

  // Two real pupils join first: the relay gives the first free names
  const p1 = await pupilJoin(context, relay, code), p2 = await pupilJoin(context, relay, code);
  const s1 = await pupilState(p1), s2 = await pupilState(p2);
  expect(s1.contest).toBe(true);
  await expect(p1.locator('#wait-label')).toHaveText(P.TEAM_NAMES[s1.name]);
  await expect(p2.locator('#wait-label')).toHaveText(P.TEAM_NAMES[s2.name]);
  await expect(p1.locator('#wait-status')).toContainText('Wacht op de start.');
  await expect(page.locator(`#lobbyTeams [data-team="${s1.team}"]`)).toContainText(P.TEAM_NAMES[s1.name]);

  // Pupil 1 switches to a free name; pupil 2 and the teacher see it at once
  await p1.locator('#name-pick summary').click();
  await expect(p1.locator(`#name-list [data-i="${s2.name}"]`)).toBeDisabled();
  await p1.locator('#name-list [data-i="30"]').click();
  await expect(p1.locator('#wait-label')).toHaveText(P.TEAM_NAMES[30]);
  await expect(p1.locator('#name-left')).toHaveText('Jullie kunnen nog 4 keer wisselen.');
  await expect(page.locator(`#lobbyTeams [data-team="${s1.team}"]`)).toContainText(P.TEAM_NAMES[30]);
  await p2.locator('#name-pick summary').click();
  await expect(p2.locator('#name-list [data-i="30"]')).toBeDisabled();
  await expect(p2.locator('#name-list [data-i="30"]')).toContainText('bezet');
  // Pupil 2 uses all 5 switches: then the list is closed (relay limit, error code name)
  for (const i of [31, 32, 33, 34, 35]) {
    await p2.locator(`#name-list [data-i="${i}"]`).click();
    await expect(p2.locator('#wait-label')).toHaveText(P.TEAM_NAMES[i]);
  }
  await expect(p2.locator('#name-left')).toHaveText('Jullie kunnen niet meer wisselen. Deze naam blijft.');
  await expect(p2.locator('#name-list button:not([disabled])')).toHaveCount(0);

  // 13 bot teams: 12 play the demo timeline, 1 probe measures the board delay
  const bots = [];
  for (let i = 1; i <= 13; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await expect(page.locator('#lobbyTeams li')).toHaveCount(15);
  await expect(page.locator('#lobbyCount')).toHaveText('15 teams');
  // taken names are disabled live on a pupil page (names), also after a bot switches
  await expect(p1.locator(`#name-list [data-i="${bots[0].welcome.name}"]`)).toBeDisabled();
  bots[0].send({ t: 'name', i: 20 });
  await expect(p1.locator('#name-list [data-i="20"]')).toBeDisabled();
  await expect(p1.locator(`#name-list [data-i="${bots[0].welcome.name}"]`)).toBeEnabled();
  await expect(page.locator(`#lobbyTeams [data-team="${bots[0].team}"]`)).toContainText(P.TEAM_NAMES[20]);

  // Start: the lesson loads under the bar with the team name and 0 points
  await page.locator('#btnStart').click();
  for (const [p, name] of [[p1, P.TEAM_NAMES[30]], [p2, P.TEAM_NAMES[35]]]) {
    await expect(p.locator('#bar-team-txt')).toHaveText(name);
    await expect(p.locator('#bar-pts-n')).toHaveText('0');
    await expect(p.locator('#name-pick')).toBeHidden();
  }

  // Board: race of 15 teams, top 3 view by default, no teacher-only information
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board')).toBeVisible();
  await expect(page.locator('#board .b-rows > li')).toHaveCount(15);
  await expect(page.locator('#pjView [data-view="top3"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#board')).not.toContainText(/vast|Voortoets|Natoets|Hints/);
  const probe = bots[12];
  let t0 = Date.now();
  probe.events([ev(L, code, probe.team, 'room', { room: R[0].id })]);
  await expect(row(page, probe.team)).toHaveAttribute('data-rooms', '1', { timeout: 2000 });
  expect(Date.now() - t0).toBeLessThan(2000);
  t0 = Date.now();
  probe.events([ev(L, code, probe.team, 'answer', { room: R[1].id, q: R[1].questions[0], first: true, tries: 1 })]);
  await expect(row(page, probe.team)).toHaveAttribute('data-points', '80', { timeout: 2000 });
  expect(Date.now() - t0).toBeLessThan(2000);
  const run = play(bots.slice(0, 12), L, code, 8);

  // Pupil events (from inside the lesson frame): own points on the bar equal the board's
  await lessonEvents(p1, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1 }],
    ['answer', { room: R[0].id, q: R[0].questions[1], first: true, tries: 1, hint: true }], ['answer', { room: R[0].id, q: R[0].questions[2], first: false, tries: 2 }],
    ['room', { room: R[0].id }]]);
  await lessonEvents(p2, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: false, tries: 3 }]]);
  await expect(p1.locator('#bar-pts-n')).toHaveText('95'); // 30 + 15 + 0 + 50
  await expect(row(page, s1.team)).toHaveAttribute('data-points', '95', { timeout: 2000 });
  await expect(row(page, s2.team)).toHaveAttribute('data-points', '0', { timeout: 2000 });
  await expect(p2.locator('#bar-pts-n')).toHaveText('0');
  await expect(row(page, s1.team)).toContainText(P.TEAM_NAMES[30]);

  // Ranking toggle: hidden (race by name, no points), all (places), back to top 3
  await run.done;
  await page.locator('#pjView [data-view="uit"]').click();
  await expect(page.locator('#board .b-top-list')).toHaveCount(0);
  await expect(page.locator('#board [data-points]')).toHaveCount(0);
  await expect(page.locator('#board .b-pts')).toHaveCount(0);
  await expect(page.locator('#board')).toContainText('De stand is verborgen');
  await expect(page.locator('#board .b-rows > li')).toHaveCount(15);
  const names = await page.locator('#board .b-rows .b-name').allTextContents();
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'nl', { sensitivity: 'base', numeric: true })));
  await page.locator('#pjView [data-view="alle"]').click();
  await expect(page.locator('#board .b-rows > li').first().locator('.b-place')).toHaveText('1e');
  const pts = (await page.locator('#board .b-rows > li').evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-points')))));
  expect(pts).toEqual([...pts].sort((a, b) => b - a));
  await page.locator('#pjView [data-view="top3"]').click();
  await expect(page.locator('#board .b-top-list li')).toHaveCount(3);
  await expect(page.locator('#board .b-time')).toHaveText(/^0[0-5]:\d\d$/);

  // Pause: overlay on the pupil page, the lesson is inert; the board says Pauze
  await closeBoard(page);
  await page.locator('#btnPause').click();
  for (const p of [p1, p2]) {
    await expect(p.locator('#o-pause')).toBeVisible();
    await expect(p.locator('#h-pause')).toHaveText('Pauze');
    await expect(p.locator('#pause-pts')).toContainText(p === p1 ? '95 punten' : '0 punten');
    expect(await p.locator('#lesson').evaluate((f) => f.inert)).toBe(true);
  }
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board .b-state')).toHaveText('Pauze');
  await closeBoard(page);
  await page.locator('#btnPause').click();
  await expect(p1.locator('#o-pause')).toBeHidden();
  expect(await p1.locator('#lesson').evaluate((f) => f.inert)).toBe(false);

  // Time up (timer at 0): "Tijd is om" with own points over the lesson, gone again when the teacher adds time
  await page.locator('#btnMinus').click();
  await expect(p1.locator('#o-time')).toBeVisible();
  await expect(p1.locator('#time-pts')).toHaveText('Jullie hebben 95 punten.');
  expect(await p1.locator('#lesson').evaluate((f) => f.inert)).toBe(true);
  await page.locator('#btnPlus').click();
  await expect(p1.locator('#o-time')).toBeHidden();

  // End: pupils see "Tijd is om" with their final points; the board shows the podium and all teams with points
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await expect(p1.locator('#o-end')).toBeVisible();
  await expect(p1.locator('#h-end')).toHaveText('Tijd is om');
  await expect(p1.locator('#end-pts')).toHaveText('Jullie hebben 95 punten.');
  await expect(p1.locator('#end-team')).toHaveText(P.TEAM_NAMES[30]);
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board .podium li')).toHaveCount(3);
  await expect(page.locator('#board .b-all-list li')).toHaveCount(15);
  await expect(page.locator(`#board .b-all-list [data-team="${s1.team}"]`)).toHaveAttribute('data-points', String((await pupilState(p1)).points));
  // the podium is the top of the ranking (core/score.js on the relay's team states)
  expect(relay.exportClass(code).teams).toHaveLength(15);
  const firstPts = Number(await page.locator('#board .b-all-list li').first().getAttribute('data-points'));
  expect(await page.locator('#board .podium .pod1 .b-pts b').textContent()).toBe(String(firstPts));
  await page.locator('#pjView [data-view="uit"]').click();
  await expect(page.locator('#board .podium')).toHaveCount(0);
  await expect(page.locator('#board [data-points]')).toHaveCount(0);
  bots.forEach((b) => b.close());
});

// Fase 3 (a): the relay stops mid-lesson. Teams keep playing and get a long result code; the teacher types the codes in and the
// board shows exactly the points the pupil pages show, which are the points the board would have shown with the relay up
// (core/score.js on the team's own events).
test('relay stops mid-lesson: teams keep playing, their result codes typed by the teacher give exactly the board score', async ({ page, context, relay }) => {
  const code = await teacherWedstrijd(page, relay);
  const p1 = await pupilJoin(context, relay, code), p2 = await pupilJoin(context, relay, code);
  const s1 = await pupilState(p1), s2 = await pupilState(p2);
  const bots = [];
  for (let i = 1; i <= 3; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await page.locator('#btnStart').click();
  await lessonEvents(p1, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1 }]]);
  await lessonEvents(p2, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1, hint: true }]]);
  bots[0].events([ev(L, code, bots[0].team, 'room', { room: R[0].id })]);
  await expect(p1.locator('#bar-pts-n')).toHaveText('30');
  await expect(p1.locator('#bar-conn')).toHaveText(/online/);
  await page.locator('#btnProjector').click();
  await expect(row(page, s1.team)).toHaveAttribute('data-points', '30');
  await expect(row(page, s2.team)).toHaveAttribute('data-points', '15');
  await expect(row(page, bots[0].team)).toHaveAttribute('data-points', '50');
  await closeBoard(page);

  await relay.close();
  for (const p of [p1, p2]) await expect(p.locator('#bar-conn')).toContainText('offline');
  await expect(page.locator('#netBadge')).toContainText('Verbinding weg');
  // still playing: no overlay, the lesson is not inert, points keep counting
  await lessonEvents(p1, code, [['answer', { room: R[0].id, q: R[0].questions[1], first: true, tries: 1 }], ['room', { room: R[0].id }]]);
  await expect(p1.locator('#bar-pts-n')).toHaveText('110');
  for (const p of [p1, p2]) {
    await expect(p.locator('#o-pause')).toBeHidden();
    await expect(p.locator('#o-time')).toBeHidden();
    expect(await p.locator('#lesson').evaluate((f) => f.inert)).toBe(false);
  }
  await lessonEvents(p2, code, [['answer', { room: R[0].id, q: R[0].questions[1], first: false, tries: 2 }], ['answer', { room: R[0].id, q: R[0].questions[2], first: true, tries: 1 }],
    ['room', { room: R[0].id }], ['answer', { room: R[1].id, q: R[1].questions[0], first: true, tries: 1, hint: true }]]);
  await expect(p2.locator('#bar-pts-n')).toHaveText('110'); // 15 + 0 + 30 + 50 + 15

  // p1 finishes the lesson: the end screen shows the long code; p2 is not finished and opens its result with the bar button
  await lessonEvents(p1, code, [['check', { phase: 'end', score: 4, max: 4 }], ['end', { sec: 600 }]]);
  await expect(p1.locator('#o-end')).toBeVisible();
  await expect(p1.locator('#end-pts')).toHaveText('Jullie hebben 210 punten.'); // + finish bonus 100
  await p2.locator('#bar-done').click();
  await expect(p2.locator('#o-end')).toBeVisible();
  const CODE12 = /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;
  await expect(p1.locator('#end-code')).toHaveText(CODE12);
  await expect(p2.locator('#end-code')).toHaveText(CODE12);
  const c1 = (await p1.locator('#end-code').textContent()).trim(), c2 = (await p2.locator('#end-code').textContent()).trim();
  const pts1 = (await pupilState(p1)).points, pts2 = (await pupilState(p2)).points;
  expect([pts1, pts2]).toEqual([210, 110]);
  // Compliancetoets: the wedstrijd code holds no check scores (they never count), only counts and the name index
  expect(RCODE.decode(c1)).toMatchObject({ ok: true, pre: null, post: null });

  // The teacher ends the lesson without a relay and types both codes (one with spaces and lower case). Wrong codes are explained.
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await expect(page.locator('#liveCodeForm')).toBeVisible();
  const add = async (text) => { await page.locator('#liveCodeInput').fill(text); await page.locator('#liveCodeForm button[type=submit]').click(); };
  await add('ABCD-EFGH');
  await expect(page.locator('#liveCodeErr')).not.toBeEmpty();
  await add(c1.slice(0, -1) + (c1.endsWith('A') ? 'B' : 'A'));
  await expect(page.locator('#liveCodeErr')).toContainText('klopt niet');
  await add(c1);
  await expect(page.locator('#resMsg')).toContainText('210 punten');
  await add(c2.toLowerCase().replace(/-/g, ' '));
  await expect(page.locator('#resMsg')).toContainText('110 punten');
  await add(c1);
  await expect(page.locator('#liveCodeErr')).toContainText('al ingevoerd');
  await expect(page.locator('#resWrap')).toContainText('code ' + c1);
  // Compliancetoets: no start/end check columns in a wedstrijd (the relay does not keep them there)
  await expect(page.locator('#resWrap thead')).not.toContainText(/Voortoets|Natoets/);

  // The board: the two teams with their code points, the bots with what the relay had, the podium from the same ranking
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board .b-all-list li')).toHaveCount(5);
  await expect(page.locator(`#board .b-all-list [data-team="${s1.team}"]`)).toHaveAttribute('data-points', String(pts1));
  await expect(page.locator(`#board .b-all-list [data-team="${s2.team}"]`)).toHaveAttribute('data-points', String(pts2));
  await expect(page.locator(`#board .b-all-list [data-team="${bots[0].team}"]`)).toHaveAttribute('data-points', '50');
  await expect(page.locator('#board .podium .pod1')).toHaveAttribute('data-team', s1.team);
  await expect(page.locator('#board .podium .pod2')).toHaveAttribute('data-team', s2.team);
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

test('WebSocket blocked: a pupil plays the whole class over short requests, events on the board within 6 s', async ({ page, context, relay }) => {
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
  // a name switch in the lobby over the fallback
  await p.locator('#name-pick summary').click();
  await p.locator('#name-list [data-i="25"]').click();
  await expect(p.locator('#wait-label')).toHaveText(P.TEAM_NAMES[25]);
  await expect(page.locator(`#lobbyTeams [data-team="${s.team}"]`)).toContainText(P.TEAM_NAMES[25]);
  const b1 = await bot(relay.wsUrl, code, teamId(1));

  // the start reaches the pupil with its next poll (every 10 s when it sends nothing, VE5)
  await page.locator('#btnStart').click();
  await expect(p.locator('#bar')).toBeVisible({ timeout: 12000 });
  await expect(p.locator('#bar-conn')).toHaveText(/online/);
  await page.locator('#btnProjector').click();
  await expect(row(page, s.team)).toHaveAttribute('data-points', '0');
  let t0 = Date.now();
  await lessonEvents(p, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1 }], ['answer', { room: R[0].id, q: R[0].questions[1], first: true, tries: 1, hint: true }]]);
  await expect(row(page, s.team)).toHaveAttribute('data-points', '45', { timeout: 6000 });
  expect(Date.now() - t0, 'first bundle on the board').toBeLessThan(6000);
  await expect(p.locator('#bar-pts-n')).toHaveText('45');
  t0 = Date.now();
  await lessonEvents(p, code, [['answer', { room: R[0].id, q: R[0].questions[2], first: false, tries: 2 }], ['room', { room: R[0].id }], ['answer', { room: R[1].id, q: R[1].questions[0], first: true, tries: 1 }]]);
  await expect(row(page, s.team)).toHaveAttribute('data-points', '125', { timeout: 7000 });
  expect(Date.now() - t0, 'second bundle (waits for the 5 s bundle window) on the board').toBeLessThan(7000);
  await expect(p.locator('#bar-pts-n')).toHaveText('125');
  // teacher controls reach the pupil with its next poll: pause and resume, then the end with the same points as the board
  await closeBoard(page);
  await page.locator('#btnPause').click();
  await expect(p.locator('#o-pause')).toBeVisible({ timeout: 12000 });
  await page.locator('#btnPause').click();
  await expect(p.locator('#o-pause')).toBeHidden({ timeout: 12000 });
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await expect(p.locator('#o-end')).toBeVisible({ timeout: 12000 });
  await expect(p.locator('#h-end')).toHaveText('Tijd is om');
  await expect(p.locator('#end-pts')).toHaveText('Jullie hebben 125 punten.');
  await page.locator('#btnProjector').click();
  await expect(page.locator(`#board .b-all-list [data-team="${s.team}"]`)).toHaveAttribute('data-points', '125');
  expect((await pupilState(p)).via).toBe('poll');
  expect(relay.exportClass(code).teams.find((t) => t.team === s.team).label).toBe(P.TEAM_NAMES[25]);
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
  const code = await teacherWedstrijd(page, relay);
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
  expect(P.checkRecoveryCode(rec)).toBe(true);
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

  test('teacher lobby, pupil lobby with the name list, board (running and end): no serious or critical violations', async ({ page, context, relay }) => {
    await page.goto(relay.url + '/live/docent/?wedstrijd=1');
    await expect(page.locator('#relayCheck')).toHaveAttribute('data-state', 'ws');
    expect(await axe(page, 'docent lessen met relaycheck')).toEqual([]);
    const code = await teacherWedstrijd(page, relay);
    const p1 = await pupilJoin(context, relay, code);
    const bots = [];
    for (let i = 1; i <= 6; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
    await expect(page.locator('#lobbyTeams li')).toHaveCount(7);
    expect(await axe(page, 'docent lobby wedstrijd')).toEqual([]);
    await p1.locator('#name-pick summary').click();
    await expect(p1.locator(`#name-list [data-i="${bots[0].welcome.name}"]`)).toBeDisabled();
    expect(await axe(p1, 'leerling lobby wedstrijd')).toEqual([]);
    await page.locator('#btnStart').click();
    const run = play(bots, L, code, 3);
    await run.done;
    await page.locator('#btnProjector').click();
    await expect(page.locator('#board .b-rows > li')).toHaveCount(7);
    expect(await axe(page, 'bord top 3')).toEqual([]);
    await page.locator('#pjView [data-view="alle"]').click();
    expect(await axe(page, 'bord alle teams')).toEqual([]);
    await closeBoard(page);
    await page.locator('#btnEnd').click();
    await page.locator('#dlgEndYes').click();
    await page.locator('#btnProjector').click();
    await expect(page.locator('#board .podium li')).toHaveCount(3);
    expect(await axe(page, 'bord podium')).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await axe(page, 'bord podium donker')).toEqual([]);
    await closeBoard(page);
    await expect(page.locator('#liveCodeForm')).toBeVisible();
    await page.locator('#liveCodeInput').fill('ABCD');
    await page.locator('#liveCodeForm button[type=submit]').click();
    await expect(page.locator('#liveCodeErr')).not.toBeEmpty();
    expect(await axe(page, 'docent resultaten met codeveld (donker)')).toEqual([]);
    bots.forEach((b) => b.close());
  });
});
