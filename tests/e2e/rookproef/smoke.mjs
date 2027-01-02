// Rookproef Escape 18, vóór elke pilotdag. Gebruik:
//   node smoke.mjs <BASE-URL met slash> <slug> [<slug> ...]       (BASE: https://ollie0409.github.io/escape18/)
//   node smoke.mjs --local <slug> ...                              (repo lokaal op poort 8590, zonder internet)
// Speelt als docent (Ja en Nee), 3 tweetallen (Ja), met script.google.com GEBLOKKEERD en daarna OK (gemockt).
// Er gaat nooit iets naar Google. Exit 0 = GO, exit 1 = NO-GO. Eis: Playwright en Google Chrome op de machine.
import fs from 'node:fs'; import { chromium } from 'playwright';
import { playLesson, lessonData, waitQueueEmpty, lockCodeOf } from './play.mjs';
import { installGoogleMock, newBackend, GOOGLE } from '../lib/backend-mock.mjs';
const args = process.argv.slice(2); const local = args[0] === '--local'; if (local) args.shift();
let BASE = local ? 'http://127.0.0.1:8590/escape18/' : args.shift(); const slugs = args;
if (local) { const { startServer } = await import('./lib.mjs'); await startServer(8590); }
const ALLOWED = new RegExp('^' + BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/escape18\\\/$/, '') );
const fails = [], notes = []; const bad = (s, m) => { fails.push(`[${s}] ${m}`); console.log('NO-GO', s, m); }; const ok = (s, m) => console.log('ok   ', s, m);
// Google never gets a request from this browser. The mock answers routed requests; a request the routes miss (fetch keepalive on
// pagehide is not intercepted by Playwright) goes through this PAC file to a dead proxy instead of the live backend. 7 Dec 2026: every
// 'blocked' run wrote a real teacher_start to the live Sheet. Other hosts keep the usual way (the https_proxy of the machine, or DIRECT).
const up = (process.env.https_proxy || process.env.HTTPS_PROXY || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^.*@/, '');
const pac = 'function FindProxyForURL(u,h){if(h==="script.google.com"||dnsDomainIs(h,".googleusercontent.com"))return "PROXY 127.0.0.1:9";return "' + (up ? 'PROXY ' + up : 'DIRECT') + '";}';
const b = await chromium.launch({ channel: 'chrome', args: ['--proxy-pac-url=data:application/x-ns-proxy-autoconfig;base64,' + Buffer.from(pac).toString('base64')] });
async function ctx(mode, backend = newBackend()) { const c = await b.newContext({ viewport: { width: 1366, height: 768 }, locale: 'nl-NL' }); await c.addInitScript(() => { window.E18_REST_MS = 0; }); /* geen rust na een nieuw scherm: de rookproef tikt sneller dan een leerling, net als tests/e2e/lib/fixtures.mjs */ const mock = await installGoogleMock(c, { backend, mode });
  const foreign = []; await c.route(u => !u.href.startsWith(BASE.replace(/escape18\/$/, '')) && !GOOGLE.test(u.href) && !/^(data|blob|about):/.test(u.href), r => { foreign.push(r.request().url()); r.abort(); });
  const errs = []; c.on('page', p => { p.on('pageerror', e => errs.push(e.message.slice(0, 150))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text().slice(0, 150)); }); });
  return { c, backend, mock, foreign, errs }; }
// 1. catalogus
{ const { c } = await ctx('ok'); const p = await c.newPage(); const r = await p.goto(BASE + 'lessons.json'); const j = JSON.parse(await r.text());
  if (r.status() !== 200 || j.lessons.length !== 21) bad('site', 'lessons.json: ' + r.status() + ', ' + (j.lessons || []).length + ' lessen (verwacht 21)'); else ok('site', '21 lessen in lessons.json');
  globalThis.CAT = Object.fromEntries(j.lessons.map(l => [l.slug, l])); await c.close(); }
const expected = fs.existsSync('expected.json') ? JSON.parse(fs.readFileSync('expected.json', 'utf8')) : {}; // {slug:{code,checked,build}} (zie §7 van het verslag)
for (const slug of slugs) {
  for (const mode of ['ok', 'blocked']) {
    const { c, backend, foreign, errs } = await ctx(mode); const foreignAll = [foreign], errsAll = [errs]; const t = await c.newPage(); const tag = slug + '/' + mode;
    try {
      const t0 = Date.now(); await t.goto(BASE + slug + '/#docent'); await t.locator('[data-act="t-share"][data-v="ja"]').click(); await t.locator('[data-act="t-start"]').click();
      const code = (await t.locator('#tcode').textContent()).trim(); if (!/^[A-HJ-NP-Z2-9]{5}$/.test(code) || (code.match(/\d/g) || []).length >= 4) bad(tag, 'klascode ongeldig: ' + code);
      const link = await t.locator('#tlink').innerText(); if (!link.includes('?klas=' + code)) bad(tag, 'link zonder klascode: ' + link.slice(0, 80));
      if (!(await t.locator('.t-qr svg').count())) bad(tag, 'geen QR');
      await t.locator('#tproj').click(); if (!(await t.locator('#pcode').isVisible())) bad(tag, 'projectiemodus toont geen code'); await t.keyboard.press('Escape');
      ok(tag, `docentenscherm klaar in ${Date.now() - t0} ms, code ${code}`);
      const L = await (async () => { const p = await c.newPage(); await p.goto(BASE + slug + '/?klas=' + code); await p.locator('form[data-form="start"]').waitFor({ timeout: 20000 }); const d = await lessonData(p); d.__build = await p.evaluate(() => (window.E18_BUILD || {}).version); await p.close(); return d; })();
      const slot = lockCodeOf(L); const ex = expected[slug] || {}; // Route 18 v1.2: the cabinet's code follows the planner
      if (ex.code && ex.code !== slot) bad(tag, `slotcode ${slot} ≠ pakket ${ex.code}`); if (ex.checked && ex.checked !== L.checked) bad(tag, `controledatum ${L.checked} ≠ pakket ${ex.checked}`); if (ex.build && ex.build !== L.__build) bad(tag, `les-build ${L.__build} ≠ pakket ${ex.build}`);
      if (CAT[slug] && CAT[slug].last_checked !== L.checked) bad(tag, `lessons.json ${CAT[slug].last_checked} ≠ les ${L.checked}`);
      const extra = [0, 1, 2].map(() => null); const pages = await Promise.all(extra.map(async (_, i) => { const x = await ctx(mode, backend); extra[i] = x; foreignAll.push(x.foreign); errsAll.push(x.errs); const p = await x.c.newPage(); await p.goto(BASE + slug + '/?klas=' + code); await p.locator('form[data-form="start"]').waitFor({ timeout: 20000 }); return p; }));
      await Promise.all(pages.map((p, i) => playLesson(p, L, { wrongFirst: i === 1, hints: i === 2, feedback: true, maxSteps: 500, boss: i === 0 && L.boss ? 'play' : undefined, bossOpts: { wrong: 3 } })));
      ok(tag, '3 tweetallen speelden de les uit, slot ging open');
      if (L.boss) { // Route 18 v1.2 eindbaas (19 Dec 2026): tweetal 1 speelt hem uit, de andere twee slaan hem over; er wordt niets van verstuurd
        const S = await pages[0].evaluate(() => window.E18_BOSS_SCORE || null);
        if (!S || !(S.score > 0) || !S.rank) bad(tag, 'eindbaas niet uitgespeeld: ' + JSON.stringify(S)); else ok(tag, `eindbaas uitgespeeld: ${S.score} punten, ${S.rank}, ${S.right} goed, ${S.wrong} fout`);
        const skipped = await pages[1].evaluate(() => window.E18_BOSS_SCORE || null); if (skipped) bad(tag, 'eindbaas-score zonder spelen');
      }
      if (mode === 'ok') { for (const p of pages) await waitQueueEmpty(p, 30000); const n = new Set(backend.events().filter(e => e.cls === code && e.type !== 'teacher_start').map(e => e.session)).size; if (n !== 3) bad(tag, 'backend ziet ' + n + ' van 3 tweetallen'); else ok(tag, 'delen: 3 van 3 tweetallen aangekomen'); }
      else { const q = await pages[0].evaluate(() => JSON.parse(localStorage.getItem('e18q') || '[]').length); notes.push(`${tag}: ${q} events bleven in de wachtrij, les ging door (verwacht bij geblokkeerd)`); ok(tag, 'geblokkeerd: les werkt, wachtrij ' + q); }
    } catch (e) { bad(tag, 'uitzondering: ' + String(e.message).split('\n')[0]); }
    const E = errsAll.flat(), F = foreignAll.flat(); if (E.length) bad(tag, 'JS/console-fouten: ' + [...new Set(E)].slice(0, 3).join(' | ')); if (F.length) bad(tag, 'verzoek naar vreemde host: ' + [...new Set(F)].slice(0, 3)); await c.close();
  }
}
await b.close(); console.log(fails.length ? `\nNO-GO (${fails.length})` : '\nGO'); notes.forEach(n => console.log('note', n)); process.exit(fails.length ? 1 : 0);
