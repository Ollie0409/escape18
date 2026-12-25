// Added 5 Dec 2026 (pilot werkorder P1, Route 18 v1.0; since 18 Dec 2026 v1.1, see route18-v11.spec.mjs): control question, chosen option, answer.right and room.clue, lesson version,
// fair lock (no digits in the bar, no code field in the stop window), class strip, pupil "lastigst", Delen status line, report link.
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Since Route 18 v1.2 (pilotafwijking 4) this runs on the v1.1 reserve address: room.clue is a v1.0 and v1.1 field (v1.2 sends room and sec only, see route18-v12.spec.mjs).
test('Route 18 v1.1 (reserve address): version, control question, choice and ctl, right and clue, class strip, lastigst @cross', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'route-18-v11');
  await expect(page.locator('#tcode')).toBeFocused();
  await expect(page.locator('#tsync')).toHaveText(/Delen: verbonden\./, { timeout: 15000 });
  await expect(page.locator('#tdisc')).toContainText('Lesversie 1.1.');
  await expect(page.locator('#tchanges')).toContainText('1.0');
  await expect(page.locator('#tchanges')).toContainText('1.1');
  expect(await page.evaluate(() => window.E18_BUILD.version)).toBe('route-18-v1.1-20261218-3151163'); // v1.1 (pilotafwijking 2), on the reserve address since v1.2
  expect(await page.locator('#trepmail a').getAttribute('href')).toContain(encodeURIComponent('docenten/klasrapport.html?klas=' + t.code));

  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.check.A.at(-1)).toMatchObject({ id: 'XA', control: true });
  expect(L.check.B.at(-1)).toMatchObject({ id: 'XB', control: true });
  for (const f of ['A', 'B']) for (const Q of L.check[f]) expect(Q.options, Q.id).toHaveLength(4);
  await playLesson(p, L, { stopAt: 'lock' });
  expect(await p.locator('.esc-slots').textContent(), 'no digits in the bar before the lock opens').not.toMatch(/\d/);
  await playLesson(p, L, {});
  await expect(p.locator('#xline')).toContainText('Extra vraag (hoorde niet bij deze les)');
  await expect(p.locator('#strook')).toContainText('Lesvragen vóór: 3 of 4 goed');
  await expect(p.locator('.esc-chk-t')).not.toContainText(L.check.A.at(-1).prompt);
  await expect(p.locator('#buddy')).toBeVisible();
  await p.locator('[data-act="tap"][data-k="fun"][data-v="4"]').click();
  await p.locator('[data-act="tap"][data-k="learned"][data-v="4"]').click();
  await p.locator('[data-act="hard"][data-v="regels"]').click();
  await p.locator('[data-act="send-pfb"]').click();
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.cls === t.code);
  const checks = ev.filter(e => e.type === 'check');
  expect(checks).toHaveLength(2);
  for (const c of checks) {
    expect(c.data.max).toBe(4);
    expect(c.data.score).toBeLessThanOrEqual(4);
    expect(c.data.items).toHaveLength(5);
    expect(c.data.items.filter(x => x.ctl === true).map(x => x.q)).toEqual([c.data.phase === 'start' ? (c.data.form === 'A' ? 'XA' : 'XB') : (c.data.form === 'A' ? 'XA' : 'XB')]);
    for (const it of c.data.items) expect(it.choice, it.q).toMatch(/^[a-d]$/);
  }
  const start = checks.find(c => c.data.phase === 'start');
  expect(start.data.ceil).toBe(start.data.score === 4);
  for (const a of ev.filter(e => e.type === 'answer')) expect(typeof a.data.right).toBe('boolean');
  for (const r of ev.filter(e => e.type === 'room')) expect([0, 1, 2]).toContain(r.data.clue);
  expect(ev.find(e => e.type === 'pupil_feedback').data.hard).toBe('regels');
  expect(new Set(ev.map(e => e.version))).toEqual(new Set([await page.evaluate(() => window.E18_BUILD.version)]));
});

test('stop window: no code field, the end screen names the rooms reached', async ({ page, context }) => {
  const t = await teacherStart(page, 'zorgpremie-achterstand');
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'intro' });
  await p.locator('[data-act="we-stop"]').first().click();
  if (await p.locator('#westopyes').count()) await p.locator('#westopyes').click();
  await expect(p.locator('#pskip')).toBeVisible();
  await expect(p.locator('form[data-form="lock"]')).toHaveCount(0);
  await expect(p.locator('.esc-stopv')).toContainText('De tijd is om. Ga door naar de eindcheck.');
  await p.locator('#pskip').click();
  await playLesson(p, L, {});
  await expect(p.locator('.esc-won')).toHaveText(/Jullie haalden \d van de 4 kamers\./);
  await expect(p.locator('#quick')).toContainText('Lotte wordt 18 op 30 april');
});

test('Nee: no Delen status line, typed-code note, no report link mail', async ({ page }) => {
  await teacherStart(page, 'route-18', { share: 'nee' });
  await expect(page.locator('#tsync')).toHaveCount(0);
  await expect(page.locator('#ttyped')).toContainText('Leerlingen krijgen geen melding als de tijd om is');
  await expect(page.locator('#trepmail')).toHaveCount(0);
});

// Added 6 Dec 2026 (overzichtschat): Zorgpremie niet betaald is the second pilot lesson after Route 18, so it is v1.0 too, and its
// control question may not be taught in Route 18 (the old XA about mbo exceptions was Route 18 rule r5; XA-2 is about pauses).
test('Zorgpremie v1.0: lesson version, XA-2 control question not taught in Route 18', async ({ page }) => {
  await teacherStart(page, 'zorgpremie-achterstand');
  await expect(page.locator('#tdisc')).toContainText('Lesversie 1.0.');
  expect(await page.evaluate(() => window.E18_BUILD.version)).toMatch(/^zorgpremie-achterstand-v1\.0-20261218-[0-9a-f]{7}$/);
  const Z = await lessonData(page);
  const ctl = ['A', 'B'].map(f => Z.check[f].filter(q => q.control));
  expect(ctl.map(c => c.map(q => q.id))).toEqual([['XA-2'], ['XB']]);
  expect(JSON.stringify(Z.check)).not.toContain('"XA"');
  await page.goto(SITE() + 'route-18/');
  const R = JSON.stringify(await lessonData(page)).toLowerCase();
  for (const w of ['pauze', 'incassokosten']) expect(R, w).not.toContain(w);
});

// Added 6 Dec 2026 (examiner review of PR #76, M2): XA-2 (pause) and XB (incassokosten at a betaaldienst) are taught in other lessons.
// The teacher plan names every lesson that teaches them, so the class's earlier lessons decide whether question 5 counts as a control.
test('Zorgpremie v1.0: the startcheck plan names every lesson that teaches the topic of XA-2 or XB', () => {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../tools/lesfabriek/src/lesdata');
  const Z = JSON.parse(fs.readFileSync(path.join(dir, 'zorgpremie-achterstand.json'), 'utf8'));
  const plan = Z.teacher.plan.find(p => p.title === 'Startcheck').text;
  const teach = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && !/^(en__|g__)/.test(f) && f !== 'zorgpremie-achterstand.json')) {
    const L = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const rooms = JSON.stringify(L.rooms || []).toLowerCase();
    if (/\bpauze\b/.test(rooms) || rooms.includes('incassokosten')) teach.push(L.title);
  }
  expect(teach.length).toBeGreaterThan(0);
  for (const t of teach) expect(plan, t).toContain(t);
});
