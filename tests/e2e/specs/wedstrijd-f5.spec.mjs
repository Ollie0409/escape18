// Wedstrijdmodus F5 (PLAN v3 DM3, DM5, DO1, DO10, DM4 A4, T-eisen, TO8, TO9) against the real dev relay (relay/dev-server.mjs,
// class objects hibernating between all events). Checks:
// - axe-core (WCAG 2.1 A and AA) on every live page: teacher (pick, set-up, lobby, running, debrief), board (projector view in
//   the teacher tab), board window, pupil (join, waiting, pause), board route, network test, and the privacy, ICT and
//   accessibility pages: no serious or critical violation. Every result is written as an annotation (axe <page>).
// - Keyboard only: the teacher sets up a class and a pupil joins with the code, with Tab, arrows, Space and Enter; the focus is
//   visible on every element that gets it.
// - Live regions: pause on the pupil screen (alertdialog with focus), time as a timer, pause on the board as a status; the class
//   goal as text on the board.
// - Reduced motion: with prefers-reduced-motion nothing on the board or the pupil screen animates longer than 0.01 s.
// - DM3: every request of a whole lesson (teacher, board window, pupil with the real lesson) goes to the one origin; never Google.
// - DM5 and DO1: the counting switch is on by default and switches off per class.
// - DO10 and 6.4: the teacher guide and the A4 for school ICT print on one A4 page each (Chromium only: page.pdf).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { test as base, expect } from '../lib/fixtures.mjs';
import { startRelay, bot, teamId, ev, P } from '../lib/relay-bots.mjs';
import { REPO } from '../lib/servers.mjs';

const CAT = JSON.parse(fs.readFileSync(path.join(REPO, 'live', 'catalog.json'), 'utf8'));
const SLUG = 'maandbudget';
const L = CAT.lessons.find((l) => l.slug === SLUG);
const R = L.rooms;
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const test = base.extend({
  relay: async ({}, use) => {
    const S = await startRelay();
    await use(S);
    await S.close();
  }
});

async function axe(page, label, opts) {
  await page.addScriptTag({ content: AXE });
  const v = await page.evaluate(async (o) => {
    const res = await window.axe.run(o.sel ? document.querySelector(o.sel) : document, { runOnly: { type: 'tag', values: o.tags }, resultTypes: ['violations'] });
    return res.violations.map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length, where: x.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
  }, { tags: (opts && opts.tags) || ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'], sel: opts && opts.sel });
  test.info().annotations.push({ type: 'axe ' + label, description: v.length ? v.map((x) => `${x.impact} ${x.id} x${x.n}: ${x.where.join(' | ')}`).join('; ') : 'no violations' });
  return v.filter((x) => x.impact === 'serious' || x.impact === 'critical');
}
async function setup(page, relay) {
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).check();
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#vSetup')).toBeVisible();
}
async function created(page) {
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  return (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
}
// Is the focus visible on the focused element? An outline or a box-shadow ring.
async function focusShown(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return { ok: false, what: 'body' };
    const s = getComputedStyle(el);
    const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2) || (s.boxShadow && s.boxShadow !== 'none');
    return { ok: !!ring, what: el.tagName + (el.id ? '#' + el.id : '') + (el.name ? '[' + el.name + ']' : '') };
  });
}
// Tab (or Shift+Tab) until the focused element matches sel; every step must show a visible focus.
async function tabTo(page, sel, max) {
  for (let i = 0; i < (max || 60); i++) {
    await page.keyboard.press('Tab');
    const f = await focusShown(page);
    expect(f.ok, 'visible focus on ' + f.what).toBe(true);
    if (await page.evaluate((s) => { const el = document.activeElement; return !!el && el.matches(s); }, sel)) return;
  }
  throw new Error('focus never reached ' + sel);
}

test('keyboard only: the teacher sets up a class and a pupil joins with the code; the focus is always visible', async ({ page, context, relay, browserName }) => {
  // WebKit, like Safari without "Press Tab to highlight each item", moves the focus with Tab only between fields and links, not
  // to buttons; Chromium and Firefox cover the keyboard route here.
  test.skip(browserName === 'webkit', 'Tab skips buttons in WebKit by default');
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await tabTo(page, `input[name="mode-${SLUG}"]`);
  // Radio group: the arrow keys move to "Wedstrijd"
  for (let i = 0; i < 3 && !(await page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).isChecked()); i++) await page.keyboard.press('ArrowDown');
  await expect(page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`)).toBeChecked();
  await tabTo(page, `[data-start="${SLUG}"]`);
  await page.keyboard.press('Enter');
  await expect(page.locator('#vSetup')).toBeVisible();
  await expect(page.locator('#suTellen')).toBeChecked();
  await tabTo(page, '#suTellen');
  await page.keyboard.press('Space');
  await expect(page.locator('#suTellen')).not.toBeChecked();
  await tabTo(page, '#suGo');
  await page.keyboard.press('Enter');
  const code = await created(page);
  await expect.poll(() => relay.exportClass(code).cls.tellen).toBe(false);
  // The pupil: the join page, the code typed, Enter
  const p = await context.newPage();
  await p.goto(relay.url + '/live/speel/');
  await tabTo(p, '#join-code');
  await p.keyboard.type(code.toLowerCase().slice(0, 3) + ' ' + code.slice(3));
  await p.keyboard.press('Enter');
  await expect(p.locator('#wait-team')).toBeVisible();
  await expect(page.locator('#btnStart')).toBeEnabled();
  await page.locator('#btnStart').focus();
  expect((await focusShown(page)).ok).toBe(true);
  await page.keyboard.press('Enter');
  await expect.poll(() => relay.exportClass(code).cls.state).toBe('running');
});

test('DM5 and DO1: counting is on by default and stays per class; DM3: every request of a lesson goes to the one origin, never Google', async ({ page, context, relay }) => {
  test.setTimeout(120000);
  const origin = new URL(relay.url).origin;
  const seen = [];
  context.on('request', (r) => seen.push(r.url()));
  // The deploy bundle gives each lesson folder a second CSP, connect-src 'self' (relay/bundle.mjs headersFor, DM3). The dev
  // server has no _headers, so the same header is added here: the lesson must still load and report to the shell under it.
  let cspAdded = 0;
  await context.route('**/' + SLUG + '/index.html*', async (route) => {
    const resp = await route.fetch();
    cspAdded++;
    await route.fulfill({ response: resp, headers: Object.assign({}, resp.headers(), { 'content-security-policy': "connect-src 'self'; form-action 'none'" }) });
  });
  await setup(page, relay);
  await expect(page.locator('#suTellen')).toBeChecked();
  await expect(page.locator('#suTellenHint')).toContainText('zonder klascode, teamnamen, school of tijdstip');
  await page.locator('#suGo').click();
  const code = await created(page);
  await expect.poll(() => relay.exportClass(code).cls.tellen).toBe(true);
  expect(await page.locator('#optResearch').count()).toBe(0);
  const [w] = await Promise.all([context.waitForEvent('page'), page.locator('#btnBoardWin').click()]);
  await w.waitForLoadState('domcontentloaded');
  const p = await context.newPage();
  const wire = []; // compliancetoets v3: what the pupil device sends over the socket
  p.on('websocket', (ws) => ws.on('framesent', (f) => { if (typeof f.payload === 'string') wire.push(f.payload); }));
  await p.goto(relay.url + '/live/speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  await page.locator('#btnStart').click();
  await expect(p.locator('#s-play')).toBeVisible({ timeout: 20000 });
  const lessonFrame = p.frameLocator('#lesson');
  await expect(lessonFrame.locator('body')).toBeVisible();
  expect(await p.locator('#lesson').getAttribute('src')).not.toContain('r=1');
  await p.waitForFunction(() => { try { return document.getElementById('lesson').contentWindow.E18P_BRIDGE != null; } catch (e) { return false; } }, null, { timeout: 15000 });
  expect(cspAdded, 'the lesson came with the extra CSP').toBeGreaterThan(0);
  await expect.poll(() => relay.exportClass(code).teams.length).toBe(1);
  // v3 6.2 "Hoe lang een team over een vraag doet, sturen we niet mee": the shell sends only the fields the relay keeps, and in a
  // wedstrijd no check scores or 1 to 5 ratings. A lesson event with seconds per question is cleaned before it leaves the device.
  await p.frames().find((f) => f.parentFrame() === p.mainFrame()).evaluate((slug) => {
    parent.postMessage({ e18p: 'events', batch: [
      { type: 'answer', product: 'escape18-' + slug, session: 'Sessie0001', data: { room: 'erin-eruit', q: 'vast', first: true, tries: 1, choice: 'b', sec: 4242 } },
      { type: 'pupil_feedback', product: 'escape18-' + slug, session: 'Sessie0001', data: { fun: 4, learned: 3, wish: 'wonen' } }
    ] }, location.origin);
  }, SLUG);
  await expect.poll(() => wire.some((x) => x.includes('"answer"')), { timeout: 15000 }).toBe(true);
  const sent = wire.filter((x) => x.includes('"events"')).join('\n');
  expect(sent).not.toContain('4242');
  expect(sent).not.toContain('"sec"');
  expect(sent).not.toContain('pupil_feedback');
  await expect.poll(() => (relay.exportClass(code).teams[0].ch || {})['erin-eruit/vast']).toBe('b');
  await p.waitForTimeout(1500);
  const foreign = seen.filter((u) => !u.startsWith(origin) && !/^(data|blob|about):/.test(u));
  expect(foreign, 'requests outside ' + origin).toEqual([]);
  expect(seen.filter((u) => /google/i.test(u))).toEqual([]);
});

test('live regions, the class goal as text, and reduced motion on the board and the pupil screen', async ({ page, context, relay }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await setup(page, relay);
  await page.locator('#suGo').click();
  const code = await created(page);
  const [w] = await Promise.all([context.waitForEvent('page'), page.locator('#btnBoardWin').click()]);
  await w.emulateMedia({ reducedMotion: 'reduce' });
  const p = await context.newPage();
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(relay.url + '/live/speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  await expect(p.locator('#wait-status')).toHaveAttribute('role', 'status');
  await page.locator('#btnStart').click();
  await expect(p.locator('#bar-timer')).toHaveAttribute('role', 'timer');
  await expect(w.locator('#board #bTime')).toHaveAttribute('role', 'timer');
  await expect(w.locator('#board #bGoalText')).toBeVisible();
  expect((await w.locator('#board #bGoalText').innerText()).trim().length).toBeGreaterThan(3);
  await p.bringToFront();
  await page.locator('#btnPause').click();
  await expect(p.locator('#o-pause [role="alertdialog"]')).toBeVisible();
  // The pupil tab is not the window in front here (Firefox then reports the focus as inactive): check where the focus went.
  await expect.poll(() => p.evaluate(() => document.activeElement && document.activeElement.id)).toBe('h-pause');
  await expect(w.locator('#board .b-pause[role="status"]')).toBeVisible();
  for (const [pg, label] of [[w, 'bord'], [p, 'leerling'], [page, 'docent']]) {
    const slow = await pg.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('*')) {
        const s = getComputedStyle(el);
        const anim = s.animationName !== 'none' ? Math.max(...s.animationDuration.split(',').map(parseFloat)) : 0;
        const tr = Math.max(...s.transitionDuration.split(',').map(parseFloat));
        if (anim > 0.02 || tr > 0.02) out.push((el.id || el.className || el.tagName) + ' ' + s.animationDuration + ' ' + s.transitionDuration);
      }
      return out.slice(0, 5);
    });
    expect(slow, label + ': motion with prefers-reduced-motion').toEqual([]);
  }
});

test.describe('axe on every live page (F5)', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected; the CSP itself is checked elsewhere

  test('teacher, board, board window, pupil and debrief: no serious or critical violations', async ({ page, context, relay }) => {
    test.setTimeout(150000);
    await page.goto(relay.url + '/live/docent/?wedstrijd=1');
    expect(await axe(page, 'docent kies een les')).toEqual([]);
    await page.locator(`input[name="mode-${SLUG}"][value="wedstrijd"]`).check();
    await page.locator(`[data-start="${SLUG}"]`).click();
    await expect(page.locator('#vSetup')).toBeVisible();
    expect(await axe(page, 'docent klaarzetten')).toEqual([]);
    await page.locator('input[name="suVorm"][value="race"]').check();
    await page.locator('#suGo').click();
    const code = await created(page);
    const p = await context.newPage();
    await p.goto(relay.url + '/live/speel/');
    expect(await axe(p, 'leerling meedoen')).toEqual([]);
    await p.goto(relay.url + '/live/speel/?klas=' + code);
    await expect(p.locator('#wait-team')).toBeVisible();
    expect(await axe(p, 'leerling wachten')).toEqual([]);
    const bots = [];
    for (let i = 1; i <= 5; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
    expect(await axe(page, 'docent wachtruimte')).toEqual([]);
    const [w] = await Promise.all([context.waitForEvent('page'), page.locator('#btnBoardWin').click()]);
    await w.waitForLoadState('domcontentloaded');
    await page.locator('#btnStart').click();
    const qs = R[0].questions;
    bots.forEach((b, i) => b.events([
      ev(L, code, b.team, 'answer', { room: R[0].id, q: qs[0], choice: 'c', first: i < 4, tries: i < 4 ? 1 : 2, right: true }),
      ev(L, code, b.team, 'room', { room: R[0].id })
    ]));
    await expect.poll(() => relay.exportClass(code).teams.filter((t) => t.roomsDone.length).length).toBe(5);
    await expect(w.locator('#board #bGoalText')).toBeVisible();
    expect(await axe(page, 'docent tijdens het spel')).toEqual([]);
    expect(await axe(w, 'bordvenster spel')).toEqual([]);
    // BO4: contrast 7:1 on the board during the game (AAA contrast rule of axe)
    expect(await axe(w, 'bordvenster contrast 7 op 1 (BO4)', { tags: ['wcag2aaa'] })).toEqual([]);
    await page.locator('#btnProjector').click();
    await expect(page.locator('#projector')).toBeVisible();
    expect(await axe(page, 'bord in het docenttabblad')).toEqual([]);
    await page.keyboard.press('Escape');
    await page.locator('#btnPause').click();
    await expect(p.locator('#o-pause')).toBeVisible();
    expect(await axe(p, 'leerling pauze')).toEqual([]);
    expect(await axe(w, 'bordvenster pauze')).toEqual([]);
    await page.locator('#btnPause').click();
    await page.locator('#btnEnd').click();
    await page.locator('#dlgEndYes').click();
    await expect(page.locator('#deb')).toBeVisible();
    await expect(page.locator('#debList > li').first()).toContainText('Bron: Wijzer in geldzaken');
    expect(await axe(page, 'docent nabespreking')).toEqual([]);
    await page.locator('#btnDebBoard').click();
    await expect(w.locator('#board .b-debrief .b-deb-list > li').first()).toBeVisible();
    await expect(w.locator('#board .b-deb-s').first()).toHaveText('Bron: Wijzer in geldzaken');
    expect(await axe(w, 'bordvenster nabespreking')).toEqual([]);
    bots.forEach((b) => b.close());
  });

  test('board route, network test and the privacy, ICT and accessibility pages: no serious or critical violations', async ({ page, relay }) => {
    await page.goto(relay.url + '/live/bordroute/?les=' + SLUG);
    await expect(page.locator('#btnStart')).toBeEnabled({ timeout: 20000 });
    expect(await axe(page, 'bordroute')).toEqual([]);
    await page.goto(relay.url + '/live/netwerktest/');
    await page.locator('#btnTest').click();
    await expect(page.locator('#nwVerdict')).toHaveAttribute('data-state', 'groen');
    expect(await axe(page, 'netwerktest')).toEqual([]);
    await page.goto(relay.url + '/live/');
    expect(await axe(page, 'startpagina')).toEqual([]);
    for (const doc of ['privacy', 'ict', 'toegankelijkheid']) {
      await page.goto(relay.url + '/live/docs/' + doc + '.html');
      await expect(page.locator('h1')).toBeVisible();
      expect(await axe(page, 'docs ' + doc)).toEqual([]);
      await page.emulateMedia({ colorScheme: 'dark' });
      expect(await axe(page, 'docs ' + doc + ' donker')).toEqual([]);
      await page.emulateMedia({ colorScheme: 'light' });
    }
    await expect(page.locator('main')).toContainText('De lessen zelf zijn nog niet op toegankelijkheid getoetst. Deze verklaring gaat over de laag eromheen.');
  });
});

// DO10 and v3 6.4: one A4 each. Rendered to a PDF in a temporary folder (never committed), pages counted.
test('the teacher guide and the A4 for school ICT print on one A4 page each', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'page.pdf exists only in Chromium');
  for (const rel of ['docs/wedstrijdmodus/docentuitleg.html', 'live/docs/ict.html']) {
    // The page as it is, with its style sheet inlined (no file:// or server needed; the test fixture blocks other origins).
    const css = fs.readFileSync(path.join(REPO, 'live', 'docs', 'doc.css'), 'utf8');
    const html = fs.readFileSync(path.join(REPO, rel), 'utf8').replace(/<link rel="stylesheet" href="[^"]*doc\.css">/, () => '<style>' + css + '</style>');
    expect(html).toContain('<style>' + css.slice(0, 40));
    await page.setContent(html, { waitUntil: 'load' });
    await page.emulateMedia({ media: 'print' });
    const file = path.join(os.tmpdir(), 'e18-a4-' + path.basename(rel, '.html') + '.pdf');
    await page.pdf({ path: file, format: 'A4', preferCSSPageSize: true, printBackground: true });
    const pdf = fs.readFileSync(file, 'latin1');
    const pages = (pdf.match(/\/Type\s*\/Page(?!s)/g) || []).length;
    test.info().annotations.push({ type: 'A4 ' + rel, description: pages + ' pagina' + (pages === 1 ? '' : "'s") });
    fs.rmSync(file, { force: true });
    expect(pages, rel + ' on one A4').toBe(1);
  }
});
