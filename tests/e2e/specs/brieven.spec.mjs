// "Wat wil deze brief?": hidden proof of one method (five questions) in three countries. Built by tools/lesfabriek/brieven.py.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const DIR = path.join(REPO, 'brieven');
const FILES = ['nederland', 'vlaanderen', 'deutschland'];
const url = f => pathToFileURL(path.join(DIR, f + '.html')).href;

for (const f of FILES) {
  test(`brieven: ${f}, all eight letters by keyboard, the marked text holds the answer, no requests, fits the board`, async ({ page }) => {
    const out = [];
    page.on('request', r => { if (!/^(file|data):/.test(r.url())) out.push(r.url()); });
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(url(f));
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    for (let n = 0; n < 8; n++) {
      await page.locator('#start .pick button').nth(n).click();
      const seen = page.locator('.screen:not([hidden])');
      for (let q = 0; q < 5; q++) {
        await page.keyboard.press('Space');
        await expect(seen).toHaveClass(/ask/);
        await expect(seen.locator('.hit')).toHaveCount(0);
        await expect(seen.locator('.where')).toBeVisible();
        expect(await seen.locator('.letter .n').count()).toBeGreaterThanOrEqual(6);
        await page.keyboard.press('Space');
        await expect(seen).toHaveClass(/reveal/);
        await expect(seen.locator('.ans')).toBeVisible();
        await expect(seen.locator('.why')).toBeVisible();
        // the numbers on the answer are the numbers of the marked parts; no number is a fist
        const marked = await seen.locator('.letter .nr:has(.hit) > .n').allInnerTexts();
        const said = (await seen.locator('.place').innerText()).match(/\d+/g) || [];
        expect(said, `${f} letter ${n + 1} question ${q + 1}`).toEqual(marked);
        const over = await page.evaluate(() => [document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth]);
        expect(over, `${f} letter ${n + 1} question ${q + 1}`).toEqual([0, 0]);
      }
      await page.keyboard.press('Space');
      await page.keyboard.press('Space');
      await expect(seen).toHaveAttribute('data-last', '');
      await page.keyboard.press('Space');
      await expect(page.locator('#start')).toBeVisible();
    }
    expect(out).toEqual([]);
  });

  test(`brieven: ${f}, phone without horizontal scroll, eleven pages on paper, Word file, no dashes`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url(f));
    const wide = await page.evaluate(() => [...document.querySelectorAll('.screen')].map((s, i, all) => {
      all.forEach(x => { x.hidden = x !== s; });
      return document.documentElement.scrollWidth - innerWidth;
    }).filter(x => x > 0));
    expect(wide).toEqual([]);
    expect(fs.readFileSync(path.join(DIR, f + '.pdf'), 'latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(11);
    expect(fs.statSync(path.join(DIR, f + '.docx')).size).toBeGreaterThan(10000);
    expect(await page.locator('body').innerText()).not.toMatch(/[\u2012-\u2015]/);
  });
}

for (const f of FILES) {
  test(`brieven: ${f}, the maker: mark, board, save, open again, print, nothing sent`, async ({ page }) => {
    const out = [], errors = [];
    page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) out.push(r.url()); });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url(f + '-eigen-brief'));
    const text = page.locator('#text');
    await text.fill('Beste Sam,\nKom op 3 mei naar het loket.\nNeem je pas mee.');
    await page.click('#lock');
    await expect(page.locator('#step2')).toBeVisible();
    await page.click('#b2');
    await expect(page.locator('#msg')).not.toBeEmpty();
    await text.evaluate(t => t.setSelectionRange(t.value.indexOf('3 mei'), t.value.indexOf('3 mei') + 6));
    await page.click('#b2');
    await expect(page.locator('#q2')).toHaveText('3 mei');
    // changing the text keeps an answer that is still there
    await page.click('#edit');
    await text.fill('Beste Sam,\nKom graag op 3 mei naar het loket.');
    await page.click('#lock');
    await expect(page.locator('#q2')).toHaveText('3 mei');
    await page.click('#go');
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await expect(page.locator('#bl .hit')).toHaveText('3 mei');
    await expect(page.locator('#bw')).toHaveText(/ 2$/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#board')).toBeHidden();
    const [file] = await Promise.all([page.waitForEvent('download'), page.click('#sv')]);
    const saved = await file.path();
    await page.reload();
    await expect(text).toHaveValue('');
    await page.setInputFiles('#fi', { name: 'brief.json', mimeType: 'application/json', buffer: fs.readFileSync(saved) });
    await expect(page.locator('#q2')).toHaveText('3 mei');
    await page.setInputFiles('#fi', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
    await expect(page.locator('#msg')).not.toBeEmpty();
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#sl')).toContainText('3 mei');
    await expect(page.locator('main')).toBeHidden();
    expect([out, errors]).toEqual([[], []]);
  });
}

test('brieven: the Flemish version is the Dutch one plus a short word list', () => {
  const d = JSON.parse(fs.readFileSync(path.join(REPO, 'tools/lesfabriek/brieven.json'), 'utf8'));
  expect(d.vl.base).toBe('nl');
  expect(d.vl.letters).toBeUndefined();
  expect(d.vl.replace.length).toBeLessThanOrEqual(30);
});

test('brieven: nothing else of the site links to it', () => {
  for (const f of ['index.html', 'sitemap.xml', 'lessons.json', 'docenten/index.html']) {
    const p = path.join(REPO, f);
    if (fs.existsSync(p)) expect(fs.readFileSync(p, 'utf8'), f).not.toMatch(/brieven\//);
  }
});
