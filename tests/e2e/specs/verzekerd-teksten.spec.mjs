// Verzekerd na je 18e versie 1.1 (pilotafwijking 5, 18 Dec 2026): only texts in the rooms change. Questions with more answers say how many are
// right, the tip after a wrong answer names the mistake made most often, the reporting question says what Noor already has, and the intros of
// rooms 1 to 3 are shorter. What is measured stays byte for byte as on main (aae3ecd): the start and end check, every answer option, every right
// answer, the order of the questions, the digits and the lock code 2348. The shared engine (belasting-terug.html.tpl) is not touched.
// Since Verzekerd v1.2 (concept-afwijking 8, 19 Dec 2026) v1.1 lives on the reserve address verzekerd-v11/ (noindex, not linked), built from
// src/lesdata/verzekerd-v11.json on the same engine, with the same version and product in its events; these tests run there.
import { test, expect, SITE, teacherStart, lessonData, playLesson, findQ, answerQ } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const FROZEN = JSON.parse(fs.readFileSync(new URL('../lib/verzekerd-v1.0-frozen.json', import.meta.url), 'utf8'));
const rawBlob = html => html.match(/window\.E18_LESSON=(.*);\n/)[1];
const cut = (raw, a, b) => raw.slice(raw.indexOf(a) + a.length, raw.indexOf(b));
const sha256 = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const LF = path.join(REPO, 'tools', 'lesfabriek', 'src');
const PAGE = () => fs.readFileSync(path.join(REPO, 'verzekerd-v11', 'index.html'), 'utf8');
const SRC = () => JSON.parse(fs.readFileSync(path.join(LF, 'lesdata', 'verzekerd-v11.json'), 'utf8'));
const answers = L => L.rooms.map(R => ({ id: R.id, digit: R.digit, questions: R.questions.map(Q => Object.assign({ id: Q.id, type: Q.type, options: Q.options, correct: Q.correct },
  Q.unit !== undefined ? { unit: Q.unit } : {}, Q.tolerance !== undefined ? { tolerance: Q.tolerance } : {})) }));
const q = (L, r, id) => L.rooms.find(R => R.id === r).questions.find(Q => Q.id === id);
const sentences = s => String(s).split(/(?<=[.?!])\s+/).filter(Boolean);

test('Verzekerd v1.1 keeps the check, every option, every right answer, the question order and lock code 2348 of main', () => {
  const raw = rawBlob(PAGE()), L = JSON.parse(raw);
  expect(sha256(cut(raw, '"check":', ',"rooms":'))).toBe(FROZEN.checkRawSha256);
  for (const X of [L, SRC()]) {
    expect(JSON.stringify(X.check)).toBe(JSON.stringify(FROZEN.check));
    expect(JSON.stringify(answers(X))).toBe(JSON.stringify(FROZEN.rooms));
    expect(X.rooms.map(R => R.digit).join('')).toBe('2348');
    expect(X.lessonVersion).toBe('1.1');
  }
  let main = null;
  try { main = execFileSync('git', ['-C', REPO, 'show', FROZEN.source.commit + ':verzekerd/index.html'], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { /* shallow clone */ }
  if (main) {
    const mraw = rawBlob(main), M = JSON.parse(mraw);
    expect(cut(raw, '"check":', ',"rooms":')).toBe(cut(mraw, '"check":', ',"rooms":'));
    expect(JSON.stringify(answers(L))).toBe(JSON.stringify(answers(M)));
    expect(M.lessonVersion).toBeUndefined();
  } else test.info().annotations.push({ type: 'note', description: 'no git history of main here: compared with the frozen copy only' });
});

test('Verzekerd v1.1: version verzekerd-v1.1-<date>-<sha>; the shared engine and the other lessons keep their bytes and versions', async ({ page }) => {
  await page.goto(SITE() + 'verzekerd-v11/');
  const v = await page.evaluate(() => window.E18_BUILD.version);
  expect(v).toBe('verzekerd-v1.1-20261218-1ac41ac'); // exactly the version of v1.1 on main (a647efc) and in its events
  const man = JSON.parse(fs.readFileSync(path.join(LF, 'pages.json'), 'utf8'));
  expect(man['verzekerd-v11'].build).toBe(v);
  expect(man['verzekerd-v11'].engine).toBe('belasting-terug.html.tpl');
  expect(man['verzekerd-v11'].reserve).toBe('1.1');
  const shared = crypto.createHash('sha1').update(fs.readFileSync(path.join(LF, 'engine', 'belasting-terug.html.tpl'), 'utf8'), 'utf8').digest('hex');
  for (const [k, e] of Object.entries(man).filter(([, e]) => e.engine === 'belasting-terug.html.tpl')) expect(e.engine_sha1, k).toBe(shared);
  // the Rotterdam and English copies of Verzekerd are not part of this change
  for (const k of ['g/rotterdam/verzekerd', 'en/verzekerd']) expect(man[k].build, k).not.toContain('-v1.1-');
});

test('Verzekerd v1.1 texts: the number of answers, the most made mistake, what Noor already has, short intros, no dashes', () => {
  const L = SRC();
  expect(q(L, 'moet', 'verplicht').legend).toBe('Tik er twee aan.');
  expect(q(L, 'polis', 'betaalt').legend).toBe('Tik er twee aan.');
  expect(q(L, 'melden', 'bewijs').legend).toBe('Tik er twee aan. Kijk op het formulier wat ze al heeft.');
  expect(q(L, 'melden', 'bewijs').prompt).toBe('Noor heeft al een paar dingen. Wat moet ze nog doen voordat ze het formulier opstuurt?');
  for (const [r, id] of [['moet', 'verplicht'], ['polis', 'betaalt'], ['melden', 'bewijs']]) expect(q(L, r, id).correct, id).toHaveLength(2);
  expect(q(L, 'risico', 'wadlicht').retry).toContain('Kwam je op € 470?');
  expect(q(L, 'risico', 'vrijwillig').retry).toContain('Kwam je op € 240 minder?');
  expect(q(L, 'risico', 'verwacht').retry).toContain('De kans is 1 op 10.');
  expect(q(L, 'melden', 'termijn').retry).toBe('Op 1 oktober zelf melden mag ook. Maar wat is de laatste dag? Tel 7 dagen na 1 oktober.'); // factcheck 18 Dec 2026 (F5)
  expect(q(L, 'polis', 'daan').retry).toBe('Daan maakte de schade. Wie betaalt als hij geen verzekering heeft?');
  for (const R of L.rooms.slice(0, 3)) expect(sentences(R.intro).length, R.id).toBeLessThanOrEqual(3);
  const texts = L.rooms.flatMap(R => [R.intro, ...R.questions.flatMap(Q => [Q.prompt, Q.legend, Q.retry].filter(Boolean))]);
  for (const s of texts) expect(s, s).not.toMatch(/[–—]| - /);
  // the facts a question needs are still on screen: Noor lives in the Netherlands and has a scooter on her name
  expect(L.rooms[0].intro).toContain('Zeestad');
  expect(L.rooms[0].intro).toContain('scooter op haar naam');
});

test('Verzekerd v1.1 plays through with a wrong answer first everywhere; the tips name the mistake', async ({ page, context }) => {
  const t = await teacherStart(page, 'verzekerd-v11');
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.lessonVersion).toBe('1.1');
  // room 3, Wadlicht: 470 (the two hospital bills without the own risk) gives the tip about 470. Play right up to that question.
  for (let i = 0; i < 60; i++) {
    if (await p.locator('form[data-form="start"]').count()) { await p.locator('form[data-form="start"] button[type="submit"]').click(); continue; }
    if (await p.locator('form[data-form="check"]').count()) { await playLesson(p, L, { maxSteps: 1 }).catch(() => {}); continue; }
    if (await p.locator('[data-act="go-q"]').count()) { await p.locator('[data-act="go-q"]').click(); continue; }
    if (await p.locator('[data-act="next-q"]').count()) { await p.locator('[data-act="next-q"]').click(); continue; }
    if (await p.locator('[data-act="next-room"]').count()) { await p.locator('[data-act="next-room"]').click(); continue; }
    if (await p.locator('#digit').count()) { const title = (await p.locator('.esc-hud .esc-h1').textContent()).trim(), R = L.rooms.find(x => x.title.trim() === title); await p.locator('#digit').fill(R.digit); await p.locator('form[data-form="clue"] button[type="submit"]').click(); continue; }
    const hit = findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent());
    if (hit.Q.id === 'wadlicht') break;
    await answerQ(p, hit.Q, false);
  }
  await expect(p.locator('#qp')).toHaveText(q(L, 'risico', 'wadlicht').prompt);
  await p.locator('#num').fill('470');
  await p.locator('form[data-form="num"] button[type="submit"]').click();
  await expect(p.locator('#nudge')).toContainText('Kwam je op € 470? Dat kosten de ziekenhuisrekeningen samen.');
  const seen = await playLesson(p, L, { wrongFirst: true, feedback: true });
  expect(seen.at(-1)).toBe('win');
});

test('Verzekerd v1.1: the multi-answer questions show their number on screen and on paper', async ({ page }) => {
  await page.goto(SITE() + 'verzekerd-v11/');
  const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'q' });
  await expect(page.locator('#qp')).toHaveText(q(L, 'moet', 'verplicht').prompt);
  await expect(page.locator('.esc-legend')).toHaveText('Tik er twee aan.');
  // Kamers op papier carries the same legend
  const paper = await page.evaluate(() => document.querySelector('.paper') ? document.querySelector('.paper').textContent : '');
  if (paper) expect(paper).toContain('Tik er twee aan.');
});

test('reserve v1.1: noindex, the version in the title, no canonical, not linked, not in the sitemap; the same product as v1.2', async ({ page }) => {
  const html = PAGE();
  expect(html).toContain('<meta name="robots" content="noindex">');
  expect(html).toContain('<title>Verzekerd na je 18e · reserve versie 1.1 · Escape 18</title>');
  expect(html).not.toContain('rel="canonical"');
  // the page equals v1.1 on main apart from those lines (the canonical is the only line that goes)
  let main = null;
  try { main = execFileSync('git', ['-C', REPO, 'show', 'a647efc:verzekerd/index.html'], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { /* shallow clone */ }
  if (main) {
    const norm = h => h.replace('<meta name="robots" content="noindex">\n', '').replace(' · reserve versie 1.1', '').replace(/<link rel="canonical"[^>]*>\n/, '');
    expect(norm(html)).toBe(norm(main));
  }
  expect(fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8')).not.toContain('verzekerd-v11');
  expect(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8')).not.toContain('verzekerd-v11');
  for (const f of ['index.html', 'lessen.html', 'docenten/index.html', 'les/verzekerd.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).not.toContain('verzekerd-v11');
  await page.goto(SITE() + 'verzekerd-v11/');
  expect(await page.evaluate(() => window.E18_LESSON.slug)).toBe('verzekerd'); // product escape18-verzekerd, as on main
});
