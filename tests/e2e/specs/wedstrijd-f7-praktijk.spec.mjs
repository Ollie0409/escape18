// Final review (17 December 2026), situations from a real classroom against the real dev relay:
// - the debrief stays on the teacher screen when the connection comes back after the wipe (the relay then says no-class);
// - a class that is too old for a whole lesson does not start, with a clear text;
// - the relay asks for the test key: the teacher stays on the set-up screen with the key field, also after 26 February;
// - a slow fullscreen exit does not close the board that was opened again;
// - a refusal of one frame (rate) is not a lost class on the pupil screen.
import { test, expect } from '../lib/fixtures.mjs';
import { startRelay, bot, teamId, ev } from '../lib/relay-bots.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'maandbudget';
const L = JSON.parse(fs.readFileSync(path.join(REPO, 'live', 'catalog.json'), 'utf8')).lessons.find((l) => l.slug === SLUG);
async function withRelay(opts, fn) { const S = await startRelay(opts); try { await fn(S); } finally { await S.close(); } }
async function create(page, relay) {
  await page.goto(relay.url + '/live/docent/?wedstrijd=1');
  await page.locator(`[data-start="${SLUG}"]`).click();
  await page.locator('#suGo').click();
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  return (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
}

test('the debrief stays when the teacher comes back online after the wipe', async ({ page, context }) => {
  await withRelay({ endedTtlMs: 2500 }, async (relay) => {
    const code = await create(page, relay);
    const bots = await Promise.all([1, 2, 3].map((i) => bot(relay.wsUrl, code, teamId(i))));
    await expect(page.locator('#lobbyCount')).toHaveText('3 teams');
    await page.locator('#btnStart').click();
    await expect(page.locator('#btnPause')).toBeVisible();
    bots.forEach((b, i) => b.events([ev(L, code, b.team, 'answer', { room: L.rooms[0].id, q: L.rooms[0].questions[0], first: i === 0, tries: i ? 2 : 1, right: true, choice: 'b' })]));
    await page.waitForTimeout(500);
    await page.locator('#btnEnd').click();
    await page.locator('#dlgEndYes').click();
    await expect(page.locator('#endNote')).toBeVisible();
    await context.setOffline(true);
    await expect.poll(() => relay.classes.has(code), { timeout: 10000 }).toBe(false);
    await context.setOffline(false);
    await expect(page.locator('#netBadge')).toBeHidden({ timeout: 25000 }); // the page heard that the class is gone
    await expect(page.locator('#vResults')).toBeVisible();
    await expect(page.locator('#btnDebBoard')).toBeVisible();
    bots.forEach((b) => b.close());
  });
});

test('a class made 11 hours and 40 minutes ago does not start; a fresh one does', async ({ page }) => {
  let shift = 0;
  await withRelay({ now: () => Date.now() + shift }, async (relay) => {
    await create(page, relay);
    await expect(page.locator('#oldNote')).toBeHidden();
    shift = (11 * 60 + 40) * 60000;
    await page.reload(); // the teacher comes back the next morning
    const back = page.locator('#btnBack');
    if (await back.isVisible().catch(() => false)) await back.click();
    await expect(page.locator('#btnStart')).toBeVisible();
    await expect(page.locator('#oldNote')).toBeVisible({ timeout: 15000 });
    await page.locator('#btnStart').click();
    await expect(page.locator('#btnStart')).toBeVisible();
    await expect(page.locator('#oldNote')).toBeFocused();
  });
});

test('a wrong test key keeps the teacher on the set-up screen; after 26 February the field comes when the relay asks for it', async ({ page }) => {
  await withRelay({ pilot: { PROEF_SLEUTEL: 'een-lange-proefsleutel', OPEN_VANAF: '2027-02-26', OPENBAAR: 'uit' } }, async (relay) => {
    await page.clock.setSystemTime(new Date('2027-03-10T10:00:00+01:00'));
    await page.goto(relay.url + '/live/docent/?wedstrijd=1');
    await page.locator(`[data-start="${SLUG}"]`).click();
    await expect(page.locator('#suProefWrap')).toBeHidden();
    await page.locator('#suGo').click();
    await expect(page.locator('#suErr')).toContainText('De testsleutel ontbreekt of klopt niet');
    await expect(page.locator('#suProef')).toBeFocused();
    await page.locator('#suProef').fill('een-lange-proefsleutel');
    await page.locator('#suGo').click();
    await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  });
});

test('a rate error on the pupil screen changes nothing: waiting stays waiting, playing stays online', async ({ page, context }) => {
  await withRelay({}, async (relay) => {
    const code = await create(page, relay);
    const p = await context.newPage();
    await p.addInitScript(() => { // the test can hand the page a frame as if the relay sent it
      const Real = window.WebSocket;
      window.WebSocket = class extends Real { constructor(...a) { super(...a); window.__ws = this; } };
    });
    await p.goto(relay.url + '/live/speel/?klas=' + code);
    await expect(p.locator('#wait-team')).toBeVisible();
    const rate = () => p.evaluate(() => window.__ws.onmessage({ data: JSON.stringify({ t: 'error', code: 'rate' }) }));
    await rate();
    await expect(p.locator('#wait-team')).toBeVisible();
    await expect(p.locator('#s-error')).toBeHidden();
    await page.locator('#btnStart').click();
    await expect(p.locator('#bar')).toBeVisible();
    await rate();
    await expect(p.locator('#bar-conn')).toHaveText(/online/);
  });
});

test('the board stays open when a slow exit from fullscreen lands after it was opened again', async ({ page }) => {
  await page.addInitScript(() => { // a browser that needs 300 ms to enter or leave fullscreen
    let el = null;
    const later = (v) => new Promise((ok) => setTimeout(() => { el = v; document.dispatchEvent(new Event('fullscreenchange')); ok(); }, 300));
    Object.defineProperty(document, 'fullscreenElement', { get: () => el });
    Element.prototype.requestFullscreen = function () { return later(this); };
    document.exitFullscreen = () => later(null);
    window.__esc = () => later(null); // the browser leaves fullscreen by itself (Escape in Firefox)
  });
  await withRelay({}, async (relay) => {
    await create(page, relay);
    const open = () => page.locator('#btnProjector').click(), close = () => page.locator('#pjClose').click();
    const full = () => page.evaluate(() => !!document.fullscreenElement);
    await open(); await expect.poll(full).toBe(true);
    await close(); await open(); // the exit of the first close is still on its way
    await page.waitForTimeout(800);
    await expect(page.locator('#projector')).toBeVisible();
    await close(); await page.waitForTimeout(800);
    await open(); await close(); // closed before fullscreen started: the page does not stay in fullscreen
    await page.waitForTimeout(900);
    expect(await full()).toBe(false);
    await open(); await expect.poll(full).toBe(true);
    await page.evaluate(() => window.__esc());
    await expect(page.locator('#projector')).toBeHidden(); // one Escape still closes the board
  });
});
