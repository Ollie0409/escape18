// Class report (docenten/klasrapport.html): valid code with mocked class data, fewer than 3 pairs, unknown code, invalid code, Nee code,
// backend down or busy, "Stuur naar een collega" and the feedback mail.
import { test, expect, SITE, lessonData } from '../lib/fixtures.mjs';
import { seedClass } from '../lib/backend-mock.mjs';

const KR = () => SITE() + 'docenten/klasrapport.html';
async function lessonOf(page, slug) { await page.goto(SITE() + slug + '/'); return lessonData(page); }

test('valid code with 4 pairs: KPIs, rooms with titles, mistakes, tip, feedback @cross', async ({ page, mock }) => {
  const L = await lessonOf(page, 'route-18');
  seedClass(mock.backend, L, { code: 'KLSAB', pairs: 4 });
  await page.goto(KR());
  await page.locator('#code').fill('klsab');
  await page.locator('#f button[type="submit"]').click();
  const out = page.locator('#out');
  await expect(out).toContainText('Route 18, klas KLSAB');
  await expect(out).toContainText('4 tweetallen gestart');
  for (const R of L.rooms) await expect(out).toContainText(R.title);
  await expect(out).toContainText('Startcheck: gemiddeld');
  await expect(out).toContainText('Meest gemaakte fouten');
  await expect(out).toContainText('Wat vonden de leerlingen?');
  await expect(page).toHaveURL(/\?klas=KLSAB$/);
  await expect(page).toHaveTitle('Klasrapport KLSAB | Escape 18');
  // nothing per pair
  expect(await out.textContent()).not.toMatch(/Pair\d/);
});

test('opening the report by link (?klas=) loads it at once', async ({ page, mock }) => {
  const L = await lessonOf(page, 'verzekerd');
  seedClass(mock.backend, L, { code: 'VZKAB', pairs: 3 });
  await page.goto(KR() + '?klas=VZKAB');
  await expect(page.locator('#out')).toContainText(L.title + ', klas VZKAB');
});

test('fewer than 3 pairs: explains the minimum, shows nothing per pair', async ({ page, mock }) => {
  const L = await lessonOf(page, 'route-18');
  seedClass(mock.backend, L, { code: 'TWEEP', pairs: 2 });
  await page.goto(KR() + '?klas=TWEEP');
  await expect(page.locator('#out')).toContainText('nog geen resultaten van minstens 3 tweetallen');
  await expect(page.locator('#out table')).toHaveCount(0);
});

test('unknown code: same calm message', async ({ page, mock }) => {
  await page.goto(KR() + '?klas=ZZZZZ');
  await expect(page.locator('#out')).toContainText('nog geen resultaten');
  expect(mock.gets()).toHaveLength(1);
});

test('invalid code: refused without a request', async ({ page, mock }) => {
  await page.goto(KR());
  for (const bad of ['ABC', 'AB0CD', 'AB1CD', 'ABCDO']) {
    await page.locator('#code').fill(bad);
    await page.locator('#f button[type="submit"]').click();
    await expect(page.locator('#out')).toContainText('Een klascode heeft 5 tekens');
  }
  expect(mock.requests).toEqual([]);
});

// M-KR-NEE (REPORT.md): a Nee code (five digits) is valid in form, so the page asks the backend and then says "no results yet", which
// suggests results may still come. After the fix it answers at once that a Nee class shares nothing, without a request.
test('Nee code (only digits): says at once that a Nee class shares nothing, no request', async ({ page, mock }) => {
  await page.goto(KR() + '?klas=23456');
  await expect(page.locator('#out')).toContainText(/alleen cijfers|Nee/);
  expect(mock.requests, 'a Nee code never leaves the teacher').toEqual([]);
});

test('backend down: tells the teacher what to try', async ({ page, mock }) => {
  mock.mode = 'down';
  await page.goto(KR() + '?klas=KLSAB');
  await expect(page.locator('#out')).toContainText('konden niet worden opgehaald');
});

test('backend busy (rate limit): does not claim there are no results', async ({ page, mock }) => {
  mock.mode = 'busy';
  await page.goto(KR() + '?klas=KLSAB');
  await expect(page.locator('#out')).toContainText('druk');
  await expect(page.locator('#out')).not.toContainText('nog geen resultaten');
});

test('"Deel met een collega": a one-line mail without class code or pupil data; feedback mail to the right address', async ({ page, mock }) => {
  const L = await lessonOf(page, 'route-18');
  seedClass(mock.backend, L, { code: 'KLSAB', pairs: 4 });
  await page.goto(KR() + '?klas=KLSAB');
  // the line sits under the report card, not inside it
  await expect(page.locator('.kr-card + #share')).toContainText('Deel met een collega');
  const href = await page.locator('#colleague').getAttribute('href');
  expect(href).toMatch(/^mailto:\?subject=/);
  const body = decodeURIComponent(href.split('&body=')[1]);
  expect(body).toContain('https://ollie0409.github.io/escape18/route-18/#docent');
  expect(body).not.toMatch(/[\r\n]/);
  expect(body).not.toContain('KLSAB');
  expect(body).not.toMatch(/tweetallen|gemiddeld|%|Pair/);
  const fb = await page.locator('#fb').getAttribute('href');
  expect(fb.startsWith('mailto:olivierrunge@gmail.com?')).toBe(true);
  expect(decodeURIComponent(fb)).toContain('Welke les: Route 18');
});

test('print button opens the print dialog', async ({ page, mock }) => {
  const L = await lessonOf(page, 'route-18');
  seedClass(mock.backend, L, { code: 'KLSAB', pairs: 4 });
  await page.goto(KR() + '?klas=KLSAB');
  await page.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed++; }; });
  await page.locator('#pr').click();
  expect(await page.evaluate(() => window.__printed)).toBe(1);
});

// Added 4 Dec 2026 (waarde): "Bespreek dit" shows the question the class most often got wrong the first time (the top row of Meest
// gemaakte fouten) with one opening question for the next lesson, built from the class summary and the lesson text only.
test('Bespreek dit: the most-missed question with an opening question for the next lesson @cross', async ({ page, mock }) => {
  const L = await lessonOf(page, 'route-18');
  seedClass(mock.backend, L, { code: 'KLSAB', pairs: 4 });
  await page.goto(KR() + '?klas=KLSAB');
  await expect(page.locator('#bespreek')).toHaveText('Bespreek dit');
  const first = await page.locator('h3:has-text("Meest gemaakte fouten") + table tbody tr').first().evaluate(tr => ({
    prompt: tr.cells[0].firstChild.textContent, pct: tr.cells[1].textContent, wrong: tr.cells[2].firstChild.textContent.trim() }));
  const Q = L.rooms.flatMap(R => R.questions).find(q => q.prompt === first.prompt);
  expect(Q, 'top row is a question of the lesson').toBeTruthy();
  const p = page.locator('#bespreek + p');
  await expect(p).toContainText(Q.prompt);
  await expect(p).toContainText(first.pct + ' de eerste keer goed');
  const open = page.locator('#opening');
  await expect(open).toContainText('Openingsvraag voor de volgende les');
  if (first.wrong !== '-') await expect(open).toContainText('\u2018' + first.wrong + '\u2019');
  if (Q.explain) await expect(open).toContainText(Q.explain);
  expect(await page.locator('#out').textContent()).not.toMatch(/Pair\d/);
});

test('Bespreek dit: left out when every question went right the first time for at least 80% of the pairs', async ({ page, mock }) => {
  const L = await lessonOf(page, 'route-18');
  seedClass(mock.backend, L, { code: 'KLSAB', pairs: 5, wrongEvery: 1000 }); // one wrong answer in 5 pairs: 80%
  await page.goto(KR() + '?klas=KLSAB');
  await expect(page.locator('#out')).toContainText('Geen vraag onder 80% eerste keer goed');
  await expect(page.locator('#bespreek')).toHaveCount(0);
  await expect(page.locator('#colleague')).toBeVisible();
});
