// Gereedschap (18 Dec 2026): tools for pupils (Nep of echt?, loonstrook, budget, begrippen) and for teachers (tweetallen, QR-code, goud-teller).
// Behaviour per tool, privacy (nothing stored but the theme, nothing sent), links, dates that need a re-check, 360 px phones,
// and axe with zero violations in light and dark. Every test also fails on a JS error or a CSP violation (fixtures).
import { test, expect, SITE, decodeQr } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const LIVE = 'https://ollie0409.github.io/escape18/';
const PAGES = ['index.html', 'nep-of-echt.html', 'loonstrook.html', 'budget.html', 'begrippen.html', 'tweetallen.html', 'qr.html', 'goud-teller.html'];
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const G = f => SITE() + 'gereedschap/' + f;

test('gereedschap: pages exist, keep the site shell, a CSP without inline styles, no dashes, in the sitemap and linked', () => {
  const sm = read('sitemap.xml');
  for (const f of PAGES) {
    const h = read('gereedschap/' + f);
    expect(h, f).toMatch(/<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'[^"]*; style-src 'self'; /);
    expect(h, f).not.toMatch(/ style="/); // style-src without 'unsafe-inline': a style attribute would be blocked
    expect(h, f).not.toMatch(/[\u2013\u2014]/);
    expect(h, f).toContain('<nav aria-label="Over Escape 18"><h2>Over</h2><ul>');
    expect(h, f).toMatch(/<a href="\.\/" aria-current="(page|true)">Gereedschap<\/a>/);
    expect(sm, f).toContain('<loc>' + LIVE + 'gereedschap/' + (f === 'index.html' ? '' : f) + '</loc>');
    for (const s of [...h.matchAll(/<script src="([^"]+)"/g)].map(m => m[1])) expect(s, f + ' loads only own scripts').not.toMatch(/^(https?:)?\/\//);
  }
  for (const f of fs.readdirSync(path.join(REPO, 'gereedschap')).filter(x => /\.(js|css)$/.test(x))) {
    const t = read('gereedschap/' + f);
    expect(t, f).not.toMatch(/[\u2013\u2014]/);
    expect(t, f).not.toMatch(/https?:\/\/(?!ollie0409\.github\.io|www\.|cjib\.nl)/); // only source links, no other hosts
    expect(t, f).not.toMatch(/document\.cookie|sessionStorage|indexedDB/);
    if (f !== 'site.js') expect(t, f + ' stores nothing').not.toMatch(/localStorage/);
  }
  expect(read('index.html')).toContain('<li><a href="docenten/">Voor docenten</a></li><li><a href="gereedschap/">Gereedschap</a></li>');
  expect(read('index.html')).toContain('<li><a href="gereedschap/">Gereedschap<small>');
  const doc = read('docenten/index.html');
  expect(doc).toContain('<a href="../gereedschap/#klas">Klasgereedschap: tweetallen, QR-code, goud-teller</a>');
  expect(doc).toContain('<a href="../gereedschap/qr.html">QR-code voor een les</a>');
  expect(fs.existsSync(path.join(REPO, 'docs/gereedschap-bronnen.md'))).toBe(true);
});

test('gereedschap: dated facts are still within their check date (minimumloon from 1 Jan 2027, eigen risico 2026 and 2027)', () => {
  const now = new Date();
  // Re-check the table at https://www.rijksoverheid.nl/onderwerpen/minimumloon/bedragen-minimumloon and update loonstrook.html,
  // docs/gereedschap-bronnen.md and this date.
  expect(now < new Date('2027-07-01T00:00:00+02:00'), 'minimumloon in gereedschap/loonstrook.html: check the amounts again').toBe(true);
  expect(now < new Date('2028-01-01T00:00:00+01:00'), 'eigen risico in gereedschap/begrippen.html: check the amounts again').toBe(true);
  const h = read('gereedschap/loonstrook.html');
  for (const [age, amt] of [['21 jaar en ouder', '15,29'], ['20 jaar', '13,38'], ['19 jaar', '11,47'], ['18 jaar (Sam)', '9,56'], ['17 jaar', '7,65'], ['16 jaar', '6,12'], ['15 jaar', '4,59']]) expect(h).toContain(`<td>${age}</td><td class="r">€ ${amt}</td>`);
  expect(h).toContain('Geldig van 1 januari 2027');
});

test('nep of echt: twelve messages, feedback with a source after each choice, a score at the end', async ({ page }) => {
  await page.goto(G('nep-of-echt.html'));
  let fakes = 0;
  for (let i = 1; i <= 12; i++) {
    await expect(page.locator('#ne-pos')).toHaveText(`Bericht ${i} van 12`);
    await expect(page.locator('.ne-stage .msg')).toBeVisible();
    await expect(page.locator('#ne-fb')).toBeHidden();
    await page.getByRole('button', { name: 'Nep', exact: true }).click();
    const h = page.locator('#ne-fb-h');
    await expect(h).toBeFocused();
    const t = await h.innerText();
    if (/^Goed gezien/.test(t)) fakes++;
    expect(t).toMatch(/Dit bericht is (nep|echt)\.$/);
    expect(await page.locator('#ne-fb .ne-why li').count()).toBeGreaterThan(0);
    for (const href of await page.locator('#ne-fb a').evaluateAll(as => as.map(a => a.href))) expect(href).toMatch(/^https:\/\/(www\.)?(cjib|digid|belastingdienst|fraudehelpdesk|veiligbankieren|dnb|om|nvb|rijksoverheid)\.nl\//);
    await expect(page.locator('.ne-stage.is-revealed .ne-stamp')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Echt', exact: true })).toBeDisabled();
    await page.locator('#ne-next').click();
  }
  expect(fakes).toBe(8); // 8 fake, 4 real
  await expect(page.locator('#ne-end-h')).toBeFocused();
  await expect(page.locator('.ne-score')).toHaveText('8 van 12 goed');
  await page.locator('#ne-again').click();
  await expect(page.locator('#ne-pos')).toHaveText('Bericht 1 van 12');
});

test('nep of echt: playable with the keyboard only', async ({ page }) => {
  await page.goto(G('nep-of-echt.html'));
  let found = false;
  for (let i = 0; i < 60 && !found; i++) { await page.keyboard.press('Tab'); found = await page.evaluate(() => document.activeElement && document.activeElement.textContent === 'Echt'); }
  expect(found).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.locator('#ne-fb-h')).toBeFocused();
  await expect(page.locator('#ne-fb-h')).toHaveText('Niet goed. Dit bericht is nep.');
  for (let i = 0; i < 20; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement && document.activeElement.id === 'ne-next')) break; }
  await page.keyboard.press('Enter');
  await expect(page.locator('#ne-pos')).toHaveText('Bericht 2 van 12');
});

test('loonstrook: every row explains itself with a source; the sums on the example add up', async ({ page }) => {
  await page.goto(G('loonstrook.html'));
  const rows = page.locator('[data-row]');
  expect(await rows.count()).toBe(12);
  await expect(page.locator('[data-ls-nav]')).toBeHidden();
  await page.locator('[data-row="bruto"]').click();
  await expect(page.locator('[data-row="bruto"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#ls-h')).toHaveText('Brutoloon');
  await expect(page.locator('.ls-calc')).toContainText('40 uur × € 10,20');
  await page.locator('[data-row="netto"]').click();
  await expect(page.locator('.ls-calc')).toContainText('€ 395,76');
  expect(408.00 - 12.24 - 0).toBeCloseTo(395.76, 2);
  expect(408 * 0.08).toBeCloseTo(32.64, 2);
  expect(40 * 10.20).toBeCloseTo(408, 2);
  await page.locator('[data-row="namen"]').click();
  for (let i = 1; i < 12; i++) {
    await page.locator('[data-step="1"]').click();
    if (!(await page.locator('#ls-panel').innerText()).includes('Nettoloon')) await expect(page.locator('#ls-panel .g-src a').first()).toHaveAttribute('href', /^https:\/\/www\.(rijksoverheid|belastingdienst)\.nl\//);
  }
  await expect(page.locator('[data-step="1"]')).toBeDisabled();
  await expect(page.locator('#ls-panel')).toContainText('Regel 12 van 12');
});

test('budget: own amounts per month, week and year; leftover, shortfall, own rows; nothing kept', async ({ page }) => {
  await page.goto(G('budget.html'));
  await expect(page.locator('[data-left]')).toHaveText('€ 0,00');
  for (const i of await page.locator('form input[inputmode]').all()) expect(await i.inputValue()).toBe(''); // no amounts given as fact
  await page.locator('#in-0').fill('900');
  await page.locator('#vast-0').fill('450');
  await page.locator('#dag-0').fill('50');
  await page.locator('#dag-0-p').selectOption('w'); // 50 a week = 216,67 a month
  await page.locator('#vast-4').fill('120');
  await page.locator('#vast-4-p').selectOption('j'); // 120 a year = 10 a month
  await expect(page.locator('[data-left]')).toHaveText('€ 223,33');
  await expect(page.locator('[data-state]')).toContainText('Per jaar is dat € 2.680,00');
  await expect(page.locator('.bd-track')).toHaveCount(2);
  await expect(page.locator('[data-legend]')).toContainText('Over € 223,33');
  await expect(page.locator('[data-top] li').first()).toContainText('Huur');
  await page.locator('#in-0').fill('1.200,50');
  await expect(page.locator('[data-left]')).toHaveText('€ 523,83');
  await page.locator('[data-add="dag"]').click();
  await expect(page.locator('.bd-row.own .bd-name')).toBeFocused();
  await page.locator('.bd-row.own .bd-name').fill('Sportschool');
  await page.locator('.bd-row.own input[inputmode]').fill('700');
  await expect(page.locator('#bd-h')).toHaveText('Tekort per maand');
  await expect(page.locator('[data-left]')).toHaveText('€ -176,17');
  await expect(page.locator('[data-legend]')).toContainText('Tekort € 176,17');
  await expect(page.locator('[data-top] li').first()).toContainText('Sportschool');
  await page.locator('.bd-del').click();
  await expect(page.locator('.bd-row.own')).toHaveCount(0);
  await page.locator('[data-clear]').click();
  await expect(page.locator('[data-left]')).toHaveText('€ 0,00');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  expect(await page.context().cookies()).toEqual([]);
});

test('tweetallen: every pupil once, one group of three when the count is odd; names stay on the page', async ({ page }) => {
  await page.goto(G('tweetallen.html'));
  await page.locator('#tw-n').fill('7');
  await page.locator('[data-make]').click();
  const groups = page.locator('.kb-pair');
  await expect(groups).toHaveCount(3);
  await expect(page.locator('.kb-pair.three')).toHaveCount(1);
  await expect(page.locator('.kb-pair.three .h')).toHaveText('Drietal 3');
  const nums = (await page.locator('.kb-pair .m').allInnerTexts()).join(' ').match(/\d+/g).map(Number).sort((a, b) => a - b);
  expect(nums).toEqual([1, 2, 3, 4, 5, 6, 7]);
  await expect(page.locator('[data-count]')).toHaveText('7 leerlingen: 3 groepjes (waarvan 1 drietal).');
  await expect(page.locator('[data-goud-link]')).toHaveAttribute('href', 'goud-teller.html?tweetallen=3');
  await page.locator('#tw-n').fill('24');
  await page.locator('[data-make]').click();
  await expect(groups).toHaveCount(12);
  await expect(page.locator('.kb-pair.three')).toHaveCount(0);
  await page.locator('[data-names-box] summary').click();
  await page.locator('#tw-names').fill('Ada\nBo\nCem\nDewi');
  await page.locator('[data-make]').click();
  await expect(groups).toHaveCount(2);
  const all = (await page.locator('.kb-pair .m').allInnerTexts()).join(' ');
  for (const n of ['Ada', 'Bo', 'Cem', 'Dewi']) expect(all).toContain(n);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('Ada');
  expect(await page.context().cookies()).toEqual([]);
  await page.locator('[data-clear-names]').click();
  await expect(page.locator('#tw-names')).toHaveValue('');
});

test('qr: lists every live lesson from lessons.json; the code scans to the lesson link only (no class code)', async ({ page }) => {
  const live = JSON.parse(read('lessons.json')).lessons.filter(l => l.status === 'live');
  await page.goto(G('qr.html?les=route-18'));
  await expect(page.locator('#qr-les option')).toHaveCount(live.length);
  await expect(page.locator('#qr-les')).toHaveValue('route-18');
  await expect(page.locator('[data-link]')).toHaveText('ollie0409.github.io/escape18/route-18/');
  await expect(page.locator('[data-title]')).toHaveText('Route 18');
  expect(await decodeQr(page.locator('[data-code] svg'))).toBe(LIVE + 'route-18/');
  await page.locator('#qr-les').selectOption('verzekerd');
  await expect(page.locator('[data-link]')).toHaveText('ollie0409.github.io/escape18/verzekerd/');
  expect(await decodeQr(page.locator('[data-code] svg'))).toBe(LIVE + 'verzekerd/');
  await expect(page).toHaveURL(/qr\.html\?les=verzekerd$/);
});

test('goud-teller: per tweetal goud, zilver or brons; totals follow; tap again to undo', async ({ page }) => {
  await page.goto(G('goud-teller.html?tweetallen=5'));
  await expect(page.locator('#gt-n')).toHaveValue('5');
  await expect(page.locator('.gt-team')).toHaveCount(5);
  const pick = (k, r) => page.locator(`.gt-team[data-k="${k}"] [data-r="${r}"]`).click();
  await pick(0, 'goud'); await pick(1, 'zilver'); await pick(2, 'goud'); await pick(3, 'brons');
  await expect(page.locator('[data-tot="goud"]')).toHaveText('2');
  await expect(page.locator('[data-tot="zilver"]')).toHaveText('1');
  await expect(page.locator('[data-tot="brons"]')).toHaveText('1');
  await expect(page.locator('[data-tot="open"]')).toHaveText('1');
  await expect(page.locator('.gt-team[data-k="0"] [data-r="goud"]')).toHaveAttribute('aria-pressed', 'true');
  await pick(0, 'goud');
  await expect(page.locator('[data-tot="goud"]')).toHaveText('1');
  await pick(1, 'goud');
  await expect(page.locator('[data-tot="zilver"]')).toHaveText('0');
  await expect(page.locator('[data-live]')).toContainText('Tweetal 2: goud');
  await page.locator('#gt-n').fill('8'); await page.locator('#gt-n').dispatchEvent('change');
  await expect(page.locator('.gt-team')).toHaveCount(8);
  await expect(page.locator('[data-tot="goud"]')).toHaveText('2'); // kept
  await page.locator('[data-reset]').click();
  await expect(page.locator('[data-tot="open"]')).toHaveText('8');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

test('begrippen: nine terms with a source each; the search filters', async ({ page }) => {
  await page.goto(G('begrippen.html'));
  const items = page.locator('[data-term]');
  await expect(items).toHaveCount(9);
  for (const it of await items.all()) await expect(it.locator('.g-src a').first()).toHaveAttribute('href', /^https:\/\/www\.(rijksoverheid|belastingdienst|om|digid)\.nl\//);
  await page.locator('#bg-q').fill('deurwaarder');
  await expect(page.locator('[data-term]:visible')).toHaveCount(1);
  await expect(page.locator('#bg-count')).toHaveText('1 begrip gevonden');
  await page.locator('#bg-q').fill('xyz');
  await expect(page.locator('[data-bg-none]')).toBeVisible();
  await page.locator('#bg-q').fill('');
  await expect(page.locator('#bg-count')).toHaveText('9 begrippen');
});

test('gereedschap: every page fits a 360 px phone and the overview links to every tool', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  for (const f of PAGES) {
    await page.goto(G(f));
    await page.waitForLoadState('networkidle');
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, f).toBeLessThanOrEqual(0);
  }
  await page.goto(G('index.html'));
  const hrefs = await page.locator('.g-card h3 a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  expect(hrefs.sort()).toEqual(PAGES.filter(f => f !== 'index.html').sort());
  await ctx.close();
});

// axe: zero violations (any impact) per page, in light and dark, also in the states after use.
test.describe('gereedschap axe', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected; the CSP is checked in the tests above
  const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  const prep = {
    'nep-of-echt.html': async p => { await p.getByRole('button', { name: 'Nep', exact: true }).click(); await expect(p.locator('#ne-fb')).toBeVisible(); },
    'loonstrook.html': async p => { await p.locator('[data-row="netto"]').click(); },
    'budget.html': async p => { await p.locator('#in-0').fill('500'); await p.locator('#vast-0').fill('450'); await p.locator('#dag-0').fill('120'); await p.locator('[data-add="vast"]').click(); },
    'tweetallen.html': async p => { await p.locator('#tw-n').fill('9'); await p.locator('[data-make]').click(); await p.locator('[data-names-box] summary').click(); },
    'qr.html': async p => { await expect(p.locator('[data-code] svg')).toBeVisible(); },
    'goud-teller.html': async p => { await p.locator('.gt-team[data-k="0"] [data-r="goud"]').click(); await p.locator('.gt-team[data-k="1"] [data-r="zilver"]').click(); await p.locator('.gt-team[data-k="2"] [data-r="brons"]').click(); },
    'begrippen.html': async p => { await p.locator('#bg-q').fill('toe'); }
  };
  for (const f of PAGES) for (const scheme of ['light', 'dark']) {
    test(`axe ${scheme}: gereedschap/${f}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(G(f));
      if (prep[f]) await prep[f](page);
      await page.addScriptTag({ content: AXE });
      const r = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
        .violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 4).map(n => n.target.join(' ')) })));
      expect(r, JSON.stringify(r, null, 1)).toEqual([]);
    });
  }
});
