// The two hidden German demo lessons (23 Dec 2026): "Akte Azubi" (Ausbildungsvertrag, online purchase, instalments, Schufa) and "Dein erstes
// Gehalt" (payslip, tax ID and class, health insurer, insurance sales) for Berufskollegs in North Rhine-Westphalia. Both run on the German copy of the
// Route 18 v1.3 engine (tools/lesfabriek/de_tpl.py). Unlisted and noindex until a German teacher has read them and Olivier decides on Impressum,
// domain and licence. Nothing is ever sent. Rules only from official bodies and the Verbraucherzentralen; everything else is fictional.
import { test, expect, SITE, playLesson, lessonData } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const LESSONS = { 'de-akte-azubi': { code: '9046', title: 'Akte Azubi' }, 'de-erstes-gehalt': { code: '2651', title: 'Dein erstes Gehalt' } };
const OFFICIAL = /^https:\/\/((www\.)?gesetze-im-internet\.de|www\.(bmas|bibb|bundesgesundheitsministerium|bundesregierung|bundesfinanzministerium|gkv-spitzenverband|minijob-zentrale|deutsche-rentenversicherung|bundeswahlleiterin|bpb)\.de|www\.finanzverwaltung\.nrw\.de|www\.finanzamt\.nrw\.de|statistik\.nrw|www\.berlin\.de|www\.hamburg\.de|www\.ihk\.de|european-union\.europa\.eu|www\.verbraucherzentrale(-niedersachsen)?\.(de|nrw)|www\.vzhh\.de)\//;
const DUTCH = /\b(zaak|zaken|puzzel|briefje|archiefkast|leerling(en)?|docent|tweetal|klopt|vraag|antwoord|volgende|terug|hoe|jullie|niet|geen|voor|naar|eerst|goed|fout|bron(nen)?|uur|minuten over)\b/i;

async function teacher(page, slug) {
  await page.goto(SITE() + slug + '/#lehrkraft'); // the German address of #docent
  await expect(page.locator('[data-act="t-share"]')).toHaveCount(0);
  await expect(page.locator('#tshare')).toContainText('Diese Einheit sendet nichts');
  await page.locator('[data-act="t-start"]').click();
  return 'http://' + (await page.locator('#tlink').evaluate(el => [...el.childNodes].filter(n => !(n.classList && n.classList.contains('sr'))).map(n => n.textContent).join(''))).replace(/\s/g, '');
}

for (const [slug, X] of Object.entries(LESSONS)) {
  test(`${slug}: hidden, German, official sources, no give-away in the options`, async ({ page }) => {
    const html = fs.readFileSync(`${REPO}/${slug}/index.html`, 'utf8');
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).toContain('<html lang="de">');
    for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toContain(slug);
    await page.goto(SITE() + slug + '/');
    expect(await page.evaluate(() => document.documentElement.lang)).toBe('de');
    for (const s of ['So geht es', 'Nach dieser Einheit könnt ihr', 'Der Aktenschrank, mit 4 Ziffern', 'Diese Einheit sendet nichts']) await expect(page.locator('#app')).toContainText(s);
    const L = await lessonData(page), txt = JSON.stringify(L);
    expect(L.title).toBe(X.title); expect(L.lang).toBe('de');
    for (const [k, s] of Object.entries(L.sources)) { expect(s.url, k).toMatch(OFFICIAL); expect(['2026-12-11', '2026-12-19', '2026-12-23'], k).toContain(s.checked); }
    for (const bad of ['DigiD', 'zorgverzekering', 'leerling', 'havo', 'decaan', '\u2014', '\u2013']) expect(txt, bad).not.toContain(bad);
    for (const R of L.rooms) {
      expect(R.v13.stakes && R.v13.example.length, R.id).toBe(4);
      expect(R.questions.filter(q => !q.bonus)).toHaveLength(2); expect(R.questions.filter(q => q.bonus)).toHaveLength(1);
      for (const q of R.questions) { expect(q.sources.length, q.id).toBeGreaterThan(0); if (q.layout === 'kaarten') expect(q.buckets, q.id + ': three buckets do not fit beside a card').toHaveLength(2); }
    }
    for (const R of L.rooms.slice(1)) expect(R.recall && R.recall.short, R.id).toBeTruthy();
    // the right option is never the longest by more than a quarter, never the only one with its first word, and no option is a bare yes or no
    for (const q of L.rooms.flatMap(R => R.questions.concat(R.recall ? [{ id: R.id + '-recall', ...R.recall }] : [])).concat(L.check.A, L.check.B).filter(q => q.options)) {
      const right = q.options.find(o => o[0] === q.correct)[1], rest = q.options.filter(o => o[0] !== q.correct).map(o => o[1]);
      expect(right.length, q.id).toBeLessThanOrEqual(1.25 * Math.max(...rest.map(x => x.length)));
      for (const o of q.options) expect(o[1], q.id).not.toMatch(/^(Ja|Nein)\b/);
    }
    // boss: 16 people, five signs in the fake mail, as many true as false statements, every item with a source
    expect(L.boss.order).toHaveLength(16); expect(L.boss.mail.parts.filter(p => p[3])).toHaveLength(5);
    const tf = L.boss.items.filter(i => i.type === 'tf'); expect(tf.filter(i => i.answer).length).toBe(tf.filter(i => !i.answer).length);
    for (const i of L.boss.items) expect(i.sources.length, i.id).toBeGreaterThan(0);
  });

  test(`${slug}: a team with mistakes, hints and one wrong code still opens the cabinet; no Dutch word, nothing is sent`, async ({ page, context, mock }) => {
    const link = await teacher(page, slug), p = await context.newPage();
    await p.goto(link);
    const L = await lessonData(p), words = [];
    const code = L.kast.order.map(id => L.rooms.find(R => R.id === id).digit).join('');
    expect(code).toBe(X.code);
    await p.exposeFunction('e18seen', t => { const m = DUTCH.exec(t); if (m) words.push(m[0] + ' | ' + t.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\n/g, ' ')); });
    await p.evaluate(() => new MutationObserver(() => window.e18seen(document.getElementById('app').innerText)).observe(document.getElementById('app'), { childList: true }));
    // review of the fake mail: a sign without a colon stands there once, not twice
    await p.evaluate(() => { window.e18signs = []; new MutationObserver(() => { const li = [...document.querySelectorAll('.bx-signs li')]; if (li.length) window.e18signs = li.map(x => { const b = x.querySelector('b').textContent, c = x.cloneNode(true); c.querySelectorAll('b, small').forEach(e => e.remove()); return [b.trim(), c.textContent.trim()]; }); }).observe(document.getElementById('app'), { childList: true }); });
    const seen = await playLesson(p, L, { wrongFirst: true, hints: true, lockWrong: 1, recallWrong: true, boss: 'play' });
    const signs = await p.evaluate(() => window.e18signs);
    expect(signs).toHaveLength(5);
    for (const [head, rest] of signs) expect(rest.replace(/\.$/, '').toLowerCase(), head).not.toBe(head.replace(/\.$/, '').toLowerCase());
    expect(seen.filter(v => v === 'intro')).toHaveLength(4);
    expect(seen.filter(v => v === 'recall')).toHaveLength(3);
    await expect(p.locator('.v13-win')).toContainText('Der Schrank ist offen!');
    expect(words).toEqual([]);
    expect(mock.requests.length, 'requests to Google').toBe(0);
    expect(await p.evaluate(() => localStorage.getItem('e18q'))).toBeNull();
  });

  test(`${slug}: the end screen counts an own deadline and makes a plan card`, async ({ page }) => {
    await page.goto(SITE() + slug + '/');
    const L = await lessonData(page), T = L.v13.transfer;
    await playLesson(page, L, { boss: 'skip' });
    await page.locator('#v13next').click(); await page.locator('#v13next').click();
    const route = slug === 'de-erstes-gehalt' ? 'start' : 'paket', start = slug === 'de-erstes-gehalt' ? '2027-09-01' : '2027-02-06'; // 6 Feb plus 14 days is a Saturday: Monday counts
    await page.locator(`[name="v13route"][value="${route}"]`).check(); await page.locator('#v13start').fill(start); await page.locator(`[name="v13date"][value="${T.key[route]}"]`).check();
    await page.locator('form[data-v13form="tr"] button[type="submit"]').click();
    await expect(page.locator('#v13your')).toContainText(slug === 'de-erstes-gehalt' ? 'Dienstag, 14. September 2027' : 'Montag, 22. Februar 2027');
    await page.locator('[name="v13step"]').first().check(); await page.locator('#v13when').fill('2029-03-01');
    await page.locator('form[data-v13form="plan"] button[type="submit"]').click();
    await expect(page.locator('#v13card')).toContainText('Donnerstag, 1. März 2029');
  });

  test(`${slug}: late documents stay off the case intro; the page fits a phone`, async ({ page }) => {
    // the settled layout: the note's stamp animation starts at 130 % for 0.45 s (19 px wide, not scrollable; the same in the Dutch v1.3 engine)
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 740 });
    await page.goto(SITE() + slug + '/');
    const L = await lessonData(page), late = L.rooms.flatMap(R => Object.values(R.docs).filter(d => d.late).map(d => d.title));
    expect(late.length).toBeGreaterThan(0);
    const wide = [];
    await page.exposeFunction('e18wide', (w, t) => { if (w > 1) wide.push(w + ' ' + t); });
    await page.evaluate(() => new MutationObserver(() => window.e18wide(document.documentElement.scrollWidth - innerWidth, document.body.dataset.view || '')).observe(document.getElementById('app'), { childList: true }));
    await playLesson(page, L, { stopAt: 'intro' });
    for (const d of late) await expect(page.locator('#app')).not.toContainText(d);
    await playLesson(page, L, { bonus: true, stopAt: 'lock' });
    expect(wide).toEqual([]);
  });

  test(`${slug}: teacher screen in German, stop at minute 30, one-page Lehrkräfteblatt`, async ({ page }) => {
    await teacher(page, slug);
    const app = page.locator('#app');
    for (const s of ['Stundenverlauf', 'In 10 Minuten bereit', 'Klassencode', 'Besprechung je Fall', '23. Dezember 2026']) await expect(app).toContainText(s);
    expect((await app.innerText()).match(DUTCH)).toBeNull();
    await expect(page.locator('meta[name="e18-stop"]')).toHaveAttribute('content', '30');
    await expect(page.locator('[data-v13qs="plan"]')).toHaveAttribute('href', 'lehrkraefteblatt.pdf');
    const pdf = `${REPO}/${slug}/lehrkraefteblatt.pdf`, t = execFileSync('pdftotext', ['-q', '-layout', pdf, '-'], { encoding: 'utf8' });
    expect(t.split('\f').filter(x => x.trim())).toHaveLength(1);
    const build = await page.evaluate(() => window.E18_BUILD.version), one = t.replace(/\s+/g, ' ');
    for (const s of [X.code, X.title, 'Lernziele', 'Ablauf', 'Noch in keiner Klasse getestet', '[Projekt-E-Mail]', build]) expect(one, s).toContain(s);
    expect(one).not.toMatch(/@gmail\.com/);
  });
}

test('German demo: status page, Impressum and Datenschutz are honest drafts', async ({ page }) => {
  for (const f of ['impressum.html', 'datenschutz.html', 'stand.html']) {
    const h = fs.readFileSync(`${REPO}/de-akte-azubi/${f}`, 'utf8');
    expect(h, f).toContain('<meta name="robots" content="noindex">'); expect(h, f).toContain('Entwurf, nicht freigegeben'); expect(h, f).not.toMatch(/@gmail\.com|Anmerkungen für Olivier/);
  }
  await page.goto(SITE() + 'de-akte-azubi/stand.html');
  await expect(page.locator('tr', { hasText: 'Von einer deutschen Lehrkraft gelesen' })).toContainText('Nein');
  await expect(page.locator('tr', { hasText: 'Rechtsanwältin' })).toContainText('Nein');
});

test('German engine: on a phone the locks stay inside the header, also with a bonus star', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto(SITE() + 'de-erstes-gehalt/');
  const L = await lessonData(page);
  await playLesson(page, L, { bonus: true, stopAt: 'lock' });
  const r = await page.evaluate(() => { const h = document.querySelector('.esc-hud').getBoundingClientRect(), all = [...document.querySelectorAll('.esc-hud *')].filter(e => e.offsetWidth && !e.closest('.sr') && !e.classList.contains('sr')).map(e => e.getBoundingClientRect()); return { h: [h.left, h.right], left: Math.min(...all.map(x => x.left)), right: Math.max(...all.map(x => x.right)) }; });
  expect(r.left).toBeGreaterThanOrEqual(r.h[0]); expect(r.right).toBeLessThanOrEqual(r.h[1] + 1);
});
