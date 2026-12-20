// Storage: both storages blocked (old Safari private mode, cookies blocked), only localStorage blocked, quota full.
// The lesson, the teacher screen and (with Ja) sending must still work; the memory queue takes over.
import { test, expect, SITE, teacherStart, playLesson, lessonData, playOldEngine } from '../lib/fixtures.mjs';

// puzzles a pair plays without bonus (Route 18 v1.2: the bonus puzzles are only offered to pairs ahead of time; playLesson skips them)
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.filter(Q => !Q.bonus).length, 0);

for (const storageMode of ['blocked', 'throwing-local', 'full']) {
  test.describe(`storage ${storageMode}`, () => {
    test.use({ storageMode });

    test(`teacher Ja and a pair play Route 18; every answer reaches the backend @cross`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, 'route-18');
      expect(t.code).toMatch(/^[A-Z2-9]{5}$/);
      const p = await context.newPage();
      await p.goto(t.link);
      const L = await lessonData(p);
      await playLesson(p, L, { feedback: true });
      await expect(p.locator('.esc-take, .v13-win').first()).toBeVisible(); // Route 18 v1.3: the end screen in three steps
      await p.evaluate(() => window.E18Log.flush());
      await expect.poll(() => mock.backend.events().filter(e => e.type === 'answer').length, { timeout: 30000 }).toBe(nQ(L));
      const ev = mock.backend.events();
      expect(new Set(ev.map(e => e.eid)).size).toBe(ev.length);
    });

    test(`teacher reload keeps the class only where storage allows`, async ({ page, mock }) => {
      const t = await teacherStart(page, 'verzekerd');
      page.on('dialog', d => d.accept());
      await page.reload();
      const code = await page.locator('#tcode').count() ? (await page.locator('#tcode').textContent()).trim() : '';
      test.info().annotations.push({ type: 'result', description: `${storageMode}: after reload the class code is ${code ? 'kept' : 'gone (new start needed)'}` });
      if (storageMode === 'throwing-local') expect(code, 'sessionStorage still works').toBe(t.code);
      if (storageMode === 'blocked' || storageMode === 'full') expect([t.code, '']).toContain(code);
    });

    test(`eerste-maand (old engine) plays to the end`, async ({ page, context }) => {
      await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = true; });
      await page.goto(SITE() + 'eerste-maand/');
      await page.click('[data-action="start:ESC-MAAND:basis"]');
      await playOldEngine(page, { stopAt: /^p18-open$/ });
      await expect(page.locator('main')).toContainText(/ontsnapt/i);
    });
  });
}
