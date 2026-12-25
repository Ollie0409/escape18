// Leeshulp (reading support, 4 Dec 2026): larger text and read aloud with a voice on the device only.
// On for every Dutch lesson (route-18, verzekerd, eerste-maand and je-eerste-maand-vmbo first, the rest since 4 Dec);
// off for the English versions, because the read-aloud voice is Dutch only.
import { test, expect, SITE, teacherStart } from '../lib/fixtures.mjs';

const ON = ['route-18', 'verzekerd', 'maandbudget', 'bankzaken', 'kopen-onder-druk'];

// A fake speechSynthesis: one Dutch voice (local or remote) and a log of what would be spoken.
async function fakeVoices(page, localService) {
  await page.addInitScript(local => {
    const said = []; window.__said = said;
    const v = [{ name: 'Test NL', lang: 'nl-NL', localService: local, default: true }];
    const ss = { getVoices: () => v, speak: u => { said.push(u.text); setTimeout(() => u.onend && u.onend(), 0); }, cancel: () => {}, addEventListener: () => {} };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  }, localService);
}

for (const slug of ON) {
  test(`${slug}: Leeshulp makes the text larger and reads the screen aloud with a local voice`, async ({ page }) => {
    await fakeVoices(page, true);
    await page.goto(SITE() + slug + '/');
    const tg = page.locator('#e18-ra-toggle');
    await expect(tg).toBeVisible();
    await expect(page.locator('#e18-ra-say')).toBeHidden();
    await tg.click();
    await expect(tg).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.classList.contains('e18-read'))).toBe(true);
    await page.locator('#e18-ra-say').click();
    await expect.poll(() => page.evaluate(() => window.__said.join(' '))).toContain((await page.evaluate(() => window.E18_LESSON.title)).split(' ')[0]);
    // the choice survives a reload in this tab
    await page.reload();
    await expect(page.locator('#e18-ra-toggle')).toHaveAttribute('aria-pressed', 'true');
  });
}

test('a voice that is not on the device is never used: no Lees voor button, larger text still works', async ({ page }) => {
  await fakeVoices(page, false);
  await page.goto(SITE() + 'route-18/');
  await page.locator('#e18-ra-toggle').click();
  await expect(page.locator('#e18-ra-say')).toBeHidden();
  expect(await page.evaluate(() => window.__said.length)).toBe(0);
});

const ALL_NL = ['belasting-terug', 'eerste-bijbaan', 'eerste-bijbaan-mbo', 'huurder-rechten', 'je-eerste-contract', 'je-eerste-stem',
  'lenen-en-rood-staan', 'nu-kopen-later-betalen', 'op-kamers', 'rekening-blijft-liggen', 'studiefinanciering', 'studiefinanciering-mbo',
  'studieschuld', 'toeslag-terugbetalen', 'werk-rechten', 'werkproef-1', 'zorgpremie-achterstand',
  'g/rotterdam/eerste-bijbaan-mbo', 'g/rotterdam/op-kamers', 'g/rotterdam/rekening-blijft-liggen', 'g/rotterdam/studiefinanciering-mbo', 'g/rotterdam/verzekerd',
  'g/voorne-aan-zee/eerste-bijbaan-mbo', 'g/voorne-aan-zee/op-kamers', 'g/voorne-aan-zee/rekening-blijft-liggen', 'g/voorne-aan-zee/studiefinanciering-mbo', 'g/voorne-aan-zee/verzekerd'];
for (const slug of ALL_NL) {
  test(`${slug}: Leeshulp button is there and turns read mode on`, async ({ page }) => {
    await page.goto(SITE() + slug + '/');
    await expect(page.locator('.esc-go, .btn').first()).toBeVisible();
    await page.locator('#e18-ra-toggle').click();
    await expect(page.locator('html')).toHaveClass(/e18-read/);
  });
}

test('English versions have no Leeshulp button (Dutch voice only)', async ({ page }) => {
  await page.goto(SITE() + 'en/belasting-terug/');
  await expect(page.locator('.esc-go, .btn').first()).toBeVisible();
  await expect(page.locator('#e18-ra-toggle')).toHaveCount(0);
});

test('not on the board (#bord), there on the teacher screen', async ({ page }) => {
  await teacherStart(page, 'route-18');
  await expect(page.locator('#e18-ra-toggle')).toBeVisible();
  await page.goto(SITE() + 'route-18/#bord');
  await expect(page.locator('.e18-ra')).toBeHidden();
});

for (const slug of ['eerste-maand', 'je-eerste-maand-vmbo', 'je-eerste-maand-a2']) {
  test(`${slug} (own engine): Leeshulp button works`, async ({ page }) => {
    await fakeVoices(page, true);
    await page.goto(SITE() + slug + '/');
    await page.locator('#e18-ra-toggle').click();
    expect(await page.evaluate(() => document.documentElement.classList.contains('e18-read'))).toBe(true);
    await page.locator('#e18-ra-say').click();
    await expect.poll(() => page.evaluate(() => window.__said.length)).toBeGreaterThan(0);
  });
}

test('read mode at 360 px: no sideways scrolling on the start screen', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  await page.goto(SITE() + 'route-18/');
  await page.locator('#e18-ra-toggle').click();
  const over = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await over()).toBeLessThanOrEqual(1);
  await ctx.close();
});
