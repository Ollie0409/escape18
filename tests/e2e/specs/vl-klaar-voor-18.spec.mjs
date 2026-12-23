// Klaar voor 18, Flemish demo, version 1.3 (23 Dec 2026; 1.2 of 19 Dec 2026): the level of Route 18 v1.3 (the parts of v1.3: vl-v13.spec.mjs) for the derde graad secundair onderwijs in Flanders. The
// infobalie of a youth centre (fictional): four cases (studentenjob and Groeipakket, achteraf betalen, mutualiteit and studietoelage, kot) with
// puzzles in four forms, stars and a rank, "Weet je nog?", the cabinet (code 3861 in the order of the checklist) and the eindbaas after the end
// check. Hidden demo: unlisted and noindex. Its own template (tools/lesfabriek/vl_tpl.py) has Flemish words and sends nothing (expansieplan v2,
// besluit 5 optie a). Facts re-checked on 23 Dec 2026 (docs/expansie/vl-feitencontrole.md); the fictional parts are labelled.
import { test, expect, SITE, playLesson, lessonData, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'vl-klaar-voor-18';
const OFFICIAL = /^https:\/\/(www\.studentatwork\.be|codex\.vlaanderen\.be|assets\.vlaanderen\.be|gpedia\.groeipakket\.be|economie\.fgov\.be|www\.ejustice\.just\.fgov\.be|www\.wikifin\.be|www\.riziv\.fgov\.be|www\.caw\.be|www\.jac\.be|www\.vlaanderen\.be|www\.eba\.europa\.eu|www\.samvzw\.be)\//;

// The teacher screen of this page has no Ja/Nee choice (nothing is sent): start straight away.
async function teacherStartVl(page) {
  await page.goto(SITE() + SLUG + '/#docent');
  await expect(page.locator('[data-act="t-share"]')).toHaveCount(0);
  await expect(page.locator('#tshare')).toContainText('Deze Vlaamse demoles stuurt niets');
  await page.locator('[data-act="t-start"]').click();
  const code = (await page.locator('#tcode').textContent()).trim();
  const link = 'http://' + (await page.locator('#tlink').evaluate(el => [...el.childNodes].filter(n => !(n.classList && n.classList.contains('sr'))).map(n => n.textContent).join(''))).replace(/\s/g, '');
  return { code, link };
}

test('vl-klaar-voor-18: noindex, not listed, sources official and dated, Flemish words, fictional parts labelled, v1.3 data', async ({ page }) => {
  const html = fs.readFileSync(REPO + '/' + SLUG + '/index.html', 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toMatch(/vl-klaar-voor-18/);
  await page.goto(SITE() + SLUG + '/');
  await expect(page.locator('#e18-ra-toggle')).toBeVisible();
  const L = await lessonData(page);
  expect(L.title).toBe('Klaar voor 18');
  expect(L.lessonVersion).toBe('1.9');
  expect(L.teacher.level).toBe('Derde graad secundair onderwijs (Vlaanderen)');
  const srcs = Object.values(L.sources);
  expect(srcs.length).toBeGreaterThanOrEqual(15);
  for (const s of srcs) { expect(s.url, s.url).toMatch(OFFICIAL); expect(s.checked).toBe('2026-12-23'); }
  const txt = JSON.stringify(L);
  // verified rules and amounts (re-checked on 23 Dec 2026)
  for (const s of ['650 uur per kalenderjaar', 'tot 80 uur per maand', 'hoogstens 2 maanden huur', 'ten vroegste 3 maanden', 'binnen 2 maanden na de ondertekening',
    '€ 5.311,19 op kot en € 3.187,74 niet op kot', 'Minimumtoelage: € 343,20', 'jonger dan 25', '0800 13 500', 'Energie, water en telecom tellen niet mee', 'Cash betalen mag niet', 'Onder 18 mag dat niet', 'plus € 40 voor energie en water']) expect(txt, s).toContain(s);
  // Flemish words, no Dutch-only terms
  for (const s of ['kot', 'mutualiteit', 'studentenjob', 'Groeipakket', 'studietoelage', 'gsm-abonnement', 'My Student at work', 'leerkracht', 'verbetersleutel']) expect(txt.toLowerCase(), s).toContain(s.toLowerCase());
  for (const bad of ['DigiD', 'DUO', 'zorgverzekering', 'zorgtoeslag', 'kinderbijslag', 'havo', 'vwo', 'mbo', 'docent']) expect(txt.match(new RegExp('\\b' + bad + '\\w*', bad === 'docent' ? 'i' : '')), bad).toBeNull();
  for (const bad of ['\u2014', '\u2013']) expect(txt.includes(bad), 'dash').toBe(false);
  // 23 Dec 2026: working via interim can be a studentenovereenkomst and a flexi-job needs another job of 80 %, so the pupil text names neither
  expect(JSON.stringify([L.rooms.map(r => ({ ...r, teacherDetail: '' })), L.check, L.boss])).not.toMatch(/interim|flexi/i);
  // fictional documents carry "(verzonnen)"
  for (const [ri, d, k] of [[0, 'contract', 'parties'], [1, 'kaart', 'parties'], [1, 'overzicht', 'note'], [2, 'beslissing', 'from'], [3, 'huur', 'parties']]) expect(L.rooms[ri].docs[d][k], d).toMatch(/[Vv]erzonnen/);
  // v1.2: four cases, two standard puzzles and one bonus each, four forms, a recall before cases 2 to 4, the cabinet in checklist order
  expect(L.rooms).toHaveLength(4);
  for (const R of L.rooms) { expect(R.questions.filter(q => !q.bonus)).toHaveLength(2); expect(R.questions.filter(q => q.bonus)).toHaveLength(1); }
  expect(new Set(L.rooms.flatMap(R => R.questions).map(q => q.type))).toEqual(new Set(['number', 'single', 'sort', 'spot']));
  expect(L.rooms.map(R => !!R.recall)).toEqual([false, true, true, true]);
  expect(lockCodeOf(L)).toBe('3861');
  expect(L.rooms.map(R => R.digit).join('')).not.toBe('3861'); // typing the digits in the order of play does not open the cabinet
  expect(L.rooms.flatMap(R => R.questions).filter(q => q.type === 'multi')).toHaveLength(0);
});

test('vl-klaar-voor-18: eindbaas data: six forms, a fake mail with 5 signs from the EBA guide, no web address, nothing from the checks', async ({ page }) => {
  await page.goto(SITE() + SLUG + '/');
  const L = await lessonData(page), B = L.boss;
  expect(new Set(B.items.map(x => x.type))).toEqual(new Set(['tf', 'ptf', 'tap', 'sort', 'line', 'slider']));
  for (const k of new Set(B.order)) if (k !== 'mail') expect(B.items.filter(x => x.type === k).length, k).toBeGreaterThanOrEqual(B.order.filter(x => x === k).length);
  const nTf = B.order.filter(x => x === 'tf').length, tfPool = B.items.filter(x => x.type === 'tf');
  expect(tfPool.filter(x => x.answer).length).toBeGreaterThanOrEqual(Math.ceil(nTf / 2)); expect(tfPool.filter(x => !x.answer).length).toBeGreaterThanOrEqual(Math.ceil(nTf / 2));
  for (const it of B.items) { expect(it.fix, it.id).toBeTruthy(); for (const s of it.sources) expect(L.sources[s], it.id + ' ' + s).toBeTruthy(); }
  expect([B.baseSec, B.perStarSec, B.maxStartSec, B.rightSec, B.wrongSec, B.graceSec, B.wrongTfSec, B.beatMin]).toEqual([60, 5, 120, 15, 5, 180, 15, 12]);
  const M = B.mail, signs = M.parts.filter(x => x[3]);
  expect(signs.map(x => x[0])).toEqual(['from', 'haast', 'link', 'bank', 'taal']);
  for (const s of signs) for (const k of s[5]) expect(L.sources[k].url).toMatch(/^https:\/\/www\.eba\.europa\.eu\//);
  expect(M.parts.filter(x => !x[3]).length).toBeGreaterThanOrEqual(5);
  expect(M.stamp).toMatch(/Oefening/);
  expect(signs[0][2].match(/<([^>]+)>/)[1]).toMatch(/^[a-z.]*-[a-z.-]*@gmail\.com$/);
  expect(JSON.stringify(M)).not.toMatch(/https?:\/\/|www\./);
  // no boss item repeats a check key: the help question (CAW or OCMW) and the mutualiteit question stay out of the boss
  expect(JSON.stringify(B.items)).not.toMatch(/OCMW|via een ouder|via haar|via zijn/);
});

test('vl-klaar-voor-18: a pair plays prologue, cases, cabinet 3861, end check and the eindbaas; nothing is sent', async ({ page, context, mock }) => {
  const t = await teacherStartVl(page);
  const p = await context.newPage();
  await p.addInitScript(() => { window.E18_BOSS_SEED = 7; });
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.slug).toBe(SLUG);
  const seen = await playLesson(p, L, { boss: 'play', bossOpts: { stay: false } }); // v1.3: ends on step 1 (nothing can be sent)
  for (const v of ['pro', 'intro', 'recall', 'q', 'lock', 'boss', 'win']) expect(seen, v).toContain(v);
  expect(seen.filter(v => v === 'recall')).toHaveLength(3);
  await expect(p.locator('#app')).toContainText('Eindbaas: het spreekuur');
  await expect(p.locator('#app')).toContainText(/Vrijwilliger|Medewerker|Jeugdwerker|Topjeugdwerker/);
  await p.waitForTimeout(400);
  expect(mock.requests.length, 'requests to Google').toBe(0);
  expect(await p.evaluate(() => localStorage.getItem('e18q'))).toBeNull();
});

test('vl-klaar-voor-18: wrong first with hints, the order of play at the cabinet is refused, then 3861 opens it', async ({ page, context, mock }) => {
  const t = await teacherStartVl(page);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  await playLesson(p, L, { wrongFirst: true, hints: true, stopAt: 'lock' });
  const play = L.rooms.map(R => R.digit).join('');
  for (let i = 0; i < 4; i++) await p.locator('#d' + i).fill(play[i]);
  await p.locator('form[data-form="lock"] button[type="submit"]').click();
  await expect(p.locator('#app')).toContainText(L.kast.wrongPlay);
  const seen = await playLesson(p, L, {});
  expect(seen).toContain('check-end');
  expect(mock.requests.length, 'requests to Google').toBe(0);
});

test('vl-klaar-voor-18: leerkrachtenscherm in Flemish: leerkracht, verbetersleutel, no docent on screen', async ({ page }) => {
  await teacherStartVl(page);
  const app = page.locator('#app');
  for (const s of ['Lesplan', 'Start de les', 'Klascode', 'Verbetersleutel (leerkracht)']) await expect(app).toContainText(s);
  const shown = (await app.innerText()).replace(/https?:\/\/\S+/g, '');
  expect(shown).not.toMatch(/\b[Dd]ocent/);
  expect(shown).toMatch(/leerkracht/);
});

test('vl-klaar-voor-18: leerkrachtenblad.pdf has title, code, sources date and a placeholder for the report address; privacy page is a concept', async () => {
  const t = execFileSync('pdftotext', ['-q', REPO + '/' + SLUG + '/leerkrachtenblad.pdf', '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  for (const s of ['leerkrachtenblad', 'klaar voor 18', '3861', '23 december 2026', '[projectmailadres]', '[naam stichting]', 'verbetersleutel', 'les-build vl-klaar-voor-18-v1.9-']) expect(t.toLowerCase(), s).toContain(s);
  expect(t.toLowerCase()).not.toMatch(/docent/);
  expect(t).not.toMatch(/@gmail\.com/);
  expect(fs.existsSync(REPO + '/' + SLUG + '/docent.pdf')).toBe(false);
  const priv = fs.readFileSync(REPO + '/' + SLUG + '/privacy.html', 'utf8');
  expect(priv).toContain('<meta name="robots" content="noindex">');
  expect(priv).toMatch(/Concept/);
  expect(priv).toContain('[naam stichting]');
});
