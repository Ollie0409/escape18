// Rookproef van de vier missies van "Gok, kijk, doe" (Route 18 cyclusversie, concept) op de echte pagina route-18-cycli/:
// A Chromebook met de muis, alle vier missies, events per opdracht in de vorm van hun puzzeltype; B toetsenbord; C telefoon 360x740 (aanraken,
// geen zijwaarts scrollen in elke fase); D tijd op (half open slot, cijfer toch); E herladen midden in een missie (zelfde fase, zelfde klok);
// F minder beweging (0 animaties); G Terugkijken (Escape, ster weg, hint in het event); H axe-core (toegankelijkheid) op vier schermen;
// I alleen eigen bestanden (alles naar buiten wordt geblokkeerd en geteld). Nepklok van Playwright: geen echte wachttijd.
//   python3 -m http.server 8766 --bind 127.0.0.1 (vanuit de root van de repo), dan: node tools/structuur-proef/test/run-missies.mjs <map>
import fs from 'node:fs';
import { PERSONAS, makeClock, playMission, playCheck, state, tap, OVERLAP } from './speler.mjs';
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
  await page.focus('#cystart'); await page.keyboard.press('Enter'); ok((await state(page)).view === 'mis', 'B: Enter start de missie');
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
if (RUN('D')) { const { ctx, page, errs, C } = await open('D', {}, '?klas=KQ7MP&missie=8'); await toBrief(page, C, P0); await tap(page, '#cystart'); await tap(page, '[data-act="cy-veeg"][data-v="ja"]');
  await C.adv(9, 'tijd op'); const s = await state(page); await page.screenshot({ path: `${OUT}/D-tijd-op.png`, fullPage: true });
  ok(s.cy.ph === 'half' && s.lock[0] === 'half' && s.digits[0] === '4', 'D: tijd op geeft half slot en het cijfer');
  await tap(page, '#cynext'); ok((await state(page)).view === 'brief' && (await state(page)).ri === 1, 'D: daarna kijk naar het bord, zaak 2');
  res.D = { ph: s.cy.ph, lock: s.lock[0], digit: s.digits[0], roomEvents: events.filter(e => e.test === 'D' && e.type === 'room').length, errors: errs }; await ctx.close(); }

console.log('D klaar');
// E: reload in the middle of mission 2: the resume card, then the same task, card and clock
if (RUN('E')) { const { ctx, page, errs, C } = await open('E'); await toBrief(page, C, P0); await playMission(page, 0, P0, C); await tap(page, '#cynext');
  await tap(page, '#cystart'); await tap(page, '.vf-b[data-v="ja"]'); await tap(page, '#cyrcnext'); await tap(page, '[data-act="cy-veeg"][data-v="niet"]'); await tap(page, '[data-act="cy-veeg"][data-v="wel"]'); await C.adv(20, 'spelen');
  const before = await state(page); await page.reload(); await page.evaluate(() => document.fonts.ready);
  const card = await page.locator('#resume').count(); await page.screenshot({ path: `${OUT}/E-herladen.png`, fullPage: true }); await tap(page, '#resumego'); const after = await state(page);
  ok(card === 1, 'E: kaart Verder waar je was'); ok(after.view === 'mis' && after.ri === 1 && after.cy.st['m2-kaartjes'].i === before.cy.st['m2-kaartjes'].i && after.cy.endAt === before.cy.endAt, 'E: zelfde missie, kaart en klok na herladen');
  res.E = { before: { ri: before.ri, card: before.cy.st['m2-kaartjes'].i, endAt: before.cy.endAt }, after: { view: after.view, ri: after.ri, card: after.cy.st['m2-kaartjes'].i, endAt: after.cy.endAt }, errors: errs }; await ctx.close(); }

console.log('E klaar');
// F: reduced motion: no running animation after an answer and after the open lock
if (RUN('F')) { const { ctx, page, errs, C } = await open('F', { reducedMotion: 'reduce' }); await toBrief(page, C, P0); await tap(page, '#cystart'); await tap(page, '[data-act="cy-veeg"][data-v="ja"]');
  const a1 = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
  res.F = { animationsAfterAnswer: a1, errors: errs }; ok(a1 === 0, `F: ${a1} animaties met minder beweging`); await ctx.close(); }

console.log('F klaar');
// G: Terugkijken: the dialog, Escape, the star of that task gone, hint: true in its event
if (RUN('G')) { const { ctx, page, errs, C } = await open('G'); await toBrief(page, C, P0); await tap(page, '#cystart'); await tap(page, '#cypeek'); await page.screenshot({ path: `${OUT}/G-terugkijken.png`, fullPage: false });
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
  await toBrief(page, C, P0); await axe('kijk-naar-het-bord'); await tap(page, '#cystart'); await axe('veegkaart');
  for (const c of L.cycli.missions[0].steps[0].cards) await tap(page, `[data-act="cy-veeg"][data-v="${c.good}"]`); await tap(page, '#cygo'); await axe('tijdlijn');
  for (const [id] of L.cycli.missions[0].steps[1].rows) { await tap(page, `#cylc-${id}`); await tap(page, `#cyls-${L.cycli.missions[0].steps[1].correct[id]}`); } await tap(page, '[data-cy="line-ok"]'); await axe('slot-open');
  res.H = Object.assign(out, { errors: errs }); const serious = Object.values(out).flat().filter(v => v.impact === 'serious' || v.impact === 'critical'); ok(!serious.length, 'H: axe ernstig: ' + serious.map(v => v.id).join(' ')); await ctx.close(); }

await browser.close();
ok(!foreign.size, 'I: verzoeken naar buiten: ' + [...foreign].join(' '));
const errs = Object.entries(res).flatMap(([k, v]) => (v.errors || []).map(e => k + ': ' + e)); ok(!errs.length, 'console: ' + errs.join(' | '));
const out = { fails, res, foreign: [...foreign], overlap: [...new Set(OVERLAP)], events: events.length };
fs.writeFileSync(`${OUT}/rookproef.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ fails, events: res.events, B: res.B, D: res.D, E: res.E, F: res.F, G: res.G, H: res.H, C: res.C && { overflow: res.C.overflow }, overlap: out.overlap, foreign: out.foreign }, null, 1));
process.exit(fails.length ? 1 : 0);
