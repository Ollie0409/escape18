// Teacher flow on the topic engine (pilot lessons Route 18 and Verzekerd na je 18e).
import { test, expect, SITE, teacherStart, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import { seedClass } from '../lib/backend-mock.mjs';

const PILOTS = ['route-18', 'verzekerd'];
const JA = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/, digits = c => (c.match(/[2-9]/g) || []).length;

for (const slug of PILOTS) {
  test.describe(`teacher ${slug}`, () => {
    test(`start needs a Ja/Nee choice first @cross`, async ({ page, mock }) => {
      await page.goto(SITE() + slug + '/#docent');
      await expect(page.locator('[data-act="t-start"]')).toBeDisabled();
      await expect(page.locator('[data-act="t-share"]')).toHaveCount(2);
      expect(mock.requests.length, 'nothing sent before the teacher chose').toBe(0);
    });

    test(`rondkijken: before Start one line links to the lesson page, gone after Start @cross`, async ({ page, mock }) => {
      await page.goto(SITE() + slug + '/#docent');
      const look = page.locator('#tlook');
      await expect(look).toContainText('Eerst rondkijken?');
      await expect(look).toContainText('Tik pas in de klas op Start de les.');
      await expect(look.locator('a')).toHaveAttribute('href', `../les/${slug}.html`);
      await look.locator('a').click();
      await expect(page).toHaveURL(SITE() + `les/${slug}.html`);
      await teacherStart(page, slug, { share: 'nee' });
      await expect(page.locator('#tlook')).toHaveCount(0);
    });

    test(`stop note under Stop de escape says what pupil screens do at 00:00`, async ({ page, mock }) => {
      await teacherStart(page, slug, { share: 'nee' });
      await expect(page.locator('#tstopnote')).toHaveText(slug === 'route-18' // v1.3: the screens stop by themselves
        ? 'Om 00:00 stoppen de schermen vanzelf. Wilt u eerder stoppen? Zeg: tik op We stoppen.'
        : 'De schermen van de leerlingen stoppen niet vanzelf. Zeg: tik op We stoppen.');
    });

    test(`Ja: letter code, QR, link without log=0, teacher_start stored @cross`, async ({ page, mock }) => {
      const t = await teacherStart(page, slug, { share: 'ja' });
      expect(t.code).toMatch(JA); expect(digits(t.code)).toBeLessThan(4);
      expect(t.link).toBe(SITE() + slug + '/?klas=' + t.code);
      await expect(page.locator('.t-qr svg path')).toHaveCount(1);
      await expect(page.locator('[data-act="t-share"][data-v="ja"]')).toBeDisabled(); // locked once started
      await waitQueueEmpty(page);
      const ev = mock.backend.events();
      expect(ev.map(e => e.type)).toEqual(['teacher_start']);
      expect(ev[0].cls).toBe(t.code);
      expect(ev[0].product).toBe('escape18-' + slug);
    });

    test(`Nee: digit code, link with log=0, nothing sent at all @cross`, async ({ page, mock }) => {
      const t = await teacherStart(page, slug, { share: 'nee' });
      expect(t.code).toMatch(/^[2-9]{5}$/);
      expect(t.link).toContain('&log=0');
      await page.waitForTimeout(2500);
      expect(mock.requests, 'no request to Google under Nee').toEqual([]);
    });

    test(`timer: start, runs, pause, reset, durations change the pupil link`, async ({ page, mock }) => {
      await teacherStart(page, slug, { share: 'ja' });
      const L = await lessonData(page);
      const clock = page.locator('#tclock');
      await expect(clock).toHaveText(String(L.minutes).padStart(2, '0') + ':00');
      await page.locator('#trun').click();
      await page.waitForTimeout(2300);
      const running = await clock.textContent();
      expect(running < String(L.minutes).padStart(2, '0') + ':00').toBe(true);
      await page.locator('#trun').click(); // pause
      const paused = await clock.textContent(); await page.waitForTimeout(1300);
      await expect(clock).toHaveText(paused);
      await page.locator('[data-act="t-reset"]').click();
      await expect(clock).toHaveText(String(L.minutes).padStart(2, '0') + ':00');
      const other = (await page.$$eval('[data-act="t-dur"]', els => els.map(e => +e.dataset.v))).find(d => d !== L.minutes);
      if ((L.teacher.timers || []).length === 1) { expect(other).toBeUndefined(); await expect(page.locator('#tlink')).not.toContainText('tijd='); return; } // Route 18 v1.2: one timer of 24 minutes (pilotafwijking 4)
      await page.locator(`[data-act="t-dur"][data-v="${other}"]`).click();
      await expect(clock).toHaveText(String(other).padStart(2, '0') + ':00');
      await expect(page.locator('#tlink')).toContainText('tijd=' + other);
    });

    test(`Projectiemodus shows code, QR and timer; Esc and the button go back`, async ({ page, mock }) => {
      const t = await teacherStart(page, slug, { share: 'ja' });
      await page.locator('#tproj').click();
      await expect(page.locator('#pcode')).toHaveText(t.code);
      await expect(page.locator('.p-qr svg')).toBeVisible();
      await expect(page.locator('#tclock')).toBeVisible();
      const size = await page.locator('#pcode').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
      expect(size, 'code readable from the back of the room').toBeGreaterThanOrEqual(40);
      await page.keyboard.press('Escape');
      await expect(page.locator('#tproj')).toBeVisible();
      await page.locator('#tproj').click();
      await page.locator('#pback').click();
      await expect(page.locator('#tcode')).toHaveText(t.code);
    });

    test(`reload mid-lesson keeps code, choice and a running timer`, async ({ page, mock }) => {
      const t = await teacherStart(page, slug, { share: 'ja' });
      await page.locator('#trun').click();
      await page.waitForTimeout(1500);
      page.on('dialog', d => d.accept());
      await page.reload();
      await expect(page.locator('#tcode')).toHaveText(t.code);
      await expect(page.locator('[data-act="t-share"][data-v="ja"]')).toHaveAttribute('aria-pressed', 'true');
      const a = await page.locator('#tclock').textContent(); await page.waitForTimeout(1300);
      expect(await page.locator('#tclock').textContent(), 'timer still runs after reload').not.toBe(a);
    });

    // L-BOARD-RELOAD (REPORT.md, fixed 4 Dec 2026 in the built pages): the init code restores 'proj' after a reload; #docent in the
    // address no longer overrides it.
    test(`reload on the board comes back to the board`, async ({ page, mock }) => {
      const t = await teacherStart(page, slug, { share: 'ja' });
      await page.locator('#tproj').click(); await page.reload();
      await expect(page.locator('#pcode')).toHaveText(t.code, { timeout: 3000 });
    });

    // L-HASH (4 Dec 2026, lesson factory): #docent typed behind an open lesson opens the teacher screen without a reload; taking the hash
    // away brings the start screen back (R3 guard).
    test(`typing #docent behind an open lesson opens the teacher screen; removing it closes it`, async ({ page }) => {
      await page.goto(SITE() + slug + '/');
      await expect(page.locator('[data-act="t-share"]')).toHaveCount(0);
      await page.evaluate(() => { location.hash = '#docent'; });
      await expect(page.locator('[data-act="t-share"][data-v="ja"]')).toBeVisible();
      await page.evaluate(() => { location.hash = ''; });
      await expect(page.locator('[data-act="t-share"]')).toHaveCount(0);
    });

    test(`closed tab: same class within 3 hours, a fresh screen after`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, slug, { share: 'ja' });
      await page.close();
      const p2 = await context.newPage();
      await p2.goto(SITE() + slug + '/#docent');
      await expect(p2.locator('#tcode'), 'reopened within 3 h').toHaveText(t.code);
      // 3 h later: age the stored record (the engine keeps `at` and a 3 h limit)
      await p2.evaluate(k => { const x = JSON.parse(localStorage.getItem(k)); x.at -= 3 * 3600 * 1000 + 1000; localStorage.setItem(k, JSON.stringify(x)); }, 'e18-tstate-' + slug);
      await p2.close();
      const p3 = await context.newPage();
      await p3.goto(SITE() + slug + '/#docent');
      await expect(p3.locator('#tcode')).toHaveCount(0);
      await expect(p3.locator('[data-act="t-start"]')).toBeDisabled();
    });

    test(`Nieuwe klascode: choice again, a different code`, async ({ page, mock }) => {
      const t = await teacherStart(page, slug, { share: 'ja' });
      await page.locator('[data-act="t-new"]').click();
      await expect(page.locator('[data-act="t-start"]')).toBeDisabled();
      await page.locator('[data-act="t-share"][data-v="ja"]').click();
      await page.locator('[data-act="t-start"]').click();
      const c2 = (await page.locator('#tcode').textContent()).trim();
      expect(c2).not.toBe(t.code);
    });

    test(`stop the escape: class results (Ja, 4 pairs in the mock)`, async ({ page, mock }) => {
      const t = await teacherStart(page, slug, { share: 'ja' });
      const L = await lessonData(page);
      seedClass(mock.backend, L, { code: t.code, pairs: 4 });
      await page.locator('#tstop').click();
      await expect(page.locator('#tres-body .t-room')).toHaveCount(L.rooms.length, { timeout: 15000 });
      await expect(page.locator('#tres')).toContainText(L.rooms[0].title);
      await expect(page.locator('#tres-status')).not.toContainText(/niet|mislukt/i);
      expect(mock.gets().length).toBeGreaterThan(0);
      expect(mock.gets()[0].url).toContain('action=class&code=' + t.code + '&product=escape18-' + slug);
    });

    test(`stop the escape: fewer than 3 pairs shows the waiting text`, async ({ page, mock }) => {
      const t = await teacherStart(page, slug, { share: 'ja' });
      const L = await lessonData(page);
      seedClass(mock.backend, L, { code: t.code, pairs: 2 });
      await page.locator('#tstop').click();
      await expect(page.locator('#tres-status')).toBeVisible();
      await page.waitForFunction(() => document.querySelector('#tres-status') && !/^\s*$/.test(document.querySelector('#tres-status').textContent));
      await expect(page.locator('#tres-body .t-room')).toHaveCount(0);
    });

    test(`stop the escape under Nee: no results request`, async ({ page, mock }) => {
      await teacherStart(page, slug, { share: 'nee' });
      await page.locator('#tstop').click();
      await expect(page.locator('#tresno')).toBeVisible();
      await page.waitForTimeout(1500);
      expect(mock.requests).toEqual([]);
    });

    test(`teacher feedback form is stored once`, async ({ page, mock }) => {
      await teacherStart(page, slug, { share: 'ja' });
      const form = page.locator('form[data-form="fb"]');
      await expect(form).toHaveCount(1);
      await form.locator('input[name="again"]').first().check();
      await form.locator('input[name="used"]').first().check();
      await form.locator('[name="pupils"]').fill('24');
      await form.locator('[name="minutes"]').fill('45');
      await form.locator('[name="worked"]').fill('Kamer 2 ging goed. Mail mij op docent@school.nl of 06-12345678');
      await form.locator('button[type="submit"]').dblclick();
      await expect(page.locator('#tfb')).toBeVisible();
      await waitQueueEmpty(page);
      const fb = mock.backend.events().filter(e => e.type === 'feedback');
      expect(fb).toHaveLength(1);
      expect(fb[0].data.worked).not.toContain('docent@school.nl');
      expect(fb[0].data.worked).not.toContain('12345678');
    });

    // 4 Dec 2026 (overzichtschat): question 5 asks whether the school would pay for extras, who decides and whether the answer may be quoted;
    // after sending, a share line mails the lesson page to a colleague, without the class code. Backend v2.8 keeps pay, decider (cleaned) and quote.
    test(`teacher feedback: only again and used required; second, colleague and quote are stored; the share line has no class code`, async ({ page, mock }) => {
      const t = await teacherStart(page, slug, { share: 'ja' });
      const form = page.locator('form[data-form="fb"]');
      await expect(form.locator('input[name="pay"]')).toHaveCount(0);  // pilot P1 (R2 2): pay and decider go to the mail of week 4
      await expect(form.locator('[name="decider"]')).toHaveCount(0);
      await form.locator('input[name="again"]').first().check();
      await form.locator('input[name="used"]').first().check();
      await form.locator('[name="second"]').selectOption('tijd');
      await form.locator('[name="colleague"]').selectOption('mentoren');
      await form.locator('input[name="quote"]').check();
      await form.locator('button[type="submit"]').click();
      await expect(page.locator('#tfb')).toBeVisible();
      await waitQueueEmpty(page);
      const fb = mock.backend.events().filter(e => e.type === 'feedback');
      expect(fb).toHaveLength(1);
      expect(fb[0].data.second).toBe('tijd');
      expect(fb[0].data.colleague).toBe('mentoren');
      expect(fb[0].data.quote).toBe(true);
      expect(fb[0].data.pay).toBeUndefined();
      expect(fb[0].data.decider).toBeUndefined();
      expect(fb[0].data.pupils).toBeUndefined();
      const href = await page.locator('#fbshare a').getAttribute('href');
      expect(href.startsWith('mailto:?subject=')).toBe(true);
      const body = decodeURIComponent(href.split('body=')[1]);
      expect(body).toContain('/les/' + slug + '.html');
      for (const bad of ['klas=', t.code, '#docent']) expect(body).not.toContain(bad);
    });
  });
}

test('pupil tab without #docent never shows the teacher screen or answers @cross', async ({ page }) => {
  await page.goto(SITE() + 'route-18/');
  await expect(page.locator('[data-act="teacher"]')).toHaveCount(0);
  await expect(page.locator('#thint')).toBeVisible();
  await page.goto(SITE() + 'route-18/?klas=ABCDE#bord');
  await expect(page.locator('.p-view')).toBeVisible(); // #bord is the board route; it shows no answers
  await expect(page.locator('.t-keybody')).toHaveCount(0);
});

// 4 Dec 2026 (overzichtschat): mbo burgerschap. Four lessons carry an mbo variant of the teacher text (cases with bbl, stage and huren),
// shown as a closed block on the teacher screen; other lessons show nothing extra.
test('mbo variant of the teacher text: four lessons, closed block with bbl and stage cases', async ({ page }) => {
  for (const slug of ['werk-rechten', 'huurder-rechten', 'je-eerste-stem', 'toeslag-terugbetalen']) {
    await page.goto(SITE() + slug + '/#docent');
    const box = page.locator('#tmbo');
    await expect(box, slug).toHaveCount(1);
    await expect(box.locator('summary')).toContainText('Voor het mbo (burgerschap)');
    await box.locator('summary').click();
    await expect(box).toContainText(/Bbl|bbl/);
    await expect(box.locator('a[target="_blank"]').first()).toHaveAttribute('rel', /noopener/);
  }
  await page.goto(SITE() + 'route-18/#docent');
  await expect(page.locator('#tmbo')).toHaveCount(0);
});
