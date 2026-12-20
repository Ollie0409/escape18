// Network: offline, slow 3G, backend down / timing out / blocked / HTML block page / busy, the real 302 redirect, lost answers,
// rows queued from an earlier page load. The lesson must play the same in every case; with Ja, every event must reach the Sheet exactly
// once as soon as the network allows.
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty, queueLength, playOldEngine } from '../lib/fixtures.mjs';
import zlib from 'node:zlib';
import fs from 'node:fs';
import { REPO } from '../lib/servers.mjs';

// puzzles a pair plays without bonus (Route 18 v1.2: the bonus puzzles are only offered to pairs ahead of time; playLesson skips them)
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.filter(Q => !Q.bonus).length, 0);
const pupil = m => m.backend.events().filter(e => e.type !== 'teacher_start');
function onceEach(m, L) {
  const ev = pupil(m);
  expect(ev.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
  expect(new Set(m.backend.events().map(e => e.eid)).size, 'every event stored once').toBe(m.backend.events().length);
}
async function startPair(page, context, slug = 'route-18') {
  const t = await teacherStart(page, slug);
  await waitQueueEmpty(page);
  const p = await context.newPage();
  await p.goto(t.link);
  return { t, p, L: await lessonData(p) };
}

test('offline after loading (before the start): plays fully, sends everything once when back online @cross', async ({ page, context, mock }) => {
  const { p, L } = await startPair(page, context);
  await context.setOffline(true);
  await playLesson(p, L, { feedback: true });
  expect(await queueLength(p)).toBeGreaterThan(nQ(L));
  expect(mock.posts().length).toBe(1); // only the teacher's start, before going offline
  await context.setOffline(false);
  await waitQueueEmpty(p, 30000);
  onceEach(mock, L);
});

test('offline after room 1, back online at the lock @cross', async ({ page, context, mock }) => {
  const { p, L } = await startPair(page, context);
  await playLesson(p, L, { stopAt: 'clue' });
  await context.setOffline(true);
  await playLesson(p, L, { stopAt: 'lock' });
  expect(await queueLength(p)).toBeGreaterThan(0);
  await context.setOffline(false);
  await playLesson(p, L, {});
  await waitQueueEmpty(p, 30000);
  onceEach(mock, L);
});

for (const mode of ['down', 'blocked', 'html', 'busy', 'timeout']) {
  test(`backend ${mode}: the lesson plays the same, events wait and arrive once after recovery`, async ({ page, context, mock }) => {
    test.setTimeout(150000);
    const { p, L } = await startPair(page, context);
    mock.mode = mode; mock.delayMs = 3000;
    await playLesson(p, L, { feedback: true });
    await expect(p.locator('.esc-take, .v13-win').first()).toBeVisible(); // Route 18 v1.3: the end screen in three steps
    expect(await queueLength(p), 'events kept, not dropped').toBeGreaterThan(nQ(L));
    expect(pupil(mock)).toHaveLength(0);
    mock.mode = 'ok';
    await waitQueueEmpty(p, 100000); // next try after the backoff (15 s, 30 s, 60 s)
    onceEach(mock, L);
  });
}

test('answers lost on the way back: the engine resends and the backend counts each event once', async ({ page, context, mock }) => {
  test.setTimeout(150000);
  const { p, L } = await startPair(page, context);
  // Every second POST is stored but its answer is lost (connection drops after the Sheet got it).
  let n = 0;
  await context.route(/script\.google\.com/, async route => {
    if (route.request().method() !== 'POST' || n++ % 2 === 0) return route.fallback();
    mock.backend.post(route.request().postData() || '');
    return route.abort('connectionreset');
  });
  await playLesson(p, L, { feedback: true });
  await waitQueueEmpty(p, 120000);
  const rows = mock.backend.rows.length - 1, ev = mock.backend.events();
  expect(new Set(ev.map(e => e.eid)).size, 'no event stored twice (dropped by eid in doPost)').toBe(rows);
  onceEach(mock, L);
});

// Not testable here: the real web app answers a POST with 302 to script.googleusercontent.com. Playwright does not route the request after a
// fulfilled redirect (Chromium fails the fetch, Firefox sends the follow-up to the network, where the trap proxy refused it). See REPORT.md.

test('rows queued on an earlier page load (e18q) are sent on the next load, once', async ({ page, mock }) => {
  // Code.gs v2.9 stores pupil events only after a teacher_start for their class code (in the last 6 h): the teacher started class QUEUE.
  mock.backend.post(JSON.stringify([{ type: 'teacher_start', product: 'escape18-route-18', version: 'v', class: 'QUEUE', session: 'Teacher001', eid: 'teachq01', data: { variant: 'basis' } }]));
  await page.goto(SITE() + 'route-18/');
  const old = [0, 1, 2].map(i => ({ type: 'room', product: 'escape18-route-18', version: 'old', class: 'QUEUE', session: 'OldSessn01', eid: 'oldeid0' + i, data: { room: 'kaart', sec: 100 + i }, _t: Date.now() - 600000 }));
  old.push({ type: 'end', product: 'escape18-route-18', version: 'older', class: 'QUEUE', session: 'OldSessn01', data: { sec: 1500 } }); // from before eids
  await page.evaluate(q => localStorage.setItem('e18q', JSON.stringify(q)), old);
  expect(mock.posts()).toHaveLength(0);
  await page.goto(SITE() + 'verzekerd/'); // any lesson page on this device
  await waitQueueEmpty(page, 30000);
  const ev = mock.backend.events().filter(e => e.type !== 'teacher_start');
  expect(ev.map(e => e.type).sort()).toEqual(['end', 'room', 'room', 'room']);
  expect(ev.every(e => /^[a-z0-9]{8}$/.test(e.eid))).toBe(true);
  expect(ev.find(e => e.type === 'end').eid, 'an event from before eids gets one').toMatch(/^[a-z0-9]{8}$/);
  expect(ev.some(e => '_t' in e.data || '_t' in e)).toBe(false);
});

test('teacher screen shows unsent results of this device after 2 minutes', async ({ page, mock }) => {
  mock.mode = 'blocked';
  await page.goto(SITE() + 'lessen.html');
  await page.evaluate(() => localStorage.setItem('e18q', JSON.stringify([{ type: 'room', product: 'escape18-route-18', version: 'v', class: 'QUEUE', session: 'OldSessn01', eid: 'pend0001', data: { room: 'kaart', sec: 5 }, _t: Date.now() - 180000 }])));
  await page.goto(SITE() + 'route-18/#docent');
  await expect(page.locator('#tpend')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('#tpend')).toContainText('1');
});

test('class results: backend down shows an error, refresh after recovery shows the class', async ({ page, mock }) => {
  const t = await teacherStart(page, 'route-18');
  const L = await lessonData(page);
  (await import('../lib/backend-mock.mjs')).seedClass(mock.backend, L, { code: t.code, pairs: 3 });
  mock.mode = 'down';
  await page.locator('#tstop').click();
  await expect(page.locator('#tres-status')).toContainText(/lukt|niet|probeer/i, { timeout: 15000 });
  mock.mode = 'ok';
  await expect(page.locator('#tres-body .t-room')).toHaveCount(L.rooms.length, { timeout: 60000 });
});

test('class results: a hanging request is aborted after 10 s and retried', async ({ page, mock }) => {
  test.setTimeout(120000);
  const t = await teacherStart(page, 'route-18');
  const L = await lessonData(page);
  (await import('../lib/backend-mock.mjs')).seedClass(mock.backend, L, { code: t.code, pairs: 3 });
  await waitQueueEmpty(page);
  mock.mode = 'timeout'; mock.delayMs = 60000;
  await page.locator('#tstop').click();
  await expect(page.locator('#tres-status')).toContainText(/lukt|niet|probeer/i, { timeout: 20000 });
  mock.mode = 'ok';
  await expect(page.locator('#tres-body .t-room')).toHaveCount(L.rooms.length, { timeout: 60000 });
});

test.describe('slow 3G (Chromium network emulation)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'CDP network emulation is Chromium only');
  for (const slug of ['route-18', 'verzekerd', 'eerste-maand', 'docenten']) {
    test(`${slug}: loads and starts on slow 3G`, async ({ page, context, mock }, info) => {
      test.setTimeout(120000);
      const cdp = await context.newCDPSession(page);
      // Chrome DevTools "Slow 3G": 400 ms latency, 400 kbit/s down and up. The local server sends no gzip, GitHub Pages does:
      // the raw time is an upper bound; the gzip estimate is in the annotation.
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 400 * 1024 / 8, uploadThroughput: 400 * 1024 / 8 });
      const t0 = Date.now();
      await page.goto(SITE() + slug + '/', { timeout: 110000 });
      const ms = Date.now() - t0;
      const file = REPO + '/' + slug + '/index.html', raw = fs.statSync(file).size, gz = zlib.gzipSync(fs.readFileSync(file)).length;
      info.annotations.push({ type: 'slow-3g', description: `${slug}: ${ms} ms raw (${Math.round(raw / 1024)} KB); gzip ${Math.round(gz / 1024)} KB = about ${Math.round(gz / (400 * 1024 / 8) + 0.4)} s on slow 3G` });
      console.log(`slow3g ${slug} ${ms}ms raw=${Math.round(raw / 1024)}KB gzip=${Math.round(gz / 1024)}KB est=${Math.round(gz / (400 * 1024 / 8) + 0.4)}s`);
      if (slug === 'docenten') return;
      if (slug === 'eerste-maand') await expect(page.locator('[data-action="start:ESC-MAAND:basis"]')).toBeVisible();
      else { await page.locator('form[data-form="start"] button[type="submit"]').click(); await expect(page.locator('form[data-form="check"]')).toBeVisible(); }
    });
  }
});

test('old engine (eerste-maand): backend down, pupil plays, events arrive after recovery', async ({ page, context, mock }) => {
  test.setTimeout(150000);
  await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = true; });
  await page.goto(SITE() + 'eerste-maand/?klas=KLSAB');
  mock.mode = 'down';
  await page.click('[data-action="start:ESC-MAAND:basis"]');
  await playOldEngine(page, { stopAt: /^p18-open$/ });
  expect(mock.backend.events()).toHaveLength(0);
  mock.mode = 'ok';
  await page.waitForFunction(() => { try { return JSON.parse(localStorage.getItem('e18q') || '[]').length === 0; } catch (e) { return true; } }, null, { timeout: 120000 });
  const ev = mock.backend.events();
  expect(ev.filter(e => e.type === 'answer').length).toBe(14);
  expect(new Set(ev.map(e => e.eid)).size).toBe(ev.length);
});
