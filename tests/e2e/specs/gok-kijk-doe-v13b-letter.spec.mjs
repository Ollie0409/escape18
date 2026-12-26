// The letter (a or b) and the guess per pair in version 1.3b of "Gok, kijk, doe" (route-18-cycli/, 26 Dec 2026), against the real backend code (Code.gs in the mock):
// the backend keeps the version with the letter, the letter can be set in the link, no new field, and nothing of the guess is sent. The rest is in
// tools/structuur-proef/test/run-gok.mjs (screens, seconds, reload) and test/letters_proef.py (analysis).
import { test, expect, SITE, teacherStart, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import { playCheck, startCode, state, PERSONAS } from '../../../tools/structuur-proef/test/speler.mjs';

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
