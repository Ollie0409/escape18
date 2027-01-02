// The five repairs of version 1.3b of "Gok, kijk, doe" (route-18-cycli/) after the independent grade of 26 Dec 2026: 1 the counter Gered pays for the first try, 2 the missions
// are long enough and the end check stays at 27:57, 3 the bar with Controleer never lies on a place of the time line, 4 no amount for the ov-schuld in the class round,
// 5 price tag 2 does not use the words of the checks. The measured seconds per mission come from tools/structuur-proef/test/run-tijd.mjs.
import { test, expect, SITE, lessonData } from '../lib/fixtures.mjs';
import { playCheck, playMission, finishMission, startLes, startCode, state, PERSONAS } from '../../../tools/structuur-proef/test/speler.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const S = 'route-18-cycli', C = { now: () => 0, adv: async () => {}, until: async () => {} }, REPO = new URL('../../../', import.meta.url), json = f => JSON.parse(fs.readFileSync(new URL(f, REPO))), L = json('tools/lesfabriek/src/lesdata/route-18-cycli.json'), X = L.cycli;
test.describe.configure({ timeout: 180000 });
const start = async (p, P, lees = 'b') => { await p.goto(SITE() + S + `/?klas=KQ7MP&missie=900&letter=${lees}`); await startLes(p, P); await playCheck(p, await lessonData(p), 4, P, C, 'start'); }, gered = p => p.evaluate(() => window.E18_CYCLI12.gered());

// ---------- 1 ----------
test('1 Gered: in 20.000 simulated lessons a guesser saves less than half of what a middle pair saves', () => {
  expect(execFileSync('node', [new URL('tools/structuur-proef/test/sim-gered.mjs', REPO).pathname], { encoding: 'utf8' })).not.toContain('FOUT');
});
const UIT = { gokker: [6369, 2.5], keurmidden: [13566, 5.5], keursterk: [14393, 6] };
for (const [wie, [euro, jaar]] of Object.entries(UIT)) test(`1 Gered: the pair ${wie} of the grade opens all four locks and ends with € ${euro} and ${jaar} years, also after a reload`, async ({ page, mock }) => {
  const P = { ...PERSONAS[wie], turbo: false, isMobile: false }; await start(page, P);
  for (let i = 0; i < 4; i++) { await playMission(page, i, P, C); expect((await state(page)).lock[i]).toBe('open'); await finishMission(page, i, P, C); }
  const uit = { euro, jaar, n: wie === 'gokker' ? 2 : 4 }; expect(await gered(page)).toEqual(uit); await page.reload(); await page.locator('#resumego').click(); expect(await gered(page), 'after a reload').toEqual(uit);
});

// ---------- 2 ----------
test('2 time: every mission is at least 10 seconds longer than a middle pair with one error needs, and the end check stays at 27:57', async ({ page }) => {
  const nodig = [197, 217, 175, 161]; X.missions.forEach((M, i) => expect(M.sec - nodig[i], `mission ${i + 1}`).toBeGreaterThanOrEqual(10)); // seconds of run-tijd.mjs keurmidden:gewoon
  await page.goto(SITE() + S + '/bord.html'); const plan = Object.fromEntries((await page.evaluate(() => window.E18_BORD.plan)).map(([k, t]) => [k, t]));
  expect([plan.eindcheck, plan.eindbaas, plan.klasronde, plan.strook, plan.einde]).toEqual([1677, 1797, 2010, 2310, 2700]); expect(plan.kast + X.after.kastSec).toBe(plan.eindcheck); expect(plan.kast + X.after.bossEndSec).toBe(plan.klasronde - X.plan.baasVoor); expect(X.after.kastSec).toBeGreaterThanOrEqual(85);
  const balie = X.missions[3].steps[1]; expect(balie.title).toBe('Vier vragen aan de balie'); expect(balie.cards.map(c => c.good).sort()).toEqual(['ja', 'ja', 'nee', 'nee']);
});

// ---------- 3 ----------
const vrij = p => p.evaluate(async () => { // every place of the time line and every card, at the top and at the end of the page: does the bar with Controleer lie on it?
  const bad = []; for (const y of [0, 1e6]) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); for (const e of document.querySelectorAll('[id^="cyls-"],[id^="cylc-"]')) { const q = e.getBoundingClientRect(), x = q.left + q.width / 2, m = q.top + q.height / 2; if (m < 0 || m > innerHeight) continue; const t = document.elementFromPoint(x, m); if (t && t.closest('.cy-stick')) bad.push(e.id); } } scrollTo(0, 0); return bad; });
for (const [w, h] of [[1366, 768], [1280, 640], [360, 740]]) test(`3 time line on ${w} x ${h}: Controleer covers no place, before the first answer, after a wrong one and halfway`, async ({ page, mock }) => {
  await page.setViewportSize({ width: w, height: h }); const P = { ...PERSONAS.keursterk, isMobile: false }; await start(page, P); await startCode(page, 0); const [V, R] = X.missions[0].steps;
  for (const _ of V.cards) { const s = (await state(page)).cy.st[V.id]; await page.locator(`[data-act="cy-veeg"][data-v="${V.cards.find(x => x.id === s.queue[s.i]).good}"]`).click(); } await page.locator('#cygo').click(); expect(await vrij(page), 'at the start').toEqual([]);
  const mis = { ...R.correct, r2: R.correct.r3, r3: R.correct.r2 }, leg = async (id, v) => { await page.locator(`#cylc-${id}`).click(); await page.locator(`#cyls-${v}`).click(); }; let n = 0;
  for (const [id] of R.rows) { expect(await vrij(page), `with ${n++} places filled`).toEqual([]); await leg(id, mis[id]); } await expect(page.locator('.cy-stick')).not.toHaveClass(/los/); await expect(page.locator('[data-cy="line-ok"]').first()).toBeInViewport(); // all filled: the button is there
  await page.locator('[data-cy="line-ok"]').first().click(); await expect(page.locator('.cy-whys li')).toHaveCount(2); await page.evaluate(() => scrollTo(0, 0)); expect(await vrij(page), 'after the wrong answer').toEqual([]);
  for (const id of ['r2', 'r3']) await leg(id, R.correct[id]); await page.locator('[data-cy="line-ok"]').first().click(); expect((await state(page)).lock[0]).toBe('open');
});

// ---------- 4 and 5: words ----------
test('4 the class round names no amount and no year for the ov-schuld, on the board and on the laptop', async ({ page }) => {
  const z = X.klasronde.vragen[1].zin; expect(z).toContain('ov-schuld'); expect(z).not.toMatch(/\d|euro|€|honderd/i); await page.goto(SITE() + S + '/bord.html'); expect(await page.evaluate(() => window.E18_BORD.klasronde.vragen[1].zin)).toBe(z);
  for (const f of ['index.html', 'bord-data.js', 'voorleesscript.html', 'docent-a4.html']) expect(fs.readFileSync(new URL(`${S}/${f}`, REPO), 'utf8'), f).not.toMatch(/bijna 100 euro/);
});
test('5 price tag 2 shares no content word with check questions C3 and B3, has a person of its own, and keeps the amount', () => {
  const Z = X.prijs.zaken[1], /* small words, and jaar as a unit of time */ klein = new Set('je de het een en of op in van dan is niet per na voor met ze hij hem haar er die dat dit deze wat welke hoeveel tot bij aan om te ook pas weer jaar'.split(' ')), woorden = s => new Set(String(s).toLowerCase().match(/[a-zà-ÿ]+/g).filter(x => !klein.has(x)));
  const tag = woorden([Z.vraag, Z.uit, ...Z.stem].join(' ')); for (const [vorm, id] of [['A', 'C3'], ['B', 'B3']]) { const Q = L.check[vorm].find(q => q.id === id), W = woorden(Q.prompt); expect([...tag].filter(x => W.has(x)), id).toEqual([]); }
  expect(Z.vraag).toContain('Daan'); expect(Z.kaartje).toBe('€ 3.309'); expect(Math.round(4 * 324.52 + 6 * 335.10)).toBe(X.gered.zaken[1].euro); // ten months: September to June
  for (const M of X.missions) expect(JSON.stringify([M.guess, M.steps])).not.toContain('Daan');
});
