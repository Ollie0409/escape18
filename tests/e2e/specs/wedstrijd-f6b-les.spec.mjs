// F6b (PLAN v3 F6, lesson events on the own origin): the deploy bundle (relay/bundle.mjs, built here from the lesson copy in git, as
// `npm run deploy` builds it) is served by relay/dev-server.mjs, so the lesson and the pupil shell share ONE origin, exactly as on the
// Worker. The real lesson "Je eerste maandbudget" is played by script through the DOM of its frame (start check, room 1: three
// questions, one of them wrong first, then the digit). The lesson is never changed. Checked: the events the real lesson sends
// (start, answers with right and first, room), what leaves the pupil device (no check scores, no seconds per question, no ratings),
// what the relay holds, the own points on the pupil bar and the class goal on the teacher's board; no request leaves the own origin.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { test as base, expect } from '../lib/fixtures.mjs';
import { startRelay, P } from '../lib/relay-bots.mjs';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'maandbudget';
const SCORE = createRequire(import.meta.url)('../../../live/core/score.js');
const CAT = JSON.parse(fs.readFileSync(new URL('../../../live/catalog.json', import.meta.url), 'utf8'));
const L = CAT.lessons.find((l) => l.slug === SLUG);

let BUNDLE = null;
function buildBundle() {
  if (BUNDLE) return BUNDLE;
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'e18-f6b-')), 'site'); // one folder per worker process
  // --ref HEAD: the lesson copy of this commit (identical to main, which padbewaker guards); a shallow CI checkout has no origin/main.
  execFileSync('node', [path.join(REPO, 'relay', 'bundle.mjs'), '--ref', 'HEAD', '--out', out, '--quiet'], { stdio: 'pipe' });
  BUNDLE = out;
  return out;
}

const test = base.extend({
  relay: async ({}, use) => {
    const S = await startRelay({ root: buildBundle() });
    await use(S);
    await S.close();
  }
});

test('the real maandbudget lesson in the pupil shell, from the deploy bundle on one origin: events, points, board', async ({ page, context, relay }) => {
  test.setTimeout(120000);
  // Every request stays on the own origin (the lesson and the shell share it; DM3: nothing goes to Google or a CDN).
  const foreign = [];
  context.on('request', (r) => { const u = r.url(); if (!u.startsWith(relay.url) && !u.startsWith('ws://127.0.0.1') && !u.startsWith('data:') && !u.startsWith('blob:') && !u.startsWith('about:')) foreign.push(u); });

  // Teacher (wedstrijd) and one real pupil.
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#vSetup')).toBeVisible();
  await page.locator('#suGo').click();
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  const code = (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
  const pupil = await context.newPage();
  const rawFromLesson = [], sent = [];
  await pupil.addInitScript(() => {
    window.__lesson = [];
    window.addEventListener('message', (e) => { const d = e.data; if (d && d.e18p === 'events' && Array.isArray(d.batch)) d.batch.forEach((x) => window.__lesson.push({ type: x.type, data: x.data })); }, true);
  });
  pupil.on('websocket', (ws) => ws.on('framesent', (f) => { try { const m = JSON.parse(String(f.payload)); if (m.t === 'events') sent.push(...m.batch); } catch (e) { /* not json */ } }));
  await pupil.goto(relay.url + '/live/speel/?klas=' + code);
  await expect(pupil.locator('#wait-team')).toBeVisible();
  await page.locator('#btnStart').click();
  await page.locator('#btnProjector').click();
  const goal = P.classGoal(1, L.rooms.length);
  const goalText = page.locator('#board #bGoalText');
  await expect(goalText).toHaveText('Samen 0 van ' + goal + ' kamers open');

  // The lesson frame is on the own origin, from the bundle.
  await expect(pupil.locator('#lesson')).toHaveAttribute('src', new RegExp('/' + SLUG + '/index\\.html'));
  const lf = pupil.frameLocator('#lesson');
  await expect(lf.locator('.esc-go')).toBeVisible({ timeout: 20000 });
  const fr = pupil.frames().find((f) => f.url().includes('/' + SLUG + '/index.html'));
  expect(new URL(fr.url()).origin).toBe(new URL(relay.url).origin);
  const R1 = await lf.locator('body').evaluate(() => JSON.parse(JSON.stringify(window.E18_LESSON.rooms[0])));
  expect(R1.id).toBe(L.rooms[0].id);

  // Start, start check (first option everywhere; the relay must drop these scores), room 1.
  await lf.locator('.esc-go').click();
  await expect(lf.locator('form[data-form="check"]')).toBeVisible();
  await lf.locator('form[data-form="check"]').evaluate((f) => f.querySelectorAll('fieldset.card').forEach((fs) => fs.querySelector('input[type=radio]').click()));
  await lf.locator('form[data-form="check"] button[type="submit"]').click();
  await lf.locator('.esc-go', { hasText: 'Naar de eerste vraag' }).click();

  const answers = [];
  for (let i = 0; i < R1.questions.length; i++) {
    const Q = R1.questions[i];
    const wrongFirst = i === 1; // the second question: wrong once, then right
    await expect(lf.locator('#qp')).toBeVisible();
    if (Q.type === 'single') {
      const wrong = Q.options.find((o) => o[0] !== Q.correct)[0];
      if (wrongFirst) await lf.locator(`button[data-act="pick"][data-v="${wrong}"]`).click();
      await lf.locator(`button[data-act="pick"][data-v="${Q.correct}"]`).click();
    } else {
      if (wrongFirst) { await lf.locator('#num').fill('1'); await lf.locator('form[data-form="num"] button[type="submit"]').click(); await expect(lf.locator('#nudge')).toBeVisible(); }
      await lf.locator('#num').fill(String(Q.correct));
      await lf.locator('form[data-form="num"] button[type="submit"]').click();
    }
    await expect(lf.locator('#fb')).toBeVisible();
    answers.push({ q: Q.id, first: !wrongFirst, tries: wrongFirst ? 2 : 1 });
    await lf.locator('[data-act="next-q"]').click();
  }
  // The digit of the room (a reading gate may sit in front of the form).
  const gate = lf.locator('[data-act="clue-gate"]');
  if (await gate.count()) await gate.first().click();
  await lf.locator('#digit').fill(R1.digit);
  await lf.locator('form[data-form="clue"] button[type="submit"]').click();
  await expect(lf.locator('#cluefb')).toBeVisible();

  // What the real lesson sent to the shell: start, answers (first and right), room. Plus the old check, which must not travel on.
  await expect.poll(() => pupil.evaluate(() => window.__lesson.map((e) => e.type).join(',')), { timeout: 15000 }).toMatch(/room/);
  const raw = await pupil.evaluate(() => window.__lesson);
  const types = raw.map((e) => e.type);
  expect(types).toContain('start');
  expect(types.filter((t) => t === 'answer')).toHaveLength(R1.questions.length);
  expect(types.filter((t) => t === 'room')).toHaveLength(1);
  expect(types).toContain('check'); // the lesson still sends its check; the shell and the relay drop it (F6)
  raw.filter((e) => e.type === 'answer').forEach((e, i) => {
    expect(e.data.room).toBe(R1.id);
    expect(e.data.q).toBe(answers[i].q);
    expect(e.data.first).toBe(answers[i].first);
    expect(e.data.tries).toBe(answers[i].tries);
    expect(e.data.right).toBe(true);
    expect(typeof e.data.sec).toBe('number'); // the lesson measures seconds; they must not leave the device
  });
  expect(raw.find((e) => e.type === 'room').data.room).toBe(R1.id);

  // What left the device: only the whitelist, no check, no ratings, no seconds per question or room.
  await expect.poll(() => sent.filter((e) => e.type === 'room').length, { timeout: 15000 }).toBe(1);
  expect(new Set(sent.map((e) => e.type))).toEqual(new Set(['start', 'answer', 'room']));
  for (const e of sent) {
    expect(Object.keys(e.data)).not.toContain('sec');
    expect(JSON.stringify(e)).not.toMatch(/"(pre|post|items|fun|learned|conf)"/);
  }
  expect(sent.filter((e) => e.type === 'answer').map((e) => [e.data.q, e.data.first, e.data.tries, e.data.right])).toEqual(answers.map((a) => [a.q, a.first, a.tries, true]));

  // The relay: counted once, right rooms, no check data anywhere in what it holds.
  await expect.poll(() => relay.exportClass(code).teams[0].answers.n, { timeout: 10000 }).toBe(R1.questions.length);
  const T = relay.exportClass(code).teams[0];
  expect(T.answers.firstRight).toBe(answers.filter((a) => a.first).length);
  expect(T.roomsDone).toEqual([R1.id]);
  expect(T.room).toBe(L.rooms[1].id);
  expect(JSON.stringify(T)).not.toMatch(/"(pre|post|fun|learned)"/);

  // Own points on the pupil bar (SP1: 30 first time right, 15 right at the second try) and the class goal on both sides.
  const want = answers.reduce((n, a) => n + SCORE.questionPoints({ first: a.first, tries: a.tries, right: true }), 0);
  expect(want).toBe(75);
  await expect(pupil.locator('#bar-pts-n')).toHaveText(String(want));
  await expect(pupil.locator('#bar-goal-n')).toHaveText('1 van ' + goal);
  await expect(goalText).toHaveText('Samen 1 van ' + goal + ' kamers open', { timeout: 6000 });
  expect(foreign, 'requests that left the own origin').toEqual([]);
});
