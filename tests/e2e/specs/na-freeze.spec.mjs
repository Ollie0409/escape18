// Added 8 Dec 2026 (audit STAND-7dec, PR "na-freeze-motor", to be merged after the pilots of 16 and 18 December): one test per point.
// 1 Didactiek 1: colour per room on the pupil screen (room number and title stay), legend on the teacher screen, old engine unchanged.
// 2 Didactiek 8: new digit tasks in eerste-bijbaan-mbo (rooms 3, 4); new slot code in the lesson, docentblad, pack, checklist. Route 18 stays v1.0 with
//   code 4379 in this PR (pilot freeze until the end of February); its new digit tasks are in a separate PR, merged after 26 February.
// 3 Techniek 4 and 8: en/<slug>/ has its own canonical and absolute hreflang nl, en, x-default back to les/<slug>.html.
// 4 Didactiek 15: exit tickets out of Dit moet, with a minute (the last row); slips that fit at 85% or more print 2 per A4.
import { test, expect, SITE, lessonData, playLesson, teacherStart, lockCodeOf } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO = path.resolve(new URL('../../..', import.meta.url).pathname);
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const pdf = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', '-layout', path.join(REPO, f), '-'], { encoding: 'utf8', maxBuffer: 64 << 20 });
const pages = f => +execFileSync('pdfinfo', [path.join(REPO, f)], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1];
const PAGES = JSON.parse(read('tools/lesfabriek/src/pages.json'));
const ENGINE = Object.keys(PAGES); // every page the lesson factory builds from the topic engine

// relative luminance contrast of two computed rgb() colours
const contrast = (a, b) => { const L = c => { const [r, g, bl] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(x => { x = x / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

for (const scheme of ['light', 'dark']) {
  test(`Didactiek 1 (${scheme}): each room has its own colour bar, the room number and title stay, legend on the teacher screen`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(SITE() + 'route-18/');
    const L = await lessonData(page);
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await playLesson(page, L, { stopAt: 'intro' });
      for (const v of ['intro', 'q']) {
        if (v === 'q') { await page.locator('[data-act="go-q"]').click(); await expect(page.locator('#qp')).toBeVisible(); }
        const s = await page.evaluate(() => { const h = document.querySelector('.esc-hud'), cs = getComputedStyle(h);
          let bg = getComputedStyle(document.body).backgroundColor; if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = getComputedStyle(document.documentElement).backgroundColor;
          return { room: document.body.dataset.room, bar: cs.borderTopColor, w: cs.borderTopWidth, bg, hud: h.textContent }; });
        expect(s.room, v).toBe(String(i + 1));
        expect(parseFloat(s.w), v).toBeGreaterThanOrEqual(8);
        expect(s.hud, 'colour is never the only signal').toContain(L.rooms[i].title);
        expect(s.hud).toMatch(new RegExp(`(Kamer|Room) ${i + 1}\\b`));
        expect(contrast(s.bar, s.bg), `bar ${s.bar} on ${s.bg}`).toBeGreaterThanOrEqual(3); // WCAG 1.4.11 non-text contrast against the page
        if (v === 'q') seen.push(s.bar);
      }
    }
    expect(new Set(seen).size, seen.join(' ')).toBe(4);
    await playLesson(page, L, { stopAt: 'lock' });
    expect(await page.evaluate(() => document.body.dataset.room)).toBeUndefined(); // no room colour outside a room

    await teacherStart(page, 'route-18');
    const leg = page.locator('#trc');
    await expect(leg).toContainText('Kleur per kamer op de leerlingschermen');
    for (const [n, c] of [[1, 'groen'], [2, 'blauw'], [3, 'paars'], [4, 'oranje']]) await expect(leg).toContainText(`Kamer ${n} ${c}`);
    const sw = await leg.locator('.rc-sw').evaluateAll(els => els.map(e => [getComputedStyle(e).backgroundColor, e.getAttribute('aria-hidden')]));
    expect(sw.length).toBe(4);
    expect(sw.map(x => x[0])).toEqual(seen); // the legend shows the colours the pupils see
    for (const x of sw) expect(x[1]).toBe('true');
  });
}

test('Didactiek 1: every topic-engine page has the room colours and the legend; the old engine of Je eerste maand does not', async () => {
  expect(ENGINE.length).toBeGreaterThan(30);
  for (const p of ENGINE) {
    const h = read(p + '/index.html');
    for (const s of ['--rc1:#2e7d4f', 'body[data-room="4"]{--rc:var(--rc4)}', 'document.body.dataset.room = String(S.run.ri % 4 + 1)', 'class="note t-rcleg" id="trc"']) expect(h, p + ': ' + s).toContain(s);
  }
  for (const p of ['eerste-maand/index.html', 'je-eerste-maand-vmbo/index.html']) if (fs.existsSync(path.join(REPO, p))) expect(read(p), p).not.toContain('--rc1');
  expect(read('en/verzekerd/index.html')).toContain('Colour per room on the pupil screens');
});

const NEW = [
  { slug: 'eerste-bijbaan-mbo', code: '5446', was: '5423', rooms: { 2: ['Noor is 16', '5 uur school', '4'], 3: ['twee keer op', 'in totaal loon', '6'] } },
  { slug: 'g/rotterdam/eerste-bijbaan-mbo', code: '5446', was: '5423', rooms: { 2: ['Noor is 16', '5 uur school', '4'], 3: ['twee keer op', 'in totaal loon', '6'] } }
];
for (const n of NEW) {
  test(`Didactiek 8: ${n.slug} has new digit tasks (a new small sum on the rule of the room) and slot code ${n.code}`, async ({ page }) => {
    await page.goto(SITE() + n.slug + '/');
    const L = await lessonData(page);
    expect(lockCodeOf(L)).toBe(n.code);
    for (const [ri, [a, b, d]] of Object.entries(n.rooms)) {
      const R = L.rooms[ri];
      expect(R.clue, R.title).toContain(a); expect(R.clue).toContain(b); expect(R.digit).toBe(d);
      for (const Q of R.questions) expect(R.clue, 'the digit task is not a question the pair already answered').not.toContain(Q.prompt);
      expect(Object.keys(R.clueWrong || {}).length, 'feedback for the likely wrong digits').toBeGreaterThanOrEqual(2);
      expect(R.clueWrong[d], 'the right digit is not a wrong one').toBeUndefined();
    }
    const seen = await playLesson(page, L);
    expect(seen).toContain('open');
    const html = read(n.slug + '/index.html');
    expect(html).toContain(`**${n.code}**`);
    expect(html).not.toContain(`**${n.was}**`);
    if (!n.slug.startsWith('g/')) {
      for (const f of [n.slug + '/docent.pdf', 'pilotpakket/' + n.slug + '.pdf', 'docenten/checklist-dag-1-' + n.slug + '.pdf']) {
        const t = pdf(f);
        expect(t, f).toContain('slotcode ' + n.code);
        expect(t, f).not.toContain(n.was);
      }
    }
  });
}

test('Pilot freeze: Route 18 stays lesson version 1.0 with code 4379 in this PR (only template-level changes)', async ({ page }) => {
  const d = JSON.parse(read('tools/lesfabriek/src/lesdata/route-18.json'));
  expect(d.lessonVersion).toBe('1.0');
  expect(d.changes.map(c => c.v)).toEqual(['1.0']);
  expect(PAGES['route-18'].build).toMatch(/^route-18-v1\.0-20261211-[0-9a-f]{7}$/);
  await page.goto(SITE() + 'route-18/');
  expect(lockCodeOf(await lessonData(page))).toBe('4379');
  for (const f of ['route-18/docent.pdf', 'pilotpakket/route-18.pdf', 'docenten/checklist-dag-1-route-18.pdf']) expect(pdf(f), f).toContain('slotcode 4379');
});

const EN = fs.readdirSync(path.join(REPO, 'en'), { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(path.join(REPO, 'en', d.name, 'index.html'))).map(d => d.name);
test('Techniek 4 and 8: en/<slug>/ is its own canonical, with absolute hreflang nl, en and x-default back to les/<slug>.html', async () => {
  expect(EN.sort()).toEqual(['belasting-terug', 'eerste-bijbaan', 'op-kamers', 'rekening-blijft-liggen', 'studiefinanciering', 'verzekerd']);
  const B = 'https://ollie0409.github.io/escape18/';
  const tags = h => [...h.matchAll(/<link rel="(canonical|alternate)"(?: hreflang="([^"]+)")? href="([^"]+)">/g)].map(m => (m[2] || m[1]) + ' ' + m[3]).sort();
  for (const s of EN) {
    const want = [`canonical ${B}en/${s}/`, `en ${B}en/${s}/`, `nl ${B}les/${s}.html`, `x-default ${B}les/${s}.html`];
    expect(tags(read(`en/${s}/index.html`)), s).toEqual(want);
    const les = tags(read(`les/${s}.html`)).filter(x => !x.startsWith('canonical'));
    expect(les, 'les/' + s + '.html lists the same set').toEqual(want.filter(x => !x.startsWith('canonical')));
    expect(read('sitemap.xml')).toContain(`${B}en/${s}/`);
  }
});

const CHECKLISTS = fs.readdirSync(path.join(REPO, 'docenten')).filter(f => /^checklist-dag-1-.*\.pdf$/.test(f) && !/eerste-maand/.test(f));
test('Didactiek 15: checklist dag 1 has the exit tickets under Dit mag and in the last minute, not under Dit moet, still one page', async () => {
  expect(CHECKLISTS.length).toBeGreaterThanOrEqual(19);
  for (const f of CHECKLISTS) {
    const t = pdf('docenten/' + f).replace(/[ \t]+/g, ' '), moet = t.slice(t.indexOf('DIT MOET'), t.indexOf('DIT MAG')), mag = t.slice(t.indexOf('DIT MAG'), t.indexOf('VLAK VOOR DE LES')), les = t.slice(t.indexOf('DE LES'));
    expect(moet, f).toContain('Print de evaluatie');
    expect(moet.toLowerCase(), f).not.toContain('exit ticket');
    expect(mag, f).toContain('Exit tickets');
    const last = les.replace(/\s+/g, ' ').match(/(\d+ tot 45) (?:(?!\d+ tot \d+ ).)*Exit tickets: iedereen vult er één in\./); // the last row of the plan
    expect(last, f).not.toBeNull();
    expect(mag.replace(/\s+/g, ' '), f).toContain(`voor minuut ${last[1]},`); // Dit mag names the same minutes
    expect(pages('docenten/' + f), f).toBe(1);
  }
  const pack = execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', path.join(REPO, 'pilotpakket/route-18.pdf'), '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }).replace(/\s+/g, ' ');
  expect(pack).toContain('Exit tickets geprint? Laat iedereen er nu één invullen, zonder naam.');
  expect(pack).not.toMatch(/Dit moet: print de exit tickets/);
});

test('Didactiek 15: slips that fit at 85% or more print 2 per A4; one per A4 only where that is true', async ({ page }) => {
  const two = ['belasting-terug', 'lenen-en-rood-staan', 'toeslag-terugbetalen', 'verzekerd', 'werk-rechten', 'zorgpremie-achterstand'];
  for (const s of two) {
    await teacherStart(page, s);
    const r = await page.evaluate(() => ({ f: E18Slip.fit(E18_LESSON.slip), n1: E18Slip.perPage(E18_LESSON.slip) }));
    expect(r.n1, s + ' did not fit 2 at 100%').toBe(1);
    expect(r.f.n, s).toBe(2);
    expect([85, 90, 95], s).toContain(r.f.z);
    expect(await page.locator(`section.slips.slips-n2.slips-z${r.f.z} .slip-cell`).count(), s).toBe(2);
  }
  await page.goto(SITE() + 'werkproef-1/');
  const w = await page.evaluate(() => E18Slip.fit(E18_LESSON.slip));
  expect(w).toEqual({ n: 1, z: 0 }); // the proefkaart does not fit twice: it stays one per A4, and the note says so
  for (const s of two) expect(pages(`pilotpakket/${s}.pdf`)).toBeGreaterThan(20);
});

test('PR #100 follow-up: every pilot pack of the lesson factory is compressed by qpdf after the stamp, and keeps the stamp', async () => {
  const listed = new Set(JSON.parse(read('lessons.json')).lessons.map(l => l.slug));
  const packs = fs.readdirSync(path.join(REPO, 'tools/lesfabriek/src/lesdata')).map(f => f.replace(/\.json$/, '')).filter(s => listed.has(s) && fs.existsSync(path.join(REPO, 'pilotpakket', s + '.pdf')));
  expect(packs.length).toBeGreaterThanOrEqual(19);
  for (const s of packs) {
    const f = 'pilotpakket/' + s + '.pdf', raw = fs.readFileSync(path.join(REPO, f));
    expect(raw.includes('/ObjStm'), f + ' has object streams (qpdf)').toBe(true);
    expect(raw.length, f).toBeLessThan(2.5 * 1024 * 1024);
    expect(execFileSync('pdfinfo', [path.join(REPO, f)], { encoding: 'utf8' }), f).toMatch(new RegExp(`Keywords:\\s+e18stamp=${PAGES[s].build.replace(/[.]/g, '\\.')}\\|`));
  }
  expect(read('tools/lesfabriek/make.py')).toContain("'qpdf', '--object-streams=generate', '--compression-level=9', '--recompress-flate'");
});
