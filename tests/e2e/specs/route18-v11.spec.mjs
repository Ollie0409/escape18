// Added 8 Dec 2026 (audit STAND-7dec, Didactiek 8), split off from the na-freeze PR: Route 18 lesson version 1.1. Merge only after 26 February 2027:
// Route 18 stays v1.0 (code 4379) during the pre-registered pilot. On merge day: set the date of version 1.1 in route-18.json (changes, now the
// placeholder JJJJ-MM-DD), then make.py build route-18 and make.py pdf route-18.
import { test, expect, SITE, lessonData, playLesson, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO = path.resolve(new URL('../../..', import.meta.url).pathname);
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const pdf = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', path.join(REPO, f), '-'], { encoding: 'utf8', maxBuffer: 64 << 20 });

test('Route 18 v1.1: cijfer 2 and 4 are new small sums on the rule of the room, slot code 4574', async ({ page }) => {
  await page.goto(SITE() + 'route-18/');
  const L = await lessonData(page);
  expect(lockCodeOf(L)).toBe('4574');
  for (const [ri, [a, b, d]] of Object.entries({ 1: ['27 maart', 'laatste aanmelddag', '5'], 3: ['Ravi', 'Informatica', '4'] })) {
    const R = L.rooms[ri];
    expect(R.clue, R.title).toContain(a); expect(R.clue).toContain(b); expect(R.digit).toBe(d);
    for (const Q of R.questions) expect(R.clue, 'the digit task is not a question the pair already answered').not.toContain(Q.prompt);
    expect(Object.keys(R.clueWrong || {}).length).toBeGreaterThanOrEqual(2);
    expect(R.clueWrong[d]).toBeUndefined();
  }
  expect(await playLesson(page, L)).toContain('open');
  const html = read('route-18/index.html');
  expect(html).toContain('**4574**'); expect(html).not.toContain('**4379**');
  for (const f of ['route-18/docent.pdf', 'pilotpakket/route-18.pdf', 'docenten/checklist-dag-1-route-18.pdf']) {
    const t = pdf(f); expect(t, f).toContain('slotcode 4574'); expect(t, f).not.toContain('4379');
  }
});

test('Route 18 v1.1: lesson version 1.1 with a change note; the date is the placeholder or a day after 26 February 2027', async () => {
  const d = JSON.parse(read('tools/lesfabriek/src/lesdata/route-18.json'));
  expect(d.lessonVersion).toBe('1.1');
  expect(d.changes.map(c => c.v)).toEqual(['1.0', '1.1']);
  expect(d.changes[1].text).toContain('slotcode anders');
  const day = d.changes[1].date;
  if (day !== 'JJJJ-MM-DD') { expect(day).toMatch(/^\d{4}-\d{2}-\d{2}$/); expect(day > '2027-02-26', 'after the pilot freeze').toBe(true); }
  expect(JSON.parse(read('tools/lesfabriek/src/pages.json'))['route-18'].build).toMatch(/^route-18-v1\.1-/);
});
