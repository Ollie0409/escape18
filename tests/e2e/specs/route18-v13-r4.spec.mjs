// Route 18 v1.3, fourth round (23 Dec 2026, afwijking 12): the last blow of the Papierberg, the friendly end of the eindbaas, three cases from De
// wachtrij, one gauge in the header, fewer words with a read-aloud button, the tap form of case 4, the time line and the card of the teacher.
import { test, expect, SITE, lessonData, playLesson } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SRC = () => JSON.parse(fs.readFileSync(path.join(REPO, 'tools', 'lesfabriek', 'src', 'lesdata', 'route-18-v13.json'), 'utf8'));
test.describe.configure({ timeout: 180000 });
async function pupil(context, vp) { const p = await context.newPage(); await p.addInitScript(() => { window.E18_REST_MS = 0; }); /* also in a context made by hand: the clock stands still between two taps */ if (vp) await p.setViewportSize(vp); await p.clock.install({ time: new Date('2027-01-12T09:00:00Z') }); await p.goto(SITE() + 'route-18-v13/?speeltest=1'); return { p, L: await lessonData(p) }; }
async function until(p, L, sel) { for (let i = 0; i < 200 && !(await p.locator(sel).count()); i++) await playLesson(p, L, { maxSteps: 1 }).catch(() => {}); await expect(p.locator(sel).first()).toBeVisible(); }

test('Papierberg: whatever the class opens, the last part waits for the hands with a date; then it is gone', async ({ page }) => {
  await page.goto(SITE() + 'route-18-v13/#docent');
  await page.locator('[data-act="t-share"][data-v="nee"]').click(); await page.locator('[data-act="t-start"]').click(); await page.locator('[data-act="proj"]').first().click();
  await page.locator('[data-v13m="berg"]').click(); const hp = page.locator('.v13-hp b'); await expect(hp).toHaveText('nog 192 van 192');
  for (const k of ['s0', 's1', 's2', 's3', 'k', 'b']) for (let i = 0; i < 12; i++) await page.locator(`[data-v13b="${k}"][data-d="1"]`).click(); // every pair opens everything
  await expect(hp).toHaveText('nog 48 van 192'); await expect(page.locator('#v13berg.won')).toHaveCount(0);
  await page.locator('#v13bh').fill('5'); await page.keyboard.press('Enter'); await expect(page.locator('#v13berg.won')).toHaveCount(0);
  await page.locator('#v13bh').fill('6'); await page.keyboard.press('Enter'); await expect(page.locator('#v13berg.won')).toHaveCount(1); // half the number of pairs
});

test('film, teacher line and card say the same: voltreffers do not count, the last blow is the step with a date', () => {
  const L = SRC(), sub = L.v13.intro.find(s => s.k === 'klas').sub;
  expect(sub).toBe('Open slot, open kast, eindbaas: elke keer een klap. De laatste klap is jouw stap met een datum.'); expect(sub).not.toMatch(/voltreffer/i);
  expect(JSON.stringify(L.teacher.plan)).toContain('dit is de laatste klap'); expect(JSON.stringify(L.teacher.plan)).not.toContain('elke hand is een klap');
  const a4 = execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', path.join(REPO, 'route-18-v13', 'spelleiderskaart.pdf'), '-'], { encoding: 'utf8' });
  const [front, back] = a4.split('\f').map(s => s.replace(/\s+/g, ' '));
  // the front alone runs the lesson: every time block, the four statements, the last blow; the back is reference
  for (const m of ['0-4', '4-6', '6-26', '26-30', '30-35', '35-43', '43-45', 'Klopt niet', 'De laatste klap', 'STAP MET DATUM', 'De wachtrij, en alvast beginnen met Doe het nu']) expect(front, m).toContain(m);
  expect(back).toContain('Voltreffers niet'); expect(back).toContain('De laatste klap is een stap met een datum'); expect(a4).not.toContain('elke hand is een klap');
});

test('a pair that opened the cabinet in time and helps nobody at the eindbaas reads a friendly end: no score of zero, no rank, no record of zero', async ({ context }) => {
  const { p, L } = await pupil(context); await playLesson(p, L, { stopAt: 'boss' }); await p.locator('#bossgo').click();
  for (let i = 0; i < 40 && await p.locator('#bq').count(); i++) await p.clock.runFor(10000);
  await expect(p.locator('#bossh')).toHaveText('De tijd is op. Goed gewerkt!'); await expect(p.locator('#bossrank, #bossrec')).toHaveCount(0);
  await expect(p.locator('#app')).not.toContainText(/\b0 punten|Record: 0|Stagiair/); await p.locator('#bossdone').click(); await expect(p.locator('#bosswin')).not.toContainText(/\b0 punten|Record: 0|Stagiair/);
});

test('a pair that is done early reads cases of De wachtrij first, above the recap: eight with more than 8 minutes left, else three; then it starts Doe het nu', async ({ context }) => {
  const { p, L } = await pupil(context); const Q = L.v13.queue; await playLesson(p, L, {});
  await expect(p.locator('#v13qgo')).toHaveText('Help 8 leerlingen'); expect(await p.evaluate(() => document.querySelector('#v13qc').previousElementSibling.classList.contains('v13-hero'))).toBe(true); // right under the cabinet
  await p.locator('#v13qgo').click(); await expect(p.locator('#v13qc .eyebrow, .v13-q .eyebrow').first()).toContainText('1 van 8');
  const solve = async () => { const x = await p.locator('#v13qh').textContent(), dip = Q.dips.find(d => x.includes(d[1])), g = Q.goals.filter(y => x.includes(y[1]))[0], dt = Q.dates.filter(d => x.endsWith(d[0] + '.')).sort((a, b) => b[0].length - a[0].length)[0], D = L.v13.transfer.dates.find(y => y[0] === g[2]);
    const late = dt[1][0] > D[2][0] || (dt[1][0] === D[2][0] && dt[1][1] > D[2][1]); return !g[3].includes(dip[0]) ? 'om' : late ? 'laat' : g[2]; };
  for (let i = 1; i <= 8; i++) { await p.locator(`[data-v13qa="${await solve()}"]`).click(); await expect(p.locator('#v13qrow b')).toHaveText(String(i)); }
  await expect(p.locator('#v13q3')).toContainText('Klaar voor de nabespreking');
  // 26 Dec 2026: long before the debrief the pupil on the left starts Doe het nu; with less than 3 minutes left the offer is gone
  await p.locator('#v13qstop').click(); await expect(p.locator('#v13early')).toContainText('Eerst leerling links, dan rechts'); await p.locator('#v13earlygo').click(); await expect(p.locator('#v13endh')).toHaveText('Doe het nu');
  await p.locator('[data-v13end="2"]').click(); await p.clock.fastForward('21:10'); await p.locator('[data-v13end="1"]').click(); await expect(p.locator('#v13early')).toHaveCount(0);
  const { p: q, L: L2 } = await pupil(await p.context().browser().newContext()); await playLesson(q, L2, { stopAt: 'check-end' }); await q.clock.fastForward('16:30'); await playLesson(q, L2, {}); await expect(q.locator('#v13qgo')).toHaveText('Help 3 leerlingen');
});

test('one gauge in the header: four locks, the stars and how far to gold; the class clock stays', async ({ context }) => {
  const { p, L } = await pupil(context); await playLesson(p, L, { stopAt: 'q' });
  await expect(p.locator('.esc-hud .v13-gauge')).toHaveCount(1); await expect(p.locator('.v13-gauge .esc-slots li')).toHaveCount(4); await expect(p.locator('.v13-gauge #hudstars')).toContainText('goud');
  await expect(p.locator('#hudboss, .v12-slotn')).toHaveCount(0); await expect(p.locator('#v13left')).toBeVisible();
});

test('case 4 puzzle 1 is tapped card by card, with the same answers and the same event shape (sort)', async ({ context }) => {
  const { p, L } = await pupil(context); const Q = L.rooms[3].questions.find(q => q.id === 'z4a-doelen'); expect(Q.type).toBe('sort'); expect(Q.layout).toBe('tik');
  for (let i = 0; i < 200 && (await p.locator('#qp').count() ? await p.locator('#qp').textContent() : '') !== Q.prompt; i++) await playLesson(p, L, { maxSteps: 1 }).catch(() => {}); // case 2 has the same form
  for (let i = 0; i < Q.items.length; i++) { const id = await p.locator('.v13-tik').getAttribute('data-veeg'); await expect(p.locator('.v13-tikb button')).toHaveCount(3); await p.locator(`.v13-tikb [data-v="${Q.correct[id]}"]`).click(); }
  for (const [id] of Q.items) await expect(p.locator(`input[data-sort="${id}"][value="${Q.correct[id]}"]`)).toBeChecked();
});

test('Doe het nu: an open day at home is not a place', async ({ context }) => {
  const { p, L } = await pupil(context); await playLesson(p, L, {}); await p.locator('#v13next').click(); await p.locator('#v13next').click();
  for (const [n, v] of [['v13route', 'mbo'], ['v13year', '2027'], ['v13date', 'apr']]) await p.locator(`input[name="${n}"][value="${v}"]`).check(); await p.locator('form[data-v13form="tr"] button[type="submit"]').click(); await p.locator('#v13tolook').click();
  await p.locator('input[name="v13found"][value="al"]').check(); await p.locator('form[data-v13form="look"] button[type="submit"]').click();
  await p.locator('#v13when').fill('2027-02-02'); await p.locator('input[name="v13step"][value="open"]').check(); await p.locator('input[name="v13place"][value="thuis"]').check(); await p.locator('form[data-v13form="plan"] button[type="submit"]').click();
  await expect(p.locator('#v13planerr')).toContainText('Een open dag is niet thuis'); await expect(p.locator('#v13cardw')).toHaveCount(0);
});

for (const [width, height] of [[1366, 768], [1366, 600]]) test(`time line at ${width} x ${height}: the last two dates do not touch, the buttons do not cover placed cards`, async ({ context }) => {
  const { p, L } = await pupil(context, { width, height }); await until(p, L, '#zlvl');
  const Q = L.rooms[2].questions.find(q => q.id === 'z3a-kalender');
  for (const [id] of Q.items) { await p.locator(`[data-act="zl-pick"][data-v="${id}"]`).click(); await p.locator(`[data-act="zl-put"][data-v="${Q.correct[id]}"]`).click(); }
  await p.clock.runFor(1000);
  const m = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), pins = [...document.querySelectorAll('#zlvl .vl-slot > .vl-pin')].map(r), cards = [...document.querySelectorAll('#zlvl .vl-here .vl-card')].map(r), conf = document.querySelector('.v13-conf');
    const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    return { pins: pins.some((a, i) => pins.slice(i + 1).some(b => hit(a, b))), sticky: !!document.querySelector('.v13-stick'), cover: cards.some(c => hit(c, r(conf))) }; });
  expect(m).toEqual({ pins: false, sticky: false, cover: false });
});

test('phone 360 px: every puzzle is at most three screens high; the chat stands before the answers; read aloud only with a Dutch voice on the device', async ({ context }) => {
  const { p, L } = await pupil(context, { width: 360, height: 740 }); const seen = new Map();
  await playLesson(p, L, { stopAt: 'pro' }); await p.locator('#progo').click();
  for (let i = 0; i < 160 && !(await p.locator('form[data-form="lock"]').count()); i++) {
    if (await p.locator('.esc-phone').count() && await p.locator('[data-act="pick"]').count()) { const y = await p.evaluate(() => [document.querySelector('.esc-phone').getBoundingClientRect().bottom, document.querySelector('[data-act="pick"]').getBoundingClientRect().top]); expect(y[0]).toBeLessThanOrEqual(y[1]); }
    if (await p.locator('#qp').count() && !(await p.locator('#fb').count())) seen.set(await p.locator('#qp').textContent(), await p.evaluate(() => document.documentElement.scrollHeight / innerHeight));
    await playLesson(p, L, { maxSteps: 1, bonus: true }).catch(() => {});
  }
  expect(seen.size).toBeGreaterThanOrEqual(3); for (const [q, h] of seen) expect(h, q).toBeLessThanOrEqual(3);
});

for (const [name, voices, shown] of [['with a Dutch voice', [{ lang: 'nl-NL', localService: true }], 1], ['without one', [{ lang: 'en-GB', localService: true }], 0]]) test(`read-aloud button per puzzle ${name}`, async ({ context }) => {
  await context.addInitScript(v => { const said = []; window.__said = said; Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => v, speak: u => said.push(u.text), cancel: () => {}, addEventListener: () => {} } }); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; }, voices);
  const { p, L } = await pupil(context); await playLesson(p, L, { stopAt: 'q' }); const b = p.locator('[data-v13say]');
  if (!shown) return expect(b).toBeHidden();
  await b.click(); await expect.poll(() => p.evaluate(() => window.__said.join(' '))).toContain(L.rooms[0].questions[0].prompt.split(' ')[0]);
});
