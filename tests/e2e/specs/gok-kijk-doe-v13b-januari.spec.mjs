// The repairs of the January lessons (pilotafwijking 16, 18, 19, 21, 22 and 23, 24 and 25 Dec 2026) in version 1.3b of "Gok, kijk, doe" (route-18-cycli/): a next class
// gets its own class code, the class code is on the start check and the end check, a double tap on a new screen fills in nothing, a teacher screen of an
// earlier class asks "same class or new class", the sort puzzle in Safari, two sources. Version 1.0 (route-18-cycli-v10/): gok-kijk-doe-herstel.spec.mjs.
// To see a repair fail on the old page of 1.3b: E18_OUD=706d9294 npx playwright test gok-kijk-doe-v13b-januari (serves route-18-cycli/index.html of that commit).
import { test, expect, SITE, teacherStart, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import { newBackend } from '../lib/backend-mock.mjs';
import { playMission, finishMission, playCheck, startLes, startCode, bossItem, state, PERSONAS } from '../../../tools/structuur-proef/test/speler.mjs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const S = 'route-18-cycli', OLD = '706d9294', TS = 'e18-tstate-route-18', MIN = 60000, H = 60 * MIN;
const git = c => { try { return execFileSync('git', ['-C', REPO, 'show', `${c}:${S}/index.html`], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const isPage = u => u.pathname.endsWith(`/${S}/`);
if (process.env.E18_OUD) test.beforeEach(async ({ context }) => { const html = git(process.env.E18_OUD); await context.route(isPage, r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); });
const C = { now: () => 0, adv: async () => {}, until: async () => {} }; // the player without a time model
const P = { goed: { ...PERSONAS.sterk, peek: [], fout: {}, check: { start: 4, end: 4 } }, fout: PERSONAS.sterk, zwak: { ...PERSONAS.zwak, lees: 'gewoon' } };
const reopen = async (page, hash = '#docent') => { await page.goto('about:blank'); await page.goto(SITE() + S + '/' + hash); };
const ago = (page, min) => page.evaluate(([k, m]) => { const x = JSON.parse(localStorage.getItem(k)); x.at -= m * 60000; localStorage.setItem(k, JSON.stringify(x)); }, [TS, min]);
const inFirstScreen = async loc => { const b = await loc.boundingBox(), vh = loc.page().viewportSize().height; expect(b.y).toBeGreaterThanOrEqual(0); expect(b.y + b.height).toBeLessThanOrEqual(vh); };
const start = async page => { await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click(); return (await page.locator('#tcode').textContent()).trim(); };
const starts = (mock, code) => mock.backend.events().filter(e => e.type === 'teacher_start' && e.cls === code);
test.describe.configure({ timeout: 300000 });

// A pair from the start screen to the eindbaas (the class round after it waits for the board's clock). opts.stop: 'check' stays at the end check.
async function speel(p, L, who, opts = {}) {
  const Q = P[who]; await startLes(p, Q); await playCheck(p, L, Q.check.start, Q, C, 'start');
  for (let i = 0; i < 4; i++) { if (opts.stop === i) return; await playMission(p, i, Q, C); await finishMission(p, i, Q, C); }
  const code = L.kast.order.map(id => L.rooms.find(R => R.id === id).digit).join('');
  for (let w = who === 'zwak' ? 1 : 0; w >= 0; w--) { const c = w ? code.split('').map(d => (+d + 1) % 10).join('') : code; for (let i = 0; i < 4; i++) await p.locator('#d' + i).fill(c[i]); await p.locator('form[data-form="lock"] button[type="submit"]').click(); }
  await p.locator('#opennext').click(); await expect(p.locator('form[data-form="check"]')).toBeVisible(); if (opts.stop === 'check') return;
  await playCheck(p, L, Q.check.end, Q, C, 'eind'); await expect(p.locator('[data-boss]')).toBeVisible();
}

// ---------- 1. the next class ----------
test('@cross a second class on the same computer: the button is in the first screen, also when nobody taps anything else; a new code for the laptops and the board; no event of class 2 under the code of class 1', async ({ page, context, mock }) => {
  const one = await teacherStart(page, S), pair = async link => { const p = await context.newPage(); await p.goto(link); const L = await lessonData(p); await speel(p, L, 'goed', { stop: 1 }); await waitQueueEmpty(p); await p.close(); };
  await pair(one.link); const b = page.locator('[data-act="t-new"]');
  for (const vp of [{ width: 1280, height: 720 }, { width: 360, height: 740 }, { width: 1366, height: 768 }]) { await page.setViewportSize(vp); await page.evaluate(() => window.scrollTo(0, 0)); await expect(b).toHaveCount(1); await expect(b).toHaveText('Nieuwe klascode (nieuwe klas)'); await inFirstScreen(b); }
  await expect(page.locator('#tnext')).toContainText('anders tellen twee klassen als één');
  await b.click(); await expect(page.locator('#tcode, #tnext')).toHaveCount(0); await inFirstScreen(page.locator('[data-act="t-share"][data-v="ja"]')); await expect(page.locator('#cybordlink')).toBeDisabled();
  const two = await start(page); expect(two).not.toBe(one.code);
  await expect(page.locator('#cybordlink')).toHaveAttribute('href', new RegExp('klas=' + two)); await expect(page.locator('#cycodes')).toContainText(two);
  const bord = await context.newPage(); await bord.goto(SITE() + S + '/' + await page.locator('#cybordlink').getAttribute('href')); await expect(bord.locator('#klasin')).toHaveValue(two); await bord.close();
  await pair(one.link.replace(one.code, two));
  const ev = mock.backend.events().filter(e => e.type === 'check'); expect(ev.map(e => e.cls)).toEqual([one.code, two]); expect(new Set(ev.map(e => e.session)).size).toBe(2);
});

test('@cross the teacher screen asks when it opens, or comes back into view, with a finished class; no code, board or start code before the answer', async ({ page }) => {
  const t = await teacherStart(page, S), ask = page.locator('#task');
  await ago(page, 40); await reopen(page); await expect(page.locator('#tcode')).toHaveText(t.code); await expect(ask).toHaveCount(0); // still the same lesson
  await ago(page, 10); await reopen(page); await expect(ask).toContainText('Dezelfde klas of een nieuwe klas?'); await expect(ask).toContainText(t.code);
  await expect(page.locator('#tcode, #cybord, #cycodes')).toHaveCount(0); expect(await page.$$eval('a[href*="klas="]', e => e.length)).toBe(0); await inFirstScreen(page.locator('#tasknew'));
  await page.locator('#tasksame').click(); await expect(page.locator('#tcode')).toHaveText(t.code); await reopen(page); await expect(ask).toHaveCount(0); // the answer holds
  const show = () => page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
  await show(); await expect(ask).toHaveCount(0); await ago(page, 46); await show(); await expect(ask).toBeVisible();
  await page.locator('#tasksame').click(); await page.locator('#tstop').click(); await reopen(page); await expect(ask).toBeVisible(); // the class result was shown: the lesson is over
  await page.locator('#tasknew').click(); await expect(page.locator('#shareq')).toBeVisible(); expect(await start(page)).not.toBe(t.code);
});

// ---------- 2. a teacher screen that stays open ----------
test('@cross the code made the day before, the same open screen the next day: it asks by itself, and "same class" sends the same start again', async ({ page, mock }) => {
  await page.clock.install({ time: new Date('2027-03-08T16:00:00+01:00') }); const t = await teacherStart(page, S); await page.clock.runFor(500);
  await page.clock.fastForward(3 * H); await page.clock.runFor(1500); await expect(page.locator('#task'), 'the same day, in view: no question in a lesson').toHaveCount(0);
  await page.clock.fastForward(14 * H); await page.clock.runFor(1500); // 9 March 09:00, no visibilitychange
  await expect(page.locator('#task')).toContainText(t.code); await expect(page.locator('#tcode, #cycodes')).toHaveCount(0);
  await page.locator('#tasksame').click(); await expect(page.locator('#tcode')).toHaveText(t.code); await expect.poll(() => starts(mock, t.code).length).toBe(2);
  const [a, b] = starts(mock, t.code); expect(b.data).toEqual(a.data); expect([b.session, b.version, b.product]).toEqual([a.session, a.version, a.product]); expect(b.eid).not.toBe(a.eid);
  await page.clock.fastForward(50 * MIN); await page.clock.runFor(1500); await expect(page.locator('#task')).toHaveCount(0); expect(starts(mock, t.code)).toHaveLength(2); // the lesson itself
});

// ---------- 3. the class code on the pupil screen ----------
test('@cross the class code is on the start check, on Kijk naar het bord and on the end check; not at the eindbaas; whole and without sideways scroll at 360 px', async ({ page, context }) => {
  const t = await teacherStart(page, S), p = await context.newPage(), tag = p.locator('.cy-klastag'); await p.goto(t.link); const L = await lessonData(p), Q = P.goed;
  const whole = async () => { for (const width of [360, 1366]) { await p.setViewportSize({ width, height: 768 }); const m = await p.evaluate(() => { const k = document.querySelector('.cy-klastag').getBoundingClientRect(), h = document.querySelector('.cy-klastag').closest('header').getBoundingClientRect(); return { in: k.left >= h.left && k.right <= h.right + 1 && k.bottom <= innerHeight, side: document.documentElement.scrollWidth - document.documentElement.clientWidth }; }); expect(m, String(width)).toEqual({ in: true, side: 0 }); } };
  await startLes(p, Q); await expect(tag).toHaveText('Klascode ' + t.code); await whole(); await playCheck(p, L, 4, Q, C, 'start'); await expect(p.locator('#cyklasv')).toHaveText(t.code);
  for (let i = 0; i < 4; i++) { await playMission(p, i, Q, C); await finishMission(p, i, Q, C); }
  const code = L.kast.order.map(id => L.rooms.find(R => R.id === id).digit).join(''); for (let i = 0; i < 4; i++) await p.locator('#d' + i).fill(code[i]); await p.locator('form[data-form="lock"] button[type="submit"]').click(); await expect(tag).toHaveCount(0);
  await p.locator('#opennext').click(); await expect(tag).toHaveText('Klascode ' + t.code); await whole(); await playCheck(p, L, 4, Q, C, 'eind'); await expect(p.locator('[data-boss]')).toBeVisible(); await expect(tag).toHaveCount(0);
});

test('an empty code box is refused, as before; the help for a wrong class code is right for this version', async ({ page, context }) => {
  await teacherStart(page, S); const typo = page.locator('#tprob [data-pb="typo"]'), join = page.locator('#tprob [data-pb="join"]');
  await expect(typo).toContainText('De laptop merkt een typefout meestal zelf'); await expect(typo).toContainText('Verkeerd? Pas de klascode aan'); await expect(typo).not.toContainText('de les werkt gewoon');
  await expect(join).toContainText('Zonder klascode werken de startcodes niet'); await expect(join).not.toContainText('laten het vak leeg');
  const p = await context.newPage(); await p.goto(SITE() + S + '/'); await p.locator('[data-lees="gewoon"]').click(); await expect(p.locator('#klaserr')).toBeVisible(); await expect(p.locator('form[data-form="check"]')).toHaveCount(0);
  const L = await lessonData(p); expect(L.sources.skFeb.url).toBe('https://www.studiekeuze123.nl/studiekeuzegids/stoppen-met-je-studie'); expect(L.sources.skMboHbo.url).toBe('https://www.studiekeuze123.nl/studiekeuzegids/leerroutes-mbo-hbo-wo');
  expect(JSON.stringify(L)).not.toContain('Voor instroom in februari is er geen landelijke datum'); expect(JSON.stringify(L.kast)).toContain('Uiterlijk 15 januari, 1 april of 1 mei: aanmelden');
});

// ---------- 4. the double tap (with the rest of a class: 400 ms) ----------
const REST = () => Object.defineProperty(window, 'E18_REST_MS', { configurable: true, get: () => undefined, set: () => {} });
test('@cross a double click on Kort or Gewoon, on Klaar and on Start missie answers nothing on the screen that comes', async ({ page, context, mock }) => {
  const t = await teacherStart(page, S), rest = p => p.waitForTimeout(450);
  for (const vp of [{ width: 1366, height: 768 }, { width: 360, height: 740 }]) for (const lees of ['kort', 'gewoon']) {
    const p = await context.newPage(); await p.addInitScript(REST); await p.setViewportSize(vp); await p.goto(SITE() + S + '/?log=0'); await p.locator('#klas').fill(t.code); // log=0: this page closes at once, nothing to send
    await p.locator(`[data-lees="${lees}"]`).dblclick({ delay: 30 }); await expect(p.locator('form[data-form="check"]')).toBeVisible(); expect(await p.locator('form[data-form="check"] input:checked').count(), `${vp.width} ${lees}`).toBe(0); await p.close();
  }
  const p = await context.newPage(); await p.addInitScript(REST); await p.goto(t.link); const L = await lessonData(p), M = L.cycli.missions[0].steps, st = async id => (await state(p)).cy.st[id];
  const tap2 = async sel => { await p.locator(sel).click(); return p.evaluate(() => { const e = [...document.querySelectorAll('#app button:not([disabled]), #app label.opt, #app input[type="radio"]')]; e.forEach(x => x.click()); return e.length; }); }; // tap, and at once on every choice of the new screen
  expect(await tap2('[data-lees="gewoon"]')).toBeGreaterThan(15); await expect(p.locator('form[data-form="check"] input:checked')).toHaveCount(0); await rest(p);
  await playCheck(p, L, 4, P.goed, C, 'start'); await expect(p.locator('#cycode')).toBeVisible(); await rest(p);
  await p.locator('#cycode').fill(String(await p.evaluate(() => window.E18_CYCLI.code(1, 0)))); expect(await tap2('#cystart')).toBeGreaterThan(1); const s = await st(M[0].id); expect(s.i).toBe(0); expect(s.first).toEqual({}); expect((await state(p)).cy.peek).toBe(false);
  await rest(p); expect(M[0].kind).toBe('veeg'); // single taps on the cards, one after another: the next card is no new screen (afwijking 19)
  for (let i = 0; i < M[0].cards.length; i++) { const good = await p.evaluate(m => { const c = window.E18_CYCLI.state().cy.st[m.id]; return m.cards.find(x => x.id === c.queue[c.i]).good; }, M[0]); await p.locator(`[data-act="cy-veeg"][data-v="${good}"]`).click(); }
  expect((await st(M[0].id)).done).toBe(true); expect(Object.values((await st(M[0].id)).first).every(Boolean)).toBe(true);
  await waitQueueEmpty(p); expect(mock.backend.events().filter(e => e.cls === t.code && e.type === 'answer')).toHaveLength(1);
});

// ---------- 5. the sort puzzle of the eindbaas in Safari, with a finger ----------
test.describe('touch', () => {
  test.use({ hasTouch: true });
  for (const [name, vp] of [['iPad landscape', { width: 1180, height: 820 }], ['iPad portrait', { width: 820, height: 1180 }], ['laptop', { width: 1366, height: 768 }]]) test(`@cross ${name}: the sort puzzles of the eindbaas keep the text and the buttons of a row together and work with a finger`, async ({ context }) => {
    const p = await context.newPage(); await p.setViewportSize(vp); await p.goto(SITE() + S + '/?speeltest=1&klas=KQ7MP'); const L = await lessonData(p), sorts = L.boss.items.filter(i => i.type === 'sort'), seen = []; expect(sorts).toHaveLength(3);
    await speel(p, L, 'goed'); await p.locator('#bossgo').click(); const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
    for (let i = 0; i < 60 && seen.length < sorts.length; i++) {
      const kind = await p.evaluate(() => (document.querySelector('[data-boss]') || { dataset: {} }).dataset.boss || 'none'); if (['end', 'skip', 'none'].includes(kind)) break;
      if (kind === 'mail-review') { await p.locator('#bossmailnext').click(); continue; } if (kind === 'mail') { for (const x of L.boss.mail.parts.filter(x => x[3])) await p.locator(`[data-act="boss-part"][data-v="${x[0]}"]`).click(); continue; }
      const q = norm(await p.locator('#bq').textContent()), it = L.boss.items.find(x => norm(x.text || x.prompt) === q);
      if (it.type !== 'sort') { await bossItem(p, it, false); continue; }
      const m = await p.evaluate(() => { const g = document.querySelector('.v12-sort'), line = g.classList.contains('v12-rows') && innerWidth >= 861; return { side: document.documentElement.scrollWidth - document.documentElement.clientWidth, bad: [...g.querySelectorAll('.v12-item')].flatMap((e, n) => { const f = e.getBoundingClientRect(), l = e.querySelector('legend').getBoundingClientRect(), o = [...e.querySelectorAll('.opt')].map(x => x.getBoundingClientRect()), out = [];
        if (o.some(b => b.left < f.left || b.right > f.right + 1 || b.top < f.top || b.bottom > f.bottom + 1)) out.push(`${n}: a button outside the row`); if (l.top < f.top - 1 || l.bottom > f.bottom + 1) out.push(`${n}: the text outside the row`);
        if (o.some(b => b.left < l.right - 1 && l.left < b.right - 1 && b.top < l.bottom - 1 && l.top < b.bottom - 1)) out.push(`${n}: text and button overlap`); if (line && o.some(b => b.left < l.right - 1)) out.push(`${n}: a button not beside the text`);
        if (o.some(b => b.width < 80 || b.height < 44 || b.height > 76)) out.push(`${n}: a squeezed button ${o.map(b => Math.round(b.width) + 'x' + Math.round(b.height))}`); return out; }) }; });
      expect(m, it.id).toEqual({ side: 0, bad: [] });
      for (const [id] of it.rows) await p.locator(`label.opt:has(input[data-bsort="${id}"][value="${it.correct[id]}"])`).tap(); for (const [id] of it.rows) await expect(p.locator(`input[data-bsort="${id}"][value="${it.correct[id]}"]`)).toBeChecked();
      await p.locator('#bossok').tap(); seen.push(it.id);
    }
    expect(seen.length, 'sort puzzles seen in this queue').toBeGreaterThan(0); test.info().annotations.push({ type: 'result', description: seen.join(' ') });
  });
});

// ---------- 6. what is measured ----------
const SEED = n => { try { sessionStorage.setItem('e18-ord', 'vast' + n); } catch (e) { /* about:blank */ } let x = 1000 + n; crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; a[i] = x >>> 16; } return a; }; };
const strip = e => ({ type: e.type, product: e.product, session: e.type === 'teacher_start' ? typeof e.session : e.session, data: Object.fromEntries(Object.entries(e.data).map(([k, v]) => [k, k === 'sec' ? typeof v : v])) });
test('the same play sends the same events from 1.3b before and after these repairs', async ({ page, context, mock }) => {
  test.setTimeout(1200000); // six plays of four missions each
  const html = git(OLD); test.skip(!html, 'no git history here'); let old = true; const out = {}, versions = new Set();
  await context.route(isPage, r => old ? r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }) : r.fallback());
  for (const which of ['old', 'new']) {
    old = which === 'old'; out[which] = []; mock.backend = newBackend();
    for (const [i, who] of ['goed', 'fout', 'zwak'].entries()) {
      const t = await teacherStart(page, S), p = await context.newPage(); await p.addInitScript(SEED, i); await p.goto(t.link + '&letter=b'); /* a letter from the link, so no chance is used for it and the session and the form of the check stay those of the old page */ versions.add(await p.evaluate(() => window.E18_BUILD.version));
      await speel(p, await lessonData(p), who); await waitQueueEmpty(p); await p.close();
      out[which].push(mock.backend.events().filter(e => e.cls === t.code && e.type !== 'reuse').map(strip)); await page.locator('[data-act="t-new"]').first().click();
    }
  }
  expect(versions.size).toBe(2); expect(out.old.every(x => x.length > 12)).toBe(true);
  // since the grade of 26 Dec 2026 mission 4 asks four of the six questions at the counter: the same event with two answers less; all the rest is equal
  const balie = out.old.flat().filter(e => e.data.q === 'm4-balie'); expect(balie.length).toBeGreaterThan(0); for (const e of balie) { expect(e.data.choice).toHaveLength(6); e.data.choice = e.data.choice.filter(x => !/^i[35]-/.test(x)); }
  expect(out.new).toEqual(out.old);
  test.info().annotations.push({ type: 'result', description: `${out.new.map(x => x.length).join(' + ')} events, before and after equal` });
});
