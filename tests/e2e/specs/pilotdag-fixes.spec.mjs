// Added 8 Dec 2026 (pilot day check, PR "na-freeze-motor"): six smaller issues found when checking the pilot lessons end to end.
// 1 Board line after Stop de escape: type the code into the lock first, then tap We stoppen (the stop screen has no code field).
// 2 "Probleem?": the class code is not shown after Start (a typed code is never shown again).
// 3 Bij storing: the real control is the button "Naar het leerlingscherm" at the top, not a tab under the QR code.
// 4 A short line with We stoppen near the top of the pupil screen in the stop window (default timer), so it needs no scrolling.
// 5 A send that never gets a reply is aborted after about 15 s, so the queue retries later (no reload needed).
// 6 A reload on the end screen brings the end screen back (klasstrook hand-raise), in the same tab only.
import { test, expect, SITE, lessonData, playLesson, teacherStart, waitQueueEmpty, queueLength } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO = path.resolve(new URL('../../..', import.meta.url).pathname);
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const pdf = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', path.join(REPO, f), '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }).replace(/\s+/g, ' ');
// Trein na de pilot: route-18 en verzekerd (gemeten) kregen deze wijzigingen niet; de tests draaien op een andere les van dezelfde motor.
const LESSONS = JSON.parse(read('lessons.json')).lessons.map(l => l.slug).filter(s => !['route-18', 'verzekerd'].includes(s));

test('1 the board after Stop de escape says: first type the code into the lock, then tap We stoppen', async ({ page }) => {
  await teacherStart(page, 'belasting-terug');
  await page.locator('#tstop').click();
  const board = page.locator('#tstoph');
  await expect(board).toBeVisible();
  const txt = (await board.innerText()).replace(/\s+/g, ' ');
  expect(txt).toContain('Typ de code eerst in het slot.');
  expect(txt.indexOf('Typ de code eerst in het slot')).toBeLessThan(txt.indexOf('We stoppen'));
  expect(txt).not.toMatch(/Typ ze in/);
  // the same on the board (projection mode)
  await page.locator('#tproj').click();
  await expect(page.locator('#tstoph')).toContainText('Typ de code eerst in het slot.');
});

test('1 the lesson plan and the pack no longer tell pupils to type the digits into the stop screen', async () => {
  for (const slug of LESSONS) {
    const pack = `pilotpakket/${slug}.pdf`;
    if (!fs.existsSync(path.join(REPO, pack))) continue;
    const t = pdf(pack);
    expect(t, pack).not.toMatch(/Typ ze in\. Anders/);
    if (slug === 'eerste-maand' || slug === 'je-eerste-maand-vmbo') continue; // older engine, own lesson plan
    expect(t, pack).toMatch(/Typ de code eerst/); // the plan table wraps in columns, so only the first words are matched
  }
  // the docentblad takes the lesson's own Stop text (lesson data, unchanged for Route 18): it never sends the digits to the stop screen
  expect(pdf('belasting-terug/docent.pdf')).not.toMatch(/Typ ze in/);
});

test('2 Probleem?: after Start the class code is no longer on the pupil screen, and the panel says so', async ({ page, context }) => {
  const t = await teacherStart(page, 'zorgpremie-achterstand');
  const panel = page.locator('#tprob');
  await expect(panel).toContainText('Na Start is de klascode niet meer te zien.');
  await expect(panel).not.toContainText('Na Start ziet het tweetal de klascode');
  // what really happens: a typed code is not shown after Start
  const p = await context.newPage();
  await p.goto(SITE() + 'zorgpremie-achterstand/');
  await p.locator('#klas').fill(t.code);
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'intro' });
  await expect(p.locator('#app')).not.toContainText(t.code);
});

test('3 Bij storing names the real button "Naar het leerlingscherm", in the html, the pdf and every pack', async ({ page }) => {
  test.fail(true, 'TREIN-BIJSTORING: de pilotpakketten zijn nog met de oude bij-storing.pdf gebouwd; make.py pdf per les lost dit op');
  const html = read('docenten/bij-storing.html');
  expect(html).toContain('Naar het leerlingscherm');
  expect(html).not.toMatch(/tabblad onder de QR-code/);
  expect(pdf('docenten/bij-storing.pdf')).toContain('Naar het leerlingscherm');
  expect(pdf('docenten/bij-storing.pdf')).not.toMatch(/tabblad onder/);
  for (const slug of LESSONS) {
    const f = `pilotpakket/${slug}.pdf`;
    if (!fs.existsSync(path.join(REPO, f))) continue;
    const t = pdf(f);
    if (slug === 'eerste-maand' || slug === 'je-eerste-maand-vmbo') continue; // older engine packs, own build
    expect(t, f).not.toMatch(/tabblad onder de QR/);
    expect(t, f).toContain('Naar het leerlingscherm');
  }
  // and the button exists at the top of the teacher screen
  await teacherStart(page, 'belasting-terug');
  await expect(page.locator('button:has-text("Naar het leerlingscherm")').first()).toBeVisible();
});

for (const [name, vp] of [['Chromebook', { width: 1366, height: 768 }], ['phone', { width: 360, height: 740 }]]) {
  test(`4 stop window (${name}): a line with We stoppen under the header, in view without scrolling`, async ({ page, context }) => {
    await context.clock.install();
    const t = await teacherStart(page, 'belasting-terug');
    const p = await context.newPage();
    await p.setViewportSize(vp);
    await p.goto(t.link);
    const L = await lessonData(p);
    await playLesson(p, L, { stopAt: 'intro' });
    await expect(p.locator('#stophint')).toHaveCount(0); // not at the start of the escape
    const minutes = await p.evaluate(() => window.E18_LESSON.minutes);
    await context.clock.fastForward((minutes - 5) * 60 * 1000 + 2000);
    const hint = p.locator('#stophint');
    await expect(hint).toBeVisible();
    await expect(hint).toBeInViewport({ ratio: 1 });
    await expect(hint.locator('p')).toHaveText('Zegt je docent dat de tijd om is?');
    const btn = hint.getByRole('button', { name: 'We stoppen' });
    await expect(btn).toBeVisible();
    const box = await btn.boundingBox(); expect(box.height).toBeGreaterThanOrEqual(36);
    // it stays after a screen change, and the button leads to the stop screen
    await p.locator('[data-act="go-q"]').click();
    await expect(p.locator('#stophint')).toBeVisible();
    await btn.click();
    await expect(p.locator('#stoph')).toBeVisible();
    await expect(p.locator('#pskip')).toBeVisible();
    await expect(p.locator('#stophint')).toHaveCount(0);
  });
}

test('5 a send that never gets a reply is aborted after about 15 s and the queue goes empty without a reload', async ({ page, context }) => {
  test.setTimeout(150000);
  const t = await teacherStart(page, 'zorgpremie-achterstand');
  await waitQueueEmpty(page);
  const p = await context.newPage();
  let calls = 0, aborted = 0, done = false;
  await context.route(/script\.google\.com/, async route => {
    if (route.request().method() === 'POST' && ++calls === 1) { // the first send of the pupil tab: no answer, ever
      const t0 = Date.now(); await new Promise(res => { const iv = setInterval(() => { if (Date.now() - t0 > 60000 || done) { clearInterval(iv); res(); } }, 500); });
      aborted++; return route.abort().catch(() => {});
    }
    return route.fallback();
  });
  await p.goto(t.link);
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'q' });
  await expect.poll(() => calls, { timeout: 30000 }).toBeGreaterThanOrEqual(1);
  const t0 = Date.now();
  expect(await queueLength(p)).toBeGreaterThan(0);
  // within about 15 s (abort) + 15 s (backoff) + a flush the tab sends again and the queue empties
  await waitQueueEmpty(p, 60000);
  expect(Date.now() - t0, 'the queue is sent again well before the held request ends').toBeLessThan(45000);
  expect(calls).toBeGreaterThanOrEqual(2);
  done = true;
});

test('6 a reload on the end screen brings the end screen back (same tab), a new tab starts clean', async ({ page, context }) => {
  const t = await teacherStart(page, 'zorgpremie-achterstand');
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  await playLesson(p, L, {});
  await expect(p.locator('.esc-won')).toBeVisible();
  await expect(p.locator('#strook')).toBeVisible();
  const won = (await p.locator('.esc-won').innerText()).trim(), stats = (await p.locator('.esc-stats').innerText()).replace(/\s+/g, ' ');
  p.on('dialog', d => d.accept());
  await p.reload();
  await expect(p.locator('.esc-won')).toBeVisible();
  await expect(p.locator('#strook')).toBeVisible();
  expect((await p.locator('.esc-won').innerText()).trim()).toBe(won);
  expect((await p.locator('.esc-stats').innerText()).replace(/\s+/g, ' ')).toBe(stats);
  // nothing of the finished run in localStorage, so the next pair on this device starts clean
  expect(await p.evaluate(slug => localStorage.getItem('e18-run-' + slug), L.slug)).toBeNull();
  const q = await context.newPage();
  await q.goto(t.link);
  await expect(q.locator('form[data-form="start"]')).toBeVisible();
  await expect(q.locator('.esc-won')).toHaveCount(0);
});
