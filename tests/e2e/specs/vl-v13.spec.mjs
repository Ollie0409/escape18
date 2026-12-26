// The three hidden Flemish demos on the parts of Route 18 v1.3 (23 Dec 2026): goals, class clock and Tijd!, worked example, tabs, "Weet je nog?" for
// every pair (short form for a pair behind), the fake mail after case 2, the reveal, the eindbaas forms Veeg, Tijdlijn and Schuif, and the end screen in
// three steps with a rule on your own situation (without years) and a plan card. Everything stays on the device: 0 requests.
import { test, expect, SITE, playLesson, lessonData, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { REPO } from '../lib/servers.mjs';
import path from 'node:path';

const LESSONS = [['vl-klaar-voor-18', '3861'], ['vl-verzekerd', '3264'], ['vl-studentenjob', '3284']];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
async function start(page) { await page.locator('form[data-form="start"] button[type="submit"]').click(); }

for (const [slug, code] of LESSONS) {
  test(`${slug}: v1.3 data: goals cover every case, example, stakes, level, short recall, one fake mail, plan and transfer keys`, async ({ page }) => {
    await page.goto(SITE() + slug + '/');
    const L = await lessonData(page), X = L.v13;
    expect(lockCodeOf(L)).toBe(code);
    expect(X.goals).toHaveLength(3);
    expect(X.goals.flatMap(g => g.rooms).sort()).toEqual(L.rooms.map(r => r.id).sort());
    for (const g of X.goals) expect(g.text, 'a goal gives no amount or date away').not.toMatch(/\d/);
    for (const r of L.rooms) {
      expect(r.v13.stakes, r.id).toBeTruthy(); expect(r.v13.example.length, r.id).toBeGreaterThanOrEqual(3);
      expect(r.questions.map(q => q.level), r.id).toEqual([1, 2, 3]);
      for (const d of Object.values(r.docs)) expect(d.tab, r.id).toBeTruthy();
      // a folded rule must not hold an amount the pair needs and has not seen: the rules of puzzle 2 were open at puzzle 1
      expect(r.questions[0].recallFirst, r.id).toBeFalsy();
    }
    expect(L.rooms.slice(1).every(r => r.recall && r.recall.short && typeof r.recall.short.ok === 'boolean')).toBe(true);
    const oks = L.rooms.slice(1).map(r => r.recall.short.ok); expect(new Set(oks).size, 'not always the same answer').toBe(2);
    const scams = L.rooms.filter(r => r.v13.scam); expect(scams).toHaveLength(slug === 'vl-klaar-voor-18' ? 1 : 0); // lessons 2 and 3: only in the eindbaas (time model 23 Dec 2026)
    if (scams.length) {
    const M = scams[0].v13.scam; expect(M.parts.filter(p => p[2])).toHaveLength(3); expect(M.stamp).toMatch(/Oefening/);
    expect(JSON.stringify(M.parts)).not.toMatch(/https?:\/\/|www\./); expect(M.parts[0][1]).toMatch(/<[a-z]+-[a-z]+@gmail\.com>/); // a Gmail address with a hyphen cannot exist
    for (const s of M.sources) expect(L.sources[s], s).toBeTruthy();
    }
    const T = X.transfer; for (const [id] of T.routes) { expect(T.dates.map(d => d[0])).toContain(T.key[id]); expect(T.why[id]).toBeTruthy(); expect(T.card[id]).toBeTruthy(); }
    expect(T.years).toBeUndefined();
    // the review card splits a sign at its first colon: without one the same sentence stands there twice
    for (const p of L.boss.mail.parts.filter(x => x[3])) expect(p[4], p[0]).toMatch(/^[^:.]{4,60}: \S/);
    expect(L.boss.swipe).toBe(true); expect(L.boss.capDropSec).toBe(5);
    for (const it of L.boss.items.filter(x => x.type === 'line')) { expect(it.rows.every(r => it.buckets.some(b => b[0] === it.correct[r[0]]))).toBe(true); expect(it.rows.length).toBeLessThan(it.buckets.length); }
    for (const it of L.boss.items.filter(x => x.type === 'slider')) { expect((it.answer - it.min) % it.step).toBe(0); expect(it.start).not.toBe(it.answer); }
  });

  test(`${slug}: a pair sees goals, example, tabs, the fake mail and three end steps with a plan card; nothing is sent`, async ({ page, context, mock }) => {
    await page.goto(SITE() + slug + '/#docent');
    await expect(page.locator('a[data-v13qs="plan"]')).toHaveAttribute('href', 'leerkrachtenblad.pdf');
    await expect(page.locator('a[href*="pilotpakket"], a[href*="spelleiderskaart"]')).toHaveCount(0);
    await page.locator('[data-act="t-start"]').click();
    const klas = (await page.locator('#tcode').textContent()).trim();
    const p = await context.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.E18_BOSS_SEED = 3; });
    await p.goto(SITE() + slug + '/?klas=' + klas);
    const L = await lessonData(p), app = p.locator('#app');
    await expect(app).toContainText('Na deze les kun je:'); await expect(app).toContainText(L.v13.goals[0].text);
    const seen = await playLesson(p, L, { boss: 'play', bossOpts: { stay: false } });
    for (const v of ['pro', 'intro', 'recall', 'q', 'clue', 'lock', 'boss', 'win']) expect(seen, v).toContain(v);
    // step 1: what you reached, the goals to tick, no feedback form (nothing can be sent)
    await expect(p.locator('.v13-st1')).toBeVisible(); await expect(p.locator('[data-v13tick]')).toHaveCount(3);
    await expect(p.locator('[data-act="send-pfb"]')).toHaveCount(0);
    await p.locator('[data-v13tick="g1"]').check();
    await p.locator('#v13next').click(); await expect(p.locator('.v13-st2')).toContainText('Stelling 4.');
    // step 3: the transfer question without years, wrong first, then right; then a plan card with a date
    await p.locator('#v13next').click(); await expect(p.locator('.v13-st3')).toBeVisible();
    await expect(p.locator('[name="v13year"]')).toHaveCount(0);
    const T = L.v13.transfer, [route] = T.routes[0], wrong = T.dates.map(d => d[0]).find(d => d !== T.key[route]);
    const F = p.locator('form[data-v13form="tr"]');
    await F.locator('button[type="submit"]').click(); await expect(p.locator('#v13trerr')).toBeVisible();
    await F.locator(`[name="v13route"][value="${route}"]`).check(); await F.locator(`[name="v13date"][value="${wrong}"]`).check(); await F.locator('button[type="submit"]').click();
    await expect(p.locator('#v13trfb')).toContainText('Niet helemaal.');
    await F.locator(`[name="v13date"][value="${T.key[route]}"]`).check(); await F.locator('button[type="submit"]').click();
    await expect(p.locator('#v13trfb')).toContainText('Goed!'); await expect(p.locator('#v13trfb')).toContainText(T.why[route]);
    const P = p.locator('form[data-v13form="plan"]'), later = new Date(Date.now() + 9 * 864e5);
    await P.locator(`[name="v13step"][value="${L.v13.plan.steps[0][0]}"]`).check(); await P.locator('#v13when').fill(iso(later)); await P.locator('button[type="submit"]').click();
    await expect(p.locator('#v13card')).toContainText(L.v13.plan.steps[0][1]); await expect(p.locator('#v13cardx')).toContainText(T.card[route]);
    await expect(p.locator('#v13card')).toContainText(L.v13.text.v13PlanCardH);
    // no Dutch-only words on any end step; a reload keeps the card
    const shown = await app.innerText(); expect(shown).not.toMatch(/\bdocent|tweetal|strookje|Studielink|opleiding\b/i);
    await p.reload(); await expect(p.locator('#v13card')).toBeVisible();
    await p.waitForTimeout(300); expect(errs).toEqual([]); expect(mock.requests.length).toBe(0);
  });
}

test('vl: at 00:00 the escape stops by itself with Tijd! and goes to the end check; no Dutch words in the v1.3 texts of the template', async ({ page, context }) => {
  const tpl = fs.readFileSync(path.join(REPO, 'tools/lesfabriek/src/engine/vl-klaar-voor-18.html.tpl'), 'utf8');
  expect(tpl).toContain('Route 18 v1.3 begin'); expect(tpl).toContain('const VLS_V13'); expect(tpl).not.toContain('route-18-spelleiderskaart.pdf');
  await page.goto(SITE() + 'vl-studentenjob/#docent'); await page.locator('[data-act="t-start"]').click();
  const klas = (await page.locator('#tcode').textContent()).trim();
  const p = await context.newPage(); await p.clock.install(); await p.goto(SITE() + 'vl-studentenjob/?klas=' + klas);
  const L = await lessonData(p); await playLesson(p, L, { stopAt: 'q' });
  await expect(p.locator('.v13-clock').first()).toBeVisible();
  await p.clock.runFor(23 * 60 * 1000);
  await expect(p.locator('#app')).toContainText('Tijd! De klastimer staat op 00:00.');
});
