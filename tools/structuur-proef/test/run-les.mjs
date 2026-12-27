// Hele les "Gok, kijk, doe" (Route 18 cyclusversie, concept) in Chrome, met een tijdmodel op de nepklok van Playwright: een sterk tweetal op een
// Chromebook (1366x768) en een traag, zwak lezend tweetal op een telefoon (360x740). Het bord bepaalt de tijden (plan hieronder, uit de echte
// duur van de video's plus 10 s voor de gok); het tweetal leest en kiest volgens zijn persona. Uit: een tabel met tijden tegen het 45-minutenplan,
// schermafbeeldingen, en de events die de pagina zou versturen (opgevangen: niets verlaat de machine; config.js krijgt een nepadres).
//   python3 -m http.server 8766 --bind 127.0.0.1 (vanuit de root van de repo), dan:
//   node tools/structuur-proef/test/run-les.mjs <map> [sterk|zwak ...] [--laat=240]: with --laat the class is that many seconds behind from the start check on, and the
//   plan is the one that the board itself plays then (bordplan.mjs): it catches up, and the pairs type the codes of that board.
import fs from 'node:fs';
import { bordPlan } from './bordplan.mjs';
import { PERSONAS, makeClock, playMission, playBoss, playCheck, playRonde, playGok, startLes, state, words, tap, finishMission, OVERLAP, txt } from './speler.mjs';
const { chromium } = await import(new URL('../../../tests/e2e/node_modules/playwright/index.mjs', import.meta.url));
const OUT = process.argv[2] || '/tmp/les-run'; fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://127.0.0.1:8766/';
const LEES = (process.argv.find(a => a.startsWith('--lees=')) || '=').split('=')[1], LAAT = Number((process.argv.find(a => a.startsWith('--laat=')) || '=0').split('=')[1]) || 0, ONLY = process.argv.slice(3).filter(a => !a.startsWith('--'));
const L = JSON.parse(fs.readFileSync(new URL('../../lesfabriek/src/lesdata/route-18-cycli.json', import.meta.url)));
// Het bordplan (seconden vanaf minuut 0): dat van bord-data.js, zoals bord.html het speelt.
const BD = JSON.parse((t => t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1))(fs.readFileSync(new URL('../../../route-18-cycli/bord-data.js', import.meta.url), 'utf8'))), at = Object.fromEntries(BD.plan.map(p => [p[0], p[1]]));
const plan = { intro: 0, login: at.login, startcheck: at.startcheck, m: L.cycli.missions.map((M, i) => ({ brief: at[`brief${i + 1}`], start: at[`mis${i + 1}`], end: at[`mis${i + 1}`] + M.sec })), kast: at.kast, eindcheck: at.eindcheck, eindbaas: at.eindbaas, eindscherm: at.eindscherm, einde: at.einde };
// the class round and what follows: the minute plan of the lesson data (cycli.plan) or, without it, the values the laptop uses itself (motor/v12.js, KP)
Object.assign(plan, { klasronde: 2010, eindscherm: 2115, nabespreken: 2160, strook: 2310, laatzien: 2610 }, L.cycli.plan ? Object.fromEntries(['klasronde', 'eindscherm', 'nabespreken', 'strook', 'laatzien'].filter(k => L.cycli.plan[k]).map(k => [k, L.cycli.plan[k]])) : {});
const mm = s => s == null ? '-' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const browser = await chromium.launch({ channel: 'chrome' });
let OFF = 0, BP = null; if (LAAT) { const c = await browser.newContext({ viewport: { width: 1366, height: 768 } }); await c.route('**/*', r => r.request().url().startsWith(BASE) ? r.continue() : r.abort()); BP = await bordPlan(c, BASE, LAAT); await c.close(); OFF = BP.off;
  Object.assign(plan, { startcheck: BP.T.startcheck, kast: BP.T.kast, eindcheck: BP.T.eindcheck, eindbaas: BP.T.eindbaas, klasronde: BP.T.klasronde || plan.klasronde, eindscherm: BP.T.eindscherm, nabespreken: BP.T.nabespreken || BP.T.strook, strook: BP.T.strook, laatzien: BP.T.laatzien, einde: BP.T.einde }); /* a class that is very late gets no statements: then the own step follows the feedback */ plan.m = L.cycli.missions.map((M, i) => ({ brief: BP.T[`brief${i + 1}`], start: BP.T[`mis${i + 1}`], end: BP.T[`mis${i + 1}`] + M.sec - (i === 3 ? OFF : 0) }));
  console.log(`klas ${LAAT} s te laat: missie 4 ${OFF} s korter; ${BP.deb} stelling(en); klasronde ${mm(plan.klasronde)}; nabespreken ${BP.T.nabespreken ? mm(plan.nabespreken) : 'vervalt'}; eigen stap ${mm(plan.strook)} (${BP.doe} s); Laat zien ${mm(plan.laatzien)}; einde ${mm(plan.einde)}`); }
const results = {}, events = [], foreign = new Set();
for (const key of (ONLY.length ? ONLY : ['sterk', 'zwak'])) {
  const P = Object.assign({}, PERSONAS[key], LEES ? { lees: LEES } : {}), dir = `${OUT}/${key}`; fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: P.viewport, isMobile: !!P.isMobile, hasTouch: !!P.isMobile, deviceScaleFactor: P.isMobile ? 2 : 1, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam' });
  await ctx.route('**/*', async route => {
    const u = route.request().url();
    if (u.endsWith('/config.js')) return route.fulfill({ contentType: 'text/javascript', body: 'window.E18_CONFIG={endpoint:"https://script.google.com/macros/s/TEST-cycli/exec",contact:""};window.E18_REST_MS=0;/* afwijking 19: de nepklok staat stil tussen twee tikken */' });
    if (u.startsWith('https://script.google.com/macros/s/TEST-cycli/')) { try { JSON.parse(route.request().postData() || '[]').forEach(e => events.push(Object.assign({ received: new Date().toISOString() }, e))); } catch (e) { /* not json */ } return route.fulfill({ contentType: 'application/json', body: '{"ok":true}', headers: { 'access-control-allow-origin': '*' } }); }
    if (u.startsWith(BASE)) return route.continue();
    foreign.add(u); return route.abort();
  });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.clock.install({ time: new Date('2027-01-12T14:00:00+01:00') }); await page.clock.pauseAt(new Date('2027-01-12T14:00:00+01:00'));
  const log = [], C = makeClock(page, log); let n = 0;
  const H = []; const shot = async name => { n++; const m = await page.evaluate(() => ({ h: +(document.documentElement.scrollHeight / innerHeight).toFixed(2), ovf: document.documentElement.scrollWidth > innerWidth + 1, clip: [...document.querySelectorAll('#app label span, #app button, #app button span, #app li, #app p')].filter(e => !e.closest('.sr') && !e.classList.contains('sr') && e.getClientRects().length && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline').map(e => e.textContent.trim().slice(0, 24)).slice(0, 4) })); H.push([n, name, Math.round(C.now()), m]); await page.screenshot({ path: `${dir}/${String(n).padStart(2, '0')}-${name}.png`, fullPage: true }); };
  const T = {};
  await C.until(150, 'link open'); await page.goto(BASE + 'route-18-cycli/?klas=KQ7MP'); await page.evaluate(() => document.fonts.ready); await shot('start');
  await C.adv(words(await page.evaluate(() => document.body.innerText)) * 60 / P.wpm * 0.5, 'startscherm');
  await C.until(plan.startcheck + (P.laat || 0), 'wacht op startcheck'); await startLes(page, P); T.startcheck = C.now();
  await shot('startcheck'); const f0 = await playCheck(page, L, P.check.start, P, C, 'start'); T.startcheckKlaar = C.now(); T.vormStart = f0;
  T.m = [];
  for (let i = 0; i < 4; i++) {
    if (i === 0) await shot('kijk-naar-het-bord'); const dicht = plan.m[i].brief + L.cycli.prijs.bodSec + L.cycli.prijs.uitSec + BD.brief[i].pauseAt + L.cycli.plan.gokSec; await C.until(plan.m[i].brief, 'briefing'); const gok = await playGok(page, i, P, C, dicht); // on the board: the answer comes at `dicht`
    await C.until(plan.m[i].start - P.think, `briefing ${i + 1}`);
    let r; try { r = await playMission(page, i, P, C, { shot: async x => shot(x), slot: (k, t) => Math.max(0, Math.floor((t - plan.m[k].start + (k === 3 ? OFF : 0)) / 15)) }); } catch (e) { await shot('FOUT'); console.log('FOUT', e.message.split('\n')[0], JSON.stringify(await state(page)).slice(0, 1500)); throw e; }
    r.klaar = r.timeUp ? null : r.end; r.gok = gok; r.dicht = dicht; T.m.push(r); T.gok = await page.evaluate(() => window.E18_CYCLI12.gok().som);
    const s = await state(page); if (!r.timeUp) await shot(`m${i + 1}-${s.cy && s.cy.ph === 'open' ? 'klaar' : s.cy.ph}`);
    if (i < 3 || r.lock !== 'open') await C.until(plan.m[i].end + 1, `wacht op het bord (missie ${i + 1})`); // after mission 4 a pair with an open lock goes to the cabinet at once await shot(`m${i + 1}-tijd`);
    await finishMission(page, i, P, C, async x => shot(x));
  }
  await shot('kast');
  const code = L.kast.order.map(id => L.rooms.find(R => R.id === id).digit).join(''), play = L.rooms.map(R => R.digit).join('');
  const cut = async () => { if (await page.locator('#pskip').count()) { T.tijd = C.now(); await shot('tijd-naar-de-eindcheck'); await C.adv(P.think, 'Tijd!'); await tap(page, '#pskip'); return true; } return false; };
  const cutModel = await page.evaluate(() => { const x = window.E18_CYCLI.state(); return { cut: x.cutAt, now: Date.now() }; }).then(x => x.cut ? C.now() + (x.cut - x.now) / 1000 : 1e9); T.cutAt = cutModel;
  for (let k = 0; k < P.kast; k++) { const c = k < P.kast - 1 ? play : code, d = words(await txt(page, '#app')) * 60 / P.wpm * (k ? 0.2 : 1.0) + P.think * 4;
    const cm = await page.evaluate(() => { const x = window.E18_CYCLI.state(); return { cut: x.cutAt, now: Date.now() }; }).then(x => x.cut ? C.now() + (x.cut - x.now) / 1000 : 1e9); T.cutAt = cm;
    await C.adv(Math.min(d, Math.max(0, cm - C.now() + 0.6)), 'kast'); // the screen changes to Tijd! at the cut: the pair reacts then
    if (await cut()) break; for (let d = 0; d < c.length; d++) await page.fill(`#d${d}`, c[d]); await tap(page, 'form[data-form="lock"] button[type="submit"]'); if (k < P.kast - 1) await shot('kast-fout'); }
  if (!T.tijd) { T.kast = C.now(); await C.adv(4, 'kast open'); await shot('kast-open'); await C.adv(words(await txt(page, '#app')) * 60 / P.wpm * 0.6, 'kast open lezen'); if (await page.locator('#opennext').count()) await tap(page, '#opennext'); } // a pair with an open cabinet goes on at once
  T.eindcheck = C.now(); await playCheck(page, L, P.check.end, P, C, 'eind'); T.eindcheckKlaar = C.now();
  const sv = await page.evaluate(() => document.body.dataset.view); T.view = sv;
  T.boss = await playBoss(page, L, P, C, async x => shot(x)); T.bossKlaar = C.now();
  // the class round at 33:30 (the board says NU 15 seconds later), then the two feedback taps, the debrief at 36:00 and the own step at 38:30, which open by themselves
  T.view = await page.evaluate(() => document.body.dataset.view); T.ronde = await playRonde(page, L, P, C, plan.klasronde + 15, async x => shot(x));
  await C.until(plan.eindscherm + 0.5, 'laatste klap op het bord'); for (let k = 0; k < 20 && !(await page.locator('.v13-st1').count()); k++) await C.adv(1, 'de laptop volgt zijn eigen klok'); T.stap1 = C.now(); await shot('eindscherm-1'); const rank1 = await page.evaluate(() => (document.getElementById('rankname') || {}).textContent || '');
  if (await page.locator('[data-act="tap"][data-k="fun"][data-v="4"]').count()) { await C.adv(words(await page.evaluate(() => [...document.querySelectorAll('.v13-fb legend,.v13-fb .cy-scale')].map(e => e.innerText).join(' '))) * 60 / P.wpm + P.think, 'feedback 1'); await tap(page, '[data-act="tap"][data-k="fun"][data-v="4"]'); await C.adv(P.think, 'feedback 2'); await tap(page, '[data-act="tap"][data-k="learned"][data-v="4"]'); await C.adv(1.5, 'Verstuur'); await tap(page, '[data-act="send-pfb"]'); }
  T.eindscherm = C.now(); await shot('eindscherm-1-verstuurd'); T.punten = await page.evaluate(() => window.E18_CYCLI11.helped()); T.gered = await page.evaluate(() => window.E18_CYCLI12.gered());
  await C.until(plan.nabespreken + 1, 'nabespreken'); if (await page.locator('.v13-st1').count()) { T.hand = 1; await tap(page, '#v13next'); } await shot('eindscherm-2-nabespreken');
  await C.until(plan.strook, 'nabespreken (klas)'); await C.adv(1); for (let k = 0; k < 2 && !(await page.locator('.v13-st3').count()); k++) await tap(page, '#v13next'); await shot('eindscherm-3');
// Doe het nu (version 1.1): two pupils on one laptop. The first reads everything. The second filled the
  // paper slip in the meantime (the board and the screen ask for it) and saw the screen: half the reading and half the thinking. The strong pair does the
  // step in the lesson (45 s on the site), the slow pair picks a day for it. The board closes the lesson at 45:00.
  const doe = (k, v) => tap(page, `[data-doe="${k}"]${v == null ? '' : `[data-v="${v}"]`}`), lees = async (sel, f, w) => C.adv(words(await txt(page, sel)) * 60 / P.wpm * f + P.think * f, w);
  T.doe = [];
  for (const [w, f, A] of [[1, 1, [['route', 'mbo'], ['year', '2027'], ['date', 'apr']]], [2, 0.5, [['route', 'hbo'], ['fix', 'nee'], ['date', 'jan']]]]) {
    for (const [k, v] of A) { await lees('.cy-doebox', f, `doe ${w}: ${k}`); await doe(k, v); }
    await shot(`doe-${w}-stap`); await lees('.cy-doe', f, `doe ${w}: lezen`);
    if (P.wpm > 150) { await C.adv(45, `doe ${w}: de stap op de site`); await doe('state', 'gedaan'); if (await page.locator('[data-doe="when"]').count()) { await lees('.cy-doepick', f, `doe ${w}: volgende stap`); await tap(page, '[data-doe="when"]'); }
      if (await page.locator('#cydday').count()) { await C.adv(P.think + 10, `doe ${w}: dag, tijd en plek typen`); await page.locator('#cydday').fill('2027-03-16'); await page.locator('#cydtime').fill('19:00'); await page.locator('#cydplace').fill('Hogeschool, hal A'); await tap(page, '#cydput'); } } else { await C.adv(P.think * f, `doe ${w}: later`); await doe('state', 'dag'); await C.adv(P.think * f, `doe ${w}: dag`); await tap(page, '[data-doe="when"]'); }
    await lees('.cy-doecard', f, `doe ${w}: kaart`); const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), doe('cal')]); T.ics = (T.ics || []).concat(dl.suggestedFilename()); T.doe.push(C.now()); await shot(`doe-${w}-kaart`); await C.adv(P.think, 'maatje kijkt'); await doe('seen'); if (w === 1) { await C.adv(P.think, 'wissel'); await doe('next'); }
  }
  T.plankaart = C.now();
  await C.adv(20, 'versturen');
  const st = await page.evaluate(() => ({ rank: (document.getElementById('rankname') || {}).textContent }));
  results[key] = { persona: P.name, H, T, errors: errs, log, rank: rank1 || st.rank, overflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1) };
  console.log(`${key}: startcheck ${mm(T.startcheckKlaar)}; sloten ${T.m.map(m => (m.short ? 'kort ' : '') + m.lock).join(', ')}; kast ${mm(T.kast)}; eindcheck ${mm(T.eindcheck)} tot ${mm(T.eindcheckKlaar)}; eindbaas ${T.boss.items} vragen tot ${mm(T.bossKlaar)}; stap 1 ${mm(T.eindscherm)}; ronde ${T.ronde.op}/5; eigen stap ${T.doe.map(mm).join(' en ')}; fouten ${errs.length}`);
  await ctx.close();
}
await browser.close();
// events as CSV (columns of the Sheet export) for tools/e18_analyse.py
const csv = ['received,type,product,version,class,session,data,eid'].concat(events.map(e => [e.received, e.type, e.product, e.version, e.class, e.session, JSON.stringify(e.data), e.eid].map(x => `"${String(x == null ? '' : x).replace(/"/g, '""')}"`).join(','))).join('\n');
fs.writeFileSync(`${OUT}/events.csv`, csv + '\n');
const rows = [];
for (const [k, R] of Object.entries(results)) {
  const T = R.T; rows.push(`\n${R.persona}: rang ${R.rank || '-'}, fouten in de console ${R.errors.length}, zijwaarts scrollen ${R.overflow ? 'JA' : 'nee'}`);
  rows.push(`  startcheck klaar ${mm(T.startcheckKlaar)} (plan klaar uiterlijk 6:00)`);
  T.m.forEach((m, i) => rows.push(`  missie ${i + 1}: start ${mm(plan.m[i].start)}, klaar ${m.timeUp ? 'nee, tijd op (slot half open)' : mm(m.klaar)}, bordklok tot ${mm(plan.m[i].end)}; ${m.short ? 'kort; ' : ''}terugkijken ${m.peeks}; turbo ${m.turbo ? 'ja' : 'nee'}; spoedzaken ${m.spoed || 0}; slot ${m.lock}; gok ${m.gok == null ? 'niet op tijd' : mm(m.gok)} (antwoord op het bord ${mm(m.dicht)})`)); rows.push(`  gokken samen ${T.gok >= 0 ? '+' : ''}${T.gok} seconden voor de eindbaas`);
  rows.push(`  kast ${T.kast != null ? 'open ' + mm(T.kast) : 'niet open, Tijd! ' + mm(T.tijd)} (afkap laptop ${mm(T.cutAt)}; bord ${mm(plan.kast)} tot ${mm(plan.eindcheck)}) · eindcheck ${mm(T.eindcheck)} tot ${mm(T.eindcheckKlaar)} (bord vanaf ${mm(plan.eindcheck)})`);
  rows.push(`  eindbaas klaar ${mm(T.bossKlaar)} (${T.boss.items} vragen; plan ${mm(plan.eindbaas)} tot ${mm(plan.eindscherm)}; geholpen ${T.punten}) · gered € ${T.gered.euro} en ${T.gered.jaar} jaar`); rows.push(`  klasronde ${mm(plan.klasronde)}: ${T.ronde.op} van de 5 berichten op tijd beantwoord, bij NU op het scherm ${T.ronde.klaar ? 'ja' : 'NEE'} · feedback vanaf ${mm(T.stap1)}, verstuurd ${mm(T.eindscherm)} (${Math.round(plan.nabespreken - T.eindscherm)} s voor nabespreken ${mm(plan.nabespreken)}) · eigen stap vanaf ${mm(plan.strook)}: leerling 1 klaar ${mm(T.doe[0])}, na wisselen leerling 2 klaar ${mm(T.doe[1])} (Laat zien ${mm(plan.laatzien)}, einde ${mm(plan.einde)})`);
}
const uit = `Plan (bord): ${plan.m.map((m, i) => `briefing ${i + 1} ${mm(m.brief)}, missie ${i + 1} ${mm(m.start)} tot ${mm(m.end)}`).join('; ')}; kast ${mm(plan.kast)}; eindcheck ${mm(plan.eindcheck)}.` + rows.join('\n')
  + `\nbedekte knoppen (klik ging via het element zelf): ${OVERLAP.length ? [...new Set(OVERLAP)].join('; ') : 0}` + `\n\nevents opgevangen: ${events.length} (${[...new Set(events.map(e => e.type))].join(', ')}); versie ${[...new Set(events.map(e => e.version))].join(', ')}; verzoeken naar buiten (geblokkeerd): ${foreign.size ? [...foreign].join(' ') : 0}`;
fs.writeFileSync(`${OUT}/tijden.txt`, uit + '\n'); fs.writeFileSync(`${OUT}/resultaat.json`, JSON.stringify({ plan, results, foreign: [...foreign] }, null, 1));
console.log(uit);
const laat = Object.entries(results).flatMap(([k, R]) => [!R.T.ronde.klaar ? `${k}: niet op het scherm NU bij de klasronde` : R.T.eindscherm > plan.nabespreken ? `${k}: feedback klaar om ${mm(R.T.eindscherm)}, na ${mm(plan.nabespreken)}` : R.T.boss.items < (LAAT ? 1 : 6) ? `${k}: ${R.T.boss.items} vragen van de eindbaas` : R.T.kast == null ? `${k}: de kast niet open` : '', R.T.doe[BP && BP.doe < (BP.laat.wisselVanaf || BP.laat.doe2) ? 0 : 1] > plan.einde ? `${k}: Doe het nu klaar om ${mm(R.T.doe[1])}, na 45:00` : '', R.errors.length ? `${k}: console ${R.errors[0]}` : '', R.overflow ? `${k}: zijwaarts scrollen` : ''].filter(Boolean));
console.log(laat.length ? 'TE LAAT: ' + laat.join(' | ') : 'tijdmodel: OK (bij NU op het scherm, feedback voor nabespreken, eigen stap voor het einde)'); process.exitCode = laat.length || foreign.size ? 1 : 0;
