// Pilot day guard (first real classes 16 and 18 December 2026: Route 18 and Verzekerd na je 18e). Pairs on a Chromebook (1366 x 768) or a
// phone (360 x 740), each in its own browser context; the teacher screen in another. Covered here: a whole lesson per pilot lesson and
// screen (wrong first, hints, lock wrong three times, We stoppen, Stop de escape, Nieuwe klascode), a slow and a never-answering backend,
// a full class of 17 pairs while the backend first answers busy, more than MAX_BATCH events on one device, slow 3G with reloads mid-room,
// at the lock and in the stop window. Every device has its own mock controller on the shared backend, so the backend mode applies to the
// pupils too (newDevice in fixtures.mjs always answers ok). Nothing is ever sent to Google.
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty, queueLength } from '../lib/fixtures.mjs';
import { seedClass, installGoogleMock, GOOGLE } from '../lib/backend-mock.mjs';

const PILOTS = ['route-18', 'verzekerd'];
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.length, 0);
const PHONE = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const CHROMEBOOK = { viewport: { width: 1366, height: 768 } };

// Sideways scroll on any pupil screen, recorded after every render (the engine replaces #app on each step).
const OVERFLOW_WATCH = () => {
  window.__ovf = [];
  const check = () => {
    const W = document.documentElement.clientWidth, over = document.documentElement.scrollWidth - W;
    if (over > 1) window.__ovf.push({ view: document.body && document.body.dataset.view, over, h1: ((document.querySelector('h1,h2') || {}).textContent || '').trim().slice(0, 50) });
  };
  document.addEventListener('DOMContentLoaded', () => { const app = document.getElementById('app'); if (app) new MutationObserver(() => requestAnimationFrame(check)).observe(app, { childList: true }); check(); });
};
const CSP = () => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push({ d: e.violatedDirective, b: e.blockedURI })); };

// A pupil device: its own context on the shared mocked backend (own mock controller, so a test can make the backend slow, busy or down for
// every device), Google mocked, other hosts aborted, the trap proxy as browser proxy; console, CSP and sideways-scroll checks as in the fixtures.
const devices = [];
const note = a => { test.info().annotations.push(a); console.log('NOTE', a.type, a.description); };
async function pupilDevice(browser, mock, opts = {}) {
  const TRAP = Number(process.env.E18_TRAP || 8019);
  const context = await browser.newContext({ locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', proxy: { server: `http://127.0.0.1:${TRAP}`, bypass: '127.0.0.1,localhost' }, ...opts });
  const m = await installGoogleMock(context, { backend: mock.backend, mode: mock.mode, delayMs: mock.delayMs });
  await context.route(url => !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(url.href) && !GOOGLE.test(url.href) && !/^(data|blob|about):/.test(url.href), r => r.abort('blockedbyclient'));
  // As in fixtures.mjs: the reading gate shortened, and the pagehide send (fetch keepalive while the page unloads, which routing cannot see)
  // answered here instead of sent, so it never reaches the trap proxy. Those events stay queued, as when a real pagehide send is lost.
  await context.addInitScript(() => {
    window.E18_GATE_MS = 120;
    const n = navigator; if (n.sendBeacon) n.sendBeacon = () => true;
    const of = window.fetch && window.fetch.bind(window);
    if (of) window.fetch = (url, init) => init && init.e18Pagehide ? Promise.resolve(new Response('{"ok":true}', { status: 200 })) : of(url, init);
  });
  await context.addInitScript(OVERFLOW_WATCH);
  await context.addInitScript(CSP);
  const page = await context.newPage();
  const d = { context, page, m, errors: [], console: [] };
  page.on('pageerror', e => d.errors.push(String(e.message)));
  page.on('console', x => { if (x.type() === 'error' && !/Failed to load resource|net::ERR_/i.test(x.text())) d.console.push(x.text().slice(0, 300)); });
  d.check = async () => {
    const { ovf, csp } = await page.evaluate(() => ({ ovf: window.__ovf || [], csp: window.__csp || [] }));
    expect.soft(ovf, 'no sideways scroll on any pupil screen').toEqual([]);
    expect.soft(csp, 'CSP violations').toEqual([]);
    expect.soft(d.errors, 'uncaught JS errors').toEqual([]);
    expect.soft(d.console, 'console errors').toEqual([]);
  };
  devices.push(d);
  return d;
}
// The backend for the teacher and every device at once.
function backendMode(mock, mode, delayMs) { for (const m of [mock, ...devices.map(d => d.m)]) { m.mode = mode; m.delayMs = delayMs; } }
test.afterEach(async () => { for (const d of devices.splice(0)) await d.context.close().catch(() => {}); });
const ofSession = (m, code) => { const by = {}; m.backend.events().filter(e => e.cls === code && e.type !== 'teacher_start' && e.type !== 'feedback').forEach(e => (by[e.session] = by[e.session] || []).push(e)); return by; };

for (const slug of PILOTS) {
  for (const [vp, opts] of [['chromebook', CHROMEBOOK], ['phone', PHONE]]) {
    test(`${slug} ${vp}: whole lesson with wrong answers, wrong lock codes, We stoppen, Stop de escape, Nieuwe klascode`, async ({ browser, page, mock }) => {
      test.setTimeout(240000);
      const t = await teacherStart(page, slug);
      await page.locator('[data-act="t-run"]').click();
      const L = await lessonData(page);
      const A = await pupilDevice(browser, mock, opts), B = await pupilDevice(browser, mock, opts);
      // Pair A: link with the class code, Start is in the first screen without scrolling.
      await A.page.goto(t.link);
      const startBtn = A.page.locator('form[data-form="start"] button[type="submit"]');
      await expect(startBtn).toBeInViewport({ ratio: 1 });
      await expect(A.page.locator('#app')).toContainText(t.code);
      const log = await playLesson(A.page, L, { wrongFirst: true, hints: true, lockWrong: 3, feedback: true });
      expect(log).toContain('lock');
      await expect(A.page.locator('.esc-take')).toBeVisible();
      await expect(A.page.locator('#strook')).toBeVisible(); // klasstrook line on the end screen
      // Pair B: room 1 done, in room 2, then "We stoppen" (asks first this early), no code field, end check, end screen.
      await B.page.goto(t.link);
      await playLesson(B.page, L, { stopAt: 'clue' });
      await playLesson(B.page, L, { stopAt: 'q' });
      await B.page.locator('#westop').click();
      await expect(B.page.locator('#westopyes')).toBeVisible();
      await B.page.locator('#westopyes').click();
      await expect(B.page.locator('#stoph')).toBeVisible();
      await expect(B.page.locator('#d0'), 'stop window has no code field (E18-P1)').toHaveCount(0);
      await expect(B.page.locator('#pskip')).toBeInViewport();
      await B.page.locator('#pskip').click();
      await playLesson(B.page, L, { feedback: true });
      await expect(B.page.locator('.esc-won')).toContainText(`1 van de ${L.rooms.length}`);
      await waitQueueEmpty(A.page, 30000); await waitQueueEmpty(B.page, 30000);
      await A.check(); await B.check();
      // Backend: every pair once, complete.
      const by = ofSession(mock, t.code), sa = Object.values(by);
      expect(sa).toHaveLength(2);
      const full = sa.find(ev => ev.some(e => e.type === 'lock' && e.data.opened)), part = sa.find(ev => ev !== full);
      expect(full.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
      expect(full.filter(e => e.type === 'lock').map(e => e.data.opened)).toEqual([false, false, false, true]);
      expect(part.filter(e => e.type === 'lock').map(e => e.data.opened)).toEqual([false]);
      expect(part.filter(e => e.type === 'room')).toHaveLength(1);
      for (const ev of sa) { expect(ev.filter(e => e.type === 'end')).toHaveLength(1); expect(ev.filter(e => e.type === 'check')).toHaveLength(2); }
      const all = mock.backend.events();
      expect(new Set(all.map(e => e.eid)).size, 'no event stored twice').toBe(all.length);
      // Teacher: board, back, Stop de escape with a third pair in the Sheet: class results per room.
      await page.locator('#tproj').click();
      await expect(page.locator('body')).toHaveAttribute('data-view', 'proj');
      await page.keyboard.press('Escape');
      await expect(page.locator('body')).toHaveAttribute('data-view', 'teacher');
      seedClass(mock.backend, L, { code: t.code, pairs: 1 });
      mock.backend.clearCache();
      await page.locator('#tstop').click();
      await expect(page.locator('#tstoph')).toBeVisible();
      await expect(page.locator('#tres-body .t-room')).toHaveCount(L.rooms.length, { timeout: 20000 });
      // Nieuwe klascode: the choice comes back, a new code, a fresh timer.
      await page.locator('[data-act="t-new"]').click();
      await expect(page.locator('#shareq')).toBeVisible();
      await expect(page.locator('#tres')).toHaveCount(0);
      const t2 = await teacherStart(page, slug);
      expect(t2.code).not.toBe(t.code);
      await expect(page.locator('#tstoph')).toHaveCount(0);
    });
  }
}

test('backend slow (25 s per request): the lesson never waits, every event arrives once afterwards', async ({ browser, page, mock }) => {
  test.setTimeout(240000);
  backendMode(mock, 'slow', 25000);
  const t0 = Date.now();
  const t = await teacherStart(page, 'route-18');
  expect(Date.now() - t0, 'teacher code shown without waiting for the backend').toBeLessThan(8000);
  const L = await lessonData(page);
  const A = await pupilDevice(browser, mock, CHROMEBOOK);
  await A.page.goto(t.link);
  const p0 = Date.now();
  await playLesson(A.page, L, { wrongFirst: true, feedback: true });
  const playMs = Date.now() - p0;
  expect(playMs, 'a whole lesson never waits on the network').toBeLessThan(45000);
  await expect(A.page.locator('.e18-loading,[aria-busy="true"]')).toHaveCount(0);
  // Stop de escape while the backend is slow: a waiting text, then results; the request is aborted after 10 s and tried again.
  await page.locator('#tstop').click();
  await expect(page.locator('#tres-status')).toHaveText(/\S/);
  backendMode(mock, 'ok');
  await waitQueueEmpty(A.page, 120000);
  await waitQueueEmpty(page, 60000);
  await expect.poll(() => Object.keys(ofSession(mock, t.code)).length, { timeout: 30000 }).toBe(1);
  await A.check();
  const by = Object.values(ofSession(mock, t.code));
  expect(by).toHaveLength(1);
  expect(by[0].filter(e => e.type === 'answer')).toHaveLength(nQ(L));
  const all = mock.backend.events();
  expect(new Set(all.map(e => e.eid)).size).toBe(all.length);
});

test('backend never answers: the lesson plays on, one request in flight, the queue is kept and sent on the next page load', async ({ browser, page, mock }) => {
  test.setTimeout(240000);
  const t = await teacherStart(page, 'route-18');
  await waitQueueEmpty(page);
  const L = await lessonData(page);
  const A = await pupilDevice(browser, mock, CHROMEBOOK);
  let hang = true; const held = [];
  await A.context.route(/script\.google\.com/, async route => { if (!hang) return route.fallback(); held.push(route); await new Promise(() => {}); });
  await A.page.goto(t.link);
  await playLesson(A.page, L, { feedback: true });
  await A.page.waitForTimeout(20000); // two flush intervals: still one request in flight, the rest waits
  const q = await queueLength(A.page);
  note({ type: 'hang', description: `requests while hanging: ${held.length}, queued events: ${q}` });
  expect(q, 'events kept on the device').toBeGreaterThan(nQ(L));
  expect(held.length, 'no flood while a request hangs').toBeLessThanOrEqual(2);
  hang = false;
  // Next load of any lesson page on this device sends the queue.
  A.page.on('dialog', d => d.accept());
  await A.page.goto(SITE() + 'route-18/');
  await waitQueueEmpty(A.page, 60000);
  const by = Object.values(ofSession(mock, t.code));
  expect(by).toHaveLength(1);
  expect(by[0].filter(e => e.type === 'answer')).toHaveLength(nQ(L));
});

test('17 pairs at once, backend busy for the first 45 s: no flood, nothing lost, batches within MAX_BATCH, teacher screen usable', async ({ browser, page, mock }) => {
  test.setTimeout(420000);
  const t = await teacherStart(page, 'route-18');
  await waitQueueEmpty(page);
  await page.locator('[data-act="t-run"]').click();
  const L = await lessonData(page);
  const N = 17, devs = [];
  for (let i = 0; i < N; i++) devs.push(await pupilDevice(browser, mock, i % 5 === 4 ? PHONE : CHROMEBOOK));
  backendMode(mock, 'busy');
  const t0 = Date.now();
  setTimeout(() => backendMode(mock, 'ok'), 45000);
  // The teacher screen while the class plays: board on and off, the clock runs.
  // Timed inside the page (the render is synchronous in the click handler). On an idle machine board on and off takes about 30 ms; with 17
  // pupil browsers on the same test machine it reached 600 ms, so the bound only catches a real hang.
  const teacherChecks = (async () => {
    for (let k = 0; k < 3; k++) {
      await page.waitForTimeout(8000);
      const ms = await page.evaluate(() => { const t0 = performance.now(); document.getElementById('tproj').click(); const on = document.body.dataset.view === 'proj';
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); return on && document.body.dataset.view === 'teacher' ? performance.now() - t0 : -1; });
      expect(ms, 'board on and off').toBeGreaterThanOrEqual(0);
      expect(ms, 'board on and off without delay').toBeLessThan(2000);
      const c1 = await page.locator('#tclock').textContent();
      await expect(page.locator('#tclock'), 'the class timer keeps running').not.toHaveText(c1, { timeout: 5000 });
    }
  })();
  await Promise.all(devs.map(async (d, i) => {
    await d.page.goto(t.link);
    if (i % 6 === 5) { await playLesson(d.page, L, { stopAt: 'clue' }); await playLesson(d.page, L, { stopAt: 'q' }); await d.page.locator('#westop').click(); await d.page.locator('#westopyes').click(); }
    await playLesson(d.page, L, { wrongFirst: i % 3 === 0, hints: i % 4 === 1, lockWrong: i % 7 === 2 ? 1 : 0, feedback: i % 8 !== 7 });
  }));
  await teacherChecks;
  await Promise.all(devs.map(d => waitQueueEmpty(d.page, 150000)));
  for (const d of devs) await d.check();
  const posts = devs.flatMap(d => d.m.posts());
  const sizes = posts.map(r => { try { return JSON.parse(r.body).length; } catch { return -1; } });
  expect(Math.max(...sizes), 'no POST over MAX_BATCH').toBeLessThanOrEqual(50);
  const busyPosts = posts.filter(r => r.mode === 'busy').length;
  note({ type: 'class', description: `${posts.length} POSTs (${busyPosts} answered busy) for ${N} pairs in ${Math.round((Date.now() - t0) / 1000)} s; max batch ${Math.max(...sizes)}` });
  expect(busyPosts / N, 'backoff: at most a few busy answers per pair').toBeLessThanOrEqual(4);
  const by = ofSession(mock, t.code);
  expect(Object.keys(by)).toHaveLength(N);
  const all = mock.backend.events();
  expect(new Set(all.map(e => e.eid)).size, 'every event once').toBe(all.length);
  for (const ev of Object.values(by)) { expect(ev.filter(e => e.type === 'start')).toHaveLength(1); expect(ev.filter(e => e.type === 'end')).toHaveLength(1); }
  mock.backend.clearCache();
  await page.locator('#tstop').click();
  await expect(page.locator('#tres-body .t-room')).toHaveCount(L.rooms.length, { timeout: 20000 });
  const sum = mock.backend.get({ action: 'class', code: t.code, product: 'escape18-route-18' });
  expect(sum.pairs).toBe(N);
});

test('one Chromebook, three classes in a row with the backend down: more than 50 queued events go in batches of at most 50, each once', async ({ browser, page, mock }) => {
  test.setTimeout(240000);
  const L = await (async () => { await page.goto(SITE() + 'route-18/'); return lessonData(page); })();
  const A = await pupilDevice(browser, mock, CHROMEBOOK);
  const codes = [];
  for (let k = 0; k < 3; k++) {
    backendMode(mock, 'ok');
    if (k) await page.locator('[data-act="t-new"]').click();
    const t = await teacherStart(page, 'route-18');
    await waitQueueEmpty(page);
    codes.push(t.code);
    backendMode(mock, 'down');
    await A.page.goto(t.link);
    await playLesson(A.page, L, { wrongFirst: true, feedback: true });
  }
  const q = await queueLength(A.page);
  expect(q).toBeGreaterThan(50);
  const before = A.m.posts().length;
  backendMode(mock, 'ok');
  await waitQueueEmpty(A.page, 120000);
  const sizes = A.m.posts().slice(before).filter(r => r.mode === 'ok').map(r => JSON.parse(r.body).length);
  note({ type: 'batches', description: `queue ${q}, batches after recovery: ${sizes.join(', ')}` });
  expect(Math.max(...sizes)).toBeLessThanOrEqual(50);
  for (const code of codes) { const by = Object.values(ofSession(mock, code)); expect(by).toHaveLength(1); expect(by[0].filter(e => e.type === 'answer')).toHaveLength(nQ(L)); }
  const all = mock.backend.events();
  expect(new Set(all.map(e => e.eid)).size).toBe(all.length);
  await A.check();
});

for (const slug of PILOTS) {
  test(`${slug} slow 3G: a reload mid-room 2, at the lock and in the stop window keeps the progress and the session`, async ({ browser, page, mock }) => {
    test.setTimeout(300000);
    const t = await teacherStart(page, slug);
    const L = await lessonData(page);
    const A = await pupilDevice(browser, mock, CHROMEBOOK);
    const cdp = await A.context.newCDPSession(A.page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 400 * 1024 / 8, uploadThroughput: 400 * 1024 / 8 });
    A.page.on('dialog', d => d.accept());
    await A.page.goto(t.link, { timeout: 90000 });
    await playLesson(A.page, L, { stopAt: 'clue' });
    await playLesson(A.page, L, { stopAt: 'q' });
    // One wrong answer: the retry state must survive the reload.
    const R = L.rooms[1], Q = R.questions[0];
    if (Q.type === 'single') await A.page.locator(`[data-act="pick"]:not([data-v="${Q.correct}"])`).first().click();
    else if (Q.type === 'multi') { await A.page.locator(`[data-act="tog"][data-v="${Q.options.find(o => !Q.correct.includes(o[0]))[0]}"]`).click(); await A.page.locator('[data-act="multi-ok"]').click(); }
    else { await A.page.locator('#num').fill(String(Q.correct + 1000)); await A.page.locator('form[data-form="num"] button[type="submit"]').click(); }
    await expect(A.page.locator('#nudge')).toBeVisible();
    const prompt = (await A.page.locator('#qp').textContent()).trim();
    const r0 = Date.now();
    await A.page.reload({ timeout: 90000 });
    await expect(A.page.locator('#resume')).toBeVisible();
    note({ type: 'slow3g-reload', description: `${slug}: reload to resume card ${Date.now() - r0} ms` });
    await expect(A.page.locator('#resume')).toContainText(R.title);
    await A.page.locator('#resumego').click();
    await expect(A.page.locator('#qp')).toHaveText(prompt);
    await expect(A.page.locator('#nudge'), 'the wrong try is remembered').toBeVisible();
    // On to the lock, one wrong code, reload: still at the lock.
    await playLesson(A.page, L, { stopAt: 'lock' });
    const code = L.rooms.map(x => x.digit).join(''), bad = code.split('').map(x => String((+x + 1) % 10)).join('');
    for (let i = 0; i < bad.length; i++) await A.page.locator('#d' + i).fill(bad[i]);
    await A.page.locator('form[data-form="lock"] button[type="submit"]').click();
    await expect(A.page.locator('#lockerr')).toBeVisible();
    await A.page.reload({ timeout: 90000 });
    await expect(A.page.locator('#resume')).toBeVisible();
    await A.page.locator('#resumego').click();
    await expect(A.page.locator('form[data-form="lock"]')).toBeVisible();
    // "We stoppen" and a reload in the stop window: back in the stop window.
    await A.page.locator('#westop').click();
    if (await A.page.locator('#westopyes').count()) await A.page.locator('#westopyes').click();
    await expect(A.page.locator('#stoph')).toBeVisible();
    await A.page.reload({ timeout: 90000 });
    await A.page.locator('#resumego').click();
    await expect(A.page.locator('#stoph')).toBeVisible();
    await A.page.locator('[data-act="p-back"]').click();
    await playLesson(A.page, L, { feedback: true });
    await waitQueueEmpty(A.page, 90000);
    await A.check();
    const by = Object.values(ofSession(mock, t.code));
    expect(by, 'one session for the pair across three reloads').toHaveLength(1);
    const ev = by[0];
    expect(ev.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
    expect(ev.filter(e => e.type === 'start')).toHaveLength(1);
    expect(ev.filter(e => e.type === 'lock').map(e => e.data.opened)).toEqual([false, true]);
    const all = mock.backend.events();
    expect(new Set(all.map(e => e.eid)).size).toBe(all.length);
    });
}
