// Wedstrijdmodus F4 "Zonder telefoon" (PLAN v3 IF1, IF2, DO2, VE8, LE4) against the real dev relay (relay/dev-server.mjs, class
// objects hibernating between all events). Checks:
// - DO2 network test page: green with everything on, orange when WebSockets are blocked, red when the relay is gone; no storage.
// - IF2 board route ("Alleen het bord"): from the set-up screen, the real lesson in the board page, offline after loading,
//   the shell controls with the keyboard only, class goal, pause, time up and 30 s, per question right at the first try or not,
//   the debrief; nothing stored.
// - IF1 laptop route: 1366x768, 1280x800 and a phone (390x844): no sideways scrolling, lesson and bar in view, joining with
//   the keyboard, a managed Chromebook in guest mode (localStorage blocked, sessionStorage only).
// - VE8 short link and deploy bundle: the join link is <origin>/k/<code> (QR too) and leads to the pupil page; the bundle of
//   relay/bundle.mjs served as the Worker would (one origin): every request of a lesson goes to that one origin.
// - LE4: after the end nothing of the class stays on the pupil device.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { test as base, expect, playLesson, decodeQr } from '../lib/fixtures.mjs';
import { startRelay, P } from '../lib/relay-bots.mjs';

const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const CAT = JSON.parse(fs.readFileSync(path.join(REPO, 'live', 'catalog.json'), 'utf8'));
const SLUG = 'maandbudget'; // a lesson with the wedstrijd flag (live/sim)
const L = CAT.lessons.find((l) => l.slug === SLUG);
const R = L.rooms;
const NQ = R.reduce((n, r) => n + r.questions.length, 0);

const test = base.extend({
  relay: async ({}, use) => {
    const S = await startRelay();
    let closed = false;
    const close = S.close;
    S.close = async () => { if (!closed) { closed = true; await close(); } };
    await use(S);
    await S.close();
  }
});

async function teacherWedstrijd(page, base) {
  await page.goto(base + '/live/docent/?wedstrijd=1');
  await page.locator(`[data-start="${SLUG}"]`).click();
  await expect(page.locator('#vSetup')).toBeVisible();
}
async function startClass(page, base) {
  await teacherWedstrijd(page, base);
  await page.locator('#suGo').click();
  await expect(page.locator('#classCode')).toHaveText(/[A-HJKMNP-Z2-9]{7}/);
  return (await page.locator('#classCode span[aria-hidden]').textContent()).trim();
}
async function noSideScroll(page, label) {
  const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(m.sw, label + ': no sideways scrolling').toBeLessThanOrEqual(m.cw + 1);
}
async function storedKeys(page) {
  return page.evaluate(() => {
    const out = [];
    for (const s of ['sessionStorage', 'localStorage']) { try { const st = window[s]; for (let i = 0; i < st.length; i++) out.push(s + ':' + st.key(i)); } catch (e) { /* blocked */ } }
    return out;
  });
}
// Lesson events from inside the lesson frame, as the lesson bridge (root config.js) sends them.
async function frameEvents(frame, list) {
  const batch = list.map(([type, data], i) => ({ type, product: 'escape18-' + SLUG, version: 'test', class: 'ABCDE', session: 'Sess000001', eid: 'e' + Date.now() + i, data }));
  await frame.evaluate((b) => parent.postMessage({ e18p: 'events', batch: b }, location.origin), batch);
}
async function boardFrame(page) {
  await expect(page.locator('#btnStart')).toBeEnabled({ timeout: 20000 });
  const f = page.frames().find((x) => x.url().includes('/' + SLUG + '/index.html'));
  expect(f, 'lesson frame').toBeTruthy();
  return f;
}

// ---------- DO2 ----------
test('network test (DO2): green with everything on, orange with WebSockets blocked, red without the relay; the ICT box names the domain and port 443; nothing stored', async ({ page, relay }) => {
  await page.goto(relay.url + '/live/netwerktest/');
  const host = new URL(relay.url).hostname;
  await expect(page.locator('#nwDomain')).toContainText(host + '  (poort 443, HTTPS en WebSocket)');
  await page.locator('#btnTest').click();
  await expect(page.locator('#nwVerdict')).toHaveAttribute('data-state', 'groen');
  await expect(page.locator('#nwVerdict')).toContainText('Groen: alles werkt.');
  await expect(page.locator('#nwRows tr[data-ok="ja"]')).toHaveCount(4);
  // A proxy that blocks WebSockets: orange, "werkt via de reserveverbinding"
  relay.setSockets(false);
  await page.locator('#btnTest').click();
  await expect(page.locator('#nwVerdict')).toHaveAttribute('data-state', 'oranje');
  await expect(page.locator('#nwVerdict')).toContainText('werkt via de reserveverbinding');
  await expect(page.locator('#nwRows tr[data-part="ws"]')).toHaveAttribute('data-ok', 'nee');
  await expect(page.locator('#nwRows tr[data-part="ws"]')).toContainText('De snelle verbinding is geblokkeerd.');
  await expect(page.locator('#nwIct')).toHaveClass(/nw-focus/);
  // The relay answers no requests at all (blocked domain): red
  relay.setFallback(false);
  await page.locator('#btnTest').click();
  await expect(page.locator('#nwVerdict')).toHaveAttribute('data-state', 'rood', { timeout: 15000 });
  await expect(page.locator('#nwVerdict')).toContainText('Vraag ICT om het domein hieronder toe te staan.');
  relay.setSockets(true); relay.setFallback(true);
  await page.locator('#btnTest').click();
  await expect(page.locator('#nwVerdict')).toHaveAttribute('data-state', 'groen');
  // Relay and site gone: red, the site part fails too
  await relay.close();
  await page.locator('#btnTest').click();
  await expect(page.locator('#nwVerdict')).toHaveAttribute('data-state', 'rood', { timeout: 15000 });
  await expect(page.locator('#nwRows tr[data-part="site"]')).toHaveAttribute('data-ok', 'nee');
  expect(await storedKeys(page)).toEqual([]);
});

// ---------- IF2 ----------
test('board route (IF2): from the set-up, the real lesson on the board, offline after loading, the whole lesson, class goal and debrief, nothing stored', async ({ page, context, relay }) => {
  const requests = [];
  await teacherWedstrijd(page, relay.url);
  await page.locator('input[name="suRoute"][value="bord"]').check();
  await expect(page.locator('#suGo')).toHaveText('Naar het bord');
  await expect(page.locator('input[name="suMirror"]').first()).toBeHidden(); // no relay choices for the board route
  await expect(page.locator('#suProefWrap')).toBeHidden();
  await page.locator('#suGo').click();
  await expect(page).toHaveURL(/\/live\/bordroute\/\?les=maandbudget&minuten=25$/);
  await expect(page.locator('#hSetup')).toHaveText('Alleen het bord');
  await expect(page.locator('#brSetup')).toContainText('Werkt zonder leerlingapparaten. Het bord heeft bij de start internet nodig.');
  const frame = await boardFrame(page);
  const LD = await frame.evaluate(() => window.E18_LESSON);
  // From here on there is no network at all (also no relay): the board route must not need it
  await context.setOffline(true);
  page.on('request', (r) => { if (!r.url().startsWith('data:') && !r.url().startsWith('about:')) requests.push(r.url()); });
  await page.locator('#btnStart').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#brSetup')).toBeHidden();
  await expect(page.locator('#brGoalText')).toHaveText('Klasdoel: 0 van 2 kamers'); // one class: round(1 x 4 rooms x 0.6)
  await expect(page.locator('#brTime')).toHaveText('Nog 25 min');
  // The class plays the real lesson; every question wrong once first (the teacher clicks what the class chooses)
  await playLesson(frame, LD, { wrongFirst: true });
  await expect(page.locator('#hEnd')).toBeVisible({ timeout: 10000 }); // the lesson's end event closes the round
  await expect(page.locator('#brResult')).toHaveText('Samen hebben jullie ' + R.length + ' kamers geopend.');
  await expect(page.locator('#brGoalEnd')).toHaveText('Het klasdoel is gehaald.');
  await expect(page.locator('#brRows tr')).toHaveCount(NQ);
  await expect(page.locator('#brRows tr[data-state="nee"]')).toHaveCount(NQ); // IF2: per question right at the first try or not
  await expect(page.locator('#hDeb')).toHaveText('Om nog even te bespreken');
  await expect(page.locator('#brDeb > li')).toHaveCount(3);
  await expect(page.locator('#brDeb > li b').first()).not.toBeEmpty(); // a concept from the lesson file
  const st = await page.evaluate(() => window.E18P_Bordroute.state());
  expect(st.team.roomsDone.sort()).toEqual(R.map((r) => r.id).sort());
  expect(Object.keys(st.team.qs).length).toBe(NQ);
  expect(Object.values(st.team.qs).every((v) => v === 1)).toBe(true); // 15 points each: right at the second try
  expect(requests.filter((u) => !u.includes('/' + SLUG + '/') || !u.startsWith(relay.url)), 'no request to anything but the loaded lesson').toEqual([]);
  expect((await storedKeys(page)).filter((k) => /:(e18p\.|e18-|e18q$)/.test(k)), 'nothing of the lesson stays in the browser').toEqual([]);
  await context.setOffline(false);
});

test('board route (IF2): keyboard only for pause, 5 minutes more, hide the time, time up, 30 s and the end; counts per question; refuses Route 18 and a lesson without the flag', async ({ page, relay }) => {
  await page.clock.install();
  await page.goto(relay.url + '/live/bordroute/?les=' + SLUG + '&minuten=15');
  const frame = await boardFrame(page);
  await expect(page.locator('#minVal')).toHaveText('15 min');
  await page.locator('#minUp').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#minVal')).toHaveText('20 min');
  await page.locator('#btnStart').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#brTime')).toHaveText('Nog 20 min');
  // Room 1: first question right at once, second after a hint, room done
  await frameEvents(frame, [['start', {}], ['answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1, right: true }],
    ['answer', { room: R[0].id, q: R[0].questions[1], first: true, tries: 1, hint: true, right: true }], ['room', { room: R[0].id }]]);
  await expect(page.locator('#brGoalText')).toHaveText('Klasdoel: 1 van 2 kamers');
  // Pause with the keyboard: the lesson is inert, focus in the pause box, the time stands still
  await page.locator('#btnPause').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#brPause')).toBeVisible();
  await expect(page.locator('#btnResume')).toBeFocused();
  expect(await page.locator('#brPlay').evaluate((e) => e.inert)).toBe(true);
  await page.clock.fastForward('10:00');
  await page.keyboard.press('Enter');
  await expect(page.locator('#brPause')).toBeHidden();
  await expect(page.locator('#btnPause')).toBeFocused();
  await expect(page.locator('#brTime')).toHaveText('Nog 20 min');
  // Hide the time (T-eisen) and show it again
  await page.locator('#btnHideTime').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#brTime')).toBeHidden();
  await expect(page.locator('#btnHideTime')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Enter');
  await expect(page.locator('#brTime')).toBeVisible();
  // Time up: "Maak de vraag af", then 5 minutes more cancels the end; at 0 again the end view comes 30 s later
  await page.clock.fastForward('20:01');
  await expect(page.locator('#brTimeUp')).toBeVisible();
  await page.locator('#btnMore').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#brTimeUp')).toBeHidden();
  await expect(page.locator('#brTime')).toHaveText('Nog 5 min');
  await page.clock.fastForward('05:01');
  await expect(page.locator('#brTimeUp')).toBeVisible();
  await page.clock.fastForward('00:31');
  await expect(page.locator('#hEnd')).toHaveText('Tijd is om');
  await expect(page.locator('#hEnd')).toBeFocused();
  await expect(page.locator('#brResult')).toHaveText('Samen hebben jullie 1 kamer geopend.');
  await expect(page.locator('#brGoalEnd')).toHaveText('Het klasdoel was 2 kamers.');
  await expect(page.locator(`#brRows tr[data-q="${R[0].id}/${R[0].questions[0]}"]`)).toHaveAttribute('data-state', 'ja');
  await expect(page.locator(`#brRows tr[data-q="${R[0].id}/${R[0].questions[1]}"]`)).toHaveAttribute('data-state', 'nee');
  await expect(page.locator('#brRows tr[data-state="open"]')).toHaveCount(NQ - 2);
  await expect(page.locator('#brDeb > li')).toHaveCount(3); // one concept, the rest from the lesson's own debrief questions
  // Back to the lesson and end by hand
  await page.locator('#btnBack').click();
  await expect(page.locator('#brPlay')).toBeVisible();
  await page.locator('#btnEnd').click();
  await expect(page.locator('#brEnd')).toBeVisible();
  // Never Route 18 or Verzekerd, never a lesson without the wedstrijd flag
  for (const [slug, text] of [['route-18', 'bestaat niet in de live-modus'], ['verzekerd', 'bestaat niet in de live-modus'], ['op-kamers', 'kan nog niet met alleen het bord'], ['', 'geen les gekozen']]) {
    await page.goto(relay.url + '/live/bordroute/?les=' + slug);
    await expect(page.locator('#brErr')).toContainText(text);
    await expect(page.locator('#btnStart')).toBeDisabled();
    expect(await page.locator('#lesson').getAttribute('src')).toBeNull();
  }
});

// ---------- IF1 ----------
for (const vp of [{ width: 1366, height: 768, name: 'Chromebook 1366x768' }, { width: 1280, height: 800, name: 'laptop 1280x800' }]) {
  test(`laptop route (IF1) at ${vp.name}: set-up, short link and QR, pupil joins with the keyboard, plays in view; the board route fits`, async ({ page, context, relay }) => {
    await page.setViewportSize(vp);
    const code = await startClass(page, relay.url);
    await noSideScroll(page, 'teacher lobby');
    // VE8: the join link is the short link on this origin, the QR holds the same address
    const link = relay.url + '/k/' + code;
    await expect(page.locator('#joinUrl')).toHaveText(link.replace(/^https?:\/\//, ''));
    await expect(page.locator('#joinUrl')).toHaveAttribute('href', link);
    expect(await decodeQr(page.locator('#joinQr'))).toBe(link);
    // The pupil types the code on the start page with the keyboard only
    const p = await context.newPage();
    await p.setViewportSize(vp);
    await p.goto(relay.url + '/k'); // the short address without a code: the start page
    await expect(p).toHaveURL(relay.url + '/live/');
    await p.locator('#join-code').focus();
    await p.keyboard.type(code.toLowerCase().slice(0, 3) + ' ' + code.toLowerCase().slice(3));
    await p.keyboard.press('Enter');
    await expect(p.locator('#wait-team')).toBeVisible();
    await noSideScroll(p, 'pupil lobby');
    await page.locator('#btnStart').click();
    await expect(p.locator('#lesson')).toBeVisible();
    const box = await p.locator('#lesson').boundingBox(), bar = await p.locator('#bar').boundingBox();
    expect(box.height, 'lesson frame fills most of the screen').toBeGreaterThan(vp.height * 0.6);
    expect(bar.y + bar.height, 'bar in view').toBeLessThanOrEqual(vp.height);
    await noSideScroll(p, 'pupil playing');
    // The board route on the same laptop size: the bar fits, the lesson gets most of the screen
    const b = await context.newPage();
    await b.setViewportSize(vp);
    await b.goto(relay.url + '/live/bordroute/?les=' + SLUG);
    await boardFrame(b);
    await b.locator('#btnStart').click();
    const lb = await b.locator('#lesson').boundingBox();
    expect(lb.height).toBeGreaterThan(vp.height * 0.7);
    await noSideScroll(b, 'board route');
  });
}

test.describe('managed Chromebook in guest mode (IF1): localStorage blocked, sessionStorage only', () => {
  test.use({ storageMode: 'throwing-local' });
  test('a pupil joins through the short link and plays; the teacher starts the class', async ({ page, context, relay }) => {
    const code = await startClass(page, relay.url);
    const p = await context.newPage();
    await p.goto(relay.url + '/k/' + code.slice(0, 4) + '-' + code.slice(4)); // a typed short link with a dash
    await expect(p).toHaveURL(relay.url + '/live/speel/?klas=' + code);
    await expect(p.locator('#wait-team')).toBeVisible();
    await page.locator('#btnStart').click();
    await expect(p.locator('#lesson')).toBeVisible();
    const st = await p.evaluate(() => window.E18P_Pupil.state());
    expect(st.online).toBe(true);
  });
});

test('phone (route T, optional) at 390x844: joining and playing work without sideways scrolling', async ({ page, context, relay }) => {
  const code = await startClass(page, relay.url);
  const p = await context.newPage();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(relay.url + '/k/' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  await noSideScroll(p, 'phone lobby');
  await page.locator('#btnStart').click();
  await expect(p.locator('#lesson')).toBeVisible();
  await noSideScroll(p, 'phone playing');
});

// ---------- LE4 ----------
test('after the end nothing of the class stays on the pupil device (LE4)', async ({ page, context, relay }) => {
  const code = await startClass(page, relay.url);
  const p = await context.newPage();
  await p.goto(relay.url + '/live/speel/?klas=' + code);
  await expect(p.locator('#wait-team')).toBeVisible();
  await page.locator('#btnStart').click();
  await expect(p.locator('#lesson')).toBeVisible();
  await p.waitForFunction(() => { try { return document.getElementById('lesson').contentDocument.readyState === 'complete'; } catch (e) { return false; } });
  const f = p.frames().find((x) => x.url().includes('/' + SLUG + '/index.html'));
  await f.evaluate((b) => parent.postMessage({ e18p: 'events', batch: b }, location.origin),
    [{ type: 'answer', product: 'escape18-' + SLUG, version: 'test', class: P.lessonCode(code), session: 'Sess000001', data: { room: R[0].id, q: R[0].questions[0], first: true, tries: 1, right: true } }]);
  await expect(p.locator('#bar-pts-n')).toHaveText('30');
  expect((await storedKeys(p)).some((k) => k.startsWith('sessionStorage:e18p.'))).toBe(true); // while playing: the team token
  await page.locator('#btnEnd').click();
  await page.locator('#dlgEndYes').click();
  await expect(p.locator('#o-end')).toBeVisible();
  await expect.poll(() => p.evaluate(() => window.E18P_Pupil.state().wiped), { timeout: 10000 }).toBe(true);
  expect((await storedKeys(p)).filter((k) => /:(e18p\.|e18-|e18q$)/.test(k))).toEqual([]);
  await expect(p.locator('#end-pts')).toHaveText('Jullie hebben 30 punten.'); // what the overlay shows stays (memory)
  await p.locator('#btn-show-code').click();
  await expect(p.locator('#end-code')).toHaveText(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
});

// ---------- VE8 deploy bundle ----------
test('deploy bundle (VE8, 4.1): served as the Worker would, one origin for pages, lessons and relay; short link; nothing else in it', async ({ page, context }) => {
  const { buildBundle } = await import(path.join(REPO, 'relay', 'bundle.mjs'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'e18-bundel-'));
  const out = path.join(dir, 'site');
  // origin/main when the checkout has it (local, the relay job); a shallow CI checkout has only HEAD, whose lesson folders equal
  // main (padbewaker and pilotpoort rule 2 guard that), so the bundle is the same.
  const hasMain = spawnSync('git', ['-C', REPO, 'rev-parse', '--verify', '--quiet', 'origin/main^{commit}']).status === 0;
  const sum = buildBundle({ out, ref: process.env.E18_BUNDLE_REF || (hasMain ? 'origin/main' : 'HEAD') });
  // The lessons with the flag, plus the pilot lessons marked 'proef' whose folder is on the ref (pilot trial, 19 December 2026)
  expect(sum.lessons).toEqual(CAT.lessons.filter((l) => l.wedstrijd === true || (l.wedstrijd === 'proef' && sum.notOnRef.indexOf(l.slug) < 0)).map((l) => l.slug));
  const relay = await startRelay({ root: out });
  try {
    const origins = new Set();
    context.on('request', (r) => { const u = new URL(r.url()); if (/^(https?|wss?):$/.test(u.protocol)) origins.add(u.host); });
    const sockets = (pg) => pg.on('websocket', (ws) => origins.add(new URL(ws.url()).host));
    sockets(page);
    const code = await startClass(page, relay.url);
    expect(await page.evaluate(() => window.E18P_CONFIG.relay)).toBe('ws://' + new URL(relay.url).host);
    const p = await context.newPage();
    sockets(p);
    await p.goto(relay.url + '/k/' + code);
    await expect(p.locator('#wait-team')).toBeVisible();
    await page.locator('#btnStart').click();
    await expect(p.locator('#lesson')).toBeVisible();
    await p.waitForFunction(() => { try { return document.getElementById('lesson').contentWindow.E18P_BRIDGE != null; } catch (e) { return false; } }, null, { timeout: 15000 });
    expect([...origins]).toEqual([new URL(relay.url).host]);
    // Only the bundled lessons: a lesson without the flag and the pilot platform are not there. Route 18 and Verzekerd are in the
    // bundle only for the opt-in pilot trial (19 December 2026); the relay still asks a key before such a class starts.
    for (const pth of ['/op-kamers/', '/platform/docent/', '/backend/']) expect((await page.request.get(relay.url + pth)).status(), pth).toBe(404);
    for (const pth of ['/route-18/', '/verzekerd/']) expect((await page.request.get(relay.url + pth)).status(), pth).toBe(200);
    expect((await page.request.post(relay.url + '/api/klas', { headers: { 'Content-Type': 'application/json', Origin: relay.url }, data: { lesson: 'route-18' } })).status()).toBe(403);
    expect((await page.request.get(relay.url + '/' + SLUG + '/')).status()).toBe(200);
    expect(fs.existsSync(path.join(out, 'live', 'sim'))).toBe(false);
  } finally {
    await relay.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- accessibility of the new views (T-eisen) ----------
test.describe('axe (F4 views)', () => {
  test.use({ bypassCSP: true }); // only so axe can be injected; the CSP itself is checked by the tests above
  const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  async function axe(page, label) {
    await page.addScriptTag({ content: AXE });
    const v = await page.evaluate(async () => {
      const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
      return res.violations.map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length, where: x.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
    });
    test.info().annotations.push({ type: 'axe ' + label, description: v.length ? v.map((x) => `${x.impact} ${x.id} x${x.n}: ${x.where.join(' | ')}`).join('; ') : 'no violations' });
    return v.filter((x) => x.impact === 'serious' || x.impact === 'critical');
  }
  test('network test, set-up with the route choice, board route (set-up, play, pause, end), voting cards: no serious or critical violations', async ({ page, relay }) => {
    await page.goto(relay.url + '/live/netwerktest/');
    await page.locator('#btnTest').click();
    await expect(page.locator('#nwVerdict')).toHaveAttribute('data-state', 'groen');
    expect(await axe(page, 'netwerktest groen')).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await axe(page, 'netwerktest donker')).toEqual([]);
    await page.emulateMedia({ colorScheme: 'light' });
    await teacherWedstrijd(page, relay.url);
    await page.locator('input[name="suRoute"][value="bord"]').check();
    expect(await axe(page, 'klaarzetten alleen het bord')).toEqual([]);
    await page.goto(relay.url + '/live/bordroute/?les=' + SLUG);
    const frame = await boardFrame(page);
    expect(await axe(page, 'bordroute start')).toEqual([]);
    await page.locator('#btnStart').click();
    await frameEvents(frame, [['answer', { room: R[0].id, q: R[0].questions[0], first: false, tries: 2, right: true }], ['room', { room: R[0].id }]]);
    await expect(page.locator('#brGoalText')).toHaveText('Klasdoel: 1 van 2 kamers');
    expect(await axe(page, 'bordroute spel')).toEqual([]);
    await page.locator('#btnPause').click();
    expect(await axe(page, 'bordroute pauze')).toEqual([]);
    await page.locator('#btnResume').click();
    await page.locator('#btnEnd').click();
    await expect(page.locator('#brEnd')).toBeVisible();
    expect(await axe(page, 'bordroute einde')).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await axe(page, 'bordroute einde donker')).toEqual([]);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(relay.url + '/live/bordroute/stemkaarten.html');
    await expect(page.locator('.sk-card')).toHaveCount(4);
    expect(await axe(page, 'stemkaarten')).toEqual([]);
  });
});
