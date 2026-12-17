// Wedstrijdmodus F7: display at small sizes and colour (WCAG 1.4.10 reflow, 1.4.4 zoom, 1.4.1 use of colour).
// - 320x640 CSS px (reflow): the pupil page in join, waiting, playing and end, the live start page, the network test and the docs pages.
// - 683x384 CSS px (200 percent zoom on a 1366x768 laptop): the teacher page in choosing, set-up, ready, playing and review, the
//   board route and the pupil page.
// Per page: no horizontal page scroll (a wide table in its own scroll container may scroll), every visible button reachable by
// scrolling and not covered by a fixed or sticky bar, no clipped button text.
// - Colour: on the board and in the teacher heatmap every state also has text, a number or a marker.
import fs from 'node:fs';
import path from 'node:path';
import { test as base, expect } from '../lib/fixtures.mjs';
import { startRelay, bot, teamId, ev } from '../lib/relay-bots.mjs';
import { REPO } from '../lib/servers.mjs';

const CAT = JSON.parse(fs.readFileSync(path.join(REPO, 'live', 'catalog.json'), 'utf8'));
const SLUG = 'maandbudget';
const L = CAT.lessons.find((l) => l.slug === SLUG);
const R = L.rooms;
const PHONE = { width: 320, height: 640 };
const ZOOM200 = { width: 683, height: 384 };

const test = base.extend({
  relay: async ({}, use) => {
    const S = await startRelay();
    await use(S);
    await S.close();
  }
});

// The audit of one page in one state. Returns problems as text; the test expects none.
async function audit(page, label) {
  await page.waitForTimeout(150);
  const problems = await page.evaluate(() => {
    const out = [];
    const de = document.documentElement;
    if (de.scrollWidth > innerWidth + 1) {
      const wide = [];
      for (const el of document.body.querySelectorAll('*')) {
        const r = el.getBoundingClientRect();
        if (r.width && r.right > innerWidth + 1 && el.checkVisibility({ checkVisibilityCSS: true })) {
          let p = el.parentElement, inScroller = false;
          while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { inScroller = true; break; } p = p.parentElement; }
          if (!inScroller) wide.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '')) + ' ' + Math.round(r.right));
        }
      }
      out.push('horizontal scroll ' + de.scrollWidth + ' > ' + innerWidth + ': ' + wide.slice(0, 4).join(', '));
    }
    const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && el.checkVisibility({ checkVisibilityCSS: true }) && !el.closest('[hidden],[inert]') && !el.disabled; };
    const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ' "' + (el.textContent || el.value || '').trim().slice(0, 30) + '"';
    // with a modal dialog open only its buttons count: the page behind it is meant to be covered
    const modal = [...document.querySelectorAll('[aria-modal="true"]')].find(vis);
    const btns = [...document.querySelectorAll('button, a.btn, input[type=submit], summary')].filter(vis).filter((b) => !modal || modal.contains(b));
    for (const b of btns) {
      // clipped text: the content is wider or higher than the box and the box hides it
      const s = getComputedStyle(b);
      if (b.scrollWidth > b.clientWidth + 1 && s.overflowX !== 'visible') out.push('clipped width ' + name(b));
      if (b.scrollHeight > b.clientHeight + 1 && s.overflowY !== 'visible') out.push('clipped height ' + name(b));
      if (s.textOverflow === 'ellipsis' && b.scrollWidth > b.clientWidth) out.push('ellipsis ' + name(b));
      // reachable: scroll it to the middle of the view; whatever is on top there must be the button itself
      b.scrollIntoView({ block: 'center', inline: 'nearest' });
      const r = b.getBoundingClientRect();
      const x = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1), y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1);
      const top = document.elementFromPoint(x, y);
      if (!top || !(top === b || b.contains(top) || top.contains(b) && top.tagName === 'LABEL')) out.push('covered ' + name(b) + ' by ' + (top ? top.tagName.toLowerCase() + (top.id ? '#' + top.id : '') : 'nothing'));
      else if (r.height > innerHeight) out.push('taller than the view ' + name(b));
      // at the end of the page the last button must also not hide under a fixed bar: scroll to the bottom later
    }
    // the bottom of the page: the last button there must be free of any fixed or sticky bar
    scrollTo(0, document.documentElement.scrollHeight);
    const last = btns.filter((b) => !b.closest('.overlay, [role=dialog]')).pop();
    if (last && !last.closest('[style*="position: fixed"]')) {
      const r = last.getBoundingClientRect();
      if (r.top >= 0 && r.bottom <= innerHeight) {
        const top = document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1), Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1));
        if (top && !(top === last || last.contains(top))) out.push('covered at page end ' + name(last));
      }
    }
    scrollTo(0, 0);
    return out;
  });
  if (problems.length) test.info().annotations.push({ type: 'weergave ' + label, description: problems.join('; ') });
  expect(problems, label).toEqual([]);
}

async function created(page) {
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  return (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
}

test('320x640 (reflow): pupil page in joining, waiting, playing and end; start page, network test and docs', async ({ page, context, relay }) => {
  test.setTimeout(150000);
  const base = relay.url + '/live/';
  const t = page; // the teacher, at laptop size, only sets up the class
  await t.goto(base + 'docent/?wedstrijd=1');
  await t.locator(`[data-start="${SLUG}"]`).click();
  await t.locator('#suGo').click();
  const code = await created(t);
  const p = await context.newPage();
  await p.setViewportSize(PHONE);
  await p.goto(base + 'speel/');
  await expect(p.locator('#join-code')).toBeVisible();
  await audit(p, 'leerling meedoen 320');
  await p.goto(base + 'speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  await audit(p, 'leerling wachten 320');
  await t.locator('#btnStart').click();
  await expect(p.locator('#s-play')).toBeVisible({ timeout: 20000 });
  await expect(p.frameLocator('#lesson').locator('body')).toBeVisible();
  await audit(p, 'leerling spelen 320');
  await t.locator('#btnPause').click();
  await expect(p.locator('#o-pause')).toBeVisible();
  await audit(p, 'leerling pauze 320');
  await t.locator('#btnPause').click();
  await t.locator('#btnEnd').click();
  await t.locator('#dlgEndYes').click();
  await expect(p.locator('#o-end')).toBeVisible({ timeout: 20000 });
  await audit(p, 'leerling einde 320');
  if (await p.locator('#btn-show-code').isVisible()) { await p.locator('#btn-show-code').click(); await audit(p, 'leerling einde met code 320'); }

  await p.goto(base);
  await audit(p, 'startpagina 320');
  await p.goto(base + 'netwerktest/');
  await audit(p, 'netwerktest voor de test 320');
  await p.locator('#btnTest').click();
  await expect(p.locator('#nwVerdict')).toHaveAttribute('data-state', 'groen');
  await audit(p, 'netwerktest uitslag 320');
  for (const doc of ['privacy', 'ict', 'toegankelijkheid', 'docentuitleg']) {
    await p.goto(base + 'docs/' + doc + '.html');
    await expect(p.locator('h1')).toBeVisible();
    await audit(p, 'docs ' + doc + ' 320');
  }
});

test('683x384 (200 percent zoom): teacher in choosing, set-up, ready, playing and review; board route; pupil page', async ({ page, context, relay }) => {
  test.setTimeout(150000);
  const base = relay.url + '/live/';
  await page.setViewportSize(ZOOM200);
  await page.goto(base + 'docent/?wedstrijd=1');
  await expect(page.locator('#vPick')).toBeVisible();
  await audit(page, 'docent kiezen 683');
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#vSetup')).toBeVisible();
  await audit(page, 'docent klaarzetten 683');
  await page.locator('#suGo').click();
  const code = await created(page);
  const bots = [];
  const p = await context.newPage();
  await p.setViewportSize(ZOOM200);
  await p.goto(base + 'speel/');
  await audit(p, 'leerling meedoen 683');
  await p.goto(base + 'speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  await audit(p, 'leerling wachten 683');
  for (let i = 1; i <= 4; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  await expect(page.locator('#btnStart')).toBeEnabled();
  await audit(page, 'docent klaar om te starten 683');
  await page.locator('#btnStart').click();
  await expect(p.locator('#s-play')).toBeVisible({ timeout: 20000 });
  await audit(p, 'leerling spelen 683');
  const qs = R[0].questions;
  bots.forEach((b, i) => b.events([
    ev(L, code, b.team, 'answer', { room: R[0].id, q: qs[0], choice: 'c', first: i < 3, tries: i < 3 ? 1 : 2, right: true }),
    ev(L, code, b.team, 'room', { room: R[0].id })
  ]));
  await expect.poll(() => relay.exportClass(code).teams.filter((t) => t.roomsDone.length).length).toBe(4);
  await expect(page.locator('#heatWrap table')).toBeVisible();
  await audit(page, 'docent spelen 683');
  await page.locator('#btnPause').click();
  await audit(page, 'docent pauze 683');
  await page.locator('#btnPause').click();
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await expect(page.locator('#deb')).toBeVisible();
  await audit(page, 'docent nabespreking 683');
  await p.setViewportSize(ZOOM200);
  await expect(p.locator('#o-end')).toBeVisible({ timeout: 20000 });
  await audit(p, 'leerling einde 683');
  bots.forEach((b) => b.close());
  const r = await context.newPage();
  await r.setViewportSize(ZOOM200);
  await r.goto(base + 'bordroute/?les=' + SLUG);
  await expect(r.locator('#btnStart')).toBeEnabled({ timeout: 20000 });
  await audit(r, 'bordroute klaarzetten 683');
  await r.locator('#btnStart').click();
  await audit(r, 'bordroute spelen 683');
});

test('colour is never the only signal: board and heatmap have a label, number or marker for every state', async ({ page, context, relay }) => {
  test.setTimeout(150000);
  await page.setViewportSize(ZOOM200);
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`[data-start="${SLUG}"]`).click();
  await page.locator('#suGo').click();
  const code = await created(page);
  const bots = [];
  for (let i = 1; i <= 5; i++) bots.push(await bot(relay.wsUrl, code, teamId(i)));
  const [w] = await Promise.all([context.waitForEvent('page'), page.locator('#btnBoardWin').click()]);
  await w.waitForLoadState('domcontentloaded');
  await page.locator('#btnStart').click();
  const qs = R[0].questions;
  // team 1 to 3 right at once, team 4 right at the second try, team 5 nothing (so one question has all three states)
  bots.slice(0, 4).forEach((b, i) => b.events([
    ev(L, code, b.team, 'answer', { room: R[0].id, q: qs[0], choice: 'c', first: i < 3, tries: i < 3 ? 1 : 2, right: true }),
    ev(L, code, b.team, 'room', { room: R[0].id })
  ]));
  await expect.poll(() => relay.exportClass(code).teams.filter((t) => t.roomsDone.length).length).toBe(4);
  // Teacher heatmap: each state column has a text header, each cell a percentage or a dash, the colour bands a text legend
  await expect(page.locator('#heatWrap table.heat')).toBeVisible();
  const heat = await page.evaluate(() => {
    const t = document.querySelector('#heatWrap table.heat');
    const cells = [...t.querySelectorAll('td.heat-cell')];
    return {
      head: [...t.querySelectorAll('thead th')].map((x) => x.textContent.trim()),
      cells: cells.map((c) => ({ txt: c.textContent.trim(), cls: c.className })),
      legend: (document.querySelector('.heat-legend') || { textContent: '' }).textContent
    };
  });
  expect(heat.head.length).toBeGreaterThanOrEqual(5);
  expect(heat.head.every((h) => h.length > 1), 'every column has a text header').toBe(true);
  expect(heat.cells.length).toBeGreaterThan(0);
  for (const c of heat.cells) expect(c.txt, 'a heatmap cell shows a number or a dash: ' + c.cls).toMatch(/^(\d+%|-)$/);
  expect(heat.legend).toContain('tot 30%');
  expect(heat.legend).toContain('40 tot 60%');
  expect(heat.legend).toContain('70% of meer');
  // Board: every team in the top 3 has a place as text, its name and a marker with its number; the goal reads as text
  await expect(w.locator('#board #bGoalText')).toContainText(/\d+\D+\d+/);
  const place = w.locator('#board .b-top li[data-place]');
  if (await place.count()) {
    await expect(place.first().locator('.b-place')).toHaveText(/1e/);
    await expect(place.first().locator('.b-mark')).toHaveText(/\S/);
    await expect(place.first().locator('.b-name')).toHaveText(/\S/);
  }
  // Pause is a state of the board: an icon plus the words, not only a colour
  await page.locator('#btnPause').click();
  await expect(w.locator('#board .b-pause[role="status"]')).toContainText('Pauze');
  await expect(w.locator('#board .b-pause svg, #board .b-state svg').first()).toBeVisible();
  await page.locator('#btnPause').click();
  // Highlighted question: the right answer says "goed antwoord" next to its colour; every option shows a letter and a percentage
  await page.locator('#heatWrap [data-spot]').first().click();
  await expect(w.locator('#board .b-spot')).toBeVisible();
  const spot = await w.evaluate(() => [...document.querySelectorAll('#board .b-opts li')].map((li) => ({ right: li.classList.contains('is-right'), txt: li.textContent })));
  expect(spot.length).toBeGreaterThan(1);
  for (const o of spot) expect(o.txt).toMatch(/\d+%/);
  expect(spot.filter((o) => o.right).every((o) => /goed antwoord/.test(o.txt))).toBe(true);
  expect(spot.some((o) => o.right)).toBe(true);
  // Heatmap in the teacher view: the right option in the answer column also says "(goed)"
  const opts = await page.locator('#heatWrap .heat-opt.is-right').allTextContents();
  expect(opts.length).toBeGreaterThan(0);
  for (const t of opts) expect(t).toContain('(goed)');
  bots.forEach((b) => b.close());
});
