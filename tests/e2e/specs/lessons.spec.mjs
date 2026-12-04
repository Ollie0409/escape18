// Smoke test of all 17 lessons in lessons.json: the pupil page loads without errors, the teacher route works, a pair plays to the end with
// a Ja code and the backend gets every answer once. eerste-maand runs on the older engine (own flow below).
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty, playOldEngine, oldEngineData } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { REPO } from '../lib/servers.mjs';

const LESSONS = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8')).lessons.map(l => l.slug);
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.length, 0);

// New lessons of 4 Dec 2026 (SLO gaps: budget, bank, buying under pressure): unlisted (noindex) until a class has played them.
const NEW_UNLISTED = ['maandbudget', 'bankzaken', 'kopen-onder-druk'];

for (const slug of [...LESSONS.filter(s => s !== 'eerste-maand'), ...NEW_UNLISTED]) {
  test(`${slug}: teacher Ja, a pair plays every room, backend gets each answer once`, async ({ page, context, mock }) => {
    const t = await teacherStart(page, slug);
    const p = await context.newPage();
    await p.goto(t.link);
    const L = await lessonData(p);
    expect(L.slug).toBe(slug);
    const seen = await playLesson(p, L, { feedback: true });
    expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
    await waitQueueEmpty(p);
    const ev = mock.backend.events().filter(e => e.session !== mock.backend.events()[0].session);
    expect(ev.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
    expect(ev.filter(e => e.type === 'room')).toHaveLength(L.rooms.length);
    expect(ev.filter(e => e.type === 'lock' && e.data.opened)).toHaveLength(1);
    expect(new Set(ev.map(e => e.product))).toEqual(new Set(['escape18-' + slug]));
    // every question id the engine logs is one the backend accepts (no event dropped as invalid)
    expect(mock.posts().every(r => !/"ignored":[1-9]/.test(r.response || ''))).toBe(true);
  });
}

test('new lessons of 4 Dec: noindex, not in lessons.json or the sitemap, teacher screen without brands of real banks', async ({ page }) => {
  const sitemap = fs.readFileSync(REPO + '/sitemap.xml', 'utf8');
  for (const slug of NEW_UNLISTED) {
    expect(LESSONS).not.toContain(slug);
    expect(sitemap).not.toContain('/' + slug + '/');
    const html = fs.readFileSync(REPO + '/' + slug + '/index.html', 'utf8');
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).not.toMatch(/\b(Rabobank|ABN ?AMRO|ING Bank|SNS|ASN Bank|Triodos|bunq|Knab|Tikkie|iDEAL|Klarna|Riverty|Afterpay)\b/i);
  }
});

test.describe('eerste-maand (older engine)', () => {
  test.beforeEach(async ({ context }) => { await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = true; }); });

  test('pupil: hub, start check, all rooms right, lock, end check @cross', async ({ page, mock }) => {
    await page.goto(SITE() + 'eerste-maand/');
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    const done = await playOldEngine(page, { stopAt: /^p18-open$/ });
    expect(done.filter(a => a.startsWith('esc-note:'))).toHaveLength(4);
    await expect(page.locator('main')).toContainText(/ontsnapt/i);
    await expect(page.locator('main')).toContainText('Aan het eind 4 van 4 goed');
    expect(mock.requests, 'no code: nothing sent').toEqual([]);
  });

  test('teacher Ja via the #docent link, pupil joins by link: events stored once @cross', async ({ page, context, mock }) => {
    await page.goto(SITE() + 'eerste-maand/#docent');
    await page.click('[data-action="t-share:ja"]');
    const code = (await page.locator('main').innerText()).match(/Klascode ([A-Z2-9]{5})/)[1];
    const link = (await page.locator('main').innerText()).match(/https?:\/\/\S+\?klas=[A-Z2-9]{5}\S*/)[0];
    expect(link).toContain('?klas=' + code);
    const p = await context.newPage();
    await p.goto(link);
    await p.click('[data-action="start:ESC-MAAND:basis"]');
    await playOldEngine(p, { stopAt: /^p18-open$/ });
    await p.waitForFunction(() => { try { return JSON.parse(localStorage.getItem('e18q') || '[]').length === 0; } catch (e) { return true; } }, null, { timeout: 30000 });
    const ev = mock.backend.events().filter(e => e.cls === code && e.type === 'answer');
    expect(ev).toHaveLength(14);
    expect(new Set(mock.backend.events().map(e => e.eid)).size).toBe(mock.backend.events().length);
  });

  test('teacher Nee: digit code, pupil plays, nothing sent', async ({ page, context, mock }) => {
    await page.goto(SITE() + 'eerste-maand/#docent');
    await page.click('[data-action="t-share:nee"]');
    const code = (await page.locator('main').innerText()).match(/Klascode ([2-9]{5})/)[1];
    const p = await context.newPage();
    await p.goto(SITE() + 'eerste-maand/');
    await p.click('[data-action="start:ESC-MAAND:basis"]');
    await playOldEngine(p, { typeCode: code, stopAt: /^p18-open$/ });
    await p.waitForTimeout(1500);
    expect(mock.requests).toEqual([]);
  });

  test('wrong answers first, then right: still escapes', async ({ page, mock }) => {
    await page.goto(SITE() + 'eerste-maand/?klas=KLSAB');
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    await playOldEngine(page, { wrongFirst: true, stopAt: /^p18-open$/ });
    await expect(page.locator('main')).toContainText(/ontsnapt/i);
    await page.waitForFunction(() => { try { return JSON.parse(localStorage.getItem('e18q') || '[]').length === 0; } catch (e) { return true; } }, null, { timeout: 30000 });
    const ans = mock.backend.events().filter(e => e.type === 'answer');
    expect(ans).toHaveLength(14);
    expect(ans.every(e => e.data.first === false)).toBe(true);
  });

  test('reading gate: answers unlock after the document is opened and read', async ({ page, context }) => {
    await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = false; });
    await page.goto(SITE() + 'eerste-maand/');
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    await page.click('[data-action="esc-chk-go"]');
    const X = await oldEngineData(page);
    for (let k = 0; k < 4; k++) { const q = (await page.locator('[data-action^="esc-chk:start:"]').first().getAttribute('data-action')).split(':')[2]; await page.click(`[data-action="esc-chk:start:${q}:${X.CHK[q]}"]`); }
    await page.click('[data-action="esc-begin"]');
    await page.click('[data-action^="rd-open:"]');
    await expect(page.locator('[data-action="esc-pick:actie:s5"]')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('[data-action="esc-pick:actie:s5"]')).not.toHaveAttribute('aria-disabled', 'true', { timeout: 60000 });
  });

  // M-EM-DOCENT (REPORT.md): the teacher page, lessen.html and les/eerste-maand.html link to eerste-maand/#docent, but this engine ignores
  // #docent and shows the pupil hub. Its pupil link also keeps the teacher's hash (#docent). Expected to fail until the engine is fixed.
  test('eerste-maand/#docent opens the teacher screen', async ({ page }) => {
    await page.goto(SITE() + 'eerste-maand/#docent');
    await expect(page.locator('[data-action="t-share:ja"]')).toBeVisible({ timeout: 3000 });
  });
  test('pupil link from the teacher screen carries no #docent', async ({ page }) => {
    await page.goto(SITE() + 'eerste-maand/#docent');
    const teach = page.locator('[data-action="view:teach"]');
    if (await teach.isVisible().catch(() => false)) await teach.click();
    await page.click('[data-action="t-share:ja"]');
    const link = (await page.locator('main').innerText()).match(/https?:\/\/\S+\?klas=[A-Z2-9]{5}\S*/)[0];
    expect(link).not.toContain('#');
  });

  // H-EM-ANSWERS (REPORT.md, fixed 4 Dec 2026): as in the topic engine, the teacher screen, the board and the answers only with #docent
  // or #bord in the address. Without it the hub has no "Voor de docent" button, also not for the short lesson or the herhaling link.
  test('a pupil link offers no way to the answers', async ({ page }) => {
    for (const q of ['?klas=ABCDE', '?les=kort&klas=ABCDE', '?herhaling=1', '']) {
      await page.goto(SITE() + 'eerste-maand/' + q);
      await expect(page.locator('main')).toContainText(/Escape 18|Weet je het nog/);
      await expect(page.locator('[data-action="view:teach"]'), q).toHaveCount(0);
      await expect(page.locator('[data-action="t-key"]'), q).toHaveCount(0);
      await expect(page.locator('main'), q).not.toContainText('Code van het slot');
    }
    await page.goto(SITE() + 'eerste-maand/?klas=ABCDE');
    await page.click('[data-action="view:herh"]');
    await page.click('header [data-action="view:hub"]');
    await expect(page.locator('[data-action="view:teach"]')).toHaveCount(0);
  });
  test('typing #docent behind an open lesson opens the teacher screen; removing it closes it', async ({ page }) => {
    await page.goto(SITE() + 'eerste-maand/');
    await expect(page.locator('[data-action="view:teach"]')).toHaveCount(0);
    await page.evaluate(() => { location.hash = '#docent'; });
    await expect(page.locator('[data-action="t-share:ja"]')).toBeVisible();
    await page.evaluate(() => { location.hash = ''; });
    await expect(page.locator('[data-action="t-share:ja"]')).toHaveCount(0);
    await expect(page.locator('[data-action="view:teach"]')).toHaveCount(0);
  });
  // 4 Dec 2026: the feedback for Escape 18 asks about paying for extras, who decides and the quote; after sending a share line (no class code).
  test('eerste-maand feedback: pay, decider and quote are sent; the share line has no class code', async ({ page, mock }) => {
    await page.goto(SITE() + 'eerste-maand/#docent');
    await page.click('[data-action="t-share:ja"]');
    await page.locator('#t-vs-pay').evaluate(el => { const d = el.closest('details'); if (d) d.open = true; });
    await page.selectOption('#t-vs-pay', 'weetniet');
    await page.fill('#t-vs-decider', 'de sectie economie');
    await page.check('#t-vs-quote');
    await page.click('[data-action="t-fb-send"]');
    await expect(page.locator('#t-fb-share a')).toBeVisible();
    await waitQueueEmpty(page);
    const fb = mock.backend.events().filter(e => e.type === 'feedback');
    expect(fb).toHaveLength(1);
    expect([fb[0].data.pay, fb[0].data.decider, fb[0].data.quote]).toEqual(['weetniet', 'de sectie economie', true]);
    const body = decodeURIComponent((await page.locator('#t-fb-share a').getAttribute('href')).split('body=')[1]);
    expect(body).toContain('/les/eerste-maand.html');
    expect(body).not.toContain('klas=');
  });
  test('eerste-maand/#docent: the teacher still reaches the answers and the lock code', async ({ page }) => {
    await page.goto(SITE() + 'eerste-maand/#docent');
    await page.click('[data-action="t-key"]');
    await page.click('[data-action="t-key-ok"]');
    await expect(page.locator('#t-key-code')).toContainText('1 7 2 5');
    await page.click('[data-action="view:hub"]');
    await expect(page.locator('[data-action="view:teach"]')).toHaveCount(1);
  });
});

// je-eerste-maand-vmbo (4 Dec 2026): B1 trial version for vmbo 3-4, made by the lesson factory from eerste-maand (make_vmbo_eerste_maand.py).
// Same engine and check forms; room 3 is a phone subscription message, room 4 is applying to mbo (lock 1724). noindex, own product id.
test.describe('je-eerste-maand-vmbo (trial, older engine)', () => {
  test.beforeEach(async ({ context }) => { await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = true; }); });

  test('noindex, not listed, own product; pupil plays every room, lock 1724, end check', async ({ page, mock }) => {
    await page.goto(SITE() + 'je-eerste-maand-vmbo/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    const X = await oldEngineData(page);
    expect(X.CODE).toBe('1724');
    const lessons = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8'));
    expect(JSON.stringify(lessons)).not.toContain('je-eerste-maand-vmbo');
    expect(fs.readFileSync(REPO + '/sitemap.xml', 'utf8')).not.toContain('je-eerste-maand-vmbo');
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    const done = await playOldEngine(page, { stopAt: /^p18-open$/ });
    expect(done.filter(a => a.startsWith('esc-note:'))).toHaveLength(4);
    await expect(page.locator('main')).toContainText(/ontsnapt/i);
    await expect(page.locator('main')).toContainText('Aan het eind 4 van 4 goed');
    expect(mock.requests, 'no code: nothing sent').toEqual([]);
  });

  test('teacher Ja, pupil by link: events carry the vmbo product id', async ({ page, context, mock }) => {
    await page.goto(SITE() + 'je-eerste-maand-vmbo/#docent');
    await page.click('[data-action="t-share:ja"]');
    const link = (await page.locator('main').innerText()).match(/https?:\/\/\S+\?klas=[A-Z2-9]{5}\S*/)[0];
    const p = await context.newPage();
    await p.goto(link);
    await p.click('[data-action="start:ESC-MAAND:basis"]');
    await playOldEngine(p, { stopAt: /^p18-open$/ });
    await waitQueueEmpty(p);
    const ev = mock.backend.events();
    expect(ev.length).toBeGreaterThan(10);
    expect(new Set(ev.map(e => e.product))).toEqual(new Set(['escape18-je-eerste-maand-vmbo']));
  });

  test('B1 cases: phone subscription message and mbo, no numerus fixus in the rooms', async ({ page }) => {
    await page.goto(SITE() + 'je-eerste-maand-vmbo/');
    const rooms = await page.evaluate(() => JSON.stringify(window.E18.escaperun.ROOMS));
    expect(rooms).toContain('Belvonk');
    expect(rooms).toContain('1 april');
    for (const bad of ['numerus fixus', 'Geneeskunde', 'Communicatie', 'wadlicht-premie']) expect(rooms, bad).not.toContain(bad);
  });
});
