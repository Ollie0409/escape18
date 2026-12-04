// Class report (docenten/klasrapport.html): valid code with mocked class data, fewer than 3 pairs, unknown code, invalid code, Nee code,
// backend down or busy, "Stuur naar een collega" and the feedback mail.
import { test, expect, SITE, lessonData } from '../lib/fixtures.mjs';
import { seedClass } from '../lib/backend-mock.mjs';
import fs from 'node:fs';
import path from 'node:path';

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
  // Pilot reports (4 Dec 2026): indication line under the checks and a copyable paragraph for internal use, class numbers only.
  await expect(out.locator('#indicatie')).toContainText('Dit is een indicatie, geen toets');
  await expect(out.locator('#intern')).toContainText('Dit is een aanwijzing, geen bewijs');
  await expect(out).toContainText('Meest gemaakte fouten');
  await expect(out).toContainText('Wat vonden de leerlingen?');
  await expect(page).toHaveURL(/\?klas=KLSAB$/);
  await expect(page).toHaveTitle('Klasrapport KLSAB | Escape 18');
  // nothing per pair
  expect(await out.textContent()).not.toMatch(/Pair\d/);
});

// Backend v2.9 (privacy audit finding 3): a count under 3 comes as null and the report says "minder dan 3", never "null" or a 0.
test('counts under 3 (null from backend v2.9) show as "minder dan 3"', async ({ page, mock }) => {
  const L = await lessonOf(page, 'route-18');
  seedClass(mock.backend, L, { code: 'KLSAB', pairs: 4 });
  mock.getOverride = params => {
    const j = mock.backend.get(params), S = typeof j === 'string' ? JSON.parse(j) : j;
    return Object.assign({}, S, { ended: null, lock: { reached: 4, opened: null }, rooms: S.rooms.map((R, i) => i === 0 ? Object.assign({}, R, { finished: null }) : R) });
  };
  await page.goto(KR() + '?klas=KLSAB');
  const out = page.locator('#out');
  await expect(out).toContainText('minder dan 3 tot het einde');
  await expect(out).toContainText('minder dan 3 van 4 openden het eindslot');
  await expect(out.locator('table.kr-t').first()).toContainText('minder dan 3 van 4');
  expect(await out.textContent()).not.toMatch(/null|undefined|NaN/);
  await expect(page.locator('#kr-cert')).toContainText('Deze klas heeft de escape-les gedaan');
  await expect(page.locator('#kr-cert')).not.toContainText('openden het eindslot');
  // the real summary of a seeded class: wrong answers chosen by 1 or 2 pairs show as "minder dan 3 keer"
  mock.getOverride = null; mock.backend.clearCache();
  await page.goto(KR() + '?klas=KLSAB');
  await expect(out).toContainText('4 tweetallen gestart');
  expect(await out.textContent()).not.toMatch(/null|undefined|NaN|\(1x\)|\(2x\)/);
});

test('opening the report by link (?klas=) loads it at once', async ({ page, mock }) => {
  const L = await lessonOf(page, 'verzekerd');
  seedClass(mock.backend, L, { code: 'VZKAB', pairs: 3 });
  await page.goto(KR() + '?klas=VZKAB');
  await expect(page.locator('#out')).toContainText(L.title + ', klas VZKAB');
});

test('lesson without E18_LESSON (Je eerste maand, vmbo trial): heading shows the page title, not the product id', async ({ page, mock }) => {
  const opt = [['a', 'A'], ['b', 'B']];
  const L = { slug: 'je-eerste-maand-vmbo', rooms: [{ id: 'brief', questions: [{ id: 'q1', type: 'choice', correct: 'a', options: opt }] }], check: { questions: [{ id: 'c1' }, { id: 'c2' }] } };
  seedClass(mock.backend, L, { code: 'VMBAB', pairs: 3 });
  await page.goto(KR() + '?klas=VMBAB');
  const out = page.locator('#out');
  await expect(out).toContainText('Je eerste maand als 18-jarige (vmbo), klas VMBAB');
  expect(await out.textContent()).not.toContain('escape18-');
  const fb = decodeURIComponent(await page.locator('#fb').getAttribute('href'));
  expect(fb).toContain('Welke les: Je eerste maand als 18-jarige (vmbo)');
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

// Added 4 Dec 2026 (waarde2): Klascertificaat. The button exists only when the report has data; the print shows only the certificate
// (print CSS), without the class code, with "de escape gehaald" only when a pair opened the final lock and the improvement only when the
// report computes it. No new request.
test('Klascertificaat: no button without data, a one-page certificate with data, without class code', async ({ page, mock }) => {
  const L = await lessonOf(page, 'route-18');
  seedClass(mock.backend, L, { code: 'KLSAB', pairs: 4 });
  seedClass(mock.backend, L, { code: 'TWEEP', pairs: 2 });
  await page.goto(KR());
  await expect(page.locator('#cert')).toHaveCount(0);
  await page.goto(KR() + '?klas=TWEEP');
  await expect(page.locator('#out')).toContainText('nog geen resultaten');
  await expect(page.locator('#cert, #kr-cert')).toHaveCount(0);
  const before = mock.requests.length;
  await page.goto(KR() + '?klas=KLSAB');
  await expect(page.locator('#cert')).toBeVisible();
  await expect(page.locator('#cert')).toHaveText('Print klascertificaat');
  const gets = mock.requests.length;
  expect(gets - before, 'one request for the report').toBe(1);
  // hidden on screen
  await expect(page.locator('#kr-cert')).toBeHidden();
  const cert = page.locator('#kr-cert');
  await expect(cert).toContainText('Deze klas heeft de escape gehaald'); // seedClass: every pair opened the lock
  await expect(cert).toContainText('Route 18');
  await expect(cert).toContainText('4 van de 4 tweetallen openden het eindslot');
  await expect(cert).toContainText(/In de eindcheck hadden de tweetallen gemiddeld \d+(,\d)? vra(ag|gen) meer goed dan in de startcheck \(4 tweetallen/);
  await expect(cert).toContainText(/Uitgereikt op \d{1,2} [a-z]+ \d{4}/);
  expect(await cert.textContent()).not.toContain('KLSAB');
  expect(await cert.textContent()).not.toMatch(/Pair\d/);
  // the button prints in certificate mode: body class, a title and an address without the class code; all restored afterwards
  await page.evaluate(() => { window.__p = []; window.print = () => { window.__p.push({ cls: document.body.className, title: document.title, search: location.search }); }; });
  await page.locator('#cert').click();
  const p = await page.evaluate(() => window.__p);
  expect(p).toHaveLength(1);
  expect(p[0].cls).toContain('print-cert');
  expect(p[0].title + p[0].search).not.toContain('KLSAB');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(page.locator('body')).not.toHaveClass(/print-cert/);
  await expect(page).toHaveURL(/\?klas=KLSAB$/);
  await expect(page).toHaveTitle('Klasrapport KLSAB | Escape 18');
  // the print itself: only the certificate, on one page
  await page.evaluate(() => document.body.classList.add('print-cert'));
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#kr-cert')).toBeVisible();
  for (const sel of ['header.top', 'footer.foot', 'h1', '.kr-card', '#share']) await expect(page.locator(sel).first()).toBeHidden();
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  const SHOTS = process.env.E18_SHOTS || path.resolve(new URL('../../../../e18test-report/screens/', import.meta.url).pathname);
  fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, 'print-klascertificaat.pdf'), pdf);
  expect((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length).toBe(1);
  expect(mock.requests.length, 'printing makes no request').toBe(gets);
});

test('Klascertificaat: no "escape gehaald" and no improvement when the data does not show them', async ({ page, mock }) => {
  const L = await lessonOf(page, 'verzekerd');
  seedClass(mock.backend, L, { code: 'VZKAB', pairs: 3 });
  // the same class summary, but nobody opened the lock and no pair did both checks
  mock.getOverride = params => {
    const j = mock.backend.get(params), S = typeof j === 'string' ? JSON.parse(j) : j;
    return Object.assign({}, S, { lock: { reached: 3, opened: 0 }, check: Object.assign({}, S.check, { gain: null }) });
  };
  await page.goto(KR() + '?klas=VZKAB');
  await expect(page.locator('#cert')).toBeVisible();
  const cert = page.locator('#kr-cert');
  await expect(cert).toContainText('Deze klas heeft de escape-les gedaan');
  await expect(cert).not.toContainText('gehaald');
  await expect(cert).toContainText('0 van de 3 tweetallen openden het eindslot');
  await expect(cert).not.toContainText('eindcheck');
});
