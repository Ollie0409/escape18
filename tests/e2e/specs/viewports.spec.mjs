// Devices and viewports: digibord, projector, Chromebook, phone, tablet, and 200 % browser zoom on a Chromebook (683 x 384 CSS px at
// device scale 2). Checks: no sideways scrolling, the main button reachable, the board shows code + QR + timer without scrolling.
// Screenshots go to E18_SHOTS (default ../../../e18test-report/screens).
import { test, expect, SITE, teacherStart, playLesson, lessonData, playOldEngine } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';

const SHOTS = process.env.E18_SHOTS || path.resolve(new URL('../../../../e18test-report/screens/', import.meta.url).pathname);
fs.mkdirSync(SHOTS, { recursive: true });
const VIEWPORTS = {
  digibord: { viewport: { width: 1920, height: 1080 } },
  projector: { viewport: { width: 1024, height: 768 } },
  chromebook: { viewport: { width: 1366, height: 768 } },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
  tablet: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  zoom200: { viewport: { width: 683, height: 384 }, deviceScaleFactor: 2 }
};
async function overflowX(page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth, over = document.documentElement.scrollWidth - W;
    const wide = over > 1 ? [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 1 && r.width > 0 && getComputedStyle(e).position !== 'fixed'; })
      .filter(e => !e.closest('.esc-tscroll,[role="region"]')).slice(0, 5).map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ')[0] + ' ' + Math.round(e.getBoundingClientRect().right)) : [];
    return { over, wide };
  });
}
const inView = loc => loc.evaluate(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; });

for (const [name, opts] of Object.entries(VIEWPORTS)) {
  test.describe(`viewport ${name}`, () => {
    test.use(opts);

    test(`Route 18 pupil screens: no sideways scroll, buttons reachable`, async ({ page, context, mock }) => {
      const t = await teacherStart(page, 'route-18');
      const p = await context.newPage();
      await p.goto(t.link);
      const L = await lessonData(p);
      const problems = [];
      const check = async label => { const o = await overflowX(p); if (o.over > 1) problems.push(`${label}: ${o.over}px wider (${o.wide.join(', ')})`); await p.screenshot({ path: `${SHOTS}/${name}-route18-${label}.png` }); };
      await check('start');
      await playLesson(p, L, { stopAt: 'intro' }); await check('intro');
      await p.locator('[data-act="go-q"]').click(); await check('question');
      await playLesson(p, L, { stopAt: 'lock' }); await check('lock');
      await playLesson(p, L, { stopAt: 'check-end' }); await check('endcheck');
      await playLesson(p, L, {}); await check('win');
      expect(problems).toEqual([]);
    });

    test(`teacher screen and board`, async ({ page, mock }) => {
      const t = await teacherStart(page, 'verzekerd');
      const o = await overflowX(page);
      await page.screenshot({ path: `${SHOTS}/${name}-teacher.png` });
      expect(o.over, o.wide.join(', ')).toBeLessThanOrEqual(1);
      await page.locator('#tproj').click();
      await page.screenshot({ path: `${SHOTS}/${name}-board.png` });
      const o2 = await overflowX(page);
      expect(o2.over, o2.wide.join(', ')).toBeLessThanOrEqual(1);
      if (name === 'digibord' || name === 'projector' || name === 'chromebook') {
        for (const sel of ['#pcode', '.p-qr svg', '#tclock']) expect(await inView(page.locator(sel)), `${sel} visible on the board without scrolling`).toBe(true);
      }
    });

    test(`eerste-maand start, room and teacher screen`, async ({ page, context }) => {
      await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = true; });
      await page.goto(SITE() + 'eerste-maand/');
      const o = await overflowX(page); await page.screenshot({ path: `${SHOTS}/${name}-eerstemaand-hub.png` });
      await page.click('[data-action="start:ESC-MAAND:basis"]');
      await playOldEngine(page, { stopAt: /^esc-pick:datum:/ });
      const o2 = await overflowX(page); await page.screenshot({ path: `${SHOTS}/${name}-eerstemaand-room.png` });
      const tp = await context.newPage(); // the first tab resumes its running escape
      await tp.goto(SITE() + 'eerste-maand/#docent');
      await tp.click('[data-action="t-share:ja"]');
      const o3 = await overflowX(tp); await tp.screenshot({ path: `${SHOTS}/${name}-eerstemaand-teacher.png` });
      await tp.click('[data-action="view:proj"]');
      const o4 = await overflowX(tp); await tp.screenshot({ path: `${SHOTS}/${name}-eerstemaand-board.png` });
      expect([o.over, o2.over, o3.over, o4.over].every(x => x <= 1), JSON.stringify([o, o2, o3, o4])).toBe(true);
    });

    test(`site pages: home, docenten, lessen, klasrapport`, async ({ page }) => {
      const bad = [];
      for (const u of ['', 'docenten/', 'lessen.html', 'docenten/klasrapport.html', 'privacy.html', 'pilot.html', 'toegankelijkheid.html', 'ict-en-privacy.html', 'voorwaarden.html', 'ict-test.html', 'jongerenwerk.html', 'docenten/begeleidersblad-jongerenwerk.html']) {
        await page.goto(SITE() + u);
        const o = await overflowX(page);
        if (o.over > 1) bad.push(`${u || 'home'}: ${o.over}px (${o.wide.join(', ')})`);
        await page.screenshot({ path: `${SHOTS}/${name}-site-${(u || 'home').replace(/[\/.]/g, '_')}.png` });
      }
      expect(bad).toEqual([]);
    });
  });
}
