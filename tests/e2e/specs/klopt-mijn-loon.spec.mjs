// Klopt mijn loon? (23 Dec 2026): hidden page klopt-mijn-loon/. One play per width, privacy (nothing stored, nothing loaded besides the page),
// axe in light and dark, the date warning from 1 July 2027, and the QR code on the printed sheets. The sums are tested in tests/klopt-mijn-loon/.
import { test, expect, SITE, decodeQr } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const URL_ = () => SITE() + 'klopt-mijn-loon/', LIVE = 'https://ollie0409.github.io/escape18/klopt-mijn-loon/';
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const kies = (page, naam, w) => page.locator(`input[name="${naam}"][value="${w}"]`).check({ force: true });
const past = page => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test('klopt-mijn-loon: noindex, not in the sitemap, not linked from any page', () => {
  expect(fs.readFileSync(path.join(REPO, 'klopt-mijn-loon/index.html'), 'utf8')).toContain('<meta name="robots" content="noindex">');
  for (const f of ['sitemap.xml', 'index.html', 'lessen.html', 'mbo.html', 'gereedschap/index.html', 'docenten/index.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).not.toContain('klopt-mijn-loon');
});

for (const [w, h] of [[360, 640], [1280, 800]]) test(`klopt-mijn-loon: play at ${w} px`, async ({ page }) => {
  const urls = new Set(); page.on('request', r => urls.add(r.url()));
  await page.setViewportSize({ width: w, height: h }); await page.goto(URL_());
  const kop = page.locator('#uit-h'), check = page.getByRole('button', { name: 'Check mijn loon' });
  await check.click(); await expect(page.locator('#e-lft')).toHaveText('Kies je leeftijd.');
  await kies(page, 'lft', '18'); await kies(page, 'per', '2027');
  await page.fill('#uurloon', '7,50'); await page.press('#uurloon', 'Enter');
  await expect(kop).toHaveText('Dit lijkt onder het minimum. Vraag het na.'); await expect(kop).toBeFocused();
  await expect(page.locator('#uit-p')).toContainText('€\u00a02,06'); await expect(page.locator('#msg')).toHaveValue(/€\u00a09,56/);
  await page.fill('#uurloon', '9,56'); await expect(page.locator('#uit')).toBeHidden(); // never an old verdict beside new input
  await check.click(); await expect(kop).toHaveText('Ja, dit is minstens het minimum.'); await expect(page.locator('#uit-m')).toBeHidden();
  await page.check('#jarig'); await page.fill('#uurloon', '7.65'); await check.click(); await expect(kop).toHaveText('Dat hangt ervan af.');
  await page.click('#wissel'); await page.fill('#bruto', '306,00'); await page.fill('#uren', '40'); await page.fill('#na', '30'); await check.click();
  await expect(page.locator('#uit-p')).toContainText('€\u00a057,30'); expect(await past(page)).toBe(true);
  await page.fill('#uren', '0'); await check.click(); await expect(page.locator('#e-uren')).toBeVisible(); await expect(page.locator('#uit')).toBeHidden();
  await page.reload(); await expect(page.locator('#uurloon')).toHaveValue('');
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
  expect([...urls]).toEqual([URL_()]);
});

for (const colorScheme of ['light', 'dark']) test(`klopt-mijn-loon: axe zero violations, ${colorScheme}`, async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 360, height: 640 }, colorScheme, bypassCSP: true }), page = await c.newPage();
  await page.goto(URL_()); await page.evaluate(AXE);
  await kies(page, 'lft', '17'); await kies(page, 'per', '2027');
  for (const loon of ['5,92', '8,00']) {
    await page.fill('#uurloon', loon); await page.press('#uurloon', 'Enter');
    await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map(x => x.id + ' ' + x.nodes[0].target));
    expect(v, loon).toEqual([]); expect(await past(page)).toBe(true);
  }
  await c.close();
});

test('klopt-mijn-loon: warns from 1 July 2027 that the amounts are old', async ({ page }) => {
  await page.clock.setFixedTime('2027-06-30T12:00:00+02:00'); await page.goto(URL_()); await expect(page.locator('#oud')).toBeHidden();
  await page.clock.setFixedTime('2027-07-01T12:00:00+02:00'); await page.goto(URL_()); await expect(page.locator('#oud')).toBeVisible();
});

test('klopt-mijn-loon: the QR code on both sheets opens the page', async ({ page }) => {
  for (const f of ['werkblad', 'docent']) {
    await page.goto(SITE() + 'tools/klopt-mijn-loon-' + f + '.html');
    expect(await decodeQr(page.locator('svg.qr')), f).toBe(LIVE);
  }
});
