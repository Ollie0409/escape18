  // ===== Route 18 cycli v1.2 begin (concept-afwijking 13, versie 1.2, 23 Dec 2026): only with the lesson fields named below; nothing new is sent =====
  // ----- K4: Kort or Gewoon (cycli.kort.keuze and .taken). The pair chooses on the start screen, before the start check; the checks never change. Kort shows the same
  // task, cards, options and ids with fewer words (at most 20 before the first tap); a time line comes one card at a time. run().lees holds the choice; not sent. -----
  const KT = (CY && XC.kort) || {}, KV = KT.vast || { sec: 40 }, KTK = KT.taken || {}, KZ = KT.keuze || {};
  const cyKort = () => !!(S.run && S.run.lees === 'kort'), cyK = St => (cyKort() && St && KTK[St.id]) || null;
  const cyDeck = St => St.kind === 'lijn' ? St.rows.map(([id, x]) => ({ id, who: '', main: x, good: St.correct[id], why: St.why[id] })) : St.cards || [];
  const cyBak = St => St.kind === 'veeg' ? [St.left, St.right] : St.buckets || [];
  const cyEen = (St, s) => St.kind === 'veeg' || St.kind === 'kies' || (St.kind === 'lijn' && !!s.km); // one card at a time
  function cyKeuze() { // the two buttons start the lesson; Enter in the field of the class code asks for a choice first (the hidden first button)
    const b = (k, X, x) => `<button type="submit" class="cy-kz${S.lees === k ? ' on' : ''}" data-lees="${k}" id="cy${k}"><b>${esc(X[0])}</b><span>${esc(X[1])}${x}</span></button>`;
    return `<div class="cy-keuze" role="group" aria-labelledby="cykeuzeh"><button type="submit" class="sr" tabindex="-1" aria-hidden="true" data-lees=""></button><h2 class="h3" id="cykeuzeh" tabindex="-1">${esc(KZ.vraag)}</h2>
      <div class="cy-kz2">${b('kort', KZ.kort, `<span class="cy-zegt">, ${esc(KZ.kort[2])}</span>`)}${b('gewoon', KZ.gewoon, '')}</div><p class="note">${esc(KZ.zin)}</p>${S.leesErr ? `<p class="err" role="alert" id="cykeuzeerr">${esc(KZ.fout)}</p>` : ''}</div>`;
  }
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('form[data-form="start"]'); if (!f || !CY) return; const v = (e.submitter && e.submitter.dataset.lees) || S.lees || '';
    if (v) { S.lees = v; S.leesErr = false; return; } e.preventDefault(); e.stopPropagation(); const k = f.querySelector('#klas'); if (k) S.klasTyped = k.value; S.leesErr = true; render('#cykeuzeh', true); }, true);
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
    if (c.short && !c.rc && M.recall) return '';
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
  function genAns(v) { const c = run().cy, w = c.gen; if (c.ph !== 'extra' || !w || w.hold) return; const ok = w.it.a === v, ex = cyExWin(ok); w.last = { ok, why: w.it.why, v, ex }; v13Snd(ok ? 'right' : 'wrong'); if (ok) w.it = genMake(w.it); else w.hold = true; render(ok ? '#cyq' : '#cygennext', true); if (!ok) inView('#cygennext'); }
  function cyGenHtml(c) {
    const w = c.gen, it = w.it, A = it.kort ? GEN.kort.answers : GEN.answers, fb = w.last ? `<div class="cy-fb ${w.last.ok ? 'ok' : 'no'}" id="cyfb" role="status"><p><b>${esc(w.last.ok ? CYS.ok : CYS.no)}</b> ${esc(w.last.why)}${w.last.ex === 'ja' ? ` <span class="cy-star">${esc(CYS.extraOk)}</span>` : ''}</p></div>` : '';
    return `${cyExKop(c, CYS.genK)}${w.last && w.last.ok ? fb : ''}<h2 class="cy-h2 cy-genq" id="cyq" tabindex="-1">${esc(it.q)}</h2><div class="cy-opts" role="group" aria-label="${t('answers')}">${A.map(([v, x]) => `<button type="button" class="cy-opt${w.hold && v === it.a ? ' v13-good' : ''}" data-cy="gen" data-v="${esc(v)}"${w.hold ? ' disabled' : ''}>${esc(x)}</button>`).join('')}</div>
      ${w.hold ? fb : ''}<div class="row">${w.hold ? `<button type="button" class="btn esc-go" data-cy="gen-next" id="cygennext">${esc(CYS.next)}</button>` : ''}<button type="button" class="btn ghost" data-cy="gen-stop" id="cygenstop">${esc(EX.stop)}</button></div>${it.kort ? '' : `<p class="note">${esc(GEN.note)}</p>`}`;
  }
  // ----- taps of this block (the others are in cycli.js) -----
  document.addEventListener('click', e => {
    if (!CY || !S.run || (S.view !== 'brief' && S.view !== 'mis')) return; const b = e.target.closest && e.target.closest('[data-cy]'), c = run().cy; if (!b || b.disabled || !c) return; const a = b.dataset.cy, v = b.dataset.v;
    if (a === 'lees') { const r = run(); r.lees = cyKort() ? 'gewoon' : 'kort'; S.lees = r.lees; Object.entries(c.st || {}).forEach(([id, s]) => { if ('km' in s && !s.done && !s.tries && !Object.keys(s.first).length && !Object.keys((s.line || {}).put || {}).length) s.km = cyKort(); }); return render('#cylees', true); }
    if (S.view !== 'mis') return;
    if (a === 'zeg') return cyStem.say(cyZegTekst());
    if (a === 'kijk') return cyPeek(true, true);
    if (a === 'kijk-next') { const n = cyKaarten(cyStep()).length; c.pi = ((c.pi || 0) + 1) % n; c.pn = (c.pn || 1) + 1; return render('#cykijkk', true); }
    if (a === 'extra') return cyExtra();
    if (a === 'tweede' && c.ph === 'open' && c.short && !c.timeUp) { const M = cyM(); c.k = M.steps.findIndex((x, i) => i !== M.shortStep); c.tweede = 'nu'; c.ph = 'step'; c.last = null; cyInit(M.steps[c.k]); return render('#cyq'); }
    if (a === 'gen') return genAns(v);
    if (a === 'gen-next' && c.ph === 'extra' && c.gen.hold) { c.gen = { it: genMake(c.gen.it), hold: false, last: null }; return render('#cyq', true); }
    if (a === 'gen-stop' && c.ph === 'extra') { c.ph = 'open'; return render('#cyh2'); }
  });
  function cyPost12(v) { cyStem.stop(); if (v === 'brief' || v === 'mis') cyRol(); } // after every render: a new screen never keeps reading the old one
  // ----- K2: the counter Gered (cycli.gered) and De spijtbalie (mission 4, cycli.spijt). The counter is worked out from what the pair did, never added up: a lock of
  // mission 1 to 3 that the pair opened itself, and in mission 4 every student it sent back to the right day. A half lock or a skipped mission is nothing. -----
  const GE = (CY && XC.gered) || null, SP = (CY && XC.spijt) || null, cySpijtId = SP ? XC.missions[3].steps[0].id : '', cyEuro = n => '€ ' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
  function cyGered() { const r = S.run, o = { euro: 0, jaar: 0, n: 0 }; if (!GE || !r) return o; o.n = Object.keys(r.cyTerug || {}).length;
    GE.zaken.forEach((z, i) => { const k = z.perKaart ? o.n : (r.cyLock || [])[i] === 'open' ? 1 : 0; o.euro += z.euro * k; o.jaar += z.jaar * k; }); return o; }
  const cyWat = g => [g.euro ? cyEuro(g.euro) : '', g.jaar ? `${g.jaar} jaar` : ''].filter(Boolean).join(' en ');
  const cyGeredHtml = () => { if (!GE) return ''; const g = cyGered(); return `<p class="cy-gered" id="cygered"><small>${esc(GE.teller)}</small><b id="cyge">${cyEuro(g.euro)}</b><b id="cygj">${g.jaar} jaar</b></p>`; };
  // the moment on the open lock: one price tag with what this case saved
  function cyRedHtml(c) {
    const i = run().ri, z = GE && GE.zaken[i]; if (!z || run().cyLock[i] !== 'open') return ''; let op = z.op, wie = z.wie;
    if (z.perKaart) { const n = cyGered().n, s = c.st[cySpijtId], m = s && s.ids ? s.ids.length : n; if (!n) return ''; op = v13Fill(op, { euro: cyEuro(z.euro * n), jaar: z.jaar * n }); wie = v13Fill(wie, { n, m }); }
    return `<div class="cy-red" id="cyred"><p class="cy-kaartje">${esc(op)}</p><p>${esc(wie)}</p></div>`;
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
  const cyWaarom = (St, id, v, card) => card.why;
  if (CY) window.E18_CYCLI12 = Object.freeze({ kort: () => cyKort(), stem: () => cyStem.has(), zegt: () => cyZegTekst(), extra: () => S.run && S.run.cy && S.run.cy.gen ? S.run.cy.gen.it.a : null, extraSec: () => (S.run && S.run.cyX) || 0, gered: () => cyGered(), bossStart: () => S.run ? bossBase(S.run) : 0 }); // tests only; nothing is sent
  // ===== Route 18 cycli v1.2 end =====
