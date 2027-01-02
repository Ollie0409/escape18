// Route 18 v1.3 on its own address route-18-v13/ (afwijking 12, sixth round, 26 Dec 2026): route-18/ stays v1.2, everything of v1.3 points to the new address
// and keeps its own data on the device; the rules are closed during the puzzles; every wrong answer has its own reason; at most 60 words before the first tap.
import { test, expect, SITE, teacherStart, lessonData, playLesson, answerQ, waitQueueEmpty, findQ } from '../lib/fixtures.mjs';
import { newBackend } from '../lib/backend-mock.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const S = 'route-18-v13', read = f => fs.readFileSync(path.join(REPO, f), 'utf8'), SRC = () => JSON.parse(read(`tools/lesfabriek/src/lesdata/${S}.json`));
const pdf = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', path.join(REPO, f), '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
test.describe.configure({ timeout: 300000 });
const toQ = async (p, L, id) => { for (let i = 0; i < 200; i++) { if (await p.locator('#qp').count() && !(await p.locator('#fb').count()) && findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent()).Q.id === id) return; await playLesson(p, L, { maxSteps: 1 }).catch(() => {}); } throw new Error('not reached: ' + id); };

// ---------- the address ----------
test('route-18/ is v1.2 and knows nothing of v1.3; route-18-v13/ is v1.3, noindex, in no list, menu or sitemap, with its own template, data and version', async ({ page }) => {
  const a = read('route-18/index.html'), b = read(`${S}/index.html`), man = JSON.parse(read('tools/lesfabriek/src/pages.json'));
  expect(a).toContain('"version":"route-18-v1.2-'); expect(a).not.toMatch(/html\.v13|route-18-v13/); expect(man['route-18'].engine).toBe('route-18.html.tpl');
  expect(b).toMatch(/<meta name="robots" content="noindex, nofollow">/); expect(b).toContain('· versie 1.3 · Escape 18</title>'); expect(b).not.toContain('rel="canonical"');
  expect(man[S]).toMatchObject({ engine: 'route-18-v13.html.tpl' }); expect(man[S].build).toMatch(/^route-18-v1\.3-\d{8}-[0-9a-f]{7}$/); expect(SRC()).toMatchObject({ slug: 'route-18', adres: S, lessonVersion: '1.3' });
  for (const f of ['sitemap.xml', 'lessons.json', 'lessen.html', 'index.html', 'les/route-18.html', 'docenten/index.html']) expect(read(f), f).not.toContain(S);
  await page.goto(SITE() + S + '/'); expect(await page.evaluate(() => window.E18_BUILD.version)).toBe(man[S].build);
});

test('teacher screen, board and files of v1.3 name the new address only; the files of v1.2 are other files', async ({ page }) => {
  const t = await teacherStart(page, S); expect(t.link).toContain(`/${S}/`);
  await expect(page.locator('a[data-v13qs="plan"]')).toHaveAttribute('href', 'spelleiderskaart.pdf'); await expect(page.locator('a[data-v13qs="print"]')).toHaveAttribute('href', 'printpakket.pdf');
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  const old = x => (x.replace(/\s+/g, '').match(/escape18\/route-18\/(?!#docent)/g) || []).length;
  expect(old(await page.locator('#app').innerText()), 'teacher screen').toBe(0);
  await page.locator('#tproj').click(); expect(norm(await page.locator('#app').innerText()).replace(/\s/g, '')).toContain(`${S}/`); expect(old(await page.locator('#app').innerText()), 'board').toBe(0);
  for (const f of ['docent', 'spelleiderskaart', 'strookje', 'terugblik', 'printpakket', 'checklist-dag-1']) expect(fs.existsSync(path.join(REPO, S, f + '.pdf')), f).toBe(true);
  for (const f of ['docent', 'spelleiderskaart', 'checklist-dag-1']) { const x = pdf(`${S}/${f}.pdf`).replace(/\s/g, ''); expect(x, f).toContain(`escape18/${S}/`); expect(old(x), f).toBe(0); }
  expect(pdf('pilotpakket/route-18-spelleiderskaart.pdf')).toContain('lesversie 1.2'); expect(pdf(`${S}/spelleiderskaart.pdf`)).toContain('lesversie 1.3');
  const five = f => read(f).split('<div class="pb"></div>')[0].replace(/^[\s\S]*?-->/, '').replace(/<title>.*?<\/title>/, ''); expect(five('tools/terugblik-route-18-v13.html')).toBe(five('tools/terugblik-route-18.html')); // the same five questions
});

test('on one computer v1.2 and v1.3 keep their own class, run and record; the events of both name the same lesson and their own version', async ({ page, context, mock }) => {
  const a = await teacherStart(page, 'route-18'), two = await context.newPage(), b = await teacherStart(two, S); expect(b.code).not.toBe(a.code);
  await page.reload(); await expect(page.locator('#tcode')).toContainText(a.code); await two.reload(); await expect(two.locator('#tcode')).toContainText(b.code);
  const p = await context.newPage(); await p.goto(b.link); await playLesson(p, await lessonData(p), { stopAt: 'intro' }); await waitQueueEmpty(p);
  expect(await p.evaluate(() => Object.keys(localStorage).filter(k => /^e18-run/.test(k)))).toEqual(['e18-run-' + S]);
  const q = await context.newPage(); await q.goto(a.link); await expect(q.locator('form[data-form="start"]')).toBeVisible(); await expect(q.locator('#resume')).toHaveCount(0);
  const ev = mock.backend.events().filter(e => e.cls === b.code && e.type === 'start'); expect(ev).toHaveLength(1); expect(ev[0].product).toBe('escape18-route-18'); expect(ev[0].version).toMatch(/^route-18-v1\.3-/);
});

test('class report: a class of v1.3 reads its questions from route-18-v13/, a class of v1.2 from route-18/', async ({ page, context, mock }) => {
  for (const slug of [S, 'route-18']) {
    mock.backend = newBackend(); const t = await teacherStart(page, slug);
    for (let i = 0; i < 3; i++) { const p = await context.newPage(); await p.goto(t.link); await playLesson(p, await lessonData(p), { wrongFirst: true }); await waitQueueEmpty(p); await p.close(); }
    const got = [], r = await context.newPage(); r.on('request', x => { const m = /\/(route-18[^/]*)\/index\.html/.exec(x.url()); if (m) got.push(m[1]); });
    await r.goto(SITE() + 'docenten/klasrapport.html?klas=' + t.code); await expect(r.locator('body')).toContainText(slug === S ? 'Past het diploma?' : 'Weet je nog', { timeout: 20000 }).catch(() => {});
    await expect.poll(() => got).toEqual(slug === S ? ['route-18', S] : ['route-18']); await r.close();
  }
});

// ---------- the rules are closed during a puzzle ----------
test('every case starts with its rules; in every puzzle they are closed; the spiekblad costs half the star and counts as a hint; after a wrong answer the rules open by themselves', async ({ page, context, mock }) => {
  const t = await teacherStart(page, S), p = await context.newPage(); await p.goto(t.link); const L = await lessonData(p), RULE = '.esc-rules-box, .esc-letter, #v13regel';
  await playLesson(p, L, { stopAt: 'intro' }); await expect(p.locator('#v13regel li')).toHaveCount(4); await p.locator('[data-act="go-q"]').click();
  await expect(p.locator(RULE)).toHaveCount(0); await expect(p.locator('#v13peek')).toContainText('halve ster'); await p.locator('#v13peek').click();
  await expect(p.locator('.esc-rules-box')).toBeVisible(); await answerQ(p, L.rooms[0].questions[0], false); await expect(p.locator('#stargot')).toContainText('halve ster'); await expect(p.locator('#v13volt')).toHaveCount(0);
  await p.locator('[data-act="next-q"]').click(); await expect(p.locator(RULE)).toHaveCount(0); await answerQ(p, L.rooms[0].questions[1], true); await expect(p.locator('.esc-rules-box')).toBeVisible();
  for (const id of ['z2b-fenna', 'z2a-kaartjes', 'z3a-kalender', 'z3b-lijst', 'z4a-doelen', 'z4d-balie']) { await toQ(p, L, id); await expect(p.locator(RULE), id).toHaveCount(0); }
  await waitQueueEmpty(p); const e = mock.backend.events().filter(x => x.cls === t.code && x.type === 'answer');
  expect(e[0].data).toMatchObject({ q: 'z1a-mails', first: true, tries: 1, hint: true, right: true }); expect(e[1].data).toMatchObject({ q: 'z1b-route', first: false, hint: false }); expect(Object.keys(e[0].data).sort()).toEqual(['choice', 'first', 'hint', 'q', 'right', 'room', 'sec', 'tries']);
});

// ---------- a reason per wrong answer ----------
test('every wrong answer in the puzzles, Weet je nog?, the calls, the spoedzaken and the eindbaas has a reason of its own', () => {
  const L = SRC(), miss = [], ok = (x, at) => { if (typeof x !== 'string' || x.split(' ').length < 4 || x.split(' ').length > 20) miss.push(at + ': ' + x); };
  for (const Q of L.rooms.flatMap(R => R.questions)) {
    if (Q.type === 'single') { const w = Q.options.filter(o => o[0] !== Q.correct); w.forEach(([v]) => ok(Q.why[v], `${Q.id} ${v}`)); expect(new Set(w.map(([v]) => Q.why[v])).size, Q.id).toBe(w.length); }
    if (Q.type === 'sort') for (const [i] of Q.items) for (const [b] of Q.buckets) if (b !== Q.correct[i]) ok(Q.why[`${i}:${b}`], `${Q.id} ${i}:${b}`);
    if (Q.type === 'spot') for (const [l] of Q.lines) ok(Q.why[Q.correct.includes(l) ? '-' + l : l], `${Q.id} ${l}`);
  }
  for (const R of L.rooms) for (const X of [R.recall, R.v13.call].filter(Boolean)) X.options.filter(o => o[0] !== X.correct).forEach(([v]) => ok(X.why[v], `${R.id} ${X.q || X.say} ${v}`));
  for (const X of L.v13.spoed.items) X.options.filter(o => o[0] !== X.correct).forEach(([v]) => ok(X.whyWrong[v], `${X.id} ${v}`));
  for (const X of L.boss.items) { if (X.type === 'tap') X.options.filter(o => !X.correct.includes(o[0])).forEach(([v]) => ok(X.why[v], `${X.id} ${v}`)); if (X.type === 'sort' || X.type === 'line') for (const [i] of X.rows) for (const [b] of X.buckets) if (b !== X.correct[i]) ok(X.why[`${i}:${b}`], `${X.id} ${i}:${b}`); if (X.type === 'tf' || X.type === 'ptf') ok(X.fix, X.id); }
  expect(miss).toEqual([]);
});

test('the pair reads the reason of the answer it chose: at Fenna for each wrong option, sure or not; in the time line for the first card on a wrong date; at Weet je nog? and on the phone', async ({ context }) => {
  const p = await context.newPage(); await p.goto(SITE() + S + '/?speeltest=1'); const L = await lessonData(p), F = L.rooms[1].questions[0];
  for (const [i, v] of ['a', 'c', 'd'].entries()) {
    const q = i ? await context.newPage() : p; if (i) await q.goto(SITE() + S + '/?speeltest=1'); await toQ(q, L, F.id); await q.locator(`[data-act="pick"][data-v="${v}"]`).click(); await q.locator(`[data-act="single-ok"][data-conf="${i ? 'g' : 'z'}"]`).click();
    const x = norm(await q.locator('#v13zm').textContent()), w = F.why[v]; expect(x).toBe(i ? w[0].toUpperCase() + w.slice(1) : 'Jullie waren zeker, maar ' + w); if (i) await q.close();
  }
  await p.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]')); await answerQ(p, F, false);
  await playLesson(p, L, { recallWrong: true, stopAt: 'recall' }); await p.locator('[data-act="recall"][data-v="b"]').click(); const rw = L.rooms[2].recall.why.b; await expect(p.locator('#rcfb')).toContainText(rw.slice(1));
  await toQ(p, L, 'z3a-kalender'); const K = L.rooms[2].questions[0]; for (const [i] of K.items) { await p.locator(`[data-act="zl-pick"][data-v="${i}"]`).click(); await p.locator(`[data-act="zl-put"][data-v="${i === 'i2' ? 'mei' : K.correct[i]}"]`).click(); }
  await p.locator('[data-act="sort-ok"][data-conf="g"]').click(); await expect(p.locator('#v13zm')).toHaveText(K.why['i2:mei']); await expect(p.locator('.v12-tally')).toHaveText('4 van 5 goed.');
  await p.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]')); await answerQ(p, K, false); await p.locator('[data-act="next-q"]').click();
  await p.locator('[data-act="call"][data-v="c"]').click(); await expect(p.locator('#callfb')).toContainText(L.rooms[2].v13.call.why.c.slice(1));
});

// ---------- words ----------
const COUNT = () => { const vis = e => { for (let x = e; x && x !== document.body; x = x.parentElement) { if (x.matches('.sr,.vf-tag,.esc-hud,.bx-hud,header.top,.v13-pace,.e18-ra,.v12-next,.esc-stopbar,.r18-lock')) return false; if (x.tagName === 'DETAILS' && !x.open && !(e.closest('summary') && e.closest('summary').parentElement === x)) return false; const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden') return false; } return true; };
  const w = document.createTreeWalker(document.querySelector('#app'), 4), o = []; while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (n.textContent.trim() && vis(e) && (!e.closest('button,summary,label') || e.closest('.v13-gl'))) o.push(n.textContent); }
  return o.join(' ').split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length; };
for (const [name, vp] of [['Chromebook', { width: 1366, height: 768 }], ['phone', { width: 360, height: 740 }]]) test(`${name}: at most 60 words before the first tap on every screen that asks something, 45 in a puzzle; the start and end check stay as they are`, async ({ context }) => {
  const p = await context.newPage(); await p.setViewportSize(vp); await p.goto(SITE() + S + '/?speeltest=1'); const L = await lessonData(p), rows = [], see = async (id, max) => { const n = await p.evaluate(COUNT); rows.push(`${id} ${n}`); expect.soft(n, id).toBeLessThanOrEqual(max); };
  await see('start', 60);
  for (let i = 0; i < 160 && !(await p.locator('.v13-win').count()); i++) {
    const v = await p.evaluate(() => { const $ = s => document.querySelector(s); return $('form[data-form="check"]') ? 'check' : $('#progo') ? 'pro' : $('[data-act="recall"]') ? 'recall' : $('[data-act="go-q"]') ? 'intro' : $('#fb') || $('#callnext') || $('#spoednext') || $('#v13todo') ? 'after' : $('#nudge') ? 'after' : $('#qp') ? 'q' : $('[data-act="call"]') ? 'call' : $('#briefje') ? 'note' : $('form[data-form="lock"]') ? 'lock' : $('#opennext') ? 'open' : $('#spoed') ? 'spoed' : $('#bossgo') ? 'boss' : 'x'; });
    if (v === 'q') await see(findQ(L, await p.locator('#qp').textContent(), await p.locator('.esc-hud .esc-h1').textContent()).Q.id, 45); else if (!['check', 'after', 'x'].includes(v)) await see(v + (rows.filter(r => r.startsWith(v)).length + 1), 60);
    if (v === 'boss') break;
    await playLesson(p, L, { maxSteps: 1, bonus: true, spoed: true }).catch(e => { if (!/too many steps/.test(e.message)) throw e; });
  }
  test.info().annotations.push({ type: 'words before the first tap', description: rows.join(', ') }); console.log(name, rows.join(', '));
  expect(rows.length).toBeGreaterThan(30);
});

test('a hard word is one tap away: its meaning opens behind the word and closes again; never inside an answer, never on paper', async ({ page, context }) => {
  const p = await context.newPage(); await p.goto(SITE() + S + '/?speeltest=1'); const L = await lessonData(p); await playLesson(p, L, { stopAt: 'intro' });
  const w = p.locator('.v13-gl', { hasText: 'propedeuse' }); await expect(w).toHaveAttribute('aria-expanded', 'false'); await w.click(); await expect(p.locator('.v13-glt')).toHaveText(' (jaar 1 van het hbo, helemaal gehaald)'); await expect(w).toHaveAttribute('aria-expanded', 'true');
  await w.press('Enter'); await expect(p.locator('.v13-glt')).toHaveCount(0);
  for (let i = 0; i < 90 && !(await p.locator('form[data-form="lock"]').count()); i++) { expect(await p.evaluate(() => document.querySelectorAll('button .v13-gl, label .v13-gl').length)).toBe(0); await playLesson(p, L, { maxSteps: 1, wrongFirst: true, bonus: true }).catch(() => {}); }
  await page.goto(SITE() + S + '/#docent'); await expect(page.locator('.paper')).toHaveCount(1); await expect(page.locator('.paper .v13-gl')).toHaveCount(0); expect(await page.locator('.paper').textContent()).toContain('4. Joep');
});

// ---------- the time model of the lesson keeps running ----------
test('time model (rookproef/tijdmodel.mjs): with the clock of the model every puzzle ends and the pair reaches the end screen', async ({ browser }) => {
  process.env.E18_SITE = process.env.E18_SITE || SITE(); const { speel } = await import('../rookproef/tijdmodel.mjs'); const r = await speel(browser, SITE(), 'sterk', 1);
  expect(r.sloten).toBe(4); expect(r.kast).toBeGreaterThan(60); expect(r.echeck).toBeGreaterThan(r.kast); expect(r.fasen.over).toBeGreaterThanOrEqual(0);
});
