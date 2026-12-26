// Pilotafwijking 17 (24 Dec 2026), Route 18 v1.2 and Verzekerd v1.2: the next class never plays under the old class code, the class code is on the pupil
// screen after Start, an empty code box says what it costs, and the help at the cabinet and at the stop is right. What is measured does not change:
// the same play gives the same events in the old and the new page, and a class that runs on the old page goes on in the new one.
import { test, expect, SITE, teacherStart, lessonData, playLesson, answerQ, waitQueueEmpty } from '../lib/fixtures.mjs';
import { newBackend } from '../lib/backend-mock.mjs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const OLD = '4814a68b'; // main before this change
const oldDir = slug => slug === R18 ? 'route-18' : slug; // where the page stood before the change
const oldPage = slug => { try { return execFileSync('git', ['-C', REPO, 'show', `${OLD}:${oldDir(slug)}/index.html`], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const pdfText = f => execFileSync('pdftotext', ['-layout', path.join(REPO, f), '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }).replace(/\s+/g, ' ');
const R18 = 'route-18-v12'; // Route 18 v1.2 is the reserve address since v1.3 took route-18/ (afwijking 12); v1.3 itself: route18-v13-januari.spec.mjs
const SLUGS = [R18, 'verzekerd'];
const reopen = async (page, slug, hash = '#docent') => { await page.goto('about:blank'); await page.goto(SITE() + slug + '/' + hash); };
const inFirstScreen = async loc => { const b = await loc.boundingBox(), vh = loc.page().viewportSize().height; expect(b.y).toBeGreaterThanOrEqual(0); expect(b.y + b.height).toBeLessThanOrEqual(vh); };

for (const slug of SLUGS) test(`${slug}: after Stop the button for a new class is in the first screen, with the reason; it gives a new code`, async ({ page, mock }) => {
  for (const vp of [{ width: 1366, height: 768 }, { width: 1280, height: 720 }]) {
    await page.setViewportSize(vp);
    const t = await teacherStart(page, slug);
    const before = await page.locator('#tstop').boundingBox();
    await page.locator('#tstop').click();
    expect((await page.locator('#tstop').boundingBox()).y, 'the stop button stays where it was').toBe(before.y);
    await page.evaluate(() => window.scrollTo(0, 0));
    const b = page.locator('[data-act="t-new"]');
    await expect(b).toHaveCount(1);
    await expect(b).toHaveText('Nieuwe klascode (nieuwe klas)');
    await inFirstScreen(b);
    await expect(page.locator('#tnext')).toContainText('anders tellen twee klassen als één');
    await expect(page.locator('#tstoph')).not.toContainText('Typ ze in');
    await page.locator('#tproj').click();
    await expect(page.locator('#pnext')).toContainText('Volgende klas?');
    await expect(page.locator('.p-stop')).not.toContainText('Typ ze in');
    await page.locator('#pback').click();
    await b.click();
    await expect(page.locator('#tcode')).toHaveCount(0);
    await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click();
    expect((await page.locator('#tcode').textContent()).trim()).not.toBe(t.code);
    await page.locator('[data-act="t-new"]').click();
  }
});

test('the screen asks "same class or new class" only when it opens with a finished class; both answers work, also on the board', async ({ page }) => {
  const t = await teacherStart(page, R18);
  await page.locator('#trun').click();
  await page.goto('about:blank'); await page.goto(SITE() + R18 + '/#docent'); // a running class: no question
  await expect(page.locator('#tcode')).toHaveText(t.code);
  await expect(page.locator('#task')).toHaveCount(0);
  await page.locator('#tstop').click();
  await reopen(page, R18);
  await expect(page.locator('#task')).toContainText('Dezelfde klas of een nieuwe klas?');
  await expect(page.locator('#task')).toContainText(new RegExp(`om \\d\\d\\.\\d\\d uur klaar was, met klascode ${t.code}`));
  await expect(page.locator('#tcode, #tstop')).toHaveCount(0); // no code or link to copy before the answer
  await inFirstScreen(page.locator('#tasknew'));
  await page.locator('#tasksame').click();
  await expect(page.locator('#tcode')).toHaveText(t.code);
  await reopen(page, R18, '#bord');
  await expect(page.locator('#task')).toBeVisible();
  await expect(page.locator('#pcode')).toHaveCount(0);
  await page.locator('#tasknew').click();
  await expect(page.locator('#shareq')).toBeVisible();
  await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click();
  expect((await page.locator('#tcode').textContent()).trim()).not.toBe(t.code);
  await expect(page.locator('#tclock')).toHaveText('24:00');
  // the timer ran out and nobody tapped Stop: also asked
  await page.evaluate(() => { const k = 'e18-tstate-route-18', x = JSON.parse(localStorage.getItem(k)); x.d.timer = JSON.stringify({ dur: 24, endAt: Date.now() - 60000, left: 0, running: false, stopped: false }); localStorage.setItem(k, JSON.stringify(x)); });
  await reopen(page, R18);
  await page.locator('#tasksame').click();
  await expect(page.locator('#tover')).toBeVisible();
});

for (const slug of SLUGS) test(`${slug}: the class code is small in the pupil header from Start to the end check, never on the rank card or the end screen`, async ({ page, context }) => {
  const t = await teacherStart(page, slug), p = await context.newPage();
  await p.goto(t.link);
  await expect(p.locator('#klaswarn')).toHaveCount(0); // the code is in the link
  const L = await lessonData(p), tag = p.locator('.v12-klas');
  for (const at of ['check-start', 'pro', 'intro', 'q', 'clue', 'lock', 'check-end']) {
    await playLesson(p, L, { stopAt: at });
    await expect(tag, at).toHaveText('Klascode ' + t.code);
  }
  await playLesson(p, L, { stopAt: 'boss' }); await expect(tag).toHaveCount(0);
  await playLesson(p, L); await expect(tag).toHaveCount(0);
});

test('an empty code box says that the answers do not count; the lesson still starts; the message goes when a code is typed', async ({ page }) => {
  await page.goto(SITE() + R18 + '/');
  const w = page.locator('#klaswarn');
  await expect(w).toBeVisible(); await expect(w).toHaveText('Zonder code tellen jullie antwoorden niet mee.');
  await page.locator('#klas').fill('A'); await expect(w).toBeHidden();
  await page.locator('form[data-form="start"] button').click();
  await expect(page.locator('#klaserr')).toContainText('Maak het vak leeg. De les werkt dan, maar jullie antwoorden tellen niet mee.');
  await page.locator('#klas').fill(''); await expect(w).toBeVisible();
  await page.locator('form[data-form="start"] button').click();
  await expect(page.locator('form[data-form="check"]')).toBeVisible();
  await expect(page.locator('.v12-klas')).toHaveText('Zonder klascode');
  await page.goto(SITE() + R18 + '/?log=0'); // a tab that sends nothing: no warning
  await expect(w).toHaveCount(0);
});

for (const slug of SLUGS) test(`${slug}: the help on the teacher screen and the papers is right for the cabinet, the stop and the timer`, async ({ page }) => {
  await teacherStart(page, slug);
  const lock = page.locator('#tprob [data-pb="lock"]');
  await expect(lock).toContainText('volgorde van de jaarplanner op de kast liggen, niet in de volgorde van de zaken');
  await expect(page.locator('#tprob')).not.toContainText('volgorde van de kamers');
  await expect(page.locator('#tprob [data-pb="typo"]')).toContainText('Na Start staat de klascode klein bovenaan het scherm van het tweetal.');
  const pack = pdfText(slug === R18 ? 'route-18-v12/pilotpakket.pdf' : `pilotpakket/${slug}.pdf`);
  expect(pack).toContain('Kies de klastimer 24 min. Tik op Start de les.');
  expect(pack).not.toMatch(/Kies 30 min|Typ ze in/);
  expect(await page.locator('.t-dur').allTextContents()).toEqual(['24 min']);
  expect(pdfText('docenten/bij-storing.pdf')).toMatch(/Route 18 en Verzekerd\)\? Volg dan de jaarplanner/);
});

// ---------- the measurement ----------
// The same taps by a pair with the same (seeded) chance, so the same session, form order and order of the options: the events of the old and the new
// page must be equal, down to every answer; only the seconds and the version string may differ. Each page has its own empty mocked backend.
const SEED = n => { try { sessionStorage.setItem('e18-ord', 'vast' + n); } catch (e) { /* about:blank */ } let x = 1000 + n; crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; a[i] = x >>> 16; } return a; }; };
const strip = e => ({ type: e.type, product: e.product, session: e.type === 'teacher_start' ? typeof e.session : e.session, data: Object.fromEntries(Object.entries(e.data).map(([k, v]) => [k, k === 'sec' ? typeof v : v])) });
// Serves the old page (or the new one) at the same address.
async function serveOld(context, slug) {
  const html = oldPage(slug), s = { old: true }; test.skip(!html, 'no git history here');
  await context.route(u => u.pathname.endsWith(`/${slug}/`), r => s.old ? r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }) : r.fallback());
  return s;
}
for (const slug of SLUGS) test(`${slug}: the same play sends the same events from the old and the new page`, async ({ page, context, mock }) => {
  const s = await serveOld(context, slug), out = {}, versions = new Set();
  test.setTimeout(300000);
  const plays = [{}, { wrongFirst: true, bonus: true, checkWrong: true }, { wrongTwice: true, hints: true, lockWrong: 1 }];
  for (const which of ['old', 'new']) {
    s.old = which === 'old'; out[which] = []; mock.backend = newBackend();
    for (const [i, o] of plays.entries()) {
      const t = await teacherStart(page, slug), p = await context.newPage(); await p.addInitScript(SEED, i);
      await p.goto(t.link); versions.add(await p.evaluate(() => window.E18_BUILD.version));
      expect((await playLesson(p, await lessonData(p), Object.assign({ feedback: true }, o))).at(-1)).toBe('win');
      await waitQueueEmpty(p); await p.close();
      out[which].push(mock.backend.events().filter(e => e.cls === t.code && e.type !== 'reuse').map(strip));
      await page.locator('[data-act="t-new"]').click();
    }
  }
  expect(versions.size).toBe(2);
  expect(out.old.map(x => x.length).every(n => n > 15)).toBe(true);
  expect(out.new).toEqual(out.old);
  test.info().annotations.push({ type: 'result', description: `${slug}: ${out.new.map(x => x.length).join(' + ')} events, old and new equal` });
});

test('a class that runs on the old page goes on in the new one: same code and timer for the teacher, same round for the pair', async ({ page, context, mock }) => {
  const s = await serveOld(context, R18);
  const t = await teacherStart(page, R18); await page.locator('#trun').click();
  const p = await context.newPage(); await p.goto(t.link); const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'clue' });
  const oldV = await p.evaluate(() => window.E18_BUILD.version);
  s.old = false; // the new version goes live in the middle of the lesson
  await page.reload(); await expect(page.locator('#task')).toHaveCount(0);
  await expect(page.locator('#tcode')).toHaveText(t.code); await expect(page.locator('#trun')).toHaveText(/Pauze/);
  await p.reload(); expect(await p.evaluate(() => window.E18_BUILD.version)).not.toBe(oldV);
  await p.locator('#resumego').click(); await expect(p.locator('.v12-klas')).toHaveText('Klascode ' + t.code);
  expect((await playLesson(p, L)).at(-1)).toBe('win'); await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.cls === t.code && e.type !== 'teacher_start' && e.type !== 'reuse');
  expect(new Set(ev.map(e => e.session)).size).toBe(1);
  expect(ev.filter(e => e.type === 'start').length).toBe(1); expect(ev.filter(e => e.type === 'check').length).toBe(2); expect(ev.filter(e => e.type === 'end').length).toBe(1);
  // a class stopped on the old page is asked about by the new one
  s.old = true; await page.reload(); await page.locator('#tstop').click(); s.old = false;
  await reopen(page, R18); await expect(page.locator('#task')).toContainText(t.code);
});

// ---------- part 2: the rest after a new screen (E18_REST_MS as in a class: 400 ms) ----------
const REST = () => Object.defineProperty(window, 'E18_REST_MS', { configurable: true, get: () => undefined, set: () => {} });
for (const slug of SLUGS) test(`${slug}: a double tap on Start, Klaar or Volgende puzzel chooses nothing on the next screen; a tap after the rest works`, async ({ page, context, mock }) => {
  const t = await teacherStart(page, slug), p = await context.newPage(); await p.addInitScript(REST);
  await p.goto(t.link); const L = await lessonData(p), rest = () => p.waitForTimeout(450);
  const tap2 = async sel => { // tap, and tap again at once on every choice of the new screen
    await p.locator(sel).click();
    return p.evaluate(() => { const els = [...document.querySelectorAll('#app label.opt, #app input[type="radio"], #app [data-act]')]; els.forEach(e => e.click()); return { n: els.length, on: document.querySelectorAll('#app input:checked, #app [aria-pressed="true"]').length, view: document.querySelector('h1, h2').textContent }; });
  };
  let r = await tap2('form[data-form="start"] button[type="submit"]'); expect(r.n).toBeGreaterThan(20); expect(r.on).toBe(0);
  await expect(p.locator('form[data-form="check"] input:checked')).toHaveCount(0);
  await rest(); await playLesson(p, L, { stopAt: 'pro' }); // answers the start check: taps work after the rest
  await expect(p.locator('#progo')).toBeVisible(); await rest();
  r = await tap2('#progo'); await expect(p.locator('[data-act="go-q"]')).toBeVisible(); await rest(); // still at the intro of case 1
  r = await tap2('[data-act="go-q"]'); expect(r.on).toBe(0); await expect(p.locator('#qp')).toHaveText(L.rooms[0].questions[0].prompt); await rest();
  await answerQ(p, L.rooms[0].questions[0], false); // the first puzzle, right
  await expect(p.locator('[data-act="next-q"]')).toBeVisible(); await rest();
  r = await tap2('[data-act="next-q"]'); expect(r.on).toBe(0); await expect(p.locator('#qp')).toHaveText(L.rooms[0].questions[1].prompt);
  await waitQueueEmpty(p);
  expect(mock.backend.events().filter(e => e.cls === t.code && e.type === 'answer').length, 'only the first puzzle was answered').toBe(1);
});
test('a real double click on Start (1366 x 768 and 360 x 740) leaves the start check empty; the teacher screen has no rest', async ({ page, context }) => {
  const t = await teacherStart(page, R18);
  await page.locator('#tproj').click(); await page.evaluate(() => document.querySelector('#pback').click()); await expect(page.locator('#tproj')).toBeVisible();
  for (const vp of [{ width: 1366, height: 768 }, { width: 360, height: 740 }]) for (const slug of SLUGS) for (let i = 0; i < 3; i++) {
    const p = await context.newPage(); await p.addInitScript(REST); await p.setViewportSize(vp); await p.goto((slug === R18 ? t.link : t.link.replace(R18, slug)) + '&log=0'); // these pages close at once: nothing to send
    await p.locator('form[data-form="start"] button[type="submit"]').dblclick({ delay: 30 });
    await expect(p.locator('form[data-form="check"]')).toBeVisible(); expect(await p.locator('form[data-form="check"] input:checked').count(), `${slug} ${vp.width}`).toBe(0);
    await p.close();
  }
});
