// Je studentenjob, third hidden Flemish demo (23 Dec 2026), derde graad secundair onderwijs, eindterm 11.03. The infobalie of the same youth centre
// (fictional): four cases (the hour counter and Groeipakket, the contract, the payslip, taxes and "ten laste"), code 3284 in the order of the
// checklist, the eindbaas with a fake job mail. Same Flemish template, so it sends nothing. Facts: docs/expansie/vl-les3-feitencontrole.md.
import { test, expect, SITE, playLesson, lessonData, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'vl-studentenjob', LF = path.join(REPO, 'tools', 'lesfabriek');
const OFFICIAL = /^https:\/\/(www\.studentatwork\.be|fin\.belgium\.be|werk\.belgie\.be|www\.socialsecurity\.be|www\.vlaanderen\.be|gpedia\.groeipakket\.be|www\.wikifin\.be|www\.politie\.be|codex\.vlaanderen\.be)\//;
const SRC = k => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', k + '.json'), 'utf8'));
const q = (L, id) => L.rooms.flatMap(r => r.questions).find(x => x.id === id);

test('vl-studentenjob: hidden, official dated sources, rules and amounts, Flemish words, fictional parts labelled', async ({ page }) => {
  const html = fs.readFileSync(path.join(REPO, SLUG, 'index.html'), 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).not.toMatch(/vl-studentenjob/);
  await page.goto(SITE() + SLUG + '/');
  const L = await lessonData(page);
  expect([L.title, L.lessonVersion, L.teacher.level]).toEqual(['Je studentenjob', '1.6', 'Derde graad secundair onderwijs (Vlaanderen)']);
  expect(L.teacher.goal).toContain('eindterm 11.03');
  for (const s of Object.values(L.sources)) { expect(s.url, s.url).toMatch(OFFICIAL); expect(s.checked).toBe('2026-12-23'); }
  const rules = JSON.stringify(L.rooms.map(r => r.rules));
  for (const s of ['650 uur per kalenderjaar, voor alle werkgevers samen', 'Een betaalde feestdag of ziektedag telt niet mee', 'Is dat samen meer dan 80?', 'ten laatste op het moment dat je begint', 'Je eerste 3 werkdagen zijn een proeftijd',
    'hoogstens 1 maand: 1 dag. Werk je er langer: 3 dagen', 'maandag na de week waarin je het zegt', '2,71 procent', 'meestal 13,07 procent', '5,42 procent', 'ook wie weinig verdiende', '€ 15.971,43', '€ 22.385', 'Elk jaar zijn er nieuwe bedragen']) expect(rules, s).toContain(s);
  // the tax limits are those of 2026, and the lesson says so wherever they stand in the pupil text
  for (const r of L.rooms[3].rules.lines.filter(l => /15\.971,43|22\.385/.test(l[1]))) expect(r[1]).toMatch(/^Voor loon van 2026/);
  const txt = JSON.stringify(L);
  for (const s of ['jobstudent', 'loonbrief', 'Groeipakket', 'Student at work', 'ten laste', 'fiche 281.10', 'interimkantoor', 'leerkracht', 'verbetersleutel']) expect(txt, s).toContain(s);
  for (const bad of ['DigiD', 'BSN', 'bijbaan', 'loonstrook', 'loonheffingskorting', 'uitzendbureau', 'zorgtoeslag', 'havo', 'vwo', 'mbo', 'docent']) expect(txt.match(new RegExp('\\b' + bad + '\\w*', 'i')), bad).toBeNull();
  for (const bad of ['\u2014', '\u2013']) expect(txt.includes(bad), 'dash').toBe(false);
  for (const r of L.rooms) for (const [k, d] of Object.entries(r.docs)) expect(JSON.stringify(d), k).toMatch(/[Vv]erzonnen/);
});

test('vl-studentenjob: every amount in the answers follows from the documents and the rules', () => {
  const L = SRC(SLUG), rows = L.rooms[0].docs.uren.rows.map(r => +r[2]), num = s => +String(s).replace(/[^\d,]/g, '').replace(',', '.');
  expect(q(L, 'z1a-teller').correct).toBe(650 - rows[0] - rows[1]); // only worked hours
  expect(L.rooms[0].docs.plan.rows.reduce((n, r) => n + +r[3], 0)).toBe(90);
  const bruto = num(L.rooms[2].docs.loon.rows[2][2]); expect(bruto).toBe(80 * 12.5);
  const opt = Object.fromEntries(q(L, 'z3a-bijdrage').options), cents = x => Math.round(x * 100);
  expect(cents(num(opt.c))).toBe(cents(bruto * (1 - 0.0271))); expect(cents(num(opt.a))).toBe(cents(bruto * (1 - 0.1307)));
  expect(cents(q(L, 'z3c-op').correct)).toBe(cents(bruto * 0.1307));
  expect(cents(num(q(L, 'z3b-fouten').lines[3][1].split('€')[1]))).toBe(cents(260 * 0.0542));
  const loon = Object.fromEntries(L.rooms[3].docs.loon.rows.map(r => [r[0], num(r[2])])), Q = q(L, 'z4a-grenzen'), want = x => x <= 15971.43 ? 'geen' : x <= 22385 ? 'zelf' : 'niet';
  ['w1', 'w2', 'w3', 'w4'].forEach((w, i) => expect(Q.correct['i' + (i + 1)], w).toBe(want(loon[w])));
  expect(q(L, 'z4c-ruimte').correct).toBe(22385 - loon.w2);
  // dates: Wednesday 7 July 2027, the Monday after that week is 12 July
  const d = new Date(2027, 6, 7); expect(d.getDay()).toBe(3); d.setDate(d.getDate() + ((8 - d.getDay()) % 7)); expect([d.getDate(), d.getMonth()]).toEqual([12, 6]);
  expect(lockCodeOf(L)).toBe('3284'); expect(L.rooms.map(r => r.digit).join('')).toBe('8324'); // the order of play does not open the cabinet
});

test('vl-studentenjob: no lesson on the test; no check text of the other two Flemish lessons', () => {
  execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', SLUG + '.json'), '--quiet'], { encoding: 'utf8' });
  const norm = s => (String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) || []).join(' ');
  const opts = k => ['A', 'B'].flatMap(f => SRC(k).check[f].flatMap(Q => [norm(Q.prompt), ...Q.options.map(o => norm(o[1]))]));
  const mine = new Set(opts(SLUG)); for (const k of ['vl-klaar-voor-18', 'vl-verzekerd']) for (const s of opts(k)) expect(mine.has(s), `${k}: ${s}`).toBe(false);
  const L = SRC(SLUG), items = JSON.stringify(L.boss.items); for (const f of ['A', 'B']) for (const Q of L.check[f]) expect(items, Q.id).not.toContain(Q.options.find(o => o[0] === Q.correct)[1]);
});

test('vl-studentenjob: the fake job mails use the signs of politie.be; five in the eindbaas', () => {
  const L = SRC(SLUG), M = L.boss.mail, signs = M.parts.filter(p => p[3]);
  expect(signs.map(p => p[0])).toEqual(['from', 'loon', 'gesprek', 'rek', 'betaal']); for (const s of signs) expect(s[5]).toEqual(['politieJob']);
  expect(M.stamp).toMatch(/Oefening/); expect(signs[0][2].match(/<([^>]+)>/)[1]).toMatch(/^[a-z]+-[a-z]+@gmail\.com$/); expect(JSON.stringify(M)).not.toMatch(/https?:\/\/|www\./);
});

test('vl-studentenjob: wrong first with hints, a number with a comma, bonus puzzles, then 3284 opens the cabinet; nothing is sent', async ({ page, context, mock }) => {
  await page.goto(SITE() + SLUG + '/#docent'); await page.locator('[data-act="t-start"]').click();
  const app = page.locator('#app'); for (const s of ['Klascode', 'Verbetersleutel (leerkracht)', 'Je studentenjob']) await expect(app).toContainText(s);
  expect((await app.innerText()).replace(/https?:\/\/\S+/g, '')).not.toMatch(/\b[Dd]ocent/);
  const klas = (await page.locator('#tcode').textContent()).trim(), p = await context.newPage(); await p.goto(SITE() + SLUG + '/?klas=' + klas);
  const L = await lessonData(p); const seen = await playLesson(p, L, { wrongFirst: true, hints: true, bonus: true, stopAt: 'lock' });
  expect(seen).toContain('recall');
  for (let i = 0; i < 4; i++) await p.locator('#d' + i).fill('8324'[i]);
  await p.locator('form[data-form="lock"] button[type="submit"]').click(); await expect(p.locator('#app')).toContainText(L.kast.wrongPlay);
  expect(await playLesson(p, L, {})).toContain('check-end'); expect(mock.requests.length).toBe(0);
});

test('vl-studentenjob: leerkrachtenblad.pdf belongs to this build and has placeholders; privacy page is a concept', async () => {
  const t = execFileSync('pdftotext', ['-q', path.join(REPO, SLUG, 'leerkrachtenblad.pdf'), '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  expect(t).toMatch(/leerkrachtenblad/i); for (const s of ['Je studentenjob', '3284', '23 december 2026', '[projectmailadres]', '[naam stichting]', 'eindterm 11.03', 'loon van 2026']) expect(t, s).toContain(s);
  expect(t).toContain('Les-build ' + JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'))[SLUG].build);
  expect(t.toLowerCase()).not.toMatch(/docent/); expect(t).not.toMatch(/ollie|runge/i);
  const priv = fs.readFileSync(path.join(REPO, SLUG, 'privacy.html'), 'utf8'); for (const s of ['<meta name="robots" content="noindex">', 'Concept', '[naam stichting]', 'Je studentenjob', 'Jouw plan']) expect(priv, s).toContain(s);
});
