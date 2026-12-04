// Added 5 Dec 2026 (external audit 4 Dec: feiten-a #3, feiten-b #6, feiten-c #4, didactiek #20): one control date per lesson.
// The date on the pupil screen (E18_LESSON.checked), every "gecontroleerd op" in the lesson text, the footer of docent.pdf and
// lessons.json last_checked must be the same day.
import { test, expect, SITE, lessonData } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const MON = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const nl = iso => `${+iso.slice(8)} ${MON[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;
const pdfText = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', f, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 });
const dates = s => [...String(s).matchAll(/[Gg]econtroleerd op (\d{1,2} [a-z]+ 20\d\d)/g)].map(m => m[1]);
const J = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8')).lessons;

test('one control date per lesson: screen, lesson text, docent.pdf and lessons.json', async ({ page }) => {
  let checkedLessons = 0;
  for (const l of J) {
    await page.goto(SITE() + l.slug + '/');
    const L = await lessonData(page);
    if (!L || !L.checked) {  // old engine (eerste-maand, vmbo): docent.pdf names the period, lessons.json its last day
      if (l.slug === 'eerste-maand') {
        expect(pdfText(REPO + '/eerste-maand/docent.pdf').replace(/\s+/g, ' '), 'eerste-maand docent.pdf').toContain('tussen 17 oktober 2026 en 6 november 2026');
        expect(l.last_checked).toBe('2026-11-06');
      }
      continue;
    }
    const want = nl(L.checked);
    expect(l.last_checked, l.slug + ' lessons.json').toBe(L.checked);
    for (const d of dates(JSON.stringify(L))) expect(d, l.slug + ' lesson text').toBe(want);
    const pdf = dates(pdfText(REPO + '/' + l.slug + '/docent.pdf'));
    for (const d of pdf) expect(d, l.slug + ' docent.pdf').toBe(want);
    checkedLessons++;
  }
  expect(checkedLessons).toBeGreaterThan(15);
});
