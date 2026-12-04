// Samenwonen en kosten delen (4 Dec 2026, overzichtschat 16:10): topic-engine lesson for the sociaal-maatschappelijke dimensie of mbo
// burgerschap. Unlisted and noindex until review. Facts only from Belastingdienst, Rijksoverheid and Nibud.
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'samenwonen';
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.length, 0);

test('samenwonen: noindex, not listed anywhere, Leeshulp, sources only Belastingdienst, Rijksoverheid and Nibud', async ({ page }) => {
  const html = fs.readFileSync(REPO + '/' + SLUG + '/index.html', 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toMatch(/samenwonen\//);
  await page.goto(SITE() + SLUG + '/');
  await expect(page.locator('#e18-ra-toggle')).toBeVisible();
  const L = await lessonData(page);
  expect(L.title).toBe('Samenwonen en kosten delen');
  const urls = Object.values(L.sources).map(s => s.url);
  expect(urls.length).toBeGreaterThan(8);
  for (const u of urls) expect(u, u).toMatch(/^https:\/\/www\.(belastingdienst\.nl|rijksoverheid\.nl|nibud\.nl)\//);
  for (const s of Object.values(L.sources)) expect(s.checked).toBe('2026-12-04');
  const txt = JSON.stringify(L);
  for (const s of ['uiterlijk 5 dagen na je verhuizing', 'naar verhouding van jullie inkomen', 'medebewoner', 'toeslagpartners', 'Praat eerst met elkaar']) expect(txt, s).toContain(s);
  for (const bad of ['hoofdelijk', 'Tikkie']) expect(txt, bad).not.toContain(bad);
});

test('samenwonen: teacher Ja, a pair plays every room, lock 5342, backend gets each answer once', async ({ page, context, mock }) => {
  const t = await teacherStart(page, SLUG);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.slug).toBe(SLUG);
  expect(L.rooms.map(R => R.digit).join('')).toBe('5342');
  const seen = await playLesson(p, L, { feedback: true });
  expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.session !== mock.backend.events()[0].session);
  expect(ev.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
  expect(ev.filter(e => e.type === 'lock' && e.data.opened)).toHaveLength(1);
  expect(new Set(ev.map(e => e.product))).toEqual(new Set(['escape18-' + SLUG]));
  expect(mock.posts().every(r => !/"ignored":[1-9]/.test(r.response || ''))).toBe(true);
});

test('samenwonen: docent.pdf has the lesson plan, the toeslag rules and the contact line', async () => {
  const t = execFileSync('pdftotext', ['-q', REPO + '/' + SLUG + '/docent.pdf', '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  for (const s of ['Samenwonen en kosten delen', 'toeslagpartner', 'Vragen of een fout gevonden? olivierrunge@gmail.com']) expect(t, s).toContain(s);
});
