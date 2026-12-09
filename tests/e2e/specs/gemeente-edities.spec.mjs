// Gemeente-edities (generator tools/gemeente, 8 Dec 2026): one data file per municipality in tools/gemeente/data, the demo pages built from it
// (g/<id>/index.html, g/<id>/18-check/, the five lessons) and the one-page voorstel (tools/gemeente/voorstellen/<id>.pdf).
// Checks: every help item has a source URL and a fresh date, every page loads without CSP errors, console errors or 404s, the pages are noindex,
// not in the sitemap and not linked from the site, the voorstel shows the price tier of the population, and no school name appears anywhere.
// Real school names are never written in the repository: put them in the environment for a local run,
// E18_SCHOOLNAMES="Naam een,Naam twee" npx playwright test gemeente-edities, and the spec fails if one of them appears in any generated file.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const DATA = path.join(ROOT, 'tools/gemeente/data');
const IDS = fs.readdirSync(DATA).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();
const LESSONS = ['eerste-bijbaan-mbo', 'op-kamers', 'rekening-blijft-liggen', 'studiefinanciering-mbo', 'verzekerd'];
const PILOT_PLACES = ['voorne-aan-zee', 'veenendaal', 'barneveld', 'goeree-overflakkee', 'middelburg', 'schiedam', 'vlaardingen', 'maassluis'];
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const data = id => JSON.parse(read(`tools/gemeente/data/${id}.json`));
const pdfText = id => execFileSync('pdftotext', ['-layout', path.join(ROOT, `tools/gemeente/voorstellen/${id}.pdf`), '-'], { encoding: 'utf8' });
// Words that point at a school in a generated text (the lessons themselves talk about "school" in general and are not scanned for these).
const SCHOOL = /\b(college|lyceum|gymnasium|scholengemeenschap|SG|CSG|ROC|hogeschool|basisschool|openbare school)\b/i;
const NAMES = (process.env.E18_SCHOOLNAMES || '').split(',').map(s => s.trim()).filter(Boolean);
const DASH = /[–—]/;

test('the eight municipalities of the plan have a data file', () => {
  expect(IDS).toEqual([...PILOT_PLACES].sort());
});

for (const id of IDS) {
  test(`${id}: data file, every help item has a source URL, a date and no bank or insurer`, () => {
    const g = data(id), e = g.edition;
    expect(e.edition).toBe(id);
    expect(e.demo).toBe(true);
    expect(e.funded).toBe(false);
    expect(g.lessons).toEqual(LESSONS);
    expect(e.items.length, 'at least three verified help items').toBeGreaterThanOrEqual(3);
    const ids = new Set();
    for (const it of [...e.items, ...e.teacherOnly]) {
      expect(ids.has(it.id), `${it.id} twice`).toBe(false); ids.add(it.id);
      for (const k of ['who', 'what', 'how', 'url', 'source', 'checked']) expect(it[k], `${it.id}.${k}`).toBeTruthy();
      expect(it.url, it.id).toMatch(/^https:\/\//);
      expect(it.source.match(/https:\/\/[^\s,;)]+/g), `${it.id}: source has no URL`).toBeTruthy();
      expect(it.checked, it.id).toMatch(/^20\d\d-\d\d-\d\d$/);
      expect(Date.parse(it.checked), it.id).toBeGreaterThan(Date.now() - 366 * 864e5);
      expect(Date.parse(it.checked), it.id).toBeLessThanOrEqual(Date.now() + 864e5);
      expect(`${it.who} ${new URL(it.url).host}`, `${it.id}: banks and insurers are not help`).not.toMatch(/\b(rabobank|abn ?amro|ing\.nl|bunq|knab|triodos|zilveren ?kruis|menzis|vgz|nationale.nederlanden|aegon|asr\.nl)\b|verzeker/i);
    }
    expect(e.checked, 'edition date is the oldest item date').toBe(e.items.map(i => i.checked).sort()[0]);
    const text = JSON.stringify(g);
    expect(DASH.test(text), 'no em dash or en dash').toBe(false);
    expect(text).not.toMatch(SCHOOL);
    for (const n of NAMES) expect(text.toLowerCase()).not.toContain(n.toLowerCase());
  });

  test(`${id}: demo pages are noindex, out of the sitemap, linked from nowhere outside g/`, () => {
    const pages = [`g/${id}/index.html`, `g/${id}/18-check/index.html`, ...LESSONS.map(s => `g/${id}/${s}/index.html`)];
    for (const p of pages) {
      const html = read(p);
      expect(html, p).toContain('<meta name="robots" content="noindex">');
      expect(html, p).not.toContain('rel="canonical"');
      if (!LESSONS.some(l => p.includes(`/${l}/`))) { // the lessons are national text, built from src/lesdata; only their edition card is ours
        expect(DASH.test(html), `${p}: dash`).toBe(false);
        expect(html.match(SCHOOL) || [], `${p}: school word`).toEqual([]);
      }
      for (const n of NAMES) expect(html.toLowerCase(), `${p}: ${n}`).not.toContain(n.toLowerCase());
    }
    const sm = read('sitemap.xml');
    expect(sm).not.toContain(`g/${id}`);
    expect(sm).not.toContain(`g=${id}`);
    const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith('.') || ['node_modules', 'tests', 'g'].includes(e.name)) continue; const f = path.join(d, e.name); if (e.isDirectory()) walk(f, out); else if (/\.(html|json|js|xml|txt)$/.test(e.name)) out.push(f); } return out; };
    const linking = walk(ROOT).map(f => path.relative(ROOT, f)).filter(f => f !== '18-check.html' && !f.startsWith('tools/gemeente/') && !f.startsWith('tools/lesfabriek/src/') && new RegExp(`g/${id}/|\\?g=${id}`).test(read(f)));
    expect(linking, `files outside g/ that mention g/${id}`).toEqual([]);
  });

  test(`${id}: voorstel is one A4 with the price tier, the introduction offer, a 3-year total and the demo link`, () => {
    const p = path.join(ROOT, `tools/gemeente/voorstellen/${id}.pdf`);
    expect(fs.existsSync(p), p).toBe(true);
    expect(execFileSync('qpdf', ['--show-npages', p], { encoding: 'utf8' }).trim()).toBe('1');
    expect(execFileSync('pdfinfo', [p], { encoding: 'utf8' })).toMatch(/Page size:\s+59\d(\.\d+)? x 84\d(\.\d+)? pts \(A4\)/);
    const t = pdfText(id), naam = data(id).edition.gemeente;
    expect(t).toContain(naam);
    expect(t).not.toContain('[PRIJS]');
    const pop = data(id).population.value, [setup, year] = pop < 50000 ? [750, 1500] : pop < 150000 ? [1500, 3000] : [3000, 6000];
    const eur = n => '\u20ac ' + n.toLocaleString('nl-NL');
    const flat = t.replace(/\s+/g, ' ');
    expect(flat).toContain(eur(setup)); expect(flat).toContain(`${eur(year)} per jaar`);
    expect(flat).toContain(eur(setup + 3 * year)); expect(flat).toContain(eur(3 * year));
    expect(flat).toContain('exclusief eventuele btw');
    expect(flat).toContain('Voor de eerste drie gemeenten vervalt de opzet');
    expect(flat).toContain('gepland voor het voorjaar van 2027');
    expect(t).toContain(`ollie0409.github.io/escape18/g/${id}/`);
    expect(t).toContain('26 februari 2027');
    expect(DASH.test(t), 'no em dash or en dash').toBe(false);
    expect(t).not.toMatch(SCHOOL);
    for (const n of NAMES) expect(t.toLowerCase()).not.toContain(n.toLowerCase());
  });

  for (const [name, url, check] of [
    ['overview', `g/${id}/`, async page => { await expect(page.locator('h1')).toContainText(data(id).edition.gemeente); await expect(page.locator('main ul:not(.check) li a')).toHaveCount(LESSONS.length); await expect(page.locator('ul.check li')).toHaveCount(data(id).edition.items.length); }],
    ['18-check', `g/${id}/18-check/`, async page => {
      await expect(page.locator('#ck-hulp li')).toHaveCount(data(id).edition.items.length);
      await expect(page.locator('#ck-editie')).toContainText(`Editie ${data(id).edition.gemeente}`);
      await expect(page.locator('#ck-editie')).toContainText('Niet gemaakt in opdracht van de gemeente');
    }],
    ...LESSONS.map(s => [s, `g/${id}/${s}/`, async page => {
      expect(await page.evaluate(() => [window.E18_EDITION.edition, window.E18_EDITION.gemeente, window.E18_EDITION.demo])).toEqual([id, data(id).edition.gemeente, true]);
      expect(await page.evaluate(() => JSON.stringify(window.E18_LESSON))).not.toMatch(/Rotterdam|Dorpsveen/);
    }])
  ]) {
    test(`${id}: ${name} loads without CSP or console errors, no 404, no outside requests`, async ({ page }) => {
      const bad = [];
      page.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
      await page.goto(SITE() + url);
      await check(page);
      await page.waitForLoadState('networkidle');
      expect(bad).toEqual([]);
    });
  }
}

test('the generated files are what the build makes now (python3 tools/gemeente/edities.py check --all)', () => {
  const out = execFileSync('python3', ['tools/gemeente/edities.py', 'check', '--all'], { cwd: ROOT, encoding: 'utf8' });
  expect(out.match(/^OK /gm).length).toBe(IDS.length);
});

test('CSP of the new pages is written by tools/csp.py', () => {
  const files = IDS.flatMap(id => [`g/${id}/index.html`, `g/${id}/18-check/index.html`]);
  const out = execFileSync('python3', ['tools/csp.py', ...files], { cwd: ROOT, encoding: 'utf8' });
  expect(out.match(/^OK/gm).length).toBe(files.length);
});
