// Route 18 v1.3, third round (23 Dec 2026, afwijking 12): the drawn class intro on the board, the star chip on a phone, the facts P1 to P3 and the
// teacher pack of this version next to that of v1.2.
import { test, expect, SITE, lessonData, playLesson, playBoss } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const SRC = () => JSON.parse(fs.readFileSync(path.join(REPO, 'tools', 'lesfabriek', 'src', 'lesdata', 'route-18-v13.json'), 'utf8'));
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
test.describe.configure({ timeout: 180000 });

async function board(page, before) {
  if (before) await page.addInitScript(before);
  await page.goto(SITE() + 'route-18-v13/#docent');
  await page.locator('[data-act="t-share"][data-v="nee"]').click();
  await page.locator('[data-act="t-start"]').click();
  await page.locator('[data-act="proj"]').first().click();
}

test('class intro: at most 90 seconds, one line to read out per scene, goal, roles, zeker or gok, the class goal and what to look for; no date, rule or check question', () => {
  const L = SRC(), X = L.v13.intro, all = X.map(s => [s.big, s.sub, ...(s.art || []).flat()].join(' ')).join(' ');
  expect(X.reduce((n, s) => n + s.sec, 0)).toBeLessThanOrEqual(90);
  for (const s of X) {
    const w = s.sub.split(/\s+/).length; expect(w, s.k).toBeLessThanOrEqual(22);
    expect(w / (s.sec - 1), s.k + ': words per second to read out').toBeLessThanOrEqual(2.2);
    for (const z of s.sub.split(/(?<=[.?!])\s+/)) expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(15);
  }
  expect(all).not.toMatch(/januari|april|\bmei\b|februari|studielink|numerus|gift|terugbetal|propedeuse|[–—]/i);
  for (const m of [/vier zaken/, /20 minuten/, /waarom\?/, /[Zz]eker/, /voltreffer/, /Papierberg/, /eindbaas/, /agenda/]) expect(all).toMatch(m);
  expect(L.v13.voice).toEqual({ file: '', at: [] }); // the slot for a voice file, empty for now
});

test('class intro on the board: full screen, moving scenes, the words light up, it runs by itself to the class timer; pause, arrows, a remote and Esc; fits 1366 x 768, 1280 x 720 and 1920 x 1080', async ({ page }) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.clock.install({ time: new Date('2027-01-12T09:00:00Z') });
  await board(page); const X = SRC().v13.intro;
  await page.locator('[data-v13m="intro"]').click();
  await expect(page.locator('#v13kinplay')).toBeFocused(); await expect(page.locator('#v13kinplay')).toHaveText('Pauze');
  for (const [w, h] of [[1920, 1080], [1280, 720], [1366, 768]]) { await page.setViewportSize({ width: w, height: h });
    const m = await page.evaluate(() => { const r = s => { const e = document.querySelector(s); return { top: e.offsetTop, bottom: e.offsetTop + e.offsetHeight, height: e.offsetHeight }; }, a = r('#v13kina'), t = r('#v13kinh'), y = r('#v13kinsay'), f = r('.v13-kinf'); return { title: t.bottom <= a.top + 1, art: a.height / innerHeight, say: a.bottom <= y.top + 1, end: f.bottom <= innerHeight + 1, size: parseFloat(getComputedStyle(document.querySelector('.v13-w')).fontSize) }; });
    expect(m.title && m.say && m.end, `${w} x ${h}`).toBe(true); expect(m.art).toBeGreaterThan(.5); expect(m.size).toBeGreaterThanOrEqual(30); }
  expect(await page.evaluate(() => document.getElementById('v13kin').getAnimations({ subtree: true }).length)).toBeGreaterThan(5);
  await page.clock.runFor(4000); const lit = await page.locator('.v13-w .on').count(); expect(lit).toBeGreaterThan(2);
  // pause holds the scene and the words
  await page.locator('#v13kinplay').click(); await expect(page.locator('#v13kin')).toHaveClass(/paus/); await page.clock.runFor(20000);
  await expect(page.locator('#v13kinh')).toHaveText(X[0].big); expect(await page.locator('.v13-w .on').count()).toBe(lit);
  await page.locator('#v13kinplay').click(); await page.clock.runFor(X[0].sec * 1000); await expect(page.locator('#v13kinh')).toHaveText(X[1].big);
  await page.keyboard.press('PageDown'); await expect(page.locator('#v13kinh')).toHaveText(X[2].big); await page.keyboard.press('ArrowLeft'); await expect(page.locator('#v13kinh')).toHaveText(X[1].big);
  await page.keyboard.press('Escape'); await expect(page.locator('#v13kin')).toHaveCount(0); await expect(page.locator('#v13strip')).toBeVisible(); // Esc closes the film, not the board
  // from start to end by itself: at most 90 seconds, then the class code and the timer
  await page.locator('[data-v13m="intro"]').click(); let s = 0; while (await page.locator('#v13kin').count() && s < 95) { await page.clock.runFor(1000); s++; }
  expect(s).toBeLessThanOrEqual(90); expect(s).toBeGreaterThan(60); await expect(page.locator('#v13strip')).toBeVisible();
  expect(errs).toEqual([]);
});

test('class intro: reduced motion shows every scene complete and still; sound effects and beat come from WebAudio with the board switch; no request', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reqs = []; await board(page, () => { window.__osc = 0; const A = window.AudioContext; if (!A) return; const o = A.prototype.createOscillator; A.prototype.createOscillator = function () { window.__osc++; return o.call(this); }; });
  page.on('request', r => reqs.push(r.url()));
  await page.locator('#v13bsnd').click(); await page.locator('[data-v13m="intro"]').click(); await page.waitForTimeout(900);
  expect(await page.evaluate(() => window.__osc)).toBe(0); // the board sound is off
  await page.keyboard.press('Escape'); await page.locator('#v13bsnd').click(); await page.locator('[data-v13m="intro"]').click();
  await expect.poll(() => page.evaluate(() => window.__osc), { timeout: 5000 }).toBeGreaterThan(3);
  const X = SRC().v13.intro;
  for (let i = 0; i < X.length; i++) {
    expect(await page.evaluate(() => document.getElementById('v13kin').getAnimations({ subtree: true }).filter(a => a.playState === 'running').length), X[i].k).toBe(0);
    expect(await page.evaluate(() => document.querySelector('.v13-w span:not(.on)') === null)).toBe(true);
    for (const x of (X[i].art || []).flat().flatMap(y => y.split('|'))) expect(await page.locator('#v13kina').textContent()).toContain(x);
    if (i < X.length - 1) await page.locator('#v13kinnext').click();
  }
  await expect(page.locator('#v13kinnext')).toHaveText('Naar de klastimer');
  expect(reqs).toEqual([]);
});

test('class intro: the voice slot. With a file in the lesson data the scenes follow the file; a file that does not play leaves the film on its own clock', async ({ page }) => {
  // a silent wav of 24 seconds, served in place of the future recording
  const n = 8000 * 24, wav = Buffer.alloc(44 + n, 128); wav.write('RIFF', 0); wav.writeUInt32LE(36 + n, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(8000, 28); wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34); wav.write('data', 36); wav.writeUInt32LE(n, 40);
  const html = read('route-18-v13/index.html'), X = SRC().v13.intro, slot = '"voice":{"file":"","at":[]}'; expect(html.split(slot).length).toBe(2);
  expect(html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1]).toContain("media-src 'self'"); // only from the lesson's own address
  await page.route(/\/route-18-v13\/(\?.*)?$/, r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html.replace(slot, '"voice":{"file":"klasintro-stem.wav","at":[0,2,4,6,8,10,12,14]}').replace(/<meta http-equiv="Content-Security-Policy"[^>]+>/, '') }));
  let ok = true; await page.route('**/klasintro-stem.wav', r => ok ? r.fulfill({ contentType: 'audio/wav', body: wav }) : r.fulfill({ status: 404, body: '' }));
  await board(page); await page.locator('[data-v13m="intro"]').click();
  await expect(page.locator('#v13kinh')).toHaveText(X[1].big, { timeout: 6000 }); // after 2 seconds of the file, not after the 9 seconds of the scene
  await page.locator('#v13kinnext').click(); await expect(page.locator('#v13kinh')).toHaveText(X[2].big); await expect(page.locator('#v13kinh')).toHaveText(X[3].big, { timeout: 6000 });
  await page.keyboard.press('Escape'); ok = false; await page.reload(); await page.locator('[data-v13m="intro"]').click(); await page.waitForTimeout(3500); await expect(page.locator('#v13kinh')).toHaveText(X[0].big);
});

for (const width of [360, 390]) test(`phone ${width} px: with a bonus star the star chip wraps and all four locks stay on the screen (M6)`, async ({ page }) => {
  await page.setViewportSize({ width, height: 740 }); await page.goto(SITE() + 'route-18-v13/?speeltest=1');
  await page.locator('form[data-form="start"] button[type="submit"]').click();
  for (const n of await page.$$eval('form[data-form="check"] input[type="radio"][name^="c-"]', e => [...new Set(e.map(x => x.name))])) await page.locator(`form[data-form="check"] input[name="${n}"]`).first().check();
  await page.locator('form[data-form="check"] button[type="submit"]').click(); await expect(page.locator('#progo')).toBeVisible();
  // the saved run of a pair with two locks open and a bonus star, read back by a reload
  await page.evaluate(() => { for (const s of [sessionStorage, localStorage]) { const k = Object.keys(s).find(x => /run/.test(x) && /"view"/.test(s.getItem(x) || '')); if (!k) continue; const d = JSON.parse(s.getItem(k)); Object.assign(d.d, { view: 'intro' }); Object.assign(d.d.run, { ri: 2, first: 4, half: 1, done: 5, std: 4, bstars: 1, digits: ['4', '9'], bonus: { 0: 'done', 1: 'skip' }, roomT0: Date.now() }); s.setItem(k, JSON.stringify(d)); } });
  await page.addInitScript(() => { window.addEventListener('beforeunload', e => e.stopImmediatePropagation(), true); });
  await page.reload(); if (await page.locator('[data-act="resume"]').count()) await page.locator('[data-act="resume"]').click();
  await expect(page.locator('.esc-hud .esc-slots')).toBeVisible(); await expect(page.locator('#hudstars')).toContainText('met bonus');
  const m = await page.evaluate(() => { const r = e => e.getBoundingClientRect(), s = r(document.querySelector('#hudstars')), L = [...document.querySelectorAll('.esc-hud .esc-slots li')].map(r); return { w: innerWidth, first: L[0].left, last: L[3].right, chip: [s.left, s.right], cut: [...document.querySelectorAll('#hudstars small')].some(e => e.scrollWidth > e.clientWidth + 1), page: document.documentElement.scrollWidth }; });
  expect(m.first).toBeGreaterThanOrEqual(0); expect(m.last).toBeLessThanOrEqual(m.chip[0]); expect(m.chip[1]).toBeLessThanOrEqual(m.w); expect(m.cut).toBe(false); expect(m.page).toBeLessThanOrEqual(m.w);
});

test('facts P1 to P3 (fact check of 23 Dec 2026): an open day may need a registration; amounts carry their year; stopping late works from the next month', () => {
  const L = SRC(), raw = JSON.stringify(L, (k, v) => k.startsWith('_') || k === 'changes' ? undefined : v), it = id => L.boss.items.find(x => x.id === id);
  expect(raw).not.toMatch(/open dag vaak niet|dan kan DUO geld terugvragen/);
  expect(it('b-open')).toMatchObject({ text: 'Voor een open dag hoef je je nooit aan te melden.', answer: false }); expect(it('b-open').sources).toContain('skOpenDag'); expect(L.sources.skOpenDag.url).toContain('studiekeuze123.nl');
  expect(it('b-vooraf')).toMatchObject({ prompt: 'Bij welke twee volg je zelf een les?', correct: ['mee', 'proef'] });
  const td = L.rooms[1].teacherDetail; expect(td).toContain('In 2026 was de ov-schuld'); expect(td).toContain('Kijk eerst op duo.nl.'); expect(td).toContain('Dan kan het pas vanaf de volgende maand (DUO).');
});

// ---------- grade of 23 Dec 2026 (69,5): stop lines, the cabinet at 00:00, a boss for every pair, time left, plan date ----------
async function pupil(context, vp) { const p = await context.newPage(); await p.addInitScript(() => { window.E18_REST_MS = 0; }); /* also in a context made by hand: the clock stands still between two taps */ if (vp) await p.setViewportSize(vp); await p.clock.install({ time: new Date('2027-01-12T09:00:00Z') }); await p.goto(SITE() + 'route-18-v13/?speeltest=1'); return { p, L: await lessonData(p) }; }
const leftS = async p => { const [m, s] = (await p.locator('#v13left').textContent()).trim().split(':').map(Number); return m * 60 + s; };

test('the teacher screen and the board say that the pupil screens stop by themselves at 00:00 (typedNote, stopNote, accProjNote)', async ({ page }) => {
  await board(page); await expect(page.locator('.p-note')).toContainText('Om 00:00 stopt elk scherm vanzelf');
  for (const m of ['timer', 'berg', 'doe']) { await page.locator(`[data-v13m="${m}"]`).click(); expect(await page.evaluate(() => document.documentElement.scrollHeight), m + ' fits 1366 x 768').toBeLessThanOrEqual(768); }
  await page.locator('#pback').click(); await expect(page.locator('#ttyped')).toContainText('stoppen de schermen van de leerlingen vanzelf'); await expect(page.locator('#tstopnote')).toContainText('Om 00:00 stoppen de schermen vanzelf');
  expect(await page.locator('#app').innerText()).not.toMatch(/stoppen niet vanzelf|geen melding als de tijd om is/);
});

test('all four slots open at 00:00: one more minute for the code of the cabinet, then a boss; the lock event stays the normal one', async ({ context }) => {
  const { p, L } = await pupil(context); await playLesson(p, L, { stopAt: 'lock' });
  await p.clock.fastForward((await leftS(p) - 3) * 1000); await p.clock.runFor(5000);
  await expect(p.locator('#v13grace')).toContainText('nog 1 minuut'); await expect(p.locator('form[data-form="lock"]')).toBeVisible(); await expect(p.locator('#stoph')).toHaveCount(0);
  await playLesson(p, L, { stopAt: 'open' }); await expect(p.locator('#bossopen')).toContainText('nog één klap'); await expect(p.locator('#v13reveal li')).toHaveCount(1);
  await playLesson(p, L, { stopAt: 'boss' }); await expect(p.locator('#bossh')).toHaveText('Nog één klap: de eindbaas');
});

test('all four slots open and still no code after that minute: Tijd! as before', async ({ context }) => {
  const { p, L } = await pupil(context); await playLesson(p, L, { stopAt: 'lock' }); await p.clock.fastForward((await leftS(p)) * 1000); await p.clock.runFor(1000); await expect(p.locator('#v13grace')).toBeVisible();
  await p.clock.fastForward(60000); await p.clock.runFor(1000); await expect(p.locator('#stoph')).toContainText('Tijd!');
});

test('mini boss: a pair that never opened the cabinet plays 45 to 60 seconds after the end check, easy items first, beaten at three helped, no rank and no record; too late for the debrief: straight to the end screen', async ({ context }) => {
  const { p, L } = await pupil(context); const M = L.boss.mini; await playLesson(p, L, { stopAt: 'pro' }); await p.locator('#progo').click();
  await p.clock.fastForward('20:01'); await p.clock.runFor(600); await expect(p.locator('#stoph')).toContainText('Tijd!');
  await playLesson(p, L, { stopAt: 'boss' }); await expect(p.locator('.bx-mini')).toContainText('60 seconden'); await expect(p.locator('.bx-mini')).toContainText('Help er 3');
  await p.locator('#bossgo').click(); for (const id of M.order.slice(0, 2)) { await expect(p.locator('#bq')).toHaveText(L.boss.items.find(x => x.id === id).text); await playBoss(p, L, { max: 1, stay: true }); }
  await expect(p.locator('#v13dbl')).toBeHidden(); await playBoss(p, L, { max: 1, stay: true });
  await expect(p.locator('#bossh')).toHaveText('Eindbaas verslagen!'); await expect(p.locator('#bossrank, #bossrec, #bossagain')).toHaveCount(0); expect(await p.evaluate(() => localStorage.getItem('e18-boss-best-route-18-v13'))).toBeNull();
  await p.locator('#bossdone').click(); await expect(p.locator('#v13klas')).toContainText('Jullie klappen: de eindbaas.'); await expect(p.locator('#bosswin')).not.toContainText('Stagiair');
  // the time runs out before three are helped: no score of zero, the reasons are open
  const { p: q, L: L2 } = await pupil(await p.context().browser().newContext()); await playLesson(q, L2, { stopAt: 'pro' }); await q.locator('#progo').click(); await q.clock.fastForward('20:01'); await q.clock.runFor(600);
  await playLesson(q, L2, { stopAt: 'boss' }); await q.locator('#bossgo').click(); await playBoss(q, L2, { max: 1, wrong: 1, stay: true }); await q.clock.runFor(70000);
  await expect(q.locator('#bossh')).toHaveText('De tijd is op. Goed gewerkt!'); await expect(q.locator('.bx-mini')).not.toContainText(/\b0\b/); await expect(q.locator('.bx-learn')).toHaveAttribute('open', '');
  const { p: z, L: L3 } = await pupil(await p.context().browser().newContext()); await playLesson(z, L3, { stopAt: 'pro' }); await z.locator('#progo').click(); await z.clock.fastForward('20:01'); await z.clock.runFor(600); await z.locator('#pskip').click();
  await z.clock.fastForward((M.untilSec + 5) * 1000); expect(await playLesson(z, L3, {})).not.toContain('boss'); await expect(z.locator('.v13-win')).toBeVisible();
});

test('a pair with time left: De wachtrij on step 1, new pupils without end, the rule after each answer, the row counts; it closes at the debrief; nothing is sent', async ({ context }) => {
  const { p, L } = await pupil(context); const Q = L.v13.queue, reqs = []; await playLesson(p, L, {}); await expect(p.locator('.v13-win')).toBeVisible(); p.on('request', r => reqs.push(r.url()));
  await p.locator('#v13qgo').click(); const seen = new Set();
  const solve = async () => { const x = await p.locator('#v13qh').textContent(), dip = Q.dips.find(d => x.includes(d[1])), g = Q.goals.filter(y => x.includes(y[1]))[0], dt = Q.dates.filter(d => x.endsWith(d[0] + '.')).sort((a, b) => b[0].length - a[0].length)[0], D = L.v13.transfer.dates.find(y => y[0] === g[2]);
    const late = dt[1][0] > D[2][0] || (dt[1][0] === D[2][0] && dt[1][1] > D[2][1]); return !g[3].includes(dip[0]) ? 'om' : late ? 'laat' : g[2]; };
  for (let i = 1; i <= 12; i++) { const a = await solve(); seen.add(a); if (i % 2) await p.locator(`[data-v13qa="${a}"]`).click(); else await p.keyboard.press(String(Q.answers.findIndex(y => y[0] === a) + 1)); await expect(p.locator('#v13qrow b')).toHaveText(String(i)); await expect(p.locator('#v13qfb')).toContainText('Goed!'); }
  expect(seen.size).toBeGreaterThanOrEqual(3); await expect(p.locator('.v13-q')).toContainText('Topdecaan');
  const a = await solve(), w = Q.answers.find(y => y[0] !== a)[0]; await p.locator(`[data-v13qa="${w}"]`).click(); await expect(p.locator('#v13qrow b')).toHaveText('0'); await expect(p.locator('#v13qfb')).toContainText('Niet goed.'); await expect(p.locator(`[data-v13qa="${a}"]`)).toHaveClass(/v13-good/);
  await p.locator('#v13qnext').click(); await expect(p.locator('#v13qfb')).toHaveCount(0);
  await p.clock.fastForward('24:00'); await p.clock.runFor(600); await expect(p.locator('#v13qend')).toContainText('nabespreking'); await p.locator('#v13qstop').click(); await expect(p.locator('#v13qc')).toHaveCount(0); await expect(p.locator('#v13klas')).toBeVisible();
  expect(reqs).toEqual([]);
});

test('De wachtrij survives a reload in the same tab (on the real clock)', async ({ context }) => {
  const p = await context.newPage(); await p.goto(SITE() + 'route-18-v13/?speeltest=1'); const L = await lessonData(p); await playLesson(p, L, {}); await p.locator('#v13qgo').click(); await p.keyboard.press('1');
  const row = await p.locator('#v13qrow b').textContent(), q = await p.locator('#v13qh').textContent(); await p.reload(); await expect(p.locator('#v13qh')).toHaveText(q); await expect(p.locator('#v13qrow b')).toHaveText(row);
});

test('one new game rule per case; the start screen has three rules; a plan to register after the own last day is refused, another step after it carries a warning; a weak pair reads no 0 of 1 van 4', async ({ context }) => {
  const L0 = SRC(); expect(L0.rooms.map(R => !!R.v13.rule)).toEqual([true, false, false, false]); // 26 Dec 2026: the joker and the time per star are explained where they are used
  const { p, L } = await pupil(context); await expect(p.locator('.esc-rules ul li')).toHaveCount(3); await expect(p.locator('.esc-rules ul')).not.toContainText(/joker|gok/i);
  await playLesson(p, L, { checkWrong: true }); await expect(p.locator('#v13chk')).not.toContainText(/\d van \d/); await expect(p.locator('#v13chk')).toContainText('nabespreken');
  await p.locator('#v13next').click(); await p.locator('#v13next').click();
  for (const [n, v] of [['v13route', 'mbo'], ['v13year', '2027'], ['v13date', 'apr']]) await p.locator(`input[name="${n}"][value="${v}"]`).check(); await p.locator('form[data-v13form="tr"] button[type="submit"]').click(); await p.locator('#v13tolook').click();
  await p.locator('input[name="v13found"][value="al"]').check(); await p.locator('form[data-v13form="look"] button[type="submit"]').click();
  await p.locator('#v13when').fill('2027-04-02'); await p.locator('input[name="v13place"][value="thuis"]').check(); await p.locator('form[data-v13form="plan"] button[type="submit"]').click();
  await expect(p.locator('#v13planerr')).toContainText('na jouw laatste aanmelddag'); await expect(p.locator('#v13planerr')).toContainText('1 april 2027');
  await p.locator('input[name="v13step"][value="open"]').check(); await p.locator('input[name="v13place"][value="bij de opleiding"]').check(); await p.locator('form[data-v13form="plan"] button[type="submit"]').click(); await expect(p.locator('#v13cardw')).toContainText('Meld je dus eerder aan');
});

test('phone: the header and the next line take at most a third of the screen (360 px)', async ({ context }) => {
  const { p, L } = await pupil(context, { width: 360, height: 740 }); await playLesson(p, L, { stopAt: 'q' });
  expect(await p.evaluate(() => document.querySelector('.esc-hud').offsetHeight)).toBeLessThanOrEqual(115); expect(await p.evaluate(() => document.querySelector('.esc-hud').offsetHeight + document.querySelector('#v12next').offsetHeight)).toBeLessThanOrEqual(230);
});
