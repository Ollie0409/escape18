// Rookproef van missie 1 (structuurproef): speelt de missie in Chrome op 1366x768 en 360x740, maakt schermafbeeldingen,
// telt de woorden en controleert dat de pagina niets naar buiten stuurt (alleen eigen bestanden, geen fout in de console).
//   python3 -m http.server 8765 (vanuit de root van de repo), dan: node tools/structuur-proef/test/run-missie.mjs <map voor schermafbeeldingen>
import fs from 'node:fs';
const { chromium } = await import(new URL('../../../tests/e2e/node_modules/playwright/index.mjs', import.meta.url));
const OUT = process.argv[2] || '/tmp/missie-shots'; fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://127.0.0.1:8765/tools/structuur-proef/missie/';
const browser = await chromium.launch({ channel: 'chrome' });
const problems = [], requests = new Set();
async function page(w, h, q = '') {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  p.on('console', m => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
  p.on('pageerror', e => problems.push('pageerror: ' + e.message));
  p.on('request', r => requests.add(r.url().replace(/\?.*$/, '')));
  await p.goto(BASE + q); await p.evaluate(() => document.fonts.ready);
  return p;
}
const snap = async (p, name) => { await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/${name}.png`, fullPage: true }); console.log('shot', name); };
const pickBtn = (p, v) => p.click(`.vf-b[data-v="${v}"]`);
// 1. Chromebook: whole mission
let p = await page(1366, 768, '?stil=1');
await snap(p, '01-intro');
await p.click('[data-act="start"]'); await snap(p, '02-veeg-kaart1');
const rows = await p.evaluate(() => window.E18_MISSIE.D.inbox.rows.map(r => [r[0], r[6]]));
for (const [id, good] of rows) { const v = id === 'i3' ? (good === 'ja' ? 'om' : 'ja') : good; await pickBtn(p, v); if (id === 'i3') await snap(p, '03-veeg-fout-met-waarom'); }
await snap(p, '04-veeg-nog-een-keer');
await pickBtn(p, 'om'); await snap(p, '05-briefje');
await p.click('[data-act="toRoute"]'); await snap(p, '06-route-leeg');
// first try: two cards swapped (r4 and r5)
const R = await p.evaluate(() => ({ rows: window.E18_MISSIE.D.route.rows.map(r => r[0]), correct: window.E18_MISSIE.D.route.correct }));
const want = { ...R.correct, r4: 'nee', r5: 'dan' };
for (const id of R.rows) { await p.click(`#r-c-${id}`); await p.click(`#r-s-${want[id]}`); }
await snap(p, '07-route-gelegd');
await p.click('[data-act="checkRoute"]'); await snap(p, '08-route-fout-met-waarom');
for (const id of ['r4', 'r5']) { await p.click(`#r-c-${id}`); await p.click(`#r-s-${R.correct[id]}`); }
await p.click('[data-act="checkRoute"]'); await snap(p, '09-slot-open');
await p.click('[data-act="turbo"]'); await p.click('[data-v="t2"]'); await p.click('[data-v="t4"]'); await snap(p, '10-turbo-gekozen');
await p.click('[data-act="checkTurbo"]'); await snap(p, '11-turbo-klaar');
const words = await p.evaluate(() => { const D = window.E18_MISSIE.D; const out = []; const walk = x => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.entries(x).forEach(([k, v]) => { if (k !== 'correct' && k !== 'minutes') walk(v); }); }; walk(D); return out.join(' ').split(/\s+/).filter(w => /[A-Za-zÀ-ÿ0-9]/.test(w)).length; });
const stars = await p.evaluate(() => window.E18_MISSIE.S.stars);
await p.close();
// 2. Terugkijken
p = await page(1366, 768, '?stil=1'); await p.click('[data-act="start"]'); await p.click('#peek'); await snap(p, '12-terugkijken'); await p.close();
// 3. Phone 360x740
p = await page(360, 740, '?stil=1'); await p.click('[data-act="start"]'); await snap(p, '13-telefoon-veeg');
for (const [, good] of rows) await pickBtn(p, good);
await p.click('[data-act="toRoute"]'); await snap(p, '14-telefoon-route');
const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1); await p.close();
// 4. Keyboard only: start and the first two cards with arrow keys
p = await page(1366, 768, '?stil=1'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
const kb1 = await p.evaluate(() => window.E18_MISSIE.S.step); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
const kb2 = await p.evaluate(() => window.E18_MISSIE.S.inbox.i); const foc = await p.evaluate(() => document.activeElement && document.activeElement.id); await p.close();
// 5. Time up after 12 seconds
p = await page(1366, 768, '?stil=1&tijd=12'); await p.click('[data-act="start"]'); await pickBtn(p, 'ja'); await p.waitForTimeout(12500); await snap(p, '15-tijd-om');
const tu = await p.evaluate(() => [window.E18_MISSIE.S.step, window.E18_MISSIE.S.lock]); await p.close();
// 6. Reduced motion: nothing animates after a right answer
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' }); p = await ctx.newPage(); await p.goto(BASE + '?stil=1');
await p.click('[data-act="start"]'); await pickBtn(p, 'ja'); const anims = await p.evaluate(() => document.getAnimations().length); await ctx.close();
await browser.close();
const foreign = [...requests].filter(u => !u.startsWith(BASE.replace(/tools\/structuur-proef\/missie\/$/, '')));
const res = { words_in_mission_data: words, stars_run1: stars, keyboard: { step: kb1, cards_done: kb2, focus: foc }, time_up: tu, phone_sideways_scroll: overflow, animations_reduced_motion: anims, requests: [...requests].map(u => u.replace(BASE, '')), foreign_requests: foreign, problems };
console.log(JSON.stringify(res, null, 1));
process.exit(problems.length || foreign.length || overflow ? 1 : 0);
