// Klasbord "Gok, kijk, doe" (Route 18 cyclusversie, structuurproef, concept-afwijking 13, concept 20 December 2026).
// For the computer of the digibord: the class clock of 45 minutes, the intro, the four briefings (video with the class guess, or the teacher reads
// the script: Voorlezen), the mission clock, the lock that opens between the cycles, the archive cabinet, the end check, the boss, the end screen, the class
// against the boss, the debrief with the four statements and Doe het nu (one real step per pupil). It sends nothing and has no connection with the pupils' laptops (CSP connect-src 'none');
// only its own state is kept in sessionStorage, so a reload does not lose the lesson. Sound: short synthesized effects (WebAudio, no files), with mute.
// Keys: space = the next step of this phase, right and left arrow = next and previous phase, M = sound, F = full screen, P = pause the class clock.
// Fixes of 20 Dec 2026 (grade, MUSTs): Voorlezen is the default and the lesson works fully without video (Video only when all four play; a draft
// video is never loaded by itself, and one loaded by hand is named as a draft on Klaarzetten); a start code per mission from the class code
// (cyCode, the same as in the lesson page; nothing is sent), so laptops open a mission with the board and run its clock; the kast goes to the end
// check by itself after D.after.kastSec; two statements are true and two false.
// Second round of version 1.1 (23 Dec 2026, after the grade of 75.1): a mission stops only on a second press within 2 seconds (or with the button), and its
// clock goes on when the teacher goes back and forth; the class code decides the code words and checks itself; the Papierberg never is empty before the last
// blow; a class that is late (D.laat): the board measures how far it is behind the plan and catches up by itself (no hand count, mission 4 shorter,
// fewer statements, Doe het nu shorter), and the line at the bottom tells the teacher what is skipped; sound on the laptops with one button.
'use strict';
(() => {
  const D = window.E18_BORD, Q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const okKlas = x => /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/.test(String(x || '').toUpperCase()) ? String(x).toUpperCase() : '';
  let KLAS = okKlas(Q.get('klas')), klasTyp = null, klasMis = false; // klasTyp: what stands in the field when it is not (yet) a class code; klasMis: Zet, Enter or Start with a code that cannot exist
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const now = () => Date.now(), KEY = 'e18-bord-cycli-v12', MO = window.E18_MOTOR;
  const PH = ['setup'].concat(D.plan.map(p => p[0])), planAt = k => { const p = D.plan.find(x => x[0] === k); return p ? p[1] : 0; }, label = k => k === 'setup' ? 'Klaarzetten' : (D.plan.find(x => x[0] === k) || [, , k])[2];
  const B = n => D.brief[n - 1], numOf = k => Number((/\d$/.exec(k) || ['0'])[0]);
  let S = { phase: 'setup', t0: 0, paused: false, pausedAt: 0, at: 0, mode: 'voorlees', snd: true, sub: 0, k: 0, slots: [null, null, null, null], hand: null, last: false, ronde: 0, handAt: 0, klapAt: 0, pairs: 0, won: false, bossEnd: 0, m4End: 0, misAt: {}, misOff: 0, deb: D.debrief.length, wisAt: 0, minuten: 45, lapSnd: false, stem: true, skip: 0, kai: {}, pos: {}, klas: '', files: {}, vid: {}, draft: false };
  try { const x = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (x && x.v === 3 && PH.includes(x.s.phase)) S = Object.assign(S, x.s, { files: {}, draft: false }); } catch (e) { /* new lesson */ }
  if (S.mode === 'video' && !Object.keys(S.files).length && !D.brief.every(b => (S.vid[b.n] || {}).ok)) S.mode = 'voorlees'; // a reload: video only when the videos were there
  if (!KLAS) KLAS = okKlas(S.klas); else S.klas = KLAS;
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ v: 3, s: Object.assign({}, S, { files: {} }) })); } catch (e) { /* private mode: memory only */ } };
  // The start code of a mission (MUST 1): from the class code, the mission number and the 15-second slot of the mission clock; the lesson page has
  // the same function (cyCode in tools/structuur-proef/motor/cycli.js) and finds the slot, so its clock runs with this one. Nothing is sent.
  // The code words are the numbers abc with a + 2b + 3c = r modulo 11: a typo of one digit or a swap of two digits is never another valid code (version 1.1).
  // r comes from the class code, so a class code with one other character has other words (bug 8, grade 75.1; see motor/cycli.js). Every class code orders them
  // by its own hash; mission n takes 20 slots.
  const CY_CAP = 20, cyWordsMemo = {};
  const cyHash = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const CY_ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ65243897', cySum = k => [...String(k || '')].reduce((s, ch, i) => s + (i + 1) * CY_ALPH.indexOf(ch), 0), cyRest = seed => ((cySum(seed) % 11) + 11) % 11, cyKlasOk = k => ((cySum(k) % 31) + 31) % 31 === 5;
  function cyWords(seed) { if (cyWordsMemo[seed]) return cyWordsMemo[seed]; const w = [], r = cyRest(seed); for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let c = 0; c <= 9; c++) if ((a + 2 * b + 3 * c) % 11 === r) w.push(a * 100 + b * 10 + c);
    return (cyWordsMemo[seed] = w.map(x => [cyHash(`e18|${seed}|${x}`), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(x => x[1])); }
  function cyCode(seed, n, slot) { const W = cyWords(seed), k = ((slot % CY_CAP) + CY_CAP) % CY_CAP; return W[((n - 1) * CY_CAP + k) % W.length]; }
  const SLOT = D.codeSlot || 15, misEl = () => inPhase() + (S.misOff || 0), misLeft = n => B(n).sec - misEl(), codeNow = n => cyCode(KLAS, n, Math.floor(misEl() / SLOT)); // misOff: a shorter mission 4 for a late class starts at a later slot, so the laptops get the shorter clock from the code
  const clock = () => !S.t0 ? 0 : Math.max(0, (now() - S.t0) / 1000), /* the class clock never stops: a pause makes the class late, and the board catches up */ inPhase = () => Math.max(0, ((S.paused ? S.pausedAt : now()) - S.at) / 1000);
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  // ----- a class that is late (D.laat) -----
  const LA = D.laat, endAt = D.plan.at(-1)[1], lateAt = k => Math.max(0, (S.t0 ? (S.at - S.t0) / 1000 : 0) - planAt(k || S.phase)), late = () => S.t0 ? lateAt() : 0; // seconds behind the plan at the start of this phase
  const nLate = () => Math.round(late() / 60);
  // Nabespreken, the real step (strook) and Laat zien share what is left until 45:00
  const debN = (t = (S.at - S.t0) / 1000) => { const vrij = endAt - t - LA.laatKort, n = D.debrief.length; return vrij >= LA.stap2 + n * LA.stelSec ? n : vrij >= LA.stap1 + LA.stelSec ? 1 : 0; }, nabEnd = () => Math.max(planAt('strook'), (S.at - S.t0) / 1000 + deb().length * LA.stelSec); // the real step goes first
  const deb = () => D.debrief.slice(0, S.deb);
  const say = x => { const e = $('say'); e.textContent = ''; setTimeout(() => { e.textContent = x; }, 50); };

  // ----- sound (WebAudio, synthesized; nothing is loaded) -----
  let AC = null; const ac = () => { if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (A) try { AC = new A(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
  function tones(seq, type) { if (!S.snd) return; const a = ac(); if (!a) return; const t0 = a.currentTime + .02;
    seq.forEach(([f, at, d, v]) => { const o = a.createOscillator(), g = a.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0 + at); g.gain.exponentialRampToValueAtTime(v || .22, t0 + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + d); o.connect(g); g.connect(a.destination); o.start(t0 + at); o.stop(t0 + at + d + .05); }); }
  function noise(dur, v, at = 0, hp = 800) { if (!S.snd) return; const a = ac(); if (!a) return; const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v || .25; s.buffer = buf; s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + .02 + at); }
  const SFX = { tick: () => tones([[1250, 0, .05, .12]], 'square'), last: () => tones([[1600, 0, .07, .16]], 'square'), whoosh: () => noise(.35, .3, 0, 1200),
    nu: () => tones([[1046, 0, .5, .3], [1568, .02, .4, .15]]), ping: () => tones([[880, 0, .2, .16], [1320, .09, .25, .12]]),
    klap: () => { tones([[70, 0, .4, .5]], 'sine'); noise(.12, .35, 0, 400); }, gong: () => tones([[220, 0, 1.4, .3], [330, 0, 1.2, .2], [440, .02, 1, .12]], 'sine'),
    unlock: () => { noise(.06, .3, 0, 3000); tones([[587, .05, .1], [784, .14, .1], [1175, .24, .4]]); }, fanfare: () => tones([[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .5], [784, .6, .1], [1047, .7, .7]]),
    drum: () => { for (let i = 0; i < 14; i++) noise(.05, .18 + i * .015, i * .085, 200); }, hit: k => { tones([[150 + 260 * (k || 0), 0, .16, .4], [90 + 180 * (k || 0), .04, .2, .3]], 'square'); noise(.09, .3, 0, 700); }, sprint: () => tones([[587, 0, .1], [587, .13, .1], [880, .26, .4]], 'square'), soft: () => tones([[900, 0, .05, .06]], 'sine'), ding: () => tones([[1318, 0, .7, .2], [1975, 0, .6, .12]], 'sine'), bonk: () => tones([[180, 0, .3, .3], [110, .05, .3, .2]], 'sine') };

  // ----- phases -----
  const TIMED = ['startcheck', 'eindcheck', 'eindbaas', 'eindscherm', 'nabespreken', 'strook', 'laatzien']; // these keep their clock when the teacher goes back and forth
  function go(k, how) {
    if (k === 'intro' && S.phase === 'setup' && !klasVeld()) { render(); $('klasin').focus(); return; } // the field counts without a tap on Zet, and a wrong code never starts the old one
    if (k === 'intro' && S.phase === 'setup' && !KLAS) { S.klasFout = true; render(); const e = $('klasin'); if (e) { e.focus(); e.setAttribute('aria-invalid', 'true'); e.setAttribute('aria-describedby', 'klasfout'); } return; } // no QR code, no start codes: the laptops could not play
    const v = $('bv'); if (v) { try { v.pause(); } catch (e) { /* no video */ } } if (VO.aan || VO.deel >= 0) voStop(); /* a clip that is only loaded stays ready */ if (k === 'startcheck' || /^mis[123]$/.test(k)) voKlaarzetten('brief' + (k === 'startcheck' ? 1 : numOf(k) + 1));
    const from = S.phase, n0 = from.startsWith('mis') ? numOf(from) : 0, back = PH.indexOf(k) < PH.indexOf(from); armed = 0;
    if (n0 && back && inPhase() < 20) delete S.misAt[n0]; // started by mistake and back within 20 seconds: next time the clock starts again
    if (k === 'intro' && !S.t0) S.t0 = now() - (45 - S.minuten) * 60000; if (k === 'intro') { S.slots = [null, null, null, null]; S.hand = null; S.last = false; S.won = false; S.ronde = 0; krPerf = null; S.bossEnd = 0; S.m4End = 0; S.misAt = {}; S.misOff = 0; S.deb = D.debrief.length; if (!back) { S.kai = {}; S.pos = {}; } }
    if (!n0) S.pos[from] = { sub: S.sub, k: S.k, at: S.at }; const was = S.pos[k]; // a wrong arrow is undone with the other arrow: the phase goes on where it was
    S.phase = k; S.at = now(); S.sub = 0; S.k = 0; if (was && k !== 'setup' && k !== 'intro') { S.sub = was.sub; S.k = was.k; if (TIMED.includes(k)) S.at = was.at; }
    if (k === 'intro') { S.skip = 0; stemOk = false; if (back) S.skip = inAt[IN.length - 1]; else introStart(); inKey = ''; }
    if (k.startsWith('mis')) { const n = numOf(k), t = S.misAt[n]; if (t) { S.at = t.at; S.misOff = t.off; } else { S.misOff = n === 4 && lateAt(k) >= LA.kort4Vanaf ? LA.kort4Sec : 0; S.misAt[n] = { at: S.at, off: S.misOff }; } if (n === 4) { S.m4End = S.at + (B(4).sec - S.misOff) * 1000; S.bossEnd = S.m4End + D.after.bossEndSec * 1000; } }
    if (k === 'nabespreken' && !was) S.deb = Math.max(1, debN()); if (k === 'laatzien' && !was) lz = { h: null, t: null };
    save(); render(); $('stage').focus({ preventScroll: true }); say(label(k));
    if (k.startsWith('reveal') || k === 'kast') SFX.unlock(); else if (k.startsWith('mis')) SFX.klap(); else if (k !== 'setup') SFX.whoosh();
  }
  const isOver = k => misOver(k) || k === 'kast' && S.m4End && now() >= S.m4End + D.after.kastSec * 1000 || k === 'eindcheck' && !!S.pos[k] && now() >= S.pos[k].at + 120000 || k === 'eindbaas' && !!S.bossEnd && now() >= S.bossEnd;
  const misOver = k => { const n = k.startsWith('mis') ? numOf(k) : 0, t = n && S.misAt[n]; return !!t && now() >= t.at + (B(n).sec - t.off) * 1000; }; // the time of that mission is over: going back or forth passes it
  const step = d => { let i = PH.indexOf(S.phase) + d; while (i > 0 && i < PH.length - 1 && isOver(PH[i])) i += d; if (i >= 0 && i < PH.length) go(PH[i], 'key'); };
  // Bug 3: space, the arrow and a presenter stop a running mission only on the second press within 2 seconds. The buttons on the screen stop it at once.
  let armed = 0;
  function stopMis() { const n = S.phase.startsWith('mis') ? numOf(S.phase) : 0; if (!n || S.paused || misLeft(n) <= 0) return true; const d = now() - armed; if (armed && d < 300) return false; /* a key that bounces is not a second press */ if (armed && d <= 2000) { armed = 0; return true; } armed = now(); arm(); SFX.soft(); return false; }
  const arm = () => { const e = $('arm'), on = armed && now() - armed <= 2000; if (e && e.hidden === !!on) { e.hidden = !on; if (on) say('Nog een keer drukken stopt de missie voor de hele klas.'); } };
  const lockRow = (open, anim) => `<ol class="b-locks" aria-label="Sloten: ${open} van 4 open">${[1, 2, 3, 4].map(i => `<li class="b-lock${i <= open ? ' open' : ''}${i === anim ? ' anim' : ''}"><span class="sr">slot ${i} ${i <= open ? 'open' : 'dicht'}</span><i class="sh"></i><i class="bd"></i></li>`).join('')}</ol>`;
  const kastHtml = (open, anim) => `<div class="b-kast" aria-hidden="true">${lockRow(open, anim)}<div class="b-kbody"><i></i><i></i><i></i></div></div>`;
  const linkQ = () => { const q = [KLAS ? 'klas=' + KLAS : '', S.lapSnd ? 'geluid=1' : ''].filter(Boolean).join('&'); return q ? '?' + q : ''; }, link = () => (/^https?:$/.test(location.protocol) ? new URL('./', location.href).href : 'https://' + D.url) + linkQ();
  const qrHtml = () => { if (!KLAS || !MO || !MO.qr) return ''; const M = MO.qr.qr(link()), n = M.length + 8; return `<div class="b-qr"><svg viewBox="0 0 ${n} ${n}" role="img" aria-label="QR-code met de link naar de les en de klascode" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${MO.qr.qrPath(M)}" fill="#000"/></svg><small>Scan: de klascode staat er al in</small></div>`; };
  const big = (n, x) => `<p class="b-num">${esc(n)}</p>${x ? `<p class="b-sub2">${esc(x)}</p>` : ''}`;

  const BLOKKEN = [['intro', 'Start'], ['brief1', 'Zaak 1'], ['brief2', 'Zaak 2'], ['brief3', 'Zaak 3'], ['brief4', 'Zaak 4'], ['kast', 'Kast en eindbaas'], ['klasronde', 'Klasronde, praten'], ['strook', 'Nu jij']];
  const euro = n => (n < 0 ? 'min ' : '') + '€ ' + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '.');
  // a sentence that lights up word by word, in reading speed: the class reads along, with or without a teacher who reads it aloud
  const woorden = x => esc(x).split(' ').map(w => `<i>${w}</i>`).join(' ');
  const licht = (el, sec) => { if (!el) return; const n = RM() ? 999 : Math.floor(sec * 2.5); el.querySelectorAll('i').forEach((e, i) => { e.className = i < n ? 'aan' : i === n ? 'nu' : ''; }); };
  const rol = (el, van, naar) => { if (!el) return; el.closest('.kai-geld').classList.toggle('min', naar < 0); if (RM() || van === naar) { el.textContent = euro(naar); return; } const t0 = performance.now(); (function f() { const p = Math.min(1, (performance.now() - t0) / 900); el.textContent = euro(van + (naar - van) * (1 - (1 - p) ** 3)); if (p < 1 && el.isConnected) requestAnimationFrame(f); })(); };

  // ----- the voice (26 Dec 2026): one sound file for the opening and one per briefing (D.stem.clips, filled in by tools/structuur-proef/stem.py: the file and the start time
  // of every line of stemscript.md). While a voice sounds, the sentences follow it by themselves; the board stops the sound where the class calls a bid or raises fingers
  // and goes on after D.stem.bodSec and gokSec, or on space. No file, a file that does not load, a browser that wants no sound, or Stem: uit on Klaarzetten: the same
  // sentences as silent text, and space is the next one, as before. -----
  const ST = Object.assign({ bodSec: 5, gokSec: 10, clips: {} }, D.stem), VO = { au: null, naam: '', deel: -1, aan: false, vraag: 0, wacht: 0, weg: {} };
  const stemNaam = k => k === 'intro' ? 'opening' : 'briefing-' + numOf(k), clip = k => S.stem !== false && !VO.weg[stemNaam(k)] && ST.clips[stemNaam(k)] || null, clipLen = (c, d) => (d + 1 < c.at.length ? c.at[d + 1] : c.dur) - c.at[d];
  function voStop() { const a = VO.au; Object.assign(VO, { au: null, naam: '', deel: -1, aan: false, vraag: 0, wacht: 0 }); if (a) { try { a.pause(); } catch (e) { /* no sound */ } } }
  function voKlaarzetten(k) { // loads the file, so that it starts at once
    const c = clip(k), naam = stemNaam(k); if (!c || VO.naam === naam) return VO.au; voStop(); const a = new Audio(c.file); a.preload = 'auto'; a.muted = !S.snd; Object.assign(VO, { au: a, naam });
    a.addEventListener('error', () => { VO.weg[naam] = true; if (VO.au !== a) return; if (stemOk) introZelf(); voStop(); hint(); });
    a.addEventListener('playing', () => { if (VO.au !== a || VO.aan) return; VO.aan = true; VO.vraag = 0; if (S.phase === 'intro' && !stemOk) { stemOk = true; S.skip = a.currentTime - inPhase(); inKey = ''; } hint(); }); return a;
  }
  function voSpeel(k, deel, x = 0) { // line `deel` of this clip, x seconds in; a line that follows by itself needs no jump
    const c = clip(k), a = c && voKlaarzetten(k); if (!a) return; const t = c.at[deel] + x; VO.deel = deel; VO.wacht = 0; if (Math.abs(a.currentTime - t) > .25) a.currentTime = t; if (!VO.aan) VO.vraag = performance.now(); const p = a.play(); if (p && p.catch) p.catch(() => { /* the 2.5 seconds of voLaat decide */ }); }
  const voStil = () => { VO.deel = -1; if (VO.au) VO.au.pause(); };
  const voLaat = () => { if (VO.aan || !VO.vraag || performance.now() - VO.vraag < 2500) return; VO.vraag = 0; voStil(); hint(); }; // no sound within 2.5 seconds: silent text; the next press of space tries again
  // the line of the clip that belongs to step `sub` of briefing n: the two of the price tag, then every sentence; the step Vingers op has none (null)
  const deelVan = (n, sub) => { const X = zinnen(n), i = sub - PR; return i < 0 ? sub : (X[i] || {}).mark === 'gok' ? null : sub - X.slice(0, i).filter(x => x.mark === 'gok').length; };
  function voZin(n) { const k = 'brief' + n; if (!clip(k)) return; const d = deelVan(n, S.sub); if (d == null) { voStil(); VO.wacht = VO.aan ? now() : 0; return; } voSpeel(k, d); }
  function voTick() {
    const k = S.phase; voLaat(); if (!k.startsWith('brief') || S.mode === 'video' || S.paused || !VO.aan) return; const n = numOf(k), c = clip(k); if (!c) return;
    if (VO.wacht) { hint(); return now() - VO.wacht >= (S.sub ? ST.gokSec : ST.bodSec) * 1000 ? voVerder(n) : undefined; }
    if (VO.deel < 0 || !(VO.au.ended || VO.au.currentTime >= c.at[VO.deel] + clipLen(c, VO.deel) - .05)) return;
    if (S.sub === 0) { voStil(); VO.wacht = now(); return hint(); } voVerder(n);
  }
  const voVerder = n => { if (S.sub >= zinN - 1) return go('mis' + n); S.sub++; save(); zin(n); };
  const voOver = () => Math.max(0, Math.ceil((S.sub ? ST.gokSec : ST.bodSec) - (now() - VO.wacht) / 1000));

  // ----- K1, version 1.2: the opening "Kai is net 18" (kai in lesdata/cycli.json), 0:00 to 1:54, before the start check: no date and no rule of the lesson.
  // Four messages: read, fingers up, result. The teacher may type 1 or 2 (what most of the class chose); then Kai pays for a wrong choice. Without a key it
  // runs just as well. One clock: the clock of the phase plus S.skip. With a voice, reading and the result last as long as its lines, and the sound sets the clock.
  const KAI = D.kai, IN = KAI.scenes, inLen = s => s.sec || s.lees + s.stem + s.uit, inAt = IN.reduce((a, s) => a.concat(a.at(-1) + inLen(s)), [0]), MSG = IN.filter(s => s.k === 'msg');
  let stemOk = false, inKey = '', geld = KAI.saldo;
  const inDeel = IN.reduce((a, s) => a.concat(a.at(-1) + (s.k === 'msg' ? 2 : 1)), [0]); // the first line of every picture in the clip; a message has two: the message, and the result
  const inMaat = k => { const s = IN[k], c = ST.clips.opening, d = inDeel[k]; if (!stemOk) return s; return s.k === 'msg' ? { lees: clipLen(c, d), stem: s.stem, uit: clipLen(c, d + 1) } : { sec: clipLen(c, d) }; };
  const inFrom = k => { if (!stemOk) return inAt[k]; let t = 0; for (let j = 0; j < k; j++) t += inLen(inMaat(j)); return t; }, introT = () => inPhase() + S.skip;
  function introNu() { const t = introT() + .001; let k = 0; while (k < IN.length - 1 && t >= inFrom(k + 1)) k++; const s = IN[k], m = inMaat(k), x = Math.max(0, t - inFrom(k));
    return { k, s, m, x, f: s.k !== 'msg' ? 'in' : x < m.lees ? 'lees' : x < m.lees + m.stem ? 'stem' : 'uit', klaar: k === IN.length - 1 && x >= inLen(m) }; }
  const introStart = () => voSpeel('intro', 0); // called by the click on Start, which is also what a browser wants before it plays sound; no sound within 2.5 seconds: the own clock goes on
  function introZelf() { // the sound stopped: the same picture goes on with its own times
    const { k, s, m, x, f } = introNu(); stemOk = false; S.skip = inAt[k] + (f === 'stem' ? s.lees + x - m.lees : f === 'uit' ? s.lees + s.stem + x - m.lees - m.stem : x) - inPhase(); inKey = ''; }
  function introStem({ k, f, x, m }) { // the sound leads within a line; while the class raises fingers it waits and the clock leads
    const d = f === 'stem' ? null : inDeel[k] + (f === 'uit' ? 1 : 0), x0 = f === 'uit' ? x - m.lees - m.stem : x; if (d == null) return VO.deel < 0 ? undefined : voStil();
    if (VO.deel !== d) return voSpeel('intro', d, x0); S.skip += VO.au.currentTime - ST.clips.opening.at[d] - x0; }
  const kaiFout = s => S.kai[s.n] != null && S.kai[s.n] !== s.goed, kaiKost = s => S.kai[s.n] == null ? 0 : kaiFout(s) ? s.weg : s.betaal || 0;
  const kaiSaldo = (k, f) => KAI.saldo - IN.reduce((x, s, i) => x + (s.k === 'msg' && (i < k || i === k && f === 'uit') ? kaiKost(s) : 0), 0);
  const APP = { sms: '<path d="M5 7h22v15H14l-6 5v-5H5z"/>', chat: '<path d="M4 6h17v12h-9l-5 4v-4H4zM24 12h4v11h-3v4l-5-4h-7v-2"/>', brief: '<path d="M4 8h24v17H4zM4 9l12 9 12-9"/>' };
  const app = k => `<svg class="kai-app a-${k}" viewBox="0 0 32 32" aria-hidden="true">${APP[k]}</svg>`;
  const kaiGeld = v => `<p class="kai-geld${v < 0 ? ' min' : ''}"><span>Rekening van Kai</span> <b id="geld">${euro(v)}</b></p>`;
  const keuzes = (s, f) => `<div class="kai-keus${f === 'lees' ? ' nog' : ''}">${['doen', 'niet doen'].map((x, i) => { const n = i + 1, me = S.kai[s.n] === n; return `<button type="button" data-kai="${n}" class="${me ? 'in' : ''}${f === 'uit' ? (n === s.goed ? ' ok' : ' no') : ''}" aria-pressed="${me}"><span>${n}</span><b>${x}</b>${me ? '<small>jullie keuze</small>' : ''}</button>`; }).join('')}</div>`;
  const weg = s => { const k = S.kai[s.n], fout = kaiFout(s); if (k == null) return s.weg ? `Anders: ${euro(s.weg)} kwijt` : 'Anders staat de deur open'; return fout ? (s.weg ? `${euro(s.weg)} kwijt` : 'De deur staat open') : s.betaal ? `${euro(s.betaal)} betaald. Klaar.` : 'Goed gekozen'; };
  function introHtml({ k, s, f }) {
    const v = kaiSaldo(k, f), kop = s.groot ? `<h1>${esc(s.groot)}</h1>` : ''; let h = '';
    if (s.k === 'kai') h = `${kop}<div class="kai-rij"><div class="kai-tel" aria-hidden="true"><small>vandaag</small><b>18</b><i>${MSG.length}</i></div><ol class="kai-post">${MSG.map(m => `<li>${app(m.app)}${esc(m.van.replace(/ \(.*/, ''))}</li>`).join('')}</ol></div>${kaiGeld(v)}`;
    else if (s.k === 'msg') h = `<div class="kai-kop"><p class="kai-nr">Bericht ${s.n} van ${MSG.length}</p>${kaiGeld(f === 'uit' ? kaiSaldo(k, 'lees') : v)}</div>` + (f === 'uit'
      ? `<div class="kai-uit"><h1 class="kai-stempel">${esc(s.kop)}</h1><p class="kai-weg" id="weg">${esc(weg(s))}</p></div>${keuzes(s, f)}<div class="kai-tik"></div>`
      : `<div class="kai-bericht">${app(s.app)}<div><small>${esc(s.van)} · ${esc(s.app)}</small><p>${esc(s.tekst)}</p></div></div>${keuzes(s, f)}<div class="kai-tik"><i id="tik"${f === 'stem' ? '' : ' hidden'}></i></div>`);
    else if (s.k === 'saldo') h = `${kop}<ol class="kai-vier">${MSG.map(m => { const c = S.kai[m.n]; return `<li class="${c == null ? '' : kaiFout(m) ? 'mis' : 'ok'}">${app(m.app)}<b>${esc(m.kort)}</b><span>${esc(m.kern)}</span>${c == null ? '' : `<em>${kaiFout(m) ? (m.weg ? euro(-m.weg) : 'deur open') : 'goed'}</em>`}</li>`; }).join('')}</ol>${Object.keys(S.kai).length ? kaiGeld(v) : ''}`;
    else if (s.k === 'berg') h = `${kop}<div class="kai-rij"><div class="b-berg">${MO.monster(1)}</div>${kastHtml(0)}</div>`;
    else if (s.k === 'doel') h = `${kop}<ol class="kai-doel">${s.doelen.map((d, i) => `<li><span>${i + 1}</span><b>${esc(d).replace('|', '<br>')}</b></li>`).join('')}</ol>`;
    else h = `${kop}<div class="b-art">${MO.art('start')}</div>`;
    const zin = s.k !== 'msg' || f === 'uit' ? s.zin : f === 'stem' ? `${s.vraag} Vingers op: 1 is doen, 2 is niet doen.` : s.vraag;
    return `<div class="kai-sc k-${s.k} f-${f}">${h}</div><div class="kai-onder"><p class="kai-zin" id="kzin">${woorden(zin)}</p>${s.k === 'kai' ? `<p class="kai-voet">${esc(KAI.voet)}</p>` : ''}</div>`;
  }
  function introTick() {
    const e = $('kai'); if (!e) return; voLaat(); let N = introNu(); if (stemOk && !N.klaar) { introStem(N); N = introNu(); } const { k, s, f, x, m } = N; if (N.klaar) return go('login'); const key = k + f;
    if (key !== inKey) { const nieuw = inKey !== ''; inKey = key; S.sub = k; save(); e.innerHTML = introHtml(N); const fout = f === 'uit' && kaiFout(s), v = kaiSaldo(k, f), c = document.body.classList; c.toggle('rood', fout); c.toggle('goed', f === 'uit' && !fout || s.k === 'open');
      if (f === 'uit') { rol($('geld'), geld, v); (fout ? SFX.bonk : SFX.ding)(); if (fout && s.weg) SFX.klap(); } else if (nieuw) (f === 'stem' ? SFX.soft : f === 'lees' ? SFX.ping : SFX.whoosh)(); geld = v; say(e.querySelector('h1,.kai-bericht').textContent + '. ' + $('kzin').textContent); hint(); }
    let z = f === 'stem' ? x - m.lees : f === 'uit' ? x - m.lees - m.stem : x; if (stemOk && f !== 'stem') { const n = y => String(y || '').split(/\s+/).filter(Boolean).length, voor = n(f === 'lees' ? s.tekst : f === 'uit' ? s.kop : s.groot), al = voor + n(f === 'lees' ? s.vraag : s.zin); z = (z / Math.max(1, (f === 'lees' ? m.lees : f === 'uit' ? m.uit : m.sec) - .5) * al - voor) / 2.5; } // the words light up with the voice
    licht($('kzin'), z); const b = $('tik'); if (b && f === 'stem') b.style.transform = `scaleX(${Math.max(0, 1 - (x - m.lees) / m.stem).toFixed(3)})`;
  }
  const introNaar = t => { S.skip = Math.max(0, t) - inPhase(); VO.deel = -1; save(); introTick(); };
  function introSkip() { const { k, m, f } = introNu(), naar = f === 'lees' ? m.lees : f === 'stem' ? m.lees + m.stem : null; if (naar != null) return introNaar(inFrom(k) + naar); if (k === IN.length - 1) return go('login', 'key'); introNaar(inFrom(k + 1)); }
  function introTerug() { const { k, x } = introNu(); if (!k && x < 1.5) return step(-1); introNaar(inFrom(x < 1.5 ? k - 1 : k)); } // the start of this picture, or the one before
  function kaiKies(c) { // typed a moment too late, when the next message is already there: it still counts for the message before
    const { k, s, x, f } = introNu(), vorig = IN[k - 1], m = vorig && vorig.k === 'msg' && S.kai[vorig.n] == null && x < 3 && f !== 'stem' ? vorig : s.k === 'msg' ? s : null; if (!m) return;
    S.kai[m.n] = c; save(); inKey = '_'; SFX.tick(); introTick(); }
  function videoHtml(n) {
    const b = B(n), src = S.files[b.file] || b.video, g = S.vid[n] || {};
    return `<section class="b-scene b-video"><div class="b-vbox"><video id="bv" preload="auto" playsinline src="${esc(src)}"></video>
      <div class="b-gok" id="gok"${g.over ? '' : ' hidden'} role="status"><p class="b-go">Vingers op! 1 of 2? <small>Docent: druk op spatie voor het antwoord.</small></p></div>
      ${g.err ? `<div class="b-verr" role="alert"><p><b>De video van briefing ${n} speelt niet.</b> Kies Voorlezen en lees het script voor, of laad de video's bij Klaarzetten.</p><button type="button" class="b-btn y" data-b="voorlees">Voorlezen</button></div>` : ''}</div></section>`;
  }
  function playVideo() { const v = $('bv'); if (!v) return; const p = v.play(); if (p && p.catch) p.catch(() => { $('hint').textContent = 'Druk op spatie om de video te starten.'; }); }
  // Voorlezen (version 1.1): the picture of the videos plays per sentence (briefing.html, the stage of tools/structuur-proef/video). The teacher reads the
  // sentence under the picture and presses space for the next one. The guess stops the picture; space shows the answer.
  // When the picture cannot load, the sentences (bord-data.js, the same list) stand on the board without it, so the lesson never stops.
  const podium = () => { const f = $('podium'); try { return (f && f.contentWindow && f.contentWindow.E18_PODIUM) || null; } catch (e) { return null; } };
  const zinnen = n => B(n).zinnen;
  // K2, version 1.2: each briefing starts with a price tag (prijs in lesdata/cycli.json): step 0 the question, the class calls a bid; step 1 the tag; then the
  // sentences (S.sub - PR). The picture loads behind it. The tags of the earlier cases hang on a rail: what was at stake today.
  const PR = 2, kaartje = (x, c) => `<b class="pr-kaart ${c || ''}">${esc(x)}</b>`;
  function prijsHtml(n) {
    const Z = D.prijs.zaken[n - 1], uit = S.sub === 1, rail = D.prijs.zaken.slice(0, n - 1);
    return `<div class="pr-top"><p class="kai-nr">Zaak ${n} van 4 · ${esc(Z.titel)}</p>${rail.length ? `<p class="pr-rail"><span>${esc(D.prijs.rail)}</span>${rail.map(r => kaartje(r.kaartje, 'mini')).join('')}</p>` : ''}</div><h1 class="${Z.vraag.length > 85 ? 'lang' : ''}">${esc(Z.vraag)}</h1>
      <div class="pr-mid">${Z.keuzes ? `<ol class="pr-keus${uit ? ' uit' : ''}">${Z.keuzes.map((x, i) => `<li class="${uit ? (i === Z.goed ? 'ok' : 'no') : ''}">${esc(x)}</li>`).join('')}</ol>` : ''}${uit ? kaartje(Z.kaartje, 'groot') : Z.keuzes ? '' : `<span class="pr-bod">${kaartje('€ ?', 'groot vraag')}<small>${esc(D.prijs.grens)}</small></span>`}</div>
      <p class="kai-zin vol" id="przin">${esc(uit ? Z.uit : D.prijs.roep)}</p><p class="pr-voet">${uit ? esc(D.prijs.voet) : ''}</p>`; }
  const readHtml = n => `<section class="b-scene b-brief"><div class="b-prijs" id="prijs" aria-live="polite"></div><div class="b-podium"><iframe id="podium" src="briefing.html" title="Beeld bij briefing ${n}" tabindex="-1"></iframe></div><p class="b-zin" id="zin" aria-live="polite"></p></section>`;
  const SND = n => (({ klap: SFX.klap, stempel: SFX.klap, zwiep: SFX.whoosh, ping: SFX.ding, ding: SFX.ding, slot: SFX.unlock, bonk: SFX.bonk, tiktak: SFX.drum })[n] || SFX.soft)();
  function zin(n, first) { // show sentence S.sub of briefing n
    const P = podium(), X = zinnen(n), pr = $('prijs'), e = $('zin'), i = Math.min(S.sub - PR, X.length - 1), x = X[Math.max(0, i)]; zinN = X.length + PR; if (P && first) P.load(n); if (!e) return; document.body.classList.toggle('in-prijs', i < 0); hint();
    if (i < 0) { pr.innerHTML = prijsHtml(n); e.textContent = ''; if (S.sub) SFX.klap(); voZin(n); return; } pr.textContent = '';
    const m = x.mark === 'waarom' && /^(Koos je \d\?) (.*)$/.exec(x.say); if (m) e.innerHTML = `<b>${esc(m[1])}</b> ${esc(m[2])}`; else e.textContent = x.say; // K8: why the wrong guess looks right
    e.classList.toggle('gok', x.mark === 'gok'); e.classList.toggle('waarom', !!m); if (P) P.play(i, SND); voZin(n);
  }
  let zinN = 99;
  function wirePodium(n) { let k = 0; const go = () => { if (S.phase !== 'brief' + n || !$('podium')) return; if (podium() || ++k > 30) { if (S.sub >= PR) zin(n, true); else { const P = podium(); if (P) P.load(n); zinN = zinnen(n).length + PR; } } else setTimeout(go, 100); }; if (S.sub < PR) zin(n); go(); }
  function misHtml(n) {
    const b = B(n), left = misLeft(n);
    return `<section class="b-scene b-mis${left <= 30 ? ' low' : ''}"><p class="b-kick">Missie ${n} van 4 · ${esc(b.title)}</p><div class="b-mrow"><p class="b-timer" id="mtimer">${mmss(left)}</p>
      <p class="b-code" id="mcode"><small>startcode</small><b id="mcodev">${codeNow(n)}</b><small>${KLAS ? 'typ hem op je laptop' : 'zet eerst de klascode bij Klaarzetten, anders werkt de startcode niet'}</small></p></div>
      <ol class="b-tiles small">${b.steps.map((x, i) => `<li><span>${i + 1}</span><b>${esc(x)}</b></li>`).join('')}<li><span>★</span><b>Extra</b><small>klaar? 5 seconden erbij</small></li></ol>
      <p class="b-lead">Iets gemist? Tik op <b>Terugkijken</b> of <b>Steun</b>. Klaar? Dan ligt er extra werk klaar. Om 0:00 krijgt iedereen het cijfer.</p>${S.misOff ? `<p class="b-note" id="kort4">Deze missie is vandaag korter. Doe wat lukt.</p>` : ''}
      <div class="b-arm" id="arm" role="alert" hidden>Nog een keer drukken? Dan stopt missie ${n}.</div><button type="button" class="b-btn b-stopmis" data-b="stopmis">Stop missie ${n} nu</button></section>`;
  }
  // The Papierberg (v13.berg of version 1.3, on this board): after every mission the class holds up a hand for an open lock; the teacher types the number of
  // pairs (or uses the buttons). Every open lock is KB.slot hits. A lock that was not counted counts for three quarters of the pairs, so nobody has to count.
  const KB = D.berg, pairs = () => S.pairs || KB.pairs, max = () => KB.perPair * pairs(), done = i => PH.indexOf(S.phase) >= PH.indexOf(i < 3 ? 'reveal' + (i + 2) : 'kast');
  const slotHits = () => [0, 1, 2, 3].reduce((x, i) => x + (!done(i) ? 0 : KB.slot * (S.slots[i] == null ? (S.phase === (i < 3 ? 'reveal' + (i + 2) : 'kast') ? 0 : Math.round(pairs() * .75)) : Math.min(S.slots[i], pairs()))), 0);
  const tijdHits = () => { const i = PH.indexOf(S.phase) - PH.indexOf('eindbaas'); return i < 0 ? 0 : Math.round(KB.tijd * pairs() * (i ? 1 : bossP())); }, // during the boss it shrinks with the clock, the same for every class
    handHits = () => S.hand == null ? (S.last ? KB.hand * Math.round(pairs() * 1.4) : 0) : KB.hand * Math.min(S.hand, 2 * pairs()), rest0 = () => max() - slotHits() - tijdHits() - handHits(), // papers left by the plain count
    // Bug 7: before the last blow the mountain is never empty. Down to what the last blow takes (last per pair) the count is plain; below that it shrinks ever
    // more slowly, to half of it at the most. Whether the class wins does not change: it wins when the plain count is at most the last blow.
    // The hands after the class round always count one for one: there is room for them under that floor.
    rest = () => { const F = KB.last * pairs(), H = 2 * KB.hand * pairs(), x = rest0() + handHits(); if (S.last) return Math.max(0, rest0() - F); const top = (4 * KB.slot + KB.tijd) * pairs() - (max() - F), vloer = x >= F ? x : Math.round(F - (F - H - 1) * Math.min(1, (F - x) / Math.max(1, top))); return Math.max(1, vloer - handHits()); }, hpHtml = id => `<div class="bz-hp" role="progressbar" aria-label="${esc(KB.name)}" aria-valuemin="0" aria-valuemax="${max()}" aria-valuenow="${rest()}" id="${id}"><i></i><b>${rest()}</b></div>`;
  const hpShow = () => { const e = $('hp'), m = $('berg'); if (m) m.innerHTML = MO.monster(rest() / max()); if (!e) return; e.setAttribute('aria-valuenow', String(rest())); e.setAttribute('aria-valuemax', String(max())); e.querySelector('i').style.transform = `scaleX(${(rest() / max()).toFixed(4)})`; e.querySelector('b').textContent = rest() || 'weg!'; };
  const bam = () => { hpShow(); const m = $('berg'); if (m && !RM()) { m.classList.remove('hit'); void m.offsetWidth; m.classList.add('hit'); } SFX.hit(1 - rest() / max()); };
  const slotI = () => S.phase === 'kast' ? 3 : S.phase.startsWith('reveal') ? numOf(S.phase) - 2 : -1;
  const countHtml = i => `<p class="b-pairs"><button type="button" class="b-btn" data-slot="-1" aria-label="Eén tweetal minder">−</button> <b id="slotn">${S.slots[i] == null ? '?' : S.slots[i]}</b> <button type="button" class="b-btn" data-slot="1" aria-label="Eén tweetal meer">+</button> <span>van de ${pairs()} tweetallen</span></p>`;
  let typed = { at: 0, v: 0 };
  function setSlot(n) { const i = slotI(); if (i < 0) return; S.slots[i] = Math.max(0, Math.min(pairs(), n)); save(); const e = $('slotn'); if (e) e.textContent = S.slots[i]; bam(); }
  const typeSlot = d => { typed = { v: now() - typed.at < 1300 && typed.v ? typed.v * 10 + d : d, at: now() }; setSlot(typed.v); };
  function mailHtml() { const M = D.mail, open = S.sub === 2; return `<section class="b-scene b-mail"><p class="b-kick">Fenna stuurt een mail door</p><h1>${open ? 'Nep! Drie tekens' : 'Echt of nep? Roep wat er niet klopt.'}</h1><div class="b-mailbox"><p class="b-stamp">${esc(M.stamp)}</p><ul>${M.lines.map(([id, , x]) => `<li class="${open && M.correct.includes(id) ? 'key' : ''}">${esc(x)}${open && M.correct.includes(id) ? `<small>${esc(M.why[id])}</small>` : ''}</li>`).join('')}</ul></div>${open ? `<p class="b-lead">${esc(M.after)}</p>` : ''}</section>`; }
  function revealHtml(z) {
    if (z === 3 && S.sub) return mailHtml();
    return `<section class="b-scene b-reveal"><p class="b-kick">Zaak ${z - 1} gesloten</p><h1>Slot ${z - 1} is open!</h1><div class="b-rv"><div>${kastHtml(z - 1, z - 1)}</div><div class="pr-gered"><div class="pr-tag">${kaartje(D.prijs.zaken[z - 2].kaartje, 'groot')}<b class="pr-stempel">gered</b></div><small class="pr-regel">${esc(D.prijs.gered)}</small></div><div class="b-rvb"><div class="b-berg" id="berg"></div>${hpHtml('hp')}</div></div>${late() >= LA.telVanaf ? '<p class="b-lead">Meteen door naar de volgende zaak.</p>' : `<p class="b-lead">Hand op: kregen jullie het slot zelf open?</p>${countHtml(z - 2)}`}</section>`; }
  function kastViewHtml() {
    const P = D.planner, left = kastLeft();
    return `<section class="b-scene b-kastv"><div class="b-kcol">${kastHtml(4, 4)}<h1>De archiefkast</h1><p class="b-lead">${esc(D.kastIntro)} Tik de code in op je laptop.</p><p class="b-note">${esc(D.kastNote)}</p></div>
      <div class="b-plan"><p class="b-kick">${esc(P.title)}</p><ol>${P.rows.map(([ic, x]) => `<li><i class="ic ic-${esc(ic)}" aria-hidden="true"></i>${esc(x)}</li>`).join('')}</ol></div>
      <p class="b-small">Kast open? Ga meteen door naar de eindcheck. <span id="kleft">${left > 0 ? `Over ${mmss(left)} gaat iedereen.` : 'Tijd voor de eindcheck.'}</span></p></section>`;
  }
  const naStap = () => debN(clock()) ? 'nabespreken' : 'strook'; // a class that is very late goes straight to the real step
  const stepLeft = () => Math.max(D.after.stepSec - inPhase(), Math.min(90, planAt('nabespreken') - (S.at - S.t0) / 1000) - inPhase()); // to 36:00, for a class that is early at most 90 seconds; a late class goes on as soon as step 1 fits
  const kastLeft = () => (S.m4End ? (S.m4End - (S.paused ? S.pausedAt : now())) / 1000 : -inPhase()) + D.after.kastSec; // as on the laptops: from the end of mission 4
  function timedHtml(kick, h, x, sec, extra) { const left = sec - inPhase(); return `<section class="b-scene"><p class="b-kick">${esc(kick)}</p><h1>${esc(h)}</h1>${x ? `<p class="b-lead">${esc(x)}</p>` : ''}<p class="b-timer small" id="ptimer">${mmss(left)}</p>${extra || ''}</section>`; }
  function debriefHtml() {
    const k = S.k, s = S.sub, n = deb().length;
    const [st, ans, yes] = D.debrief[Math.min(k, n - 1)] || D.debrief[0];
    return `<section class="b-scene b-deb"><p class="b-kick">Stelling ${k + 1} van ${n}</p><h1 class="b-stel">${esc(st)}</h1><ol class="b-two"><li class="${s === 2 ? (yes ? 'ok' : 'no') : ''}"><span>1</span>klopt</li><li class="${s === 2 ? (yes ? 'no' : 'ok') : ''}"><span>2</span>klopt niet</li></ol>
      ${s === 0 ? `<p class="b-go">Overleg met je maatje.</p>${RM() ? '' : '<div class="kai-tik b-over"><i></i></div>'}` : s === 1 ? '<p class="b-count" id="count">3</p>' : `<p class="b-ans" id="ans">${esc(ans)}</p>`}</section>`;
  }
  // ----- the boss on the laptops, version 1.2: something calm to follow on the board that needs no connection. The Papierberg shrinks with the clock
  // (berg.tijd), the cabinet fills, and one short line now and then (bordbaas). The only sound is the sprint at the end. Then the class round by itself.
  const BB = D.bordbaas, MAPPEN = 21, bossP = () => Math.min(1, Math.max(0, inPhase() / bossSec()));
  const la = (y, n, vol = 7) => `<rect class="la" x="350" y="${y}" width="300" height="86" rx="10"/>${Array.from({ length: Math.max(0, Math.min(7, vol)) }, (x, i) => `<path class="${(i + n) % 2 ? 'map' : 'map2'}" d="M${364 + i * 39} ${y + 62}V${y + 12 + (i % 3) * 5}h16l5 7h18v${43 - (i % 3) * 5}z"/>`).join('')}<rect class="fr" x="342" y="${y + 40}" width="316" height="52" rx="9"/><rect class="gr" x="470" y="${y + 58}" width="60" height="14" rx="7"/>`;
  const lk = (x, y) => `<g transform="translate(${x} ${y})"><path class="bg" d="M12 6V-22a20 20 0 0 1 40 0V-14"/><rect class="lk" width="64" height="52" rx="11"/></g>`;
  const kastSvg = vol => `<svg class="b-win bb-svg" viewBox="316 -34 368 460" aria-hidden="true"><rect class="kast" x="326" y="66" width="348" height="352" rx="24"/>${[302, 194, 86].map((y, i) => la(y, i, vol - i * 7)).join('')}${[368, 436, 504, 572].map(x => lk(x, 14)).join('')}</svg>`;
  const bossHtml = () => `<section class="b-scene b-baas"><p class="b-kick">Eindbaas · op je laptop</p><h1>${esc(BB.kop)}</h1><div class="bb-rij"><div class="bb-links"><div class="b-berg" id="berg"></div>${hpHtml('hp')}</div><div class="bb-mid"><p class="b-timer small" id="ptimer">${mmss(bossSec() - inPhase())}</p><i class="bb-vel" id="vel" aria-hidden="true"></i></div><div class="bb-rechts" id="bbk"></div></div><p class="bb-tekst" id="bbt"></p></section>`;
  let bbVol = -1, bbTekst = '';
  function bossTick() {
    const left = bossSec() - inPhase(), e = $('ptimer'), t = BB.tekst.filter(x => left <= x[0]).at(-1) || BB.tekst[0], sprint = left <= D.sprintSec, vol = Math.floor(bossP() * MAPPEN + .001); if (!e) return; e.textContent = mmss(left);
    if (t[1] !== bbTekst || !$('bbt').textContent) { const was = bbTekst; bbTekst = t[1]; const b = $('bbt'); b.textContent = t[1]; b.classList.toggle('sprint', sprint); b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); if (sprint && was && left > 0) { SFX.sprint(); say(t[1]); } }
    if (vol !== bbVol || !$('bbk').firstChild) { const vliegt = bbVol >= 0 && vol > bbVol && !RM(); bbVol = vol; $('bbk').innerHTML = kastSvg(vol); if (vliegt) { const v = $('vel'); v.classList.remove('in'); void v.offsetWidth; v.classList.add('in'); } }
    const hp = $('hp'); if (hp && hp.getAttribute('aria-valuenow') !== String(rest())) hpShow();
    if (left <= 5 && left > 0) { const x = Math.ceil(left); if (x !== lastSec) SFX.last(); lastSec = x; } if (left <= 0 && lastSec !== -9) { lastSec = -9; SFX.gong(); }
    if (left <= -BB.slot) go('klasronde'); // the laptops showed Tijd! with the number of pupils, and went to the class round BB.voor seconds ago
  }

  // ----- K3, version 1.2: the class round (klasronde in lesdata/cycli.json), 33:30 to 35:15. The board counts 3, 2, 1, NU; every laptop starts its own clock on
  // that tap and works out with the same function which message is there (krStand, also in motor/). Nothing is sent. S.sub: 0 finger above the button, 1 counting
  // and the round, 2 hands, 3 the last blow on three, 4 the result. The round cannot be stopped by one wrong key: the laptops do not stop either.
  const KR = D.klasronde, KRV = KR.leesSec + KR.uitSec, KRN = KR.vragen.length;
  const krStand = sec => sec < 0 ? { k: -1, fase: 'wacht' } : sec >= KRV * KRN ? { k: KRN, fase: 'klaar' } : { k: Math.floor(sec / KRV), fase: sec % KRV < KR.leesSec ? 'lees' : 'uit', over: Math.max(0, KR.leesSec - sec % KRV) };
  let krPerf = null, krKey = ''; const krSec = () => !S.ronde ? null : (krPerf != null ? performance.now() - krPerf : now() - S.ronde) / 1000, krLoopt = () => { const s = krSec(); return s != null && s < KRV * KRN; }; // a change of the computer's clock does not disturb the round
  function krStart() { S.ronde = now() + 3000; krPerf = performance.now() + 3000; S.sub = 1; S.hand = null; S.last = S.won = false; save(); krTick(true); }
  function krKlap() { S.sub = 3; S.klapAt = now(); save(); SFX.drum(); krTick(true); }
  const zinBalk = x => `<p class="kai-zin vol" id="kzin">${esc(x)}</p>`;
  const krPunten = k => `<ol class="kr-punten" aria-hidden="true">${KR.vragen.map((q, i) => `<li class="${i < k ? 'af' : i === k ? 'nu' : ''}">${i + 1}</li>`).join('')}</ol>`;
  const bergHtml = x => `<div class="kr-berg"><div><div class="b-berg" id="berg"></div>${hpHtml('hp')}</div>${x || ''}</div>`;
  function krHtml(key) {
    if (S.sub === 0) return `<div class="kai-sc kr-start"><h1>${esc(KR.start.kop)}</h1><div class="kai-rij"><ol class="kr-post">${KR.vragen.map((q, i) => `<li>${app(q.app)}<b>${i + 1}</b></li>`).join('')}</ol><p class="kr-knop" aria-hidden="true"><span>${esc(KR.start.knop)}</span><svg viewBox="0 0 100 150"><path d="M38 146C20 120 6 104 12 96s18 0 24 8V22c0-16 22-16 22 0v44c4-8 18-6 18 4 6-6 16-2 16 8v28c0 18-6 28-12 40z"/></svg></p></div></div>${zinBalk(KR.start.zin)}`;
    if (S.sub === 1) { const sec = krSec();
      if (key.startsWith('tel')) return `<div class="kai-sc"><p class="kr-groot">${key.slice(3)}</p></div>${zinBalk(KR.start.zin)}`;
      if (key === 'nu') return `<div class="kai-sc"><p class="kr-groot nu">${esc(KR.start.knop)}!</p></div>${zinBalk('Tik!')}`;
      const s = krStand(sec), q = KR.vragen[s.k], kop = `<div class="kai-kop"><p class="kai-nr">Bericht ${s.k + 1} van ${KRN}</p>${krPunten(s.k)}</div>`;
      if (s.fase === 'lees') return `<div class="kai-sc k-msg f-stem kr-lees">${kop}<div class="kai-bericht">${app(q.app)}<div><small>${esc(q.van)}</small><p class="${q.tekst.length > 55 ? 'lang' : ''}">${esc(q.tekst)}</p></div></div><div class="kai-keus"><p><span>1</span><b>doen</b></p><p><span>2</span><b>niet doen</b></p></div><div class="kai-tik"><i id="tik"></i></div></div>${zinBalk('Kies op je laptop.')}`;
      return `<div class="kai-sc k-msg f-uit kr-uit">${kop}<div class="kai-rij"><div class="b-berg hit" id="bergk">${MO.monster(rest() / max())}</div><div class="kr-ant"><h1 class="kai-stempel"><span class="n${q.a}">${q.a}</span>${q.a === 1 ? 'Doen.' : 'Niet doen.'}</h1><p class="kai-weg">${esc(KR.klap)}</p></div></div></div>${zinBalk(q.zin)}`; }
    if (S.sub === 2) return `<div class="kai-sc kr-hand"><h1>${esc(KR.slot.kop)}</h1>${bergHtml(countBoss())}</div>${zinBalk(KR.slot.zin)}`;
    if (S.sub === 3) return `<div class="kai-sc"><h1>Allemaal één klap. Op drie!</h1><div class="kai-rij"><div class="b-berg" id="berg"></div><p class="kr-groot klein" id="count">${key.slice(4) || 3}</p></div></div>${zinBalk('Handen boven de tafel.')}`;
    return `<div class="kai-sc b-fight${S.won ? ' won' : ''}"><h1 id="fh">${S.won ? 'De Papierberg is weg!' : 'Wat een klap!'}</h1>${S.won ? `${winHtml()}${hpHtml('hp')}${'<div class="b-conf" aria-hidden="true">' + '<i></i>'.repeat(36) + '</div>'}` : bergHtml('')}</div><p class="kai-zin vol" id="flead">${S.won ? 'Dat deed de hele klas samen.' : `Nog ${rest()} papieren over. Sterk gespeeld, samen.`}</p>`;
  }
  function krTick(nu) {
    const e = $('kr'); if (!e || S.paused && S.sub !== 1) return; let key = 's' + S.sub; hint();
    if (S.sub === 0) { if (!krLoopt() && inPhase() >= KR.autoSec) return krStart(); }
    else if (S.sub === 1) { const sec = krSec(); if (sec == null) { S.sub = 0; return krTick(true); } const s = krStand(sec); if (s.fase === 'klaar') { if (lateAt() >= LA.bergVanaf) return krKlap(); S.sub = 2; S.handAt = now(); save(); return krTick(true); } key = sec < 0 ? 'tel' + Math.min(3, Math.ceil(-sec)) : sec < .8 ? 'nu' : s.k + s.fase; }
    else if (S.sub === 2 && now() - S.handAt >= KR.handSec * 1000) return krKlap();
    else if (S.sub === 3) { const n = 3 - Math.floor((now() - S.klapAt) / 1000); if (n <= 0) return lastBlow(); key = 'klap' + n; }
    else if (S.sub === 4 && now() - S.klapAt >= 10000) return go('eindscherm');
    if (key !== krKey || nu === true) { const anders = key !== krKey; krKey = key; e.innerHTML = krHtml(key); hpShow(); document.body.classList.toggle('goed', key === 'nu' || /uit$/.test(key) || S.sub === 4 && S.won); hint();
      if (anders) { if (/^tel|^klap/.test(key)) SFX.tick(); else if (key === 'nu') SFX.nu(); else if (/lees$/.test(key)) SFX.ping(); else if (/uit$/.test(key)) SFX.ding(); const h = e.querySelector('h1,.kr-groot,.kai-bericht'); say((h ? h.textContent + '. ' : '') + ($('kzin') || $('flead')).textContent); } }
    const b = $('tik'); if (b) b.style.transform = `scaleX(${(krStand(krSec()).over / KR.leesSec).toFixed(3)})`;
  }
  // a key during the round: one press never stops it; the arrow back goes to the button (for a false start), and from there the round that still runs is one key away
  function krTerug() { if (S.sub === 4) { S.last = S.won = false; S.sub = 2; S.handAt = now(); } else if (S.sub === 3) { S.sub = 2; S.handAt = now(); } else if (S.sub === 1) { S.sub = 0; S.at = now(); } else return step(-1); save(); krTick(true); }
  function krVerder(fase) { // space (fase false) or the arrow to the next phase (fase true)
    if (S.sub === 0) { if (krLoopt() && fase) { S.sub = 1; save(); return krTick(true); } return fase ? step(1) : krStart(); }
    if (S.sub === 1) { if (!fase) return; const d = now() - armed; if (armed && d >= 300 && d <= 2000) { armed = 0; S.sub = 2; S.handAt = now(); S.ronde = 0; krPerf = null; save(); return krTick(true); } if (!armed || d > 2000) armed = now(); return hint(); }
    if (fase || S.sub === 4) return go('eindscherm', 'key'); if (S.sub === 2) krKlap();
  }
  const countBoss = () => `<p class="b-pairs"><button type="button" class="b-btn" data-boss="-1" aria-label="Eén hand minder">−</button> <b id="slotn">${S.hand == null ? '?' : S.hand}</b> <button type="button" class="b-btn" data-boss="1" aria-label="Eén hand meer">+</button> <span>handen</span></p>`;
  // ----- K12, version 1.2: "Van Kai naar jou" (vankai), 38:30 to 43:30: every pupil one real step, two at the same time (laptop, own phone or paper), change
  // places halfway. Then "Laat zien" (laatzien) to 45:00: the partner looks at one thing, hands up, the last folder. The time runs back from 45:00.
  const VK = D.vankai, LZ = D.laatzien, sinds0 = () => (S.at - S.t0) / 1000;
  const bossSec = () => S.bossEnd ? Math.max(3, Math.min(360, (S.bossEnd - S.at) / 1000 - BB.slot + BB.voor)) : 150; // the boss on the laptops stops a fixed time after mission 4: BB.slot seconds before the class round
  const lzNa = () => { const rest = endAt - sinds0(); return rest >= LA.laatVol ? LA.laatSec : rest >= 200 ? LA.laatKort : 45; }, /* a class that is 8 minutes late: 45 seconds, the step itself comes first */ doeAll = () => Math.max(60, endAt - lzNa() - sinds0()), doe1 = () => doeAll() < LA.wisselVanaf; // doe1: too short to change places
  function vkHtml() {
    if (S.sub === 0) return `<div class="kai-sc vk-start"><h1>${esc(VK.start.kop)}</h1><div class="kai-rij"><div class="kai-tel af" aria-hidden="true"><small>Kai</small><b>✓</b></div><p class="vk-pijl" aria-hidden="true">→</p><div class="kai-tel" aria-hidden="true"><small>jij</small><b>?</b></div></div></div>${zinBalk(VK.start.zin)}`;
    if (S.sub === 2) return `<div class="kai-sc"><p class="kr-groot klein">${esc(VK.wissel.kop)}</p></div>${zinBalk(VK.wissel.zin)}`;
    const M = MO.qr.qr(new URL(VK.telefoon, /^https?:$/.test(location.protocol) ? new URL('./', location.href) : 'https://' + D.url).href), n = M.length + 8, art = { 0: MO.art('start'), 1: `<svg class="vk-qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="QR-code voor je eigen telefoon" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${MO.qr.qrPath(M)}" fill="#000"/></svg>`, 2: MO.art('stap') };
    return `<div class="kai-sc vk"><div class="vk-kop"><h1>${esc(VK.kop)}</h1><p class="b-timer" id="dtimer">${mmss(doeAll() - inPhase())}</p></div><ol class="vk-wie">${VK.wie.map(([a, b], i) => `<li class="w${i}">${art[i]}<b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ol><ol class="vk-stap">${VK.stappen.map((x, i) => `<li><span>${i + 1}</span>${esc(x)}</li>`).join('')}</ol></div>${zinBalk('')}`;
  }
  let vkKey = '', lz = { h: null, t: null }; // the two numbers of Laat zien live only here: not in sessionStorage, not in a request
  const vkZet = n => { S.sub = n; if (n === 2) S.wisAt = now(); save(); vkTick(true); (n === 2 ? SFX.fanfare : SFX.whoosh)(); };
  function vkTick(nu) {
    const e = $('vk'); if (!e) return; const el = inPhase(), all = doeAll(), left = all - el; if (left <= 0) { SFX.gong(); return go('laatzien'); }
    if (!S.paused && nu !== true) { if (S.sub === 0 && el >= VK.startSec) return vkZet(1); if (S.sub === 1 && !doe1() && el >= all / 2) return vkZet(2); if (S.sub === 2 && now() - S.wisAt >= VK.wisselSec * 1000) return vkZet(3); }
    if (vkKey !== String(S.sub)) { vkKey = String(S.sub); e.innerHTML = vkHtml(); say((e.querySelector('h1,.kr-groot') || {}).textContent + '. ' + $('kzin').textContent); hint(); }
    const t = $('dtimer'); if (!t) return; t.textContent = mmss(left); const r = VK.tekst.filter(x => left <= x[0] && !(doe1() && x[0] === 140)).at(-1)[1], z = $('kzin'); if (z.textContent !== r) z.textContent = r;
  }
  const vkVerder = () => S.sub === 3 || S.sub === 1 && doe1() ? go('laatzien', 'key') : vkZet(S.sub + 1);
  const vkTerug = () => S.sub === 0 ? step(-1) : vkZet(S.sub === 3 ? 1 : S.sub - 1);
  // Laat zien. S.sub: 0 show, 1 hands, 2 how many pupils, 3 the result and the last folder, 4 the closing line
  const lzLen = () => Math.max(30, Math.min(LA.laatSec, endAt - sinds0())), lzTot = () => lz.t == null ? 2 * pairs() : lz.t;
  const mapSvg = `<svg class="lz-map" viewBox="0 0 300 200" aria-hidden="true"><path d="M10 40V24a12 12 0 0 1 12-12h78l22 22h156a12 12 0 0 1 12 12v130a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12z"/><rect x="42" y="82" width="216" height="62" rx="8"/><path class="l" d="M118 128h122"/><text x="54" y="124">naam</text></svg>`;
  const kaartSvg = `<svg class="lz-kaart" viewBox="0 0 220 260" aria-hidden="true"><rect x="8" y="8" width="204" height="244" rx="18"/><path class="l" d="M36 44h120M36 68h148"/><g class="d"><rect x="52" y="104" width="116" height="104" rx="12"/><path d="M52 134h116M80 92v22M140 92v22"/><path class="v" d="M84 170l20 20 38-42"/></g></svg>`;
  function lzHtml() {
    const h = lz.h, t = lzTot(), hand = S.sub === 1 || S.sub === 2;
    if (S.sub === 0) return `<div class="kai-sc"><h1>${esc(LZ.kop)}</h1><div class="kai-rij lz-rij">${kaartSvg}<div class="b-art">${MO.art('rol')}</div></div></div>${zinBalk(LZ.zin)}`;
    if (hand) return `<div class="kai-sc kr-hand"><h1>${esc(LZ.hand)}</h1><p class="lz-tel"><span class="${S.sub === 1 ? 'nu' : ''}"><button type="button" class="b-btn" data-lz="-1" aria-label="Eén minder">−</button><b id="lzh">${h == null ? '?' : h}</b><button type="button" class="b-btn" data-lz="1" aria-label="Eén meer">+</button><small>handen</small></span><i>van</i><span class="${S.sub === 2 ? 'nu' : ''}"><button type="button" class="b-btn" data-lt="-1" aria-label="Eén leerling minder">−</button><b id="lzt">${t}</b><button type="button" class="b-btn" data-lt="1" aria-label="Eén leerling meer">+</button><small>leerlingen</small></span></p></div>${zinBalk(LZ.handzin)}`;
    if (S.sub === 3) return `<div class="kai-sc lz-uit"><h1>${esc(h == null ? LZ.leeg : h >= t ? LZ.alle : LZ.uit.replace('{h}', h).replace('{t}', t))}</h1><div class="kai-rij">${mapSvg}<div class="lz-kast">${kastSvg(MAPPEN)}</div></div></div>${zinBalk(LZ.map)}`;
    return `<div class="kai-sc lz-slot"><h1>${esc(LZ.slot)}</h1><div class="lz-kast dicht">${kastSvg(MAPPEN)}</div></div>${zinBalk(LZ.slotzin)}`;
  }
  let lzKey = '';
  const lzZet = n => { typed = { at: 0, v: 0 }; S.sub = n; save(); lzTick(true); (n === 3 ? SFX.fanfare : n === 4 ? SFX.unlock : SFX.whoosh)(); };
  function lzTick(nu) {
    const e = $('lz'); if (!e) return; const el = inPhase(), f = lzLen() / LA.laatSec; if (el >= lzLen()) { SFX.gong(); return go('einde'); }
    if (!S.paused && nu !== true) { if (S.sub === 0 && el >= LZ.handVanaf * f) return lzZet(1); if (S.sub < 3 && el >= LZ.uitVanaf * f && (lz.h == null || now() - typed.at > 6000)) return lzZet(3); if (S.sub === 3 && el >= LZ.slotVanaf * f) return lzZet(4); }
    if (lzKey !== String(S.sub)) { lzKey = String(S.sub); e.innerHTML = lzHtml(); document.body.classList.toggle('goed', S.sub >= 3); say(e.querySelector('h1').textContent + '. ' + $('kzin').textContent); hint(); }
  }
  const lzTyp = d => { const wat = S.sub === 2 ? 't' : 'h'; typed = { v: now() - typed.at < 1300 && typed.v ? Math.min(99, typed.v * 10 + d) : d, at: now() }; lzZetGetal(wat, typed.v); };
  function lzZetGetal(wat, v) { lz[wat] = Math.max(0, Math.min(60, v)); typed.at = now(); if (lz.h != null && wat === 'h' && lz.h > lzTot()) lz.t = lz.h; const a = $('lzh'), b = $('lzt'); if (a) a.textContent = lz.h == null ? '?' : lz.h; if (b) b.textContent = lzTot(); SFX.tick(); }
  const lzVerder = () => S.sub === 1 && lz.h == null ? lzZet(3) : S.sub === 4 ? go('einde', 'key') : lzZet(S.sub + 1), lzTerug = () => S.sub === 0 ? step(-1) : lzZet(S.sub === 3 && lz.h == null ? 1 : S.sub - 1);
  // The win: every paper is in the cabinet. One wide scene, so the end of the class game fills the board.
  const winHtml = () => {
    return `<svg class="b-win" viewBox="0 -42 1000 480" aria-hidden="true">${Array.from({ length: 14 }, (x, i) => `<path class="ray" transform="rotate(${i * 360 / 14} 500 220)" d="M500 220L455 -330H545Z"/>`).join('')}
      <rect class="kast" x="326" y="66" width="348" height="352" rx="24"/>${la(86, 0)}${la(194, 1)}${la(302, 0)}${lk(368, 14)}${lk(436, 14)}${lk(504, 14)}${lk(572, 14)}
      <g class="pap"><path class="bl" d="M92 316h150v92H92z" transform="rotate(-3 167 362)"/><path class="st" d="M128 346q8-9 16 0M186 344q8-9 16 0M146 376q20 16 42-1"/><path class="st" d="M246 372L276 232"/><path class="vl" d="M277 232q34-16 60 2l-12 56q-28-14-58 0z"/></g>
      <g class="okg"><path class="ok" d="M752 236l52 54 104-128"/></g></svg>`; };
  function setBoss(n) { if (S.phase !== 'klasronde' || S.sub !== 2) return; S.hand = Math.max(0, Math.min(2 * pairs(), n)); S.handAt = now(); save(); const e = $('slotn'); if (e) e.textContent = S.hand; bam(); }
  function lastBlow() { S.last = true; S.won = rest() === 0; S.sub = 4; save(); krTick(true); bam(); SFX.klap(); if (S.won) setTimeout(SFX.fanfare, 250); }
  function setMin(d) { const n = Math.min(45, Math.max(35, S.minuten + d)); if (n === S.minuten) return; S.minuten = n; save(); render(); const e = document.querySelector(`[data-min="${d < 0 ? '-1' : '1'}"]`); if (e) e.focus(); }
  function setPairs(d) { const n = Math.min(20, Math.max(2, pairs() + d)); if (n === pairs()) return; S.pairs = n; save(); const id = d < 0 ? '-1' : '1'; render(); const e = document.querySelector(`[data-pairs="${id}"]`); if (e) e.focus(); }
  // Klaarzetten: which sound files are really there
  const stemKlaar = {}; const stemTekst = () => { const N = Object.keys(ST.clips), mis = N.filter(x => VO.weg[x]); return S.stem === false ? 'Het bord toont de zinnen. U leest voor en drukt op spatie.' : mis.length ? `Speelt niet: ${mis.join(', ')}. Daar leest u voor.` : `${N.filter(x => stemKlaar[x]).length} van de ${N.length} bestanden klaar. Het bord leest voor en gaat vanzelf verder.`; };
  function stemProef() { if (S.stem === false) return; const zet = () => { const e = $('stemst'); if (e) e.textContent = stemTekst(); }; Object.entries(ST.clips).forEach(([n, c]) => { if (stemKlaar[n] || VO.weg[n]) return; const a = new Audio(); a.preload = 'metadata'; a.addEventListener('loadedmetadata', () => { stemKlaar[n] = true; zet(); }); a.addEventListener('error', () => { VO.weg[n] = true; zet(); }); a.src = c.file; }); }
  // The class code by hand (26 Dec 2026, a test teacher typed it and tapped Start: the code was gone). The field counts as soon as it holds a class code, without Zet; what is typed
  // survives another button; a code that cannot exist says why; and the address takes the code, so a reload keeps the typed one.
  function zetKlas(v, meld) {
    const x = String(v || '').replace(/\s+/g, '').toUpperCase(), k = okKlas(x); klasTyp = k ? null : x; klasMis = !k && !!meld && !!x; if (!k) return false; if (k === KLAS) return true;
    KLAS = k; S.klas = k; S.klasFout = false; klasHand = true; save(); try { const u = new URL(location.href); u.searchParams.set('klas', k); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { /* no history here */ } return true;
  }
  let klasHand = false;
  function klasVeld() { // reads the field for Zet, Enter and Start; false: something stands there that is no class code, or a code was taken out
    const e = $('klasin'); if (!e || !e.value.trim() && !KLAS || zetKlas(e.value, true)) return true; klasMis = true; return false; }
  function setupHtml() {
    const vids = D.brief.map(b => { const v = S.vid[b.n] || {}; return `<li>Briefing ${b.n} · ${esc(b.title)}: <b class="${v.ok ? 'ok' : ''}" id="vs${b.n}">${v.ok ? 'video klaar' : v.err ? 'geen video: Voorlezen werkt zonder' : 'video zoeken...'}</b></li>`; }).join('');
    const allOk = D.brief.every(b => (S.vid[b.n] || {}).ok);
    const any = S.draft || D.brief.some(b => (S.vid[b.n] || {}).ok);
    return `<section class="b-scene b-setup"><p class="b-kick">Klaarzetten · minder dan 10 minuten</p><h1>Route 18 · gok, kijk, doe</h1>
      <form class="b-klas" id="klasf"><label>Klascode <input id="klasin" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(klasTyp != null ? klasTyp : KLAS)}"${klasMis ? ' aria-invalid="true" aria-describedby="klasmis"' : ''}></label> <button type="submit" class="b-btn">Zet</button>${klasMis ? ' <span class="b-warn" role="alert" id="klasmis"><b>Deze klascode klopt niet.</b> Een klascode heeft 5 tekens: letters en cijfers, nooit I, O, 0 of 1.</span>' : KLAS ? cyKlasOk(KLAS) || !klasHand && Q.get('klas') ? klasHand ? ` <span id="klasstaat"><b>✓ ${esc(KLAS)} staat.</b></span>` : '' : ' <span id="klaskijk"><b>Klopt deze klascode?</b> Vergelijk hem met het docentscherm.</span>' : S.klasFout ? ' <span class="b-warn" role="alert" id="klasfout"><b>Eerst de klascode.</b> Tik op het docentscherm op Maak de klascode. Typ hem hier en tik op Zet.</span>' : ' <span>Typ de klascode van het docentscherm. Dan kloppen de startcodes van de missies.</span>'}</form>
      <ol class="b-check"><li><b>Geluid:</b> <button type="button" class="b-btn y" data-b="test">Test geluid</button> <span>Hoort u de toon achter in de klas?</span></li>
      <li><b>Tweetallen:</b> <span class="b-seg"><button type="button" class="b-btn" data-pairs="-1" aria-label="Eén tweetal minder">−</button> <b id="fpairs">${pairs()}</b> <button type="button" class="b-btn" data-pairs="1" aria-label="Eén tweetal meer">+</button></span> <span>Hoeveel laptops spelen mee?</span></li>
      <li><b>Tijd:</b> <span class="b-seg"><button type="button" class="b-btn" data-min="-1" aria-label="Eén minuut minder">−</button> <b id="fmin">${S.minuten}</b> <button type="button" class="b-btn" data-min="1" aria-label="Eén minuut meer">+</button></span> <span>minuten tot de bel. Begint u later? Zet hem lager: het bord haalt zelf in.</span></li>
      <li><b>Laptops:</b> <button type="button" class="b-btn" data-b="lapsnd" id="lapsnd" aria-pressed="${S.lapSnd}">Geluid op de laptops: ${S.lapSnd ? 'aan' : 'uit'}</button> <span>Klaarzetten kan nu al: ${esc(D.url)}${esc(linkQ())}</span></li>
      ${Object.keys(ST.clips).length ? `<li><b>De stem:</b> <button type="button" class="b-btn" data-b="stem" id="stem" aria-pressed="${S.stem !== false}">Stem: ${S.stem !== false ? 'aan' : 'uit'}</button> <span id="stemst">${stemTekst()}</span></li>` : ''}
      <li><b>De briefings:</b> <span>het bord toont bewegend beeld met een zin eronder. ${Object.keys(ST.clips).length ? 'Zonder stem leest u' : 'U leest'} de zin voor en drukt op spatie.</span> <a href="voorleesscript.html" target="_blank" rel="noopener">Eerst doorlezen</a></li></ol>
      <details class="b-vid"${any ? ' open' : ''}><summary>Video's in plaats van voorlezen (niet nodig)</summary><p><span class="b-seg" role="group" aria-label="Briefings"><button type="button" class="b-btn${S.mode === 'voorlees' ? ' on' : ''}" data-b="mode" data-v="voorlees" aria-pressed="${S.mode === 'voorlees'}">Voorlezen</button><button type="button" class="b-btn${S.mode === 'video' ? ' on' : ''}" data-b="mode" data-v="video" aria-pressed="${S.mode === 'video'}"${allOk ? '' : ' disabled'}>Video</button></span> Video kan pas als alle vier de video's er zijn.</p><ul>${vids}</ul><label class="b-file">Video's van deze computer of een USB-stick laden <input type="file" id="files" accept="video/mp4" multiple></label>${S.draft ? '<p class="b-warn" role="alert" id="draftwarn"><b>Conceptvideo geladen.</b> In beeld staat CONCEPT en er is nog geen stem. Alleen om te proberen, niet voor een klas.</p>' : ''}</details>
      <button type="button" class="b-btn big y" data-b="start" id="bstart">Start het bord (0:00)</button></section>`;
  }
  function render() {
    const k = S.phase, n = numOf(k); let h = '';
    if (k === 'setup') h = setupHtml();
    else if (k === 'intro') h = '<section class="b-kai" id="kai"></section>';
    else if (k === 'login') h = `<section class="b-scene"><p class="b-kick">Inloggen</p><h1>Pak de laptop</h1><div class="b-login">${qrHtml()}<div>${KLAS ? big(KLAS, 'klascode') : ''}<p class="b-lead">${esc(D.url)}</p><p class="b-lead">Eén scherm per tweetal. Tik op Start. Links tikt, rechts vraagt: waarom?${S.lapSnd ? ' Geluid mag aan.' : ''}</p></div></div></section>`;
    else if (k === 'startcheck') h = timedHtml('Startcheck', 'Vier vragen en een extra vraag', 'Op je laptop. Je hoeft nog niets te weten. Geen hulp. Klaar? Kijk naar het bord.', 120);
    else if (k.startsWith('brief')) h = S.mode === 'video' ? (S.sub < PR ? `<section class="b-scene b-brief"><div class="b-prijs">${prijsHtml(n)}</div></section>` : videoHtml(n)) : readHtml(n);
    else if (k.startsWith('mis')) h = misHtml(n);
    else if (k.startsWith('reveal')) h = revealHtml(n);
    else if (k === 'kast') h = kastViewHtml();
    else if (k === 'eindcheck') h = timedHtml('Eindcheck', 'Dezelfde soort vragen als aan het begin', 'Op je laptop. Geen hulp. Daarna de eindbaas.', 120);
    else if (k === 'eindbaas') h = bossHtml();
    else if (k === 'klasronde') h = '<section class="b-kai" id="kr"></section>';
    else if (k === 'eindscherm') h = `<section class="b-scene"><p class="b-kick">Op je laptop · nog <span id="stimer">${mmss(stepLeft())}</span></p><h1>Twee tikken. Dan Verstuur.</h1><ol class="b-tiles">${[['1', 'Hoe leuk?'], ['2', 'Hoeveel geleerd?'], ['3', 'Verstuur']].map(([n, x]) => `<li><span>${n}</span><b>${x}</b></li>`).join('')}</ol><p class="b-lead">Eerlijk antwoord helpt ons het meest.</p></section>`;
    else if (k === 'nabespreken') h = debriefHtml();
    else if (k === 'strook') h = '<section class="b-kai" id="vk"></section>'; else if (k === 'laatzien') h = '<section class="b-kai" id="lz"></section>';
    else h = `<section class="b-scene"><p class="b-kick">Einde</p><h1>Dank jullie wel!</h1>${S.won ? '<p class="b-lead">De Papierberg is weg. Dat deed de hele klas samen.</p>' : ''}<p class="b-lead">Laat je kaart thuis zien.</p></section>`;
    $('stage').innerHTML = h; top(); hint(); hpShow(); if (k.startsWith('brief') && S.mode !== 'video') wirePodium(n); if (k.startsWith('brief') && S.mode === 'video' && S.sub >= PR) wireVideo(n); document.body.classList.toggle('in-prijs', k.startsWith('brief') && S.sub < PR); document.body.classList.toggle('in-brief', k.startsWith('brief')); if (k === 'setup') { probe(); stemProef(); } document.body.classList.toggle('in-kai', ['intro', 'klasronde', 'strook', 'laatzien'].includes(k)); document.body.classList.remove('rood', 'goed'); if (k === 'intro') { inKey = ''; introTick(); } if (k === 'klasronde') { krKey = ''; krTick(true); } if (k === 'strook') { vkKey = ''; vkTick(true); } if (k === 'laatzien') { lzKey = ''; lzTick(true); } if (k === 'eindbaas') { bbVol = -1; bbTekst = ''; lastSec = -1; bossTick(); }
    if (k === 'kast' || k.startsWith('reveal')) setTimeout(() => document.querySelectorAll('.b-lock.anim').forEach(l => l.classList.add('go')), RM() ? 0 : 400);
  }
  function top() {
    $('clock').textContent = mmss(clock()); $('phase').textContent = (S.paused ? 'Pauze · ' : '') + label(S.phase) + (nLate() >= 2 ? ` · ${nLate()} min later` : '');
    $('pauze').hidden = !S.paused; $('pauze').textContent = D.pauze; $('snd').textContent = S.snd ? 'Geluid aan' : 'Geluid uit'; $('snd').setAttribute('aria-pressed', String(S.snd));
    // eight blocks, so that the names stay readable on a 1366 px board too
    const i = PH.indexOf(S.phase), at = Object.fromEntries(D.plan.map(p => [p[0], p[1]])), shown = BLOKKEN.map(([k2, x], n) => ({ x, t: at[k2], a: PH.indexOf(k2), b: n + 1 < BLOKKEN.length ? PH.indexOf(BLOKKEN[n + 1][0]) : PH.indexOf('einde') }));
    $('line').innerHTML = shown.map(b => { const nu = i >= b.a && i < b.b; return `<li class="${nu ? 'now' : i >= b.b ? 'past' : ''}"${nu ? ' aria-current="step"' : ''}><b>${mmss(b.t)}</b> ${esc(b.x)}</li>`; }).join('');
  }
  // One line for the teacher on every screen: what do I do now? The keys stand small behind it (bord.html).
  function hint() {
    const k = S.phase, L8 = nLate(), wie = L8 >= 2 ? `De klas is ${L8} minuten later. ` : ''; let x = 'Spatie: verder.';
    if (k === 'setup') x = 'Test het geluid, controleer de klascode en tik op Start het bord.';
    else if (k === 'intro') { const { s, f } = introNu(); x = f === 'lees' ? 'Laat de klas lezen.' : f === 'stem' ? 'Typ 1 of 2: wat kiest het grootste deel? Niets typen mag ook.' : f === 'uit' ? (S.kai[s.n] ? 'Lees de zin voor. Verkeerd getypt? Typ het andere cijfer.' : 'Lees de zin voor.') : s.k === 'open' ? 'Laptops open. Het bord gaat vanzelf verder.' : 'Lees de zin voor. Het bord loopt vanzelf.'; }
    else if (k === 'login') x = 'Een laptop per tweetal. Is iedereen binnen? Spatie: de startcheck.';
    else if (k === 'startcheck') x = 'Geef geen hulp. Is de klas klaar? Spatie: briefing 1.';
    else if (k.startsWith('brief') && S.mode !== 'video' && VO.aan && !S.paused) x = VO.wacht ? (S.sub ? `Tweetallen tikken hun gok en steken vingers op. Het antwoord komt over ${voOver()} seconden. Spatie: meteen.` : `De klas roept een bod. Het kaartje komt over ${voOver()} seconden. Spatie: meteen.`) : 'De stem leest voor. Het bord gaat vanzelf verder. Spatie: de volgende zin.';
    else if (k.startsWith('brief') && S.sub < PR) x = S.sub ? 'Lees voor. Spatie: de briefing.' : 'Lees de vraag voor. De klas roept een bod. Spatie: het kaartje.';
    else if (k.startsWith('brief') && S.mode === 'video') x = (S.vid[numOf(k)] || {}).over ? 'De klas steekt vingers op. Spatie: het antwoord.' : 'Spatie: video starten of pauzeren. De video stopt vanzelf bij de gok.';
    else if (k.startsWith('brief')) { const st = zinnen(numOf(k))[S.sub - PR]; x = !st ? 'Lees de zin voor.' : st.mark === 'gok' ? 'Tweetallen tikken hun gok en steken 1 of 2 vingers op. Spatie: het antwoord.' : st.mark === 'missie' ? 'Lees voor. Spatie: de missieklok start.' : `Lees de zin voor (${S.sub + 1 - PR} van ${zinN - PR}). Spatie: de volgende.`; }
    else if (k === 'reveal3' && S.sub) x = S.sub === 1 ? 'De klas roept. Spatie: de drie tekens.' : 'Lees de laatste regel voor. Spatie: briefing 3.';
    else if (k.startsWith('reveal') && late() >= LA.telVanaf) x = wie + 'Sla het tellen over. Spatie: meteen verder.';
    else if (k.startsWith('reveal')) x = 'Tel de handen en typ het getal. Overslaan mag. Spatie: verder.';
    else if (k.startsWith('mis')) x = S.misOff ? `${wie}Deze missie is ${S.misOff} seconden korter. Dat hoeft u niet te zeggen.` : 'Loop rond. Het bord gaat om 0:00 vanzelf verder. Eerder stoppen: twee keer spatie.';
    else if (k === 'kast') x = late() >= LA.telVanaf ? 'Niet tellen nu. Het bord gaat vanzelf naar de eindcheck.' : 'Hand op bij slot 4? Typ het getal. Het bord gaat vanzelf verder.';
    else if (k === 'eindcheck') x = 'Geef geen hulp. Het bord gaat vanzelf naar de eindbaas.';
    else if (k === 'eindbaas') x = 'De laptops spelen. Loop rond. Het bord gaat vanzelf naar de klasronde.';
    else if (k === 'klasronde') x = S.sub === 0 ? (krLoopt() ? 'De ronde loopt nog: pijl rechts gaat terug. Opnieuw beginnen: spatie.' : `Alle vingers boven de knop? Spatie. Over ${Math.max(0, Math.ceil(KR.autoSec - inPhase()))} seconden telt het bord zelf af.`)
      : S.sub === 1 ? (armed && now() - armed <= 2000 ? 'Nog een keer pijl rechts? Dan stopt de ronde op het bord.' : 'U hoeft niets te doen. Klap mee als het goed is.') : S.sub === 2 ? 'Tel de handen en typ het getal. Spatie: de laatste klap.' : S.sub === 3 ? 'Tel hardop mee: drie, twee, een.' : 'Spatie: verder. Het bord gaat ook vanzelf.';
    else if (k === 'eindscherm') x = 'Zeg: tik nu op Verstuur. Het bord gaat vanzelf naar de nabespreking.';
    else if (k === 'strook') x = S.sub === 0 ? 'Lees voor. Het bord gaat vanzelf verder.' : S.sub === 2 ? 'Laat de klas wisselen. Wie een telefoon heeft, gaat door.' : doe1() ? 'Loop rond. Er is geen tijd voor een wissel. Het bord gaat vanzelf verder.' : S.sub === 1 ? 'Loop rond. Telefoons mogen even. Halverwege zegt het bord: wissel.' : 'Loop rond. Vraag: welke dag kies jij? Het bord gaat vanzelf verder.';
    else if (k === 'laatzien') x = S.sub === 0 ? 'Laat maatjes elkaars kaart zien. Spatie: handen op.' : S.sub === 1 ? 'Typ het aantal handen. Spatie: verder. Niets typen mag ook.' : S.sub === 2 ? 'Klopt het aantal leerlingen? Anders typen. Spatie: de uitslag.' : S.sub === 3 ? (lz.h == null ? 'Lees de zin voor. Het bord gaat vanzelf verder.' : 'Schrijf de twee getallen op uw A4. Het bord bewaart ze niet.') : 'Lees voor. Het bord sluit de les om 45:00.';
    else if (k === 'nabespreken') x = (deb().length < D.debrief.length ? `${wie}Vandaag een stelling. ` : '') + (S.sub === 0 ? 'Laat de klas overleggen. Spatie: aftellen.' : S.sub === 1 ? 'Vingers op. Spatie: het antwoord.' : `Lees het antwoord voor. Spatie: ${S.k >= deb().length - 1 ? 'Van Kai naar jou.' : 'de volgende.'}`);
    const e = $('hint'); if (e.textContent !== x) e.textContent = x;
  }
  // ----- the video: pause at the guess, on at the teacher's space, to the mission at the end -----
  function wireVideo(n) {
    const v = $('bv'), b = B(n), g = S.vid[n] = S.vid[n] || {}; if (!v) return;
    v.addEventListener('timeupdate', () => { if (!g.paused && v.currentTime >= b.pauseAt) { g.paused = true; g.over = true; v.pause(); $('gok').hidden = false; SFX.drum(); hint(); say('Gok eerst: steek 1 of 2 vingers op.'); save(); } });
    v.addEventListener('ended', () => { if (S.phase === 'brief' + n) go('mis' + n); });
    v.addEventListener('error', () => { g.err = true; save(); render(); });
    v.addEventListener('loadedmetadata', () => { if (g.at && g.at < v.duration) v.currentTime = g.at; });
  }
  function probe() {
    D.brief.forEach(b => { const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true; const g = S.vid[b.n] = S.vid[b.n] || {};
      v.addEventListener('loadedmetadata', () => { g.ok = true; g.err = false; const e = $('vs' + b.n); if (e) { e.textContent = `video klaar (${mmss(v.duration)})`; e.className = 'ok'; } const vb = document.querySelector('[data-b="mode"][data-v="video"]'); if (vb && D.brief.every(x => (S.vid[x.n] || {}).ok)) vb.disabled = false; });
      v.addEventListener('error', () => { g.ok = false; g.err = true; const e = $('vs' + b.n); if (e) { e.textContent = 'geen video: Voorlezen werkt zonder'; e.className = ''; } });
      v.src = S.files[b.file] || b.video; });
  }
  // ----- the space bar: the next step of this phase -----
  function next() {
    const k = S.phase, n = numOf(k);
    if (k === 'setup') return go('intro', 'key'); if (!stopMis()) return; // bug 3
    if (k === 'intro') return introSkip();
    if (k.startsWith('brief') && S.mode === 'video' && S.sub < PR) { S.sub++; save(); render(); if (S.sub === PR) playVideo(); return; }
    if (k.startsWith('brief') && S.mode === 'video') { const v = $('bv'), g = S.vid[n] || {}; if (!v || g.err) return go('mis' + n, 'key');
      if (g.over) { g.over = false; $('gok').hidden = true; SFX.ding(); playVideo(); save(); hint(); return; } if (v.paused) playVideo(); else v.pause(); return; }
    if (k.startsWith('brief')) { if (S.sub >= zinN - 1) return go('mis' + n, 'key'); S.sub++; save(); zin(n); return; }
    if (k === 'reveal3' && S.sub < 2) { S.sub++; save(); render(); (S.sub === 1 ? SFX.whoosh : SFX.ding)(); return; }
    if (k === 'klasronde') return krVerder(false);
    if (k === 'eindscherm') return go(naStap(), 'key'); if (k === 'strook') return vkVerder(); if (k === 'laatzien') return lzVerder();
    if (k === 'nabespreken') { if (S.sub === 0) { S.sub = 1; save(); render(); countdown(); return; } if (S.sub === 1) { S.sub = 2; save(); render(); SFX.ding(); return; } if (S.k >= deb().length - 1) return go('strook', 'key'); S.k++; S.sub = 0; save(); render(); SFX.whoosh(); return; }
    step(1);
  }
  function terug() { // one step back within the phase, else the phase before
    const k = S.phase; if (k === 'intro') return introTerug(); if (k === 'klasronde') return krTerug(); if (k === 'strook') return vkTerug(); if (k === 'laatzien') return lzTerug();
    if (k.startsWith('brief') && S.sub > 0) { S.sub--; save(); return S.mode === 'video' ? render() : zin(numOf(k)); }
    if (k === 'reveal3' && S.sub > 0) { S.sub--; save(); return render(); }
    if (k === 'nabespreken' && (S.sub || S.k)) { if (S.sub) S.sub = 0; else { S.k--; S.sub = 2; } save(); return render(); }
    step(-1);
  }
  function countdown(then) { let c = 3; SFX.drum(); const iv = setInterval(() => { const e = $('count'); if (!e) return clearInterval(iv); c--; if (c > 0) { e.textContent = String(c); SFX.tick(); } else { clearInterval(iv); if (then) return then(); e.textContent = 'Vingers op!'; e.classList.add('go'); SFX.klap(); } }, 1000); }
  // ----- the clock: the class minute, the mission clock (to the reveal at 0:00), the intro scenes -----
  let lastSec = -1;
  function tick() {
    if (!S.t0) return; top(); if (S.paused) return; const k = S.phase, el = inPhase();
    if (k.startsWith('brief')) { const v = $('bv'), g = S.vid[numOf(k)]; if (v && g && !v.paused) { g.at = v.currentTime; if (Math.round(v.currentTime) % 3 === 0) save(); } }
    if (k === 'intro') return;
    if (k === 'kast') { const left = kastLeft(), e = $('kleft'); if (e) e.textContent = left > 0 ? `Over ${mmss(left)} gaat iedereen.` : 'Tijd voor de eindcheck.'; if (left <= 0) { SFX.gong(); go('eindcheck'); } return; }
    if (k.startsWith('mis')) { const n = numOf(k), left = misLeft(n), e = $('mtimer'), cv = $('mcodev'); if (e) { e.textContent = mmss(left); e.closest('.b-mis').classList.toggle('low', left <= 30); } if (cv && cv.textContent !== String(codeNow(n))) cv.textContent = String(codeNow(n));
      arm(); const s = Math.ceil(left); if (s <= 10 && s > 0 && s !== lastSec) (s <= 3 ? SFX.last : SFX.tick)(); lastSec = s;
      if (left <= 0) { SFX.gong(); go(n < 4 ? 'reveal' + (n + 1) : 'kast'); } return; }
    if (k === 'klasronde') return;
    if (k === 'eindbaas') return bossTick();
    if (k === 'strook') return vkTick(); if (k === 'laatzien') return lzTick(); if (k === 'nabespreken') { const over = clock() - nabEnd(); if (over >= 25 || over >= 0 && S.sub === 2 && S.k >= deb().length - 1) go('strook'); return; }
    const se = $('stimer'); if (se) { se.textContent = mmss(stepLeft()); if (stepLeft() <= 0) go(naStap()); return; }
    const pt = $('ptimer'); if (pt) { const sec = k === 'startcheck' || k === 'eindcheck' ? 120 : 0, left = sec - el; pt.textContent = mmss(left); if (left <= 0 && lastSec !== -9) { lastSec = -9; SFX.gong(); if (k === 'eindcheck') go('eindbaas'); } else if (left > 0) lastSec = -1; }
  }
  setInterval(tick, 250); setInterval(() => { if (S.phase === 'intro' && !S.paused) introTick(); else if (S.phase === 'klasronde') krTick(); else voTick(); }, 80);

  // ----- input -----
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return;
    if (b.id === 'next') return S.phase === 'klasronde' ? krVerder(true) : step(1); if (b.id === 'prev') return S.phase === 'intro' ? introTerug() : S.phase === 'klasronde' ? krTerug() : step(-1);
    if (b.id === 'snd') { S.snd = !S.snd; if (VO.au) VO.au.muted = !S.snd; save(); top(); if (S.snd) SFX.ding(); return; }
    if (b.id === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); return; }
    if (b.dataset.slot) { const i = slotI(); return setSlot((S.slots[i] == null ? Number(b.dataset.slot) < 0 ? pairs() + 1 : 0 : S.slots[i]) + Number(b.dataset.slot)); }
    if (b.dataset.boss) return setBoss((S.hand == null ? Number(b.dataset.boss) < 0 ? pairs() + 1 : 0 : S.hand) + Number(b.dataset.boss)); if (b.dataset.lz) return lzZetGetal('h', (lz.h == null ? Number(b.dataset.lz) < 0 ? lzTot() + 1 : 0 : lz.h) + Number(b.dataset.lz)); if (b.dataset.lt) return lzZetGetal('t', lzTot() + Number(b.dataset.lt)); if (b.dataset.pairs) return setPairs(Number(b.dataset.pairs)); if (b.dataset.min) return setMin(Number(b.dataset.min));
    if (b.dataset.kai) return kaiKies(Number(b.dataset.kai));
    const a = b.dataset.b;
    if (a === 'test') { S.snd = true; save(); top(); SFX.fanfare(); setTimeout(SFX.gong, 1200); b.textContent = 'Nog een keer'; }
    else if (a === 'mode' || a === 'voorlees') { const m = a === 'voorlees' ? 'voorlees' : b.dataset.v; if (m === 'video' && !D.brief.every(x => (S.vid[x.n] || {}).ok)) return; S.mode = m; S.sub = 0; save(); render(); }
    else if (a === 'stem') { S.stem = S.stem === false; save(); render(); const e = $('stem'); if (e) e.focus(); }
    else if (a === 'lapsnd') { S.lapSnd = !S.lapSnd; save(); render(); const e = $('lapsnd'); if (e) e.focus(); }
    else if (a === 'stopmis' && S.phase.startsWith('mis')) step(1);
    else if (a === 'start') go('intro', 'key');
  });
  // Videos come only from the address in bord-data.js (final videos, when hosted) or from files the teacher picks here. A draft (its name has
  // "concept") is taken for the briefing whose number is in its name, and Klaarzetten says that it is a draft with CONCEPT in the picture.
  document.addEventListener('change', e => { if (e.target.id === 'files') { [...e.target.files].forEach(f => { const m = /zaak(\d)/.exec(f.name), b = m && D.brief.find(x => x.n === +m[1]); if (!b) return; S.files[b.file] = URL.createObjectURL(f); S.vid[b.n] = {}; if (/concept/i.test(f.name)) S.draft = true; }); render(); } });
  document.addEventListener('submit', e => { if (e.target.id !== 'klasf') return; e.preventDefault(); const goed = klasVeld() && !!KLAS; if (!goed && !klasMis) S.klasFout = true; render(); if (!goed) $('klasin').focus(); });
  document.addEventListener('input', e => { if (e.target.id !== 'klasin') return; const was = KLAS; klasMis = false; if (!zetKlas(e.target.value) || KLAS === was) return; render(); const f = $('klasin'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); });
  document.addEventListener('keydown', e => {
    if (e.target && e.target.closest && e.target.closest('input')) { if (e.key === 'Enter' && e.target.id !== 'klasin') e.target.blur(); return; } // Enter in the field of the class code sends its form
    const los = !e.ctrlKey && !e.metaKey && !e.altKey;
    if (S.phase === 'intro' && los && /^[12]$/.test(e.key)) { e.preventDefault(); return kaiKies(Number(e.key)); }
    if (S.phase === 'intro' && !e.repeat && /^(ArrowLeft|ArrowUp|PageUp)$/.test(e.key)) { e.preventDefault(); return introTerug(); }
    if (S.phase === 'intro' && !e.repeat && /^(ArrowRight|PageDown)$/.test(e.key)) { e.preventDefault(); return introSkip(); }
    if (/^[0-9]$/.test(e.key) && slotI() >= 0 && !(S.phase === 'reveal3' && S.sub) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); return typeSlot(Number(e.key)); }
    if (/^(ArrowUp|PageUp)$/.test(e.key) && !e.repeat && S.phase !== 'setup') { e.preventDefault(); return terug(); }
    if (S.phase === 'klasronde' && !e.repeat && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); return e.key === 'ArrowLeft' ? krTerug() : krVerder(true); }
    if (S.phase === 'laatzien' && (S.sub === 1 || S.sub === 2) && los && /^[0-9]$/.test(e.key)) { e.preventDefault(); return lzTyp(Number(e.key)); }
    if (S.phase === 'klasronde' && S.sub === 2 && los && /^[0-9]$/.test(e.key)) { e.preventDefault(); const d = Number(e.key); typed = { v: now() - typed.at < 1300 && typed.v ? typed.v * 10 + d : d, at: now() }; return setBoss(typed.v); }
    if (e.repeat && /^( |Spacebar|Enter|Arrow|Page)/.test(e.key)) return e.preventDefault(); // a key that is held down is one press
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'PageDown' || e.key === 'Enter' && e.target === $('stage')) { e.preventDefault(); next(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (stopMis()) step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'm' || e.key === 'M') { S.snd = !S.snd; if (VO.au) VO.au.muted = !S.snd; save(); top(); } else if (e.key === 'f' || e.key === 'F') $('full').click();
    else if (e.key === 'p' || e.key === 'P') { if (!S.t0 || S.phase === 'klasronde' && S.sub === 1) return; /* the round on the laptops cannot pause */ if (S.paused) { const d = now() - S.pausedAt, n = S.phase.startsWith('mis') ? numOf(S.phase) : 0; S.at += d; S.handAt += d; S.klapAt += d; if (n && S.misAt[n]) S.misAt[n].at += d; S.paused = false; if (VO.wacht) VO.wacht += d; if (VO.au && VO.deel >= 0) VO.au.play().catch(() => {}); /* the laptops do not pause: S.m4End and S.bossEnd stay */ } else { S.paused = true; S.pausedAt = now(); if (VO.au) VO.au.pause(); } save(); top(); }
  });
  window.E18_BORD_STATE = () => JSON.parse(JSON.stringify(Object.assign({}, S, { files: Object.keys(S.files), clock: clock(), inPhase: inPhase(), klas: KLAS, late: late(), stemNu: { naam: VO.naam, deel: VO.deel, aan: VO.aan, wacht: !!VO.wacht, t: VO.au ? VO.au.currentTime : null }, rest: rest(), kr: krStand(krSec() == null ? -9 : krSec()), doeAll: S.phase === 'strook' ? doeAll() : 0, debN: S.t0 ? debN(clock()) : 0, code: S.phase.startsWith('mis') ? codeNow(numOf(S.phase)) : null })));
  window.E18_RONDE = { stand: krStand, sec: krSec, V: KRV, N: KRN }; // tests only: the class round of this screen
  window.E18_BORD_INTRO = () => { const { k, f } = introNu(); return { k, f, t: introT(), stem: stemOk }; }; // tests only
  if (S.phase === 'intro' && ST.clips.opening) S.skip = inAt[S.sub] - inPhase(); // a reload in the opening: this picture from its start, without the sound (a browser wants a press first)
  window.E18_BORD_CODE = (seed, n, slot) => cyCode(seed, n, slot); // tests only: the same codes as the lesson page // tests only; nothing is sent
  render();
})();
