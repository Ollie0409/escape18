// Verzekerd na je 18e v1.2 "Het kantoor van de geldcoach" (concept-afwijking 8, 19 Dec 2026). The same zaken engine as Route 18 v1.2
// (src/engine/route-18.html.tpl, unchanged: Route 18 keeps every byte), with new lesson data: a prologue, four cases with sort, spot, choice, chat and
// number puzzles, worked examples, Weet je nog?, a note per case, bonus puzzles, the cabinet (code 2348 in the order of the planner) and the
// eindbaas Het spreekuur after the end check. What is measured stays byte for byte as v1.1 on main: the start and end check (sha256 below), the shape
// of every event, tools/e18_analyse.py and the lock code 2348. v1.1 stays on the reserve address verzekerd-v11/ (verzekerd-teksten.spec.mjs).
import { test, expect, SITE, teacherStart, lessonData, playLesson, playBoss, answerQ, findQ, waitQueueEmpty, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const FROZEN = JSON.parse(fs.readFileSync(new URL('../lib/verzekerd-v1.0-frozen.json', import.meta.url), 'utf8'));
const CHECK_SHA = '1cd74ce37b3246c20133652147eb664f299a733d1b67e7abefe35bb9a8b61507'; // afwijking 5: the check of v1.0 and v1.1
const MAIN = 'd53a966'; // main after the merge of #148 (19 Dec 2026): Route 18 v1.2 and Verzekerd v1.1; the branch was made on d40b8da, same files
const rawBlob = html => html.match(/window\.E18_LESSON=(.*);\n/)[1];
const cut = (raw, a, b) => raw.slice(raw.indexOf(a) + a.length, raw.indexOf(b));
const sha256 = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const LF = path.join(REPO, 'tools', 'lesfabriek');
const PAGE = () => fs.readFileSync(path.join(REPO, 'verzekerd', 'index.html'), 'utf8');
const SRC = () => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'verzekerd.json'), 'utf8'));
const V11 = () => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', 'verzekerd-v11.json'), 'utf8'));
const git = (rev, f) => { try { return execFileSync('git', ['-C', REPO, 'show', rev + ':' + f], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
const qOf = async (p, L) => findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent()).Q;
const pin = (p, name, value) => p.addInitScript(([n, v]) => { Object.defineProperty(window, n, { configurable: true, get: () => v, set: () => {} }); }, [name, value]);
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
async function axe(p) {
  await p.addScriptTag({ content: AXE });
  return p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
    .violations.map(v => ({ id: v.id, impact: v.impact, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
}
async function recallTap(p, L, right = true) {
  const q = norm(await p.locator('#rcq').textContent()), R = L.rooms.find(x => x.recall && norm(x.recall.q) === q);
  await p.locator(`[data-act="recall"][data-v="${right ? R.recall.correct : R.recall.options.find(o => o[0] !== R.recall.correct)[0]}"]`).click();
}
async function toPuzzle(p, L, id, opts = {}) {
  for (let i = 0; i < 80; i++) {
    if (await p.locator('#qp').count() && !(await p.locator('[data-act="next-q"]').count())) { const Q = await qOf(p, L); if (Q.id === id) return Q; await answerQ(p, Q, false); continue; }
    if (await p.locator('[data-act="next-q"]').count()) { await p.locator('[data-act="next-q"]').click(); continue; }
    if (await p.locator('#progo').count()) { await p.locator('#progo').click(); continue; }
    if (await p.locator('[data-act="recall"]').count()) { await recallTap(p, L); continue; }
    if (await p.locator('[data-act="go-q"]').count()) { await p.locator('[data-act="go-q"]').click(); continue; }
    if (await p.locator('[data-act="bonus-go"]').count()) { await p.locator(opts.bonus ? '[data-act="bonus-go"]' : '[data-act="bonus-skip"]').click(); continue; }
    if (await p.locator('[data-act="next-room"]').count()) { await p.locator('[data-act="next-room"]').click(); continue; }
    await playLesson(p, L, { maxSteps: 1 }).catch(() => {});
  }
  throw new Error('puzzle not reached: ' + id);
}
async function pupil(page, context, opts = {}) {
  const t = await teacherStart(page, 'verzekerd');
  const p = await context.newPage();
  if (opts.motion) await p.emulateMedia({ reducedMotion: opts.motion });
  if (opts.vp) await p.setViewportSize(opts.vp);
  if (opts.seed != null) await p.addInitScript(s => { window.E18_BOSS_SEED = s; }, opts.seed);
  await p.goto(t.link + (opts.query || ''));
  return { t, p, L: await lessonData(p) };
}
const pupilTexts = L => { // everything a pupil can see in the lesson data (as checkoverlap.py: not the checks, sources, teacher, changes or comments)
  const out = []; const walk = (x, k) => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(v => walk(v, k)); else if (x && typeof x === 'object') for (const [kk, v] of Object.entries(x)) if (!kk.startsWith('_')) walk(v, kk); };
  for (const [k, v] of Object.entries(L)) if (!['check', 'sources', 'teacher', 'changes'].includes(k) && !k.startsWith('_')) walk(v, k);
  return out;
};

// ---------- what is measured: byte for byte ----------
test('v1.2 keeps the start and end check byte for byte, lock code 2348, the slug and product; new case and puzzle ids', () => {
  const raw = rawBlob(PAGE()), L = JSON.parse(raw), V = V11();
  expect(sha256(cut(raw, '"check":', ',"rooms":'))).toBe(CHECK_SHA);
  expect(FROZEN.checkRawSha256).toBe(CHECK_SHA);
  for (const X of [L, SRC()]) {
    expect(JSON.stringify(X.check)).toBe(JSON.stringify(FROZEN.check));
    expect(JSON.stringify(X.check)).toBe(JSON.stringify(V.check));
    expect(lockCodeOf(X)).toBe('2348');
    expect(X.slug).toBe('verzekerd');
    expect(X.lessonVersion).toBe('1.2');
  }
  // the order of play is not the code: the planner on the cabinet gives the order
  expect(L.rooms.map(R => R.digit).join('')).toBe('2384');
  // new ids: the per-question tables of v1.0, v1.1 and v1.2 never mix
  const old = new Set(V.rooms.flatMap(R => [R.id, ...R.questions.map(Q => Q.id)]));
  for (const R of L.rooms) { expect(old.has(R.id), R.id).toBe(false); for (const Q of R.questions) expect(old.has(Q.id), Q.id).toBe(false); }
  const main = git(MAIN, 'verzekerd/index.html');
  if (main) expect(cut(raw, '"check":', ',"rooms":')).toBe(cut(rawBlob(main), '"check":', ',"rooms":'));
  else test.info().annotations.push({ type: 'note', description: 'no git history of main here: compared with the frozen copy only' });
});

test('Route 18 keeps every byte: the zaken engine, its pages and its data are those of main; Verzekerd reuses the engine without a copy', async ({ page }) => {
  // Concept-afwijking 11 (20 Dec 2026) changes the eindbaas of Route 18 (lesson data `boss` and `changes`, and the template), so here: the reserve
  // address, the analysis and the event whitelist byte for byte; of the lesson data everything but `boss` and `changes`.
  for (const f of ['route-18-v11/index.html', 'tools/lesfabriek/src/engine/route-18-v11.html.tpl', 'tools/e18_analyse.py']) {
    const m = git(MAIN, f); if (!m) { test.info().annotations.push({ type: 'note', description: 'no git history: ' + f }); continue; }
    expect(fs.readFileSync(path.join(REPO, f), 'utf8') === m, f + ' equals main').toBe(true);
  }
  const mj = git(MAIN, 'tools/lesfabriek/src/lesdata/route-18.json'), mt = git(MAIN, 'tools/lesfabriek/src/engine/route-18.html.tpl');
  if (mj && mt) {
    // Route 18 v1.3 (concept-afwijking 12) changes route-18.json on purpose; v1.2 then lives on as the frozen route-18-v12.json, which must be main's
    const v12 = path.join(LF, 'src', 'lesdata', 'route-18-v12.json'), own = fs.existsSync(v12) ? v12 : path.join(LF, 'src', 'lesdata', 'route-18.json');
    const a = JSON.parse(mj), b = JSON.parse(fs.readFileSync(own, 'utf8'));
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (k !== 'boss' && k !== 'changes') expect(JSON.stringify(b[k]), path.basename(own) + ' ' + k).toBe(JSON.stringify(a[k]));
    const types = s => s.slice(s.indexOf('  const TYPES = {'), s.indexOf('  function clean('));
    for (const t of ['route-18.html.tpl', 'route-18-v12.html.tpl']) { const f = path.join(LF, 'src', 'engine', t); if (fs.existsSync(f)) expect(types(fs.readFileSync(f, 'utf8')), t).toBe(types(mt)); }
  }
  const man = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'));
  expect(man.verzekerd.engine).toBe('route-18.html.tpl');
  expect(man.verzekerd.engine_sha1).toBe(man['route-18'].engine_sha1);
  expect(fs.readdirSync(path.join(LF, 'src', 'engine')).filter(f => /verzekerd/.test(f))).toEqual([]); // no copy of the engine
  await page.goto(SITE() + 'verzekerd/');
  const v = await page.evaluate(() => window.E18_BUILD.version);
  expect(v).toMatch(/^verzekerd-v1\.2-(20261219|20261220)-[0-9a-f]{7}$/); // 20261220: the eindbaas view of concept-afwijking 11
  expect(man.verzekerd.build).toBe(v);
  expect(PAGE()).toMatch(/window\.E18_LESSON=\{.*\};\n/); // one line, as tools/e18_analyse.py reads it
});

test('no lesson on the test: checkoverlap.py finds no check formulation of 5 or more words and no listed phrase in what pupils see', () => {
  const out = execFileSync('python3', [path.join(LF, 'checkoverlap.py'), path.join(LF, 'src', 'lesdata', 'verzekerd.json')], { encoding: 'utf8' });
  expect(out).toContain('checkoverlap: OK');
  // also with the teacher texts and the A4 added (they are read aloud or shown on the board)
  const L = SRC(); const T = JSON.parse(JSON.stringify(L)); T.rooms.push({ id: 'docent', teacher: JSON.stringify(L.teacher.plan) + ' ' + L.teacher.tip,
    a4: fs.readFileSync(path.join(REPO, 'tools', 'spelleiderskaart-verzekerd.html'), 'utf8').replace(/<[^>]+>/g, ' ') });
  const tmp = path.join(test.info().outputDir, 'v12-docent.json'); fs.mkdirSync(path.dirname(tmp), { recursive: true }); fs.writeFileSync(tmp, JSON.stringify(T));
  expect(execFileSync('python3', [path.join(LF, 'checkoverlap.py'), tmp], { encoding: 'utf8' })).toContain('checkoverlap: OK');
});

// ---------- the play ----------
test('v1.2 plays through: right first time, wrong first with the bonus, wrong twice with hints; every event passes the whitelist', async ({ page, context, mock }) => {
  const t = await teacherStart(page, 'verzekerd');
  for (const o of [{}, { wrongFirst: true, bonus: true }, { wrongTwice: true, hints: true, lockWrong: 1 }]) {
    const p = await context.newPage(); await p.goto(t.link); const L = await lessonData(p);
    const seen = await playLesson(p, L, Object.assign({ feedback: true }, o));
    expect(seen).toContain('pro'); expect(seen.at(-1)).toBe('win');
    await waitQueueEmpty(p); await p.close();
  }
  const ev = mock.backend.events().filter(e => e.cls === t.code);
  expect(new Set(ev.map(e => e.type))).toEqual(new Set(['teacher_start', 'start', 'check', 'answer', 'room', 'lock', 'end', 'pupil_feedback']));
  for (const e of ev) { expect(e.product).toBe('escape18-verzekerd'); expect(e.version).toMatch(/^verzekerd-v1\.2-/); }
  for (const e of ev.filter(e => e.type === 'room')) expect(Object.keys(e.data).sort()).toEqual(['room', 'sec']);
  const ans = ev.filter(e => e.type === 'answer');
  for (const e of ans) {
    expect(Object.keys(e.data).sort()).toEqual(['choice', 'first', 'hint', 'q', 'right', 'room', 'sec', 'tries']);
    const c = e.data.choice;
    expect(typeof c === 'string' || typeof c === 'number' || (Array.isArray(c) && c.length <= 20 && c.every(x => /^[a-z0-9][a-z0-9_-]{0,39}$/i.test(x)))).toBe(true);
  }
  expect(ans.filter(e => e.data.q === 'z3b-bewijs').map(e => e.data.choice)[0]).toEqual(['i1-al', 'i2-nog', 'i3-nog', 'i4-niet', 'i5-niet']);
  expect(ans.filter(e => e.data.q === 'z4a-wadlicht').map(e => e.data.choice)[0]).toBe(70);
});

test('more answers are a sort puzzle: every row gets a box, Controleer asks for all rows; three boxes in case 3', async ({ page, context }) => {
  const { p, L } = await pupil(page, context);
  const std = L.rooms.flatMap(R => R.questions.filter(Q => !Q.bonus));
  expect(std.filter(Q => Q.type === 'multi')).toEqual([]);
  expect(std.map(Q => Q.type).sort()).toEqual(['number', 'single', 'single', 'single', 'single', 'sort', 'sort', 'sort']);
  const Q = await toPuzzle(p, L, 'z3b-bewijs');
  await expect(p.locator('.v12-item')).toHaveCount(5);
  await expect(p.locator('.v12-item').first().locator('.opt')).toHaveText(['Heeft ze al', 'Moet nog', 'Hoeft niet of mag niet']);
  await p.locator(`input[data-sort="i1"][value="al"]`).check();
  await p.locator('[data-act="sort-ok"]').click();
  await expect(p.locator('#sorterr')).toHaveText('Kies eerst voor elke regel een vak.'); // one tick is never an answer
  await answerQ(p, Q, true);
  await expect(p.locator('#nudge')).toContainText('goed.'); // "x van 5 goed."
});

test('rekenen with a worked example and steps: case 2, 3 and 4; the example is no check item and has other numbers', async ({ page, context }) => {
  const L = SRC(); const ex = Object.fromEntries(L.rooms.flatMap(R => R.questions).filter(Q => Q.example).map(Q => [Q.id, Q.example]));
  expect(Object.keys(ex).sort()).toEqual(['z2a-kaartjes', 'z3a-termijn', 'z4a-wadlicht', 'z4b-vrijwillig']);
  // no example repeats the numbers of C3 or B3 (€ 300 or € 100 extra, € 700 or € 500 in total)
  for (const [id, x] of Object.entries(ex)) expect(x, id).not.toMatch(/€ (300|100) vrijwillig|€ (700|500) eigen risico/);
  for (const id of ['z4a-wadlicht', 'z4b-vrijwillig']) expect(L.rooms[3].questions.find(Q => Q.id === id).task, id).toMatch(/^Stap 1/);
  const { p, L: PL } = await pupil(page, context);
  await toPuzzle(p, PL, 'z4a-wadlicht');
  await expect(p.locator('#qex')).toContainText('Voorbeeld, al uitgewerkt:');
  await expect(p.locator('#qtask')).toContainText('Stap 2');
  await p.locator('#num').fill('470'); await p.locator('form[data-form="num"] button[type="submit"]').click();
  await expect(p.locator('#nudge')).toContainText('Kwam je op € 470?');
});

test('Weet je nog? before case 2, 3 and 4: no documents, no star, nothing sent; the cabinet: play order gets its own tip, 2348 opens', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context);
  await toPuzzle(p, L, 'z1b-yara'); await answerQ(p, await qOf(p, L), false);
  await p.locator('[data-act="next-q"]').click();
  if (await p.locator('[data-act="bonus-skip"]').count()) await p.locator('[data-act="bonus-skip"]').click();
  await p.locator('[data-act="next-room"]').click();
  await expect(p.locator('#rcq')).toHaveText(L.rooms[1].recall.q);
  await expect(p.locator('.esc-docs')).toHaveCount(0);
  await waitQueueEmpty(p); const before = mock.backend.events().filter(e => e.cls === t.code).length;
  await recallTap(p, L, false);
  await expect(p.locator('#rcfb')).toContainText(L.rooms[1].recall.fix);
  await waitQueueEmpty(p); expect(mock.backend.events().filter(e => e.cls === t.code).length).toBe(before);
  await playLesson(p, L, { stopAt: 'lock' });
  for (const [i, r] of L.kast.planner.rows.entries()) await expect(p.locator('.v12-planner li').nth(i)).toContainText(r[1]);
  for (const [i, d] of [...'2384'].entries()) await p.locator('#d' + i).fill(d);
  await p.locator('form[data-form="lock"] button[type="submit"]').click();
  await expect(p.locator('#lockerr')).toHaveText(L.kast.wrongPlay);
  for (const [i, d] of [...'2348'].entries()) await p.locator('#d' + i).fill(d);
  await p.locator('form[data-form="lock"] button[type="submit"]').click();
  await expect(p.locator('#opennext')).toBeAttached();
});

// ---------- the review of 19 Dec 2026 (GO MET EISEN): MOET 1 to 5 ----------
test('review MOET 1, 2 and 5: not insured, not "doing nothing"; no class video of v1.2 claimed; the boss sentence is whole', () => {
  const L = SRC(), all = pupilTexts(L).join(' \n ');
  expect(all).not.toMatch(/niks doe|Doe je niks|doe je niets|regel je niets|regelt geen zorgverzekering|regelt niets voor/i); // the source is about who is not insured
  const z1b = L.rooms[0].questions.find(Q => Q.id === 'z1b-yara'), opt = Object.fromEntries(z1b.options);
  expect(opt[z1b.correct]).toContain('Ben je niet verzekerd? Dan krijg je een brief van het CAK');
  expect(opt[z1b.correct]).toContain('Kijk na of dat geregeld is.');
  expect(opt.d).toBe('Klopt. Maar haast heeft het niet: voor de zorgverzekering bestaat geen boete.'); // wholly wrong now, not half true
  expect(L.rooms[0].docs.yara.messages.find(m => m[0] === 'y2')[2]).toBe('En wat als ik straks niet verzekerd ben?');
  expect(L.rooms[1].recall.q).toBe('Yara is 18 en blijkt niet verzekerd voor zorg. Wat gebeurt er?');
  expect(L.boss.items.find(x => x.id === 'b-niet').prompt).toBe('Je bent 18 en niet verzekerd voor zorg. Wat gebeurt er?');
  expect(L.debrief).toContain('Stelling 3. Ben je 18? Dan blijft je zorgverzekering gratis zolang je thuis woont.');
  expect(L.teacher.faq.map(f => f.q)).toContain('Loopt mijn verzekering vanzelf door als ik 18 word?');
  expect(L.boss.items.find(x => x.id === 'b-wie').rows.find(r => r[0] === 'r2')[1]).toBe('Je rijdt met je scooter de spiegel van een auto eraf.');
  // MOET 2: there is no class video of v1.2; the A4 and the plan say so, and the video page says the Verzekerd videos belong to v1.1
  const a4 = fs.readFileSync(path.join(REPO, 'tools', 'spelleiderskaart-verzekerd.html'), 'utf8'), plan0 = L.teacher.plan[0].text;
  for (const x of [a4, plan0]) { expect(x).not.toContain('klasvideo van versie 1.2'); expect(x).toContain('nog geen video voor versie 1.2'); }
  expect(fs.readFileSync(path.join(REPO, 'docenten', 'videos.html'), 'utf8')).toContain("deze drie video's horen bij versie 1.1");
});

test('review MOET 3: case 4 has two puzzels for everyone and the voluntary own risk as its one bonus; the guide line matches; Snel klaar? holds the expected loss', async ({ page, context }) => {
  const L = SRC();
  for (const R of L.rooms) { expect(R.questions.filter(Q => !Q.bonus), R.id).toHaveLength(2); expect(R.questions.filter(Q => Q.bonus), R.id).toHaveLength(1); } // the engine offers one bonus per case and says "2 puzzels"
  expect(L.rooms[3].questions.map(Q => [Q.id, !!Q.bonus])).toEqual([['z4r-rijen', false], ['z4a-wadlicht', false], ['z4b-vrijwillig', true]]);
  expect(L.rooms.flatMap(R => R.questions).map(Q => Q.id)).not.toContain('z4c-verwacht');
  expect(L.fast.q).toContain('verwachte schadebedrag'); expect(L.fast.a).toContain('€ 25');
  expect(L.guideAt).toEqual([5, 10, 15, 19]);
  const { p, L: PL } = await pupil(page, context);
  await toPuzzle(p, PL, 'z4r-rijen');
  await expect(p.locator('.esc-a .eyebrow').first()).toHaveText('Puzzel 1 van 2'); await expect(p.locator('#v12next')).toContainText('Puzzel 1 van 2');
  await answerQ(p, PL.rooms[3].questions[0], false); await p.locator('[data-act="next-q"]').click();
  await expect(p.locator('.esc-a .eyebrow').first()).toHaveText('Puzzel 2 van 2');
  await answerQ(p, PL.rooms[3].questions[1], false); await p.locator('[data-act="next-q"]').click();
  await expect(p.locator('#briefje')).toBeVisible();
  await p.locator('#bonusgo').click(); // a fast pair is ahead: the bonus of case 4 is the voluntary own risk
  await expect(p.locator('.v12-bonustag')).toBeVisible();
  expect((await qOf(p, PL)).id).toBe('z4b-vrijwillig');
  await answerQ(p, PL.rooms[3].questions[2], false); await p.locator('[data-act="next-q"]').click();
  await p.locator('[data-act="next-room"]').click();
  for (const [i, d] of [...'2348'].entries()) await p.locator('#d' + i).fill(d);
  await p.locator('form[data-form="lock"] button[type="submit"]').click();
  await expect(p.locator('#opennext')).toBeAttached();
});

// ---------- the eindbaas ----------
test('eindbaas after the end check: four forms and the fake mail of a made-up insurer; nothing is sent; ranks of the geldcoach', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context, { seed: 1 });
  const seen = await playLesson(p, L, { stopAt: 'boss' });
  expect(seen.slice(-3)).toEqual(['open', 'check-end', 'boss']);
  await waitQueueEmpty(p); const before = mock.backend.events().filter(e => e.cls === t.code);
  expect(before.map(e => e.type)).toContain('end');
  await expect(p.locator('.bx-startbox')).toContainText('plus 5 per ster');
  const types = await playBoss(p, L, { wrong: 4, stay: true });
  for (const k of ['mail', 'tf', 'tap', 'sort']) expect(types).toContain(k);
  const S = await p.evaluate(() => window.E18_BOSS_SCORE);
  expect(['Stagiair', 'Assistent', 'Adviseur', 'Topadviseur']).toContain(S.rank);
  await p.locator('#bossdone').click();
  await waitQueueEmpty(p);
  expect(mock.backend.events().filter(e => e.cls === t.code).length).toBe(before.length);
});

test('eindbaas data: balanced true or false, five signs of a fake each with a primary source, no real insurer, no link, nothing like a check item', () => {
  const B = SRC().boss;
  const tf = B.items.filter(x => x.type === 'tf');
  expect(tf.filter(x => x.answer).length).toBe(tf.filter(x => !x.answer).length);
  expect(tf.some(x => x.answer && /\b(nooit|altijd)\b/.test(x.text))).toBe(true); // a true sentence with "nooit": "stellig is onwaar" does not work
  for (const k of ['tf', 'ptf', 'tap', 'sort']) expect(B.items.filter(x => x.type === k).length, k).toBeGreaterThanOrEqual(B.order.filter(o => o === k).length);
  const signs = B.mail.parts.filter(x => x[3]);
  expect(signs.length).toBe(B.mail.n);
  for (const s of signs) { expect(s[5].length, s[0]).toBeGreaterThan(0); for (const k of s[5]) expect(['fhEmail', 'roPhishing']).toContain(k); expect(B.mail._bronnen[s[0]], s[0]).toBeTruthy(); }
  const mail = JSON.stringify(B.mail.parts);
  expect(mail).not.toMatch(/https?:/); // no link: the button is a grey block, every address ends on .example and cannot exist
  for (const m of mail.match(/[a-z0-9.-]+\.[a-z]{2,}/gi) || []) expect(m, m).toMatch(/\.example$/);
  expect(B.mail.stamp).toContain('Oefening');
  const all = JSON.stringify(B) + pupilTexts(SRC()).join(' ');
  for (const n of ['Zilveren Kruis', 'VGZ', 'Menzis', 'DSW', 'Achmea', 'Interpolis', 'Centraal Beheer', 'Ohra', 'FBTO', 'Univé', 'Nationale-Nederlanden', 'a.s.r.', 'Aegon', 'Allianz', ' CZ ']) expect(all, n).not.toContain(n);
  // not like C1 to C4 or B1 to B4: no brommer, no laptop or telephone that falls, no fietstas, no total of the own risk with € 300 or € 100 extra
  const bt = JSON.stringify(B.items);
  for (const w of ['brommer', 'laptop', 'telefoon', 'fietstas', '€ 700', '€ 500', 'gestolen is']) expect(bt, w).not.toContain(w);
});

// ---------- teacher ----------
test('teacher: one timer of 24 minutes, 45 minutes in the plan, the guide time per case on the board; the A4 names the reserve address, never the code', async ({ page }) => {
  const L = SRC();
  expect(L.minutes).toBe(24); expect(L.teacher.timers).toEqual([24]);
  const P = L.teacher.plan; expect(P[0].from).toBe(0); expect(P.at(-1).to).toBe(45);
  expect(P.map(x => x.title)).toContain('Nabespreken');
  expect(P.find(x => x.title === 'Nabespreken').text).toContain('vier stellingen');
  expect(L.debrief.filter(x => /^Stelling \d\./.test(x))).toHaveLength(4);
  await teacherStart(page, 'verzekerd');
  await page.locator('#tproj').click();
  const ends = L.guideAt.map(m => { const s = (24 - m) * 60; return `klaar bij ${String(Math.floor(s / 60)).padStart(2, '0')}:00`; });
  await expect(page.locator('.p-rooms li .p-ru').first()).toHaveText(ends[0]);
  const a4 = fs.readFileSync(path.join(REPO, 'tools', 'spelleiderskaart-verzekerd.html'), 'utf8');
  expect(a4).toContain('verzekerd-v11/#docent');
  for (const g of L.guideAt) { const s = (24 - g); expect(a4).toContain(String(s).padStart(2, '0') + ':00'); }
  expect(a4).not.toContain('2348');
  expect(fs.existsSync(path.join(REPO, 'pilotpakket', 'verzekerd-spelleiderskaart.pdf'))).toBe(true);
  expect(execFileSync('pdftotext', [path.join(REPO, 'pilotpakket', 'verzekerd-spelleiderskaart.pdf'), '-'], { encoding: 'utf8' })).not.toContain('2348');
});

test('content: no dashes, sources everywhere, a _bron for the new sentences, fictional senders, the privacy pages name the record', () => {
  const L = SRC(), keys = new Set(Object.keys(L.sources));
  for (const s of pupilTexts(L)) expect(s, s).not.toMatch(/[–—]| - /);
  for (const R of L.rooms) {
    expect(R._bron, R.id).toBeTruthy();
    for (const Q of R.questions) { if (Q.sources) for (const k of Q.sources) expect(keys.has(k), Q.id + ' ' + k).toBe(true); else expect(Q.sourceNone, Q.id).toBeTruthy(); }
    for (const D of Object.values(R.docs || {})) { const who = D.from || D.parties || D.site || D.sub || ''; if (D.type !== 'chat') expect(who, D.title).toMatch(/verzonnen/); }
  }
  for (const it of L.boss.items) { expect(it._bron, it.id).toBeTruthy(); for (const k of it.sources) expect(keys.has(k), it.id + ' ' + k).toBe(true); }
  for (const f of ['privacy.html', 'ict-en-privacy.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).toContain('Verzekerd na je 18e');
  expect(fs.readFileSync(path.join(REPO, 'en', 'privacy.html'), 'utf8')).toContain('Verzekerd na je 18e');
});

// ---------- keyboard, axe, small screens, motion ----------
test('keyboard only: sort with Space and the arrow keys, spot with Space, Controleer with Enter, the number with Enter', async ({ page, context }) => {
  const { p, L } = await pupil(page, context);
  let Q = await toPuzzle(p, L, 'z1a-tafel');
  await p.locator('input[data-sort="i1"][value="moet"]').focus();
  for (const [i] of Q.items) {
    await p.keyboard.press('Space'); if (Q.correct[i] === 'zelf') await p.keyboard.press('ArrowRight');
    await expect(p.locator(`input[data-sort="${i}"][value="${Q.correct[i]}"]`)).toBeChecked();
    await p.keyboard.press('Tab');
  }
  await expect(p.locator('[data-act="sort-ok"]')).toBeFocused();
  await p.keyboard.press('Enter');
  await expect(p.locator('#fb')).toContainText('Goed!');
  Q = await toPuzzle(p, L, 'z1c-lijstje', { bonus: true });
  await p.locator('[data-act="spot"][data-v="l1"]').focus();
  for (const [id] of Q.lines) { if (Q.correct.includes(id)) await p.keyboard.press('Space'); await p.keyboard.press('Tab'); }
  await expect(p.locator('[data-act="spot"][aria-pressed="true"]')).toHaveCount(2);
  await p.keyboard.press('Enter');
  await expect(p.locator('#fb')).toContainText('Goed!');
  Q = await toPuzzle(p, L, 'z4a-wadlicht');
  await p.locator('#num').focus(); await p.keyboard.type('70'); await p.keyboard.press('Enter');
  await expect(p.locator('#fb')).toContainText('Goed!');
});

test.describe('axe on the v1.2 screens', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected, as in a11y.spec.mjs
  for (const scheme of ['light', 'dark']) {
    test(`axe (${scheme}): prologue, sort, cards with example, three boxes, number with example, recall, cabinet, boss mail, end screen, board`, async ({ context }) => {
      const a = await context.newPage(); await a.emulateMedia({ colorScheme: scheme });
      await pin(a, 'E18_READ_MS', 60000); await a.addInitScript(() => { window.E18_BOSS_SEED = 1; });
      await a.goto(SITE() + 'verzekerd/'); const L = await lessonData(a);
      const check = async name => expect(await axe(a), name).toEqual([]);
      await playLesson(a, L, { stopAt: 'pro' }); await check('prologue');
      let Q = await toPuzzle(a, L, 'z1a-tafel'); await check('sort');
      await answerQ(a, Q, true); await check('sort, read time after a wrong answer');
      const b = await context.newPage(); await b.emulateMedia({ colorScheme: scheme }); await b.addInitScript(() => { window.E18_BOSS_SEED = 1; });
      await b.goto(SITE() + 'verzekerd/');
      const cb = async name => expect(await axe(b), name).toEqual([]);
      Q = await toPuzzle(b, L, 'z1b-yara'); await answerQ(b, Q, false); await cb('chat with the after messages');
      await b.locator('[data-act="next-q"]').click(); if (await b.locator('[data-act="bonus-skip"]').count()) await b.locator('[data-act="bonus-skip"]').click();
      await b.locator('[data-act="next-room"]').click(); await cb('Weet je nog?');
      Q = await toPuzzle(b, L, 'z2a-kaartjes'); await cb('cards with a worked example');
      Q = await toPuzzle(b, L, 'z3b-bewijs'); await cb('sort with three boxes');
      Q = await toPuzzle(b, L, 'z4a-wadlicht'); await cb('number with a worked example');
      await playLesson(b, L, { stopAt: 'lock' }); await cb('cabinet');
      await playLesson(b, L, { stopAt: 'boss' }); await cb('boss intro');
      await b.locator('#bossgo').click();
      for (let i = 0; i < 6 && (await b.evaluate(() => (document.querySelector('[data-boss]') || {}).dataset?.boss)) !== 'mail'; i++) await playBoss(b, L, { max: 1, stay: true });
      if ((await b.evaluate(() => (document.querySelector('[data-boss]') || {}).dataset?.boss)) === 'mail') { await b.waitForTimeout(800); await cb('boss: the fake mail'); }
      await playBoss(b, L, {}); await playLesson(b, L, {}); await cb('end screen with the statements');
      const c = await context.newPage(); await c.emulateMedia({ colorScheme: scheme });
      await c.goto(SITE() + 'verzekerd/#docent');
      await c.locator('[data-act="t-share"][data-v="ja"]').click(); await c.locator('[data-act="t-start"]').click();
      expect(await axe(c), 'teacher screen').toEqual([]);
      await c.locator('#tproj').click(); expect(await axe(c), 'board').toEqual([]);
    });
  }
});

test('360 px wide and 200 % zoom: no sideways scroll on any v1.2 screen; buttons and boxes at least 44 px high', async ({ page, context }) => {
  const t = await teacherStart(page, 'verzekerd');
  for (const vp of [{ width: 360, height: 740 }, { width: 683, height: 384 }]) {
    const p = await context.newPage(); await p.setViewportSize(vp); await p.goto(t.link); const L = await lessonData(p);
    const wide = async name => { const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); expect(w, name + ' at ' + vp.width).toBeLessThanOrEqual(0);
      const small = await p.evaluate(() => [...document.querySelectorAll('#app button:not(.sr), #app .v12-item .opt')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 44).map(e => (e.dataset.act || e.className) + ':' + Math.round(e.getBoundingClientRect().height)));
      expect(small, name).toEqual([]); };
    await playLesson(p, L, { stopAt: 'pro' }); await wide('prologue');
    let Q = await toPuzzle(p, L, 'z1a-tafel'); await wide('sort');
    await answerQ(p, Q, true); await wide('sort wrong');
    await toPuzzle(p, L, 'z2a-kaartjes'); await wide('cards');
    await toPuzzle(p, L, 'z3b-bewijs'); await wide('three boxes');
    await toPuzzle(p, L, 'z4a-wadlicht'); await wide('number');
    await playLesson(p, L, { stopAt: 'lock' }); await wide('cabinet');
    await p.close();
  }
});

test('reduced motion: no animation after a wrong answer, notes lie straight on the cabinet', async ({ page, context }) => {
  const { p, L } = await pupil(page, context, { motion: 'reduce' });
  const Q = await toPuzzle(p, L, 'z1a-tafel');
  await answerQ(p, Q, true);
  expect(await p.evaluate(() => document.getAnimations().length)).toBe(0);
  await playLesson(p, L, { stopAt: 'lock' });
  expect(await p.evaluate(() => [...document.querySelectorAll('.v12-notes li, .v12-kastnote')].map(e => getComputedStyle(e).transform))).toEqual(['none', 'none', 'none', 'none', 'none']);
});

test('les/verzekerd.html follows the lesson data (lespagina.py); the reserve address is on the A4, not on the site', () => {
  expect(execFileSync('python3', [path.join(LF, 'lespagina.py'), 'verzekerd', '--check'], { encoding: 'utf8' })).toContain('volgt de lesdata');
  expect(execFileSync('python3', [path.join(LF, 'lespagina.py'), 'route-18', '--check'], { encoding: 'utf8' })).toContain('volgt de lesdata');
  expect(fs.readFileSync(path.join(REPO, 'les', 'verzekerd.html'), 'utf8')).toContain('het kantoor van de geldcoach');
});
