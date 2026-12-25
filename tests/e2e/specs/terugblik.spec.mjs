// Terugblik op het bord (23 Dec 2026): the 5 to 7 minute recap a teacher runs 1 to 2 weeks after a lesson, terugblik/ (hidden, noindex, not linked).
// Checks: hidden until the pilot follow-up is done, content rules (tools/terugblik/controle.py), all 21 lessons on a 1280 x 720 board, clock and
// timers, the re-asked question, the QR code of the do-it-now step, one A4 per lesson, nothing stored, no requests, and axe with zero violations.
import { test, expect, SITE, decodeQr } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const URL_ = (slug = '') => SITE() + 'terugblik/' + (slug ? '#' + slug : '');
const D = (() => { const w = {}; new Function('window', read('terugblik/vragen.js'))(w); return w.E18_TERUGBLIK; })();
const SLUGS = JSON.parse(read('lessons.json')).lessons.map(l => l.slug);
const verder = page => page.locator('[data-doe="verder"]').click();
const BORD = { width: 1280, height: 720 };

test('terugblik: hidden (noindex, not in the sitemap, not linked from any page), strict CSP, stores and sends nothing', () => {
  const h = read('terugblik/index.html');
  expect(h).toContain('<meta name="robots" content="noindex">');
  expect(h).toContain("connect-src 'none'");
  expect(h).not.toMatch(/unsafe-inline| style="|https?:\/\//);
  expect(read('sitemap.xml')).not.toContain('/terugblik/');
  const paginas = execFileSync('git', ['-C', REPO, 'ls-files', '*.html', '*.js', '*.json'], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter(f => f && !/^(tests|tools|docs|terugblik)\//.test(f));
  for (const f of paginas) expect(read(f), f + ' must not link to the hidden page').not.toMatch(/(href|src|url)\s*[=:]\s*\\?["'][^"']*(?:^|["'/])terugblik\/["'#?]/);
  const js = read('terugblik/terugblik.js');
  expect(js).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|new Image/);
  for (const f of ['index.html', 'terugblik.js', 'terugblik.css', 'vragen.js']) expect(read('terugblik/' + f), f).not.toMatch(/[\u2013\u2014]/);
});

test('terugblik: content rules pass and vragen.js is built from the source', () => {
  expect(execFileSync('python3', [path.join(REPO, 'tools/terugblik/controle.py')], { encoding: 'utf8' })).toContain('21 lessen, 105 vragen');
  execFileSync('python3', [path.join(REPO, 'tools/terugblik/bouw.py'), '--check']);
  expect(Object.keys(D.lessen).sort()).toEqual([...SLUGS].sort());
  for (const [s, l] of Object.entries(D.lessen)) {
    expect(l.vragen.length, s).toBe(5);
    expect(l.vragen.filter(v => v.soort === 'nieuw').length, s).toBeGreaterThanOrEqual(2);
    for (const v of [...l.vragen, l.doen]) for (const b of v.bron) expect(b.url, s).toMatch(/^https:\/\//);
    // the link pupils open is always an official or public body, never a company
    expect(new URL(l.doen.link.url).hostname.replace(/^www\./, ''), s).toMatch(/^(rijksoverheid\.nl|duo\.nl|digid\.nl|belastingdienst\.nl|kiesraad\.nl|nibud\.nl|afm\.nl|fraudehelpdesk\.nl|mijnkredietregistratie\.nl|checkjeprijs\.huurcommissie\.nl|ondernemersplein\.overheid\.nl)$/);
  }
});

test('terugblik @cross: one full run with clock, reveal, the re-asked question, do-it-now with QR and the end', async ({ page, context }) => {
  await page.setViewportSize(BORD);
  await page.clock.install({ time: new Date('2027-02-10T10:00:00+01:00') });
  const extern = []; page.on('request', r => { if (!r.url().startsWith(SITE()) && !r.url().startsWith('data:')) extern.push(r.url()); });
  const L = D.lessen.maandbudget;
  await page.goto(URL_());
  await expect(page.locator('.tb-les')).toHaveCount(21);
  await page.getByRole('button', { name: 'Je eerste maandbudget', exact: true }).click();
  await expect(page.locator('#app h1')).toHaveText('Wat weet je nog?');
  await expect(page.locator('.tb-let')).toHaveCount(0);
  await verder(page);
  await expect(page.locator('#app h1')).toHaveText(L.vragen[0].vraag);
  await expect(page.locator('[data-tel]')).toHaveText('20');
  await expect(page.locator('.tb-waarom, .goed')).toHaveCount(0); // no answer before the reveal
  await page.clock.runFor(12000);
  await expect(page.locator('[data-tel]')).toHaveText('8');
  await expect(page.locator('[data-tijd]')).toHaveText('0:12');
  await page.clock.runFor(9000);
  await expect(page.locator('[data-denktekst]')).toContainText('Vingers omhoog!');
  await verder(page);
  await expect(page.locator('.tb-opties .goed')).toContainText(L.vragen[0].opties[L.vragen[0].goed - 1]);
  await expect(page.locator('.tb-waarom')).toContainText(L.vragen[0].waarom);
  await expect(page.locator('.tb-zeker')).toContainText('Zeker van ' + L.vragen[0].zeker.bij + '?');
  await verder(page);
  // question 2 is flagged and comes back once, with the answers in other places
  await verder(page);
  await page.locator('[data-doe="nog"]').click();
  await expect(page.locator('[data-doe="nog"]')).toHaveAttribute('aria-pressed', 'true');
  await verder(page);
  for (let i = 2; i < 5; i++) { await expect(page.locator('#app h1')).toHaveText(L.vragen[i].vraag); await verder(page); await verder(page); }
  await expect(page.locator('.tb-soort')).toHaveText('Nog een keer');
  await expect(page.locator('#app h1')).toHaveText(L.vragen[1].vraag);
  const goed = L.vragen[1].opties[L.vragen[1].goed - 1];
  await expect(page.locator('.tb-opties li').nth(L.vragen[1].goed - 1)).not.toContainText(goed);
  await verder(page);
  await expect(page.locator('.tb-opties .goed')).toContainText(goed);
  const plek = await page.locator('.tb-opties li').evaluateAll(els => els.findIndex(e => e.classList.contains('goed')) + 1);
  await expect(page.locator('.tb-waarom h2')).toHaveText('Antwoord ' + plek);
  const fout = L.vragen[1].opties[L.vragen[1].zeker.bij - 1], bij = +(await page.locator('.tb-zeker h2').textContent()).match(/\d/)[0];
  await expect(page.locator('.tb-opties li').nth(bij - 1)).toContainText(fout); // "Zeker van n?" still points at the same wrong answer
  await verder(page);
  await expect(page.locator('#app h1')).toHaveText(L.doen.titel);
  await expect(page.locator('.tb-timer [data-tel]')).toHaveText('1:30');
  expect(await decodeQr(page.locator('.tb-qr').first())).toBe(L.doen.link.url);
  await expect(page.locator('.tb-kaart')).toHaveAttribute('rel', 'noopener noreferrer');
  await page.clock.runFor(330000);
  await verder(page);
  await expect(page.locator('.tb-eind h1')).toHaveText(L.onthoud);
  await expect(page.locator('.tb-lead')).toContainText('Klaar in 5:5');
  const t = await page.locator('[data-tijd]').textContent(); await page.clock.runFor(5000);
  await expect(page.locator('[data-tijd]')).toHaveText(t); // the clock stops at the end
  await page.locator('.tb-verder').click();
  await expect(page.locator('.tb-les')).toHaveCount(21);
  expect(extern).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, '']);
  expect(await context.cookies()).toEqual([]);
});

test('terugblik: keyboard or presenter, short of time, over time, pilot note and expired facts', async ({ page }) => {
  await page.setViewportSize(BORD);
  await page.clock.install({ time: new Date('2027-02-10T10:00:00+01:00') });
  await page.goto(URL_('route-18'));
  await expect(page.locator('.tb-let')).toContainText('eerst de Terugblik op papier'); // pilot classes: the measured follow-up comes first
  await page.keyboard.press('PageDown');
  await expect(page.locator('#app h1')).toHaveText(D.lessen['route-18'].vragen[0].vraag);
  await page.keyboard.press(' ');
  await expect(page.locator('.tb-waarom')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#app h1')).toHaveText(D.lessen['route-18'].vragen[1].vraag);
  await page.keyboard.press('PageUp');
  await expect(page.locator('.tb-waarom')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-krap]')).toBeHidden();
  await page.clock.runFor(275000);
  await page.locator('[data-krap]').click(); // little time left: straight to the step that matters most
  await expect(page.locator('#app h1')).toHaveText(D.lessen['route-18'].doen.titel);
  await page.locator('[data-doe="vind"]').click();
  await expect(page.locator('.tb-vind')).toContainText('15 januari');
  await page.clock.runFor(150000);
  await expect(page.locator('[data-doel]')).toHaveText('tijd om af te ronden');
  await page.clock.setSystemTime(new Date('2028-03-01T10:00:00+01:00'));
  await page.goto(URL_('je-eerste-stem'));
  await page.reload();
  await expect(page.locator('.tb-let')).toContainText('31 maart 2027');
});

test('terugblik: all 21 lessons fit a 1280 x 720 board, mark the right answer and print on one A4', async ({ page, browserName }) => {
  test.setTimeout(300000);
  await page.setViewportSize(BORD);
  await page.goto(URL_());
  const past = async waar => {
    const o = await page.evaluate(() => [document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth]);
    expect(Math.max(...o), waar + ' must not scroll').toBeLessThanOrEqual(0);
  };
  for (const s of SLUGS) {
    const l = D.lessen[s];
    await page.evaluate(x => { location.hash = '#' + x; }, s);
    await expect(page.locator('#print')).toHaveAttribute('data-les', s);
    await expect(page.locator('.tb-intro')).toBeVisible();
    await past(s + ' intro');
    await verder(page);
    for (const [i, v] of l.vragen.entries()) {
      await expect(page.locator('#app h1')).toHaveText(v.vraag);
      await past(`${s} ${i + 1}`);
      await verder(page);
      await expect(page.locator('.tb-opties li').nth(v.goed - 1)).toHaveClass('goed');
      await expect(page.locator('.tb-opties .goed')).toHaveCount(1);
      await past(`${s} ${i + 1} antwoord`);
      await verder(page);
    }
    expect(await decodeQr(page.locator('.tb-qr').first()), s).toBe(l.doen.link.url);
    if (l.doen.docent) await page.locator('[data-doe="vind"]').click();
    await past(s + ' doen');
    await verder(page);
    await past(s + ' eind');
    if (browserName === 'chromium') {
      const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
      expect((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length, s + ' prints on one page').toBe(1);
    }
  }
});

test('terugblik: works on a 360 px phone without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const s of ['', 'je-eerste-stem']) {
    await page.goto(URL_(s));
    if (s) { await verder(page); await verder(page); }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test.describe('terugblik axe', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected; the CSP is checked above
  const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  test('axe: choose, intro, question, answer, do and end have no violations', async ({ page }) => {
    await page.setViewportSize(BORD);
    await page.goto(URL_());
    await page.addScriptTag({ content: AXE });
    const axe = async waar => {
      const r = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] })).violations.map(v => v.id + ': ' + v.nodes.map(n => n.target).join(' | ')));
      expect(r, waar).toEqual([]);
    };
    await axe('kiezen');
    await page.locator('[data-les="route-18"]').click(); await axe('intro');
    await verder(page); await axe('vraag');
    await verder(page); await axe('antwoord');
    await page.locator('[data-doe="nog"]').click(); await axe('nog een keer aan');
    for (let i = 0; i < 9; i++) await verder(page);
    await axe('nog een keer');
    await verder(page); await verder(page); await axe('doen');
    await page.locator('[data-doe="vind"]').click(); await axe('doen met antwoord');
    await verder(page); await axe('eind');
  });
});
