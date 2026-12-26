// The class board of 1.3b too: the class code by hand, and the start codes of a running mission (a test teacher, 26 Dec 2026).
// The letter (a or b) and the guess per pair in version 1.3b of "Gok, kijk, doe" (route-18-cycli/, 26 Dec 2026), against the real backend code (Code.gs in the mock):
// the backend keeps the version with the letter, the letter can be set in the link, no new field, and nothing of the guess is sent. The rest is in
// tools/structuur-proef/test/run-gok.mjs (screens, seconds, reload) and test/letters_proef.py (analysis).
import { test, expect, SITE, teacherStart, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import { playCheck, playMission, finishMission, startLes, startCode, state, PERSONAS } from '../../../tools/structuur-proef/test/speler.mjs';

const S = 'route-18-cycli', C = { now: () => 0, adv: async () => {}, until: async () => {} }, P = { ...PERSONAS.sterk, peek: [], fout: {} };
test.describe.configure({ timeout: 120000 });

for (const [letter, lees] of [['a', 'kort'], ['b', 'gewoon']]) test(`@cross letter ${letter}: Start opens ${lees}, the backend stores the version with -${letter}, the guess stays on the laptop`, async ({ page, context, mock }) => {
  const t = await teacherStart(page, S), p = await context.newPage(); await p.goto(t.link + `&letter=${letter}`); const L = await lessonData(p), build = await p.evaluate(() => window.E18_BUILD.version);
  await expect(p.locator('.cy-kz')).toHaveAttribute('data-lees', lees); await p.locator('.cy-kz').click(); expect((await state(p)).lees).toBe(lees); await playCheck(p, L, 4, P, C, 'start');
  const G = L.cycli.missions[0].guess; await p.locator(`[data-cy="gok-a"][data-v="${1 - G.right}"]`).click(); await p.locator('[data-cy="gok-z"][data-v="z"]').click(); await expect(p.locator('#cygok')).toContainText('Jullie gok');
  await startCode(p, 0); await expect(p.locator('#cygokuit')).toContainText('Dit zat anders'); await expect(p.locator('.cy-gs')).toHaveText('−5 s');
  const St = L.cycli.missions[0].steps[0]; for (const _ of St.cards) { const c = (await state(p)).cy; if (c.ph !== 'step' || c.k) break; const s = c.st[St.id]; await p.locator(`[data-act="cy-veeg"][data-v="${St.cards.find(x => x.id === s.queue[s.i]).good}"]`).click(); }
  await expect(p.locator('#cyclue')).toBeVisible(); await waitQueueEmpty(p); const ev = mock.backend.events().filter(e => e.cls === t.code && e.type !== 'teacher_start'); expect([...new Set(ev.map(e => e.type))].sort()).toEqual(['answer', 'check', 'room', 'start']);
  expect([...new Set(ev.map(e => e.version))]).toEqual([`${build}-${letter}`]); expect(ev.filter(e => e.type === 'answer')).toHaveLength(1); expect(JSON.stringify(ev)).not.toMatch(/gok|letter/i); expect(ev.find(e => e.type === 'start').data).toEqual({ variant: 'basis', lang: 'nl' });
  for (const e of mock.backend.events().filter(e => e.type === 'teacher_start')) expect(e.version, 'the teacher screen has no letter').toBe(build);
});

test('@cross without ?letter the page draws one letter and keeps it in this tab; nothing stays in localStorage', async ({ page }) => {
  await page.goto(SITE() + S + '/'); const l = await page.evaluate(() => window.E18_CYCLI12.letter()); expect(l).toMatch(/^[ab]$/); await expect(page.locator('.cy-kz')).toHaveAttribute('data-lees', l === 'a' ? 'kort' : 'gewoon');
  for (let i = 0; i < 4; i++) { await page.goto('about:blank'); await page.goto(SITE() + S + '/'); expect(await page.evaluate(() => window.E18_CYCLI12.letter())).toBe(l); }
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('letter');
});

// ---------- the class board: the class code by hand ----------
test('@cross the class code typed on the board counts with Zet, with Enter, and also when the teacher taps Start or another button at once; it stays after a reload', async ({ page }) => {
  const klas = () => page.evaluate(() => window.E18_BORD_STATE().klas), fase = () => page.evaluate(() => window.E18_BORD_STATE().phase), open = async (q = '') => { await page.goto('about:blank'); await page.evaluate(() => { try { sessionStorage.clear(); } catch { /* about:blank */ } }); await page.goto(SITE() + S + '/bord.html' + q); await page.evaluate(() => sessionStorage.clear()); await page.goto('about:blank'); await page.goto(SITE() + S + '/bord.html' + q); };
  for (const doe of [() => page.locator('#klasf button').click(), () => page.keyboard.press('Enter'), () => page.locator('[data-pairs="1"]').click()]) { await open(); await page.locator('#klasin').pressSequentially('kq7mp'); await doe(); expect(await klas()).toBe('KQ7MP'); await expect(page.locator('#klasin')).toHaveValue('KQ7MP'); expect(await fase()).toBe('setup'); }
  await open(); await page.locator('#klasin').pressSequentially('KQ7MP'); await page.locator('#bstart').click(); expect(await fase()).toBe('intro'); expect(await klas()).toBe('KQ7MP'); await page.reload(); expect(await klas(), 'after a reload').toBe('KQ7MP'); // before this fix: Start wiped the field and asked for the code
  await open('?klas=ABCDE'); await page.locator('#klasin').fill('KQ7MP'); await page.locator('#bstart').click(); await page.reload(); expect(await klas(), 'the typed code goes before the one in the link').toBe('KQ7MP');
});

test('@cross a class code that cannot exist: the board says so, keeps what was typed, and never starts with the old one', async ({ page }) => {
  await page.goto(SITE() + S + '/bord.html'); await page.locator('#bstart').click(); await expect(page.locator('#klasfout')).toBeVisible();
  for (const [x, hoe] of [['KQ0MP', '#klasf button'], ['KQ7M', '#bstart']]) { await page.locator('#klasin').fill(x); await page.locator(hoe).click(); await expect(page.locator('#klasmis')).toContainText('nooit I, O, 0 of 1'); await expect(page.locator('#klasin')).toHaveValue(x); await expect(page.locator('#klasin')).toBeFocused(); expect(await page.evaluate(() => window.E18_BORD_STATE().phase)).toBe('setup'); }
  await page.locator('#klasin').fill(' kq7 mp'); await expect(page.locator('#klasmis')).toHaveCount(0); expect(await page.evaluate(() => window.E18_BORD_STATE().klas), 'spaces do not matter').toBe('KQ7MP');
  await page.locator('#klasin').fill('KQ7'); await page.locator('#bstart').click(); await expect(page.locator('#klasmis')).toBeVisible(); expect(await page.evaluate(() => window.E18_BORD_STATE().phase)).toBe('setup');
});

// ---------- the start code changes every 15 seconds; every code of the running mission keeps working ----------
test('@cross a pair that is late types the first code of mission 2 while the board shows the next one: mission 2 opens', async ({ page, context }) => {
  await page.clock.install({ time: new Date('2027-03-09T10:00:00+01:00') }); // one clock for the board and the laptop
  const K = 'KQ7MP', p = await context.newPage(); await p.goto(SITE() + S + `/?klas=${K}&letter=b`); const L = await lessonData(p); await startLes(p, P); await playCheck(p, L, 4, P, C, 'start'); await playMission(p, 0, { ...P, turbo: false }, C); await finishMission(p, 0, P, C);
  await page.addInitScript(() => { if (!sessionStorage.getItem('e18-bord-cycli-v12')) sessionStorage.setItem('e18-bord-cycli-v12', JSON.stringify({ v: 3, s: { phase: 'mis2', t0: Date.now() - 768000, at: Date.now(), misAt: { 2: { at: Date.now(), off: 0 } }, klas: 'KQ7MP' } })); });
  await page.goto(SITE() + S + '/bord.html?klas=' + K); await page.clock.runFor(300); const eerste = (await page.locator('#mcodev').textContent()).trim(); await page.clock.runFor(40000); const nu = (await page.locator('#mcodev').textContent()).trim(); expect(nu).not.toBe(eerste);
  const alle = await page.evaluate(k => Array.from({ length: Math.ceil(window.E18_BORD.brief[1].sec / 15) }, (_, s) => window.E18_BORD_CODE(k, 2, s)), K); expect(String(alle[0])).toBe(eerste); expect(await p.evaluate(A => A.map(c => window.E18_CYCLI.find(c)), alle), 'every code of this mission').toEqual(alle.map((_, slot) => ({ m: 1, slot })));
  await p.locator('#cycode').fill(eerste); await p.locator('#cystart').click(); const s = await state(p); expect([s.view, s.ri]).toEqual(['mis', 1]); await expect(p.locator('#cyclock')).toBeVisible();
});
