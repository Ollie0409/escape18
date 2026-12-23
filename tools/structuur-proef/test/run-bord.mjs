// Klasbord "Gok, kijk, doe" (route-18-cycli/bord.html) op 1920x1080: alle fasen van de les met de nepklok van Playwright. Sinds de fixes van
// 20 december 2026: Voorlezen is standaard en de les loopt helemaal zonder video (briefing 1 tot en met 4 voorgelezen; Video kan pas als alle vier de
// video's er zijn); bij elke missie de startcode, die elke 15 seconden verandert en gelijk is aan wat de lespagina rekent; de kast gaat na 1 minuut
// vanzelf naar de eindcheck; de klas tegen de eindbaas (versie 1.1); de nabespreking met twee stellingen die kloppen en twee die niet kloppen; geen CONCEPT in beeld, behalve een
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
await key('ArrowRight'); ok((await st()).phase === 'eindbaas', 'eindbaas'); await shot('eindbaas');
await key('ArrowRight'); await shot('eindscherm'); ok(/1\s*Wat jullie bereikten[\s\S]*2\s*Nabespreken[\s\S]*3\s*Doe het nu/.test(await page.locator('#stage').innerText()), 'eindscherm: volgorde 1 bereikt, 2 nabespreken, 3 Doe het nu');
// Klas tegen de eindbaas (version 1.1): the goal follows the number of pairs, keys and buttons, undo, one win moment, a kind result below the goal, at most 60 s, one key to skip
await key('ArrowRight'); ok((await st()).phase === 'klasbaas', 'na het eindscherm: klas tegen de eindbaas'); const hp = () => page.evaluate(() => ({ rest: Number(document.getElementById('hp').getAttribute('aria-valuenow')), goal: Number(document.getElementById('hp').getAttribute('aria-valuemax')), bar: document.getElementById('hpbar').style.transform, total: Number(document.getElementById('ftotal').textContent), h: document.getElementById('fh').textContent, won: !!document.querySelector('.b-fight.won') }));
const K = D.klasbaas; let z = await hp(); ok(z.goal === K.perTweetal * K.tweetallen && z.rest === z.goal, `doel ${z.goal} bij ${K.tweetallen} tweetallen`); await page.click('[data-pairs="-1"]'); await page.click('[data-pairs="-1"]'); z = await hp(); ok(z.goal === K.perTweetal * (K.tweetallen - 2), `doel schuift mee: ${z.goal}`); await shot('klasbaas-start');
await key('9'); await key('0'); await page.click('[data-hit="5"]'); z = await hp(); ok(z.total === 24 && z.rest === z.goal - 24, `9 + 10 + 5 = ${z.total}`); await key('Backspace'); z = await hp(); ok(z.total === 19, 'herstel neemt de laatste terug'); await page.click('[data-hit="10"]'); await page.click('[data-hit="10"]'); z = await hp(); ok(!z.won && z.rest === z.goal - 39 && /scaleX\(0\.2/.test(z.bar), 'de balk zakt: ' + z.bar); await shot('klasbaas-wankelt');
const vp = page.viewportSize(); await page.setViewportSize({ width: 1366, height: 768 }); const o1 = await page.evaluate(() => [document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth]); ok(o1[0] <= 2 && o1[1] <= 1, 'klasbaas past op 1366x768: ' + o1); await shot('klasbaas-1366'); await page.setViewportSize(vp);
await key('8'); ok(!(await hp()).won, 'nog niet'); await key('7'); z = await hp(); ok(z.won && z.rest === 0 && z.h === K.winst, 'het klasdoel gehaald: ' + z.h); await run(0.6); await shot('klasbaas-wint'); await key('6'); z = await hp(); ok(z.won && z.total === 60 && z.h === K.winst, 'doortellen na de winst: geen tweede feest'); await run(58); ok((await st()).phase === 'nabespreken' || (await st()).inPhase < 61, 'hoogstens een minuut'); await run(3); ok((await st()).phase === 'nabespreken', 'na een minuut vanzelf de nabespreking');
await key('ArrowLeft'); await key('Backspace'); await key('Backspace'); await key('Backspace'); z = await hp(); ok(!z.won, 'herstel onder het doel: weer open'); await key('Space'); z = await hp(); ok(!z.won && /keer raak/.test(z.h) && /Sterk gespeeld/.test(await page.locator('#flead').innerText()), 'onder het doel: een vriendelijke uitslag: ' + z.h); await shot('klasbaas-net-niet'); await run(9); ok((await st()).phase === 'klasbaas', 'de uitslag blijft even staan'); await run(2); ok((await st()).phase === 'nabespreken', 'dan de nabespreking');
await key('ArrowLeft'); await key('ArrowRight'); ok((await st()).phase === 'nabespreken', 'overslaan met een toets'); await shot('nabespreken-stelling-1');
const truth = [];
for (let k = 0; k < D.debrief.length; k++) { await key('Space'); await run(3.2); await key('Space'); if (k === 0) await shot('nabespreken-antwoord-1'); if (k === 1) await shot('nabespreken-antwoord-2');
  const cls = await page.evaluate(() => [...document.querySelectorAll('.b-deb .b-two li')].map(l => l.className)); truth.push(cls[0] === 'ok'); ok(cls[0] === (D.debrief[k][2] ? 'ok' : 'no') && cls[1] === (D.debrief[k][2] ? 'no' : 'ok'), `stelling ${k + 1}: het goede antwoord groen`); await key('Space'); }
ok(truth.filter(Boolean).length === 2 && truth.filter(x => !x).length === 2, 'twee stellingen kloppen, twee niet'); await shot('nabespreken-slot');
// Doe het nu (version 1.1): from class minute 41:00 to exactly 45:00, halfway change places, the last half minute hands up, then the end by itself
await run(2460 - (await st()).clock); await key('Space'); const h1 = () => page.locator('#stage h1').innerText(); let s1 = await st(); ok(s1.phase === 'strook' && Math.abs(s1.clock - 2460) < 1.5, `Doe het nu begint op 41:00 (${s1.clock})`); await run(1); ok(/één echte stap/.test(await h1()), 'Doe het nu: eerste leerling'); await shot('doe-het-nu');
await run(103); ok(!/Wissel/.test(await h1()), 'nog niet wisselen na 1:44'); await run(3); ok(/Wissel/.test(await h1()), 'halverwege: wissel'); await shot('doe-het-nu-wissel'); await run(104); ok(/Hand op/.test(await h1()), 'laatste halve minuut: hand op');
await run(27); ok((await st()).phase === 'strook', 'om 44:58 nog bezig'); await run(3); s1 = await st(); ok(s1.phase === 'einde' && s1.clock >= 2699 && s1.clock <= 2702, `het bord sluit de les om 45:00 (${s1.clock})`); await shot('einde');
await key('ArrowLeft'); ok((await st()).phase === 'strook', 'terug naar Doe het nu'); await key('Space'); ok(/Wissel/.test(await h1()), 'spatie: eerder wisselen'); await key('Space'); await key('Space'); ok((await st()).phase === 'einde', 'spatie: door naar het einde');
await page.reload(); await run(0.5); ok((await st()).phase === 'einde', 'herladen houdt de fase');
const overflow = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 2 || document.documentElement.scrollWidth > innerWidth + 1);
// a fresh board: a draft video loaded by hand is named as a draft on Klaarzetten; Video stays off until all four are there
const p2 = await ctx.newPage(); await p2.goto(BASE + 'route-18-cycli/bord.html?klas=KQ7MP'); await p2.waitForTimeout(800);
await p2.setInputFiles('#files', { name: 'briefing-zaak1-concept-zonder-stem.mp4', mimeType: 'video/mp4', buffer: Buffer.from('00') }); await p2.waitForTimeout(300);
ok(await p2.locator('#draftwarn').count() === 1, 'conceptvideo geladen: waarschuwing op Klaarzetten'); await p2.screenshot({ path: `${OUT}/zz-conceptvideo-geladen.png` });
ok(await p2.locator('[data-b="mode"][data-v="video"]').isDisabled(), 'Video blijft uit met een video die niet speelt');
// axe-core and reduced motion on the new phases (own context: the board's CSP blocks a script from the test otherwise)
const AXE = fs.readFileSync(new URL('../../../tests/e2e/node_modules/axe-core/axe.min.js', import.meta.url), 'utf8'), c3 = await browser.newContext({ viewport: { width: 1366, height: 768 }, bypassCSP: true, reducedMotion: 'reduce' }), p3 = await c3.newPage(), ax = {};
await p3.goto(BASE + 'route-18-cycli/bord.html?klas=KQ7MP'); for (const ph of ['setup', 'eindbaas', 'klasbaas', 'klasbaas-winst', 'strook']) {
  await p3.evaluate(ph => { const x = JSON.parse(sessionStorage.getItem('e18-bord-cycli-v1') || '{"v":2,"s":{}}'); const t = Date.now(); Object.assign(x.s, { phase: ph.replace('-winst', ''), t0: t - 2000e3, at: t - 1000, sub: 0, k: 0, hits: ph.endsWith('winst') ? [60] : [], won: ph.endsWith('winst'), mode: 'voorlees', snd: false, paused: false, klas: 'KQ7MP', vid: {} }); sessionStorage.setItem('e18-bord-cycli-v1', JSON.stringify(x)); }, ph);
  await p3.reload(); await p3.waitForTimeout(400); await p3.evaluate(AXE); ax[ph] = await p3.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(v => `${v.id} ${v.nodes.length}x ${v.nodes[0].target}`)); ok(!ax[ph].length, `axe ${ph}: ${ax[ph].join(' | ')}`);
  const an = await p3.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length); ok(an === 0, `minder beweging ${ph}: ${an} animaties`); const of = await p3.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(of <= 1, `1366 breed ${ph}: ${of}`); }
await browser.close();
const out = { axe: ax, fails, errors: errs, videos: vids, foreign: [...foreign], requests: [...req].sort(), overflowAtEnd: overflow, shots: n, codes: board.slice(0, 6) };
fs.writeFileSync(`${OUT}/bord.json`, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
process.exit(fails.length || errs.length || foreign.size ? 1 : 0);
