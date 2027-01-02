// De bron (23 Dec 2026, open since January 2027): page bron/, built by tools/bron/bouw.py. Values switch by date on their own, a fact that was not re-read in time never
// shows as current, every fact has its own link and copy button, works offline and without JavaScript, no cookies or storage, axe in light and dark.
// The facts themselves (literal official sentence, official host, amount in the quote) are tested in tests/bron/ (Python).
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const U = () => SITE() + 'bron/', lees = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const RIJEN = JSON.parse(lees('bron/de-bron.json')).feiten, IDS = [...new Set(RIJEN.map(r => r.id))];
const LANG = 'Dit moeten we opnieuw nakijken', kaal = s => s.replace(/\s+/g, ' ').trim();
const past = page => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const open = async (page, klok, hash = '') => { await page.clock.setFixedTime(klok); await page.goto(U() + hash); };
// What the data says for a day: the value in force and still trusted, otherwise the honest line.
const verwacht = (id, dag) => { const r = RIJEN.find(x => x.id === id && (!x.geldt_vanaf || x.geldt_vanaf <= dag) && (!x.geldt_tot_en_met || dag <= x.geldt_tot_en_met) && dag <= x.opnieuw_lezen_na); return r ? kaal(r.in_het_kort) : LANG; };
const kolom = page => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.f')].map(f => [f.id, [...f.querySelectorAll('.w > span:not([hidden])')].map(e => [...e.children].length ? [...e.children].map(c => c.textContent).join(' ') : e.textContent).join(' + ').replace(/\s+/g, ' ').trim()])));

for (const [klok, dag] of [['2026-12-31T23:59:00+01:00', '2026-12-31'], ['2027-01-01T00:01:00+01:00', '2027-01-01'], ['2027-02-01T09:00:00+01:00', '2027-02-01'], ['2027-08-01T00:01:00+02:00', '2027-08-01'], ['2027-09-01T00:01:00+02:00', '2027-09-01'], ['2027-12-31T12:00:00+01:00', '2027-12-31']])
  test(`bron: every fact is right on ${klok}`, async ({ page }) => {
    await open(page, klok);
    expect(await kolom(page)).toEqual(Object.fromEntries(IDS.map(i => [i, verwacht(i, dag)])));
    await expect(page.locator('.dag')).toHaveText(new RegExp('Vandaag\\s+' + Number(dag.slice(8)) + '\\s'));
    // Never yellow next to the honest line, and a late fact offers no sentence to copy as if it were current.
    for (const id of IDS.filter(i => verwacht(i, dag) === LANG).slice(0, 3)) {
      const f = page.locator('#' + id); await f.locator('summary').click();
      await expect(f).toHaveClass(/uit/); await expect(f.locator('.nakijk')).toContainText(LANG); await expect(f.locator('.p:not([data-s=straks]) button:visible')).toHaveCount(0);
      expect(await f.locator('summary .w').evaluate(e => getComputedStyle(e).backgroundColor)).not.toBe('rgb(255, 214, 74)');
    }
  });

test('bron: the known switches by name', async ({ page }) => {
  const w = async (klok, id) => { await open(page, klok); return (await kolom(page))[id]; };
  expect(await w('2026-12-31T23:59:00+01:00', 'minimumloon-18')).toBe('€ 7,50 per uur'); expect(await w('2027-01-01T00:01:00+01:00', 'minimumloon-18')).toBe('€ 9,56 per uur');
  expect(await w('2026-12-31T23:59:00+01:00', 'ov-schuld-daarna')).toBe('€ 192,21 per halve maand'); expect(await w('2027-02-01T09:00:00+01:00', 'ov-schuld-daarna')).toBe('€ 198,65 per halve maand'); expect(await w('2027-02-01T09:00:00+01:00', 'aangifte-boete')).toBe(LANG); expect(await w('2027-07-31T12:00:00+02:00', 'lesgeld-mbo')).toBe('€ 1.511 per schooljaar');
  expect(await w('2027-08-01T00:01:00+02:00', 'lesgeld-mbo')).toBe('€ 1.554 per schooljaar'); expect(await w('2027-09-01T00:01:00+02:00', 'collegegeld')).toBe('€ 2.771 per studiejaar');
});

test('bron: a page left open over New Year switches by itself, and the day is the Dutch day in any time zone', async ({ page, browser }) => {
  await page.clock.install({ time: new Date('2026-12-31T23:59:30+01:00') }); await page.goto(U());
  await expect(page.locator('#eigen-risico summary .w')).toContainText('385');
  await page.clock.runFor(60000);
  await expect(page.locator('#eigen-risico summary .w')).toContainText('400'); await expect(page.locator('#log details').first()).toBeAttached();
  const c = await browser.newContext({ timezoneId: 'America/New_York' }), g = await c.newPage(); await open(g, '2027-01-01T00:30:00+01:00');
  await expect(g.locator('#eigen-risico summary .w')).toContainText('400'); await c.close();
});

test('bron: hidden or open, never halfway, and not in lessons.json', () => {
  const { open: is, contact } = JSON.parse(lees('tools/bron/instellingen.json')), pagina = lees('bron/index.html'), kaart = lees('sitemap.xml');
  if (is) { expect(pagina).not.toContain('noindex'); expect(pagina).not.toContain('[CONTACT'); expect(pagina).toContain('href="mailto:' + contact + '"'); expect(kaart).toContain('/escape18/bron/</loc>'); }
  else { expect(pagina).toContain('<meta name="robots" content="noindex">'); expect(kaart).not.toContain('/bron/'); }
  for (const f of ['lessons.json', 'index.html', 'lessen.html', 'feiten/index.html']) expect(lees(f), f).not.toMatch(/["/]bron\//);
});

test('bron: own link opens the fact, copy buttons, back to the list', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']); const klem = () => page.evaluate(() => navigator.clipboard.readText());
  await open(page, '2026-12-23T12:00:00+01:00', '#minimumloon-18'); const f = page.locator('#minimumloon-18');
  // The conditions travel with every copied sentence: a sentence without them is firmer than the law.
  const r = RIJEN.find(x => x.id === 'minimumloon-18'), VW = '\nVoor wie: ' + r.voor_wie + '\nLet op: ' + r.let_op; expect(r.let_op).toContain('Wajong');
  await expect(f).toHaveAttribute('open', ''); await expect(f.locator('summary')).toBeInViewport();
  await f.locator('.p[data-s=nu] [data-k=zin]').click(); expect(await klem()).toBe('Het minimumloon voor iemand van 18 jaar is € 7,50 bruto per uur.' + VW); await expect(page.locator('.meld')).toHaveText('Zin met voorwaarden gekopieerd');
  await f.locator('.p[data-s=straks] [data-k=zin]').click(); expect(await klem()).toBe('Het minimumloon voor iemand van 18 jaar is vanaf 1 januari 2027 € 9,56 bruto per uur.' + VW);
  await f.locator('.p[data-s=nu] [data-k=bron]').click();
  expect(await klem()).toBe('Het minimumloon voor iemand van 18 jaar is € 7,50 bruto per uur.' + VW + '\nGeldt van 1 juli 2026 tot en met 31 december 2026.\nBron: Rijksoverheid, Bedragen minimumloon 2026, gelezen op 23 december 2026. https://www.rijksoverheid.nl/themas/werk/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2026');
  await f.locator('[data-k=link]').click(); expect(await klem()).toBe(U() + '#minimumloon-18');
  await page.locator('#eigen-risico summary').click(); await expect(page).toHaveURL(U() + '#eigen-risico'); // the toggle event comes just after the click
});

test('bron: every sentence copies with its conditions, for every fact', async ({ page }) => {
  await open(page, '2027-01-02T12:00:00+01:00');
  // Reads the clipboard text straight from the page's own handler, so all facts can be checked quickly.
  const uit = await page.evaluate(async () => { const r = {}; let t = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: x => { t = x; return Promise.resolve(); } } });
    for (const f of document.querySelectorAll('.f')) { const b = f.querySelector('.p[data-s=nu] [data-k=zin]'); if (b) { b.click(); r[f.id] = t; } } return r; });
  expect(Object.keys(uit).length).toBeGreaterThan(120);
  for (const [id, t] of Object.entries(uit)) { const r = RIJEN.find(x => x.id === id); expect(t, id).toContain('\nVoor wie: ' + r.voor_wie); if (r.let_op) expect(t, id).toContain('\nLet op: ' + r.let_op); }
  expect(uit['huurtoeslag-huur-jong']).toContain('€ 959,71');
});

test('bron: who made it and the last real reading day are at the top, and that day does not move with the clock', async ({ page }) => {
  for (const klok of ['2026-12-24T12:00:00+01:00', '2027-02-01T12:00:00+01:00']) {
    await open(page, klok); await expect(page.locator('.maker').first()).toBeVisible(); await expect(page.locator('.maker').first()).toContainText('nog geen vakmens');
    await expect(page.locator('#nagelezen')).toBeVisible(); await expect(page.locator('#nagelezen')).toHaveText(/Laatst nagelezen op 1\s+januari 2027/);
  }
  await page.emulateMedia({ media: 'print' }); await expect(page.locator('#geprint')).toContainText(/Geprint op 1\s+februari 2027/); await expect(page.locator('#nagelezen')).toContainText(/1\s+januari 2027/);
});

test('bron: search', async ({ page }) => {
  await open(page, '2026-12-23T12:00:00+01:00'); const zien = () => page.locator('.f:visible').count(), q = page.locator('#q');
  expect(await zien()).toBe(IDS.length);
  await q.fill('borg'); expect(await zien()).toBe(2); await expect(page.locator('#uitslag')).toHaveText('2 feiten gevonden');
  await q.fill('huisbaas'); expect(await zien()).toBeGreaterThan(1); await q.fill('9,56'); await expect(page.locator('#minimumloon-18')).toBeVisible(); expect(await zien()).toBeLessThan(3);
  await q.fill('zzz'); await expect(page.locator('#uitslag')).toContainText('Niets gevonden'); await page.click('#wis'); await expect(q).toBeFocused(); expect(await zien()).toBe(IDS.length);
  await q.fill('borg'); await page.evaluate(() => { location.hash = '#eigen-risico'; }); await expect(page.locator('#eigen-risico')).toBeVisible(); await expect(page.locator('#eigen-risico')).toHaveAttribute('open', '');
});

test('bron: changes per date, next one first', async ({ page }) => {
  await open(page, '2026-12-23T12:00:00+01:00'); const kop = page.locator('#log summary .wn');
  await expect(kop.first()).toHaveText(/Verandert op 1\s+januari 2027/); await expect(page.locator('.tel')).toContainText(/Over\s+9\s+dagen/);
  await open(page, '2027-01-02T12:00:00+01:00'); await expect(kop.first()).toHaveText(/Verandert op 1\s+juli 2027/); await expect(page.locator('#log details.in .wn').first()).toHaveText(/Veranderd op 1\s+januari 2027/);
});

test('bron: complete without JavaScript, never an old value without its end date', async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), page = await c.newPage(); await page.goto(U());
  expect(await page.locator('.f').count()).toBe(IDS.length); await expect(page.locator('#zoekform')).toBeHidden(); await expect(page.locator('noscript')).toHaveCount(1);
  await page.locator('#eigen-risico summary').click(); await expect(page.locator('#eigen-risico .p').first()).toContainText('tot en met 31 december 2026'); await expect(page.locator('#eigen-risico .p').nth(1)).toContainText('€ 400'.replace(' ', '\u00a0'));
  expect(await page.locator('.f button:visible').count()).toBe(0); await c.close();
});

test('bron: works offline after the first visit, stores nothing about the reader, asks nothing from another site', async ({ page, context }) => {
  const buiten = []; page.on('request', r => { if (!r.url().startsWith(SITE()) && !r.url().startsWith('data:')) buiten.push(r.url()); });
  await page.goto(U()); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.setOffline(true); await page.reload(); await expect(page.locator('h1')).toHaveText('De bron'); expect(await page.locator('.f').count()).toBe(IDS.length);
  await page.waitForFunction(() => document.fonts.check('20px Caprasimo')); await context.setOffline(false);
  expect(await page.evaluate(async () => [document.cookie, localStorage.length, sessionStorage.length, (await indexedDB.databases()).length])).toEqual(['', 0, 0, 0]);
  const bewaard = await page.evaluate(async () => { const u = []; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) u.push(new URL(r.url).pathname); return u; });
  expect(bewaard.every(p => p.startsWith('/escape18/bron/'))).toBe(true); expect(buiten).toEqual([]);
});

for (const [naam, o] of [['360', { viewport: { width: 360, height: 740 } }], ['320', { viewport: { width: 320, height: 640 } }], ['200% zoom on 360', { viewport: { width: 180, height: 370 } }], ['1280', { viewport: { width: 1280, height: 800 } }]])
  test(`bron: nothing runs off the screen at ${naam}, with every fact open`, async ({ browser }) => {
    const c = await browser.newContext({ ...o, bypassCSP: true }), page = await c.newPage(); await open(page, '2026-12-23T12:00:00+01:00'); expect(await past(page)).toBe(true);
    await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); expect(await past(page)).toBe(true);
    if (naam === '360') { await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; }); expect(await past(page)).toBe(true); }
    // Text may not run out of its own box either, for example a long amount in the yellow column.
    expect(await page.evaluate(() => [...document.querySelectorAll('.w,.s,.t,.p,.band h2,.knop button,.oudnieuw')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.className + ': ' + e.textContent.slice(0, 50)).slice(0, 5))).toEqual([]);
    // No word is cut in the middle at the usual text size.
    if (naam === '360' || naam === '1280') { await page.evaluate(() => { document.documentElement.style.fontSize = ''; }); await page.addStyleTag({ content: '*{overflow-wrap:normal!important}' }); expect(await page.evaluate(() => [...document.querySelectorAll('.w,.s,.t,.band h2,.groep')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth).map(e => e.textContent.slice(0, 50)))).toEqual([]); }
    await c.close();
  });

for (const colorScheme of ['light', 'dark']) for (const klok of ['2026-12-23T12:00:00+01:00', '2027-08-01T12:00:00+02:00']) test(`bron: axe zero violations, ${colorScheme}, ${klok.slice(0, 10)}`, async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 360, height: 740 }, colorScheme, bypassCSP: true }), page = await c.newPage(); await open(page, klok); await page.evaluate(AXE);
  for (const alles of [false, true]) {
    if (alles) await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map(x => x.id + ' ' + x.nodes.length + 'x ' + x.nodes[0].target + ' ' + (x.nodes[0].failureSummary || '').slice(0, 160)));
    expect(v, alles ? 'open' : 'closed').toEqual([]);
  }
  await c.close();
});

test('bron: keyboard and touch targets', async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 360, height: 740 } }), page = await c.newPage(); await open(page, '2026-12-23T12:00:00+01:00');
  await page.keyboard.press('Tab'); await expect(page.locator('.sla')).toBeFocused(); await page.locator('#eigen-risico summary').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#eigen-risico')).toHaveAttribute('open', '');
  const klein = await page.evaluate(() => [...document.querySelectorAll('button,summary,nav a,.eind a')].filter(e => e.offsetParent).map(e => [e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 44));
  expect(klein).toEqual([]); await c.close();
});
