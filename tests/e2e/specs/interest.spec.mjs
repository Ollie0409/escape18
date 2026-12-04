// "Ik wil meer weten" (homepage and lessen.html): the dialog posts {action:'interest'} to the backend (Code.gs v2.7, run by the mock)
// and shows what happened: a mail on its way, a repeat of the same lesson, or (since 4 Dec 2026) another lesson within 24 hours for
// the same address, which is stored but not mailed, with the links of that lesson in the dialog. Anything else: the mail button.
import { test, expect, SITE } from '../lib/fixtures.mjs';

async function ask(page, slug, email) {
  await page.locator(`a[data-meer="${slug}"]`).first().click();
  await expect(page.locator('#meer')).toBeVisible();
  await page.fill('#meer-mail', email);
  await page.locator('#meer [data-send]').click();
}
const shown = page => page.locator('#meer [data-panel="done"] [data-done]:visible');

test('one mail per address per 24 hours: other lesson shows its links, same lesson says it was sent @cross', async ({ page, mock }) => {
  await page.goto(SITE());
  await ask(page, 'verzekerd', 'docent@school.nl');
  await expect(page.locator('#meer [data-panel="done"]')).toBeVisible();
  await expect(shown(page)).toHaveCount(2);
  await expect(page.locator('#meer [data-done="sent"]')).toContainText('U ontvangt binnen enkele minuten');
  expect(mock.backend.mails.map(m => m.to)).toEqual(['docent@school.nl']);
  await page.locator('#meer [data-panel="done"] [data-close]').click();

  await ask(page, 'route-18', 'Docent+lob@school.nl');
  await expect(page.locator('#meer [data-done="today"]')).toBeVisible();
  await expect(page.locator('#meer [data-done="sent"]')).toBeHidden();
  await expect(page.locator('#meer [data-meer-les]')).toHaveAttribute('href', 'les/route-18.html');
  await expect(page.locator('#meer [data-meer-docent]')).toHaveAttribute('href', 'route-18/#docent');
  expect(mock.backend.mails).toHaveLength(1);
  expect(mock.backend.interest.slice(1).map(r => [r[3], r[5]])).toEqual([['verzekerd', 'ja'], ['route-18', 'overgeslagen']]);
  await page.locator('#meer [data-panel="done"] [data-close]').click();

  await ask(page, 'verzekerd', 'docent@school.nl');
  await expect(page.locator('#meer [data-done="repeat"]')).toBeVisible();
  await expect(page.locator('#meer [data-done="today"]')).toBeHidden();
  expect(mock.backend.mails).toHaveLength(1);
});

test('backend busy or down: the dialog offers the mail button', async ({ page, mock }) => {
  await page.goto(SITE() + 'lessen.html');
  mock.mode = 'down';
  await ask(page, 'op-kamers', 'docent@school.nl');
  await expect(page.locator('#meer [data-panel="fallback"]')).toBeVisible();
  await expect(page.locator('#meer [data-mailto]')).toHaveAttribute('href', /^mailto:olivierrunge@gmail\.com\?subject=Meer%20informatie%20over%20Op%20kamers/);
});
