// The hidden page jaarwissel-2027/ (Dit is anders sinds 1 januari, 23 Dec 2026): built from tools/jaarwissel/data.json.
// noindex, linked nowhere, not in the sitemap or lessons.json; the ten answers match the data; the page requests nothing else.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const D = JSON.parse(read('tools/jaarwissel/data.json'));
const n = s => s.replace(/\u00a0/g, ' ');

test('jaarwissel: hidden page, linked nowhere', () => {
  expect(read('jaarwissel-2027/index.html')).toContain('<meta name="robots" content="noindex">');
  for (const f of ['sitemap.xml', 'lessons.json', 'index.html', 'lessen.html', 'docenten/index.html', 'ouders.html']) expect(read(f), f).not.toContain('jaarwissel');
});

for (const soort of ['goed', 'oud']) test('jaarwissel: a round with every answer "' + soort + '"', async ({ page }) => {
  const problems = [], requests = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()); });
  page.on('pageerror', e => problems.push(String(e)));
  page.on('request', r => { if (!r.url().startsWith('data:')) requests.push(r.url()); });
  await page.goto(process.env.E18_SITE + 'jaarwissel-2027/');
  await page.locator('#begin').click();
  for (const q of D.vragen) {
    const f = D.feiten.find(x => x.id === q.id), k = q.kaart || f;
    expect(n(await page.locator('#situatie').innerText())).toBe(q.situatie);
    await page.locator('.optie').nth(q.opties.findIndex(o => o.soort === soort)).click();
    await expect(page.locator('#oordeel')).toHaveText(soort === 'goed' ? 'Dat klopt.' : 'Zo was het in 2026.');
    expect([n(await page.locator('#oud').innerText()), n(await page.locator('#nieuw').innerText())]).toEqual([k.oud, k.nieuw]);
    await expect(page.locator('#bron a').first()).toHaveAttribute('href', f.bron_nieuw);
    await page.locator('#verder').click();
  }
  await expect(page.locator('#eindkop')).toHaveText('U had ' + (soort === 'goed' ? 10 : 0) + ' van de 10 goed');
  await expect(page.locator('#lijst-oud li')).toHaveCount(soort === 'oud' ? 10 : 0);
  expect(await page.locator('.blad tbody tr:not(.groep)').count()).toBe(D.feiten.filter(f => f.blad !== 'niet op het blad').length);
  expect(problems).toEqual([]);
  expect(requests).toHaveLength(1);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
});
