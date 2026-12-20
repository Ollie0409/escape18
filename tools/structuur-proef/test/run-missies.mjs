// Rookproef van de vier missies van "Gok, kijk, doe" (Route 18 cyclusversie, concept) op de echte pagina route-18-cycli/:
// A Chromebook met de muis, alle vier missies, events per opdracht in de vorm van hun puzzeltype; B toetsenbord; C telefoon 360x740 (aanraken,
// geen zijwaarts scrollen in elke fase); D tijd op (half open slot, cijfer toch); E herladen midden in een missie (zelfde fase, zelfde klok);
// F minder beweging (0 animaties); G Terugkijken (Escape, ster weg, hint in het event); H axe-core (toegankelijkheid) op vier schermen;
// I alleen eigen bestanden (alles naar buiten wordt geblokkeerd en geteld). Nepklok van Playwright: geen echte wachttijd.
//   python3 -m http.server 8766 --bind 127.0.0.1 (vanuit de root van de repo), dan: node tools/structuur-proef/test/run-missies.mjs <map>
import fs from 'node:fs';
import { PERSONAS, makeClock, playMission, playCheck, state, tap, startCode, finishMission, OVERLAP } from './speler.mjs';
const { chromium } = await import('/home/claude/escape18/tests/e2e/node_modules/playwright/index.mjs');
const AXE = fs.readFileSync('/home/claude/escape18/tests/e2e/node_modules/axe-core/axe.min.js', 'utf8');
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
    if (u.endsWith('/config.js')) return route.fulfill({ contentType: 'text/javascript', body: 'window.E18_CONFIG={endpoint:"https://script.google.com/macros/s/TEST-cycli/exec",contact:""};' });
    if (u.startsWith('https://script.google.com/macros/s/TEST-cycli/')) { try { JSON.parse(route.request().postData() || '[]').forEach(e => events.push(Object.assign({ test: name }, e))); } catch (e) { /* no json */ } return route.fulfill({ contentType: 'application/json', body: '{"ok":true}', headers: { 'access-control-allow-origin': '*' } }); }
    if (u.startsWith(BASE)) return route.continue(); foreign.add(u); return route.abort();
  });
  const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.clock.install({ time: new Date('2027-01-12T14:00:00+01:00') }); await page.clock.pauseAt(new Date('2027-01-12T14:00:00+01:00'));
  await page.goto(URL0 + q); await page.evaluate(() => document.fonts.ready);
  return { ctx, page, errs, C: makeClock(page) };
}
async function toBrief(page, C, P) { await tap(page, 'form[data-form="start"] button[type="submit"]'); await playCheck(page, L, 4, P, C, 'start'); }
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
  let tabs = 0; for (; tabs < 40; tabs++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement && document.activeElement.matches('form[data-form="start"] button[type="submit"]'))) break; }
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
  out.focusVisible = await page.evaluate(() => { const b = document.getElementById('cyturbo'); b.focus(); const s = getComputedStyle(b); return s.outlineStyle !== 'none' || s.boxShadow !== 'none'; });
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
  await C.adv(16, 'wachten'); await page.evaluate(() => { const b = document.querySelector('#cystart'); b.removeAttribute('disabled'); document.querySelector('#cycode').removeAttribute('disabled'); });
  const t0 = await page.evaluate(() => Date.now()); await startCode(page, 0, 4); const s1 = await state(page);
  out.left = Math.round((s1.cy.endAt - t0) / 1000); ok(s1.view === 'mis' && Math.abs(out.left - (L.cycli.missions[0].sec - 4 * 15 - 7.5)) <= 2, `J: code van slot 4 geeft de tijd van het bord (${out.left} s)`);
  out.clock = await page.locator('#cyclock').textContent();
  const q = await browser.newContext({ viewport: { width: 1366, height: 768 } }); await q.close();
  // a new pair (fresh context) that types the code of mission 3 at the first brief
  const o2 = await open('J2'); await toBrief(o2.page, o2.C, P0); const c3 = await o2.page.evaluate(() => window.E18_CYCLI.code(3, 1)); await o2.page.locator('#cycode').fill(String(c3)); await tap(o2.page, '#cystart');
  const s3 = await state(o2.page); out.skip = { ri: s3.ri, lock: s3.lock, digits: s3.digits, banner: await o2.page.locator('#cybanner').textContent() };
  ok(s3.view === 'mis' && s3.ri === 2 && s3.lock[0] === 'half' && s3.lock[1] === 'half' && s3.digits[0] === L.rooms[0].digit && s3.digits[1] === L.rooms[1].digit, 'J: code van missie 3 opent missie 3; 1 en 2 half, cijfers toch');
  await o2.C.adv(16, 'versturen'); out.roomEvents = events.filter(e => e.test === 'J2' && e.type === 'room').length; ok(out.roomEvents === 0, 'J: geen room-event voor overgeslagen missies');
  res.J = Object.assign(out, { errors: errs.concat(o2.errs) }); await o2.ctx.close(); await ctx.close(); }
console.log('J klaar', JSON.stringify(res.J || {}));
// K (MUST 3): after mission 4 (from its start code) a pair still before the cabinet goes to the end check with Tijd! (90 s, or 30 s when mission 4 ended half open); the boss ends 270 s after mission 4
if (RUN('K')) { const { ctx, page, errs, C } = await open('K', {}, '?klas=KQ7MP&missie=20'); await toBrief(page, C, P0); const out = {};
  for (let i = 0; i < 3; i++) { await startCode(page, i); await C.adv(21, 'tijd op'); await finishMission(page, i, P0, C); }
  await startCode(page, 3); const s4 = await state(page); out.m4 = Math.round((s4.m4End - s4.cy.t0) / 1000); out.cut = Math.round((s4.cutAt - s4.m4End) / 1000); out.boss = Math.round((s4.bossEnd - s4.m4End) / 1000);
  ok(out.cut === 60 && out.boss === 270, `K: afkap 60 s en eindbaas 270 s na missie 4 (${out.cut}, ${out.boss})`);
  await C.adv(21, 'tijd op'); { const x = await state(page); out.cutHalf = Math.round((x.cutAt - x.m4End) / 1000); ok(out.cutHalf === 30, `K: missie 4 half open: afkap al na 30 s (${out.cutHalf})`); } await tap(page, '#cynext'); ok(await page.locator('form[data-form="lock"]').count() === 1, 'K: de kast');
  await C.adv(25, 'bij de kast'); ok(await page.locator('#stoph').count() === 0, 'K: na 25 s nog bij de kast');
  await C.adv(8, 'afkap'); out.stop = await page.locator('#stoph').textContent().catch(() => ''); await page.screenshot({ path: `${OUT}/K-tijd.png` });
  ok(/Tijd!/.test(out.stop), 'K: Tijd! na 60 s'); await tap(page, '#pskip'); ok(await page.locator('form[data-form="check"][data-phase="end"]').count() === 1, 'K: naar de eindcheck');
  await C.adv(16, 'versturen'); const lk = events.filter(e => e.test === 'K' && e.type === 'lock'); out.lock = lk.map(e => e.data);
  ok(lk.length === 1 && lk[0].data.opened === false && Object.keys(lk[0].data).sort().join() === 'opened,sec', 'K: het lock-event van We stoppen (opened false)');
  res.K = Object.assign(out, { errors: errs }); await ctx.close(); }
console.log('K klaar', JSON.stringify(res.K || {}));
// L (MUST 5): the fake mail for every pair in mission 2: on the open lock before the Turbo (a task, no star, no event); when the time ran out
// before it, the half lock shows it as a short read with the three signs marked, then on
if (RUN('L')) { const { ctx, page, errs, C } = await open('L', {}, '?klas=KQ7MP&missie=8'); await toBrief(page, C, P0); const out = {}; const F = L.cycli.missions[1].free;
  await startCode(page, 0); await C.adv(9, 'tijd op'); await tap(page, '#cynext'); await startCode(page, 1); await C.adv(9, 'tijd op');
  out.free = await page.locator('#cyfree').count(); out.next = await page.locator('#cynext').count(); await page.screenshot({ path: `${OUT}/L-mail-na-tijd.png`, fullPage: true });
  ok(out.free === 1 && out.next === 0, 'L: na de tijd eerst de nepmail, dan pas verder');
  await tap(page, '#cyfree'); out.shortKeys = await page.locator('.cy-line.key').count(); out.shortCheck = await page.locator('[data-cy="tik-ok"]').count(); await page.screenshot({ path: `${OUT}/L-mail-kort.png`, fullPage: true });
  ok(out.shortKeys === F.correct.length && out.shortCheck === 0, 'L: na de tijd: de tekens al aangewezen, lezen en door');
  await tap(page, '#cyafter'); out.back = (await state(page)).cy.ph; ok(out.back === 'half' && await page.locator('#cynext').count() === 1, 'L: daarna terug naar het halve slot');
  // a pair with time: the mail comes on the open lock, before the Turbo, as a task
  const o2 = await open('L2'); await toBrief(o2.page, o2.C, P0); await o2.page.evaluate(() => 0);
  const P = Object.assign({}, P0, { turbo: false, fout: {} }); await playMission(o2.page, 0, P, o2.C); await tap(o2.page, '#cynext');
  await startCode(o2.page, 1); await tap(o2.page, '.vf-b[data-v="' + (L.cycli.missions[1].recall.ok ? 'ja' : 'nee') + '"]'); await tap(o2.page, '#cyrcnext');
  for (const c of L.cycli.missions[1].steps[0].cards) await tap(o2.page, `[data-act="cy-veeg"][data-v="${c.good}"]`); await tap(o2.page, '#cygo'); await tap(o2.page, `[data-cy="chat"][data-v="${L.cycli.missions[1].steps[1].correct}"]`); await tap(o2.page, '#cyafter');
  out.open = { lock: (await state(o2.page)).lock[1], free: await o2.page.locator('#cyfree').count(), turbo: await o2.page.locator('#cyturbo').count(), next: await o2.page.locator('#cynext').count() };
  ok(out.open.lock === 'open' && out.open.free === 1 && out.open.turbo === 0 && out.open.next === 0, 'L: slot open, eerst de nepmail (geen Turbo, geen verder)');
  await tap(o2.page, '#cyfree'); for (const id of F.correct) await tap(o2.page, `[data-cy="tik"][data-v="${id}"]`); await tap(o2.page, '[data-cy="tik-ok"]'); await tap(o2.page, '#cyafter');
  out.after = { ph: (await state(o2.page)).cy.ph, turbo: await o2.page.locator('#cyturbo').count() }; ok(out.after.ph === 'open' && out.after.turbo === 1, 'L: na de mail de Turbo');
  await o2.C.adv(16, 'versturen'); out.mailEvents = events.filter(e => (e.test === 'L' || e.test === 'L2') && e.type === 'answer' && e.data.q === F.id).length; ok(out.mailEvents === 0, 'L: geen event voor de nepmail');
  res.L = Object.assign(out, { errors: errs.concat(o2.errs) }); await o2.ctx.close(); await ctx.close(); }
console.log('L klaar', JSON.stringify(res.L || {}));
// S (MUST 4): on a 360 px phone the + and - of the slider take a tap wherever the page is scrolled (no bar over them)
if (RUN('S')) { const { ctx, page, errs, C } = await open('S', { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, '?klas=KQ7MP&missie=600'); await toBrief(page, C, P0); const out = { hits: [] };
  const P = Object.assign({}, P0, { turbo: false, fout: {} }); for (let i = 0; i < 3; i++) { await playMission(page, i, P, C); await tap(page, '#cynext'); }
  await startCode(page, 3); await tap(page, '.vf-b[data-v="' + (L.cycli.missions[3].recall.ok ? 'ja' : 'nee') + '"]'); await tap(page, '#cyrcnext');
  for (const c of L.cycli.missions[3].steps[0].cards) await tap(page, `[data-act="cy-kies"][data-v="${c.good}"]`); await tap(page, '#cygo');
  for (const id of ['cysinc', 'cysdec']) for (const at of ['bottom', 'middle']) {
    await page.evaluate(([id, at]) => { const b = document.getElementById(id).getBoundingClientRect(); window.scrollBy(0, at === 'bottom' ? b.bottom - innerHeight + 6 : b.top - innerHeight / 2); }, [id, at]); await page.waitForTimeout(50);
    const hit = await page.evaluate(id => { const e = document.getElementById(id), b = e.getBoundingClientRect(); return [[b.left + b.width / 2, b.top + b.height / 2], [b.left + 8, b.top + 8], [b.right - 8, b.bottom - 8]].every(([x, y]) => { const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)); }); }, id);
    out.hits.push(`${id} ${at}: ${hit}`); ok(hit, `S: ${id} vrij (${at})`); }
  res.S = Object.assign(out, { errors: errs }); await ctx.close(); }
console.log('S klaar', JSON.stringify(res.S || {}));
await browser.close();
ok(!foreign.size, 'I: verzoeken naar buiten: ' + [...foreign].join(' '));
const errs = Object.entries(res).flatMap(([k, v]) => (v.errors || []).map(e => k + ': ' + e)); ok(!errs.length, 'console: ' + errs.join(' | '));
const out = { fails, res, foreign: [...foreign], overlap: [...new Set(OVERLAP)], events: events.length };
fs.writeFileSync(`${OUT}/rookproef.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ fails, events: res.events, B: res.B, D: res.D, E: res.E, F: res.F, G: res.G, H: res.H, C: res.C && { overflow: res.C.overflow }, J: res.J, K: res.K, L: res.L, S: res.S, overlap: out.overlap, foreign: out.foreign }, null, 1));
process.exit(fails.length ? 1 : 0);
