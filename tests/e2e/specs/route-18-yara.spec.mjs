// "Opnieuw, Yara" (route-18-yara/, concept, unlisted): the whole lesson on a fake clock. The pupil laptop, the board, the teacher screen and the own day.
// Events go through the real backend/Code.gs (backend-mock.mjs); nothing leaves the machine. Rules, facts and dates: tools/yara/controle.py (run here too).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { test, expect, SITE, teacherStart } from '../lib/fixtures.mjs';
import { REPO } from '../lib/servers.mjs';
import { Speler } from '../../../tools/yara/test/speler.mjs';

const S = 'route-18-yara', PAGE = `${REPO}/${S}/index.html`, HTML = fs.readFileSync(PAGE, 'utf8');
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const lesson = s => JSON.parse(fs.readFileSync(`${REPO}/tools/lesfabriek/src/lesdata/${s}.json`, 'utf8')), L = lesson(S), D = L.yara;
const CODE_A = 'HJ5VY', CODE_B = 'MQYNL'; // two codes that check themselves, one per question set
const T0 = '2027-01-16T09:00:00+01:00';
test.describe.configure({ timeout: 300000 });

const klok = async (p, tijd = T0) => { await p.clock.install({ time: new Date(new Date(tijd).getTime() - 1000) }); await p.clock.pauseAt(new Date(tijd)); };
const loop = (p, s) => p.clock.runFor(Math.round(s * 1000));
const les = p => p.evaluate(() => { const s = window.YaraLes.S; return { scherm: s.scherm, fase: s.fase, g: s.g && { fase: s.g.fase, deel: s.g.deel, lus: s.g.lus, set: s.g.set, jaren: s.g.jaren }, klas: s.klas, sessie: s.run && s.run.sessie, kj: s.kj, wk: s.wk }; });
const open = async (p, q = '', tijd) => { await klok(p, tijd); await p.goto(SITE() + S + '/' + q); };
const speel = async (p, soort, zaad, tot, opt = {}) => { const s = new Speler(p, soort, zaad, opt); for (let i = 0; i < 900; i++) { if (await tot(await les(p), s)) return s; if (!(await s.stap())) { if (await tot(await les(p), s)) return s; await s.loop(5); } } throw new Error('player got stuck: ' + JSON.stringify(await les(p))); };
const naarLus = async (p, klas = CODE_A, zaad = 1) => speel(p, 'sterk', zaad, x => x.scherm === 'lus', { klas });
// from anywhere in the loop: class year, alarm, end check, opinion, own day
const naarWekker = async p => { await p.evaluate(() => { window.YaraLes.naar('klas', { kj: { stap: 'kies' }, fout: '' }); }); await p.locator('#naarwekker').click(); };
const wekkerUit = async p => { await p.locator('#wk').fill('4379'); await p.locator('#wkf button').click(); await loop(p, 1); await p.locator('#wekkeruit').click(); await loop(p, 1.6); await p.locator('#naareind').click(); };

test('the page is unlisted: noindex, own address, in no list, menu or sitemap; the checks are those of version 1.2 and 1.3b, byte for byte', async ({ page }) => {
  expect(HTML).toMatch(/<meta name="robots" content="noindex/);
  for (const f of ['sitemap.xml', 'lessons.json', 'index.html', 'docenten.html', 'alle-lessen.html', 'robots.txt']) if (fs.existsSync(`${REPO}/${f}`)) expect(fs.readFileSync(`${REPO}/${f}`, 'utf8'), f).not.toContain(S);
  for (const s of ['route-18', 'route-18-cycli']) expect(JSON.stringify(L.check), s).toBe(JSON.stringify(lesson(s).check));
  await open(page); const live = await page.evaluate(() => JSON.stringify(window.E18_LESSON.check)); expect(live).toBe(JSON.stringify(L.check));
  expect(await page.evaluate(() => window.E18_LESSON.slug + '|' + window.E18_BUILD.version)).toMatch(/^route-18\|route-18-vyara-1\.1-/);
});

test('controle.py: checks, facts, weekdays, amounts, sources, two sets, no case of the check, generated files up to date', () => {
  const out = execFileSync('python3', ['tools/yara/controle.py'], { cwd: REPO, encoding: 'utf8' }); expect(out).toContain('controle: OK');
  expect((fs.readFileSync(`${REPO}/${S}/docent-a4.pdf`).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length).toBe(1);
});

test('the rules on 400 simulated pairs per kind: every pair ends, a thinker beats a guesser, 12 Octobers gives a lower title than 4', () => {
  const out = execFileSync('node', ['tools/yara/test/sim.mjs', '400', '--json'], { cwd: REPO, encoding: 'utf8' }), r = JSON.parse(out.trim().split('\n').pop());
  expect(r.vast).toBe(0); expect(r.wint.midden).toBeGreaterThan(.95); expect(r.wint.traag).toBeGreaterThan(.85);
  expect(r.titel4).toBeLessThan(r.titel12); // 0 is the highest title
});

test('the loop: a failed dream comes back at once, on the third try the rule stands beside it, and then the year is whole but never gold', async () => {
  await import('../../../tools/yara/motor/regels.js'); const R = globalThis.YRegels.Regels(D), s = R.nieuw('A'); let t = 0; const d = (a, v) => { t += 5000; expect(R.doe(s, a, v, t), s.fase + ':' + a).toBeTruthy(); };
  const jaar = goed => { d('uit'); expect(s.leven.w).toBe('S'); if (s.fase === 'droom') d('ok'); d('spring'); expect(s.leven.p).toBe(2); d('nu'); d('kies', goed ? 'school' : 'link'); d('kies', { ld: 'apr', zeker: true }); if (s.fase === 'dejavu') d('toch'); d('ok'); };
  for (let n = 1; n < 3; n++) { jaar(false); expect(s.leven.hulp).toBe(false); d('ok'); d('kies', s.leven.kz.findIndex(k => k.t === 'deur')); d('ok'); expect(s.extra).toBe(2 * n); } // sure and wrong: two Mondays
  jaar(true); expect(s.leven.hulp).toBe(true); d('ok'); expect(s.leven.uitslag).toBe('hulp'); d('ok'); expect(s.jaren.S).toBe(1); expect(s.lus).toBe(6);
  const e = s.post.find(x => x.data.q === 'y1-mbo'); expect(e.data).toMatchObject({ first: false, tries: 3, hint: true, right: true });
});

test('the last day counts: the trick of always applying on 5 October with a wrong day never gives a whole year, a point or first: true; early is worth more than the very last day', async () => {
  expect(execFileSync('node', ['tools/yara/test/truc.mjs'], { cwd: REPO, encoding: 'utf8' })).toContain('truc: OK');
  await import('../../../tools/yara/motor/regels.js'); const R = globalThis.YRegels.Regels(D); const jaar = (p, ld) => { const s = R.nieuw('A'); let t = 0; const d = (a, v) => { t += 5000; expect(R.doe(s, a, v, t), s.fase + ':' + a).toBeTruthy(); }; d('uit'); d('ok'); for (let i = 0; i < p; i++) d('wacht'); d('nu'); d('kies', 'school'); d('kies', { ld, zeker: true }); d('ok'); return { s, d }; };
  const uit = p => { const { s, d } = jaar(p, 'apr'); d('ok'); const u = s.leven.uitslag; d('ok'); return [u, R.punten(s)]; }; const vroeg = uit(0), goud = uit(2), laatst = uit(R.maxP(R.nieuw('A'), 'mbo'));
  expect([vroeg[0], goud[0], laatst[0]]).toEqual(['vroeg', 'goud', 'nipt']); expect(goud[1]).toBeGreaterThan(vroeg[1]); expect(vroeg[1]).toBeGreaterThan(laatst[1]);
  for (const [ld, soort] of [['mei', 'laat'], ['jan', 'vroeg']]) { const { s } = jaar(2, ld); expect(s.fase).toBe('breuk'); expect(R.breuk(s)).toBe('vriendin'); expect(s.leven.fouten).toEqual([{ t: 'tip', soort, i: 3 }]); expect(D.briefjes['mbo-tip-' + soort][1]).toContain('1 april'); expect(s.post.length).toBe(0); }
});

test('a trap for the class: the pair must know its own mistake, the code of three digits is the first moment on the board', async ({ page, context }) => {
  await open(page, '?klas=' + CODE_A); await naarLus(page, CODE_A); await page.evaluate(() => { const g = window.YaraLes.S.g; g.deel = 4; g.fase = 'val'; g.leven = null; window.YaraLes.naar('lus'); });
  const zet = async (r, deur, ld) => { for (const [k, v] of [['wie', '4'], ['r', r], ['deur', deur], ['ld', ld]]) await page.locator(`[data-val="${k}"][data-v="${v}"]`).click(); };
  await zet('mbo', 'link', 'mei'); await expect(page.locator('#sub')).toContainText('Twee fouten'); await expect(page.locator('#knoppen button')).toHaveCount(0);
  await zet('mbo', 'link', 'apr'); await expect(page.locator('#zin')).toContainText('De kat zegt'); await page.locator('#knoppen button').nth(1).click(); await loop(page, .5); await expect(page.locator('.flits')).toContainText('Bij de school zelf'.toLowerCase().slice(4)); await page.locator('#knoppen button').nth(0).click(); await loop(page, .5);
  const code = (await page.locator('#valcode').textContent()).trim(); expect(code).toBe('412'); await page.evaluate(() => window.YaraLes.naar('klas', { kj: { stap: 'kies' } })); await expect(page.locator('#wie')).toContainText(code);
  const bord = await context.newPage(); await open(bord, '?klas=' + CODE_A + '#bord'); const st = () => bord.evaluate(() => { const s = window.YaraBord.S; return [s.stap, s.fase, s.i, s.okt].join(); }); await bord.keyboard.press(' ');
  while (!(await bord.evaluate(() => window.YaraBord.les() > 900))) await loop(bord, 60); await bord.keyboard.press(' '); expect(await st()).toMatch(/^lus/); // a stray space does not start the class year
  while (!(await bord.evaluate(() => window.YaraBord.les() > 1030))) await loop(bord, 20); await expect(bord.locator('#bverder')).toHaveText('Klasjaar nu'); await bord.keyboard.press(' '); expect(await st()).toMatch(/^klas/); // most pairs are ready: one key
  for (const c of '777') await bord.keyboard.press(c); await expect(bord.locator('.flits')).toContainText('kennen we niet'); for (const c of code) await bord.keyboard.press(c); await expect(bord.locator('#valvak')).toContainText('staat klaar'); await bord.keyboard.press(' '); expect(await st()).toBe('moment,vraag,-1,1');
  await expect(bord.locator('#zin')).toContainText('De kat zegt'); await loop(bord, 26); await bord.keyboard.press('2'); expect(await st()).toBe('moment,uit,-1,2'); await expect(bord.locator('.klapwoord')).toContainText('Gevangen'); await loop(bord, 12); expect(await st()).toMatch(/^moment,vraag,0/); await bord.close();
});

test('a whole pair, from the alarm to the last screen: every event passes Code.gs, no field too many, no event twice', async ({ page, context, mock }) => {
  const doc = await context.newPage(), t = await teacherStart(doc, S), p = page; await open(p, '?klas=' + t.code);
  await expect(p.locator('#zin')).toContainText('Maandag 5 oktober'); await expect(p.locator('body')).not.toContainText('Klascode');
  await speel(p, 'midden', 4, x => x.scherm === 'lus' && x.g.fase === 'levens'); for (let i = 0; i < 6; i++) { await loop(p, 170); await p.evaluate(() => window.YaraLes.naar('lus')); }
  await p.locator('#naarklas').click(); await p.locator('#nr').fill('4379'); await p.locator('#nrf button').click(); // already past the class year? the alarm code works here too
  await expect(p.locator('#wkf, #nrerr')).toHaveCount(1); await p.evaluate(() => window.YaraLes.naar('nummer', { fout: '' })); await p.locator('#nr').fill('610'); await p.locator('#nrf button').click();
  await p.locator('.stem [data-v="1"]').click(); await p.locator('#zeker').click(); await expect(p.locator('#bordje')).toContainText('2'); await p.locator('#volgende').click(); await expect(p.locator('.stem [data-v]')).toHaveCount(3);
  await p.locator('#naarwekker').click(); await p.locator('#wk').fill('1234'); await p.locator('#wkf button').click(); await expect(p.locator('#wkerr')).toBeVisible(); await wekkerUit(p);
  await expect(p.locator('form[data-form="check"]')).toHaveAttribute('data-phase', 'end'); await speel(p, 'sterk', 9, x => x.scherm === 'mening'); await expect(p.locator('.uitslag')).toHaveCount(0);
  await p.locator('[data-k="fun"][data-v="5"]').click(); await p.locator('[data-k="learned"][data-v="4"]').click(); await p.locator('[data-act="send-pfb"]').click();
  await expect(p.locator('.uitslag')).toContainText('Startcheck:'); await expect(p.locator('.uitslag')).not.toContainText('punten'); await loop(p, 20); await p.locator('#naareigen').click(); await expect(p.locator('#eh')).toHaveText('Jij hebt één oktober');
  await expect.poll(() => mock.backend.events().filter(e => e.type === 'pupil_feedback').length).toBe(1);
  const ev = mock.backend.events().filter(e => e.type !== 'teacher_start'), n = k => ev.filter(e => e.type === k).length;
  expect(new Set(ev.map(e => e.eid)).size).toBe(ev.length); expect(new Set(ev.map(e => e.session)).size).toBe(1); expect(new Set(ev.map(e => e.product + e.cls))).toEqual(new Set(['escape18-route-18' + t.code]));
  expect([n('start'), n('check'), n('lock'), n('end'), n('pupil_feedback')]).toEqual([1, 2, 2, 1, 1]); expect(n('room')).toBeGreaterThanOrEqual(3); expect(n('answer')).toBeGreaterThanOrEqual(12);
  expect(new Set(ev.map(e => e.type))).toEqual(new Set(['start', 'check', 'answer', 'room', 'lock', 'end', 'pupil_feedback']));
  const kamers = Object.fromEntries(L.rooms.map(r => [r.id, r.questions.map(q => q.id)])); for (const e of ev.filter(x => x.type === 'answer')) { expect(kamers[e.data.room], JSON.stringify(e.data)).toContain(e.data.q); expect(Object.keys(e.data).sort()).toEqual(expect.arrayContaining(['q', 'right', 'room'])); expect(JSON.stringify(e.data)).not.toMatch(/zeker|gok/); }
  expect(ev.every(e => e.version.startsWith('route-18-vyara-1.1-'))).toBe(true);
  await doc.close();
});

test('a class of a teacher who said Nee, and a pair without a class code: nothing is sent, and nobody is asked for an opinion "for Escape 18"', async ({ page, context, mock }) => {
  const doc = await context.newPage(), t = await teacherStart(doc, S, { share: 'nee' }); expect(t.code).toMatch(/\d/); await doc.close();
  for (const q of ['?klas=' + t.code, '']) {
    const p = await context.newPage(); await open(p, q); await naarLus(p, '', 3); await naarWekker(p); await wekkerUit(p); await speel(p, 'sterk', 2, x => x.scherm === 'mening');
    await expect(p.locator('.uitslag')).toBeVisible(); await expect(p.locator('[data-act="send-pfb"]')).toHaveCount(0); await loop(p, 30); await p.evaluate(() => localStorage.clear()); await p.close();
  }
  expect(mock.backend.events()).toEqual([]);
});

test('class code: a typing error is caught, the same code twice is accepted, nonsense never', async ({ page }) => {
  await open(page); await speel(page, 'sterk', 1, x => x.scherm === 'code'); const typ = async k => { await page.locator('#klas').fill(k); await page.locator('#codego').click(); };
  await typ('ab1'); await expect(page.locator('#klaserr')).toContainText('klopt niet'); await typ('HJ5VZ'); await expect(page.locator('#klaserr')).toContainText('HJ5VZ'); expect((await les(page)).scherm).toBe('code');
  await typ('hj5vy'); expect(await les(page)).toMatchObject({ scherm: 'check', klas: CODE_A });
});

test('reload: the same tab goes on where it was, a new tab asks first, a new pair starts clean, six silent minutes ask too', async ({ page, context }) => {
  await open(page, '?klas=' + CODE_A); await naarLus(page, CODE_A); await speel(page, 'midden', 3, x => x.scherm === 'lus' && x.g.fase === 'deur'); const voor = await les(page);
  await page.reload(); expect(await les(page)).toMatchObject({ scherm: 'lus', sessie: voor.sessie, g: voor.g });
  const p2 = await context.newPage(); await klok(p2, new Date(await page.evaluate(() => Date.now())).toISOString()); await p2.goto(SITE() + S + '/?klas=' + CODE_A); await expect(p2.locator('#resume')).toContainText('oktober nr.');
  await p2.locator('#resumego').click(); expect((await les(p2)).sessie).toBe(voor.sessie); await loop(p2, 6 * 60 + 5); await expect(p2.locator('#resume')).toBeVisible();
  await p2.locator('#resumeno').click(); expect(await les(p2)).toMatchObject({ scherm: 'proloog', klas: '', g: null }); expect(p2.url()).not.toContain('klas='); expect(await p2.evaluate(() => sessionStorage.getItem('e18-yara-eigen'))).toBeNull();
});

test('a link with another class code never opens the game of the class before', async ({ page }) => {
  await open(page, '?klas=' + CODE_A); await naarLus(page, CODE_A); const t = new Date(await page.evaluate(() => Date.now())); await page.goto('about:blank'); await page.goto(SITE() + S + '/?klas=' + CODE_B); expect(await les(page)).toMatchObject({ scherm: 'proloog', klas: CODE_B, g: null }); expect(t).toBeTruthy();
  await naarLus(page, CODE_B); expect((await les(page)).g.set).toBe('B');
});

for (const mode of ['blocked', 'full']) test.describe('storage ' + mode, () => { test.use({ storageMode: mode });
  test(`the lesson plays with storage ${mode}`, async ({ page }) => { await open(page, '?klas=' + CODE_B); await speel(page, 'midden', 5, x => x.scherm === 'lus' && x.g.deel >= 2); await naarWekker(page); await wekkerUit(page); await expect(page.locator('form[data-form="check"]')).toBeVisible(); });
});

test('late pair: the number 610 is reachable from the first October, too', async ({ page }) => {
  await open(page, '?klas=' + CODE_A); await naarLus(page, CODE_A); await expect(page.locator('#naarklas')).toBeHidden(); await page.locator('#later').click(); await page.locator('#nr').fill('4379'); await page.locator('#nrf button').click(); await expect(page.locator('#nrerr')).toContainText('pas aan het eind'); // the alarm code too early
  await page.locator('#nr').fill('611'); await page.locator('#nrf button').click(); await expect(page.locator('#nrerr')).toBeVisible(); await page.locator('#nr').fill('610'); await page.locator('#nrf button').click(); await expect(page.locator('.stem [data-v]')).toHaveCount(3);
});

test('no board: the laptop shows the question of a moment by number and says what was right', async ({ page }) => {
  await open(page, '?klas=' + CODE_A); await naarLus(page, CODE_A); await page.evaluate(() => window.YaraLes.naar('klas', { kj: { stap: 'kies' } })); await page.locator('#geenbord').click(); await expect(page.locator('[data-m]')).toHaveCount(14);
  const m = D.klas.A[4], q = m.v[1]; await page.locator('[data-m="4"][data-n="1"]').click(); await expect(page.locator('#zin')).toHaveText(q.q.replace(/ (februari|januari|mei)/g, '\u00a0$1')); await page.locator(`.over [data-v="${(q.ok + 1) % 3}"]`).click(); await page.locator('#gok').click(); await page.locator('#volgende').click(); await expect(page.locator('#sub')).toContainText('Goed is ' + (q.ok + 1));
});

test('the board: 45 minutes on its own clock, at most 20 keys, a class that is wrong three times, pause, reload, hands, last screen, next class', async ({ page, context }) => {
  const doc = await context.newPage(); await klok(doc); const t = await teacherStart(doc, S); await expect(doc.locator('#toud')).toBeHidden(); await loop(doc, 51 * 60); await expect(doc.locator('#toud')).toBeVisible(); await open(page, '?klas=' + t.code + '#bord'); const st = () => page.evaluate(() => { const s = window.YaraBord.S; return { stap: s.stap, fase: s.fase, i: s.i, vr: s.vr, okt: s.okt, les: window.YaraBord.les(), klas: s.klas, cijfers: s.cijfers.join('') }; });
  let n = 0; const druk = async k => { n++; await page.keyboard.press(k); }, tot = async (f, max = 1500) => { for (let i = 0; i < max; i++) { const x = await st(); if (f(x)) return x; await loop(page, 1); } throw new Error('board stuck: ' + JSON.stringify(await st())); };
  await expect(page.locator('#bcode')).toHaveText(t.code); await expect(page.locator('.qr')).toBeVisible(); await druk(' ');
  await tot(x => x.stap === 'lus'); await page.reload(); expect((await st()).stap).toBe('lus'); // a reload keeps the lesson clock
  const kl = await tot(x => x.stap === 'klas'); expect(kl.les).toBeGreaterThan(1435); expect(kl.les).toBeLessThan(1450); await expect(page.locator('#zin')).toContainText('610'); await loop(page, 20); await druk(' ');
  const set = await page.evaluate(() => window.Y.setVan(window.YaraBord.S.klas)); let mis = 0, x;
  while ((x = await tot(y => y.stap === 'wekker' || (y.stap === 'moment' && y.fase === 'tel'))).stap === 'moment') { const ok = D.klas[set][x.i].v[x.vr].ok, fout = mis < 3 && x.vr === 0 && x.i % 2 === 0; if (fout) mis++; await loop(page, 6); await druk(String((fout ? (ok + 1) % 3 : ok) + 1)); expect((await st()).fase).toBe('uit'); }
  expect(x.cijfers).toBe('4379'); expect(x.okt).toBe(1 + mis); expect(x.les).toBeLessThan(1900); await loop(page, 15); await druk(' '); await tot(y => y.stap === 'dinsdag'); const e = await tot(y => y.stap === 'eind'); expect(e.les).toBeLessThan(1935);
  const voor = (await st()).les; await druk('p'); await expect(page.locator('#pauze')).toBeVisible(); await loop(page, 30); await druk('p'); expect((await st()).les - voor).toBeLessThan(2);
  const eig = await tot(y => y.stap === 'eigen'); expect(eig.les).toBeLessThan(2170); await tot(y => y.stap === 'eigen' && y.fase === 'l2'); const h = await tot(y => y.stap === 'hand'); expect(h.les - eig.les).toBeGreaterThan(300); await druk('1'); await druk('9'); await druk(' '); await expect(page.locator('.klapwoord')).toContainText('19');
  await tot(y => y.stap === 'klop'); const s = await tot(y => y.stap === 'slot'); expect(s.les).toBeLessThan(2640); expect(n, 'keys on the board').toBeLessThanOrEqual(20);
  await page.locator('#bnieuw').click(); await expect(page.locator('[data-act="t-start"]')).toBeDisabled(); await expect(page.locator('#tcode')).toHaveCount(0); await page.locator('[data-act="t-share"][data-v="nee"]').click(); await page.locator('[data-act="t-start"]').click(); const twee = (await page.locator('#tcode').textContent()).trim(); expect(twee).not.toBe(t.code);
  expect(await page.evaluate(k => window.Y.setVan(k), twee)).not.toBe(set); await doc.close();
});

test('the board, a class that is late or answers all wrong: it drops the spare moment, keeps the own day of at least 3.5 minutes and never gives up', async ({ page }) => {
  await open(page, '?klas=' + CODE_B + '#bord'); const st = () => page.evaluate(() => { const s = window.YaraBord.S; return { stap: s.stap, fase: s.fase, i: s.i, vr: s.vr, over: s.over, plan: s.plan, les: window.YaraBord.les() }; });
  await page.locator('[data-les="40"]').click(); await page.keyboard.press(' '); let x, max = 0; while ((x = await st()).stap !== 'klas') { await loop(page, 5); if (max++ > 400) throw new Error('stuck'); } expect(x.les).toBeLessThan(1150); await loop(page, 90); await page.keyboard.press(' ');
  while ((x = await st()).stap !== 'wekker') { if (x.fase === 'tel') await page.keyboard.press(String((D.klas.B[x.i].v[x.vr].ok + 1) % 3 + 1)); await loop(page, 1); }
  expect(x.over.length).toBeGreaterThan(0); await page.keyboard.press(' '); while ((x = await st()).stap !== 'eigen') await loop(page, 1); expect(x.plan.eigen).toBeGreaterThanOrEqual(210); while ((x = await st()).stap !== 'slot') await loop(page, 1); expect(x.les).toBeLessThan(2700);
});

// The own day: the dates follow the day of today, also after a last day has passed.
const DAGEN = [['2027-01-08', 'hbo', 'ja', '2027', 'jan', 'vrijdag 15 januari 2027', ''], ['2027-01-16', 'hbo', 'ja', '2027', 'jan', '', '15 januari 2027'], ['2027-01-16', 'mbo', null, '2027', 'apr', 'donderdag 1 april 2027', ''], ['2027-04-02', 'mbo', null, '2027', 'apr', '', '1 april 2027'], ['2027-01-16', 'uni', 'nee', '2027', 'mei', 'zaterdag 1 mei 2027', ''], ['2027-01-16', 'gap', null, '2027', 'jan', '2028', ''], ['2027-01-16', 'nog', null, '2028', 'jan', '2028', '']];
for (const [dag, route, fix, jaar, kies, mijn, voorbij] of DAGEN) test(`own day on ${dag}: ${route} ${fix || ''} ${jaar}`, async ({ page, mock }) => {
  await open(page, '?stap=1', dag + 'T10:00:00+01:00'); await page.locator(`[data-zet="route"][data-v="${route}"]`).click(); if (fix) await page.locator(`[data-zet="fix"][data-v="${fix}"]`).click(); await page.locator(`[data-zet="jaar"][data-v="${jaar}"]`).click(); await page.locator(`[data-zet="dag"][data-v="${kies}"]`).click();
  const plat = async q => (await page.locator(q).innerText()).replace(/\u00a0/g, ' '); if (mijn) expect(await plat('#mijndag')).toContain(mijn); if (voorbij) { expect(await plat('#euit')).toContain(voorbij); await expect(page.locator('#mijndag')).toHaveCount(0); }
  await expect(page.locator('#esite')).toHaveAttribute('href', D.eigen.stappen[route].url); await expect(page.locator('#esite')).toHaveAttribute('rel', /noopener/);
  await page.locator('#edatum').fill('2026-12-01'); await page.locator('#edag button').click(); await expect(page.locator('#eerr')).toBeVisible(); // a day that has passed
  await page.locator('#elater').click(); await page.locator('[data-later]').nth(1).click(); await expect(page.locator('#ekaart')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#eics').click()]), ics = fs.readFileSync(await dl.path(), 'utf8'); expect(ics).toMatch(/^BEGIN:VCALENDAR\r\n/); expect(ics.split('BEGIN:VEVENT').length - 1).toBe(voorbij ? 1 : 2); expect(ics).toContain('BEGIN:VALARM'); for (const r of ics.split('\r\n')) expect(Buffer.byteLength(r)).toBeLessThanOrEqual(75);
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('e18-yara')).length + Object.keys(sessionStorage).filter(k => k.startsWith('e18-yara')).length)).toBe(0); expect(mock.backend.events()).toEqual([]);
});

test('keyboard only, and with reduced motion: from the alarm to the first torn year', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await open(page, '?klas=' + CODE_A); const k = async t => { await page.keyboard.press(t); await loop(page, .6); };
  for (let i = 0; i < 40 && (await les(page)).scherm === 'proloog'; i++) await k('1'); expect((await les(page)).scherm).toBe('code'); await expect(page.locator('#codego')).toBeFocused(); await k('Enter');
  for (const Q of await page.$$eval('form[data-form="check"] fieldset.vraag', f => f.length).then(n => [...Array(n).keys()])) { await page.locator('fieldset.vraag').nth(Q).locator('input').first().focus(); await page.keyboard.press('Space'); } await page.locator('form[data-form="check"] button[type="submit"]').focus(); await k('Enter');
  expect((await les(page)).scherm).toBe('lus'); for (let i = 0; i < 60; i++) { const x = await les(page); if (['uitleg', 'heel'].includes(x.g.fase)) break; if (x.g.fase === 'kaart') { await k('1'); await k('4'); } else await k(x.g.fase === 'kal' ? '2' : '1'); }
  expect(['uitleg', 'heel']).toContain((await les(page)).g.fase); const f = await page.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return e.tagName + (r.width > 0); }); expect(f).toBe('BUTTONtrue');
});

test.describe('axe', () => {
  test.use({ bypassCSP: true });
  const axe = async (p, naam) => { await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch { a.cancel(); } })); if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: AXE });
    await p.evaluate(() => { window.__r = null; window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }).then(x => { window.__r = x.violations.map(v => v.id + ': ' + v.nodes.slice(0, 3).map(n => n.target.join(' ') + ' ' + (n.any[0] ? n.any[0].message.slice(0, 110) : '')).join(' | ')); }); });
    let r = null; for (let i = 0; i < 400 && !(r = await p.evaluate(() => window.__r)); i++) await loop(p, .02).catch(() => p.waitForTimeout(20)); // axe waits on timers and the clock stands still
    expect.soft(r, naam).toEqual([]); };
  for (const [w, h] of [[1366, 768], [360, 740]]) test(`every kind of pupil screen at ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h }); await open(page, '?klas=' + (w > 700 ? CODE_A : CODE_B)); const gehad = new Set(); const bij = async (s, x, naam) => { if (gehad.has(naam)) return; gehad.add(naam); await loop(page, .5); await axe(page, naam); expect.soft(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), naam + ': no sideways scroll').toBe(true); };
    await speel(page, 'midden', w > 700 ? 5 : 7, x => x.scherm === 'lus' && x.g.fase === 'levens', { bij }); expect(gehad.size).toBeGreaterThan(24); await bij(null, null, 'levens'); await page.evaluate(() => { const g = window.YaraLes.S.g; g.uit = 1; g.reeks = { reeks: 10, record: 10 }; g.fase = 'uit'; window.YaraLes.naar('lus'); }); await bij(null, null, 'uit');
    await page.evaluate(() => window.YaraLes.naar('klas', { kj: { stap: 'kies' } })); await axe(page, 'vote'); await page.locator('.stem [data-v="0"]').click(); await page.locator('#gok').click(); await axe(page, 'sign'); await page.evaluate(() => window.YaraLes.naar('klas', { kj: { stap: 'lees', m: null } })); await axe(page, 'no board');
    await page.evaluate(() => window.YaraLes.naar('klas', { kj: { stap: 'kies' } })); await page.locator('#naarwekker').click(); await axe(page, 'alarm'); await wekkerUit(page); await axe(page, 'end check'); await speel(page, 'sterk', 2, x => x.scherm === 'mening'); await axe(page, 'opinion'); await page.evaluate(() => window.YaraLes.naar('klaar')); await axe(page, 'last screen'); await page.evaluate(() => window.YaraLes.naar('eigen')); await axe(page, 'own day');
  });
  test('teacher screen, voice script and A4', async ({ page }) => { await klok(page); await teacherStart(page, S); await page.locator('#tans summary').click(); await axe(page, 'teacher'); for (const f of ['docent-a4.html', 'stemscript.html']) { await page.goto(SITE() + S + '/' + f); await axe(page, f); } });
});
