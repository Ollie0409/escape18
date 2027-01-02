// Eindbaas forms (concept-afwijking 11, 20 Dec 2026): Veeg (true or false as a card to swipe; the two buttons and the arrow keys do the same),
// Tijdlijn (cards on dated pins) and Schuif (a number on a slider, "Bijna" for close). The views live in tools/lesfabriek/src/vormen/ and are
// copied into the template by tools/lesfabriek/vormen.py; each form is on only when the lesson data asks for it (Route 18 does, Verzekerd not).
// The boss still sends nothing, the checks stay byte for byte (route18-v12.spec.mjs) and the boss text takes over no check phrase (checkoverlap.py).
import { test, expect, teacherStart, lessonData, playLesson, playBoss, waitQueueEmpty, bossLine, bossSlider } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const LF = path.join(REPO, 'tools', 'lesfabriek');
const SHOTS = process.env.E18_SHOTS || path.resolve(new URL('../../../../e18test-report/screens/', import.meta.url).pathname);
const SRC = slug => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', slug + '.json'), 'utf8'));
const TPL = () => fs.readFileSync(path.join(LF, 'src', 'engine', 'route-18-v13.html.tpl'), 'utf8');
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
async function axe(p) {
  await p.addScriptTag({ content: AXE });
  return p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
    .violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
}
const kind = p => p.evaluate(() => { const e = document.querySelector('[data-boss]'); return e ? e.dataset.boss : 'none'; });
const clockS = async (p, id = 'bossclock') => { const [m, s] = (await p.locator('#' + id).textContent()).trim().split(':').map(Number); return m * 60 + s; };
const pnow = p => p.evaluate(() => Date.now());
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
const itemOf = async (p, L) => { const q = norm(await p.locator('#bq').textContent()); return L.boss.items.find(x => norm(x.text || x.prompt) === q); };
const pts = async p => Number(await p.locator('#bosspts b').textContent());
const reloaded = p => p.waitForFunction(() => document.querySelector('#app') && !document.querySelector('.e18-loading'));
async function toBoss(page, context, opts = {}) {
  const t = opts.t || await teacherStart(page, opts.slug || 'route-18-v13');
  const p = await context.newPage();
  await p.addInitScript(s => { window.E18_BOSS_SEED = s; }, opts.seed == null ? 1 : opts.seed);
  if (opts.motion) await p.emulateMedia({ reducedMotion: opts.motion });
  if (opts.scheme) await p.emulateMedia({ colorScheme: opts.scheme });
  if (opts.vp) await p.setViewportSize(opts.vp);
  if (opts.clock) await p.clock.install();
  await p.goto(t.link);
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'boss' });
  return { t, p, L };
}
async function answer(p, L, right) {
  const it = await itemOf(p, L);
  if (it.type === 'tf' || it.type === 'ptf') await p.locator(`[data-act="boss-tf"][data-v="${it.answer === right ? 1 : 0}"]`).click();
  else if (it.type === 'tap') { for (const v of right ? it.correct : [it.options.find(o => !it.correct.includes(o[0]))[0]]) await p.locator(`[data-act="boss-tog"][data-v="${v}"]`).click(); await p.locator('#bossok').click(); }
  else if (it.type === 'line') await bossLine(p, it, !right);
  else if (it.type === 'slider') await bossSlider(p, it, right ? it.answer : it.answer + (it.near || 0) + 1);
  else { for (const [id] of it.rows) await p.locator(`input[data-bsort="${id}"][value="${!right && id === it.rows[0][0] ? it.buckets.find(b => b[0] !== it.correct[id])[0] : it.correct[id]}"]`).check(); await p.locator('#bossok').click(); }
  return it;
}
async function until(p, L, want) {
  for (let i = 0; i < 20; i++) {
    const k = await kind(p); if (k === want) return;
    if (k === 'mail') { for (const id of L.boss.mail.parts.filter(x => x[3]).map(x => x[0])) await p.locator(`[data-act="boss-part"][data-v="${id}"]`).click(); continue; }
    if (k === 'mail-review') { await p.locator('#bossmailnext').click(); continue; }
    await answer(p, L, true);
  }
  throw new Error('not reached: ' + want);
}
const center = async loc => { const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
async function mouseDrag(p, loc, dx, dy = 0, steps = 12) { const c = await center(loc); await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x + dx, c.y + dy, { steps }); await p.mouse.up(); }

// ---------- data and code ----------
test('vormen: data of Route 18 (swipe, one time line, one slider, same 16 places and mail), sources, no dashes; Verzekerd has none of it; module in sync and clean', () => {
  const L = SRC('route-18-v13'), B = L.boss;
  expect(B.swipe).toBe(true);
  expect(B.order).toHaveLength(16); expect(B.order.slice(0, 4)).toEqual(['tf', 'tf', 'tf', 'mail']);
  expect(B.order.indexOf('line')).toBe(6); expect(B.order.indexOf('slider')).toBe(8); // places a havo 4 pair reaches in the time model
  expect(B.order.filter(x => x === 'tf')).toHaveLength(8); // as many true-or-false places as before
  expect([B.beatMin, B.baseSec, B.perStarSec, B.maxStartSec, B.rightSec, B.wrongSec, B.wrongTfSec, B.mailSec, B.graceSec]).toEqual([12, 60, 5, 120, 15, 5, 15, 60, 240]); // graceSec 240 since 23 Dec 2026: the end check has until minute 30
  const line = B.items.filter(x => x.type === 'line'), sl = B.items.filter(x => x.type === 'slider');
  expect(line).toHaveLength(1); expect(sl).toHaveLength(1);
  for (const it of line) {
    expect(it.rows.length).toBeGreaterThanOrEqual(2); expect(it.buckets.length).toBeGreaterThan(it.rows.length - 1);
    for (const [id] of it.rows) expect(it.buckets.some(b => b[0] === it.correct[id]), id).toBe(true);
    expect(new Set(it.rows.map(r => it.correct[r[0]])).size).toBe(it.rows.length); // a different date for each card
    expect(it.buckets.some(b => !Object.values(it.correct).includes(b[0]))).toBe(true); // one pin is a decoy (1 februari)
  }
  for (const it of sl) {
    expect(it.min).toBeLessThan(it.answer); expect(it.answer).toBeLessThan(it.max); expect(it.start).not.toBe(it.answer);
    expect(Math.abs(it.start - it.answer)).toBeGreaterThan(it.near); // where the slider starts is never close
    expect(Number.isInteger((it.answer - it.min) / it.step)).toBe(true);
  }
  for (const it of [...line, ...sl]) { expect(it.fix).toBeTruthy(); expect(it.sources.length).toBeGreaterThan(0); for (const s of it.sources) expect(L.sources[s], s).toBeTruthy(); expect(it._bron).toMatch(/Geen nieuw feit/); }
  expect(B.items.some(x => x.id === 'b-21' || x.id === 'b-datum')).toBe(false); // the old items these replace: no doubles in one play
  const tf = B.items.filter(x => x.type === 'tf'); expect(tf.filter(x => x.answer).length).toBeGreaterThanOrEqual(4); expect(tf.filter(x => !x.answer).length).toBeGreaterThanOrEqual(4);
  const pupil = JSON.stringify(B, (k, v) => k.startsWith('_') ? undefined : v);
  expect(pupil).not.toMatch(/[\u2013\u2014]/);
  const V = SRC('verzekerd').boss; // Verzekerd plays its boss as before: no form is on
  expect(V.swipe).toBeUndefined(); expect(V.order).not.toContain('line'); expect(V.order).not.toContain('slider');
  // the copy in the template equals the source, and the CSP style hashes fit
  expect(execFileSync('python3', [path.join(LF, 'vormen.py'), 'check'], { encoding: 'utf8' })).toMatch(/OK/);
  const s = TPL(), a = s.indexOf('  // ===== E18 vormen v1 begin'), mod = s.slice(a, s.indexOf('  // ===== E18 vormen v1 end', a));
  expect(mod.length).toBeGreaterThan(5000);
  expect(mod).not.toMatch(/plog\(|LOG\.|tlog\(|fetch\(|sendBeacon|localStorage|sessionStorage/); // a view sends and keeps nothing
  expect(mod).not.toMatch(/\.at\(|Object\.hasOwn|structuredClone|findLast|\?\.\[/);
  expect(mod).not.toMatch(/ style="/); // CSP: no inline style attribute; positions go through the CSSOM
  const strings = s.slice(s.indexOf('bxSwipeK:'), s.indexOf('bxSayNear:') + 80);
  expect(strings).not.toMatch(/[\u2013\u2014]/);
  const css = s.slice(s.indexOf('/* ===== E18 vormen v1 begin'), s.indexOf('/* ===== E18 vormen v1 end'));
  expect(css).not.toMatch(/:has\(|@container|:is\(|text-wrap|opacity/); expect(css).toMatch(/prefers-reduced-motion/);
});

// ---------- Veeg ----------
test('Veeg: a mouse drag to the right answers Waar, to the left Niet waar; a short drag springs back; the arrow keys answer (a held key once); the hint on the first two cards', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context);
  await expect(p.locator('.v13-bxall .bx-rules')).toContainText('een tijdlijn en een schuif');
  await p.locator('#bossgo').click();
  await expect(p.locator('#bosscard')).toBeVisible(); await expect(p.locator('.vf-hint')).toContainText('Veeg de kaart naar rechts');
  await expect(p.locator('.vf-wide')).toBeVisible(); // a wide screen: the line about the arrow keys
  // the buttons: left Niet waar, right Waar, with the arrows hidden from a screen reader
  await expect(p.locator('.vf-bl')).toHaveAttribute('data-v', '0'); await expect(p.locator('.vf-br')).toHaveAttribute('data-v', '1');
  expect(norm(await p.locator('.vf-bl').evaluate(b => { const c = b.cloneNode(true); c.querySelectorAll('[aria-hidden]').forEach(x => x.remove()); return c.textContent; }))).toBe('Niet waar');
  // a short drag: nothing happens, the card is back
  let it = await itemOf(p, L); await mouseDrag(p, p.locator('#bosscard'), 30); await p.waitForTimeout(350);
  expect((await itemOf(p, L)).id).toBe(it.id); expect(await p.locator('#bosscard').evaluate(c => c.style.transform)).toBe('');
  // a long drag to the side of the right answer
  const before = await pts(p);
  await mouseDrag(p, p.locator('#bosscard'), it.answer ? 260 : -260);
  await expect(p.locator('#bosspts b')).toHaveText(String(before + 10));
  await expect(p.locator('#bq')).toBeFocused();
  // the arrow key of the wrong answer: one press is one answer, a held key does not answer the next card
  it = await itemOf(p, L); expect(it.type).toBe('tf');
  await p.keyboard.down(it.answer ? 'ArrowLeft' : 'ArrowRight');
  await p.locator('#bossprev').waitFor(); await expect(p.locator('#bossprev')).toContainText(it.fix);
  const next = await itemOf(p, L);
  await p.keyboard.down(it.answer ? 'ArrowLeft' : 'ArrowRight'); // auto-repeat (repeat: true)
  await p.keyboard.up(it.answer ? 'ArrowLeft' : 'ArrowRight');
  expect((await itemOf(p, L)).id).toBe(next.id);
  await expect(p.locator('.vf-hint')).toHaveCount(0); // two cards answered: the hint is gone
  await p.keyboard.press(next.answer ? 'ArrowRight' : 'ArrowLeft');
  expect(await kind(p)).toBe('mail'); // the arrows do nothing in the mail
  const k0 = await p.locator('#bossmailn').textContent(); await p.keyboard.press('ArrowRight'); await expect(p.locator('#bossmailn')).toHaveText(k0);
});

test.describe('a phone with a touch screen', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  test('Veeg with a finger: a sideways swipe answers, an up and down swipe scrolls and answers nothing; the time line takes taps', async ({ page, context }) => {
    const { p, L } = await toBoss(page, context);
    await p.locator('#bossgo').tap();
    const cdp = await context.newCDPSession(p);
    const swipe = async (dx, dy) => { const c = await center(p.locator('#bosscard'));
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y }] });
      for (let i = 1; i <= 10; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: c.x + dx * i / 10, y: c.y + dy * i / 10 }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(150); };
    await expect(p.locator('.vf-wide')).toBeHidden(); // no line about a keyboard on a phone
    let it = await itemOf(p, L);
    await swipe(0, -160); expect((await itemOf(p, L)).id).toBe(it.id); // up and down: no answer
    await swipe(it.answer ? 200 : -200, 10);
    await expect(p.locator('#bosspts b')).toHaveText('10');
    it = await itemOf(p, L); await swipe(it.answer ? -200 : 200, 0); // the wrong side
    await expect(p.locator('#bossprev')).toContainText(it.fix);
    await until(p, L, 'line');
    const L1 = L.boss.items.find(x => x.type === 'line');
    for (const [id] of L1.rows) { await p.locator(`[data-act="boss-l-pick"][data-v="${id}"]`).tap(); await p.locator(`[data-act="boss-l-put"][data-v="${L1.correct[id]}"]`).tap(); }
    const b = await pts(p); await p.locator('#bossok').tap();
    expect(await pts(p)).toBeGreaterThan(b);
  });
});

// ---------- Tijdlijn ----------
test('Tijdlijn: the first card is up, a tap on a pin puts it there and the next card is up; a tap on a placed card moves it; Klaar too early asks for the rest; a mouse drag works; wrong shows the fix', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context, { clock: true });
  await p.locator('#bossgo').click(); await until(p, L, 'line');
  const it = await itemOf(p, L); expect(it.type).toBe('line');
  const card = id => p.locator(`[data-act="boss-l-pick"][data-v="${id}"]`), pin = id => p.locator(`[data-act="boss-l-put"][data-v="${id}"]`);
  const [a, b, c] = it.rows.map(r => r[0]);
  await expect(card(a)).toHaveAttribute('aria-pressed', 'true'); await expect(p.locator('#blturn')).toContainText('Aan de beurt: ' + it.rows[0][1]);
  await expect(p.locator('.vl-end')).toContainText(it.end);
  await p.locator('#bossok').click(); await expect(p.locator('#bosserr')).toHaveText('Zet eerst elke kaart op de tijdlijn.'); // Klaar too early: no answer
  expect((await itemOf(p, L)).id).toBe(it.id);
  await pin('feb').click(); // the decoy pin
  await expect(p.locator('#bosserr')).toBeHidden();
  await expect(p.locator('[data-vl-slot="feb"] .vl-here [data-v="' + a + '"]')).toHaveCount(1);
  await expect(pin('feb')).toBeFocused(); await expect(card(b)).toHaveAttribute('aria-pressed', 'true'); // the next card is up
  await expect(p.locator('#bosslive')).toContainText(`${it.rows[0][1]} staat nu bij 1 februari.`);
  // move the card on the line: tap it, then its pin
  await card(a).click(); await expect(card(a)).toHaveAttribute('aria-pressed', 'true'); await expect(card(a)).toBeFocused();
  await pin(it.correct[a]).click();
  await expect(p.locator(`[data-vl-slot="${it.correct[a]}"] .vl-here [data-v="${a}"]`)).toHaveCount(1); await expect(p.locator('[data-vl-slot="feb"] .vl-here li')).toHaveCount(0);
  // a mouse drag from the tray onto a pin (the wrong one, on purpose)
  const wrongPin = it.buckets.find(x => x[0] !== it.correct[b] && x[0] !== 'feb')[0];
  const from = await center(card(b)), to = await center(pin(wrongPin));
  await p.mouse.move(from.x, from.y); await p.mouse.down(); await p.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 6 });
  await expect(p.locator('.vl-ghost')).toHaveCount(1); await p.mouse.move(to.x, to.y, { steps: 6 });
  await expect(p.locator(`[data-vl-slot="${wrongPin}"]`)).toHaveClass(/vl-over/);
  await p.mouse.up();
  await expect(p.locator('.vl-ghost')).toHaveCount(0);
  await expect(p.locator(`[data-vl-slot="${wrongPin}"] .vl-here [data-v="${b}"]`)).toHaveCount(1);
  await expect(card(b)).toHaveAttribute('aria-pressed', 'false'); await expect(card(c)).toHaveAttribute('aria-pressed', 'true'); // the click after the drag did not pick it
  await pin(it.correct[c]).click(); await expect(p.locator('#blturn')).toHaveText('Alles staat op de tijdlijn. Klopt het? Tik op Klaar.');
  await p.clock.pauseAt(await pnow(p) + 1000); const c0 = await clockS(p), s0 = await pts(p);
  await p.locator('#bossok').click(); // one card wrong: wrong, -5 s, the fix stays
  expect(await clockS(p)).toBe(c0 - 5); expect(await pts(p)).toBe(s0);
  await expect(p.locator('#bossprev')).toContainText(it.why?.[`${b}:${wrongPin}`] || it.fix); // one card wrong: the reason for that card
});

// ---------- Schuif ----------
test('Schuif: - and + and the arrow keys; exact is right (+15 s, points); Bijna is half the points, no time, the streak stays; further off is wrong (-5 s); the reveal shows both values', async ({ page, context }) => {
  test.setTimeout(420000); // three plays of the whole escape
  let t0 = null;
  for (const mode of ['exact', 'near', 'off']) {
    const { t, p, L } = await toBoss(page, context, { clock: true, t: t0 }); t0 = t;
    await p.locator('#bossgo').click(); await until(p, L, 'slider');
    const it = await itemOf(p, L); expect(it.type).toBe('slider');
    await expect(p.locator('#bsval')).toHaveText(String(it.start)); await expect(p.locator('[data-vs]')).toHaveAttribute('aria-valuetext', `${it.start} ${it.unit}`);
    await expect(p.locator('[data-vs]')).toHaveAttribute('aria-labelledby', 'bq');
    await p.locator('#bsinc').click(); await expect(p.locator('#bsval')).toHaveText(String(it.start + 1));
    await p.locator('#bsdec').click(); await p.locator('#bsdec').click(); await expect(p.locator('#bsval')).toHaveText(String(it.start - 1));
    await p.locator('[data-vs]').focus(); await p.keyboard.press('Home'); await expect(p.locator('#bsval')).toHaveText(String(it.min));
    await p.locator('#bsdec').click(); await expect(p.locator('#bsval')).toHaveText(String(it.min)); // never below the end
    const want = mode === 'exact' ? it.answer : mode === 'near' ? it.answer - it.near : it.answer - it.near - 1;
    await p.locator('[data-vs]').focus(); for (let k = it.min; k < want; k++) await p.keyboard.press('ArrowRight');
    await expect(p.locator('#bsval')).toHaveText(String(want)); await expect(p.locator('[data-vs]')).toHaveAttribute('aria-valuetext', `${want} ${it.unit}`);
    await p.clock.pauseAt(await pnow(p) + 1000); await p.clock.runFor(25000); // 25 s gone, so +15 s fits under the start time
    // and under the dropping cap (capDropSec per pupil before this one): on a fast machine the pair reaches the slider with more time left
    const cap = Number(L.boss.maxStartSec || 120) - Number(L.boss.capDropSec || 0) * L.boss.order.indexOf('slider');
    if (await clockS(p) + 15 > cap) await p.clock.runFor((await clockS(p) + 15 - cap) * 1000);
    const c0 = await clockS(p), s0 = await pts(p), streak0 = norm(await p.locator('#bosscombo').textContent());
    await p.locator('#bossok').click();
    if (mode === 'exact') { expect(await clockS(p)).toBe(c0 + 15); expect(await pts(p)).toBeGreaterThanOrEqual(s0 + 10); await expect(p.locator('.bx-stamp')).toHaveText(/^Goed! \+/); await expect(p.locator('.bx-rv')).toHaveCount(0); }
    if (mode === 'near') {
      expect(await clockS(p)).toBe(c0); await expect(p.locator('#bosscombo')).toHaveText(streak0); // no time, the streak stays
      const m = Number(streak0.match(/×(\d)/)[1]); expect(await pts(p)).toBe(s0 + Math.round(10 * m / 2));
      await expect(p.locator('.bx-stamp.near')).toHaveText(`Bijna! +${Math.round(10 * m / 2)}`);
      await expect(p.locator('#bossprev')).toContainText(`Bijna: jullie zeiden ${want} ${it.unit}, het is ${it.answer} ${it.unit}.`);
    }
    if (mode === 'off') {
      expect(await clockS(p)).toBe(c0 - 5); expect(await pts(p)).toBe(s0); await expect(p.locator('#bosscombo')).toContainText('0 op rij');
      await expect(p.locator('#bossprev')).toContainText(`Jullie zeiden ${want} ${it.unit}, het is ${it.answer} ${it.unit}.`);
    }
    if (mode !== 'exact') {
      await expect(p.locator('#bossprev')).toContainText(it.fix);
      await expect(p.locator('.vs-rev .vs-mine')).toContainText(`Jullie: ${want}`); await expect(p.locator('.vs-rev .vs-true')).toContainText(`Goed: ${it.answer}`);
      const left = await p.locator('.vs-rev .vs-true').evaluate(e => e.style.left); expect(parseFloat(left)).toBeCloseTo((it.answer - it.min) / (it.max - it.min) * 100, 1);
    }
    await p.clock.resume(); await playBoss(p, L, { stay: true });
    const S = await p.evaluate(() => window.E18_BOSS_SCORE);
    if (mode === 'near' && S.done === S.items) { expect(S.wrong).toBe(0); expect(S.right).toBe(S.done - 2 + L.boss.mail.parts.filter(x => x[3]).length); } // Bijna counts as neither right nor wrong (and the mail is 5 taps)
    await expect(p.locator('.bx-learn')).toHaveCount(mode === 'exact' ? 0 : 1);
    await p.close();
  }
});

// ---------- reload, nothing sent ----------
test('a reload on the time line and on the slider comes back paused with the cards and the value kept; one start and one end event', async ({ page, context, mock }) => {
  const { t, p, L } = await toBoss(page, context);
  page.on('dialog', d => d.accept()); p.on('dialog', d => d.accept());
  await p.locator('#bossgo').click(); await until(p, L, 'line');
  const it = await itemOf(p, L), [a, b] = it.rows.map(r => r[0]);
  await p.locator(`[data-act="boss-l-put"][data-v="${it.correct[a]}"]`).click();
  await p.reload(); await reloaded(p);
  expect(await kind(p)).toBe('pause'); await p.locator('#bossresume').click();
  expect(await kind(p)).toBe('line');
  await expect(p.locator(`[data-vl-slot="${it.correct[a]}"] .vl-here [data-v="${a}"]`)).toHaveCount(1);
  await expect(p.locator(`[data-act="boss-l-pick"][data-v="${b}"]`)).toHaveAttribute('aria-pressed', 'true');
  await bossLine(p, it, false);
  await until(p, L, 'slider');
  const sl = await itemOf(p, L); await p.locator('#bsinc').click(); await p.locator('#bsinc').click();
  await p.reload(); await reloaded(p);
  await p.locator('#bossresume').click();
  await expect(p.locator('#bsval')).toHaveText(String(sl.start + 2));
  await expect(p.locator('[data-vs]')).toHaveValue(String(sl.start + 2));
  await playBoss(p, L, { stay: true }); expect(await kind(p)).toBe('end');
  await p.locator('#bossdone').click();
  await waitQueueEmpty(p).catch(() => {});
  const ev = mock.backend.events().filter(e => e.cls === t.code);
  expect(ev.filter(e => e.type === 'start')).toHaveLength(1); expect(ev.filter(e => e.type === 'end')).toHaveLength(1);
  expect(JSON.stringify(ev)).not.toMatch(/b-lijn|b-21s|vormen|swipe|slider/);
});

// ---------- accessibility, small screens, motion ----------
test.describe('axe on the new forms', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected, as in a11y.spec.mjs
  for (const scheme of ['light', 'dark']) {
    test(`axe (${scheme}): swipe card with hint, during the fly-out, time line empty, one card, error, full, slider, slider reveal, after a wrong swipe`, async ({ page, context }) => {
      const { p, L } = await toBoss(page, context, { scheme });
      const check = async name => { await p.waitForTimeout(80); await p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => null)))); expect(await axe(p), name).toEqual([]); };
      await p.locator('#bossgo').click(); await check('swipe card with the hint');
      await answer(p, L, false); expect(await axe(p), 'during the fly-out').toEqual([]); await check('after a wrong swipe');
      await until(p, L, 'line'); await check('time line, empty');
      await p.locator('#bossok').click(); await check('time line, Klaar too early');
      await p.locator('[data-act="boss-l-put"]').first().click(); await check('time line, one card');
      const it = await itemOf(p, L); for (const [id] of it.rows.slice(1)) await p.locator(`[data-act="boss-l-put"][data-v="${it.correct[id]}"]`).click(); await check('time line, full');
      await p.locator('#bossok').click(); await until(p, L, 'slider'); await check('slider');
      await p.locator('#bsinc').click(); await p.locator('#bossok').click(); await check('slider reveal');
    });
  }
});

test('360 px wide and 200 % zoom: no sideways scroll on the swipe card, the time line and the slider; every button and pin at least 44 px high; playtest screenshots', async ({ page, context }) => {
  test.setTimeout(420000); // three plays of the whole escape
  let t = null;
  fs.mkdirSync(SHOTS, { recursive: true });
  for (const vp of [{ width: 1366, height: 768, n: 'chromebook' }, { width: 360, height: 740, n: 'telefoon' }, { width: 683, height: 384, n: 'zoom200' }]) {
    const B = await toBoss(page, context, { vp: { width: vp.width, height: vp.height }, t }), p = B.p, L = B.L; t = B.t;
    const shot = name => p.screenshot({ path: path.join(SHOTS, `eindbaas-vormen-${vp.n}-${name}.png`), fullPage: true });
    const wide = async name => { const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); expect(w, name + ' at ' + vp.width).toBeLessThanOrEqual(0);
      const small = await p.evaluate(() => [...document.querySelectorAll('#app button:not(.sr), #app [data-vs]')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 44).map(e => (e.dataset.act || e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().height)));
      expect(small, name).toEqual([]); await p.waitForTimeout(650); await shot(name); };
    await p.locator('#bossgo').click(); await wide('1-veeg');
    if (vp.n !== 'zoom200') { const c = await center(p.locator('#bosscard')); await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x + 90, c.y, { steps: 6 }); await shot('2-veeg-slepen'); await p.mouse.move(c.x, c.y, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(350); }
    await answer(p, L, true); await p.waitForTimeout(120); await shot('3-na-goed');
    await until(p, L, 'line'); await wide('4-tijdlijn');
    await p.locator('[data-act="boss-l-put"]').nth(1).click(); await wide('5-tijdlijn-een-kaart');
    const it = await itemOf(p, L); for (const [id] of it.rows.slice(1)) await p.locator(`[data-act="boss-l-put"][data-v="${it.correct[id]}"]`).click(); await wide('6-tijdlijn-vol');
    await p.locator('#bossok').click(); await wide('7-na-tijdlijn-fout');
    await until(p, L, 'slider'); await wide('8-schuif');
    await p.locator('#bsinc').click(); await p.locator('#bsinc').click(); await p.locator('#bossok').click(); await wide('9-schuif-bijna');
    await playBoss(p, L, { stay: true }); await wide('10-eind');
    await p.close();
  }
});

test('reduced motion: no flying card, no ghost while dragging, cards do not slide, the reveal marker stands at once', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context, { motion: 'reduce' });
  await p.locator('#bossgo').click();
  await p.locator('[data-act="boss-tf"]').first().click();
  expect(await p.locator('.vf-ghost').count()).toBe(0);
  await until(p, L, 'line');
  await p.locator('[data-act="boss-l-put"]').first().click();
  expect(await p.evaluate(() => [...document.querySelectorAll('.vl-card')].filter(c => c.style.transform || c.classList.contains('vl-move') || c.classList.contains('vl-land')).length)).toBe(0);
  const it = await itemOf(p, L); await bossLine(p, it, true);
  await until(p, L, 'slider'); await p.locator('#bsinc').click(); await p.locator('#bossok').click();
  expect(await p.locator('.vs-rev .vs-slide').count()).toBe(0);
  const pos = await p.locator('.vs-rev .vs-true').evaluate(e => e.style.left); expect(pos).not.toBe('');
});

test('Verzekerd plays its boss as before: true or false with the two old buttons, no card to swipe, no time line or slider', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context, { slug: 'verzekerd' });
  await expect(p.locator('.bx-rules')).toContainText('nepmail'); await expect(p.locator('.bx-rules')).not.toContainText('tijdlijn');
  await p.locator('#bossgo').click();
  expect(await kind(p)).toBe('tf');
  await expect(p.locator('.vf-card')).toHaveCount(0); await expect(p.locator('.bx-tf [data-act="boss-tf"]')).toHaveCount(2);
  await expect(p.locator('[data-act="boss-tf"]').first()).toHaveText('Waar'); // the old order: Waar first
  const it = await itemOf(p, L); await p.keyboard.press(it.answer ? 'ArrowRight' : 'ArrowLeft'); expect((await itemOf(p, L)).id).toBe(it.id); // no arrow keys
  const seen = await playBoss(p, L, { stay: true });
  expect(seen).not.toContain('line'); expect(seen).not.toContain('slider');
});

// ---------- review of 20 Dec 2026 (grader): pressure, why, win, no cover ----------
test('point 1: the clock holds at most 120 s minus 5 s per pupil (and never more than the start time), so a pair that answers fast sees it fall; a white line on the bar shows the limit; the rules say it', async ({ page, context }) => {
  test.setTimeout(240000);
  const { p, L } = await toBoss(page, context, { clock: true });
  await expect(p.locator('.v13-bxall .bx-rules')).toContainText('tot de witte streep op de klok. Die streep zakt 5 seconden per leerling.');
  const start = Number((await p.locator('.bx-big').textContent()).match(/\d+/)[0]), cap = i => Math.max(30, Math.min(start, 120 - 5 * i));
  await p.locator('#bossgo').click(); await p.clock.pauseAt(await pnow(p) + 3000);
  let left = await clockS(p), i = 0; const seen = [];
  while (i < 12) {
    const k = await kind(p);
    if (k === 'mail') { for (const id of L.boss.mail.parts.filter(x => x[3]).map(x => x[0])) await p.locator(`[data-act="boss-part"][data-v="${id}"]`).click(); left += Math.max(0, Math.min(15, cap(i) - left)); continue; }
    if (k === 'mail-review') { await p.locator('#bossmailnext').click(); i++; continue; }
    await p.clock.runFor(6000); left -= 6;
    await answer(p, L, true); left += Math.max(0, Math.min(15, cap(i) - left)); i++;
    const c = await clockS(p); seen.push(c); expect(Math.abs(c - left), `after pupil ${i}: clock ${c}, model ${left}`).toBeLessThanOrEqual(1);
    expect(c).toBeLessThanOrEqual(cap(i - 1) + 1);
    const lat = await p.locator('#bosslat').evaluate(e => parseFloat(e.style.left)); expect(lat).toBeCloseTo(cap(i) / 120 * 100, 0);
  }
  expect(seen[seen.length - 1]).toBeLessThanOrEqual(cap(11) + 1); expect(seen[seen.length - 1]).toBeLessThan(start - 25); // it really falls
});

test('points 2 and 4: the result stands in one line above the next item and never covers it; a wrong answer says "Niet goed." with one line of why', async ({ page, context }) => {
  const { p, L } = await toBoss(page, context);
  await p.locator('#bossgo').click();
  await expect(p.locator('#bossres')).toHaveCount(0);
  const a = await answer(p, L, true);
  await expect(p.locator('#bossres')).toContainText('Goed! +10');
  const noOverlap = async () => { const r = await p.locator('#bossres').boundingBox(), q = await p.locator('#bq').boundingBox(), st = await p.locator('.bx-stage').boundingBox();
    expect(r.y + r.height).toBeLessThanOrEqual(st.y + 1); expect(r.y + r.height).toBeLessThanOrEqual(q.y); };
  await noOverlap();
  expect(await p.evaluate(() => [...document.querySelectorAll('.bx-stamp')].filter(e => getComputedStyle(e).position === 'absolute').length)).toBe(0);
  const b = await answer(p, L, false);
  await expect(p.locator('#bossres')).toContainText('Niet goed.'); await expect(p.locator('#bossprev')).toHaveText(b.fix);
  await expect(p.locator('#bossres .bx-stamp.no')).toHaveText('−15 s');
  await noOverlap();
  for (const it of L.boss.items.filter(x => x.type !== 'mail')) { expect(it.fix.split(/[.!?](\s|$)/).filter(x => x && x.trim()).length, it.id).toBeLessThanOrEqual(3); expect(it.fix.length, it.id).toBeLessThanOrEqual(140); } // one short line
  expect(a.type).toBe('tf');
});

test('point 3: beating the boss is a celebration (dark card, trophy, the story ends, a burst, the rank pops); with reduced motion it stands still; after a reload it does not play again', async ({ page, context }) => {
  test.setTimeout(420000); // three pairs
  let t0 = null;
  for (const motion of ['no-preference', 'reduce']) {
    const { t, p, L } = await toBoss(page, context, { motion, t: t0 }); t0 = t;
    page.on('dialog', d => d.accept()); p.on('dialog', d => d.accept());
    await playBoss(p, L, { stay: true });
    await expect(p.locator('#bossh')).toHaveText('Eindbaas verslagen!');
    await expect(p.locator('.bx-won')).toBeVisible(); await expect(p.locator('.bx-trophy svg')).toBeVisible();
    await expect(p.locator('.bx-wonstory')).toHaveText(L.boss.won);
    const fx = await p.locator('.bx-fx i').count(), play = await p.locator('.bx-won.play').count();
    if (motion === 'reduce') { expect(fx).toBe(0); expect(play).toBe(0); expect(await p.evaluate(() => getComputedStyle(document.querySelector('.bx-trophy svg')).animationName)).toBe('none'); }
    else { expect(fx).toBeGreaterThan(20); expect(play).toBe(1); }
    if (motion !== 'reduce') { await p.waitForTimeout(450); fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, 'eindbaas-vormen-chromebook-11-gewonnen-feest.png') }); }
    await p.waitForTimeout(1800); if (motion !== 'reduce') await p.screenshot({ path: path.join(SHOTS, 'eindbaas-vormen-chromebook-12-gewonnen.png'), fullPage: true });
    await p.reload(); await reloaded(p);
    expect(await kind(p)).toBe('end'); await expect(p.locator('.bx-won')).toBeVisible();
    expect(await p.locator('.bx-won.play').count()).toBe(0); expect(await p.locator('.bx-fx i').count()).toBe(0);
    await p.close();
  }
  // a boss that is not beaten keeps the plain card
  const { p, L } = await toBoss(page, context, { t: t0 });
  await playBoss(p, L, { stay: true, wrong: 2 });
  await expect(p.locator('.bx-won')).toHaveCount(0);
});

test.describe('axe on the result line and the win', () => {
  test.use({ bypassCSP: true });
  for (const scheme of ['light', 'dark']) {
    test(`axe (${scheme}): result line after right and wrong, the win card`, async ({ page, context }) => {
      const { p, L } = await toBoss(page, context, { scheme });
      const check = async name => { await p.waitForTimeout(80); await p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => null)))); expect(await axe(p), name).toEqual([]); };
      await p.locator('#bossgo').click(); await answer(p, L, true); await check('after right');
      await answer(p, L, false); await check('after wrong');
      await playBoss(p, L, { stay: true }); expect(await p.locator('.bx-won').count()).toBe(1); await check('win');
    });
  }
});
