// speel.mjs BASIS SLUG PLAY.MJS [--beeld UIT.png] : speelt een les uit het pakket, met de helper van de rookproef (tests/e2e/rookproef/play.mjs).
// Zonder --beeld: leerkrachtenscherm (code, link, geen verwijzing naar /escape18/), daarna een duo tot de kast open is en verder tot het eindscherm.
// Met --beeld: alleen een schermbeeld van de eerste puzzel (1000x625, bewaard als 1280x800). Schrijft een regel json; exit 1 bij een fout.
import { createRequire } from 'node:module'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [base, slug, playPad, vlag, uit] = process.argv.slice(2);
const { playLesson, lessonData, lockCodeOf } = await import(pathToFileURL(path.resolve(playPad)));
const { chromium } = createRequire(path.resolve(playPad))('playwright');
const b = await chromium.launch(), vreemd = [], fouten = [], host = new URL(base).host;
const ctx = async (vp, schaal = 1) => { const c = await b.newContext({ viewport: vp, deviceScaleFactor: schaal, colorScheme: 'light', extraHTTPHeaders: { 'X-Forwarded-Proto': 'https' } });
  await c.route(u => u.host !== host && /^https?:/.test(u.protocol), r => { vreemd.push(r.request().url()); return r.abort(); });
  c.on('page', p => { p.on('pageerror', e => fouten.push(e.message)); p.on('console', m => { if (m.type() === 'error') fouten.push(m.text()); }); }); return c; };
let r = { slug };
try {
  if (vlag === '--beeld') {
    const p = await (await ctx({ width: 1000, height: 625 }, 1.28)).newPage(); await p.goto(base + slug + '/');
    await playLesson(p, await lessonData(p), { stopAt: 'q' });
    await p.evaluate(() => { document.querySelector('.voorbeeldbalk')?.remove(); scrollTo(0, 0); }); await p.waitForTimeout(900); await p.screenshot({ path: uit });
  } else {
    const t = await (await ctx({ width: 1366, height: 768 })).newPage(); await t.goto(base + slug + '/#docent');
    await t.locator('[data-act="t-start"]').click(); r.klascode = (await t.locator('#tcode').textContent()).trim();
    r.link = await t.locator('#tlink').evaluate(el => [...el.childNodes].filter(n => !(n.classList && n.classList.contains('sr'))).map(n => n.textContent).join('').replace(/\s/g, ''));
    if (!r.link.startsWith(host + '/' + slug + '/?klas=' + r.klascode)) fouten.push('onverwachte link op het bord: ' + r.link);
    const c = await ctx({ width: 1366, height: 768 }), p = await c.newPage(); await p.goto('http://' + r.link.replace(/^https?:\/\//, ''));
    const L = await lessonData(p), kast = await playLesson(p, L, { stopAt: 'open', maxSteps: 500 });
    r.kast = kast.at(-1) === 'open' ? 'open met code ' + lockCodeOf(L) : 'niet open: ' + kast.slice(-3); if (kast.at(-1) !== 'open') fouten.push('kast niet open');
    r.eind = (await playLesson(p, L, { maxSteps: 500 })).at(-1);
    r.opslag = await p.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].sort());
    r.cookies = (await c.cookies()).length; if (r.cookies) fouten.push('cookies gezet');
  }
} catch (e) { fouten.push(String(e.message).split('\n')[0]); }
await b.close(); r = { ...r, vreemd, fouten: [...new Set(fouten)] }; console.log(JSON.stringify(r)); process.exit(vreemd.length || r.fouten.length ? 1 : 0);
