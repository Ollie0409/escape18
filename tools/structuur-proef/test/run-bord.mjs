// Klasbord "Gok, kijk, doe" (route-18-cycli/bord.html) op 1920x1080: alle fasen van de les met de nepklok van Playwright, briefing 1 met de video
// (stop bij de gok, spatie, einde, dan vanzelf de missieklok), briefing 2 in Voorlezen, de missieklok tot 0:00 en het slot dat opengaat, de kast,
// de eindbaas met klasrecord, de nabespreking met de vier stellingen. Schermafbeeldingen per fase. Telt verzoeken naar buiten (moet 0 zijn) en
// fouten in de console. De video's moeten in assets/video/lessen/route-18-cycli/ staan (niet in git; zie README).
//   python3 tools/structuur-proef/test/serve.py 8767 (root van de repo; met Range, zodat de video kan springen), dan:
//   BASE=http://127.0.0.1:8767/ node tools/structuur-proef/test/run-bord.mjs <map>
import fs from 'node:fs';
const { chromium } = await import('/home/claude/escape18/tests/e2e/node_modules/playwright/index.mjs');
const OUT = process.argv[2] || '/tmp/bord'; fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://127.0.0.1:8766/';
const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } }); const req = new Set(), foreign = new Set();
await ctx.route('**/*', r => { const u = r.request().url(); req.add(u.replace(BASE, '').replace(/\?.*$/, '')); if (u.startsWith(BASE) || u.startsWith('blob:') || u.startsWith('data:')) return r.continue(); foreign.add(u); return r.abort(); });
const page = await ctx.newPage(), errs = [], fails = [], ok = (c, w) => { if (!c) fails.push(w); };
page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.clock.install({ time: new Date('2027-01-12T14:00:00+01:00') }); await page.clock.pauseAt(new Date('2027-01-12T14:00:00+01:00'));
let n = 0; const shot = async x => { n++; await page.waitForTimeout(250); await page.screenshot({ path: `${OUT}/${String(n).padStart(2, '0')}-${x}.png` }); };
const st = () => page.evaluate(() => window.E18_BORD_STATE()), run = s => page.clock.runFor(Math.round(s * 1000)), key = k => page.keyboard.press(k);
await page.goto(BASE + 'route-18-cycli/bord.html?klas=KQ7MP'); await page.evaluate(() => document.fonts.ready); await run(2); await page.waitForTimeout(1500); await run(0.5);
await shot('klaarzetten'); const vids = await page.evaluate(() => [...document.querySelectorAll('[id^="vs"]')].map(e => e.textContent));
await page.click('[data-b="test"]'); await page.click('#bstart'); ok((await st()).phase === 'intro', 'start: intro');
await run(1); await shot('intro-1'); await run(25); await shot('intro-3-kast'); await run(14); await shot('intro-4-gok-kijk-doe'); await run(13); await shot('intro-5-doelen'); await run(25);
ok((await st()).phase === 'login', 'intro gaat vanzelf naar inloggen'); await shot('inloggen');
await key('Space'); await run(3); await shot('startcheck'); await key('Space'); ok((await st()).phase === 'brief1', 'briefing 1');
// briefing 1: video (real media time): jump to just before the guess, the board pauses there
const D = await page.evaluate(() => window.E18_BORD), b1 = D.brief[0];
await page.waitForFunction(() => { const v = document.getElementById('bv'); return v && v.readyState >= 1; }, null, { timeout: 15000 }).catch(() => {});
await page.evaluate(t => { const v = document.getElementById('bv'); v.currentTime = t; v.play(); }, b1.pauseAt - 0.8); await page.waitForTimeout(2200); await run(0.3); await shot('briefing-1-video-gok');
const g = await st(); ok(g.vid['1'] && g.vid['1'].over === true && await page.locator('#gok:not([hidden])').count() === 1, 'video stopt bij de gok');
await key('Space'); await page.waitForTimeout(900); await shot('briefing-1-na-de-gok');
await page.evaluate(() => { const v = document.getElementById('bv'); v.currentTime = Math.max(0, v.duration - 0.6); v.play(); }); await page.waitForTimeout(2000); await run(0.3);
ok((await st()).phase === 'mis1', 'einde video: missie 1'); await run(30); await shot('missie-1-klok');
await run(D.brief[0].sec - 30 + 1); ok((await st()).phase === 'reveal2', 'om 0:00: slot 1 open'); await run(1.2); await shot('slot-1-open');
// briefing 2 in Voorlezen
await key('ArrowLeft'); await key('ArrowLeft'); await key('ArrowLeft'); await key('ArrowLeft'); await key('ArrowLeft'); await key('ArrowLeft'); await key('ArrowLeft'); await key('ArrowLeft');
ok((await st()).phase === 'setup', 'pijl links terug tot klaarzetten'); await page.click('[data-b="mode"][data-v="voorlees"]');
for (let i = 0; i < 7; i++) await key('ArrowRight'); ok((await st()).phase === 'brief2', 'pijl rechts naar briefing 2'); await shot('voorlezen-titel');
await key('Space'); await run(1.1); await shot('voorlezen-gok-aftellen'); await run(3); await shot('voorlezen-vingers-op'); await key('Space'); await shot('voorlezen-antwoord');
await key('Space'); await shot('voorlezen-dit-neem-je-mee'); await key('Space'); await shot('voorlezen-missie'); await key('Space'); ok((await st()).phase === 'mis2', 'voorlezen: naar missie 2');
await run(D.brief[1].sec - 8); await shot('missie-2-laatste-seconden'); await run(9);
// on to the cabinet and the end
while ((await st()).phase !== 'kast') await key('ArrowRight'); await run(1.2); await shot('kast');
await key('ArrowRight'); await shot('eindcheck'); await key('ArrowRight'); await page.fill('#rec', '478'); await page.press('#rec', 'Enter'); await shot('eindbaas-klasrecord');
await key('ArrowRight'); await shot('eindscherm'); await key('ArrowRight'); await shot('nabespreken-stelling-1');
await key('Space'); await run(3.2); await shot('nabespreken-vingers-op'); await key('Space'); await shot('nabespreken-antwoord-1');
for (let i = 0; i < 10; i++) await key('Space'); ok((await st()).k === 4 || (await st()).phase === 'strook', 'vier stellingen'); await shot('nabespreken-slot');
await key('Space'); await shot('strook'); await key('ArrowRight'); await shot('einde');
// reload keeps the phase
await page.reload(); await run(0.5); ok((await st()).phase === 'einde', 'herladen houdt de fase');
const overflow = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 2 || document.documentElement.scrollWidth > innerWidth + 1);
await browser.close();
const out = { fails, errors: errs, videos: vids, foreign: [...foreign], requests: [...req].sort(), overflowAtEnd: overflow, shots: n };
fs.writeFileSync(`${OUT}/bord.json`, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
process.exit(fails.length || errs.length || foreign.size ? 1 : 0);
