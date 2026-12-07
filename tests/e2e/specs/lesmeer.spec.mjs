// Lesson pages les/<slug>.html (7 Dec 2026): the block "Wilt u deze les geven?" under the hero buttons opens the dialog "Ik wil meer
// weten" for that lesson (tools/catalogus.py, assets/catalogus.js). Why: from 1 to 6 Dec the backend counted 13 class codes without
// pupils and no "Ik ga dit geven", and a teacher who wanted to get to know a lesson had no way to leave an address on its page.
// Checks: every live lesson page has the block and the dialog as the tool writes them; on three lessons the button opens the dialog
// with the right title and image, a valid address sends exactly one interest event (the same fields as on the homepage) to the mocked
// backend, the mail button appears when the backend fails, Escape and Annuleren close the dialog with the focus back on the button,
// no request goes to another host, axe finds nothing, and a 390 px phone does not scroll sideways.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const LIVE = JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8')).lessons.filter(l => l.status === 'live');
const TITLE = Object.fromEntries(LIVE.map(l => [l.slug, l.title]));
const THREE = ['route-18', 'eerste-maand', 'zorgpremie-achterstand'];
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const page$ = slug => SITE() + 'les/' + slug + '.html';
const button = page => page.locator('.page-hero .lesmeer a[data-meer]');

async function open(page, slug) {
  await page.goto(page$(slug));
  await button(page).click();
  await expect(page.locator('#meer')).toBeVisible();
}
async function send(page, email, school = '') {
  await page.fill('#meer-mail', email);
  if (school) await page.fill('#meer-school', school);
  await page.locator('#meer [data-send]').click();
}

test('every live lesson page: the block under the hero buttons and the dialog, exactly as tools/catalogus.py writes them', () => {
  const problems = [];
  for (const { slug, title } of LIVE) {
    const html = fs.readFileSync(path.join(REPO, 'les', slug + '.html'), 'utf8');
    const block = (html.match(/<!-- lesmeer:start -->\n([\s\S]*?)\n<!-- lesmeer:end -->/) || [])[1] || '';
    const dlg = (html.match(/<!-- meerweten:start -->\n([\s\S]*?)\n<!-- meerweten:end -->/) || [])[1] || '';
    const hero = (html.match(/<section class="page-hero">([\s\S]*?)<\/section>/) || [])[1] || '';
    const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    if (!hero.includes('<p class="muted small links-note">') || !/links-note">[^<]*<\/p>\n<!-- lesmeer:start -->/.test(hero)) problems.push(slug + ': block not right under the hero buttons');
    if (!block.includes(`data-meer="${slug}" data-title="${esc(title)}">Ik wil meer weten</a>`)) problems.push(slug + ': button');
    if (!block.includes('<h2>Wilt u deze les geven?</h2>')) problems.push(slug + ': heading');
    if (!block.includes('Laat uw e-mailadres achter, dan krijgt u binnen enkele minuten de informatie over deze les en hoe u start.')) problems.push(slug + ': text');
    if (!block.includes(`Liever eerst kijken? <a href="https://ollie0409.github.io/escape18/${slug}/">Probeer het leerlingscherm</a>. Tik pas in de klas op Start de les.`)) problems.push(slug + ': small text');
    if (!hero.includes(`<a class="ext" href="https://ollie0409.github.io/escape18/${slug}/"`)) problems.push(slug + ': the small text links somewhere else than Leerlingscherm proberen');
    if (!/<div class="links"><a href="\.\.\/[a-z0-9-]+\/#docent"[^>]*>Open voor de klas/.test(hero)) problems.push(slug + ': Open voor de klas is no longer the first hero button');
    if (/[–—]|15 januari|\b(jij|jouw|je)\b/i.test(block.replace(/<[^>]+>/g, ' '))) problems.push(slug + ': dash, 15 januari or je-form in the block');
    if (!dlg.includes('<dialog class="dlg" id="meer" aria-labelledby="meer-h" data-base="../">')) problems.push(slug + ': dialog');
    if (!dlg.includes('<a href="../privacy.html#interesse">')) problems.push(slug + ': privacy link');
    if (!dlg.endsWith('<script src="../config.js" defer></script>\n<script src="../assets/catalogus.js" defer></script>')) problems.push(slug + ': scripts');
    if (!/connect-src https:\/\/script\.google\.com https:\/\/script\.googleusercontent\.com;/.test(html)) problems.push(slug + ': connect-src');
    if ((html.match(/data-meer=/g) || []).length !== 1 || (html.match(/<dialog /g) || []).length !== 1) problems.push(slug + ': more than one button or dialog');
  }
  expect(problems).toEqual([]);
  expect(LIVE.length).toBe(fs.readdirSync(path.join(REPO, 'les')).filter(f => f.endsWith('.html')).length);
});

test('tools/catalogus.py is repeatable: run on a copy, it writes exactly the committed pages', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'e18cat-'));
  fs.mkdirSync(path.join(tmp, 'les'));
  const files = ['lessons.json', 'index.html', 'lessen.html', ...LIVE.map(l => 'les/' + l.slug + '.html')];
  for (const f of files) fs.copyFileSync(path.join(REPO, f), path.join(tmp, f));
  for (const l of LIVE) { // the hreflang of a lesson page lists en/<slug>/ when that page exists
    if (!fs.existsSync(path.join(REPO, 'en', l.slug, 'index.html'))) continue;
    fs.mkdirSync(path.join(tmp, 'en', l.slug), { recursive: true }); fs.writeFileSync(path.join(tmp, 'en', l.slug, 'index.html'), '');
  }
  execFileSync('python3', [path.join(REPO, 'tools/catalogus.py'), tmp], { stdio: 'pipe' });
  const diff = files.filter(f => fs.readFileSync(path.join(tmp, f), 'utf8') !== fs.readFileSync(path.join(REPO, f), 'utf8'));
  fs.rmSync(tmp, { recursive: true, force: true });
  expect(diff).toEqual([]);
  expect(execFileSync('python3', [path.join(REPO, 'tools/csp.py'), ...LIVE.map(l => path.join(REPO, 'les', l.slug + '.html'))]).toString()).not.toMatch(/BAD|SKIP/);
});

for (const slug of THREE) {
  test(`${slug}: Ik wil meer weten opens the dialog for this lesson and sends exactly one interest event`, async ({ page, mock }) => {
    const hosts = new Set();
    page.on('request', r => hosts.add(new URL(r.url()).host));
    await page.goto(page$(slug));
    const block = page.locator('.page-hero .lesmeer');
    await expect(block.getByRole('heading', { name: 'Wilt u deze les geven?' })).toBeVisible();
    const btn = block.getByRole('link', { name: 'Ik wil meer weten', exact: true });
    await expect(btn).toBeVisible();
    await expect(page.locator('.page-hero .links a').first()).toHaveText('Open voor de klas (docentenscherm)');
    await btn.click();
    const dlg = page.locator('#meer');
    await expect(dlg).toBeVisible();
    await expect(dlg.locator('.dlg-les [data-meer-title]')).toHaveText(TITLE[slug]);
    await expect(dlg.locator('#meer-h')).toHaveText('Meer weten over ' + TITLE[slug]);
    await expect(page.locator('#meer-mail')).toBeFocused();
    const img = dlg.locator('[data-meer-img]');
    await expect.poll(() => img.evaluate(i => i.complete ? i.naturalWidth : 0)).toBeGreaterThan(0);
    expect(await img.evaluate(i => i.currentSrc)).toMatch(new RegExp('/escape18/assets/img/lessen/' + slug + '(@2x)?\\.webp$'));
    expect(await dlg.locator('.dlg-privacy a').evaluate(a => a.href)).toBe(SITE() + 'privacy.html#interesse');

    const email = `docent.${slug}@school.nl`;
    await send(page, email, 'Het Lyceum');
    await expect(dlg.locator('[data-panel="done"]')).toBeVisible();
    await expect(dlg.locator('[data-done="sent"]')).toBeVisible();
    await expect(dlg.locator('#meer-done-h')).toBeFocused();
    expect(mock.posts()).toHaveLength(1);
    expect(mock.postedEvents()).toEqual([{ action: 'interest', lesson: slug, email, school: 'Het Lyceum', newsletter: false, website: '' }]);
    expect(mock.backend.interest.slice(1).map(r => [r[1], r[2], r[3], r[5]])).toEqual([[email, 'Het Lyceum', slug, 'ja']]);
    expect(mock.backend.mails.map(m => [m.to, m.subject])).toEqual([[email, 'Escape 18: meer informatie over ' + TITLE[slug]]]);

    await dlg.locator('[data-panel="done"] .dlg-btns [data-close]').click();
    await expect(dlg).toBeHidden();
    await expect(btn).toBeFocused();
    const site = new URL(SITE()).host;
    expect([...hosts].filter(h => h !== site && !/^script\.google(usercontent)?\.com$/.test(h))).toEqual([]);
  });

  test(`${slug}: backend down, the dialog offers the mail button with this lesson in the subject`, async ({ page, mock }) => {
    await open(page, slug);
    mock.mode = 'down';
    await send(page, 'docent@school.nl');
    const dlg = page.locator('#meer');
    await expect(dlg.locator('[data-panel="fallback"]')).toBeVisible();
    await expect(dlg.locator('#meer-fb-h')).toBeFocused();
    await expect(dlg.locator('[data-panel="fallback"] [data-meer-title]')).toHaveText(TITLE[slug]);
    await expect(dlg.locator('[data-mailto]')).toHaveAttribute('href',
      new RegExp('^mailto:olivierrunge@gmail\\.com\\?subject=' + reEsc(encodeURIComponent('Meer informatie over ' + TITLE[slug])) + '&body='));
    expect(mock.posts()).toHaveLength(1);
    expect(mock.backend.mails).toHaveLength(0);
  });

  test(`${slug}: Escape, Annuleren and the close button close the dialog and the focus returns to the button`, async ({ page, mock }) => {
    await open(page, slug);
    const dlg = page.locator('#meer'), btn = button(page);
    await page.keyboard.press('Escape');
    await expect(dlg).toBeHidden();
    await expect(btn).toBeFocused();
    await page.keyboard.press('Enter'); // the focused button opens it again from the keyboard
    await expect(dlg).toBeVisible();
    await expect(page.locator('#meer-mail')).toBeFocused();
    await dlg.getByRole('button', { name: 'Annuleren' }).click();
    await expect(dlg).toBeHidden();
    await expect(btn).toBeFocused();
    await btn.click();
    await dlg.getByRole('button', { name: 'Sluiten' }).first().click();
    await expect(dlg).toBeHidden();
    await expect(btn).toBeFocused();
    expect(mock.posts()).toHaveLength(0);
  });
}

test('the lesson page sends the same event as the homepage: type, fields and their types', async ({ page, mock }) => {
  await page.goto(SITE());
  await page.locator('a[data-meer="verzekerd"]').first().click();
  await send(page, 'thuis@school.nl');
  await expect(page.locator('#meer [data-panel="done"]')).toBeVisible();
  await open(page, 'verzekerd');
  await send(page, 'les@school.nl');
  await expect(page.locator('#meer [data-panel="done"]')).toBeVisible();
  const [home, les] = mock.postedEvents();
  const shape = o => Object.keys(o).sort().map(k => k + ':' + typeof o[k]);
  expect(shape(les)).toEqual(shape(home));
  expect([home.action, home.lesson, les.action, les.lesson]).toEqual(['interest', 'verzekerd', 'interest', 'verzekerd']);
  expect(mock.backend.interest.slice(1).map(r => [r[1], r[3], r[5]])).toEqual([['thuis@school.nl', 'verzekerd', 'ja'], ['les@school.nl', 'verzekerd', 'ja']]);
});

test('same address within 24 hours on a lesson page: the request is kept and the dialog offers the teacher screen, not this page again', async ({ page, mock }) => {
  await open(page, 'route-18');
  await send(page, 'docent@school.nl');
  await expect(page.locator('#meer [data-done="sent"]')).toBeVisible();
  await page.locator('#meer [data-panel="done"] .dlg-btns [data-close]').click();
  await open(page, 'eerste-maand');
  await send(page, 'docent@school.nl');
  await expect(page.locator('#meer [data-done="today"]')).toBeVisible();
  await expect(page.locator('#meer [data-meer-docent]')).toHaveAttribute('href', '../eerste-maand/#docent');
  expect(await page.locator('#meer [data-meer-docent]').evaluate(a => a.href)).toBe(SITE() + 'eerste-maand/#docent');
  await expect(page.locator('#meer [data-meer-les]')).toBeHidden(); // it would only reload the page the teacher is on
  expect(mock.backend.mails).toHaveLength(1);
  expect(mock.backend.interest.slice(1).map(r => [r[3], r[5]])).toEqual([['route-18', 'ja'], ['eerste-maand', 'overgeslagen']]);
});

test.describe('phone 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const over = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  test('every live lesson page: no sideways scroll, the block and its button fit the screen', async ({ page }) => {
    const problems = [];
    for (const { slug } of LIVE) {
      await page.goto(page$(slug));
      const o = await over(page);
      if (o > 1) problems.push(`${slug}: ${o}px wider`);
      const box = await button(page).boundingBox();
      if (!box || box.x < 0 || box.x + box.width > 390 || box.height < 44) problems.push(`${slug}: button ${JSON.stringify(box)}`);
    }
    expect(problems).toEqual([]);
  });

  for (const slug of THREE) {
    test(`${slug}: the dialog fits the phone, no sideways scroll`, async ({ page }) => {
      await open(page, slug);
      expect(await over(page)).toBeLessThanOrEqual(1);
      const box = await page.locator('#meer').boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
      await page.keyboard.press('Escape');
      await expect(page.locator('#meer')).toBeHidden();
      expect(await over(page)).toBeLessThanOrEqual(1);
    });
  }
});

test.describe('axe', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected, as in a11y.spec; the CSP itself is checked by the tests above
  const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  async function axe(page) {
    await page.addScriptTag({ content: AXE });
    return page.evaluate(async () => {
      const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
      return res.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) }));
    });
  }
  for (const slug of THREE) {
    for (const scheme of ['light', 'dark']) {
      test(`axe ${scheme}: ${slug} with the block, and with the dialog open`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(page$(slug));
        expect(await axe(page), 'page').toEqual([]);
        await button(page).click();
        await expect(page.locator('#meer')).toBeVisible();
        expect(await axe(page), 'dialog open').toEqual([]);
      });
    }
  }
});
