// Leerdoelenkaarten (4 Dec 2026, overzichtschat 16:32; geldlessen.nl looks at the Nibud-leerdoelen): every listed lesson has a card (html + pdf),
// curriculum.html links every card and shows no "volgt", and each card cites Nibud pages within the right range and dates every source.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { REPO } from '../lib/servers.mjs';

const LESSONS = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8')).lessons.map(l => l.slug);
const card = s => REPO + '/docenten/leerdoelenkaart-' + s;

test('every listed lesson has a leerdoelenkaart (html and pdf) and curriculum.html links it, no "volgt" left', () => {
  const cur = fs.readFileSync(REPO + '/curriculum.html', 'utf8');
  for (const s of LESSONS) {
    expect(fs.existsSync(card(s) + '.html'), s).toBe(true);
    expect(fs.existsSync(card(s) + '.pdf'), s).toBe(true);
    expect(cur, s).toContain(`href="docenten/leerdoelenkaart-${s}.html"`);
    expect(cur, s).toContain(`href="les/${s}.html"`);
  }
  expect(cur).not.toContain('>volgt<');
});

test('cards: no script, Nibud pages in range (15-17: p. 21-24, 12-14: p. 18-20, 18+: p. 9-12), every source dated', () => {
  const bad = [];
  for (const s of LESSONS) {
    const h = fs.readFileSync(card(s) + '.html', 'utf8');
    if (/<script/i.test(h)) bad.push(s + ': script');
    for (const m of h.matchAll(/\((15 t\/m 17 jaar|12 t\/m 14 jaar|vanaf 18 jaar); \[\d+\], p\. (\d+)/g)) {
      const [lo, hi] = { '15 t/m 17 jaar': [21, 24], '12 t/m 14 jaar': [18, 20], 'vanaf 18 jaar': [9, 12] }[m[1]];
      if (+m[2] < lo || +m[2] > hi) bad.push(`${s}: ${m[1]} p. ${m[2]}`);
    }
    const bron = h.split('<h2>Bronnen</h2>')[1] || '';
    const n = (bron.match(/<li>/g) || []).length, dated = (bron.match(/gecontroleerd op \d{1,2} [a-z]+ 20\d\d/g) || []).length;
    if (!n || n !== dated) bad.push(`${s}: ${n} sources, ${dated} dated`);
  }
  expect(bad).toEqual([]);
});

test('curriculum.html and a new card open without page errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(SITE() + 'curriculum.html');
  await expect(page.locator('a[href="docenten/leerdoelenkaart-maandbudget.html"]')).toBeVisible();
  await page.goto(SITE() + 'docenten/leerdoelenkaart-maandbudget.html');
  await expect(page.locator('h1')).toHaveText('Je eerste maandbudget');
  expect(errors).toEqual([]);
});
