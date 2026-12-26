// The five Rotterdam example lessons (g/rotterdam/<les>/) link to '../' and '../privacy.html', one folder up. Until 24 Dec 2026 both gave a 404.
// Two small redirect pages catch those addresses, so the lessons themselves stay byte for byte the same.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const DIRS = fs.readdirSync(path.join(REPO, 'g/rotterdam'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();

test('g/rotterdam: the privacy link and the home link of every lesson end on a page that exists', async ({ page }) => {
  expect(DIRS).toEqual(['eerste-bijbaan-mbo', 'op-kamers', 'rekening-blijft-liggen', 'studiefinanciering-mbo', 'verzekerd']);
  for (const d of DIRS) {
    await page.goto(SITE() + `g/rotterdam/${d}/`);
    const hrefs = await page.$$eval('a[href]', as => as.map(a => a.href));
    const priv = hrefs.find(h => /privacy\.html/.test(h)), home = await page.locator('a.brand').first().evaluate(a => a.href);
    expect(priv, d + ' has a privacy link').toBeTruthy();
    await page.goto(priv);
    await page.waitForURL(SITE() + 'privacy.html');
    await expect(page.locator('h1')).toBeVisible();
    await page.goto(home);
    await page.waitForURL(u => u.href === SITE() || u.href === SITE() + 'index.html');
    await expect(page.locator('h1')).toBeVisible();
  }
});

test('g/rotterdam: the redirect pages are noindex and also work by hand', () => {
  for (const [f, to] of [['privacy.html', '../../privacy.html'], ['index.html', '../../index.html']]) {
    const s = fs.readFileSync(path.join(REPO, 'g/rotterdam', f), 'utf8');
    expect(s, f).toContain('<meta name="robots" content="noindex">');
    expect(s, f).toContain(`<meta http-equiv="refresh" content="0; url=${to}">`);
    expect(s, f).toContain(`<a class="btn btn-primary" href="${to}">`);
  }
});

test('the site says one thing about school networks, in Dutch and in English', () => {
  const NL = 'Een les is geopend op het netwerk van een school, en dat werkte. Elk schoolnetwerk is anders', EN = 'A lesson has been opened on the network of a school, and that worked. Every school network is different';
  for (const f of ['faq.html', 'onderbouwing.html', 'over.html', 'pilot.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).toContain(NL);
  for (const f of ['en/faq.html', 'en/evidence.html', 'en/pilot.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).toContain(EN);
  for (const f of ['faq.html', 'onderbouwing.html', 'over.html', 'pilot.html', 'en/faq.html', 'en/evidence.html', 'en/pilot.html'])
    expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).not.toMatch(/schoolnetwerk is hij nog niet getest|nog niet getest is: een echt schoolnetwerk|not been tested on a real school network|Not tested (yet: a|on a) real school network/);
});
