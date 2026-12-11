// Wedstrijdmodus (platform/, fase 2b) against the real relay: platform/relay/dev-server.mjs runs in this process on a free port and
// serves the site with a config.js that points at itself. Teacher in wedstrijd mode (?wedstrijd=1), 13 headless bot teams
// (platform/demo/bots.js timelines over WebSocket) plus 2 real pupil pages = 15 teams. Checks: names in the lobby (assigned,
// switched, taken names disabled live, switch limit), board updates within 2 s, ranking toggle, pause and time-up overlays,
// end podium, and the same points on a pupil page and on the board. One test stops the relay mid-lesson; one runs axe.
// Lesson events of the real pupils are posted from inside the lesson frame, exactly as the lesson bridge (root config.js) does.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { test as base, expect } from '../lib/fixtures.mjs';
import { startRelay, bot, teamId, ev, play, P } from '../lib/relay-bots.mjs';

const CAT = JSON.parse(fs.readFileSync(new URL('../../../platform/catalog.json', import.meta.url), 'utf8'));
const SLUG = 'eerste-bijbaan';
const L = CAT.lessons.find((l) => l.slug === SLUG);
const R = L.rooms;
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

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
  await page.goto(relay.url + '/platform/docent/?wedstrijd=1');
  await page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).check();
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#classCode')).toHaveText(/[A-Z2-9]{5}/);
  const code = (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
  expect(relay.core.exportClass(code).cls.mode).toBe('wedstrijd');
  if (minutes) {
    while ((await page.locator('#minVal').textContent()).trim() !== minutes + ' min') await page.locator('#minDown').click();
  }
  return code;
}
async function pupilJoin(context, relay, code) {
  const p = await context.newPage();
  await p.goto(relay.url + '/platform/speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  return p;
}
const pupilState = (p) => p.evaluate(() => window.E18P_Pupil.state());
function lessonFrame(p) { return p.frames().find((f) => f.url().includes('/' + SLUG + '/index.html')); }
async function lessonEvents(p, code, list) {
  await expect.poll(() => !!lessonFrame(p)).toBe(true);
  const f = lessonFrame(p);
  await f.waitForLoadState('domcontentloaded');
  const batch = list.map(([type, data]) => ({ type, product: 'escape18-' + SLUG, version: 'test', class: code, session: 'Sess000001', data }));
  await f.evaluate((b) => parent.postMessage({ e18p: 'events', batch: b }, location.origin), batch);
}
const row = (page, team) => page.locator(`#board .b-rows [data-team="${team}"]`);

test('mode choice: only with the switch (?wedstrijd=1) and the catalog flag; a les class looks as before', async ({ page, context, relay }) => {
  await page.goto(relay.url + '/platform/docent/');
  await expect(page.locator('[data-start]').first()).toBeVisible();
  await expect(page.locator('.modepick')).toHaveCount(0);
  await page.goto(relay.url + '/platform/docent/?wedstrijd=1');
  await expect(page.locator(`input[name="mode-${SLUG}"]`)).toHaveCount(2);
  for (const off of CAT.lessons.filter((l) => !l.wedstrijd)) await expect(page.locator(`input[name="mode-${off.slug}"]`)).toHaveCount(0);
  await expect(page.locator(`input[name="mode-${SLUG}"][value="les"]`)).toBeChecked();
  // Gewone les: nothing of the wedstrijd shows, for the teacher or the pupil
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#classCode')).toHaveText(/[A-Z2-9]{5}/);
  const code = (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
  expect(relay.core.exportClass(code).cls.mode).toBe('les');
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
  await page.keyboard.press('Escape');
  await page.locator('#btnPause').click();
  for (const p of [p1, p2]) {
    await expect(p.locator('#o-pause')).toBeVisible();
    await expect(p.locator('#h-pause')).toHaveText('Pauze');
    await expect(p.locator('#pause-pts')).toContainText(p === p1 ? '95 punten' : '0 punten');
    expect(await p.locator('#lesson').evaluate((f) => f.inert)).toBe(true);
  }
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board .b-state')).toHaveText('Pauze');
  await page.keyboard.press('Escape');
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
  expect(relay.core.exportClass(code).teams).toHaveLength(15);
  const firstPts = Number(await page.locator('#board .b-all-list li').first().getAttribute('data-points'));
  expect(await page.locator('#board .podium .pod1 .b-pts b').textContent()).toBe(String(firstPts));
  await page.locator('#pjView [data-view="uit"]').click();
  await expect(page.locator('#board .podium')).toHaveCount(0);
  await expect(page.locator('#board [data-points]')).toHaveCount(0);
  bots.forEach((b) => b.close());
});

test('relay stops mid-lesson: pupils keep playing, keep their points and get a result code', async ({ page, context, relay }) => {
  const code = await teacherWedstrijd(page, relay);
  const p1 = await pupilJoin(context, relay, code), p2 = await pupilJoin(context, relay, code);
  const bots = [];
  for (let i = 1; i <= 3; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await page.locator('#btnStart').click();
  await lessonEvents(p1, code, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1 }]]);
  await expect(p1.locator('#bar-pts-n')).toHaveText('30');
  await expect(p1.locator('#bar-conn')).toHaveText(/online/);
  await relay.close();
  for (const p of [p1, p2]) await expect(p.locator('#bar-conn')).toContainText('offline');
  // still playing: no overlay, the lesson is not inert, points keep counting
  await lessonEvents(p1, code, [['answer', { room: R[0].id, q: R[0].questions[1], first: true, tries: 1 }], ['room', { room: R[0].id }]]);
  await expect(p1.locator('#bar-pts-n')).toHaveText('110');
  for (const p of [p1, p2]) {
    await expect(p.locator('#o-pause')).toBeHidden();
    await expect(p.locator('#o-time')).toBeHidden();
    expect(await p.locator('#lesson').evaluate((f) => f.inert)).toBe(false);
  }
  // the lesson ends without a relay: the existing fallback shows a result code for the teacher
  await lessonEvents(p1, code, [['end', { sec: 600 }]]);
  await expect(p1.locator('#o-end')).toBeVisible();
  await expect(p1.locator('#end-code')).toHaveText(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  await expect(p1.locator('#end-pts')).toHaveText('Jullie hebben 210 punten.'); // + finish bonus 100
  bots.forEach((b) => b.close());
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
    await page.keyboard.press('Escape');
    await page.locator('#btnEnd').click();
    await page.locator('#dlgEndYes').click();
    await page.locator('#btnProjector').click();
    await expect(page.locator('#board .podium li')).toHaveCount(3);
    expect(await axe(page, 'bord podium')).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await axe(page, 'bord podium donker')).toEqual([]);
    bots.forEach((b) => b.close());
  });
});
