// Route 18 v1.2 eindbaas "Het spreekuur" (Olivier, 19 Dec 2026; pilotafwijking 4, A13). After the end check, for a pair that opened the cabinet:
// fast items against a clock (true or false, tap, sort and a fake mail of "DUO" in which the pair taps the signs of a fake). Start time from the
// route score (60 s plus 5 per star, at most 120), right +15 s, wrong -5 s, a combo multiplier, a record on this device, a rank. It never takes
// time from the end check (that is already done) and it logs nothing: no event, no field. The start and end check stay byte for byte (see
// route18-v12.spec.mjs); the boss text takes over no check formulation of 5 or more words (checkoverlap.py, make.py check step 5).
import { test, expect, SITE, teacherStart, lessonData, playLesson, playBoss, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const LF = path.join(REPO, 'tools', 'lesfabriek');
const SRC = () => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'route-18.json'), 'utf8'));
const TPL = () => fs.readFileSync(path.join(LF, 'src', 'engine', 'route-18.html.tpl'), 'utf8');
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
async function axe(p) {
  await p.addScriptTag({ content: AXE });
  return p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
    .violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
}
const kind = p => p.evaluate(() => { const e = document.querySelector('[data-boss]'); return e ? e.dataset.boss : 'none'; });
const clockS = async (p, id = 'bossclock') => { const [m, s] = (await p.locator('#' + id).textContent()).trim().split(':').map(Number); return m * 60 + s; };
const pnow = p => p.evaluate(() => Date.now()); // page time (the page clock can run ahead of the test's clock)
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
const itemOf = async (p, L) => { const q = norm(await p.locator('#bq').textContent()); return L.boss.items.find(x => norm(x.text || x.prompt) === q); };
// A pair with a class link (Ja, mock backend) at the intro of the boss; seed: a fixed order of the items.
async function toBoss(page, context, opts = {}) {
  const t = opts.t || await teacherStart(page, 'route-18'); // one class per test: the teacher screen keeps its class code
  const p = await context.newPage();
  await p.addInitScript(s => { window.E18_BOSS_SEED = s; }, opts.seed == null ? 1 : opts.seed);
  if (opts.motion) await p.emulateMedia({ reducedMotion: opts.motion });
  if (opts.scheme) await p.emulateMedia({ colorScheme: opts.scheme });
  if (opts.vp) await p.setViewportSize(opts.vp);
  if (opts.clock) await p.clock.install();
  await p.goto(t.link + (opts.query || ''));
  const L = await lessonData(p);
  const seen = await playLesson(p, L, Object.assign({ stopAt: opts.at || 'boss' }, opts.play || {}));
  return { t, p, L, seen };
}
async function answer(p, L, right) {
  const it = await itemOf(p, L);
  if (it.type === 'tf' || it.type === 'ptf') await p.locator(`[data-act="boss-tf"][data-v="${it.answer === right ? 1 : 0}"]`).click();
  else if (it.type === 'tap') { for (const v of right ? it.correct : [it.options.find(o => !it.correct.includes(o[0]))[0]]) await p.locator(`[data-act="boss-tog"][data-v="${v}"]`).click(); await p.locator('#bossok').click(); }
  else { for (const [id] of it.rows) await p.locator(`input[data-bsort="${id}"][value="${!right && id === it.rows[0][0] ? it.buckets.find(b => b[0] !== it.correct[id])[0] : it.correct[id]}"]`).check(); await p.locator('#bossok').click(); }
  return it;
}

// ---------- the data: facts, sources, the fake mail ----------
test('eindbaas data: four forms, one fake mail with 5 signs and a primary source for each, no DUO look, nothing from the checks', () => {
  const L = SRC(), B = L.boss;
  expect(B).toBeTruthy();
  expect(new Set(B.items.map(x => x.type))).toEqual(new Set(['tf', 'ptf', 'tap', 'sort']));
  expect(B.order.filter(x => x === 'mail')).toHaveLength(1);
  expect(B.order.indexOf('mail')).toBeLessThan(B.order.indexOf('ptf')); // the true-or-false items on the mail come after it
  for (const k of new Set(B.order)) if (k !== 'mail') expect(B.items.filter(x => x.type === k).length, k).toBeGreaterThanOrEqual(B.order.filter(x => x === k).length);
  for (const it of B.items) { expect(it.fix, it.id).toBeTruthy(); expect(it.sources && it.sources.length, it.id).toBeTruthy(); for (const s of it.sources) expect(L.sources[s], it.id + ' ' + s).toBeTruthy(); }
  for (const it of B.items.filter(x => x.type === 'tap')) { expect(it.n).toBe(it.correct.length); expect(it.correct.every(c => it.options.some(o => o[0] === c))).toBe(true); }
  for (const it of B.items.filter(x => x.type === 'sort')) for (const [id] of it.rows) expect(it.buckets.some(b => b[0] === it.correct[id]), it.id).toBe(true);
  expect([B.baseSec, B.perStarSec, B.maxStartSec, B.rightSec, B.wrongSec]).toEqual([60, 5, 120, 15, 5]);
  // the mail: 5 signs (afzender, haast, link, gegevens, taalfout), each with a source from duo.nl, fraudehelpdesk.nl or rijksoverheid.nl
  const M = B.mail, signs = M.parts.filter(x => x[3]);
  expect(signs.map(x => x[0])).toEqual(['from', 'haast', 'link', 'bank', 'taal']);
  expect(M.n).toBe(5);
  for (const s of signs) { expect(s[5].length, s[0]).toBeGreaterThan(0); for (const k of s[5]) expect(L.sources[k].url).toMatch(/^https:\/\/(duo\.nl|www\.fraudehelpdesk\.nl|www\.rijksoverheid\.nl)\//); expect(M._bronnen[s[0]], s[0]).toMatch(/"/); }
  expect(M.parts.filter(x => !x[3]).length).toBeGreaterThanOrEqual(5); // as many parts that are no sign: tapping everything does not pay
  expect(M.stamp).toMatch(/Oefening/);
  const from = signs[0][2].match(/<([^>]+)>/)[1];
  expect(from).toMatch(/^[a-z.]*-[a-z.-]*@gmail\.com$/); // a hyphen: no Gmail address can have one, so it belongs to nobody
  expect(JSON.stringify(M)).not.toMatch(/https?:\/\/|www\./); // no web address in the mail; the login button is no link
  expect(JSON.stringify(B)).not.toMatch(/[–—]| - /);
  // the boss text is lesson text for checkoverlap.py (make.py check step 5)
  const out = execFileSync('python3', ['-I', path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', 'route-18.json')], { encoding: 'utf8' });
  expect(out).toContain('checkoverlap: OK');
  expect(JSON.stringify(B).toLowerCase()).not.toMatch(/premie|zorgverzeker|wordt 18|de sfeer|speciaal voor|voor bezoekers|verder in het mbo/);
});

test('eindbaas code: logs nothing, no logo or picture of DUO, no syntax newer than Chrome 90, record in try/catch', () => {
  const s = TPL(), mod = s.slice(s.indexOf('// ----- Route 18 v1.2 eindbaas'), s.indexOf('  // ----- teacher view -----'));
  expect(mod.length).toBeGreaterThan(5000);
  expect(mod).not.toMatch(/plog\(|LOG\.send|LOG\.flush|tlog\(|fetch\(|sendBeacon/);
  expect(mod).not.toMatch(/<img|<a\s/);
  expect(mod).not.toMatch(/\.at\(|Object\.hasOwn|structuredClone|findLast|\?\.\[/);
  expect(mod).toMatch(/function bossRecRead\(\) \{ try \{/);
  expect(mod).toMatch(/function bossRecWrite\(n\) \{ try \{/);
  const css = s.slice(s.indexOf('/* Route 18 v1.2 eindbaas'), s.indexOf('</style>'));
  expect(css).not.toMatch(/:has\(|@container|:is\(|text-wrap/);
  expect(css).toMatch(/prefers-reduced-motion/);
});

// ---------- the flow ----------
test('after the end check, only with the cabinet open; start time 60 s + 5 per star; nothing is sent during or after the boss; the score in window.E18_BOSS_SCORE', async ({ page, context, mock }) => {
  const { t, p, L, seen } = await toBoss(page, context);
  expect(seen.slice(-3)).toEqual(['open', 'check-end', 'boss']);
  await waitQueueEmpty(p);
  const before = mock.backend.events().filter(e => e.cls === t.code);
  expect(before.map(e => e.type)).toContain('end'); // the end event went before the boss, as without it
  const R = await p.evaluate(() => window.E18_ROUTE_SCORE);
  const want = Math.min(120, Math.round(60 + 5 * R.pts));
  await expect(p.locator('.bx-big')).toContainText(String(want));
  await expect(p.locator('.bx-startbox')).toContainText('plus 5 per ster');
  await expect(p.locator('#bossh')).toBeFocused();
  const types = await playBoss(p, L, { wrong: 4, stay: true });
  expect(types).toContain('mail'); expect(types).toContain('tf'); expect(types).toContain('tap'); expect(types).toContain('sort');
  const S = await p.evaluate(() => window.E18_BOSS_SCORE);
  expect(S.startSec).toBe(want);
  expect(S.score).toBeGreaterThan(0); expect(S.right).toBeGreaterThan(0); expect(S.wrong).toBeGreaterThan(0);
  expect(['Stagiair', 'Assistent', 'Decaan', 'Topdecaan']).toContain(S.rank);
  expect(await p.evaluate(() => Object.isFrozen(window.E18_BOSS_SCORE))).toBe(true);
  await expect(p.locator('#bossrank')).toContainText(S.rank);
  await p.locator('#bossdone').click();
  await expect(p.locator('#bosswin')).toContainText(String(S.score));
  await waitQueueEmpty(p);
  const after = mock.backend.events().filter(e => e.cls === t.code);
  expect(after.length).toBe(before.length); // the boss sent nothing at all
  // a pair that stopped before the cabinet opened gets no boss
  const q = await context.newPage(); await q.goto(t.link); const seen2 = await playLesson(q, L, { stopAt: 'q' });
  await q.locator('[data-act="we-stop"]').first().click(); if (await q.locator('#westopyes').count()) await q.locator('#westopyes').click();
  const seen3 = await playLesson(q, L, {});
  expect(seen2.concat(seen3)).not.toContain('boss');
});

test('time and points: right +15 s and points x the streak (x2 from 3, x3 from 6), wrong -5 s and the fix stays; the mail has its own clock while the main clock waits', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context, { clock: true });
  await p.locator('#bossgo').click();
  await p.clock.pauseAt(await pnow(p) + 1000);
  const c0 = await clockS(p);
  const it1 = await answer(p, L, true); expect(it1.type).toBe('tf');
  expect(await clockS(p)).toBeGreaterThanOrEqual(c0 + 14); expect(await clockS(p)).toBeLessThanOrEqual(c0 + 15);
  await expect(p.locator('#bosspts b')).toHaveText('10');
  const c1 = await clockS(p);
  const it2 = await answer(p, L, false);
  expect(await clockS(p)).toBe(c1 - 5);
  await expect(p.locator('#bossprev')).toContainText(it2.fix);
  await expect(p.locator('#bosscombo')).toContainText('0 op rij');
  await answer(p, L, true); // tap: 10 more
  await expect(p.locator('#bosspts b')).toHaveText('20');
  expect(await kind(p)).toBe('mail');
  const main = await clockS(p), mail0 = await clockS(p, 'mailclock');
  expect(mail0).toBe(L.boss.mail && L.boss.mailSec);
  await p.clock.runFor(5000);
  expect(await clockS(p)).toBe(main); // the main clock waits
  expect(await clockS(p, 'mailclock')).toBeLessThanOrEqual(mail0 - 4);
  await p.locator('[data-act="boss-part"][data-v="subj"]').click(); // no sign: -5 s on the main clock, the streak ends
  expect(await clockS(p)).toBe(main - 5);
  await expect(p.locator('[data-v="subj"] .bx-why')).toContainText('Geen teken');
  await expect(p.locator('[data-v="subj"]')).toHaveAttribute('aria-disabled', 'true');
  const signs = L.boss.mail.parts.filter(x => x[3]).map(x => x[0]);
  for (const [i, id] of signs.entries()) { await p.locator(`[data-act="boss-part"][data-v="${id}"]`).click(); if (i < signs.length - 1) await expect(p.locator('#bossmailn')).toContainText(`${i + 1} van 5`); }
  // streak 1, 2 (x1), 3, 4, 5 (x2): 10 + 10 + 20 + 20 + 20 = 80
  await expect(p.locator('#bosspts b')).toHaveText('100');
  expect(await kind(p)).toBe('mail-review');
  await expect(p.locator('#mailh')).toBeFocused();
  await expect(p.locator('.bx-signs li')).toHaveCount(5);
  await expect(p.locator('.bx-todo')).toContainText('Fraudehelpdesk');
  expect(await clockS(p)).toBe(main - 5 + 15); // all signs found: +15 s
  await p.clock.runFor(8000); expect(await clockS(p)).toBe(main + 10); // the clock stays still while the pair reads
  await p.locator('#bossmailnext').click();
  await expect(p.locator('#bosscombo')).toContainText('×2');
  await p.clock.runFor(3000); expect(await clockS(p)).toBeLessThanOrEqual(main + 8); // and runs again
});

test('pause stops the clock and hides the item; the boss ends at 0:00 with "De tijd is op!", the record stays on this device', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context, { clock: true });
  await p.locator('#bossgo').click(); await p.clock.pauseAt(await pnow(p) + 500);
  const c = await clockS(p);
  await p.locator('#bosspause').click();
  await expect(p.locator('#bq')).toHaveText('Pauze. De klok staat stil.');
  await expect(p.locator('[data-act="boss-tf"]')).toHaveCount(0);
  await expect(p.locator('#bossstop')).toBeVisible();
  await p.clock.runFor(20000);
  await p.locator('#bossresume').click();
  expect(await clockS(p)).toBe(c);
  await p.clock.runFor((c + 2) * 1000);
  expect(await kind(p)).toBe('end');
  await expect(p.locator('#bossh')).toHaveText('De tijd is op!');
  const S = await p.evaluate(() => window.E18_BOSS_SCORE);
  expect(S.reason).toBe('time'); expect(S.score).toBe(0);
  // a second play: a better score becomes the record on this device
  await p.locator('#bossagain').click(); await p.clock.resume();
  for (let i = 0; i < 3; i++) await answer(p, L, true);
  await p.clock.pauseAt(await pnow(p) + 100); await p.clock.runFor(61000); // the mail runs out without a tap: the signs show, the clock waits
  expect(await kind(p)).toBe('mail-review');
  await expect(p.locator('.bx-signs li.missed')).toHaveCount(5);
  await p.locator('#bossmailnext').click(); await p.clock.runFor(200000);
  expect(await kind(p)).toBe('end');
  await expect(p.locator('#bossrec')).toContainText('Nieuw record');
  const rec = await p.evaluate(() => JSON.parse(localStorage.getItem('e18-boss-best-route-18')));
  expect(rec).toEqual({ v: 1, best: (await p.evaluate(() => window.E18_BOSS_SCORE)).score });
  expect(rec.best).toBe(40); // 10 + 10 + 20: the third right in a row counts double
});

test('the class time: less than 30 s left skips the boss with a friendly line; with little time it starts shorter and at once, with a banner; it stops at 24:00', async ({ page, context }) => {
  // skip: the end check ends 20 s before 24:00
  let { t, p, L } = await toBoss(page, context, { clock: true, at: 'check-end' });
  await p.clock.fastForward((24 * 60 - 20) * 1000);
  await playLesson(p, L, { stopAt: 'boss' });
  expect(await kind(p)).toBe('skip');
  await expect(p.locator('[data-boss="skip"]')).toContainText('De eindbaas slaan we nu over');
  await expect(p.locator('#bossgo')).toHaveCount(0);
  await p.locator('#bossdone').click();
  await expect(p.locator('.esc-take')).toBeVisible();
  // shorter: 75 s left, the start time of this route would be 100 s
  ({ p, L } = await toBoss(page, context, { clock: true, at: 'check-end', t }));
  await p.clock.fastForward((24 * 60 - 75) * 1000);
  await playLesson(p, L, { stopAt: 'boss' });
  expect(await kind(p)).toBe('tf'); // little class time: no intro to read, the boss starts at once with a banner
  await expect(p.locator('#bossbanner')).toContainText('De les is bijna om');
  await expect(p.locator('#bq')).toBeFocused();
  const start = Number((await p.locator('#bossbanner').textContent()).match(/(\d+) seconden/)[1]);
  expect(start).toBeGreaterThanOrEqual(30); expect(start).toBeLessThanOrEqual(75);
  for (let i = 0; i < 3; i++) await answer(p, L, true); // the clock grows past the class time (+45 s; the 4th item is the mail)
  await p.clock.runFor(80000);
  expect(await kind(p)).toBe('end');
  await expect(p.locator('#bossh')).toHaveText('De klastimer is op.');
  await expect(p.locator('#bossagain')).toHaveCount(0); // no replay without class time
});

test.describe('storage blocked', () => {
  test.use({ storageMode: 'blocked' });
  test('without storage the boss plays and ends; no record is kept, no error', async ({ page, context }) => {
    const { p, L } = await toBoss(page, context);
    await expect(p.locator('.bx-intro')).toContainText('Nog geen record');
    await playBoss(p, L, { stay: true });
    expect(await kind(p)).toBe('end');
    await expect(p.locator('#bossrec')).toContainText('Nieuw record'); // in memory for this play
    await p.locator('#bossdone').click();
    await expect(p.locator('#bosswin')).toBeVisible();
  });
});

test('keyboard only: true or false, tap, sort and the mail with Tab, Space and Enter; pause with Enter', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context);
  await p.locator('#bossgo').focus(); await p.keyboard.press('Enter');
  await expect(p.locator('#bq')).toBeFocused();
  const tab = async (sel, n = 30) => { for (let i = 0; i < n; i++) { await p.keyboard.press('Tab'); if (await p.evaluate(s => document.activeElement && document.activeElement.matches(s), sel)) return; } throw new Error('not reached by Tab: ' + sel); };
  let it = await itemOf(p, L);
  await tab(`[data-act="boss-tf"][data-v="${it.answer ? 1 : 0}"]`); await p.keyboard.press('Enter');
  await expect(p.locator('#bq')).toBeFocused();
  it = await itemOf(p, L); await tab(`[data-act="boss-tf"][data-v="${it.answer ? 1 : 0}"]`); await p.keyboard.press('Space');
  it = await itemOf(p, L); expect(it.type).toBe('tap');
  for (const v of it.correct) { await tab(`[data-act="boss-tog"][data-v="${v}"]`); await p.keyboard.press('Space'); await expect(p.locator(`[data-act="boss-tog"][data-v="${v}"]`)).toHaveAttribute('aria-pressed', 'true'); }
  await tab('#bossok'); await p.keyboard.press('Enter');
  expect(await kind(p)).toBe('mail');
  for (const id of L.boss.mail.parts.filter(x => x[3]).map(x => x[0])) { await tab(`[data-act="boss-part"][data-v="${id}"]`); await p.keyboard.press('Enter'); }
  await expect(p.locator('#mailh')).toBeFocused();
  await tab('#bossmailnext'); await p.keyboard.press('Enter');
  it = await itemOf(p, L); expect(it.type).toBe('sort');
  for (const [id] of it.rows) { await tab(`input[data-bsort="${id}"]`); const want = it.buckets.findIndex(b => b[0] === it.correct[id]); for (let k = 0; k < want; k++) await p.keyboard.press('ArrowRight'); await p.keyboard.press('Space'); }
  await tab('#bossok'); await p.keyboard.press('Enter');
  await expect(p.locator('#bosspts b')).not.toHaveText('0');
  await p.locator('#bq').focus(); await p.keyboard.press('Shift+Tab'); // back into the bar: the pause button
  for (let i = 0; i < 5 && !(await p.evaluate(() => document.activeElement && document.activeElement.id === 'bosspause')); i++) await p.keyboard.press('Shift+Tab');
  await p.keyboard.press('Enter');
  await expect(p.locator('#bossresume')).toBeFocused();
  await p.keyboard.press('Enter'); await expect(p.locator('#bq')).toBeFocused();
});

test.describe('axe on the boss screens', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected, as in a11y.spec.mjs
  for (const scheme of ['light', 'dark']) {
    test(`axe (${scheme}): open cabinet line, intro, true or false, after a wrong answer, tap, mail, mail with taps, mail review, sort, pause, end, end screen, skip`, async ({ page, context }) => {
      const { p, L } = await toBoss(page, context, { scheme, at: 'open' });
      const check = async name => { await p.waitForTimeout(100); await p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => null)))); expect(await axe(p), name).toEqual([]); }; // every animation settled (the open cabinet scene runs 3.5 s)
      await p.evaluate(() => { const x = document.getElementById('opennext'); if (x) x.hidden = false; });
      await expect(p.locator('#bossopen')).toContainText('de eindbaas, met'); await check('open cabinet with the boss line');
      await playLesson(p, L, { stopAt: 'boss' }); await check('intro');
      await p.locator('#bossgo').click(); await check('true or false');
      await answer(p, L, false); await check('after a wrong answer');
      await answer(p, L, true); await check('tap');
      await answer(p, L, true); await check('mail');
      await p.locator('[data-act="boss-part"][data-v="subj"]').click(); await p.locator('[data-act="boss-part"][data-v="from"]').click(); await check('mail with taps');
      await p.locator('#bossmaildone').click(); await check('mail review');
      await p.locator('#bossmailnext').click(); await check('sort');
      await p.locator('#bosspause').click(); await check('pause'); await p.locator('#bossresume').click();
      await playBoss(p, L, { stay: true }); await check('end');
      await p.locator('#bossdone').click(); await check('end screen with the boss card');
    });
  }
});

test('360 px wide and 200 % zoom: no sideways scroll on any boss screen; buttons at least 44 px high', async ({ page, context }) => {
  let t = null;
  for (const vp of [{ width: 360, height: 740 }, { width: 683, height: 384 }]) {
    const B = await toBoss(page, context, { vp, t }), p = B.p, L = B.L; t = B.t;
    const wide = async name => { const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); expect(w, name + ' at ' + vp.width).toBeLessThanOrEqual(0);
      const small = await p.evaluate(() => [...document.querySelectorAll('#app button:not(.sr), #app .v12-item .opt')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 44).map(e => (e.dataset.act || e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().height)));
      expect(small, name).toEqual([]); };
    await wide('intro');
    await p.locator('#bossgo').click(); await wide('true or false');
    await answer(p, L, true); await answer(p, L, true); await wide('tap');
    await answer(p, L, true); await wide('mail');
    for (const id of L.boss.mail.parts.map(x => x[0])) if (await p.locator(`[data-act="boss-part"][data-v="${id}"][aria-disabled="true"]`).count() === 0 && (await kind(p)) === 'mail') await p.locator(`[data-act="boss-part"][data-v="${id}"]`).click();
    await wide('mail review');
    await p.locator('#bossmailnext').click(); await wide('sort');
    await playBoss(p, L, { stay: true }); await wide('end');
    await p.close();
  }
});

test('reduced motion: the stamp and the clock chip only fade, the score does not count up, no burst', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context, { motion: 'reduce' });
  await p.locator('#bossgo').click();
  await answer(p, L, true);
  const st = await p.evaluate(() => [...document.querySelectorAll('.bx-stamp, .bx-tchip')].map(e => getComputedStyle(e).animationName));
  expect(st.length).toBeGreaterThan(0);
  for (const a of st) expect(a).toBe('bxcalm');
  await playBoss(p, L, { stay: true });
  const S = await p.evaluate(() => window.E18_BOSS_SCORE);
  await expect(p.locator('#bossfinal')).toHaveText(String(S.score)); // at once, no count-up
  expect(await p.locator('.bx-rec .v12-burst').count()).toBe(0);
});

test('teacher: the plan names the eindbaas and stays 45 minutes; the board says eindbaas; the A4 names it and the class record without names', async ({ page }) => {
  const L = SRC();
  const plan = L.teacher.plan;
  expect(Math.max(...plan.map(s => s.to || s.at || 0))).toBe(45);
  expect(plan.find(s => s.title === 'Escape').text).toMatch(/eindbaas/);
  expect(plan.find(s => s.title === 'Stop').text).toMatch(/eindbaas stopt vanzelf/);
  expect(L.teacher.timers).toEqual([24]);
  expect(L.prologue.blocks.map(b => b[0])).toContain('Eindbaas');
  const t = await teacherStart(page, 'route-18');
  await expect(page.locator('#app')).toContainText('eindbaas');
  await page.locator('#tproj').click();
  await expect(page.locator('#app')).toContainText('Archiefkast, eindcheck, eindbaas, daarna Snel klaar?');
  const a4 = execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', path.join(REPO, 'pilotpakket', 'route-18-spelleiderskaart.pdf'), '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  expect(a4).toMatch(/[Ee]indbaas/);
  expect(a4).toMatch(/klasrecord/i);
  expect(a4).toContain('45 minuten');
  expect(a4).not.toContain('4379');
  void t;
});
