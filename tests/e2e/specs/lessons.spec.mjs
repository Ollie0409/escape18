// Smoke test of all 17 lessons in lessons.json: the pupil page loads without errors, the teacher route works, a pair plays to the end with
// a Ja code and the backend gets every answer once. eerste-maand runs on the older engine (own flow below).
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty, playOldEngine, oldEngineData } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { REPO } from '../lib/servers.mjs';

const LESSONS = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8')).lessons.map(l => l.slug);
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.length, 0);

for (const slug of LESSONS.filter(s => s !== 'eerste-maand')) {
  test(`${slug}: teacher Ja, a pair plays every room, backend gets each answer once`, async ({ page, context, mock }) => {
    const t = await teacherStart(page, slug);
    const p = await context.newPage();
    await p.goto(t.link);
    const L = await lessonData(p);
    expect(L.slug).toBe(slug);
    const seen = await playLesson(p, L, { feedback: true });
    expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
    await waitQueueEmpty(p);
    const ev = mock.backend.events().filter(e => e.session !== mock.backend.events()[0].session);
    expect(ev.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
    expect(ev.filter(e => e.type === 'room')).toHaveLength(L.rooms.length);
    expect(ev.filter(e => e.type === 'lock' && e.data.opened)).toHaveLength(1);
    expect(new Set(ev.map(e => e.product))).toEqual(new Set(['escape18-' + slug]));
    // every question id the engine logs is one the backend accepts (no event dropped as invalid)
    expect(mock.posts().every(r => !/"ignored":[1-9]/.test(r.response || ''))).toBe(true);
  });
}

test.describe('eerste-maand (older engine)', () => {
  test.beforeEach(async ({ context }) => { await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = true; }); });

  test('pupil: hub, start check, all rooms right, lock, end check @cross', async ({ page, mock }) => {
    await page.goto(SITE() + 'eerste-maand/');
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    const done = await playOldEngine(page, { stopAt: /^p18-open$/ });
    expect(done.filter(a => a.startsWith('esc-note:'))).toHaveLength(4);
    await expect(page.locator('main')).toContainText(/ontsnapt/i);
    await expect(page.locator('main')).toContainText('Aan het eind 4 van 4 goed');
    expect(mock.requests, 'no code: nothing sent').toEqual([]);
  });

  test('teacher Ja via "Voor de docent", pupil joins by link: events stored once @cross', async ({ page, context, mock }) => {
    await page.goto(SITE() + 'eerste-maand/');
    await page.click('[data-action="view:teach"]');
    await page.click('[data-action="t-share:ja"]');
    const code = (await page.locator('main').innerText()).match(/Klascode ([A-Z2-9]{5})/)[1];
    const link = (await page.locator('main').innerText()).match(/https?:\/\/\S+\?klas=[A-Z2-9]{5}\S*/)[0];
    expect(link).toContain('?klas=' + code);
    const p = await context.newPage();
    await p.goto(link);
    await p.click('[data-action="start:ESC-MAAND:basis"]');
    await playOldEngine(p, { stopAt: /^p18-open$/ });
    await p.waitForFunction(() => { try { return JSON.parse(localStorage.getItem('e18q') || '[]').length === 0; } catch (e) { return true; } }, null, { timeout: 30000 });
    const ev = mock.backend.events().filter(e => e.cls === code && e.type === 'answer');
    expect(ev).toHaveLength(14);
    expect(new Set(mock.backend.events().map(e => e.eid)).size).toBe(mock.backend.events().length);
  });

  test('teacher Nee: digit code, pupil plays, nothing sent', async ({ page, context, mock }) => {
    await page.goto(SITE() + 'eerste-maand/');
    await page.click('[data-action="view:teach"]');
    await page.click('[data-action="t-share:nee"]');
    const code = (await page.locator('main').innerText()).match(/Klascode ([2-9]{5})/)[1];
    const p = await context.newPage();
    await p.goto(SITE() + 'eerste-maand/');
    await p.click('[data-action="start:ESC-MAAND:basis"]');
    await playOldEngine(p, { typeCode: code, stopAt: /^p18-open$/ });
    await p.waitForTimeout(1500);
    expect(mock.requests).toEqual([]);
  });

  test('wrong answers first, then right: still escapes', async ({ page, mock }) => {
    await page.goto(SITE() + 'eerste-maand/?klas=KLSAB');
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    await playOldEngine(page, { wrongFirst: true, stopAt: /^p18-open$/ });
    await expect(page.locator('main')).toContainText(/ontsnapt/i);
    await page.waitForFunction(() => { try { return JSON.parse(localStorage.getItem('e18q') || '[]').length === 0; } catch (e) { return true; } }, null, { timeout: 30000 });
    const ans = mock.backend.events().filter(e => e.type === 'answer');
    expect(ans).toHaveLength(14);
    expect(ans.every(e => e.data.first === false)).toBe(true);
  });

  test('reading gate: answers unlock after the document is opened and read', async ({ page, context }) => {
    await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = false; });
    await page.goto(SITE() + 'eerste-maand/');
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    await page.click('[data-action="esc-chk-go"]');
    const X = await oldEngineData(page);
    for (let k = 0; k < 4; k++) { const q = (await page.locator('[data-action^="esc-chk:start:"]').first().getAttribute('data-action')).split(':')[2]; await page.click(`[data-action="esc-chk:start:${q}:${X.CHK[q]}"]`); }
    await page.click('[data-action="esc-begin"]');
    await page.click('[data-action^="rd-open:"]');
    await expect(page.locator('[data-action="esc-pick:actie:s5"]')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('[data-action="esc-pick:actie:s5"]')).not.toHaveAttribute('aria-disabled', 'true', { timeout: 60000 });
  });

  // M-EM-DOCENT (REPORT.md): the teacher page, lessen.html and les/eerste-maand.html link to eerste-maand/#docent, but this engine ignores
  // #docent and shows the pupil hub. Its pupil link also keeps the teacher's hash (#docent). Expected to fail until the engine is fixed.
  test('eerste-maand/#docent opens the teacher screen', async ({ page }) => {
    await page.goto(SITE() + 'eerste-maand/#docent');
    await expect(page.locator('[data-action="t-share:ja"]')).toBeVisible({ timeout: 3000 });
  });
  test('pupil link from the teacher screen carries no #docent (known bug)', async ({ page }) => {
    test.fail(true, 'L-EM-LINKHASH');
    await page.goto(SITE() + 'eerste-maand/#docent');
    const teach = page.locator('[data-action="view:teach"]');
    if (await teach.isVisible().catch(() => false)) await teach.click();
    await page.click('[data-action="t-share:ja"]');
    const link = (await page.locator('main').innerText()).match(/https?:\/\/\S+\?klas=[A-Z2-9]{5}\S*/)[0];
    expect(link).not.toContain('#');
  });

  // H-EM-ANSWERS (REPORT.md): the readiness review's R3, fixed in the topic engine (#docent route) but open here: from a pupil link,
  // "Voor de docent" > "Toon antwoorden" > "Ik ben de docent" shows the lock code and every answer. Fails until the engine is fixed.
  test('a pupil link offers no way to the answers (known bug)', async ({ page }) => {
    test.fail(true, 'H-EM-ANSWERS');
    await page.goto(SITE() + 'eerste-maand/?klas=ABCDE');
    await expect(page.locator('[data-action="view:teach"]')).toHaveCount(0, { timeout: 3000 });
  });
});
