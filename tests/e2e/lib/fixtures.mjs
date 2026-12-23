// Shared fixtures for the Escape 18 e2e suite.
// Every test context: Google mocked (backend-mock.mjs), every other non-local request aborted and recorded, console errors,
// page errors and CSP violations collected. A test fails on any JS error or CSP violation unless it says it expects them.
import { test as base, expect } from '@playwright/test';
import { installGoogleMock, newBackend, GOOGLE } from './backend-mock.mjs';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';


export const SITE = () => process.env.E18_SITE || 'http://127.0.0.1:8018/escape18/';
export { expect };

// Collects CSP violations from inside the page (securitypolicyviolation is fired in every engine).
const CSP_LISTENER = () => {
  window.__csp = [];
  document.addEventListener('securitypolicyviolation', e => { window.__csp.push({ directive: e.violatedDirective, blocked: e.blockedURI, sample: (e.sample || '').slice(0, 80), source: e.sourceFile, line: e.lineNumber }); });
};

export const test = base.extend({
  // Options a test can set with test.use({ ... })
  mockMode: ['ok', { option: true }],
  allowConsoleErrors: [false, { option: true }],
  allowExternal: [false, { option: true }], // a test that may open a source link (new tab to an official site)
  storageMode: ['normal', { option: true }], // normal | blocked | throwing-local | full

  backend: async ({}, use) => { await use(newBackend()); },
  mock: [async ({ context, backend, mockMode }, use) => {
    const m = await installGoogleMock(context, { backend, mode: mockMode });
    await use(m);
  }, { auto: true }],
  watch: [async ({ context, allowConsoleErrors, allowExternal }, use, testInfo) => {
    const w = { console: [], pageErrors: [], external: [], csp: [], pages: [] };
    await context.addInitScript(CSP_LISTENER);
    // A beacon to Google is recorded in localStorage['e18-test-beacons'] instead of sent: Chromium does not route a beacon sent while a page
    // unloads, so it would bypass the mock (the trap proxy would stop it). The engine's call, URL and payload stay observable.
    // 5 Dec 2026 (audit block 2): the engine sends the pagehide batch with fetch keepalive (no cookies) in place of sendBeacon; that call
    // is recorded the same way. The reading time before a shown answer (E18-GATE, 8 s) is shortened for the suite, and so are the two waits of
    // Route 18 v1.1 (18 Dec 2026): the read time after a wrong answer (10 s) and the moment before "Naar de eindcheck" at the open lock (2.5 s).
    await context.addInitScript(() => {
      window.E18_GATE_MS = 120; window.E18_READ_MS = 120; window.E18_OPEN_MS = 60;
      const of = window.fetch && window.fetch.bind(window);
      if (of) window.fetch = function (url, init) {
        if (init && init.e18Pagehide && /^https:\/\/script\.google(usercontent)?\.com\//.test(String(url))) {
          try { const k = 'e18-test-beacons', a = JSON.parse(localStorage.getItem(k) || '[]'); a.push({ at: Date.now(), url: String(url), body: String(init.body) }); localStorage.setItem(k, JSON.stringify(a)); } catch (e) {}
          return Promise.resolve(new Response('{"ok":true}', { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }
        return of(url, init);
      };
    });
    await context.addInitScript(() => {
      const nav = navigator, orig = nav.sendBeacon && nav.sendBeacon.bind(nav);
      if (!orig) return;
      nav.sendBeacon = function (url, data) {
        if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(String(url))) return orig.apply(nav, arguments);
        const keep = body => { try { const k = 'e18-test-beacons', a = JSON.parse(localStorage.getItem(k) || '[]'); a.push({ at: Date.now(), url: String(url), body }); localStorage.setItem(k, JSON.stringify(a)); } catch (e) { /* storage blocked */ } };
        if (data && typeof data.text === 'function') { const r = new FileReader(); r.onload = () => keep(String(r.result)); try { r.readAsText(data); } catch (e) { keep('?'); } } else keep(String(data));
        return true;
      };
    });
    // Anything that is not the local site and not Google (mocked above) is aborted: the pages must not need it.
    await context.route(url => !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(url.href) && !GOOGLE.test(url.href) && !/^(data|blob|about):/.test(url.href), route => {
      w.external.push(route.request().url()); return route.abort('blockedbyclient');
    });
    const hook = page => {
      w.pages.push(page);
      page.on('console', msg => {
        const txt = msg.text();
        if (msg.type() === 'error' || /Content Security Policy|Refused to/i.test(txt)) w.console.push({ type: msg.type(), text: txt.slice(0, 400), url: page.url() });
      });
      page.on('pageerror', err => w.pageErrors.push({ message: String(err && err.message || err).slice(0, 400), url: page.url() }));
    };
    context.pages().forEach(hook); context.on('page', hook);
    w.collectCsp = async () => {
      for (const p of w.pages) { if (p.isClosed()) continue; try { const v = await p.evaluate(() => window.__csp || []); v.forEach(x => w.csp.push(Object.assign({ url: p.url() }, x))); } catch { /* navigating */ } }
      return w.csp;
    };
    await use(w);
    await w.collectCsp();
    // L-FAVICON (fixed 4 Dec 2026): every page with a CSP now has an icon link (lesson pages: the logo as a data: SVG), so Firefox no
    // longer asks for /favicon.ico; a favicon CSP violation counts as a failure again.
    const real = w.console.filter(c => !/Failed to load resource|net::ERR_|NetworkError|blocked by|Cross-Origin Request Blocked|access control checks|Load failed|due to access control/i.test(c.text));
    if (w.csp.length || w.pageErrors.length || (!allowConsoleErrors && real.length) || w.external.length) {
      testInfo.annotations.push({ type: 'browser-errors', description: JSON.stringify({ csp: w.csp, pageErrors: w.pageErrors, console: real, external: w.external }).slice(0, 3000) });
    }
    expect.soft(w.csp, 'CSP violations').toEqual([]);
    expect.soft(w.pageErrors, 'uncaught JS errors').toEqual([]);
    if (!allowConsoleErrors) expect.soft(real, 'console errors').toEqual([]);
    if (!allowExternal) expect.soft(w.external, 'requests to other hosts').toEqual([]);
  }, { auto: true }],
  // Storage scenarios, applied before any page script runs.
  context: async ({ context, storageMode }, use) => {
    if (storageMode !== 'normal') await context.addInitScript(mode => {
      const thrower = name => { throw new DOMException('The operation is insecure.', 'SecurityError'); };
      if (mode === 'blocked') { // Safari private mode (old) / cookies blocked: both getters throw
        for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { configurable: true, get: thrower });
      } else if (mode === 'throwing-local') { // localStorage blocked, sessionStorage works
        Object.defineProperty(window, 'localStorage', { configurable: true, get: thrower });
      } else if (mode === 'full') { // quota exceeded on every write
        const orig = Storage.prototype.setItem;
        Storage.prototype.setItem = function () { throw new DOMException('Quota exceeded', 'QuotaExceededError'); };
        window.__origSetItem = orig;
      }
    }, storageMode);
    await use(context);
  }
});

// ---------- lesson data ----------
export async function lessonData(page) { return page.evaluate(() => window.E18_LESSON); }
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
// Route 18 v1.2: the cabinet's code follows the planner (kast.order), not the order of play.
export const lockCodeOf = L => L.kast && L.kast.order ? L.kast.order.map(id => L.rooms.find(R => R.id === id).digit).join('') : L.rooms.map(R => R.digit).join('');
// Prompts are not unique across rooms ("Klopt dat?" in zorgpremie-achterstand): pass the room title from the HUD when known.
export const findQ = (L, prompt, roomTitle) => { for (const R of L.rooms) { if (roomTitle && norm(R.title) !== norm(roomTitle)) continue; for (const Q of R.questions) if (norm(Q.prompt) === norm(prompt)) return { R, Q }; } return null; };
export const checkQ = (L, id) => [].concat((L.check && (L.check.A || [])), (L.check && (L.check.B || [])), (L.check && (L.check.questions || []))).find(q => q.id === id);

// ---------- teacher ----------
// Opens the teacher screen of a topic lesson, chooses Ja or Nee, starts. Returns { code, link, short }.
export async function teacherStart(page, slug, { share = 'ja', lang } = {}) {
  if (page.url().split('#')[0].startsWith(SITE() + slug + '/')) await page.goto('about:blank'); // a hash change alone does not re-run the engine
  await page.goto(SITE() + slug + '/' + (lang ? '?lang=' + lang : '') + '#docent');
  await page.locator(`[data-act="t-share"][data-v="${share}"]`).click();
  await page.locator('[data-act="t-start"]').click();
  const code = (await page.locator('#tcode').textContent()).trim();
  const link = 'http://' + (await page.locator('#tlink').evaluate(el => [...el.childNodes].filter(n => !(n.classList && n.classList.contains('sr'))).map(n => n.textContent).join(''))).replace(/\s/g, '');
  return { code, link };
}

// ---------- pupil ----------
// Plays a topic lesson from wherever the page is. opts: { wrongFirst: bool (every question wrong once, then right), hints: bool,
// wrongTwice: bool (every question wrong twice: the answer is shown), lockWrong: n (wrong lock codes first), feedback: bool, maxSteps }
// Returns a log of the views seen.
export async function playLesson(page, L, opts = {}) {
  const seen = [];
  const lock = lockCodeOf(L);
  let lockWrong = opts.lockWrong || 0;
  for (let step = 0; step < (opts.maxSteps || 400); step++) {
    await page.waitForFunction(() => document.querySelector('#app') && !document.querySelector('.e18-loading'), null, { timeout: 10000 });
    const view = await page.evaluate(() => {
      const $ = s => document.querySelector(s);
      if ($('form[data-form="start"]')) return 'start';
      if ($('form[data-form="check"]')) return 'check-' + $('form[data-form="check"]').dataset.phase;
      if ($('#cycode') || $('#cyklasin')) return 'brief'; // gok, kijk, doe (doe.html.tpl): the start code of a mission
      if ($('.cy-mis')) return 'mis';
      if ($('[data-boss]') || $('.bx-hud')) return 'boss'; // Route 18 v1.2 eindbaas
      if ($('#opennext')) return 'open';
      if ($('#pskip')) return 'stop';
      if ($('form[data-form="lock"]')) return 'lock';
      if ($('#progo')) return 'pro';
      if ($('[data-act="recall"]')) return 'recall'; // Route 18 v1.2 Weet je nog? (19 Dec 2026): one question before case 2, 3 and 4
      if ($('[data-act="go-q"]')) return 'intro';
      if ($('#qp')) return 'q';
      if ($('#ct')) return 'clue';
      if ($('[data-act="send-pfb"]') || $('.esc-take')) return 'win';
      return 'unknown:' + document.body.dataset.view;
    });
    seen.push(view);
    if (opts.stopAt && view === opts.stopAt) return seen;
    if (view === 'start') {
      if (opts.typeCode != null && await page.locator('#klas').count()) await page.locator('#klas').fill(opts.typeCode);
      await page.locator('form[data-form="start"] button[type="submit"]').click();
      if (await page.locator('#klaserr').count()) { if (opts.expectKlasErr) return seen.concat('klaserr'); throw new Error('class code refused: ' + opts.typeCode); }
    } else if (view.startsWith('check')) {
      const names = await page.$$eval('form[data-form="check"] input[type="radio"][name^="c-"]', els => [...new Set(els.map(e => e.name))]);
      for (const n of names) {
        const Q = checkQ(L, n.slice(2));
        const v = opts.checkWrong ? Q.options.find(o => o[0] !== Q.correct)[0] : Q.correct;
        await page.locator(`form[data-form="check"] input[name="${n}"][value="${v}"]`).check();
        if (await page.locator('#cknext').count() && await page.locator('#cknext').isVisible()) await page.locator('#cknext').click(); // doe.html.tpl: one question per screen
      }
      await page.locator('form[data-form="check"] button[type="submit"]').click();
    } else if (view === 'brief') { // the code comes from the board; the page gives it to tests (window.E18_CYCLI)
      if (await page.locator('#cyklasin').count()) { await page.locator('#cyklasin').fill('KQ7MP'); await page.locator('#cyklassave').click(); continue; }
      const c = await page.evaluate(() => window.E18_CYCLI.code(window.E18_CYCLI.state().ri + 1, 0)); await page.locator('#cycode').fill(String(c)); await page.locator('#cystart').click();
    } else if (view === 'mis') {
      await playStep(page, L, opts);
    } else if (view === 'pro') {
      await page.locator('#progo').click();
    } else if (view === 'recall') { // no star, no penalty, nothing sent: opts.recallWrong taps a wrong option
      const rc = await page.locator('#rcq').textContent();
      const short = L.rooms.find(x => x.recall && x.recall.short && norm(rc).endsWith(norm(x.recall.short.s))); // Route 18 v1.3: the short form for a pair behind (Klopt / Klopt niet)
      const hit = short || L.rooms.find(x => x.recall && x.recall.q === rc.trim());
      if (!hit) throw new Error('recall question not in lesson data: ' + rc);
      const v = short ? ((short.recall.short.ok !== !!opts.recallWrong) ? 'ja' : 'nee') : opts.recallWrong ? hit.recall.options.find(o => o[0] !== hit.recall.correct)[0] : hit.recall.correct;
      await page.locator(`[data-act="recall"][data-v="${v}"]`).click();
    } else if (view === 'intro') {
      await page.locator('[data-act="go-q"]').click();
    } else if (view === 'q') {
      if (await page.locator('[data-act="next-q"]').count()) { await page.locator('[data-act="next-q"]').click(); continue; }
      if (await page.locator('#reveal').count()) { // E18-GATE: read the spot, wait, then the right answer
        if (await page.locator('#reveal').isDisabled() && await page.locator('[data-act="show-line"]').count()) await page.locator('[data-act="show-line"]').click();
        await expect(page.locator('#reveal')).toBeEnabled({ timeout: 5000 });
        await page.locator('#reveal').click(); continue;
      }
      const prompt = await page.locator('#qp').textContent(), roomTitle = await page.locator('.esc-hud .esc-h1').textContent();
      const hit = findQ(L, prompt, roomTitle); if (!hit) throw new Error('question not in lesson data: ' + prompt);
      const { Q } = hit;
      // Route 18 v1.1: after a wrong answer the pair reads first (the answers are locked until #nudge says data-read="ok")
      if (await page.locator('#nudge[data-read="wait"]').count()) await page.waitForFunction(() => !document.querySelector('#nudge[data-read="wait"]'), null, { timeout: 15000 });
      const tries = await page.locator('#nudge').count() ? 1 : 0;
      if (opts.hints && await page.locator('[data-act="hint"]').count()) await page.locator('[data-act="hint"]').click();
      const wrong = (opts.wrongTwice && tries < 2) || (opts.wrongFirst && tries === 0);
      await answerQ(page, Q, wrong);
    } else if (view === 'clue') {
      // Route 18 v1.2: the note of a case; a pair ahead of the guide time is offered a bonus puzzle (opts.bonus: take it, else skip it)
      if (await page.locator('[data-act="bonus-go"]').count()) { await page.locator(opts.bonus ? '[data-act="bonus-go"]' : '[data-act="bonus-skip"]').click(); continue; }
      if (await page.locator('[data-act="next-room"]').count()) { await page.locator('[data-act="next-room"]').click(); continue; }
      if (await page.locator('#cluegatebtn').count()) { await page.locator('#cluegatebtn').click(); continue; }
      const title = norm(await page.locator('.esc-hud .esc-h1').textContent());
      const R = L.rooms.find(x => norm(x.title) === title);
      if (!R) throw new Error('room not found: ' + title);
      await page.locator('#digit').fill(R.digit);
      await page.locator('form[data-form="clue"] button[type="submit"]').click();
    } else if (view === 'lock') {
      const code = lockWrong-- > 0 ? lock.split('').map(d => String((+d + 1) % 10)).join('') : lock;
      for (let i = 0; i < code.length; i++) await page.locator('#d' + i).fill(code[i]);
      await page.locator('form[data-form="lock"] button[type="submit"]').click();
    } else if (view === 'open') {
      await page.locator('#opennext').click();
    } else if (view === 'stop') {
      await page.locator('#pskip').click();
    } else if (view === 'boss') { // Route 18 v1.2 eindbaas, after the end check: opts.boss 'play' plays it (opts.bossOpts), else it is skipped
      if (opts.stopAt === 'boss') return seen;
      if (opts.boss === 'play') { await playBoss(page, L, opts.bossOpts || {}); continue; }
      const k = page.locator('#bossskip, #bossdone'); if (await k.count()) { await k.first().click(); continue; }
      if (await page.locator('#bosspause').count()) { await page.locator('#bosspause').click(); await page.locator('#bossstop').click(); continue; } // started at once (little class time): stop it
      throw new Error('boss: no way out of ' + (await page.evaluate(() => (document.querySelector('[data-boss]') || {}).dataset?.boss)));
    } else if (view === 'win') {
      if (opts.feedback && await page.locator('[data-act="send-pfb"]').count()) {
        await page.locator('[data-act="tap"][data-k="fun"][data-v="4"]').click();
        await page.locator('[data-act="tap"][data-k="learned"][data-v="5"]').click();
        if (await page.locator('#cymore:not([open]) > summary').count()) await page.locator('#cymore > summary').click(); // gok, kijk, doe: the two optional questions fold open
        if (await page.locator('[data-act="wish"]').count()) await page.locator('[data-act="wish"]').first().click();
        await page.locator('[data-act="send-pfb"]').click();
      }
      return seen;
    } else {
      throw new Error('unknown view ' + view + ' after ' + seen.slice(-5).join(' > '));
    }
  }
  throw new Error('too many steps: ' + seen.slice(-10).join(' > '));
}

// Route 18 v1.2 eindbaas (19 Dec 2026): plays the boss from its intro to its end screen. opts.wrong: answer every n-th item wrong (0: never),
// opts.mailFinds: how many signs of the fake mail to tap (default all), opts.stay: stay on the end screen (else on to the end screen of the lesson),
// opts.max: stop before the item after that many (the boss keeps running).
// Returns the item types seen.
// One screen of a mission (gok, kijk, doe): Weet je nog?, a task, the note, the open lock. opts.wrongFirst: the first try wrong; opts.bonus: also the Turbo.
export async function playStep(page, L, opts = {}) {
  const st = await page.evaluate(() => window.E18_CYCLI.state()), c = st.cy, M = L.cycli.missions[st.ri], tap = async s => { await page.locator(s).first().click(); };
  if (c.ph === 'recall') { if (!c.rc) await tap(`[data-act="cy-rc"][data-v="${M.recall.ok !== !!opts.recallWrong ? 'ja' : 'nee'}"]`); return tap('#cyrcnext'); }
  if (c.ph === 'clue') return tap('#cygo');
  if (c.ph === 'open' || c.ph === 'half') return tap(opts.bonus && c.turbo !== 'done' && await page.locator('#cyturbo').count() ? '#cyturbo' : '#cynext');
  const Q = c.ph === 'turbo' ? M.turbo : M.steps[c.k];
  if (await page.locator('#cyafter').count()) return tap('#cyafter');
  if (opts.hints && await page.locator('#cypeek').count() && !(c.peeked || {})[Q.id]) { await tap('#cypeek'); await tap('#cypeekx'); }
  return doStep(page, Q, !!opts.wrongFirst && !((c.st[Q.id] || {}).tries));
}
export async function doStep(page, Q, wrong) {
  const tap = async s => { await page.locator(s).first().click(); };
  if (Q.kind === 'veeg') { const n0 = Q.cards.length; const one = async (x, w) => { const v = w ? (x.good === Q.left[0] ? Q.right[0] : Q.left[0]) : x.good; await tap(`[data-act="cy-veeg"][data-v="${v}"]`); };
    for (let i = 0; i < n0; i++) await one(Q.cards[i], wrong && i === 0); if (wrong) await one(Q.cards[0], false); return; }
  if (Q.kind === 'lijn') { const put = async (i, v) => { await tap(`[data-act="cy-l-pick"][data-v="${i}"]`); await tap(`[data-act="cy-l-put"][data-v="${v}"]`); };
    for (const [i] of Q.rows) await put(i, wrong && i === Q.rows[0][0] ? Q.buckets.find(b => b[0] !== Q.correct[i])[0] : Q.correct[i]); await tap('[data-cy="line-ok"]'); if (wrong) { await put(Q.rows[0][0], Q.correct[Q.rows[0][0]]); await tap('[data-cy="line-ok"]'); } return; }
  if (Q.kind === 'tik') { const bad = Q.lines.find(l => !Q.correct.includes(l[0]))[0]; if (wrong) { await tap(`[data-cy="tik"][data-v="${bad}"]`); await tap('[data-cy="tik-ok"]'); await tap(`[data-cy="tik"][data-v="${bad}"]`); } for (const v of Q.correct) await tap(`[data-cy="tik"][data-v="${v}"]`); await tap('[data-cy="tik-ok"]'); }
  else if (Q.kind === 'chat') { if (wrong) await tap(`[data-cy="chat"][data-v="${Q.options.find(o => o[0] !== Q.correct)[0]}"]`); await tap(`[data-cy="chat"][data-v="${Q.correct}"]`); }
  else if (Q.kind === 'schuif') { const to = async n => { for (let i = 0; i < 40; i++) { const v = Number(await page.locator('#cysrange').inputValue()); if (v === n) return; await tap(`[data-act="cy-s-step"][data-v="${v > n ? -1 : 1}"]`); } }; if (wrong) { await to(Q.answer + 1); await tap('[data-cy="slider-ok"]'); } await to(Q.answer); await tap('[data-cy="slider-ok"]'); }
  else if (Q.kind === 'budget') { if (wrong) { const x = Q.items.find(i => !i.must).id; await tap('[data-cy="bud-ok"]'); await page.locator('#cyerr').waitFor(); /* empty: a notice, no try */ await tap(`[data-cy="bud"][data-v="${x}"]`); await tap('[data-cy="bud-ok"]'); await tap(`[data-cy="bud"][data-v="${x}"]`); } for (const i of Q.items.filter(x => x.must)) await tap(`[data-cy="bud"][data-v="${i.id}"]`); await tap('[data-cy="bud-ok"]'); }
  await tap('#cyafter');
}
export async function playBoss(page, L, opts = {}) {
  const B = L.boss, seen = [], norm2 = s => String(s || '').replace(/\s+/g, ' ').trim();
  if (await page.locator('#bossgo').count()) await page.locator('#bossgo').click();
  for (let step = 0; step < 200; step++) {
    const kind = await page.evaluate(() => { const e = document.querySelector('[data-boss]'); return e ? e.dataset.boss : document.querySelector('.bx-hud') ? 'hud' : 'none'; });
    if (kind === 'end' || kind === 'skip' || kind === 'none') { if (!opts.stay && await page.locator('#bossdone').count()) await page.locator('#bossdone').click(); return seen.concat(kind); }
    if (kind === 'pause') { await page.locator('#bossresume').click(); continue; }
    if (kind === 'mail-review') { await page.locator('#bossmailnext').click(); continue; }
    if (opts.max && seen.length >= opts.max) return seen;
    seen.push(kind);
    const n = seen.length, wrong = opts.wrong && n % opts.wrong === 0;
    if (kind === 'mail') {
      const signs = B.mail.parts.filter(p => p[3]).map(p => p[0]), k = opts.mailFinds == null ? signs.length : opts.mailFinds;
      for (const id of signs.slice(0, k)) await page.locator(`[data-act="boss-part"][data-v="${id}"]`).click();
      if (k < signs.length) await page.locator('#bossmaildone').click();
      continue;
    }
    const q = norm2(await page.locator('#bq').textContent());
    const it = B.items.find(x => norm2(x.text || x.prompt) === q); if (!it) throw new Error('boss item not in lesson data: ' + q);
    if (it.type === 'tf' || it.type === 'ptf') await page.locator(`[data-act="boss-tf"][data-v="${(it.answer !== !!wrong) ? 1 : 0}"]`).click();
    else if (it.type === 'tap') { const want = wrong ? [it.options.find(o => !it.correct.includes(o[0]))[0]] : it.correct; for (const v of want) await page.locator(`[data-act="boss-tog"][data-v="${v}"]`).click(); await page.locator('#bossok').click(); }
    else if (it.type === 'sort') { for (const [id] of it.rows) { const want = wrong && id === it.rows[0][0] ? it.buckets.find(b => b[0] !== it.correct[id])[0] : it.correct[id]; await page.locator(`input[data-bsort="${id}"][value="${want}"]`).check(); } await page.locator('#bossok').click(); }
    else if (it.type === 'line') await bossLine(page, it, wrong); // concept-afwijking 11: tap a card, tap its pin
    else if (it.type === 'slider') await bossSlider(page, it, wrong ? it.answer + (it.near || 0) + 1 : it.answer);
  }
  throw new Error('boss: too many steps');
}

// Eindbaas forms (concept-afwijking 11, 20 Dec 2026). Tijdlijn: tap each card, then its pin (wrong: the first card on another pin), then Klaar.
export async function bossLine(page, it, wrong) {
  for (const [id] of it.rows) {
    const want = wrong && id === it.rows[0][0] ? it.buckets.find(b => b[0] !== it.correct[id])[0] : it.correct[id];
    await page.locator(`[data-act="boss-l-pick"][data-v="${id}"]`).click(); await page.locator(`[data-act="boss-l-put"][data-v="${want}"]`).click();
  }
  await page.locator('#bossok').click();
}
// Schuif: the - or + button until the slider shows the value, then Zet vast.
export async function bossSlider(page, it, value) {
  const now = Number(await page.locator('[data-vs]').inputValue()), step = it.step || 1, n = Math.round((value - now) / step);
  for (let i = 0; i < Math.abs(n); i++) await page.locator(n > 0 ? '#bsinc' : '#bsdec').click();
  await page.locator('#bossok').click();
}

export async function answerQ(page, Q, wrong) {
  if (Q.type === 'single') {
    const pick = wrong ? (await page.$$eval('[data-act="pick"]:not([disabled])', (els, c) => els.map(e => e.dataset.v).filter(v => v !== c), Q.correct))[0] : Q.correct;
    await page.locator(`[data-act="pick"][data-v="${pick}"]`).click();
  } else if (Q.type === 'multi') {
    const want = wrong ? [Q.options.find(o => !Q.correct.includes(o[0]))[0]] : Q.correct;
    const pressed = await page.$$eval('[data-act="tog"][aria-pressed="true"]', els => els.map(e => e.dataset.v));
    for (const v of new Set([...pressed, ...want])) if (pressed.includes(v) !== want.includes(v)) await page.locator(`[data-act="tog"][data-v="${v}"]`).click();
    await page.locator('[data-act="multi-ok"]').click();
  } else if (Q.type === 'number') {
    await page.locator('#num').fill(String(wrong ? Q.correct + 1 + (Q.tolerance || 0) * 2 : Q.correct).replace('.', ','));
    await page.locator('form[data-form="num"] button[type="submit"]').click();
  } else if (Q.type === 'sort' && Q.form === 'swipe') { // vmbo and mbo v1.2 (review 20 Dec 2026): Veeg, one card at a time; wrong = the first item on the other side
    for (const [i] of Q.items) { const back = page.locator(`[data-act="sw-back"][data-v="${i}"]`); if (await back.count()) await back.click(); } // after a wrong answer the cards still lie on the piles
    for (let k = 0; k < Q.items.length; k++) {
      const txt = norm(await page.locator('#swq').textContent()), it = Q.items.find(x => norm(x[1]) === txt); if (!it) throw new Error('swipe card not in lesson data: ' + txt);
      const want = wrong && it[0] === Q.items[0][0] ? Q.buckets.find(b => b[0] !== Q.correct[it[0]])[0] : Q.correct[it[0]];
      await page.locator(`[data-act="sw-pick"][data-v="${want}"]`).click();
    }
    await page.locator('[data-act="sort-ok"]').click();
  } else if (Q.type === 'sort' && Q.form === 'line') { // vmbo and mbo v1.2: Tijdlijn, tap a card, then its pin; wrong = the first card on another pin
    for (const [i] of Q.items) { const want = wrong && i === Q.items[0][0] ? Q.buckets.find(b => b[0] !== Q.correct[i])[0] : Q.correct[i];
      await page.locator(`[data-act="zl-pick"][data-v="${i}"]`).click(); await page.locator(`[data-act="zl-put"][data-v="${want}"]`).click(); }
    await page.locator('[data-act="sort-ok"]').click();
  } else if (Q.type === 'sort') { // Route 18 v1.2: one radio group per item; wrong = the first item in another bucket
    for (const [i] of Q.items) { const want = wrong && i === Q.items[0][0] ? Q.buckets.find(b => b[0] !== Q.correct[i])[0] : Q.correct[i];
      const r = page.locator(`input[data-sort="${i}"][value="${want}"]`); if (!(await r.isChecked())) await r.check(); }
    await page.locator('[data-act="sort-ok"]').click();
  } else if (Q.type === 'spot') { // Route 18 v1.2: tap the wrong lines; wrong = one line that is no error
    const want = wrong ? [Q.lines.find(l => !Q.correct.includes(l[0]))[0]] : Q.correct;
    const pressed = await page.$$eval('[data-act="spot"][aria-pressed="true"]', els => els.map(e => e.dataset.v));
    for (const v of new Set([...pressed, ...want])) if (pressed.includes(v) !== want.includes(v)) await page.locator(`[data-act="spot"][data-v="${v}"]`).click();
    await page.locator('[data-act="spot-ok"]').click();
  } else throw new Error('question type ' + Q.type);
}

// Wait until the engine's queue is empty (all events acknowledged) or timeout.
export async function waitQueueEmpty(page, timeout = 20000) {
  await page.evaluate(() => window.E18Log && window.E18Log.flush());
  await page.waitForFunction(() => { try { return JSON.parse(localStorage.getItem('e18q') || '[]').length === 0; } catch (e) { return true; } }, null, { timeout });
}
export async function queueLength(page) { return page.evaluate(() => { try { return JSON.parse(localStorage.getItem('e18q') || '[]').length; } catch (e) { return -1; } }); }

// ---------- older engine (eerste-maand, build E18-D39) ----------
// Its screens use data-action="..." buttons: esc-chk:<phase>:<id>:<option>, rd-open:<room>:<doc>, esc-pick:<q>:<opt>, esc-tog:<q>:<item> +
// esc-multi:<q>, #esc-num + esc-num:<q>, esc-next, esc-note:<room>:<digit>, then the lock. Answers come from window.E18.escaperun.
export async function oldEngineData(page) {
  return page.evaluate(() => { const X = window.E18.escaperun; return { BYQ: Object.fromEntries(Object.entries(X.BYQ).map(([k, q]) => [k, { kind: q.kind, correct: q.correct }])),
    CODE: X.CODE, ROOMS: X.ROOMS.map(r => ({ id: r.id, digit: r.digit })),
    CHK: Object.fromEntries(['A', 'B'].flatMap(f => X.checkOf('basis', f === 'A' ? 'start' : 'eind', { forms: { start: f, eind: f } }).map(q => [q.id, q.correct]))) }; });
}
const OLD_SKIP = /^(view:|esc-leave|start:|pause|esc-stop|esc-hint|esc-restart|resume|esc-print|print|lang:|t-|esc-pfb-skip)/;
// opts: { wrongFirst, typeCode, feedback, maxSteps, stopAt(regex on action list) }. Returns the actions taken.
export async function playOldEngine(page, opts = {}) {
  const X = await oldEngineData(page);
  const done = [];
  let wrongDone = new Set();
  for (let i = 0; i < (opts.maxSteps || 300); i++) {
    await page.waitForTimeout(60);
    const acts = await page.evaluate(() => [...document.querySelectorAll('[data-action]:not([disabled]):not([aria-disabled="true"])')].filter(e => e.offsetParent !== null || e.getClientRects().length).map(e => ({ a: e.dataset.action, p: e.getAttribute('aria-pressed') })));
    const a = acts.map(x => x.a).filter(x => !OLD_SKIP.test(x));
    if (opts.stopAt && a.some(x => opts.stopAt.test(x))) return done;
    let did = null;
    const chk = a.find(x => /^esc-chk:(start|eind|end):/.test(x));
    const pick = a.find(x => x.startsWith('esc-pick:'));
    const tog = a.find(x => x.startsWith('esc-tog:'));
    const num = a.find(x => x.startsWith('esc-num:'));
    const note = a.find(x => x.startsWith('esc-note:'));
    if (a.includes('esc-chk-go') && opts.typeCode != null && await page.locator('#esc-klas').count()) await page.locator('#esc-klas').fill(opts.typeCode);
    if (chk) { const [, ph, id] = chk.split(':'); did = `esc-chk:${ph}:${id}:${X.CHK[id]}`; if (opts.checkWrong) did = a.find(x => x.startsWith(`esc-chk:${ph}:${id}:`) && x !== did); }
    else if (a.find(x => x.startsWith('rd-open:'))) did = a.find(x => x.startsWith('rd-open:'));
    else if (note) { const r = note.split(':')[1]; did = `esc-note:${r}:${X.ROOMS.find(R => R.id === r).digit}`; }
    else if (pick) {
      const q = pick.split(':')[1], Q = X.BYQ[q];
      if (opts.wrongFirst && !wrongDone.has(q)) { wrongDone.add(q); did = a.find(x => x.startsWith(`esc-pick:${q}:`) && x !== `esc-pick:${q}:${Q.correct}`); }
      else did = `esc-pick:${q}:${Q.correct}`;
    } else if (tog) {
      const q = tog.split(':')[1], want = X.BYQ[q].correct;
      const wrongToggle = opts.wrongFirst && !wrongDone.has(q);
      const target = wrongToggle ? [a.find(x => x.startsWith(`esc-tog:${q}:`) && !want.includes(x.split(':')[2])).split(':')[2]] : want;
      const fix = acts.filter(x => x.a.startsWith(`esc-tog:${q}:`)).find(x => (x.p === 'true') !== target.includes(x.a.split(':')[2]));
      if (fix) did = fix.a; else { did = `esc-multi:${q}`; if (wrongToggle) wrongDone.add(q); }
    } else if (num) {
      const q = num.split(':')[1], c = X.BYQ[q].correct;
      const v = opts.wrongFirst && !wrongDone.has(q) ? (wrongDone.add(q), c + 1000) : c;
      await page.locator('#esc-num').fill((v / 100).toFixed(2).replace('.', ','));
      did = num;
    } else if (await page.locator('input[id^="esc-code"], input[id^="esc-d"]').count() && a.find(x => /code|lock|slot/.test(x))) {
      const ins = page.locator('input[id^="esc-code"], input[id^="esc-d"]');
      const n = await ins.count();
      if (n === 1) await ins.first().fill(X.CODE); else for (let k = 0; k < n; k++) await ins.nth(k).fill(X.CODE[k]);
      did = a.find(x => /code|lock|slot/.test(x));
    } else if (a.find(x => x.startsWith('esc-pfb:'))) {
      if (opts.feedback) { did = a.find(x => /^esc-pfb:fun:4$/.test(x) && !done.includes(x)) || a.find(x => /^esc-pfb:learned:4$/.test(x) && !done.includes(x)) || a.find(x => /^esc-pfb-send/.test(x)) || null; }
    } else did = a.find(x => !/^esc-pfb/.test(x)) || null;
    if (opts.debug) console.log(i, (await page.evaluate(() => (document.querySelector('#esc-prompt,h1,h2') || {}).textContent || '')).trim().slice(0, 40), '|', a.join(' ').slice(0, 260), '=>', did);
    if (!did) return done;
    done.push(did);
    await page.locator(`[data-action="${did}"]`).first().click();
  }
  throw new Error('old engine: too many steps ' + done.slice(-12).join(' > '));
}

// ---------- QR ----------
// Decodes the QR code on screen (element screenshot, jsQR), so a test proves the code scans to the right address.
export async function decodeQr(locator) {
  // Screenshots inject a <style> in Firefox and WebKit, which the lesson CSP blocks (a false violation). So the SVG on screen is copied
  // into a blank page without CSP and photographed there: the same markup the teacher shows.
  const svg = await locator.evaluate(el => el.outerHTML);
  const p = await locator.page().context().newPage();
  await p.setContent(`<body style="margin:0;background:#fff"><div style="width:400px;height:400px;padding:20px">${svg.replace('<svg', '<svg width="360" height="360"')}</div></body>`);
  const buf = await p.locator('svg').screenshot();
  await p.close();
  const png = PNG.sync.read(buf);
  const hit = jsQR(new Uint8ClampedArray(png.data.buffer, png.data.byteOffset, png.data.length), png.width, png.height);
  return hit ? hit.data : null;
}

// ---------- more devices in one class ----------
// A new browser context (another pupil device) on the same mocked backend, with the same safety: Google mocked, other hosts aborted,
// beacons recorded, the trap proxy as the browser proxy. Returns { context, page }.
export async function newDevice(browser, backend, opts = {}) {
  const TRAP = Number(process.env.E18_TRAP || 8019);
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', proxy: { server: `http://127.0.0.1:${TRAP}`, bypass: '127.0.0.1,localhost' }, ...opts });
  await installGoogleMock(context, { backend });
  await context.route(url => !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(url.href) && !GOOGLE.test(url.href) && !/^(data|blob|about):/.test(url.href), r => r.abort('blockedbyclient'));
  await context.addInitScript(() => { const n = navigator; if (n.sendBeacon) n.sendBeacon = () => true; });
  const errors = [];
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(String(e.message)));
  return { context, page, errors };
}
