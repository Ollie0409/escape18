// Smoke test of all lessons in lessons.json (21 since 4 Dec 2026): the pupil page loads without errors, the teacher route works, a pair plays to the end with
// a Ja code and the backend gets every answer once. eerste-maand runs on the older engine (own flow below).
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty, playOldEngine, oldEngineData } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { REPO } from '../lib/servers.mjs';

const LESSONS = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8')).lessons.map(l => l.slug);
// puzzles a pair plays without bonus (Route 18 v1.2: the bonus puzzles are only offered to pairs ahead of time; playLesson skips them)
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.filter(Q => !Q.bonus).length, 0);

// New lessons of 4 Dec 2026 (SLO gaps: budget, bank, buying under pressure): listed after the review of 4 Dec (overzichtschat).
const NEW_LISTED = ['maandbudget', 'bankzaken', 'kopen-onder-druk'];

for (const slug of LESSONS.filter(s => !['eerste-maand', 'je-eerste-maand-vmbo'].includes(s))) { // older engine: own tests below
  test(`${slug}: teacher Ja, a pair plays every room, backend gets each answer once`, async ({ page, context, mock }) => {
    const t = await teacherStart(page, slug);
    const p = await context.newPage();
    await p.goto(t.link);
    const L = await lessonData(p);
    expect(L.slug).toBe(slug);
    const seen = await playLesson(p, L, { feedback: true });
    expect(seen.filter(v => v === (L.cycli ? 'brief' : 'intro'))).toHaveLength(L.rooms.length); // gok, kijk, doe: the briefing is on the class board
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

test('new lessons of 4 Dec: listed (lessons.json, sitemap, catalogue, les page), indexable, no brands of real banks or shops', async ({ page }) => {
  const sitemap = fs.readFileSync(REPO + '/sitemap.xml', 'utf8');
  const lessen = fs.readFileSync(REPO + '/lessen.html', 'utf8');
  for (const slug of NEW_LISTED) {
    expect(LESSONS).toContain(slug);
    expect(sitemap).not.toContain('/' + slug + '/</loc>');  // audit 4 Dec block 2: play pages leave the sitemap, the les page is canonical
    expect(fs.readFileSync(REPO + '/' + slug + '/index.html', 'utf8')).toContain('<link rel="canonical" href="https://ollie0409.github.io/escape18/les/' + slug + '.html">');
    expect(sitemap).toContain('/les/' + slug + '.html</loc>');
    expect(lessen).toContain('id="cat-t-' + slug + '"');
    expect(fs.existsSync(REPO + '/les/' + slug + '.html')).toBe(true);
    const html = fs.readFileSync(REPO + '/' + slug + '/index.html', 'utf8');
    expect(html).not.toContain('<meta name="robots" content="noindex">');
    expect(html).not.toMatch(/\b(Rabobank|ABN ?AMRO|ING Bank|SNS|ASN Bank|Triodos|bunq|Knab|Tikkie|iDEAL|Klarna|Riverty|Afterpay)\b/i);
  }
});

// Review of 4 Dec 2026 (overzichtschat, Drive 1M1rFjCSr8BvWQUHwT6gNLHVgoGEMiRCMJ-0CWh63ZOU): the fixes stay in.
test('review fixes of 4 Dec: wording, help numbers, time plan, parallel checks, contact in every docent.pdf', async ({ page }) => {
  const { execFileSync } = await import('node:child_process');
  const pdf = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', REPO + '/' + f, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  const data = {};
  for (const slug of NEW_LISTED) {
    await page.goto(SITE() + slug + '/');
    data[slug] = await lessonData(page);
    const L = data[slug], plan = L.teacher.plan;
    expect(plan.find(p => p.title === 'Startcheck')).toMatchObject({ from: 4, to: 7 });
    expect(plan.find(p => p.title === 'Escape')).toMatchObject({ from: 7, to: 29 });  // audit 4 Dec block 2: escape 22 minutes
    expect(L.check.A.filter(q => !q.control)).toHaveLength(4); expect(L.check.B.filter(q => !q.control)).toHaveLength(4);
    expect(pdf(slug + '/docent.pdf')).toContain('Vragen of een fout gevonden? olivierrunge@gmail.com');
  }
  const all = slug => JSON.stringify(data[slug]);
  expect(all('kopen-onder-druk')).toContain('Tot je betaalt, heb je een schuld.');
  expect(all('kopen-onder-druk')).not.toMatch(/leent (dus |eigenlijk )?geld|is lenen\b/);
  expect(all('bankzaken')).toContain('088 786 73 72');
  expect(all('bankzaken')).toContain('0900-8844');
  expect(all('bankzaken')).not.toContain('Tweedekansje');
  expect(all('kopen-onder-druk')).toContain('consuwijzer.nl');
  expect(all('maandbudget')).toContain('mentor of zorgcoördinator');
  // no discussion question asks pupils about their own influencers or about what they would do themselves after clicking
  expect(all('kopen-onder-druk')).not.toContain('Volg jij');
  expect(all('bankzaken')).not.toContain('Wat zou jij doen');
  // the vmbo lesson has a docentblad with the contact line; the teacher screen of the older engine (since v1.2 on the reserve address
  // je-eerste-maand-vmbo-v11/, concept-afwijking 9) names the contact address
  expect(pdf('je-eerste-maand-vmbo/docent.pdf')).toContain('Vragen of een fout gevonden? olivierrunge@gmail.com');
  expect(fs.readFileSync(REPO + '/je-eerste-maand-vmbo-v11/index.html', 'utf8')).toContain('Vragen of een fout gevonden? olivierrunge@gmail.com');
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
// Same engine and check forms; room 3 is a phone subscription message, room 4 is applying to mbo (lock 1724). Listed since 4 Dec 2026, own product id.
// Since v1.2 (concept-afwijking 9, 20 Dec 2026) the lesson runs on the zaken engine (vmbo-mbo-v12.spec.mjs); this version stays on the reserve
// address je-eerste-maand-vmbo-v11/ (noindex, same product id), and these tests run there.
test.describe('je-eerste-maand-vmbo (trial, older engine)', () => {
  const V11 = 'je-eerste-maand-vmbo-v11';
  test.beforeEach(async ({ context }) => { await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = true; }); });

  test('listed, own product, own pilot pack; pupil plays every room, lock 1724, end check', async ({ page, mock }) => {
    await page.goto(SITE() + V11 + '/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    const X = await oldEngineData(page);
    expect(X.CODE).toBe('1724');
    const lessons = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8'));
    expect(lessons.lessons.map(l => l.slug)).toContain('je-eerste-maand-vmbo');
    expect(fs.readFileSync(REPO + '/sitemap.xml', 'utf8')).toContain('/les/je-eerste-maand-vmbo.html</loc>');
    const { execFileSync } = await import('node:child_process');
    const p9 = execFileSync('pdftotext', ['-q', '-f', '9', '-l', '9', REPO + '/pilotpakket/je-eerste-maand-vmbo.pdf', '-'], { encoding: 'utf8' });
    expect(p9).toContain('antwoordblad'); // the Lesdag link opens the pack on page 9 (since v1.2 the pack of the lesson factory: "...: antwoordblad")
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    const done = await playOldEngine(page, { stopAt: /^p18-open$/ });
    expect(done.filter(a => a.startsWith('esc-note:'))).toHaveLength(4);
    await expect(page.locator('main')).toContainText(/ontsnapt/i);
    await expect(page.locator('main')).toContainText('Aan het eind 4 van 4 goed');
    expect(mock.requests, 'no code: nothing sent').toEqual([]);
  });

  test('teacher Ja, pupil by link: events carry the vmbo product id', async ({ page, context, mock }) => {
    await page.goto(SITE() + V11 + '/#docent');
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
    await page.goto(SITE() + V11 + '/');
    const rooms = await page.evaluate(() => JSON.stringify(window.E18.escaperun.ROOMS));
    expect(rooms).toContain('Belvonk');
    expect(rooms).toContain('1 april');
    for (const bad of ['numerus fixus', 'Geneeskunde', 'Communicatie', 'wadlicht-premie']) expect(rooms, bad).not.toContain(bad);
    // v1.2 keeps the B1 cases: the made-up phone company Belvonk and 1 april for mbo
    const { check, ...rest } = JSON.parse(fs.readFileSync(REPO + '/tools/lesfabriek/src/lesdata/je-eerste-maand-vmbo.json', 'utf8')), v12 = JSON.stringify(rest);
    expect(v12).toContain('Belvonk'); expect(v12).toContain('1 april');
    const pupilRooms = JSON.stringify(rest.rooms.map(R => ({ intro: R.intro, docs: R.docs, rules: R.rules, questions: R.questions, note: R.note, remember: R.remember })));
    for (const bad of ['numerus fixus', 'Geneeskunde', 'wadlicht-premie']) expect(pupilRooms, bad).not.toContain(bad);
  });
});

// je-eerste-maand-a2 (4 Dec 2026): "Je eerste maand" in simple Dutch (A2) for newcomers (ISK), made from the vmbo version
// (make_a2_eerste_maand.py). Unlisted and noindex until review; optional English help line (button English in the Leeshulp bar).
test.describe('je-eerste-maand-a2 (ISK, older engine)', () => {
  test.beforeEach(async ({ context }) => { await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = true; }); });
  const A2 = 'je-eerste-maand-a2';

  test('noindex, not listed, own product; pupil plays every room, lock 1724, end check', async ({ page, mock }) => {
    await page.goto(SITE() + A2 + '/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page).toHaveTitle(/eenvoudig Nederlands/);
    const html = fs.readFileSync(REPO + '/' + A2 + '/index.html', 'utf8');
    expect(html).toContain("const PRODUCT = 'escape18-je-eerste-maand-a2';");
    for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toContain(A2);
    const rooms = await page.evaluate(() => JSON.stringify(window.E18.escaperun.ROOMS));
    for (const s of ['Je zit op de ISK', 'Helpende zorg en welzijn', '1 april', 'Belvonk']) expect(rooms, s).toContain(s);
    expect(rooms).not.toContain('vmbo 4');
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    const done = await playOldEngine(page, { stopAt: /^p18-open$/ });
    expect(done.filter(a => a.startsWith('esc-note:'))).toHaveLength(4);
    expect(await page.evaluate(() => window.E18.escaperun.CODE)).toBe('1724');
    await expect(page.locator('main')).toContainText('Aan het eind 4 van 4 goed');
    expect(mock.requests, 'no code: nothing sent').toEqual([]);
  });

  test('English help: off by default, one English line under the texts when on, gone when off, kept on reload', async ({ page }) => {
    await page.goto(SITE() + A2 + '/');
    const tg = page.locator('#e18-en-toggle');
    await expect(tg).toHaveAttribute('aria-pressed', 'false');
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    await expect(page.locator('.en-help')).toHaveCount(0);
    await tg.click();
    await expect(tg).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.en-help', { hasText: 'Each room gives one digit' })).toBeVisible();
    await expect(page.locator('.en-help[lang="en"]').first()).toBeVisible();
    await playOldEngine(page, { stopAt: /^esc-pick:/ });
    await page.waitForTimeout(200);
    const lines = await page.locator('.en-help').allInnerTexts();
    expect(lines.some(t => /What do you do first\?|Which sentence says what you must do\?|What is the last day\?|From which date/.test(t)), lines.join(' | ')).toBe(true);
    await page.reload();
    await expect(page.locator('#e18-en-toggle')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#e18-en-toggle').click();
    await expect(page.locator('.en-help')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.classList.contains('e18-en'))).toBe(false);
  });

  test('blok 3 (audit doelgroepen): word list, no clock, no hint cost, ISK note and Korte les by default for the teacher', async ({ page }) => {
    await page.goto(SITE() + A2 + '/');
    const words = page.locator('details.e18-words');
    await expect(words.locator('summary')).toHaveText('Woordenlijst: lees dit eerst');
    await words.locator('summary').click();
    await expect(words.locator('dd').first()).toContainText('inlog voor websites van de overheid');
    expect(await page.evaluate(() => window.E18.escaperun.HINT_MS)).toBe(0);
    const html = fs.readFileSync(REPO + '/' + A2 + '/index.html', 'utf8');
    for (const t of ['Je logt in met DigiD.', 'Soms betaalt iemand anders, bijvoorbeeld je ouders.', 'Code van het bord (niet verplicht)', 'Nettoloon: het geld dat op je rekening komt.']) expect(html, t).toContain(t);
    await page.click('[data-action="start:ESC-MAAND:basis"]');
    await expect(page.locator('.esc-clock')).toBeHidden();
    await page.goto('about:blank');
    await page.goto(SITE() + A2 + '/#docent');
    await expect(page.locator('.t-isk')).toContainText('asielzoekers');
    await expect(page.locator('[data-action="t-les:short"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('English help knows the room texts, check items and dynamic lines', async ({ page }) => {
    await page.goto(SITE() + A2 + '/');
    const r = await page.evaluate(() => {
      const X = window.E18.escaperun, f = t => window.E18.enHelp.find(t), miss = [];
      for (const R of X.ROOMS) { for (const t of [R.title, R.intro, R.remember]) if (!f(t)) miss.push(t);
        for (const Q of R.qs) for (const t of [Q.prompt, Q.explain, Q.nudge, Q.hint, Q.situ].filter(Boolean)) if (!f(t)) miss.push(t); }
      for (const set of ['start', 'eind']) for (const Q of X.checkOf('basis', set, { forms: { start: 'A', eind: 'B' } })) for (const t of [Q.situ, Q.prompt, Q.explain].concat(Q.options.map(o => o[1]))) if (!/^€\s*[\d.,]+$/.test(t) && !f(t)) miss.push(t); // plain amounts need no line
      return { miss, n: window.E18.enHelp.count(), euro: f('Je hebt een bijbaan bij Café De Kade. Je verdient € 11,75 per uur. Je loonstrook van december is er. Je werkte alle uren van je rooster.') };
    });
    expect(r.miss).toEqual([]);
    expect(r.n).toBeGreaterThan(200);
    expect(r.euro).toContain('€ 11.75 per hour');
  });
});
