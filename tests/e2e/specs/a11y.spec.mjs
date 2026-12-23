// Accessibility: axe-core (from node_modules, injected locally; no CDN) on the homepage, the teacher page, a lesson start, a question,
// the teacher screen and the board; keyboard-only teacher start and one room; a visible focus ring on every focused control.
import { test, expect, SITE, lessonData, playLesson, findQ } from '../lib/fixtures.mjs';
import { PROFILES, fillCheck } from '../lib/check18.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
test.use({ bypassCSP: true }); // only so axe can be injected; the CSP itself is checked in every other spec

async function axe(page, label) {
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
    return res.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) }));
  });
  test.info().annotations.push({ type: 'axe ' + label, description: r.length ? r.map(v => `${v.impact} ${v.id} x${v.n}: ${v.where.join(' | ')}`).join('; ') : 'no violations' });
  fs.mkdirSync('test-results/axe', { recursive: true });
  fs.writeFileSync(`test-results/axe/${label.replace(/\W+/g, '_')}.json`, JSON.stringify(r, null, 1));
  return r;
}
const serious = r => r.filter(v => v.impact === 'serious' || v.impact === 'critical');

for (const [label, url, prep] of [
  ['homepage', '', null],
  ['docenten', 'docenten/', null],
  ['lessen', 'lessen.html', null],
  ['klasrapport', 'docenten/klasrapport.html', null],
  ['route-18 start', 'route-18/', null],
  ['route-18 question', 'route-18/', async page => { const L = await lessonData(page); await playLesson(page, L, { stopAt: 'q' }); }],
  ['route-18 teacher', 'route-18/#docent', async page => { await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click(); }],
  ['verzekerd board', 'verzekerd/#docent', async page => { await page.locator('[data-act="t-share"][data-v="ja"]').click(); await page.locator('[data-act="t-start"]').click(); await page.locator('#tproj').click(); }],
  ['eerste-maand hub', 'eerste-maand/', null],
  ['eerste-maand teacher', 'eerste-maand/#docent', async page => { await page.click('[data-action="t-share:ja"]'); await page.click('[data-action="t-key"]'); await page.click('[data-action="t-key-ok"]'); }],
  ['english home', 'en/', null],
  ['homepage dialog Ik wil meer weten', '', async page => { await page.locator('a[data-meer="verzekerd"]').first().click(); await expect(page.locator('#meer')).toBeVisible(); }],
  ['18-check form', '18-check.html', null],
  ['18-check list', '18-check.html', async page => { await fillCheck(page, PROFILES.april); await page.locator('#ck-maak').click(); await expect(page.locator('#ck-resultaat')).toBeVisible(); }],
  ['18-check gemeente-editie list', '18-check.html?g=voorne-aan-zee', async page => { await fillCheck(page, PROFILES.april); await page.locator('#ck-maak').click(); await expect(page.locator('#ck-hulp')).toBeVisible(); }], // demo edition (6 Dec 2026)
  // every other page the site serves (added 4 Dec 2026)
  ...['leerlijn.html', 'curriculum.html', 'pilot.html', 'privacy.html', 'onderbouwing.html', 'ouders.html', 'over.html', 'team.html', 'faq.html', 'fondsen.html', '404.html',
    ...fs.readdirSync(new URL('../../../docenten/', import.meta.url)).filter(f => /^leerdoelenkaart-.*\.html$/.test(f)).map(f => 'docenten/' + f), // all cards (21 since 4 Dec 2026)
    'docenten/observatiekaart.html', // observation card (pilot feedback, 4 Dec 2026)
    'docenten/bij-storing.html', // troubleshooting sheet (pilot lesson day, 4 Dec 2026)
    'docenten/videos.html', // explainer videos per pilot lesson (noindex, 8 Dec 2026)
    'en/lessons.html', 'en/teachers.html', 'en/pilot.html', 'en/privacy.html', 'en/faq.html', 'en/evidence.html', 'en/verzekerd/',
    'toegankelijkheid.html', 'ict-en-privacy.html', // added 4 Dec 2026 (waarde3)
    'voorwaarden.html', 'ict-test.html', // added 4 Dec 2026 (audit-site)
    'jongerenwerk.html', 'docenten/begeleidersblad-jongerenwerk.html', // added 4 Dec 2026 (jongerenwerk)
    'gemeenten.html', // municipalities page (growth plan, 6 Dec 2026)
    'mbo.html', // added 4 Dec 2026 (mbo)
    ...JSON.parse(fs.readFileSync(new URL('../../../lessons.json', import.meta.url), 'utf8')).lessons.map(l => 'les/' + l.slug + '.html')
  ].map(u => [u, u, null])
]) {
  test(`axe: ${label}`, async ({ page }) => {
    await page.goto(SITE() + url);
    if (prep) await prep(page);
    const r = await axe(page, label);
    expect(serious(r), JSON.stringify(serious(r), null, 1)).toEqual([]);
  });
  test(`axe dark mode: ${label}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(SITE() + url);
    if (prep) await prep(page);
    const r = await axe(page, 'dark ' + label);
    expect(serious(r).filter(v => v.id === 'color-contrast'), JSON.stringify(serious(r), null, 1)).toEqual([]);
  });
}

// Focus ring: the focused element (or a wrapper) must draw an outline or a box-shadow.
async function focusVisible(page) {
  return page.evaluate(() => {
    const el = document.activeElement; if (!el || el === document.body) return { ok: false, what: 'nothing focused' };
    for (let e = el, i = 0; e && i < 2; e = e.parentElement, i++) {
      const s = getComputedStyle(e);
      if ((s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1) || (s.boxShadow && s.boxShadow !== 'none')) return { ok: true };
    }
    return { ok: false, what: el.tagName + (el.dataset.act ? '[' + el.dataset.act + ']' : '') + (el.id ? '#' + el.id : '') };
  });
}
async function tabTo(page, selector, max = 80, key = 'Tab') {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(key);
    if (await page.evaluate(s => document.activeElement && document.activeElement.matches(s), selector)) return true;
  }
  throw new Error('Tab never reached ' + selector);
}

test('keyboard only: teacher chooses Ja and starts; every stop has a visible focus ring', async ({ page }) => {
  await page.goto(SITE() + 'route-18/#docent');
  const misses = [];
  await tabTo(page, '[data-act="t-share"][data-v="ja"]');
  let f = await focusVisible(page); if (!f.ok) misses.push(f.what);
  await page.keyboard.press('Enter');
  await tabTo(page, '[data-act="t-start"]');
  f = await focusVisible(page); if (!f.ok) misses.push(f.what);
  await page.keyboard.press('Enter');
  await expect(page.locator('#tcode')).toHaveText(/^[A-Z2-9]{5}$/);
  await expect(page.locator('#tcode')).toBeFocused();  // pilot P1 (R3 F-03): after Start the focus and the view go to the class code
  await tabTo(page, '#tproj', 80, 'Shift+Tab'); await page.keyboard.press('Enter');
  await expect(page.locator('#pcode')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#tproj')).toBeVisible();
  expect(misses).toEqual([]);
});

test('keyboard only: a pair starts and plays room 1 to its digit (Route 18 v1.2: the prologue, then case 1 to its note)', async ({ page }) => {
  await page.goto(SITE() + 'route-18/');
  const L = await lessonData(page);
  const misses = [];
  const ring = async () => { const f = await focusVisible(page); if (!f.ok) misses.push(f.what); };
  await tabTo(page, 'form[data-form="start"] button[type="submit"]'); await ring(); await page.keyboard.press('Enter');
  // start check: per question Tab to a radio, arrow keys to the right option (space selects)
  const names = await page.$$eval('form[data-form="check"] input[type="radio"][name^="c-"]', els => [...new Set(els.map(e => e.name))]);
  for (const n of names) {
    const Q = [].concat(L.check.A || [], L.check.B || []).find(q => q.id === n.slice(2));
    await tabTo(page, `input[name="${n}"]`); await ring();
    for (let k = 0; k < 6 && !(await page.locator(`input[name="${n}"][value="${Q.correct}"]`).isChecked()); k++) { await page.keyboard.press('ArrowDown'); }
    if (!(await page.locator(`input[name="${n}"][value="${Q.correct}"]`).isChecked())) await page.keyboard.press('Space');
  }
  await tabTo(page, 'form[data-form="check"] button[type="submit"]'); await page.keyboard.press('Enter');
  if (L.prologue) { await tabTo(page, '#progo'); await ring(); await page.keyboard.press('Enter'); } // Route 18 v1.2: the prologue first
  await tabTo(page, '[data-act="go-q"]'); await ring(); await page.keyboard.press('Enter');
  const R = L.rooms[0], QS = R.questions.filter(x => !x.bonus); // v1.2: the bonus puzzle is only offered to a pair ahead of time
  for (let qi = 0; qi < QS.length; qi++) {
    const { Q } = findQ(L, await page.locator('#qp').textContent(), R.title);
    if (Q.type === 'sort' && await page.locator('[data-veeg]').count()) { // v1.3: swipe cards, with the two buttons
      while (await page.locator('[data-veeg]').count()) { const i = await page.locator('[data-veeg]').getAttribute('data-veeg'); await tabTo(page, `[data-act="veeg"][data-v="${Q.correct[i]}"]`); await ring(); await page.keyboard.press('Enter'); await page.waitForFunction(x => { const e = document.querySelector('[data-veeg]'); return !e || e.dataset.veeg !== x; }, i); }
      await tabTo(page, '[data-act="sort-ok"]'); await ring(); await page.keyboard.press('Enter'); }
    else if (Q.type === 'sort') { // v1.2: one radio group per item, arrow keys inside the group
      for (const [i] of Q.items) { const want = page.locator(`input[name="s-${i}"][value="${Q.correct[i]}"]`); await tabTo(page, `input[name="s-${i}"]`); await ring();
        for (let k = 0; k < 4 && !(await want.isChecked()); k++) { if (k === 0) await page.keyboard.press('Space'); else await page.keyboard.press('ArrowDown'); } }
      await tabTo(page, '[data-act="sort-ok"]'); await page.keyboard.press('Enter'); }
    else if (Q.type === 'spot') { for (const v of Q.correct) { await tabTo(page, `[data-act="spot"][data-v="${v}"]`); await ring(); await page.keyboard.press('Space'); } await tabTo(page, '[data-act="spot-ok"]'); await page.keyboard.press('Enter'); }
    else if (Q.type === 'single') { await tabTo(page, `[data-act="pick"][data-v="${Q.correct}"]`); await ring(); await page.keyboard.press('Enter'); if (await page.locator('[data-act="single-ok"]').count()) { await tabTo(page, '[data-act="single-ok"]'); await ring(); await page.keyboard.press('Enter'); } } // v1.3: then Zeker or Gok
    else if (Q.type === 'multi') { for (const v of Q.correct) { await tabTo(page, `[data-act="tog"][data-v="${v}"]`); await ring(); await page.keyboard.press('Space'); } await tabTo(page, '[data-act="multi-ok"]'); await page.keyboard.press('Enter'); }
    else { await tabTo(page, '#num'); await page.keyboard.type(String(Q.correct).replace('.', ',')); await page.keyboard.press('Enter'); }
    await expect(page.locator('#fb')).toBeVisible();
    await tabTo(page, '[data-act="next-q"]'); await ring(); await page.keyboard.press('Enter');
  }
  if (L.prologue) { await expect(page.locator('#briefje')).toBeVisible(); await tabTo(page, '#nextroom, [data-act="bonus-skip"]'); await ring(); } // v1.2: a note, no digit to type
  else { await tabTo(page, '#digit'); await ring(); await page.keyboard.type(R.digit); await page.keyboard.press('Enter');
    await expect(page.locator('#cluefb')).toBeVisible(); }
  expect(misses).toEqual([]);
});

test('axe dark mode: klasrapport with a full class report', async ({ page, mock }) => {
  const { seedClass } = await import('../lib/backend-mock.mjs');
  await page.goto(SITE() + 'route-18/');
  seedClass(mock.backend, await lessonData(page), { code: 'KLSAB', pairs: 4 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(SITE() + 'docenten/klasrapport.html?klas=KLSAB');
  await expect(page.locator('.kr-card')).toBeVisible();
  await expect(page.locator('#cert')).toBeVisible(); // Print klascertificaat (waarde2)
  const r = await axe(page, 'dark klasrapport data');
  expect(serious(r), JSON.stringify(serious(r), null, 1)).toEqual([]);
});

// Added 4 Dec 2026 (waarde): the class report with data in light mode too (Bespreek dit, Deel met een collega), and the new controls on
// docenten/ (lesson select, Deel met uw klas) reachable by keyboard with a visible focus ring.
test('axe: klasrapport with a full class report (light)', async ({ page, mock }) => {
  const { seedClass } = await import('../lib/backend-mock.mjs');
  await page.goto(SITE() + 'route-18/');
  seedClass(mock.backend, await lessonData(page), { code: 'KLSAB', pairs: 4 });
  await page.goto(SITE() + 'docenten/klasrapport.html?klas=KLSAB');
  await expect(page.locator('#bespreek')).toBeVisible();
  await expect(page.locator('#cert')).toBeVisible(); // Print klascertificaat (waarde2)
  const r = await axe(page, 'klasrapport data');
  expect(serious(r), JSON.stringify(serious(r), null, 1)).toEqual([]);
  await page.locator('#pr').focus(); await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement.id)).toBe('cert');
  expect(await focusVisible(page)).toEqual({ ok: true });
});

for (const scheme of ['light', 'dark']) {
  test(`axe ${scheme}: docenten on a phone with Als het misgaat open and Magister chosen`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(SITE() + 'docenten/?les=eerste-maand');
    await page.locator('#lesdag details.ld-mis summary').click();
    await page.locator('input[name="sh-where"][value="magister"]').check();
    const r = await axe(page, scheme + ' docenten phone');
    expect(r, JSON.stringify(r, null, 1)).toEqual([]);
  });
}

test('keyboard only: docenten lesson select, Deel met uw klas and copy button have a visible focus ring', async ({ page }) => {
  await page.goto(SITE() + 'docenten/');
  const misses = [];
  for (const sel of ['#ld-les', '#ld-open', '#sh-les', 'input[name="sh-where"]:checked', '#sh-text', '#sh-copy']) {
    await tabTo(page, sel, 200);
    const f = await focusVisible(page); if (!f.ok) misses.push(sel + ' ' + f.what);
  }
  await page.locator('#ld-les').focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#sh-les')).toHaveValue(await page.locator('#ld-les').inputValue());
  expect(misses).toEqual([]);
});
