// Je eerste maand als student (11 Dec 2026): topic-engine lesson for first-year hbo and wo students (EUR Eurekaweek and other
// introductions), run by a student mentor. Unlisted and noindex until it is offered after the school pilot. Rules only from the
// Rijksoverheid, DUO, the Belastingdienst and the Fraudehelpdesk; the OER in room 4 is fictional because bsa norms differ per programme.
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'studentstart';
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.length, 0);

test('studentstart: noindex, not listed anywhere, Leeshulp, official sources only, fictional OER', async ({ page }) => {
  const html = fs.readFileSync(REPO + '/' + SLUG + '/index.html', 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toMatch(/studentstart\//);
  await page.goto(SITE() + SLUG + '/');
  await expect(page.locator('#e18-ra-toggle')).toBeVisible();
  const L = await lessonData(page);
  expect(L.title).toBe('Je eerste maand als student');
  expect(L.teacher.level).toBe('Eerstejaars studenten (hbo en wo)');
  const urls = Object.values(L.sources).map(s => s.url);
  expect(urls.length).toBeGreaterThan(9);
  for (const u of urls) expect(u, u).toMatch(/^https:\/\/(www\.rijksoverheid\.nl|duo\.nl|www\.belastingdienst\.nl|www\.fraudehelpdesk\.nl)\//);
  for (const s of Object.values(L.sources)) expect(s.checked).toBe('2026-12-11');
  const txt = JSON.stringify(L);
  for (const s of ['uiterlijk 5 dagen na je verhuisdag', 'vanaf de 1e maand nadat je 18 bent geworden', 'binnen 4 weken door in Mijn toeslagen', '€ 335,10', '€ 134,45', 'onderwijs- en examenregeling (OER)']) expect(txt, s).toContain(s);
  expect(L.rooms[3].docs.oer.kind).toContain('(verzonnen)');
  for (const bad of ['word je 18', '—', '–']) expect(txt, bad).not.toContain(bad);
});

test('studentstart: mentor Ja, a team plays every room, lock 5437, backend gets each answer once', async ({ page, context, mock }) => {
  const t = await teacherStart(page, SLUG);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.slug).toBe(SLUG);
  expect(L.rooms.map(R => R.digit).join('')).toBe('5437');
  const seen = await playLesson(p, L, { feedback: true });
  expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.session !== mock.backend.events()[0].session);
  expect(ev.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
  expect(ev.filter(e => e.type === 'lock' && e.data.opened)).toHaveLength(1);
  expect(new Set(ev.map(e => e.product))).toEqual(new Set(['escape18-' + SLUG]));
  expect(mock.posts().every(r => !/"ignored":[1-9]/.test(r.response || ''))).toBe(true);
});

test('studentstart: docent.pdf has the title, the code and the contact line', async () => {
  const t = execFileSync('pdftotext', ['-q', REPO + '/' + SLUG + '/docent.pdf', '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  for (const s of ['Je eerste maand als student', '5437', 'Vragen of een fout gevonden? olivierrunge@gmail.com']) expect(t, s).toContain(s);
});
