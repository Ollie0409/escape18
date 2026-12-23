// Pupil flow on the topic engine: joining, playing every room, wrong answers, hints, locks, reload, tabs, back, fast clicks.
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty, decodeQr, lockCodeOf, findQ, answerQ } from '../lib/fixtures.mjs';

const PILOTS = ['route-18', 'verzekerd'];
const pupilEvents = m => m.backend.events().filter(e => e.type !== 'teacher_start' && e.type !== 'feedback');
// puzzles a pair plays without bonus (Route 18 v1.2: the bonus puzzles are only offered to pairs ahead of time; playLesson skips them)
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.filter(Q => !Q.bonus).length, 0);

// The events one pair must leave behind after a full play (start, 2 checks, every answer, every room, lock, end, feedback).
function expectFullRun(ev, L, code) {
  const types = ev.map(e => e.type);
  expect(types.filter(t => t === 'start')).toHaveLength(1);
  expect(types.filter(t => t === 'check')).toHaveLength(2);
  expect(types.filter(t => t === 'answer')).toHaveLength(nQ(L));
  expect(types.filter(t => t === 'room')).toHaveLength(L.rooms.length);
  expect(types.filter(t => t === 'lock')).toHaveLength(1);
  expect(types.filter(t => t === 'end')).toHaveLength(1);
  expect(new Set(ev.map(e => e.session)).size, 'one session per pair').toBe(1);
  expect(new Set(ev.map(e => e.cls))).toEqual(new Set([code]));
  expect(new Set(ev.map(e => e.eid)).size, 'no event stored twice').toBe(ev.length);
}

for (const slug of PILOTS) {
  test.describe(`pupil ${slug}`, () => {
    test(`join by link, all rooms right, end check, feedback @cross`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(t.link);
      await expect(p.locator('.esc-startf')).toContainText(t.code);
      const L = await lessonData(p);
      const seen = await playLesson(p, L, { feedback: true });
      expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
      await expect(p.locator('.esc-take, .v13-win').first()).toBeVisible(); // Route 18 v1.3: the end screen in three steps
      await waitQueueEmpty(p);
      const ev = pupilEvents(mock);
      expectFullRun(ev, L, t.code);
      expect(ev.filter(e => e.type === 'answer').every(e => e.data.first === true), 'all first time right').toBe(true);
      expect(ev.filter(e => e.type === 'pupil_feedback')).toHaveLength(1);
      expect(ev.find(e => e.type === 'lock').data.opened).toBe(true);
      // privacy: only whitelisted fields, never text typed by pupils
      for (const e of ev) expect(JSON.stringify(e.data)).not.toMatch(/[A-Za-z]{3,} [A-Za-z]{3,} [A-Za-z]{3,}/);
    });

    test(`join by QR: the code on screen scans to the pupil link @cross`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const scanned = await decodeQr(page.locator('.t-qr svg'));
      expect(scanned).toBe(t.link);
      await page.locator('#tproj').click();
      expect(await decodeQr(page.locator('.p-qr svg')), 'board QR').toBe(t.link);
      const p = await context.newPage();
      await p.goto(scanned);
      await expect(p.locator('.esc-startf')).toContainText(t.code);
    });

    test(`join by typed code (lower case) on the plain lesson address`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(SITE() + slug + '/');
      const L = await lessonData(p);
      await playLesson(p, L, { typeCode: t.code.toLowerCase() });
      await waitQueueEmpty(p);
      expectFullRun(pupilEvents(mock), L, t.code);
    });

    test(`wrong and typo codes are refused before the start`, async ({ page, mock }) => {
      await page.goto(SITE() + slug + '/');
      for (const bad of ['ABC', 'AB1CD', 'ABCD0', 'ABCDEF'.slice(0, 5).replace('E', 'O'), 'äbcde']) {
        await page.locator('#klas').fill(bad);
        await page.locator('form[data-form="start"] button[type="submit"]').click();
        await expect(page.locator('#klaserr'), bad).toBeVisible();
      }
      expect(mock.requests).toEqual([]);
    });

    test(`Nee code typed by hand: the pair plays, nothing is sent @cross`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug, { share: 'nee' });
      const p = await context.newPage();
      await p.goto(SITE() + slug + '/');
      const L = await lessonData(p);
      await playLesson(p, L, { typeCode: t.code, feedback: true });
      await p.waitForTimeout(1500);
      expect(mock.requests).toEqual([]);
      expect(await p.evaluate(() => localStorage.getItem('e18q'))).toBeNull();
    });

    test(`Nee code with one digit mistyped as a letter still sends nothing`, async ({ page, mock }) => {
      await page.goto(SITE() + slug + '/');
      const L = await lessonData(page);
      await playLesson(page, L, { typeCode: '2345A', stopAt: 'intro' });
      await page.waitForTimeout(1200);
      expect(mock.requests).toEqual([]);
    });

    test(`no code at all: plays, nothing is sent`, async ({ page, mock }) => {
      await page.goto(SITE() + slug + '/');
      const L = await lessonData(page);
      await playLesson(page, L, { feedback: true });
      await page.waitForTimeout(1000);
      expect(mock.requests).toEqual([]);
    });

    test(`wrong first, hints, then right; lock wrong three times shows the digits`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(t.link);
      const L = await lessonData(p);
      await playLesson(p, L, { wrongFirst: true, hints: true, lockWrong: 3, stopAt: 'lock' });
      // now at the lock with three wrong codes to try
      for (let k = 0; k < 3; k++) {
        const code = lockCodeOf(L).split('').map(d => String((+d + 1) % 10)).join('');
        for (let i = 0; i < code.length; i++) await p.locator('#d' + i).fill(code[i]);
        await p.locator('form[data-form="lock"] button[type="submit"]').click();
        await expect(p.locator('#lockerr')).toBeVisible();
      }
      if (L.kast) await expect(p.locator('#app')).toContainText(L.kast.found + ' ' + lockCodeOf(L)); // Route 18 v1.2: the cabinet shows the code
      else for (const R of L.rooms) await expect(p.locator('.esc-found')).toContainText(R.digit);
      await playLesson(p, L, {});
      await waitQueueEmpty(p);
      const ev = pupilEvents(mock), ans = ev.filter(e => e.type === 'answer');
      expect(ans).toHaveLength(nQ(L));
      expect(ans.every(e => e.data.first === false && e.data.tries === 2 && e.data.hint === true)).toBe(true);
      expect(ev.filter(e => e.type === 'lock').map(e => e.data.opened)).toEqual([false, false, false, true]);
    });

    test(`wrong twice: the answer is shown and the pair goes on`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(t.link);
      const L = await lessonData(p);
      await playLesson(p, L, { wrongTwice: true });
      await waitQueueEmpty(p);
      const ans = pupilEvents(mock).filter(e => e.type === 'answer');
      expect(ans).toHaveLength(nQ(L));
      expect(ans.every(e => e.data.tries === 2 && e.data.first === false)).toBe(true);
    });

    test(`reload mid-room: "Verder waar je was" restores the room under the same session`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(t.link);
      const L = await lessonData(p);
      await playLesson(p, L, { stopAt: 'clue' }); // end of room 1
      if (!L.prologue) { await p.locator('#digit').fill(L.rooms[0].digit); await p.locator('form[data-form="clue"] button[type="submit"]').click(); }
      else if (await p.locator('[data-act="bonus-skip"]').count()) await p.locator('[data-act="bonus-skip"]').click(); // Route 18 v1.2: a note, maybe a bonus offer
      await p.locator('[data-act="next-room"]').click();
      if (await p.locator('[data-act="recall"]').count()) { // Route 18 v1.2: Weet je nog? before case 2 (no star, nothing sent)
        const rq = (await p.locator('#rcq').textContent()).trim(), RR = L.rooms.find(x => x.recall && x.recall.q === rq);
        await p.locator(`[data-act="recall"][data-v="${RR.recall.correct}"]`).click();
      }
      await p.locator('[data-act="go-q"]').click();
      const before = (await p.locator('#qp').textContent()).trim();
      p.on('dialog', d => d.accept());
      await p.reload();
      await expect(p.locator('#resume')).toBeVisible();
      await p.locator('#resumego').click();
      await expect(p.locator('#qp')).toHaveText(before);
      await playLesson(p, L, {});
      await waitQueueEmpty(p);
      expectFullRun(pupilEvents(mock), L, t.code);
    });

    test(`reload on the end screen and "Opnieuw beginnen" do not duplicate a pair`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(t.link);
      const L = await lessonData(p);
      await playLesson(p, L, {});
      await waitQueueEmpty(p);
      await p.reload();
      await expect(p.locator('#resume'), 'a finished run is not offered again').toHaveCount(0);
      await expect(p.locator('[data-act="restart"]'), 'no restart button while a Ja code logs (R24)').toHaveCount(0);
    });

    test(`two tabs on one device: two separate pairs, nothing lost`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const [a, b] = [await context.newPage(), await context.newPage()];
      await a.goto(t.link); await b.goto(t.link);
      const L = await lessonData(a);
      await Promise.all([playLesson(a, L, {}), playLesson(b, L, {})]);
      await waitQueueEmpty(a); await waitQueueEmpty(b);
      const ev = pupilEvents(mock);
      expect(new Set(ev.map(e => e.session)).size).toBe(2);
      expect(ev.filter(e => e.type === 'answer')).toHaveLength(2 * nQ(L));
      expect(new Set(ev.map(e => e.eid)).size).toBe(ev.length);
    });

    test(`back button mid-escape asks first; coming back offers to resume`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(SITE() + 'lessen.html');
      await p.goto(t.link);
      const L = await lessonData(p);
      await playLesson(p, L, { stopAt: 'q' });
      let asked = 0;
      p.on('dialog', d => { asked++; d.accept(); });
      await p.goBack();
      await p.waitForURL(/lessen\.html/);
      expect(asked, 'beforeunload asked before leaving the escape').toBe(1);
      await p.goForward();
      await expect(p.locator('#resume')).toBeVisible();
    });

    test.describe(() => { test.use({ allowExternal: true }); test(`very fast clicking: double taps never count an answer twice`, async ({ page, context, mock, watch }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(t.link);
      const L = await lessonData(p);
      await playLesson(p, L, { stopAt: 'intro' });
      for (let guard = 0; guard < 200; guard++) {
        if (await p.locator('.esc-take, .v13-win').count()) break;
        if (await p.locator('[data-act="go-q"]').count()) { await p.locator('[data-act="go-q"]').dblclick(); continue; }
        if (await p.locator('[data-act="recall"]').count()) { await p.locator('[data-act="recall"]').first().dblclick(); continue; } // Route 18 v1.2: Weet je nog?
        if (await p.locator('[data-act="call"], #callnext').count()) { await p.locator('#callnext, [data-act="call"]:not([disabled])').first().dblclick({ force: true }).catch(() => {}); continue; } // v1.3: a phone call
        if (await p.locator('[data-act="next-q"]').count()) { await p.locator('[data-act="next-q"]').dblclick({ force: true }).catch(() => {}); continue; }
        if (await p.locator('#qp').count()) {
          const { Q } = findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent());
          if (Q.type === 'single') { await p.locator(`[data-act="pick"][data-v="${Q.correct}"]`).dblclick({ force: true }).catch(() => {}); if (await p.locator('[data-act="single-ok"]').count()) await p.locator('[data-act="single-ok"]').first().dblclick({ force: true }).catch(() => {}); continue; } // v1.3: then Zeker or Gok
          await answerQ(p, Q, false); continue;
        }
        break;
      }
      await playLesson(p, L, {});
      await waitQueueEmpty(p);
      const ans = pupilEvents(mock).filter(e => e.type === 'answer');
      expect(ans).toHaveLength(nQ(L));
      expect(new Set(ans.map(e => e.data.q)).size).toBe(nQ(L));
      // L-DOUBLETAP (REPORT.md, fixed 4 Dec 2026 by the lesson factory): links in the feedback card ignore taps for 500 ms after an answer,
      // so a double tap on the right answer opens no source link.
      expect(watch.external, 'L-DOUBLETAP: source link(s) opened by a double tap').toEqual([]);
    }); });

    test(`"We stoppen" before the lock: end check and end screen still work`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(t.link + '&tijd=5'); // 5-minute escape so "We stoppen" goes straight to the stop screen
      const L = await lessonData(p);
      await playLesson(p, L, { stopAt: 'q' });
      await p.locator('#westop').click();
      if (await p.locator('#westopyes').count()) await p.locator('#westopyes').click();
      await expect(p.locator('#stoph')).toBeVisible();
      await playLesson(p, L, { feedback: true });
      await waitQueueEmpty(p);
      const ev = pupilEvents(mock);
      expect(ev.filter(e => e.type === 'lock').map(e => e.data.opened)).toEqual([false]);
      expect(ev.filter(e => e.type === 'check')).toHaveLength(2);
      expect(ev.filter(e => e.type === 'end')).toHaveLength(1);
    });

    test(`pupil feedback: a double tap on Verstuur sends it once`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug);
      const p = await context.newPage();
      await p.goto(t.link);
      const L = await lessonData(p);
      await playLesson(p, L, { toFeedback: true }); // Route 18 v1.3: the feedback is on step 1 of the end screen
      await p.locator('[data-act="tap"][data-k="fun"][data-v="5"]').click();
      await p.locator('[data-act="tap"][data-k="learned"][data-v="2"]').click();
      await p.locator('[data-act="send-pfb"]').dblclick();
      await waitQueueEmpty(p);
      const fb = pupilEvents(mock).filter(e => e.type === 'pupil_feedback');
      expect(fb).toHaveLength(1);
      expect(fb[0].data).toEqual({ fun: 5, learned: 2 });
    });
  });
}

test('time is up: the pupil sees a calm notice, the teacher timer stops at 00:00 (fake clock)', async ({ page, context, mock }) => {
  await context.clock.install();
  const t = await teacherStart(page, 'route-18');
  // Route 18 v1.2 has one timer of 24 minutes (pilotafwijking 4); the link carries it when the teacher chose another time, here by hand
  await expect(page.locator('.t-dur')).toHaveText(['24 min']);
  await page.locator('#trun').click();
  const p = await context.newPage();
  await p.goto(t.link.replace(/&tijd=\d+/, '') + '&tijd=24');
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'q' });
  await context.clock.fastForward('24:30');
  await context.clock.runFor(1000);
  // Route 18 v1.3 (concept-afwijking 12): at 00:00 the screen goes to Tijd! by itself (then the end check) instead of the notice
  if (L.v13) await expect(p.locator('#stoph')).toContainText('Tijd!'); else await expect(p.locator('#timeup')).toBeVisible();
  await expect(page.locator('#tclock')).toHaveText('00:00');
  await expect(page.locator('#tover')).toBeVisible();
});

test('shared device (R9): a run left by another class is not offered to the next class', async ({ page, context, mock }) => {
  const a = await teacherStart(page, 'route-18');
  const p = await context.newPage();
  await p.goto(a.link);
  const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'q' });
  p.on('dialog', d => d.accept());
  await p.goto(a.link);
  await expect(p.locator('#resume'), 'same class: resume offered').toBeVisible();
  await page.locator('[data-act="t-new"]').click(); // the next lesson period: Nieuwe klascode
  await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click();
  const code2 = (await page.locator('#tcode').textContent()).trim();
  await p.goto(a.link.replace(a.code, code2));
  await expect(p.locator('#resume'), 'another class code: no resume card').toHaveCount(0);
  // and a stored run older than 60 minutes is gone as well
  await p.goto(a.link);
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('e18-run-')) { const x = JSON.parse(localStorage.getItem(k)); x.at -= 61 * 60000; localStorage.setItem(k, JSON.stringify(x)); } sessionStorage.clear(); });
  await p.goto('about:blank'); await p.goto(a.link);
  await expect(p.locator('#resume')).toHaveCount(0);
});
