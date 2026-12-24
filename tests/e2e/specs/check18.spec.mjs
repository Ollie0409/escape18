// De 18-check (18-check.html, added 4 Dec 2026): 8 questions give a personal to-do list. Everything stays in the browser.
// Checks: the right items for three profiles, every item has a plain sentence, a when, an official link and a lesson of lessons.json,
// the sources section lists every linked source with the check date, print, mailto with only the page link, no request to another host,
// nothing stored, links from ouders.html and lessen.html and the sitemap, phone width without sideways scroll.
// Added 6 Dec 2026 (je-18-plan, the pupil side of the 18-aanpak for gemeenten): the gemeente-editie (?g=voorne-aan-zee or #g=, a demo
// with local help from the JSON block in the page; an unknown g gives the national version) and "Zet in mijn agenda" (an .ics file made
// in the page: one all-day VEVENT per item with a date after today, a 7-day VALARM, CRLF, lines of at most 75 octets). Still no request
// to another host.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import { PROFILES, openCheck, fillCheck, makeList } from '../lib/check18.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const J = JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8'));
const TITLE = Object.fromEntries(J.lessons.map(l => [l.slug, l.title]));
const OFFICIAL = /^https:\/\/((www\.)?(rijksoverheid|belastingdienst|toeslagen|digid)\.nl|(www\.)?duo\.nl|(ondernemersplein|wetten)\.overheid\.nl|www\.zorginstituutnederland\.nl|(www\.)?wijzeringeldzaken\.nl)\//;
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
  expect(await t('eigen-risico')).toContain('In het jaar dat je 18 wordt, betaal je er maar een deel van.');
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

test('18-check: turning 18 on the first day of a quarter starts mbo studiefinanciering and ends kinderbijslag on that day', async ({ page }) => {
  // DUO: "Wordt u 18 op 1 januari, 1 april, 1 juli of 1 oktober? Dan start uw recht op studiefinanciering op uw verjaardag."
  await makeList(page, { ...PROFILES.december, datum: '2027-04-01' });
  const t = id => page.locator(`li[data-id="${id}"]`).innerText();
  expect(await t('studiefinanciering-mbo')).toContain('1 april 2027, je verjaardag');
  expect(await t('studiefinanciering-mbo')).not.toContain('1 juli 2027');
  expect(await t('ouders-kinderbijslag')).toContain('vanaf de 18e verjaardag, 1 april 2027');
});

// ---------- randen van het kwartaal (24 Dec 2026) ----------
// Birthday -> first day with money from DUO (vo: tegemoetkoming scholieren, mbo: studiefinanciering) and without kinderbijslag. Written out by hand, not computed.
// DUO, uitleg bij het aanvraagformulier tegemoetkoming scholieren: "Dat is dus per 1 januari, 1 april, 1 juli of 1 oktober. Wordt u op een van deze dagen 18? Dan gaat de
// tegemoetkoming meteen in." DUO, mbo: "Wordt u 18 op 1 januari, 1 april, 1 juli of 1 oktober? Dan start uw recht op studiefinanciering op uw verjaardag." AKW art. 7 and 11.
const RANDEN = {
  '2027-01-01': '2027-01-01', '2027-04-01': '2027-04-01', '2027-07-01': '2027-07-01', '2027-10-01': '2027-10-01',
  '2026-12-31': '2027-01-01', '2027-01-02': '2027-04-01', '2027-03-17': '2027-04-01', '2027-03-18': '2027-04-01', '2027-03-31': '2027-04-01',
  '2027-06-30': '2027-07-01', '2027-07-02': '2027-10-01', '2027-12-31': '2028-01-01', '2028-02-29': '2028-04-01',
  '2026-10-01': '2026-10-01', '2026-04-01': '2026-04-01', '2025-07-01': '2025-07-01', '2026-11-15': '2027-01-01'
};
const MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const nl = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MND[m - 1]} ${y}`; };
for (const klok of ['2026-12-24', '2027-01-02']) for (const nu of ['vo', 'mbo']) {
  test(`18-check randen van het kwartaal (${nu}, klok ${klok}): geld van DUO begint op de dag dat de kinderbijslag stopt, op de lijst en in de agenda`, async ({ page }) => {
    expect(Object.keys(RANDEN)).toHaveLength(17);
    await page.clock.setFixedTime(new Date(klok + 'T10:00:00+01:00'));
    await page.goto(SITE() + '18-check.html');
    const geld = nu === 'vo' ? 'tegemoetkoming' : 'studiefinanciering-mbo';
    for (const [datum, start] of Object.entries(RANDEN)) {
      await fillCheck(page, { ...PROFILES.april, nu, daarna: nu === 'vo' ? 'hbo' : 'blijf', datum });
      await page.locator('#ck-maak').click();
      await expect(page.locator('#ck-sum'), datum).toContainText(nl(datum));
      const al18 = datum <= klok, opDag = datum === start;
      const t = await page.locator(`li[data-id="${geld}"]`).innerText(), k = await page.locator('li[data-id="ouders-kinderbijslag"]').innerText();
      if (nu === 'vo' && al18) expect(t, datum).toContain('Nu. Ben je al 18');
      else {
        expect(t, datum).toContain('Je krijgt geld vanaf ' + nl(start) + (opDag ? ', je verjaardag.' : nu === 'vo' ? ', het kwartaal na je 18e verjaardag.' : '.'));
        if (opDag) expect(t, datum).not.toMatch(/kwartaal na/);
        expect(t.includes('DUO: uitleg bij het formulier') || t.includes('DUO: wanneer gaat het in?'), datum + ' links to the source of the rule').toBe(opDag);
      }
      expect(k, datum).toContain((opDag ? 'vanaf de 18e verjaardag, ' : 'vanaf het kwartaal na de 18e verjaardag, dus vanaf ') + nl(start) + '.');
      expect(k.includes('Algemene Kinderbijslagwet, artikel 11'), datum).toBe(opDag);
      // agenda: the same date for both items, and only a date after today (vo: nothing for someone who is already 18)
      const ics = (await downloadIcs(page)).replace(/\r\n[ \t]/g, '');
      const dag = id => { const ev = ics.split('BEGIN:VEVENT').find(e => new RegExp(`UID:${id}-\\d{8}@`).test(e)); return ev && ev.match(/DTSTART;VALUE=DATE:(\d{8})/)[1]; };
      const want = start > klok ? start.replace(/-/g, '') : undefined;
      expect(dag('ouders-kinderbijslag'), datum).toBe(want);
      expect(dag(geld), datum).toBe(nu === 'vo' && al18 ? undefined : want);
    }
  });
}

test('18-check: the wage percentages stay true after 1 January 2027, on the list and in the sources', async ({ page }) => {
  for (const klok of ['2026-12-24', '2027-01-02']) {
    await page.clock.setFixedTime(new Date(klok + 'T10:00:00+01:00'));
    await page.goto(SITE() + '18-check.html');
    await fillCheck(page, PROFILES.april);
    await page.locator('#ck-maak').click();
    const bron = await page.locator('#ck-bronnenlijst li', { hasText: 'Hoger minimumjeugdloon vanaf 2027' }).innerText();
    expect(bron, klok).toContain('Op 18 jaar 50% tot en met 31 december 2026 en 62,5% vanaf 1 januari 2027.');
    expect(bron, klok).toContain('Op 17 jaar 39,5% tot en met 31 december 2026 en 50% vanaf 1 januari 2027.');
    expect(bron, klok).not.toMatch(/\bnu\b/);
    expect(await page.locator('li[data-id="minimumloon"]').innerText(), klok).toContain(klok < '2027-01-01' ? 'krijg je nu 50%' : 'krijg je minstens 62,5%');
  }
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
  await expect(page.locator('#ck-ics')).toBeHidden();
  await expect(page.locator('.ck-print-head')).toBeVisible();
  await expect(page.locator('.ck-print-head')).not.toContainText('Editie');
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
  expect(html).not.toMatch(/(src|href)="https?:\/\/(?!ollie0409\.github\.io|www\.(digid|toeslagen|belastingdienst|rijksoverheid)\.nl|duo\.nl|www\.duo\.nl|ondernemersplein\.overheid\.nl|wetten\.overheid\.nl|www\.zorginstituutnederland\.nl|www\.wijzeringeldzaken\.nl)/);
  expect(html).toContain("connect-src 'none'");
  expect(html).toContain("form-action 'none'");
  const theme = await page.locator('#themebtn').count();
  if (theme) { await page.locator('#themebtn').click(); expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['e18-theme']); }
});

test('18-check: sources section lists every linked source with the check date', async ({ page }) => {
  await makeList(page, PROFILES.april);
  const src = await page.$$eval('#ck-bronnenlijst li', ls => ls.map(l => ({ href: l.querySelector('a').href, text: l.innerText })));
  expect(src.length).toBeGreaterThanOrEqual(15);
  for (const s of src) { expect(s.href).toMatch(OFFICIAL); expect(s.text).toContain('Gecontroleerd op 24 december 2026'); }
  const listed = new Set(src.map(s => s.href));
  const linked = new Set();
  // also birthdays on the first day of a quarter: those items link to the DUO page, the DUO form and the law with that rule
  for (const p of [...Object.values(PROFILES), { ...PROFILES.april, datum: '2027-07-01' }, { ...PROFILES.december, datum: '2027-07-01' }]) {
    await makeList(page, p);
    for (const h of await page.$$eval('#ck-resultaat .ck-src a', as => as.map(a => a.href))) linked.add(h);
  }
  const homepages = ['https://www.digid.nl/', 'https://www.toeslagen.nl/', 'https://www.belastingdienst.nl/'];
  for (const h of linked) if (!homepages.includes(h)) expect(listed.has(h), h + ' is in the sources').toBe(true);
  for (const h of homepages) expect(await page.locator(`#bronnen a[href="${h}"]`).count()).toBeGreaterThan(0);
  await expect(page.locator('#bronnen')).toContainText('24 december 2026');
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
    for (const id of ['#ck-print', '#ck-ics', '#ck-mail', '#ck-opnieuw']) { const b = await page.locator(id).boundingBox(); expect(b.height).toBeGreaterThanOrEqual(44); expect(b.x + b.width).toBeLessThanOrEqual(391); }
  });
  test('gemeente-editie: no sideways scroll with the edition line and the help block', async ({ page }) => {
    await openCheck(page, '?g=voorne-aan-zee');
    const over = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await expect(page.locator('#ck-editie')).toBeVisible();
    expect(await over()).toBeLessThanOrEqual(1);
    await fillCheck(page, PROFILES.april);
    await page.locator('#ck-maak').tap();
    await expect(page.locator('#ck-hulp')).toBeVisible();
    expect(await over()).toBeLessThanOrEqual(1);
    const wide = await page.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > W + 1).map(e => e.tagName + '.' + e.className).slice(0, 5); });
    expect(wide).toEqual([]);
  });
});

// ---------- gemeente-editie (6 Dec 2026) ----------
const DEMO = 'Voorbeeld van een gemeente-editie. Niet gemaakt in opdracht van de gemeente Voorne aan Zee.';
const GEMEENTEN = () => JSON.parse(fs.readFileSync(path.join(REPO, '18-check.html'), 'utf8').match(/<script type="application\/json" id="ck-gemeenten">([\s\S]*?)<\/script>/)[1]);
const listIds = page => page.$$eval('#ck-resultaat li.ck-item', ls => ls.map(l => l.getAttribute('data-id')));
const mailBody = async page => { const h = await page.locator('#ck-mail').getAttribute('href'); const q = new URLSearchParams(h.slice('mailto:?'.length)); expect([...q.keys()].sort()).toEqual(['body', 'subject']); return q.get('body'); };

for (const q of ['?g=voorne-aan-zee', '#g=voorne-aan-zee']) {
  test(`18-check gemeente-editie (${q}): edition line, help block with the five organisations and the demo sentence, also in print`, async ({ page }) => {
    await openCheck(page, q);
    await expect(page.locator('#ck-editie')).toBeVisible();
    await expect(page.locator('#ck-editie b')).toHaveText('Editie Voorne aan Zee');
    await expect(page.locator('#ck-editie')).toContainText(DEMO);
    await fillCheck(page, PROFILES.april);
    await page.locator('#ck-maak').click();
    await expect(page.locator('#ck-hulp')).toBeVisible();
    await expect(page.locator('#ck-hulp h3')).toHaveText('Hulp in Voorne aan Zee');
    await expect(page.locator('#ck-hulp')).toContainText(DEMO);
    await expect(page.locator('#ck-hulp')).toContainText('Gecontroleerd op 6 december 2026.');
    // every organisation with who, what, how, a tel: link, e-mail (where there is one) and the website, exactly as in the data block
    const G = GEMEENTEN()['voorne-aan-zee'];
    expect(G.naam).toBe('Voorne aan Zee');
    expect(G.demo).toBe(true);
    expect(G.hulp.map(h => h.id)).toEqual(['sociaal-gebiedsteam', 'preventieteam', 'ido', 'ik-word-18', 'jongerenwerk']);
    const got = await page.$$eval('#ck-hulp li', ls => ls.map(l => ({
      id: l.getAttribute('data-id'), who: l.querySelector('h4').textContent, text: l.innerText,
      tel: [...l.querySelectorAll('a[href^="tel:"]')].map(a => [a.getAttribute('href'), a.textContent]),
      mail: [...l.querySelectorAll('a[href^="mailto:"]')].map(a => [a.getAttribute('href'), a.textContent]),
      web: [...l.querySelectorAll('a[href^="http"]')].map(a => a.getAttribute('href'))
    })));
    expect(got.map(h => h.id)).toEqual(G.hulp.map(h => h.id));
    G.hulp.forEach((h, i) => {
      const r = got[i];
      expect(r.who, h.id).toBe(h.who);
      expect(r.text, h.id).toContain(h.what);
      expect(r.text, h.id).toContain('Hoe: ' + h.how);
      expect(r.tel, h.id).toEqual([['tel:' + h.phone.replace(/[^0-9+]/g, ''), h.phone]]);
      expect(r.mail, h.id).toEqual(h.email ? [['mailto:' + h.email, h.email]] : []);
      expect(r.web, h.id).toEqual([h.url]);
    });
    expect(got.map(h => h.tel[0][0])).toEqual(['tel:140181', 'tel:140181', 'tel:0880067500', 'tel:140181', 'tel:0181316688']);
    // the national list itself is the same with or without the edition
    const p = PROFILES.april;
    expect(await listIds(page)).toEqual([...p.groups[1], ...p.groups[2], ...p.groups[3], ...p.parents]);
    // the shared link keeps the edition and nothing else
    expect(await mailBody(page)).toMatch(/https:\/\/ollie0409\.github\.io\/escape18\/18-check\.html\?g=voorne-aan-zee$/);
    const body = await page.locator('main').innerText();
    expect(body).not.toMatch(/[–—]/);
    // print: the edition line in the print head (once), the help block with all five organisations and the demo sentence
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#ck-print-editie')).toBeVisible();
    await expect(page.locator('#ck-print-editie')).toHaveText('Editie Voorne aan Zee. ' + DEMO);
    await expect(page.locator('#ck-editie')).toBeHidden();
    await expect(page.locator('#ck-hulp')).toBeVisible();
    await expect(page.locator('#ck-hulp .ck-hulp-note').first()).toHaveText(DEMO);
    await expect(page.locator('#ck-hulp li')).toHaveCount(5);
    for (const li of await page.locator('#ck-hulp li').all()) { await expect(li).toBeVisible(); await expect(li.locator('a[href^="tel:"]')).toBeVisible(); }
    await expect(page.locator('#ck-ics')).toBeHidden();
    const pdf = await page.pdf({ format: 'A4' });
    expect(pdf.length).toBeGreaterThan(5000);
  });
}

test('18-check: an unknown or odd g gives the national version (no edition line, no help block, plain share link)', async ({ page }) => {
  for (const q of ['?g=rotterdam', '?g=constructor', '?g=__proto__', '?g=', '?g=Voorne-aan-Zee', '#g=toString']) {
    await makeList(page, PROFILES.april, q);
    await expect(page.locator('#ck-editie'), q).toBeHidden();
    await expect(page.locator('#ck-hulp'), q).toBeHidden();
    expect(await page.locator('#ck-hulp').innerHTML(), q).toBe('');
    expect(await page.locator('#ck-print-editie').getAttribute('hidden'), q).not.toBeNull();
    expect(await page.locator('main').innerText(), q).not.toContain('Voorne');
    expect(await mailBody(page), q).toMatch(/https:\/\/ollie0409\.github\.io\/escape18\/18-check\.html$/);
    expect(await listIds(page), q).toEqual([...PROFILES.april.groups[1], ...PROFILES.april.groups[2], ...PROFILES.april.groups[3], ...PROFILES.april.parents]);
  }
});

// ---------- agenda (.ics, 6 Dec 2026) ----------
const unesc = s => s.replace(/\\([\;,nN])/g, (m, c) => (c === 'n' || c === 'N' ? '\n' : c));
async function downloadIcs(page) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#ck-ics').click()]);
  expect(dl.suggestedFilename()).toBe('mijn-18-check.ics');
  return fs.readFileSync(await dl.path(), 'utf8');
}
function checkFrame(raw) {
  // CRLF only, every physical line at most 75 octets, folding never splits a character
  expect(raw.endsWith('\r\n')).toBe(true);
  expect(raw.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  expect(raw).not.toContain('�');
  const phys = raw.slice(0, -2).split('\r\n');
  for (const l of phys) expect(Buffer.byteLength(l, 'utf8'), l).toBeLessThanOrEqual(75);
  const lines = raw.replace(/\r\n[ \t]/g, '').slice(0, -2).split('\r\n');
  expect(lines[0]).toBe('BEGIN:VCALENDAR');
  expect(lines[lines.length - 1]).toBe('END:VCALENDAR');
  expect(lines).toContain('VERSION:2.0');
  expect(lines.filter(l => l.startsWith('PRODID:'))).toHaveLength(1);
  // BEGIN/END pairs nest as VCALENDAR > VEVENT > VALARM; every other line is NAME[;PARAM=VALUE]:value
  const stack = [], parent = { VCALENDAR: undefined, VEVENT: 'VCALENDAR', VALARM: 'VEVENT' };
  for (const l of lines) {
    if (l.startsWith('BEGIN:')) { const c = l.slice(6); expect(Object.keys(parent), l).toContain(c); expect(stack[stack.length - 1], l).toBe(parent[c]); stack.push(c); }
    else if (l.startsWith('END:')) expect(stack.pop(), l).toBe(l.slice(4));
    else expect(l).toMatch(/^[A-Z][A-Z-]*(;[A-Z-]+=[^:;]+)*:./);
  }
  expect(stack).toEqual([]);
  const events = [];
  lines.forEach((l, i) => { if (l === 'BEGIN:VEVENT') events.push(lines.slice(i, lines.indexOf('END:VEVENT', i) + 1)); });
  return { phys, lines, events };
}

for (const [name, p] of Object.entries(PROFILES)) {
  test(`18-check agenda (${name}): one all-day VEVENT per item with a date after today, 7-day alarm, none for items without a date`, async ({ page }) => {
    await makeList(page, p);
    const raw = await downloadIcs(page);
    const { phys, events } = checkFrame(raw);
    if (name === 'april') expect(phys.some(l => l.startsWith(' ')), 'long lines are folded').toBe(true);
    const onScreen = await page.$$eval('#ck-resultaat li.ck-item', ls => ls.map(l => ({ id: l.getAttribute('data-id'), title: l.querySelector('h4').textContent, text: l.querySelector('.ck-do').textContent, when: l.querySelector('.ck-when').textContent })));
    expect(events).toHaveLength(Object.keys(p.agenda).length);
    const got = {}, uids = new Set();
    for (const ev of events) {
      const prop = k => { const l = ev.find(x => x.startsWith(k)); return l === undefined ? undefined : l.slice(k.length); };
      const uid = prop('UID:');
      expect(uid).toMatch(/^[a-z-]+-\d{8}@escape18-18-check$/);
      uids.add(uid);
      const id = uid.replace(/-\d{8}@escape18-18-check$/, '');
      const item = onScreen.find(i => i.id === id);
      expect(item, id + ' is on the list').toBeTruthy();
      const start = prop('DTSTART;VALUE=DATE:'), end = prop('DTEND;VALUE=DATE:');
      got[id] = start;
      expect(start > '20261204', id + ' is after today').toBe(true);
      const next = new Date(Date.UTC(+start.slice(0, 4), +start.slice(4, 6) - 1, +start.slice(6) + 1)).toISOString().slice(0, 10).replace(/-/g, '');
      expect(end, id + ' is one whole day').toBe(next);
      expect(prop('DTSTAMP:')).toMatch(/^\d{8}T\d{6}Z$/);
      expect(unesc(prop('SUMMARY:'))).toContain(item.title);
      expect(unesc(prop('DESCRIPTION:'))).toContain(item.text);
      expect(unesc(prop('DESCRIPTION:'))).toContain(item.when.replace(/^Wanneer: /, ''));
      const a = ev.indexOf('BEGIN:VALARM'), b = ev.indexOf('END:VALARM');
      expect(a, id + ' has an alarm').toBeGreaterThan(0);
      expect(ev.slice(a, b)).toEqual(expect.arrayContaining(['ACTION:DISPLAY', 'TRIGGER:-P7D']));
    }
    expect(uids.size, 'one UID per item').toBe(events.length);
    expect(got).toEqual(p.agenda);
    for (const it of onScreen) if (!(it.id in p.agenda)) expect(got[it.id], it.id + ' has no date, so no event').toBeUndefined();
    await expect(page.locator('#ck-ics-status')).toHaveText(`In het bestand mijn-18-check.ics staan ${events.length} afspraken. Open het bestand om ze in je agenda te zetten.`);
    if (name === 'april') expect(unesc(raw.replace(/\r\n[ \t]/g, ''))).toContain('€ 385 in 2026 en € 400 vanaf 2027');
  });
}

test('18-check agenda: with no date after today there is no file, only a short message', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-06-01T10:00:00+02:00'));
  await page.goto(SITE() + '18-check.html');
  await fillCheck(page, { ...PROFILES.al18, datum: '2027-01-15', bijbaan: 'nee' });
  await page.locator('#ck-maak').click();
  await expect(page.locator('#ck-resultaat')).toBeVisible();
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.locator('#ck-ics').click();
  await expect(page.locator('#ck-ics-status')).toContainText('Er is dus niets om in je agenda te zetten.');
  await page.waitForTimeout(500);
  expect(downloads).toBe(0);
});

test('18-check gemeente-editie and agenda: still no request to another host, nothing stored, no network code in the page', async ({ page, context, mock }) => {
  const urls = [];
  context.on('request', r => urls.push(r.url()));
  await makeList(page, PROFILES.april, '?g=voorne-aan-zee');
  await expect(page.locator('#ck-hulp')).toBeVisible();
  await downloadIcs(page);
  await page.locator('#ck-print').evaluate(b => { window.print = () => {}; b.click(); });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ format: 'A4' });
  const port = new URL(SITE()).port;
  const hosts = new Set(urls.filter(u => !/^(blob|data):/.test(u)).map(u => new URL(u).host));
  expect([...hosts]).toEqual(['127.0.0.1:' + port]);
  // the only other URL is the agenda file, made inside the page itself
  expect(urls.filter(u => /^(blob|data):/.test(u)).filter(u => !u.startsWith('blob:http://127.0.0.1:' + port + '/'))).toEqual([]);
  expect(mock.posts()).toHaveLength(0);
  const st = await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage), cookie: document.cookie }));
  expect(st.local.filter(k => k !== 'e18-theme')).toEqual([]);
  expect(st.session).toEqual([]);
  expect(st.cookie).toBe('');
  const html = fs.readFileSync(path.join(REPO, '18-check.html'), 'utf8');
  expect(html).not.toMatch(/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|importScripts)\b|import\(/);
  expect(html).not.toMatch(/<script[^>]+src=/i);
  expect(html).toContain("connect-src 'none'");
  // the gemeente-editie is reached by link only: not in the sitemap, and only the gemeente versions of the lessons (under g/) may link to it
  expect(fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8')).not.toMatch(/[?&#]g=/);
  const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'tests') continue; const f = path.join(d, e.name); if (e.isDirectory()) walk(f, out); else if (/\.(html|xml|json)$/.test(e.name)) out.push(f); } return out; };
  const linking = walk(REPO).map(f => path.relative(REPO, f).split(path.sep).join('/'))
    .filter(f => f !== '18-check.html' && !f.startsWith('g/') && /18-check\.html[?#]g=/.test(fs.readFileSync(path.join(REPO, f), 'utf8')));
  expect(linking).toEqual([]);
});

test('18-check: one line under the result says it is information, not advice, with a free helpline (legal audit 4 Dec, item 9)', async () => {
  const html = fs.readFileSync(path.join(REPO, '18-check.html'), 'utf8');
  const m = html.match(/<p class="muted small" id="ck-advies">([^<]*)<\/p>/);
  expect(m, 'the advice line exists inside the result block').toBeTruthy();
  expect(html.indexOf('id="ck-advies"')).toBeGreaterThan(html.indexOf('id="ck-resultaat"'));
  expect(m[1]).toContain('geen persoonlijk advies');
  expect(m[1]).toContain('0800-8115');
});
