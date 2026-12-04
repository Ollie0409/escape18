// De 18-check (18-check.html, added 4 Dec 2026): 8 questions give a personal to-do list. Everything stays in the browser.
// Checks: the right items for three profiles, every item has a plain sentence, a when, an official link and a lesson of lessons.json,
// the sources section lists every linked source with the check date, print, mailto with only the page link, no request to another host,
// nothing stored, links from ouders.html and lessen.html and the sitemap, phone width without sideways scroll.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import { PROFILES, openCheck, fillCheck, makeList } from '../lib/check18.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const J = JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8'));
const TITLE = Object.fromEntries(J.lessons.map(l => [l.slug, l.title]));
const OFFICIAL = /^https:\/\/((www\.)?(rijksoverheid|belastingdienst|toeslagen|digid)\.nl|(www\.)?duo\.nl|ondernemersplein\.overheid\.nl|(www\.)?wijzeringeldzaken\.nl)\//;
const ids = (page, sel) => page.$$eval(sel + ' li.ck-item', els => els.map(e => e.getAttribute('data-id')));

for (const [name, p] of Object.entries(PROFILES)) {
  test(`18-check profile ${name}: the right items, each with sentence, when, official link and lesson`, async ({ page }) => {
    await makeList(page, p);
    for (const g of [1, 2, 3]) {
      const got = await page.$$eval('#ck-groups ul.ck-list', (uls, g) => {
        const order = ['Eerst regelen', 'Nu regelen', 'Rond je 18e verjaardag', 'Op de agenda'];
        const want = g === 1 ? ['Eerst regelen', 'Nu regelen'] : g === 2 ? ['Rond je 18e verjaardag'] : ['Op de agenda'];
        return uls.filter(u => want.includes(u.getAttribute('aria-label'))).flatMap(u => [...u.querySelectorAll('li.ck-item')].map(l => l.getAttribute('data-id')));
      }, g);
      expect(got, 'group ' + g).toEqual(p.groups[g]);
    }
    expect(await ids(page, '#ck-ouders')).toEqual(p.parents);
    // every item: a sentence, a when, an official https link, and (pupil items) a lesson that exists in lessons.json with its exact title
    const items = await page.$$eval('#ck-resultaat li.ck-item', els => els.map(l => ({
      id: l.getAttribute('data-id'), h: l.querySelector('h4').textContent, text: l.querySelector('.ck-do').textContent, when: l.querySelector('.ck-when').textContent,
      links: [...l.querySelectorAll('.ck-src a')].map(a => a.href), les: [...l.querySelectorAll('.ck-les a')].map(a => ({ href: a.getAttribute('href'), t: a.textContent }))
    })));
    for (const it of items) {
      expect(it.text.length, it.id).toBeGreaterThan(20);
      expect(it.text.match(/[.!?](\s|$)/g) || [], it.id + ' is one sentence plus at most a question').not.toHaveLength(0);
      expect(it.when.length, it.id).toBeGreaterThan(8);
      expect(it.links.length, it.id).toBeGreaterThan(0);
      for (const l of it.links) expect(l, it.id).toMatch(OFFICIAL);
      if (it.id.startsWith('ouders-')) expect(it.les).toEqual([]);
      else {
        expect(it.les, it.id).toHaveLength(1);
        const slug = it.les[0].href.replace(/^les\//, '').replace(/\.html$/, '');
        expect(TITLE[slug], it.id + ' lesson exists').toBe(it.les[0].t);
      }
    }
    // no forbidden words: no bank or insurer is named
    const body = (await page.locator('main').innerText());
    expect(body).not.toMatch(/\b(ING|Rabobank|ABN|Bunq|Knab|Achmea|Zilveren Kruis|CZ|VGZ|Menzis|ONVZ|Centraal Beheer|Univé|Unive|ASR|a\.s\.r\.)\b/);
    // no em-dashes or en-dashes in the page text
    expect(body).not.toMatch(/[–—]/);
  });
}

test('18-check: dates and amounts come out right (april profile)', async ({ page }) => {
  await makeList(page, PROFILES.april);
  const t = id => page.locator(`li[data-id="${id}"]`).innerText();
  expect(await t('zorgverzekering')).toContain('Vóór je 18e verjaardag op 20 april 2027');
  expect(await t('zorgverzekering')).toContain('Je premie begint op 1 mei 2027');
  expect(await t('tegemoetkoming')).toContain('1 juli 2027');
  expect(await t('tegemoetkoming')).toContain('31 juli');
  expect(await t('ouders-kinderbijslag')).toContain('1 juli 2027');
  expect(await t('eigen-risico')).toContain('€ 385 in 2026 en € 400 vanaf 2027');
  expect(await t('minimumloon')).toContain('50%');
  expect(await t('minimumloon')).toContain('62,5%');
  expect(await t('stemmen')).toContain('nog geen 18');
  expect(await t('digid')).toContain('DigiD aanvragen');
  expect(await t('aangifte')).toContain('vanaf 1 maart');
  await expect(page.locator('#ck-sum')).toContainText('Je wordt 18 op 20 april 2027');
});

test('18-check: december profile votes on 17 March 2027, mbo studiefinanciering from 1 January 2027, no minimumloon or aangifte', async ({ page }) => {
  await makeList(page, PROFILES.december);
  const t = id => page.locator(`li[data-id="${id}"]`).innerText();
  expect(await t('stemmen')).toContain('17 maart 2027');
  expect(await t('stemmen')).toContain('3 maart 2027');
  expect(await t('studiefinanciering-mbo')).toContain('1 januari 2027');
  expect(await t('digid')).toContain('DigiD controleren');
  expect(await t('bank')).toContain('eigen bankrekening');
  await expect(page.locator('li[data-id="minimumloon"], li[data-id="aangifte"], li[data-id="zorgverzekering"]')).toHaveCount(0);
});

test('18-check: someone who is already 18 gets "Nu regelen" and an immediate premium date', async ({ page }) => {
  await makeList(page, PROFILES.al18);
  await expect(page.locator('#ck-groups h3').first()).toHaveText('Nu regelen');
  const z = await page.locator('li[data-id="zorgverzekering"]').innerText();
  expect(z).toContain('Nu.');
  expect(z).toContain('1 november 2026');
  await expect(page.locator('#ck-sum')).toContainText('Je bent 18 geworden op 1 oktober 2026');
});

test('18-check: unanswered questions give a clear error and no list', async ({ page }) => {
  await openCheck(page);
  await page.locator('#ck-maak').click();
  await expect(page.locator('#ck-error')).toContainText('vraag 1');
  await page.locator('#ck-datum').fill('2027-04-20');
  await page.locator('#ck-maak').click();
  await expect(page.locator('#ck-error')).toContainText('vraag 2');
  await expect(page.locator('#ck-resultaat')).toBeHidden();
  await fillCheck(page, PROFILES.april);
  await page.locator('#ck-maak').click();
  await expect(page.locator('#ck-error')).toBeHidden();
  await expect(page.locator('#ck-resultaat')).toBeVisible();
  await page.locator('#ck-opnieuw').click();
  await expect(page.locator('#ck-resultaat')).toBeHidden();
});

test('18-check: print button calls print, and the print layout shows only the list', async ({ page }) => {
  await makeList(page, PROFILES.april);
  await page.evaluate(() => { window.__prints = 0; window.print = () => { window.__prints++; }; });
  await page.locator('#ck-print').click();
  expect(await page.evaluate(() => window.__prints)).toBe(1);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.ck-form')).toBeHidden();
  await expect(page.locator('.ck-teacher')).toBeHidden();
  await expect(page.locator('header.top')).toBeHidden();
  await expect(page.locator('#ck-print')).toBeHidden();
  await expect(page.locator('#ck-mail')).toBeHidden();
  await expect(page.locator('.ck-print-head')).toBeVisible();
  await expect(page.locator('#ck-groups li.ck-item').first()).toBeVisible();
  await expect(page.locator('#bronnen')).toBeHidden();
  expect(await page.locator('li[data-id="digid"] .ck-src a').first().evaluate(a => getComputedStyle(a, '::after').content)).toContain('https://www.digid.nl/');
  const pdf = await page.pdf({ format: 'A4' });
  expect(pdf.length).toBeGreaterThan(5000);
});

test('18-check: "Deel met je ouders" is a mailto with only the page link', async ({ page }) => {
  await makeList(page, PROFILES.april);
  const href = await page.locator('#ck-mail').getAttribute('href');
  expect(href.startsWith('mailto:?')).toBe(true);
  const q = new URLSearchParams(href.slice('mailto:?'.length));
  expect(q.get('body')).toMatch(/https:\/\/ollie0409\.github\.io\/escape18\/18-check\.html$/);
  expect([...q.keys()].sort()).toEqual(['body', 'subject']);
  for (const v of ['2027', 'april', 'thuis', 'DigiD aanvragen']) expect(href.toLowerCase()).not.toContain(v.toLowerCase());
  await expect(page.locator('#ck-mail')).toHaveText('Deel met je ouders');
});

test('18-check: no request to another host, nothing sent to Google, nothing stored', async ({ page, context, mock }) => {
  const hosts = new Set();
  context.on('request', r => hosts.add(new URL(r.url()).host));
  await makeList(page, PROFILES.april);
  await page.locator('#ck-print').evaluate(b => { window.print = () => {}; b.click(); });
  expect([...hosts]).toEqual(['127.0.0.1:' + new URL(SITE()).port]);
  expect(mock.posts()).toHaveLength(0);
  const st = await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage), cookie: document.cookie }));
  expect(st.local.filter(k => k !== 'e18-theme')).toEqual([]);
  expect(st.session).toEqual([]);
  expect(st.cookie).toBe('');
  // the page has no third-party script or host and a strict CSP
  const html = fs.readFileSync(path.join(REPO, '18-check.html'), 'utf8');
  expect(html).not.toMatch(/<script[^>]+src=/i);
  expect(html).not.toMatch(/(src|href)="https?:\/\/(?!ollie0409\.github\.io|www\.(digid|toeslagen|belastingdienst|rijksoverheid)\.nl|duo\.nl|www\.duo\.nl|ondernemersplein\.overheid\.nl|www\.wijzeringeldzaken\.nl)/);
  expect(html).toContain("connect-src 'none'");
  expect(html).toContain("form-action 'none'");
  const theme = await page.locator('#themebtn').count();
  if (theme) { await page.locator('#themebtn').click(); expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['e18-theme']); }
});

test('18-check: sources section lists every linked source with the check date', async ({ page }) => {
  await makeList(page, PROFILES.april);
  const src = await page.$$eval('#ck-bronnenlijst li', ls => ls.map(l => ({ href: l.querySelector('a').href, text: l.innerText })));
  expect(src.length).toBeGreaterThanOrEqual(15);
  for (const s of src) { expect(s.href).toMatch(OFFICIAL); expect(s.text).toContain('Gecontroleerd op 4 december 2026'); }
  const listed = new Set(src.map(s => s.href));
  const linked = new Set();
  for (const p of Object.values(PROFILES)) {
    await makeList(page, p);
    for (const h of await page.$$eval('#ck-resultaat .ck-src a', as => as.map(a => a.href))) linked.add(h);
  }
  const homepages = ['https://www.digid.nl/', 'https://www.toeslagen.nl/', 'https://www.belastingdienst.nl/'];
  for (const h of linked) if (!homepages.includes(h)) expect(listed.has(h), h + ' is in the sources').toBe(true);
  for (const h of homepages) expect(await page.locator(`#bronnen a[href="${h}"]`).count()).toBeGreaterThan(0);
  await expect(page.locator('#bronnen')).toContainText('4 december 2026');
});

test('18-check: teacher note, privacy line, links from ouders.html and lessen.html, sitemap', async ({ page }) => {
  await openCheck(page);
  await expect(page.locator('h1')).toHaveText('De 18-check');
  await expect(page.locator('.ck-teacher')).toContainText('huiswerk na de les');
  await expect(page.locator('#ck-privacy')).toContainText('Er wordt niets opgeslagen of verstuurd');
  for (const from of ['ouders.html', 'lessen.html']) {
    await page.goto(SITE() + from);
    await expect(page.locator('a[href="18-check.html"]'), from).toHaveCount(1);
  }
  await page.locator('a[href="18-check.html"]').click();
  await expect(page.locator('h1')).toHaveText('De 18-check');
  expect(fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8')).toContain('<loc>https://ollie0409.github.io/escape18/18-check.html</loc>');
});

test.describe('18-check on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  test('no sideways scroll before and after the list, button reachable', async ({ page }) => {
    await openCheck(page);
    const over = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await over()).toBeLessThanOrEqual(1);
    await expect(page.locator('#ck-maak')).toBeVisible();
    await fillCheck(page, PROFILES.april);
    await page.locator('#ck-maak').tap();
    await expect(page.locator('#ck-resultaat')).toBeVisible();
    expect(await over()).toBeLessThanOrEqual(1);
    const wide = await page.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > W + 1).map(e => e.tagName + '.' + e.className).slice(0, 5); });
    expect(wide).toEqual([]);
    for (const id of ['#ck-print', '#ck-mail', '#ck-opnieuw']) { const b = await page.locator(id).boundingBox(); expect(b.height).toBeGreaterThanOrEqual(44); expect(b.x + b.width).toBeLessThanOrEqual(391); }
  });
});
