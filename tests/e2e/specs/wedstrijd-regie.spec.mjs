// Wedstrijdmodus F3, teacher control (PLAN v3 DO1, DO3, DO6, DO7, DO9, DO16, IF4, VE3), against the real relay
// (relay/dev-server.mjs in this process, the class object hibernating between all events) with bot teams and real pupil pages.
// Checks: the set-up screen within 60 seconds and few clicks, the play time from the end time (minus 8 minutes), "Ik val in",
// the variant choice, up to 30 teams; the board window over a BroadcastChannel (reload safe, never the teacher key, no
// controls); the heatmap per question with the 80 percent rule and "uitlichten" (pause, no options or right answer under 80
// percent, never a team name); the final state once to the teacher and the debrief of three concepts that still works after
// the relay wiped the class; light team management; axe on the new teacher views and board views.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { test as base, expect } from '../lib/fixtures.mjs';
import { startRelay, bot, teamId, ev, P } from '../lib/relay-bots.mjs';

const CAT = JSON.parse(fs.readFileSync(new URL('../../../live/catalog.json', import.meta.url), 'utf8'));
const SLUG = 'maandbudget';
const L = CAT.lessons.find((l) => l.slug === SLUG);
const R = L.rooms;
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const RG = createRequire(import.meta.url)('../../../live/core/regie.js');
const DATA = RG.lessonData(fs.readFileSync(new URL('../../../' + SLUG + '/index.html', import.meta.url), 'utf8'));
const Q0 = DATA.rooms[0].questions[0]; // 'vast': single choice, right answer 'c'
const SHOTS = process.env.E18_SHOTS;

const test = base.extend({
  relay: async ({}, use) => {
    const S = await startRelay();
    await use(S);
    await S.close();
  }
});

async function setup(page, relay, opts = {}) {
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).check();
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#vSetup')).toBeVisible();
  if (opts.end) await page.locator('#suEnd').fill(opts.end);
  if (opts.vorm) await page.locator(`input[name="suVorm"][value="${opts.vorm}"]`).check();
  if (opts.mirror) await page.locator(`input[name="suMirror"][value="${opts.mirror}"]`).check();
  if (opts.max) await page.locator(`input[name="suMax"][value="${opts.max}"]`).check();
  await page.locator('#suGo').click();
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  return (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
}
async function pupilJoin(context, relay, code) {
  const p = await context.newPage();
  await p.goto(relay.url + '/live/speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  return p;
}
async function boardWindow(page, context) {
  const [w] = await Promise.all([context.waitForEvent('page'), page.locator('#btnBoardWin').click()]);
  await w.waitForLoadState('domcontentloaded');
  return w;
}
// Local HH:MM of the page clock plus `min` minutes, or null when that crosses midnight (then the test skips that part).
async function clockPlus(page, min) {
  return page.evaluate((m) => {
    const now = new Date(), d = new Date(now.getTime() + m * 60000);
    if (d.getDate() !== now.getDate()) return null;
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }, min);
}
const answer = (code, team, q, choice, pts) => ev(L, code, team, 'answer', { room: R[0].id, q, choice, first: pts === 2, tries: pts === 2 ? 1 : pts === 1 ? 2 : 3, right: true });
async function axe(page, label) {
  await page.addScriptTag({ content: AXE });
  const v = await page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
    return res.violations.map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length, where: x.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
  });
  test.info().annotations.push({ type: 'axe ' + label, description: v.length ? v.map((x) => `${x.impact} ${x.id} x${x.n}: ${x.where.join(' | ')}`).join('; ') : 'no violations' });
  return v.filter((x) => x.impact === 'serious' || x.impact === 'critical');
}

test('set-up (DO1): QR within 60 s with a few clicks, play time from the end time minus 8 minutes, race and 30 teams; Ik val in', async ({ page, context, relay }) => {
  const t0 = Date.now();
  let clicks = 0;
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).check(); clicks++;
  await page.locator(`[data-start="${SLUG}"]`).click(); clicks++;
  await expect(page.locator('#vSetup')).toBeVisible();
  await expect(page.locator('#suVariant')).toBeHidden(); // this lesson has no variants
  await expect(page.locator('#suPlay')).toHaveText('Speeltijd: 25 minuten.');
  await expect(page.locator('input[name="suVorm"][value="klasdoel"]')).toBeChecked();
  await expect(page.locator('input[name="suMirror"][value="ja"]')).toBeChecked();
  await expect(page.locator('input[name="suMax"][value="20"]')).toBeChecked();
  const end = await clockPlus(page, 40);
  if (end) {
    await page.locator('#suEnd').fill(end); clicks++;
    await expect(page.locator('#suPlay')).toHaveText('Speeltijd: 30 minuten. Daarna 8 minuten voor de nabespreking.');
  }
  const short = await clockPlus(page, 25);
  if (short) {
    await page.locator('#suEnd').fill(short);
    await expect(page.locator('#suPlay')).toContainText('Er is weinig tijd. Kies een kortere variant.');
    await expect(page.locator('#suPlay')).toHaveClass(/warn/);
    if (end) await page.locator('#suEnd').fill(end);
  }
  if (SHOTS) await page.screenshot({ path: SHOTS + '/docent-klaarzetten.png', fullPage: true });
  await page.locator('input[name="suVorm"][value="race"]').check(); clicks++;
  await page.locator('input[name="suMax"][value="30"]').check(); clicks++;
  await page.locator('#suGo').click(); clicks++;
  await expect(page.locator('#joinQr svg')).toBeVisible();
  expect(Date.now() - t0).toBeLessThan(60000);
  expect(clicks).toBeLessThanOrEqual(6);
  const code = (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
  await expect.poll(() => relay.exportClass(code).cls.vorm).toBe('race');
  await expect.poll(() => relay.exportClass(code).cls.maxTeams).toBe(30);
  // The choices live only in this tab's sessionStorage (no localStorage, no cookies)
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  expect(await page.evaluate(() => document.cookie)).toBe('');
  if (end) {
    await expect(page.locator('#endTimeNote')).toContainText('De les eindt om ' + end);
    await expect(page.locator('#minVal')).toHaveText('30 min');
    await page.reload(); // a reload keeps the end time
    await expect(page.locator('#endTimeNote')).toContainText('De les eindt om ' + end);
  }
  const b = await bot(relay.wsUrl, code, teamId(1));
  await page.locator('#btnStart').click();
  await expect.poll(() => relay.exportClass(code).cls.state).toBe('running');
  if (end) {
    const m = relay.exportClass(code).cls.minutes;
    expect(m === 30 || m === 29 || m === 31 ? 30 : m).toBe(30); // counted again at the start: 40 minus 8, at most 30
  }
  b.close();

  // Ik val in: a wedstrijd with the class goal and 25 minutes, one click from the lesson list
  const q = await context.newPage();
  await q.goto(relay.url + '/live/docent/?wedstrijd=1');
  await q.locator(`[data-invallen="${SLUG}"]`).click();
  await expect(q.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  const code2 = (await q.locator('#classCode span[aria-hidden]').textContent()).trim();
  const c2 = relay.exportClass(code2).cls;
  expect([c2.mode, c2.vorm, c2.minutes, c2.maxTeams]).toEqual(['wedstrijd', 'klasdoel', 25, 20]);
  await expect(q.locator('#minVal')).toHaveText('25 min');
});

test('variant choice (IF4): the variants of a lesson in the set-up, a variant without the wedstrijd flag cannot be chosen', async ({ page, relay }) => {
  // In the real catalog only Je eerste maandbudget has the flag, and it has no variant. Here the browser gets a catalog in which
  // the base lesson of the mbo variant has it (the relay is not asked: the set-up screen is the subject).
  await page.route('**/live/catalog.json', async (route) => {
    const res = await route.fetch(), cat = await res.json();
    cat.lessons.find((l) => l.slug === 'eerste-bijbaan').wedstrijd = true;
    await route.fulfill({ response: res, json: cat });
  });
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator('input[name="mode-eerste-bijbaan"][value="wedstrijd"]').check();
  await page.locator('[data-start="eerste-bijbaan"]').click();
  await expect(page.locator('#suVariant')).toBeVisible();
  await expect(page.locator('input[name="suVariant"]')).toHaveCount(2);
  await expect(page.locator('input[name="suVariant"][value="eerste-bijbaan"]')).toBeChecked();
  await expect(page.locator('input[name="suVariant"][value="eerste-bijbaan-mbo"]')).toBeDisabled();
  await expect(page.locator('#suVariant')).toContainText('Je eerste baan (mbo)');
  await expect(page.locator('#suVariant')).toContainText('kan nog niet als wedstrijd');
  expect(await axe(page, 'docent klaarzetten met variant')).toEqual([]);
});

test('board window (DO16): BroadcastChannel, reload safe, no key and no controls in it; heatmap, uitlichten with the 80 percent rule', async ({ page, context, relay }) => {
  test.setTimeout(150000);
  const code = await setup(page, relay);
  const key = await page.evaluate(() => JSON.parse(sessionStorage.getItem('e18p.docent.v1')).key);
  expect(key).toMatch(P.KEY_RE);
  const w = await boardWindow(page, context);
  // A listener in the window records every message on the channel: none may carry the key or the recovery code
  await w.evaluate(() => { window.__bc = []; const c = new BroadcastChannel('e18p-bord'); c.onmessage = (e) => window.__bc.push(JSON.stringify(e.data)); });
  await expect(w.locator('#board .pj-code')).toContainText(code);
  await expect(w.locator('#bwTitle')).toHaveText(L.title);
  expect(await w.evaluate(() => sessionStorage.length + localStorage.length)).toBe(0);
  await expect(w.locator('button')).toHaveCount(1); // only "Volledig scherm"
  await expect(w.locator('[data-vorm], [data-spot], #btnStart, #btnPause')).toHaveCount(0);

  const bots = [];
  for (let i = 1; i <= 10; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await expect(w.locator('#board .pj-lobby li')).toHaveCount(10);
  await page.locator('#btnStart').click();
  await expect(w.locator('#board #bGoalText')).toHaveText('Samen 0 van ' + P.classGoal(10, R.length) + ' kamers open');
  const t0 = Date.now();
  bots[9].events([ev(L, code, bots[9].team, 'room', { room: R[3].id })]); // another room: the heatmap below is about room 1
  await expect(w.locator('#board #bGoalText')).toHaveText('Samen 1 van ' + P.classGoal(10, R.length) + ' kamers open', { timeout: 2000 });
  expect(Date.now() - t0).toBeLessThan(2000);
  // Reload safe: the reloaded window asks for the board and gets it
  await w.reload();
  await expect(w.locator('#board #bGoalText')).toHaveText('Samen 1 van ' + P.classGoal(10, R.length) + ' kamers open');
  expect(await w.evaluate(() => sessionStorage.length)).toBe(0);
  await w.evaluate(() => { window.__bc = []; const c = new BroadcastChannel('e18p-bord'); c.onmessage = (e) => window.__bc.push(JSON.stringify(e.data)); });

  // Heatmap: 2 answers keep a question empty; 7 of 10 teams past the first question (70 percent): no options anywhere
  bots[0].events([answer(code, bots[0].team, Q0.id, 'c', 2)]);
  bots[1].events([answer(code, bots[1].team, Q0.id, 'b', 1)]);
  const row0 = page.locator('#heatWrap tbody tr').first();
  await expect(row0.locator('td').nth(0)).toHaveText('2 van 10');
  await expect(row0.locator('td').nth(1)).toHaveText('-');
  for (let i = 2; i < 7; i++) bots[i].events([answer(code, bots[i].team, Q0.id, i < 4 ? 'c' : 'b', i < 4 ? 2 : 0)]);
  await expect(row0.locator('td').nth(0)).toHaveText('7 van 10');
  await expect(row0.locator('td').nth(1)).toHaveText('40%'); // 3 of 7 right at the first try: 43, rounded to 40
  await expect(row0.locator('.heat-opts')).toHaveText('bij 80 procent voorbij');
  await expect(page.locator('#heat')).not.toContainText('De zorgpremie');
  // Uitlichten: one click, the class pauses, the board shows the question and the discussion prompt only
  await row0.locator('[data-spot]').click();
  await expect.poll(() => relay.exportClass(code).cls.timer.running).toBe(false);
  await expect(w.locator('#board .b-spot-q')).toHaveText(Q0.prompt);
  await expect(w.locator('#board .b-spot-ask')).toHaveText('Bespreek: wat zou jij kiezen, en waarom?');
  await expect(w.locator('#board .b-pause')).toBeVisible();
  const at70 = await w.locator('#board').innerText();
  for (const o of Q0.options) expect(at70).not.toContain(o[1]);
  expect(at70.toLowerCase()).not.toContain('goed antwoord');
  await expect(page.locator('#spotTxt')).toContainText('nog geen 80 procent');
  // An 8th team answers: 80 percent past. Now the share per option and the right answer, still no team name
  bots[7].events([answer(code, bots[7].team, Q0.id, 'b', 0)]);
  await expect(w.locator('#board .b-opts li')).toHaveCount(4);
  await expect(w.locator('#board .b-opts li.is-right .b-opt-t')).toContainText('De zorgpremie');
  await expect(w.locator('#board .b-opts li.is-right')).toContainText('goed antwoord');
  await expect(w.locator('#board .b-opts .b-opt-p')).toHaveText(['0%', '60%', '40%', '0%']); // b: 5 of 8, c: 3 of 8
  const board80 = await w.locator('#board').innerText();
  for (const name of P.TEAM_NAMES.slice(0, 10)) expect(board80).not.toContain(name);
  await expect(row0.locator('.heat-opts')).toContainText('C 40% (goed)');
  if (SHOTS) { await w.setViewportSize({ width: 1920, height: 1080 }); await w.screenshot({ path: SHOTS + '/bord-uitgelicht.png' }); }
  if (SHOTS) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.locator('#heat').scrollIntoViewIfNeeded();
    await page.evaluate(() => { const h = document.getElementById('running'); window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 12); });
    await page.screenshot({ path: SHOTS + '/docent-heatmap.png' });
    await page.setViewportSize({ width: 1366, height: 768 });
  }
  expect(await axe(page, 'docent heatmap met uitlichten')).toEqual([]); // the board window has a CSP: axe on it below
  // Done: the class plays again and the board shows the game
  await page.locator('#btnSpotEnd').click();
  await expect.poll(() => relay.exportClass(code).cls.timer.running).toBe(true);
  await expect(w.locator('#board #bGoalText')).toBeVisible();
  // Never the teacher key or the recovery code on the channel
  const rec = await page.evaluate(() => JSON.parse(sessionStorage.getItem('e18p.docent.v1')).recovery);
  const sent = await w.evaluate(() => window.__bc.join('\n'));
  expect(sent.length).toBeGreaterThan(0);
  expect(sent).not.toContain(key);
  expect(sent).not.toContain(rec);
  // The teacher tab reloads: the window gets the board again
  await page.reload();
  await expect(page.locator('#classCode span[aria-hidden]')).toHaveText(code);
  await expect(w.locator('#board #bGoalText')).toBeVisible();
  bots.forEach((b) => b.close());
});

test('end (DO7, DM2): the final state once, the debrief of three concepts on this device and the board, still there after Nu wissen', async ({ page, context, relay }) => {
  test.setTimeout(150000);
  const code = await setup(page, relay, { vorm: 'race' });
  const w = await boardWindow(page, context);
  const bots = [];
  for (let i = 1; i <= 6; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await page.locator('#btnStart').click();
  // Every team answers the first room; question 2 is the hardest, then 3, then 1
  const qs = R[0].questions;
  bots.forEach((b, i) => b.events([
    ev(L, code, b.team, 'answer', { room: R[0].id, q: qs[0], choice: 'c', first: i < 5, tries: i < 5 ? 1 : 2, right: true }),
    ev(L, code, b.team, 'answer', { room: R[0].id, q: qs[1], choice: 215, first: i < 1, tries: i < 1 ? 1 : 2, right: true }),
    ev(L, code, b.team, 'answer', { room: R[0].id, q: qs[2], choice: 425, first: i < 3, tries: i < 3 ? 1 : 2, right: true }),
    ev(L, code, b.team, 'room', { room: R[0].id })
  ]));
  await expect.poll(() => relay.exportClass(code).teams.filter((t) => t.roomsDone.length).length).toBe(6);
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await expect(page.locator('#deb')).toBeVisible();
  await expect(page.locator('#hDeb')).toHaveText('Nabespreking: drie begrippen');
  const items = page.locator('#debList > li');
  await expect(items).toHaveCount(3);
  await expect(items.nth(0)).toContainText('Vaste lasten samen');
  await expect(items.nth(0)).toContainText('20% in één keer goed');
  await expect(items.nth(1)).toContainText('Over na vaste lasten');
  await expect(items.nth(2)).toContainText('Vaste last');
  // Race: the podium first, then the class result; then the debrief on the board
  await expect(w.locator('#board .podium')).toBeVisible();
  await page.locator('#btnDebBoard').click();
  await expect(w.locator('#board .b-debrief .b-deb-list > li')).toHaveCount(3);
  await expect(w.locator('#board .b-deb-c').first()).toHaveText('Vaste lasten samen');
  await expect(w.locator('#board .b-deb-q').first()).toContainText('Bespreek:');
  const deb = await w.locator('#board').innerText();
  for (const name of P.TEAM_NAMES.slice(0, 6)) expect(deb).not.toContain(name);
  if (SHOTS) { await w.setViewportSize({ width: 1920, height: 1080 }); await w.screenshot({ path: SHOTS + '/bord-nabespreking.png' }); await w.setViewportSize({ width: 1024, height: 768 }); await w.screenshot({ path: SHOTS + '/bord-nabespreking-1024.png' }); }
  expect(await axe(page, 'docent nabespreking')).toEqual([]);
  // After the end a highlighted question is always open (full)
  await page.locator('#heatWrap [data-spot]').first().click();
  await expect(w.locator('#board .b-opts li.is-right')).toContainText('De zorgpremie');
  await page.locator('#btnSpotEnd').click();
  await expect(w.locator('#board .podium, #board .b-result, #board .b-debrief')).toHaveCount(1);

  // Nu wissen, with one confirmation: the relay forgets the class, this device keeps the debrief and keeps nothing stored
  await page.locator('#btnWipe').click();
  await page.locator('#dlgWipeYes').click();
  await expect.poll(() => relay.exportClass(code)).toBeNull();
  await expect(page.locator('#wipeNote')).toContainText('van de server gewist');
  await expect(page.locator('#vClass')).toBeVisible();
  await expect(items).toHaveCount(3);
  await expect(page.locator('#btnWipe')).toBeHidden();
  expect(await page.evaluate(() => sessionStorage.getItem('e18p.docent.v1'))).toBeNull();
  await expect(w.locator('#board .b-debrief .b-deb-list > li')).toHaveCount(3);
  await page.locator('#btnDebBoard').click(); // still works without a relay
  await expect(w.locator('#board .b-debrief .b-deb-list > li')).toHaveCount(3);
  // A pupil with the old code hears that the lesson no longer exists
  const p = await context.newPage();
  await p.goto(relay.url + '/live/speel/?klas=' + code);
  await expect(p.locator('#s-error')).toBeVisible();
  bots.forEach((b) => b.close());
  // A new lesson clears the debrief and the board window
  await page.locator('#btnNew').click();
  await expect(page.locator('#vPick')).toBeVisible();
  await expect(w.locator('#board .b-note')).toContainText('Wacht op het docentscherm');
});

test('few teams (DO7): under 5 teams the debrief is "Om nog even te bespreken"; team management (DO9) with a real pupil', async ({ page, context, relay }) => {
  test.setTimeout(120000);
  const code = await setup(page, relay);
  const p1 = await pupilJoin(context, relay, code);
  const s1 = await p1.evaluate(() => window.E18P_Pupil.state());
  const bots = [];
  for (let i = 1; i <= 2; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await page.locator('#btnStart').click();
  await expect(p1.locator('#bar')).toBeVisible();
  await expect(p1.locator('#bar-goal-n')).toHaveText('0 van ' + P.classGoal(3, R.length));
  // Teams beheren: take the pupil's team out, the class goal drops, the pupil sees why; back with the same score
  await page.locator('#btnManage').click();
  await expect(page.locator('#btnManage')).toHaveAttribute('aria-expanded', 'true');
  expect(await axe(page, 'docent teams beheren')).toEqual([]);
  await page.locator(`[data-weg="${s1.team}"]`).click();
  await expect(p1.locator('#o-weg')).toBeVisible();
  expect(await p1.locator('#lesson').evaluate((f) => f.inert)).toBe(true);
  await expect(p1.locator('#bar-goal-n')).toHaveText('0 van ' + P.classGoal(2, R.length));
  await expect(page.locator(`#teamGrid [data-team="${s1.team}"]`)).toContainText('uit de les');
  await page.locator(`[data-weg="${s1.team}"]`).click();
  await expect(p1.locator('#o-weg')).toBeHidden();
  await expect(p1.locator('#bar-goal-n')).toHaveText('0 van ' + P.classGoal(3, R.length));
  // Another name, only from the list
  await page.locator(`[data-hernoem="${s1.team}"]`).click();
  await expect(p1.locator('#bar-team-txt')).toHaveText(P.TEAM_NAMES[3]);
  await expect.poll(() => relay.exportClass(code).teams.find((t) => t.team === s1.team).label).toBe(P.TEAM_NAMES[3]);
  await page.locator('#btnManage').click();
  await expect(page.locator('[data-weg]')).toHaveCount(0);
  bots.forEach((b, i) => b.events([answer(code, b.team, Q0.id, 'c', i ? 2 : 1), ev(L, code, b.team, 'room', { room: R[0].id })]));
  await expect.poll(() => relay.exportClass(code).teams.filter((t) => t.roomsDone.length).length).toBe(2);
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await expect(page.locator('#hDeb')).toHaveText('Nabespreking: om nog even te bespreken');
  await expect(page.locator('#debList > li')).toHaveCount(3);
  bots.forEach((b) => b.close());
});

// axe is injected as a script: the board window's own CSP would refuse it, so these run without CSP (the CSP of the window is
// checked by the tests above, which fail on any violation).
test('board window (DO16): a made-up message from another tab of this origin is cleaned (no links, forms, buttons, pictures or event attributes) and an oversized one is ignored', async ({ page, context, relay }) => {
  test.setTimeout(90000);
  await setup(page, relay);
  const w = await boardWindow(page, context);
  await expect(w.locator('#board .pj-code')).toBeVisible();
  const other = await context.newPage();
  await other.goto(relay.url + '/live/docent/bord.html');
  await other.evaluate(() => {
    window.__fired = 0;
    const c = new BroadcastChannel('e18p-bord');
    c.postMessage({ t: 'bord', title: 'Nep', join: '', html: '<p id="fake">Nepbord</p><a href="https://example.org/x" id="fa">klik</a><button id="fb" onclick="window.__fired=1">ok</button><img id="fi" src="x" onerror="window.__fired=1"><form id="ff"><input id="fin"></form><p id="fp" onmouseover="window.__fired=1">tekst</p>' });
  });
  await expect(w.locator('#fake')).toHaveText('Nepbord');
  await expect(w.locator('#board a, #board button, #board img, #board form, #board input')).toHaveCount(0);
  expect(await w.locator('#fp').getAttribute('onmouseover')).toBeNull();
  await other.evaluate(() => { const c = new BroadcastChannel('e18p-bord'); c.postMessage({ t: 'bord', title: 'Groot', join: '', html: '<p id="big">' + 'x'.repeat(300000) + '</p>' }); });
  await other.waitForTimeout(300);
  await expect(w.locator('#big')).toHaveCount(0);
  await expect(w.locator('#fake')).toHaveCount(1);
});

test.describe('axe', () => {
  test.use({ bypassCSP: true });
  test('set-up screen, lobby with end time, board window: lobby, klasdoel (light and dark), uitgelicht, nabespreking', async ({ page, context, relay }) => {
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).check();
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#vSetup')).toBeVisible();
  const end = await clockPlus(page, 30);
  if (end) await page.locator('#suEnd').fill(end);
  expect(await axe(page, 'docent klaarzetten')).toEqual([]);
  await page.locator('#suGo').click();
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  expect(await axe(page, 'docent lobby met eindtijd')).toEqual([]);
  const code = (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
  const w = await boardWindow(page, context);
  await expect(w.locator('#board .pj-code')).toContainText(code);
  expect(await axe(w, 'bordvenster lobby')).toEqual([]);
  const b = await bot(relay.wsUrl, code, teamId(1));
  const more = []; // before the start: after it the class is locked and new teams wait (VE2)
  for (let i = 2; i <= 4; i++) more.push(await bot(relay.wsUrl, code, teamId(i)));
  await page.locator('#btnStart').click();
  await expect(w.locator('#board #bGoalText')).toBeVisible();
  expect(await axe(w, 'bordvenster klasdoel')).toEqual([]);
  await w.emulateMedia({ colorScheme: 'dark' });
  expect(await axe(w, 'bordvenster klasdoel donker')).toEqual([]);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await axe(page, 'docent heatmap donker')).toEqual([]);
  await page.emulateMedia({ colorScheme: 'light' });
  await w.emulateMedia({ colorScheme: 'light' });
  [b].concat(more).forEach((x, i) => x.events([answer(code, x.team, Q0.id, i % 2 ? 'b' : 'c', i % 2 ? 0 : 2), ev(L, code, x.team, 'room', { room: R[0].id })]));
  await expect(page.locator('#heatWrap tbody tr').first().locator('td').nth(0)).toHaveText('4 van 4');
  await page.locator('#heatWrap [data-spot]').first().click();
  await expect(w.locator('#board .b-opts li')).toHaveCount(4);
  expect(await axe(w, 'bordvenster uitgelicht')).toEqual([]);
  await page.locator('#btnSpotEnd').click();
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await page.locator('#btnDebBoard').click();
  await expect(w.locator('#board .b-debrief')).toBeVisible();
  expect(await axe(w, 'bordvenster nabespreking')).toEqual([]);
  await w.emulateMedia({ colorScheme: 'dark' });
  expect(await axe(w, 'bordvenster nabespreking donker')).toEqual([]);
  [b].concat(more).forEach((x) => x.close());
  });
});
