// "Zeker weten?" (route-18-zeker/): Route 18 in a new form, a concept (pilotafwijking 25, not in a class before a passed play test).
// Same start and end check and the same events as version 1.3b of "Gok, kijk, doe"; the board and the laptops share no connection, only the class code.
// Content check: tools/zeker/controle.py. Scoring: tools/zeker/sim.mjs. A whole class on a fake clock: tools/zeker/test/klas.mjs (by hand).
import { test, expect, SITE, teacherStart, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import { st, norm, rust, codeFor, login, check, zaak, woord, naar, dagen, slot, einde } from '../lib/speler-zeker.mjs';
import { REPO } from '../lib/servers.mjs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const S = 'route-18-zeker', F = f => path.join(REPO, f), read = f => fs.readFileSync(F(f), 'utf8'), pageLesson = p => JSON.parse(read(p + '/index.html').match(/window\.E18_LESSON=(\{.*?\});\s/)[1]);
const pdf = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', F(f), '-'], { encoding: 'utf8' }).replace(/\s+/g, ' '), pages = f => +execFileSync('pdfinfo', [F(f)], { encoding: 'utf8' }).match(/^Pages:\s+(\d+)/m)[1];
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const words = async loc => (await loc.innerText()).split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
const sideways = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const stap = async p => (await st(p)).stap;
test.use({ trace: 'off', actionTimeout: 15000, contextOptions: { reducedMotion: 'reduce' } }); // long lessons with many taps: a trace and moving screens triple the time; the play test below runs with motion
test.describe.configure({ timeout: 180000 });

// A pair from the start screen to "klaar". o: {code, r, goed: (id) => bool, stop: step}
async function speel(p, o) {
  const L = await lessonData(p), goed = o.goed || (() => true); await login(p, o.code); await check(p, L, o.start == null ? 2 : o.start);
  await expect(p.locator('#wo')).toBeVisible(); await p.locator('#wo').pressSequentially(await woord(p));
  for (const r of [1, 2, 3]) {
    if (r > 1) await naar(p, r); const s = await st(p); if (s.stap === 's2a' || s.stap === 's3') { const c = L.zeker.sets[s.set]['r' + r][0]; await p.locator(`.optie[data-k="${c.opties.find(x => goed(c.id) ? x.goed : !x.goed).id}"]`).click(); await p.locator('.zk.z').click(); }
    if (r > 1) await p.evaluate(n => window.ZW.leerling.ga('r' + n), r); // the board step in between is a matter of time only
    for (let i = 0; i < 24; i++) { const id = await zaak(p, L, { goed: goed(i), zeker: i % 3 !== 2 }); if (id === 'feed') break; }
  }
  await naar(p, 4); if (await stap(p) !== 'kijk') await p.evaluate(() => window.ZW.leerling.ga('kijk'));
  await dagen(p, o.dagen); await p.locator('#ns').click(); if (o.mis) await slot(p, '4739'); if (o.mis) await expect(p.locator('#c0')).toHaveValue(''); await slot(p); await einde(p, L, o.eind == null ? 4 : o.eind);
  await expect(p.locator('#nk')).toBeVisible(); return L;
}

// ---------- 1. what may not change ----------
test('unlisted concept: noindex, in no list, no menu and no sitemap; own version; the checks are byte for byte those of Route 18; lock 4379', async () => {
  const html = read(S + '/index.html'); expect(html).toContain('<meta name="robots" content="noindex, nofollow">'); for (const f of ['sitemap.xml', 'lessons.json', 'index.html', 'docenten.html']) if (fs.existsSync(F(f))) expect(read(f), f).not.toContain(S);
  const raw = p => { const h = read(p + '/index.html'), a = h.indexOf('"check":{"A"'); let d = 0, i = h.indexOf('{', a); const b = i; for (; i < h.length; i++) { if (h[i] === '{') d++; if (h[i] === '}' && !--d) break; } return h.slice(b, i + 1); };
  expect(raw(S).length).toBeGreaterThan(2000); expect(raw(S)).toBe(raw('route-18')); expect(raw(S)).toBe(raw('route-18-cycli'));
  const L = pageLesson(S); expect(html).toMatch(/window\.E18_BUILD=\{"version":"route-18-vzeker-1\.0-\d{8}-[0-9a-f]{7}"\}/); expect(L.kast.order.map(id => L.rooms.find(r => r.id === id).digit).join('')).toBe('4379');
  const log = p => { const h = read(p), a = h.indexOf('/* Escape 18 results logging'); return h.slice(a, h.indexOf('MAX_BATCH', a) + 4000); }; expect(log(S + '/index.html')).toBe(log('route-18-cycli/index.html'));
});

test('tools: the page is built from tools/zeker, no case is a check question, guessing does not pay', () => {
  const run = (c, a) => execFileSync(c, a, { cwd: REPO, encoding: 'utf8', maxBuffer: 32 << 20 });
  run('python3', ['tools/zeker/maak.py', '--check']); expect(run('python3', ['tools/zeker/controle.py'])).toContain(' 0 fouten'); expect(run('node', ['tools/zeker/sim.mjs'])).not.toContain('FOUT');
});

test('one control date: page, teacher A4 (one page) and pdf agree; every source has a date; dates and amounts have a source', async () => {
  const L = pageLesson(S), d = s => new Date(s + 'T12:00:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), a4 = read(S + '/docent-a4.html').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  expect(L.checked).toBe(pageLesson('route-18-cycli').checked); expect(a4).toContain(d(L.checked)); expect(pdf(S + '/docent-a4.pdf')).toContain(d(L.checked)); expect(pages(S + '/docent-a4.pdf')).toBe(1); expect(pages(S + '/stemmen.pdf')).toBeLessThanOrEqual(2);
  for (const [k, s] of Object.entries(L.sources)) { expect(s.url, k).toMatch(/^https:\/\//); expect(s.checked, k).toMatch(/^2026-1[12]-\d\d$/); expect(s.until, k).toBeTruthy(); }
  const D = L.zeker.dagen; expect([D.jan.lang, D.apr.lang, D.mei.lang]).toEqual(['15 januari', '1 april', '1 mei']); expect([L.zeker.sets.A.bord.open.bedrag, L.zeker.sets.B.bord.open.bedrag]).toEqual([3309, 1968]); expect(L.zeker.bedragen.gelezen).toBe('2026-12-23');
  for (const f of ['docent-a4.html', 'stemmen.html', 'index.html']) expect(read(S + '/' + f), f).not.toMatch(/[\u2013\u2014]/);
});

// ---------- 2. the measurement ----------
const SHAPE = { teacher_start: ['lang', 'rooms', 'variant'], start: ['lang', 'variant'], check: ['ceil', 'form', 'items', 'max', 'phase', 'score'], answer: ['choice', 'first', 'hint', 'q', 'right', 'room', 'sec', 'tries'], room: ['room', 'sec'], lock: ['opened', 'sec'], end: ['sec'], pupil_feedback: ['fun', 'learned'], feedback: ['again', 'notworked', 'used', 'worked'] };
for (const set of ['A', 'B']) test(`set ${set}: three pairs play the whole lesson; only the events and fields of version 1.3b, the class result comes back, nothing about persons, days or plans is sent`, async ({ page, context, mock }) => {
  const t = await teacherStart(page, S), code = await codeFor(page, set, 2); // a code of the set; the teacher screen gives a random one
  await page.evaluate(c => { const k = 'e18-tstate-route-18-zeker', x = JSON.parse(localStorage.getItem(k)); x.code = c; localStorage.setItem(k, JSON.stringify(x)); }, code); await page.reload(); await expect(page.locator('#tcode')).toHaveText(code);
  await page.evaluate(([c, v]) => { window.E18Log.send({ type: 'teacher_start', product: 'escape18-route-18', version: v, cls: c, session: window.E18Log.newSession(), data: { variant: 'basis', rooms: 4, lang: 'nl' } }); window.E18Log.flush(); }, [code, await page.evaluate(() => window.E18_BUILD.version)]);
  const wie = [{ goed: () => true, start: 4 }, { goed: i => typeof i === 'string' ? false : i % 2 === 1, start: 1, eind: 3, mis: 1 }, { goed: i => typeof i === 'string' ? true : i % 3 > 0, start: 2, dagen: { niks: true } }]; let L;
  for (const w of wie) { const p = await context.newPage(); await p.goto(SITE() + S + '/?klas=' + code); await expect(p.locator('.klasis')).toContainText(code); L = await speel(p, { ...w, code }); await waitQueueEmpty(p); await p.evaluate(() => localStorage.clear()); await p.close(); }
  const ev = mock.backend.events().filter(e => e.cls === code), v = await page.evaluate(() => window.E18_BUILD.version); expect(new Set(ev.map(e => e.session)).size).toBe(4); expect(t.code).not.toBe('');
  for (const e of ev) { expect(e.product).toBe('escape18-route-18'); expect(e.version).toBe(v); expect(Object.keys(SHAPE), e.type).toContain(e.type); for (const k of Object.keys(e.data)) expect(SHAPE[e.type], `${e.type}.${k}`).toContain(k); }
  const per = Object.values(Object.groupBy(ev.filter(e => e.type !== 'teacher_start'), e => e.session)); expect(per).toHaveLength(3); const rooms = L.rooms.map(r => r.id);
  for (const l of per) { const n = x => l.filter(e => e.type === x); for (const x of ['start', 'end', 'pupil_feedback']) expect(n(x), x).toHaveLength(1); expect(n('check').map(e => e.data.phase)).toEqual(['start', 'end']); expect(new Set(n('check').map(e => e.data.form)).size).toBe(2); expect(n('room').map(e => e.data.room).sort()).toEqual(rooms.slice().sort());
    expect(n('lock').at(-1).data.opened).toBe(true); const q = n('answer').map(e => e.data.q); expect(new Set(q).size, 'one answer event per case or card').toBe(q.length); expect(q.length).toBeGreaterThanOrEqual(15); for (const e of n('answer')) { expect(rooms).toContain(e.data.room); expect(e.data.q).toMatch(new RegExp('^' + set.toLowerCase() + '\\d-[a-z]+(-k\\d)?$')); expect(e.data.hint).toBe(false); expect(e.data.first).toBe(e.data.tries === 1 && e.data.right); } }
  const tekst = JSON.stringify(ev); for (const w of ['2027-06-12', '2028', 'mee', 'niks', 'vergeet', 'alleen', 'Links', 'bach']) expect(tekst, w).not.toContain(`"${w}"`);
  await page.locator('[data-act="res"]').click(); await expect(page.locator('#tres')).toContainText('3 tweetallen'); await expect(page.locator('#tres')).toContainText('Startcheck gemiddeld');
});

test('Nee sends nothing at all, also when a pupil types the code without the link; feedback only with the tick', async ({ page, context, mock }) => {
  const t = await teacherStart(page, S, { share: 'nee' }); expect(t.code).toMatch(/^\d{5}$/); expect(t.link).toContain('log=0');
  for (const url of [t.link, SITE() + S + '/']) { const p = await context.newPage(); await p.goto(url); await speel(p, { code: t.code }); await p.waitForTimeout(300); await p.evaluate(() => localStorage.removeItem('e18-run-route-18-zeker')); await p.close(); }
  expect(mock.backend.events()).toHaveLength(0);
  await page.locator('#ff [name="again"][value="ja"]').check(); await page.locator('#ff [name="used"][value="heel"]').check(); await page.locator('#ff button').click(); await expect(page.locator('#ferr')).toContainText('U koos Nee'); expect(mock.backend.events()).toHaveLength(0);
  await page.locator('#ff [name="fbok"]').check(); await page.locator('#ff button').click(); await expect(page.locator('#tfb')).toContainText('Dank u wel'); await expect.poll(() => mock.backend.events().map(e => e.type)).toEqual(['feedback']);
});

test('play test: ?speeltest=1 sends nothing and ends with a card for the supervisor', async ({ page, mock }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.goto(SITE() + S + '/?speeltest=1'); const code = await codeFor(page, 'A', 1); await speel(page, { code }); await expect(page.locator('.speelkaart')).toContainText('Uit het hoofd: 5 van 5'); expect(mock.backend.events()).toHaveLength(0);
});

// ---------- 3. the next class ----------
test('a second class: the teacher screen gives other messages, the board starts again, a used laptop takes the new code at once', async ({ page, context, mock }) => {
  const een = await teacherStart(page, S), setOf = c => page.evaluate(c => window.ZW.kern.setVan(c), c), s1 = await setOf(een.code), p = await context.newPage(); await p.goto(een.link); const L = await lessonData(p); await login(p, een.code); await check(p, L); await p.locator('#wo').pressSequentially(await woord(p)); await zaak(p, L); await waitQueueEmpty(p); await waitQueueEmpty(page);
  await page.locator('[data-act="bord"]').click(); await expect(page.locator('#toneel')).toBeVisible(); expect(await page.evaluate(() => window.ZW.bord.S().klas)).toBe(een.code); await page.evaluate(() => window.ZW.bord.ga(window.ZW.bord.R().length - 1)); await page.locator('#nk').click();
  await expect(page.locator('h1')).toHaveText('Voor de docent'); await page.locator('[data-act="nieuw"]').click(); await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click(); const twee = (await page.locator('#tcode').textContent()).trim(); expect(twee).not.toBe(een.code); expect(await setOf(twee)).not.toBe(s1); expect(await page.evaluate(([a, b]) => { const K = window.ZW.kern; return K.woorden(a).filter(w => K.woorden(b).includes(w)); }, [een.code, twee]), 'an old laptop cannot start along with the new class').toEqual([]); await waitQueueEmpty(page);
  await page.locator('[data-act="bord"]').click(); await expect.poll(() => page.evaluate(() => window.ZW.bord && window.ZW.bord.S() && [window.ZW.bord.S().klas, window.ZW.bord.S().i])).toEqual([twee, 0]);
  const oud = (await st(p)).sessie; await p.locator('#klasknop').click(); await p.locator('#kl2').fill('ABCDE'); await p.locator('#fk .knop').click(); await expect(p.locator('#kerr')).toContainText('klopt niet'); await p.locator('#kl2').fill(twee); await p.locator('#fk .knop').click();
  await expect(p.locator('form[data-phase="start"]')).toBeVisible(); const s = await st(p); expect([s.klas, s.n, Object.keys(s.uit).length]).toEqual([twee, 100, 0]); expect(s.sessie).not.toBe(oud); await waitQueueEmpty(p); expect(mock.backend.events().filter(e => e.type === 'start').map(e => e.cls)).toEqual([een.code, twee]);
  await p.goto('about:blank'); await p.goto(SITE() + S + '/'); expect(await stap(p), 'same tab: the pair is back where it was').toBe('check1');
  const q = await context.newPage(); await q.goto(SITE() + S + '/'); await expect(q.locator('#verder'), 'a new tab asks for the code, and offers the old pair').toContainText(twee); await q.locator('#kl').fill(een.code); await q.locator('#fs .knop').click(); expect((await st(q)).klas).toBe(een.code); await waitQueueEmpty(q);
});

test('second group on a laptop opened with the QR link of the first: Nieuwe klas on the start screen, at Jouw dag and through the code; after a reload it stays the new class and logs under the new code', async ({ page, context, mock }) => {
  const een = await teacherStart(page, S, { share: 'nee' }), weg = { chip: p => p.locator('#klasknop').click(), jouwdag: async p => { await p.evaluate(() => window.ZW.leerling.ga('plan')); await expect(p.locator('#nkv')).toHaveText('Nieuwe klas'); await p.locator('#nkv').click(); }, eind: async p => { await p.evaluate(() => window.ZW.leerling.ga('klaar')); await p.locator('#nk').click(); }, begin: null };
  await page.locator('[data-act="nieuw"]').click(); await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click(); const twee = (await page.locator('#tcode').textContent()).trim(); await waitQueueEmpty(page);
  for (const [naam, doe] of Object.entries(weg)) { const n = mock.backend.events().filter(e => e.type === 'start').length, p = await context.newPage(); await p.goto(een.link); const L = await lessonData(p);
    if (doe) { await login(p, een.code); await check(p, L); await doe(p); if (naam === 'eind') { await expect(p.locator('#kl')).toBeVisible(); await login(p, twee); } else { await p.locator('#kl2').fill(twee); await p.locator('#fk .knop').click(); } } else { await expect(p.locator('#kl')).toHaveCount(0); await p.locator('#ak').click(); await login(p, twee); }
    await expect(p.locator('form[data-phase="start"]')).toBeVisible(); expect(p.url(), naam).not.toContain(een.code); await waitQueueEmpty(p); await p.reload(); await p.waitForFunction(() => window.ZW && window.ZW.leerling.S().stap === 'check1'); expect((await st(p)).klas, naam).toBe(twee); await check(p, L); await waitQueueEmpty(p);
    const ev = mock.backend.events(); expect(ev.filter(e => e.type === 'start').length, naam).toBe(n + 1); expect(new Set(ev.map(e => e.cls)), naam).toEqual(new Set([twee])); await p.evaluate(() => { localStorage.removeItem('e18-run-route-18-zeker'); sessionStorage.clear(); }); await p.close({ runBeforeUnload: false }); }
});

test('between the start check and the start word a fast pair practises with a source on the screen: nothing about the lesson, nothing sent, the count starts again at 100', async ({ page, mock }) => {
  await page.goto(SITE() + S + '/'); const L = await lessonData(page), code = await codeFor(page, 'A', 2); await page.evaluate(([c, v]) => { window.E18Log.send({ type: 'teacher_start', product: 'escape18-route-18', version: v, cls: c, session: window.E18Log.newSession(), data: { variant: 'basis', rooms: 4, lang: 'nl' } }); window.E18Log.flush(); }, [code, await page.evaluate(() => window.E18_BUILD.version)]);
  await login(page, code); await check(page, L); await waitQueueEmpty(page); const n = mock.backend.events().length, alle = L.zeker.oefenen.bronnen.flatMap(b => b.berichten); expect(alle.length).toBeGreaterThanOrEqual(24); await expect(page.locator('#inh')).toContainText('Telt nog niet'); let tekst = '';
  for (let i = 0; i < 10; i++) { tekst += ' ' + await page.locator('#inh').innerText(); const t = norm(await page.locator('.stuurkaart .b-t').textContent()), k = alle.find(b => b.t === t); expect(k, t).toBeTruthy(); await page.locator(`.sch.z.${k.ja ? 'door' : 'stop'}`).click(); await expect(page.locator('.uitslag.ja')).toBeVisible(); await page.locator('.uitslag .knop').click(); }
  expect(tekst).not.toMatch(/\b(mbo|hbo|uni|studie\w*|student\w*|diploma|duo|beurs|lening|aanmelden|verzekering|premie)\b/i); expect((await st(page)).n).toBe(60); await waitQueueEmpty(page); expect(mock.backend.events()).toHaveLength(n);
  await page.keyboard.type(await woord(page)); await expect(page.locator('.optie')).toHaveCount(4); expect((await st(page)).n).toBe(100);
});

test('never daring or clicking along earns nothing in the feed: only Zeker and right takes a phone off', async ({ page }) => {
  await page.goto(SITE() + S + '/?log=0'); const L = await lessonData(page); expect(await page.evaluate(() => { const f = window.ZW.kern.feed; return [f(true, true), f(true, false), f(false, false), f(false, true)]; })).toEqual([-1, 0, 1, 2]);
  await login(page, await codeFor(page, 'A')); await check(page, L); await page.locator('[data-ronde="5"]').click(); await page.locator('#wf').click(); const n0 = (await st(page)).n; expect(await zaak(page, L, { zeker: false })).toBe('feed'); expect((await st(page)).n).toBe(n0); await zaak(page, L, { zeker: false, goed: false }); expect((await st(page)).n).toBe(n0 + 1); await zaak(page, L); expect((await st(page)).n).toBe(n0);
});

test('a typo in the class code is noticed; the code on the board always works', async ({ page }) => {
  await page.goto(SITE() + S + '/?log=0'); const code = await codeFor(page, 'B'); await page.locator('#kl').fill('AB'); await page.locator('#fs .knop').click(); await expect(page.locator('#kerr')).toContainText('5 tekens');
  const typo = code.slice(0, 4) + (code[4] === 'K' ? 'L' : 'K'); await page.locator('#kl').fill(typo); await page.locator('#fs .knop').click(); await expect(page.locator('#kerr')).toContainText(typo); await expect(page.locator('form[data-form="check"]')).toHaveCount(0); await login(page, code.toLowerCase());
});

// ---------- 4. when something goes wrong ----------
for (const n of [1, 2, 3]) test(`no board: ${n} pupil(s) at one laptop play to the end by themselves, no wifi in round 4`, async ({ page }) => {
  await page.goto(SITE() + S + '/?log=0'); const L = await lessonData(page); await login(page, await codeFor(page, n === 2 ? 'B' : 'A')); await check(page, L); await page.locator('#gb').click(); await page.locator('#ja').click();
  for (let i = 0; i < 90 && await stap(page) !== 'kijk'; i++) { await rust(page); const s = await stap(page);
    if (n !== 2 && await page.locator(n === 1 ? '#p1' : '#p3').count()) await page.locator(n === 1 ? '#p1' : '#p3').click();
    if (['praat', 'b3'].includes(s)) await page.locator('#v').click(); else if (s === 's2b') await page.locator('.zk.z').click(); else await zaak(page, L, { goed: i % 4 !== 1 }); }
  expect((await st(page)).p).toHaveLength(n); await dagen(page, { niks: true }); await page.locator('#ns').click(); await slot(page); await einde(page, L); const s = await st(page); expect(s.p.every(q => q.dag && q.staat && q.gezegd)).toBe(true); await expect(page.locator('#nk')).toBeVisible();
});

test('a late pair jumps in with one tap, a wrong start word says so, a pair that drifted follows the board again', async ({ page }) => {
  await page.goto(SITE() + S + '/?log=0'); const L = await lessonData(page), code = await codeFor(page, 'A'); await login(page, code); await check(page, L); await page.locator('#wo').pressSequentially('hond'); await expect(page.locator('#werr')).toContainText('Kijk nog eens'); await expect(page.locator('#wo')).toHaveValue(''); await page.locator('#wo').pressSequentially('kaas'); await expect(page.locator('#werr')).toContainText(code); await expect(page.locator('#wo')).toHaveValue('');
  await page.locator('[data-ronde="2"]').click(); expect(await stap(page)).toBe('s2a'); expect((await st(page)).kamers[1]).toBe(1);
  await naar(page, 3); expect(await stap(page)).toBe('s3'); await naar(page, 5); expect(await stap(page)).toBe('slot'); await page.locator('#wf').click(); expect(await zaak(page, L)).toBe('feed'); await page.locator('#fterug').click(); await slot(page); await expect(page.locator('#v')).toBeVisible();
});

test('reload in the middle: the laptop and the board go on where they were', async ({ page, context }) => {
  const t = await teacherStart(page, S), p = await context.newPage(); await p.goto(t.link); const L = await lessonData(p); await login(p, t.code); await check(p, L); await p.locator('#wo').pressSequentially(await woord(p)); await zaak(p, L); await zaak(p, L); const a = await st(p); await waitQueueEmpty(p); await p.reload(); await p.waitForFunction(() => window.ZW && window.ZW.leerling.S().stap === 'r1'); const b = await st(p); expect([b.n, b.sessie, b.klok, Object.keys(b.uit).length]).toEqual([a.n, a.sessie, a.klok, Object.keys(a.uit).length]);
  await page.locator('[data-act="bord"]').click(); await expect(page.locator('#toneel')).toBeVisible(); await page.evaluate(() => { const B = window.ZW.bord; B.ga(B.R().findIndex(x => x.k === 'r2')); }); await page.waitForTimeout(200); await page.reload(); await expect.poll(() => page.evaluate(() => window.ZW.bord && window.ZW.bord.S() && window.ZW.bord.R()[window.ZW.bord.S().i].k)).toBe('r2');
});

test('own phone in round 4 (QR code on the board): only the search, no code, no events', async ({ page, mock }) => {
  await page.setViewportSize({ width: 360, height: 740 }); await page.goto(SITE() + S + '/?stap=1&klas=AAAAA'); await page.locator('[data-we="open"]').click(); await expect(page.locator('.site')).toHaveCount(2); for (const a of await page.locator('.site').all()) expect(await a.getAttribute('href')).toMatch(/^https:\/\/(www\.)?(studiekeuze123|kiesmbo)\.nl\//);
  await page.locator('#dt').fill('2020-01-01'); await page.locator('#fd .knop').click(); await expect(page.locator('#derr')).toContainText('nog komt'); await page.locator('#dt').fill('2027-06-12'); await page.locator('#fd .knop').click(); await expect(page.locator('.dagkaart')).toContainText('zaterdag 12 juni 2027');
  const [d] = await Promise.all([page.waitForEvent('download'), page.locator('#ics').click()]); const ics = fs.readFileSync(await d.path(), 'utf8'); expect(ics).toContain('DTSTART;VALUE=DATE:20270612'); await page.locator('#staat').click(); expect(await sideways(page)).toBeLessThanOrEqual(0); expect(mock.backend.events()).toHaveLength(0);
});

// ---------- 5. the board ----------
const bordOp = async (page, set, vp) => { await page.goto(SITE() + S + '/'); const code = await codeFor(page, set, 1); await page.evaluate(c => localStorage.setItem('e18-tstate-route-18-zeker', JSON.stringify({ v: 1, code: c, share: true, session: 'AAAAAAAAAA', at: Date.now(), startAt: Date.now(), aantal: 28, les: 45, staan: false })), code); if (vp) await page.setViewportSize(vp); await page.goto('about:blank'); await page.goto(SITE() + S + '/#bord'); await page.waitForFunction(() => window.ZW && window.ZW.bord.S()); return code; };
const bk = page => page.evaluate(() => { const S = window.ZW.bord.S(), s = window.ZW.bord.R()[S.i]; return { i: S.i, k: s.k, plan: S.plan, knop: document.querySelector('#kd').classList.contains('klop') ? document.querySelector('#kd').textContent.trim() : '' }; });
test('the board runs by itself: six presses in a lesson, every press is announced on the board, done within 45 minutes; the laptop is in the same phase all the time', async ({ page, context }) => {
  await context.clock.install({ time: new Date('2027-01-11T09:00:00+01:00') }); await page.emulateMedia({ reducedMotion: 'reduce' }); const code = await bordOp(page, 'A'), p = await context.newPage(); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.goto(SITE() + S + '/?log=0'); const L = await lessonData(p); await login(p, code); await check(p, L);
  await page.bringToFront(); await context.clock.pauseAt(new Date('2027-01-11T09:05:00+01:00')); await page.evaluate(() => window.ZW.bord.ga(0)); const nu = x => x.evaluate(() => Date.now()); expect(await nu(p)).toBe(await nu(page)); let druk = 0, sec = 0, vorig = '', pauze = 0; const gezien = [], NAAR = { r1: 'r1', b1: 'b1', s2a: 's2a', r2: 'r2', s3: 's3', r3: 'r3', b4: 'b4', r4: 'kijk' };
  for (; sec < 2700; sec += 5) { await context.clock.runFor(5000); let s = await bk(page); if (s.k !== vorig) { gezien.push(s.k); vorig = s.k; pauze = sec; }
    if (s.k === 'r1' && sec - pauze >= 10 && await stap(p) === 'wacht') { await p.evaluate(w => { const i = document.getElementById('wo'); i.value = w; i.dispatchEvent(new Event('input', { bubbles: true })); }, await woord(p, s.plan)); }
    if (NAAR[s.k] && sec - pauze >= 15) { const z = await stap(p); expect([NAAR[s.k], 'b' + NAAR[s.k][1], 'praat'], `${s.k} at ${sec} s`).toContain(z); }
    if (s.knop && sec - pauze >= ({ login: 200, eind: 200 }[s.k] || 5)) { if (s.k === 'handen') { expect(s.knop).toBe('Enter'); await page.keyboard.type('17'); druk += 2; await page.keyboard.press('Enter'); } else { expect(s.knop).toMatch(/^spatie/); await page.keyboard.press(' '); } druk++; }
    if (s.k === 'einde') break; }
  expect(druk).toBe(6); expect(sec).toBeLessThan(2700); expect([...new Set(gezien)]).toEqual(['titel', 'open', 'login', 'drie', 'r1', 'b1', 's2a', 'praat', 's2b', 'b2', 'r2', 'b2c', 's3', 'b3', 'r3', 'b3c', 'b4', 'r4', 'handen', 'uitslag', 'c4', 'slot', 'eind', 'terug', 'sam', 'plan', 'einde']); await expect(page.locator('#binh')).toContainText('17 dagen');
});

test('too few days: one extra minute, then the lock opens anyway; a class that logs in late gets the short plan', async ({ page }) => {
  await bordOp(page, 'B'); const ga = k => page.evaluate(k => { const B = window.ZW.bord; B.ga(B.R().findIndex(x => x.k === k)); }, k); await ga('handen'); await page.keyboard.press('Enter'); expect((await bk(page)).k, 'an empty number does nothing').toBe('handen'); await page.keyboard.type('3'); await page.keyboard.press('Enter'); await expect(page.locator('#binh')).toContainText('Nog 11 te weinig'); await page.keyboard.press('ArrowRight'); expect((await bk(page)).k).toBe('handen');
  await page.keyboard.type('5'); await page.keyboard.press('Enter'); await expect(page.locator('#binh')).toContainText('Het slot gaat open'); await page.keyboard.press('ArrowRight'); expect((await bk(page)).k).toBe('c4');
  const plan = (sec, les) => page.evaluate(([a, b]) => window.ZW.kern.kiesPlan(a, b * 60), [sec, les]); expect(await plan(320, 45)).toBe(0); expect(await plan(600, 45)).toBe(1); expect(await plan(900, 45)).toBe(2); expect(await plan(320, 40)).toBe(1); expect(await plan(500, 40)).toBe(2);
});

test('the peak: answers drop out, but laptops stay as they are and open all at once on three; nobody is named or left as the last one', async ({ page }) => {
  for (const set of ['A', 'B']) for (const staan of [false, true]) { await bordOp(page, set); if (staan) await page.keyboard.press('s'); const t = await page.evaluate(() => { const B = window.ZW.bord, out = []; B.R().forEach((x, i) => { if (x.k === 'b3') { B.ga(i); out.push(document.getElementById('binh').innerText + ' | ' + document.getElementById('btip').textContent); } }); return out; });
    const op = t.findIndex(x => /Op drie:\s+allemaal (open|zitten)/.test(x)); expect(op).toBeGreaterThan(4); for (const x of t.slice(0, op)) expect(x).not.toMatch(/Klap hem open|Ga zitten|Wie is er nog|Wie staat er nog/); expect(t.join(' ')).not.toMatch(/Wie is er nog dicht|Wie staat er nog/); expect(t[1]).toContain('Niemand? Of juist iedereen? Kan allebei.'); expect(t[1]).toContain('Vraag één tweetal: waarom?'); }
  expect(pdf(S + '/docent-a4.pdf')).toContain('Is niemand dicht, of juist iedereen?');
});

test('the board: key S changes how pupils show Zeker, P pauses, the arrow goes back a block; nothing outside the picture and no small print, both sets, 1366 px', async ({ page }) => {
  for (const set of ['A', 'B']) { await bordOp(page, set, { width: 1366, height: 768 }); if (set === 'A') { await page.keyboard.press('s'); await expect(page.locator('#hoezo')).toHaveText('opstaan'); await page.keyboard.press('s'); await expect(page.locator('#hoezo')).toHaveText('laptop half dicht'); }
    const n = await page.evaluate(() => window.ZW.bord.R().length); for (let i = 0; i < n; i++) { const bad = await page.evaluate(async i => { const B = window.ZW.bord, S = B.S(); if (['uitslag', 'einde'].includes(B.R()[i].k)) { S.dagen = 17; S.poging = 1; } B.ga(i); (B.R()[i].op || []).forEach(x => x[1]()); await new Promise(r => setTimeout(r, 30)); const T = document.getElementById('toneel').getBoundingClientRect(), bar = document.querySelector('.bbalk').getBoundingClientRect(), out = [], w = document.createTreeWalker(document.getElementById('toneel'), NodeFilter.SHOW_TEXT);
        for (let t; (t = w.nextNode());) { const e = t.parentElement; if (!t.textContent.trim() || e.closest('.sr,[hidden]') || !e.getClientRects().length) continue; const px = parseFloat(getComputedStyle(e).fontSize); if (px < 27.9) out.push(px + ': ' + t.textContent.trim()); const g = document.createRange(); g.selectNodeContents(t); const q = g.getBoundingClientRect(); if (e.closest('#binh') && !e.closest('.cijfer') && (q.right > T.right || q.left < T.left || q.bottom > bar.top + 24)) out.push('out: ' + t.textContent.trim()); } return out; }, i); expect(bad, `set ${set}, step ${i}`).toEqual([]); } }
  await page.evaluate(() => window.ZW.bord.ga(window.ZW.bord.R().findIndex(x => x.k === 's3'))); await page.keyboard.press('p'); await expect(page.locator('#btip')).toContainText('Pauze'); await page.keyboard.press('p'); await page.keyboard.press('ArrowLeft'); expect((await bk(page)).k).toBe('r2');
});

// ---------- 6. for everyone ----------
test('few words: start screen and first case under 40 words before the first tap; pupils are "je", a teacher is "u"', async ({ page }) => {
  await page.goto(SITE() + S + '/?log=0'); expect(await words(page.locator('#app'))).toBeLessThan(40); const L = await lessonData(page); await login(page, await codeFor(page, 'A')); await check(page, L); expect(await words(page.locator('#inh')), 'practice until the start word').toBeLessThan(50);
  for (const set of ['A', 'B']) for (const r of ['r1', 'r2', 'r3']) for (const c of L.zeker.sets[set][r].filter(c => c.opties)) expect([c.sit, c.app, c.vraag, ...c.opties.map(o => o.t)].join(' ').split(/\s+/).length, c.id).toBeLessThanOrEqual(40);
  await page.goto(SITE() + S + '/#docent'); await page.reload(); const u = await page.evaluate(() => { const m = document.querySelector('main').cloneNode(true); m.querySelectorAll('li a').forEach(e => e.remove()); return m.textContent; }); expect(u.length).toBeGreaterThan(600); expect(u).not.toMatch(/\b(je|jij|jullie)\b/); // names of sources aside
});

test('360 px: no sideways scroll on any screen; targets of 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 }); await page.goto(SITE() + S + '/?log=0'); const L = await lessonData(page), klein = () => page.evaluate(() => [...document.querySelectorAll('#inh button:not([disabled]),#inh label.opt,#inh a.site')].filter(e => e.getClientRects().length && !e.matches('.link,.gat,.klas')).map(e => [Math.round(e.getBoundingClientRect().height), e.textContent.slice(0, 20)]).filter(x => x[0] < 40)); const kijk = async w => { expect(await sideways(page), w).toBeLessThanOrEqual(0); expect(await klein(), w).toEqual([]); };
  await kijk('start'); await login(page, await codeFor(page, 'A')); await kijk('check'); await check(page, L); await kijk('wacht'); await page.locator('#wo').pressSequentially(await woord(page)); for (let r = 1; r < 4; r++) { if (r > 1) { await naar(page, r); await kijk('stem ' + r); await page.evaluate(n => window.ZW.leerling.ga('r' + n), r); } for (let i = 0; i < 20; i++) { await kijk(`r${r} ${i}`); if (await zaak(page, L, { goed: i % 2 === 0 }) === 'feed') break; } }
  await page.evaluate(() => window.ZW.leerling.ga('kijk')); await kijk('kijk'); await dagen(page); await page.locator('#ns').click(); await kijk('slot'); await slot(page); await kijk('open'); await einde(page, L); await kijk('klaar');
});

test('keyboard only: 1 to 4 choose, Z and T send, Enter goes on; the focus is always visible and never lost', async ({ page }) => {
  await page.goto(SITE() + S + '/?log=0'); const L = await lessonData(page), code = await codeFor(page, 'A'); await page.keyboard.type(code); await page.keyboard.press('Enter'); await check(page, L); await page.keyboard.type(await woord(page)); const c = L.zeker.sets.A.r1[0]; await expect(page.locator('.optie')).toHaveCount(4);
  const nr = await page.evaluate(id => [...document.querySelectorAll('.optie')].findIndex(e => e.dataset.k === id) + 1, c.opties.find(o => o.goed).id); await page.keyboard.press(String(nr)); await page.keyboard.press('z'); await expect(page.locator('.uitslag.ja')).toBeVisible(); await expect(page.locator('.uitslag .knop')).toBeFocused();
  const ring = await page.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e); return parseFloat(c.outlineWidth) > 0 || c.boxShadow !== 'none'; }); expect(ring).toBe(true); await page.keyboard.press('Enter'); await expect(page.locator('.stuurkaart')).toBeVisible(); await page.keyboard.press('1'); await expect(page.locator('.uitslag')).toBeVisible(); expect(await page.evaluate(() => document.activeElement !== document.body)).toBe(true);
});

test.describe('axe', () => {
  test.use({ bypassCSP: true });
  const axe = async (p, naam) => { await p.waitForTimeout(500); await p.evaluate(AXE); const r = await p.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }).then(x => x.violations.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(' ') + ' ' + (n.any[0] ? n.any[0].message : '')).join(' | ')}`))); expect(r, naam).toEqual([]); };
  test('voices: a recorded line plays at its step on the board; a missing or broken file changes nothing', async ({ page }) => {
    const gevraagd = []; await page.route(u => u.pathname.endsWith(`/${S}/`), async r => { const x = await r.fetch(), h = (await x.text()).replace('"stemmen":{}', '"stemmen":{"v01-hand":"stem/v01-hand.m4a"}'); expect(h).toContain('v01-hand.m4a'); return r.fulfill({ response: x, body: h }); });
    await page.route('**/stem/*', r => { gevraagd.push(new URL(r.request().url()).pathname.split('/').pop()); return r.fulfill({ status: 404, body: '' }); }); await bordOp(page, 'A'); await page.evaluate(() => { const B = window.ZW.bord; B.ga(B.R().findIndex(x => x.stem === 'v01-hand')); });
    await expect.poll(() => gevraagd).toContain('v01-hand.m4a'); await page.evaluate(() => window.ZW.bord.ga(window.ZW.bord.S().i + 1)); expect((await bk(page)).k).toBe('open'); const L = await lessonData(page); expect(L.zeker.stemmen.length).toBe(19); expect(new Set(L.zeker.stemmen.map(x => x.id)).size).toBe(19);
  });
  test('no violations on every kind of screen: laptop, board and teacher', async ({ page, context }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(SITE() + S + '/?log=0'); const L = await lessonData(page); await axe(page, 'start'); await login(page, await codeFor(page, 'B')); await axe(page, 'check'); await check(page, L); await axe(page, 'wacht'); await page.locator('#wo').pressSequentially(await woord(page));
    for (let r = 1; r < 4; r++) { if (r > 1) { await naar(page, r); await page.evaluate(n => window.ZW.leerling.ga('r' + n), r); } for (let i = 0; i < 20; i++) { const h = await page.locator('#inh').innerHTML(); await axe(page, `r${r} ${i} ${h.slice(0, 60)}`); if (await zaak(page, L, { goed: i % 2 === 0 }) === 'feed') break; } }
    await page.evaluate(() => window.ZW.leerling.ga('kijk')); await axe(page, 'kijk'); await page.locator('[data-we="open"]').click(); await axe(page, 'zoek'); await page.locator('#wt').click(); await dagen(page); await page.locator('#ns').click(); await axe(page, 'slot'); await slot(page); await axe(page, 'open'); await einde(page, L); await axe(page, 'klaar');
    const t = await context.newPage(); await t.goto(SITE() + S + '/#docent'); await axe(t, 'docent'); await teacherStart(t, S); await axe(t, 'docent met code'); await t.locator('[data-act="bord"]').click(); await t.waitForFunction(() => window.ZW && window.ZW.bord.S()); for (const k of ['titel', 'login', 'drie', 'r1', 's2a', 'b2', 'b3', 'r4', 'handen', 'slot', 'einde']) { await t.evaluate(k => { const B = window.ZW.bord; B.ga(B.R().findIndex(x => x.k === k)); }, k); await axe(t, 'bord ' + k); }
  });
});

test('after a last day has passed the lesson says so and names the next year', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-05-10T10:00:00+02:00') }); await page.goto(SITE() + S + '/?log=0'); const L = await lessonData(page); await login(page, await codeFor(page, 'A')); await check(page, L); await page.locator('[data-ronde="2"]').click(); await page.evaluate(() => { const S = window.ZW.leerling.S(); S.uit['a2-vier'] = { af: 1, t: 1 }; window.ZW.leerling.ga('r2'); });
  await page.locator('[data-r="fix"], [data-r="num"], [data-r="fixus"]').first().click(); await page.locator('.dagen3.groot .dg[data-d="jan"]').click(); const t = await page.locator('.uitslag').innerText(); expect(t).toContain('15 januari 2027'); expect(t).toMatch(/voorbij|geweest|volgend/i); expect(L.zeker.route.keuzes).toHaveLength(4);
});
