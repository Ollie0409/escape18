// The race to the exit and the pilot trial (decision Olivier, 19 December 2026), against the real relay (relay/dev-server.mjs in
// this process, the class object hibernating between all events) with bot teams and real pupil pages.
// Checks: a bot simulation of 15 teams in the race (one lane per team in name order, the runner moves with every completed
// question, a short hop with a star for a right answer and a calm sway with a circle arrow for a wrong one, never a place or
// points in a lane, the top 3 hidden and shown with one click, readable at 1920x1080, reduced motion, axe), the tap question
// after the lesson (own screen, the board shows only how many answered, the teacher only the class count from 5 answers), and
// the pilot trial for Route 18 (opt-in, key, the lesson's own class code with the pilot research data as on the pilot site,
// the lesson stays for the end check). Screenshots of the board go to docs/wedstrijdmodus/ with E18_SHOTS=<folder>.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { test as base, expect } from '../lib/fixtures.mjs';
import { startRelay, bot, teamId, ev, P } from '../lib/relay-bots.mjs';

const CAT = JSON.parse(fs.readFileSync(new URL('../../../live/catalog.json', import.meta.url), 'utf8'));
const SLUG = 'maandbudget';
const L = CAT.lessons.find((l) => l.slug === SLUG);
const R = L.rooms;
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const SHOTS = process.env.E18_SHOTS;
const PILOT = 'pilotsleutel-voor-de-e2e-test', R18 = CAT.lessons.find((l) => l.slug === 'route-18');
const byName = (a, b) => a.localeCompare(b, 'nl', { sensitivity: 'base', numeric: true });

const test = base.extend({
  relayOpts: [{}, { option: true }],
  relay: async ({ relayOpts }, use) => {
    const S = await startRelay(relayOpts);
    await use(S);
    await S.close();
  }
});

async function shot(page, name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, name), fullPage: false });
}
async function axe(page, label, viaProtocol) {
  // The pupil page forbids inline scripts (CSP script-src 'self'): there axe goes in through the debugging protocol.
  if (viaProtocol) await page.evaluate(AXE); else await page.addScriptTag({ content: AXE });
  const v = await page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
    return res.violations.map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length, where: x.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
  });
  test.info().annotations.push({ type: 'axe ' + label, description: v.length ? v.map((x) => `${x.impact} ${x.id} x${x.n}: ${x.where.join(' | ')}`).join('; ') : 'no violations' });
  return v.filter((x) => x.impact === 'serious' || x.impact === 'critical');
}
async function raceClass(page, relay) {
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#vSetup')).toBeVisible();
  await page.locator('input[name="suVorm"][value="banen"]').check();
  await page.locator('#suGo').click();
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  return (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
}
// One completed question for a bot: right in one go (30), or wrong twice and then shown (0 points).
const answer = (code, b, room, q, right) => b.events([ev(L, code, b.team, 'answer', right ? { room, q, first: true, tries: 1, right: true } : { room, q, first: false, tries: 3, right: false })]);

test('bot simulation, 15 teams in the race: lanes in name order, the runners move, an animation for right and a calm other one for wrong; top 3 hideable; end with the tap question', async ({ page, relay }) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  const code = await raceClass(page, relay);
  const bots = [];
  for (let i = 0; i < 15; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await expect(page.locator('#lobbyTeams li')).toHaveCount(15);
  await page.locator('#btnStart').click();
  await page.locator('#btnProjector').click();
  await expect(page.locator('#pjView [data-vorm="banen"]')).toHaveAttribute('aria-pressed', 'true');
  const lanes = page.locator('#board .r-lane');
  await expect(lanes).toHaveCount(15);
  // Name order, never a score order; every team once; no place numbers or points in a lane
  const names = await page.locator('#board .r-lane .r-name').allTextContents();
  expect(names).toEqual(bots.map((b) => b.welcome.label).sort(byName));
  const laneText = (await page.locator('#board .r-lanes').innerText());
  expect(laneText).not.toMatch(/\b\d+e\b|punten|zorgscore/);
  await expect(page.locator('#board .b-rule')).toContainText('dichter bij de uitgang');
  // Readable from the back: 15 teams in two columns, names at least 24 px at 1920x1080
  await expect(page.locator('#board .r-lanes')).toHaveClass(/r-c2/);
  // (scaled to the real window height: Firefox may keep a smaller window than asked)
  const [fs_, vh] = await page.locator('#board .r-name').first().evaluate((el) => [parseFloat(getComputedStyle(el).fontSize), window.innerHeight]);
  expect(fs_).toBeGreaterThanOrEqual(24 * Math.min(1, vh / 1080) - 0.5);
  await shot(page, 'bord-race-start.png');

  // Round 1: every team completes the first question of room 1; teams 0, 3, 6, 9, 12 get it wrong (0 points)
  const R0 = R[0], q0 = R0.questions[0];
  const wrong = new Set([0, 3, 6, 9, 12]);
  const pos = async (team) => page.locator(`#board .r-lane[data-team="${team}"] .r-track`).evaluate((el) => parseFloat(el.style.getPropertyValue('--p')));
  const before = await pos(bots[1].team);
  bots.forEach((b, i) => answer(code, b, R0.id, q0, !wrong.has(i)));
  await expect(page.locator('#board .r-lane.fx-goed')).toHaveCount(10, { timeout: 4000 });
  await expect(page.locator('#board .r-lane.fx-fout')).toHaveCount(5);
  // one look at the board while the animations run: which lanes say fout, and which animation the runners play
  const look = await page.locator('#board .r-lanes').evaluate((ol) => ({
    fout: [...ol.querySelectorAll('.r-lane.fx-fout')].map((e) => e.getAttribute('data-team')).sort(),
    goedAnim: [...ol.querySelectorAll('.r-lane.fx-goed .r-tok')].map((e) => getComputedStyle(e).animationName),
    foutAnim: [...ol.querySelectorAll('.r-lane.fx-fout .r-tok')].map((e) => getComputedStyle(e).animationName),
    goedSym: [...ol.querySelectorAll('.r-lane.fx-goed .r-fx')].map((e) => e.textContent),
    foutSym: [...ol.querySelectorAll('.r-lane.fx-fout .r-fx')].map((e) => e.textContent),
    foutColour: [...ol.querySelectorAll('.r-lane.fx-fout .r-fx')].map((e) => getComputedStyle(e).color)
  }));
  expect(look.fout).toEqual([...wrong].map((i) => bots[i].team).sort());
  for (const a of look.goedAnim) expect(a).toMatch(/^r-hop-[ab]$/);
  for (const a of look.foutAnim) expect(a).toMatch(/^r-sway-[ab]$/);
  // a symbol with every animation (not colour or movement alone), never red
  expect(new Set(look.goedSym)).toEqual(new Set(['\u2605']));
  expect(new Set(look.foutSym)).toEqual(new Set(['\u21bb']));
  for (const c of look.foutColour) expect(c).not.toMatch(/rgb\((2[0-5][0-9]|1[5-9][0-9]), ([0-9]|[1-9][0-9]), ([0-9]|[1-9][0-9])\)/);
  await page.waitForTimeout(200); // the stars are at their largest about half a second after the answer
  await shot(page, 'bord-race-animatie.png');
  expect(await pos(bots[1].team)).toBeGreaterThan(before); // every completed question moves the runner a step
  // The lane element stays (moved in place, not rebuilt), so the next answer of the same team starts the animation again
  const lane1 = await page.locator(`#board .r-lane[data-team="${bots[1].team}"]`).elementHandle();
  await expect(page.locator('#board .r-lane.fx-goed')).toHaveCount(0, { timeout: 5000 }); // the animation ends
  answer(code, bots[1], R0.id, R0.questions[1], true);
  await expect(page.locator(`#board .r-lane[data-team="${bots[1].team}"]`)).toHaveClass(/fx-goed/, { timeout: 4000 });
  expect(await lane1.evaluate((el) => el.isConnected && el.classList.contains('fx-goed'))).toBe(true);

  // Rooms: teams move on; one team escapes (end event); the class goal on top counts with them
  for (let i = 0; i < 15; i++) if (i % 2 === 0) bots[i].events([ev(L, code, bots[i].team, 'room', { room: R0.id })]);
  for (const r of R) bots[14].events([ev(L, code, bots[14].team, 'room', { room: r.id })]);
  bots[14].events([ev(L, code, bots[14].team, 'end', {})]);
  await expect(page.locator(`#board .r-lane[data-team="${bots[14].team}"]`)).toHaveClass(/is-out/, { timeout: 4000 });
  expect(await pos(bots[14].team)).toBe(1);
  await expect(page.locator(`#board .r-lane[data-team="${bots[2].team}"] .r-count`)).toHaveText('1/' + R.length);
  await expect(page.locator(`#board .r-lane[data-team="${bots[14].team}"] .sr`)).toHaveText(': ' + R.length + ' van ' + R.length + ' kamers, ontsnapt');

  // A few more answers so the top 3 fills, then the top 3 hidden and shown with one click
  for (let i = 0; i < 15; i += 2) answer(code, bots[i], R[1].id, R[1].questions[0], i % 4 === 0);
  await expect(page.locator('#board .b-top .b-top-list > li').first()).toBeVisible({ timeout: 5000 });
  await expect(page.locator('#pjTop')).toBeVisible();
  expect(await axe(page, 'race board with top 3')).toEqual([]);
  await page.locator('#pjTop').click();
  await expect(page.locator('#board .b-top')).toHaveCount(0);
  await expect(page.locator('#pjTop')).toHaveAttribute('aria-pressed', 'true');
  await expect(lanes).toHaveCount(15);
  await shot(page, 'bord-race-zonder-top3.png');
  await page.locator('#pjTop').click();
  await expect(page.locator('#board .b-top')).toHaveCount(1);
  await shot(page, 'bord-race-top3.png');

  // Reduced motion: no movement at all, the symbol stays visible while the answer is fresh
  await page.emulateMedia({ reducedMotion: 'reduce' });
  answer(code, bots[5], R[0].id, R[0].questions[2], false);
  const fl = page.locator(`#board .r-lane[data-team="${bots[5].team}"]`);
  // one look while the lane shows its answer: no animation, no transition, the symbol fully visible
  await expect.poll(() => fl.evaluate((li) => li.classList.contains('fx-fout') && [getComputedStyle(li.querySelector('.r-tok')).animationName,
    getComputedStyle(li.querySelector('.r-fx')).opacity, getComputedStyle(li.querySelector('.r-runner')).transitionDuration.split(',')[0]].join('|')), { timeout: 4000 })
    .toMatch(/^none\|1\|0s$/);
  await shot(page, 'bord-race-minder-beweging.png');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // The teacher screen itself never lists teams by score (BO2 on the teacher screen stays)
  await page.keyboard.press('Escape');
  await expect(page.locator('#projector')).toBeHidden();
  // End: podium (the top 3 was on), then the class result with the tap question; only the number of answers on the board
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board .b-podium')).toBeVisible();
  await page.locator('#pjSkip').click();
  await expect(page.locator('#board .b-end-title')).toHaveText('Einde van de race');
  await expect(page.locator('#board .b-mening-q')).toHaveText('Maakte de race de les leuker?');
  await expect(page.locator('#board .b-mening-n')).toHaveText('0 van 15 teams hebben gekozen.');
  await expect(page.locator('#board .b-result')).toContainText('1 van de 15 teams kwam bij de uitgang.');
  for (let i = 0; i < 4; i++) bots[i].send({ t: 'mening', v: i < 3 ? 'ja' : 'nee' });
  await expect(page.locator('#board .b-mening-n')).toHaveText('4 van 15 teams hebben gekozen.', { timeout: 4000 });
  await page.keyboard.press('Escape');
  await expect(page.locator('#meningText')).toHaveText('4 van 15 teams hebben geantwoord. De telling komt vanaf 5 antwoorden.');
  bots[4].send({ t: 'mening', v: 'beetje' });
  await expect(page.locator('#meningText')).toHaveText('5 van 15 teams hebben geantwoord. Ja: 3. Een beetje: 1. Nee: 1.', { timeout: 4000 });
  // never which team chose what (no team name next to an answer on the teacher screen)
  expect(await page.locator('body').innerText()).not.toMatch(new RegExp('(' + bots.slice(0, 5).map((b) => b.welcome.label.replace(/[.*+?^${}()|[\]\\']/g, '.')).join('|') + ')\\W{0,3}(ja|nee|een beetje)\\b', 'i'));
  await page.locator('#btnProjector').click();
  await expect(page.locator('#board .b-mening-n')).toHaveText('5 van 15 teams hebben gekozen.');
  expect(await axe(page, 'race end with the tap question')).toEqual([]);
  await shot(page, 'bord-race-einde.png');
  // The relay holds the answers per team only until the wipe; never on the teacher's team states
  expect(relay.exportClass(code).teams.filter((t) => t.lk).length).toBe(5);
  bots.forEach((b) => b.close());
});

test('board window: the race moves in place over the BroadcastChannel (no rebuild), with the same lanes as the teacher tab', async ({ page, context, relay }) => {
  test.setTimeout(90000);
  const code = await raceClass(page, relay);
  const bots = [];
  for (let i = 0; i < 6; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await page.locator('#btnStart').click();
  const [w] = await Promise.all([context.waitForEvent('page'), page.locator('#btnBoardWin').click()]);
  await w.waitForLoadState('domcontentloaded');
  await expect(w.locator('#board .r-lane')).toHaveCount(6, { timeout: 8000 });
  const h = await w.locator(`#board .r-lane[data-team="${bots[2].team}"]`).elementHandle();
  answer(code, bots[2], R[0].id, R[0].questions[0], true);
  await expect(w.locator(`#board .r-lane[data-team="${bots[2].team}"]`)).toHaveClass(/fx-goed/, { timeout: 5000 });
  expect(await h.evaluate((el) => el.isConnected)).toBe(true);
  bots.forEach((b) => b.close());
});

test('a real pupil: the tap question at the end on the own screen (three buttons, thanks), the end screen stays closed in a normal class', async ({ page, context, relay }) => {
  test.setTimeout(90000);
  const code = await raceClass(page, relay);
  const p = await context.newPage();
  await p.goto(relay.url + '/live/speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  await page.locator('#btnStart').click();
  await expect(p.locator('#lesson')).toHaveAttribute('src', /\/maandbudget\/index\.html\?klas=[A-Z2-9]{5}&tijd=\d+$/); // never r=1 here
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  const box = p.locator('#end-mening');
  await expect(box).toBeVisible();
  await expect(box.locator('.mening-q')).toHaveText('Maakte de race de les leuker?');
  await expect(box.locator('[data-mening]')).toHaveText(['Ja', 'Een beetje', 'Nee']);
  await expect(p.locator('#btn-end-close')).toBeHidden(); // LE4: a normal class ends here
  await box.locator('[data-mening="beetje"]').click();
  await expect(box.locator('.mening-note')).toHaveText('Bedankt. Jullie antwoord telt mee in de telling van de klas.');
  await expect(box.locator('[data-mening="beetje"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#meningText')).toHaveText('1 van 1 team heeft geantwoord. De telling komt vanaf 5 antwoorden.');
  expect(await axe(p, 'pupil end screen with the tap question', true)).toEqual([]);
  // nothing of it on the device (LE4 wipe after the end)
  await expect.poll(() => p.evaluate(() => Object.keys(sessionStorage).filter((k) => /^e18p\./.test(k)).length), { timeout: 8000 }).toBe(0);
});

test.describe('pilot trial (Route 18, opt-in, key)', () => {
  test.use({ relayOpts: { pilot: { PILOT_SLEUTEL: PILOT } } });

  test('opt-in, key and the lesson code: the lesson sends its pilot data as on the pilot site, the race runs, the lesson stays for the end check', async ({ page, context, relay, mock }) => {
    test.setTimeout(150000);
    // The lesson's own teacher page (pilot site) started class KLSAB with Delen: Ja: the research backend knows the code.
    const seed = [{ type: 'teacher_start', product: 'escape18-route-18', version: 'test', class: 'KLSAB', session: 'Teacher001', eid: 'zzzzzzz1', data: { variant: 'basis', rooms: R18.rooms.length, lang: 'nl' } }];
    expect(mock.backend.post(JSON.stringify(seed)).ok).toBe(true);

    await page.goto(relay.url + '/live/docent/?wedstrijd=1');
    const card = page.locator('article', { has: page.locator('[data-start="route-18"]') });
    await expect(card.locator('.badge.sun')).toHaveText('Proef in de pilot');
    await expect(card.locator('[data-invallen]')).toHaveCount(0); // never through "Ik val in"
    await card.locator('[data-start="route-18"]').click();
    await expect(page.locator('#suPilot')).toBeVisible();
    await expect(page.locator('input[name="suVorm"][value="banen"]')).toBeChecked();
    await expect(page.locator('#suProefLabel')).toHaveText('Sleutel voor de proef');
    await page.locator('#suGo').click();
    await expect(page.locator('#suErr')).toContainText('doet aan de proef met de race');
    await page.locator('#suPilotOk').check();
    await page.locator('#suGo').click();
    await expect(page.locator('#suErr')).toContainText('pilotonderzoek');
    await page.locator('input[name="suOnderzoek"][value="ja"]').check();
    await expect(page.locator('#suLesCodeWrap')).toBeVisible();
    await page.locator('#suGo').click();
    await expect(page.locator('#suErr')).toContainText('klascode van 5 tekens');
    await page.locator('#suLesCode').fill('kls ab');
    await page.locator('#suGo').click();
    await expect(page.locator('#suErr')).toContainText('sleutel voor de proef');
    expect(await axe(page, 'set-up with the pilot trial')).toEqual([]);
    await page.locator('#suProef').fill('fout-fout-fout-fout');
    await page.locator('#suGo').click();
    await expect(page.locator('#suErr')).toContainText('De sleutel voor de proef ontbreekt of klopt niet', { timeout: 10000 });
    await page.locator('#suPilotOk').check();
    await page.locator('input[name="suOnderzoek"][value="ja"]').check();
    await page.locator('#suLesCode').fill('KLSAB');
    await page.locator('#suProef').fill(PILOT);
    await page.locator('#suGo').click();
    await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
    const code = (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
    expect(['proef', 'onderzoek', 'oefen', 'lesCode'].map((k) => relay.exportClass(code).cls[k])).toEqual([true, true, Date.now() < Date.parse('2027-02-25T23:00:00Z'), 'KLSAB']); // a pilot key class is not counted before 26 February 2027
    await expect.poll(() => relay.exportClass(code).cls.vorm).toBe('banen'); // the race is preselected for the trial

    const p = await context.newPage();
    await p.goto(relay.url + '/live/speel/?klas=' + code);
    await expect(p.locator('#wait-team')).toBeVisible();
    await page.locator('#btnStart').click();
    // The lesson gets the lesson's own class code and r=1: it sends its research data exactly as on the pilot site
    await expect(p.locator('#lesson')).toHaveAttribute('src', /\/route-18\/index\.html\?klas=KLSAB&tijd=\d+&r=1$/);
    const lf = p.frameLocator('#lesson');
    await expect(lf.locator('.esc-go').first()).toBeVisible({ timeout: 20000 });
    await lf.locator('.esc-go').first().click();
    await expect(lf.locator('form[data-form="check"]')).toBeVisible();
    await lf.locator('form[data-form="check"]').evaluate((f) => f.querySelectorAll('fieldset.card').forEach((fs) => fs.querySelector('input[type=radio]').click()));
    await lf.locator('form[data-form="check"] button[type="submit"]').click();
    // Research: the start check reaches the (mocked) pilot backend under KLSAB, as in every pilot lesson
    await expect.poll(() => mock.backend.events().filter((e) => e.cls === 'KLSAB' && e.type === 'check').length, { timeout: 20000 }).toBe(1);
    expect(mock.backend.events().filter((e) => e.cls === 'KLSAB').map((e) => e.type)).toEqual(expect.arrayContaining(['teacher_start', 'start', 'check']));
    // The race: the relay counts the lesson's start under KLSAB (the team is in room 1)
    await expect.poll(() => relay.exportClass(code).teams[0].room, { timeout: 10000 }).toBe(R18.rooms[0].id);

    // End of the race: the lesson stays (no unload), the end screen can be closed, with the way to the end check
    await page.locator('#btnEnd').click();
    await page.locator('#dlgEndYes').click();
    await expect(p.locator('#h-end')).toHaveText('De race is voorbij');
    await expect(p.locator('#end-proef')).toBeVisible();
    await expect(p.locator('#end-mening')).toBeVisible();
    await p.locator('#end-mening [data-mening="ja"]').click();
    await expect(p.locator('#end-mening .mening-note')).toHaveText('Bedankt. Jullie antwoord telt mee in de telling van de klas.');
    await p.waitForTimeout(4000); // past the LE4 wipe of 3 s
    await expect(p.locator('#lesson')).toHaveAttribute('src', /\/route-18\/index\.html/);
    await p.locator('#btn-end-close').click();
    await expect(p.locator('#o-end')).toBeHidden();
    await expect(lf.locator('body')).toBeVisible();
    // the shell's own keys are gone, the lesson keeps what it keeps on the pilot site
    expect(await p.evaluate(() => Object.keys(sessionStorage).filter((k) => /^e18p\./.test(k) && k !== 'e18p.fwd'))).toEqual([]);
  });

  test('without the pilot data: no lesson code needed, the lesson gets the live code and never r=1; without a key or opt-in no class', async ({ page, context, relay }) => {
    test.setTimeout(90000);
    // straight to the relay without a key: refused
    const r = await page.request.post(relay.url + '/api/klas', { headers: { 'Content-Type': 'application/json', Origin: relay.url }, data: { lesson: 'verzekerd' } });
    expect(r.status()).toBe(403);
    await page.goto(relay.url + '/live/docent/?wedstrijd=1');
    await page.locator('[data-start="verzekerd"]').click();
    await page.locator('#suPilotOk').check();
    await page.locator('input[name="suOnderzoek"][value="nee"]').check();
    await expect(page.locator('#suLesCodeWrap')).toBeHidden();
    await page.locator('#suProef').fill(PILOT);
    await page.locator('#suGo').click();
    await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
    const code = (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
    expect(['proef', 'onderzoek', 'lesCode'].map((k) => relay.exportClass(code).cls[k])).toEqual([true, false, undefined]);
    const p = await context.newPage();
    await p.goto(relay.url + '/live/speel/?klas=' + code);
    await expect(p.locator('#wait-team')).toBeVisible();
    await page.locator('#btnStart').click();
    await expect(p.locator('#lesson')).toHaveAttribute('src', new RegExp('/verzekerd/index\\.html\\?klas=' + code.slice(0, 5) + '&tijd=\\d+$'));
  });

  test('without ?wedstrijd=1 the pilot lessons show no race at all', async ({ page, relay }) => {
    await page.goto(relay.url + '/live/docent/');
    await expect(page.locator('[data-start="route-18"]')).toHaveCount(0);
    await expect(page.locator('.badge.sun', { hasText: 'Proef in de pilot' })).toHaveCount(0);
  });
});
