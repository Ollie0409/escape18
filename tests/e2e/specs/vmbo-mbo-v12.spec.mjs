// Je eerste maand als 18-jarige (vmbo) v1.2 "Het loket van de jongerencoach" (concept-afwijking 9) and Je eerste baan (mbo) v1.2 "Het spreekuur van de
// stagecoach" (concept-afwijking 10), 20 Dec 2026. Both run on src/engine/zaken.html.tpl: a copy of route-18.html.tpl with optional fields for other
// lessons and readers (B1 and lower), so Route 18 and Verzekerd keep every byte. What is measured stays as it was: the start and end check byte for byte
// (vmbo: the checks of the older engine E18-D40 with their situations and documents; mbo: the checks of v1.1), the lock codes 1724 and 5423, the event
// shapes and tools/e18_analyse.py. The versions on main stay on the reserve addresses je-eerste-maand-vmbo-v11/ and eerste-bijbaan-mbo-v11/.
import { test, expect, SITE, teacherStart, lessonData, playLesson, playBoss, answerQ, findQ, waitQueueEmpty, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const MAIN = '3dffabf'; // main when the branch was made: Route 18 v1.2, Verzekerd v1.2, the vmbo lesson on E18-D40, the mbo lesson v1.1
const LF = path.join(REPO, 'tools', 'lesfabriek');
const FZ = { vmbo: JSON.parse(fs.readFileSync(new URL('../lib/je-eerste-maand-vmbo-v1.1-frozen.json', import.meta.url), 'utf8')),
  mbo: JSON.parse(fs.readFileSync(new URL('../lib/eerste-bijbaan-mbo-v1.1-frozen.json', import.meta.url), 'utf8')) };
const LESSONS = [
  { slug: 'je-eerste-maand-vmbo', key: 'vmbo', lock: '1724', reserve: 'je-eerste-maand-vmbo-v11', product: 'escape18-je-eerste-maand-vmbo', ranks: ['Starter', 'Helper', 'Coach', 'Topcoach'],
    probe: ['z1a-opdracht', 'z2b-uren', 'z3b-doen'], swipe: 'z3b-doen', line: 'z1b-premie', site: 'belvonk.example' },
  { slug: 'eerste-bijbaan-mbo', key: 'mbo', lock: '5423', reserve: 'eerste-bijbaan-mbo-v11', product: 'escape18-eerste-bijbaan-mbo', ranks: ['Starter', 'Collega', 'Coach', 'Topcoach'],
    probe: ['z1a-loon', 'z2b-rij', 'z3b-uren'], swipe: 'z1a-loon', line: 'z4a-uiterlijk', site: 'loonplein.example' }];
const rawBlob = html => html.match(/window\.E18_LESSON=(.*);\n/)[1];
const sha256 = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const PAGE = s => fs.readFileSync(path.join(REPO, s, 'index.html'), 'utf8');
const SRC = s => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', s + '.json'), 'utf8'));
const git = (rev, f) => { try { return execFileSync('git', ['-C', REPO, 'show', rev + ':' + f], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
async function axe(p) {
  await p.addScriptTag({ content: AXE });
  return p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
    .violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
}
const qOf = async (p, L) => findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent()).Q;
async function recallTap(p, L) { const q = norm(await p.locator('#rcq').textContent()), R = L.rooms.find(x => x.recall && norm(x.recall.q) === q); await p.locator(`[data-act="recall"][data-v="${R.recall.correct}"]`).click(); }
async function toPuzzle(p, L, id) {
  for (let i = 0; i < 80; i++) {
    if (await p.locator('#qp').count() && !(await p.locator('[data-act="next-q"]').count())) { const Q = await qOf(p, L); if (Q.id === id) return Q; await answerQ(p, Q, false); continue; }
    if (await p.locator('[data-act="next-q"]').count()) { await p.locator('[data-act="next-q"]').click(); continue; }
    if (await p.locator('#progo').count()) { await p.locator('#progo').click(); continue; }
    if (await p.locator('[data-act="recall"]').count()) { await recallTap(p, L); continue; }
    if (await p.locator('[data-act="go-q"]').count()) { await p.locator('[data-act="go-q"]').click(); continue; }
    if (await p.locator('[data-act="bonus-go"]').count()) { await p.locator('[data-act="bonus-skip"]').click(); continue; }
    if (await p.locator('[data-act="next-room"]').count()) { await p.locator('[data-act="next-room"]').click(); continue; }
    await playLesson(p, L, { maxSteps: 1 }).catch(() => {});
  }
  throw new Error('puzzle not reached: ' + id);
}
async function pupil(page, context, slug, opts = {}) {
  const t = await teacherStart(page, slug, opts.share ? { share: opts.share } : {});
  const p = await context.newPage();
  if (opts.motion) await p.emulateMedia({ reducedMotion: opts.motion });
  if (opts.vp) await p.setViewportSize(opts.vp);
  if (opts.seed != null) await p.addInitScript(s => { window.E18_BOSS_SEED = s; }, opts.seed);
  await p.goto(t.link);
  return { t, p, L: await lessonData(p) };
}
// what a pupil reads in the escape (prologue, intros, rules, puzzles), as for B1: sentences of at most 15 words
const pupilSentences = L => { const out = []; const walk = x => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!k.startsWith('_')) walk(v); };
  walk(L.prologue); for (const R of L.rooms) walk({ i: R.intro, r: R.rules, q: R.questions.map(Q => ({ p: Q.prompt, t: Q.task, e: Q.example, o: Q.options, x: Q.explain })) });
  return out.flatMap(s => s.split(/(?<=[.!?])\s+/)).filter(Boolean); };
const allPupilTexts = L => { const out = []; const walk = x => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!k.startsWith('_')) walk(v); };
  for (const [k, v] of Object.entries(L)) if (!['check', 'sources', 'teacher', 'changes'].includes(k) && !k.startsWith('_')) walk(v); return out; };

// ---------- what is measured: byte for byte ----------
for (const X of LESSONS) {
  test(`${X.slug}: v1.2 keeps the start and end check byte for byte, the lock code ${X.lock}, the slug and the product; new case and puzzle ids`, () => {
    const raw = rawBlob(PAGE(X.slug)), L = JSON.parse(raw), F = FZ[X.key];
    for (const Y of [L, SRC(X.slug)]) {
      expect(JSON.stringify(Y.check)).toBe(JSON.stringify(F.check));
      expect(lockCodeOf(Y)).toBe(X.lock);
      expect(Y.slug).toBe(X.slug);
      expect(Y.lessonVersion).toBe('1.2');
    }
    if (X.key === 'vmbo') expect(sha256(JSON.stringify(L.check))).toBe(F.checkSha256);
    else expect(sha256(raw.slice(raw.indexOf('"check":') + 8, raw.indexOf(',"rooms":')))).toBe(F.checkRawSha256);
    const m = git(MAIN, X.slug + '/index.html');
    if (m && X.key === 'mbo') { const r0 = rawBlob(m); expect(r0.slice(r0.indexOf('"check":') + 8, r0.indexOf(',"rooms":'))).toBe(raw.slice(raw.indexOf('"check":') + 8, raw.indexOf(',"rooms":'))); }
    // new ids: the per-question tables of the old and the new version never mix
    const oldIds = X.key === 'mbo' ? SRC(X.reserve).rooms.flatMap(R => [R.id, ...R.questions.map(Q => Q.id)])
      : ['brief', 'loon', 'sms', 'aanmeld', 'actie', 'datum', 'digid', 'premie', 'dienst', 'bruto', 'vakantie', 'netto', 'signalen', 'doen', 'melden', 'fixus', 'open', 'mila'];
    for (const R of L.rooms) { expect(oldIds).not.toContain(R.id); for (const Q of R.questions) expect(oldIds).not.toContain(Q.id); }
  });
}

test('vmbo: the checks are those of E18-D40 (the reserve page gives the same form A and B); v1.2 shows each situation and document, options in data order', async ({ page }) => {
  await page.goto(SITE() + 'je-eerste-maand-vmbo-v11/');
  const forms = await page.evaluate(() => { const E = window.E18.escaperun, strip = o => JSON.parse(JSON.stringify(o));
    return { A: strip(E.checkOf('basis', 'start', { forms: { start: 'A', eind: 'A' } })), B: strip(E.checkOf('basis', 'eind', { forms: { start: 'B', eind: 'B' } })) }; });
  expect(JSON.stringify(forms)).toBe(JSON.stringify(SRC('je-eerste-maand-vmbo').check));
  const t = await teacherStart(page, 'je-eerste-maand-vmbo'); await page.goto(t.link); const L = await lessonData(page);
  await playLesson(page, L, { stopAt: 'check-start' });
  const f = await page.locator('form[data-form="check"]').getAttribute('data-f');
  await expect(page.locator('.chk-ctx')).toHaveCount(L.check[f].length);
  for (const Q of L.check[f]) {
    await expect(page.locator(`#chkctx-${Q.id}`)).toContainText(Q.situ);
    expect(await page.$$eval(`input[name="c-${Q.id}"]`, els => els.map(e => e.value))).toEqual(Q.options.map(o => o[0]));
  }
});

test('Route 18 and Verzekerd keep every byte; the zaken template keeps the event field list and the events of route-18.html.tpl; e18_analyse.py is unchanged', () => {
  for (const f of ['route-18/index.html', 'route-18-v11/index.html', 'verzekerd/index.html', 'verzekerd-v11/index.html', 'tools/lesfabriek/src/engine/route-18.html.tpl',
    'tools/lesfabriek/src/lesdata/route-18.json', 'tools/lesfabriek/src/lesdata/verzekerd.json', 'tools/lesfabriek/src/lesdata/verzekerd-v11.json', 'tools/e18_analyse.py']) {
    const m = git(MAIN, f); if (!m) { test.info().annotations.push({ type: 'note', description: 'no git history: ' + f }); continue; }
    expect(fs.readFileSync(path.join(REPO, f), 'utf8') === m, f + ' equals main').toBe(true);
  }
  const man = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'));
  expect(man['route-18'].engine).toBe('route-18.html.tpl'); expect(man.verzekerd.engine).toBe('route-18.html.tpl');
  for (const X of LESSONS) expect(man[X.slug].engine).toBe('zaken.html.tpl');
  const a = fs.readFileSync(path.join(LF, 'src', 'engine', 'route-18.html.tpl'), 'utf8'), b = fs.readFileSync(path.join(LF, 'src', 'engine', 'zaken.html.tpl'), 'utf8');
  const block = s => s.slice(s.indexOf('const CONF = [1, 2, 3];'), s.indexOf('function clean(type, data) {'));
  expect(block(a).length).toBeGreaterThan(1000); expect(block(b)).toBe(block(a));
  const calls = s => [...s.matchAll(/plog\('([a-z_]+)'/g)].map(m => m[1]).sort().join(',');
  expect(calls(b)).toBe(calls(a));
});

test('no lesson on the test: checkoverlap.py on both lessons (vmbo also at 4 words); antwoordlengte.py --strikt: the right answer is never the longest or the shortest', () => {
  for (const X of LESSONS) {
    expect(execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', X.slug + '.json')], { encoding: 'utf8' })).toContain('checkoverlap: OK');
    execFileSync('python3', [path.join(LF, 'antwoordlengte.py'), path.join(LF, 'src', 'lesdata', X.slug + '.json'), '--strikt'], { encoding: 'utf8' }); // exit 1 throws
  }
  expect(execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', 'je-eerste-maand-vmbo.json'), '--n', '4'], { encoding: 'utf8' })).toContain('checkoverlap: OK');
});

test('for vmbo 3-4 and mbo 2-3: sentences of at most 15 words, one rule per puzzle, a worked example at every standard puzzle, drawings, bonus only when ahead', () => {
  for (const X of LESSONS) {
    const L = SRC(X.slug);
    expect(L.rooms).toHaveLength(4); expect(L.minutes).toBe(24); expect(L.introIcon).toBe(true); expect(L.readAid).toBe(true);
    expect(L.bonusLeadSec).toBeGreaterThanOrEqual(90);
    for (const R of L.rooms) {
      expect(R.icon, R.id).toBeTruthy();
      const std = R.questions.filter(Q => !Q.bonus); expect(std).toHaveLength(2); expect(R.questions.filter(Q => Q.bonus)).toHaveLength(1);
      expect(R.rules.lines.length).toBeLessThanOrEqual(3); // the screen shows only the rule of the puzzle (useRules)
      expect(norm(R.intro).split(' ').length, R.id).toBeLessThanOrEqual(25);
      for (const Q of std) {
        expect(Q.example, Q.id).toBeTruthy();
        expect(Array.isArray(Q.useRules) && Q.useRules.length <= 1, Q.id + ': one rule').toBe(true);
        expect(norm(Q.prompt).split(' ').length, Q.id).toBeLessThanOrEqual(15);
        if (Q.type === 'sort') { expect(Q.items.length).toBeLessThanOrEqual(4); if (Q.form !== 'line') expect(Q.buckets.every(b => b[2]), Q.id + ': a drawing per box').toBe(true); }
        if (Q.type === 'spot') expect(Q.lines.length).toBeLessThanOrEqual(Q.head && Q.head.kind === 'tabel' ? 6 : 5); // mbo z2a: the real wage table, all six rows
      }
    }
    expect(pupilSentences(L).filter(s => s.split(/\s+/).length > 15)).toEqual([]);
  }
});

// ---------- the play ----------
for (const X of LESSONS) {
  test(`${X.slug}: v1.2 plays through right, wrong first with the bonus, wrong twice with hints; events have the shape of route-18.html.tpl`, async ({ page, context, mock }) => {
    test.setTimeout(300000); // three whole lessons; on a busy machine more than the default 120 s
    const t = await teacherStart(page, X.slug);
    for (const o of [{}, { wrongFirst: true, bonus: true }, { wrongTwice: true, hints: true, lockWrong: 1 }]) {
      const p = await context.newPage(); await p.goto(t.link); const L = await lessonData(p);
      const seen = await playLesson(p, L, Object.assign({ feedback: true }, o));
      expect(seen).toContain('pro'); expect(seen.at(-1)).toBe('win');
      await waitQueueEmpty(p); await p.close();
    }
    const ev = mock.backend.events().filter(e => e.cls === t.code);
    expect(new Set(ev.map(e => e.type))).toEqual(new Set(['teacher_start', 'start', 'check', 'answer', 'room', 'lock', 'end', 'pupil_feedback']));
    for (const e of ev) { expect(e.product).toBe(X.product); expect(e.version).toMatch(new RegExp('^' + X.slug + '-v1\\.2-')); }
    for (const e of ev.filter(e => e.type === 'room')) expect(Object.keys(e.data).sort()).toEqual(['room', 'sec']);
    for (const e of ev.filter(e => e.type === 'answer')) expect(Object.keys(e.data).sort()).toEqual(['choice', 'first', 'hint', 'q', 'right', 'room', 'sec', 'tries']);
    for (const e of ev.filter(e => e.type === 'check')) { expect(['A', 'B']).toContain(e.data.form); expect(['start', 'end']).toContain(e.data.phase); }
  });
}

test('vmbo: a drawing above the case, the spot words of the puzzle, a worked example, one rule per screen, a drawing in each box; the cabinet opens with 1724', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context, 'je-eerste-maand-vmbo');
  await playLesson(p, L, { stopAt: 'intro' });
  await expect(p.locator('.v12-pic svg')).toBeVisible();
  await p.locator('[data-act="go-q"]').click();
  let Q = await qOf(p, L); expect(Q.id).toBe('z1a-opdracht');
  await expect(p.locator('#spotn')).toHaveText('0 aangetikt. Zoek 1 zin.');
  await expect(p.locator('#qex')).toContainText('Voorbeeld, al uitgewerkt');
  Q = await toPuzzle(p, L, 'z1b-premie');
  await expect(p.locator('.esc-rules-box li')).toHaveCount(1);
  await expect(p.locator('.esc-rules-box')).toContainText('vanaf de 1e van de maand erna');
  await toPuzzle(p, L, 'z3b-doen');
  await expect(p.locator('.v12-bic').first()).toBeVisible();
  await expect(p.locator('.esc-rules-box li')).toHaveCount(1);
  const seen = await playLesson(p, L, { stopAt: 'check-end' });
  expect(seen).toContain('open');
  await waitQueueEmpty(p);
  expect(mock.backend.events().filter(e => e.cls === t.code && e.type === 'lock').map(e => e.data.opened)).toContain(true);
});

for (const X of LESSONS) {
  test(`${X.slug}: eindbaas after the end check: the first three are inspeelvragen (no time off), nothing is sent, ranks of the lesson`, async ({ page, context, mock }) => {
    const { t, p, L } = await pupil(page, context, X.slug, { seed: 1 });
    const seen = await playLesson(p, L, { stopAt: 'boss' });
    expect(seen.slice(-3)).toEqual(['open', 'check-end', 'boss']);
    await waitQueueEmpty(p); const before = mock.backend.events().filter(e => e.cls === t.code);
    expect(before.map(e => e.type)).toContain('end');
    expect(L.boss.softStart).toBe(3); expect(L.boss.baseSec).toBeGreaterThanOrEqual(75);
    await expect(p.locator('.bx-rules')).toContainText('De eerste 3 vragen zijn inspeelvragen');
    await p.locator('#bossgo').click();
    await expect(p.locator('#bq')).toBeVisible();
    const left = async () => { const x = (await p.locator('#bossclock').textContent()).trim().split(':').map(Number); return x[0] * 60 + x[1]; };
    const bq = norm(await p.locator('#bq').textContent()), it = L.boss.items.find(i => norm(i.text || i.prompt) === bq);
    expect(['tf', 'ptf']).toContain(it.type);
    const a = await left(); await p.locator(`[data-act="boss-tf"][data-v="${it.answer ? 0 : 1}"]`).click();
    await expect(p.locator('#bosslive')).toContainText('geen tijd eraf');
    expect(a - await left()).toBeLessThanOrEqual(3); // a wrong true or false costs 15 s after the inspeelvragen
    const types = await playBoss(p, L, { wrong: 4, stay: true });
    for (const k of ['mail', 'tf']) expect(types).toContain(k);
    const S = await p.evaluate(() => window.E18_BOSS_SCORE);
    expect(X.ranks).toContain(S.rank);
    await p.locator('#bossdone').click();
    await waitQueueEmpty(p);
    expect(mock.backend.events().filter(e => e.cls === t.code).length).toBe(before.length);
  });
}

test('eindbaas data: true and false both often, five signs of a fake each with a primary source, a made-up sender on .example, no link', () => {
  for (const X of LESSONS) {
    const L = SRC(X.slug), B = L.boss, keys = new Set(Object.keys(L.sources)), tf = B.items.filter(i => i.type === 'tf');
    expect(tf.filter(i => i.answer).length).toBeGreaterThanOrEqual(5); expect(tf.filter(i => !i.answer).length).toBeGreaterThanOrEqual(5);
    for (const k of ['tf', 'ptf', 'tap', 'sort']) expect(B.items.filter(x => x.type === k).length, k).toBeGreaterThanOrEqual(B.order.filter(o => o === k).length);
    for (const i of B.items) { expect(i._bron, i.id).toBeTruthy(); for (const s of i.sources || []) expect(keys.has(s), i.id + ' ' + s).toBe(true); }
    const signs = B.mail.parts.filter(p => p[3]); expect(signs).toHaveLength(5); expect(B.mail.n).toBe(5);
    for (const s of signs) { expect(s[5].length, s[0]).toBeGreaterThan(0); expect(B.mail._bronnen[s[0]], s[0]).toBeTruthy(); }
    const mail = JSON.stringify(B.mail.parts);
    expect(mail).not.toMatch(/https?:/);
    for (const m of mail.match(/[a-z0-9.-]+\.[a-z]{2,}/gi) || []) expect(m, m).toMatch(/\.example$/);
    expect(B.mail.stamp).toMatch(/^Oefening/);
  }
});

// ---------- reserve addresses ----------
for (const X of LESSONS) {
  test(`${X.reserve}/: the version of main on a fixed reserve address (noindex, not linked, not in the sitemap, on the A4)`, async ({ page }) => {
    const s = PAGE(X.reserve);
    expect(s).toContain('<meta name="robots" content="noindex">');
    expect(s).toContain(' · reserve versie 1.1 · Escape 18</title>');
    const m = git(MAIN, X.slug + '/index.html');
    if (m) { const strip = x => x.replace('<meta name="robots" content="noindex">\n', '').replace(' · reserve versie 1.1 · Escape 18</title>', ' · Escape 18</title>').replace(/<link rel="canonical"[^\n]*\n/, ''); expect(strip(s) === strip(m)).toBe(true); }
    expect(fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8')).not.toContain(X.reserve);
    for (const f of ['index.html', 'lessen.html', 'lessons.json', 'les/' + X.slug + '.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).not.toContain(X.reserve);
    expect(fs.readFileSync(path.join(REPO, 'tools', `spelleiderskaart-${X.slug}.html`), 'utf8')).toContain(X.reserve + '/');
    const errs = []; page.on('pageerror', e => errs.push(String(e)));
    await page.goto(SITE() + X.reserve + '/');
    if (X.key === 'mbo') expect(await page.evaluate(() => window.E18_BUILD.version)).toBe(FZ.mbo.version);
    else { expect(s).toContain('VERSIONS={build:"E18-D40",content:"C22"'); expect(await page.evaluate(() => window.E18.escaperun.CODE)).toBe('1724'); }
    expect(errs).toEqual([]);
  });
}

// ---------- teacher ----------
test('teacher: 24 minutes, 45 minutes in the plan, the guide time per case, four statements, the A4 with STAP MET DATUM and the reserve address, never the code', () => {
  for (const X of LESSONS) {
    const L = SRC(X.slug), plan = L.teacher.plan;
    expect(L.teacher.timers).toEqual([24]);
    expect(plan[0].from).toBe(0); expect(Math.max(...plan.filter(p => p.to != null).map(p => p.to))).toBe(45);
    expect(L.guideAt).toEqual([5, 10, 15, 19]);
    expect(L.debrief.filter(x => /^Stelling \d\./.test(x))).toHaveLength(4);
    const a4 = fs.readFileSync(path.join(REPO, 'tools', `spelleiderskaart-${X.slug}.html`), 'utf8');
    expect(a4).toContain('STAP MET DATUM'); expect(a4).toContain('klastimer 24 minuten'); expect(a4).not.toContain(X.lock);
    const pdf = path.join(REPO, 'pilotpakket', `${X.slug}-spelleiderskaart.pdf`);
    expect(fs.existsSync(pdf)).toBe(true);
    const txt = execFileSync('pdftotext', ['-q', pdf, '-'], { encoding: 'utf8' });
    expect(txt).toContain(X.reserve); expect(txt).not.toContain(X.lock);
  }
});

test('content: no dashes, a _bron for the new sentences, every source key exists, the minimum wage 2027 only with its source; privacy pages name both lessons', () => {
  for (const X of LESSONS) {
    const L = SRC(X.slug), keys = new Set(Object.keys(L.sources));
    for (const s of allPupilTexts(L)) expect(s, s).not.toMatch(/[–—]| - /);
    for (const R of L.rooms) {
      expect(R._bron && R._bron._uitleg, R.id).toBeTruthy();
      for (const Q of R.questions) { if (Q.sources) for (const k of Q.sources) expect(keys.has(k), Q.id + ' ' + k).toBe(true); else expect(Q.sourceNone, Q.id).toBeTruthy(); }
    }
  }
  const M = SRC('eerste-bijbaan-mbo'), R2 = M.rooms[1], tab = R2.docs.tabel;
  expect(tab.rows.map(r => r[2])).toEqual(['€ 6,12', '€ 7,65', '€ 9,56', '€ 11,47', '€ 13,38', '€ 15,29']);
  expect(R2._bron['tabel, rules.r1, z2a, z2b, remember (minimumloon 2027, ook bbl)']).toBeTruthy();
  expect(M.sources.roWml2027.url).toBe('https://www.rijksoverheid.nl/themas/werk/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2027');
  for (const f of ['privacy.html', 'ict-en-privacy.html']) { const s = fs.readFileSync(path.join(REPO, f), 'utf8'); expect(s, f).toContain('Je eerste maand als 18-jarige (vmbo)'); expect(s, f).toContain('Je eerste baan (mbo)'); }
});

// ---------- keyboard, axe, small screens, motion ----------
test('keyboard only: swipe cards with the arrow keys, a time line with Tab and Enter, spot with Space, Controleer with Enter', async ({ page, context }) => {
  const { p, L } = await pupil(page, context, 'eerste-bijbaan-mbo');
  const Q = await toPuzzle(p, L, 'z1a-loon');
  const [lb] = Q.buckets.find(b => b[0] === Q.swipeLeft) ? [Q.swipeLeft] : [Q.buckets[0][0]];
  await p.locator('.vf-bl').focus();
  for (let k = 0; k < Q.items.length; k++) {
    const cur = norm(await p.locator('#swq').textContent()), it = Q.items.find(x => norm(x[1]) === cur);
    await p.keyboard.press(Q.correct[it[0]] === lb ? 'ArrowLeft' : 'ArrowRight');
    if (k < Q.items.length - 1) await expect(p.locator('#swq')).not.toHaveText(it[1]);
  }
  await expect(p.locator('#swall')).toBeVisible();
  for (const [id] of Q.items) await expect(p.locator(`[data-act="sw-back"][data-v="${id}"]`)).toBeVisible();
  await p.locator('[data-act="sort-ok"]').focus(); await p.keyboard.press('Enter');
  await expect(p.locator('#fb')).toContainText('Goed!');
  const Q2 = await toPuzzle(p, L, 'z2b-rij');
  for (const id of Q2.correct) { await p.locator(`[data-act="spot"][data-v="${id}"]`).focus(); await p.keyboard.press('Space'); }
  await expect(p.locator('#spotn')).toHaveText('1 aangetikt. Zoek 1 rij.');
  await p.locator('[data-act="spot-ok"]').focus(); await p.keyboard.press('Enter');
  await expect(p.locator('#fb')).toContainText('Goed!');
  const Q3 = await toPuzzle(p, L, 'z4a-uiterlijk');
  for (const [id] of Q3.items) { // the card that is up has aria-pressed; Enter on its pin puts it there, the focus stays on the pin
    await expect(p.locator(`#zlc-${id}`)).toHaveAttribute('aria-pressed', 'true');
    await p.locator(`#zls-${Q3.correct[id]}`).focus(); await p.keyboard.press('Enter');
    await expect(p.locator(`#zls-${Q3.correct[id]}`)).toBeFocused();
  }
  await p.locator('[data-act="sort-ok"]').focus(); await p.keyboard.press('Enter');
  await expect(p.locator('#fb')).toContainText('Goed!');
});

test.describe('axe on the v1.2 screens', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected, as in a11y.spec.mjs
  for (const scheme of ['light', 'dark']) {
    test(`axe (${scheme}): check with documents, prologue, three puzzle kinds, cabinet, boss intro, in both lessons`, async ({ context }) => {
      for (const X of LESSONS) {
        const p = await context.newPage(); await p.emulateMedia({ colorScheme: scheme });
        await p.goto(SITE() + X.slug + '/'); const L = await lessonData(p);
        const check = async name => expect(await axe(p), X.key + ' ' + name).toEqual([]);
        await playLesson(p, L, { stopAt: 'check-start' }); await check('start check');
        await playLesson(p, L, { stopAt: 'pro' }); await check('prologue');
        for (const id of X.probe) { await toPuzzle(p, L, id); await check(id); }
        await playLesson(p, L, { stopAt: 'lock' }); await check('cabinet');
        await playLesson(p, L, { stopAt: 'boss' }); await check('boss intro');
        await p.close();
      }
    });
  }
});

for (const X of LESSONS) {
  test(`${X.slug}: 360 px wide and 200 % zoom: no sideways scroll on the v1.2 screens; buttons and boxes at least 44 px high`, async ({ page, context }) => {
    test.setTimeout(300000);
    const t = await teacherStart(page, X.slug);
    for (const vp of [{ width: 360, height: 740 }, { width: 683, height: 384 }]) {
      const p = await context.newPage(); await p.setViewportSize(vp); await p.goto(t.link); const L = await lessonData(p);
      const wide = async name => { const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); expect(w, X.key + ' ' + name + ' at ' + vp.width).toBeLessThanOrEqual(0);
        const small = await p.evaluate(() => [...document.querySelectorAll('#app button:not(.sr), #app .v12-item .opt')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 44).map(e => (e.dataset.act || e.className) + ':' + Math.round(e.getBoundingClientRect().height)));
        expect(small, X.key + ' ' + name).toEqual([]); };
      await playLesson(p, L, { stopAt: 'check-start' }); await wide('check with documents');
      await playLesson(p, L, { stopAt: 'pro' }); await wide('prologue');
      for (const id of X.probe) { const Q = await toPuzzle(p, L, id); await wide(id); if (id === X.probe[0]) { await answerQ(p, Q, true); await wide(id + ' wrong'); } }
      await playLesson(p, L, { stopAt: 'lock' }); await wide('cabinet');
      await playLesson(p, L, { stopAt: 'boss' }); await wide('boss intro');
      await waitQueueEmpty(p); await p.close(); // nothing queued at close: the hidden-page flush of a shared class would hit the trap proxy (review 20 Dec 2026, point 7)
    }
  });
}

test('reduced motion: no animation after a wrong answer, and none when a card is swiped or put on the time line', async ({ page, context }) => {
  for (const X of LESSONS) {
    const { p, L } = await pupil(page, context, X.slug, { motion: 'reduce', share: 'nee' });
    const Q = await toPuzzle(p, L, X.probe[0]);
    await answerQ(p, Q, true);
    expect(await p.evaluate(() => document.getAnimations().length)).toBe(0);
    await p.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]'));
    for (const id of [X.line, X.swipe].sort((a, b) => a.localeCompare(b))) {
      const Q2 = await toPuzzle(p, L, id);
      await p.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running')); // the fade of a new screen (an opacity change, allowed) is over
      if (Q2.form === 'swipe') { if (!(await p.locator('.vf-br').count())) await p.locator('[data-act="sw-back"]').first().click(); await p.locator('.vf-br').click(); } else await p.locator('[data-act="zl-put"]').first().click();
      expect(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length), id).toBe(0);
      await answerQ(p, Q2, false);
      expect(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !/v12fade/.test(a.animationName || '')).length), id).toBe(0);
    }
    await p.close();
  }
});

test('les pages follow the lesson data (lespagina.py); lessons.json: 24 minutes, four goals, checked 20 Dec 2026', () => {
  const out = execFileSync('python3', [path.join(LF, 'lespagina.py'), 'je-eerste-maand-vmbo', 'eerste-bijbaan-mbo', 'route-18', 'verzekerd', '--check'], { encoding: 'utf8' });
  expect(out.match(/volgt de lesdata/g)).toHaveLength(4);
  const J = JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8')).lessons;
  for (const X of LESSONS) { const l = J.find(x => x.slug === X.slug); expect(l.escape_minuten).toBe(24); expect(l.leerdoelen).toHaveLength(4); expect(l.last_checked).toBe('2026-12-20'); }
});

// ---------- review 20 Dec 2026 (rubric-grade-vmbo-mbo-v12.md): one test per fix ----------
test('MUST 1: the fake mail comes from the domain of the site it names, so tapping the sender is rightly no sign; every sign explains itself (title: why)', async ({ page, context }) => {
  for (const X of LESSONS) {
    const B = SRC(X.slug).boss, P = id => B.mail.parts.find(p => p[0] === id);
    expect(P('from')[2]).toContain('@' + X.site + '>'); expect(P('link')[2]).toContain('www.' + X.site);
    expect(P('from')[3]).toBe(false);
    for (const s of B.mail.parts.filter(p => p[3])) { const [h, ...rest] = s[4].split(':'); expect(rest.join(':').trim().length, s[0]).toBeGreaterThan(8); expect(norm(rest.join(':')).toLowerCase(), s[0]).not.toBe(norm(h).toLowerCase()); }
  }
  const { p, L } = await pupil(page, context, 'je-eerste-maand-vmbo', { seed: 1, share: 'nee' });
  await playLesson(p, L, { stopAt: 'boss' }); await p.locator('#bossgo').click();
  await playBoss(p, L, { max: 3 });
  await expect(p.locator('[data-boss="mail"]')).toBeVisible();
  await p.locator('[data-act="boss-part"][data-v="from"]').click();
  await expect(p.locator('[data-act="boss-part"][data-v="from"]')).toContainText('Geen bewijs');
  await p.locator('#bossmaildone').click();
  for (const li of await p.locator('.bx-signs li').all()) { const b = norm(await li.locator('b').first().textContent()), all = norm(await li.textContent()); expect(all.slice(b.length).toLowerCase(), b).not.toContain(b.toLowerCase()); }
});

test('MUST 2: Weet je nog? for every pair, a short form (Klopt or Klopt niet) for a pair behind, options shuffled, the right answer in a different place each case; the A4 says so', async ({ page, context }) => {
  for (const X of LESSONS) {
    const L = SRC(X.slug); expect(L.recallAll).toBe(true);
    const R = L.rooms.filter(x => x.recall); expect(R).toHaveLength(3);
    expect(R.map(x => x.recall.options.findIndex(o => o[0] === x.recall.correct)).filter(i => i === 0).length, 'key authored first at most once').toBeLessThanOrEqual(1);
    expect(new Set(R.map(x => x.recall.short.ok)).size, 'short forms both true and false').toBe(2);
    expect(fs.readFileSync(path.join(REPO, 'tools', `spelleiderskaart-${X.slug}.html`), 'utf8')).toContain('ook voor wie achterloopt');
  }
  // on time: the full question; the right answer stands at (seed + case) mod 3, so three different places in one run
  const { p, L } = await pupil(page, context, 'eerste-bijbaan-mbo', { share: 'nee' });
  await playLesson(p, L, { stopAt: 'pro' }); const pos = [];
  for (let k = 0; k < 3; k++) {
    await playLesson(p, L, { stopAt: 'recall' });
    const q = norm(await p.locator('#rcq').textContent()), R = L.rooms.find(x => x.recall && norm(x.recall.q) === q); expect(R, q).toBeTruthy();
    const order = await p.$$eval('[data-act="recall"]', els => els.map(e => e.dataset.v)); pos.push(order.indexOf(R.recall.correct));
    await p.locator(`[data-act="recall"][data-v="${R.recall.correct}"]`).click(); await expect(p.locator('#rcfb')).toContainText('Goed');
    await playLesson(p, L, { maxSteps: 1 }).catch(() => {}); // one step on (maxSteps throws when it stops)
  }
  expect(new Set(pos).size, 'positions ' + pos).toBe(3);
  // behind the guide time (the clock moved on 6 minutes in case 1): still Weet je nog?, now the short form
  const t2 = await teacherStart(page, 'je-eerste-maand-vmbo', { share: 'nee' }); const p2 = await context.newPage(); await p2.clock.install(); await p2.goto(t2.link); const L2 = await lessonData(p2);
  await playLesson(p2, L2, { stopAt: 'intro' }); await p2.clock.fastForward('06:00');
  await playLesson(p2, L2, { stopAt: 'recall' });
  const R2 = L2.rooms[1].recall;
  await expect(p2.locator('#rcq')).toHaveText('Klopt dit? ' + R2.short.s);
  expect(await p2.$$eval('[data-act="recall"]', els => els.map(e => e.textContent.trim()))).toEqual(['Klopt', 'Klopt niet']);
  await p2.locator(`[data-act="recall"][data-v="${R2.short.ok ? 'ja' : 'nee'}"]`).click();
  await expect(p2.locator('#rcfb')).toContainText(R2.fix);
});

test('MUST 3: the boss never cuts the fake mail review: past the deadline the review stays, says the lesson is nearly over and leads to the result', async ({ page, context }) => {
  const t = await teacherStart(page, 'eerste-bijbaan-mbo', { share: 'nee' }); const p = await context.newPage();
  await p.clock.install(); await p.addInitScript(() => { window.E18_BOSS_SEED = 1; }); await p.goto(t.link); const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'boss' }); await p.locator('#bossgo').click();
  await playBoss(p, L, { max: 3 });
  await expect(p.locator('[data-boss="mail"]')).toBeVisible();
  await p.locator('#bossmaildone').click();
  await expect(p.locator('[data-boss="mail-review"]')).toBeVisible();
  await expect(p.locator('#mailrevlead')).toHaveText('De klok staat stil. Lees de tekens, tik dan op Verder met de rij.');
  await p.clock.fastForward('40:00'); // far past the class time and the uitloop
  await expect(p.locator('[data-boss="mail-review"]')).toBeVisible();
  await expect(p.locator('#mailrevlead')).toContainText('De les is bijna om.');
  await expect(p.locator('#bossmailnext')).toHaveText('Naar de uitslag');
  await p.locator('#bossmailnext').click();
  await expect(p.locator('[data-boss="end"] #bossh')).toHaveText('Tijd voor de nabespreking.');
});

test('MUST 3: with too little time left for the mail and its review, the boss skips the mail; a mail never starts that cannot finish', async ({ page, context }) => {
  const t = await teacherStart(page, 'je-eerste-maand-vmbo', { share: 'nee' }); const p = await context.newPage();
  await p.clock.install(); await p.addInitScript(() => { window.E18_BOSS_SEED = 2; }); await p.goto(t.link); const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'pro' }); await p.clock.fastForward('20:30'); // the escape runs late: the cabinet opens at minute 20.5 of 24
  await playLesson(p, L, { stopAt: 'boss' });
  if (await p.locator('#bossgo').count()) await p.locator('#bossgo').click();
  await p.clock.fastForward('04:40'); // the deadline (class time plus the uitloop) is now less than 50 s away
  const kinds = [];
  for (let i = 0; i < 6; i++) { const k = await p.evaluate(() => { const e = document.querySelector('[data-boss]'); return e ? e.dataset.boss : ''; }); kinds.push(k); if (k === 'end' || k === 'skip' || !k) break;
    await playBoss(p, L, { max: 1, stay: true }); }
  expect(kinds).not.toContain('mail');
});

test('MUST 4: visible texts: the vmbo boss card names Het loket, 1 ster (not 1 sterren), no broken werkgever in the boss sort on a phone, Goed equals the pupils helped', async ({ page, context }) => {
  const { p, L } = await pupil(page, context, 'je-eerste-maand-vmbo', { seed: 4, share: 'nee' });
  await playLesson(p, L, { stopAt: 'pro' }); const Q = await toPuzzle(p, L, 'z1a-opdracht'); await answerQ(p, Q, false);
  await expect(p.locator('#hudstars small').first()).toHaveText(/^ster · goud vanaf \d$/);
  await playLesson(p, L, { stopAt: 'boss' }); await playBoss(p, L, { wrong: 4, stay: true });
  const S = await p.evaluate(() => window.E18_BOSS_SCORE);
  expect(S.right).toBe(S.helped); expect(S.maxStreak).toBeLessThanOrEqual(S.items);
  await expect(p.locator('#bossh')).toBeVisible(); const lead = await p.locator('.bx-end .lead').textContent();
  expect(lead).toContain(`hielpen ${S.helped} van de`); await expect(p.locator('.bx-end')).toContainText(`Goed: ${S.right} ·`);
  await p.locator('#bossdone').click();
  await expect(p.locator('#bosswin h2')).toHaveText('Eindbaas: het loket');
  // a boss sort on a phone: the boxes take the whole width and never break a word
  const t2 = await teacherStart(page, 'eerste-bijbaan-mbo', { share: 'nee' }); const p2 = await context.newPage(); await p2.setViewportSize({ width: 360, height: 740 });
  await p2.addInitScript(() => { window.E18_BOSS_SEED = 1; }); await p2.goto(t2.link); const L2 = await lessonData(p2);
  await playLesson(p2, L2, { stopAt: 'boss' }); await p2.locator('#bossgo').click();
  for (let i = 0; i < 16 && !(await p2.locator('[data-boss="sort"]').count()); i++) { if (await p2.locator('[data-boss="end"]').count()) break; await playBoss(p2, L2, { max: 1, stay: true }); }
  if (await p2.locator('[data-boss="sort"]').count()) {
    const st = await p2.locator('.bx-sort label.opt').first().evaluate(e => { const c = getComputedStyle(e); return [c.hyphens, c.overflowWrap]; });
    expect(st).toEqual(['manual', 'normal']);
    const broken = await p2.$$eval('.bx-sort label.opt span', els => els.filter(e => e.scrollWidth > e.clientWidth + 1).length); expect(broken).toBe(0);
  } else test.info().annotations.push({ type: 'note', description: 'no sort reached in this boss run' });
});

test('MUST 5: the deviations 9 and 10 no longer claim the key is nowhere the longest, and say v1.2 sends the chosen check option that E18-D40 did not', () => {
  const d = fs.readFileSync(path.join(REPO, 'docs', 'pilot-afwijkingen.md'), 'utf8'), nine = d.slice(d.indexOf('## 9.'), d.indexOf('## 10.')), ten = d.slice(d.indexOf('## 10.'));
  for (const x of [nine, ten]) { expect(x).not.toContain('het goede antwoord is nergens het langste'); expect(x).not.toContain('geen goed antwoord is het langste'); expect(x).toContain('--strikt'); }
  expect(nine.slice(nine.indexOf('### Wat gelijk blijft'))).toContain('`choice`');
});

test('MUST 6: mbo z2a shows Sara\'s age and the wage table on a phone without opening a document; the lowest rank is Starter; the vmbo puzzles no longer clone the checks', async ({ page, context }) => {
  for (const X of LESSONS) { const B = SRC(X.slug).boss; expect(B.ranks[0][1]).toBe('Starter'); expect(allPupilTexts(SRC(X.slug)).join(' ')).not.toContain('Stagiair'); }
  const src = fs.readFileSync(path.join(LF, 'checkoverlap.py'), 'utf8'); for (const ph of ['vanaf welke datum', 'hoeveel brutoloon', 'welke dienst', 'op tijd aan']) expect(src).toContain(`('${ph}'`);
  const V = SRC('je-eerste-maand-vmbo'), q = id => V.rooms.flatMap(R => R.questions).find(x => x.id === id);
  expect(q('z1b-premie').form).toBe('line'); expect(q('z2a-klopt').form).toBe('swipe'); expect(q('z2b-uren').correct).toBe(7); expect(q('z4b-laatste').form).toBe('line');
  const { p, L } = await pupil(page, context, 'eerste-bijbaan-mbo', { vp: { width: 360, height: 740 }, share: 'nee' });
  await playLesson(p, L, { stopAt: 'pro' }); await toPuzzle(p, L, 'z2a-minimum');
  await expect(p.locator('.esc-qv .esc-situ').filter({ hasText: /^Sara is 18 en doet bbl\.$/ })).toBeVisible();
  for (const r of ['k16', 'k18', 'k21']) await expect(p.locator(`[data-act="spot"][data-v="${r}"]`)).toBeVisible();
  await expect(p.locator('[data-act="spot"][data-v="k18"]')).toContainText('€ 9,56');
  await expect(p.locator('#todocs')).toHaveCount(0);
});

test('swipe and time line in the puzzles: the answer event is the sort event (same fields, choices item-bucket), the checks keep their radio buttons', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'je-eerste-maand-vmbo');
  const p = await context.newPage(); await p.goto(t.link); const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'check-end' });
  expect(await p.locator('form[data-form="check"] input[type="radio"]').count()).toBeGreaterThan(8);
  expect(await p.locator('form[data-form="check"] .vf, form[data-form="check"] .vl').count()).toBe(0);
  await playLesson(p, L, {}); await waitQueueEmpty(p);
  const ans = mock.backend.events().filter(e => e.cls === t.code && e.type === 'answer');
  for (const id of ['z1b-premie', 'z2a-klopt', 'z3b-doen', 'z4a-waar', 'z4b-laatste']) {
    const e = ans.find(x => x.data.q === id); expect(e, id).toBeTruthy();
    expect(Object.keys(e.data).sort()).toEqual(['choice', 'first', 'hint', 'q', 'right', 'room', 'sec', 'tries']);
    const Q = L.rooms.flatMap(R => R.questions).find(x => x.id === id);
    expect(e.data.choice).toEqual(Q.items.map(([i]) => i + '-' + Q.correct[i]).sort()); expect(e.data.right).toBe(true);
  }
});

test('class clock on the pupil screen with the guide time; Tijd! at 00:00 stops the escape with the lock event of We stoppen', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'eerste-bijbaan-mbo'); await expect(page.locator('#ttyped')).toContainText('Op 00:00 stopt de escape vanzelf');
  const p = await context.newPage(); await p.clock.install(); await p.goto(t.link); const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'intro' });
  await expect(p.locator('#v13clock')).toContainText('zaak 1 klaar bij 19:00');
  await expect(p.locator('#v13left')).toHaveText(/^2[34]:\d\d$/);
  await p.clock.fastForward('23:10');
  await expect(p.locator('#v13warn')).toContainText('Nog 1 minuut!');
  await p.clock.fastForward('01:00');
  await expect(p.locator('#stoph')).toHaveText('Tijd! De klastimer staat op 00:00.');
  await expect(p.locator('#stoph')).toBeFocused();
  await p.locator('#pskip').click();
  await expect(p.locator('form[data-form="check"]')).toHaveAttribute('data-phase', 'end');
  await waitQueueEmpty(p);
  expect(mock.backend.events().filter(e => e.cls === t.code && e.type === 'lock').map(e => e.data.opened)).toEqual([false]);
});

test('own step on the end screen: one choice about yourself feeds the plan card; it is never sent and never stored', async ({ page, context, mock }) => {
  for (const [slug, pick, out, plan] of [['je-eerste-maand-vmbo', 'apr', 'Dan betaal jij premie vanaf 1 mei.', 'Mijn premie begint op 1 mei.'], ['eerste-bijbaan-mbo', '17', 'minstens € 7,65 bruto per uur', 'Mijn minimumloon in 2027: € 7,65 bruto per uur.']]) {
    const t = await teacherStart(page, slug);
    const p = await context.newPage(); await p.goto(t.link); const L = await lessonData(p);
    await playLesson(p, L, {}); await waitQueueEmpty(p); const n0 = mock.backend.events().filter(e => e.cls === t.code).length;
    await p.locator('#ownpick').selectOption(pick);
    await expect(p.locator('#ownout')).toContainText(out);
    if (slug === 'eerste-bijbaan-mbo') await expect(p.locator('#ownout')).toContainText('nog geen 18');
    await p.locator('form[data-form="plan"] input[name="when"]').first().check(); await p.locator('form[data-form="plan"] input[name="then"]').first().check(); await p.locator('form[data-form="plan"] input[name="within"]').first().check();
    await p.locator('form[data-form="plan"] button[type="submit"]').click();
    await expect(p.locator('#plancard')).toContainText(plan);
    const stored = await p.evaluate(() => JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage), location.href]));
    expect(stored).not.toContain(plan.slice(0, 18)); expect(stored).not.toContain(out.slice(0, 18));
    await p.evaluate(() => window.E18Log && window.E18Log.flush()); await p.waitForTimeout(300);
    expect(mock.backend.events().filter(e => e.cls === t.code).length).toBe(n0);
    await p.close();
  }
});
