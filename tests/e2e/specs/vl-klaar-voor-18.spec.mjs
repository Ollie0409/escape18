// Klaar voor 18, Flemish demo (11 Dec 2026): topic-engine lesson for the derde graad secundair onderwijs in Flanders (studentenjob and
// Groeipakket, kot, mutualiteit and studietoelage, achteraf betalen). Hidden demo: unlisted and noindex until a Flemish teacher has read
// it and Olivier decides on KlasCement. Rules only from vlaanderen.be, the RSZ (studentatwork.be) and the RIZIV; the credit card, the
// payment services, the letter and the kot contract are fictional and labelled "(verzonnen)".
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'vl-klaar-voor-18';
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.length, 0);

test('vl-klaar-voor-18: noindex, not listed anywhere, Leeshulp, official Belgian sources only, fictional parts labelled', async ({ page }) => {
  const html = fs.readFileSync(REPO + '/' + SLUG + '/index.html', 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toMatch(/vl-klaar-voor-18/);
  await page.goto(SITE() + SLUG + '/');
  await expect(page.locator('#e18-ra-toggle')).toBeVisible();
  const L = await lessonData(page);
  expect(L.title).toBe('Klaar voor 18');
  expect(L.teacher.level).toBe('Derde graad secundair onderwijs (Vlaanderen)');
  const urls = Object.values(L.sources).map(s => s.url);
  expect(urls.length).toBeGreaterThan(8);
  for (const u of urls) expect(u, u).toMatch(/^https:\/\/(www\.vlaanderen\.be|www\.studentatwork\.be|www\.riziv\.fgov\.be)\//);
  for (const s of Object.values(L.sources)) expect(s.checked).toBe('2026-12-11');
  const txt = JSON.stringify(L);
  // verified rules and amounts (read on 11 Dec 2026)
  for (const s of ['650 uur per kalenderjaar', 'tot 80 uur per maand', 'maximaal 2 maanden huur', 'ten vroegste 3 maanden', 'binnen 2 maanden na de ondertekening',
    '€ 5.311,19 op kot en € 3.187,74 niet op kot', 'Minimumtoelage: € 343,20', 'jonger dan 25', '0800 13 500', 'in de regel vanaf 18 jaar']) expect(txt, s).toContain(s);
  // Flemish words, no Dutch-only terms
  for (const s of ['kot', 'mutualiteit', 'studentenjob', 'Groeipakket', 'studietoelage', 'GSM-abonnement', 'My Student at work']) expect(txt, s).toContain(s);
  for (const bad of ['DigiD', 'DUO', 'zorgverzekering', 'zorgtoeslag', 'kinderbijslag', 'havo', 'vwo', 'mbo', 'word je 18', '\u2014', '\u2013']) expect(txt, bad).not.toContain(bad);
  // fictional documents carry "(verzonnen)"
  for (const [ri, d, k] of [[0, 'contract', 'parties'], [1, 'huur', 'parties'], [2, 'beslissing', 'from'], [3, 'kaart', 'parties'], [3, 'overzicht', 'from']]) expect(L.rooms[ri].docs[d][k], d).toContain('(verzonnen)');
  // no multi items (design review: no all-or-nothing items)
  expect(L.rooms.flatMap(R => R.questions).filter(q => q.type === 'multi')).toHaveLength(0);
});

test('vl-klaar-voor-18: a pair plays every room right, lock 3861, backend gets each answer once', async ({ page, context, mock }) => {
  const t = await teacherStart(page, SLUG);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.slug).toBe(SLUG);
  expect(L.rooms.map(R => R.digit).join('')).toBe('3861');
  const seen = await playLesson(p, L, { feedback: true });
  expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
  await waitQueueEmpty(p);
  const ev = mock.backend.events().filter(e => e.session !== mock.backend.events()[0].session);
  expect(ev.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
  expect(ev.filter(e => e.type === 'lock' && e.data.opened)).toHaveLength(1);
  expect(new Set(ev.map(e => e.product))).toEqual(new Set(['escape18-' + SLUG]));
  expect(mock.posts().every(r => !/"ignored":[1-9]/.test(r.response || ''))).toBe(true);
});

test('vl-klaar-voor-18: wrong first with hints in every room, one wrong code, then the lock opens', async ({ page, context, mock }) => {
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

test('vl-klaar-voor-18: docent.pdf has the title, the code and the contact line', async () => {
  const t = execFileSync('pdftotext', ['-q', REPO + '/' + SLUG + '/docent.pdf', '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  for (const s of ['Klaar voor 18', '3861', 'Vragen of een fout gevonden? olivierrunge@gmail.com']) expect(t, s).toContain(s);
});
