// Route 18 v1.2 eindbaas "Het spreekuur" (Olivier, 19 Dec 2026; pilotafwijking 4, A13). After the end check, for a pair that opened the cabinet:
// fast items against a clock (true or false, tap, sort and a fake mail of "DUO" in which the pair taps the signs of a fake). Start time from the
// route score (60 s plus 5 per star, at most 120), right +15 s, wrong -5 s, a combo multiplier, a record on this device, a rank. It never takes
// time from the end check (that is already done) and it logs nothing: no event, no field. The start and end check stay byte for byte (see
// route18-v12.spec.mjs); the boss text takes over no check formulation of 5 or more words (checkoverlap.py, make.py check step 5).
import { test, expect, SITE, teacherStart, lessonData, playLesson, playBoss, waitQueueEmpty, bossLine, bossSlider } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const LF = path.join(REPO, 'tools', 'lesfabriek');
const SRC = () => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'route-18-v13.json'), 'utf8'));
const TPL = () => fs.readFileSync(path.join(LF, 'src', 'engine', 'route-18-v13.html.tpl'), 'utf8');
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
  const t = opts.t || await teacherStart(page, 'route-18-v13'); // one class per test: the teacher screen keeps its class code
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
  else if (it.type === 'line') await bossLine(p, it, !right); // concept-afwijking 11
  else if (it.type === 'slider') await bossSlider(p, it, right ? it.answer : it.answer + (it.near || 0) + 1);
  else { for (const [id] of it.rows) await p.locator(`input[data-bsort="${id}"][value="${!right && id === it.rows[0][0] ? it.buckets.find(b => b[0] !== it.correct[id])[0] : it.correct[id]}"]`).check(); await p.locator('#bossok').click(); }
  return it;
}

// ---------- the data: facts, sources, the fake mail ----------
test('eindbaas data: four forms plus the time line and the slider (concept-afwijking 11), one fake mail with 5 signs and a primary source for each, no DUO look, nothing from the checks', () => {
  const L = SRC(), B = L.boss;
  expect(B).toBeTruthy();
  expect(new Set(B.items.map(x => x.type))).toEqual(new Set(['tf', 'ptf', 'tap', 'sort', 'line', 'slider']));
  expect(B.order.filter(x => x === 'mail')).toHaveLength(1);
  expect(B.order.indexOf('mail')).toBeLessThan(B.order.indexOf('ptf')); // the true-or-false items on the mail come after it
  for (const k of new Set(B.order)) if (k !== 'mail') expect(B.items.filter(x => x.type === k).length, k).toBeGreaterThanOrEqual(B.order.filter(x => x === k).length);
  for (const it of B.items) { expect(it.fix, it.id).toBeTruthy(); expect(it.sources && it.sources.length, it.id).toBeTruthy(); for (const s of it.sources) expect(L.sources[s], it.id + ' ' + s).toBeTruthy(); }
  for (const it of B.items.filter(x => x.type === 'tap')) { expect(it.n).toBe(it.correct.length); expect(it.correct.every(c => it.options.some(o => o[0] === c))).toBe(true); }
  for (const it of B.items.filter(x => x.type === 'sort')) for (const [id] of it.rows) expect(it.buckets.some(b => b[0] === it.correct[id]), it.id).toBe(true);
  expect([B.baseSec, B.perStarSec, B.maxStartSec, B.rightSec, B.wrongSec]).toEqual([60, 5, 120, 15, 5]);
  // MOET 1, MOET 4, ZOU 1 and MOET 5 (review 19 Dec 2026): uitloop 180 s, a wrong true or false costs 15 s, as many true as false items, a win only
  // with 12 of the 16 helped, the clock never above the start time, the mail clock 60 s (as afwijking 4 says)
  expect([B.graceSec, B.introSec, B.wrongTfSec, B.beatMin, B.capAtStart, B.balanceTf, B.mailSec]).toEqual([240, 60, 15, 12, true, true, 60]);
  expect(B.shortSec).toBeUndefined();
  const nTf = B.order.filter(x => x === 'tf').length, tfPool = B.items.filter(x => x.type === 'tf');
  expect(tfPool.filter(x => x.answer).length).toBeGreaterThanOrEqual(Math.ceil(nTf / 2)); expect(tfPool.filter(x => !x.answer).length).toBeGreaterThanOrEqual(Math.ceil(nTf / 2));
  expect(B.order.slice(0, 4)).toEqual(['tf', 'tf', 'tf', 'mail']); // ZOU 1: short items first, then the mail with its own clock: slow pairs reach it
  expect(B.ranks).toEqual([[0, 'Stagiair'], [60, 'Assistent'], [250, 'Decaan'], [500, 'Topdecaan']]); expect(B.rankAcc).toBe(0.5); // MOET 4: a higher rank also needs more than half right
  expect(L.sources.roPhishing.name).toBe('Rijksoverheid, Wat kan ik doen tegen phishing?');
  expect(B.mail._bronnen.opmaak).toMatch(/alleen de naam duo\.nl/);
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
  const out = execFileSync('python3', ['-I', path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', 'route-18-v13.json')], { encoding: 'utf8' });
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
  await expect(p.locator('.v13-bxall')).toContainText('plus 5 per ster'); await expect(p.locator('.v13-bxshort li')).toHaveCount(3);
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
  // a pair that stopped before the cabinet opened gets the mini boss (since 23 Dec 2026, boss.mini), which sends nothing either
  const q = await context.newPage(); await q.goto(t.link); const seen2 = await playLesson(q, L, { stopAt: 'q' });
  await q.locator('[data-act="we-stop"]').first().click(); if (await q.locator('#westopyes').count()) await q.locator('#westopyes').click();
  const seen3 = await playLesson(q, L, { stopAt: 'boss' }); expect(seen2.concat(seen3)).not.toContain('open');
  await expect(q.locator('.bx-mini')).toBeVisible(); await waitQueueEmpty(q); const n = mock.backend.events().filter(e => e.cls === t.code).length;
  await playBoss(q, L, {}); await expect(q.locator('.v13-win')).toBeVisible(); await waitQueueEmpty(q); expect(mock.backend.events().filter(e => e.cls === t.code).length).toBe(n);
});

test('time and points: right +15 s but never above the start time, points x the streak (x2 from 3, x3 from 6); wrong -15 s for true or false and -5 s for the rest, the fix stays; the mail has its own clock while the main clock waits', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context, { clock: true });
  const c0 = Number((await p.locator('.bx-big').textContent()).match(/\d+/)[0]); // the start time
  await p.locator('#bossgo').click();
  await p.clock.pauseAt(await pnow(p) + 1000);
  expect(await clockS(p)).toBe(c0 - 1);
  const it1 = await answer(p, L, true); expect(it1.type).toBe('tf');
  expect(await clockS(p)).toBe(c0); // ZOU 1: +15 s, but never above the start time
  await expect(p.locator('#bosspts b')).toHaveText('10');
  const c1 = await clockS(p);
  const it2 = await answer(p, L, false); expect(it2.type).toBe('tf');
  expect(await clockS(p)).toBe(c1 - 15); // MOET 4: a wrong true or false costs 15 s (a guess is right half the time)
  await expect(p.locator('#bossprev')).toContainText(it2.fix);
  await expect(p.locator('#bosscombo')).toContainText('0 op rij');
  await expect(p.locator('.bx-stamp.no')).toHaveText('−15 s');
  const it3 = await answer(p, L, true); expect(it3.type).toBe('tf');
  expect(await clockS(p)).toBe(c1); // +15 s: back at the start time, not above it
  await expect(p.locator('#bosspts b')).toHaveText('20');
  expect(await kind(p)).toBe('mail');
  const main = await clockS(p), mail0 = await clockS(p, 'mailclock');
  expect(mail0).toBe(L.boss.mailSec); expect(L.boss.mailSec).toBe(60);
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
  await expect(p.locator('#mailh')).toHaveText('Alle 5 gevonden! Er komen 5 seconden bij.'); // +15 s, but only up to the start time
  await expect(p.locator('.bx-signs li')).toHaveCount(5);
  await expect(p.locator('.bx-todo')).toContainText('Fraudehelpdesk');
  expect(await clockS(p)).toBe(main); // all signs found: back at the start time
  await p.clock.runFor(8000); expect(await clockS(p)).toBe(main); // the clock stays still while the pair reads
  await p.locator('#bossmailnext').click();
  await expect(p.locator('#bosscombo')).toContainText('×2');
  const it5 = await itemOf(p, L); expect(it5.type).toBe('ptf'); // the true-or-false items on the mail come right after it
  await p.clock.runFor(3000); expect(await clockS(p)).toBeLessThanOrEqual(main - 2); // and runs again
});

test('MOET 4: blind tapping never beats the boss. Always Waar, the first options, the first box, the mail at once: half the true-or-false items are false, no win below 12 helped, rank Stagiair', async ({ page, context }) => {
  test.setTimeout(300000); // two or three pairs; the time line and the slider take more clicks (concept-afwijking 11)
  let t0 = null;
  for (const [seed, mode] of [[1, 1], [7, 1], [3, 0]]) {
    const { t, p, L } = await toBoss(page, context, { t: t0, clock: true, seed }); t0 = t;
    await expect(p.locator('.v13-bxall .bx-rules')).toContainText('Gokken loont dus niet');
    await p.locator('#bossgo').click(); await p.clock.pauseAt(await pnow(p) + 1000); const tfs = []; // time moves only by 2.5 s per item
    for (let i = 0; i < 60; i++) {
      const k = await kind(p); if (k === 'end' || k === 'none') break;
      await p.clock.fastForward(2500); if ((await kind(p)) !== k) continue;
      if (k === 'tf') { const it = await itemOf(p, L); if (it.type === 'tf') tfs.push(it.answer); await p.locator(`[data-act="boss-tf"][data-v="${mode}"]`).click(); }
      else if (k === 'tap') { const n = Number((await p.locator('.bx-tapn').textContent()).match(/\d+/)[0]); const b = p.locator('[data-act="boss-tog"]'); for (let j = 0; j < n; j++) await b.nth(j).click(); await p.locator('#bossok').click(); }
      else if (k === 'sort') { const names = await p.$$eval('input[data-bsort]', els => [...new Set(els.map(e => e.name))]); for (const nm of names) await p.locator(`input[name="${nm}"]`).first().check(); await p.locator('#bossok').click(); }
      else if (k === 'line') { const n = await p.locator('[data-act="boss-l-pick"]').count(); for (let j = 0; j < n; j++) await p.locator('[data-act="boss-l-put"]').first().click(); await p.locator('#bossok').click(); } // every card on the first pin
      else if (k === 'slider') await p.locator('#bossok').click(); // where the slider starts
      else if (k === 'mail') await p.locator('#bossmaildone').click();
      else if (k === 'mail-review') await p.locator('#bossmailnext').click();
    }
    expect(await kind(p)).toBe('end');
    const S = await p.evaluate(() => window.E18_BOSS_SCORE);
    expect(S.beaten, 'seed ' + seed).toBe(false); expect(S.bonus).toBe(0);
    expect(S.rank, 'seed ' + seed + ' score ' + S.score).toBe('Stagiair');
    await expect(p.locator('#bossh')).not.toHaveText('Eindbaas verslagen!');
    if (tfs.length === L.boss.order.filter(x => x === 'tf').length) expect(tfs.filter(Boolean).length).toBe(tfs.length / 2); // balanceTf
    await p.clock.resume(); await p.close(); // the clock belongs to the context: let it run again for the next pair
  }
});

test('MOET 4: a pair that gets 12 of the 16 right beats the boss; 11 is "De rij is klaar", without the time bonus', async ({ page, context }) => {
  test.setTimeout(300000); // two or three pairs; the time line and the slider take more clicks (concept-afwijking 11)
  let t0 = null;
  for (const [wrongs, beaten] of [[4, true], [5, false]]) {
    const { t, p, L } = await toBoss(page, context, { t: t0, clock: true }); t0 = t;
    await p.locator('#bossgo').click(); let w = 0;
    for (let i = 0; i < 40; i++) {
      const k = await kind(p); if (k === 'end') break;
      if (k === 'mail') { for (const id of L.boss.mail.parts.filter(x => x[3]).map(x => x[0])) await p.locator(`[data-act="boss-part"][data-v="${id}"]`).click(); continue; }
      if (k === 'mail-review') { await p.locator('#bossmailnext').click(); continue; }
      const bad = w < wrongs; if (bad) w++; await answer(p, L, !bad); // the first answers wrong, so the clock has room for the rest
    }
    const S = await p.evaluate(() => window.E18_BOSS_SCORE);
    expect(S.helped).toBe(16 - wrongs); expect(S.beaten).toBe(beaten);
    await expect(p.locator('#bossh')).toHaveText(beaten ? 'Eindbaas verslagen!' : 'De rij is klaar.');
    if (!beaten) { expect(S.bonus).toBe(0); await expect(p.locator('.bx-end .lead')).toContainText('Verslaan lukt vanaf 12'); }
    await p.close();
  }
});

test('pause stops the clock and hides the item; the boss ends at 0:00 with "De tijd is op. Goed gewerkt!", the record stays on this device', async ({ page, context }) => {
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
  await expect(p.locator('#bossh')).toHaveText('De tijd is op. Goed gewerkt!'); await expect(p.locator('#bossrank, #bossrec, #bossfinal')).toHaveCount(0); // r4: nobody helped, so the friendly ending
  const S = await p.evaluate(() => window.E18_BOSS_SCORE);
  expect(S.reason).toBe('time'); expect(S.score).toBe(0);
  // a second play: a better score becomes the record on this device
  await p.locator('#bossagain').click(); await p.clock.resume();
  for (let i = 0; i < 3; i++) await answer(p, L, true);
  await p.clock.pauseAt(await pnow(p) + 1000); await p.clock.runFor(61000); // the mail runs out without a tap: the signs show, the clock waits
  expect(await kind(p)).toBe('mail-review');
  await expect(p.locator('.bx-signs li.missed')).toHaveCount(5);
  await p.locator('#bossmailnext').click(); await p.clock.runFor(200000);
  expect(await kind(p)).toBe('end');
  await expect(p.locator('#bossh')).toHaveText('De tijd is op. Goed gewerkt!'); await expect(p.locator('#bossrec, #bossrank')).toHaveCount(0); // r4: still the lowest rank, so no record on the screen; it is stored below
  const rec = await p.evaluate(() => JSON.parse(localStorage.getItem('e18-boss-best-route-18-v13')));
  expect(rec).toEqual({ v: 1, best: (await p.evaluate(() => window.E18_BOSS_SCORE)).score });
  expect(rec.best).toBe(40); // 10 + 10 + 20: the third right in a row counts double
});

// MOET 1 (review 19 Dec 2026): the start time is fixed when the cabinet opens; after the class timer the boss runs on by the time the pair spent on
// the end check (at most 3 minutes), and the first play always gets its whole start time. So a calm end check costs no boss time.
async function toLockAt(page, context, t, sec, seed = 1) { // a pair at the lock, with the escape clock (from the prologue) at `sec` seconds
  const { p, L } = await toBoss(page, context, { t, clock: true, at: 'pro', seed });
  const esc0 = await pnow(p); await playLesson(p, L, { stopAt: 'lock' });
  await p.clock.fastForward(Math.max(0, esc0 + sec * 1000 - await pnow(p)));
  return { p, L, esc0 };
}
test('MOET 1: the start time is fixed at the open cabinet; after the end check the boss has the class time that was left at the cabinet, however long the end check took (kast at 16:30: end check 150 s or 30 s, both 210 s of boss)', async ({ page, context }) => {
  test.setTimeout(300000); // two or three pairs; the time line and the slider take more clicks (concept-afwijking 11)
  const t = await teacherStart(page, 'route-18-v13'); const windows = [];
  for (const echk of [150, 30]) {
    const { p, L, esc0 } = await toLockAt(page, context, t, 16 * 60 + 30);
    await playLesson(p, L, { stopAt: 'open' });
    const kast = (await pnow(p) - esc0) / 1000;
    const R = await p.evaluate(() => window.E18_ROUTE_SCORE), want = Math.min(120, Math.round(60 + 5 * R.pts));
    await expect(p.locator('#bossopen')).toHaveText(`Eindbaastijd: ${want} seconden. Die staat vast. Neem dus rustig de tijd voor de eindcheck.`);
    await expect(p.locator('#bossopen')).not.toContainText(/snel|haast/i);
    await playLesson(p, L, { stopAt: 'check-end' });
    await expect(p.locator('#app')).not.toContainText(/eindbaas/i); // the end check screen itself: no clock, no boss line (as v1.1)
    await p.clock.fastForward(echk * 1000);
    await playLesson(p, L, { stopAt: 'boss' });
    const fin = (await pnow(p) - esc0) / 1000;
    expect(await kind(p)).toBe('intro');
    await expect(p.locator('.bx-big')).toContainText(String(want));
    await expect(p.locator('.bx-intro')).not.toContainText('De kast ging open toen de klastimer bijna op was');
    await p.locator('#bossgo').click(); await p.clock.pauseAt(await pnow(p) + 1000); // from here time moves only with runFor
    expect(await clockS(p)).toBeGreaterThanOrEqual(want - 1);
    for (let i = 0; i < 40; i++) { // right answers, 20 s apart, so the boss clock never runs out: only the end of the window ends it
      const k = await kind(p); if (k === 'end') break;
      if (k === 'mail-review') { await p.locator('#bossmailnext').click(); continue; }
      await p.clock.runFor(20000); if ((await kind(p)) === 'end') break;
      if (k === 'mail') { for (const id of L.boss.mail.parts.filter(x => x[3]).map(x => x[0])) await p.locator(`[data-act="boss-part"][data-v="${id}"]`).click(); continue; }
      await answer(p, L, true);
    }
    expect(await kind(p)).toBe('end');
    expect((await p.evaluate(() => window.E18_BOSS_SCORE)).reason).toBe('class');
    const end = (await pnow(p) - esc0) / 1000; windows.push(end - fin);
    expect(end - fin).toBeGreaterThanOrEqual(20 * 60 - kast - 2); expect(end - fin).toBeLessThanOrEqual(20 * 60 - kast + 22); // the class time left at the cabinet
    expect(end).toBeLessThanOrEqual(23 * 60 + 22); // here the uitloop is the end check of 150 s
    await expect(p.locator('#bossh')).toHaveText('Tijd voor de nabespreking.');
    await expect(p.locator('#bossagain')).toHaveCount(0); // no replay after the end of the window
    await p.clock.resume(); await p.close();
  }
  expect(Math.abs(windows[0] - windows[1])).toBeLessThanOrEqual(21); // hurrying through the end check buys no boss time
});


test('MOET 1: the cabinet opens late (18:50) and the end check takes 190 s: the boss still gets its 70 s, at once with a banner; with less than 60 s at the cabinet the pair plays the mini boss, and the cabinet says so', async ({ page, context }) => {
  const t = await teacherStart(page, 'route-18-v13');
  let { p, L, esc0 } = await toLockAt(page, context, t, 18 * 60 + 50);
  await playLesson(p, L, { stopAt: 'open' });
  await expect(p.locator('#bossopen')).toHaveText(/^Eindbaastijd: (69|70) seconden\. Die staat vast\. Neem dus rustig de tijd voor de eindcheck\.$/); // the class time left at the cabinet
  const fix = Number((await p.locator('#bossopen').textContent()).match(/(\d+) seconden/)[1]);
  await playLesson(p, L, { stopAt: 'check-end' }); await p.clock.fastForward(190000);
  await playLesson(p, L, { stopAt: 'boss' });
  expect(await kind(p)).toBe('tf'); // little room left: no intro to read, the boss starts at once with a banner
  await expect(p.locator('#bossbanner')).toContainText(`jullie hebben ${fix} seconden`);
  await expect(p.locator('#bq')).toBeFocused();
  await p.clock.runFor(50000); // the first play still runs: it gets its whole start time
  expect((await pnow(p) - esc0) / 1000).toBeGreaterThan(22 * 60 + 40);
  expect(await kind(p)).not.toBe('end');
  await p.clock.runFor(25000);
  expect(await kind(p)).toBe('end');
  // the cabinet opens 20 s before 00:00: no big boss, the mini boss
  ({ p, L } = await toLockAt(page, context, t, 20 * 60 - 20));
  await playLesson(p, L, { stopAt: 'open' });
  await expect(p.locator('#bossopen')).toHaveText('Na de eindcheck: nog één klap, de eindbaas.');
  await playLesson(p, L, { stopAt: 'boss' });
  expect(await kind(p)).toBe('intro'); await expect(p.locator('.bx-mini')).toContainText('60 seconden'); await expect(p.locator('.bx-startbox')).toHaveCount(0);
  await playBoss(p, L, { stay: true }); await expect(p.locator('#bossh')).toHaveText('Eindbaas verslagen!');
  await p.locator('#bossdone').click();
  await expect(p.locator('.esc-take, .v13-win').first()).toBeVisible(); // v1.3: the end screen in three steps
});

// MOET 3 (review 19 Dec 2026): a reload during the boss comes back to the boss, never to the start screen; no second start event; the feedback
// block is reachable after it.
test('MOET 3: a reload on a boss question and on the fake mail comes back paused, with the clock as it is now; then the end screen and the feedback block; one start and one end event', async ({ page, context, mock }) => {
  const { t, p, L } = await toBoss(page, context); // the real clock: a reload is told apart by its navigation type
  page.on('dialog', d => d.accept()); p.on('dialog', d => d.accept()); // the page asks before leaving mid-boss, as mid-escape
  await p.locator('#bossgo').click();
  await answer(p, L, true); await answer(p, L, false);
  const pts = await p.locator('#bosspts b').textContent(), q = norm(await p.locator('#bq').textContent()), c = await clockS(p);
  await p.reload(); await p.waitForFunction(() => document.querySelector('#app') && !document.querySelector('.e18-loading'));
  expect(await kind(p)).toBe('pause');
  await expect(p.locator('form[data-form="start"]')).toHaveCount(0);
  await expect(p.locator('#bossresume')).toBeFocused();
  await expect(p.locator('#bosspts b')).toHaveText(pts);
  expect(await clockS(p)).toBeLessThanOrEqual(c); expect(await clockS(p)).toBeGreaterThanOrEqual(c - 5);
  await p.locator('#bossresume').click();
  expect(norm(await p.locator('#bq').textContent())).toBe(q); // the same item, the same order
  await answer(p, L, true);
  expect(await kind(p)).toBe('mail');
  await p.locator('[data-act="boss-part"][data-v="from"]').click(); await p.locator('[data-act="boss-part"][data-v="subj"]').click();
  await p.reload(); await p.waitForFunction(() => document.querySelector('#app') && !document.querySelector('.e18-loading'));
  expect(await kind(p)).toBe('pause');
  await p.locator('#bossresume').click();
  expect(await kind(p)).toBe('mail');
  await expect(p.locator('[data-v="from"]')).toHaveClass(/sign/); await expect(p.locator('[data-v="subj"]')).toHaveClass(/nosign/);
  await expect(p.locator('#bossmailn')).toContainText('1 van 5');
  for (const id of L.boss.mail.parts.filter(x => x[3]).map(x => x[0]).slice(1)) await p.locator(`[data-act="boss-part"][data-v="${id}"]`).click();
  await playBoss(p, L, { stay: true });
  expect(await kind(p)).toBe('end');
  await p.reload(); await p.waitForFunction(() => document.querySelector('#app') && !document.querySelector('.e18-loading'));
  expect(await kind(p)).toBe('end'); // the boss end screen comes back too
  await p.locator('#bossdone').click();
  const v13 = !!(await p.locator('.v13-win').count()); // Route 18 v1.3 (concept-afwijking 12): the boss card and the feedback on step 1
  await expect(p.locator('[data-act="send-pfb"]')).toBeVisible();
  await expect(p.locator('#bosswin')).toBeVisible();
  await p.reload(); await p.waitForFunction(() => document.querySelector('#app') && !document.querySelector('.e18-loading'));
  if (v13) { // v1.3 (MUST 6, 20 Dec 2026): a reload on the end screen comes back to it, boss card included, in this tab only
    await expect(p.locator('.v13-win #bosswin')).toBeVisible();
    await p.goto(t.link); await p.waitForFunction(() => document.querySelector('#app') && !document.querySelector('.e18-loading'));
  }
  await expect(p.locator('form[data-form="start"]')).toBeVisible(); // after the end screen the record is gone, as without the boss (v1.3: the address opened anew)
  await waitQueueEmpty(p).catch(() => {});
  const ev = mock.backend.events().filter(e => e.cls === t.code);
  expect(ev.filter(e => e.type === 'start')).toHaveLength(1); expect(ev.filter(e => e.type === 'end')).toHaveLength(1);
  // a new tab on the same device does not pick up the boss of another pair
  const q2 = await context.newPage(); await q2.goto(t.link); await q2.waitForFunction(() => document.querySelector('#app') && !document.querySelector('.e18-loading'));
  await expect(q2.locator('form[data-form="start"]')).toBeVisible();
});

test.describe('storage blocked', () => {
  test.use({ storageMode: 'blocked' });
  test('without storage the boss plays and ends; no record is kept, no error', async ({ page, context }) => {
    const { p, L } = await toBoss(page, context);
    await expect(p.locator('.bx-intro')).not.toContainText('Record op dit toestel'); // v1.3 shows a record only when there is one (60 words before the first tap)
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
  const tf = async key => { const it = await itemOf(p, L); expect(['tf', 'ptf']).toContain(it.type); await tab(`[data-act="boss-tf"][data-v="${it.answer ? 1 : 0}"]`); await p.keyboard.press(key); await expect(p.locator('#bq, #mailh')).toBeFocused(); };
  await tf('Enter'); await tf('Space'); await tf('Enter');
  expect(await kind(p)).toBe('mail');
  for (const id of L.boss.mail.parts.filter(x => x[3]).map(x => x[0])) { await tab(`[data-act="boss-part"][data-v="${id}"]`); await p.keyboard.press('Enter'); }
  await expect(p.locator('#mailh')).toBeFocused();
  await tab('#bossmailnext'); await p.keyboard.press('Enter');
  await tf('Enter'); await tf('Enter'); // ptf, tf
  let it = await itemOf(p, L); expect(it.type).toBe('line'); // concept-afwijking 11: the time line with Tab and Enter (the card that is up goes to the pin)
  for (const [id] of it.rows) { await tab(`[data-act="boss-l-pick"][data-v="${id}"]`); await p.keyboard.press('Enter'); await tab(`[data-act="boss-l-put"][data-v="${it.correct[id]}"]`); await p.keyboard.press('Enter');
    await expect(p.locator(`[data-act="boss-l-put"][data-v="${it.correct[id]}"]`)).toBeFocused(); }
  await tab('#bossok'); await p.keyboard.press('Enter');
  await tf('Enter');
  it = await itemOf(p, L); expect(it.type).toBe('slider'); // the slider with the arrow keys
  await tab('[data-vs]'); const v0 = Number(await p.locator('[data-vs]').inputValue());
  for (let k = v0; k < it.answer; k++) await p.keyboard.press('ArrowRight');
  await expect(p.locator('#bsval')).toHaveText(String(it.answer));
  await tab('#bossok'); await p.keyboard.press('Enter');
  await tf('Enter');
  it = await itemOf(p, L); expect(it.type).toBe('tap');
  for (const v of it.correct) { await tab(`[data-act="boss-tog"][data-v="${v}"]`); await p.keyboard.press('Space'); await expect(p.locator(`[data-act="boss-tog"][data-v="${v}"]`)).toHaveAttribute('aria-pressed', 'true'); }
  await tab('#bossok'); await p.keyboard.press('Enter');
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

// Answer right until the given kind of item is on screen (the mail: all signs, then on).
async function until(p, L, want) {
  for (let i = 0; i < 20; i++) {
    const k = await kind(p); if (k === want) return;
    if (k === 'mail') { for (const id of L.boss.mail.parts.filter(x => x[3]).map(x => x[0])) await p.locator(`[data-act="boss-part"][data-v="${id}"]`).click(); continue; }
    if (k === 'mail-review') { await p.locator('#bossmailnext').click(); continue; }
    await answer(p, L, true);
  }
  throw new Error('not reached: ' + want);
}

test.describe('axe on the boss screens', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected, as in a11y.spec.mjs
  for (const scheme of ['light', 'dark']) {
    test(`axe (${scheme}): open cabinet line, intro, true or false, after a wrong answer, tap, mail, mail with taps, mail review, sort, pause, end, end screen, skip`, async ({ page, context }) => {
      const { p, L } = await toBoss(page, context, { scheme, at: 'open' });
      const check = async name => { await p.waitForTimeout(100); await p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => null)))); expect(await axe(p), name).toEqual([]); }; // every animation settled (the open cabinet scene runs 3.5 s)
      await p.evaluate(() => { const x = document.getElementById('opennext'); if (x) x.hidden = false; });
      await expect(p.locator('#bossopen')).toHaveCount(0); await expect(p.locator('#spoedgo')).toHaveCount(1); await check('open cabinet with the spoedzaken'); // the boss time is said when there is no time for spoedzaken (fewer words)
      await playLesson(p, L, { stopAt: 'boss' }); await check('intro');
      await p.locator('#bossgo').click(); await check('true or false');
      await answer(p, L, false); await check('after a wrong answer');
      await until(p, L, 'mail'); await check('mail');
      await p.locator('[data-act="boss-part"][data-v="subj"]').click(); await p.locator('[data-act="boss-part"][data-v="from"]').click(); await check('mail with taps');
      await p.locator('#bossmaildone').click(); await check('mail review');
      await p.locator('#bossmailnext').click(); await until(p, L, 'tap'); await check('tap');
      await until(p, L, 'sort'); await check('sort');
      await p.locator('#bosspause').click(); await check('pause'); await p.locator('#bossresume').click();
      await playBoss(p, L, { stay: true }); await check('end');
      await p.locator('#bossdone').click(); await check('end screen with the boss card');
    });
  }
  test('axe during the stamp and the clock chip (650 ms, ZOU 8): their text keeps full contrast, they never fade', async ({ page, context }) => {
    const { p, L } = await toBoss(page, context, { clock: true });
    await p.locator('#bossgo').click();
    for (const right of [false, true, false]) {
      await answer(p, L, right); await p.clock.runFor(300); // half way through the 650 ms
      const vis = await p.evaluate(() => [...document.querySelectorAll('.bx-stamp, .bx-tchip')].map(e => ({ o: getComputedStyle(e).opacity, a: getComputedStyle(e).animationName })));
      expect(vis.length).toBeGreaterThan(0); for (const v of vis) expect(v.o).toBe('1');
      const bad = (await axe(p)).filter(v => v.id === 'color-contrast'); expect(bad, 'during the stamp').toEqual([]);
    }
  });
});

test('360 px wide and 200 % zoom: no sideways scroll on any boss screen; buttons at least 44 px high', async ({ page, context }) => {
  test.setTimeout(300000); // two pairs; the time line and the slider take more clicks (concept-afwijking 11)
  let t = null;
  for (const vp of [{ width: 360, height: 740 }, { width: 683, height: 384 }]) {
    const B = await toBoss(page, context, { vp, t }), p = B.p, L = B.L; t = B.t;
    const wide = async name => { const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); expect(w, name + ' at ' + vp.width).toBeLessThanOrEqual(0);
      const small = await p.evaluate(() => [...document.querySelectorAll('#app button:not(.sr), #app .v12-item .opt')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 44).map(e => (e.dataset.act || e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().height)));
      expect(small, name).toEqual([]); };
    await wide('intro');
    await p.locator('#bossgo').click(); await wide('true or false');
    await until(p, L, 'mail'); await wide('mail');
    for (const id of L.boss.mail.parts.map(x => x[0])) if (await p.locator(`[data-act="boss-part"][data-v="${id}"][aria-disabled="true"]`).count() === 0 && (await kind(p)) === 'mail') await p.locator(`[data-act="boss-part"][data-v="${id}"]`).click();
    await wide('mail review');
    await p.locator('#bossmailnext').click(); await until(p, L, 'tap'); await wide('tap');
    await until(p, L, 'sort'); await wide('sort');
    await playBoss(p, L, { stay: true }); await wide('end');
    await p.close();
  }
});

test('reduced motion: the stamp and the clock chip stand still (no fade, no move), the score does not count up, no burst', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context, { motion: 'reduce' });
  await p.locator('#bossgo').click();
  await answer(p, L, false); // -15 s: a stamp and a clock chip
  const st = await p.evaluate(() => [...document.querySelectorAll('.bx-stamp, .bx-tchip')].map(e => getComputedStyle(e).animationName));
  expect(st.length).toBe(2);
  for (const a of st) expect(a).toBe('none');
  await playBoss(p, L, { stay: true });
  const S = await p.evaluate(() => window.E18_BOSS_SCORE);
  await expect(p.locator('#bossfinal')).toHaveText(String(S.score)); // at once, no count-up
  expect(await p.locator('.bx-rec .v12-burst').count()).toBe(0);
});

test('teacher: the plan names the eindbaas for every pair and stays 45 minutes; the end check runs to minute 30, the debrief to 35; the board has no rush to the end check', async ({ page }) => {
  const L = SRC(), plan = L.teacher.plan, of = x => plan.find(s => s.title === x);
  expect(Math.max(...plan.map(s => s.to || s.at || 0))).toBe(45);
  expect(of('Escape').text).toMatch(/eindbaas/);
  expect(of('Eindcheck').text).toMatch(/elk tweetal de eindbaas, ook wie de kast niet opende/); expect(of('Eindcheck').text).toMatch(/staat vast bij de open kast, dus de eindcheck mag rustig/);
  expect([of('Eindcheck').from, of('Eindcheck').to, of('Papierberg en nabespreken').from, of('Papierberg en nabespreken').to]).toEqual([26, 30, 30, 35]);
  expect(L.boss.graceSec).toBe((of('Eindcheck').to - 26) * 60); // the big boss ends at the latest when the debrief starts
  expect(L.teacher.timers).toEqual([20]);
  await teacherStart(page, 'route-18-v13');
  await expect(page.locator('#app')).toContainText('eindbaas');
  await page.locator('#tproj').click();
  await expect(page.locator('.p-after')).toContainText('Archiefkast open');
  await expect(page.locator('.p-view')).not.toContainText(/eindcheck, eindbaas|eindbaas: klaar/i);
});

test('the A4 of the teacher is the card of this version: 20 minutes, the statements, a calm end check, no code', () => {
  const a4 = execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', path.join(REPO, 'route-18-v13', 'spelleiderskaart.pdf'), '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  expect(a4).toMatch(/[Ee]indbaas/); expect(a4).toMatch(/Papierberg/); expect(a4).toContain('45 minuten'); expect(a4).toContain('20 minuten'); expect(a4).not.toContain('24 minuten');
  expect(a4).toMatch(/[Nn]eem de tijd/); expect(a4).not.toMatch(/[Aa]lle vier kloppen niet/); expect(a4).not.toMatch(/klasrecord/i); expect(a4).not.toContain('4379');
  // the eindbaas after the end check, a short one too, and the Papierberg by hands, without names
  expect(a4).toContain('elke ster geeft 5 seconden extra'); expect(a4).toContain('45 tot 60 seconden');
  expect(a4).toMatch(/Eerst de eindcheck.*Dan speelt elk tweetal de eindbaas/);
  expect(a4).toContain('PAPIERBERG (handen)'); expect(a4).toContain('geen namen bij de Papierberg');
});
