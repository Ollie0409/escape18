// Route 18 v1.2 "Het kantoor van de decaan" (pilotafwijking 4, controlekamer 18 Dec 2026). Four cases with puzzles in four forms (sort, spot,
// choice or chat answer, two sentences), a prologue, a note with a digit per case, bonus puzzles for pairs ahead of the guide time and the cabinet
// (archiefkast) whose code follows the planner: 4379. What is measured stays byte for byte as v1.0 and v1.1: the start and end check (sha256 below),
// the shape of every event, tools/e18_analyse.py and the lock code 4379. New case and puzzle ids, so per-question tables of the versions never mix.
// No room text takes over a check formulation of 5 or more words (tools/lesfabriek/checkoverlap.py).
// Since Route 18 v1.3 (concept-afwijking 12, 20 Dec 2026) this spec tests v1.2 where it now lives: the reserve address route-18-v12/ (frozen
// template route-18-v12.html.tpl and data route-18-v12.json, the same version in the events). route18-v13.spec.mjs tests route-18/ itself.
import { test, expect, SITE, teacherStart, lessonData, playLesson, answerQ, findQ, waitQueueEmpty, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const FROZEN = JSON.parse(fs.readFileSync(new URL('../lib/route-18-v1.0-frozen.json', import.meta.url), 'utf8'));
const CHECK_SHA = '5b093514d1279705edb8d351f62da4661bc8968024bee3692c4503e5a440dcf8';
const rawBlob = html => html.match(/window\.E18_LESSON=(.*);\n/)[1];
const cut = (raw, a, b) => raw.slice(raw.indexOf(a) + a.length, raw.indexOf(b));
const sha256 = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const LF = path.join(REPO, 'tools', 'lesfabriek');
const DIR = 'route-18-v12', TPL12 = 'route-18-v12.html.tpl';
const PAGE = () => fs.readFileSync(path.join(REPO, DIR, 'index.html'), 'utf8');
const SRC = () => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'route-18-v12.json'), 'utf8'));
const SRC13 = () => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'route-18.json'), 'utf8'));
const tpl = f => fs.readFileSync(path.join(LF, 'src', 'engine', f), 'utf8');
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
const readOk = p => p.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]'), null, { timeout: 15000 });
const qOf = async (p, L) => findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent()).Q;
const pin = (p, name, value) => p.addInitScript(([n, v]) => { Object.defineProperty(window, n, { configurable: true, get: () => v, set: () => {} }); }, [name, value]);
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
async function axe(p) {
  await p.addScriptTag({ content: AXE });
  return p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
    .violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
}
// Weet je nog? (ronde leren en belang, W9): tap the right answer (or a wrong one) of the question on screen.
async function recallTap(p, L, right = true) {
  const q = norm(await p.locator('#rcq').textContent()), R = L.rooms.find(x => x.recall && norm(x.recall.q) === q);
  await p.locator(`[data-act="recall"][data-v="${right ? R.recall.correct : R.recall.options.find(o => o[0] !== R.recall.correct)[0]}"]`).click();
}
// Play until the given puzzle (id) is on screen, everything right first time.
async function toPuzzle(p, L, id, opts = {}) {
  for (let i = 0; i < 80; i++) {
    if (await p.locator('#qp').count() && !(await p.locator('[data-act="next-q"]').count())) { const Q = await qOf(p, L); if (Q.id === id) return Q; await answerQ(p, Q, false); continue; }
    if (await p.locator('[data-act="next-q"]').count()) { await p.locator('[data-act="next-q"]').click(); continue; }
    if (await p.locator('#progo').count()) { await p.locator('#progo').click(); continue; }
    if (await p.locator('[data-act="recall"]').count()) { await recallTap(p, L); continue; } // Weet je nog? (W9)
    if (await p.locator('[data-act="go-q"]').count()) { await p.locator('[data-act="go-q"]').click(); continue; }
    if (await p.locator('[data-act="bonus-go"]').count()) { await p.locator(opts.bonus ? '[data-act="bonus-go"]' : '[data-act="bonus-skip"]').click(); continue; }
    if (await p.locator('[data-act="next-room"]').count()) { await p.locator('[data-act="next-room"]').click(); continue; }
    await playLesson(p, L, { maxSteps: 1 }).catch(() => {});
  }
  throw new Error('puzzle not reached: ' + id);
}

// ---------- what is measured: byte for byte ----------
test('v1.2 keeps the start and end check byte for byte, lock code 4379 and the version format; new case and puzzle ids', () => {
  const html = PAGE(), raw = rawBlob(html), L = JSON.parse(raw), src = SRC();
  expect(cut(raw, '"check":', ',"rooms":')).toBe(FROZEN.checkRaw);
  expect(sha256(cut(raw, '"check":', ',"rooms":'))).toBe(CHECK_SHA);
  for (const X of [L, src]) {
    expect(JSON.stringify(X.check)).toBe(JSON.stringify(FROZEN.check));
    expect(lockCodeOf(X)).toBe('4379');
    expect(X.lessonVersion).toBe('1.2');
    expect(X.rooms.map(R => R.id)).toEqual(['z1-kiezen', 'z2-beginnen', 'z3-aanmelden', 'z4-kijken']);
    const ids = X.rooms.flatMap(R => R.questions.map(Q => Q.id));
    const old = FROZEN.rooms.flatMap(R => [R.id, ...R.questions.map(Q => Q.id)]);
    for (const id of [...X.rooms.map(R => R.id), ...ids]) { expect(old, id).not.toContain(id); expect(id).toMatch(/^[a-z0-9][a-z0-9_-]{0,39}$/); }
    expect(new Set(ids).size).toBe(ids.length);
    // 8 standard puzzles, 4 bonus puzzles (one per case)
    expect(X.rooms.map(R => R.questions.filter(Q => !Q.bonus).length)).toEqual([2, 2, 2, 2]);
    expect(X.rooms.map(R => R.questions.filter(Q => Q.bonus).length)).toEqual([1, 1, 1, 1]);
  }
  let main = null;
  try { main = execFileSync('git', ['-C', REPO, 'show', FROZEN.source.commit + ':route-18/index.html'], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { /* shallow clone */ }
  if (main) expect(cut(raw, '"check":', ',"rooms":')).toBe(cut(rawBlob(main), '"check":', ',"rooms":'));
  expect(fs.readFileSync(path.join(REPO, 'tools', 'terugblik-route-18.html'), 'utf8')).toContain('Je wilt Geneeskunde studeren. Daar is een numerus fixus.');
});

test('v1.2: version route-18-v1.2-<date>-<sha>; the shared engine, the other lessons and the event whitelist are unchanged', async ({ page }) => {
  await page.goto(SITE() + DIR + '/');
  const v = await page.evaluate(() => window.E18_BUILD.version);
  expect(v).toMatch(/^route-18-v1\.2-20261225-[0-9a-f]{7}$/);
  const man = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'));
  expect(man['route-18-v12'].build).toBe(v);
  const shared = crypto.createHash('sha1').update(tpl('belasting-terug.html.tpl'), 'utf8').digest('hex');
  for (const [k, e] of Object.entries(man).filter(([, e]) => e.engine === 'belasting-terug.html.tpl')) expect(e.engine_sha1, k).toBe(shared);
  // the whitelist of event types and fields is the same text as in v1.1 (the reserve template) and in the shared engine
  const types = s => s.slice(s.indexOf('  const TYPES = {'), s.indexOf('  function clean('));
  expect(types(tpl(TPL12))).toBe(types(tpl('route-18-v11.html.tpl')));
  expect(types(tpl(TPL12))).toBe(types(tpl('belasting-terug.html.tpl')));
  // the lesson blob stays on one line, followed by a newline (the regex of tools/e18_analyse.py)
  expect(PAGE()).toMatch(/window\.E18_LESSON=\{.*\};\n/);
  expect(fs.readFileSync(path.join(REPO, 'tools', 'e18_analyse.py'), 'utf8')).toContain('E18_LESSON');
});

test('no lesson on the test: no room text takes over a check formulation of 5 or more words (checkoverlap.py, per check question)', () => {
  const out = execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', 'route-18-v12.json')], { encoding: 'utf8' });
  for (const id of ['C1', 'C2', 'C3', 'C4', 'XA', 'B1', 'B2', 'B3', 'B4', 'XB']) expect(out, id).toMatch(new RegExp('^' + id + '( \\(c\\))? +5 +0 +0 +OK$', 'm'));
  expect(out).toContain('checkoverlap: OK');
  // and the script does find overlap: v1.1 (the reserve) took over formulations of C1, C2, C3, C4, B3 and B4
  let v11 = '';
  try { execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', 'route-18-v11.json')], { encoding: 'utf8' }); } catch (e) { v11 = String(e.stdout); }
  expect(v11).toMatch(/^C1 +5 +[1-9]/m);
  expect(v11).toMatch(/^B4 +5 +\d+ +[1-9]/m);
});

test('v1.2 plays through: right first time, wrong first, wrong twice with hints; every event passes the whitelist', async ({ page, context, mock }) => {
  const t = await teacherStart(page, DIR);
  const plays = [{}, { wrongFirst: true, bonus: true }, { wrongTwice: true, hints: true, lockWrong: 1 }];
  for (const o of plays) {
    const p = await context.newPage();
    await p.goto(t.link);
    const L = await lessonData(p);
    const seen = await playLesson(p, L, Object.assign({ feedback: true }, o));
    expect(seen).toContain('pro');
    expect(seen.at(-1)).toBe('win');
    await waitQueueEmpty(p);
    await p.close();
  }
  const ev = mock.backend.events().filter(e => e.cls === t.code);
  expect(new Set(ev.map(e => e.type))).toEqual(new Set(['teacher_start', 'start', 'check', 'answer', 'room', 'lock', 'end', 'pupil_feedback']));
  for (const e of ev) { expect(e.product).toBe('escape18-route-18'); expect(e.version).toMatch(/^route-18-v1\.2-/); }
  const rooms = ev.filter(e => e.type === 'room');
  for (const e of rooms) { expect(Object.keys(e.data).sort()).toEqual(['room', 'sec']); }
  const ans = ev.filter(e => e.type === 'answer');
  for (const e of ans) {
    expect(Object.keys(e.data).sort()).toEqual(['choice', 'first', 'hint', 'q', 'right', 'room', 'sec', 'tries']);
    const c = e.data.choice;
    expect(typeof c === 'string' || typeof c === 'number' || (Array.isArray(c) && c.length <= 20 && c.every(x => /^[a-z0-9][a-z0-9_-]{0,39}$/i.test(x)))).toBe(true);
  }
  const sortIds = ans.filter(e => e.data.q === 'z1a-inbox').map(e => e.data.choice);
  expect(sortIds[0]).toEqual(['i1-ja', 'i2-ja', 'i3-om', 'i4-ja', 'i5-ja', 'i6-om']);
});

// ---------- the forms: sort, spot, choice and chat ----------
// Date.now with a skew the test can move (the bonus offer compares the time since the prologue with guideAt); timers are untouched.
const SKEW = () => { const n = Date.now.bind(Date); window.__skew = 0; Date.now = () => n() + window.__skew; };
async function pupil(page, context, opts = {}) {
  const t = await teacherStart(page, DIR);
  const p = await context.newPage();
  if (opts.skew) await p.addInitScript(SKEW);
  if (opts.motion) await p.emulateMedia({ reducedMotion: opts.motion });
  if (opts.vp) await p.setViewportSize(opts.vp);
  await p.goto(t.link + (opts.query || ''));
  return { t, p, L: await lessonData(p) };
}

test('sort: right first time gives a star; wrong shows "x van n goed", the consequence and the read time, the choices stay; twice wrong shows every item', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context);
  let Q = await toPuzzle(p, L, 'z1a-inbox');
  await expect(p.locator('#qtask')).toHaveText('Jouw opdracht:' + Q.task);
  await expect(p.locator('.v12-sort fieldset')).toHaveCount(6);
  await expect(p.locator('.v12-sort input[type="radio"]')).toHaveCount(12);
  // Controleer before every item has a bucket: a clear message, no answer
  await p.locator('input[data-sort="i1"][value="ja"]').check();
  await p.locator('[data-act="sort-ok"]').click();
  await expect(p.locator('#sorterr')).toHaveText('Kies eerst voor elke regel een vak.');
  // wrong once: tally, consequence, read time; the radios stay checked and are locked while reading
  await answerQ(p, Q, true);
  await expect(p.locator('#nudge .v12-tally')).toHaveText('5 van 6 goed.');
  await expect(p.locator('#nudge .v12-cons')).toHaveText('Gevolg: ' + Q.consequence);
  await expect(p.locator('#nudge')).toContainText(Q.retry);
  await expect(p.locator('input[data-sort="i1"][value="om"]')).toBeChecked();
  await readOk(p);
  await expect(p.locator('input[data-sort="i1"][value="ja"]')).toBeEnabled();
  // wrong again: the gate, then every item with its result
  await answerQ(p, Q, true);
  await expect(p.locator('#reveal')).toBeVisible();
  if (await p.locator('[data-act="show-line"]').count()) await p.locator('[data-act="show-line"]').click();
  await expect(p.locator('#reveal')).toBeEnabled({ timeout: 5000 });
  await p.locator('#reveal').click();
  await expect(p.locator('#fb .v12-resl li')).toHaveCount(6);
  await expect(p.locator('#fb .v12-resl li.no')).toHaveCount(1);
  await expect(p.locator('#fb .v12-resl li.no')).toContainText('Ravi: Fysiotherapie');
  await expect(p.locator('#fb .v12-resl li.no')).toContainText('Hoort bij: Juiste diploma');
  await expect(p.locator('#hudstars .r18-hn')).toHaveText('0');
  // the next one right first time: a star
  await p.locator('[data-act="next-q"]').click();
  Q = await qOf(p, L);
  await answerQ(p, Q, false);
  await expect(p.locator('#stargot')).toContainText('Een ster erbij!');
  await expect(p.locator('#hudstars .r18-hn')).toHaveText('1');
  await expect(p.locator('#hudstars .sr')).toHaveText('Sterren: 1. Goud vanaf 6 sterren. Starttijd van de eindbaas: 65 seconden.'); // 60 + 5 x 1 star
  await waitQueueEmpty(p);
  const a = mock.backend.events().filter(e => e.cls === t.code && e.type === 'answer');
  expect(a[0].data).toMatchObject({ room: 'z1-kiezen', q: 'z1a-inbox', choice: ['i1-om', 'i2-ja', 'i3-om', 'i4-ja', 'i5-ja', 'i6-om'], first: false, tries: 2, right: false });
  expect(a[1].data).toMatchObject({ q: 'z1b-route', choice: 'b', first: true, tries: 1, hint: false, right: true });
});

test('spot: the number of errors is always in view; wrong shows found and extra taps; a hint costs the star; the chat answer brings the after messages', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context);
  let Q = await toPuzzle(p, L, 'z3b-lijst');
  await expect(p.locator('#qtask')).toContainText('In Lina\'s lijst staan 2 fouten.');
  await expect(p.locator('#spotn')).toHaveText('0 aangetikt, er zijn 2 fouten.');
  const lines = p.locator('.v12-spot [data-act="spot"]');
  await expect(lines).toHaveCount(5);
  for (let i = 0; i < 5; i++) await expect(lines.nth(i)).toHaveAttribute('aria-pressed', 'false');
  await p.locator('[data-act="spot-ok"]').click();
  await expect(p.locator('#spoterr')).toHaveText('Tik eerst minstens één regel aan.');
  // one right and one wrong tap
  await p.locator('[data-act="spot"][data-v="t2"]').click();
  await p.locator('[data-act="spot"][data-v="t3"]').click();
  await expect(p.locator('#spotn')).toHaveText('2 aangetikt, er zijn 2 fouten.');
  await p.locator('[data-act="spot-ok"]').click();
  await expect(p.locator('#nudge .v12-tally')).toHaveText('Je vond 1 van de 2 fouten. 1 tik was geen fout.');
  await expect(p.locator('[data-act="spot"][data-v="t2"]')).toHaveAttribute('aria-pressed', 'true');
  await readOk(p);
  await answerQ(p, Q, false);
  await expect(p.locator('#fb')).toContainText('Goed, nu wel!');
  await expect(p.locator('#fb .v12-resl li.ok')).toHaveCount(2); // the two errors, found
  // the bonus chat of zaak 3 (offered: the pair is far ahead), with a hint: no star, and the after messages in the feedback
  await p.locator('[data-act="next-q"]').click();
  await expect(p.locator('#bonus')).toBeVisible();
  await p.locator('[data-act="bonus-go"]').click();
  Q = await qOf(p, L);
  expect(Q.id).toBe('z3c-sami');
  await expect(p.locator('.v12-bonustag')).toHaveText('Bonuspuzzel');
  const before = await p.locator('#hudstars .r18-hn').textContent();
  await p.locator('[data-act="hint"]').click();
  await answerQ(p, Q, false);
  await expect(p.locator('#hudstars .r18-hn')).toHaveText(before);
  await expect(p.locator('#fb .v12-after p')).toHaveText(['SamiOké, ik bel morgen meteen.']);
  await expect(p.locator('#fb')).toBeFocused();
  await expect(p.locator('[data-act="next-q"]')).toHaveText('Terug naar het briefje');
  await p.locator('[data-act="next-q"]').click();
  await expect(p.locator('#briefje')).toBeVisible();
  await expect(p.locator('#bonus')).toHaveCount(0);
  await waitQueueEmpty(p);
  const a = mock.backend.events().filter(e => e.cls === t.code && e.type === 'answer');
  expect(a.find(e => e.data.q === 'z3b-lijst').data).toMatchObject({ choice: ['t2', 't3'], first: false, tries: 2, right: true });
  expect(a.find(e => e.data.q === 'z3c-sami').data).toMatchObject({ choice: 'b', first: true, hint: true, right: true });
});

test('every puzzle form with the keyboard only: radios with the arrow keys, toggles with Space, Controleer with Enter', async ({ page, context }) => {
  const { p, L } = await pupil(page, context);
  let Q = await toPuzzle(p, L, 'z1a-inbox');
  await p.locator('input[data-sort="i1"][value="ja"]').focus();
  // per item: the right bucket with arrows (ja is first, om second), Tab to the next group
  for (const [i] of Q.items) {
    const want = Q.correct[i];
    await p.keyboard.press('Space');
    if (want === 'om') await p.keyboard.press('ArrowRight');
    await expect(p.locator(`input[data-sort="${i}"][value="${want}"]`)).toBeChecked();
    await p.keyboard.press('Tab');
  }
  await expect(p.locator('[data-act="sort-ok"]')).toBeFocused();
  await p.keyboard.press('Enter');
  await expect(p.locator('#fb')).toContainText('Goed!');
  await expect(p.locator('#fb')).toBeFocused();
  Q = await toPuzzle(p, L, 'z3b-lijst');
  const tl = p.locator('[data-act="spot"][data-v="t1"]');
  await tl.focus();
  for (let k = 1; k <= 5; k++) { if (Q.correct.includes('t' + k)) await p.keyboard.press('Space'); await p.keyboard.press('Tab'); }
  await expect(p.locator('[data-act="spot"][aria-pressed="true"]')).toHaveCount(2);
  await expect(p.locator('[data-act="spot-ok"]')).toBeFocused();
  await p.keyboard.press('Enter');
  await expect(p.locator('#fb')).toContainText('Goed!');
});

// ---------- notes, bonus, cabinet ----------
test('a case closes with a note (digit, drawing, line) and no input; the room event has room and sec only; no bonus for a pair behind the guide time', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context, { skew: true });
  await toPuzzle(p, L, 'z1b-route');
  await p.evaluate(() => { window.__skew += 6 * 60000; }); // 6 minutes later: behind the guide time of zaak 1 (5 minutes)
  await answerQ(p, await qOf(p, L), false);
  await p.locator('[data-act="next-q"]').click();
  await expect(p.locator('#ct')).toHaveText('Zaak gesloten!');
  await expect(p.locator('#briefje')).toHaveAttribute('aria-label', 'Briefje: Cijfer 4. ' + L.rooms[0].note);
  await expect(p.locator('#briefje .v12-dg')).toHaveText('4');
  await expect(p.locator('.v12-closed input')).toHaveCount(0);
  await expect(p.locator('#bonus')).toHaveCount(0);
  await expect(p.locator('.v12-closed')).toContainText('Dit neem je mee' + L.rooms[0].remember);
  await p.locator('#nextroom').click();
  // 6 minutes is a minute behind case 1: more than the half minute that Weet je nog? allows, so it is skipped
  await expect(p.locator('.esc-hud .esc-h1')).toHaveText('Het archief');
  await expect(p.locator('.esc-swap')).toHaveText('Wissel: nu leest rechts voor en klikt links. Overleg voor je tikt.');
  await waitQueueEmpty(p);
  const room = mock.backend.events().filter(e => e.cls === t.code && e.type === 'room');
  expect(room).toHaveLength(1);
  expect(Object.keys(room[0].data).sort()).toEqual(['room', 'sec']);
  expect(room[0].data.room).toBe('z1-kiezen');
});

test('the bonus never lowers the rank: a pair with every standard puzzle right and every bonus right only at the second try is still goud (a half star per bonus)', async ({ page, context }) => {
  const { p, L } = await pupil(page, context);
  for (const R of L.rooms) for (const Q of R.questions) {
    const got = await toPuzzle(p, L, Q.id, { bonus: true });
    await answerQ(p, got, !!Q.bonus);
    if (Q.bonus) { await readOk(p); await answerQ(p, got, false); }
  }
  await playLesson(p, L, { stopAt: 'open' });
  await expect(p.locator('#rankname')).toContainText('Goud');
  await expect(p.locator('#rankline')).toContainText('10 sterren in 12 puzzels');
  await expect(p.locator('.esc-rank-stars i.half')).toHaveCount(4);
  // MOET 2 (review 19 Dec 2026): with bonus puzzles the count includes them, so the card names both thresholds and both counts
  await expect(p.locator('.esc-rank-key')).toHaveText('Goud vanaf 6 sterren in de 8 gewone puzzels, of 9 in alle 12. Zilver vanaf 4, of 6. Jullie: 8 in de gewone puzzels, 10 in alle.');
  await expect(p.locator('#rankcard')).not.toContainText('4379');
  // the score at the kast, ready for a later round after the kast: in the page, never sent
  const sc = await p.evaluate(() => window.E18_ROUTE_SCORE);
  expect(sc).toMatchObject({ pts: 10, made: 12, first: 8, half: 4, rank: 'goud' });
  expect(sc.leftSec).toBeGreaterThan(0); expect(await p.evaluate(() => Object.isFrozen(window.E18_ROUTE_SCORE))).toBe(true);
});

// MOET 2 (review 19 Dec 2026): "ZILVER, 6 sterren in 11 puzzels, Goud vanaf 6 sterren" contradicted itself. The threshold of 6 is for the 8
// standard puzzles; the count includes the bonus. Now the top bar and the card name both thresholds once a bonus puzzle is made.
test('MOET 2: 6 stars in 11 puzzles (4 and a half in the 8 standard ones) is zilver, and no line names 6 as the gold threshold for 11 puzzles', async ({ page, context }) => {
  const { p, L } = await pupil(page, context);
  const plan = { 'z1a-inbox': 'right', 'z1b-route': 'right', 'z2a-kaartjes': 'right', 'z2b-fenna': 'right', 'z3a-kalender': 'half', 'z3b-lijst': 'hint', 'z4a-doelen': 'hint', 'z4b-meeloop': 'hint',
    'z1c-fabels': 'right', 'z2c-bsa': 'half', 'z3c-sami': 'hint' }; // std 4 + 0.5 = 4.5; bonus 1 + 0.5 = 1.5; zaak 4: no bonus
  for (let i = 0; i < 120; i++) {
    if (await p.locator('form[data-form="lock"]').count()) break;
    if (await p.locator('#qp').count() && !(await p.locator('[data-act="next-q"]').count())) {
      const Q = await qOf(p, L), how = plan[Q.id]; if (!how) throw new Error('not in the plan: ' + Q.id);
      if (how === 'hint') { await p.locator('[data-act="hint"]').click(); await answerQ(p, Q, false); }
      else if (how === 'half') { await answerQ(p, Q, true); await readOk(p); await answerQ(p, Q, false); }
      else await answerQ(p, Q, false);
      continue;
    }
    if (await p.locator('[data-act="bonus-go"]').count()) { const R = await p.locator('.esc-hud .esc-h1').textContent(); await p.locator(norm(R) === norm(L.rooms[3].title) ? '[data-act="bonus-skip"]' : '[data-act="bonus-go"]').click(); continue; }
    if (await p.locator('[data-act="next-q"]').count()) { await p.locator('[data-act="next-q"]').click(); continue; }
    await playLesson(p, L, { maxSteps: 1, stopAt: 'lock' }).catch(() => {});
  }
  await expect(p.locator('#hudstars .r18-hn')).toHaveText('6');
  await expect(p.locator('#hudstars')).toContainText('sterren, 1½ uit bonus · goud: 6 zonder bonus of 9 met');
  await expect(p.locator('#hudstars .sr')).toContainText('waarvan 1 en een halve uit bonuspuzzels. Goud vanaf 6 sterren zonder bonus, of 9 met bonus.');
  await playLesson(p, L, { stopAt: 'open' });
  await expect(p.locator('#rankname')).toContainText('Zilver');
  await expect(p.locator('#rankline')).toContainText('6 sterren in 11 puzzels');
  await expect(p.locator('.esc-rank-key')).toHaveText('Goud vanaf 6 sterren in de 8 gewone puzzels, of 9 in alle 11. Zilver vanaf 4, of 6. Jullie: 4½ in de gewone puzzels, 6 in alle.');
  await expect(p.locator('#rankcard')).not.toContainText('Goud vanaf 6 sterren, zilver');
  expect(await p.evaluate(() => window.E18_ROUTE_SCORE)).toMatchObject({ pts: 6, made: 11, rank: 'zilver' });
});

test('the cabinet: the order of play gets its own tip, another code the planner tip, after 3 wrong codes the code shows; 4379 opens', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context);
  await playLesson(p, L, { stopAt: 'lock' });
  await expect(p.locator('#lt')).toHaveText('Open de archiefkast');
  await expect(p.locator('.v12-notes li .v12-dg')).toHaveText(['4', '9', '7', '3']);
  await expect(p.locator('.v12-planner li')).toHaveText(L.kast.planner.rows.map(r => 'tekening: ' + ({ pet: 'studentenpet' }[r[0]] || r[0]) + r[1]));
  const code = async c => { for (let i = 0; i < 4; i++) await p.locator('#d' + i).fill(c[i]); await p.locator('form[data-form="lock"] button[type="submit"]').click(); };
  await code('4973');
  await expect(p.locator('#lockerr')).toHaveText(L.kast.wrongPlay);
  await code('1234');
  await expect(p.locator('#lockerr')).toHaveText(L.kast.wrongOther);
  await code('9999');
  await expect(p.locator('#app')).toContainText(L.kast.found + ' 4379');
  await code('4379');
  await expect(p.locator('#rankcard')).toBeVisible();
  await expect(p.locator('#openh')).toHaveText('De kast is open!');
  await waitQueueEmpty(p);
  const lock = mock.backend.events().filter(e => e.cls === t.code && e.type === 'lock').map(e => e.data.opened);
  expect(lock).toEqual([false, false, false, true]);
});

test('reload in the middle of a sort puzzle keeps the choices; a v1.1 run in the storage is ignored', async ({ page, context }) => {
  const { p, L } = await pupil(page, context);
  await toPuzzle(p, L, 'z1a-inbox');
  await p.locator('input[data-sort="i1"][value="ja"]').check();
  await p.locator('input[data-sort="i3"][value="om"]').check();
  await p.reload();
  await p.locator('#resumego').click();
  await expect(p.locator('#qp')).toHaveText(L.rooms[0].questions[0].prompt);
  await expect(p.locator('input[data-sort="i1"][value="ja"]')).toBeChecked();
  await expect(p.locator('input[data-sort="i3"][value="om"]')).toBeChecked();
  await expect(p.locator('input[data-sort="i2"]:checked')).toHaveCount(0);
  // a run saved by v1.1 (other room ids) is not offered
  await p.evaluate(() => { localStorage.setItem('e18-run-route-18', JSON.stringify({ v: 1, fp: 'kaart:3:1|deadlines:3:1|eerstejaar:3:1|volgendestap:3:1/AB', at: Date.now(), d: { view: 'q', phase: 'start', lang: 'nl', klas: '', run: { session: 'AAAAAAAAAA', ri: 0, qi: 1, q: { state: 'ask' } } } })); sessionStorage.clear(); });
  await p.goto(SITE() + DIR + '/');
  await expect(p.locator('form[data-form="start"]')).toBeVisible();
  await expect(p.locator('#resume')).toHaveCount(0);
});

test('prologue and start line: the start line above the start check (the checks unchanged), a short prologue (story and waartoe), the roles on case 1', async ({ page, context }) => {
  const { p, L } = await pupil(page, context);
  await p.locator('form[data-form="start"] button[type="submit"]').click();
  await expect(p.locator('#startline')).toHaveText(L.startLine);
  const legends = await p.locator('form[data-form="check"] legend').allTextContents();
  const qs = L.check.A.concat(L.check.B);
  for (const l of legends.filter(x => /^\d\./.test(x))) expect(qs.some(Q => l.endsWith(Q.prompt))).toBe(true);
  await playLesson(p, L, { stopAt: 'pro' });
  await expect(p.locator('#proh')).toBeFocused();
  await expect(p.locator('#proh')).toHaveText('Het kantoor van de decaan');
  await expect(p.locator('.v12-pro dt')).toHaveText(['Waartoe', 'Eindbaas']); // 19 Dec 2026: the eindbaas is announced in the prologue // review 18 Dec 2026: the roles are on case 1 and the game rules on the start screen
  await expect(p.locator('#progo')).toHaveText('Open zaak 1');
  await p.locator('#progo').click();
  await expect(p.locator('.esc-swap')).toHaveText('Lezer (links) leest zacht voor. Klikker (rechts) tikt als jullie het eens zijn.');
  await expect(p.locator('.esc-hud .esc-kicker')).toContainText('Zaak 1 van 4');
});

// ---------- review of 18 Dec 2026: layout, help when stuck, public texts ----------
test('Chromebook 1366 x 768: in the sort puzzles of case 1 and 3 the rules head the document column, on the first screen, and Controleer is within one and a half screens; on a phone the rules come right before the answers (review MOET 1)', async ({ page, context }) => {
  const t = await teacherStart(page, DIR);
  for (const vp of [{ width: 1366, height: 768 }, { width: 360, height: 740 }]) {
    const p = await context.newPage(); await p.setViewportSize(vp); await p.goto(t.link); const L = await lessonData(p);
    for (const id of ['z1a-inbox', 'z3a-kalender']) {
      await toPuzzle(p, L, id);
      const m = await p.evaluate(() => { const y = e => e.getBoundingClientRect().top + scrollY, b = e => e.getBoundingClientRect().bottom + scrollY;
        const rules = document.querySelector('.esc-qv .esc-rules-box'), sort = document.querySelector('.v12-sort'), go = document.querySelector('[data-act="sort-ok"]');
        return { n: document.querySelectorAll('.esc-qv .esc-rules-box').length, inDocs: !!rules.closest('.esc-docs'), firstInDocs: !!rules.closest('.esc-docs') && rules.closest('.esc-docs').firstElementChild === rules,
          beforeSort: !!(rules.compareDocumentPosition(sort) & Node.DOCUMENT_POSITION_FOLLOWING), rulesTop: y(rules), rulesBottom: b(rules), sortTop: y(sort), goTop: y(go), goBottom: b(go),
          rows: [...document.querySelectorAll('.v12-rows .v12-item')].every(it => { const n = it.querySelector('legend').getBoundingClientRect(), o = it.querySelector('.opts').getBoundingClientRect(); return o.left >= n.right && o.top < n.bottom; }) }; });
      expect(m.n, id).toBe(1);
      expect(m.rulesTop, id).toBeLessThan(m.goTop);
      if (vp.width === 1366) {
        expect(m.firstInDocs, id).toBe(true);
        expect(m.rulesBottom, id).toBeLessThanOrEqual(768);
        expect(m.goBottom, id).toBeLessThanOrEqual(1.5 * 768);
        expect(m.rows, id).toBe(true); // name left, buckets next to it, in every engine (Safari ignores grid and flex on a fieldset with a legend)
      } else {
        expect(m.inDocs, id).toBe(false);
        expect(m.beforeSort, id).toBe(true);
        expect(m.rulesBottom, id).toBeLessThanOrEqual(m.sortTop);
      }
    }
    await p.close();
  }
});

test('help when stuck: after one wrong answer "Toon wat nog niet klopt" marks only the rows of the first answer that were wrong (sort) or the wrong and found taps (spot); it counts as a hint; sources behind one tap, the list per row only after an error', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context);
  let Q = await toPuzzle(p, L, 'z1a-inbox');
  await answerQ(p, Q, true);
  const btn = p.locator('#nudge [data-act="show-line"]');
  await expect(btn).toHaveText('Toon wat nog niet klopt');
  await expect(p.locator('#nudge')).toContainText('Telt als hint: geen halve ster.');
  await expect(p.locator('.v12-sort .v12-item.no')).toHaveCount(0);
  await btn.click();
  await expect(p.locator('.v12-sort .v12-item.no')).toHaveCount(1);
  await expect(p.locator('#si-i1')).toHaveClass(/\bno\b/);
  await expect(p.locator('#si-i1 legend')).toContainText('Klopt nog niet');
  // the marks follow the first answer, not the current choice
  await readOk(p);
  await p.locator('input[data-sort="i1"][value="ja"]').check();
  await expect(p.locator('#si-i1')).toHaveClass(/\bno\b/);
  await p.locator('[data-act="sort-ok"]').click();
  await expect(p.locator('#fb .v12-resl li')).toHaveCount(6); // after an error: the list per row
  await expect(p.locator('#stargot')).toHaveCount(0); // the help counts as a hint: no half star
  await expect(p.locator('#fb details.v12-src')).toHaveCount(1);
  await expect(p.locator('#fb details.v12-src')).not.toHaveAttribute('open', '');
  await expect(p.locator('#fb summary')).toHaveText(/^Bronnen \(\d+\)$/);
  // right first time: no list per row, the sources still one tap away
  await p.locator('[data-act="next-q"]').click(); Q = await qOf(p, L); await answerQ(p, Q, false);
  Q = await toPuzzle(p, L, 'z2a-kaartjes'); await answerQ(p, Q, false);
  await expect(p.locator('#fb .v12-resl')).toHaveCount(0);
  await expect(p.locator('#fb details.v12-src')).toHaveCount(1);
  // spot: one found error and one tap that is no error
  Q = await toPuzzle(p, L, 'z3b-lijst');
  await p.locator('[data-act="spot"][data-v="t2"]').click(); await p.locator('[data-act="spot"][data-v="t3"]').click(); await p.locator('[data-act="spot-ok"]').click();
  await p.locator('#nudge [data-act="show-line"]').click();
  await expect(p.locator('#sl-t3')).toHaveClass(/\bno\b/); await expect(p.locator('#sl-t3')).toContainText('Geen fout');
  await expect(p.locator('#sl-t2')).toHaveClass(/\bok\b/); await expect(p.locator('#sl-t2')).toContainText('Fout gevonden');
  await expect(p.locator('#sl-t5')).not.toHaveClass(/\b(no|ok)\b/);
  await waitQueueEmpty(p);
  const a = mock.backend.events().filter(e => e.cls === t.code && e.type === 'answer' && e.data.q === 'z1a-inbox')[0];
  expect(a.data).toMatchObject({ first: false, tries: 2, hint: true, right: true });
});

test('public texts follow v1.2: les/route-18.html from the lesson data; the privacy sentence on four places; the factcheck wording', () => {
  execFileSync('python3', [path.join(LF, 'lespagina_route18.py'), '--check'], { encoding: 'utf8' });
  const les = fs.readFileSync(path.join(REPO, 'les', 'route-18.html'), 'utf8'), src = SRC13(); // the public page follows the live lesson data (v1.3 since concept-afwijking 12)
  for (const R of src.rooms) expect(les).toContain('<h3>' + R.title + '</h3>');
  expect(les).toContain('zaak voor zaak');
  expect(les).not.toMatch(/Kamer \d|kamer voor kamer|het slot/);
  for (const f of ['privacy.html', 'ict-en-privacy.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).toContain('een lijstje korte codes');
  for (const f of ['privacy.html', 'en/privacy.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).toContain('a short list of codes');
  expect(tpl(TPL12)).toContain('een lijstje korte codes. Bij sorteren is dat per regel het gekozen vak, bij fouten aantikken de aangetikte regels. Er staat nooit getypte tekst in.');
  expect(tpl(TPL12)).toContain('a short list of codes');
  const R = Object.fromEntries(src.rooms.map(x => [x.id, x])), txt = JSON.stringify(src.rooms);
  expect(R['z2-beginnen'].remember).toMatch(/Zet je studiefinanciering \(Mijn DUO\) en je reisproduct \(ophaalautomaat\) zelf stop/); // v1.3: no bsa any more
  expect(txt).not.toContain('basisbeurs een gift');
  expect(txt).toContain('beurs van dat jaar een gift');
  expect(txt).toContain('Studiejaar hbo en universiteit');
  expect(R['z3-aanmelden'].rules.lines.find(l => l[0] === 'r4')[1]).toMatch(/[Mm]eestal geen recht meer op toelating/);
  expect(R['z1-kiezen'].questions[0].buckets.map(b => b[1])).toEqual(['Eerst een omweg', 'Juiste diploma']); // v1.3: swipe, left is the detour
  expect(R['z4-kijken'].docs.hbo.facts.some(f => f[1] === 'Open dag' && f[2] === 'zaterdag 13 februari 2027')).toBe(true);
  expect(JSON.stringify(src)).not.toMatch(/mist geen plek/);
  expect(src.bonusLeadSec).toBe(90);
});

test('beloning: half a star for right at the second try (not after the Hint button or the help button); the cabinet locks open one by one; a line says where the pair is and what comes next; the reader swaps per case', async ({ page, context }) => {
  const { p, L } = await pupil(page, context);
  await playLesson(p, L, { stopAt: 'pro' });
  await expect(p.locator('.v12-pro')).toContainText('Jullie doel: open haar archiefkast voordat de klastimer op 00:00 staat.');
  await p.locator('#progo').click();
  await expect(p.locator('#v12next')).toHaveText('Lezer: linksZaak 1 van 4: 2 puzzels, dan gaat slot 1 open.');
  await expect(p.locator('.v12-locks li')).toHaveCount(4); await expect(p.locator('.v12-locks li.set')).toHaveCount(0);
  await expect(p.locator('.v12-slotn')).toHaveText('0 van 4 open');
  await p.locator('[data-act="go-q"]').click();
  let Q = await qOf(p, L);
  await expect(p.locator('#v12next')).toContainText('Puzzel 1 van 2. Daarna nog 1, dan slot 1.');
  await answerQ(p, Q, true); await readOk(p); await answerQ(p, Q, false);
  await expect(p.locator('#stargot.half')).toContainText('Een halve ster erbij!');
  await expect(p.locator('#hudstars .r18-hn')).toHaveText('½');
  await expect(p.locator('#hudstars .sr')).toHaveText('Sterren: een halve. Goud vanaf 6 sterren. Starttijd van de eindbaas: 63 seconden.'); // 60 + 5 x a half star
  await expect(p.locator('#v12next')).toContainText('Goed zo. Nog 1 puzzel, dan gaat slot 1 open.');
  await p.locator('[data-act="next-q"]').click(); Q = await qOf(p, L);
  // the Hint button before the answer: no half star at the second try
  await p.locator('[data-act="hint"]').click(); await answerQ(p, Q, true); await readOk(p); await answerQ(p, Q, false);
  await expect(p.locator('#stargot')).toHaveCount(0);
  await expect(p.locator('#hudstars .r18-hn')).toHaveText('½');
  await expect(p.locator('#v12next')).toContainText('Klaar! Tik op Zaak sluiten: slot 1 gaat open.');
  await p.locator('[data-act="next-q"]').click();
  await expect(p.locator('.v12-locks li.set')).toHaveCount(1); await expect(p.locator('.v12-locks li.just')).toHaveCount(1);
  await expect(p.locator('.v12-slotn')).toHaveText('1 van 4 open');
  await expect(p.locator('#briefje')).toHaveClass(/stamp/);
  await expect(p.locator('#v12next')).toHaveText('Slot 1 van 4 is open. Volgende: zaak 2, ' + L.rooms[1].title + '.');
  if (await p.locator('[data-act="bonus-skip"]').count()) await p.locator('[data-act="bonus-skip"]').click();
  await expect(p.locator('.v12-locks li.just')).toHaveCount(0); // the lock animation plays once
  await p.locator('#nextroom').click();
  await expect(p.locator('#v12next')).toHaveText('Lezer: rechtsEerst één vraag over zaak 1. Daarna zaak 2.'); // Weet je nog? first
  await expect(p.locator('.v12-prog i.done')).toHaveCount(1); await expect(p.locator('.v12-prog i.new')).toHaveCount(1);
  await expect(p.locator('.esc-stage.v12-enter')).toHaveCount(1);
  await recallTap(p, L);
  await expect(p.locator('#v12next')).toHaveText('Lezer: rechtsZaak 2 van 4: 2 puzzels, dan gaat slot 2 open.');
  await expect(p.locator('.esc-stage.v12-enter')).toHaveCount(0); // the entry animation played once, with the question
  expect(await p.locator('.esc-slots').textContent()).not.toMatch(/\d/); // never a digit of the code in the bar
});

// ---------- teacher ----------
test('teacher: one timer of 24 minutes; the board shows the guide time per case; Probleem? has a tip per form; answer sheet and paper are readable', async ({ page }) => {
  await page.clock.install();
  const t = await teacherStart(page, DIR);
  await expect(page.locator('.t-dur')).toHaveCount(1);
  await expect(page.locator('.t-dur')).toHaveText('24 min');
  await page.locator('[data-act="goto-prob"]').click();
  await page.locator('details[data-pb="stuck"] summary').click();
  await expect(page.locator('details[data-pb="stuck"]')).toContainText('Sorteren: laat de lezer per regel hardop zeggen welk vak het wordt en waarom.');
  await expect(page.locator('details[data-pb="stuck"]')).toContainText('Fouten aantikken: het aantal fouten staat in de opdracht.');
  const sheet = await page.locator('.sheet').textContent();
  expect(sheet).toContain('Code van de archiefkast: 4379');
  expect(sheet).toContain('Juiste diploma: Ravi Fysiotherapie');
  expect(sheet).toContain('Fout: regel 2 (Software developer: bij de school zelf, uiterlijk 1 april)');
  const paper = await page.locator('.paper').textContent();
  for (const R of (await lessonData(page)).rooms) for (const Q of R.questions) expect(paper, Q.id).toContain(Q.prompt);
  expect(paper).toContain('Omcirkel de 2 fouten.');
  expect(paper).toContain('Jaarplanner van het decanaat');
  expect(paper).toContain('Briefje van deze zaak');
  expect(paper).not.toContain('4379');
  const key = await page.locator('.paper-key').textContent();
  expect(key).toContain('4379');
  expect(key).toContain('Juiste diploma: Ravi Fysiotherapie, Ravi Sport en bewegen');
  expect(key).toContain('Fout: bericht 2 (havo en dan de uni kan nooit)');
  expect(key).not.toContain('[object');
  await page.locator('#tproj').click();
  await expect(page.locator('#tclock')).toHaveText('24:00');
  await expect(page.locator('.p-rooms li .p-ru')).toHaveText(['klaar bij 19:00', 'klaar bij 15:00', 'klaar bij 11:00', 'klaar bij 07:00', 'klaar bij 00:00']);
  await expect(page.locator('.p-rooms li.p-after')).toContainText('Archiefkast open'); // MOET 1 (19 Dec 2026): no "eindcheck, eindbaas: klaar bij 00:00" next to the timer
  await expect(page.locator('.p-note')).toContainText('Om 00:00 gaat elk tweetal via We stoppen naar de eindcheck.');
  await expect(page.locator('.p-rh')).toHaveText('Zaken met richttijd');
});

test('class results: the most chosen wrong answer of a sort and a spot puzzle is readable; klasrapport of a v1.0 class says it played an earlier version', async ({ page, mock }) => {
  const { seedClass } = await import('../lib/backend-mock.mjs');
  const t = await teacherStart(page, DIR, { share: 'ja' });
  const L = await lessonData(page);
  seedClass(mock.backend, L, { code: t.code, pairs: 4, wrongEvery: 1 });
  await page.locator('#tstop').click();
  const rooms = page.locator('#tres-body .t-room');
  await expect(rooms).toHaveCount(4, { timeout: 15000 });
  const txt = await page.locator('#tres-body').textContent();
  expect(txt).not.toMatch(/i\d-|null|undefined|\[object/);
  // and the class report of this v1.2 class shows its own cases
  await page.goto(SITE() + 'docenten/klasrapport.html?klas=' + t.code);
  await expect(page.locator('.kr-t').first()).toContainText('1. De routekaart', { timeout: 15000 });
  // with v1.3 on route-18/ (concept-afwijking 12) a v1.2 class played an earlier version: the report reads the reserve page and says so
  await expect(page.locator('#oudeversie')).toHaveCount(DIR === 'route-18' ? 0 : 1);
  expect(await page.locator('main').textContent()).not.toMatch(/i\d-(ja|om)|undefined|\[object/);
});

test('klasrapport of a v1.0 class on the v1.2 site: a clear note, rooms and questions of that version (from the v1.1 reserve)', async ({ page, mock }) => {
  const { seedClass } = await import('../lib/backend-mock.mjs');
  const v10 = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'route-18-v11.json'), 'utf8'));
  seedClass(mock.backend, v10, { code: 'VRSNA', pairs: 4 });
  await page.goto(SITE() + 'docenten/klasrapport.html?klas=VRSNA');
  await expect(page.locator('#oudeversie')).toContainText('deze klas speelde een eerdere versie van deze les', { timeout: 15000 });
  await expect(page.locator('.kr-t').first()).toContainText('4. Je volgende stap');
  expect(await page.locator('main').textContent()).not.toMatch(/undefined|\[object/);
});

// ---------- play test mode ----------
test('?speeltest=1: nothing is sent, and the end screen shows the card for the supervisor', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context, { query: '&speeltest=1' });
  await playLesson(p, L, { bonus: true });
  await expect(p.locator('#speeltest')).toContainText('Speeltest: kaart voor de begeleider');
  await expect(p.locator('#speeltest tbody tr')).toHaveCount(4);
  await expect(p.locator('#speeltest')).toContainText('Kast open na');
  await p.waitForTimeout(500);
  expect(mock.backend.events().filter(e => e.cls === t.code && e.type !== 'teacher_start')).toEqual([]);
});

// ---------- content ----------
test('content: no dashes, no control-question words in the rooms, sources everywhere, fictional senders, 8 + 4 puzzles in four forms', () => {
  const L = SRC(), rooms = JSON.stringify(L.rooms) + JSON.stringify(L.prologue) + JSON.stringify(L.kast);
  expect(rooms).not.toMatch(/[–—]| - /);
  expect(rooms.toLowerCase()).not.toMatch(/premie|zorgverzeker|18e verjaardag/);
  for (const R of L.rooms) for (const Q of R.questions) expect(Q.sources || Q.sourceNone, Q.id).toBeTruthy();
  // real-looking documents only from invented senders: never a copied screen of DUO, Studielink or the government
  for (const R of L.rooms) for (const D of Object.values(R.docs)) if (D.from || D.site) expect(D.from || D.site, R.id).toMatch(/verzonnen/);
  const forms = new Set(L.rooms.flatMap(R => R.questions.map(Q => Q.type)));
  expect([...forms].sort()).toEqual(['multi', 'single', 'sort', 'spot']);
  for (const R of L.rooms) expect(new Set(R.questions.filter(Q => !Q.bonus).map(Q => Q.type)).size, R.id).toBe(2);
  for (const R of L.rooms) for (const Q of R.questions) if (Q.type === 'spot') expect(Q.task).toContain(String(Q.correct.length));
  expect(L.teacher.timers).toEqual([24]);
  expect(L.teacher.audience[0]).toContain('niet bedoeld voor vmbo-t');
  // no syntax newer than Chrome 90 in the v1.2 code and CSS
  const v12 = tpl(TPL12), add = v12.slice(v12.indexOf('// ----- Route 18 v1.2 puzzles'), v12.indexOf('  function viewLock() {'));
  const css = v12.slice(v12.indexOf('/* Route 18 v1.2'), v12.indexOf('</style>'));
  expect(add).not.toMatch(/\.at\(|Object\.hasOwn|structuredClone|findLast|\?\.\[/);
  expect(css).not.toMatch(/:has\(|@container|:is\(|text-wrap/);
});

// ---------- accessibility, small screens, reduced motion, slow devices ----------
const settled = p => p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => null))));
test.describe('axe on the v1.2 screens', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected, as in a11y.spec.mjs; the CSP is checked in the tests above
  for (const scheme of ['light', 'dark']) {
    test(`axe (${scheme}): start line, prologue, intro, sort (ask, read time, answer), spot, chat with after messages, note with bonus, cabinet, rank card, end screen, teacher screen, board`, async ({ context }) => {
      const a = await context.newPage();
      await a.emulateMedia({ colorScheme: scheme });
      await pin(a, 'E18_READ_MS', 60000); // the read time stays on while axe runs
      await a.goto(SITE() + DIR + '/');
      const L = await lessonData(a);
      const check = async name => expect(await axe(a), name).toEqual([]);
      await a.locator('form[data-form="start"] button[type="submit"]').click();
      await check('start check with the start line');
      await playLesson(a, L, { stopAt: 'pro' }); await check('prologue');
      await a.locator('#progo').click(); await check('intro of case 1');
      await a.locator('[data-act="go-q"]').click(); await check('sort');
      await answerQ(a, await qOf(a, L), true);
      await expect(a.locator('#nudge')).toHaveAttribute('data-read', 'wait'); await check('sort, read time after a wrong answer');
      const b = await context.newPage();
      await b.emulateMedia({ colorScheme: scheme });
      await b.goto(SITE() + DIR + '/');
      // the star and the ticks fade in (r18pop): measure the contrast of the end state, at most 1.5 s later (an endless animation never settles)
      const cb = async name => { await Promise.race([settled(b), b.waitForTimeout(1500)]); expect(await axe(b), name).toEqual([]); };
      let Q = await toPuzzle(b, L, 'z1a-inbox'); await answerQ(b, Q, false); await cb('sort, right');
      await b.locator('[data-act="next-q"]').click(); await answerQ(b, await qOf(b, L), false); await b.locator('[data-act="next-q"]').click();
      await expect(b.locator('#bonus')).toBeVisible(); await cb('note with the bonus offer');
      await b.locator('[data-act="bonus-go"]').click(); await cb('spot (bonus)');
      Q = await qOf(b, L); await answerQ(b, Q, false); await cb('spot, right, with the results');
      Q = await toPuzzle(b, L, 'z2b-fenna'); await cb('chat');
      await answerQ(b, Q, false); await cb('chat with the after messages');
      await playLesson(b, L, { stopAt: 'lock' }); await cb('cabinet');
      await playLesson(b, L, { stopAt: 'open' }); await settled(b);
      await b.evaluate(() => { const x = document.getElementById('opennext'); if (x) x.hidden = false; }); await cb('open cabinet with the rank card');
      await b.locator('#opennext').click(); await playLesson(b, L, {}); await cb('end screen');
      const c = await context.newPage();
      await c.emulateMedia({ colorScheme: scheme });
      await c.goto(SITE() + 'route-18/#docent');
      await c.locator('[data-act="t-share"][data-v="ja"]').click(); await c.locator('[data-act="t-start"]').click();
      expect(await axe(c), 'teacher screen').toEqual([]);
      await c.locator('#tproj').click(); expect(await axe(c), 'board').toEqual([]);
    });
  }
});

test('360 px wide and 200 % zoom: no sideways scroll on any v1.2 screen; buttons at least 44 px high', async ({ page, context }) => {
  const t = await teacherStart(page, DIR);
  for (const vp of [{ width: 360, height: 740 }, { width: 683, height: 384 }]) {
    const p = await context.newPage(); await p.setViewportSize(vp); await p.goto(t.link); const L = await lessonData(p);
    const wide = async name => { const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); expect(w, name + ' at ' + vp.width).toBeLessThanOrEqual(0);
      const small = await p.evaluate(() => [...document.querySelectorAll('#app button:not(.sr), #app .v12-item .opt')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 44).map(e => (e.dataset.act || e.className) + ':' + Math.round(e.getBoundingClientRect().height)));
      expect(small, name).toEqual([]); };
    await playLesson(p, L, { stopAt: 'pro' }); await wide('prologue');
    let Q = await toPuzzle(p, L, 'z1a-inbox'); await wide('sort');
    await answerQ(p, Q, true); await wide('sort wrong');
    Q = await toPuzzle(p, L, 'z3a-kalender'); await wide('sort as calendar');
    Q = await toPuzzle(p, L, 'z3b-lijst'); await wide('spot');
    await toPuzzle(p, L, 'z4b-meeloop'); await wide('choice with three conditions');
    await playLesson(p, L, { stopAt: 'lock' }); await wide('cabinet');
    await p.close();
  }
});

test('reduced motion: no shake, no flying star, notes lie straight; the end state of the cabinet at once', async ({ page, context }) => {
  const { p, L } = await pupil(page, context, { motion: 'reduce' });
  const Q = await toPuzzle(p, L, 'z1a-inbox');
  await answerQ(p, Q, true);
  expect(await p.evaluate(() => document.getAnimations().length)).toBe(0);
  await readOk(p); await answerQ(p, Q, false);
  await p.locator('[data-act="next-q"]').click(); await answerQ(p, await qOf(p, L), false);
  expect(await p.evaluate(() => document.querySelectorAll('.r18-fly').length)).toBe(0);
  await p.locator('[data-act="next-q"]').click();
  expect(await p.locator('#briefje').evaluate(e => getComputedStyle(e).transform)).toBe('none');
  await playLesson(p, L, { stopAt: 'lock' });
  expect(await p.evaluate(() => [...document.querySelectorAll('.v12-notes li, .v12-kastnote')].map(e => getComputedStyle(e).transform))).toEqual(['none', 'none', 'none', 'none', 'none']);
});

test('slow Chromebook (CPU 4x slower): from a tap to the new screen under 100 ms for sort, spot and the next puzzle; the extra code stays small', async ({ page, context }) => {
  const { p, L } = await pupil(page, context);
  const cdp = await context.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  // the time from the tap to the end of the engine's work (render) for one action, measured in the page; the paint follows in the same frame
  const timed = async (sel, how = 'click') => p.evaluate(([s, h]) => new Promise(ok => { const el = document.querySelector(s); const t0 = performance.now();
    if (h === 'check') { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); } else el.click();
    requestAnimationFrame(() => ok(performance.now() - t0)); }), [sel, how]);
  let Q = await toPuzzle(p, L, 'z1a-inbox');
  const ms = [];
  for (const [i] of Q.items) ms.push(await timed(`input[data-sort="${i}"][value="${Q.correct[i]}"]`, 'check'));
  ms.push(await timed('[data-act="sort-ok"]'));
  ms.push(await timed('[data-act="next-q"]'));
  Q = await toPuzzle(p, L, 'z3b-lijst');
  for (const id of Q.correct) ms.push(await timed(`[data-act="spot"][data-v="${id}"]`));
  ms.push(await timed('[data-act="spot-ok"]'));
  test.info().annotations.push({ type: 'tap to render, ms (CPU 4x)', description: ms.map(x => Math.round(x)).join(', ') });
  expect(Math.max(...ms)).toBeLessThan(100);
  // the v1.2 additions to the engine (JS and CSS, gzip) against the v1.1 template
  const zlib = await import('node:zlib');
  const gz = s => zlib.gzipSync(Buffer.from(s, 'utf8')).length;
  const part = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
  const now = tpl(TPL12), old = tpl('route-18-v11.html.tpl');
  const js = n => n.slice(n.indexOf('<script>window.E18_BUILD'), n.lastIndexOf('</script>')), css = n => part(n, '<style>', '</style>');
  const extraJs = gz(js(now)) - gz(js(old)), extraCss = gz(css(now)) - gz(css(old));
  test.info().annotations.push({ type: 'extra gzip bytes', description: `JS ${extraJs}, CSS ${extraCss}` });
  expect(extraJs).toBeLessThan(28.5 * 1024); // 25 kB until 19 Dec 2026, 26.5 kB until 24 Dec 2026, 28 kB until 25 Dec 2026; pilotafwijking 17 adds about 2 kB gzip (texts and the question for a next class), 21 about 0.8 kB (the question on a screen that stayed open), the tap-to-render limit above is unchanged
  expect(extraCss).toBeLessThan(8 * 1024);
});

test('fallback in class: the teacher opens the v1.2 reserve on the same computer and keeps the class code; the A4 names the reserve address', async ({ page }) => {
  const t = await teacherStart(page, 'route-18');
  await page.goto(SITE() + 'route-18-v12/#docent');
  await expect(page.locator('#tcode')).toHaveText(t.code);
  await expect(page.locator('#tlink')).toContainText('route-18-v12/?klas=' + t.code);
  const a4 = execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', path.join(REPO, 'pilotpakket', 'route-18-spelleiderskaart.pdf'), '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  expect(a4).toContain('ollie0409.github.io/escape18/route-18-v12/#docent');
  expect(a4).toContain('Niet voor vmbo-t');
  expect(a4).toContain('De eerste vier vragen laten zien wat je nu al weet.');
  expect(a4).toContain('Klastimer 00:00');
  expect(a4).not.toContain('4379');
  expect(a4).not.toMatch(/minuut 30|timer van 30/i);
  const pages = execFileSync('pdfinfo', [path.join(REPO, 'pilotpakket', 'route-18-spelleiderskaart.pdf')], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1];
  expect(Number(pages)).toBeLessThanOrEqual(2); // one A4, front and back
  // v1.3: the card says what the live lesson data says
  const L13 = SRC13(), num = s => s.replace(/\s+/g, ' ');
  for (const t of L13.debrief.slice(1)) expect(a4).toContain(num(t.replace(/^Stelling \d\. /, '')));
  expect([...a4.matchAll(/ (Klopt niet|Klopt)(?= )/g)].map(m => m[1])).toEqual(['Klopt niet', 'Klopt', 'Klopt niet', 'Klopt']);
  expect(a4).toContain('zaak 1 klaar bij 15:00 · zaak 2 bij 11:00 · zaak 3 bij 07:00 · zaak 4 bij 04:00');
  expect(a4).not.toMatch(/24 minuten|alle vier kloppen|\bbsa\b|\bOER\b|kamer/i);
  // a class on v1.2 finds its own materials next to the reserve lesson, and the public page links them
  const les = fs.readFileSync(path.join(REPO, 'les', 'route-18.html'), 'utf8');
  for (const f of ['spelleiderskaart', 'strookje', 'docent', 'checklist-dag-1', 'pilotpakket']) {
    expect(fs.existsSync(path.join(REPO, 'route-18-v12', f + '.pdf')), f).toBe(true);
    expect(les).toContain(`href="../route-18-v12/${f}.pdf"`);
  }
});

// ---------- ronde leren en belang (19 Dec 2026; /home/claude/lessen-fun/leren-en-belang-v12.md, W1 tot W11; pilotafwijking 4 en 7) ----------
// The checks, the event shapes, the lock code and the timer stay as they were (tests above). What changed: no test-wise cue in bonus 1c (W1),
// the why in the explanations (W3), stopping yourself (W4), the two boss items that looked like C1 and C3 rewritten (W6), case 4 puzzle 1 on
// purpose instead of words (W7), a worked example (W10), "Weet je nog?" before case 2, 3 and 4 (W9), goal 3 honest (W11), four statements in the
// debrief (W2) and slip 2.0 (W5). Every new pupil sentence has its source in a `_bron` comment of the lesson data.
const words = s => norm(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const grams = (s, n) => { const w = words(s), o = new Set(); for (let i = 0; i + n <= w.length; i++) o.add(w.slice(i, i + n).join(' ')); return o; };
test('leren en belang, data: no cue words in 1c, boss items no longer like C1 or C3, case 4 puzzle 1 not solvable by copying, stopping yourself, sources', () => {
  const L = SRC(), R = Object.fromEntries(L.rooms.map(x => [x.id, x])), B = L.boss, item = id => B.items.find(x => x.id === id);
  // W1: the retry text of 1c names no words to watch for; one true boss statement says "nooit"
  const c = R['z1-kiezen'].questions.find(q => q.id === 'z1c-fabels');
  expect(c.retry).not.toMatch(/nooit|alleen|altijd/i);
  expect(JSON.stringify(L.rooms)).not.toMatch(/Let op woorden/);
  expect(item('b-home')).toMatchObject({ answer: true }); expect(item('b-home').text).toMatch(/nooit/);
  // W6: no boss item repeats the key of C1 (vwo also to mbo) or the case of C3 and B3 (year 1, stops before 1 February, rule applies)
  expect(item('b-vwo')).toBeUndefined();
  expect(JSON.stringify(B.items)).not.toMatch(/vwo-diploma mag je ook naar het mbo|stopt per 1 (december|november)/);
  const feb = item('b-feb');
  expect(feb.buckets.map(b => b[0])).toEqual(['na', 'eerder', 'zelfde']);
  expect(Object.values(feb.correct).sort()).toEqual(['eerder', 'na', 'zelfde']); // every row is a reason why the rule does not help
  // W4: stopping yourself, in the chat, the note and the boss; no amount in pupil text
  const fenna = R['z2-beginnen'].questions.find(q => q.id === 'z2b-fenna');
  expect(fenna.after.map(m => m[2]).join(' ')).toMatch(/Mijn DUO.*ophaalautomaat.*schuld/);
  expect(R['z2-beginnen'].remember).toMatch(/Zet zelf je studiefinanciering stop in Mijn DUO, en je reisproduct bij een ophaalautomaat\./);
  expect(item('b-ov')).toMatchObject({ type: 'tf', answer: false }); expect(item('b-stop')).toMatchObject({ type: 'tf', answer: true });
  const pupilText = JSON.stringify([L.rooms.map(x => { const y = Object.assign({}, x); delete y.teacherDetail; delete y.teacherNote; delete y._bron; return y; }), B.items.map(x => [x.text, x.prompt, x.fix]), L.debrief, L.slip, L.plan]);
  expect(pupilText).not.toMatch(/€|euro/);
  expect(R['z2-beginnen'].teacherDetail).toMatch(/€ 96,09 per halve maand.*€ 192,21 per halve maand/);
  // W7: case 4 puzzle 1 asks for the purpose; no 3 words in a row of a wish stand in the kieswijzer; wish 3 is still the proefstuderen digit
  const z4 = R['z4-kijken'], a = z4.questions[0], kw = z4.docs.kieswijzer.lines.map(x => x[1]).join(' ');
  expect(a.id).toBe('z4a-doelen');
  const kw3 = grams(kw, 3);
  for (const [id, x] of a.items) { const said = x.split(':').slice(1).join(':'); for (const g of grams(said, 3)) expect(kw3.has(g), id + ': ' + g).toBe(false); }
  expect(a.correct).toEqual({ i1: 'open', i2: 'mee', i3: 'proef', i4: 'open' }); expect(z4.digit).toBe('3');
  // W10: a worked example in which the rule does not hold (not like C3 or B3)
  expect(R['z2-beginnen'].questions[0].example).toMatch(/^Lotte .*[Dd]us de regel geldt niet\.$/);
  // W3: the why and the misconceptions of December, named
  expect(R['z2-beginnen'].questions[0].explain).toMatch(/nieuw studiejaar.*hetzelfde studiejaar.*Waarom deze regel\?/);
  expect(R['z3-aanmelden'].questions[0].explain).toMatch(/selectie of loting.*Dus niet alles gaat via Studielink tot 1 mei\./);
  expect(a.explain).toMatch(/Een open dag is dus geen meeloopdag\./);
  // W9: Weet je nog? before case 2, 3 and 4, never before case 1
  expect(R['z1-kiezen'].recall).toBeUndefined();
  for (const id of ['z2-beginnen', 'z3-aanmelden', 'z4-kijken']) { const rc = R[id].recall; expect(rc.options).toHaveLength(3); expect(rc.options.map(o => o[0])).toContain(rc.correct); expect(rc.fix).toBeTruthy(); for (const s of rc.sources) expect(L.sources[s], id + ' ' + s).toBeTruthy(); }
  expect(L.recallLagSec).toBe(30);
  // W11: goal 3 promises what everyone practises
  expect(L.teacher.goal).toMatch(/weet wat een negatief bindend studieadvies \(bsa\) betekent/);
  // sources: every new sentence has a comment with a quote; the DUO pages read on 19 December 2026
  for (const R0 of L.rooms) expect(R0._bron, R0.id).toBeTruthy();
  for (const id of ['b-prop', 'b-feb', 'b-home', 'b-ov', 'b-stop']) expect(item(id)._bron, id).toMatch(/gelezen 19 december 2026\): "/);
  for (const k of ['duoStoppen', 'duoReisproduct']) expect(L.sources[k]).toMatchObject({ checked: '2026-12-19' });
  expect(L.sources.duoReisproduct.url).toBe('https://duo.nl/particulier/studentenreisproduct-stopzetten.jsp');
  // W2 and W5: four statements to vote on (all four false, answers for the teacher), slip 2.0 with a date, a buddy and the why
  expect(L.debrief.filter(x => /^Stelling \d\. /.test(x))).toHaveLength(4);
  expect(L.teacher.plan.find(p => p.title === 'Nabespreken').text).toMatch(/vier stellingen.*Alle vier kloppen niet/);
  expect(L.teacher.answers.rows.at(-1)[2]).toMatch(/^Alle vier kloppen niet\. 1: .* 2: .* 3: .* 4: /);
  expect(L.teacher.plan.find(p => p.title === 'Mijn volgende stap').text).toContain('Hand op als je stap een datum heeft.');
  expect(L.slip.fields.map(f => f.label)).toEqual(['Mijn jaar (omcirkel):', 'Mijn stap (omcirkel):', 'Bij welke opleiding en school:', 'Datum:', 'Mijn eigen aanmelddatum, in mijn examenjaar:', 'Wie vraagt wanneer of het gelukt is?', 'Voor wie is dit belangrijk, en waarom?']);
  const s = tpl(TPL12), i0 = s.indexOf('/* Plan slip ("Mijn volgende stap")'), i1 = s.indexOf("})(typeof window !== 'undefined' ? window : globalThis);", i0);
  const g = {}; new Function('globalThis', s.slice(i0, i1) + '})(globalThis);')(g); expect(g.E18Slip.perPage(L.slip)).toBe(2); // two slips on one A4, as before
  const afw = fs.readFileSync(path.join(REPO, 'docs', 'pilot-afwijkingen.md'), 'utf8');
  expect(afw).toMatch(/## 7\. /); expect(afw).toMatch(/stap met (een )?datum/i);
});

test('Weet je nog? before case 2: no documents or rules in view, no star and nothing sent; the answer and the why, then the case; kept on reload; skipped for a pair far behind', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context, { skew: true });
  await toPuzzle(p, L, 'z1b-route'); await answerQ(p, await qOf(p, L), false); await p.locator('[data-act="next-q"]').click();
  if (await p.locator('[data-act="bonus-skip"]').count()) await p.locator('[data-act="bonus-skip"]').click();
  const stars = await p.locator('#hudstars .r18-hn').textContent();
  await waitQueueEmpty(p); const n0 = mock.backend.events().filter(e => e.cls === t.code).length;
  await p.locator('#nextroom').click();
  const rc = L.rooms[1].recall;
  await expect(p.locator('#rt')).toHaveText('Weet je nog?'); await expect(p.locator('#rt')).toBeFocused();
  await expect(p.locator('#rcq')).toHaveText(rc.q);
  await expect(p.locator('[data-act="recall"]')).toHaveCount(3);
  await expect(p.locator('[data-act="go-q"]')).toHaveCount(0);
  await expect(p.locator('.esc-docs, .esc-rules-box')).toHaveCount(0);
  await expect(p.locator('#v12next')).toContainText('Eerst één vraag over zaak 1. Daarna zaak 2.');
  // a reload asks it again (the question is part of the saved escape state, nothing else)
  await p.reload(); await p.locator('#resumego').click();
  await expect(p.locator('#rcq')).toHaveText(rc.q);
  // wrong, with the keyboard: the right answer and the why, focus on it, then the case as usual
  const wrong = rc.options.find(o => o[0] !== rc.correct);
  const btn = p.locator(`[data-act="recall"][data-v="${wrong[0]}"]`); await btn.focus(); await p.keyboard.press('Enter');
  await expect(p.locator('#rcfb')).toBeFocused();
  await expect(p.locator('#rcfb')).toContainText('Niet helemaal. Het goede antwoord: ' + rc.options.find(o => o[0] === rc.correct)[1] + '.');
  await expect(p.locator('#rcfb')).toContainText(rc.fix);
  await expect(p.locator('#rt')).toHaveText(L.rooms[1].title);
  await expect(p.locator('#hudstars .r18-hn')).toHaveText(stars);
  await p.locator('[data-act="go-q"]').click(); await expect(p.locator('#qp')).toHaveText(L.rooms[1].questions[0].prompt);
  await expect(p.locator('#qex')).toHaveText('Voorbeeld, al uitgewerkt: ' + L.rooms[1].questions[0].example); // W10, in its own box under the task
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.cls === t.code).slice(n0);
  expect(ev.filter(e => e.type !== 'room')).toEqual([]); // at most the room event of case 1: Weet je nog? sends nothing
  expect(JSON.stringify(ev)).not.toMatch(/recall|rcq/);
  // right answer before case 3; then a pair far behind the guide time gets no question before case 4
  await toPuzzle(p, L, 'z2b-fenna'); await answerQ(p, await qOf(p, L), false); await p.locator('[data-act="next-q"]').click();
  if (await p.locator('[data-act="bonus-skip"]').count()) await p.locator('[data-act="bonus-skip"]').click();
  await p.locator('#nextroom').click();
  await p.locator(`[data-act="recall"][data-v="${L.rooms[2].recall.correct}"]`).click();
  await expect(p.locator('#rcfb.ok')).toContainText('Goed onthouden!');
  await toPuzzle(p, L, 'z3b-lijst');
  await p.evaluate(() => { window.__skew += 16 * 60000; }); // far behind: case 3 should be done at 13 minutes, the question needs at most 15
  await answerQ(p, await qOf(p, L), false); await p.locator('[data-act="next-q"]').click(); await p.locator('#nextroom').click();
  await expect(p.locator('[data-act="recall"]')).toHaveCount(0);
  await expect(p.locator('#rt')).toHaveText(L.rooms[3].title);
  await expect(p.locator('#rcfb')).toHaveCount(0);
});

test.describe('Weet je nog? on small screens and with axe', () => {
  test.use({ bypassCSP: true });
  test('360 px and 200 % zoom without sideways scroll, buttons 44 px; axe light and dark on the question and the answer', async ({ page, context }) => {
    const t = await teacherStart(page, DIR);
    for (const [vp, scheme] of [[{ width: 360, height: 740 }, 'light'], [{ width: 683, height: 384 }, 'dark']]) {
      const p = await context.newPage(); await p.setViewportSize(vp); await p.emulateMedia({ colorScheme: scheme }); await p.goto(t.link); const L = await lessonData(p);
      await toPuzzle(p, L, 'z1b-route'); await answerQ(p, await qOf(p, L), false); await p.locator('[data-act="next-q"]').click();
      if (await p.locator('[data-act="bonus-skip"]').count()) await p.locator('[data-act="bonus-skip"]').click();
      await p.locator('#nextroom').click(); await expect(p.locator('#rcq')).toBeVisible();
      const check = async name => {
        expect(await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBeLessThanOrEqual(0);
        expect(await p.evaluate(() => [...document.querySelectorAll('#app button:not(.sr)')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 44).map(e => e.dataset.act)), name).toEqual([]);
        expect(await axe(p), name + ' ' + scheme).toEqual([]); };
      await check('question ' + vp.width);
      await p.locator('[data-act="recall"]').first().click(); await check('answer ' + vp.width);
      await p.close();
    }
  });
});
