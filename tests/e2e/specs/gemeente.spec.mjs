// Gemeente-editie Voorne aan Zee (werkorder lesfabriek deel 2, overzichtschat 6 Dec 2026 19:05): built by tools/lesfabriek/gemeente.py
// from src/gemeenten/voorne-aan-zee.json and the national lessons. Demo, not commissioned, noindex; the help card names Voorne aan Zee.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/lesfabriek/src/gemeenten/voorne-aan-zee.json'), 'utf8'));
const SLUGS = G.lessons;

test('Voorne aan Zee: five lessons, demo, every help item checked with a source', () => {
  expect(SLUGS).toEqual(['eerste-bijbaan-mbo', 'op-kamers', 'rekening-blijft-liggen', 'studiefinanciering-mbo', 'verzekerd']);
  expect(G.edition.demo).toBe(true);
  expect(G.edition.funded).toBe(false);
  for (const it of [...G.edition.items, ...G.edition.teacherOnly]) {
    expect(it.source, it.id).toBeTruthy();
    expect(it.checked, it.id).toMatch(/^20\d\d-\d\d-\d\d$/);
    expect(Date.parse(it.checked), it.id).toBeGreaterThan(Date.now() - 366 * 864e5);
  }
});

for (const slug of SLUGS) {
  test(`g/voorne-aan-zee/${slug}: edition card data, noindex, no Rotterdam help, teacher screen names the gemeente`, async ({ page }) => {
    const html = fs.readFileSync(path.join(ROOT, 'g/voorne-aan-zee', slug, 'index.html'), 'utf8');
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).toContain('<meta name="e18-edition" content="voorne-aan-zee">');
    const lesson = html.slice(html.indexOf('window.E18_LESSON='), html.indexOf('\nwindow.E18_EDITION='));
    expect(lesson).not.toMatch(/Rotterdam|Dorpsveen/);
    await page.goto(SITE() + `g/voorne-aan-zee/${slug}/`);
    expect(await page.evaluate(() => [window.E18_EDITION.edition, window.E18_EDITION.gemeente, window.E18_EDITION.demo])).toEqual(['voorne-aan-zee', 'Voorne aan Zee', true]);
    // examiner review PR #78, M4: the professionals' address is not on the pupils' help card
    expect(await page.evaluate(() => window.E18_EDITION.items.map(i => i.email || ''))).not.toContain('info@sociaalgebiedsteam.nl');
    await page.goto(SITE() + `g/voorne-aan-zee/${slug}/#docent`);
    await expect(page.getByText('Gemeente-editie Voorne aan Zee').first()).toBeVisible();
  });
}
