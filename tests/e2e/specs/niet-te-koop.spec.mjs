// Niet te koop (11 Dec 2026): hidden topic-engine lesson on money mules (geldezels) and online fraud, ages 15 to 20. Unlisted and noindex until
// police, Halt or a lawyer has checked the content and Olivier agrees. Facts only from official pages (politie.nl, halt.nl, nvb.nl,
// veiligbankieren.nl, fraudehelpdesk.nl, om.nl); the bank, shops and people are fictional and labelled "(verzonnen)".
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'niet-te-koop';
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.length, 0);

test('niet-te-koop: noindex, not listed anywhere, Leeshulp, official sources only, fictional parts labelled', async ({ page }) => {
  const html = fs.readFileSync(REPO + '/' + SLUG + '/index.html', 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toMatch(/niet-te-koop/);
  await page.goto(SITE() + SLUG + '/');
  await expect(page.locator('#e18-ra-toggle')).toBeVisible();
  const L = await lessonData(page);
  expect(L.title).toBe('Niet te koop');
  const urls = Object.values(L.sources).map(s => s.url);
  expect(urls.length).toBeGreaterThan(8);
  for (const u of urls) expect(u, u).toMatch(/^https:\/\/(www\.)?(politie\.nl|halt\.nl|nvb\.nl|veiligbankieren\.nl|fraudehelpdesk\.nl|om\.nl)\//);
  for (const s of Object.values(L.sources)) expect(s.checked).toBe('2026-12-11');
  const txt = JSON.stringify(L);
  for (const s of ['0900-8844', '0800-7000', '088 786 7372', 'tot 8 jaar', '12 tot 18 jaar', 'geen strafblad', 'witwassen']) expect(txt, s).toContain(s);
  for (const bad of ['Snapchat', 'Instagram', 'TikTok', 'schuldwitwassen is', 'basisbankrekening', '—', '–']) expect(txt, bad).not.toContain(bad);
  for (const [ri, d, k] of [[0, 'chat', 'name'], [1, 'brief', 'from'], [2, 'eva', 'name'], [2, 'koper', 'name'], [2, 'shop', 'site'], [2, 'belegging', 'name'], [3, 'chatsem', 'name']]) expect(L.rooms[ri].docs[d][k], d).toContain('(verzonnen)');
  expect(L.rooms.flatMap(R => R.questions).filter(q => q.type === 'multi')).toHaveLength(0);
  for (const R of L.rooms) { expect(R.questions).toHaveLength(3); for (const q of R.questions) expect(q.options).toHaveLength(4); }
});

test('niet-te-koop: a pair plays every room right, lock 5832, backend gets each answer once', async ({ page, context, mock }) => {
  const t = await teacherStart(page, SLUG);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.slug).toBe(SLUG);
  expect(L.rooms.map(R => R.digit).join('')).toBe('5832');
  const seen = await playLesson(p, L, { feedback: true });
  expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.session !== mock.backend.events()[0].session);
  expect(ev.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
  expect(ev.filter(e => e.type === 'lock' && e.data.opened)).toHaveLength(1);
  expect(new Set(ev.map(e => e.product))).toEqual(new Set(['escape18-' + SLUG]));
  expect(mock.posts().every(r => !/"ignored":[1-9]/.test(r.response || ''))).toBe(true);
});

test('niet-te-koop: wrong first with hints in every room, one wrong code, then the lock opens', async ({ page, context, mock }) => {
  const t = await teacherStart(page, SLUG);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  const seen = await playLesson(p, L, { wrongFirst: true, hints: true, lockWrong: 1 });
  expect(seen.filter(v => v === 'intro')).toHaveLength(4);
  expect(seen.filter(v => v === 'lock').length).toBeGreaterThanOrEqual(2);
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.session !== mock.backend.events()[0].session);
  const ans = ev.filter(e => e.type === 'answer');
  expect(ans).toHaveLength(nQ(L));
  expect(ans.every(e => e.data.first === false && e.data.tries === 2 && e.data.hint === true)).toBe(true);
  expect(ev.filter(e => e.type === 'lock').map(e => e.data.opened)).toEqual([false, true]);
});

test('niet-te-koop: docent.pdf has the title, the code and the contact line', async () => {
  const t = execFileSync('pdftotext', ['-q', REPO + '/' + SLUG + '/docent.pdf', '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  for (const s of ['Niet te koop', '5832', 'Vragen of een fout gevonden? olivierrunge@gmail.com']) expect(t, s).toContain(s);
});
