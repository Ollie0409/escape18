// Klasbord "Gok, kijk, doe" (route-18-cycli/bord.html) op 1920x1080: alle fasen van de les met de nepklok van Playwright. Sinds de fixes van
// 20 december 2026: Voorlezen is standaard en de les loopt helemaal zonder video (briefing 1 tot en met 4 voorgelezen; Video kan pas als alle vier de
// video's er zijn); bij elke missie de startcode, die elke 15 seconden verandert en gelijk is aan wat de lespagina rekent; de kast gaat na 1 minuut
// vanzelf naar de eindcheck; de nabespreking met twee stellingen die kloppen en twee die niet kloppen; geen CONCEPT in beeld, behalve een
// waarschuwing nadat iemand zelf een conceptvideo laadt. Schermafbeeldingen per fase. Telt verzoeken naar buiten (moet 0 zijn) en fouten in de console.
//   python3 -m http.server 8766 --bind 127.0.0.1 (root van de repo), dan: BASE=http://127.0.0.1:8766/ node tools/structuur-proef/test/run-bord.mjs <map>
import fs from 'node:fs';
const { chromium } = await import(new URL('../../../tests/e2e/node_modules/playwright/index.mjs', import.meta.url));
const OUT = process.argv[2] || '/tmp/bord'; fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://127.0.0.1:8766/';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } }); const req = new Set(), foreign = new Set();
await ctx.route('**/*', r => { const u = r.request().url(); req.add(u.replace(BASE, '').replace(/\?.*$/, '')); if (u.endsWith('/config.js')) return r.fulfill({ contentType: 'text/javascript', body: 'window.E18_CONFIG={};' }); if (u.startsWith(BASE) || u.startsWith('blob:') || u.startsWith('data:')) return r.continue(); foreign.add(u); return r.abort(); });
const page = await ctx.newPage(), errs = [], fails = [], ok = (c, w) => { if (!c) fails.push(w); return !!c; };
page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
await page.clock.install({ time: new Date('2027-01-12T14:00:00+01:00') }); await page.clock.pauseAt(new Date('2027-01-12T14:00:00+01:00'));
let n = 0; const shot = async x => { n++; await page.waitForTimeout(200); await page.screenshot({ path: `${OUT}/${String(n).padStart(2, '0')}-${x}.png` }); };
const st = () => page.evaluate(() => window.E18_BORD_STATE()), run = s => page.clock.runFor(Math.round(s * 1000)), key = k => page.keyboard.press(k);
const concept = () => page.evaluate(() => /CONCEPT|\(concept\)/.test(document.body.innerText + ' ' + document.title));
await page.goto(BASE + 'route-18-cycli/bord.html?klas=KQ7MP'); await page.evaluate(() => document.fonts.ready); await run(2); await page.waitForTimeout(1200); await run(0.5);
await shot('klaarzetten'); const s0 = await st();
ok(s0.mode === 'voorlees', 'Voorlezen is standaard'); ok(await page.locator('[data-b="mode"][data-v="video"]').isDisabled(), 'Video uit zonder video\'s'); ok(!(await concept()), 'geen CONCEPT op Klaarzetten');
const vids = await page.evaluate(() => [...document.querySelectorAll('[id^="vs"]')].map(e => e.textContent));
await page.click('[data-b="test"]'); await page.click('#bstart'); ok((await st()).phase === 'intro', 'start: intro');
await run(1); await shot('intro-1'); await run(25); await run(14); await run(13); await shot('intro-doelen'); await run(25);
ok((await st()).phase === 'login', 'intro gaat vanzelf naar inloggen');
await key('Space'); await run(3); await shot('startcheck');
// the start codes: the board and the lesson page give the same codes (3 class codes x 4 missions x 22 slots)
const D = await page.evaluate(() => window.E18_BORD), seeds = ['KQ7MP', 'A2B3C', '48213'], board = await page.evaluate(seeds => seeds.flatMap(s => [1, 2, 3, 4].flatMap(m => Array.from({ length: 22 }, (x, k) => window.E18_BORD_CODE(s, m, k)))), seeds);
const lp = await ctx.newPage(); await lp.goto(BASE + 'route-18-cycli/?speeltest=1'); const lesson = await lp.evaluate(seeds => seeds.flatMap(s => [1, 2, 3, 4].flatMap(m => Array.from({ length: 22 }, (x, k) => window.E18_CYCLI.code(m, k, s)))), seeds); await lp.close();
ok(JSON.stringify(board) === JSON.stringify(lesson), 'startcodes van bord en lespagina gelijk'); ok(new Set(board.slice(0, 22)).size === 22, '22 verschillende codes in een missie');
// four briefings read aloud, each mission with its code
for (let z = 1; z <= 4; z++) {
  await key('Space'); if (z === 1) { ok((await st()).phase === 'brief1', 'briefing 1'); }
  ok((await st()).phase === 'brief' + z, `briefing ${z}`); if (z <= 2) await shot(`voorlezen-${z}-titel`);
  await key('Space'); await run(1.1); if (z === 1) await shot('voorlezen-gok-aftellen'); await run(3); await key('Space'); if (z === 1) await shot('voorlezen-antwoord');
  await key('Space'); if (z === 1) await shot('voorlezen-dit-neem-je-mee'); await key('Space'); if (z === 1) await shot('voorlezen-missie'); await key('Space');
  ok((await st()).phase === 'mis' + z, `voorlezen: naar missie ${z}`); await run(2);
  const c0 = await page.locator('#mcodev').textContent(); ok(+c0 === board[(z - 1) * 22], `missie ${z}: code van slot 0`);
  await run(15); const c1 = await page.locator('#mcodev').textContent(); ok(+c1 === board[(z - 1) * 22 + 1] && c1 !== c0, `missie ${z}: na 15 s de code van slot 1`);
  if (z === 1) await shot('missie-1-klok-en-code'); if (z === 2) ok(!(await concept()), 'geen CONCEPT in een missie');
  await run(D.brief[z - 1].sec - 17 + 1);
  if (z < 4) { ok((await st()).phase === 'reveal' + (z + 1), `om 0:00: slot ${z} open`); if (z === 1) { await run(1.2); await shot('slot-1-open'); } }
}
ok((await st()).phase === 'kast', 'na missie 4: de kast'); await run(1.2); await shot('kast');
await run((D.after || {}).kastSec - 5); ok((await st()).phase === 'kast', 'kast nog net'); await run(4); ok((await st()).phase === 'eindcheck', 'na 1 minuut vanzelf de eindcheck'); await shot('eindcheck');
await key('ArrowRight'); await page.fill('#rec', '478'); await page.press('#rec', 'Enter'); await shot('eindbaas-klasrecord');
await key('ArrowRight'); await shot('eindscherm'); ok(/1\s*Wat jullie bereikten[\s\S]*2\s*Nabespreken[\s\S]*3\s*Jouw plan/.test(await page.locator('#stage').innerText()), 'eindscherm: volgorde 1 bereikt, 2 nabespreken, 3 plan');
await key('ArrowRight'); await shot('nabespreken-stelling-1');
const truth = [];
for (let k = 0; k < D.debrief.length; k++) { await key('Space'); await run(3.2); await key('Space'); if (k === 0) await shot('nabespreken-antwoord-1'); if (k === 1) await shot('nabespreken-antwoord-2');
  const cls = await page.evaluate(() => [...document.querySelectorAll('.b-deb .b-two li')].map(l => l.className)); truth.push(cls[0] === 'ok'); ok(cls[0] === (D.debrief[k][2] ? 'ok' : 'no') && cls[1] === (D.debrief[k][2] ? 'no' : 'ok'), `stelling ${k + 1}: het goede antwoord groen`); await key('Space'); }
ok(truth.filter(Boolean).length === 2 && truth.filter(x => !x).length === 2, 'twee stellingen kloppen, twee niet'); await shot('nabespreken-slot');
await key('Space'); await shot('strook'); await key('ArrowRight'); await shot('einde');
await page.reload(); await run(0.5); ok((await st()).phase === 'einde', 'herladen houdt de fase');
const overflow = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 2 || document.documentElement.scrollWidth > innerWidth + 1);
// a fresh board: a draft video loaded by hand is named as a draft on Klaarzetten; Video stays off until all four are there
const p2 = await ctx.newPage(); await p2.goto(BASE + 'route-18-cycli/bord.html?klas=KQ7MP'); await p2.waitForTimeout(800);
await p2.setInputFiles('#files', { name: 'briefing-zaak1-concept-zonder-stem.mp4', mimeType: 'video/mp4', buffer: Buffer.from('00') }); await p2.waitForTimeout(300);
ok(await p2.locator('#draftwarn').count() === 1, 'conceptvideo geladen: waarschuwing op Klaarzetten'); await p2.screenshot({ path: `${OUT}/zz-conceptvideo-geladen.png` });
ok(await p2.locator('[data-b="mode"][data-v="video"]').isDisabled(), 'Video blijft uit met een video die niet speelt');
await browser.close();
const out = { fails, errors: errs, videos: vids, foreign: [...foreign], requests: [...req].sort(), overflowAtEnd: overflow, shots: n, codes: board.slice(0, 6) };
fs.writeFileSync(`${OUT}/bord.json`, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
process.exit(fails.length || errs.length || foreign.size ? 1 : 0);
