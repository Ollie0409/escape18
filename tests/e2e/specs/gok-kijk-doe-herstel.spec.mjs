// Pilotafwijking 18 (24 Dec 2026), Route 18 "Gok, kijk, doe" (route-18-cycli/): the next class never plays under the old class code, the class code is on the
// start check and the end check, and the help for a wrong class code is right for this lesson. What is measured does not change: the same play gives the
// same events in the old and the new page, and a class that runs on the old page goes on in the new one. The page of route-18/ has its own spec.
import { test, expect, SITE, teacherStart, lessonData, playLesson, waitQueueEmpty } from '../lib/fixtures.mjs';
import { newBackend } from '../lib/backend-mock.mjs';
import { playMission, finishMission, startCode, state, PERSONAS } from '../../../tools/structuur-proef/test/speler.mjs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'route-18-cycli', OLD = 'c29cbcf4', TS = 'e18-tstate-route-18'; // OLD: main before this change
const oldPage = () => { try { return execFileSync('git', ['-C', REPO, 'show', `${OLD}:${SLUG}/index.html`], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const reopen = async (page, hash = '#docent') => { await page.goto('about:blank'); await page.goto(SITE() + SLUG + '/' + hash); };
const ago = (page, min) => page.evaluate(([k, m]) => { const x = JSON.parse(localStorage.getItem(k)); x.at -= m * 60000; localStorage.setItem(k, JSON.stringify(x)); }, [TS, min]);
const inFirstScreen = async loc => { const b = await loc.boundingBox(), vh = loc.page().viewportSize().height; expect(b.y).toBeGreaterThanOrEqual(0); expect(b.y + b.height).toBeLessThanOrEqual(vh); };
const start = async page => { await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click(); return (await page.locator('#tcode').textContent()).trim(); };
test.beforeEach(async ({ context }) => { await context.addInitScript(() => { window.E18_REST_MS = 0; }); }); // the tests tap faster than a pupil

test('the button for a new class is in the first screen, also when nobody taps Stop; it gives a new code and shows the question Ja or Nee', async ({ page }) => {
  for (const vp of [{ width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 360, height: 740 }]) for (const stop of [false, true]) {
    await page.setViewportSize(vp);
    const t = await teacherStart(page, SLUG), b = page.locator('[data-act="t-new"]');
    const before = await page.locator('#tstop').evaluate(e => e.getBoundingClientRect().top + scrollY);
    if (stop) { await page.locator('#tstop').click(); expect(Math.abs(await page.locator('#tstop').evaluate(e => e.getBoundingClientRect().top + scrollY) - before), 'the stop button stays where it was').toBeLessThan(vp.width > 400 ? 1 : 1e6); }
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(b).toHaveCount(1); await expect(b).toHaveText('Nieuwe klascode (nieuwe klas)'); await inFirstScreen(b);
    await expect(page.locator('#tnext')).toContainText('anders tellen twee klassen als één');
    await b.click();
    await expect(page.locator('#tcode, #tnext')).toHaveCount(0);
    await inFirstScreen(page.locator('[data-act="t-share"][data-v="ja"]'));
    expect(await start(page)).not.toBe(t.code);
    await page.locator('[data-act="t-new"]').click();
  }
});

test('the screen asks "same class or new class" when it opens, or comes back into view, with a finished class; no code to copy before the answer', async ({ page }) => {
  const t = await teacherStart(page, SLUG), ask = page.locator('#task');
  await ago(page, 40); await reopen(page); // still the same lesson: no question
  await expect(page.locator('#tcode')).toHaveText(t.code); await expect(ask).toHaveCount(0);
  await ago(page, 10); await reopen(page); // 50 minutes, nobody tapped Stop or used the timer
  await expect(ask).toContainText('Dezelfde klas of een nieuwe klas?'); await expect(ask).toContainText(new RegExp(`een les van \\d\\d\\.\\d\\d uur, met klascode ${t.code}`));
  await expect(page.locator('#tcode, #tstop, #cybord, #cycodes')).toHaveCount(0);
  expect(await page.$$eval('a[href*="klas="]', e => e.length)).toBe(0);
  await inFirstScreen(page.locator('#tasknew'));
  await page.locator('#tasksame').click(); await expect(page.locator('#tcode')).toHaveText(t.code);
  await reopen(page); await expect(ask).toHaveCount(0); // the answer holds
  const show = () => page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
  await show(); await expect(ask).toHaveCount(0);
  await ago(page, 46); await show(); await expect(ask).toBeVisible(); // the tab stayed open next to the board, and the next class comes in
  await page.locator('#tasksame').click(); await page.locator('#tstop').click();
  await reopen(page); await expect(ask).toBeVisible(); // stopped: also asked
  await reopen(page, '#bord'); await expect(ask).toBeVisible(); await expect(page.locator('#pcode')).toHaveCount(0);
  await page.locator('#tasknew').click(); await expect(page.locator('#shareq')).toBeVisible();
  expect(await start(page)).not.toBe(t.code); await expect(page.locator('#tclock')).toHaveText('24:00');
  await expect(page.locator('#cybordlink')).toHaveAttribute('href', new RegExp('klas=' + (await page.locator('#tcode').textContent()).trim()));
});

test('the class code is on the start check and the end check, never on the boss or the end screen; the help says what this lesson does', async ({ page, context, mock }) => {
  const t = await teacherStart(page, SLUG), p = await context.newPage(), tag = p.locator('.cy-klastag');
  await p.goto(t.link); await expect(tag).toHaveCount(0);
  const L = await lessonData(p); await playLesson(p, L, { stopAt: 'check-start' }); await expect(tag).toHaveText('Klascode ' + t.code);
  await cycli(p, L, 'goed', { stopAt: 'check-end' }); await expect(tag).toHaveText('Klascode ' + t.code);
  await playLesson(p, L, { stopAt: 'boss' }); await expect(tag).toHaveCount(0);
  await playLesson(p, L); await expect(tag).toHaveCount(0);
  const typo = page.locator('#tprob [data-pb="typo"]'), join = page.locator('#tprob [data-pb="join"]');
  await expect(typo).toContainText('De klascode staat bovenaan bij de startcheck en op elk scherm Kijk naar het bord.');
  await expect(typo).toContainText('Verkeerd? Pas de klascode aan'); await expect(typo).not.toContainText('de les werkt gewoon');
  await expect(join).toContainText('Het vak mag niet leeg blijven'); await expect(join).not.toContainText('laten het vak leeg');
  expect(await page.locator('#tprob .t-pb').count()).toBe(8);
  await page.locator('#tstop').click(); await expect(page.locator('#tstoph')).not.toContainText('Typ ze in');
  await waitQueueEmpty(p); expect(mock.backend.events().filter(e => e.type === 'check' && e.cls === t.code).length).toBe(2);
});

// ---------- the measurement ----------
const C = { now: () => 0, adv: async () => {}, until: async () => {} }; // the player without a time model
const P = { goed: { ...PERSONAS.sterk, turbo: true, peek: [], fout: {} }, fout: PERSONAS.sterk, zwak: { ...PERSONAS.zwak, turbo: true } };
// From the brief of a mission (or the start) to the end; opts.stopAt as in playLesson.
async function cycli(p, L, who, opts = {}) {
  await playLesson(p, L, { stopAt: 'unknown:pupil', checkWrong: who === 'zwak' });
  for (let i = (await state(p)).ri; i < 4; i++) { if (opts.mission === i) return; await playMission(p, i, P[who], C); if (opts.during === i) return; await finishMission(p, i, P[who], C); }
  const seen = await playLesson(p, L, { lockWrong: who === 'zwak' ? 1 : 0, ...opts });
  if (seen.at(-1) === 'win' && await p.locator('[data-act="send-pfb"]').count()) { // the feedback; the two optional questions fold open on a tap
    for (const [k, v] of [['fun', 4], ['learned', 5]]) await p.locator(`[data-act="tap"][data-k="${k}"][data-v="${v}"]`).click();
    await p.locator('#cymore summary').click(); await p.locator('[data-act="wish"]').first().click(); await p.locator('[data-act="send-pfb"]').click();
  }
  return seen;
}
const SEED = n => { try { sessionStorage.setItem('e18-ord', 'vast' + n); } catch (e) { /* about:blank */ } let x = 1000 + n; crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; a[i] = x >>> 16; } return a; }; };
const strip = e => ({ type: e.type, product: e.product, session: e.type === 'teacher_start' ? typeof e.session : e.session, data: Object.fromEntries(Object.entries(e.data).map(([k, v]) => [k, k === 'sec' ? typeof v : v])) });
async function serveOld(context) {
  const html = oldPage(), s = { old: true }; test.skip(!html, 'no git history here');
  await context.route(u => u.pathname.endsWith(`/${SLUG}/`), r => s.old ? r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }) : r.fallback());
  return s;
}
test('the same play sends the same events from the old and the new page', async ({ page, context, mock }) => {
  test.setTimeout(420000);
  const s = await serveOld(context), out = {}, versions = new Set();
  for (const which of ['old', 'new']) {
    s.old = which === 'old'; out[which] = []; mock.backend = newBackend();
    for (const [i, who] of ['goed', 'fout', 'zwak'].entries()) {
      const t = await teacherStart(page, SLUG), p = await context.newPage(); await p.addInitScript(SEED, i);
      await p.goto(t.link); versions.add(await p.evaluate(() => window.E18_BUILD.version));
      expect((await cycli(p, await lessonData(p), who)).at(-1)).toBe('win');
      await waitQueueEmpty(p); await p.close();
      out[which].push(mock.backend.events().filter(e => e.cls === t.code && e.type !== 'reuse').map(strip));
      await page.locator('[data-act="t-new"]').click();
    }
  }
  expect(versions.size).toBe(2);
  expect(out.old.map(x => x.length).every(n => n > 15)).toBe(true);
  expect(out.new).toEqual(out.old);
  test.info().annotations.push({ type: 'result', description: `${out.new.map(x => x.length).join(' + ')} events, old and new equal` });
});

test('a class that runs on the old page goes on in the new one: same code for the teacher, same mission, digits and start codes for the pair', async ({ page, context, mock }) => {
  const s = await serveOld(context), t = await teacherStart(page, SLUG), p = await context.newPage(); await p.goto(t.link); const L = await lessonData(p);
  await cycli(p, L, 'goed', { mission: 1 }); await startCode(p, 1); const was = await state(p), oldV = await p.evaluate(() => window.E18_BUILD.version); expect(was.view).toBe('mis');
  s.old = false; // the new version goes live in the middle of a mission
  await page.reload(); await expect(page.locator('#task')).toHaveCount(0); await expect(page.locator('#tcode')).toHaveText(t.code);
  await p.reload(); expect(await p.evaluate(() => window.E18_BUILD.version)).not.toBe(oldV);
  await p.locator('#resumego').click(); const is = await state(p);
  for (const k of ['view', 'ri', 'digits', 'lock', 'first', 'done', 'cutAt']) expect(is[k], k).toEqual(was[k]);
  expect(is.cy.endAt).toBe(was.cy.endAt); expect(await p.evaluate(() => window.E18_CYCLI.seed())).toBe(t.code);
  await p.reload(); await p.locator('#resumego').click(); await expect(p.locator('#cyclock')).toBeVisible();
  await waitQueueEmpty(p); const ev = mock.backend.events().filter(e => e.cls === t.code && e.type !== 'teacher_start' && e.type !== 'reuse');
  expect(new Set(ev.map(e => e.session)).size).toBe(1); expect(ev.filter(e => e.type === 'start').length).toBe(1); expect(ev.filter(e => e.type === 'check').length).toBe(1);
  s.old = true; await page.reload(); await page.locator('#tstop').click(); s.old = false; await reopen(page); await expect(page.locator('#task')).toContainText(t.code);
});
