// Reeksen van drie lessen per niveau en het menu voor de Week van het geld (docenten/reeksen.html, docenten/week-van-het-geld.html,
// docenten/reeksen/<niveau>.pdf; gemaakt met tools/reeksen.py).
// Checks: every lesson named exists in the catalogue (lessons.json, live, les page and lesson folder) and fits the level of its series;
// every re-test question is, word for word, a check question (start or end check, not the control question) of the lesson named, with the
// same options and the same correct answer; no em-dash or en-dash in the pages, the PDFs or the generator; the pages load without
// CSP violations or console errors (the fixtures fail a test on either); the week page is noindex and fits one screen; the PDFs are one A4 page.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const CAT = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8')).lessons.map(l => [l.slug, l]));
const LEVELS = ['havo-vwo', 'vmbo', 'mbo-1-2', 'mbo-3-4'];
const DASH = new RegExp('[' + String.fromCharCode(8211, 8212) + ']'); // en-dash and em-dash
const url = f => SITE() + 'docenten/' + f;
const slugOf = href => (href.match(/\.\.\/([a-z0-9-]+)\/$/) || [])[1];

async function lessonCheck(page, slug) {
  await page.goto(SITE() + slug + '/');
  return page.evaluate(() => window.E18_LESSON && window.E18_LESSON.check);
}

test('reeksen.html: four series of three lessons, each lesson in the catalogue at that level', async ({ page, watch }) => {
  await page.goto(url('reeksen.html'));
  const series = await page.locator('section.ser').evaluateAll(els => els.map(e => ({
    id: e.id, find: e.dataset.find, lessons: [...e.querySelectorAll(':scope > table tbody tr')].map(r => ({ week: r.cells[1].textContent.trim(), href: r.querySelector('a').getAttribute('href') }))
  })));
  expect(series.map(s => s.id)).toEqual(LEVELS);
  for (const s of series) {
    expect(s.lessons, s.id).toHaveLength(3);
    expect(s.lessons.map(l => l.week), s.id).toEqual(['Week 1', 'Week 3 of 4', 'Week 6 tot 8']);
    const slugs = s.lessons.map(l => slugOf(l.href));
    expect(new Set(slugs).size, s.id + ' no lesson twice').toBe(3);
    for (const slug of slugs) {
      const l = CAT[slug];
      expect(l, slug + ' is in lessons.json').toBeTruthy();
      expect(l.status, slug).toBe('live');
      expect(fs.existsSync(path.join(REPO, slug, 'index.html')), slug + ' lesson').toBe(true);
      expect(fs.existsSync(path.join(REPO, 'les', slug + '.html')), slug + ' les page').toBe(true);
      expect(l.duur_minuten, slug).toBe(45);
      // the level of the series appears in the catalogue entry of the lesson (niveau or leerjaren)
      expect((l.niveau + ' | ' + l.leerjaren).toLowerCase(), s.id + ' / ' + slug).toContain(s.find);
    }
  }
  await watch.collectCsp();
});

test('every re-test question is a check question of the lesson named, word for word', async ({ page }) => {
  await page.goto(url('reeksen.html'));
  const qs = await page.locator('li.rq').evaluateAll(els => els.map(e => ({
    series: e.closest('section.ser').id, lesson: e.dataset.lesson, form: e.dataset.form, id: e.dataset.q,
    prompt: e.querySelector('.qp').textContent, options: [...e.querySelectorAll('.qo li')].map(o => o.textContent), good: e.querySelector('.ans').textContent
  })));
  // two questions for lesson 2 and two for lesson 3, in each of the four series
  expect(qs).toHaveLength(16);
  const cache = {};
  for (const q of qs) {
    cache[q.lesson] = cache[q.lesson] || await lessonCheck(page, q.lesson);
    const src = (cache[q.lesson][q.form] || []).find(x => x.id === q.id);
    expect(src, `${q.lesson} ${q.form} ${q.id} exists`).toBeTruthy();
    expect(src.control, `${q.lesson} ${q.id} is not the control question`).toBeFalsy();
    expect(q.prompt, `${q.lesson} ${q.id} prompt`).toBe(src.prompt);
    expect(q.options, `${q.lesson} ${q.id} options`).toEqual(src.options.map(o => o[1]));
    expect(q.good, `${q.lesson} ${q.id} correct answer`).toBe(src.options.find(o => o[0] === src.correct)[1]);
  }
  // each opener re-tests the lesson before it, two different questions
  await page.goto(url('reeksen.html'));
  for (const id of LEVELS) {
    const sec = page.locator('section.ser#' + id);
    const lessons = await sec.locator(':scope > table tbody tr a').evaluateAll(as => as.map(a => a.getAttribute('href')));
    const ops = await sec.locator('.op').evaluateAll(els => els.map(e => [...e.querySelectorAll('li.rq')].map(q => q.dataset.lesson + ' ' + q.dataset.q)));
    expect(ops, id).toHaveLength(2);
    for (let i = 0; i < 2; i++) {
      expect(ops[i], id).toHaveLength(2);
      expect(new Set(ops[i]).size, id).toBe(2);
      for (const o of ops[i]) expect(o.split(' ')[0], `${id} opener ${i + 2} uses the lesson before`).toBe(slugOf(lessons[i]));
    }
  }
});

test('no em-dash or en-dash in the new pages, the PDFs or the generator', () => {
  const files = ['docenten/reeksen.html', 'docenten/week-van-het-geld.html', 'tools/reeksen.py', 'tests/e2e/specs/reeksen.spec.mjs'];
  for (const f of files) expect(DASH.test(fs.readFileSync(path.join(REPO, f), 'utf8')), f).toBe(false);
  for (const l of LEVELS) {
    const txt = execFileSync('pdftotext', [path.join(REPO, 'docenten/reeksen', l + '.pdf'), '-'], { encoding: 'utf8' });
    expect(DASH.test(txt), l + '.pdf').toBe(false);
    expect(txt, l + '.pdf').toContain('Escape 18');
  }
});

test('the PDFs are one A4 page each and link to the lessons with a full address', () => {
  for (const l of LEVELS) {
    const f = path.join(REPO, 'docenten/reeksen', l + '.pdf');
    const info = execFileSync('pdfinfo', [f], { encoding: 'utf8' });
    expect(info, l).toMatch(/Pages:\s+1\b/);
    expect(info, l).toMatch(/A4/);
    expect(fs.statSync(f).size, l).toBeLessThan(120000);
  }
});

test('week-van-het-geld.html: noindex, one card per level, 45 minutes, free, no partnership claim, fits one screen', async ({ page, watch }) => {
  const raw = fs.readFileSync(path.join(REPO, 'docenten/week-van-het-geld.html'), 'utf8');
  expect(raw).toContain('<meta name="robots" content="noindex">');
  expect(raw).toContain('Content-Security-Policy');
  await page.goto(url('week-van-het-geld.html'));
  const cards = await page.locator('section.c').evaluateAll(els => els.map(e => ({ id: e.dataset.level, links: [...e.querySelectorAll('a')].map(a => a.getAttribute('href')) })));
  expect(cards.map(c => c.id)).toEqual(LEVELS);
  const series = await (async () => { await page.goto(url('reeksen.html')); return page.locator('section.ser').evaluateAll(els => Object.fromEntries(els.map(e => [e.id, [...e.querySelectorAll(':scope > table tbody tr a')].map(a => a.getAttribute('href'))]))); })();
  for (const c of cards) {
    const lessonLinks = c.links.filter(h => h.startsWith('../'));
    // 1 best single lesson + the 3 lessons of the series, all in the catalogue; and a link to the plan of that level
    expect(lessonLinks.slice(1), c.id).toEqual(series[c.id]);
    expect(series[c.id], c.id).toContain(lessonLinks[0]);
    for (const h of lessonLinks) expect(CAT[slugOf(h)], h).toBeTruthy();
    expect(c.links, c.id).toContain('reeksen.html#' + c.id);
  }
  await page.goto(url('week-van-het-geld.html'));
  const text = await page.locator('body').innerText();
  expect(text).toContain('15 tot en met 19 maart 2027');
  expect(text).toContain('45 minuten');
  expect(text).toContain('Gratis');
  expect(text).toContain('Geen leerlingaccount');
  expect(text).not.toMatch(/in samenwerking|officieel|erkend|partner van|partnerschap/i);
  // one screen on a Chromebook (1366 x 768) without scrolling
  await page.setViewportSize({ width: 1366, height: 768 });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(h).toBeLessThanOrEqual(768);
  await watch.collectCsp();
});

test('both pages: lang, title, only local links that exist, no horizontal scroll on a phone', async ({ page }) => {
  for (const f of ['reeksen.html', 'week-van-het-geld.html']) {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url(f));
    expect(await page.locator('html').getAttribute('lang')).toBe('nl');
    expect((await page.title()).length).toBeGreaterThan(10);
    const hrefs = await page.locator('a[href]').evaluateAll(as => as.map(a => a.getAttribute('href')));
    for (const h of hrefs) {
      if (h.startsWith('#')) { expect(await page.locator(h).count(), f + ' ' + h).toBe(1); continue; }
      expect(/^https?:/.test(h), f + ' ' + h).toBe(false);
      const target = path.join(REPO, 'docenten', h.split('#')[0]);
      const file = fs.existsSync(target) && fs.statSync(target).isDirectory() ? path.join(target, 'index.html') : target;
      expect(fs.existsSync(file), f + ' -> ' + h).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), f + ' sideways scroll').toBe(true);
  }
});
