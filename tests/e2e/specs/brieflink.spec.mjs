// Letter links (?s=CODE, postal mailing March 2027; Code.gs v2.11, assets/brieflink.js): one visit POST per code per browser, ?s= removed
// from the address bar, the code goes with "Ik wil meer weten", and a code that does not match [A-Z0-9]{5} sends nothing.
import { test, expect, SITE } from '../lib/fixtures.mjs';

const visits = mock => mock.posts().filter(r => { try { return JSON.parse(r.body).action === 'visit'; } catch { return false; } });
const rows = mock => mock.backend.visits.slice(1).map(r => [...r]);

test('visit counted once, ?s= stripped, other parameters and hash kept @cross', async ({ page, mock }) => {
  await page.goto(SITE() + '?s=YWB82&x=1#lessen');
  await expect.poll(() => rows(mock).length).toBe(1);
  expect(JSON.parse(visits(mock)[0].body)).toEqual({ action: 'visit', s: 'YWB82', page: '/' });
  expect(rows(mock)[0][1]).toBe('YWB82');
  expect(rows(mock)[0][2]).toBe('/');
  expect(rows(mock)[0]).toHaveLength(3);
  await expect.poll(() => page.evaluate(() => location.search + location.hash)).toBe('?x=1#lessen');
  expect(await page.evaluate(() => localStorage.getItem('e18_s_sent_YWB82'))).toBe('1');
  await page.goto(SITE() + '?s=YWB82'); // same browser, same code again
  await expect.poll(() => page.evaluate(() => location.search)).toBe('');
  await page.waitForTimeout(500);
  expect(visits(mock)).toHaveLength(1);
  expect(rows(mock)).toHaveLength(1);
  await page.goto(SITE() + '?s=ABC12'); // another code counts
  await expect.poll(() => rows(mock).length).toBe(2);
});

test('teacher page counts too, with its own path', async ({ page, mock }) => {
  await page.goto(SITE() + 'docenten/?s=AB12C');
  await expect.poll(() => rows(mock).length).toBe(1);
  expect(rows(mock)[0].slice(1)).toEqual(['AB12C', '/docenten/']);
});

test('Ik wil meer weten carries the code into the interest row', async ({ page, mock }) => {
  await page.goto(SITE() + '?s=YWB82');
  await expect.poll(() => rows(mock).length).toBe(1);
  await page.locator('a[data-meer="verzekerd"]').first().click();
  await page.fill('#meer-mail', 'docent@school.nl');
  await page.locator('#meer [data-send]').click();
  await expect(page.locator('#meer [data-panel="done"]')).toBeVisible();
  const row = mock.backend.interest.slice(1)[0];
  expect(row[3]).toBe('verzekerd');
  expect(row[6]).toBe('YWB82');
});

test('interest without a code stays as before (6 cells)', async ({ page, mock }) => {
  await page.goto(SITE());
  await page.locator('a[data-meer="verzekerd"]').first().click();
  await page.fill('#meer-mail', 'docent@school.nl');
  await page.locator('#meer [data-send]').click();
  await expect(page.locator('#meer [data-panel="done"]')).toBeVisible();
  expect(mock.backend.interest.slice(1)[0]).toHaveLength(6);
  expect(visits(mock)).toHaveLength(0);
});

for (const bad of ['ywb82', 'YWB8', 'YWB822', 'YW%2082', '<b>']) {
  test('invalid code ' + bad + ': no request, nothing stored', async ({ page, mock }) => {
    await page.goto(SITE() + '?s=' + bad);
    await page.waitForTimeout(600);
    expect(mock.posts()).toHaveLength(0);
    expect(mock.backend.visits).toHaveLength(0);
    expect(await page.evaluate(() => localStorage.getItem('e18_s'))).toBeNull();
  });
}

test('older backend (no action visit in the answer): page works, retried on the next visit with a code', async ({ page, mock }) => {
  await page.route(/script\.google\.com/, route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"ignored":1}' }));
  await page.goto(SITE() + '?s=YWB82');
  await expect(page.locator('h1').first()).toBeVisible();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => localStorage.getItem('e18_s_sent_YWB82'))).toBeNull();
});

test.describe('backend down or storage blocked: silent', () => {
  test.use({ mockMode: 'down' });
  test('down: no error on the page, address still cleaned', async ({ page }) => {
    await page.goto(SITE() + '?s=YWB82');
    await expect(page.locator('h1').first()).toBeVisible();
    await expect.poll(() => page.evaluate(() => location.search)).toBe('');
  });
});
test.describe('storage blocked', () => {
  test.use({ storageMode: 'blocked' });
  test('no storage: still one request, no error', async ({ page, mock }) => {
    await page.goto(SITE() + '?s=YWB82');
    await expect.poll(() => rows(mock).length).toBe(1);
    await expect(page.locator('h1').first()).toBeVisible();
  });
});
