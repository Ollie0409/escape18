// A whole class at once: one teacher (Ja), 12 pairs on their own devices, mixed play (some wrong answers, some stop early, two
// without feedback), then Stop: the teacher's live results and the class report must match what the pairs did.
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty, newDevice } from '../lib/fixtures.mjs';

test('12 pairs play Route 18 at the same time; teacher results and class report add up', async ({ browser, page, mock }) => {
  test.setTimeout(300000);
  const t = await teacherStart(page, 'route-18');
  const L = await lessonData(page);
  const N = 12, devices = [];
  for (let i = 0; i < N; i++) devices.push(await newDevice(browser, mock.backend));
  await Promise.all(devices.map(async (d, i) => {
    await d.page.goto(t.link + (i % 4 === 3 ? '&tijd=5' : ''));
    if (i % 4 === 3) { await playLesson(d.page, L, { stopAt: 'q' }); await d.page.locator('#westop').click(); }
    await playLesson(d.page, L, { wrongFirst: i % 3 === 0, feedback: i % 6 !== 5 });
    await waitQueueEmpty(d.page, 60000);
  }));
  for (const d of devices) { expect(d.errors).toEqual([]); await d.context.close(); }
  const ev = mock.backend.events().filter(e => e.cls === t.code && e.type !== 'teacher_start');
  expect(new Set(ev.map(e => e.session)).size).toBe(N);
  expect(new Set(mock.backend.events().map(e => e.eid)).size).toBe(mock.backend.events().length);
  mock.backend.clearCache();
  await page.locator('#tstop').click();
  await expect(page.locator('#tres-body .t-room')).toHaveCount(L.rooms.length, { timeout: 20000 });
  const sum = mock.backend.get({ action: 'class', code: t.code, product: 'escape18-route-18' });
  expect(sum.enough).toBe(true);
  expect(sum.pairs).toBe(N);
  expect(sum.ended).toBe(N);
  expect(sum.lock.opened).toBe(N - 3); // 3 pairs stopped early with "We stoppen"
  expect(sum.feedback.n).toBe(N - 2);
  const kr = await page.context().newPage();
  await kr.goto(SITE() + 'docenten/klasrapport.html?klas=' + t.code);
  await expect(kr.locator('#out')).toContainText(`${N} tweetallen gestart`);
  await expect(kr.locator('#out')).toContainText(`${N - 3} van ${N} openden het eindslot`);
});
