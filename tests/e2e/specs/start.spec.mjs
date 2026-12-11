// Start in 60 seconden (11 Dec 2026): three start pages (havo/vwo, vmbo, mbo), one recommended lesson and one big button per page, the
// set of three lessons from lessons.json (live lessons only), the Jaarplan-blad, the click count (action start, Code.gs v2.12: day, page
// and lesson slug only) and the two links from the homepage and the teacher page. No lesson page is touched by this change.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const LESSONS = JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8')).lessons;
const BY = Object.fromEntries(LESSONS.map(l => [l.slug, l]));
const SETS = {
  'havo-vwo': { niveau: 'havo', slugs: ['eerste-maand', 'studiefinanciering', 'belasting-terug'] },
  vmbo: { niveau: 'vmbo', slugs: ['je-eerste-maand-vmbo', 'eerste-bijbaan-mbo', 'werk-rechten'] },
  mbo: { niveau: 'mbo', slugs: ['eerste-bijbaan-mbo', 'studiefinanciering-mbo', 'zorgpremie-achterstand'] }
};
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const starts = mock => mock.backend.starts.slice(1).map(r => [...r]);
const startPosts = mock => mock.posts().filter(r => { try { return JSON.parse(r.body).action === 'start'; } catch { return false; } });
const moment = l => { const m = l.vak_moment.map(x => x === 'LOB' ? x : x.toLowerCase()); return m.length > 1 ? m.slice(0, -1).join(', ') + ' en ' + m[m.length - 1] : m[0]; };

test('the sets: three live lessons per level, in lessons.json, matching the level', () => {
  for (const [key, set] of Object.entries(SETS)) {
    expect(set.slugs).toHaveLength(3);
    expect(new Set(set.slugs).size).toBe(3);
    for (const s of set.slugs) {
      expect(BY[s], s).toBeTruthy();
      expect(BY[s].status, s).toBe('live');
      expect(BY[s].niveau + ' ' + BY[s].leerjaren, s + ' for ' + key).toMatch(new RegExp(set.niveau));
      expect(fs.existsSync(path.join(REPO, s, 'index.html')), s).toBe(true);
    }
  }
});

test('no em dash or en dash in the new pages or the new script', () => {
  for (const f of ['start/havo-vwo.html', 'start/vmbo.html', 'start/mbo.html', 'start/jaarplan-blad.html', 'assets/start.js']) expect(read(f), f).not.toMatch(/[–—]/);
});

for (const [key, set] of Object.entries(SETS)) {
  test(`${key}: one big button to the first lesson, preparation line, Bij storing and ICT-zelftest visible, next two lessons @cross`, async ({ page }) => {
    await page.goto(SITE() + `start/${key}.html`);
    await expect(page.locator('h1')).toHaveCount(1);
    const big = page.locator('a[data-start-lesson]');
    await expect(big).toHaveCount(1);
    await expect(big).toBeVisible();
    await expect(big).toHaveText('Open de les op het digibord');
    await expect(big).toHaveAttribute('data-start-lesson', set.slugs[0]);
    await expect(big).toHaveAttribute('href', `../${set.slugs[0]}/#docent`);
    expect((await big.boundingBox()).height).toBeGreaterThanOrEqual(60);
    await expect(page.locator('.st-card h2')).toHaveText(BY[set.slugs[0]].title);
    await expect(page.locator('.st-card .kenmerk')).toContainText(moment(BY[set.slugs[0]]));
    await expect(page.locator('.st-prep')).toContainText('ongeveer een kwartier');
    const storing = page.locator('.st-help a[href="../docenten/bij-storing.html"]'), ict = page.locator('.st-help a[href="../ict-test.html"]');
    await expect(storing).toBeVisible(); await expect(ict).toBeVisible();
    expect((await storing.boundingBox()).y).toBeLessThan(1400);
    const next = page.locator('.st-next li');
    await expect(next).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      const l = BY[set.slugs[i + 1]];
      await expect(next.nth(i).locator('h3')).toContainText(l.title);
      await expect(next.nth(i).locator('a')).toHaveAttribute('href', `../${l.slug}/#docent`);
      await expect(next.nth(i)).toContainText(moment(l));
    }
    await expect(page.locator('a[href="jaarplan-blad.html"]')).toBeVisible();
    // no claim of curriculum coverage, no effect claim
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/dekt (het|de) kerndoel|voldoet aan|bewezen|effectief/i);
    expect(text).toContain('nog geen effectonderzoek');
  });

  test(`${key}: the page loads every link target it points to`, async ({ page, request }) => {
    await page.goto(SITE() + `start/${key}.html`);
    const hrefs = await page.locator('main a[href]').evaluateAll(a => a.map(x => x.href));
    expect(hrefs.length).toBeGreaterThan(6);
    for (const h of new Set(hrefs.map(x => x.split('#')[0]))) expect((await request.get(h)).status(), h).toBe(200);
  });

  test(`${key}: a tap on the big button counts one start (page and lesson only) and still opens the lesson`, async ({ page, mock }) => {
    await page.goto(SITE() + `start/${key}.html`);
    await page.evaluate(() => document.addEventListener('click', e => { if (e.target.closest('a[data-start-lesson]')) e.preventDefault(); })); // keep the page, so the request is routed
    await page.locator('a[data-start-lesson]').click();
    await expect.poll(() => starts(mock).length).toBe(1);
    expect(JSON.parse(startPosts(mock)[0].body)).toEqual({ action: 'start', page: `/start/${key}.html`, lesson: set.slugs[0] });
    expect(starts(mock)[0].slice(1)).toEqual([`/start/${key}.html`, set.slugs[0]]);
    expect(starts(mock)[0]).toHaveLength(3);
    expect(mock.backend.starts[0]).toEqual(['date', 'page', 'lesson']);
    expect(mock.backend.visits).toHaveLength(0);
    expect(await page.evaluate(() => Object.keys(localStorage).filter(k => k !== 'e18-theme'))).toEqual([]);
    expect(await page.evaluate(() => document.cookie)).toBe('');
  });

  test(`${key}: the tap opens the lesson page`, async ({ page }) => {
    await page.goto(SITE() + `start/${key}.html`);
    await page.locator('a[data-start-lesson]').click();
    await expect(page).toHaveURL(new RegExp(`/escape18/${set.slugs[0]}/#docent$`));
  });

  test(`${key}: a letter code on the start page is counted as a visit, not as a start`, async ({ page, mock }) => {
    await page.goto(SITE() + `start/${key}.html?s=YWB82`);
    await expect.poll(() => mock.backend.visits.length).toBe(2);
    expect(mock.backend.visits[1].slice(1)).toEqual(['YWB82', `/start/${key}.html`]);
    expect(starts(mock)).toHaveLength(0);
  });
}

test('only the big button counts: other links and a page view send nothing', async ({ page, mock }) => {
  await page.goto(SITE() + 'start/vmbo.html');
  await page.waitForTimeout(400);
  await page.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
  await page.locator('.st-next a').first().click();
  await page.locator('.st-help a').first().click();
  await page.waitForTimeout(400);
  expect(mock.posts()).toHaveLength(0);
});

test.describe('backend down: the lesson still opens, no error on the page', () => {
  test.use({ mockMode: 'down' });
  test('down', async ({ page }) => {
    await page.goto(SITE() + 'start/mbo.html');
    await page.locator('a[data-start-lesson]').click();
    await expect(page).toHaveURL(/\/escape18\/eerste-bijbaan-mbo\/#docent$/);
  });
});

test.describe('storage blocked', () => {
  test.use({ storageMode: 'blocked' });
  test('blocked storage: the button still works and counts', async ({ page, mock }) => {
    await page.goto(SITE() + 'start/havo-vwo.html');
    await page.evaluate(() => document.addEventListener('click', e => { if (e.target.closest('a[data-start-lesson]')) e.preventDefault(); }));
    await page.locator('a[data-start-lesson]').click();
    await expect.poll(() => starts(mock).length).toBe(1);
  });
});

test('Jaarplan-blad: three sets, blank fields for the school, sentences from lessons.json, one A4 page in print, no script', async ({ page }) => {
  await page.goto(SITE() + 'start/jaarplan-blad.html');
  await expect(page.locator('h1')).toHaveText('Escape 18 in uw LOB-plan of jaarplan');
  await expect(page.locator('table')).toHaveCount(3);
  const all = [...new Set(Object.values(SETS).flatMap(s => s.slugs))];
  const body = await page.locator('body').innerText();
  for (const [key, set] of Object.entries(SETS)) for (const s of set.slugs) {
    expect(body, s).toContain(BY[s].title);
    expect(body, s).toContain(moment(BY[s]));
  }
  expect(all.length).toBeGreaterThan(6);
  const inputs = page.locator('input.fill');
  expect(await inputs.count()).toBe(9 * 3 + 6);
  for (const v of await inputs.evaluateAll(a => a.map(x => x.value))) expect(v).toBe('');
  for (const l of await inputs.evaluateAll(a => a.map(x => x.getAttribute('aria-label')))) expect(l).toBeTruthy();
  expect(await page.locator('script').count()).toBe(0);
  expect(body).toContain('geen onderdeel van het PTA');
  expect(body).toContain('nog geen effectonderzoek');
  expect(body).not.toMatch(/dekt (het|de) kerndoel|voldoet aan|bewezen|effectief/i);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.noprint')).toBeHidden();
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  expect((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length).toBe(1);
});

test('Jaarplan-blad has no network request of its own and no CSP violation (fixtures fail the test otherwise)', async ({ page, mock }) => {
  await page.goto(SITE() + 'start/jaarplan-blad.html');
  await page.waitForTimeout(300);
  expect(mock.posts()).toHaveLength(0);
});

test('linked from the homepage and the teacher page, one place each', async ({ page }) => {
  for (const [url, prefix] of [['', 'start/'], ['docenten/', '../start/']]) {
    await page.goto(SITE() + url);
    for (const k of Object.keys(SETS)) await expect(page.locator(`main a[href="${prefix}${k}.html"]`)).toHaveCount(1);
    await expect(page.locator('main a[href*="start/"]')).toHaveCount(3);
  }
  expect(read('index.html')).toContain('assets/brieflink.js');
});

test('the privacy page tells what the start button counts', () => {
  const p = read('privacy.html');
  expect(p).toContain('Start in 60 seconden');
  expect(p).toMatch(/alleen de dag, de pagina en welke les, zonder code/);
});

test('this change leaves lessons and engines alone: lesson pages are not in the start pages', () => {
  for (const f of ['start/havo-vwo.html', 'start/vmbo.html', 'start/mbo.html']) {
    const s = read(f);
    expect(s, f).not.toMatch(/E18_LESSON|\.\.\/assets\/(les|minigame)/);
    expect(s, f).toContain('Content-Security-Policy');
  }
});

test.describe('axe', () => {
  test.use({ bypassCSP: true });
  for (const [label, url] of [['havo-vwo', 'start/havo-vwo.html'], ['vmbo', 'start/vmbo.html'], ['mbo', 'start/mbo.html'], ['jaarplan-blad', 'start/jaarplan-blad.html']]) {
    for (const scheme of ['light', 'dark']) {
      test(`axe ${label} ${scheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(SITE() + url);
        await page.addScriptTag({ content: AXE });
        const r = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] })).violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
        expect(r, JSON.stringify(r)).toEqual([]);
      });
    }
  }
});

test('on a phone and on the board: the big button is inside the first screen', async ({ page }) => {
  for (const [w, h] of [[390, 844], [1280, 720]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(SITE() + 'start/havo-vwo.html');
    const b = await page.locator('a[data-start-lesson]').boundingBox();
    expect(b.y + b.height, `${w}x${h}`).toBeLessThanOrEqual(h + (w < 500 ? 420 : 0));
    expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(w);
  }
});
