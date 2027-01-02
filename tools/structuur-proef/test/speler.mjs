// Speler voor de cyclusversie "Gok, kijk, doe" van Route 18 (structuurproef, concept): speelt de leerlingpagina met de muis of het toetsenbord,
// met een tijdmodel (lezen en denken) op een nepklok van Playwright (page.clock), zodat 45 minuten les in een paar minuten echte tijd lopen.
// Gebruikt door run-les.mjs (hele les, twee persona's) en run-missies.mjs (rookproef per missie). Verstuurt niets: config.js heeft geen endpoint,
// of de test zet er een nepadres in en vangt alles af (zie run-les.mjs).
export const OVERLAP = [];
export async function tap(page, sel) {
  const l = page.locator(sel).first();
  try { await l.click({ timeout: 4000 }); } catch (e) { if (!/intercepts pointer events|outside of the viewport/.test(e.message)) throw e; const who = (e.message.match(/(<[^\n]{0,160}?>)[^\n]*intercepts pointer events/) || [])[1] || (/outside of the viewport/.test(e.message) ? 'buiten beeld' : '?'); OVERLAP.push(sel + ' @ ' + (page.viewportSize() || {}).width + ' door ' + who); await l.evaluate(b => b.click()); }
}
export const words = s => String(s || '').split(/\s+/).filter(w => /[A-Za-zÀ-ÿ0-9]/.test(w)).length;

// Persona's. wpm: woorden per minuut hardop samen lezen (alles wat nieuw in beeld komt); think: seconden per keuze.
// fout: welke opdrachten het tweetal eerst fout doet; peek: bij welke opdrachten het Terugkijken opent; turbo: doet de Turbo als er tijd is.
export const PERSONAS = {
  // Since 20 Dec 2026 the personas of the grade (rubric-grade-route18-cycli.md: 220 and 105 words a minute, 4 and 8 s per decision, the same slips).
  sterk: { name: 'sterk tweetal, Chromebook', viewport: { width: 1366, height: 768 }, wpm: 220, think: 4, turbo: true, peek: [],
    fout: { 'm2-kaartjes': ['k2'] }, gok: ['gz', 'gz', 'gg', 'gz'], check: { start: 2, end: 4 }, kast: 1, boss: { wrong: 7 } },
  zwak: { name: 'traag, zwak lezend tweetal, telefoon', viewport: { width: 360, height: 740 }, isMobile: true, wpm: 105, think: 8, turbo: false, lees: 'kort', peek: ['m1-route', 'm2-kaartjes'],
    fout: { 'm1-veeg': ['i3'], 'm1-route': 1, 'm2-kaartjes': ['k2', 'k3'], 'm2-fenna': 1, 'm3-lijst': 1, 'm4-balie': ['i2'], 'm4-wensen': ['i2'], rc2: 1 },
    gok: ['gg', 'fz', 'fz', 'gg'], check: { start: 1, end: 2 }, kast: 2, boss: { wrong: 3 } }
};

// The four pairs of the independent grade of 26 Dec 2026 (keur/scripts/speler13b.mjs), as they were: a common pair with one error in three of the eight tasks, a slow pair that is a
// minute late, a pair that reads nothing and taps, and a strong pair without errors.
Object.assign(PERSONAS, {
  keurmidden: { name: 'midden van de keuring (170 wpm)', viewport: { width: 1366, height: 768 }, wpm: 170, think: 6, turbo: true, peek: [], fout: { 'm1-route': 1, 'm2-kaartjes': ['k2'], 'm3-lijst': 1 }, gok: ['gz', 'fg', 'gg', 'fz'], check: { start: 2, end: 3 }, kast: 1, boss: { wrong: 3 } },
  keurtraag: { name: 'traag van de keuring (120 wpm, een minuut te laat)', viewport: { width: 360, height: 740 }, isMobile: true, wpm: 120, think: 8, turbo: false, laat: 60, peek: ['m2-kaartjes'], fout: { 'm1-veeg': ['i3'], 'm2-kaartjes': ['k2', 'k3'], 'm3-kalender': 1, 'm4-balie': ['i2'], rc2: 1 }, gok: ['gg', 'fz', 'fg', 'gg'], check: { start: 1, end: 2 }, kast: 2, boss: { wrong: 2 } },
  gokker: { name: 'gokker (leest niets)', viewport: { width: 1366, height: 768 }, wpm: 1500, think: 1, turbo: true, peek: [], fout: { 'm1-veeg': ['i1', 'i3'], 'm1-route': 1, 'm2-kaartjes': ['k1', 'k2', 'k4'], 'm2-fenna': 1, 'm3-kalender': 1, 'm3-lijst': 1, 'm4-wensen': ['i2', 'i3'], 'm4-balie': ['i2', 'i4', 'i5'], rc2: 1, rc3: 1 }, gok: ['fz', 'gz', 'fz', 'fz'], check: { start: 1, end: 1 }, kast: 2, boss: { wrong: 2 } },
  keursterk: { name: 'sterk van de keuring (230 wpm, alles goed)', viewport: { width: 1366, height: 768 }, wpm: 230, think: 4, turbo: true, peek: [], fout: {}, gok: ['gz', 'gz', 'gz', 'gg'], check: { start: 3, end: 4 }, kast: 1, boss: { wrong: 9 } } });

// A pair in between (since the second round of 23 Dec 2026): not one of the four of the rubric, only to see what a change of the plan does to a common pair
PERSONAS.midden = { name: 'gewoon tweetal, Chromebook', viewport: { width: 1366, height: 768 }, wpm: 160, think: 6, turbo: true, peek: ['m2-kaartjes'],
  fout: { 'm1-veeg': ['i3'], 'm2-kaartjes': ['k2'], 'm2-fenna': 1, 'm3-kalender': 1, 'm4-balie': ['i2'] }, check: { start: 2, end: 3 }, kast: 2, boss: { wrong: 4 } };
for (const k of ['sterk', 'zwak']) PERSONAS[k + '-dec'] = Object.assign({}, PERSONAS[k], { name: PERSONAS[k].name + ', decembertempo', wpm: PERSONAS[k].wpm / 0.375, think: PERSONAS[k].think * 0.375 });

export function makeClock(page, log) {
  let t = 0; // model seconds since the lesson start (minute 0)
  return {
    now: () => t,
    async adv(sec, what) { sec = Math.max(0, sec); if (!sec) return; t += sec; if (log) log.push([Math.round(t), what || '']); await page.clock.runFor(Math.round(sec * 1000)); },
    async until(at, what) { if (at > t) await this.adv(at - t, what || 'wachten'); }
  };
}
const read = (P, n) => n * 60 / P.wpm;
// What a sighted pair reads: the text on the screen without the lines that are only for a screen reader (.sr). Before 23 Dec 2026 those were counted too.
export async function txt(page, sel) { return page.evaluate(s => { const e = document.querySelector(s); if (!e) return ''; const h = [...e.querySelectorAll('.sr')]; h.forEach(x => { x.style.display = 'none'; }); const v = e.innerText; h.forEach(x => { x.style.display = ''; }); return v; }, sel); }
export async function state(page) { return page.evaluate(() => window.E18_CYCLI && window.E18_CYCLI.state()); }
// The start code of mission i (0-based) as the board shows it in 15-second slot `slot` (fix 20 Dec 2026): typed into the brief screen, then Start.
export async function startCode(page, i, slot = 0, kb = false) {
  const code = await page.evaluate(([n, k]) => window.E18_CYCLI.code(n, k), [i + 1, slot]);
  await page.locator('#cycode').fill(String(code));
  if (kb) { await page.focus('#cycode'); await page.keyboard.press('Enter'); } else await tap(page, '#cystart');
  return code;
}

// After a mission: on to the next brief or the cabinet (since version 1.1 the board shows the fake mail to the class; no task after the time).
export async function finishMission(page, i, P, C, shot = async () => {}) {
  await tap(page, '#cynext');
}
// Gok eerst (26 Dec 2026): the pair reads the question on Kijk naar het bord, picks 1 or 2 and then Zeker or Gok. P.gok[i]: g or f (right or wrong), then z or g (sure or a
// guess). `dicht`: the moment the board shows the answer; a pair that is not there before it does not guess in this model. Returns the moment of the tap, or null.
export async function playGok(page, i, P, C, dicht) {
  const G = (await page.evaluate(i => window.E18_CYCLI.missions[i].guess, i)), k = (P.gok || [])[i]; if (!k || !(await page.locator('[data-cy="gok-a"]').count())) return null;
  const sec = read(P, words(await txt(page, '#cygok'))) + P.think * 1.5; if (C.now() + sec > dicht) return null; await C.adv(sec - P.think / 2, `gok ${i + 1}`); await tap(page, `[data-cy="gok-a"][data-v="${k[0] === 'g' ? G.right : 1 - G.right}"]`); await C.adv(P.think / 2, 'zeker of gok'); await tap(page, `[data-cy="gok-z"][data-v="${k[1]}"]`); return C.now(); }
// The start of the lesson: Kort or Gewoon (version 1.2). Both buttons start (the big one is the level of the letter).
export const startLes = (page, P = {}) => tap(page, `[data-lees="${P.lees || 'gewoon'}"]`);
// One mission, from "Start missie" to the open or half-open lock (and the Turbo when there is time). Returns a summary.
export async function playMission(page, i, P, C, opts = {}) {
  const M = await page.evaluate(i => window.E18_CYCLI.missions[i], i), out = { mission: i + 1, steps: [], peeks: 0, timeUp: false };
  const shot = opts.shot || (async () => {}), kb = !!opts.keyboard;
  await C.adv(P.think, `missie ${i + 1}: start`); await startCode(page, i, opts.slot ? opts.slot(i, C.now()) : 0, kb);
  const st = async () => (await state(page)).cy, timeUp = async () => { const c = await st(); return !c || c.timeUp || (await state(page)).view !== 'mis'; };
  const short0 = !!(await st()).short; out.short = short0;
  if (M.recall && M.recall.call && !short0) { const K = await page.evaluate(i => window.E18_LESSON.rooms[i].v13.call, i); await C.adv(read(P, words(await txt(page, '.cy-mis'))) + P.think, 'telefoontje'); if (!(await timeUp())) { await shot(`m${i + 1}-telefoon`); await tap(page, `[data-cy="call"][data-v="${K.correct}"]`); await C.adv(read(P, words(K.fix) + 6), 'telefoontje: uitleg'); if (!(await timeUp())) await tap(page, '#cyrcnext'); } }
  else if (M.recall && !short0) { await C.adv(read(P, words(M.recall.s) + 12) + P.think, 'weet je nog');
    const wrong = !!(P.fout[`rc${i + 1}`]); const v = (M.recall.ok !== wrong) ? 'ja' : 'nee';
    if (kb) await page.keyboard.press(v === 'ja' ? 'ArrowRight' : 'ArrowLeft'); else await tap(page, `.vf-b[data-v="${v}"]`);
    await shot(`m${i + 1}-weet-je-nog`); await C.adv(read(P, words(M.recall.fix) + 6), 'uitleg weet je nog'); await tap(page, '#cyrcnext'); }
  for (let k = short0 ? M.shortStep : 0; k < (short0 ? M.shortStep + 1 : M.steps.length); k++) {
    if (await timeUp()) { out.timeUp = true; break; }
    const S = M.steps[k]; await C.adv(read(P, await kopWoorden(page)), `${S.id}: lezen`); // the task text; the cards, rows, lines and messages are read one by one below, and only there (26 Dec 2026: before, they counted twice)
    if (await timeUp()) { out.timeUp = true; break; }
    if (P.peek.includes(S.id) && await page.locator('#cypeek,#cykijk').count()) { await tap(page, await page.locator('#cykijk').isVisible() ? '#cykijk' : '#cypeek'); /* a slow reader may already have the free help */ out.peeks++; await shot(`m${i + 1}-terugkijken`); await C.adv(read(P, words(await txt(page, '.cy-dlgbox'))), 'terugkijken'); await tap(page, '#cypeekx'); }
    await playStep(page, S, P, C, kb, shot, i);
    out.steps.push(S.id);
    if (await timeUp()) { out.timeUp = true; break; }
    const c = await st(); if (c && c.ph === 'clue') { await shot(`m${i + 1}-briefje`); await C.adv(read(P, 20) + P.think, 'briefje'); if (await page.locator('#cygo').count()) await tap(page, '#cygo'); else { out.timeUp = true; break; } }
  }
  let c = await st();
  if (c && c.ph === 'open' && !c.timeUp && P.turbo) out.extra = await playExtra(page, i, P, C, shot, kb, timeUp, out);
  c = await st();
  if (c && c.ph === 'open' && !c.timeUp && await page.locator('#cylater button').count()) { await C.adv(read(P, words(await txt(page, '#cylater'))) + P.think, 'weet je nog, op het open slot'); if (await page.locator('#cylater button:not([disabled])').count()) { await tap(page, '#cylater button'); await shot(`m${i + 1}-weet-je-nog-later`); await C.adv(read(P, words(await txt(page, '#cylaterfb'))), 'uitleg weet je nog'); out.later = true; } }
  if (!(await timeUp()) && await page.locator('#cytweede').count()) { await C.adv(read(P, 12) + P.think, 'puzzel twee, op het open slot'); if (await page.locator('#cytweede').count()) { await tap(page, '#cytweede'); const S = M.steps.find((x, k) => k !== M.shortStep); await C.adv(read(P, words(await txt(page, '.cy-mis'))), `${S.id}: lezen`); if (!(await timeUp())) { await playStep(page, S, P, C, kb, shot, i); if ((await state(page)).cy.st[S.id].done) out.steps.push(S.id); out.tweede = true; } } }
  c = await st(); out.timeUp = out.timeUp || !!(c && c.timeUp); out.lock = (await state(page)).lock[i]; out.end = Math.round(C.now());
  return out;
}

// "Jullie liggen voor" (version 1.2): one extra after another until the time is up: the fake mail, the Turbo, the two-rule cases, then pupils that the page makes.
export async function playExtra(page, i, P, C, shot, kb, timeUp, out = {}) {
  const M = await page.evaluate(i => window.E18_CYCLI.missions[i], i); let n = 0; await shot(`m${i + 1}-slot-open`);
  for (let k = 0; k < 8 && !(await timeUp()) && await page.locator('#cyextra').count(); k++) {
    await C.adv(read(P, k ? 14 : 40) + (k ? P.think / 2 : 0), 'extra openen'); if (!(await page.locator('#cyextra').count())) break; await tap(page, '#cyextra'); const c = (await state(page)).cy;
    if (c.ph === 'free' || c.ph === 'turbo') { const S = M[c.ph]; await C.adv(read(P, words(await txt(page, '.cy-mis'))), `${S.id}: lezen`); if (await timeUp()) break; await playStep(page, S, P, C, kb, shot, i); if (await timeUp()) break; n++; out[c.ph] = true; }
    else if (c.ph === 'spoed') { const it = await page.evaluate(() => { const id = window.E18_CYCLI.state().cy.spi; return window.E18_LESSON.v13.spoed.items.find(x => x.id === id); }); await C.adv(read(P, words(await txt(page, '.cy-mis'))) + P.think * 2, 'extra: twee regels'); if (await timeUp()) break; if (!out.spoed) await shot(`m${i + 1}-spoedzaak`);
      await tap(page, `[data-cy="spoed-pick"][data-v="${it.correct}"]`); out.spoed = (out.spoed || 0) + 1; n++; await C.adv(read(P, words(it.why)), 'extra: waarom'); if (await timeUp()) break; await tap(page, '#cyspnext'); }
    else { await shot(`m${i + 1}-extra`); for (let g = 0; g < 60 && !(await timeUp()) && await page.locator('[data-cy="gen"]').count(); g++) { await C.adv(read(P, words(await txt(page, '#cyq')) + 6) + P.think, 'extra leerling'); if (await timeUp() || !(await page.locator('[data-cy="gen"]').count())) break;
        const a = await page.evaluate(() => window.E18_CYCLI12.extra()); await tap(page, `[data-cy="gen"]${g % 5 === 4 ? `:not([data-v="${a}"])` : `[data-v="${a}"]`}`); n++; if (await page.locator('#cygennext').count()) { await C.adv(read(P, words(await txt(page, '#cyfb'))), 'extra: waarom'); if (await page.locator('#cygennext').count()) await tap(page, '#cygennext'); } } if (await page.locator('#cygenstop').count()) await tap(page, '#cygenstop'); break; }
  }
  return n;
}

// The first answer of a time line, tap, slider or chat task closes with Zeker or Gok (v1.3): right on the first try is Zeker, else Gok.
const ga = async (page, act, first, sure) => act === 'chat-ok' && !(await page.locator('[data-cy="chat-ok"]').count()) ? null : tap(page, first && await page.locator(`[data-cy="${act}"][data-conf]`).count() ? `[data-cy="${act}"][data-conf="${sure ? 'z' : 'g'}"]` : `[data-cy="${act}"]`);
async function playStep(page, S, P, C, kb, shot, i) {
  const f = P.fout[S.id], tag = `m${i + 1}`;
  const alive = async () => { const s = await state(page); return s && s.view === 'mis' && s.cy && !s.cy.timeUp; };
  const after = async () => { if ((await alive()) && (await page.locator('#cyafter').count())) await tap(page, '#cyafter'); };
  const km = S.kind === 'lijn' && !!((await state(page)).cy.st[S.id] || {}).km; // the time line in Kort: one card at a time
  if (S.kind === 'veeg' || S.kind === 'kies' || km) {
    const wrongIds = Array.isArray(f) ? f : km && f ? [S.rows[0][0]] : [], cards = km ? S.rows.map(([id]) => ({ id, good: S.correct[id], why: S.why[id] })) : S.cards;
    for (let n = 0; n < 20; n++) {
      if (!(await alive())) return; const c = (await state(page)).cy, s = c.st[S.id]; if (!s || s.done) return;
      const id = s.queue[s.i], card = cards.find(x => x.id === id);
      await C.adv(read(P, words(await txt(page, '#cycard')) + 4) + P.think, `${S.id} ${id}`); if (!(await alive())) return;
      const vals = S.kind === 'veeg' ? [S.left[0], S.right[0]] : S.buckets.map(b => b[0]);
      const v = !s.redo && wrongIds.includes(id) ? vals.find(x => x !== card.good) : card.good;
      if (kb && S.kind === 'veeg') await page.keyboard.press(v === S.left[0] ? 'ArrowLeft' : 'ArrowRight');
      else if (kb) await page.keyboard.press(String(vals.indexOf(v) + 1));
      else await tap(page, `[data-act="cy-${km ? 'kies' : S.kind}"][data-v="${v}"]`);
      if (v !== card.good) { await shot(`${tag}-${S.id}-fout`); await C.adv(read(P, words(await txt(page, '#cyfb'))), 'waarom lezen'); }
    }
  } else if (S.kind === 'lijn') {
    const nWrong = typeof f === 'number' ? f : 0;
    for (let tr = 0; tr < 2; tr++) {
      if (!(await alive())) return; let s = (await state(page)).cy.st[S.id]; if (s.done) return;
      const order = S.rows.map(r => r[0]).filter(id => !(s.line && s.line.put && s.line.put[id]));
      const want = { ...S.correct }; if (tr < nWrong) { const ids = S.rows.map(r => r[0]), a = ids[0], b = ids.find(x => S.correct[x] !== S.correct[a]); want[a] = S.correct[b]; want[b] = S.correct[a]; }
      for (const id of order) { await C.adv(read(P, words((S.rows.find(r => r[0] === id) || [, ''])[1]) + 3) + P.think, `${S.id} ${id}`); if (!(await alive())) return;
        await tap(page, `#cylc-${id}`); await tap(page, `#cyls-${want[id]}`); }
      await C.adv(P.think, 'controleer'); if (!(await alive())) return; await ga(page, 'line-ok', tr === 0, !nWrong);
      s = (await state(page)).cy.st[S.id];
      if (s.done) { if (!s.right) { await shot(`${tag}-${S.id}-getoond`); await C.adv(read(P, words(await txt(page, '.cy-whys')) + 10), 'waarom lezen'); await after(); } return; }
      await shot(`${tag}-${S.id}-fout`); await C.adv(read(P, words(await txt(page, '.cy-whys')) + 10), 'waarom lezen');
    }
  } else if (S.kind === 'tik') {
    const nWrong = typeof f === 'number' ? f : 0;
    for (let tr = 0; tr < 2; tr++) {
      if (!(await alive())) return; const s0 = (await state(page)).cy.st[S.id]; if (s0.done) break;
      if (tr === 0) await C.adv(read(P, words(await txt(page, '.cy-doc'))) + P.think * 2, `${S.id} lezen`);
      const want = tr < nWrong ? [S.lines.find(l => !S.correct.includes(l[0]))[0], S.correct[0]] : S.correct;
      const on = s0.on || []; for (const id of new Set([...on, ...want])) if (on.includes(id) !== want.includes(id)) { if (!(await alive())) return; await tap(page, `[data-cy="tik"][data-v="${id}"]`); }
      await C.adv(P.think, 'controleer'); if (!(await alive())) return; await ga(page, 'tik-ok', tr === 0, !nWrong);
      const s = (await state(page)).cy.st[S.id]; if (!s.done) { await shot(`${tag}-${S.id}-fout`); await C.adv(read(P, 12), 'nog eens'); }
    }
    const s = (await state(page)).cy && (await state(page)).cy.st[S.id];
    if (s && s.done && (await page.locator('#cyafter').count())) { await shot(`${tag}-${S.id}-klaar`); await C.adv(read(P, words(await txt(page, '.cy-doc')) / 2 + 20), 'waarom lezen'); await after(); }
  } else if (S.kind === 'chat') {
    await C.adv(read(P, words(await txt(page, '.cy-chat')) + words(await txt(page, '.cy-mis .cy-opts'))) + P.think * 2, `${S.id} lezen`); if (!(await alive())) return;
    if (f) { const w = S.options.find(o => o[0] !== S.correct)[0]; await tap(page, `[data-cy="chat"][data-v="${w}"]`); await ga(page, 'chat-ok', true, false); await shot(`${tag}-${S.id}-fout`); await C.adv(read(P, words(S.why[w]) + 4) + P.think, 'nog eens'); if (!(await alive())) return; }
    await tap(page, `[data-cy="chat"][data-v="${S.correct}"]`); if (!f && await page.locator('[data-cy="chat-ok"]').count()) { await C.adv(P.think / 2, 'zeker of gok'); if (!(await alive())) return; await ga(page, 'chat-ok', true, true); } await shot(`${tag}-${S.id}-klaar`);
    await C.adv(read(P, words((S.after || []).map(a => a[2]).join(' ')) + 4), 'chat lezen'); await after();
  } else if (S.kind === 'schuif') {
    const tries = f ? [S.answer + 1, S.answer] : [S.answer];
    for (const goal of tries) {
      if (!(await alive())) return; const s = (await state(page)).cy.st[S.id]; if (s.done) break;
      await C.adv(P.think * 2, `${S.id} rekenen`); if (!(await alive())) return;
      const cur = s.v; const dir = goal > cur ? 1 : -1; for (let x = cur; x !== goal; x += dir) await tap(page, dir > 0 ? '#cysinc' : '#cysdec');
      await shot(`${tag}-${S.id}-gekozen`); await ga(page, 'slider-ok', goal === tries[0], !f);
    }
    if (await page.locator('#cyafter').count()) { await shot(`${tag}-${S.id}-klaar`); await C.adv(read(P, words(S.why)), 'waarom lezen'); await after(); }
  }
}

// One item of the boss, right or wrong, with taps.
export async function bossItem(page, it, wrong) {
  if (it.type === 'tf' || it.type === 'ptf') await tap(page, `[data-act="boss-tf"][data-v="${(it.answer !== !!wrong) ? 1 : 0}"]`);
  else if (it.type === 'tap') { const want = wrong ? [it.options.find(o => !it.correct.includes(o[0]))[0]] : it.correct; for (const v of want) await tap(page, `[data-act="boss-tog"][data-v="${v}"]`); await tap(page, '#bossok'); }
  else if (it.type === 'sort') { for (const [id] of it.rows) { const w2 = wrong && id === it.rows[0][0] ? it.buckets.find(b => b[0] !== it.correct[id])[0] : it.correct[id]; await page.locator(`input[data-bsort="${id}"][value="${w2}"]`).check(); } await tap(page, '#bossok'); }
  else if (it.type === 'line') { for (const [id] of it.rows) { const w2 = wrong && id === it.rows[0][0] ? it.buckets.find(b => b[0] !== it.correct[id])[0] : it.correct[id]; await tap(page, `#blc-${id}`); await tap(page, `#bls-${w2}`); } await tap(page, '#bossok'); }
  else if (it.type === 'slider') { const goal = wrong ? it.answer + 2 : it.answer; const cur = await page.evaluate(() => Number(document.getElementById('bsrange').value)); for (let x = cur; x !== goal; x += goal > cur ? 1 : -1) await tap(page, goal > cur ? '#bsinc' : '#bsdec'); await tap(page, '#bossok'); }
}

// The boss (eindbaas v1.3 with the forms of claude/boss-interactie): every n-th item wrong, with a modeled time per item.
export async function playBoss(page, L, P, C, shot = async () => {}) {
  const B = L.boss, norm2 = s => String(s || '').replace(/\s+/g, ' ').trim(); let n = 0, rondes = 0, af = 0; // n: started, af: answered before the time was up
  if (await page.locator('#bossgo').count()) { await C.adv(read(P, 50), 'eindbaas intro'); await tap(page, '#bossgo'); }
  for (let step = 0; step < 240; step++) {
    const kind = await page.evaluate(() => { const e = document.querySelector('[data-boss]'); return e ? e.dataset.boss : document.querySelector('.bx-hud') ? 'hud' : 'none'; });
    if (kind === 'end' && P.turbo && (rondes += 1) < 3 && await page.locator('#bossagain').count()) { await C.adv(read(P, 30), 'eindbaas: nog een ronde'); if (await page.locator('#bossagain').count()) { await tap(page, '#bossagain'); continue; } }
    if (kind === 'end' || kind === 'skip' || kind === 'none') { await shot('eindbaas-einde'); if (await page.locator('#bossdone').count()) { await C.adv(read(P, 40), 'eindbaas uitslag'); if (await page.locator('#bossdone').count()) await tap(page, '#bossdone'); /* else the class round took over */ } return { items: af, begonnen: n, kind }; }
    if (kind === 'pause') { await tap(page, '#bossresume'); continue; }
    if (kind === 'mail-review') { await C.adv(read(P, 30), 'nepmail uitleg'); await tap(page, '#bossmailnext'); continue; }
    n++; const wrong = P.boss.wrong && n % P.boss.wrong === 0; if (n === 2) await shot('eindbaas-vraag');
    if (kind === 'mail') { await shot('eindbaas-nepmail'); const signs = B.mail.parts.filter(p => p[3]).map(p => p[0]); for (const id of signs) { await C.adv(P.think + 1, 'teken'); const sel = `[data-act="boss-part"][data-v="${id}"]:not([aria-disabled="true"])`; if (!(await page.locator(sel).count())) break; /* the mail clock ran out: the review follows */ await tap(page, sel); if (id === signs.at(-1)) af++; } continue; }
    const q = norm2(await page.locator('#bq').textContent()); const it = B.items.find(x => norm2(x.text || x.prompt) === q); if (!it) throw new Error('boss item not found: ' + q);
    await C.adv(read(P, words(q) + 6) + P.think, `eindbaas ${it.type}`);
    if (await page.evaluate(() => { const e = document.querySelector('[data-boss]'); return !e || e.dataset.boss === 'end'; })) continue;
    await bossItem(page, it, !!wrong); af++;
  }
  throw new Error('boss: too many steps');
}

// The class round (version 1.2): on NU with the class, then five messages of 15 s. A pair answers when it has read the message and thought half a decision (the class
// reads along on the board); after 10 s it is too late. Returns how many it answered in time.
export async function playRonde(page, L, P, C, nu, shot = async () => {}) {
  const K = L.cycli.klasronde, V = K.leesSec + K.uitSec; let gen = 0; if (P.turbo) for (; gen < 80 && C.now() < nu - 25; gen++) { if (!gen) { if (!(await page.locator('#krgen').count())) break; await C.adv(P.think, 'nieuwe leerling openen'); await tap(page, '#krgen'); await shot('wachten-op-de-klas'); } await C.adv(read(P, words(await txt(page, '#krq')) + 6) + P.think, 'nieuwe leerling'); const a = await page.evaluate(() => window.E18_CYCLI12.wacht()); if (!(await page.locator('[data-kr="gen"][data-v]').count())) break; await tap(page, `[data-kr="gen"]${gen % 5 === 4 ? `:not([data-v="${a}"])` : `[data-v="${a}"]`}`); if (await page.locator('#krgennext').count()) { await C.adv(read(P, words(await txt(page, '#cyfb'))), 'waarom'); if (await page.locator('#krgennext').count()) await tap(page, '#krgennext'); } }
  await C.until(nu - 1, 'vinger boven de knop'); const out = { klaar: await page.locator('#nu').count() === 1, op: 0, gen }; if (!out.klaar) return out; await shot('klasronde-nu'); await C.until(nu + 0.3, 'NU'); await tap(page, '#nu'); const t0 = C.now() - K.reactieMs / 1000;
  for (let i = 0; i < K.vragen.length; i++) { const q = K.vragen[i], _ = await C.until(t0 + i * V + 0.2, 'bericht'), need = read(P, words(await txt(page, '.kr-post h2'))) + P.think / 2; if (!i) await shot('klasronde-bericht'); if (need < K.leesSec - 0.5) { await C.adv(need, `bericht ${i + 1}`); await tap(page, `[data-a="${i === 3 && P.wpm < 200 ? 3 - q.a : q.a}"]`); out.op++; } await C.until(t0 + i * V + K.leesSec + 1, 'uitslag'); if (!i) await shot('klasronde-uitslag'); }
  await C.until(t0 + K.vragen.length * V + 1, 'saldo'); await shot('klasronde-saldo'); return out;
}

// The words of a task without what playStep reads itself: the card, the rows and dates of a time line, the document, the chat and its answers.
export async function kopWoorden(page) { const n = async q => words(await txt(page, q)); return Math.max(0, await n('.cy-mis') - (await n('.cy-mis .vf-deck') + await n('.cy-mis .vl') + await n('.cy-mis .cy-doc') + await n('.cy-mis .cy-chat') + (await page.locator('.cy-mis .cy-chat').count() ? await n('.cy-mis .cy-opts') : 0))); }
// Start or end check: `right` of the four questions right (the control question always right), the rest the first wrong option.
export async function playCheck(page, L, right, P, C, phase) {
  const form = await page.locator('form[data-form="check"]').getAttribute('data-f'), qs = L.check[form];
  await C.adv(read(P, words(await txt(page, 'form[data-form="check"]'))) + P.think * qs.length, `${phase}check`);
  let k = 0;
  for (const Q of qs) { const ok = Q.control || k++ < right; const v = ok ? Q.correct : Q.options.find(o => o[0] !== Q.correct)[0]; await page.locator(`input[name="c-${Q.id}"][value="${v}"]`).check(); }
  const sub = page.locator('form[data-form="check"] button[type="submit"]'); try { await sub.click({ timeout: 5000 }); } catch (e) { await sub.evaluate(b => b.click()); } // a phone: the button can sit under the sticky bar
  return form;
}
