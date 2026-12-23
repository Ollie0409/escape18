// Rookproef voor de verborgen buitenlandse demo's (Vlaanderen, NRW), 19 december 2026. Zelfde opzet als smoke.mjs, maar deze lessen sturen niets:
// geen Ja/Nee op het leerkrachtenscherm, geen enkel verzoek naar Google, en ze staan niet in lessons.json. Gebruik:
//   node demo.mjs --local vl-klaar-voor-18:3861 de-auf-eigenen-beinen:9046 de-erstes-gehalt:2651      (repo lokaal op poort 8591, zonder internet)
// Per les: leerkrachtenscherm zonder keuze delen, klascode, link, QR, projectiemodus; drie tweetallen spelen de les uit (een met fouten eerst,
// een met hints; tweetal 1 speelt de eindbaas als de les er een heeft); de slotcode klopt; nul verzoeken naar Google of een andere host, nul
// JS- of consolefouten. Google wordt geblokkeerd (dode proxy) en gemockt, zodat een verzoek zou opvallen. Exit 0 = GO, exit 1 = NO-GO.
import { chromium } from 'playwright';
import { playLesson, lessonData, lockCodeOf } from './play.mjs';
import { installGoogleMock, newBackend, GOOGLE } from '../lib/backend-mock.mjs';
const args = process.argv.slice(2); const local = args[0] === '--local'; if (local) args.shift();
const BASE = local ? 'http://127.0.0.1:8591/escape18/' : args.shift();
if (local) { const { startServer } = await import('./lib.mjs'); await startServer(8591); }
const fails = []; const bad = (s, m) => { fails.push(`[${s}] ${m}`); console.log('NO-GO', s, m); }; const ok = (s, m) => console.log('ok   ', s, m);
const pac = 'function FindProxyForURL(u,h){if(h==="script.google.com"||dnsDomainIs(h,".googleusercontent.com"))return "PROXY 127.0.0.1:9";return "DIRECT";}';
const b = await chromium.launch({ channel: process.env.E18_CHANNEL || 'chrome', args: ['--proxy-pac-url=data:application/x-ns-proxy-autoconfig;base64,' + Buffer.from(pac).toString('base64')] });
async function ctx() {
  const c = await b.newContext({ viewport: { width: 1366, height: 768 }, locale: 'nl-BE' }); const backend = newBackend(); const mock = await installGoogleMock(c, { backend, mode: 'ok' });
  const foreign = []; await c.route(u => !u.href.startsWith(BASE.replace(/escape18\/$/, '')) && !GOOGLE.test(u.href) && !/^(data|blob|about):/.test(u.href), r => { foreign.push(r.request().url()); r.abort(); });
  const errs = []; c.on('page', p => { p.on('pageerror', e => errs.push(e.message.slice(0, 150))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text().slice(0, 150)); }); });
  return { c, mock, foreign, errs };
}
for (const arg of args) {
  const [slug, want] = arg.split(':'); const all = [];
  try {
    const T = await ctx(); all.push(T); const t = await T.c.newPage();
    await t.goto(BASE + slug + '/#docent');
    if (await t.locator('[data-act="t-share"]').count()) bad(slug, 'leerkrachtenscherm vraagt toch Ja of Nee');
    await t.locator('[data-act="t-start"]').click();
    const code = (await t.locator('#tcode').textContent()).trim(); const link = await t.locator('#tlink').innerText();
    if (!link.includes('?klas=' + code)) bad(slug, 'link zonder klascode'); if (!(await t.locator('.t-qr svg').count())) bad(slug, 'geen QR');
    await t.locator('#tproj').click(); if (!(await t.locator('#pcode').isVisible())) bad(slug, 'projectiemodus toont geen code'); await t.keyboard.press('Escape');
    ok(slug, 'leerkrachtenscherm zonder keuze delen, code ' + code);
    const pages = await Promise.all([0, 1, 2].map(async () => { const x = await ctx(); all.push(x); const p = await x.c.newPage(); await p.goto(BASE + slug + '/?klas=' + code); await p.locator('form[data-form="start"]').waitFor({ timeout: 20000 }); return p; }));
    const L = await lessonData(pages[0]); const slot = lockCodeOf(L);
    if (want && slot !== want) bad(slug, `slotcode ${slot}, verwacht ${want}`); else ok(slug, 'slotcode ' + slot);
    await Promise.all(pages.map((p, i) => playLesson(p, L, { wrongFirst: i === 1, hints: i === 2, feedback: true, maxSteps: 500, boss: i === 0 && L.boss ? 'play' : undefined, bossOpts: { wrong: 3 } })));
    ok(slug, '3 tweetallen speelden de les uit, slot ging open');
    if (L.boss) { const S = await pages[0].evaluate(() => window.E18_BOSS_SCORE || null); if (!S || !(S.score > 0)) bad(slug, 'eindbaas niet uitgespeeld'); else ok(slug, `eindbaas: ${S.score} punten, ${S.rank}`); }
    await pages[0].waitForTimeout(800);
    const sent = all.reduce((n, x) => n + x.mock.requests.length, 0); if (sent) bad(slug, sent + ' verzoek(en) naar Google'); else ok(slug, 'niets verstuurd: 0 verzoeken naar Google');
    const q = await pages[0].evaluate(() => localStorage.getItem('e18q')); if (q && q !== '[]') bad(slug, 'wachtrij niet leeg: ' + q.slice(0, 80));
  } catch (e) { bad(slug, 'uitzondering: ' + String(e.message).split('\n')[0]); }
  const E = all.flatMap(x => x.errs), F = all.flatMap(x => x.foreign);
  if (E.length) bad(slug, 'JS/console-fouten: ' + [...new Set(E)].slice(0, 3).join(' | ')); if (F.length) bad(slug, 'verzoek naar vreemde host: ' + [...new Set(F)].slice(0, 3));
  for (const x of all) await x.c.close();
}
await b.close(); console.log(fails.length ? `\nNO-GO (${fails.length})` : '\nGO'); process.exit(fails.length ? 1 : 0);
