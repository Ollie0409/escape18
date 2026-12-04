// Every lesson page (listed or not) opens its teacher screen (#docent) without a page error and with content. Added 4 Dec 2026 after
// je-eerste-maand-a2/#docent stayed blank (F8: answer pointer to a list row that the A2 version had renamed; fixed in PR #47).
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { REPO } from '../lib/servers.mjs';

const LESSON_DIRS = fs.readdirSync(REPO, { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(`${REPO}/${d.name}/index.html`))
  .map(d => d.name).filter(n => /window\.E18_LESSON=|E18\.escaperun=/.test(fs.readFileSync(`${REPO}/${n}/index.html`, 'utf8'))).sort();

test('the lesson folders are found', () => { expect(LESSON_DIRS.length).toBeGreaterThan(20); expect(LESSON_DIRS).toContain('je-eerste-maand-a2'); });

for (const slug of LESSON_DIRS) {
  test(`${slug}/#docent renders without a page error`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(SITE() + slug + '/#docent');
    await page.waitForTimeout(400);
    expect(errors, errors.join('\n')).toEqual([]);
    expect((await page.locator('main').innerText()).trim().length).toBeGreaterThan(300);
  });
}
