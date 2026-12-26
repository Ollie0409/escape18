// The repairs of the January lessons (pilotafwijking 16 to 23, 24 and 25 Dec 2026) in Route 18 v1.3: a next class gets its own class code, the class code is on
// the pupil screen, a double tap fills in nothing, a teacher screen that stays open asks "same class or new class", the sort puzzle in Safari, two sources.
// v1.2 itself (route-18/) and Verzekerd: docentscherm-herstel.spec.mjs and docentscherm-dag.spec.mjs.
// To see a repair fail on the old page of v1.3: E18_OUD=c7fbb7d7 npx playwright test route18-v13-januari (serves route-18-v13/index.html of that commit).
import { test, expect, SITE, teacherStart, lessonData, playLesson, answerQ, waitQueueEmpty } from '../lib/fixtures.mjs';
import { newBackend } from '../lib/backend-mock.mjs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const OLD = 'c7fbb7d7'; // v1.3 of the fifth round, then still on route-18/ (branch claude/v13-januari)
const git = (c, f) => { try { return execFileSync('git', ['-C', REPO, 'show', `${c}:${f}`], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const isPage = u => u.pathname.endsWith('/route-18-v13/');
if (process.env.E18_OUD) test.beforeEach(async ({ context }) => { const html = git(process.env.E18_OUD, 'route-18/index.html'); await context.route(isPage, r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); });

const MIN = 60000, H = 60 * MIN, S = 'route-18-v13';
const starts = (mock, code) => mock.backend.events().filter(e => e.type === 'teacher_start' && e.cls === code);
const codeOf = page => page.locator('#tcode').textContent().then(x => x.trim());
const later = async (page, ms) => { await page.clock.fastForward(ms); await page.clock.runFor(600); };
const start = async (page, time, o) => { await page.clock.install({ time: new Date(time) }); const t = await teacherStart(page, S, o); await page.clock.runFor(500); return t; };
const reopen = async (page, hash = '#docent') => { await page.goto('about:blank'); await page.goto(SITE() + S + '/' + hash); };
const inFirstScreen = async loc => { const b = await loc.boundingBox(), vh = loc.page().viewportSize().height; expect(b.y).toBeGreaterThanOrEqual(0); expect(b.y + b.height).toBeLessThanOrEqual(vh); };
const berg = page => page.evaluate(() => { const x = JSON.parse(localStorage.getItem('e18-tstate-route-18-v13') || '{}'); return x.d && x.d.berg ? JSON.parse(x.d.berg) : null; });
test.describe.configure({ timeout: 300000 });

// ---------- 1. the next class ----------
test('@cross a second class on the same computer: after Stop the button is in the first screen, the new class gets its own code, a whole Papierberg and a fresh timer; no event of class 2 under the code of class 1', async ({ page, context, mock }) => {
  const one = await teacherStart(page, S), play = async (link, o) => { const p = await context.newPage(); await p.goto(link); expect((await playLesson(p, await lessonData(p), o || {})).at(-1)).toBe('win'); await waitQueueEmpty(p); await p.close(); };
  await play(one.link);
  await page.locator('#tproj').click(); await page.locator('[data-v13m="berg"]').click(); // class 1 hits the mountain
  for (let i = 0; i < 3; i++) await page.locator('[data-v13b="s0"][data-d="1"]').click();
  expect((await berg(page)).s[0]).toBe(3);
  await page.locator('[data-v13m="timer"]').click(); await page.locator('#tstop').click();
  await expect(page.locator('#pnext')).toContainText('Volgende klas?'); await inFirstScreen(page.locator('#pnext')); // also at 768 px high, where v1.3 hides its own note line
  await page.locator('#pback').click();
  for (const vp of [{ width: 1366, height: 768 }, { width: 1280, height: 720 }]) {
    await page.setViewportSize(vp); await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator('[data-act="t-new"]')).toHaveCount(1); await inFirstScreen(page.locator('[data-act="t-new"]'));
  }
  await expect(page.locator('#tnext')).toContainText('anders tellen twee klassen als één'); await expect(page.locator('#tstoph')).not.toContainText('Typ ze in');
  await page.locator('[data-act="t-new"]').click(); await expect(page.locator('#tcode')).toHaveCount(0);
  await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click();
  const two = await codeOf(page); expect(two).not.toBe(one.code);
  await expect(page.locator('#tclock')).toHaveText('20:00');
  await page.locator('#tproj').click(); await expect(page.locator('#pcode')).toHaveText(two); expect(await berg(page)).toBeNull(); // the next class starts with a whole mountain
  await play(one.link.replace(one.code, two));
  const ev = mock.backend.events().filter(e => e.type === 'end'); expect(ev.map(e => e.cls)).toEqual([one.code, two]);
});

test('@cross opening the teacher screen or the board with a finished class asks first; both answers work', async ({ page }) => {
  const t = await teacherStart(page, S);
  await page.locator('#trun').click(); await reopen(page); await expect(page.locator('#tcode')).toHaveText(t.code); await expect(page.locator('#task')).toHaveCount(0); // a running class: no question
  await page.locator('#tstop').click(); await reopen(page);
  await expect(page.locator('#task')).toContainText('Dezelfde klas of een nieuwe klas?'); await expect(page.locator('#task')).toContainText(t.code);
  await expect(page.locator('#tcode, #tstop')).toHaveCount(0); await inFirstScreen(page.locator('#tasknew'));
  await page.locator('#tasksame').click(); await expect(page.locator('#tcode')).toHaveText(t.code);
  await reopen(page, '#bord'); await expect(page.locator('#task')).toBeVisible(); await expect(page.locator('#pcode, #v13btabs')).toHaveCount(0);
  await page.locator('#tasknew').click(); await expect(page.locator('#shareq')).toBeVisible();
  await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click(); expect(await codeOf(page)).not.toBe(t.code);
});

// ---------- 2. a teacher screen that stays open ----------
test('@cross Start the day before, the same open screen the next day: it asks, and "same class" sends the same start again', async ({ page, mock }) => {
  const t = await start(page, '2027-03-08T16:00:00+01:00');
  await later(page, 17 * H);
  await expect(page.locator('#task')).toContainText('op 8 maart 2027 begon'); await expect(page.locator('#task')).toContainText(t.code); await expect(page.locator('#tcode, #trun')).toHaveCount(0);
  await page.locator('#tasksame').click(); await expect(page.locator('#tcode')).toHaveText(t.code);
  await expect.poll(() => starts(mock, t.code).length).toBe(2);
  const [a, b] = starts(mock, t.code); expect(b.data).toEqual(a.data); expect([b.session, b.version, b.product]).toEqual([a.session, a.version, a.product]); expect(b.eid).not.toBe(a.eid);
  await later(page, 6 * MIN); await page.locator('#trun').click(); await later(page, 20 * MIN + 1000); await page.locator('#tstop').click(); await later(page, 15 * MIN); // the lesson itself: no question, no third start
  await expect(page.locator('#task')).toHaveCount(0); expect(starts(mock, t.code)).toHaveLength(2);
});

test('the board stays open between two classes: nothing within the lesson (the class intro, the timer, the Papierberg, Doe het nu and 3 minutes after it), then it asks; "new class" gives a new code and a whole mountain', async ({ page, mock }) => {
  const t = await start(page, '2027-03-09T08:32:00+01:00'); // minute 2 of the lesson plan
  await page.locator('#tproj').click(); await later(page, 4 * MIN); await page.locator('#trun').click(); await later(page, 20 * MIN + 1000); // minute 26, 00:00, nobody taps Stop
  await page.locator('[data-v13m="berg"]').click(); await page.locator('[data-v13b="k"][data-d="1"]').click(); await later(page, 14 * MIN); // a slow class: Doe het nu from minute 40 to 48
  await page.locator('[data-v13m="doe"]').click(); await page.locator('#v13dorun').click(); await later(page, 7 * MIN + 50000); // minute 48
  await expect(page.locator('#task'), 'the clock of Doe het nu runs').toHaveCount(0); await expect(page.locator('#v13dclock')).toBeVisible();
  await later(page, 2 * MIN); await expect(page.locator('#task'), 'the last blow').toHaveCount(0);
  await later(page, 2 * MIN); await expect(page.locator('#task')).toContainText(/om 08\.56 uur klaar was/); await expect(page.locator('#pcode, #v13btabs')).toHaveCount(0);
  await page.locator('#tasknew').click(); await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click();
  const c2 = await codeOf(page); expect(c2).not.toBe(t.code); expect(await berg(page)).toBeNull(); expect(starts(mock, t.code)).toHaveLength(1); expect(starts(mock, c2)).toHaveLength(1);
  await page.locator('#tproj').click(); await expect(page.locator('#pcode')).toHaveText(c2); await expect(page.locator('#v13btabs [data-v13m="timer"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-v13m="doe"]').click(); await expect(page.locator('#v13dclock')).toHaveText('08:00');
});

test('a reload in the middle of the lesson keeps the code and never asks; Opnieuw after 00:00 asks first', async ({ page, mock }) => {
  const t = await start(page, '2027-03-09T08:32:00+01:00');
  await later(page, 4 * MIN); await page.locator('#trun').click();
  for (const m of [5, 8, 6]) { await later(page, m * MIN); await reopen(page); await page.clock.runFor(600); await expect(page.locator('#tcode')).toHaveText(t.code); await expect(page.locator('#task')).toHaveCount(0); }
  await later(page, MIN + 2000); await page.locator('[data-act="t-reset"]').click(); await expect(page.locator('#task')).toBeVisible();
  await page.locator('#tasksame').click(); await expect(page.locator('#tclock')).toHaveText('20:00'); await expect(page.locator('#tcode')).toHaveText(t.code); expect(starts(mock, t.code)).toHaveLength(1);
});

test('the class intro on the board is never cut off by the question', async ({ page }) => {
  await start(page, '2027-03-08T16:00:00+01:00');
  await page.locator('#tproj').click(); await page.locator('[data-v13m="intro"]').click(); await expect(page.locator('#v13kin')).toBeVisible();
  await page.clock.setSystemTime(new Date('2027-03-09T08:30:00+01:00')); await page.clock.runFor(1200); await expect(page.locator('#task')).toHaveCount(0);
  await page.keyboard.press('Escape'); await page.clock.runFor(1200); await expect(page.locator('#task')).toContainText('op 8 maart 2027 begon');
});

// ---------- 3. the class code on the pupil screen ----------
test('@cross the class code is in the pupil header from the start check to the end check (calls, expert cases and Tijd! too), not at the open cabinet, the eindbaas or the end screen', async ({ page, context }) => {
  const t = await teacherStart(page, S), p = await context.newPage(); await p.goto(t.link); await expect(p.locator('#klaswarn')).toHaveCount(0);
  const L = await lessonData(p), tag = p.locator('.v12-klas');
  for (const at of ['check-start', 'pro', 'intro', 'q', 'clue', 'recall', 'call', 'lock']) { await playLesson(p, L, { stopAt: at }); await expect(tag, at).toHaveText('Klascode ' + t.code); await expect(tag, at).toBeInViewport(); }
  await playLesson(p, L, { stopAt: 'open' }); await expect(tag).toHaveCount(0);
  await playLesson(p, L, { spoed: true, stopAt: 'spoed' }); await expect(tag, 'spoed').toHaveText('Klascode ' + t.code);
  await playLesson(p, L, { stopAt: 'check-end' }); await expect(tag, 'check-end').toHaveText('Klascode ' + t.code);
  await playLesson(p, L, { stopAt: 'boss' }); await expect(tag).toHaveCount(0);
  await playLesson(p, L); await expect(tag).toHaveCount(0);
  const q = await context.newPage(); await q.goto(t.link + '&log=0'); await playLesson(q, L, { stopAt: 'q' }); await q.locator('#westop').click(); await q.locator('#westopyes').click();
  await expect(q.locator('#stoph')).toBeVisible(); await expect(q.locator('.v12-klas')).toHaveText('Klascode ' + t.code);
});

for (const width of [360, 390, 768]) test(`${width} px: the class code stands whole in the header, next to the case, the locks and the stars; no sideways scroll`, async ({ page, context }) => {
  const t = await teacherStart(page, S), p = await context.newPage(); await p.setViewportSize({ width, height: 740 }); await p.goto(t.link + '&log=0'); const L = await lessonData(p);
  for (const at of ['check-start', 'pro', 'intro', 'q', 'lock']) {
    await playLesson(p, L, { stopAt: at });
    const m = await p.evaluate(() => { const k = document.querySelector('.v12-klas').getBoundingClientRect(), h = document.querySelector('.v12-klas').closest('header').getBoundingClientRect(), o = [...document.querySelectorAll('.esc-hud h1, .esc-hud .esc-slots, .esc-hud .esc-stars')].map(e => e.getBoundingClientRect());
      const hit = o.some(r => r.width && k.left < r.right - 1 && r.left < k.right - 1 && k.top < r.bottom - 1 && r.top < k.bottom - 1); return { in: k.left >= h.left && k.right <= h.right + 1 && k.top >= h.top && k.bottom <= h.bottom + 1, hit, side: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    expect(m, at).toEqual({ in: true, hit: false, side: 0 });
  }
});

test('@cross an empty code box says that the answers do not count; the lesson still starts', async ({ page }) => {
  await page.goto(SITE() + S + '/'); const w = page.locator('#klaswarn');
  await expect(w).toHaveText('Zonder code tellen jullie antwoorden niet mee.'); await expect(w).toBeVisible();
  await page.locator('#klas').fill('A'); await expect(w).toBeHidden(); await page.locator('form[data-form="start"] button[type="submit"]').click();
  await expect(page.locator('#klaserr')).toContainText('Maak het vak leeg.'); await page.locator('#klas').fill(''); await page.locator('form[data-form="start"] button[type="submit"]').click();
  await expect(page.locator('form[data-form="check"]')).toBeVisible(); await expect(page.locator('.v12-klas')).toHaveText('Zonder klascode');
});

// ---------- 4. the double tap (with the rest of a class: 400 ms) ----------
const REST = () => Object.defineProperty(window, 'E18_REST_MS', { configurable: true, get: () => undefined, set: () => {} });
const rest = p => p.waitForTimeout(450);
test('@cross a double click on Start, on a swipe card, on the last card and on Volgende puzzel answers nothing that nobody chose', async ({ page, context, mock }) => {
  const t = await teacherStart(page, S), p = await context.newPage(); await p.addInitScript(REST); await p.goto(SITE() + S + '/'); const L = await lessonData(p), dbl = sel => p.locator(sel).first().dblclick({ delay: 30 });
  await p.locator('#klas').fill(t.code); await dbl('form[data-form="start"] button[type="submit"]');
  await expect(p.locator('form[data-form="check"]')).toBeVisible(); await expect(p.locator('form[data-form="check"] input:checked')).toHaveCount(0); await rest(p);
  await playLesson(p, L, { stopAt: 'pro' }); await rest(p); await dbl('#progo'); await expect(p.locator('[data-act="go-q"]')).toBeVisible(); await rest(p); // still at the intro of case 1
  await dbl('[data-act="go-q"]'); await expect(p.locator('[data-veeg]')).toBeVisible(); const Q = L.rooms[0].questions[0]; expect(Q.layout).toBe('veeg');
  await expect(p.locator('[data-veeg]')).toHaveAttribute('data-veeg', Q.items[0][0]); await rest(p); // the first card still asks
  for (const [i, [id]] of Q.items.entries()) { // every card with a double click: one card per double click
    await expect(p.locator('[data-veeg]')).toHaveAttribute('data-veeg', id); await dbl(`[data-act="veeg"][data-v="${Q.correct[id]}"]`);
    if (i < Q.items.length - 1) await expect(p.locator('[data-veeg]')).toHaveAttribute('data-veeg', Q.items[i + 1][0]);
    await rest(p);
  }
  await expect(p.locator('[data-act="sort-ok"][data-conf="z"]')).toBeVisible(); // the double click on the last card pressed neither Zeker nor Gok
  await p.evaluate(() => document.querySelector('[data-act="sort-ok"][data-conf="z"]').click()); await expect(p.locator('[data-act="next-q"]')).toBeVisible(); await rest(p);
  await dbl('[data-act="next-q"]'); await expect(p.locator('#qp')).toHaveText(L.rooms[0].questions[1].prompt); await expect(p.locator('#app [aria-pressed="true"], .v13-conf')).toHaveCount(0);
  await waitQueueEmpty(p); const a = mock.backend.events().filter(e => e.type === 'answer'); expect(a).toHaveLength(1); expect(a[0].data).toMatchObject({ right: true, tries: 1 });
});

test('at once after a new screen every choice is dead, also Zeker and Gok after the last card; the teacher screen has no rest', async ({ page, context }) => {
  const t = await teacherStart(page, S); await page.locator('#tproj').click(); await page.evaluate(() => document.querySelector('#pback').click()); await expect(page.locator('#tproj')).toBeVisible();
  const p = await context.newPage(); await p.addInitScript(REST); await p.goto(t.link + '&log=0'); const L = await lessonData(p), Q = L.rooms[0].questions[0];
  await playLesson(p, L, { stopAt: 'check-start' }); await rest(p); await playLesson(p, L, { stopAt: 'pro' }); await rest(p); await p.locator('#progo').click(); await rest(p); await p.locator('[data-act="go-q"]').click(); await rest(p);
  for (const [id] of Q.items) { await rest(p); await p.locator(`[data-act="veeg"][data-v="${Q.correct[id]}"]`).click(); }
  await p.evaluate(() => document.querySelectorAll('[data-act="sort-ok"]').forEach(b => b.click())); await expect(p.locator('[data-act="sort-ok"]')).toHaveCount(2); await rest(p);
  await p.locator('[data-act="sort-ok"][data-conf="g"]').click(); await expect(p.locator('[data-act="next-q"]')).toBeVisible();
});

// ---------- 5. the sort puzzle in Safari, with a finger ----------
const rowsOf = p => p.evaluate(() => { const g = document.querySelector('.v12-sort'), line = g.classList.contains('v12-rows') && innerWidth >= 861;
  return { line, side: document.documentElement.scrollWidth - document.documentElement.clientWidth, bad: [...g.querySelectorAll('.v12-item')].flatMap((it, n) => { const f = it.getBoundingClientRect(), l = it.querySelector('legend').getBoundingClientRect(), o = [...it.querySelectorAll('.opt')].map(x => x.getBoundingClientRect()), out = [];
    if (o.some(b => b.left < f.left || b.right > f.right + 1 || b.top < f.top || b.bottom > f.bottom + 1)) out.push(`${n}: a button outside the row`);
    if (l.top < f.top - 1 || l.bottom > f.bottom + 1) out.push(`${n}: the text outside the row`);
    if (getComputedStyle(it.querySelector('.opts')).position === 'absolute' && o.some(b => Math.abs((b.top + b.bottom - f.top - f.bottom) / 2) > 5)) out.push(`${n}: the buttons not in the middle of the row`); // the cards of case 2 stand on one line in v1.3 (4 px off in Chromium on a row of one line, as before January)
    if (o.some(b => b.left < l.right - 1 && l.left < b.right - 1 && b.top < l.bottom - 1 && l.top < b.bottom - 1)) out.push(`${n}: text and button overlap`);
    if (line && o.some(b => b.left < l.right - 1)) out.push(`${n}: a button not beside the text`);
    if (o.some(b => b.width < 80 || b.height < 44 || b.height > (b.width > 150 ? 96 : 76))) out.push(`${n}: a squeezed button ${o.map(b => Math.round(b.width) + 'x' + Math.round(b.height))}`);
    return out; }) }; });
test.describe('touch', () => {
  test.use({ hasTouch: true });
  for (const [name, vp] of [['iPad landscape', { width: 1180, height: 820 }], ['iPad portrait', { width: 820, height: 1180 }], ['laptop', { width: 1366, height: 768 }]]) test(`@cross ${name}: every sort puzzle keeps the text and the buttons of a row together, also after a first mistake, and works with a finger`, async ({ context }) => {
    const p = await context.newPage(); await p.setViewportSize(vp); await p.goto(SITE() + S + '/?speeltest=1'); const L = await lessonData(p), seen = [], sorts = L.rooms.flatMap(R => R.questions).filter(Q => Q.type === 'sort');
    for (let i = 0; i < 260 && seen.length < sorts.length; i++) {
      if (await p.locator('#qp').count() && !(await p.locator('[data-act="next-q"], #reveal').count())) {
        const pr = (await p.locator('#qp').textContent()).trim(), Q = sorts.find(q => q.prompt === pr && !seen.includes(q.id));
        if (Q) {
          if (await p.locator('.v12-sort').count()) { const m = await rowsOf(p); expect(m, Q.id + ' before').toMatchObject({ side: 0, bad: [] }); }
          await answerQ(p, Q, true); // wrong once: the rows with buttons come back, for the swipe cards and the time line too
          await p.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]'), null, { timeout: 15000 });
          const m = await rowsOf(p); expect(m, Q.id + ' after a mistake').toMatchObject({ side: 0, bad: [] });
          for (const [id] of Q.items) { await p.locator(`label.opt:has(input[data-sort="${id}"][value="${Q.correct[id]}"])`).tap(); await expect(p.locator(`input[data-sort="${id}"][value="${Q.correct[id]}"]`)).toBeChecked(); }
          await p.locator('[data-act="sort-ok"]').first().tap(); await expect(p.locator('[data-act="next-q"]')).toBeVisible(); seen.push(Q.id); continue;
        }
      }
      await playLesson(p, L, { maxSteps: 1 }).catch(e => { if (!/too many steps/.test(e.message)) throw e; });
    }
    expect(seen).toEqual(sorts.map(q => q.id));
  });
});

// ---------- 6. help, sources and what is measured ----------
test('the help of the teacher fits v1.3; the two sources point to the right page and the sentence without a source is gone', async ({ page }) => {
  await teacherStart(page, S); const L = await lessonData(page);
  await expect(page.locator('#tprob [data-pb="lock"]')).toContainText('De code volgt de jaarplanner op de kast, niet de volgorde van de zaken');
  await expect(page.locator('#tprob [data-pb="typo"]')).toContainText('Na Start staat de klascode klein bovenaan het scherm van het tweetal.'); await expect(page.locator('#tprob')).not.toContainText('Leerlingen laten het vak leeg en tikken op Start');
  expect(L.sources.skFeb.url).toBe('https://www.studiekeuze123.nl/studiekeuzegids/stoppen-met-je-studie'); expect(L.sources.skMboHbo.url).toBe('https://www.studiekeuze123.nl/studiekeuzegids/leerroutes-mbo-hbo-wo');
  expect(JSON.stringify(L)).not.toContain('Voor instroom in februari is er geen landelijke datum'); expect(JSON.stringify(L.kast)).toContain('Uiterlijk 15 januari, 1 april of 1 mei: aanmelden');
});

const SEED = n => { try { sessionStorage.setItem('e18-ord', 'vast' + n); } catch (e) { /* about:blank */ } let x = 1000 + n; crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; a[i] = x >>> 16; } return a; }; };
const strip = e => ({ type: e.type, product: e.product, session: e.type === 'teacher_start' ? typeof e.session : e.session, data: Object.fromEntries(Object.entries(e.data).map(([k, v]) => [k, k === 'sec' ? typeof v : v])) });
test('the same play sends the same events from v1.3 before and after the sixth round (own address, rules closed, shorter texts)', async ({ page, context, mock }) => {
  test.setTimeout(900000); // six whole lessons
  const html = git(OLD, 'route-18/index.html'); test.skip(!html, 'no git history here'); let old = true; const out = {}, versions = new Set();
  await context.route(isPage, r => old ? r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }) : r.fallback());
  for (const which of ['old', 'new']) {
    old = which === 'old'; out[which] = []; mock.backend = newBackend();
    for (const [i, o] of [{}, { wrongFirst: true, bonus: true, checkWrong: true, spoed: true }, { wrongTwice: true, hints: true, lockWrong: 1, conf: 'g' }].entries()) {
      const t = await teacherStart(page, S), p = await context.newPage(); await p.addInitScript(SEED, i); await p.goto(t.link); versions.add(await p.evaluate(() => window.E18_BUILD.version));
      expect((await playLesson(p, await lessonData(p), Object.assign({ feedback: true }, o))).at(-1)).toBe('win'); await waitQueueEmpty(p); await p.close();
      out[which].push(mock.backend.events().filter(e => e.cls === t.code && e.type !== 'reuse').map(strip)); await page.locator('[data-act="t-new"]').click();
    }
  }
  expect(versions.size).toBe(2); expect(out.old.every(x => x.length > 12)).toBe(true); expect(out.new).toEqual(out.old);
  test.info().annotations.push({ type: 'result', description: `${out.new.map(x => x.length).join(' + ')} events, before and after equal` });
});
