// Verzekerd voor Vlaanderen, second Flemish demo (20 Dec 2026), docs/expansie/vl-les2-verzekerd-ontwerp.md: the level of Route 18 v1.2 for the
// derde graad secundair onderwijs in Flanders, eindterm 11.04. The infobalie of the same youth centre as Klaar voor 18 (fictional): four cases
// (aansprakelijkheid, de familiale, op kot, het ziekenhuis) with puzzles in four forms, stars and a rank, "Weet je nog?", the cabinet (code 3264
// in the order of the checklist) and the eindbaas after the end check. Hidden demo: unlisted and noindex. Same Flemish template as Klaar voor 18
// (tools/lesfabriek/vl_tpl.py, src/engine/vl-klaar-voor-18.html.tpl), so it sends nothing. Facts from Belgian primary sources, checked on
// 20 Dec 2026 (docs/expansie/vl-les2-feitencontrole.md); the fictional parts are labelled. No Dutch lesson or template is touched.
import { test, expect, SITE, playLesson, lessonData, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'vl-verzekerd';
const LF = path.join(REPO, 'tools', 'lesfabriek');
const OFFICIAL = /^https:\/\/(www\.wikifin\.be|www\.ejustice\.just\.fgov\.be|codex\.vlaanderen\.be|publicaties\.vlaanderen\.be|www\.riziv\.fgov\.be|www\.ombudsman-insurance\.be|www\.eba\.europa\.eu|cdn\.website\.axa\.be|press\.assuralia\.be)\//;
const SRC = k => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', k + '.json'), 'utf8'));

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

test('vl-verzekerd: noindex, not listed, same Flemish template, sources official and dated, Flemish words, fictional parts labelled, v1.3 data', async ({ page }) => {
  const html = fs.readFileSync(path.join(REPO, SLUG, 'index.html'), 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).not.toMatch(/vl-verzekerd/);
  const man = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'));
  expect(man[SLUG].engine).toBe('vl-klaar-voor-18.html.tpl');
  expect(man[SLUG].engine_sha1).toBe(man['vl-klaar-voor-18'].engine_sha1);
  await page.goto(SITE() + SLUG + '/');
  await expect(page.locator('#e18-ra-toggle')).toBeVisible();
  const L = await lessonData(page);
  expect(L.title).toBe('Verzekerd voor Vlaanderen');
  expect(L.lessonVersion).toBe('1.6');
  expect(L.teacher.level).toBe('Derde graad secundair onderwijs (Vlaanderen)');
  expect(L.teacher.goal).toContain('eindterm 11.04');
  const srcs = Object.values(L.sources);
  expect(srcs.length).toBeGreaterThanOrEqual(9);
  for (const s of srcs) { expect(s.url, s.url).toMatch(OFFICIAL); expect(s.checked).toBe('2026-12-23'); }
  const txt = JSON.stringify(L), rooms = JSON.stringify(L.rooms);
  // rules from the sources (read again on 23 Dec 2026)
  for (const s of ['Je maakte een fout. Iemand anders heeft schade. En die schade komt door jouw fout.', 'Niet opletten of iets niet doen kan ook een fout zijn',
    'Vanaf 16 jaar niet als ze bewijzen dat ze zelf geen fout maakten', 'Daarvoor is er de BA Auto', 'schade aan iets wat je huurt', 'de franchise of vrijstelling',
    'Dan blijf je als huurder toch aansprakelijk voor schade aan het kot', 'met een extra optie voor de huurders', 'als je daar nog gedomicilieerd bent',
    'Ze betaalt pas na je mutualiteit', 'In een tweepersoonskamer of een gemeenschappelijke kamer betaal je geen kamersupplement']) expect(rooms, s).toContain(s);
  // Review of 20 Dec 2026 (MOET 1 and 3): rule 4 is unambiguous and safe. Wikifin says a student room must be adequately insured, like a rented home;
  // the lesson never says "niet verplicht", and sends the pupil to the rental contract. "afstand van verhaal" is not explained by any source, so
  // it is not in the pupil text (only in the teacher text, as a quote).
  const r4 = L.rooms[2].rules.lines.find(l => l[0] === 'r4')[1];
  expect(r4).toContain('In Vlaanderen is bij een gewone huurwoning een brandverzekering verplicht.');
  expect(r4).toContain('Ook een kot moet goed verzekerd zijn, zegt Wikifin'); // the literal sentence of Wikifin, compared on 23 Dec 2026
  expect(r4).toContain('Kijk in je huurcontract wat jij moet regelen. Vraag aan je verhuurder of ouders: is je kot verzekerd, en door wie?');
  expect(JSON.stringify(L.rooms[2])).not.toMatch(/niet verplicht|geen verplichte|hoeft niet verzekerd/i); // zaak 3 only: the familiale itself is not compulsory (zaak 2)
  expect(JSON.stringify(L.rooms.map(r => ({ ...r, teacherDetail: '' })))).not.toContain('afstand van verhaal');
  expect(JSON.stringify(L.boss) + JSON.stringify(L.check)).not.toContain('afstand van verhaal');
  const z3c = L.rooms[2].questions.find(q => q.id === 'z3c-plicht');
  expect(z3c.options.find(o => o[0] === z3c.correct)[1]).toContain('huurcontract');
  expect(z3c.sources).toEqual(expect.arrayContaining(['wikifinKot', 'codexHuur', 'wonenKot']));
  expect(JSON.stringify(L.rooms.map(r => ({ ...r, teacherDetail: '' }))).replace(r4, '')).not.toMatch(/kot[^."]*(moet|verplicht)[^."]*verzeker(d|en)\b/i);
  // Flemish words from the sources, no Dutch-only terms
  for (const s of ['familiale', 'kot', 'mutualiteit', 'ziekenfonds', 'hospitalisatieverzekering', 'franchise', 'vrijstelling', 'gedomicilieerd', 'afstand van verhaal', 'opnameverklaring', 'gsm', 'leerkracht', 'verbetersleutel']) expect(txt.toLowerCase(), s).toContain(s.toLowerCase());
  for (const bad of ['zorgverzekering', 'eigen risico', 'AVP', 'aansprakelijkheidsverzekering', 'DigiD', 'havo', 'vwo', 'mbo', 'docent', 'zorgtoeslag']) expect(txt.match(new RegExp('\\b' + bad + '\\w*', bad === 'docent' ? 'i' : '')), bad).toBeNull();
  for (const bad of ['\u2014', '\u2013']) expect(txt.includes(bad), 'dash').toBe(false);
  // fictional documents carry "(verzonnen)"; no real insurer is named
  for (const [ri, d, k] of [[0, 'gevallen', 'from'], [1, 'polis', 'parties'], [1, 'schade', 'from'], [2, 'mail', 'from'], [2, 'notitie', 'from'], [3, 'factuur', 'from'], [3, 'polis', 'parties']]) expect(L.rooms[ri].docs[d][k], d).toMatch(/[Vv]erzonnen/);
  expect(L.fictional).toContain('Verzekeringen Zandloper');
  // v1.2: four cases, two standard puzzles and one bonus each, four forms, a recall before cases 2 to 4, the cabinet in checklist order
  expect(L.rooms).toHaveLength(4);
  for (const R of L.rooms) { expect(R.questions.filter(q => !q.bonus)).toHaveLength(2); expect(R.questions.filter(q => q.bonus)).toHaveLength(1); }
  expect(new Set(L.rooms.flatMap(R => R.questions).map(q => q.type))).toEqual(new Set(['number', 'single', 'sort', 'spot']));
  expect(L.rooms.map(R => !!R.recall)).toEqual([false, true, true, true]);
  expect(lockCodeOf(L)).toBe('3264');
  expect(L.rooms.map(R => R.digit).join('')).not.toBe('3264'); // typing the digits in the order of play does not open the cabinet
  expect(L.rooms.flatMap(R => R.questions).filter(q => q.type === 'multi')).toHaveLength(0);
  // the check: one question per learning goal in each form, a control question each, new names
  for (const f of ['A', 'B']) { expect(L.check[f].filter(q => !q.control)).toHaveLength(4); expect(L.check[f].filter(q => q.control)).toHaveLength(1); }
});

test('vl-verzekerd: eindbaas data: six forms, a fake mail with 5 signs from the EBA guide, no web address, no check key', async ({ page }) => {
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
  // no boss item repeats a check key: the car question (A2, B2) and who pays first in hospital (A4, B4) stay out of the boss
  const items = JSON.stringify(B.items);
  expect(items).not.toMatch(/\bauto\b|BA Auto|eerst/i);
  for (const f of ['A', 'B']) for (const Q of L.check[f]) expect(items, Q.id).not.toContain(Q.options.find(o => o[0] === Q.correct)[1]);
});

test('vl-verzekerd: no lesson on the test (checkoverlap.py), and no check text taken over from Klaar voor 18', () => {
  execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', SLUG + '.json'), '--quiet'], { encoding: 'utf8' });
  // Pupils may have played Klaar voor 18 before: no check formulation of this lesson (question or option, 5 words or more) appears in that lesson,
  // its checks included, and no option of its checks is a key or distractor here.
  const norm = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) || [];
  const grams = ws => new Set(ws.slice(0, Math.max(0, ws.length - 4)).map((w, i) => ws.slice(i, i + 5).join(' ')));
  const strings = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];
  const K = SRC('vl-klaar-voor-18'), V = SRC(SLUG);
  const other = new Set(['rooms', 'debrief', 'plan', 'slip', 'prologue', 'kast', 'boss', 'fast', 'lead', 'fictional', 'check'].flatMap(k => strings(K[k])).flatMap(s => [...grams(norm(s))]));
  const kOpts = new Set(['A', 'B'].flatMap(f => K.check[f].flatMap(Q => Q.options.map(o => norm(o[1]).join(' ')))));
  for (const f of ['A', 'B']) for (const Q of V.check[f]) for (const s of [Q.prompt, ...Q.options.map(o => o[1])]) {
    for (const g of grams(norm(s))) expect(other.has(g), `${Q.id}: "${g}" also in Klaar voor 18`).toBe(false);
    expect(kOpts.has(norm(s).join(' ')), `${Q.id}: option of Klaar voor 18`).toBe(false);
  }
});

test('vl-verzekerd: no Dutch lesson, Dutch template or other lesson data changed on this branch (against the merge base with main)', () => {
  let base;
  try { base = execFileSync('git', ['merge-base', 'HEAD', 'origin/main'], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (e) {
    try { base = execFileSync('git', ['merge-base', 'HEAD', 'main'], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (e2) { test.skip(true, 'no git history of main here'); return; }
  }
  const changed = execFileSync('git', ['diff', '--name-only', base], { cwd: REPO, encoding: 'utf8' }).split('\n').filter(Boolean)
    .concat(execFileSync('git', ['ls-files', '--others', '--exclude-standard'], { cwd: REPO, encoding: 'utf8' }).split('\n').filter(Boolean));
  // validate.py: only new allowed keys (level, recallFirst, tab; 23 Dec 2026), no page depends on it
  const OK = /^(docs\/expansie\/|vl-[a-z0-9-]+\/|tools\/expansie-site\/|tests\/e2e\/|tools\/lesfabriek\/(README\.md|make\.py|validate\.py|vl_[a-z0-9]+\.py|vl_starters\.json|naleesblad\.py|src\/engine\/vl-[a-z0-9-]+\.html\.tpl|src\/lesdata\/vl-[a-z0-9-]+\.json|src\/pages\.json)$)/;
  expect(changed.filter(f => !OK.test(f) && !/(^|\/)__pycache__\//.test(f))).toEqual([]); // __pycache__: local Python cache, never committed
  // in the manifest only the Flemish entries are new or changed: every Dutch page keeps its build version, data and engine
  const was = JSON.parse(execFileSync('git', ['show', base + ':tools/lesfabriek/src/pages.json'], { cwd: REPO, encoding: 'utf8' }));
  const now = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'));
  for (const k of Object.keys(was)) expect(now[k], k).toEqual(was[k]);
  expect(Object.keys(now).filter(k => !(k in was)).sort()).toEqual(['vl-klaar-voor-18', 'vl-studentenjob', 'vl-verzekerd']);
});

test('vl-verzekerd: a pair plays prologue, cases, cabinet 3264, end check and the eindbaas; nothing is sent', async ({ page, context, mock }) => {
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

test('vl-verzekerd: wrong first with hints, the order of play at the cabinet is refused, then 3264 opens it', async ({ page, context, mock }) => {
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

test('vl-verzekerd: leerkrachtenscherm in Flemish: leerkracht, verbetersleutel, no docent on screen', async ({ page }) => {
  await teacherStartVl(page);
  const app = page.locator('#app');
  for (const s of ['Lesplan', 'Start de les', 'Klascode', 'Verbetersleutel (leerkracht)', 'Verzekerd voor Vlaanderen']) await expect(app).toContainText(s);
  const shown = (await app.innerText()).replace(/https?:\/\/\S+/g, '');
  expect(shown).not.toMatch(/\b[Dd]ocent/);
  expect(shown).toMatch(/leerkracht/);
});

test('vl-verzekerd: leerkrachtenblad.pdf has title, code, sources date and placeholders; privacy page is a concept', async () => {
  const t = execFileSync('pdftotext', ['-q', path.join(REPO, SLUG, 'leerkrachtenblad.pdf'), '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  for (const s of ['leerkrachtenblad', 'verzekerd voor vlaanderen', '3264', '23 december 2026', '[projectmailadres]', '[naam stichting]', 'verbetersleutel', 'les-build vl-verzekerd-v1.6-', 'eindterm 11.04', 'ombudsman van de verzekeringen']) expect(t.toLowerCase(), s).toContain(s);
  const man = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'));
  expect(t).toContain('Les-build ' + man[SLUG].build); // the sheet belongs to this build of the lesson
  expect(t.toLowerCase()).not.toMatch(/docent/);
  expect(t).not.toMatch(/@gmail\.com/);
  expect(fs.existsSync(path.join(REPO, SLUG, 'docent.pdf'))).toBe(false);
  const priv = fs.readFileSync(path.join(REPO, SLUG, 'privacy.html'), 'utf8');
  expect(priv).toContain('<meta name="robots" content="noindex">');
  expect(priv).toMatch(/Concept/);
  expect(priv).toContain('[naam stichting]');
  expect(priv).toContain('Verzekerd voor Vlaanderen');
});
