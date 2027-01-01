// Feitenbank (23 Dec 2026): hidden page feiten/. Not indexed or linked, works without JavaScript, search and filters, the value for a chosen date,
// downloads, a warning when a fact is out of date, axe in light and dark. The bank itself is tested in tests/feiten/ (Python).
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const URL_ = () => SITE() + 'feiten/', lees = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const BANK = JSON.parse(lees('feiten/download/feitenbank.json')).feiten;
const past = page => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const zien = page => page.locator('.ft:visible').count();

test('feiten: noindex, not in the sitemap, not linked from any page', () => {
  expect(lees('feiten/index.html')).toContain('<meta name="robots" content="noindex">');
  for (const f of ['sitemap.xml', 'index.html', 'lessen.html', 'mbo.html', 'gemeenten.html', 'gereedschap/index.html', 'docenten/index.html', 'lessons.json']) expect(lees(f), f).not.toContain('feiten/index.html');
  for (const f of ['sitemap.xml', 'lessons.json']) expect(lees(f), f).not.toMatch(/escape18\/feiten\//);
});

for (const [w, h] of [[360, 740], [1280, 800]]) test(`feiten: search, theme and date at ${w} px`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h }); await page.goto(URL_());
  await expect(page.locator('#aantal')).toHaveText(BANK.length + ' feiten'); expect(await zien(page)).toBe(BANK.length); expect(await past(page)).toBe(true);
  await page.fill('#q', 'eigen risico verplicht'); await expect(page.locator('#eigen-risico')).toBeVisible(); expect(await zien(page)).toBeLessThan(6);
  await page.click('#wis'); await expect(page.locator('#q')).toBeFocused();
  await page.selectOption('#t', 'wonen'); expect(await zien(page)).toBe(BANK.filter(f => f.thema === 'Wonen en huur').length);
  await page.click('#wis'); await page.fill('#d', '2026-12-23');
  const er = page.locator('#eigen-risico'); // the old amount applies on that day, and the page says when the new one starts
  await expect(er.locator('.ft-w')).toContainText('385'); await expect(er.locator('.ft-p')).toContainText('Vanaf 1 januari 2027 is het €\u00a0400'); await expect(er.locator('.ft-z')).toBeHidden();
  await page.fill('#d', '2027-03-01'); await expect(er.locator('.ft-w')).toContainText('400'); await expect(er.locator('.ft-p')).toBeHidden();
  await expect(page.locator('#ov-schuld-daarna .ft-w')).toContainText('198,65'); await page.fill('#d', '2028-03-01'); await expect(page.locator('#ov-schuld-daarna')).toBeHidden(); await expect(page.locator('#aantal')).toContainText('weten we de waarde op die dag niet');
  await page.click('#wis'); await page.fill('#q', 'zzz'); await expect(page.locator('#geen')).toBeVisible(); expect(await past(page)).toBe(true);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
});

test('feiten: all facts, sources and downloads are there without JavaScript', async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), page = await c.newPage(); await page.goto(URL_());
  expect(await zien(page)).toBe(BANK.length); await expect(page.locator('#filter')).toBeHidden();
  for (const f of BANK) await expect(page.locator(`[id="${f.id}"] .ft-b a`), f.id).toHaveAttribute('href', f.bron_url);
  for (const a of await page.locator('.ft-dl a').all()) expect((await c.request.get(new URL(await a.getAttribute('href'), URL_()).href)).status()).toBe(200);
  await c.close();
});

test('feiten: says so when a period is over or a check is late', async ({ page }) => {
  await page.clock.setFixedTime('2026-12-23T12:00:00+01:00'); await page.goto(URL_()); await expect(page.locator('.ft-oud')).toHaveCount(0);
  await page.clock.setFixedTime('2028-01-06T12:00:00+01:00'); await page.goto(URL_()); await expect(page.locator('#ov-schuld-daarna .ft-oud')).toContainText('Deze periode is voorbij');
  await page.clock.setFixedTime('2027-12-16T12:00:00+01:00'); await page.goto(URL_()); await expect(page.locator('#aanmelden-mbo .ft-oud')).toContainText('nog niet opnieuw nagekeken');
});

for (const colorScheme of ['light', 'dark']) test(`feiten: axe zero violations, ${colorScheme}`, async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 360, height: 740 }, colorScheme, bypassCSP: true }), page = await c.newPage();
  await page.clock.setFixedTime('2027-01-06T12:00:00+01:00'); await page.goto(URL_()); await page.evaluate(AXE);
  for (const d of ['', '2026-12-23']) {
    await page.fill('#d', d);
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map(x => x.id + ' ' + x.nodes[0].target));
    expect(v, d).toEqual([]);
  }
  await c.close();
});
