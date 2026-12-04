// ict-test.html (added 4 Dec 2026): a client-only self-test for ICT admins. Nothing is requested until the button is pressed; then one GET
// without body or query goes to each Google domain (mocked here), and the page shows green or red per domain.
import { test, expect, SITE } from '../lib/fixtures.mjs';

test('ict-test: nothing is sent before the button; the test sends only bodiless GETs to robots.txt and shows three greens', async ({ page, mock }) => {
  await page.goto(SITE() + 'ict-test.html');
  await expect(page.locator('h1')).toContainText('ICT-zelftest');
  await expect(page.locator('#ict-uitslag')).toContainText('nog niet gedraaid');
  expect(mock.requests, 'no request to Google on page load').toHaveLength(0);
  await page.locator('#ict-start').click();
  for (const d of ['github', 'gas', 'guc']) await expect(page.locator(`tr[data-dom="${d}"] .ict-st`)).toHaveAttribute('data-state', 'ok');
  await expect(page.locator('#ict-uitslag')).toContainText('Groen: alle drie');
  const urls = mock.requests.map(r => r.method + ' ' + r.url);
  expect(urls.sort()).toEqual(['GET https://script.google.com/robots.txt', 'GET https://script.googleusercontent.com/robots.txt']);
  expect(mock.requests.every(r => !r.body)).toBe(true);
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => !/^e18-theme$/.test(k)))).toEqual([]);
  await expect(page.locator('#ict-start')).toHaveText('Test opnieuw');
});

for (const [mode, label] of [['blocked', 'blocked (connection refused)'], ['timeout', 'no answer (times out)']]) {
  test(`ict-test: Google ${label}: red per Google domain, github.io green, advice says only github.io is needed`, async ({ page, mock }) => {
    test.setTimeout(30000);
    mock.mode = mode; mock.delayMs = 15000;
    await page.goto(SITE() + 'ict-test.html');
    await page.locator('#ict-start').click();
    await expect(page.locator('tr[data-dom="github"] .ict-st')).toHaveAttribute('data-state', 'ok', { timeout: 15000 });
    for (const d of ['gas', 'guc']) await expect(page.locator(`tr[data-dom="${d}"] .ict-st`)).toHaveAttribute('data-state', 'fail', { timeout: 15000 });
    await expect(page.locator('tr[data-dom="gas"] .ict-st')).toContainText(/Niet bereikbaar|Geen antwoord/);
    await expect(page.locator('#ict-uitslag')).toContainText('Bij Nee deelt u niets: dan is alleen ollie0409.github.io nodig', { timeout: 15000 });
    await expect(page.locator('tr[data-dom="gas"] .ict-uitleg')).toContainText('Nee');
  });
}

test('ict-test: only one Google domain blocked is reported per domain', async ({ page, context, mock }) => {
  await context.route('https://script.googleusercontent.com/**', r => r.abort('blockedbyclient'));
  await page.goto(SITE() + 'ict-test.html');
  await page.locator('#ict-start').click();
  await expect(page.locator('tr[data-dom="gas"] .ict-st')).toHaveAttribute('data-state', 'ok');
  await expect(page.locator('tr[data-dom="guc"] .ict-st')).toHaveAttribute('data-state', 'fail');
  await expect(page.locator('#ict-uitslag')).toContainText('script.googleusercontent.com niet');
});
