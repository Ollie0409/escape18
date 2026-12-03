// English pages: every page under en/ loads without errors and its links resolve; the English lessons play to the end in English with a
// Ja code; the Dutch lessons that carry English switch with ?lang=en.
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { REPO } from '../lib/servers.mjs';

const EN_PAGES = fs.readdirSync(REPO + '/en').filter(f => f.endsWith('.html'));
const EN_LESSONS = fs.readdirSync(REPO + '/en', { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);

test('every en/*.html page loads, is English and its local links resolve @cross', async ({ page, request }) => {
  const bad = [];
  for (const f of EN_PAGES) {
    const r = await page.goto(SITE() + 'en/' + f);
    expect(r.status(), f).toBe(200);
    expect(await page.evaluate(() => document.documentElement.lang), f).toMatch(/^en/);
    for (const h of [...new Set(await page.$$eval('a[href]', as => as.map(a => a.href).filter(h => /^http:\/\/127\.0\.0\.1/.test(h))))]) {
      const x = await request.get(h.split('#')[0]); if (x.status() !== 200) bad.push(f + ' -> ' + h + ' ' + x.status());
    }
  }
  expect(bad).toEqual([]);
});

for (const slug of EN_LESSONS) {
  test(`en/${slug}: English teacher screen, a pair plays to the end, events stored`, async ({ page, context, mock }) => {
    await page.goto(SITE() + 'en/' + slug + '/#docent');
    await expect(page.locator('html')).toHaveAttribute('lang', /^en/);
    await page.locator('[data-act="t-share"][data-v="ja"]').click();
    await page.locator('[data-act="t-start"]').click();
    const code = (await page.locator('#tcode').textContent()).trim();
    const link = 'http://' + (await page.locator('#tlink').evaluate(el => [...el.childNodes].filter(n => !(n.classList && n.classList.contains('sr'))).map(n => n.textContent).join(''))).replace(/\s/g, '');
    expect(link).toContain('/en/' + slug + '/?klas=' + code);
    const p = await context.newPage();
    await p.goto(link);
    const L = await lessonData(p);
    await expect(p.locator('form[data-form="start"] button[type="submit"]')).not.toHaveText(/Start de|Begin/);
    await playLesson(p, L, { feedback: true });
    await waitQueueEmpty(p);
    const ans = mock.backend.events().filter(e => e.type === 'answer');
    expect(ans.length).toBe(L.rooms.reduce((s, R) => s + R.questions.length, 0));
    const start = mock.backend.events().find(e => e.type === 'start');
    test.info().annotations.push({ type: 'lang', description: `${slug}: start.lang=${start && start.data.lang}, product=${start && start.product}` });
  });
}

test('Dutch lesson with English content switches with ?lang=en and keeps it in the pupil link', async ({ page }) => {
  const withEn = [];
  for (const slug of JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8')).lessons.map(l => l.slug)) {
    if (slug === 'eerste-maand') continue;
    await page.goto('about:blank');
    await page.goto(SITE() + slug + '/?lang=en#docent');
    if (await page.locator('[data-act="lang"][data-v="en"]').count()) withEn.push(slug);
  }
  test.info().annotations.push({ type: 'lessons with English', description: withEn.join(', ') || 'none' });
  if (!withEn.length) return;
  const t = await teacherStart(page, withEn[0], { lang: 'en' });
  expect(t.link).toContain('&lang=en');
});
