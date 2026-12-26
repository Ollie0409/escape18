import { SITE as S } from './lib.mjs';
const SITE = () => S;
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
      if ($('.v13-win')) return 'win'; // Route 18 v1.3: the end screen in three steps
      if ($('[data-boss]') || $('.bx-hud')) return 'boss'; // Route 18 v1.2 eindbaas
      if ($('[data-act="call"]')) return 'call'; // Route 18 v1.3 (23 Dec 2026): a phone call inside case 3 and 4
      if ($('#rcnext')) return 'recall-next'; // Route 18 v1.3 (26 Dec 2026): a wrong Weet je nog?: the reason, then on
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
      }
      await page.locator('form[data-form="check"] button[type="submit"]').click();
    } else if (view === 'pro') {
      await page.locator('#progo').click();
    } else if (view === 'recall') { // no star, no penalty, nothing sent: opts.recallWrong taps a wrong option
      const rc = await page.locator('#rcq').textContent();
      const short = L.rooms.find(x => x.recall && x.recall.short && norm(rc).endsWith(norm(x.recall.short.s))); // Route 18 v1.3: the short form (Klopt / Klopt niet)
      const hit = short || L.rooms.find(x => x.recall && x.recall.q === rc.trim());
      if (!hit) throw new Error('recall question not in lesson data: ' + rc);
      const v = short ? ((short.recall.short.ok !== !!opts.recallWrong) ? 'ja' : 'nee') : opts.recallWrong ? hit.recall.options.find(o => o[0] !== hit.recall.correct)[0] : hit.recall.correct;
      await page.locator(`[data-act="recall"][data-v="${v}"]`).click();
    } else if (view === 'recall-next') {
      await page.locator('#rcnext').click();
    } else if (view === 'intro') {
      await page.locator('[data-act="go-q"]').click();
    } else if (view === 'q') {
      if (await page.locator('[data-act="next-q"]').count()) { await page.locator('[data-act="next-q"]').click(); continue; }
      const prompt = await page.locator('#qp').textContent(), roomTitle = await page.locator('.esc-hud .esc-h1').textContent();
      const hit = findQ(L, prompt, roomTitle); if (!hit) throw new Error('question not in lesson data: ' + prompt);
      const { Q } = hit;
      const tries = await page.locator('#nudge').count() ? 1 : 0;
      if (opts.hints && await page.locator('[data-act="hint"]').count()) await page.locator('[data-act="hint"]').click();
      const wrong = (opts.wrongTwice && tries < 2) || (opts.wrongFirst && tries === 0);
      await answerQ(page, Q, wrong);
    } else if (view === 'clue') {
      // Route 18 v1.3: the fake mail after case 2 (every pair): tap the signs
      if (await page.locator('[data-v13scam]').count() && !(await page.locator('#v13todo').count())) {
        const M = L.rooms.map(x => x.v13 && x.v13.scam).find(Boolean);
        for (const p of M.parts.filter(x => x[2])) { const b = page.locator(`[data-v13scam="${p[0]}"][aria-pressed="false"]`); if (await b.count() && !(await page.locator('#v13todo').count())) await b.click(); }
        if (!(await page.locator('#v13todo').count())) await page.locator('#v13scamdone').click();
        continue;
      }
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
    } else if (view === 'call') {
      if (await page.locator('#callnext').count()) await page.locator('#callnext').click(); else await page.locator('[data-act="call"]').first().click();
    } else if (view === 'stop') {
      await page.locator('#pskip').click();
    } else if (view === 'boss') { // Route 18 v1.2 eindbaas, after the end check: opts.boss 'play' plays it (opts.bossOpts), else it is skipped
      if (opts.stopAt === 'boss') return seen;
      if (opts.boss === 'play') { await playBoss(page, L, opts.bossOpts || {}); continue; }
      const k = page.locator('#bossskip, #bossdone'); if (await k.count()) { await k.first().click(); continue; }
      if (await page.locator('#bosspause').count()) { await page.locator('#bosspause').click(); await page.locator('#bossstop').click(); continue; } // started at once (little class time): stop it
      throw new Error('boss: no way out of ' + (await page.evaluate(() => (document.querySelector('[data-boss]') || {}).dataset?.boss)));
    } else if (view === 'win') {
      if (opts.feedback) for (let k = 0; k < 2 && !(await page.locator('[data-act="send-pfb"], #pfb').count()) && await page.locator('.v13-win #v13next').count(); k++) await page.locator('#v13next').click(); // v1.3: the feedback is step 3
      if (opts.feedback && await page.locator('[data-act="send-pfb"]').count()) {
        await page.locator('[data-act="tap"][data-k="fun"][data-v="4"]').click();
        await page.locator('[data-act="tap"][data-k="learned"][data-v="5"]').click();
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
    else if (it.type === 'line') { // concept-afwijking 11: tap a card, then its pin; then Klaar
      for (const [id] of it.rows) { const want = wrong && id === it.rows[0][0] ? it.buckets.find(b => b[0] !== it.correct[id])[0] : it.correct[id];
        await page.locator(`[data-act="boss-l-pick"][data-v="${id}"]`).click(); await page.locator(`[data-act="boss-l-put"][data-v="${want}"]`).click(); }
      await page.locator('#bossok').click();
    } else if (it.type === 'slider') { // concept-afwijking 11: - or + until the value, then Zet vast
      const value = wrong ? it.answer + (it.near || 0) + 1 : it.answer, now = Number(await page.locator('[data-vs]').inputValue()), n = Math.round((value - now) / (it.step || 1));
      for (let i = 0; i < Math.abs(n); i++) await page.locator(n > 0 ? '#bsinc' : '#bsdec').click();
      await page.locator('#bossok').click();
    }
  }
  throw new Error('boss: too many steps');
}

// Route 18 v1.3 (23 Dec 2026): the first answer closes with Zeker or Gok; without those buttons Controleer as before.
async function okBtn(page, act) { const c = page.locator(`[data-act="${act}"][data-conf="z"]`); await (await c.count() ? c : page.locator(`[data-act="${act}"]`)).click(); }
export async function answerQ(page, Q, wrong) {
  if (Q.type === 'single') {
    const pick = wrong ? (await page.$$eval('[data-act="pick"]:not([disabled])', (els, c) => els.map(e => e.dataset.v).filter(v => v !== c), Q.correct))[0] : Q.correct;
    await page.locator(`[data-act="pick"][data-v="${pick}"]`).click();
    if (await page.locator('[data-act="single-ok"]').count()) await okBtn(page, 'single-ok');
  } else if (Q.type === 'multi') {
    const want = wrong ? [Q.options.find(o => !Q.correct.includes(o[0]))[0]] : Q.correct;
    const pressed = await page.$$eval('[data-act="tog"][aria-pressed="true"]', els => els.map(e => e.dataset.v));
    for (const v of new Set([...pressed, ...want])) if (pressed.includes(v) !== want.includes(v)) await page.locator(`[data-act="tog"][data-v="${v}"]`).click();
    await okBtn(page, 'multi-ok');
  } else if (Q.type === 'number') {
    await page.locator('#num').fill(String(wrong ? Q.correct + 1 + (Q.tolerance || 0) * 2 : Q.correct).replace('.', ','));
    await page.locator('form[data-form="num"] button[type="submit"]').click();
  } else if (Q.type === 'sort') { // Route 18 v1.2: one radio group per item; wrong = the first item in another bucket
    const wantOf = i => wrong && i === Q.items[0][0] ? Q.buckets.find(b => b[0] !== Q.correct[i])[0] : Q.correct[i];
    for (let k = 0; k < Q.items.length && await page.locator('[data-veeg]').count(); k++) { const i = await page.locator('[data-veeg]').getAttribute('data-veeg'); await page.locator(`[data-act="veeg"][data-v="${wantOf(i)}"]`).click(); await page.waitForFunction(x => { const e = document.querySelector('[data-veeg]'); return !e || e.dataset.veeg !== x; }, i); } // v1.3: swipe cards
    if (await page.locator('#zlvl').count()) { for (const [i] of Q.items) { await page.locator(`[data-act="zl-pick"][data-v="${i}"]`).click(); await page.locator(`[data-act="zl-put"][data-v="${wantOf(i)}"]`).click(); } await okBtn(page, 'sort-ok'); return; } // v1.3: the time line
    for (const [i] of Q.items) { const want = wantOf(i);
      const r = page.locator(`input[data-sort="${i}"][value="${want}"]`); if (!(await r.isChecked())) await r.check(); }
    await okBtn(page, 'sort-ok');
  } else if (Q.type === 'spot') { // Route 18 v1.2: tap the wrong lines; wrong = one line that is no error
    const want = wrong ? [Q.lines.find(l => !Q.correct.includes(l[0]))[0]] : Q.correct;
    const pressed = await page.$$eval('[data-act="spot"][aria-pressed="true"]', els => els.map(e => e.dataset.v));
    for (const v of new Set([...pressed, ...want])) if (pressed.includes(v) !== want.includes(v)) await page.locator(`[data-act="spot"][data-v="${v}"]`).click();
    await okBtn(page, 'spot-ok');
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

