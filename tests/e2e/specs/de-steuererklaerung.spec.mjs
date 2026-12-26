// The third hidden German demo lesson (23 Dec 2026): "Deine erste Steuererklärung" for Berufskollegs in North Rhine-Westphalia, on the same German engine
// as the two sister lessons (de-lektionen.spec.mjs, kept apart so the lessons can change side by side). Unlisted and noindex, nothing is ever sent.
// Every sum of the lesson is worked out again here from the documents in the lesson data. Facts and sources: docs/expansie/de-lektion3-faktencheck.md.
import { test, expect, SITE, playLesson, lessonData } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const slug = 'de-steuererklaerung', CODE = '7048', TITLE = 'Deine erste Steuererklärung';
const SOURCES = /^https:\/\/((www\.)?gesetze-im-internet\.de|www\.finanzamt\.nrw\.de|www\.bundesregierung\.de|www\.berlin\.de|www\.hamburg\.de|www\.elster\.de|www\.vlh\.de|www\.bpb\.de|european-union\.europa\.eu)\//;
const DUTCH = /\b(zaak|zaken|puzzel|briefje|archiefkast|leerling(en)?|docent|tweetal|klopt|vraag|antwoord|volgende|terug|hoe|jullie|niet|geen|voor|naar|eerst|goed|fout|bron(nen)?|uur|minuten over)\b/i;
const SRC = () => JSON.parse(fs.readFileSync(`${REPO}/tools/lesfabriek/src/lesdata/${slug}.json`, 'utf8'));
const eur = s => Number(String(s).replace(/[^\d,]/g, '').replace(',', '.'));
const cents = x => Math.round(x * 100);

async function teacher(page) {
  await page.goto(SITE() + slug + '/#docent');
  await expect(page.locator('[data-act="t-share"]')).toHaveCount(0);
  await expect(page.locator('#tshare')).toContainText('sendet nichts');
  await page.locator('[data-act="t-start"]').click();
  return 'http://' + (await page.locator('#tlink').evaluate(el => [...el.childNodes].filter(n => !(n.classList && n.classList.contains('sr'))).map(n => n.textContent).join(''))).replace(/\s/g, '');
}

test('de-steuererklaerung: hidden, German, allowed sources, no give-away in the options, code of 4 unique digits used nowhere else', async ({ page }) => {
  const html = fs.readFileSync(`${REPO}/${slug}/index.html`, 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">'); expect(html).toContain('<html lang="de">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toContain(slug);
  await page.goto(SITE() + slug + '/');
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('de');
  for (const s of ['So geht es', 'Der Aktenschrank, mit 4 Ziffern', TITLE]) await expect(page.locator('#app')).toContainText(s);
  const L = await lessonData(page), txt = JSON.stringify(L);
  expect(JSON.stringify(SRC())).toBe(txt);
  expect(L.title).toBe(TITLE); expect(L.lang).toBe('de');
  for (const [k, s] of Object.entries(L.sources)) { expect(s.url, k).toMatch(SOURCES); expect(s.checked, k).toBe('2026-12-23'); }
  for (const bad of ['DigiD', 'leerling', 'havo', 'Lektion', 'Anmeldung', 'Einloggen', 'einloggen', '\u2014', '\u2013']) expect(txt, bad).not.toContain(bad);
  expect(new Set(CODE).size).toBe(4);
  const dir = `${REPO}/tools/lesfabriek/src/lesdata/`;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== slug + '.json')) { const X = JSON.parse(fs.readFileSync(dir + f, 'utf8')), D = X.rooms.map(R => String(R.digit));
    expect(D.join(''), f).not.toBe(CODE); if (X.kast) expect(X.kast.order.map(id => X.rooms.find(R => R.id === id).digit).join(''), f).not.toBe(CODE); }
  for (const R of L.rooms) {
    expect(R.v13.stakes && R.v13.example.length, R.id).toBe(4);
    const main = R.questions.filter(q => !q.bonus); expect(main).toHaveLength(2); expect(R.questions.filter(q => q.bonus)).toHaveLength(1);
    expect(main[0].type, R.id + ': two different puzzle forms').not.toBe(main[1].type);
    for (const q of R.questions) { expect(q.sources.length, q.id).toBeGreaterThan(0); for (const s of q.sources) expect(L.sources[s], q.id + ' ' + s).toBeTruthy(); if (q.layout === 'kaarten') expect(q.buckets, q.id).toHaveLength(2); }
    for (const D of Object.values(R.docs).filter(d => d.type !== 'chat')) expect(JSON.stringify([D.from, D.site]), D.title).toContain('erfunden');
  }
  for (const R of L.rooms.slice(1)) expect(R.recall && R.recall.short, R.id).toBeTruthy();
  for (const q of L.rooms.flatMap(R => R.questions.concat(R.recall ? [{ id: R.id + '-recall', ...R.recall }] : [])).concat(L.check.A, L.check.B).filter(q => q.options)) {
    const right = q.options.find(o => o[0] === q.correct)[1], rest = q.options.filter(o => o[0] !== q.correct).map(o => o[1]);
    expect(right.length, q.id + ': not the longest').toBeLessThanOrEqual(Math.max(...rest.map(x => x.length)));
    if (!/recall/.test(q.id)) expect(right.length, q.id + ': not the shortest').toBeGreaterThanOrEqual(Math.min(...rest.map(x => x.length)));
    for (const o of q.options) expect(o[1], q.id).not.toMatch(/^(Ja|Nein)\b/);
  }
  // start and end check: four items and one control question per form, no option shared between A and B
  for (const f of ['A', 'B']) { expect(L.check[f].filter(q => !q.control)).toHaveLength(4); expect(L.check[f].filter(q => q.control)).toHaveLength(1); }
  const texts = f => L.check[f].filter(q => !q.control).flatMap(q => q.options.map(o => o[1])), shared = texts('A').filter(x => texts('B').includes(x));
  expect(shared).toEqual([]);
  expect(L.boss.order).toHaveLength(16); expect(L.boss.mail.parts.filter(p => p[3])).toHaveLength(5);
  const tf = L.boss.items.filter(i => i.type === 'tf'); expect(tf.filter(i => i.answer).length).toBe(tf.filter(i => !i.answer).length);
  for (const i of L.boss.items) { expect(i.sources.length, i.id).toBeGreaterThan(0); for (const s of i.sources) expect(L.sources[s], i.id + ' ' + s).toBeTruthy(); }
  expect(L.teacher.answers.after).toContain('Aussage 2 und 4 stimmen');
});

test('de-steuererklaerung: every sum, card number, date and digit worked out again from the documents', () => {
  const L = SRC(), R = Object.fromEntries(L.rooms.map(r => [r.id, r])), Q = Object.fromEntries(L.rooms.flatMap(r => r.questions).map(q => [q.id, q]));
  const FREE = 12348, FLAT = 1230, KM = 0.38; // EStG § 32a (2026), § 9a, § 9
  const row = (D, id) => D.rows.find(r => r[0] === id).at(-1);
  // case 1
  const a = R['s1-zeile4'].docs.lager, b = R['s1-zeile4'].docs.azubi, gross = eur(row(a, 'a2')) + eur(row(b, 'b2'));
  expect(gross).toBe(11600); expect(gross).toBeLessThan(FREE);
  expect(Q['s1a-lena'].correct).toBe(eur(row(a, 'a3')) + eur(row(b, 'b3'))); expect(Q['s1c-rest'].correct).toBe(FREE - gross);
  expect(Math.round(0.093 * 6600)).toBe(eur(row(a, 'a4'))); expect(Math.round(0.093 * 5000)).toBe(eur(row(b, 'b4')));
  for (const [id, x] of Q['s1b-wer'].items) { const [br, , ls] = x.match(/([\d.]+) € brutto, Zeile (4) zeigt ([\d.]+) €/).slice(1).map(eur); expect(Q['s1b-wer'].correct[id], x).toBe(ls === 0 ? 'ni' : br < FREE ? 'al' : 'te'); }
  // case 2: the note is the sum of the card numbers; four years after the end of the year; 15 March 2027 is a Monday
  expect(String(Q['s2b-karten'].items.reduce((n, [id, , lab]) => n + (Q['s2b-karten'].correct[id] === 'mu' ? Number(lab.match(/\d/)[0]) : 0), 0))).toBe(R['s2-frist'].digit);
  for (const [id, x] of Q['s2c-jahre'].items) expect(Q['s2c-jahre'].correct[id], x).toBe(new Date(Number(x.match(/\d{4}/)[0]) + 4, 11, 31) >= new Date(2027, 2, 15) ? 'ok' : 'zu');
  expect(new Date(2027, 2, 15).getDay()).toBe(1);
  // case 3
  const h = R['s3-weg'].docs.hannah, km = parseInt(row(h, 'h1')), days = Number(row(h, 'h3'));
  expect(cents(km * KM * days)).toBe(cents(Q['s3a-weg'].correct));
  expect(days + Number(row(h, 'h4')) + Number(row(h, 'h5'))).toBe(252); // working days 2026 in NRW: 261 weekdays minus 9 holidays on a weekday
  for (const [id, x] of Q['s3b-karten'].items) expect(Q['s3b-karten'].correct[id], x).toBe([...x.matchAll(/([\d.]+) €/g)].reduce((n, m) => n + eur(m[1]), 0) > FLAT ? 'ei' : 'pa');
  const min = Q['s3c-tage'].correct; expect(cents(min * km * KM)).toBeGreaterThan(cents(FLAT)); expect(cents((min - 1) * km * KM)).toBeLessThanOrEqual(cents(FLAT));
  expect(R['s3-weg'].digit).toBe(String(cents(KM)).at(-1));
  // case 4
  const p = R['s4-abgeben'].docs.papiere, v = id => eur(row(p, id)), D = Object.fromEntries(Q['s4b-entwurf'].lines);
  const want = { e1: '2026', e2: v('q1') + v('q2'), e3: v('q1s') + v('q2s'), e4: parseInt(row(p, 'q3')), e5: Number(row(p, 'q4')) };
  const wrong = Object.entries(want).filter(([id, x]) => eur(D[id].split(': ')[1]) !== Number(x)).map(([id]) => id);
  expect(wrong).toEqual(Q['s4b-entwurf'].correct);
  expect(Q['s4c-preis'].correct).toBe(29 + 0.2 * 400);
  // Früher fertig?, the boss, the check
  expect(cents(35 * KM * 180)).toBe(239400); expect(L.fast.a).toContain('2.394 €');
  for (const [id, x] of L.boss.items.find(i => i.id === 'b-zurueck').rows) { const [br, ls] = x.match(/[\d.]+(?= €)/g).map(eur); expect(L.boss.items.find(i => i.id === 'b-zurueck').correct[id], x).toBe(ls && br < FREE ? 'al' : 'ni'); }
  for (const [id, x] of L.boss.items.find(i => i.id === 'b-pausch').rows) expect(L.boss.items.find(i => i.id === 'b-pausch').correct[id], x).toBe(eur(x) > FLAT ? 'ei' : 'pa');
  for (const f of ['A', 'B']) { const q = L.check[f][1]; expect(q.options.find(o => o[0] === q.correct)[1]).toBe(`Der 31. Dezember ${Number(q.prompt.match(/20\d\d/)[0]) + 4}`); expect(eur(L.check[f][0].prompt.match(/[\d.]+(?= € brutto)/)[0])).toBeLessThan(FREE);
    const d = L.check[f][2]; expect(d.options.find(o => o[0] === d.correct)[1]).toBe(`Es zählen ${d.prompt.match(/\d+(?= km)/)[0]} km`); }
  expect(L.kast.order.map(id => R[id].digit).join('')).toBe(CODE);
  expect(L.kast.planner.rows.map(r => r[0])).toEqual(L.kast.order.map(id => R[id].icon));
});

test('de-steuererklaerung: a team with mistakes, hints and one wrong code still opens the cabinet; no Dutch word, nothing is sent', async ({ page, context, mock }) => {
  const link = await teacher(page), p = await context.newPage();
  await p.goto(link);
  const L = await lessonData(p), words = [];
  await p.exposeFunction('e18seen', t => { const m = DUTCH.exec(t); if (m) words.push(m[0] + ' | ' + t.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\n/g, ' ')); });
  await p.evaluate(() => new MutationObserver(() => window.e18seen(document.getElementById('app').innerText)).observe(document.getElementById('app'), { childList: true }));
  const seen = await playLesson(p, L, { wrongFirst: true, hints: true, lockWrong: 1, recallWrong: true });
  expect(seen.filter(v => v === 'intro')).toHaveLength(4); expect(seen.filter(v => v === 'recall')).toHaveLength(3);
  await expect(p.locator('.v13-win')).toContainText('Der Schrank ist offen!');
  expect(words).toEqual([]);
  expect(mock.requests.length, 'requests to Google').toBe(0);
  expect(await p.evaluate(() => localStorage.getItem('e18q'))).toBeNull();
});

for (const [route, when] of [['frei', 'Dienstag, 31. Dezember 2030'], ['pflicht', 'Samstag, 31. Juli 2027']]) test(`de-steuererklaerung: the end screen counts the own deadline (${route}) and makes a plan card`, async ({ page }) => {
  await page.goto(SITE() + slug + '/');
  const L = await lessonData(page), T = L.v13.transfer;
  await playLesson(page, L, { boss: 'skip' });
  await page.locator('#v13next').click(); await page.locator('#v13next').click();
  await page.locator(`[name="v13route"][value="${route}"]`).check(); await page.locator('#v13start').fill('2026-12-31'); await page.locator(`[name="v13date"][value="${T.key[route]}"]`).check();
  await page.locator('form[data-v13form="tr"] button[type="submit"]').click();
  await expect(page.locator('#v13your')).toContainText(when);
  await page.locator('[name="v13step"]').first().check(); await page.locator('#v13when').fill('2029-03-01');
  await page.locator('form[data-v13form="plan"] button[type="submit"]').click();
  await expect(page.locator('#v13card')).toContainText('Donnerstag, 1. März 2029');
});

test('de-steuererklaerung: late documents stay off the case intro; the page fits a phone', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // the layout itself: the note's 0.45 s stamp animation (engine) starts 19 px too wide
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto(SITE() + slug + '/');
  const L = await lessonData(page), wide = [];
  await page.exposeFunction('e18wide', (w, t) => { if (w > 1) wide.push(w + ' ' + t); });
  await page.evaluate(() => new MutationObserver(() => window.e18wide(document.documentElement.scrollWidth - innerWidth, document.body.dataset.view || '')).observe(document.getElementById('app'), { childList: true }));
  const late = L.rooms.flatMap(R => Object.values(R.docs).filter(d => d.late).map(d => d.title)); expect(late).toEqual(['Lucas Papiere für 2026']);
  await playLesson(page, L, { stopAt: 'intro' });
  for (const d of late) await expect(page.locator('#app')).not.toContainText(d);
  await playLesson(page, L, { bonus: true, stopAt: 'lock' });
  expect(wide).toEqual([]);
});

test('de-steuererklaerung: teacher screen in German, stop at minute 30, one-page Lehrkräfteblatt', async ({ page }) => {
  await teacher(page);
  const app = page.locator('#app');
  for (const s of ['Stundenverlauf', 'Klassencode', 'Besprechung je Fall', '23. Dezember 2026']) await expect(app).toContainText(s);
  expect((await app.innerText()).match(DUTCH)).toBeNull();
  await expect(page.locator('meta[name="e18-stop"]')).toHaveAttribute('content', '30');
  await expect(page.locator('[data-v13qs="plan"]')).toHaveAttribute('href', 'lehrkraefteblatt.pdf');
  const t = execFileSync('pdftotext', ['-q', '-layout', `${REPO}/${slug}/lehrkraefteblatt.pdf`, '-'], { encoding: 'utf8' });
  expect(t.split('\f').filter(x => x.trim())).toHaveLength(1);
  const build = await page.evaluate(() => window.E18_BUILD.version), one = t.replace(/\s+/g, ' ');
  for (const s of [CODE, TITLE, 'Lernziele', 'Ablauf', 'Noch in keiner Klasse getestet', '[Projekt-E-Mail]', build]) expect(one, s).toContain(s);
  expect(one).not.toMatch(/@gmail\.com|Verbraucherzentrale|Anmeldung/); // this lesson has no Verbraucherzentrale source and no login
});
