// Route 18 v1.2 "Het kantoor van de decaan" (pilotafwijking 4, controlekamer 18 Dec 2026). Four cases with puzzles in four forms (sort, spot,
// choice or chat answer, two sentences), a prologue, a note with a digit per case, bonus puzzles for pairs ahead of the guide time and the cabinet
// (archiefkast) whose code follows the planner: 4379. What is measured stays byte for byte as v1.0 and v1.1: the start and end check (sha256 below),
// the shape of every event, tools/e18_analyse.py and the lock code 4379. New case and puzzle ids, so per-question tables of the versions never mix.
// No room text takes over a check formulation of 5 or more words (tools/lesfabriek/checkoverlap.py).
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
const PAGE = () => fs.readFileSync(path.join(REPO, 'route-18', 'index.html'), 'utf8');
const SRC = () => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'route-18.json'), 'utf8'));
const tpl = f => fs.readFileSync(path.join(LF, 'src', 'engine', f), 'utf8');
const readOk = p => p.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]'), null, { timeout: 15000 });
const qOf = async (p, L) => findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent()).Q;
const pin = (p, name, value) => p.addInitScript(([n, v]) => { Object.defineProperty(window, n, { configurable: true, get: () => v, set: () => {} }); }, [name, value]);
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
async function axe(p) {
  await p.addScriptTag({ content: AXE });
  return p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
    .violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
}
// Play until the given puzzle (id) is on screen, everything right first time.
async function toPuzzle(p, L, id, opts = {}) {
  for (let i = 0; i < 80; i++) {
    if (await p.locator('#qp').count() && !(await p.locator('[data-act="next-q"]').count())) { const Q = await qOf(p, L); if (Q.id === id) return Q; await answerQ(p, Q, false); continue; }
    if (await p.locator('[data-act="next-q"]').count()) { await p.locator('[data-act="next-q"]').click(); continue; }
    if (await p.locator('#progo').count()) { await p.locator('#progo').click(); continue; }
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
  await page.goto(SITE() + 'route-18/');
  const v = await page.evaluate(() => window.E18_BUILD.version);
  expect(v).toMatch(/^route-18-v1\.2-20261218-[0-9a-f]{7}$/);
  const man = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'));
  expect(man['route-18'].build).toBe(v);
  const shared = crypto.createHash('sha1').update(tpl('belasting-terug.html.tpl'), 'utf8').digest('hex');
  for (const [k, e] of Object.entries(man).filter(([, e]) => e.engine === 'belasting-terug.html.tpl')) expect(e.engine_sha1, k).toBe(shared);
  // the whitelist of event types and fields is the same text as in v1.1 (the reserve template) and in the shared engine
  const types = s => s.slice(s.indexOf('  const TYPES = {'), s.indexOf('  function clean('));
  expect(types(tpl('route-18.html.tpl'))).toBe(types(tpl('route-18-v11.html.tpl')));
  expect(types(tpl('route-18.html.tpl'))).toBe(types(tpl('belasting-terug.html.tpl')));
  // the lesson blob stays on one line, followed by a newline (the regex of tools/e18_analyse.py)
  expect(PAGE()).toMatch(/window\.E18_LESSON=\{.*\};\n/);
  expect(fs.readFileSync(path.join(REPO, 'tools', 'e18_analyse.py'), 'utf8')).toContain('E18_LESSON');
});

test('no lesson on the test: no room text takes over a check formulation of 5 or more words (checkoverlap.py, per check question)', () => {
  const out = execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', 'route-18.json')], { encoding: 'utf8' });
  for (const id of ['C1', 'C2', 'C3', 'C4', 'XA', 'B1', 'B2', 'B3', 'B4', 'XB']) expect(out, id).toMatch(new RegExp('^' + id + '( \\(c\\))? +5 +0 +0 +OK$', 'm'));
  expect(out).toContain('checkoverlap: OK');
  // and the script does find overlap: v1.1 (the reserve) took over formulations of C1, C2, C3, C4, B3 and B4
  let v11 = '';
  try { execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', 'route-18-v11.json')], { encoding: 'utf8' }); } catch (e) { v11 = String(e.stdout); }
  expect(v11).toMatch(/^C1 +5 +[1-9]/m);
  expect(v11).toMatch(/^B4 +5 +\d+ +[1-9]/m);
});

test('v1.2 plays through: right first time, wrong first, wrong twice with hints; every event passes the whitelist', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'route-18');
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
