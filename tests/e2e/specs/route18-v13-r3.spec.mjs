// Route 18 v1.3, third round (23 Dec 2026, afwijking 12): the drawn class intro on the board, the star chip on a phone, the facts P1 to P3 and the
// teacher pack of this version next to that of v1.2.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const SRC = () => JSON.parse(fs.readFileSync(path.join(REPO, 'tools', 'lesfabriek', 'src', 'lesdata', 'route-18.json'), 'utf8'));
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
test.describe.configure({ timeout: 180000 });

async function board(page, before) {
  if (before) await page.addInitScript(before);
  await page.goto(SITE() + 'route-18/#docent');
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
  const html = read('route-18/index.html'), X = SRC().v13.intro, slot = '"voice":{"file":"","at":[]}'; expect(html.split(slot).length).toBe(2);
  expect(html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1]).toContain("media-src 'self'"); // only from the lesson's own address
  await page.route(/\/route-18\/(\?.*)?$/, r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html.replace(slot, '"voice":{"file":"klasintro-stem.wav","at":[0,2,4,6,8,10,12,14]}').replace(/<meta http-equiv="Content-Security-Policy"[^>]+>/, '') }));
  let ok = true; await page.route('**/klasintro-stem.wav', r => ok ? r.fulfill({ contentType: 'audio/wav', body: wav }) : r.fulfill({ status: 404, body: '' }));
  await board(page); await page.locator('[data-v13m="intro"]').click();
  await expect(page.locator('#v13kinh')).toHaveText(X[1].big, { timeout: 6000 }); // after 2 seconds of the file, not after the 9 seconds of the scene
  await page.locator('#v13kinnext').click(); await expect(page.locator('#v13kinh')).toHaveText(X[2].big); await expect(page.locator('#v13kinh')).toHaveText(X[3].big, { timeout: 6000 });
  await page.keyboard.press('Escape'); ok = false; await page.reload(); await page.locator('[data-v13m="intro"]').click(); await page.waitForTimeout(3500); await expect(page.locator('#v13kinh')).toHaveText(X[0].big);
});

for (const width of [360, 390]) test(`phone ${width} px: with a bonus star the star chip wraps and all four locks stay on the screen (M6)`, async ({ page }) => {
  await page.setViewportSize({ width, height: 740 }); await page.goto(SITE() + 'route-18/?speeltest=1');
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
  expect(it('b-vooraf')).toMatchObject({ prompt: 'Bij welke twee volg je zelf een les of minicollege?', correct: ['mee', 'proef'] });
  const td = L.rooms[1].teacherDetail; expect(td).toContain('In 2026 was de ov-schuld'); expect(td).toContain('Kijk eerst op duo.nl.'); expect(td).toContain('Dan kan het pas vanaf de volgende maand (DUO).');
});
