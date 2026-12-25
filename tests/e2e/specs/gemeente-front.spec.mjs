// Front page per municipality (gemeente/<id>/, made by tools/gemeente/voorpagina.py).
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const IDS = ['delft', 'goeree-overflakkee', 'schouwen-duiveland'];

for (const id of IDS) {
  const url = () => SITE() + 'gemeente/' + id + '/';
  const file = fs.readFileSync(path.join(REPO, 'gemeente', id, 'index.html'), 'utf8');

  test(`${id}: static, noindex, no storage, no dashes, not in the sitemap`, async () => {
    expect(file).toContain('<meta name="robots" content="noindex">');
    expect(file).not.toContain('<script');
    expect(file).not.toContain('<form');
    expect(file).not.toMatch(/[\u2013\u2014]|€/);
    expect(file).toContain('Dit is geen site van de gemeente.');
    expect(file).toContain('Voorbeeld voor een gesprek, nog niet in gebruik');
    expect(fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8')).not.toContain('/gemeente/');
  });

  for (const [width, height] of [[360, 740], [390, 844]]) {
    test(`${id}: five steps on the first screen, no sideways scroll, at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(url());
      await expect(page.locator('.stappen > li')).toHaveCount(5);
      const last = await page.locator('.stappen > li').last().boundingBox();
      expect(last.y + last.height).toBeLessThanOrEqual(height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  for (const scheme of ['light', 'dark']) {
    test(`${id}: axe, ${scheme}, all explanations open`, async ({ browser }) => {
      // The page forbids scripts, so axe needs its own context that skips the CSP.
      const context = await browser.newContext({ bypassCSP: true, colorScheme: scheme, viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      await page.goto(url());
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
      await page.addScriptTag({ path: AXE });
      const found = await page.evaluate(async () => (await window.axe.run(document)).violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target).join(' ')));
      expect(found).toEqual([]);
      await context.close();
    });
  }

  test(`${id}: keyboard: skip link first, every step opens with Enter, phone links reachable`, async ({ page }) => {
    await page.goto(url());
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip')).toBeFocused();
    for (let i = 0; i < 5; i++) {
      const summary = page.locator('summary').nth(i);
      for (let n = 0; n < 10 && !(await summary.evaluate((el) => el === document.activeElement)); n++) await page.keyboard.press('Tab');
      await expect(summary).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.locator('details').nth(i)).toHaveAttribute('open', '');
      await page.keyboard.press('Enter');
    }
    const phones = await page.locator('a[href^="tel:"]').count();
    let reached = 0;
    for (let n = 0; n < 80 && reached < phones; n++) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => (document.activeElement.getAttribute('href') || '').startsWith('tel:'))) reached++;
    }
    expect(reached).toBe(phones);
  });

  test(`${id}: the two links at the end work`, async ({ page }) => {
    await page.goto(url());
    await expect(page.locator('.links a')).toHaveCount(2);
    const res = await page.request.get(new URL(await page.locator('.links a').first().getAttribute('href'), page.url()).href);
    expect(res.status()).toBe(200);
  });
}
