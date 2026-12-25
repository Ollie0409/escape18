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
  for (const bad of ['word je 18', 'Zorgzaam', '—', '–']) expect(txt, bad).not.toContain(bad);
  // review 11 Dec 2026 (M2, S17): own template studentstart.html.tpl, teams led by a mentor; the stop meta matches the plan (29)
  expect(html).toContain('<meta name="e18-stop" content="29">');
  expect(L.teacher.plan.find(p => 'at' in p).at).toBe(29);
  for (const s of ['Speel met je team op één scherm', 'je mentor let op de tijd', 'Praat erover met je team', 'telefoon of laptop']) expect(html, s).toContain(s);
  for (const bad of ['tweeën', 'Chromebook:', 'met je buur', 'Zeg je plan tegen']) expect(html.slice(html.indexOf('const nl = {'), html.indexOf('site: {')), bad).not.toContain(bad);
});

test('studentstart: mentor Ja, a team plays every room, lock 5431, backend gets each answer once', async ({ page, context, mock }) => {
  const t = await teacherStart(page, SLUG);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.slug).toBe(SLUG);
  expect(L.rooms.map(R => R.digit).join('')).toBe('5431');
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
  for (const s of ['Je eerste maand als student', '5431', 'Vragen of een fout gevonden? olivierrunge@gmail.com']) expect(t, s).toContain(s);
});

test('studentstart: mentor kit (review 11 Dec 2026): code, no insurer brand, tally after the end check, no time column', async () => {
  const pdf = f => execFileSync('pdftotext', ['-q', REPO + '/' + SLUG + '/' + f, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  const m = pdf('mentor.pdf'), k = pdf('mentorkaart.pdf'), tl = pdf('turflijst.pdf'), sb = pdf('scorebord.pdf');
  expect(m).toContain('5431');
  for (const t of [m, k, tl, sb, pdf('organisatoren.pdf')]) for (const bad of ['Zorgzaam', '5437', '—', '–']) expect(t, bad).not.toContain(bad);
  expect(m).toContain('Turven.');
  expect(m).not.toContain('Turf per onderwerp');
  expect(k).toContain('Nog niet turven');
  expect(tl).toContain('na de eindcheck');
  expect(sb).not.toContain('Tijd (min:sec)');
});

test('studentstart: Kamers op papier (backup PDF): rooms, questions, lock digits, mentor-only answer page, linked from the mentor screen', async ({ page }) => {
  const pdf = (f, a, z) => execFileSync('pdftotext', ['-q', ...(a ? ['-f', String(a), '-l', String(z)] : []), REPO + '/' + SLUG + '/' + f, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  const L = JSON.parse(fs.readFileSync(REPO + '/tools/lesfabriek/src/lesdata/' + SLUG + '.json', 'utf8'));
  const n = L.rooms.length;
  expect(execFileSync('pdfinfo', [REPO + '/' + SLUG + '/kamers-op-papier.pdf'], { encoding: 'utf8' })).toMatch(new RegExp('Pages:\\s+' + (n + 2)));
  const student = pdf('kamers-op-papier.pdf', 1, n + 1), key = pdf('kamers-op-papier.pdf', n + 2, n + 2);
  expect(student).toContain('Kamers op papier');
  for (const R of L.rooms) {
    expect(student, R.title).toContain(R.title);
    for (const Q of R.questions) { expect(student, Q.prompt).toContain(Q.prompt); for (const o of Q.options || []) expect(student, o[1]).toContain(o[1]); }
  }
  // the student pages never show the code or a "niet uitdelen" answer sheet; the last page does, marked for the mentor only
  expect(student).not.toContain('5431');
  expect(student).not.toContain('NIET UITDELEN');
  expect(key).toContain('NIET UITDELEN');
  expect(key).toContain('5431');
  expect(key).toContain('Donderdag 2 september 2027');
  expect(key).toContain('€ 200,65');
  for (const t of [student, key]) for (const bad of ['—', '–']) expect(t, bad).not.toContain(bad);
  expect(pdf('mentor.pdf')).toContain('kamers-op-papier.pdf');
  expect(pdf('mentor.pdf')).not.toContain('Kamers op papier (studenten)');
  const t = await teacherStart(page, SLUG);
  await expect(page.locator('#tmat a[href="kamers-op-papier.pdf"]')).toHaveCount(1);
});
