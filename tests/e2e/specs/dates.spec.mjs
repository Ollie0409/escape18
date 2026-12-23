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

// Added 5 Dec 2026 (pilot work order P0c, R3 F-07 and 5.3): every docent.pdf, pilot pack and checklist dag 1 carries the build
// stamp of its lesson (factory/stamp.py): "Les-build <version> · slotcode <code> · gecontroleerd <yyyy-mm-dd>", where version is
// the string the lesson sends with its events. A PDF built before a lesson change no longer matches, so it fails here.
test('build stamp: docent.pdf, pilot pack and checklist belong to the live lesson', async ({ page }) => {
  const dirs = fs.readdirSync(REPO).filter(d => fs.existsSync(`${REPO}/${d}/docent.pdf`) && fs.existsSync(`${REPO}/${d}/index.html`));
  expect(dirs.length).toBeGreaterThan(20);
  // klopt-mijn-loon is a hidden check with a worksheet, not a lesson: no lesson data, no lock code, so no build stamp
  for (const slug of dirs.filter(d => d !== 'klopt-mijn-loon')) {
    await page.goto(SITE() + slug + '/');
    const got = await page.evaluate(() => {
      const L = window.E18_LESSON, B = window.E18_BUILD;
      // Route 18 v1.2: the cabinet's code follows the planner (kast.order), not the order of play
      if (L && B) return { version: B.version, code: L.kast && L.kast.order ? L.kast.order.map(id => String(L.rooms.find(r => r.id === id).digit)).join('') : L.rooms.map(r => String(r.digit)).join(''), checked: L.checked };
      const X = window.E18 && window.E18.escaperun;
      return X ? { code: String(X.CODE) } : null;
    });
    expect(got, slug).toBeTruthy();
    if (!got.version) {  // older engine: VERSIONS in the page, the date from lessons.json
      const m = fs.readFileSync(`${REPO}/${slug}/index.html`, 'utf8').match(/const VERSIONS=\{build:"([^"]+)",content:"([^"]+)"/);
      got.version = m[1] + '-' + m[2];
      got.checked = (J.find(l => l.slug === slug) || {}).last_checked;
    }
    const want = `Les-build ${got.version} · slotcode ${got.code} · gecontroleerd ${got.checked}`;
    for (const f of [`${slug}/docent.pdf`, `pilotpakket/${slug}.pdf`, `docenten/checklist-dag-1-${slug}.pdf`]) {
      if (!fs.existsSync(`${REPO}/${f}`)) continue;
      expect(pdfText(`${REPO}/${f}`), f).toContain(want);
    }
  }
});
