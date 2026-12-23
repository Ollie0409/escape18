// Since Route 18 v1.2 (pilotafwijking 4) this spec runs on the reserve address route-18-v11/: Route 18 v1.1 as it was on main (d244070), with the
// same version in the events (route-18-v1.1-20261218-3151163), the same product (escape18-route-18) and noindex. A teacher can fall back to it in
// class, and it lets a school play v1.1 and v1.2 side by side. Not linked from any page and not in the sitemap. The spec itself is unchanged apart
// from the address, so it proves the reserve still behaves as v1.1 did.
// Route 18 v1.1 "nauwkeurigheid telt" (Olivier, 18 Dec 2026; docs/pilot-afwijkingen.md, afwijking 2). Five changes, only in Route 18:
// B1 a star per question right first time (no hint) in the HUD and a rank on accuracy, B2 "Kijk hier" only after "Toon waar het staat" (logged
// as hint), B3 first 10 seconds of reading after a wrong answer, B9 a guide time of 4 minutes per room on the board, B10 the rank card when the
// lock opens, then "Naar de eindcheck". What is measured stays byte for byte as in v1.0 (main 2b0b5e6): the start and end check, the room
// questions and their answer ids, the lock code 4379 and the shape of the events.
import { test, expect, SITE, teacherStart, lessonData, playLesson, answerQ, findQ, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const FROZEN = JSON.parse(fs.readFileSync(new URL('../lib/route-18-v1.0-frozen.json', import.meta.url), 'utf8'));
const rawBlob = html => html.match(/window\.E18_LESSON=(.*);\n/)[1];
const cut = (raw, a, b) => raw.slice(raw.indexOf(a) + a.length, raw.indexOf(b));
const sha256 = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const qParts = L => L.rooms.map(R => ({ id: R.id, digit: R.digit, questions: R.questions.map(Q => ({ id: Q.id, type: Q.type, prompt: Q.prompt, options: Q.options, correct: Q.correct })) }));
const PAGE = () => fs.readFileSync(path.join(REPO, 'route-18-v11', 'index.html'), 'utf8');
const SRC = () => JSON.parse(fs.readFileSync(path.join(REPO, 'tools', 'lesfabriek', 'src', 'lesdata', 'route-18-v11.json'), 'utf8'));
const readOk = p => p.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]'), null, { timeout: 15000 });
const qOf = async (p, L) => findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent()).Q;
// The suite shortens the waits in a context init script (fixtures.mjs). The order of context and page init scripts is not defined, so a test
// that needs another value pins it with a property that ignores the fixture's assignment.
const pin = (p, name, value) => p.addInitScript(([n, v]) => { Object.defineProperty(window, n, { configurable: true, get: () => v, set: () => {} }); }, [name, value]);
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const settled = p => p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => null)))); // the card's entrance is over
async function axe(p) { // needs bypassCSP (only in the describe block at the end), like a11y.spec.mjs
  await p.addScriptTag({ content: AXE });
  return p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
    .violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
}

// ---------- what is measured: byte for byte as v1.0 ----------
test('v1.1 keeps the start and end check, the room questions, the answer ids and the lock code of v1.0 byte for byte', () => {
  const html = PAGE(), raw = rawBlob(html), L = JSON.parse(raw), src = SRC();
  // the check as it stands in the page: the same bytes as in v1.0 (C1 to C4, XA, B1 to B4, XB: text, options, keys and order)
  expect(cut(raw, '"check":', ',"rooms":')).toBe(FROZEN.checkRaw);
  expect(sha256(cut(raw, '"check":', ',"rooms":'))).toBe(FROZEN.checkRawSha256);
  expect(sha256(cut(raw, '"rooms":', ',"debrief":')), 'the whole rooms part (questions, answer ids, texts, digits)').toBe(FROZEN.roomsRawSha256);
  for (const X of [L, src]) {
    expect(JSON.stringify(X.check)).toBe(JSON.stringify(FROZEN.check));
    expect(X.check.A.map(q => q.id)).toEqual(['C1', 'C2', 'C3', 'C4', 'XA']);
    expect(X.check.B.map(q => q.id)).toEqual(['B1', 'B2', 'B3', 'B4', 'XB']);
    expect(JSON.stringify(qParts(X))).toBe(JSON.stringify(FROZEN.rooms));
    expect(X.rooms.map(R => R.digit).join('')).toBe('4379');
  }
  expect(L.lessonVersion).toBe('1.1');
  // and against main itself, when the git history is here
  let main = null;
  try { main = execFileSync('git', ['-C', REPO, 'show', FROZEN.source.commit + ':route-18/index.html'], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { /* shallow clone */ }
  if (main) {
    const mraw = rawBlob(main), M = JSON.parse(mraw);
    expect(M.lessonVersion).toBe('1.0');
    expect(cut(raw, '"check":', ',"rooms":')).toBe(cut(mraw, '"check":', ',"rooms":'));
    expect(cut(raw, '"rooms":', ',"debrief":')).toBe(cut(mraw, '"rooms":', ',"debrief":'));
    expect(JSON.stringify(qParts(L))).toBe(JSON.stringify(qParts(M)));
  } else test.info().annotations.push({ type: 'note', description: 'no git history of main here: compared with the frozen copy of main only' });
  // the paper retrospective still matches (the check of Route 18 is the source of tools/terugblik-route-18.html)
  expect(fs.readFileSync(path.join(REPO, 'tools', 'terugblik-route-18.html'), 'utf8')).toContain('Je wilt Geneeskunde studeren. Daar is een numerus fixus.');
});

test('v1.1: version route-18-v1.1-<date>-<sha>; the shared engine of the other lessons is unchanged', async ({ page }) => {
  await page.goto(SITE() + 'route-18-v11/');
  expect(await page.evaluate(() => window.E18_BUILD.version)).toBe('route-18-v1.1-20261218-3151163'); // exactly the version of the January v1.1 events
  const LF = path.join(REPO, 'tools', 'lesfabriek', 'src'), man = JSON.parse(fs.readFileSync(path.join(LF, 'pages.json'), 'utf8'));
  expect(man['route-18-v11'].engine).toBe('route-18-v11.html.tpl');
  expect(man['route-18-v11'].build).toBe(await page.evaluate(() => window.E18_BUILD.version));
  const shared = crypto.createHash('sha1').update(fs.readFileSync(path.join(LF, 'engine', 'belasting-terug.html.tpl'), 'utf8'), 'utf8').digest('hex');
  const others = Object.entries(man).filter(([, v]) => v.engine === 'belasting-terug.html.tpl');
  // Verzekerd v1.2 (concept-afwijking 8) moved to the zaken engine route-18.html.tpl; its v1.1 stays on this engine at the reserve address verzekerd-v11/
  expect(others.map(([k]) => k).sort()).toEqual(['belasting-terug', 'je-eerste-stem', 'rekening-blijft-liggen', 'studiefinanciering-mbo', 'verzekerd-v11']);
  for (const [k, v] of others) expect(v.engine_sha1, k + ' keeps its engine (and so its version)').toBe(shared);
  // vl-klaar-voor-18 (hidden Flemish demo 1.2, 19 Dec 2026) has its own copy of route-18.html.tpl (vl_tpl.py) and its own lesson data with accuracy;
  // vl-verzekerd (second Flemish demo, 20 Dec 2026) uses the same copy and has its own lesson data with accuracy
  const V12COPY = ['vl-klaar-voor-18.html.tpl', 'vl-klaar-voor-18.json', 'vl-verzekerd.json', 'vl-studentenjob.json']; // third Flemish demo: 23 Dec 2026
  for (const f of fs.readdirSync(path.join(LF, 'engine')).filter(f => !['route-18.html.tpl', 'route-18-v11.html.tpl', 'route-18-cycli.html.tpl'].concat(V12COPY).includes(f))) expect(fs.readFileSync(path.join(LF, 'engine', f), 'utf8'), f).not.toContain('accRankKicker');
  for (const f of fs.readdirSync(path.join(LF, 'lesdata')).filter(f => !['route-18.json', 'route-18-v11.json', 'route-18-cycli.json', 'verzekerd.json'].concat(V12COPY).includes(f))) { // verzekerd.json: v1.2 on the zaken engine
    const d = JSON.parse(fs.readFileSync(path.join(LF, 'lesdata', f), 'utf8'));
    expect(d.accuracy, f).toBeUndefined(); expect(d.guideMin, f).toBeUndefined();
  }
  // start screen: the rules say what v1.1 does
  await expect(page.locator('.esc-rules li')).toHaveText(['Speel met z\'n tweeën op één scherm. Overleg bij elke vraag.',
    'Heb je een vraag in één keer goed? Dan krijg je een ster. Meer sterren is een hogere rang: brons, zilver of goud.',
    'Fout? Lees eerst 10 seconden de regel. Daarna kies je opnieuw.', 'Vast? Neem een hint. Een hint kost wel de ster. Snelheid telt niet mee: je docent let op de tijd.',
    'Elke kamer geeft een cijfer. Schrijf het op. Met alle cijfers open je het slot.']);
});

// ---------- B1 and B2, with the events ----------
test('B1 and B2: a star per question right first time; one wrong answer shows no "Kijk hier" until Toon waar het staat, which is logged as hint', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'route-18-v11');
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'q' });
  const stars = p.locator('#hudstars');
  await expect(stars).toContainText('★ 0 van 0');
  await expect(stars.locator('.sr')).toHaveText('Sterren: 0 van 0 vragen in één keer goed.');
  await expect(p.locator('.esc-slots')).not.toContainText('★');
  // question 1 right first time: a star
  const q1 = await qOf(p, L);
  await expect(p.locator('.esc-hintcost')).toHaveText('Een hint kost de ster van deze vraag.');
  await answerQ(p, q1, false);
  await expect(p.locator('#stargot')).toContainText('Een ster erbij!');
  await expect(stars).toContainText('★ 1 van 1');
  await p.locator('[data-act="next-q"]').click();
  // question 2 wrong once: no mark yet, the button says it counts as a hint
  const q2 = await qOf(p, L);
  await answerQ(p, q2, true);
  await expect(p.locator('#nudge')).toBeVisible();
  await expect(p.locator('.esc-hintcost')).toHaveCount(0);
  await expect(p.locator('.ln.point')).toHaveCount(0);
  const id = await p.locator('[data-act="show-line"]').getAttribute('data-id');
  await expect(p.locator('#' + id)).toHaveClass(/(^| )pt( |$)/);
  await expect(p.locator('.esc-spotrow small')).toHaveText('Dit telt als hint.');
  await p.locator('[data-act="show-line"]').click();
  await expect(p.locator('#' + id)).toHaveClass(/(^| )point( |$)/);
  expect(await p.locator('#' + id).evaluate(el => getComputedStyle(el, '::before').content)).toBe('"Kijk hier"');
  await expect(p.locator('#' + id)).toBeFocused();
  await expect(p.locator('.esc-spotrow small')).toHaveCount(0);
  await readOk(p);
  await answerQ(p, q2, false);
  await expect(p.locator('#stargot')).toHaveCount(0);
  await expect(stars).toContainText('★ 1 van 2');
  await p.locator('[data-act="next-q"]').click();
  // question 3 wrong once without the button: not a hint
  const q3 = await qOf(p, L);
  await answerQ(p, q3, true);
  await readOk(p);
  await answerQ(p, q3, false);
  await p.locator('[data-act="next-q"]').click();
  await playLesson(p, L, {});
  await waitQueueEmpty(p);
  const ans = mock.backend.events().filter(e => e.cls === t.code && e.type === 'answer');
  expect(ans).toHaveLength(12);
  const by = Object.fromEntries(ans.map(e => [e.data.q, e.data]));
  expect(by[q1.id]).toMatchObject({ first: true, tries: 1, hint: false, right: true });
  expect(by[q2.id]).toMatchObject({ first: false, tries: 2, hint: true, right: true });
  expect(by[q3.id]).toMatchObject({ first: false, tries: 2, hint: false, right: true });
  // the shape of the events: only the fields and types of v1.0
  for (const e of ans) {
    expect(Object.keys(e.data).sort()).toEqual(['choice', 'first', 'hint', 'q', 'right', 'room', 'sec', 'tries']);
    for (const k of ['first', 'hint', 'right']) expect(typeof e.data[k], k).toBe('boolean');
    for (const k of ['tries', 'sec']) expect(typeof e.data[k], k).toBe('number');
  }
  expect(new Set(mock.backend.events().filter(e => e.cls === t.code).map(e => e.type))).toEqual(new Set(['teacher_start', 'start', 'check', 'answer', 'room', 'lock', 'end']));
  // end screen: 10 of 12 right first time is zilver; the rank card, never the lock code
  await expect(p.locator('#rankcard #rankname')).toContainText('Zilver');
  await expect(p.locator('#rankcard #rankline')).toHaveText('10 van 12 in één keer goed');
  await expect(p.locator('.esc-lockbig')).toHaveCount(0);
  await expect(p.locator('#statfirst')).toHaveText('10/12');
});

test('B2: after two wrong answers the flow of v1.0 stays (Toon waar het staat, 8 seconds, then the answer) and is not counted as a hint', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'route-18-v11');
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'q' });
  const q = await qOf(p, L);
  await answerQ(p, q, true);
  await readOk(p);
  await answerQ(p, q, true);
  await expect(p.locator('#reveal')).toBeDisabled();
  await expect(p.locator('#reveal')).toHaveText('Tik eerst op Toon waar het staat.');
  await expect(p.locator('.ln.point').first()).toBeVisible(); // as in v1.0: the spot is marked after the second wrong answer
  await p.locator('[data-act="show-line"]').click();
  await expect(p.locator('#reveal')).toBeEnabled();
  await p.locator('#reveal').click();
  await expect(p.locator('#fb h2')).toHaveText('Het goede antwoord');
  await expect(p.locator('#hudstars')).toContainText('★ 0 van 1');
  await waitQueueEmpty(p);
  const a = mock.backend.events().find(e => e.cls === t.code && e.type === 'answer' && e.data.q === q.id);
  expect(a.data).toMatchObject({ first: false, tries: 2, hint: false, right: false });
  // the engine still has the 8-second gate
  expect(PAGE()).toContain(": 8000;\n  let gateT = 0;");
});

// ---------- B3 ----------
test('B3: after a wrong answer the pair first reads (status line, aria-live, no blinking); the answers open after the read time', async ({ page }) => {
  await pin(page, 'E18_READ_MS', 6000);
  await page.goto(SITE() + 'route-18-v11/');
  const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'q' });
  const q = await qOf(page, L); // De routekaart, question 1 (choose more than one)
  await answerQ(page, q, true);
  const nudge = page.locator('#nudge'), st = page.locator('#readwait');
  await expect(nudge).toHaveAttribute('data-read', 'wait');
  await expect(nudge).toBeFocused();
  await expect(st).toHaveText('Lees eerst de regel.');
  await expect(st).toHaveAttribute('role', 'status');
  await expect(st).toHaveAttribute('aria-live', 'polite');
  await expect(page.locator('[data-act="tog"][aria-disabled="true"]')).toHaveCount(q.options.length);
  await expect(page.locator('[data-act="multi-ok"]')).toBeDisabled();
  expect(await page.evaluate(() => [...document.querySelectorAll('#app *')].filter(e => getComputedStyle(e).animationIterationCount === 'infinite').length), 'nothing blinks').toBe(0);
  const before = await page.locator('[data-act="tog"][aria-pressed="true"]').count();
  await page.locator('[data-act="tog"]').last().click({ force: true }); // force: Playwright itself would wait for aria-disabled to go
  await expect(page.locator('[data-act="tog"][aria-pressed="true"]'), 'a tap during the read time changes nothing').toHaveCount(before);
  await expect(nudge, 'still reading after that tap').toHaveAttribute('data-read', 'wait');
  await expect(nudge).toHaveAttribute('data-read', 'ok', { timeout: 10000 });
  await expect(st).toHaveText('Kies nu opnieuw.');
  await expect(page.locator('.esc-readbar')).toHaveCount(0);
  await expect(page.locator('#app [aria-disabled="true"]')).toHaveCount(0);
  await expect(page.locator('[data-act="multi-ok"]')).toBeEnabled();
  await answerQ(page, q, false);
  await expect(page.locator('#fb h2')).toHaveText('Goed, nu wel!');
});

test('B3: the read time is 10 seconds by default and keeps the bar still with prefers-reduced-motion', async ({ page }) => {
  await pin(page, 'E18_READ_MS', undefined); // the engine's own 10 seconds
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(SITE() + 'route-18-v11/');
  const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'q' });
  const q = await qOf(page, L);
  await answerQ(page, q, true);
  await expect(page.locator('.esc-readbar')).toBeHidden();
  await page.waitForTimeout(2500);
  await expect(page.locator('#nudge')).toHaveAttribute('data-read', 'wait');
  // a reload keeps the read time (the moment of the wrong answer is in the saved run)
  page.on('dialog', d => d.accept());
  await page.reload();
  await page.locator('#resumego').click();
  await expect(page.locator('#nudge')).toHaveAttribute('data-read', 'wait');
});

// ---------- B9 ----------
test('B9: the board shows a guide time of 4 minutes per room; the class timer stays 24 minutes', async ({ page }) => {
  await page.clock.install();
  await teacherStart(page, 'route-18-v11');
  await page.locator('#tproj').click();
  await expect(page.locator('#tclock')).toHaveText('24:00');
  await expect(page.locator('.p-rooms li .p-ru')).toHaveText(['klaar bij 20:00', 'klaar bij 16:00', 'klaar bij 12:00', 'klaar bij 08:00', 'klaar bij 00:00']);
  await expect(page.locator('.p-rooms li.p-after')).toContainText('Eindcheck, daarna Snel klaar?');
  await expect(page.locator('.p-note')).toContainText('Richttijd: 4 minuten per kamer.');
  await expect(page.locator('.p-rules')).toContainText('Fout? Eerst 10 seconden lezen, dan opnieuw kiezen.');
  await page.locator('[data-act="t-run"]').click();
  await page.clock.fastForward('05:00');
  await expect(page.locator('.p-rooms li').nth(1)).toHaveClass(/now/);
  await page.clock.fastForward('12:00');
  await expect(page.locator('.p-rooms li.p-after')).toHaveClass(/now/);
  await expect(page.locator('.p-rooms li.past')).toHaveCount(4);
  // with the 30-minute timer the guide time per room is still 4 minutes
  await page.keyboard.press('Escape');
  await page.locator('[data-act="t-reset"]').click();
  await page.locator('[data-act="t-dur"][data-v="30"]').click();
  await page.locator('#tproj').click();
  await expect(page.locator('.p-rooms li .p-ru')).toHaveText(['klaar bij 26:00', 'klaar bij 22:00', 'klaar bij 18:00', 'klaar bij 14:00', 'klaar bij 00:00']);
});

test('B9 is Route 18 only: another lesson on the same engine keeps its board', async ({ page }) => {
  await teacherStart(page, 'verzekerd-v11'); // Verzekerd v1.1, still on belasting-terug.html.tpl (verzekerd/ itself is v1.2 on the zaken engine since concept-afwijking 8)
  await page.locator('#tproj').click();
  await expect(page.locator('.p-rooms li.p-after')).toHaveCount(0);
  await expect(page.locator('.p-note')).not.toContainText('4 minuten per kamer');
  await expect(page.locator('.p-rules')).toContainText('Fout? Je krijgt een tip en je mag het nog een keer proberen.');
});

// ---------- B10 ----------
for (const motion of ['no-preference', 'reduce']) {
  test(`B10: the lock opens with the rank card first, then Naar de eindcheck (motion ${motion})`, async ({ page, context }) => {
    const t = await teacherStart(page, 'route-18-v11');
    const p = await context.newPage();
    await p.emulateMedia({ reducedMotion: motion });
    await pin(p, 'E18_OPEN_MS', 1500);
    await p.goto(t.link);
    const L = await lessonData(p);
    await playLesson(p, L, { stopAt: 'open' });
    const card = p.locator('#rankcard');
    await expect(card).toBeVisible();
    await expect(p.locator('#opennext')).toBeHidden();
    await expect(p.locator('#openh')).toBeFocused();
    const text = await card.textContent();
    expect(text).toContain('Route 18');
    expect(text).toContain('Goud');
    expect(text).toContain('12 van 12 in één keer goed');
    expect(text).toContain('Goud vanaf 11 sterren, zilver vanaf 9, anders brons.');
    expect(text, 'never the lock code on the card').not.toContain('4379');
    expect(text, 'never the class code on the card').not.toContain(t.code);
    await expect(p.locator('.esc-lockbig')).toHaveCount(0);
    await expect(p.locator('#app')).not.toContainText('4379');
    await expect(p.locator('#rankcard a, #rankcard button')).toHaveCount(0); // no share button, no links
    expect(await card.evaluate(e => getComputedStyle(e).animationName)).toBe(motion === 'reduce' ? 'none' : 'e18cardin');
    if (motion === 'reduce') expect(await p.evaluate(() => [...document.querySelectorAll('#rankcard, #rankcard *')].filter(e => getComputedStyle(e).animationName !== 'none').length)).toBe(0);
    await expect(p.locator('#opennext')).toBeVisible({ timeout: 5000 });
    await expect(p.locator('#opennext')).toHaveText('Naar de eindcheck');
    await p.locator('#opennext').click();
    await expect(p.locator('form[data-form="check"]')).toBeVisible();
    await playLesson(p, L, {});
    await expect(p.locator('#rankcard #rankname')).toContainText('Goud');
    await expect(p.locator('#rankcard')).not.toHaveClass(/anim/);
  });
}

test('B1: a pair that takes a hint at every question has no stars and gets brons; the Probleem? text on the teacher screen says what v1.1 does', async ({ page, context }) => {
  const t = await teacherStart(page, 'route-18-v11');
  await page.locator('[data-act="goto-prob"]').click();
  await page.locator('details[data-pb="stuck"] summary').click();
  await expect(page.locator('details[data-pb="stuck"]')).toContainText('Toon waar het staat wijst de plek aan en telt als hint.');
  await expect(page.locator('details[data-pb="stuck"]')).toContainText('Na 8 seconden kan het het goede antwoord zien');
  await expect(page.locator('#tchanges')).toContainText('1.1');
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  await playLesson(p, L, { hints: true, stopAt: 'open' });
  await expect(p.locator('#rankcard #rankname')).toContainText('Brons');
  await expect(p.locator('#rankcard #rankline')).toHaveText('0 van 12 in één keer goed');
});

// ---------- axe: no violations at all on the new screens ----------
test.describe('axe on the v1.1 screens', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected, as in a11y.spec.mjs; the CSP is checked in the tests above
  for (const scheme of ['light', 'dark']) {
    test(`axe (${scheme}): start, stars in the HUD, the read time, the spot after the tap, the open lock with the rank card, the end screen`, async ({ context }) => {
      const a = await context.newPage();
      await a.emulateMedia({ colorScheme: scheme });
      await pin(a, 'E18_READ_MS', 60000); // the read time stays on while axe runs
      await a.goto(SITE() + 'route-18-v11/');
      expect(await axe(a), 'start screen').toEqual([]);
      const L = await lessonData(a);
      await playLesson(a, L, { stopAt: 'q' });
      expect(await axe(a), 'question with stars').toEqual([]);
      await answerQ(a, await qOf(a, L), true);
      await expect(a.locator('#nudge')).toHaveAttribute('data-read', 'wait');
      expect(await axe(a), 'read time').toEqual([]);
      await a.locator('[data-act="show-line"]').click();
      expect(await axe(a), 'spot after the tap').toEqual([]);
      const b = await context.newPage();
      await b.emulateMedia({ colorScheme: scheme });
      await pin(b, 'E18_OPEN_MS', 60000); // the rank card stays without the button while axe runs
      await b.goto(SITE() + 'route-18-v11/');
      await playLesson(b, L, { stopAt: 'open' });
      await settled(b);
      expect(await axe(b), 'open lock, rank card').toEqual([]);
      await b.evaluate(() => { document.getElementById('opennext').hidden = false; });
      expect(await axe(b), 'open lock, rank card and button').toEqual([]);
      await b.locator('#opennext').click();
      await playLesson(b, L, {});
      expect(await axe(b), 'end screen with the rank card').toEqual([]);
    });
  }
});

// ---------- fx (18 Dec 2026): the game feel of v1.1. What is measured and the events stay as above; these tests cover the scene ----------
const scene = p => p.locator('#r18scene');
const running = p => p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
test('fx: the open lock plays a scene (wheels, card, stars that count), never shows the code as text, then the button takes the focus and the rank is announced', async ({ page }) => {
  await pin(page, 'E18_OPEN_MS', undefined); // the engine's own wait: as long as the scene
  await page.goto(SITE() + 'route-18-v11/');
  const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'open' });
  await expect(scene(page)).toHaveClass(/(^| )play( |$)/);
  await expect(page.locator('.r18-lock')).toBeVisible();
  await expect(page.locator('.r18-dial b')).toHaveCount(4);
  for (const w of await page.locator('.r18-dial b').allTextContents()) { expect(w, 'a wheel rolls shapes, never digits').not.toMatch(/\d/); expect(w).toContain('★'); }
  await expect(page.locator('#app')).not.toContainText('4379');
  await expect(page.locator('#rankcard')).toHaveClass(/anim/);
  await expect(page.locator('#rankcard .r18-medal svg')).toHaveCount(1);
  await expect(page.locator('#rankcard .esc-rank-stars .on')).toHaveCount(12);
  await expect(page.locator('#opennext')).toBeHidden();
  expect(await running(page), 'the scene is moving').toBeGreaterThan(5);
  // Frame by frame through the finale (controlekamer, 18 Dec 2026): the code is never on the screen, not as text, not as SVG text, not on the lock.
  for (let i = 0; i < 12; i++) {
    const f = await page.evaluate(() => ({ app: document.getElementById('app').textContent, lock: (document.querySelector('.r18-lock') || {}).textContent || '',
      svgText: [...document.querySelectorAll('#app svg text, #app svg tspan')].map(e => e.textContent).join('') }));
    expect(f.app, `frame ${i}: no lock code in the page`).not.toContain('4379');
    expect(f.lock, `frame ${i}: no digit on the lock`).not.toMatch(/\d/);
    expect(f.svgText, `frame ${i}: no SVG text`).toBe('');
    await page.waitForTimeout(300);
  }
  await expect(page.locator('#opennext')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#opennext')).toBeFocused();
  await expect(page.locator('.r18-lock, .r18-fx')).toHaveCount(0); // gone after the scene: the end state has no code at all
  await expect(page.locator('#app')).not.toContainText('4379');
  expect(await page.locator('.r18-cnt').evaluate(e => e.style.getPropertyValue('--n')), 'the count reached the stars').toBe('12');
  await expect(page.locator('#rankline')).toHaveText('12 van 12 in één keer goed');
  await expect(page.locator('#rankann')).toHaveText('Jullie rang is goud, met 12 van 12 vragen in één keer goed.');
  await expect(page.locator('#rankann')).toHaveAttribute('role', 'status');
  await page.waitForTimeout(500);
  expect(await running(page), 'nothing keeps moving').toBe(0);
  expect(await page.evaluate(() => [...document.querySelectorAll('#app *')].filter(e => getComputedStyle(e).animationIterationCount === 'infinite').length)).toBe(0);
  await page.locator('#opennext').click();
  await expect(page.locator('form[data-form="check"]')).toBeVisible();
});

for (const how of ['tap', 'key']) {
  test(`fx: a ${how === 'tap' ? 'tap on the screen' : 'press on Enter'} skips the scene to its end state, with the button in focus`, async ({ page }) => {
    await pin(page, 'E18_OPEN_MS', undefined);
    await page.goto(SITE() + 'route-18-v11/');
    const L = await lessonData(page);
    await playLesson(page, L, { stopAt: 'open' });
    await expect(scene(page)).toHaveClass(/(^| )play( |$)/);
    const t0 = Date.now();
    if (how === 'tap') await page.mouse.click(40, 400); else await page.keyboard.press('Enter');
    await expect(scene(page)).toHaveClass(/(^| )done( |$)/);
    await expect(page.locator('#opennext')).toBeVisible();
    await expect(page.locator('#opennext')).toBeFocused();
    expect(Date.now() - t0, 'at once, not after the scene').toBeLessThan(2500);
    await expect(page.locator('.r18-lock, .r18-fx')).toHaveCount(0);
    await expect(page.locator('#rankcard')).not.toHaveClass(/anim/);
    await expect(page.locator('#rankline')).toHaveText('12 van 12 in één keer goed');
    await expect(page.locator('#rankline .r18-n')).toBeVisible();
    expect(await page.evaluate(() => [...document.querySelectorAll('#r18scene, #r18scene *')].filter(e => getComputedStyle(e).animationName !== 'none').length)).toBe(0);
    await expect(page.locator('#app')).not.toContainText('4379');
    await page.locator('#opennext').click();
    await expect(page.locator('form[data-form="check"]')).toBeVisible();
  });
}

test('fx on a phone of 360 x 640: after the finale the button has room above the bottom edge', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await pin(page, 'E18_OPEN_MS', undefined);
  await page.goto(SITE() + 'route-18-v11/');
  const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'open' });
  await expect(page.locator('#opennext')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#opennext')).toBeFocused();
  await page.waitForTimeout(600);
  const gap = await page.locator('#opennext').evaluate(e => innerHeight - e.getBoundingClientRect().bottom);
  expect(gap, 'the button does not sit on the bottom edge').toBeGreaterThanOrEqual(16);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll').toBe(true);
});
test('fx: with prefers-reduced-motion the open lock shows its end state at once: no lock, no burst, nothing moves; the button comes and takes the focus', async ({ page }) => {
  await pin(page, 'E18_OPEN_MS', undefined); // the engine's own wait with reduced motion: 1.5 s
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(SITE() + 'route-18-v11/');
  const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'open' });
  await expect(scene(page)).toHaveClass(/(^| )done( |$)/);
  await expect(page.locator('.r18-lock, .r18-fx')).toHaveCount(0);
  await expect(page.locator('#rankcard')).toBeVisible();
  await expect(page.locator('#rankcard')).not.toHaveClass(/anim/);
  expect(await running(page)).toBe(0);
  expect(await page.evaluate(() => [...document.querySelectorAll('#app *')].filter(e => getComputedStyle(e).animationName !== 'none').length)).toBe(0);
  await expect(page.locator('#opennext')).toBeVisible({ timeout: 5000 });
  await expect(page.locator('#opennext')).toBeFocused();
  await expect(page.locator('#rankann')).toHaveText('Jullie rang is goud, met 12 van 12 vragen in één keer goed.');
});

test('fx in the escape: a star flies to the counter, a wrong answer shakes (at most 300 ms, no red flash), the read ring counts the seconds, right after a wrong answer gets a calm check', async ({ page }) => {
  await pin(page, 'E18_READ_MS', 3000);
  await page.goto(SITE() + 'route-18-v11/');
  const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'q' });
  await answerQ(page, await qOf(page, L), false);
  await expect(page.locator('#stargot .r18-st svg')).toHaveCount(1);
  await expect(page.locator('.r18-fly')).toHaveCount(1); // the star on its way (outside #app)
  await expect(page.locator('.r18-fly')).toHaveCount(0, { timeout: 3000 });
  await expect(page.locator('#hudstars .r18-hn')).toHaveText('1 van 1');
  await expect(page.locator('#hudstars')).toContainText('★ 1 van 1');
  await page.locator('[data-act="next-q"]').click();
  const q2 = await qOf(page, L);
  await answerQ(page, q2, true);
  const shook = await page.evaluate(() => document.getAnimations().map(a => a.effect && a.effect.getTiming().duration).filter(d => typeof d === 'number' && d <= 300));
  expect(shook.length, 'a short shake').toBeGreaterThan(0);
  await expect(page.locator('#readsec')).toHaveText(/^[1-3]$/);
  await expect(page.locator('.r18-ring .esc-readbar i')).toHaveCount(2);
  await readOk(page);
  await expect(page.locator('.r18-read')).toHaveClass(/ok/);
  await expect(page.locator('#readsec')).toHaveCount(0);
  await answerQ(page, q2, false);
  await expect(page.locator('#fb h2')).toHaveText('Goed, nu wel!');
  await expect(page.locator('#fb h2 .r18-ok')).toHaveCount(1);
  await expect(page.locator('#stargot')).toHaveCount(0);
  await expect(page.locator('.r18-fly')).toHaveCount(0);
  await expect(page.locator('#hudstars .r18-hn')).toHaveText('1 van 2');
});

test('fx with prefers-reduced-motion in the escape: no flying star and no shake; the counter has the new number at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(SITE() + 'route-18-v11/');
  const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'q' });
  await answerQ(page, await qOf(page, L), false);
  await expect(page.locator('#stargot')).toBeVisible();
  await expect(page.locator('.r18-fly')).toHaveCount(0);
  await expect(page.locator('#hudstars .r18-hn')).toHaveText('1 van 1');
  await page.locator('[data-act="next-q"]').click();
  await answerQ(page, await qOf(page, L), true);
  expect(await running(page)).toBe(0);
});

test('fx on a phone below 480 px: the counter never docks at the top; the star flies to the bar only when the bar is in view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(SITE() + 'route-18-v11/');
  const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'q' });
  await answerQ(page, await qOf(page, L), false);
  await expect(page.locator('#stargot')).toBeVisible();
  const barOut = await page.locator('#hudstars').evaluate(e => { const b = e.getBoundingClientRect(); return b.bottom < 6 || b.top > innerHeight; });
  for (const ms of [100, 400, 800]) { await page.waitForTimeout(ms); await expect(page.locator('.r18-mini')).toHaveCount(0); }
  if (barOut) await expect(page.locator('.r18-fly')).toHaveCount(0);
  await expect(page.locator('#hudstars .r18-hn')).toHaveText('1 van 1');
});

// ---------- the reserve address itself ----------
test('reserve v1.1: noindex, not linked, not in the sitemap, same product and version in the events as v1.1 on main', async ({ page, context, mock }) => {
  const html = fs.readFileSync(path.join(REPO, 'route-18-v11', 'index.html'), 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  expect(html).not.toContain('rel="canonical"');
  expect(fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8')).not.toContain('route-18-v11');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => ['.git', 'node_modules', 'tests', 'tools', 'route-18-v11'].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : /\.html$/.test(e.name) ? [path.join(d, e.name)] : []);
  for (const f of walk(REPO)) expect(fs.readFileSync(f, 'utf8'), path.relative(REPO, f)).not.toMatch(/href="[^"]*route-18-v11/); // no link anywhere (klasrapport only reads it for v1.0 and v1.1 classes)
  expect(JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8')).lessons.map(l => l.slug)).not.toContain('route-18-v11');
  // the lesson data is v1.1 byte for byte (the same data sha as on main d244070)
  const man = JSON.parse(fs.readFileSync(path.join(REPO, 'tools', 'lesfabriek', 'src', 'pages.json'), 'utf8'));
  expect(man['route-18-v11'].data_sha1).toBe('71ef9c3a5d5a92fcc14d690fbc80ada0bc22d081');
  // a pair on the reserve sends the same product and version as a v1.1 pair on main
  const t = await teacherStart(page, 'route-18-v11');
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.slug).toBe('route-18');
  await playLesson(p, L, { feedback: true });
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.cls === t.code);
  expect(ev.length).toBeGreaterThan(10);
  for (const e of ev) { expect(e.product).toBe('escape18-route-18'); expect(e.version).toBe('route-18-v1.1-20261218-3151163'); }
});
