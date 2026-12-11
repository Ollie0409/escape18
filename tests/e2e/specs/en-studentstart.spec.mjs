// Your first month as a student (11 Dec 2026): English edition of studentstart for first-year international students in the Netherlands
// (EUR Eurekaweek and other introductions), run by a student mentor. Unlisted and noindex (same unchanged template as the Dutch lesson)
// until it is offered after the school pilot. Rules only from official pages (government.nl, Rotterdam, EUR, Study in NL, Belastingdienst,
// DUO, IND; one Dutch Rijksoverheid page for the CAK letter); the TER in room 4 is fictional because BSA norms differ per programme.
// Own lock code 5326 (5349 before the review of 11 Dec 2026, which made lock clues 3 and 4 test the room's rule).
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const PAGE = 'en/studentstart';
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.length, 0);

test('en/studentstart: noindex, not listed anywhere, English, official sources only, fictional TER, no Dutch read aid', async ({ page }) => {
  const html = fs.readFileSync(REPO + '/' + PAGE + '/index.html', 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html', 'en/index.html', 'en/lessons.html', 'en/teachers.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toMatch(/studentstart\//);
  await page.goto(SITE() + PAGE + '/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#e18-ra-toggle')).toHaveCount(0);
  const L = await lessonData(page);
  expect(L.lang).toBe('en');
  expect(L.title).toBe('Your first month as a student');
  expect(L.teacher.level).toBe('First-year international students (hbo and university)');
  const urls = Object.values(L.sources).map(s => s.url);
  expect(urls.length).toBeGreaterThan(14);
  for (const u of urls) expect(u, u).toMatch(/^https:\/\/(www\.government\.nl|www\.rotterdam\.nl|www\.eur\.nl|www\.studyinnl\.org|www\.belastingdienst\.nl|www\.rijksoverheid\.nl|duo\.nl|ind\.nl)\//);
  for (const s of Object.values(L.sources)) expect(s.checked).toBe('2026-12-11');
  const txt = JSON.stringify(L);
  for (const s of ['within 5 days after you arrive', 'non-resident (RNI)', 'Studentenafspraak gemeente', 'Your EHIC is then not enough', 'only for people with Dutch health insurance',
    'Take out insurance as soon as possible', 'at least 32 hours a month', 'generally cannot get student finance', '€ 335.10', '€ 134.45', 'at least 50 percent of your credits each study year',
    'Teaching and Examination Regulations (TER)']) expect(txt, s).toContain(s);
  expect(L.rooms[3].docs.ter.kind).toContain('(fictional)');
  for (const bad of ['56 hours a month as', 'premium of €', 'You have 3 months to take insurance', 'Her EHIC was fine', '\u2014', '\u2013']) expect(txt, bad).not.toContain(bad);
  // review 11 Dec 2026 (M2, S17): own template studentstart.html.tpl, teams led by a mentor; the stop meta matches the plan (29)
  expect(html).toContain('<meta name="e18-stop" content="29">');
  expect(L.teacher.plan.find(p => 'at' in p).at).toBe(29);
  const ui = html.slice(html.indexOf('const en = {'), html.indexOf('site: {', html.indexOf('const en = {')));
  for (const s of ['Play with your team on one screen', 'your mentor keeps the time', 'Talk about it with your team', 'phone or laptop']) expect(ui, s).toContain(s);
  for (const bad of ['Play in pairs', 'Chromebook:', 'your partner', 'Your teacher']) expect(ui, bad).not.toContain(bad);
});

test('en/studentstart: mentor Yes, a team plays every room with wrong answers and hints first, lock 5326 opens, events stored', async ({ page, context, mock }) => {
  const t = await teacherStart(page, PAGE);
  expect(t.link).toContain('/en/studentstart/?klas=' + t.code);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.slug).toBe('studentstart');
  expect(L.rooms.map(R => R.digit).join('')).toBe('5326');
  const seen = await playLesson(p, L, { wrongFirst: true, hints: true, lockWrong: 1, feedback: true });
  expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
  expect(seen).toContain('lock');
  expect(seen[seen.length - 1]).toBe('win');
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.session !== mock.backend.events()[0].session);
  const ans = ev.filter(e => e.type === 'answer');
  expect(new Set(ans.map(e => e.data.q))).toEqual(new Set(L.rooms.flatMap(R => R.questions.map(Q => Q.id))));
  expect(ans).toHaveLength(nQ(L));
  expect(ans.every(e => e.data.first === false)).toBe(true);
  expect(ans.some(e => e.data.hint)).toBe(true);
  expect(ev.filter(e => e.type === 'lock' && e.data.opened)).toHaveLength(1);
  expect(ev.filter(e => e.type === 'lock' && !e.data.opened).length).toBeGreaterThanOrEqual(1);
  expect(new Set(ev.map(e => e.product))).toEqual(new Set(['escape18-studentstart']));
  const start = ev.find(e => e.type === 'start');
  expect(start && start.data.lang).toBe('en');
  expect(mock.posts().every(r => !/"ignored":[1-9]/.test(r.response || ''))).toBe(true);
});

test('en/studentstart: the lock code is unique across all lessons in src/lesdata', () => {
  const dir = REPO + '/tools/lesfabriek/src/lesdata/';
  const codes = fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'en__studentstart.json')
    .map(f => JSON.parse(fs.readFileSync(dir + f, 'utf8')).rooms.map(R => R.digit).join(''));
  expect(codes).not.toContain('5326');
});

test('en/studentstart: English mentor kit with the English code; the Dutch kit names the English edition', async () => {
  const pdf = f => execFileSync('pdftotext', ['-q', REPO + '/' + f, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  const m = pdf(PAGE + '/mentor.pdf'), k = pdf(PAGE + '/mentorkaart.pdf'), tl = pdf(PAGE + '/turflijst.pdf'), sb = pdf(PAGE + '/scorebord.pdf'), o = pdf(PAGE + '/organisers.pdf');
  expect(m).toContain('5326');
  expect(m).toContain('Tally.');
  expect(k).toContain('Do not tally yet');
  expect(tl).toContain('after the end check');
  expect(sb).not.toMatch(/Time \(min/);
  for (const t of [m, k, tl, sb, o]) for (const bad of ['5349', '5431', '\u2014', '\u2013']) expect(t, bad).not.toContain(bad);
  for (const f of ['studentstart/mentor.pdf', 'studentstart/organisatoren.pdf', 'studentstart/docent.pdf']) {
    const t = pdf(f);
    expect(t, f).not.toContain('Engelse versie is er nog niet');
    expect(t, f).toContain('Your first month as a student');
  }
});

test('en/studentstart: Rooms on paper (backup PDF) with the mentor-only answer page, linked from the mentor screen', async ({ page }) => {
  const pdf = (f, a, z) => execFileSync('pdftotext', ['-q', ...(a ? ['-f', String(a), '-l', String(z)] : []), REPO + '/' + PAGE + '/' + f, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  const L = JSON.parse(fs.readFileSync(REPO + '/tools/lesfabriek/src/lesdata/en__studentstart.json', 'utf8'));
  const n = L.rooms.length;
  expect(execFileSync('pdfinfo', [REPO + '/' + PAGE + '/rooms-on-paper.pdf'], { encoding: 'utf8' })).toMatch(new RegExp('Pages:\\s+' + (n + 2)));
  const student = pdf('rooms-on-paper.pdf', 1, n + 1), key = pdf('rooms-on-paper.pdf', n + 2, n + 2);
  expect(student).toContain('Rooms on paper');
  for (const R of L.rooms) {
    expect(student, R.title).toContain(R.title);
    for (const Q of R.questions) { expect(student, Q.prompt).toContain(Q.prompt); for (const o of Q.options || []) expect(student, o[1]).toContain(o[1]); }
  }
  expect(student).not.toContain('5326');
  expect(student).not.toContain('DO NOT HAND OUT');
  expect(key).toContain('DO NOT HAND OUT');
  expect(key).toContain('5326');
  for (const t of [student, key]) for (const bad of ['—', '–', '5431']) expect(t, bad).not.toContain(bad);
  const m = pdf('mentor.pdf');
  expect(m).toContain('rooms-on-paper.pdf');
  expect(m).not.toContain('Rooms on paper (students)');
  const t = await teacherStart(page, PAGE);
  await expect(page.locator('#tmat a[href="rooms-on-paper.pdf"]')).toHaveCount(1);
});
