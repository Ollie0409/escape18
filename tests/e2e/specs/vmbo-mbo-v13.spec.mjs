// Je eerste maand als 18-jarige (vmbo) and Je eerste baan (mbo) v1.3 (concept-afwijking 14, 23 Dec 2026): "Gok, kijk, doe" for vmbo 3-4 and mbo 2-3, on
// src/engine/doe.html.tpl with a class board (bord.html). What is measured stays as it was: the start and end check byte for byte, the lock codes 1724
// and 5423, the event shapes and tools/e18_analyse.py. The versions on main stay on the reserve addresses -v11/.
import { test, expect, SITE, teacherStart, lessonData, playLesson, playBoss, playStep, doStep, waitQueueEmpty, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { REPO } from '../lib/servers.mjs';

const MAIN = '3dffabf'; // main when the branch was made
const LF = path.join(REPO, 'tools', 'lesfabriek');
const FZ = { vmbo: JSON.parse(fs.readFileSync(new URL('../lib/je-eerste-maand-vmbo-v1.1-frozen.json', import.meta.url), 'utf8')), mbo: JSON.parse(fs.readFileSync(new URL('../lib/eerste-bijbaan-mbo-v1.1-frozen.json', import.meta.url), 'utf8')) };
const LESSONS = [
  { slug: 'je-eerste-maand-vmbo', key: 'vmbo', lock: '1724', reserve: 'je-eerste-maand-vmbo-v11', product: 'escape18-je-eerste-maand-vmbo', ranks: ['Starter', 'Helper', 'Coach', 'Topcoach'], site: 'belvonk.example' },
  { slug: 'eerste-bijbaan-mbo', key: 'mbo', lock: '5423', reserve: 'eerste-bijbaan-mbo-v11', product: 'escape18-eerste-bijbaan-mbo', ranks: ['Starter', 'Collega', 'Coach', 'Topcoach'], site: 'loonplein.example' }];
const PAGE = s => fs.readFileSync(path.join(REPO, s, 'index.html'), 'utf8'), SRC = s => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', s + '.json'), 'utf8'));
const git = (rev, f) => { try { return execFileSync('git', ['-C', REPO, 'show', rev + ':' + f], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const norm = s => String(s || '').replace(/\s+/g, ' ').trim(), steps = M => M.steps.concat([M.turbo]);
test.use({ actionTimeout: 15000 });
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const axe = async p => { await p.addScriptTag({ content: AXE }).catch(() => {}); return p.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] })).violations.map(v => ({ id: v.id, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) }))); };
// a stand-in for the device's voices: window.__said holds what was read
const stem = voices => `window.__said = []; Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => ${JSON.stringify(voices)}, speak: u => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 5); }, cancel() {}, addEventListener() {}, speaking: false } }); window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };`;
// a second class in the same browser: the teacher page locks its choices once a class runs, so start clean
const schoon = async page => { if (page.url().startsWith(SITE())) await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); };
async function pupil(page, context, slug, opts = {}) {
  await schoon(page);
  const t = await teacherStart(page, slug, opts.share ? { share: opts.share } : {}), p = await context.newPage();
  if (opts.motion) await p.emulateMedia({ reducedMotion: opts.motion }); if (opts.scheme) await p.emulateMedia({ colorScheme: opts.scheme }); if (opts.vp) await p.setViewportSize(opts.vp);
  if (opts.seed != null) await p.addInitScript(s => { window.E18_BOSS_SEED = s; }, opts.seed); if (opts.stem) await p.addInitScript(stem(opts.stem));
  await p.goto(t.link); return { t, p, L: await lessonData(p) };
}
// play until the mission task with this id is on the screen
async function toStep(p, L, id) {
  for (let i = 0; i < 120; i++) {
    if (await p.locator('.cy-mis').count()) { const s = await p.evaluate(() => window.E18_CYCLI.state()), M = L.cycli.missions[s.ri], Q = s.cy.ph === 'turbo' ? M.turbo : s.cy.ph === 'step' ? M.steps[s.cy.k] : null; if (Q && Q.id === id) return Q; await playStep(p, L, { bonus: true }); continue; }
    await playLesson(p, L, { maxSteps: 1 }).catch(e => { if (!/too many steps/.test(e.message)) throw e; });
  }
  throw new Error('not reached: ' + id);
}
const texts = (x, out = []) => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(y => texts(y, out)); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!k.startsWith('_') && !['id', 'kind', 'icon', 'room', 'url', 'k', 'i'].includes(k)) texts(v, out); return out; };
const zinnen = s => s.split(/(?<=[.!?])\s+/).filter(Boolean);

// ---------- what is measured ----------
for (const X of LESSONS) test(`${X.slug}: the start and end check byte for byte, lock code ${X.lock}, slug and room ids; the code is not the order of play`, () => {
  const live = JSON.parse(PAGE(X.slug).match(/window\.E18_LESSON=(.*);\n/)[1]);
  for (const Y of [live, SRC(X.slug)]) { expect(JSON.stringify(Y.check)).toBe(JSON.stringify(FZ[X.key].check)); expect(lockCodeOf(Y)).toBe(X.lock); expect(Y.slug).toBe(X.slug); expect(Y.lessonVersion).toBe('1.3'); expect(Y.rooms.map(R => R.digit).join('')).not.toBe(X.lock); }
});

test('vmbo: the checks are those of E18-D40 (the reserve page gives the same form A and B); the lesson shows each situation and document, options in data order', async ({ page }) => {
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

test('Route 18 and Verzekerd keep every byte; the doe template keeps the event field list and the events of route-18.html.tpl; e18_analyse.py is unchanged', () => {
  for (const f of ['route-18/index.html', 'route-18-v11/index.html', 'verzekerd/index.html', 'verzekerd-v11/index.html', 'tools/lesfabriek/src/engine/route-18.html.tpl',
    'tools/lesfabriek/src/lesdata/route-18.json', 'tools/lesfabriek/src/lesdata/verzekerd.json', 'tools/lesfabriek/src/lesdata/verzekerd-v11.json', 'tools/e18_analyse.py']) {
    const m = git(MAIN, f); if (!m) { test.info().annotations.push({ type: 'note', description: 'no git history: ' + f }); continue; }
    expect(fs.readFileSync(path.join(REPO, f), 'utf8') === m, f + ' equals main').toBe(true);
  }
  const man = JSON.parse(fs.readFileSync(path.join(LF, 'src', 'pages.json'), 'utf8'));
  expect(man['route-18'].engine).toBe('route-18.html.tpl'); expect(man.verzekerd.engine).toBe('route-18.html.tpl');
  for (const X of LESSONS) expect(man[X.slug].engine).toBe('doe.html.tpl');
  const a = fs.readFileSync(path.join(LF, 'src', 'engine', 'route-18.html.tpl'), 'utf8'), b = fs.readFileSync(path.join(LF, 'src', 'engine', 'doe.html.tpl'), 'utf8');
  const block = s => s.slice(s.indexOf('const CONF = [1, 2, 3];'), s.indexOf('function clean(type, data) {'));
  expect(block(a).length).toBeGreaterThan(1000); expect(block(b)).toBe(block(a));
  const calls = s => [...new Set([...s.matchAll(/plog\('([a-z_]+)'/g)].map(m => m[1]))].sort().join(',');
  expect(calls(b)).toBe(calls(a));
});

test('content: no lesson on the test, the key never the longest or shortest, B1 sentences, at most two sentences per screen part, no dashes, every source exists', () => {
  for (const X of LESSONS) {
    const L = SRC(X.slug), f = path.join(LF, 'src', 'lesdata', X.slug + '.json'), keys = new Set(Object.keys(L.sources));
    execFileSync('python3', [path.join(LF, 'checkoverlap.py'), f, '--quiet']); execFileSync('python3', [path.join(LF, 'antwoordlengte.py'), f, '--strikt']);
    for (const M of L.cycli.missions) for (const S of steps(M)) { expect(S.sources.length, S.id).toBeGreaterThan(0); for (const k of S.sources) expect(keys.has(k), S.id + ' ' + k).toBe(true);
      expect(zinnen([S.lead, S.situ, S.q].filter(Boolean).join(' ')).length, S.id).toBeLessThanOrEqual(2); }
    for (const T of L.doe.sporen) for (const s of T.steps) expect(zinnen(s.x).length, s.x).toBeLessThanOrEqual(2);
    const all = texts([L.prologue, L.cycli.missions, L.doe, L.kast, L.v13]);
    for (const s of all) { expect(s, s).not.toMatch(/[\u2013\u2014]/); for (const z of zinnen(s)) expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(16); }
    expect(JSON.stringify(L.cycli)).not.toMatch(/https?:/);
  }
});

test('the class board: files from the lesson data, a briefing of at most 60 seconds, exactly 45 minutes (doe_bord.py --check)', () => { expect(execFileSync('python3', [path.join(LF, 'doe_bord.py'), '--check'], { encoding: 'utf8' })).toContain('gelijk'); });

// ---------- a whole lesson ----------
for (const X of LESSONS) test(`${X.slug}: plays through right, and wrong first with Terugkijken and the Turbo; the events keep their shape`, async ({ page, context, mock }) => {
  test.setTimeout(420000);
  for (const o of [{}, { wrongFirst: true, bonus: true, hints: true, lockWrong: 1 }]) {
    const { t, p, L } = await pupil(page, context, X.slug, { seed: 1 }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    const seen = await playLesson(p, L, Object.assign({ feedback: true }, o)); expect(seen.filter(v => v === 'brief')).toHaveLength(4); expect(seen).toContain('open'); await waitQueueEmpty(p);
    const ev = mock.backend.events().filter(e => e.cls === t.code); expect([...new Set(ev.map(e => e.type))].sort()).toEqual(['answer', 'check', 'end', 'lock', 'pupil_feedback', 'room', 'start', 'teacher_start']);
    for (const e of ev) { expect(e.product).toBe(X.product); expect(e.version).toMatch(new RegExp('^' + X.slug + '-v1\\.3-')); }
    for (const e of ev.filter(e => e.type === 'room')) expect(Object.keys(e.data).sort()).toEqual(['room', 'sec']);
    const an = ev.filter(e => e.type === 'answer'); expect(an).toHaveLength(o.bonus ? 12 : 8); for (const e of an) { expect(Object.keys(e.data).sort()).toEqual(['choice', 'first', 'hint', 'q', 'right', 'room', 'sec', 'tries']); expect(e.data.first).toBe(!o.wrongFirst); expect(e.data.right).toBe(true); }
    expect(errs).toEqual([]); await p.close();
  }
});

test('Doe het nu: only official addresses, no field to fill in, nothing sent, a card with a day from today on', async ({ page, context, mock }) => {
  test.setTimeout(300000);
  for (const X of LESSONS) {
    const { t, p, L } = await pupil(page, context, X.slug); await playLesson(p, L, { feedback: true }); await waitQueueEmpty(p); const n = mock.backend.events().filter(e => e.cls === t.code).length, out = []; p.on('request', r => out.push(r.url()));
    await p.locator('#v13next').click(); await expect(p.locator('.nu-spoor')).toHaveCount(3);
    for (const T of L.doe.sporen) {
      await p.locator(`[data-nu="kies"][data-v="${T.id}"]`).click();
      for (const s of T.steps) { await expect(p.locator('.nu-x')).toHaveText(s.x); expect(await p.locator('#app input, #app textarea, #app select').count()).toBe(0);
        if (s.url) { expect(new URL(s.url).hostname).toMatch(/^(www\.rijksoverheid|www\.digid|digid)\.nl$/); const a = p.locator('.nu-url a'); await expect(a).toHaveAttribute('rel', 'noopener noreferrer'); await expect(a).toHaveAttribute('target', '_blank'); await expect(a).toHaveAttribute('href', s.url); }
        await p.locator('#nugo').click(); }
      await p.locator('[data-nu="dag"][data-v="2"]').click(); await expect(p.locator('#nukaart')).toContainText('zaterdag'); await expect(p.locator('#nukaart')).toContainText('Net gedaan: ' + T.label); await expect(p.locator('#nukaart')).not.toContainText(T.plan); await p.locator('[data-nu="anders"]').click();
    }
    await p.waitForTimeout(400); expect(out).toEqual([]); expect(mock.backend.events().filter(e => e.cls === t.code)).toHaveLength(n); await p.close();
  }
});

test('the help block: Geldfit, and with ?stad=rotterdam JIP Rotterdam and the Rotterdam card; any other value falls back', async ({ page, context }) => {
  test.setTimeout(240000);
  for (const [stad, x] of [['rotterdam', 'JIP Rotterdam'], ['constructor', 'Geldfit']]) { await schoon(page); const t = await teacherStart(page, 'je-eerste-maand-vmbo'), p = await context.newPage(); await p.goto(t.link + (t.link.includes('?') ? '&' : '?') + 'stad=' + stad); const L = await lessonData(p); await playLesson(p, L); await p.locator('#v13next').click(); await expect(p.locator('.nu-hulp')).toContainText(x); await p.close(); }
});

// ---------- reading aloud ----------
test('reading aloud: only a Dutch voice on the device itself; a speaker at every text; a voice message as text and speech; without such a voice no buttons', async ({ page, context }) => {
  test.setTimeout(240000);
  const nl = { lang: 'nl-NL', localService: true, name: 'a' }, ver = { lang: 'nl-NL', localService: false, name: 'b' }, en = { lang: 'en-GB', localService: true, name: 'c' };
  { const { p, L } = await pupil(page, context, 'eerste-bijbaan-mbo', { stem: [ver, en] }); await toStep(p, L, 'z1-schoenen'); expect(await p.evaluate(() => document.documentElement.classList.contains('spk'))).toBe(false); await expect(p.locator('.sp').first()).toBeHidden(); await expect(p.locator('.vp')).toBeHidden(); await expect(p.locator('.vb p')).toBeVisible(); await p.close(); }
  const { p, L } = await pupil(page, context, 'eerste-bijbaan-mbo', { stem: [ver, nl] }); const said = () => p.evaluate(() => window.__said.splice(0).join(' '));
  await playLesson(p, L, { stopAt: 'check-start' }); await p.locator('.ck-now .sp').click(); await p.waitForTimeout(200); expect(await said()).toContain('Antwoord 1:');
  await toStep(p, L, 'z2-mag'); await p.locator('.cy-posr .sp').click(); await p.waitForTimeout(150); expect(await said()).toMatch(/Lisa.*6 euro 50/);
  await toStep(p, L, 'z2-strook'); await p.locator('.cy-stick .sp').click(); await p.waitForTimeout(250); expect(await said()).toMatch(/Loonstrook.*8 euro 10.*9 euro 56/);
  await toStep(p, L, 'z1-schoenen'); await p.locator('.vp').click(); await p.waitForTimeout(100); expect(await said()).toContain('werkschoenen'); await p.locator('.cy-th .sp').click(); await p.waitForTimeout(200); expect(await said()).toContain('Antwoord 3:');
});

// ---------- the parts ----------
test('the check shows one question at a time; Volgende asks for an answer; the answers sent are the same', async ({ page, context, mock }) => {
  const { t, p, L } = await pupil(page, context, 'je-eerste-maand-vmbo'); await playLesson(p, L, { stopAt: 'check-start' }); const f = await p.locator('form[data-form="check"]').getAttribute('data-f');
  await expect(p.locator('fieldset.card:visible')).toHaveCount(1); await p.locator('#cknext').click(); await expect(p.locator('#ckerr')).toBeVisible(); await expect(p.locator('#cknav')).toContainText('Vraag 1 van 4');
  await playLesson(p, L, { stopAt: 'brief' }); await waitQueueEmpty(p); const e = mock.backend.events().find(x => x.cls === t.code && x.type === 'check'); expect(e.data.score).toBe(4); expect(e.data.form).toBe(f);
});

test('the budget: what must be paid first, then what fits, with something left; after three tries it shows what must be paid', async ({ page, context }) => {
  test.setTimeout(240000);
  const { p, L } = await pupil(page, context, 'je-eerste-maand-vmbo'), Q = await toStep(p, L, 'z1-budget'), tap = v => p.locator(`[data-cy="bud"][data-v="${v}"]`).click(), ok = () => p.locator('[data-cy="bud-ok"]').click();
  for (const i of Q.items) await tap(i.id); await expect(p.locator('#budover')).toContainText('Tekort € 100'); await ok(); await expect(p.locator('#cyfb')).toContainText('€ 100 tekort');
  await tap('schoen'); await ok(); await expect(p.locator('#cyfb')).toContainText('minstens € 30'); await p.reload(); await p.locator('.esc-go:visible').first().click(); await expect(p.locator('#budover')).toContainText('€ 20');
  await tap('zorg'); await ok(); await expect(p.locator('.bud-t.must')).toHaveCount(3); await expect(p.locator('#cyfb')).toContainText('zorgverzekering');
});

test('keyboard only: a mission from the start code to the open lock, with a visible focus', async ({ page, context }) => {
  test.setTimeout(240000);
  const { p, L } = await pupil(page, context, 'je-eerste-maand-vmbo'); await playLesson(p, L, { stopAt: 'brief' });
  await p.locator('#cycode').focus(); await p.keyboard.type(String(await p.evaluate(() => window.E18_CYCLI.code(1, 0)))); await p.keyboard.press('Enter');
  const naar = async sel => { for (let i = 0; i < 40; i++) { if (await p.evaluate(s => document.activeElement && document.activeElement.matches(s), sel)) { expect(await p.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2; }), sel).toBe(true); return; } await p.keyboard.press('Tab'); } throw new Error('no focus on ' + sel); };
  for (const v of ['s2', 's3']) { await naar(`[data-cy="tik"][data-v="${v}"]`); await p.keyboard.press('Space'); }
  await naar('[data-cy="tik-ok"]'); await p.keyboard.press('Enter'); await naar('#cyafter'); await p.keyboard.press('Enter'); await naar('#cygo'); await p.keyboard.press('Enter');
  for (const c of L.cycli.missions[0].steps[1].cards) { await p.keyboard.press(c.good === 'wel' ? 'ArrowRight' : 'ArrowLeft'); await p.waitForTimeout(80); }
  await expect(p.locator('#cyh2')).toContainText('Slot 1 is open');
});

test.describe('axe', () => {
test.use({ bypassCSP: true }); // only so axe can be injected; the CSP itself is checked in every other test here
for (const X of LESSONS) test(`${X.slug}: axe in light and dark, 360 px and 200 % zoom without sideways scroll, targets of 44 px, no animation with reduced motion`, async ({ page, context }) => {
  test.setTimeout(600000);
  for (const [scheme, vp] of [['light', { width: 360, height: 740 }], ['dark', { width: 683, height: 384 }]]) {
    const { p, L } = await pupil(page, context, X.slug, { scheme, vp, motion: 'reduce', stem: [{ lang: 'nl-NL', localService: true }] });
    const look = async (k, ax = true) => { await p.waitForTimeout(80); expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), k + ' wide').toBeLessThanOrEqual(0);
      const small = await p.$$eval('#app button, #app a.btn, #app label.opt, .nu-url a', els => els.filter(e => e.offsetWidth && !e.closest('.cy-fb') && Math.min(e.getBoundingClientRect().height, e.getBoundingClientRect().width) < 43.5).map(e => e.outerHTML.slice(0, 120))); expect(small, k + ' small').toEqual([]);
      expect(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length), k + ' animations').toBe(0); if (ax) expect(await axe(p), k).toEqual([]); };
    await playLesson(p, L, { stopAt: 'check-start' }); await look('check'); await playLesson(p, L, { stopAt: 'brief' }); await look('brief');
    for (const M of L.cycli.missions) for (const S of steps(M)) { await toStep(p, L, S.id); await look(S.id, scheme === 'light' || ['tik', 'budget'].includes(S.kind)); }
    await playLesson(p, L); await look('uitslag'); await p.locator('#v13next').click(); await look('doe'); await p.locator('.nu-spoor').first().click(); await look('stap'); for (const s of L.doe.sporen[0].steps) await p.locator('#nugo').click(); await p.locator('[data-nu="dag"]').first().click(); await look('kaart'); await p.locator('#v13next').click(); await look('afronden'); await p.close();
  }
});
});

// ---------- the class board ----------
for (const X of LESSONS) test(`${X.slug}: the board: same start codes as the laptops, no request outside its own files, De Stapel gets smaller, every phase fits a 1366x768 screen`, async ({ page }) => {
  test.setTimeout(240000); const out = [], errs = []; page.on('request', r => { if (!r.url().startsWith(SITE())) out.push(r.url()); }); page.on('pageerror', e => errs.push(String(e)));
  await page.goto(SITE() + X.slug + '/bord.html?klas=KQ7MP'); const L = SRC(X.slug), fase = () => page.evaluate(() => window.E18_BORDTEST.fase()), over = () => page.evaluate(() => window.E18_BORDTEST.over());
  const bord = await page.evaluate(() => [1, 2, 3, 4].flatMap(n => Array.from({ length: 17 }, (x, s) => window.E18_BORDTEST.code(n, s)))); expect(new Set(bord).size).toBe(68);
  const p2 = await page.context().newPage(); await p2.goto(SITE() + X.slug + '/'); expect(await p2.evaluate(() => [1, 2, 3, 4].flatMap(n => Array.from({ length: 17 }, (x, s) => window.E18_CYCLI.code(n, s, 'KQ7MP'))))).toEqual(bord); await p2.close();
  await page.locator('#bstart').click(); const plan = await page.evaluate(() => window.E18_BORDTEST.plan); let vorig = 100;
  const past = async k => { const o = await page.evaluate(() => { const s = document.getElementById('stage'); return [s.scrollHeight - s.clientHeight, document.documentElement.scrollWidth - innerWidth]; }); expect(o[0], k).toBeLessThanOrEqual(2); expect(o[1], k).toBeLessThanOrEqual(0); };
  for (const [k] of plan) { expect(await fase()).toBe(k); const n = k === 'intro' ? 5 : k.startsWith('brief') ? L.cycli.missions[Number(k.slice(-1)) - 1].dias.length : k === 'praat' ? 5 : 1;
    if (/^(tel\d|uitslag|doetel)$/.test(k)) { await past(k); await page.keyboard.press('ArrowUp'); await page.keyboard.press('Space'); expect(await over()).toBeLessThan(vorig); vorig = await over(); await page.keyboard.press('Space'); continue; }
    if (n > 1) { for (let i = 0; i < n; i++) { await past(k + i); await page.keyboard.press('Space'); } continue; }
    await past(k); if (k !== 'slot') { await page.keyboard.press('ArrowRight'); if (/^(mis\d|kast)$/.test(k)) { await page.waitForTimeout(400); await page.keyboard.press('ArrowRight'); } } }
  expect(out).toEqual([]); expect(errs).toEqual([]);
});

test.describe('axe on the board', () => {
test.use({ bypassCSP: true });
test('the board: axe on the main phases; a reload keeps the phase, the clock and De Stapel', async ({ page }) => {
  await page.goto(SITE() + 'je-eerste-maand-vmbo/bord.html?klas=KQ7MP'); expect(await axe(page)).toEqual([]); await page.locator('#bstart').click(); await page.waitForTimeout(700); expect(await axe(page)).toEqual([]);
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight'); await page.waitForTimeout(400); await page.keyboard.press('ArrowRight'); expect(await page.evaluate(() => window.E18_BORDTEST.fase())).toBe('tel1'); await page.keyboard.press('Space'); await page.waitForTimeout(1200); expect(await axe(page)).toEqual([]); const o = await page.evaluate(() => window.E18_BORDTEST.over());
  await page.reload(); expect(await page.evaluate(() => [window.E18_BORDTEST.fase(), window.E18_BORDTEST.over()])).toEqual(['tel1', o]);
});
});

// ---------- fixes after the grade of 23 December (bugs 1, 3, 8, 9 and 11; must-fixes 7b, 8b, 8c, 9a) ----------
test('bug 3 and 7b: space and the arrow stop a mission only on a second press, going back keeps its clock, pause says the laptops run on', async ({ page }) => {
  await page.goto(SITE() + 'je-eerste-maand-vmbo/bord.html?klas=KQ7MP'); const fase = () => page.evaluate(() => window.E18_BORDTEST.fase());
  await page.clock.install(); await page.reload(); await page.locator('#bstart').click(); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight'); expect(await fase()).toBe('mis1');
  await page.clock.runFor(60000); await page.keyboard.press('Space'); expect(await fase()).toBe('mis1'); await expect(page.locator('#hint')).toContainText('Druk nog een keer op spatie om te stoppen');
  await page.clock.runFor(4000); await page.keyboard.press('ArrowRight'); expect(await fase()).toBe('mis1'); // the first press was too long ago
  await page.clock.runFor(500); await page.keyboard.press('ArrowRight'); expect(await fase()).toBe('tel1');
  await page.keyboard.press('ArrowLeft'); expect(await fase()).toBe('mis1'); expect(await page.locator('#mtimer').textContent()).toMatch(/^2:/); // 3:20 minus more than a minute
  await page.keyboard.press('p'); await expect(page.locator('#hint')).toContainText('De laptops lopen door'); await page.keyboard.press('p'); await expect(page.locator('#hint')).not.toContainText('De laptops lopen door');
});

test('bug 9: in a perfect class De Stapel keeps 5 letters until the last count', async ({ page }) => {
  await page.goto(SITE() + 'eerste-bijbaan-mbo/bord.html?klas=KQ7MP'); await page.locator('#bstart').click();
  const fase = () => page.evaluate(() => window.E18_BORDTEST.fase()), over = () => page.evaluate(() => window.E18_BORDTEST.over()); let tellen = 0;
  for (let i = 0; i < 80 && tellen < 6; i++) { const k = await fase();
    if (/^(tel\d|uitslag|doetel)$/.test(k)) { for (let j = 0; j < 30; j++) await page.keyboard.press('ArrowUp'); await page.keyboard.press('Space'); tellen++; expect(await over(), k).toBe(k === 'doetel' ? 0 : Math.max(5, 100 - 20 * tellen)); await page.keyboard.press('Space'); }
    else { await page.keyboard.press('ArrowRight'); if (/^(mis\d|kast)$/.test(k)) { await page.waitForTimeout(350); await page.keyboard.press('ArrowRight'); } } }
  expect(tellen).toBe(6);
});

test('bug 8: a class code with one other character shares no start code; the teacher code checks itself; a typed code that does not is asked about once', async ({ page, context }) => {
  test.setTimeout(240000);
  const t = await teacherStart(page, 'je-eerste-maand-vmbo', { share: 'nee' }), p = await context.newPage();
  const som = k => [...k].reduce((n, ch, i) => n + (i + 1) * 'ABCDEFGHJKLMNPQRSTUVWXYZ65243897'.indexOf(ch), 0); expect(som(t.code) % 31, t.code).toBe(5);
  await p.goto(t.link); const L = await lessonData(p);
  const codes = k => p.evaluate(k => [1, 2, 3, 4].flatMap(n => Array.from({ length: 17 }, (x, s) => window.E18_CYCLI.code(n, s, k))), k);
  const goed = await codes('KQ7MP'); expect(new Set(goed).size).toBe(68); const fout = await codes('KQ7MQ'); expect(fout.filter(c => goed.includes(c))).toEqual([]);
  await p.goto(SITE() + 'je-eerste-maand-vmbo/'); await p.locator('#klas').fill('KQ7MP'); await playLesson(p, L, { stopAt: 'brief' });
  const code = String((await codes('KQ7MP'))[0]); await p.locator('#cycode').fill(code); await p.locator('#cystart').click();
  await expect(p.locator('#cycodeerr')).toContainText('Staat KQ7MP ook op het bord?'); await p.locator('#cycode').fill(code); await p.locator('#cystart').click(); await expect(p.locator('.cy-mis')).toBeVisible();
});

test('bug 1 and 8c: a late class is not cut 20:30 after its start check while its last mission is recent; Tijd! counts only its own locks', async ({ page, context }) => {
  test.setTimeout(240000);
  const t = await teacherStart(page, 'eerste-bijbaan-mbo', { share: 'nee' }), p = await context.newPage(); await p.clock.install(); await p.goto(t.link); const L = await lessonData(p);
  await playLesson(p, L, { stopAt: 'brief' }); await p.clock.fastForward('16:00');
  await p.locator('#cycode').fill(String(await p.evaluate(() => window.E18_CYCLI.code(1, 0)))); await p.locator('#cystart').click(); await expect(p.locator('.cy-mis')).toBeVisible();
  await p.clock.fastForward('06:00'); await p.clock.runFor(2000); await expect(p.locator('#stoph')).toHaveCount(0);
  await p.clock.fastForward('15:00'); await p.clock.runFor(2000); await expect(p.locator('.v13-time')).toContainText('0 van de 4 sloten zelf open.'); await expect(p.locator('.v13-time')).not.toContainText('briefjes');
  await expect(p.locator('#hudboss')).toHaveCount(0); await expect(p.locator('.v12-slotn')).toHaveText('0 van 4 open');
});

test('bug 11, 8b and 9a: after a reload the end screen keeps the step names; "later" keeps the plan on the card; the teacher screen has no timer or stop button', async ({ page, context }) => {
  test.setTimeout(300000);
  const t = await teacherStart(page, 'je-eerste-maand-vmbo'); await expect(page.locator('#tstop')).toHaveCount(0); await expect(page.locator('#tstopnote')).toContainText('Het klasbord heeft de klok.');
  const p = await context.newPage(); await p.goto(t.link); const L = await lessonData(p); await playLesson(p, L, { feedback: true });
  await p.reload(); await expect(p.locator('.v13-steps')).toContainText('Doe het nu'); await expect(p.locator('.v13-steps')).not.toContainText('Nabespreken');
  await p.locator('#v13next').click(); const T = L.doe.sporen[0]; await p.locator(`[data-nu="kies"][data-v="${T.id}"]`).click(); await p.locator('[data-nu="later"]').click(); await p.locator('[data-nu="dag"]').first().click();
  await expect(p.locator('#nukaart')).toContainText(T.plan); await expect(p.locator('#nukaart')).not.toContainText('Net gedaan');
});

// ---------- the eindbaas (as in v1.2) ----------
for (const X of LESSONS) {
  test(`${X.slug}: eindbaas after the end check: the first three are inspeelvragen (no time off), nothing is sent, ranks of the lesson`, async ({ page, context, mock }) => {
    const { t, p, L } = await pupil(page, context, X.slug, { seed: 1 });
    const seen = await playLesson(p, L, { stopAt: 'boss' });
    expect(seen.slice(-3)).toEqual(['open', 'check-end', 'boss']);
    await waitQueueEmpty(p); const before = mock.backend.events().filter(e => e.cls === t.code);
    expect(before.map(e => e.type)).toContain('end');
    expect(L.boss.softStart).toBe(3); expect(L.boss.baseSec).toBeGreaterThanOrEqual(75);
    await expect(p.locator('.bx-rules')).toContainText('De eerste 3 vragen zijn om in te komen');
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

test('teacher: 45 minutes in the plan without a gap, the A4 on one page without the code, privacy pages name both lessons, the info pages follow the lesson data', () => {
  for (const X of LESSONS) {
    const L = SRC(X.slug), P = L.teacher.plan; expect(P[0].from).toBe(0); expect(P[P.length - 1].to).toBe(45); for (let i = 1; i < P.length; i++) expect(P[i].from).toBe(P[i - 1].to);
    expect(fs.readFileSync(path.join(REPO, 'tools', `spelleiderskaart-${X.slug}.html`), 'utf8')).not.toContain(X.lock); expect(JSON.stringify(L.teacher.answers)).toContain(X.lock);
    const l = JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8')).lessons.find(x => x.slug === X.slug); expect(l.leerdoelen).toHaveLength(4); expect(l.last_checked).toBe(L.checked);
  }
  execFileSync('python3', [path.join(LF, 'lespagina.py'), ...LESSONS.map(X => X.slug), '--check']);
  for (const f of ['privacy.html', 'ict-en-privacy.html']) { const s = fs.readFileSync(path.join(REPO, f), 'utf8'); expect(s, f).toContain('Je eerste maand als 18-jarige (vmbo)'); expect(s, f).toContain('Je eerste baan (mbo)'); }
});
