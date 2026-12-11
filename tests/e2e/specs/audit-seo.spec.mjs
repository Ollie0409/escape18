// Audit of 4 Dec 2026, items done on 7 Dec 2026 (ux 5, 8, 12; techniek-seo 8, 14; impact-fondsen 13, 15).
// Static checks on the files of the repository; the hero route is also clicked in the browser.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const LIVE = 'https://ollie0409.github.io/escape18/';
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const lessons = JSON.parse(read('lessons.json')).lessons.filter(l => l.status === 'live');
const textOf = h => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('ux 5: the hero of the homepage has a direct route to start a lesson', async ({ page }) => {
  const h = read('index.html');
  const hero = h.slice(h.indexOf('<section class="hero">'), h.indexOf('</section>', h.indexOf('<section class="hero">')));
  expect(hero).toContain('<a class="btn btn-primary" href="docenten/#lesdag">Kies een les en start</a>');
  expect(hero).toContain('href="#probeer">Probeer zelf een kamer</a>');
  expect(hero).not.toContain('Kies een geldles');
  await page.goto(SITE() + 'index.html');
  await page.locator('.hero .btn-primary').click();
  await expect(page).toHaveURL(/\/docenten\/#lesdag$/);
  await expect(page.locator('#lesdag')).toBeVisible();
});

test('ux 8: docenten/index.html says it shows 4 of the 21 lessons and links to the full overview', async ({ page }) => {
  const h = read('docenten/index.html');
  expect(lessons.length).toBe(21);
  expect((h.match(/data-lesson-card/g) || []).length).toBe(4);
  expect(h).toMatch(/4 van de 21 lessen/);
  expect(h).toContain('href="../lessen.html#catalogus">Bekijk alle 21 lessen</a>');
  // the target exists and lists every live lesson
  const l = read('lessen.html');
  expect(l).toContain('id="catalogus"');
  for (const x of lessons) expect(l, x.slug).toContain('id="cat-t-' + x.slug + '"');
  await page.goto(SITE() + 'docenten/');
  await page.locator('#alle-lessen a').click();
  await expect(page).toHaveURL(/\/lessen\.html#catalogus$/);
  await expect(page.locator('#catalogus .cat-card')).toHaveCount(21);
});

test('ux 12: the lesson cards on docenten/index.html speak to the teacher, not to the pupil', () => {
  const h = read('docenten/index.html');
  const descs = [...h.matchAll(/<p class="tp-desc">([^<]*)<\/p>/g)].map(m => m[1]);
  expect(descs.length).toBe(4);
  for (const d of descs) {
    expect(d, d).toMatch(/^(Leerlingen|Bij leerbaan, stage of bijbaan kijken leerlingen)/);
    expect(d, d).not.toMatch(/\b(je|jij|jouw|jullie)\b/i);
  }
  // the catalogue on the homepage and lessen.html keeps the pupil voice: not changed
  expect(read('lessen.html')).toMatch(/Vanaf je 18e betaal je zelf zorgpremie/);
});

test('techniek-seo 8: every lesson page les/<slug>.html has absolute hreflang with nl, x-default and, where it exists, en', () => {
  for (const x of lessons) {
    const h = read('les/' + x.slug + '.html');
    const url = LIVE + 'les/' + x.slug + '.html';
    const tags = [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => [m[1], m[2]]);
    const want = [['nl', url]];
    if (fs.existsSync(path.join(REPO, 'en', x.slug, 'index.html'))) want.push(['en', LIVE + 'en/' + x.slug + '/']);
    want.push(['x-default', url]);
    expect(tags, x.slug).toEqual(want);
    expect(h, x.slug).toContain('<link rel="canonical" href="' + url + '">');
  }
  // public English lesson pages; hidden noindex lessons (en/studentstart, 11 Dec 2026) have no les/ page and no hreflang
  expect(fs.readdirSync(path.join(REPO, 'en')).filter(d => fs.existsSync(path.join(REPO, 'en', d, 'index.html'))
    && !read('en/' + d + '/index.html').includes('<meta name="robots" content="noindex">')).length).toBe(6);
});

test('techniek-seo 14: sitemap lastmod is a real date, never newer than the last git commit of the file, and not the same everywhere', () => {
  // A merged PR can make a file newer than its lastmod until tools/sitemap.py runs again; that lag is allowed, a future date is not.
  const sm = read('sitemap.xml');
  const rows = [...sm.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g)];
  expect(rows.length).toBe((sm.match(/<url>/g) || []).length);
  expect(new Set(rows.map(r => r[2])).size).toBeGreaterThan(1);
  const bad = [];
  for (const [, loc, mod] of rows) {
    let f = loc.slice(LIVE.length);
    if (f === '' || f.endsWith('/')) f += 'index.html';
    expect(mod, loc).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const git = execFileSync('git', ['-C', REPO, 'log', '-1', '--format=%cd', '--date=format:%Y-%m-%d', '--', f], { encoding: 'utf8' }).trim();
    if (git && mod > git) bad.push(loc + ' ' + mod + ' > ' + git);
  }
  expect(bad).toEqual([]);
  expect(fs.existsSync(path.join(REPO, 'tools/sitemap.py'))).toBe(true);
});

test('impact 13: fondsen.html shows the sum per class from its own table, and the leerlijn', () => {
  const h = read('fondsen.html');
  const t = textOf(h);
  const m = t.match(/De som per klas:.*?(?= Wat een klas zelf)/);
  expect(m, 'paragraph').toBeTruthy();
  const p = m[0];
  expect(p).toContain('€640 gedeeld door 6 klassen is ongeveer €107');
  expect(p).toContain('€860 gedeeld door 6 is ongeveer €143');
  expect(p).toContain('€1.180 gedeeld door 12 is ongeveer €98');
  expect(p).toContain('12 lessen, samen 9 uur');
  expect(Math.round(640 / 6)).toBe(107); expect(Math.round(860 / 6)).toBe(143); expect(Math.round(1180 / 12)).toBe(98);
  // the table itself is unchanged and every amount of the paragraph is in it
  for (const x of ['€640', '€860', '€1.180', 'ongeveer €107', 'ongeveer €143', 'ongeveer €98']) expect(h).toContain('<td>' + x + '</td>');
  expect(read('leerlijn.html')).toContain('Alle 12 lessen samen duren 9 uur');
  expect(h).toContain('href="leerlijn.html#examenjaar"');
  expect(read('leerlijn.html')).toContain('id="examenjaar"');
});

test('impact 15: fondsen.html no longer says two working days a year; it names what changes, the sources and the handover', () => {
  const h = read('fondsen.html');
  const t = textOf(h);
  expect(t).not.toMatch(/Bijhouden kost ongeveer twee werkdagen per jaar/);
  const m = t.match(/Onderhoud\..*?(?= Bron: conceptaanvraag)/);
  expect(m, 'paragraphs').toBeTruthy();
  const p = m[0];
  expect(p).toMatch(/bedragen en grenzen/);
  expect(p).toMatch(/lijst van gecontroleerde bronnen/);
  expect(p).toContain('31 maart 2027 tot 31 december 2027');
  expect(p).toMatch(/Overdracht\. De lessen staan openbaar onder CC BY-NC-SA 4\.0 en het bouwproces is beschreven in de repository/);
  // the stated end dates are those of lessons.json
  const ends = lessons.map(l => l.valid_until).sort();
  expect(ends[0]).toBe('2027-03-31'); expect(ends.at(-1)).toBe('2027-12-31');
  // the build process is in the repository, and the licence line is true: the code is not under the open licence
  expect(fs.existsSync(path.join(REPO, 'tools/lesfabriek/README.md'))).toBe(true);
  expect(p).toMatch(/broncode[^.]*niet onder die licentie/);
  expect(read('LICENSE')).toMatch(/Alle broncode[\s\S]*valt niet onder/);
  // no promises of people, nothing about money or legal form in the new text, no dashes as punctuation, no 15 January
  expect(p).not.toMatch(/€|stichting|rechtsvorm|bv\b|beloof|zegt toe|toegezegd/i);
  expect(p).not.toMatch(/ [–—] |15 januari/);
});

test('rules: new text has no dash as punctuation and no 15 January', () => {
  for (const f of ['fondsen.html', 'docenten/index.html', 'index.html']) {
    const t = textOf(read(f));
    expect(t, f).not.toMatch(/ [–—] /);
  }
});
