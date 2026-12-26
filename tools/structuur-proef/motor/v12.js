  // ===== Route 18 cycli v1.2 begin (concept-afwijking 13, versie 1.2, 23 Dec 2026): only with the lesson fields named below; nothing new is sent =====
  // ----- K4: Kort or Gewoon (cycli.kort.keuze and .taken). The pair chooses on the start screen, before the start check; the checks never change. Kort shows the same
  // task, cards, options and ids with fewer words (at most 20 before the first tap); a time line comes one card at a time. run().lees holds the choice; not sent. -----
  const KT = (CY && XC.kort) || {}, KV = KT.vast || { sec: 40 }, KTK = KT.taken || {}, KZ = KT.keuze || {};
  const cyKort = () => !!(S.run && S.run.lees === 'kort'), cyK = St => (cyKort() && St && KTK[St.id]) || null;
  const cyDeck = St => St.kind === 'lijn' ? St.rows.map(([id, x]) => ({ id, who: '', main: x, good: St.correct[id], why: St.why[id] })) : St.cards || [];
  const cyBak = St => St.kind === 'veeg' ? [St.left, St.right] : St.buckets || [];
  const cyEen = (St, s) => St.kind === 'veeg' || St.kind === 'kies' || (St.kind === 'lijn' && !!s.km); // one card at a time
  // ----- the letter of this device (26 Dec 2026): a opens the lesson in Kort, b in Gewoon, nothing else is different. Drawn once by chance and kept in this tab, so a
  // reload keeps it and nothing stays behind when the tab closes; a pair keeps the letter it started with (run().letter, also in a new tab within the hour). It is the last part of the version of every pupil event (plog: ...-81aa899-a), no new
  // field. ?letter=a or ?letter=b sets it (a teacher or a test); then it is not drawn and not kept. Read by tools/structuur-proef/vergelijk_letters.py. -----
  const CY_LETTER = (() => {
    if (!CY || cySolo) return ''; const ok = x => x === 'a' || x === 'b', f = String(params.get('letter') || '').toLowerCase(); if (ok(f)) return f;
    const v = ss.get('letter'); if (ok(v)) return v;
    const u = new Uint8Array(1); crypto.getRandomValues(u); const n = u[0] & 1 ? 'b' : 'a'; ss.set('letter', n); return n;
  })();
  const cyLetter = () => (S.run && S.run.letter) || CY_LETTER, cyStand = () => CY_LETTER === 'a' ? 'kort' : 'gewoon';
  function cyKeuze() { // Start opens the level of the letter; the small button under it starts in the other one. Enter in the field of the class code is Start.
    const k = cyStand(), o = k === 'kort' ? 'gewoon' : 'kort', w = x => `${esc(KZ[x][1])}${KZ[x][2] ? `<span class="cy-zegt">, ${esc(KZ[x][2])}</span>` : ''}`;
    return `<div class="cy-keuze"><button type="submit" class="cy-kz" data-lees="${k}" id="cy${k}"><b>${esc(KZ.start)}</b><span>${esc(KZ[k][0])}: ${w(k)}</span></button>
      <p class="cy-kzo"><button type="submit" class="btn ghost" data-lees="${o}" id="cy${o}"><span>${esc(KZ.of)} <b>${esc(KZ[o][0])}</b>: ${w(o)}</span></button></p><p class="note">${esc(KZ.zin)}</p></div>`;
  }
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('form[data-form="start"]'); if (f && CY) S.lees = (e.submitter && e.submitter.dataset.lees) || cyStand(); }, true);
  const cyKop = (St, K) => `<h2 class="cy-h2" id="cyq" tabindex="-1" data-w>${esc(K ? K.titel : St.title)}</h2>${K ? `<p class="cy-doe1" data-w>${esc(K.doe)}</p>` : St.lead ? `<p class="cy-lead">${esc(St.lead)}</p>` : ''}`;
  // A card in Kort: a diploma and a goal with an arrow, or one short line per sentence. The whole sentence is there for the voice and for a screen reader.
  function cyKortKaart(K, card) {
    const z = String((K.kaart || {})[card.id] || card.main), f = card.chip && (card.facts || [])[0];
    if (f) return `<div class="cy-kk"><h3 class="sr" id="cyc" tabindex="-1" data-w>${esc(z)}</h3><p class="cy-who" aria-hidden="true"><span class="cy-av">${esc(card.who[0])}</span> <b>${esc(card.who)}</b></p><p class="cy-pijl" aria-hidden="true"><span class="cy-chip">${esc(card.chip)}</span><svg viewBox="0 0 48 24"><path d="M2 12h40M32 3l11 9-11 9"/></svg><span class="cy-chip c2">${esc(f[1].replace('hbo-bachelor', 'hbo'))}</span></p><p class="cy-kw" aria-hidden="true">${esc(card.main.replace(/^wil naar /, ''))}</p></div>`;
    const q = z.match(/^([^:']+): '(.+)'$/), L1 = q ? [q[1] + ':', ...cyZinnen(q[2])] : cyZinnen(z);
    return `<h3 class="cy-main cy-km${L1.length > 1 ? ' multi' : ''}" id="cyc" tabindex="-1" data-w>${L1.map((x, i) => `<span${q && !i ? ' class="wie"' : ''}>${esc(x)}</span>`).join(' ')}</h3>`;
  }
  const cyZinnen = x => String(x).match(/[^.?!]+[.?!]+(?=\s|$)|[^.?!]+$/g).map(y => y.trim()).filter(Boolean);
  // ----- help: support words after the first mistake, and "Even samen kijken" (one card at a time) for a pair that is stuck: no tap for 40 seconds, or two
  // mistakes in one task. In Kort the same cards are always free (Steun); in Gewoon looking before you are stuck costs the star (Terugkijken). -----
  function cyMis(St, s) { s.miss = (s.miss || 0) + 1; const c = run().cy; if (s.miss >= 2 && c.ph === 'step' && !c.peeked[St.id]) c.vast = St.id; }
  function cySteun(St, s) {
    const K = KTK[St.id]; if (!K || !s.miss || s.done || run().cy.ph !== 'step') return ''; const per = s.redo && K.steunBij && K.steunBij[s.queue[s.i]], L1 = per ? [per] : !cyKort() && K.steunGewoon ? K.steunGewoon : K.steun || [];
    return L1.length ? `<ul class="cy-steun" id="cysteun">${L1.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  }
  const cyKaarten = St => { const R = (cyM().sum || { rows: [] }).rows, K = KTK[St.id] || {}; return (K.kijk || R.map((x, i) => i)).map(x => typeof x === 'number' ? R[x] : x).filter(Boolean); };
  function cyKijkVan(St) { const K = KTK[St.id] || {}, s = cyS(St.id); return K.bij && s.queue ? K.bij[s.queue[s.i]] || 0 : 0; }
  function cyKijkHtml() {
    const c = run().cy, St = cyStep(), A = St ? cyKaarten(St) : [], i = Math.min(c.pi || 0, A.length - 1), X = A[i]; if (!X) return '';
    const seen = c.pn || 1, last = seen >= A.length;
    return `<div class="cy-dlg" id="cydlg"><div class="cy-dlgbox cy-kijk" role="dialog" aria-modal="true" aria-labelledby="cypeekh"><h2 id="cypeekh" tabindex="-1">${esc(KV.titel)}</h2><p class="cy-kijkz"><span class="cy-dots" aria-hidden="true">${A.map((x, j) => `<i class="${j === i ? 'now' : ''}"></i>`).join('')}</span> ${esc(KV.zin)}${c.pv ? '' : ' ' + CYS.peekUsed}</p>
      <div class="cy-kijkk" id="cykijkk" tabindex="-1" data-w2><b>${esc(X[0])}</b><p>${X[1].map(x => `<span class="cy-tg">${esc(x)}</span>`).join(' ')}</p>${X[2] ? `<p class="cy-kijkn">${esc(X[2])}</p>` : ''}</div>
      <div class="row">${cyZeg(true)}${last ? '' : `<button type="button" class="btn" data-cy="kijk-next" id="cykijkn">${esc(KV.knop)}</button>`}<button type="button" class="btn esc-go" data-cy="peek-close" id="cypeekx">${CYS.peekClose}</button></div></div></div>`;
  }
  let cyLastTap = 0; const cyTap = () => { cyLastTap = now(); };
  ['pointerdown', 'keydown', 'input'].forEach(k => document.addEventListener(k, cyTap, true));
  function cyVastTick(c) { // from cyTick, 4 times a second: shows the button in the header without a render, so the focus stays where it is
    if (c.ph !== 'step' || c.peek || c.vast) return; const St = cyStep(), s = cyS(St.id); if (s.done || c.peeked[St.id] || now() - Math.max(cyLastTap, s.t0 || 0) < KV.sec * 1000) return;
    c.vast = St.id; const b = document.getElementById('cykijk'), p = document.getElementById('cypeek'); if (b) { b.hidden = false; if (document.activeElement === p) b.focus({ preventScroll: true }); } if (p) p.hidden = true; cyLive(KV.titel); saveRun();
  }
  // ----- the voice: only a Dutch voice that lives on this device (localService); without one every button and the words about it are gone (html.cy-stem) -----
  const cyStem = (() => {
    const Y = window.speechSynthesis; let v = null, on = false;
    const pick = () => { try { v = Y ? Y.getVoices().find(x => /^nl/i.test(x.lang) && x.localService) || null : null; } catch (e) { v = null; } document.documentElement.classList.toggle('cy-stem', !!v); };
    const label = () => document.querySelectorAll('.cy-zeg span').forEach(b => { b.textContent = on ? CYS.zegStop : CYS.zeg; });
    const stop = () => { if (!on) return; on = false; try { Y.cancel(); } catch (e) { /* no voice */ } label(); };
    const say = x => { if (!Y || !v) return; if (on) return stop(); const A = String(x).match(/[^.?!]+[.?!]*/g) || []; if (!A.length) return; try { Y.cancel(); on = true; label();
      A.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p.trim()); u.voice = v; u.lang = v.lang; u.rate = .9; if (i === A.length - 1) { u.onend = stop; u.onerror = stop; } Y.speak(u); }); } catch (e) { on = false; label(); } };
    if (CY && Y) { pick(); try { if (Y.addEventListener) Y.addEventListener('voiceschanged', pick); else Y.onvoiceschanged = pick; } catch (e) { /* no voices here */ } setTimeout(pick, 1500); window.addEventListener('pagehide', stop); }
    return { say, stop, on: () => on, has: () => !!v };
  })();
  const cyZeg = K => K ? `<button type="button" class="cy-zeg" data-cy="zeg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg><span>${CYS.zeg}</span></button>` : '';
  // the row under a task: read aloud (Kort), the help button and the switch Kort
  const cyLeesBtn = () => `<button type="button" class="btn ghost small cy-lees" data-cy="lees" id="cylees" aria-pressed="${cyKort()}" title="${esc(CYS.leesTip)}">${CYS.leesL}</button>`;
  function cyTools(c) {
    const St = c.ph === 'step' && !c.timeUp ? cyStep() : null, vast = St && c.vast === St.id, open = (St && !cyS(St.id).done) || (c.ph === 'recall' && !c.rc) || ((c.ph === 'turbo' || c.ph === 'free') && !cyS(cyStep().id).done);
    return `<div class="cy-tools">${open ? cyZeg(cyKort()) : ''}${St ? `<button type="button" class="btn ghost small cy-peekb" data-cy="peek" id="cypeek"${vast ? ' hidden' : ''}>${cyKort() ? CYS.peekKort : `${CYS.peek} <small>${CYS.peekCost}</small>`}</button>` : ''}${cyLeesBtn()}</div>`;
  }
  function cyZegTekst() { // the card in the dialog, else the task and its answers
    const D = document.querySelector('#cydlg [data-w2]'), dot = x => /[.?!:]$/.test(x) ? x : x + '.', cl = e => dot(e.textContent.replace(/\s+/g, ' ').trim());
    if (D) return [...D.querySelectorAll('b,.cy-tg,.cy-kijkn')].map(cl).join(' ');
    const M = app.querySelector('.cy-mis'); if (!M) return ''; const o = [...M.querySelectorAll('.cy-opt:not([disabled]),.cy-lt')].map((e, i) => `${i + 1}: ${cl(e)}`), v = [...M.querySelectorAll('.cy-kb')].map(cl);
    return [...M.querySelectorAll('[data-w]')].map(cl).concat(o, v).join(' ');
  }
  // ----- "Jullie liggen voor" (cycli.extra): one reward for a pair with time left after its lock. One row of extra work (the fake mail of mission 2, the Turbo, the
  // two-rule cases, then pupils that the page makes), no rules in view, and always the same prize: 5 seconds more for the boss for each one that is right
  // at once, at most 15 per mission. Replaces the separate blocks of 1.1. The Turbo sends its answer as before (its star is the 5 seconds); the rest sends nothing. -----
  const EX = CY && XC.extra ? XC.extra : null, GEN = EX ? EX.gen : null;
  function cyExWin(ok, star) { const r = run(), c = r.cy; c.exn = (c.exn || 0) + 1; if (!ok) return 'nee'; if ((c.exs || 0) >= EX.cap && !star) return 'vol'; c.exs = (c.exs || 0) + EX.sec; if (!star) r.cyX = (r.cyX || 0) + EX.sec; return 'ja'; }
  const cyExNext = c => { const M = cyM(), F = M.free; return c.short ? 'gen' : F && !(c.st[F.id] && c.st[F.id].done) ? 'free' : M.turbo && c.turbo !== 'done' ? 'turbo' : cySpoedNext(c) ? 'spoed' : 'gen'; };
  function cyVoorHtml(c) {
    if (!EX || (c.endAt && c.endAt - now() < EX.minSec * 1000)) return ''; const M = cyM();
    if (c.short && c.tweede !== 'done') { const k = M.steps.findIndex((x, i) => i !== M.shortStep); if (k >= 0 && c.endAt - now() >= 60000) return `<section class="cy-turbo cy-voor" id="cyvoor"><p><b>${esc(CYS.tweedeQ)}${k + 1}.</b></p><button type="button" class="btn esc-go" data-cy="tweede" id="cytweede">${esc(CYS.tweedeGo)}</button></section>`; }
    if (c.short && c.tweede !== 'done') return ''; // a pair in the short form is not ahead
    return `<section class="cy-turbo cy-voor" id="cyvoor"><p>${c.exn ? `${cyExN(c)}${(c.exs || 0) >= EX.cap ? ` ${esc(EX.vol)}` : ''}<small>${esc(EX.maatje)}</small>` : `<b>${esc(EX.titel)}</b> ${esc(EX.zin)}`}</p><button type="button" class="btn esc-go" data-cy="extra" id="cyextra">${esc(c.exn ? EX.nog : EX.knop)}</button></section>`;
  }
  const cyExN = c => `<b class="cy-exn" id="cyexn">+${c.exs || 0} s</b> <span class="cy-exl">voor de eindbaas</span>`, cyExKop = (c, x) => `<p class="cy-turbok"><span>${esc(x)}</span>${cyExN(c)}</p>`;
  function cyExtra() {
    const c = run().cy, k = cyExNext(c); if (c.ph !== 'open' || c.timeUp) return; c.last = null; c.ph = k === 'gen' ? 'extra' : k;
    if (k === 'free' || k === 'turbo') cyInit(cyStep()); else if (k === 'spoed') { c.spi = cySpoedNext(c).id; c.spsel = ''; c.spa = null; } else c.gen = { it: genMake(), hold: false, last: null };
    render('#cyq');
  }
  // the pupils of the last kind: after case 1 and 2 only the rule about diplomas (two buttons), later diploma and date (five); every answer is about as often right
  function genMake(prev) {
    const X = GEN, kort = run().ri < 2, K = X.kort, pick = a => a[Math.floor(Math.random() * a.length)], A = kort ? K.answers : X.answers, G = kort ? X.goals.filter(g => K.goals.includes(g[0])) : X.goals, want = pick(A)[0]; let it = null;
    for (let i = 0; i < 400; i++) { const dip = pick(X.dips), g = pick(G), dt = pick(X.dates), D = ((X13.transfer || {}).dates || []).find(x => x[0] === g[2]); if (X.skip.some(([a, b]) => a === dip[0] && b === g[0]) || !D) continue;
      const fits = g[3].includes(dip[0]), late = dt[1][0] > D[2][0] || (dt[1][0] === D[2][0] && dt[1][1] > D[2][1]), a = !fits ? 'om' : kort ? 'ja' : late ? 'laat' : g[2], who = pick(X.names);
      it = { a, who, dip: dip[0], q: `${who} ${dip[1]}. ${who} kiest ${kort ? K.text[g[0]] : g[1]}. ${kort ? K.q : `Vandaag is het ${dt[0]}.`}`, why: a === 'om' ? X.why.om[dip[0]] || '' : kort ? K.why[dip[0]] : X.why[g[2]], kort };
      if (a === want && (!prev || who !== prev.who)) break; }
    return it;
  }
  const genOpts = (w, act) => `<div class="cy-opts" role="group" aria-label="${t('answers')}">${(w.it.kort ? GEN.kort.answers : GEN.answers).map(([v, x]) => `<button type="button" class="cy-opt${w.hold && v === w.it.a ? ' v13-good' : ''}" ${act}="gen" data-v="${esc(v)}"${w.hold ? ' disabled' : ''}>${esc(x)}</button>`).join('')}</div>`;
  function genAns(v) { const c = run().cy, w = c.gen; if (c.ph !== 'extra' || !w || w.hold) return; const ok = w.it.a === v, ex = cyExWin(ok); w.last = { ok, why: ok ? w.it.why : cyGenFout(w.it, v), v, ex }; v13Snd(ok ? 'right' : 'wrong'); if (ok) w.it = genMake(w.it); else w.hold = true; render(ok ? '#cyq' : '#cygennext', true); if (!ok) inView('#cygennext'); }
  function cyGenHtml(c) {
    const w = c.gen, it = w.it, fb = w.last ? `<div class="cy-fb ${w.last.ok ? 'ok' : 'no'}" id="cyfb" role="status"><p><b>${esc(w.last.ok ? CYS.ok : CYS.no)}</b> ${esc(w.last.why)}${w.last.ex === 'ja' ? ` <span class="cy-star">${esc(CYS.extraOk)}</span>` : ''}</p></div>` : '';
    return `${cyExKop(c, CYS.genK)}${w.last && w.last.ok ? fb : ''}<h2 class="cy-h2 cy-genq" id="cyq" tabindex="-1">${esc(it.q)}</h2>${genOpts(w, 'data-cy')}
      ${w.hold ? fb : ''}<div class="row">${w.hold ? `<button type="button" class="btn esc-go" data-cy="gen-next" id="cygennext">${esc(CYS.next)}</button>` : ''}<button type="button" class="btn ghost" data-cy="gen-stop" id="cygenstop">${esc(EX.stop)}</button></div>${it.kort ? '' : `<p class="note">${esc(GEN.note)}</p>`}`;
  }
  // ----- Gok eerst per pair (cycli.gok, 26 Dec 2026): the question of the board stands on Kijk naar het bord. The pair picks 1 or 2, then Zeker or Gok, and then the guess
  // stays. The start code comes after the answer on the board, so the result shows on the first screen of the mission: seconds more or less for the boss. Being
  // sure pays from a chance of 5 in 8; together it never costs more than `bodem`. Nothing is sent: in `answer` a guess would count as an answer to a puzzle. -----
  const GK = (CY && XC.gok) || null, cyGok = i => ((S.run && S.run.gok) || [])[i] || null, cyGokSom = r => ((r && r.gok) || []).reduce((x, g) => x + ((g && g.s) || 0), 0);
  function cyGokHtml(i) {
    const c = run().cy, Q = cyM().guess, g = cyGok(i); if (!GK || !Q || !c) return '';
    if (g) return `<p class="cy-gokt" id="cygok" tabindex="-1">${esc(GK.ligt)} <b>${g.a + 1}, ${esc(Q.a[g.a])}</b> (${esc((g.z === 'z' ? GK.zeker : GK.gokt)[0].toLowerCase())}). <small>${esc(GK.straks)}</small></p>${i === 0 && GE ? `<p class="cy-cue" id="cygeredr">${esc(GE.vooraf)}</p>` : ''}`; // the rule of the counter, before the first mission, while the pair waits
    return `<div class="cy-gok" id="cygok" role="group" aria-labelledby="cygokq"><p id="cygokq" tabindex="-1"><b>${esc(GK.kop)}</b> ${esc(cyKort() ? Q.kort : Q.q)}</p>
      <div class="cy-gok2">${Q.a.map((x, j) => `<button type="button" class="cy-opt" data-cy="gok-a" data-v="${j}" aria-pressed="${c.ga === j}"><b class="cy-gn">${j + 1}</b> ${esc(x)}</button>`).join('')}</div>
      <div class="cy-gok2 zg">${[['z', GK.zeker], ['g', GK.gokt]].map(([z, [b, x]]) => `<button type="button" class="btn esc-go${z === 'g' ? ' v13-gok' : ''}" data-cy="gok-z" data-v="${z}"${c.ga == null ? ' disabled' : ''}>${esc(b)} <small>${esc(x)}<span class="sr"> ${esc(GK.voet)}</span></small></button>`).join('')}</div></div>`;
  }
  function cyGokTik(a, v) {
    const r = run(), c = r.cy; if (!GK || c.ph !== 'watch' || cyGok(r.ri)) return;
    if (a === 'gok-a') { c.ga = Number(v) ? 1 : 0; return render(`[data-cy="gok-a"][data-v="${c.ga}"]`, true); }
    if (c.ga == null) return; (r.gok = r.gok || [])[r.ri] = { a: c.ga, z: v === 'z' ? 'z' : 'g' }; cyTone(990, .06); render('#cygok', true); cyLive(GK.straks);
  }
  function cyGokUit() { // the mission starts (cyBegin): the board gave the answer
    const r = run(), g = cyGok(r.ri); if (!GK || !g || g.s != null) return;
    g.ok = g.a === cyM().guess.right; g.s = g.ok ? (g.z === 'z' ? GK.goed : GK.gok) : g.z === 'z' ? -Math.max(0, Math.min(GK.fout, GK.bodem + cyGokSom(r))) || 0 : 0; r.cy.gz = true;
  }
  function cyGokRegel(c) { // on the first screen of the mission, until the first answer
    const g = c.gz && cyGok(run().ri); if (!g) return ''; const s = c.ph === 'step' && !c.rc && c.k === (c.short ? cyM().shortStep || 0 : 0) ? cyS(cyStep().id) : null;
    if (!(c.ph === 'recall' && !c.rc) && !(s && !s.i && !s.tries && !s.redo && !s.done)) return '';
    return `<p class="cy-gokuit ${g.ok ? 'ok' : 'no'}" id="cygokuit" role="status">${g.s ? `<b class="cy-gs">${g.s > 0 ? '+' : '−'}${Math.abs(g.s)} s</b> ` : ''}${esc(GK.uit[(g.z === 'z' ? 'z' : 'g') + (g.ok ? 'g' : 'f')])}</p>`;
  }
  // ----- taps of this block (the others are in cycli.js) -----
  document.addEventListener('click', e => {
    if (!CY || !S.run || (S.view !== 'brief' && S.view !== 'mis')) return; const b = e.target.closest && e.target.closest('[data-cy]'), c = run().cy; if (!b || b.disabled || !c) return; const a = b.dataset.cy, v = b.dataset.v;
    if (a === 'lees') { const r = run(); r.lees = cyKort() ? 'gewoon' : 'kort'; S.lees = r.lees; Object.entries(c.st || {}).forEach(([id, s]) => { if ('km' in s && !s.done && !s.tries && !Object.keys(s.first).length && !Object.keys((s.line || {}).put || {}).length) s.km = cyKort(); }); return render('#cylees', true); }
    if (S.view === 'brief' && (a === 'gok-a' || a === 'gok-z')) return cyGokTik(a, v);
    if (S.view !== 'mis') return;
    if (a === 'zeg') return cyStem.say(cyZegTekst());
    if (a === 'kijk') return cyPeek(true, true);
    if (a === 'kijk-next') { const n = cyKaarten(cyStep()).length; c.pi = ((c.pi || 0) + 1) % n; c.pn = (c.pn || 1) + 1; return render('#cykijkk', true); }
    if (a === 'extra') return cyExtra();
    if (a === 'tweede' && c.ph === 'open' && c.short && !c.timeUp) { const M = cyM(); c.k = M.steps.findIndex((x, i) => i !== M.shortStep); c.tweede = 'nu'; if (run().cyRes && run().cyRes[run().ri]) run().cyRes[run().ri].begon = true; c.ph = 'step'; c.last = null; cyInit(M.steps[c.k]); return render('#cyq'); }
    if (a === 'gen') return genAns(v);
    if (a === 'gen-next' && c.ph === 'extra' && c.gen.hold) { c.gen = { it: genMake(c.gen.it), hold: false, last: null }; return render('#cyq', true); }
    if (a === 'gen-stop' && c.ph === 'extra') { c.ph = 'open'; return render('#cyh2'); }
  });
  function cyPost12(v) { cyStem.stop(); if (v === 'brief' || v === 'mis') cyRol(); } // after every render: a new screen never keeps reading the old one
  // ----- K2: the counter Gered (cycli.gered) and De spijtbalie (mission 4, cycli.spijt). The counter is worked out from what the pair did, never added up. Since 26 Dec 2026
  // it pays for the first try, not for a lock that opened in time (somebody who taps without reading opens every lock): in mission 1 to 3 each task is worth its share of the
  // case, all of it right at once, a half after one mistake, nothing after more; in mission 4 every student it sent back to the right day at once. A task that the pair did
  // not get to is nothing, a skipped mission too. test/sim-gered.mjs reads cyDeel from this file and plays a guesser, a middle and a strong pair with it. -----
  const GE = (CY && XC.gered) || null, SP = (CY && XC.spijt) || null, cySpijtId = SP ? XC.missions[3].steps[0].id : '', cyEuro = n => '€ ' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
  function cyDeel(St, s) { // the share of one task: from the first answer (firstChoice, as in the event), so a second round changes nothing
    const f = [].concat(s.firstChoice === undefined ? [] : s.firstChoice), goed = St.cards ? St.cards.map(x => x.id + '-' + x.good) : St.rows ? St.rows.map(([id]) => id + '-' + St.correct[id]) : [].concat(St.correct), mis = f.filter(x => !goed.includes(x)).length;
    // every place holds one row (the route of Lina): two rows in each other's place are one mistake. Tik: a wrong line, or a line too few. One answer (chat): a second try is a mistake, more is nothing.
    const n = !f.length ? 9 : St.rows && St.rows.length === St.buckets.length ? Math.ceil(mis / 2) : St.kind === 'tik' ? Math.max(mis, goed.length - (f.length - mis)) : St.kind === 'chat' ? (s.right ? s.tries - 1 : 9) : mis;
    return n === 0 ? 1 : n === 1 ? .5 : 0;
  } // end cyDeel
  function cyDeelZet(St, s) { const r = run(), c = r.cy; if (!GE || c.ph !== 'step' || c.tweede) return; const D = r.cyDeel = r.cyDeel || {}, X = D[r.ri] = D[r.ri] || { van: c.short ? 1 : cyM().steps.length, q: {} }; X.q[St.id] = cyDeel(St, s); }
  const cyZaakDeel = (r, i) => { const X = (r.cyDeel || {})[i]; return X ? Object.values(X.q).reduce((a, b) => a + b, 0) / X.van : 0; };
  function cyGered() { const r = S.run, o = { euro: 0, jaar: 0, n: 0 }; if (!GE || !r) return o; o.n = Object.keys(r.cyTerug || {}).length;
    GE.zaken.forEach((z, i) => { const k = z.perKaart ? o.n : cyZaakDeel(r, i); o.euro += z.euro * k; o.jaar += z.jaar * k; }); o.euro = Math.round(o.euro); return o; }
  const cyJaar = x => { const h = Math.floor(x), q = ['', '¼', '½', '¾'][Math.round((x - h) * 4)] || ''; return `${h || !q ? h : ''}${q} jaar`; };
  const cyWat = g => [g.euro ? cyEuro(g.euro) : '', g.jaar ? cyJaar(g.jaar) : ''].filter(Boolean).join(' en ');
  const cyGeredHtml = () => { if (!GE) return ''; const g = cyGered(); return `<p class="cy-gered" id="cygered"><small>${esc(GE.teller)}</small><b id="cyge">${cyEuro(g.euro)}</b><b id="cygj">${cyJaar(g.jaar)}</b></p>`; };
  // the moment on the lock: one price tag with what this case saved, and the rule when it was not everything. Nothing saved: no tag, only how it does count (not on a half lock)
  function cyRedHtml(c, half) {
    const r = run(), i = r.ri, z = GE && GE.zaken[i]; if (!z) return ''; const s = c.st[cySpijtId], n = z.perKaart ? cyGered().n : 0, m = s && s.ids ? s.ids.length : n, k = z.perKaart ? n : cyZaakDeel(r, i), vol = z.perKaart ? n > 0 && n === m : k === 1;
    if (!k) return half ? '' : `<div class="cy-red" id="cyred"><p class="cy-redr" id="cyredr">${esc(GE.niets)}</p></div>`;
    return `<div class="cy-red" id="cyred"><p class="cy-kaartje">${esc(v13Fill(GE.op, { wat: cyWat({ euro: z.euro * k, jaar: z.jaar * k }) }))}</p>${half && !z.perKaart ? '' : `<p>${esc(v13Fill(z.wie, { n, m }))}</p>`}<p class="cy-redr" id="cyredr">${esc(vol ? GE.alles : z.perKaart ? GE.regelKaart : GE.regel)}</p></div>`;
  }
  const cyBon = (St, K, card) => SP && St.id === cySpijtId && !K ? `<p class="cy-bon"><span>${esc(SP.wanneer)}. Rekening van ${esc(card.who)}:</span> <b>${esc(SP.rekening)}</b></p>` : '';
  const cyTerugFb = (St, s) => SP && St.id === cySpijtId && s.fb && s.fb.ok ? `<p class="cy-fb ok cy-terug" id="cyfb" tabindex="-1"><b class="cy-toen">${esc(SP.toen)}</b> ${esc(s.fb.text)}</p>` : '';
  function cyRol() { // the counter rolls from what the screen showed last to what it is now
    const r = S.run, e = document.getElementById('cyge'), j = document.getElementById('cygj'); if (!r || !e || !GE) return; const g = cyGered(), was = r.cyToon || { euro: 0, jaar: 0 }; if (was.euro === g.euro && was.jaar === g.jaar) return; r.cyToon = { euro: g.euro, jaar: g.jaar };
    const P0 = document.getElementById('cygered'); if (RM()) return; P0.classList.add('pop'); if (was.euro === g.euro) return; const t0 = performance.now(), van = was.euro; e.textContent = cyEuro(van);
    const step = x => { const k = Math.min(1, Math.max(0, (x - t0) / 700)); if (!e.isConnected) return; e.textContent = cyEuro(van + (g.euro - van) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); setTimeout(() => { if (e.isConnected) e.textContent = cyEuro(g.euro); }, 900);
  }
  // the end line above the own step: what the pair saved, then the pupil
  const cyEindHtml = () => { if (!GE) return ''; const w = cyWat(cyGered()); return `<p class="cy-eind" id="cyeind">${esc(w ? v13Fill(GE.eind, { wat: w }) : GE.eindNul)}</p>`; };
  // ----- K8: the explanation after a mistake belongs to the wrong answer that was chosen (cycli.fout), in every mission, extra and in the boss -----
  const FO = (CY && XC.fout) || {};
  function cyWaarom(St, id, v, card) { const spoed = !id && FO.spoed && FO.spoed[St.id], X = spoed || (FO[St.id] || {})[id] || {}, x = X[v] || X['*'] || card.why; return SP && St.id === cySpijtId && card.who && !cyS(St.id).redo ? `${x} ${card.who} komt zo terug.` : x; }
  const cyBelFout = (v, C) => ((FO.bel || {})[cyRoom().id] || {})[v] || C.fix;
  function cyGenFout(it, v) { const X = FO.extra || {}, a = it.a, k = it.kort ? (v === 'om' ? X.omNee : X.ja) : a === 'om' ? X.diploma : v === 'om' ? X.om : a === 'laat' ? X.voorbij : v === 'laat' ? X.laat : X[v]; return `${k || ''} ${it.why}`.trim(); }
  function cyBaasFix(it) { // the first wrong choice in the order of the question; nothing wrong chosen, but something missed: the fix of the question
    const X = (FO.baas || {})[it.id]; if (!X || !BS) return it.fix; if (it.type === 'tap') { const v = (BS.sel.tap || []).find(x => !it.correct.includes(x)); return (v && X[v]) || it.fix; }
    const put = it.type === 'line' ? (BS.sel.line || {}).put || {} : BS.sel.sort || {}, r = it.rows.find(([id]) => put[id] !== it.correct[id]); return (r && (X[r[0]] || {})[put[r[0]]]) || it.fix;
  }
  // ----- K3: the class round (cycli.klasronde). Board and laptops have no connection: everybody taps on NU together, then every screen works out by itself which message
  // is there (krStand is the same function as on the board). The clock is performance.now(), so a change of the computer's clock does not matter; after a reload it goes
  // on from the time of day. It stands between the boss and the end screen (view 'win', run().kr); a pair still in the boss goes there by itself (after.bossEndSec).
  // Nothing is sent; the answers stay in this tab. -----
  const KR = (CY && XC.klasronde) || null, KRV = KR ? KR.leesSec + KR.uitSec : 15, KRN = KR ? KR.vragen.length : 0, KP = Object.assign({ klasronde: 2010, eindscherm: 2115, nabespreken: 2160, strook: 2310, laatzien: 2610, einde: 2700, baasVoor: 4 }, XC.plan || {});
  const krStand = sec => sec < 0 ? { k: -1, fase: 'wacht' } : sec >= KRV * KRN ? { k: KRN, fase: 'klaar' } : { k: Math.floor(sec / KRV), fase: sec % KRV < KR.leesSec ? 'lees' : 'uit', over: Math.max(0, KR.leesSec - sec % KRV) };
  const cyPlanAt = k => cyBossEnd() + (KP[k] - KP.klasronde + KP.baasVoor) * 1000; // the moment of the board's plan on this laptop's clock
  let krPerf = null, krWas = ''; const krS = () => { const r = run(); return r.kr || (r.kr = { t0: 0, van: 0, keus: [] }); };
  const krSec = () => { const x = krS(); if (!x.t0) return null; if (krPerf == null) krPerf = performance.now() - (now() - x.t0); return (performance.now() - krPerf) / 1000; };
  const cyRondeOn = r => !!KR && !!r && !r.krKlaar && !r.solo, cyRondeStand = () => { if (!S.run || S.view !== 'win' || !cyRondeOn(S.run)) return null; const s = krSec(); return s == null ? { k: -1, fase: 'start' } : krStand(s); };
  const KRT = { ding: 'Doen', niet: 'Niet doen', goed: 'Goed! Klap op tafel.', fout: 'Deze keer niet.', laat: 'Te laat. Volgende!', wachtH: 'Straks: de klasronde.', wacht: 'Kijk naar het bord. Tik pas als daar NU staat.', bord: 'Kijk naar het bord.', terug: 'Te vroeg getikt? Terug naar NU', voorbij: 'Is de klasronde voorbij? Ga door', loopt: 'De klasronde loopt al.', kai: 'Kai', daar: 'Daar komt bericht', bezig: 'Kies samen.', gen: 'Nog tijd? Help een nieuwe leerling', genWeg: 'Straks gaat dit scherm vanzelf naar de klasronde.' };
  // a message that the pair missed (came in late, or no answer in time) is not right and costs nothing: only a wrong answer costs Kai money
  function krTel(n) { const x = krS(); let goed = 0, fout = 0; for (let i = x.van; i < Math.min(n, KRN); i++) { if (x.keus[i] === KR.vragen[i].a) goed++; else if (x.keus[i]) fout++; } return { goed, fout, van: KRN - x.van, saldo: KR.saldo - KR.foutKost * fout }; }
  function cyRondeView(r) {
    const sec = krSec(), st = sec == null ? null : krStand(sec), x = krS(), T1 = krTel(!st ? 0 : st.fase === 'lees' ? st.k : st.fase === 'uit' ? st.k + 1 : KRN), kop = `<header class="cy-top cy-krkop"><h1 id="v13endh" tabindex="-1">Klasronde</h1><p class="cy-gered" id="krsaldo"><small>${KRT.kai}</small><b>${cyEuro(T1.saldo)}</b></p></header>`;
    const nrs = (van, lab) => `<div class="kr-nrs" role="group" aria-label="${esc(KR.start.laat)}">${KR.vragen.map((q, i) => i < van ? '' : `<button type="button" class="kr-nr" data-n="${i}">${i + 1}</button>`).join('')}</div>`;
    let body = '';
    if (!st && r.wg && now() < cyBossEnd() - 1000) body = krGenHtml(r.wg);
    else if (!st) { const los = now() < cyBossEnd() - 1000, laat = now() > cyPlanAt('klasronde') + 25000, g = cyWat(cyGered());
      body = `<section class="card kr kr-start"><h2 id="krq" tabindex="-1">${esc(laat ? KRT.loopt : KR.start.kop)}</h2><p>${esc(los ? KRT.wacht : laat ? KR.start.laat : KR.start.zin)}</p><button type="button" class="kr-nu" id="nu">${esc(KR.start.knop)}</button>${laat ? nrs(0) : `<p class="note">${esc(KR.start.laat)}</p>${nrs(1)}`}${los && g ? `<p class="note">Gered: ${esc(g)}.</p>` : ''}${los && GEN && cyBossEnd() - now() > 20000 ? `<button type="button" class="btn esc-go" data-kr="gen" id="krgen">${esc(KRT.gen)}</button>` : ''}
        <button type="button" class="btn ghost small" data-kr="door" id="krdoor"${now() > cyPlanAt('klasronde') + 60000 ? '' : ' hidden'}>${esc(KRT.voorbij)}</button></section>`; }
    else if (st.fase === 'wacht') body = `<section class="card kr mid"><h2 id="krq" tabindex="-1">${esc(KRT.daar)} 1</h2></section>`;
    else if (st.fase === 'klaar') body = `<section class="card kr mid${T1.goed * 2 > T1.van ? ' win' : ''}"><h2 id="krq" tabindex="-1">${esc(KR.laptopSlot.replace('€ {saldo}', cyEuro(T1.saldo)).replace('{goed}', T1.goed).replace('van de ' + KRN, 'van de ' + T1.van))}</h2><p class="kr-bord">${esc(KRT.bord)}</p></section>`;
    else { const q = KR.vragen[st.k], k = x.keus[st.k], ok = k === q.a, pt = `<ol class="kr-pt" aria-hidden="true">${KR.vragen.map((y, i) => `<li class="${i === st.k && st.fase === 'lees' ? 'nu' : i < x.van || i > st.k || !x.keus[i] ? '' : x.keus[i] === y.a ? 'ok' : 'no'}">${i + 1}</li>`).join('')}</ol>`;
      body = st.fase === 'lees' ? `<section class="card kr kr-msg">${pt}<div class="kr-tik" aria-hidden="true"><i id="krtik"></i></div><div class="kr-post kr-${esc(q.app || 'chat')}"><p class="kr-van">${esc(q.van)}</p><h2 id="krq" tabindex="-1">${esc((cyKort() && KT.ronde && KT.ronde[st.k]) || q.tekst)}</h2></div><div class="kr-2" role="group" aria-label="${esc(KRT.bezig)}"><button type="button" class="kr-k" data-a="1" aria-pressed="${k === 1}">${KRT.ding}</button><button type="button" class="kr-k" data-a="2" aria-pressed="${k === 2}">${KRT.niet}</button></div></section>`
        : `<section class="card kr kr-uit ${ok ? 'win' : 'mis'}">${pt}<h2 id="krq" tabindex="-1">${esc(ok ? KRT.goed : k ? KRT.fout : KRT.laat)}</h2><p class="kr-ant"><b>${q.a === 1 ? KRT.ding : KRT.niet}.</b> ${esc(q.zin)}</p></section>`; }
    return kop + body + (st && st.fase !== 'klaar' ? `<p class="kr-terug"><button type="button" class="btn ghost small" data-kr="terug" id="krterug">${esc(KRT.terug)}</button></p>` : '');
  }
  // a pair that is done before the class round: the same new pupils as after a mission, until the board calls; no prize, nothing sent
  function krGenHtml(w) { const fb = w.last ? `<div class="cy-fb ${w.last.ok ? 'ok' : 'no'}" id="cyfb" role="status"><p><b>${esc(w.last.ok ? CYS.ok : CYS.no)}</b> ${esc(w.last.why)}</p></div>` : '';
    return `<section class="card kr kr-gen"><p class="cy-turbok"><span>${esc(CYS.genK)}</span><b class="cy-exn" id="krgenn">${w.n}</b> <span class="cy-exl">geholpen</span></p>${w.last && w.last.ok ? fb : ''}<h2 class="cy-genq" id="krq" tabindex="-1">${esc(w.it.q)}</h2>${genOpts(w, 'data-kr')}${w.hold ? fb + `<button type="button" class="btn esc-go" data-kr="gen-next" id="krgennext">${esc(CYS.next)}</button>` : ''}<p class="note">${esc(GEN.note)} ${esc(KRT.genWeg)}</p></section>`; }
  function krGen(a, v) { const r = run(), w = r.wg; if (a === 'gen' && v == null) { r.wg = { it: genMake(), hold: false, last: null, n: 0 }; return render('#krq'); } if (!w) return;
    if (a === 'gen' && !w.hold) { const ok = w.it.a === v; w.last = { ok, why: ok ? w.it.why : cyGenFout(w.it, v) }; v13Snd(ok ? 'right' : 'wrong'); if (ok) { w.n++; w.it = genMake(w.it); } else w.hold = true; return render(ok ? '#krq' : '#krgennext', true); }
    if (a === 'gen-next' && w.hold) { w.hold = false; w.last = null; w.it = genMake(w.it); return render('#krq', true); } }
  function krZet(k) { const x = krS(); x.t0 = now() - KR.reactieMs - k * KRV * 1000; krPerf = performance.now() - KR.reactieMs - k * KRV * 1000; if (!x.keus.length) x.van = k; else x.van = Math.min(x.van, k); krWas = ''; krTick(); }
  function krKies(a) { const s = krSec(); if (s == null) return; const st = krStand(s); if (st.fase !== 'lees') return; krS().keus[st.k] = a; cyTone(a === 1 ? 1100 : 800, .05); render(`[data-a="${a}"]`, true); krBalk(st); }
  const krBalk = st => { const b = document.getElementById('krtik'); if (b && st.over != null) b.style.transform = `scaleX(${(st.over / KR.leesSec).toFixed(3)})`; };
  function krWeg() { const r = run(); r.krKlaar = true; krPerf = null; r.v13end = 1; render('#v13endh'); }
  function krTick() { // 10 times a second: a new screen only when the message or its phase changes
    if (S.view !== 'win' || !S.run || !cyRondeOn(S.run)) return; const s = krSec();
    if (s == null) { const key = 'start' + (now() < cyBossEnd() - 1000) + (now() > cyPlanAt('klasronde') + 25000); if (now() >= cyPlanAt('nabespreken')) return krWeg(); const d = document.getElementById('krdoor'); if (d && d.hidden && now() > cyPlanAt('klasronde') + 60000) d.hidden = false; if (key !== krWas) { const eerst = !krWas; krWas = key; if (!eerst) render('#krq'); } return; }
    const st = krStand(s); if (s >= KP.eindscherm - KP.klasronde - 15) return krWeg(); // NU comes 15 seconds after the start of the round, so this is the end screen on the board
    const key = st.k + st.fase; if (key !== krWas) { krWas = key; const ok = st.k >= 0 && st.k < KRN && krS().keus[st.k] === KR.vragen[st.k].a; if (st.fase === 'uit') v13Snd(ok ? 'right' : krS().keus[st.k] ? 'wrong' : 'tick'); else if (st.fase === 'lees') v13Snd('ping'); else if (st.fase === 'klaar') v13Snd('win'); render('#krq'); if (st.fase === 'uit') cyLive((ok ? KRT.goed : krS().keus[st.k] ? KRT.fout : KRT.laat) + ' ' + KR.vragen[st.k].zin); } krBalk(st);
  }
  function cyEndTick() { // the boss gives way to the class round, also from its first and last screen; then the end screen follows the plan of the board
    if (!CY || !S.run) return; if (S.view === 'boss' && BS && BS.phase !== 'play' && now() >= cyBossEnd()) { bossClear(); S.view = 'win'; return render('#v13endh'); }
    if (S.view !== 'win' || cyRondeOn(S.run) || S.run.solo) return; const r = run(); if ((r.v13end || 1) === 3) { if (now() >= cyPlanAt('laatzien') && !(r.auto || {}).laatzien) { r.auto = Object.assign({}, r.auto, { laatzien: 1 }); const m = document.getElementById('cymaatje'); if (m) { m.classList.add('nu'); inView('#cymaatje'); } } return; }
    const st = r.v13end || 1, klaar = r.fb.sent || !logActive(); // a pair that did not send its feedback stays there: it can go on with the button
    for (const [k, n] of [['strook', 3], ['nabespreken', 2]]) if (now() >= cyPlanAt(k) && st < n && !(r.auto || {})[k]) { if (st === 1 && !klaar) return; r.auto = Object.assign({}, r.auto, { [k]: 1 }, k === 'strook' ? { nabespreken: 1 } : {}); r.v13end = n; return render('#v13endh'); }
  }
  if (CY) { setInterval(krTick, 100); setInterval(cyEndTick, 250); }
  // the ticks of a check stay after a reload (grade 1.3b, bug 10): the same draft that an incomplete form keeps, only in this browser; it goes when the form is sent
  if (CY) document.addEventListener('change', e => { const x = e.target, m = x && x.closest && x.closest('form[data-form="check"]') && /^([ck])-(.+)$/.exec(x.name || ''); if (!m || S.view !== 'check' || !S.run) return; const r = run();
    if (m[1] === 'c') r.chkDraft = Object.assign({}, r.chkDraft, { [m[2]]: x.value }); else r.confDraft = Object.assign({}, r.confDraft, { [m[2]]: parseInt(x.value, 10) }); saveRun(); });
  document.addEventListener('click', e => { if (S.view !== 'win' || !S.run || !cyRondeOn(S.run) || !e.target.closest) return; const b = e.target.closest('#nu,[data-n],[data-a],[data-kr]'); if (!b) return;
    if (b.id === 'nu') return krZet(0); if (b.dataset.n) return krZet(+b.dataset.n); if (b.dataset.a) return krKies(+b.dataset.a);
    if (/^gen/.test(b.dataset.kr)) return krGen(b.dataset.kr, b.dataset.v); if (b.dataset.kr === 'terug') { const x = krS(); x.t0 = 0; x.van = 0; x.keus = []; krPerf = null; krWas = ''; return render('#nu'); } if (b.dataset.kr === 'door') return krWeg(); });
  document.addEventListener('keydown', e => { if (S.view !== 'win' || !S.run || !cyRondeOn(S.run) || e.ctrlKey || e.metaKey || e.altKey) return; const a = e.key === 'ArrowLeft' || e.key === '1' ? 1 : e.key === 'ArrowRight' || e.key === '2' ? 2 : 0; if (a && krSec() != null && krStand(krSec()).fase === 'lees') { e.preventDefault(); krKies(a); } });
  // ----- K12: Van Kai naar jou (cycli.doe). Two pupils at the same time: one on the laptop, one on the own phone with ?stap=1 (the QR code of the board) or on paper.
  // On the phone there is no class code, no pair and no log-in: this page makes a run of its own that never sends (klas GEEN) and that a reload finds back in this tab. -----
  function cySoloGo(back) { if (back && back.run && back.run.solo) return endRestore(back); S.klas = ''; S.resume = null; S.phase = 'end'; S.run = Object.assign(freshRun(), { klas: 'GEEN', solo: true, krKlaar: true, v13end: 3 }); S.view = 'win'; render('#v13endh'); }
  const cySoloView = r => `<header class="top">${brand()}</header><section class="esc-win v13-win v13-st3 cy-solo">${cyDoeView(r)}</section>`;
  if (CY) window.E18_CYCLI12 = Object.freeze({ kort: () => cyKort(), letter: () => cyLetter(), gok: () => S.run && { nu: cyGok(S.run.ri), alle: JSON.parse(JSON.stringify(S.run.gok || [])), som: cyGokSom(S.run) }, stem: () => cyStem.has(), zegt: () => cyZegTekst(), extra: () => S.run && S.run.cy && S.run.cy.gen ? S.run.cy.gen.it.a : null, extraSec: () => (S.run && S.run.cyX) || 0, gered: () => cyGered(), ronde: () => S.run && S.run.kr ? Object.assign({ klaar: !!S.run.krKlaar }, S.run.kr, krTel(KRN)) : null, wacht: () => S.run && S.run.wg ? S.run.wg.it.a : null, planAt: k => cyPlanAt(k), bossStart: () => S.run ? bossBase(S.run) : 0 }); // tests only; nothing is sent
  // ===== Route 18 cycli v1.2 end =====
