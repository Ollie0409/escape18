// Versie 1.1 van "Gok, kijk, doe" (Route 18 cyclusversie, concept-afwijking 13): de nieuwe delen op de leerlingpagina.
// Q Doe het nu (stap 3 van het eindscherm): de eigen datum per route, examenjaar en dag van de les; nooit een datum in het verleden; het agendabestand
//   (.ics: regels van RFC 5545, geen naam, geen klascode); gedaan of een dag; wisselen; herladen; niets verstuurd; toetsenbord; axe; 360 px en 1366x768.
//   python3 tools/structuur-proef/test/serve.py 8772 (root van de repo), dan: BASE=http://127.0.0.1:8772/ node tools/structuur-proef/test/run-v11.mjs <map> [Q ...]
// R Klas tegen de eindbaas: het getal van elk tweetal (treffers) na de feedback, op stap 2, en zonder eindbaas, zonder sterren of zonder delen.
// De datum van de les: Date verschoven in de pagina (echte klok), zodat herladen op het eindscherm werkt zoals in een browser.
import fs from 'node:fs';
import { makeClock } from './speler.mjs';
import { naarEind } from './naar-eind.mjs';
const { chromium } = await import(new URL('../../../tests/e2e/node_modules/playwright/index.mjs', import.meta.url));
const AXE = fs.readFileSync(new URL('../../../tests/e2e/node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const OUT = process.argv[2] || '/tmp/v11'; fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv.slice(3), RUN = k => !ONLY.length || ONLY.includes(k);
const BASE = process.env.BASE || 'http://127.0.0.1:8766/', URL0 = BASE + 'route-18-cycli/';
const L = JSON.parse(fs.readFileSync(new URL('../../lesfabriek/src/lesdata/route-18-cycli.json', import.meta.url)));
const browser = await chromium.launch({ channel: 'chrome' });
const fails = [], events = [], foreign = new Set(), res = {}, errs = [];
let count = 0; const ok = (c, w) => { count++; if (!c) { fails.push(w); console.log('FOUT', w); } return !!c; };
async function ctxOf(name, opts = {}, at = null) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1366, height: 768 }, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', acceptDownloads: true }, opts));
  await ctx.route('**/*', async route => { const u = route.request().url();
    if (u.endsWith('/config.js')) return route.fulfill({ contentType: 'text/javascript', body: 'window.E18_CONFIG={endpoint:"https://script.google.com/macros/s/TEST-cycli/exec",contact:""};' });
    if (u.startsWith('https://script.google.com/macros/s/TEST-cycli/')) { try { JSON.parse(route.request().postData() || '[]').forEach(e => events.push(Object.assign({ test: name }, e))); } catch (e) { /* no json */ } return route.fulfill({ contentType: 'application/json', body: '{"ok":true}', headers: { 'access-control-allow-origin': '*' } }); }
    if (u.startsWith(BASE) || u.startsWith('blob:')) return route.continue(); foreign.add(u); return route.abort(); });
  if (at) await ctx.addInitScript(t => { const D = Date, off = new D(t).getTime() - D.now(); class E extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } } window.Date = E; }, at);
  const page = await ctx.newPage(); page.on('pageerror', e => errs.push(name + ': ' + e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(name + ': ' + m.text()); });
  return { ctx, page };
}
const axe = async (page, sel = '#app') => { await page.evaluate(AXE); const r = await page.evaluate(async s => (await window.axe.run(s, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })).violations.map(v => `${v.id}: ${v.nodes.length} ${v.nodes[0].target}`), sel); return r.filter(x => !/^region/.test(x)); };
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
// The record of a pair on the end screen (one run on the fake clock), put back on the end screen on any day
let REC = null;
async function record() { if (REC) return REC; const f = OUT + '/record.json', fp = fs.statSync(new URL('../../../route-18-cycli/index.html', import.meta.url)).mtimeMs; try { const x = JSON.parse(fs.readFileSync(f)); if (x.fp === fp) return (REC = x.rec); } catch (e) { /* none yet */ }
  const { ctx, page } = await ctxOf('record'); await page.clock.install({ time: new Date('2027-01-12T14:00:00+01:00') }); await page.clock.pauseAt(new Date('2027-01-12T14:00:00+01:00')); await page.goto(URL0 + '?klas=KQ7MP&missie=8'); await page.evaluate(() => document.fonts.ready);
  await naarEind(page, L, makeClock(page)); REC = await page.evaluate(() => sessionStorage.getItem('e18-endrun-route-18')); await ctx.close(); fs.writeFileSync(f, JSON.stringify({ fp, rec: REC })); return REC; }
async function eind(name, at, step = 3, opts = {}, edit = null) { const rec = await record(), { ctx, page } = await ctxOf(name, opts, at); await page.goto(URL0 + '?klas=KQ7MP');
  const x = JSON.parse(rec); x.d.run.v13end = step; if (edit) edit(x.d); await page.evaluate(x => { x.at = Date.now(); sessionStorage.setItem('e18-endrun-route-18', JSON.stringify(x)); }, x); await page.reload(); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#v13endh'); return { ctx, page }; }
const doe = (page, k, v) => page.locator(`[data-doe="${k}"]${v == null ? '' : `[data-v="${v}"]`}`).first().click();
function ics(txt) { // a small RFC 5545 reader for the test
  const raw = txt.split('\r\n'); ok(raw.pop() === '', 'Q: ics eindigt met CRLF'); ok(raw.every(l => !/[\r\n]/.test(l) && Buffer.byteLength(l) <= 75), 'Q: ics: elke regel hoogstens 75 bytes, CRLF');
  const lines = []; raw.forEach(l => { if (l[0] === ' ') lines[lines.length - 1] += l.slice(1); else lines.push(l); }); const g = k => (lines.find(l => l.startsWith(k + ':') || l.startsWith(k + ';')) || '').replace(/^[^:]*:/, '');
  return { lines, start: g('DTSTART'), end: g('DTEND'), stamp: g('DTSTAMP'), uid: g('UID'), title: g('SUMMARY'), text: g('DESCRIPTION'), trigger: g('TRIGGER') };
}

if (RUN('Q')) { const out = {};
  // 1. the own day per route, on five days of a lesson
  const want = [ // day of the lesson, answers, expected { tr, kind, past, cal }
    ['2027-01-12T14:41', { route: 'mbo', year: 2027 }, 'mbo own false 2027-04-01'], ['2027-01-12T14:41', { route: 'hbo', fix: 'nee', year: 2027 }, 'bach own false 2027-05-01'], ['2027-01-12T14:41', { route: 'uni', fix: 'ja', year: 2027 }, 'fix own false 2027-01-15'],
    ['2027-01-12T14:41', { route: 'hbo', fix: 'weet', year: 2027 }, 'fix soft false 2027-01-15'], ['2027-01-12T14:41', { route: 'gap', year: 2027 }, 'fix gap false 2028-01-15'], ['2027-01-12T14:41', { route: 'nog', year: 2028 }, 'fix nog false 2028-01-15'],
    ['2027-01-15T14:41', { route: 'uni', fix: 'ja', year: 2027 }, 'fix own false 2027-01-15'], ['2027-01-16T09:00', { route: 'uni', fix: 'ja', year: 2027 }, 'fix own true 2028-01-15'], ['2027-01-20T14:41', { route: 'hbo', fix: 'weet', year: 2027 }, 'bach softPast false 2027-05-01'],
    ['2027-01-20T14:41', { route: 'nog', year: 2027 }, 'mbo nog false 2027-04-01'], ['2027-04-01T10:00', { route: 'mbo', year: 2027 }, 'mbo own false 2027-04-01'], ['2027-04-02T10:00', { route: 'mbo', year: 2027 }, 'mbo own true null'], ['2027-05-03T10:00', { route: 'hbo', fix: 'nee', year: 2027 }, 'bach own true null'],
    ['2027-05-03T10:00', { route: 'nog', year: 2027 }, 'fix nog false 2028-01-15'], ['2027-05-03T10:00', { route: 'hbo', fix: 'weet', year: 2027 }, 'fix soft true 2028-01-15'], ['2027-05-03T10:00', { route: 'gap', year: 2027 }, 'fix gap false 2028-01-15']];
  for (const day of [...new Set(want.map(w => w[0]))]) { const { ctx, page } = await eind('Q1', day + ':00+0' + (day > '2027-03-28' ? 2 : 1) + ':00');
    for (const [, a, exp] of want.filter(w => w[0] === day)) { const [f, txt] = await page.evaluate(a => [window.E18_CYCLI11.info(a), window.E18_CYCLI11.ics(a)], a), got = `${f.tr} ${f.kind} ${f.past} ${f.cal}`; ok(got === exp, `Q: ${day} ${JSON.stringify(a)}: ${got}, verwacht ${exp}`);
      if (f.cal === null) ok(txt === null, `Q: ${day}: geen agendabestand voor een dag die voorbij is`); else { const E = ics(txt), t0 = day.slice(0, 10).replace(/-/g, ''); ok(E.start === f.cal.replace(/-/g, '') && E.start >= t0 && E.end > E.start, `Q: ics ${E.start} niet voor ${t0}`);
        const m = /^-P(?:(\d+)D)?T15H$/.exec(E.trigger); if (E.trigger) { const al = new Date(f.cal + 'T00:00:00Z').getTime() - ((Number((m || [])[1]) || 0) * 24 + 15) * 36e5; ok(!!m && al > new Date(day.slice(0, 10) + 'T00:00:00Z').getTime() + 864e5 - 1, `Q: herinnering ${E.trigger} niet voorbij op ${day}`); } } }
    await ctx.close(); }
  console.log('Q1 klaar');
  // 2. one pair on a Chromebook, mouse: pupil 1 mbo (wrong day from memory, then the calendar file, done), pupil 2 hbo (a day); reload; nothing sent
  { const { ctx, page } = await eind('Q2', '2027-01-12T14:41:00+01:00'), before = events.length;
    ok(/Doe het nu/.test(await page.locator('.v13-steps').innerText()), 'Q: stap 3 heet Doe het nu (ook na herladen)'); await page.screenshot({ path: OUT + '/q-1-route.png' }); out.axe1 = await axe(page);
    await doe(page, 'route', 'mbo'); ok(await page.evaluate(() => document.activeElement.id) === 'cydq', 'Q: de focus gaat naar de volgende vraag'); await doe(page, 'year', '2027'); await doe(page, 'date', 'mei');
    ok(/Niet helemaal/.test(await page.locator('#cyddate').innerText()) && /donderdag 1 april 2027/.test(await page.locator('#cyddate').innerText()), 'Q: fout uit het hoofd: de goede dag en waarom'); await page.screenshot({ path: OUT + '/q-2-doe.png', fullPage: true }); out.axe2 = await axe(page);
    const [dl] = await Promise.all([page.waitForEvent('download'), doe(page, 'cal')]); out.file = dl.suggestedFilename(); const txt = fs.readFileSync(await dl.path(), 'utf8'), E = ics(txt); out.ics = E.lines;
    ok(out.file === 'route-18-aanmelden-2027-04-01.ics', 'Q: bestandsnaam zonder naam: ' + out.file); ok(E.start === '20270401' && E.end === '20270402' && /^\d{8}T\d{6}Z$/.test(E.stamp) && /@escape18$/.test(E.uid) && E.trigger === '-P13DT15H', 'Q: ics: dag, stempel, uid en herinnering'); ok(!/KQ7MP|ATTENDEE|ORGANIZER|@(?!escape18)/i.test(txt), 'Q: ics zonder naam, klascode of adres van iemand');
    ok(E.lines[0] === 'BEGIN:VCALENDAR' && E.lines.at(-1) === 'END:VCALENDAR' && ['VERSION:2.0', 'BEGIN:VEVENT', 'END:VEVENT', 'BEGIN:VALARM', 'END:VALARM'].every(x => E.lines.includes(x)) && /mbo/.test(E.title) && E.text.includes('https://www.kiesmbo.nl/'), 'Q: ics: opbouw en adres');
    ok(/Agendabestand gemaakt/.test(await page.locator('#cydcaln').innerText()), 'Q: na het bestand staat er wat je doet');
    const src = await page.locator('#cydurl').getAttribute('href'); ok(Object.values(L.sources).some(s => s.url === src), 'Q: het adres staat in de bronnen van de les'); ok((await page.locator('#cydurl').getAttribute('rel')).includes('noreferrer'), 'Q: link zonder verwijzer');
    await doe(page, 'state', 'gedaan'); ok(/gedaan in de les/.test(await page.locator('#cydcard1').innerText()) && /1 april 2027/.test(await page.locator('#cydcard1').innerText()), 'Q: kaart van leerling 1'); await page.screenshot({ path: OUT + '/q-3-kaart.png', fullPage: true }); out.axe3 = await axe(page);
    await doe(page, 'next'); ok(/Leerling 2/.test(await page.locator('#cydwho').innerText()) && await page.locator('#cydcard1').count() === 1, 'Q: wissel naar leerling 2, de kaart van 1 blijft'); await doe(page, 'route', 'hbo'); await doe(page, 'fix', 'nee'); ok(await page.locator('[data-doe="year"]').count() === 0, 'Q: leerling 2: het examenjaar staat al klaar'); await doe(page, 'date', 'mei');
    ok(/Goed!/.test(await page.locator('#cyddate').innerText()) && /weekend/.test(await page.locator('#cyddate').innerText()), 'Q: goed, met de tip over het weekend'); await doe(page, 'state', 'dag'); out.picks = await page.locator('[data-doe="when"]').allInnerTexts(); await page.screenshot({ path: OUT + '/q-4-dag.png', fullPage: true }); out.axe4 = await axe(page);
    ok(JSON.stringify(out.picks) === JSON.stringify(['vandaag', 'zaterdag 16 januari', 'dinsdag 19 januari']), 'Q: snelle dagen: ' + out.picks.join(', '));
    await page.locator('#cydwhen').fill('2027-01-11'); ok(/al voorbij/.test(await page.locator('#cyderr').innerText()), 'Q: een dag in het verleden wordt geweigerd'); await page.locator('#cydwhen').fill('2027-06-01'); ok(/na jouw laatste dag/.test(await page.locator('#cydlate').innerText()), 'Q: waarschuwing na de laatste dag'); await doe(page, 'edit');
    await doe(page, 'when', '2027-01-16'); ok(await page.locator('#cydlate').count() === 0, 'Q: op tijd: geen waarschuwing'); const [d2] = await Promise.all([page.waitForEvent('download'), doe(page, 'cal2')]), E2 = ics(fs.readFileSync(await d2.path(), 'utf8')); ok(E2.start === '20270116' && /Mijn stap/.test(E2.title) && E2.trigger === '-PT15H', 'Q: de eigen dag ook als agendabestand (' + E2.trigger + ')');
    ok(await page.locator('.cy-doecard').count() === 2 && await page.locator('#cydnext').count() === 0, 'Q: twee kaarten, geen derde wissel'); await page.reload(); await page.waitForSelector('#v13endh'); ok(await page.locator('.cy-doecard').count() === 2, 'Q: herladen houdt beide kaarten'); out.local = await page.evaluate(() => JSON.stringify(localStorage)); ok(!/mbo|2027-04|doe/.test(out.local), 'Q: niets in localStorage');
    await page.evaluate(() => window.E18Log && window.E18Log.flush && window.E18Log.flush()); await page.waitForTimeout(500); ok(events.length === before, `Q: Doe het nu verstuurt niets (${events.length - before})`); await ctx.close(); }
  console.log('Q2 klaar');
  // 3. keyboard only, reduced motion, on 360 px
  { const { ctx, page } = await eind('Q3', '2027-01-20T14:41:00+01:00', 3, { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' }); ok(!(await overflow(page)), 'Q: 360 px: niet zijwaarts scrollen (route)');
    const press = async (sel, n = 60) => { for (let i = 0; i < n; i++) { if (await page.evaluate(s => !!document.activeElement && document.activeElement.matches(s), sel)) return page.keyboard.press('Enter'); await page.keyboard.press('Tab'); } ok(false, 'Q: toetsenbord bereikt ' + sel); };
    await press('[data-doe="route"][data-v="uni"]'); await press('[data-doe="fix"][data-v="ja"]'); await press('[data-doe="year"][data-v="2027"]'); await press('[data-doe="date"][data-v="jan"]'); const tx = await page.locator('#cyddate').innerText(); ok(/voorbij/.test(tx) && /15 januari 2028/.test(tx), 'Q: datum voorbij: eerlijke tekst met de volgende'); ok(!(await overflow(page)), 'Q: 360 px: niet zijwaarts scrollen (doe)'); await page.screenshot({ path: OUT + '/q-5-telefoon.png', fullPage: true });
    out.axe5 = await axe(page); ok(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length) === 0, 'Q: minder beweging: geen animatie'); await press('[data-doe="state"][data-v="gedaan"]'); ok(await page.locator('#cydcard1').count() === 1, 'Q: kaart met alleen het toetsenbord'); const small = await page.evaluate(() => [...document.querySelectorAll('.cy-doebox button, .cy-doebox a')].map(b => [b.innerText.slice(0, 20), Math.round(b.getBoundingClientRect().height)]).filter(x => x[1] < 44)); ok(!small.length, 'Q: tikvlakken minstens 44 px: ' + JSON.stringify(small)); await ctx.close(); }
  for (const k of ['axe1', 'axe2', 'axe3', 'axe4', 'axe5']) ok(!out[k].length, `Q: ${k}: ${out[k].join(' | ')}`);
  res.Q = out; console.log('Q klaar'); }

if (RUN('R')) { const out = {}, day = '2027-01-12T14:34:30+01:00', n = p => p.evaluate(() => window.E18_CYCLI11.classN()), H = '#cyclassn';
  { const { ctx, page } = await eind('R1', day, 1); const before = events.length, helped = await page.evaluate(() => JSON.parse(sessionStorage.getItem('e18-endrun-route-18')).d.bs.last.helped); if (await page.locator('[data-act="send-pfb"]').count()) { ok(await page.locator(H).count() === 0, 'R: eerst de feedback, dan het getal'); await page.locator('[data-act="tap"][data-k="fun"][data-v="4"]').click(); await page.locator('[data-act="tap"][data-k="learned"][data-v="4"]').click(); await page.locator('[data-act="send-pfb"]').click(); }
    ok(helped > 0 && await n(page) === helped, `R: stap 1 na de feedback: treffers = geholpen leerlingen (${helped})`); out.text = await page.locator(H).innerText(); await page.screenshot({ path: OUT + '/r-1.png', fullPage: true }); const a = await axe(page); ok(!a.length, 'R: axe: ' + a.join(' | '));
    await page.locator('#v13next').click(); ok(await n(page) === helped, 'R: ook op stap 2'); await page.evaluate(() => window.E18Log && window.E18Log.flush && window.E18Log.flush()); await page.waitForTimeout(400); ok(events.slice(before).every(e => e.type === 'pupil_feedback' && !/helped|treff|classn/i.test(JSON.stringify(e))), 'R: het getal gaat niet mee in een event'); await ctx.close(); }
  { const { ctx, page } = await eind('R2', day, 2, {}, d => { delete d.bs; d.run.cyHelp = 0; }); const st = await page.evaluate(() => { const x = JSON.parse(sessionStorage.getItem('e18-endrun-route-18')).d.run; return Math.floor((x.first || 0) + (x.half || 0) / 2); }); const v = await n(page); ok(v >= 1 && /sterren|meedoen/.test(await page.locator(H).innerText()), `R: zonder eindbaas telt een tweetal ook mee (${v}, sterren ${st})`); await ctx.close(); }
  { const { ctx, page } = await eind('R3', day, 2, { viewport: { width: 360, height: 740 } }, d => { delete d.bs; d.run.cyHelp = 0; d.run.first = 0; d.run.half = 0; d.run.bstars = 0; d.run.bhalf = 0; if (d.run.score) d.run.score.pts = 0; }); ok(await n(page) === 1 && !(await overflow(page)), 'R: nooit een nul op het bord: minstens 1'); await ctx.close(); }
  res.R = out; console.log('R klaar'); }

await browser.close();
ok(!foreign.size, 'verzoeken naar buiten: ' + [...foreign].join(' ')); ok(!errs.length, 'console: ' + errs.join(' | '));
fs.writeFileSync(OUT + '/v11.json', JSON.stringify({ count, fails, res, foreign: [...foreign] }, null, 1)); console.log(`${count} controles, ${fails.length} fout`); fails.forEach(f => console.log(' -', f)); process.exit(fails.length ? 1 : 0);
