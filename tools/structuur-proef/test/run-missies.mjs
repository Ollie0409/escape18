// Rookproef van de vier missies van "Gok, kijk, doe" (Route 18 cyclusversie, concept) op de echte pagina route-18-cycli/:
// A Chromebook met de muis, alle vier missies, events per opdracht in de vorm van hun puzzeltype; B toetsenbord; C telefoon 360x740 (aanraken,
// geen zijwaarts scrollen in elke fase); D tijd op (half open slot, cijfer toch); E herladen midden in een missie (zelfde fase, zelfde klok);
// F minder beweging (0 animaties); G Terugkijken (Escape, ster weg, hint in het event); H axe-core (toegankelijkheid) op vier schermen;
// I alleen eigen bestanden (alles naar buiten wordt geblokkeerd en geteld). Nepklok van Playwright: geen echte wachttijd.
//   python3 -m http.server 8766 --bind 127.0.0.1 (vanuit de root van de repo), dan: node tools/structuur-proef/test/run-missies.mjs <map>
import fs from 'node:fs';
import { PERSONAS, makeClock, playMission, playCheck, state, tap, startCode, finishMission, OVERLAP } from './speler.mjs';
const { chromium } = await import(new URL('../../../tests/e2e/node_modules/playwright/index.mjs', import.meta.url));
const AXE = fs.readFileSync(new URL('../../../tests/e2e/node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const OUT = process.argv[2] || '/tmp/missies'; fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv.slice(3), RUN = k => !ONLY.length || ONLY.includes(k);
const BASE = process.env.BASE || 'http://127.0.0.1:8766/', URL0 = BASE + 'route-18-cycli/';
const L = JSON.parse(fs.readFileSync(new URL('../../lesfabriek/src/lesdata/route-18-cycli.json', import.meta.url)));
const browser = await chromium.launch({ channel: 'chrome' });
const res = {}, fails = [], events = [], foreign = new Set();
const ok = (cond, what) => { if (!cond) fails.push(what); return !!cond; };
async function open(name, opts = {}, q = '?klas=KQ7MP') {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1366, height: 768 }, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam' }, opts));
  await ctx.route('**/*', async route => {
    const u = route.request().url();
    if (u.endsWith('/config.js')) return route.fulfill({ contentType: 'text/javascript', body: 'window.E18_CONFIG={endpoint:"https://script.google.com/macros/s/TEST-cycli/exec",contact:""};window.E18_REST_MS=0;/* afwijking 19: de nepklok staat stil tussen twee tikken */' });
    if (u.startsWith('https://script.google.com/macros/s/TEST-cycli/')) { try { JSON.parse(route.request().postData() || '[]').forEach(e => events.push(Object.assign({ test: name }, e))); } catch (e) { /* no json */ } return route.fulfill({ contentType: 'application/json', body: '{"ok":true}', headers: { 'access-control-allow-origin': '*' } }); }
    if (u.startsWith(BASE)) return route.continue(); foreign.add(u); return route.abort();
  });
  const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.clock.install({ time: new Date('2027-01-12T14:00:00+01:00') }); await page.clock.pauseAt(new Date('2027-01-12T14:00:00+01:00'));
  await page.goto(URL0 + q); await page.evaluate(() => document.fonts.ready);
  return { ctx, page, errs, C: makeClock(page) };
}
async function toBrief(page, C, P) { await tap(page, '[data-lees="gewoon"]'); await playCheck(page, L, 4, P, C, 'start'); }
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const P0 = Object.assign({}, PERSONAS['sterk-dec'], { fout: { 'm1-veeg': ['i3'], 'm2-fenna': 1, 'm3-kalender': 1, 'm4-aanmelden': 1 }, turbo: true });

// A: Chromebook, mouse, all four missions; events checked per task
if (RUN('A')) { const { ctx, page, errs, C } = await open('A'); const dir = `${OUT}/A`; fs.mkdirSync(dir, { recursive: true }); let n = 0;
  const shot = async x => { n++; await page.screenshot({ path: `${dir}/${String(n).padStart(2, '0')}-${x}.png`, fullPage: true }); };
  await toBrief(page, C, P0); await shot('kijk-naar-het-bord');
  const sum = [];
  for (let i = 0; i < 4; i++) {
    const r = await playMission(page, i, P0, C, { shot }); sum.push(r); const s = await state(page);
    ok(s.lock[i] === 'open', `A: slot ${i + 1} open`); ok(s.digits[i] === L.rooms[i].digit, `A: cijfer ${i + 1}`); await shot(`m${i + 1}-einde`);
    await tap(page, '#cynext');
  }
  ok(await page.locator('form[data-form="lock"]').count() === 1, 'A: de kast na missie 4');
  await page.evaluate(() => window.E18Log && window.E18Log.flush()); await page.waitForTimeout(800); // the last turbo answer waits in the queue for the next flush (interval, pagehide or the cabinet)
  res.A = { missions: sum, errors: errs }; await ctx.close(); }
// event shapes per kind (the puzzle type each one keeps)
if (RUN('A')) { const ans = events.filter(e => e.test === 'A' && e.type === 'answer'), kinds = {}; L.cycli.missions.forEach(M => M.steps.concat([M.turbo]).forEach(S => { kinds[S.id] = S.kind; }));
  const shape = { veeg: 'sort', kies: 'sort', lijn: 'sort', tik: 'spot', chat: 'single', schuif: 'number' }, bad = [];
  for (const e of ans) { const k = kinds[e.data.q], c = e.data.choice, want = shape[k];
    const good = want === 'sort' ? Array.isArray(c) && c.every(x => /^[a-z0-9]+-[a-z0-9]+$/.test(x)) : want === 'spot' ? Array.isArray(c) && c.every(x => /^[a-z0-9]+$/.test(x)) : want === 'single' ? typeof c === 'string' : typeof c === 'number';
    if (!good || Object.keys(e.data).some(x => !['room', 'q', 'choice', 'first', 'tries', 'hint', 'sec', 'right'].includes(x))) bad.push(e.data.q); }
  const rooms = events.filter(e => e.test === 'A' && e.type === 'room').map(e => e.data.room);
  ok(ans.length === 12, `A: 12 answer-events (${ans.length})`); ok(!bad.length, 'A: vorm van de events: ' + bad.join(' ')); ok(rooms.length === 4, `A: 4 room-events (${rooms.length})`);
  res.events = { answer: ans.length, room: rooms.length, shapes: Object.fromEntries(ans.map(e => [e.data.q, JSON.stringify(e.data.choice)])), firstTry: ans.filter(e => e.data.first).length, versions: [...new Set(events.map(e => e.version))] }; }

console.log('A klaar');
// B: keyboard only (Tab, Enter, arrows, 1 to 3)
if (RUN('B')) { const { ctx, page, errs, C } = await open('B'); const out = {};
  let tabs = 0; for (; tabs < 40; tabs++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement && document.activeElement.matches('[data-lees="gewoon"]'))) break; }
  out.tabsToStart = tabs + 1; await page.keyboard.press('Enter'); await playCheck(page, L, 4, P0, C, 'start');
  const focusStart = await page.evaluate(() => document.activeElement && document.activeElement.id); out.focusAfterCheck = focusStart;
  await startCode(page, 0, 0, true); ok((await state(page)).view === 'mis', 'B: startcode typen en Enter start de missie');
  const M = L.cycli.missions[0], S0 = M.steps[0];
  for (const c of S0.cards) { await page.keyboard.press(c.good === S0.left[0] ? 'ArrowLeft' : 'ArrowRight'); }
  out.afterVeeg = (await state(page)).cy.ph; out.focus = await page.evaluate(() => (document.activeElement || {}).id);
  ok(out.afterVeeg === 'clue', 'B: veeg met pijltjes'); await page.focus('#cygo'); await page.keyboard.press('Enter');
  const S1 = M.steps[1];
  for (const [id] of S1.rows) { await page.focus(`#cylc-${id}`); await page.keyboard.press('Enter'); await page.focus(`#cyls-${S1.correct[id]}`); await page.keyboard.press('Enter'); }
  await page.focus('[data-cy="line-ok"]'); await page.keyboard.press('Enter'); out.afterLine = (await state(page)).cy.ph; ok(out.afterLine === 'open', 'B: tijdlijn met Enter');
  out.focusVisible = await page.evaluate(() => { const b = document.getElementById('cyextra'); b.focus(); const s = getComputedStyle(b); return s.outlineStyle !== 'none' || s.boxShadow !== 'none'; });
  await page.keyboard.press('Enter'); for (const [id] of L.cycli.missions[0].turbo.lines) { if (L.cycli.missions[0].turbo.correct.includes(id)) { await page.focus(`[data-cy="tik"][data-v="${id}"]`); await page.keyboard.press('Space'); } }
  await page.focus('[data-cy="tik-ok"]'); await page.keyboard.press('Enter'); out.turbo = (await state(page)).cy.turbo; ok(out.turbo === 'done', 'B: turbo met spatie en Enter');
  res.B = Object.assign(out, { errors: errs }); await ctx.close(); }

if (res.B) console.log('B klaar', JSON.stringify(res.B));
// C: phone 360x740, touch: all four missions, no sideways scroll in any phase
if (RUN('C')) { const { ctx, page, errs, C } = await open('C', { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const dir = `${OUT}/C`; fs.mkdirSync(dir, { recursive: true }); let n = 0, over = [];
  const shot = async x => { n++; await page.screenshot({ path: `${dir}/${String(n).padStart(2, '0')}-${x}.png`, fullPage: true }); if (await overflow(page)) over.push(x); };
  const P = Object.assign({}, PERSONAS['zwak-dec'], { peek: ['m3-kalender'] });
  await toBrief(page, C, P); await shot('kijk-naar-het-bord');
  for (let i = 0; i < 4; i++) { await playMission(page, i, P, C, { shot }); await shot(`m${i + 1}-einde`); await tap(page, '#cynext'); }
  await shot('kast'); ok(!over.length, 'C: zijwaarts scrollen op ' + over.join(', ')); res.C = { overflow: over, errors: errs, shots: n }; await ctx.close(); }

if (res.C) console.log('C klaar', JSON.stringify(res.C.overflow));
// D: time up (mission of 8 s): half open lock, digit anyway, one room event, then the next case
if (RUN('D')) { const { ctx, page, errs, C } = await open('D', {}, '?klas=KQ7MP&missie=8'); await toBrief(page, C, P0); await startCode(page, (await state(page)).ri); await tap(page, '[data-act="cy-veeg"][data-v="ja"]');
  await C.adv(9, 'tijd op'); const s = await state(page); await page.screenshot({ path: `${OUT}/D-tijd-op.png`, fullPage: true });
  ok(s.cy.ph === 'half' && s.lock[0] === 'half' && s.digits[0] === '4', 'D: tijd op geeft half slot en het cijfer');
  await tap(page, '#cynext'); ok((await state(page)).view === 'brief' && (await state(page)).ri === 1, 'D: daarna kijk naar het bord, zaak 2');
  res.D = { ph: s.cy.ph, lock: s.lock[0], digit: s.digits[0], roomEvents: events.filter(e => e.test === 'D' && e.type === 'room').length, errors: errs }; await ctx.close(); }

console.log('D klaar');
// E: reload in the middle of mission 2: the resume card, then the same task, card and clock
if (RUN('E')) { const { ctx, page, errs, C } = await open('E'); await toBrief(page, C, P0); await playMission(page, 0, P0, C); await tap(page, '#cynext');
  await startCode(page, (await state(page)).ri); await tap(page, '.vf-b[data-v="ja"]'); await tap(page, '#cyrcnext'); await tap(page, '[data-act="cy-veeg"][data-v="niet"]'); await tap(page, '[data-act="cy-veeg"][data-v="wel"]'); await C.adv(20, 'spelen');
  const before = await state(page); await page.reload(); await page.evaluate(() => document.fonts.ready);
  const card = await page.locator('#resume').count(); await page.screenshot({ path: `${OUT}/E-herladen.png`, fullPage: true }); await tap(page, '#resumego'); const after = await state(page);
  ok(card === 1, 'E: kaart Verder waar je was'); ok(after.view === 'mis' && after.ri === 1 && after.cy.st['m2-kaartjes'].i === before.cy.st['m2-kaartjes'].i && after.cy.endAt === before.cy.endAt, 'E: zelfde missie, kaart en klok na herladen');
  res.E = { before: { ri: before.ri, card: before.cy.st['m2-kaartjes'].i, endAt: before.cy.endAt }, after: { view: after.view, ri: after.ri, card: after.cy.st['m2-kaartjes'].i, endAt: after.cy.endAt }, errors: errs }; await ctx.close(); }

console.log('E klaar');
// F: reduced motion: no running animation after an answer and after the open lock
if (RUN('F')) { const { ctx, page, errs, C } = await open('F', { reducedMotion: 'reduce' }); await toBrief(page, C, P0); await startCode(page, (await state(page)).ri); await tap(page, '[data-act="cy-veeg"][data-v="ja"]');
  const a1 = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
  res.F = { animationsAfterAnswer: a1, errors: errs }; ok(a1 === 0, `F: ${a1} animaties met minder beweging`); await ctx.close(); }

console.log('F klaar');
// G: Terugkijken: the dialog, Escape, the star of that task gone, hint: true in its event
if (RUN('G')) { const { ctx, page, errs, C } = await open('G'); await toBrief(page, C, P0); await startCode(page, (await state(page)).ri); await tap(page, '#cypeek'); await page.screenshot({ path: `${OUT}/G-terugkijken.png`, fullPage: false });
  const dlg = await page.evaluate(() => { const d = document.querySelector('[role="dialog"]'); return d && d.getAttribute('aria-modal') === 'true' && document.activeElement && document.activeElement.id; });
  await page.keyboard.press('Escape'); const closed = !(await page.locator('#cydlg').count()); const back = await page.evaluate(() => (document.activeElement || {}).id);
  for (const c of L.cycli.missions[0].steps[0].cards) await tap(page, `[data-act="cy-veeg"][data-v="${c.good}"]`);
  await C.adv(16, 'versturen'); const e = events.filter(x => x.test === 'G' && x.type === 'answer' && x.data.q === 'm1-veeg')[0], s = await state(page);
  ok(dlg === 'cypeekh' && closed && back === 'cypeek', 'G: dialoog, Escape, focus terug'); ok(e && e.data.hint === true && e.data.first === true && s.first === 0, 'G: geen ster na terugkijken, hint in het event');
  res.G = { focus: dlg, closed, back, event: e && e.data, stars: s.first, errors: errs }; await ctx.close(); }

if (res.G) console.log('G klaar', JSON.stringify(res.G));
// H: axe-core on the brief, a swipe card, the time line and the open lock (wcag2a, wcag2aa)
if (RUN('H')) { const { ctx, page, errs, C } = await open('H', { bypassCSP: true }); const out = {}; console.log('H start');
  const axe = async name => { await page.clock.resume(); if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE }); console.log('axe', name); const r = await page.evaluate(async () => { const x = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] }); return x.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, t: v.nodes.slice(0, 2).map(n => n.target.join(' ')) })); }); out[name] = r; await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 1500)); };
  await toBrief(page, C, P0); await axe('kijk-naar-het-bord'); await startCode(page, (await state(page)).ri); await axe('veegkaart');
  for (const c of L.cycli.missions[0].steps[0].cards) await tap(page, `[data-act="cy-veeg"][data-v="${c.good}"]`); await tap(page, '#cygo'); await axe('tijdlijn');
  for (const [id] of L.cycli.missions[0].steps[1].rows) { await tap(page, `#cylc-${id}`); await tap(page, `#cyls-${L.cycli.missions[0].steps[1].correct[id]}`); } await tap(page, '[data-cy="line-ok"]'); await axe('slot-open');
  res.H = Object.assign(out, { errors: errs }); const serious = Object.values(out).flat().filter(v => v.impact === 'serious' || v.impact === 'critical'); ok(!serious.length, 'H: axe ernstig: ' + serious.map(v => v.id).join(' ')); await ctx.close(); }

// J (fix 20 Dec 2026, MUST 1): the start code. A wrong code is refused (three times: 15 s wait); the code of a later slot sets the clock to the
// board's time left; the code of a later mission opens that mission (the ones between: half open, digit given, no room event); the clock shows.
if (RUN('J')) { const { ctx, page, errs, C } = await open('J'); await toBrief(page, C, P0); const out = {};
  await page.locator('#cycode').fill('12'); await tap(page, '#cystart'); out.short = await page.locator('#cycodeerr').textContent();
  const bad = String(await page.evaluate(() => { const all = new Set(); for (let n = 1; n <= 4; n++) for (let k = 0; k <= 40; k++) all.add(window.E18_CYCLI.code(n, k)); for (let c = 100; c < 1000; c++) if (!all.has(c)) return c; }));
  for (let k = 0; k < 3; k++) { await page.locator('#cycode').fill(bad); await tap(page, '#cystart'); }
  out.wait = await page.locator('#cycodeerr').textContent(); out.disabled = await page.locator('#cycode').isDisabled(); ok(out.disabled && (await state(page)).view === 'brief', 'J: drie foute codes: 15 s wachten');
  out.countdown = await page.locator('#cywaitn').textContent(); ok(/^(15|14)$/.test(out.countdown), `J: zichtbare aftelling (${out.countdown})`);
  await C.adv(14.5, 'wachten'); ok(await page.locator('#cycode').isDisabled(), 'J: na 14,5 s nog dicht'); await C.adv(1, 'wachten');
  ok(!(await page.locator('#cycode').isDisabled()) && !(await page.locator('#cystart').isDisabled()) && !(await page.locator('#cycodeerr').count()), 'J: na 15 s komt het veld vanzelf terug (zonder herladen)');
  const t0 = await page.evaluate(() => Date.now()); await startCode(page, 0, 4); const s1 = await state(page);
  out.left = Math.round((s1.cy.endAt - t0) / 1000); ok(s1.view === 'mis' && Math.abs(out.left - (L.cycli.missions[0].sec - 4 * 15 - 7.5)) <= 2, `J: code van slot 4 geeft de tijd van het bord (${out.left} s)`);
  out.clock = await page.locator('#cyclock').textContent();
  const q = await browser.newContext({ viewport: { width: 1366, height: 768 } }); await q.close();
  // a new pair (fresh context) that types the code of mission 3 at the first brief
  const o2 = await open('J2'); await toBrief(o2.page, o2.C, P0); const c3 = await o2.page.evaluate(() => window.E18_CYCLI.code(3, 1)); await o2.page.locator('#cycode').fill(String(c3)); await tap(o2.page, '#cystart');
  out.skipQ = await o2.page.locator('#cyskipq').textContent(); ok(out.skipQ === 'Je slaat missie 1 en 2 over. Zeker?' && (await state(o2.page)).view === 'brief', 'J: een code van missie 3 vraagt eerst: ' + out.skipQ);
  await tap(o2.page, '#cyskipno'); ok((await state(o2.page)).view === 'brief' && (await state(o2.page)).ri === 0 && await o2.page.locator('#cycode').count() === 1, 'J: Nee geeft het codeveld terug, nog missie 1');
  await o2.page.locator('#cycode').fill(String(c3)); await tap(o2.page, '#cystart'); await tap(o2.page, '#cyskipyes');
  const s3 = await state(o2.page); out.skip = { ri: s3.ri, lock: s3.lock, digits: s3.digits, banner: await o2.page.locator('#cybanner').textContent() };
  ok(s3.view === 'mis' && s3.ri === 2 && s3.lock[0] === 'half' && s3.lock[1] === 'half' && s3.digits[0] === L.rooms[0].digit && s3.digits[1] === L.rooms[1].digit, 'J: code van missie 3 opent missie 3; 1 en 2 half, cijfers toch');
  await o2.C.adv(16, 'versturen'); out.roomEvents = events.filter(e => e.test === 'J2' && e.type === 'room').length; ok(out.roomEvents === 0, 'J: geen room-event voor overgeslagen missies');
  res.J = Object.assign(out, { errors: errs.concat(o2.errs) }); await o2.ctx.close(); await ctx.close(); }
console.log('J klaar', JSON.stringify(res.J || {}));
// K (MUST 3): after mission 4 (from its start code) a pair still before the cabinet goes to the end check with Tijd! (90 s, or 30 s when mission 4 ended half open); the boss ends 270 s after mission 4
if (RUN('K')) { const { ctx, page, errs, C } = await open('K', {}, '?klas=KQ7MP&missie=20'); await toBrief(page, C, P0); const out = {};
  for (let i = 0; i < 3; i++) { await startCode(page, i); await C.adv(21, 'tijd op'); await finishMission(page, i, P0, C); }
  await startCode(page, 3); const s4 = await state(page); out.m4 = Math.round((s4.m4End - s4.cy.t0) / 1000); out.cut = Math.round((s4.cutAt - s4.m4End) / 1000); out.boss = Math.round((s4.bossEnd - s4.m4End) / 1000);
  const AF = L.cycli.after; ok(out.cut === AF.kastSec && out.boss === AF.bossEndSec, `K: afkap ${AF.kastSec} s en eindbaas ${AF.bossEndSec} s na missie 4 (${out.cut}, ${out.boss})`);
  await C.adv(21, 'tijd op'); await tap(page, '#cynext'); ok(await page.locator('form[data-form="lock"]').count() === 1, 'K: de kast');
  await C.adv(AF.kastSec - 8, 'bij de kast'); ok(await page.locator('#stoph').count() === 0, `K: na ${AF.kastSec - 8} s nog bij de kast`);
  await C.adv(9, 'afkap'); out.stop = await page.locator('#stoph').textContent().catch(() => ''); await page.screenshot({ path: `${OUT}/K-tijd.png` });
  ok(/Tijd!/.test(out.stop), 'K: Tijd! na de kasttijd'); out.lead = await page.locator('#app').innerText(); ok(/Jullie speelden alle vier de zaken/.test(out.lead) && !/4 van de 4/.test(out.lead), 'K: geen slot zelf open: het scherm zegt geen 4 van 4'); await tap(page, '#pskip'); ok(await page.locator('form[data-form="check"][data-phase="end"]').count() === 1, 'K: naar de eindcheck');
  await C.adv(16, 'versturen'); const lk = events.filter(e => e.test === 'K' && e.type === 'lock'); out.lock = lk.map(e => e.data);
  ok(lk.length === 1 && lk[0].data.opened === false && Object.keys(lk[0].data).sort().join() === 'opened,sec', 'K: het lock-event van We stoppen (opened false)');
  // version 1.1: also a pair without the cabinet plays the boss, at least 45 seconds; when the class time ends it, the end screen follows by itself
  await playCheck(page, L, 2, P0, C, 'eind'); if (await page.locator('#bossgo').count()) await tap(page, '#bossgo'); ok(await page.locator('.bx-hud').count() === 1, 'K: een tweetal zonder open kast speelt ook de eindbaas'); await C.adv(400, 'eindbaas voorbij'); if (await page.locator('#bossdone').count()) await tap(page, '#bossdone'); out.end = await page.locator('#v13endh').textContent(); ok(out.end === 'Klasronde', 'K: na de eindbaas komt de klasronde (versie 1.2): ' + out.end); delete out.lead;
  res.K = Object.assign(out, { errors: errs }); await ctx.close(); }
console.log('K klaar', JSON.stringify(res.K || {}));
// L: the fake mail in mission 2: on the open lock before the Turbo, a task without a star or an event. After the time no task any more (version 1.1): the board shows
// the mail to the class (run-bord.mjs).
if (RUN('L')) { const { ctx, page, errs, C } = await open('L', {}, '?klas=KQ7MP&missie=8'); await toBrief(page, C, P0); const out = {}; const F = L.cycli.missions[1].free;
  await startCode(page, 0); await C.adv(9, 'tijd op'); await tap(page, '#cynext'); await startCode(page, 1); await C.adv(9, 'tijd op');
  out.free = await page.locator('#cyfree').count(); out.next = await page.locator('#cynext').count(); ok(out.free === 0 && out.next === 1 && (await state(page)).cy.ph === 'half', 'L: na de tijd geen mail meer op de laptop, meteen kijken naar het bord');
  // a pair with time: the mail comes on the open lock, before the Turbo, as a task
  const o2 = await open('L2'); await toBrief(o2.page, o2.C, P0); await o2.page.evaluate(() => 0);
  const P = Object.assign({}, P0, { turbo: false, fout: {} }); await playMission(o2.page, 0, P, o2.C); await tap(o2.page, '#cynext');
  await startCode(o2.page, 1); await tap(o2.page, '.vf-b[data-v="' + (L.cycli.missions[1].recall.ok ? 'ja' : 'nee') + '"]'); await tap(o2.page, '#cyrcnext');
  for (const c of L.cycli.missions[1].steps[0].cards) await tap(o2.page, `[data-act="cy-veeg"][data-v="${c.good}"]`); await tap(o2.page, '#cygo'); await tap(o2.page, `[data-cy="chat"][data-v="${L.cycli.missions[1].steps[1].correct}"]`); if (await o2.page.locator('[data-cy="chat-ok"]').count()) await tap(o2.page, '[data-cy="chat-ok"]'); await tap(o2.page, '#cyafter');
  out.open = { lock: (await state(o2.page)).lock[1], voor: await o2.page.locator('#cyextra').count(), next: await o2.page.locator('#cynext').count() };
  ok(out.open.lock === 'open' && out.open.voor === 1 && out.open.next === 1, 'L: slot open, een kaart Jullie liggen voor (versie 1.2: de nepmail is de eerste extra zaak)');
  await tap(o2.page, '#cyextra'); ok((await state(o2.page)).cy.ph === 'free', 'L: eerst de nepmail'); for (const id of F.correct) await tap(o2.page, `[data-cy="tik"][data-v="${id}"]`); await tap(o2.page, '[data-cy="tik-ok"]'); await tap(o2.page, '#cyafter');
  out.after = { ph: (await state(o2.page)).cy.ph }; await tap(o2.page, '#cyextra'); ok(out.after.ph === 'open' && (await state(o2.page)).cy.ph === 'turbo', 'L: na de mail de Turbo');
  await o2.C.adv(16, 'versturen'); out.mailEvents = events.filter(e => (e.test === 'L' || e.test === 'L2') && e.type === 'answer' && e.data.q === F.id).length; ok(out.mailEvents === 0, 'L: geen event voor de nepmail');
  res.L = Object.assign(out, { errors: errs.concat(o2.errs) }); await o2.ctx.close(); await ctx.close(); }
console.log('L klaar', JSON.stringify(res.L || {}));
// S (MUST 4): on a 360 px phone the + and - of the slider take a tap wherever the page is scrolled (no bar over them)
if (RUN('S')) { const { ctx, page, errs, C } = await open('S', { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, '?klas=KQ7MP&missie=600'); await toBrief(page, C, P0); const out = { hits: [] };
  const P = Object.assign({}, P0, { turbo: false, fout: {} }); for (let i = 0; i < 3; i++) { await playMission(page, i, P, C); await tap(page, '#cynext'); }
  await playMission(page, 3, P, C); await tap(page, '#cyextra'); // the slider is the Turbo of mission 4 since version 1.1
  for (const id of ['cysinc', 'cysdec']) for (const at of ['bottom', 'middle']) {
    await page.evaluate(([id, at]) => { const b = document.getElementById(id).getBoundingClientRect(); window.scrollBy(0, at === 'bottom' ? b.bottom - innerHeight + 6 : b.top - innerHeight / 2); }, [id, at]); await page.waitForTimeout(50);
    const hit = await page.evaluate(id => { const e = document.getElementById(id), b = e.getBoundingClientRect(); return [[b.left + b.width / 2, b.top + b.height / 2], [b.left + 8, b.top + 8], [b.right - 8, b.bottom - 8]].every(([x, y]) => { const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)); }); }, id);
    out.hits.push(`${id} ${at}: ${hit}`); ok(hit, `S: ${id} vrij (${at})`); }
  res.S = Object.assign(out, { errors: errs }); await ctx.close(); }
console.log('S klaar', JSON.stringify(res.S || {}));

// ===== Fixes of the grade of 74.5 (MUSTs 1 to 4), added 20 Dec 2026 =====
// A context on the real clock (no fake timers): for the 15 s lockout and for the end-screen reload.
async function openReal(name, q = '?klas=KQ7MP', opts = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1366, height: 768 }, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam' }, opts));
  await ctx.route('**/*', async route => { const u = route.request().url();
    if (u.endsWith('/config.js')) return route.fulfill({ contentType: 'text/javascript', body: 'window.E18_CONFIG={endpoint:"https://script.google.com/macros/s/TEST-cycli/exec",contact:""};window.E18_REST_MS=0;/* afwijking 19: de nepklok staat stil tussen twee tikken */' });
    if (u.startsWith('https://script.google.com/macros/s/TEST-cycli/')) { try { JSON.parse(route.request().postData() || '[]').forEach(e => events.push(Object.assign({ test: name }, e))); } catch (e) { /* no json */ } return route.fulfill({ contentType: 'application/json', body: '{"ok":true}', headers: { 'access-control-allow-origin': '*' } }); }
    if (u.startsWith(BASE)) return route.continue(); foreign.add(u); return route.abort(); });
  const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL0 + q); await page.evaluate(() => document.fonts.ready); return { ctx, page, errs };
}
async function realToBrief(page) { // start check on the real clock (the correct answers), then the brief screen with the start code field
  await page.locator('[data-lees="gewoon"]').click();
  const Q = await page.evaluate(() => window.E18_LESSON.check), form = await page.locator('form[data-form="check"]').getAttribute('data-f');
  for (const q of Q[form]) await page.locator(`input[name="c-${q.id}"][value="${q.correct}"]`).check();
  await page.locator('form[data-form="check"] button[type="submit"]').click(); await page.waitForSelector('#cycode');
}
const wrongCodes = (page, n) => page.evaluate(n => { const bad = []; for (let c = 100; c < 1000 && bad.length < n; c++) if (!window.E18_CYCLI.find(c)) bad.push(c); return bad; }, n);

// M (MUST 1): three wrong start codes lock the field for exactly 15 s, with a visible countdown; it comes back by itself, also after a reload. REAL clock.
if (RUN('M')) { const out = {};
  for (const reload of [false, true]) { const { ctx, page, errs } = await openReal('M' + (reload ? '2' : '1')); await realToBrief(page);
    for (const c of await wrongCodes(page, 3)) { await page.locator('#cycode').fill(String(c)); await page.locator('#cystart').click(); }
    const wait0 = await page.evaluate(() => ({ end: window.E18_CYCLI.state().cy.codeWait, now: Date.now() })); out['lock' + reload] = wait0.end - wait0.now;
    ok(wait0.end - wait0.now > 14000 && wait0.end - wait0.now <= 15000, `M: de wacht is 15 s (${wait0.end - wait0.now} ms)`);
    ok(await page.locator('#cycode').isDisabled() && await page.locator('#cystart').isDisabled(), 'M: veld en knop dicht na drie foute codes');
    const n0 = Number(await page.locator('#cywaitn').textContent()); ok(n0 >= 14 && n0 <= 15, `M: aftelling zichtbaar (${n0})`);
    await page.locator('#cyklasedit').click(); await page.locator('#cyklassave').click(); ok(await page.locator('#cycode').isDisabled() && (await state(page)).cy.codeWait === wait0.end, 'M: dezelfde klascode bewaren heft de wacht niet op');
    await page.waitForTimeout(4200);
    if (reload) { await page.reload(); await page.evaluate(() => document.fonts.ready); await tap(page, '#resumego'); await page.waitForSelector('#cycode');
      const dis = await page.locator('#cycode').isDisabled(), n1 = Number(await page.locator('#cywaitn').textContent()); out.afterReload = { dis, n1 }; ok(dis && n1 >= 8 && n1 <= 12, `M: na herladen nog dicht met aftelling (${n1})`); }
    else { const n1 = Number(await page.locator('#cywaitn').textContent()); ok(n1 >= 9 && n1 <= 12, `M: aftelling loopt (${n1})`); ok(await page.locator('#cycode').isDisabled(), 'M: na 4 s nog dicht'); }
    let t = 0; while (await page.locator('#cycode').isDisabled() && t < 20000) { await page.waitForTimeout(50); t += 50; }
    const free = await page.evaluate(() => ({ now: Date.now(), end: window.E18_CYCLI.state().cy.codeWait }));
    ok(!(await page.locator('#cycode').isDisabled()) && !(await page.locator('#cystart').isDisabled()), 'M: het veld komt vanzelf terug');
    const late = free.now - wait0.end; out['late' + reload] = late; ok(late >= 0 && late <= 700, `M: precies na 15 s terug (${late} ms na het einde)`);
    ok(!(await page.locator('#cycodeerr').count()) && !(await page.locator('#cywait').count()), 'M: foutmelding en aftelling weg');
    await page.locator('#cycode').fill(String(await page.evaluate(() => window.E18_CYCLI.code(1, 0)))); await page.locator('#cystart').click();
    ok((await state(page)).view === 'mis', 'M: daarna opent de goede code de missie'); res['M' + reload] = { errors: errs }; await ctx.close(); }
  res.M = Object.assign(out, { errors: [] }); }
console.log('M klaar', JSON.stringify(res.M || {}));

// N (MUST 2): class code. Empty or wrong format is refused on the start screen; the brief screen shows the class code and lets the pair change it without losing progress;
// the teacher's fallback codes work for any valid class code.
if (RUN('N')) { const out = {};
  { const { ctx, page, errs, C } = await open('N1', {}, ''); await tap(page, '[data-lees="gewoon"]');
    ok((await page.evaluate(() => document.body.dataset.view)) === 'pupil' && await page.locator('#klaserr').count() === 1 && await page.locator('#klas').count() === 1, 'N: een leeg klascodeveld wordt geweigerd'); out.empty = await page.locator('#klaserr').textContent();
    for (const bad of ['AB', 'KQ7M!', 'KQ7M', 'KQ0MP']) { await page.locator('#klas').fill(bad); await tap(page, '[data-lees="gewoon"]'); ok(await page.locator('#klaserr').count() === 1 && await page.locator('#klas').count() === 1, `N: klascode ${bad} geweigerd`); }
    await page.locator('#klas').fill('kq7mb'); await tap(page, '[data-lees="gewoon"]'); ok(await page.locator('#klastwice').count() === 1, 'N: een klascode met een typefout: eerst de vraag om nog eens te kijken'); await tap(page, '[data-lees="gewoon"]'); await playCheck(page, L, 4, P0, C, 'start');
    ok(await page.locator('#cyklasv').textContent() === 'KQ7MB', 'N: het briefscherm toont de klascode van deze laptop'); out.shown = await page.locator('#cyklas').textContent();
    const sess0 = await page.evaluate(() => JSON.parse(sessionStorage.getItem('e18-route-18-run')).d.run.session);
    // the start code of another class: not a code here, or a code of a later mission; both messages name the class code
    const [bad, later] = await page.evaluate(() => { const x = ['KQ7MP', 'A2B3C', '48213', 'KQ7MN', 'BCD23', 'XY456', 'PQR78', 'M2N3P', 'ZT49W', 'HJK56'].flatMap(s => Array.from({ length: 14 }, (y, k) => window.E18_CYCLI.code(1, k, s))), f = c => window.E18_CYCLI.find(c); return [x.find(c => !f(c)), x.find(c => f(c) && f(c).m > 0)]; });
    ok(!!bad && !!later, 'N: codes van een andere klas gevonden'); await page.locator('#cycode').fill(String(bad)); await tap(page, '#cystart');
    ok((await state(page)).view === 'brief' && /werkt niet/.test(await page.locator('#cycodeerr').textContent()) && /klascode/i.test(await page.locator('#cycodeerr').textContent()), 'N: de startcode van een andere klascode werkt niet en de melding noemt de klascode'); out.err = await page.locator('#cycodeerr').textContent();
    await page.locator('#cycode').fill(String(later)); await tap(page, '#cystart'); ok(await page.locator('#cyskip').count() === 1 && /klascode/.test(await page.locator('#cyskip').textContent()), 'N: een code van een latere missie: eerst de vraag, met de klascode'); await tap(page, '#cyskipno'); if (await page.locator('#cyskip').count()) out.skipStill = true; ok(!out.skipStill && (await state(page)).view === 'brief', 'N: Nee: terug naar de code');
    await tap(page, '#cyklasedit'); await page.locator('#cyklasin').fill('AB'); await page.locator('#cyklassave').click(); ok(await page.locator('#cyklaserr').count() === 1 && (await page.evaluate(() => window.E18_CYCLI.seed())) === 'KQ7MB', 'N: een verkeerde klascode wordt niet bewaard');
    await page.locator('#cyklasin').fill('kq7mp'); await page.locator('#cyklassave').click(); ok(await page.locator('#cyklastwice').count() === 1, 'N: ook hier eerst de vraag'); await page.locator('#cyklassave').click();
    ok(await page.locator('#cyklasv').textContent() === 'KQ7MP' && (await state(page)).view === 'brief', 'N: klascode aangepast naar KQ7MP');
    const sess1 = await page.evaluate(() => JSON.parse(sessionStorage.getItem('e18-route-18-run')).d.run.session); ok(sess0 === sess1, 'N: dezelfde sessie, voortgang blijft');
    const board = await page.evaluate(() => window.E18_CYCLI.code(1, 0, 'KQ7MP'));
    await page.locator('#cycode').fill(String(board)); await tap(page, '#cystart'); ok((await state(page)).view === 'mis' && (await state(page)).ri === 0, 'N: na het aanpassen opent de startcode van het bord missie 1'); res.N1 = { errors: errs }; await ctx.close(); }
  { const { ctx, page, errs, C } = await open('N2', {}, '?klas=KQ7MB&missie=600'); await toBrief(page, C, P0); const sess0 = await page.evaluate(() => JSON.parse(sessionStorage.getItem('e18-route-18-run')).d.run.session);
    await playMission(page, 0, P0, C); await tap(page, '#cynext'); const s0 = await state(page); ok(s0.lock[0] === 'open' && s0.digits[0] === '4' && s0.ri === 1, 'N: missie 1 klaar, nu op het briefscherm van missie 2');
    await tap(page, '#cyklasedit'); await page.locator('#cyklasin').fill('KQ7MP'); await page.locator('#cyklassave').click(); if (await page.locator('#cyklastwice').count()) await page.locator('#cyklassave').click(); const s1 = await state(page);
    ok(s1.lock[0] === 'open' && s1.digits[0] === '4' && s1.ri === 1 && s1.view === 'brief' && s1.done === s0.done, 'N: klascode aanpassen na missie 1 verliest geen slot, cijfer of ster');
    ok(sess0 === await page.evaluate(() => JSON.parse(sessionStorage.getItem('e18-route-18-run')).d.run.session), 'N: zelfde sessie');
    await playMission(page, 1, P0, C); await page.evaluate(() => window.E18Log && window.E18Log.flush()); await page.waitForTimeout(600);
    const last = events.filter(e => e.test === 'N2' && e.type === 'answer').slice(-1)[0]; ok(!!last, 'N: er is een answer-event na het aanpassen');
    out.classes = [...new Set(events.filter(e => e.test === 'N2').map(e => e.class))]; ok(last && last.class === 'KQ7MP', 'N: events na het aanpassen gaan onder de nieuwe klascode (' + out.classes.join(',') + ')');
    await page.reload(); await page.evaluate(() => document.fonts.ready); res.N2 = { errors: errs }; await ctx.close(); }
  { const { ctx, page, errs } = await open('N3', {}, ''); await page.goto(URL0 + '#docent'); await page.reload(); await page.evaluate(() => document.fonts.ready);
    await tap(page, '[data-act="t-share"][data-v="nee"]'); await tap(page, '[data-act="t-start"]'); await page.waitForSelector('#cycodes');
    const klas = (await page.locator('#tcode').textContent()).trim(), want = n => page.evaluate(([n, k]) => window.E18_CYCLI ? window.E18_CYCLI.code(n, 0, k) : null, [n, klas]);
    const txt = await page.locator('#cycodes').textContent(); const codes = await page.evaluate(k => [1, 2, 3, 4].map(n => window.E18_CYCLI.code(n, 0, k)), klas); out.teacher = { klas, txt };
    ok(codes.every((c, i) => txt.includes(`missie ${i + 1}: ${c}`)) && txt.includes(klas), 'N: de docent ziet de vier codes van de eigen klascode');
    for (const k of ['KQ7MB', 'abcde', '23456']) { await page.locator('#cytklas').fill(k); await page.locator('#cytkgo').click(); const kk = k.toUpperCase(), cc = await page.evaluate(k => [1, 2, 3, 4].map(n => window.E18_CYCLI.code(n, 0, k)), kk), tx = await page.locator('#cycodes').textContent();
      ok(cc.every((c, i) => tx.includes(`missie ${i + 1}: ${c}`)) && tx.includes(kk), `N: de docent ziet de codes voor klascode ${kk}`); }
    await page.locator('#cytklas').fill('AB1'); await page.locator('#cytkgo').click(); ok(await page.locator('#cytklaserr').count() === 1, 'N: een ongeldige klascode bij de docent geeft een melding');
    res.N3 = Object.assign(out, { errors: errs }); await ctx.close(); }
  res.N = out; }
console.log('N klaar', JSON.stringify(res.N || {}));

// O (MUST 3): no one-digit typo of a start code is another valid code (all typos, 5 class codes); a code of a later mission always asks first
if (RUN('O')) { const out = {}; const { ctx, page, errs, C } = await open('O', {}, '?klas=KQ7MP'); await toBrief(page, C, P0);
  out.matrix = await page.evaluate(() => { const R = {};
    for (const seed of ['KQ7MP', 'KQ7MB', 'ABCDE', '23456', 'ZZZZ9']) { const all = []; for (let m = 1; m <= 4; m++) for (let k = 0; k < 20; k++) all.push(window.E18_CYCLI.code(m, k, seed)); const set = new Set(all); let typos = 0, hit = 0, asFound = 0, range = all.every(c => c >= 100 && c <= 999);
      for (const c of set) { const d = String(c); for (let pos = 0; pos < 3; pos++) for (let x = 0; x <= 9; x++) { if (String(x) === d[pos]) continue; const t = Number(d.slice(0, pos) + x + d.slice(pos + 1)); typos++; if (set.has(t)) hit++; } for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) { const x = [...d]; [x[i], x[j]] = [x[j], x[i]]; const t = Number(x.join('')); if (t !== c) { typos++; if (set.has(t)) hit++; } } }
      R[seed] = { codes: all.length, distinct: set.size, typos, collisions: hit, range }; }
    let find = 0, n = 0; const seed = window.E18_CYCLI.seed(); const mine = new Set(); for (let m = 1; m <= 4; m++) for (let k = 0; k < 20; k++) mine.add(window.E18_CYCLI.code(m, k));
    for (const c of mine) { const d = String(c); for (let pos = 0; pos < 3; pos++) for (let x = 0; x <= 9; x++) { if (String(x) === d[pos]) continue; n++; if (window.E18_CYCLI.find(Number(d.slice(0, pos) + x + d.slice(pos + 1)))) find++; } for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) { const y = [...d]; [y[i], y[j]] = [y[j], y[i]]; if (y.join('') !== d) { n++; if (window.E18_CYCLI.find(Number(y.join('')))) find++; } } }
    R.find = { seed, typos: n, accepted: find }; return R; });
  for (const [k, v] of Object.entries(out.matrix)) { if (k === 'find') ok(v.accepted === 0 && v.typos > 2000, `O: find() weigert alle ${v.typos} typefouten en verwisselde cijfers (${v.accepted} geaccepteerd)`); else ok(v.distinct === 80 && v.codes === 80 && v.collisions === 0 && v.range, `O: klascode ${k}: 80 verschillende codes, ${v.typos} typefouten, ${v.collisions} botsingen`); }
  // the typos of the true code on the screen: never a skip, never a start
  const c0 = String(await page.evaluate(() => window.E18_CYCLI.code(1, 0))), typos = []; for (let pos = 0; pos < 3; pos++) for (let x = 0; x <= 9; x++) if (String(x) !== c0[pos]) typos.push(c0.slice(0, pos) + x + c0.slice(pos + 1));
  let bad = 0; for (const t of typos) { const r = await page.evaluate(t => { const c = window.E18_CYCLI.find(Number(t)); return c; }, t); if (r) bad++; } ok(bad === 0, `O: ${typos.length} typefouten van de code van missie 1 slot 0: ${bad} geaccepteerd`); out.typosOfTrue = typos.length;
  for (const t of typos.slice(0, 2)) { await page.locator('#cycode').fill(t); await tap(page, '#cystart'); ok((await state(page)).view === 'brief' && await page.locator('#cyskip').count() === 0 && /werkt niet/.test(await page.locator('#cycodeerr').textContent()), `O: typefout ${t} start niets en slaat niets over`); await page.locator('#cycode').fill(''); }
  // a code of mission 2, 3 or 4 at mission 1 asks, with the right words; Nee goes back, Ja goes ahead
  const want = { 2: 'Je slaat missie 1 over. Zeker?', 3: 'Je slaat missie 1 en 2 over. Zeker?', 4: 'Je slaat missie 1, 2 en 3 over. Zeker?' }; out.q = {};
  for (const m of [2, 3, 4]) { const { ctx: c2, page: p2, C: C2 } = await open('O' + m, {}, '?klas=KQ7MP'); await toBrief(p2, C2, P0);
    await p2.locator('#cycode').fill(String(await p2.evaluate(m => window.E18_CYCLI.code(m, 3), m))); await tap(p2, '#cystart'); const q = (await p2.locator('#cyskipq').textContent()).trim(); out.q[m] = q;
    ok(q === want[m] && (await state(p2)).view === 'brief' && (await state(p2)).ri === 0 && (await state(p2)).lock.every(x => !x), `O: code van missie ${m}: "${q}", nog niets overgeslagen`);
    ok(/[–—]/.test(q) === false, 'O: geen gedachtestreepje in de vraag');
    await p2.reload(); await p2.evaluate(() => document.fonts.ready); await tap(p2, '#resumego'); ok(await p2.locator('#cyskip').count() === 1, `O: de vraag blijft na herladen (missie ${m})`);
    if (m === 2) { await tap(p2, '#cyskipno'); ok(await p2.locator('#cycode').count() === 1 && await p2.locator('#cyskip').count() === 0 && (await state(p2)).ri === 0, 'O: Nee: terug naar het codeveld');
      await p2.locator('#cycode').fill(String(await p2.evaluate(() => window.E18_CYCLI.code(1, 0)))); await tap(p2, '#cystart'); ok((await state(p2)).view === 'mis' && (await state(p2)).ri === 0, 'O: daarna opent de goede code missie 1'); }
    else { await tap(p2, '#cyskipyes'); const s = await state(p2); ok(s.view === 'mis' && s.ri === m - 1 && s.lock.slice(0, m - 1).every(x => x === 'half'), `O: Ja: missie ${m} open, de missies ervoor half met het cijfer`); }
    res['O' + m] = { errors: [] }; await c2.close(); }
  res.O = Object.assign(out, { errors: errs }); await ctx.close(); }
console.log('O klaar', JSON.stringify(res.O || {}));

// P (MUST 4): a reload on the end screen comes back there (sessionStorage only, at most 60 minutes, nothing sent). The fake clock of the other tests does not
// survive a reload (Playwright restarts it and the page does not know the Navigation Timing entry), so this one reloads on the REAL clock with the record of a fake-clock run.
if (RUN('P')) { const out = {}; const { ctx, page, errs, C } = await open('P', {}, '?klas=KQ7MP&missie=8'); const { naarEind } = await import('./naar-eind.mjs');
  await naarEind(page, L, C); await tap(page, '#v13next'); ok(await page.locator('#v13endh').count() === 1, 'P: op het eindscherm (stap 2)');
  const rec = await page.evaluate(() => sessionStorage.getItem('e18-endrun-route-18')); ok(!!rec, 'P: het eindscherm staat in sessionStorage'); out.ls = await page.evaluate(() => Object.keys(localStorage).filter(k => /endrun/.test(k)));
  ok(!out.ls.length, 'P: nooit in localStorage'); await ctx.close();
  const { ctx: c2, page: p2, errs: e2 } = await openReal('P2'); const before = events.filter(e => e.test === 'P2').length;
  for (const [name, age, restored] of [['5 min', 5 * 60e3, true], ['59 min', 59 * 60e3, true], ['61 min', 61 * 60e3, false]]) {
    await p2.evaluate(([r, age]) => { const x = JSON.parse(r); x.at = Date.now() - age; sessionStorage.setItem('e18-endrun-route-18', JSON.stringify(x)); }, [rec, age]);
    await p2.reload(); await p2.evaluate(() => document.fonts.ready); await p2.waitForTimeout(300);
    const back = await p2.locator('#v13endh').count() === 1, txt = await p2.evaluate(() => document.body.innerText), viaNav = await p2.evaluate(() => performance.getEntriesByType('navigation')[0].type);
    ok(viaNav === 'reload' && back === restored && (restored ? /Nabespreken/.test(txt) : /Route 18/.test(txt) && await p2.locator('form[data-form="start"]').count() === 1), `P: herladen na ${name}: ${restored ? 'eindscherm, stap 2' : 'startscherm'}`); out[name] = back; }
  await p2.evaluate(r => sessionStorage.setItem('e18-endrun-route-18', r.replace(/"at":\d+/, '"at":' + Date.now())), rec); await p2.goto(URL0 + '?klas=KQ7MP'); ok(await p2.locator('#v13endh').count() === 0, 'P: het adres opnieuw openen begint schoon');
  ok(events.filter(e => e.test === 'P2').length === before, 'P: herladen verstuurt niets'); res.P = Object.assign(out, { errors: errs.concat(e2) }); await c2.close(); }
console.log('P klaar', JSON.stringify(res.P || {}));
// Z (version 1.1): the short form after a half lock, the phone call in mission 3, Zeker or Gok only there, spoedzaken after the Turbo, nothing of it in the events
if (RUN('Z')) { const out = {}; const { ctx, page, errs, C } = await open('Z', {}, '?klas=KQ7MP'); await toBrief(page, C, P0); const P = Object.assign({}, P0, { fout: {}, turbo: true });
  await startCode(page, 0); await C.adv(L.cycli.missions[0].sec + 2, 'tijd op'); await tap(page, '#cynext'); await startCode(page, 1); let c = (await state(page)).cy; ok(c.short === true && c.ph === 'step', 'Z: na een half slot de korte vorm'); ok(/één puzzel/.test(await page.locator('#cybanner').innerText()), 'Z: het scherm zegt het'); await page.screenshot({ path: `${OUT}/Z-kort.png` });
  const S2 = L.cycli.missions[1].steps[0]; ok(c.st[S2.id].queue.length === S2.shortCards.length, `Z: ${S2.shortCards.length} kaarten`); for (const id of S2.shortCards) await tap(page, `[data-act="cy-veeg"][data-v="${S2.cards.find(x => x.id === id).good}"]`); await tap(page, '#cygo'); const s = await state(page); ok(s.lock[1] === 'open' && s.digits[1] === '9', 'Z: het slot gaat open na een opdracht'); await tap(page, '#cynext');
  await startCode(page, 2); c = (await state(page)).cy; ok(!c.short && c.ph === 'recall' && await page.locator('[data-cy="call"]').count() === 3, 'Z: ruim op tijd: de volgende missie is weer heel, met een telefoontje'); await page.screenshot({ path: `${OUT}/Z-telefoon.png` }); await tap(page, `[data-cy="call"][data-v="${L.rooms[2].v13.call.correct}"]`); ok(/Goed geholpen/.test(await page.locator('#cyfb').innerText()), 'Z: uitleg na het telefoontje'); await tap(page, '#cyrcnext');
  ok(await page.locator('[data-cy="line-ok"][data-conf]').count() === 2, 'Z: missie 3: Zeker of Gok'); const S3 = L.cycli.missions[2].steps[0]; for (const [id] of S3.rows) { await tap(page, `#cylc-${id}`); await tap(page, `#cyls-${S3.correct[id]}`); } await page.screenshot({ path: `${OUT}/Z-kalender.png` });
  out.labels = await page.evaluate(() => { const b = [...document.querySelectorAll('.vl-stop, .vl-pin, .vl-slot, [id^="cyls-"]')].map(e => e.getBoundingClientRect()).filter(x => x.width); let n = 0; for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const w = Math.min(b[i].right, b[j].right) - Math.max(b[i].left, b[j].left), h = Math.min(b[i].bottom, b[j].bottom) - Math.max(b[i].top, b[j].top); if (w > 2 && h > 2 && !(b[i].left <= b[j].left && b[i].right >= b[j].right) && !(b[j].left <= b[i].left && b[j].right >= b[i].right)) n++; } return n; }); ok(out.labels === 0, 'Z: tijdlijn op 1366 px: labels over elkaar: ' + out.labels);
  await tap(page, '[data-cy="line-ok"][data-conf="z"]'); ok(/zeker, en het klopt/.test(await page.locator('#cyzg').innerText()), 'Z: terugkoppeling zeker'); await C.adv(300, 'tijd'); await tap(page, '#cynext');
  const o = await open('Z2', {}, '?klas=KQ7MP&missie=600'); await toBrief(o.page, o.C, P0); const r1 = await playMission(o.page, 0, P, o.C); await tap(o.page, '#cynext'); const r2 = await playMission(o.page, 1, P, o.C); out.spoed = r2.spoed; ok(!r1.spoed && r2.spoed === 2, `Z: twee spoedzaken na de Turbo van missie 2 (${r2.spoed})`); ok(await o.page.locator('#cyexn').innerText() === '+15 s' && await o.page.locator('#cycoach').count() === 0, 'Z: daarna nieuwe leerlingen, hoogstens 15 seconden (versie 1.2: geen coach-ronde meer)'); await o.C.adv(16, 'versturen');
  const ids = events.filter(e => /^Z/.test(e.test) && e.type === 'answer'); ok(ids.every(e => /^m\d-/.test(e.data.q) && !('conf' in e.data)), 'Z: geen telefoontje, spoedzaak of zeker/gok in de events'); res.Z = Object.assign(out, { errors: errs.concat(o.errs) }); await o.ctx.close(); await ctx.close(); }
console.log('Z klaar', JSON.stringify(res.Z || {}));
await browser.close();
ok(!foreign.size, 'I: verzoeken naar buiten: ' + [...foreign].join(' '));
const errs = Object.entries(res).flatMap(([k, v]) => (v.errors || []).map(e => k + ': ' + e)); ok(!errs.length, 'console: ' + errs.join(' | '));
const out = { fails, res, foreign: [...foreign], overlap: [...new Set(OVERLAP)], events: events.length };
fs.writeFileSync(`${OUT}/rookproef.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ fails, events: res.events, B: res.B, D: res.D, E: res.E, F: res.F, G: res.G, H: res.H, C: res.C && { overflow: res.C.overflow }, J: res.J, K: res.K, L: res.L, S: res.S, M: res.M, N: res.N, O: res.O, P: res.P, Z: res.Z, overlap: out.overlap, foreign: out.foreign }, null, 1));
process.exit(fails.length ? 1 : 0);
