// Pilotafwijking 21 (25 Dec 2026), teacher screen of Route 18 v1.2, Verzekerd v1.2 and Gok, kijk, doe. Found in the dress rehearsal of the January pilot:
// 1. a screen that stays open between two classes, or until the next day, now also asks "same class or new class" (17 and 18 asked only at loading);
// 2. "same class" after a start of 2 hours ago or more sends the same teacher_start again: the server drops what comes more than 6 hours after the start.
// A teacher who reloads in the middle of a lesson keeps the class code. What is measured does not change: tools/lesfabriek/vergelijk_meting.py.
import { test, expect, SITE, teacherStart } from '../lib/fixtures.mjs';
const V12 = ['route-18', 'verzekerd'], MIN = 60000, H = 60 * MIN;
const starts = (mock, code) => mock.backend.events().filter(e => e.type === 'teacher_start' && e.cls === code);
const code = page => page.locator('#tcode').textContent().then(x => x.trim());
const later = async (page, ms) => { await page.clock.fastForward(ms); await page.clock.runFor(600); };
const start = async (page, slug, time, o) => { await page.clock.install({ time: new Date(time) }); const t = await teacherStart(page, slug, o); await page.clock.runFor(500); return t; };
const reopen = async (page, slug) => { await page.goto('about:blank'); await page.goto(SITE() + slug + '/#docent'); await page.clock.runFor(600); };

for (const slug of V12) test(`${slug}: Start the day before, same open screen: it asks, and "same class" sends the same start again`, async ({ page, mock }) => {
  const t = await start(page, slug, '2027-01-05T16:00:00+01:00');
  await later(page, 17 * H);
  await expect(page.locator('#task')).toContainText('op 5 januari 2027 begon'); await expect(page.locator('#task')).toContainText(t.code);
  await expect(page.locator('#tcode, #trun')).toHaveCount(0);
  await page.locator('#tasksame').click(); await expect(page.locator('#tcode')).toHaveText(t.code);
  await expect.poll(() => starts(mock, t.code).length).toBe(2);
  const [a, b] = starts(mock, t.code); expect(b.data).toEqual(a.data); expect([b.session, b.version, b.product]).toEqual([a.session, a.version, a.product]); expect(b.eid).not.toBe(a.eid);
  // the lesson itself: no question, no third start, not after the stop either
  await later(page, 6 * MIN); await page.locator('#trun').click(); await later(page, 24 * MIN + 1000); await page.locator('#tstop').click(); await later(page, 10 * MIN);
  await expect(page.locator('#task')).toHaveCount(0); expect(starts(mock, t.code)).toHaveLength(2);
});

for (const slug of V12) test(`${slug}: the screen stays open between two classes: it asks at minute 45, on the board too, and "new class" gives a new code`, async ({ page, mock }) => {
  const t = await start(page, slug, '2027-01-12T08:27:00+01:00');
  await page.locator('#tproj').click(); await later(page, 9 * MIN); await page.locator('#trun').click(); await later(page, 24 * MIN + 1000); // 09:00, nobody taps Stop
  await later(page, 13 * MIN); await expect(page.locator('#task'), 'minute 43, still this class').toHaveCount(0); await expect(page.locator('#pcode')).toHaveText(t.code);
  await later(page, 3 * MIN); await expect(page.locator('#task')).toContainText(/om 09\.00 uur klaar was/); await expect(page.locator('#pcode')).toHaveCount(0);
  await page.locator('#tasknew').click(); await expect(page.locator('#shareq')).toBeVisible();
  await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click();
  const c2 = await code(page); expect(c2).not.toBe(t.code); await expect(page.locator('#tclock')).toHaveText('24:00');
  await later(page, 30 * MIN); await expect(page.locator('#task')).toHaveCount(0); expect(starts(mock, t.code)).toHaveLength(1); expect(starts(mock, c2)).toHaveLength(1);
});

for (const slug of V12) test(`${slug}: a reload in the middle of a lesson never changes the code and never asks while the timer runs`, async ({ page, mock }) => {
  const t = await start(page, slug, '2027-01-12T08:27:00+01:00');
  await later(page, 4 * MIN); await reopen(page, slug); await expect(page.locator('#tcode')).toHaveText(t.code); await expect(page.locator('#task')).toHaveCount(0);
  await later(page, 5 * MIN); await page.locator('#trun').click();
  for (const m of [5, 10, 8]) { await later(page, m * MIN); await reopen(page, slug); await expect(page.locator('#tcode')).toHaveText(t.code); await expect(page.locator('#task')).toHaveCount(0); }
  await later(page, 3 * MIN); await reopen(page, slug); // 00:00 has passed: asked at loading (17), and the code stays unless the teacher says it is a new class
  await page.locator('#tasksame').click(); await expect(page.locator('#tcode')).toHaveText(t.code);
  await later(page, 20 * MIN); await expect(page.locator('#task')).toHaveCount(0); expect(starts(mock, t.code)).toHaveLength(1);
});

test('Opnieuw at 00:00 asks first; "same class" gives a fresh timer in one tap; a running timer can be reset without a question', async ({ page }) => {
  const t = await start(page, 'route-18', '2027-01-12T08:27:00+01:00');
  await later(page, 9 * MIN); await page.locator('#trun').click(); await later(page, MIN); await page.locator('[data-act="t-reset"]').click();
  await expect(page.locator('#task')).toHaveCount(0); await expect(page.locator('#tclock')).toHaveText('24:00');
  await page.locator('#trun').click(); await later(page, 24 * MIN + 1000); await page.locator('[data-act="t-reset"]').click();
  await page.locator('#tasksame').click(); await expect(page.locator('#tclock')).toHaveText('24:00'); await expect(page.locator('#tcode')).toHaveText(t.code);
});

test('a class without the timer asks after an hour with the time of the start; not while the teacher types the feedback; Nee sends nothing', async ({ page, mock }) => {
  await start(page, 'route-18', '2027-01-12T07:45:00+01:00');
  await page.locator('#fbw').focus(); await later(page, 61 * MIN); await expect(page.locator('#task')).toHaveCount(0);
  await page.locator('#fbw').blur(); await later(page, 1000); await expect(page.locator('#task')).toContainText('om 07.45 uur begon');
  await page.locator('#tasknew').click(); await page.locator('[data-act="t-share"][data-v="nee"]').click(); await page.locator('[data-act="t-start"]').click();
  const c = await code(page), n = mock.posts().length; expect(c).toMatch(/^[2-9]{5}$/);
  await later(page, 5 * H); await page.locator('#tasksame').click(); await later(page, 2000); await expect(page.locator('#tcode')).toHaveText(c); expect(mock.posts()).toHaveLength(n);
});

// version 1.0 stands on route-18-cycli-v10/ since version 1.3b took route-18-cycli/ (that one: gok-kijk-doe-v13b-januari.spec.mjs)
test('Gok, kijk, doe: back on the teacher screen the next day, "same class" sends the same start again', async ({ page, mock }) => {
  const t = await start(page, 'route-18-cycli-v10', '2027-01-05T16:00:00+01:00');
  await later(page, 17 * H); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.locator('#tasksame').click(); await expect(page.locator('#tcode')).toHaveText(t.code);
  await expect.poll(() => starts(mock, t.code).length).toBe(2); const [a, b] = starts(mock, t.code); expect(b.data).toEqual(a.data); expect(b.session).toBe(a.session);
});
