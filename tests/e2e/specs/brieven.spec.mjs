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
  test(`brieven: ${f}, every letter by keyboard, the marked text holds the answer, no requests, fits the board`, async ({ page }) => {
    const out = [];
    page.on('request', r => { if (!/^(file|data):/.test(r.url())) out.push(r.url()); });
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(url(f));
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    for (let n = 0; n < 4; n++) {
      await page.locator('#start .pick button').nth(n).click();
      const seen = page.locator('.screen:not([hidden])');
      for (let q = 0; q < 5; q++) {
        await page.keyboard.press('Space');
        await expect(seen).toHaveClass(/ask/);
        await expect(seen.locator('.hit')).toHaveCount(0);
        const options = await seen.locator('.opts li').allInnerTexts();
        expect(options.length).toBeGreaterThanOrEqual(2);
        await page.keyboard.press('Space');
        await expect(seen).toHaveClass(/reveal/);
        await expect(seen.locator('.opts li.yes')).toHaveCount(1);
        await expect(seen.locator('.why')).toBeVisible();
        if (!(n === 3 && q === 4)) expect(await seen.locator('.hit').count()).toBeGreaterThan(0);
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

  test(`brieven: ${f}, phone without horizontal scroll, six pages on paper, Word file, no dashes`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url(f));
    const wide = await page.evaluate(() => [...document.querySelectorAll('.screen')].map((s, i, all) => {
      all.forEach(x => { x.hidden = x !== s; });
      return document.documentElement.scrollWidth - innerWidth;
    }).filter(x => x > 0));
    expect(wide).toEqual([]);
    expect(fs.readFileSync(path.join(DIR, f + '.pdf'), 'latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(6);
    expect(fs.statSync(path.join(DIR, f + '.docx')).size).toBeGreaterThan(10000);
    expect(await page.locator('body').innerText()).not.toMatch(/[\u2012-\u2015]/);
  });
}

test('brieven: the Flemish version is the Dutch one plus a short word list', () => {
  const d = JSON.parse(fs.readFileSync(path.join(REPO, 'tools/lesfabriek/brieven.json'), 'utf8'));
  expect(d.vl.base).toBe('nl');
  expect(d.vl.letters).toBeUndefined();
  expect(d.vl.replace.length).toBeLessThanOrEqual(25);
});

test('brieven: nothing else of the site links to it', () => {
  for (const f of ['index.html', 'sitemap.xml', 'lessons.json', 'docenten/index.html']) {
    const p = path.join(REPO, f);
    if (fs.existsSync(p)) expect(fs.readFileSync(p, 'utf8'), f).not.toMatch(/brieven\//);
  }
});
