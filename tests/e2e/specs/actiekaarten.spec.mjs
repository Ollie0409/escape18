// Actiekaarten (versie 0.1, nog niet getest in de klas): one action card per lesson, content in tools/actiekaarten.json,
// pages and PDFs in docenten/actiekaarten/. Rules: every lesson of the catalogue has a card, 1 to 3 actions, no em-dash or en-dash,
// every number on a card occurs in that lesson's own source, the pages load without console or CSP errors.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const cards = JSON.parse(read('tools/actiekaarten.json'));
const lessons = JSON.parse(read('lessons.json')).lessons;
const by = Object.fromEntries(cards.kaarten.map(c => [c.slug, c]));
const DASH = new RegExp("[" + String.fromCharCode(0x2014, 0x2013) + "]");
const source = slug => execFileSync('python3', [path.join(REPO, 'tools', 'actiekaart.py'), '--source', slug], { encoding: 'utf8', maxBuffer: 1 << 26 });

test('tools/actiekaart.py --check passes and every lesson in the catalogue has a card', () => {
  const out = execFileSync('python3', [path.join(REPO, 'tools', 'actiekaart.py'), '--check'], { encoding: 'utf8' });
  expect(out).toContain('actiekaarten: OK');
  expect(lessons.length).toBeGreaterThan(0);
  for (const l of lessons) {
    expect(by[l.slug], `card for ${l.slug}`).toBeTruthy();
    for (const ext of ['html', 'pdf']) expect(fs.existsSync(path.join(REPO, 'docenten', 'actiekaarten', `${l.slug}.${ext}`)), `${l.slug}.${ext}`).toBe(true);
  }
  expect(Object.keys(by).length).toBe(lessons.length);
});

for (const l of lessons) {
  test(`actiekaart ${l.slug}: 1 to 3 actions, no dashes, numbers come from the lesson, page loads clean`, async ({ page }) => {
    const c = by[l.slug];
    expect(c.acties.length).toBeGreaterThanOrEqual(1);
    expect(c.acties.length).toBeLessThanOrEqual(3);
    const src = source(l.slug);
    for (const a of c.acties) expect(src.replace(/\s+/g, ' ')).toContain(a.basis.replace(/\s+/g, ' '));

    const res = await page.goto(`${SITE()}docenten/actiekaarten/${l.slug}.html`);
    expect(res.status()).toBe(200);
    expect(await page.locator('section.card').count()).toBe(4);
    expect(await page.locator('section.card').first().locator('ul.act li').count()).toBe(c.acties.length);
    const text = await page.evaluate(() => document.body.innerText);
    expect(text).toContain('versie 0.1, nog niet getest in de klas');
    expect(text).toContain('Hulp nodig?');
    expect(DASH.test(text), 'dash on page').toBe(false);
    expect(DASH.test(fs.readFileSync(path.join(REPO, 'docenten', 'actiekaarten', `${l.slug}.html`), 'utf8')), 'dash in file').toBe(false);

    // title and actions of the first card (the eyebrow and footer carry "Escape 18", the version and the licence, not lesson facts)
    const onCard = (await page.locator('section.card').first().locator('h2, ul.act').allInnerTexts()).join(' ').replace(/\s+/g, ' ');
    const flat = src.replace(/\s+/g, ' ');
    for (const n of onCard.match(/\d+(?:[.,:]\d+)*/g) || []) {
      // the card's own number is a lesson number: it must occur as a separate number in the lesson source
      const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      expect(new RegExp(`(?<![\\w.,:])${esc}(?![\\w])`).test(flat), `number ${n} on ${l.slug} card is not in the lesson`).toBe(true);
    }
    expect(await page.evaluate(() => window.__csp.length), 'CSP violations').toBe(0);
  });
}

test('the index lists every card and links work', async ({ page }) => {
  const res = await page.goto(`${SITE()}docenten/actiekaarten/index.html`);
  expect(res.status()).toBe(200);
  expect(await page.locator('tbody tr').count()).toBe(lessons.length);
  const text = await page.evaluate(() => document.body.innerText);
  expect(DASH.test(text)).toBe(false);
  expect(text).toContain('versie 0.1, nog niet getest in de klas');
  expect(await page.evaluate(() => window.__csp.length)).toBe(0);
  for (const href of await page.locator('tbody a').evaluateAll(as => as.map(a => a.getAttribute('href')))) {
    const r = await page.request.get(new URL(href, page.url()).href);
    expect(r.status(), href).toBe(200);
  }
});

test('card data has no dash and no personal data fields', () => {
  expect(DASH.test(read('tools/actiekaarten.json'))).toBe(false);
  expect(DASH.test(read('tools/actiekaarten-review.md'))).toBe(false);
  for (const f of fs.readdirSync(path.join(REPO, 'docenten', 'actiekaarten')).filter(f => f.endsWith('.html')))
    expect(/<(input|form|textarea|select)\b/i.test(read(`docenten/actiekaarten/${f}`)), f).toBe(false);
});
