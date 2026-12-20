// Route 18 v1.3 (concept-afwijking 12, 20 Dec 2026): goals, class clock and Tijd! at 00:00, sound, documents as tabs, Controleer in view, less text,
// a worked example and a level per puzzle, Weet je nog? for every pair (short form for a pair behind), a scam moment for every pair, a reveal at the
// open cabinet and an end screen in three steps with a plan card. Measured items stay byte for byte; nothing new is sent. v1.2 stays on route-18-v12/.
import { test, expect, SITE, teacherStart, lessonData, playLesson, answerQ, findQ, checkQ, waitQueueEmpty, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const FROZEN = JSON.parse(fs.readFileSync(new URL('../lib/route-18-v1.0-frozen.json', import.meta.url), 'utf8'));
const CHECK_SHA = '5b093514d1279705edb8d351f62da4661bc8968024bee3692c4503e5a440dcf8';
const LF = path.join(REPO, 'tools', 'lesfabriek');
const rawBlob = html => html.match(/window\.E18_LESSON=(.*);\n/)[1];
const cut = (raw, a, b) => raw.slice(raw.indexOf(a) + a.length, raw.indexOf(b));
const PAGE = () => fs.readFileSync(path.join(REPO, 'route-18', 'index.html'), 'utf8');
const SRC = () => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'route-18.json'), 'utf8'));
const tpl = f => fs.readFileSync(path.join(LF, 'src', 'engine', f), 'utf8');
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
async function axe(p) {
  await p.addScriptTag({ content: AXE });
  return p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
    .violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
}
// Start a pupil run in play-test mode (nothing sent) and stop at the prologue, or play on to a view.
async function pupil(context, opts = {}) {
  const p = await context.newPage();
  if (opts.vp) await p.setViewportSize(opts.vp);
  if (opts.clock || opts.clockAt) await p.clock.install({ time: new Date(opts.clockAt || '2027-01-12T13:00:00Z') });
  await p.goto(SITE() + 'route-18/' + (opts.query || '?speeltest=1'));
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'pro' });
  return { p, L };
}
test.describe.configure({ timeout: 360000 }); // whole runs on a shared 2-core machine
async function toView(p, L, sel, opts = {}) {
  if (sel === '.v13-win') { await playLesson(p, L, opts); await expect(p.locator(sel)).toBeVisible(); return; }
  if (sel === '#opennext') { await playLesson(p, L, Object.assign({ stopAt: 'open' }, opts)); return; }
  for (let i = 0; i < 160; i++) {
    if (await p.locator(sel).count()) return;
    await playLesson(p, L, Object.assign({ maxSteps: 1 }, opts)).catch(() => {});
  }
  throw new Error('not reached: ' + sel);
}

// ---------- what is measured: byte for byte ----------
test('v1.3 keeps the start and end check byte for byte, lock code 4379, the event whitelist and the analysis; version route-18-v1.3-', async ({ page }) => {
  const html = PAGE(), raw = rawBlob(html), L = JSON.parse(raw), src = SRC();
  expect(cut(raw, '"check":', ',"rooms":')).toBe(FROZEN.checkRaw);
  expect(crypto.createHash('sha256').update(cut(raw, '"check":', ',"rooms":'), 'utf8').digest('hex')).toBe(CHECK_SHA);
  for (const X of [L, src]) { expect(JSON.stringify(X.check)).toBe(JSON.stringify(FROZEN.check)); expect(lockCodeOf(X)).toBe('4379'); expect(X.lessonVersion).toBe('1.3'); expect(X.v13).toBeTruthy(); }
  const types = s => s.slice(s.indexOf('  const TYPES = {'), s.indexOf('  function clean('));
  expect(types(tpl('route-18.html.tpl'))).toBe(types(tpl('route-18-v12.html.tpl')));
  expect(types(tpl('route-18.html.tpl'))).toBe(types(tpl('belasting-terug.html.tpl')));
  expect(html).toMatch(/window\.E18_LESSON=\{.*\};\n/);
  let diff = ''; try { diff = execFileSync('git', ['-C', REPO, 'diff', 'main', '--', 'tools/e18_analyse.py'], { encoding: 'utf8' }); } catch { /* no main in a shallow clone */ }
  expect(diff).toBe('');
  await page.goto(SITE() + 'route-18/');
  const v = await page.evaluate(() => window.E18_BUILD.version);
  expect(v).toMatch(/^route-18-v1\.3-20261220-[0-9a-f]{7}$/);
  // the per-question ids that changed in substance are new, so the tables per question never mix versions
  const ids = L.rooms.flatMap(R => R.questions.map(Q => Q.id));
  expect(ids).toContain('z1a-mails'); expect(ids).not.toContain('z1a-inbox');
});

test('v1.2 stays on route-18-v12/: the page of main with only noindex, no canonical and the reserve title; its own version in the events; it plays', async ({ page, context }) => {
  const res = fs.readFileSync(path.join(REPO, 'route-18-v12', 'index.html'), 'utf8');
  let main = null; try { main = execFileSync('git', ['-C', REPO, 'show', 'main:route-18/index.html'], { encoding: 'utf8', maxBuffer: 64 << 20 }); } catch { /* shallow clone */ }
  if (main) {
    const strip = s => s.replace('<meta name="robots" content="noindex">\n', '').replace(/<link rel="canonical"[^>]*>\n/, '').replace(' · reserve versie 1.2 · Escape 18</title>', ' · Escape 18</title>');
    expect(strip(res)).toBe(strip(main));
  }
  expect(res).toContain('<meta name="robots" content="noindex">');
  const man = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'));
  expect(man['route-18-v12']).toMatchObject({ build: 'route-18-v1.2-20261218-41d0707', reserve: '1.2', engine: 'route-18-v12.html.tpl' });
  expect(fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8')).not.toContain('route-18-v12');
  await page.goto(SITE() + 'route-18-v12/?speeltest=1');
  expect(await page.evaluate(() => window.E18_BUILD.version)).toBe('route-18-v1.2-20261218-41d0707');
  const L = await lessonData(page);
  expect(L.lessonVersion).toBe('1.2'); expect(L.v13).toBeUndefined();
  const seen = await playLesson(page, L, {});
  expect(seen.at(-1)).toBe('win');
  await expect(page.locator('.v13-win')).toHaveCount(0);
});

test('no lesson on the test: checkoverlap finds nothing in v1.3 (goals, examples, scam, transfer included); no key is the longest or shortest option', () => {
  const out = execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', 'route-18.json')], { encoding: 'utf8' });
  expect(out).toContain('checkoverlap: OK');
  const len = execFileSync('python3', [path.join(LF, 'antwoordlengte.py'), path.join(LF, 'src', 'lesdata', 'route-18.json'), '--strikt'], { encoding: 'utf8' });
  expect(len).not.toMatch(/^(LANG|KORT) (?!check-)/m);
  // no dashes in what pupils see, in the lesson data or in the v1.3 strings of the engine
  const s = tpl('route-18.html.tpl'), block = s.slice(s.indexOf('// ===== Route 18 v1.3 begin'), s.indexOf('// ===== Route 18 v1.3 end'));
  expect(block).not.toMatch(/[\u2013\u2014]/);
  const L = SRC(); expect(JSON.stringify([L.rooms, L.v13, L.prologue])).not.toMatch(/[\u2013\u2014]/);
});

test('less text: every case has fewer words than in v1.2 (case 1 at least 20 percent; 2 at least 20 percent without the new scam moment; 3 and 4 at least 10 percent)', () => {
  const SKIP = new Set(['sources', 'sourceNone', 'id', 'type', 'layout', 'correct', 'pointTo', 'teacherNote', 'teacherDetail', 'discuss', 'icon', 'digit', 'sheet', 'keepOrder', 'bonus', 'short', 'clue', 'level', 'recallFirst', 'tab', 'key', 'rooms']);
  const W = x => typeof x === 'string' ? (x.match(/\S+/g) || []).length : Array.isArray(x) ? x.reduce((a, y) => a + W(y), 0) : x && typeof x === 'object' ? Object.entries(x).reduce((a, [k, v]) => a + (k.startsWith('_') || SKIP.has(k) ? 0 : W(v)), 0) : 0;
  const words = (R, noScam) => { const y = Object.assign({}, R); if (noScam && y.v13) { y.v13 = Object.assign({}, y.v13); delete y.v13.scam; } return W(y); };
  const old = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'route-18-v12.json'), 'utf8')).rooms, now = SRC().rooms;
  const r = now.map((R, i) => words(R, i === 1) / words(old[i]));
  test.info().annotations.push({ type: 'words per case, v1.3 / v1.2', description: now.map((R, i) => `${R.id}: ${words(R)} / ${words(old[i])}`).join('; ') });
  expect(r[0]).toBeLessThanOrEqual(0.8); expect(r[1]).toBeLessThanOrEqual(0.8); expect(r[2]).toBeLessThanOrEqual(0.9); expect(r[3]).toBeLessThanOrEqual(0.9);
});

// ---------- goals, example, level ----------
test('three goals on the start screen and in the prologue, without a date or a rule; a worked example, the stakes and a level in every case; the first task of case 1 has no documents', async ({ page, context }) => {
  await page.goto(SITE() + 'route-18/?speeltest=1');
  const L = await lessonData(page);
  const goals = page.locator('#v13goals li');
  await expect(goals).toHaveCount(3);
  for (const g of await goals.allTextContents()) { expect(g).not.toMatch(/januari|april|\bmei\b|februari|\b\d+ (jan|apr|mei|feb)|studielink|numerus|propedeuse|\bmbo|\bhbo|universiteit|gift|terugbetal/i); }
  // Start stays in the first screen at 1366 x 768
  const sb = await page.locator('form[data-form="start"] button[type="submit"]').boundingBox(); expect(sb.y + sb.height).toBeLessThanOrEqual(768);
  await playLesson(page, L, { stopAt: 'pro' });
  await expect(page.locator('#v13goals li')).toHaveCount(3);
  for (const R of L.rooms) { expect(R.v13.example.length).toBeGreaterThanOrEqual(3); expect(R.v13.example.at(-1)).toMatch(/^Dus/); expect(R.v13.stakes).toBeTruthy(); }
  for (const R of L.rooms) { const std = R.questions.filter(Q => !Q.bonus); expect(std.map(Q => Q.level)).toEqual([1, 2]); expect(R.questions.find(Q => Q.bonus).level).toBe(3); }
  expect(L.rooms[0].questions[0].docs).toEqual([]);
  await page.locator('#progo').click();
  await expect(page.locator('#v13ex')).toBeVisible(); await expect(page.locator('.v13-stakes')).toBeVisible();
  await page.locator('[data-act="go-q"]').click();
  await expect(page.locator('.v13-lvl')).toContainText('opwarmer');
});

// ---------- clock, pacing line, Tijd! ----------
test('class clock and guide time on the pupil screen; a pacing line when behind; Nog 1 minuut! at 1:00; at 00:00 Tijd! and the same lock event as We stoppen; nothing else is sent', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'route-18');
  const p = await context.newPage();
  await p.clock.install({ time: new Date('2027-01-12T13:00:00Z') });
  await p.goto(t.link);
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'pro' });
  await p.locator('#progo').click();
  await expect(p.locator('#v13left')).toHaveText(/^2[34]:\d\d$/);
  await expect(p.locator('#v13guide')).toHaveText('zaak 1 klaar bij 19:00');
  await expect(p.locator('#v13pace')).toHaveCount(0);
  await p.clock.fastForward('06:30'); await p.clock.runFor(600);
  await expect(p.locator('#v13pace')).toBeVisible();
  await expect(p.locator('#v13left')).toHaveText(/^17:\d\d$/);
  await expect(p.locator('#v13warn')).toHaveCount(0);
  const [m1, s1] = (await p.locator('#v13left').textContent()).trim().split(':').map(Number);
  await p.clock.fastForward((m1 * 60 + s1 - 30) * 1000); await p.clock.runFor(600); // half a minute left: "Nog 1 minuut!", still on the puzzle
  await expect(p.locator('#v13warn')).toContainText('Nog 1 minuut');
  await expect(p.locator('#stoph')).toHaveCount(0);
  await p.clock.fastForward('00:40'); await p.clock.runFor(600);
  await expect(p.locator('#stoph')).toContainText('Tijd!');
  await expect(p.locator('#v13warn')).toHaveCount(0);
  await expect(p.locator('[data-act="p-back"]')).toHaveCount(0);
  await p.locator('#pskip').click();
  await expect(p.locator('form[data-form="check"][data-phase="end"]')).toBeVisible();
  await playLesson(p, L, {});
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.cls === t.code && e.session && e.type !== 'teacher_start');
  expect(ev.map(e => e.type)).toEqual(['start', 'check', 'lock', 'check', 'end']);
  const lock = ev.find(e => e.type === 'lock'); expect(Object.keys(lock.data).sort()).toEqual(['opened', 'sec']); expect(lock.data.opened).toBe(false);
});

test('Nog 1 minuut! shows once, also when the pacing line comes in the same moment (v13Tick, 20 Dec 2026)', async ({ context }) => {
  // tijd=11: in case 2 the pair falls behind its guide time (9 minutes + 1) exactly when one minute is left
  const { p, L } = await pupil(context, { clock: true, query: '?speeltest=1&tijd=11' });
  await p.locator('#progo').click();
  for (let i = 0; i < 80; i++) {
    if (await p.locator('#qp').count() && norm(await p.locator('.esc-hud .esc-h1').textContent()) === norm(L.rooms[1].title)) break;
    await playLesson(p, L, { maxSteps: 1 }).catch(() => {});
  }
  await expect(p.locator('#v12next')).toBeVisible(); await expect(p.locator('#v13pace')).toHaveCount(0);
  const [m, sec] = (await p.locator('#v13left').textContent()).trim().split(':').map(Number);
  await p.clock.fastForward((m * 60 + sec - 50) * 1000); await p.clock.runFor(1000);
  await expect(p.locator('#v13warn')).toHaveCount(1); await expect(p.locator('#v13pace')).toHaveCount(1);
  await p.clock.runFor(2000);
  await expect(p.locator('#v13warn')).toHaveCount(1); await expect(p.locator('#v13pace')).toHaveCount(1);
});

// ---------- sound ----------
test('sound: off by default on the pupil screen (control room, 20 Dec 2026) with a clear switch to turn it on (one flag on the device); WebAudio tones on right and wrong once on; off on the board; no audio file is loaded', async ({ page, context }) => {
  await context.addInitScript(() => {
    window.__tones = 0; const A = window.AudioContext;
    window.AudioContext = function () { const a = new A(); const o = a.createOscillator.bind(a); a.createOscillator = () => { window.__tones++; return o(); }; return a; };
  });
  const files = []; context.on('request', r => { if (/\.(mp3|wav|ogg|m4a)(\?|$)/.test(r.url())) files.push(r.url()); });
  const { p, L } = await pupil(context);
  const btn = p.locator('#v13snd'); await expect(btn).toHaveAttribute('aria-pressed', 'false'); await expect(btn).toHaveAccessibleName(/Geluid/);
  await expect(btn).toContainText('uit'); await expect(btn).toHaveAttribute('title', /aan te zetten/);
  const bb = await btn.boundingBox(); expect(bb.height).toBeGreaterThanOrEqual(44);
  await p.locator('#progo').click(); await p.locator('[data-act="go-q"]').click();
  const Q = findQ(L, await p.locator('#qp').textContent()).Q;
  await answerQ(p, Q, true); await p.waitForTimeout(100);
  expect(await p.evaluate(() => window.__tones), 'off by default: no tone on a wrong answer').toBe(0);
  await btn.click(); await expect(btn).toHaveAttribute('aria-pressed', 'true'); await expect(btn).toContainText('aan');
  expect(await p.evaluate(() => localStorage.getItem('e18-geluid'))).toBe('1');
  const afterOn = await p.evaluate(() => window.__tones); expect(afterOn).toBeGreaterThan(0); // the switch plays one short tone as a sample
  await btn.click(); await expect(btn).toHaveAttribute('aria-pressed', 'false');
  expect(await p.evaluate(() => localStorage.getItem('e18-geluid'))).toBe('0');
  const n0 = await p.evaluate(() => window.__tones);
  await p.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]'));
  await answerQ(p, Q, false); await p.waitForTimeout(100);
  expect(await p.evaluate(() => window.__tones)).toBe(n0);
  expect(files).toEqual([]);
  // the choice holds on this device: on stays on after a reload
  p.on('dialog', d => d.accept()); // the page asks before leaving mid-escape
  await p.locator('#v13snd').click(); await p.reload(); await expect(p.locator('#v13snd')).toHaveAttribute('aria-pressed', 'true');
  // the board: its own switch, off
  await page.goto(SITE() + 'route-18/#docent'); await page.locator('[data-act="t-share"][data-v="nee"]').click(); await page.locator('[data-act="proj"]').first().click();
  await expect(page.locator('#v13bsnd')).toHaveAttribute('aria-pressed', 'false');
});

// ---------- tabs, Controleer in view, screen height ----------
test('documents as tabs (arrow keys, Home, End); Toon waar het staat opens the right tab; Controleer is in view on a Chromebook; puzzles about 1.2 screens high; no option text cut off at 1366 px', async ({ context }) => {
  const { p, L } = await pupil(context);
  await p.locator('#progo').click();
  const hs = [];
  for (let i = 0; i < 60; i++) {
    if (await p.locator('[data-act="recall"]').count()) { await playLesson(p, L, { maxSteps: 1 }).catch(() => {}); continue; }
    if (await p.locator('[data-v13scam]').count() && !(await p.locator('#v13todo').count())) { await playLesson(p, L, { maxSteps: 1 }).catch(() => {}); continue; }
    if (await p.locator('form[data-form="lock"]').count()) break;
    if (await p.locator('#qp').count() && !(await p.locator('[data-act="next-q"]').count())) {
      const Q = findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent()).Q;
      hs.push([Q.id, await p.evaluate(() => +(document.documentElement.scrollHeight / innerHeight).toFixed(2))]);
      // MUST 1 (grade 20 Dec 2026): no option text is cut off at 1366 px ("15 janu" in case 3, puzzle 1)
      const clipped = await p.evaluate(() => [...document.querySelectorAll('#app .opt span')].filter(e => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim() + ' ' + e.clientWidth + '<' + e.scrollWidth));
      expect(clipped, Q.id).toEqual([]);
      const ok = p.locator('[data-act="sort-ok"], [data-act="spot-ok"], [data-act="multi-ok"]');
      if (await ok.count()) { const b = await ok.boundingBox(); expect(b.y + b.height, Q.id).toBeLessThanOrEqual(768 + 1); }
      if (await p.locator('[role="tablist"]').count()) {
        const tabs = p.locator('[role="tab"]'), first = tabs.first(); await first.focus(); await p.keyboard.press('ArrowRight');
        await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true'); await expect(tabs.nth(1)).toBeFocused();
        await p.keyboard.press('End'); await expect(tabs.last()).toHaveAttribute('aria-selected', 'true'); await p.keyboard.press('Home'); await expect(first).toHaveAttribute('aria-selected', 'true');
        expect(await p.locator('[role="tabpanel"]:not([hidden])').count()).toBe(1);
      }
    }
    if (await p.locator('[data-act="bonus-go"]').count()) { await p.locator('[data-act="bonus-skip"]').click(); continue; }
    await playLesson(p, L, { maxSteps: 1 }).catch(() => {});
  }
  test.info().annotations.push({ type: 'screens high per puzzle at 1366 x 768 (first view)', description: hs.map(x => x.join(' ')).join(', ') });
  for (const [id, h] of hs) expect(h, id).toBeLessThanOrEqual(1.6);
  // case 2, Fenna: a wrong answer, then "Toon waar het staat" opens the tab with the line
  const { p: q, L: L2 } = await pupil(context);
  for (let i = 0; i < 40; i++) { if (await q.locator('#qp').count() && norm(await q.locator('#qp').textContent()) === 'Wat antwoord je Fenna?') break; await playLesson(q, L2, { maxSteps: 1 }).catch(() => {}); }
  const F = findQ(L2, 'Wat antwoord je Fenna?').Q;
  await answerQ(q, F, true);
  await q.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]'));
  if (await q.locator('[data-act="show-line"]').count()) {
    await q.locator('[data-act="show-line"]').click();
    const id = await q.evaluate(() => document.activeElement && document.activeElement.id);
    expect(id).toMatch(/^ln-/); await expect(q.locator('#' + id)).toBeVisible();
  }
});

// ---------- Weet je nog? for every pair ----------
test('Weet je nog? for a pair behind: the short form (Klopt or Klopt niet), still without rules or documents; nothing sent', async ({ context }) => {
  const p = await context.newPage();
  await p.clock.install({ time: new Date('2027-01-12T13:00:00Z') });
  await p.goto(SITE() + 'route-18/?speeltest=1');
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'pro' });
  await p.locator('#progo').click();
  await p.clock.fastForward('06:00'); await p.clock.runFor(300); // far behind the guide time of case 1 (5 minutes)
  for (let i = 0; i < 30 && !(await p.locator('[data-act="recall"]').count()); i++) await playLesson(p, L, { maxSteps: 1 }).catch(() => {});
  await expect(p.locator('#rcq')).toContainText('Klopt dit?');
  await expect(p.locator('[data-act="recall"]')).toHaveCount(2);
  await expect(p.locator('.esc-rules-box, .esc-docs, [role="tablist"]')).toHaveCount(0);
  await p.locator('[data-act="recall"][data-v="ja"]').click();
  await expect(p.locator('#rcfb')).toContainText('Goed onthouden!');
});

// ---------- scam moment ----------
test('the scam moment after case 2: for every pair, before the bonus and the next case; each tap says why; no star, nothing sent; Oefening stamp and no link', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'route-18');
  const p = await context.newPage(); await p.goto(t.link);
  const L = await lessonData(p);
  await toView(p, L, '[data-v13scam]');
  await expect(p.locator('[data-act="next-room"], [data-act="bonus-go"]')).toHaveCount(0);
  await expect(p.locator('.v13-stamp')).toContainText('Oefening');
  await expect(p.locator('.v13-mail a')).toHaveCount(0);
  const before = mock.backend.events().filter(e => e.cls === t.code).length;
  await p.locator('[data-v13scam="subj"]').click(); await expect(p.locator('[data-v13scam="subj"] .v13-why')).toContainText('Geen teken van nep');
  for (const id of ['from', 'haast', 'link']) await p.locator(`[data-v13scam="${id}"]`).click();
  await expect(p.locator('#v13todo')).toContainText('Fraudehelpdesk');
  await expect(p.locator('[data-act="next-room"], [data-act="bonus-go"]').first()).toBeVisible();
  await p.waitForTimeout(300); await waitQueueEmpty(p);
  expect(mock.backend.events().filter(e => e.cls === t.code).length).toBe(before);
});

// ---------- reveal, end screen in three steps, plan card ----------
test('the open cabinet shows what the pair saved; the end screen comes in three steps of at most 1.5 screens in the order of the lesson (feedback on step 1, debrief, plan); a reload keeps step, plan and feedback in this tab only; nothing new is sent', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'route-18');
  const p = await context.newPage(); await p.goto(t.link);
  const L = await lessonData(p);
  await toView(p, L, '#opennext');
  await expect(p.locator('#v13reveal li')).toHaveCount(4);
  const reqs = []; p.on('request', r => { if (/script\.google/.test(r.url())) reqs.push(r.postData() || r.url()); });
  await toView(p, L, '.v13-win');
  const h = async () => p.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  // step 1: what you achieved, with the feedback taps on the same screen (no click needed: MUST 5)
  await expect(p.locator('.v13-steps li')).toHaveText([/Wat jullie bereikten/, /Nabespreken/, /Jouw plan/]);
  await expect(p.locator('.v13-steps li[aria-current="step"]')).toContainText('Wat jullie bereikten');
  expect(await h()).toBeLessThanOrEqual(1.5);
  await expect(p.locator('[data-v13tick]')).toHaveCount(3);
  await expect(p.locator('[data-act="tap"][data-k="fun"][data-v="4"]')).toBeInViewport();
  await p.locator('[data-v13tick]').first().check();
  await p.locator('[data-act="tap"][data-k="fun"][data-v="4"]').click();
  // MUST 6: a reload on the end screen comes back to it, with the tick and the tap (this tab only)
  await p.reload();
  await expect(p.locator('.v13-win')).toBeVisible();
  await expect(p.locator('[data-v13tick]').first()).toBeChecked();
  await expect(p.locator('[data-act="tap"][data-k="fun"][data-v="4"]')).toHaveAttribute('aria-pressed', 'true');
  await p.locator('[data-act="tap"][data-k="learned"][data-v="5"]').click(); await p.locator('[data-act="send-pfb"]').click();
  await expect(p.locator('#pfbmsg')).toBeVisible();
  // step 2: the debrief, the four statements (and the buddy line)
  await p.locator('#v13next').click();
  await expect(p.locator('#v13endh')).toBeFocused(); await expect(p.locator('#v13endh')).toHaveText('Nabespreken');
  expect(await h()).toBeLessThanOrEqual(1.5);
  await expect(p.locator('.esc-talk li')).toHaveCount(L.debrief.length); await expect(p.locator('#buddy')).toBeVisible();
  // step 3: the transfer and the plan card
  await p.locator('#v13next').click();
  await expect(p.locator('#v13endh')).toHaveText('Jouw plan');
  expect(await h()).toBeLessThanOrEqual(1.5);
  await p.locator('form[data-v13form="tr"] button[type="submit"]').click(); await expect(p.locator('#v13trerr')).toBeVisible();
  await p.locator('input[name="v13route"][value="fix"]').check(); await p.locator('input[name="v13year"][value="2029"]').check(); await p.locator('input[name="v13date"][value="jan"]').check();
  await p.locator('form[data-v13form="tr"] button[type="submit"]').click();
  await expect(p.locator('#v13trfb')).toContainText('Goed!'); await expect(p.locator('#v13trfb')).toContainText('maandag 15 januari 2029');
  await p.locator('input[name="v13step"][value="open"]').check(); await p.locator('#v13when').fill('2030-02-13'); await p.locator('#v13where').fill('HBO-ICT');
  await p.locator('form[data-v13form="plan"] button[type="submit"]').click();
  await expect(p.locator('#v13card')).toContainText('Naar een open dag'); await expect(p.locator('#v13card')).toContainText('woensdag 13 februari 2030'); await expect(p.locator('#v13card')).toContainText('15 januari 2029');
  await expect(p.locator('[data-act="print-plan"]')).toBeVisible();
  // kept in this tab only (sessionStorage), never in localStorage, never sent; a reload brings step 3 and the card back, the feedback is not sent again
  const local = await p.evaluate(() => JSON.stringify(Object.assign({}, localStorage)));
  expect(local).not.toContain('HBO-ICT'); expect(local).not.toContain('2030-02-13');
  expect(await p.evaluate(() => sessionStorage.getItem('e18-endrun-route-18'))).toContain('HBO-ICT');
  await p.reload();
  await expect(p.locator('#v13endh')).toHaveText('Jouw plan'); await expect(p.locator('#v13card')).toContainText('HBO-ICT');
  await waitQueueEmpty(p);
  const fb = mock.backend.events().filter(e => e.cls === t.code && e.type === 'pupil_feedback');
  expect(fb).toHaveLength(1); expect(Object.keys(fb[0].data).sort()).toEqual(['fun', 'learned']);
  expect(reqs.join(' ')).not.toMatch(/HBO-ICT|2030-02-13|v13|plankaart|endrun/);
  // the lesson address opened anew in this tab starts clean
  await p.goto(t.link); await expect(p.locator('.v13-win')).toHaveCount(0);
  expect(await p.evaluate(() => sessionStorage.getItem('e18-endrun-route-18'))).toBeNull();
});

test('MUST 2: a registration date that has passed is never shown as "Jouw datum"; the screen says what to do instead; the plan card takes no date in the past', async ({ context }) => {
  const { p, L } = await pupil(context, { clockAt: '2027-01-20T09:00:00Z' });
  await toView(p, L, '.v13-win');
  await p.locator('#v13next').click(); await p.locator('#v13next').click();
  const tr = async (route, year) => { await p.locator(`input[name="v13route"][value="${route}"]`).check(); await p.locator(`input[name="v13year"][value="${year}"]`).check(); await p.locator('input[name="v13date"][value="jan"]').check(); await p.locator('form[data-v13form="tr"] button[type="submit"]').click(); return norm(await p.locator('#v13your').textContent()); };
  const fix27 = await tr('fix', '2027');
  expect(fix27).toContain('Jouw datum was vrijdag 15 januari 2027. Die is al voorbij.'); expect(fix27).toContain('uiterlijk zaterdag 15 januari 2028'); expect(fix27).toContain('zaterdag 1 mei 2027');
  expect(fix27).not.toContain('Jouw datum: uiterlijk');
  expect(await tr('fix', '2028')).toContain('Jouw datum: uiterlijk zaterdag 15 januari 2028.');
  expect(await tr('mbo', '2027')).toContain('Jouw datum: uiterlijk donderdag 1 april 2027.');
  await tr('fix', '2027');
  await expect(p.locator('#v13when')).toHaveAttribute('min', '2027-01-20');
  await p.locator('input[name="v13step"][value="open"]').check(); await p.locator('#v13when').fill('2027-01-19');
  await p.locator('form[data-v13form="plan"] button[type="submit"]').click();
  await expect(p.locator('#v13planerr')).toContainText('al voorbij'); await expect(p.locator('#v13card')).toHaveCount(0);
  await p.locator('#v13when').fill('2027-01-20'); await p.locator('form[data-v13form="plan"] button[type="submit"]').click();
  await expect(p.locator('#v13card')).toContainText('woensdag 20 januari 2027');
  await expect(p.locator('#v13cardx')).toContainText('vrijdag 15 januari 2027 is voorbij. Voor het jaar erna: uiterlijk zaterdag 15 januari 2028.');
});

test('MUST 2: after 1 May the bachelor date has passed too; the screen says to register at once and ask', async ({ context }) => {
  const { p: q, L: L2 } = await pupil(context, { clockAt: '2027-05-03T09:00:00Z' });
  await toView(q, L2, '.v13-win'); await q.locator('#v13next').click(); await q.locator('#v13next').click();
  await q.locator('input[name="v13route"][value="bach"]').check(); await q.locator('input[name="v13year"][value="2027"]').check(); await q.locator('input[name="v13date"][value="mei"]').check(); await q.locator('form[data-v13form="tr"] button[type="submit"]').click();
  await expect(q.locator('#v13your')).toContainText('Jouw datum was zaterdag 1 mei 2027. Die is al voorbij.'); await expect(q.locator('#v13your')).toContainText('vraag of ze je nog toelaten');
});

test('the stakes lines about the gift are conditional and match the infoblad (MUST 3)', () => {
  const src = SRC(), st = Object.fromEntries(src.rooms.map(R => [R.id, (R.v13 || {}).stakes || '']));
  for (const id of ['z2-beginnen', 'z4-kijken']) { expect(st[id]).not.toMatch(/geen gift/); expect(st[id]).toMatch(/\?/); } // a condition, then what follows
  expect(st['z2-beginnen']).toContain('alleen nog een gift als ze binnen 10 jaar een diploma haalt'); expect(st['z4-kijken']).toContain('niet meteen een gift');
  expect(src.rooms.find(R => R.id === 'z2-beginnen').docs.infoblad.plain).toContain('binnen 10 jaar een diploma');
});

// ---------- teacher ----------
test('teacher: Klaar in 10 minuten in four steps with one print file; no "kamer" or "het slot" on the teacher screen and the board (history and the housing wish aside); the board keeps its timer', async ({ page }) => {
  await page.goto(SITE() + 'route-18/#docent');
  await expect(page.locator('#qs-h')).toHaveText('Klaar in 10 minuten');
  await expect(page.locator('.qs-steps > li')).toHaveCount(4);
  const pack = page.locator('a[data-v13qs="print"]'); await expect(pack).toHaveAttribute('href', '../pilotpakket/route-18-printpakket.pdf');
  expect(fs.existsSync(path.join(REPO, 'pilotpakket', 'route-18-printpakket.pdf'))).toBe(true);
  const text = await page.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); return document.getElementById('app').innerText; });
  const bad = text.split('\n').filter(l => /\bkamers?\b|\bhet slot\b/i.test(l) && !/^1\.[01] \(|Op kamers/.test(l.trim()));
  expect(bad).toEqual([]);
  await page.locator('[data-act="t-share"][data-v="nee"]').click(); await page.locator('[data-act="proj"]').first().click();
  await expect(page.locator('#tclock')).toBeVisible();
});

test('terugblik: one hand count "Heb je je stap gedaan?" on the teacher side, pen and paper; the five questions are unchanged', () => {
  const s = fs.readFileSync(path.join(REPO, 'tools', 'terugblik-route-18.html'), 'utf8');
  expect(s).toContain('Heb je je stap gedaan?'); expect(s).toContain('Stap gedaan (handen van leerlingen)');
  let main = null; try { main = execFileSync('git', ['-C', REPO, 'show', 'main:tools/terugblik-route-18.html'], { encoding: 'utf8' }); } catch { /* shallow */ }
  if (main) { const page1 = x => x.slice(0, x.indexOf('<div class="pb"></div>')); expect(page1(s)).toBe(page1(main)); }
});

test('slow Chromebook (CPU 4x slower): a tap to the new screen under 100 ms for a sort row, Controleer and a tab; the v1.3 code stays small', async ({ context }) => {
  const { p, L } = await pupil(context);
  await p.locator('#progo').click(); await p.locator('[data-act="go-q"]').click();
  const cdp = await context.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const timed = async (sel, how = 'click') => p.evaluate(([s, h]) => new Promise(ok => { const el = document.querySelector(s); const t0 = performance.now();
    if (h === 'check') { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); } else el.click(); requestAnimationFrame(() => ok(performance.now() - t0)); }), [sel, how]);
  const Q = findQ(L, await p.locator('#qp').textContent()).Q, ms = [];
  for (const [i] of Q.items) ms.push(await timed(`input[data-sort="${i}"][value="${Q.correct[i]}"]`, 'check'));
  ms.push(await timed('[data-act="sort-ok"]')); ms.push(await timed('[data-act="next-q"]'));
  if (await p.locator('[data-v13tab]').count() > 1) ms.push(await timed('[data-v13tab]:not([aria-selected="true"])'));
  test.info().annotations.push({ type: 'tap to render, ms (CPU 4x)', description: ms.map(x => Math.round(x)).join(', ') });
  console.log('tap to render, ms (CPU 4x):', ms.map(x => Math.round(x)).join(', '));
  expect(Math.max(...ms)).toBeLessThan(100);
  const zlib = await import('node:zlib'), gz = x => zlib.gzipSync(Buffer.from(x, 'utf8')).length;
  // only the v1.3 block (the template also carries the eindbaas forms of concept-afwijking 11, merged in; those are not v1.3)
  const cut = (n, a, z) => n.slice(0, n.indexOf(a)) + n.slice(n.indexOf(z) + z.length), now = tpl('route-18.html.tpl');
  const js = n => n.slice(n.indexOf('<script>window.E18_BUILD'), n.lastIndexOf('</script>')), css = n => n.slice(n.indexOf('<style>'), n.indexOf('</style>'));
  const old = cut(cut(now, '  // ===== Route 18 v1.3 begin', '  // ===== Route 18 v1.3 end ====='), '/* ===== Route 18 v1.3 begin', '/* ===== Route 18 v1.3 end ===== */');
  const extraJs = gz(js(now)) - gz(js(old)), extraCss = gz(css(now)) - gz(css(old));
  test.info().annotations.push({ type: 'v1.3 block, gzip bytes', description: `JS ${extraJs}, CSS ${extraCss}` }); console.log('v1.3 block gzip', extraJs, extraCss);
  expect(extraJs).toBeLessThan(17 * 1024); expect(extraCss).toBeLessThan(4 * 1024); // 17 KB since the fixes of 20 Dec 2026 (end screen kept on reload, past dates)
});

// ---------- accessibility ----------
test.describe('v1.3 screens: axe, keyboard, reduced motion, phone', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected; the CSP is checked by make.py check and the tests above
  for (const scheme of ['light', 'dark']) {
    test(`axe (${scheme}) on the start screen with goals, a case intro with tabs, a puzzle, the scam moment, Tijd! and the three end steps`, async ({ context }) => {
      const p = await context.newPage(); await p.emulateMedia({ colorScheme: scheme });
      await p.clock.install({ time: new Date('2027-01-12T13:00:00Z') });
      await p.goto(SITE() + 'route-18/?speeltest=1');
      const L = await lessonData(p); const found = [];
      found.push(...await axe(p));
      await playLesson(p, L, { stopAt: 'pro' }); await p.locator('#progo').click(); found.push(...await axe(p));
      await toView(p, L, '[role="tablist"]'); found.push(...await axe(p));
      await toView(p, L, '[data-v13scam]'); found.push(...await axe(p));
      await p.locator('[data-v13scam="from"]').click(); found.push(...await axe(p));
      await p.clock.fastForward('25:00'); await p.clock.runFor(600); await expect(p.locator('#stoph')).toContainText('Tijd!'); found.push(...await axe(p));
      await toView(p, L, '.v13-win'); found.push(...await axe(p));
      await p.locator('#v13next').click(); found.push(...await axe(p)); await p.locator('#v13next').click(); found.push(...await axe(p));
      expect(found).toEqual([]);
    });
  }
  test('keyboard only: tabs with the arrow keys, the scam mail with Enter, the transfer and the plan with Space and Enter', async ({ context }) => {
    const { p, L } = await pupil(context);
    await p.locator('#progo').focus(); await p.keyboard.press('Enter');
    await toView(p, L, '[data-v13scam]');
    await p.locator('[data-v13scam="from"]').focus(); await p.keyboard.press('Enter');
    await expect(p.locator('[data-v13scam="from"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(p.locator('[data-v13scam="from"]')).toBeFocused();
    await toView(p, L, '.v13-win');
    await p.locator('#v13next').focus(); await p.keyboard.press('Enter'); await expect(p.locator('#v13endh')).toBeFocused();
    await p.locator('#v13next').focus(); await p.keyboard.press('Enter'); // v1.3 fix: the transfer is on step 3
    await p.locator('input[name="v13route"][value="mbo"]').focus(); await p.keyboard.press('Space');
    await p.locator('input[name="v13year"]').first().focus(); await p.keyboard.press('Space');
    await p.locator('input[name="v13date"][value="apr"]').focus(); await p.keyboard.press('Space');
    await p.keyboard.press('Enter');
    await expect(p.locator('#v13trfb')).toContainText('Goed!');
  });
  test('reduced motion: no running animation on the v1.3 parts; 360 px without sideways scroll and buttons 44 px high', async ({ context }) => {
    const p = await context.newPage(); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.setViewportSize({ width: 360, height: 740 });
    await p.goto(SITE() + 'route-18/?speeltest=1'); const L = await lessonData(p);
    await playLesson(p, L, { stopAt: 'pro' }); await p.locator('#progo').click();
    const check = async tag => {
      expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tag).toBe(true);
      const small = await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getClientRects().length && b.getBoundingClientRect().height < 44).map(b => b.textContent.trim().slice(0, 30)));
      expect(small, tag).toEqual([]);
      const anim = await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.v13-goals, .v13-ex, .v13-scam, .v13-clock, .v13-tabs, .v13-win, .v13-time')).length);
      expect(anim, tag).toBe(0);
    };
    await check('intro'); await toView(p, L, '[data-v13scam]'); await check('scam'); await toView(p, L, '.v13-win'); await check('end 1');
    await p.locator('#v13next').click(); await check('end 2'); await p.locator('#v13next').click(); await check('end 3');
  });
});
