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
  let KLAS = okKlas(Q.get('klas'));
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const now = () => Date.now(), KEY = 'e18-bord-cycli-v11', MO = window.E18_MOTOR;
  const PH = ['setup'].concat(D.plan.map(p => p[0])), planAt = k => { const p = D.plan.find(x => x[0] === k); return p ? p[1] : 0; }, label = k => k === 'setup' ? 'Klaarzetten' : (D.plan.find(x => x[0] === k) || [, , k])[2];
  const B = n => D.brief[n - 1], numOf = k => Number((/\d$/.exec(k) || ['0'])[0]);
  let S = { phase: 'setup', t0: 0, paused: false, pausedAt: 0, at: 0, mode: 'voorlees', snd: true, sub: 0, k: 0, slots: [null, null, null, null], boss: null, last: false, pairs: 0, won: false, bossEnd: 0, m4End: 0, misAt: {}, misOff: 0, deb: 0, minuten: 45, lapSnd: false, klas: '', files: {}, vid: {}, draft: false };
  try { const x = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (x && x.v === 2 && PH.includes(x.s.phase)) S = Object.assign(S, x.s, { files: {}, draft: false }); } catch (e) { /* new lesson */ }
  if (S.mode === 'video' && !Object.keys(S.files).length && !D.brief.every(b => (S.vid[b.n] || {}).ok)) S.mode = 'voorlees'; // a reload: video only when the videos were there
  if (!KLAS) KLAS = okKlas(S.klas); else S.klas = KLAS;
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ v: 2, s: Object.assign({}, S, { files: {} }) })); } catch (e) { /* private mode: memory only */ } };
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
  // Nabespreken and Doe het nu share what is left until 45:00: first Doe het nu (doeMin to doeVol), the rest goes to the statements
  const debN = () => { const left = endAt - (S.at - S.t0) / 1000, doe = Math.max(LA.doeMin, Math.min(LA.doeVol, left - 160)); return Math.max(1, Math.min(D.debrief.length, Math.floor((left - doe) / LA.stelSec))); };
  const deb = () => D.debrief.slice(0, S.deb || D.debrief.length);
  const say = x => { const e = $('say'); e.textContent = ''; setTimeout(() => { e.textContent = x; }, 50); };

  // ----- sound (WebAudio, synthesized; nothing is loaded) -----
  let AC = null; const ac = () => { if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (A) try { AC = new A(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
  function tones(seq, type) { if (!S.snd) return; const a = ac(); if (!a) return; const t0 = a.currentTime + .02;
    seq.forEach(([f, at, d, v]) => { const o = a.createOscillator(), g = a.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0 + at); g.gain.exponentialRampToValueAtTime(v || .22, t0 + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + d); o.connect(g); g.connect(a.destination); o.start(t0 + at); o.stop(t0 + at + d + .05); }); }
  function noise(dur, v, at = 0, hp = 800) { if (!S.snd) return; const a = ac(); if (!a) return; const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v || .25; s.buffer = buf; s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + .02 + at); }
  const SFX = { tick: () => tones([[1250, 0, .05, .12]], 'square'), last: () => tones([[1600, 0, .07, .16]], 'square'), whoosh: () => noise(.35, .3, 0, 1200),
    klap: () => { tones([[70, 0, .4, .5]], 'sine'); noise(.12, .35, 0, 400); }, gong: () => tones([[220, 0, 1.4, .3], [330, 0, 1.2, .2], [440, .02, 1, .12]], 'sine'),
    unlock: () => { noise(.06, .3, 0, 3000); tones([[587, .05, .1], [784, .14, .1], [1175, .24, .4]]); }, fanfare: () => tones([[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .5], [784, .6, .1], [1047, .7, .7]]),
    drum: () => { for (let i = 0; i < 14; i++) noise(.05, .18 + i * .015, i * .085, 200); }, hit: k => { tones([[150 + 260 * (k || 0), 0, .16, .4], [90 + 180 * (k || 0), .04, .2, .3]], 'square'); noise(.09, .3, 0, 700); }, sprint: () => tones([[587, 0, .1], [587, .13, .1], [880, .26, .4]], 'square'), soft: () => tones([[900, 0, .05, .06]], 'sine'), ding: () => tones([[1318, 0, .7, .2], [1975, 0, .6, .12]], 'sine'), bonk: () => tones([[180, 0, .3, .3], [110, .05, .3, .2]], 'sine') };

  // ----- phases -----
  function go(k, how) {
    const v = $('bv'); if (v) { try { v.pause(); } catch (e) { /* no video */ } }
    const from = S.phase, n0 = from.startsWith('mis') ? numOf(from) : 0, back = PH.indexOf(k) < PH.indexOf(from); armed = 0;
    if (n0 && back && inPhase() < 20) delete S.misAt[n0]; // started by mistake and back within 20 seconds: next time the clock starts again
    if (k === 'intro' && !S.t0) S.t0 = now() - (45 - S.minuten) * 60000; if (k === 'intro') { S.slots = [null, null, null, null]; S.boss = null; S.last = false; S.won = false; S.bossEnd = 0; S.m4End = 0; S.misAt = {}; S.misOff = 0; S.deb = 0; }
    S.phase = k; S.at = now(); S.sub = 0; S.k = 0;
    if (k.startsWith('mis')) { const n = numOf(k), t = S.misAt[n]; if (t) { S.at = t.at; S.misOff = t.off; } else { S.misOff = n === 4 && lateAt(k) >= LA.kort4Vanaf ? LA.kort4Sec : 0; S.misAt[n] = { at: S.at, off: S.misOff }; } if (n === 4) { S.m4End = S.at + (B(4).sec - S.misOff) * 1000; S.bossEnd = S.m4End + D.after.bossEndSec * 1000; } }
    if (k === 'berg' && lateAt(k) >= LA.bergVanaf) S.sub = 1;
    if (k === 'nabespreken') S.deb = debN();
    save(); render(); $('stage').focus({ preventScroll: true }); say(label(k)); if (k === 'berg' && S.sub === 1) countdown(lastBlow);
    if (how === 'key' && k.startsWith('brief') && S.mode === 'video') playVideo();
    if (k.startsWith('reveal') || k === 'kast') SFX.unlock(); else if (k.startsWith('mis')) SFX.klap(); else if (k !== 'setup') SFX.whoosh();
  }
  const misOver = k => { const n = k.startsWith('mis') ? numOf(k) : 0, t = n && S.misAt[n]; return !!t && now() >= t.at + (B(n).sec - t.off) * 1000; }; // the time of that mission is over: going back or forth passes it
  const step = d => { let i = PH.indexOf(S.phase) + d; while (i > 0 && i < PH.length - 1 && misOver(PH[i])) i += d; if (i >= 0 && i < PH.length) go(PH[i], 'key'); };
  // Bug 3: space, the arrow and a presenter stop a running mission only on the second press within 2 seconds. The buttons on the screen stop it at once.
  let armed = 0;
  function stopMis() { const n = S.phase.startsWith('mis') ? numOf(S.phase) : 0; if (!n || S.paused || misLeft(n) <= 0) return true; const d = now() - armed; if (armed && d < 300) return false; /* a key that bounces is not a second press */ if (armed && d <= 2000) { armed = 0; return true; } armed = now(); arm(); SFX.soft(); return false; }
  const arm = () => { const e = $('arm'), on = armed && now() - armed <= 2000; if (e && e.hidden === !!on) { e.hidden = !on; if (on) say('Nog een keer drukken stopt de missie voor de hele klas.'); } };
  const lockRow = (open, anim) => `<ol class="b-locks" aria-label="Sloten: ${open} van 4 open">${[1, 2, 3, 4].map(i => `<li class="b-lock${i <= open ? ' open' : ''}${i === anim ? ' anim' : ''}"><span class="sr">slot ${i} ${i <= open ? 'open' : 'dicht'}</span><i class="sh"></i><i class="bd"></i></li>`).join('')}</ol>`;
  const kastHtml = (open, anim) => `<div class="b-kast" aria-hidden="true">${lockRow(open, anim)}<div class="b-kbody"><i></i><i></i><i></i></div></div>`;
  const linkQ = () => { const q = [KLAS ? 'klas=' + KLAS : '', S.lapSnd ? 'geluid=1' : ''].filter(Boolean).join('&'); return q ? '?' + q : ''; }, link = () => (/^https?:$/.test(location.protocol) ? new URL('./', location.href).href : 'https://' + D.url) + linkQ();
  const qrHtml = () => { if (!KLAS || !MO || !MO.qr) return ''; const M = MO.qr.qr(link()), n = M.length + 8; return `<div class="b-qr"><svg viewBox="0 0 ${n} ${n}" role="img" aria-label="QR-code met de link naar de les en de klascode" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${MO.qr.qrPath(M)}" fill="#000"/></svg><small>Scan: de klascode staat er al in</small></div>`; };
  const big = (n, x) => `<p class="b-num">${esc(n)}</p>${x ? `<p class="b-sub2">${esc(x)}</p>` : ''}`;

  // the intro: about 70 seconds, no date and no rule of the lesson (the start check comes after it). Story and drawings of the class intro of v1.3.
  const BLOKKEN = [['intro', 'Start'], ['brief1', 'Zaak 1'], ['brief2', 'Zaak 2'], ['brief3', 'Zaak 3'], ['brief4', 'Zaak 4'], ['kast', 'Kast en eindbaas'], ['berg', 'Papierberg, praten'], ['strook', 'Doe het nu']];
  const INTRO = [
    [9, 'Help. Ik ben te laat.', 'Een berichtje van Sami. Hij vergat zich aan te melden voor zijn opleiding.', 'ping'],
    [9, 'Fenna wil stoppen met haar studie.', 'Maakt het uit wanneer? Straks weten jullie het precies.', 'vraag'],
    [10, 'Vandaag zijn jullie de decaan.', 'Mevrouw Bakker is op cursus. Vier zaken, vier sloten, één archiefkast.', 'kast'],
    [13, 'Zo werkt elke zaak', '', 'gkd'],
    [10, 'De klas tegen de Papierberg', 'Elk slot dat jullie openen, is een klap.', 'berg'],
    [11, 'Na deze les kun je:', '', 'goals'],
    [8, 'Pak de laptop. Met z\'n tweeën.', 'Links tikt. Rechts vraagt: waarom? Wissel per zaak.', 'rol']
  ].map(([s, h, x, kind]) => ({ s, h, x, kind }));
  function introHtml() {
    const it = INTRO[Math.min(S.sub, INTRO.length - 1)];
    const art = it.kind === 'gkd' ? `<ol class="b-tiles gkd">${[['1', 'GOK', 'Steek 1 of 2 vingers op'], ['2', 'KIJK', 'korte uitleg op het bord'], ['3', 'DOE', 'de missie op je laptop']].map(([n, h, x]) => `<li><span>${n}</span><b>${h}</b><small>${x}</small></li>`).join('')}</ol>`
      : it.kind === 'goals' ? `<ol class="b-goals">${D.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ol>` : `<div class="b-art">${MO.art(it.kind)}</div>`;
    return `<section class="b-scene b-intro k-${it.kind}"><p class="b-kick">Intro · ${S.sub + 1} van ${INTRO.length}</p><h1>${esc(it.h)}</h1>${it.x ? `<p class="b-lead">${esc(it.x)}</p>` : ''}${art}</section>`;
  }
  function videoHtml(n) {
    const b = B(n), src = S.files[b.file] || b.video, g = S.vid[n] || {};
    return `<section class="b-scene b-video"><div class="b-vbox"><video id="bv" preload="auto" playsinline src="${esc(src)}"></video>
      <div class="b-gok" id="gok"${g.over ? '' : ' hidden'} role="status"><p class="b-go">Vingers op! 1 of 2? <small>Docent: druk op spatie voor het antwoord.</small></p></div>
      ${g.err ? `<div class="b-verr" role="alert"><p><b>De video van briefing ${n} speelt niet.</b> Kies Voorlezen en lees het script voor, of laad de video's bij Klaarzetten.</p><button type="button" class="b-btn y" data-b="voorlees">Voorlezen</button></div>` : ''}</div></section>`;
  }
  function playVideo() { const v = $('bv'); if (!v) return; const p = v.play(); if (p && p.catch) p.catch(() => { $('hint').textContent = 'Druk op spatie om de video te starten.'; }); }
  // Voorlezen (version 1.1): the picture of the videos plays per sentence (briefing.html, the stage of tools/structuur-proef/video). The teacher reads the
  // sentence under the picture and presses space for the next one. The guess stops the picture; space shows the answer.
  // When the picture cannot load, the sentences of the script (bord-data.js) stand on the board without it, so the lesson never stops.
  const podium = () => { const f = $('podium'); try { return (f && f.contentWindow && f.contentWindow.E18_PODIUM) || null; } catch (e) { return null; } };
  const zinnen = n => { const P = podium(); return P ? P.steps(n) : B(n).script.map(x => ({ say: x.say, mark: x.mark })); };
  const readHtml = n => `<section class="b-scene b-brief"><div class="b-podium"><iframe id="podium" src="briefing.html" title="Beeld bij briefing ${n}" tabindex="-1"></iframe></div><p class="b-zin" id="zin" aria-live="polite"></p></section>`;
  const SND = n => (({ klap: SFX.klap, stempel: SFX.klap, zwiep: SFX.whoosh, ping: SFX.ding, ding: SFX.ding, slot: SFX.unlock, bonk: SFX.bonk, tiktak: SFX.drum })[n] || SFX.soft)();
  function zin(n, first) { // show sentence S.sub of briefing n
    const P = podium(), X = zinnen(n), x = X[Math.min(S.sub, X.length - 1)]; zinN = X.length; if (P && first) P.load(n); const e = $('zin'); if (!e) return; e.textContent = x.say; e.classList.toggle('gok', x.mark === 'gok'); if (P) P.play(Math.min(S.sub, X.length - 1), SND); hint();
  }
  let zinN = 99;
  function wirePodium(n) { let k = 0; const go = () => { if (S.phase !== 'brief' + n || !$('podium')) return; if (podium() || ++k > 30) zin(n, true); else setTimeout(go, 100); }; go(); }
  function misHtml(n) {
    const b = B(n), left = misLeft(n);
    return `<section class="b-scene b-mis${left <= 30 ? ' low' : ''}"><p class="b-kick">Missie ${n} van 4 · ${esc(b.title)}</p><div class="b-mrow"><p class="b-timer" id="mtimer">${mmss(left)}</p>
      <p class="b-code" id="mcode"><small>startcode</small><b id="mcodev">${codeNow(n)}</b><small>${KLAS ? 'typ hem op je laptop' : 'zet eerst de klascode bij Klaarzetten, anders werkt de startcode niet'}</small></p></div>
      <ol class="b-tiles small">${b.steps.map((x, i) => `<li><span>${i + 1}</span><b>${esc(x)}</b></li>`).join('')}<li><span>★</span><b>Turbo</b><small>klaar? bonus</small></li></ol>
      <p class="b-lead">Iets gemist? Tik op <b>Terugkijken</b>: dat kost de ster. Klaar met de Turbo? Help als coach. Om 0:00 krijgt iedereen het cijfer.</p>${S.misOff ? `<p class="b-note" id="kort4">Deze missie is vandaag korter. Doe wat lukt.</p>` : ''}
      <div class="b-arm" id="arm" role="alert" hidden>Nog een keer drukken? Dan stopt missie ${n}.</div><button type="button" class="b-btn b-stopmis" data-b="stopmis">Stop missie ${n} nu</button></section>`;
  }
  // The Papierberg (v13.berg of version 1.3, on this board): after every mission the class holds up a hand for an open lock; the teacher types the number of
  // pairs (or uses the buttons). Every open lock is KB.slot hits. A lock that was not counted counts for three quarters of the pairs, so nobody has to count.
  const KB = D.berg, pairs = () => S.pairs || KB.pairs, max = () => KB.perPair * pairs(), done = i => PH.indexOf(S.phase) >= PH.indexOf(i < 3 ? 'reveal' + (i + 2) : 'kast');
  const slotHits = () => [0, 1, 2, 3].reduce((x, i) => x + (!done(i) ? 0 : KB.slot * (S.slots[i] == null ? (S.phase === (i < 3 ? 'reveal' + (i + 2) : 'kast') ? 0 : Math.round(pairs() * .75)) : Math.min(S.slots[i], pairs()))), 0);
  const bossHits = () => S.boss == null ? (S.last ? KB.slot * Math.round(pairs() * .7) : 0) : KB.slot * Math.min(S.boss, pairs()), rest0 = () => max() - slotHits() - bossHits(), // papers left by the plain count
    // Bug 7: before the last blow the mountain is never empty. Down to what the last blow takes (last per pair) the count is plain; below that it shrinks ever
    // more slowly, to half of it at the most. Whether the class wins does not change: it wins when the plain count is at most the last blow.
    rest = () => { const F = KB.last * pairs(), x = rest0(); if (S.last) return Math.max(0, x - F); if (x >= F) return x; const top = (4 * KB.slot + KB.slot) * pairs() - (max() - F); return Math.max(1, Math.round(F * (1 - .5 * Math.min(1, (F - x) / Math.max(1, top))))); }, hpHtml = id => `<div class="bz-hp" role="progressbar" aria-label="${esc(KB.name)}" aria-valuemin="0" aria-valuemax="${max()}" aria-valuenow="${rest()}" id="${id}"><i></i><b>${rest()}</b></div>`;
  const hpShow = () => { const e = $('hp'); if (!e) return; e.setAttribute('aria-valuenow', String(rest())); e.setAttribute('aria-valuemax', String(max())); e.querySelector('i').style.transform = `scaleX(${(rest() / max()).toFixed(4)})`; e.querySelector('b').textContent = rest() || 'weg!'; const m = $('berg'); if (m) m.innerHTML = MO.monster(rest() / max()); };
  const bam = () => { hpShow(); const m = $('berg'); if (m && !RM()) { m.classList.remove('hit'); void m.offsetWidth; m.classList.add('hit'); } SFX.hit(1 - rest() / max()); };
  const slotI = () => S.phase === 'kast' ? 3 : S.phase.startsWith('reveal') ? numOf(S.phase) - 2 : -1;
  const countHtml = i => `<p class="b-pairs"><button type="button" class="b-btn" data-slot="-1" aria-label="Eén tweetal minder">−</button> <b id="slotn">${S.slots[i] == null ? '?' : S.slots[i]}</b> <button type="button" class="b-btn" data-slot="1" aria-label="Eén tweetal meer">+</button> <span>van de ${pairs()} tweetallen</span></p>`;
  let typed = { at: 0, v: 0 };
  function setSlot(n) { const i = slotI(); if (i < 0) return; S.slots[i] = Math.max(0, Math.min(pairs(), n)); save(); const e = $('slotn'); if (e) e.textContent = S.slots[i]; bam(); }
  const typeSlot = d => { typed = { v: now() - typed.at < 1300 && typed.v ? typed.v * 10 + d : d, at: now() }; setSlot(typed.v); };
  function mailHtml() { const M = D.mail, open = S.sub === 2; return `<section class="b-scene b-mail"><p class="b-kick">Fenna stuurt een mail door</p><h1>${open ? 'Nep! Drie tekens' : 'Echt of nep? Roep wat er niet klopt.'}</h1><div class="b-mailbox"><p class="b-stamp">${esc(M.stamp)}</p><ul>${M.lines.map(([id, , x]) => `<li class="${open && M.correct.includes(id) ? 'key' : ''}">${esc(x)}${open && M.correct.includes(id) ? `<small>${esc(M.why[id])}</small>` : ''}</li>`).join('')}</ul></div>${open ? `<p class="b-lead">${esc(M.after)}</p>` : ''}</section>`; }
  function revealHtml(z) {
    if (z === 3 && S.sub) return mailHtml();
    return `<section class="b-scene b-reveal"><p class="b-kick">Zaak ${z - 1} gesloten</p><h1>Slot ${z - 1} is open!</h1><div class="b-rv"><div>${kastHtml(z - 1, z - 1)}</div><div class="b-rvb"><div class="b-berg" id="berg"></div>${hpHtml('hp')}</div></div>${late() >= LA.telVanaf ? '<p class="b-lead">Meteen door naar de volgende zaak.</p>' : `<p class="b-lead">Hand op: kregen jullie het slot zelf open?</p>${countHtml(z - 2)}`}</section>`; }
  function kastViewHtml() {
    const P = D.planner, left = kastLeft();
    return `<section class="b-scene b-kastv"><div class="b-kcol">${kastHtml(4, 4)}<h1>De archiefkast</h1><p class="b-lead">${esc(D.kastIntro)} Tik de code in op je laptop.</p><p class="b-note">${esc(D.kastNote)}</p></div>
      <div class="b-plan"><p class="b-kick">${esc(P.title)}</p><ol>${P.rows.map(([ic, x]) => `<li><i class="ic ic-${esc(ic)}" aria-hidden="true"></i>${esc(x)}</li>`).join('')}</ol></div>
      <p class="b-small">Kast open? Ga meteen door naar de eindcheck. <span id="kleft">${left > 0 ? `Over ${mmss(left)} gaat iedereen.` : 'Tijd voor de eindcheck.'}</span></p></section>`;
  }
  const stepLeft = () => Math.max(D.after.stepSec - inPhase(), Math.max(0, planAt('berg') - (S.at - S.t0) / 1000) - inPhase()); // to 35:00; a late class goes on as soon as step 1 fits
  const kastLeft = () => (S.m4End ? (S.m4End - (S.paused ? S.pausedAt : now())) / 1000 : -inPhase()) + D.after.kastSec; // as on the laptops: from the end of mission 4
  function timedHtml(kick, h, x, sec, extra) { const left = sec - inPhase(); return `<section class="b-scene"><p class="b-kick">${esc(kick)}</p><h1>${esc(h)}</h1>${x ? `<p class="b-lead">${esc(x)}</p>` : ''}<p class="b-timer small" id="ptimer">${mmss(left)}</p>${extra || ''}</section>`; }
  function debriefHtml() {
    const k = S.k, s = S.sub, n = deb().length;
    if (k >= n) return `<section class="b-scene"><p class="b-kick">Nabespreken · tot slot</p><h1>${esc(D.debriefClose)}</h1><p class="b-lead">Eén of twee leerlingen vertellen. Daarna doet iedereen één echte stap.</p></section>`;
    const [st, ans, yes] = D.debrief[k]; // MUST 6: two statements are true, two are not
    return `<section class="b-scene b-deb"><p class="b-kick">Stelling ${k + 1} van ${n}</p><h1 class="b-stel">${esc(st)}</h1><ol class="b-two"><li class="${s === 2 ? (yes ? 'ok' : 'no') : ''}"><span>1</span>klopt</li><li class="${s === 2 ? (yes ? 'no' : 'ok') : ''}"><span>2</span>klopt niet</li></ol>
      ${s === 0 ? '<p class="b-go">Overleg 20 seconden. Druk op spatie: aftellen.</p>' : s === 1 ? '<p class="b-count" id="count">3</p>' : `<p class="b-ans" id="ans">${esc(ans)}</p>`}</section>`;
  }
  // Doe het nu (version 1.1): the last minutes, each pupil one real step on the laptop, or on the paper slip. The clock runs to class minute 45:00
  // (at least 90 seconds, at most 6 minutes); halfway: change places; the last half minute: hands up. At 0:00 the board goes to the end by itself.
  const bossSec = () => S.bossEnd ? Math.max(30, Math.min(240, (S.bossEnd - S.at) / 1000)) : 150; // the boss on the laptops ends a fixed time after mission 4
  const doeAll = () => Math.min(360, Math.max(90, endAt - (clock() - inPhase()))), doe1 = () => doeAll() < LA.doe2, doeAt = () => { const el = inPhase(), all = doeAll(); return Math.max(S.sub, el >= all - 30 ? 2 : !doe1() && el >= (all - 30) / 2 ? 1 : 0); }; // doe1: too short for two pupils on one laptop
  function doeHtml() {
    const s = doeAt(), left = doeAll() - inPhase(), foot = `<p class="b-lead">${s === 2 ? 'Nog bezig? Schrijf je stap en je dag op je strookje.' : doe1() ? 'Leerling 1 op de laptop. Leerling 2 op het papieren strookje.' : 'Je maatje vult ondertussen het strookje in.'}</p>`, tm = `<p class="b-timer small" id="dtimer">${mmss(left)}</p>`;
    if (s === 2) return `<section class="b-scene b-doe"><p class="b-kick">Doe het nu · tot slot</p><h1>Hand op: wie deed de stap al?</h1><p class="b-lead">En wie heeft er een dag voor gekozen?</p>${tm}${foot}</section>`;
    return `<section class="b-scene b-doe"><p class="b-kick">Doe het nu · ${doe1() ? 'allebei tegelijk' : `leerling ${s ? 2 : 1} op de laptop`}</p><h1>${s ? 'Wissel! Nu je maatje.' : 'Zet nu één echte stap'}</h1><ol class="b-tiles small">${[['1', 'Kies je route'], ['2', 'Zet je dag in je agenda'], ['3', 'Doe je stap'], ['4', 'Of kies een dag']].map(([n, x]) => `<li><span>${n}</span><b>${x}</b></li>`).join('')}</ol>${tm}${foot}</section>`;
  }
  // Klas tegen de Papierberg: at most one minute, hands only (nobody calls a number, no pair is named or compared). First: how many pairs helped KB.bossMin
  // pupils or more in the boss; then the last blow, on three, by the whole class together. One win moment, or a kind result.
  const countBoss = () => `<p class="b-pairs"><button type="button" class="b-btn" data-boss="-1" aria-label="Eén hand minder">−</button> <b id="slotn">${S.boss == null ? '?' : S.boss}</b> <button type="button" class="b-btn" data-boss="1" aria-label="Eén hand meer">+</button> <span>handen</span></p>`;
  // The win: every paper is in the cabinet. One wide scene, so the end of the class game fills the board.
  const winHtml = () => { const la = (y, n) => `<rect class="la" x="350" y="${y}" width="300" height="86" rx="10"/>${Array.from({ length: 7 }, (x, i) => `<path class="${(i + n) % 2 ? 'map' : 'map2'}" d="M${364 + i * 39} ${y + 62}V${y + 12 + (i % 3) * 5}h16l5 7h18v${43 - (i % 3) * 5}z"/>`).join('')}<rect class="fr" x="342" y="${y + 40}" width="316" height="52" rx="9"/><rect class="gr" x="470" y="${y + 58}" width="60" height="14" rx="7"/>`;
    const lk = (x, y) => `<g transform="translate(${x} ${y})"><path class="bg" d="M12 6V-22a20 20 0 0 1 40 0V-14"/><rect class="lk" width="64" height="52" rx="11"/></g>`;
    return `<svg class="b-win" viewBox="0 -42 1000 480" aria-hidden="true">${Array.from({ length: 14 }, (x, i) => `<path class="ray" transform="rotate(${i * 360 / 14} 500 220)" d="M500 220L455 -330H545Z"/>`).join('')}
      <rect class="kast" x="326" y="66" width="348" height="352" rx="24"/>${la(86, 0)}${la(194, 1)}${la(302, 0)}${lk(368, 14)}${lk(436, 14)}${lk(504, 14)}${lk(572, 14)}
      <g class="pap"><path class="bl" d="M92 316h150v92H92z" transform="rotate(-3 167 362)"/><path class="st" d="M128 346q8-9 16 0M186 344q8-9 16 0M146 376q20 16 42-1"/><path class="st" d="M246 372L276 232"/><path class="vl" d="M277 232q34-16 60 2l-12 56q-28-14-58 0z"/></g>
      <g class="okg"><path class="ok" d="M752 236l52 54 104-128"/></g></svg>`; };
  function fightHtml() {
    const h = S.sub === 2 ? (S.won ? 'De Papierberg is weg!' : 'Wat een klap!') : S.sub === 1 ? 'De laatste klap: op drie, allemaal op tafel!' : `Hand op: wie hielp ${KB.bossMin} leerlingen of meer?`;
    return `<section class="b-scene b-fight${S.won ? ' won' : ''}"><p class="b-kick">De klas tegen de Papierberg</p><h1 id="fh">${esc(h)}</h1>
      <div class="b-rv">${S.won ? `<div class="b-rvb wide">${winHtml()}${hpHtml('hp')}</div>` : `<div class="b-rvb"><div class="b-berg" id="berg"></div>${hpHtml('hp')}</div>`}${S.sub === 1 ? '<p class="b-count" id="count">3</p>' : ''}</div>
      ${S.sub === 0 ? countBoss() : `<p class="b-lead" id="flead">${S.sub === 1 ? 'Iedereen doet mee.' : esc(S.won ? 'Dat deed de hele klas samen.' : `Nog ${rest()} papieren over. Sterk gespeeld.`)}</p>`}${S.won ? `<div class="b-conf" aria-hidden="true">${'<i></i>'.repeat(36)}</div>` : ''}</section>`;
  }
  function setBoss(n) { if (S.phase !== 'berg' || S.sub) return; S.boss = Math.max(0, Math.min(pairs(), n)); save(); const e = $('slotn'); if (e) e.textContent = S.boss; bam(); }
  function lastBlow() { if (S.phase !== 'berg' || S.sub !== 1) return; S.last = true; S.won = rest() === 0; S.sub = 2; S.at = now() - (KB.maxSec - 12) * 1000; save(); render(); bam(); SFX.klap(); if (S.won) { setTimeout(SFX.fanfare, 250); say('De Papierberg is weg! Dat deed de hele klas samen.'); } }
  function setMin(d) { const n = Math.min(45, Math.max(35, S.minuten + d)); if (n === S.minuten) return; S.minuten = n; save(); render(); const e = document.querySelector(`[data-min="${d < 0 ? '-1' : '1'}"]`); if (e) e.focus(); }
  function setPairs(d) { const n = Math.min(20, Math.max(2, pairs() + d)); if (n === pairs()) return; S.pairs = n; save(); const id = d < 0 ? '-1' : '1'; render(); const e = document.querySelector(`[data-pairs="${id}"]`); if (e) e.focus(); }
  function setupHtml() {
    const vids = D.brief.map(b => { const v = S.vid[b.n] || {}; return `<li>Briefing ${b.n} · ${esc(b.title)}: <b class="${v.ok ? 'ok' : ''}" id="vs${b.n}">${v.ok ? 'video klaar' : v.err ? 'geen video: Voorlezen werkt zonder' : 'video zoeken...'}</b></li>`; }).join('');
    const allOk = D.brief.every(b => (S.vid[b.n] || {}).ok);
    const any = S.draft || D.brief.some(b => (S.vid[b.n] || {}).ok);
    return `<section class="b-scene b-setup"><p class="b-kick">Klaarzetten · minder dan 10 minuten</p><h1>Route 18 · gok, kijk, doe</h1>
      <form class="b-klas" id="klasf"><label>Klascode <input id="klasin" maxlength="5" autocomplete="off" spellcheck="false" value="${esc(KLAS)}"></label> <button type="submit" class="b-btn">Zet</button>${KLAS ? cyKlasOk(KLAS) || Q.get('klas') ? '' : ' <span id="klaskijk"><b>Klopt deze klascode?</b> Vergelijk hem met het docentscherm.</span>' : ' <span>Typ de klascode van het docentscherm. Dan kloppen de startcodes van de missies.</span>'}</form>
      <ol class="b-check"><li><b>Geluid:</b> <button type="button" class="b-btn y" data-b="test">Test geluid</button> <span>Hoort u de toon achter in de klas?</span></li>
      <li><b>Tweetallen:</b> <span class="b-seg"><button type="button" class="b-btn" data-pairs="-1" aria-label="Eén tweetal minder">−</button> <b id="fpairs">${pairs()}</b> <button type="button" class="b-btn" data-pairs="1" aria-label="Eén tweetal meer">+</button></span> <span>Hoeveel laptops spelen mee?</span></li>
      <li><b>Tijd:</b> <span class="b-seg"><button type="button" class="b-btn" data-min="-1" aria-label="Eén minuut minder">−</button> <b id="fmin">${S.minuten}</b> <button type="button" class="b-btn" data-min="1" aria-label="Eén minuut meer">+</button></span> <span>minuten tot de bel. Begint u later? Zet hem lager: het bord haalt zelf in.</span></li>
      <li><b>Laptops:</b> <button type="button" class="b-btn" data-b="lapsnd" id="lapsnd" aria-pressed="${S.lapSnd}">Geluid op de laptops: ${S.lapSnd ? 'aan' : 'uit'}</button> <span>Klaarzetten kan nu al: ${esc(D.url)}${esc(linkQ())}</span></li>
      <li><b>De briefings:</b> <span>het bord toont bewegend beeld met een zin eronder. U leest de zin voor en drukt op spatie.</span> <a href="voorleesscript.html" target="_blank" rel="noopener">Eerst doorlezen</a></li></ol>
      <details class="b-vid"${any ? ' open' : ''}><summary>Video's in plaats van voorlezen (niet nodig)</summary><p><span class="b-seg" role="group" aria-label="Briefings"><button type="button" class="b-btn${S.mode === 'voorlees' ? ' on' : ''}" data-b="mode" data-v="voorlees" aria-pressed="${S.mode === 'voorlees'}">Voorlezen</button><button type="button" class="b-btn${S.mode === 'video' ? ' on' : ''}" data-b="mode" data-v="video" aria-pressed="${S.mode === 'video'}"${allOk ? '' : ' disabled'}>Video</button></span> Video kan pas als alle vier de video's er zijn.</p><ul>${vids}</ul><label class="b-file">Video's van deze computer of een USB-stick laden <input type="file" id="files" accept="video/mp4" multiple></label>${S.draft ? '<p class="b-warn" role="alert" id="draftwarn"><b>Conceptvideo geladen.</b> In beeld staat CONCEPT en er is nog geen stem. Alleen om te proberen, niet voor een klas.</p>' : ''}</details>
      <button type="button" class="b-btn big y" data-b="start" id="bstart">Start de les (intro, 0:00)</button></section>`;
  }
  function render() {
    const k = S.phase, n = numOf(k); let h = '';
    if (k === 'setup') h = setupHtml();
    else if (k === 'intro') h = introHtml();
    else if (k === 'login') h = `<section class="b-scene"><p class="b-kick">Inloggen</p><h1>Pak de laptop</h1><div class="b-login">${qrHtml()}<div>${KLAS ? big(KLAS, 'klascode') : ''}<p class="b-lead">${esc(D.url)}</p><p class="b-lead">Eén scherm per tweetal. Links tikt, rechts vraagt: waarom?${S.lapSnd ? ' Geluid mag aan.' : ''}</p></div></div></section>`;
    else if (k === 'startcheck') h = timedHtml('Startcheck', 'Vier vragen en een extra vraag', 'Op je laptop. Je hoeft nog niets te weten. Geen hulp. Klaar? Kijk naar het bord.', 120);
    else if (k.startsWith('brief')) h = S.mode === 'video' ? videoHtml(n) : readHtml(n);
    else if (k.startsWith('mis')) h = misHtml(n);
    else if (k.startsWith('reveal')) h = revealHtml(n);
    else if (k === 'kast') h = kastViewHtml();
    else if (k === 'eindcheck') h = timedHtml('Eindcheck', 'Dezelfde soort vragen als aan het begin', 'Op je laptop. Geen hulp. Daarna de eindbaas.', 120);
    else if (k === 'eindbaas') h = timedHtml('Eindbaas', D.boss.title, D.boss.story, bossSec(), `<p class="b-go" id="sprint" hidden>Eindsprint! Goede antwoorden tellen dubbel.</p><p class="b-next" id="bossn">Straks slaan we samen op de Papierberg.</p>`);
    else if (k === 'berg') h = fightHtml();
    else if (k === 'eindscherm') h = `<section class="b-scene"><p class="b-kick">Eindscherm op je laptop · samen verder over <span id="stimer">${mmss(stepLeft())}</span></p><h1>Drie korte stappen</h1><ol class="b-tiles"><li><span>1</span><b>Wat jullie bereikten</b><small>en twee tikken: hoe leuk, hoeveel geleerd</small></li><li><span>2</span><b>Nabespreken</b><small>samen, op het bord</small></li><li><span>3</span><b>Doe het nu</b><small>één echte stap</small></li></ol></section>`;
    else if (k === 'nabespreken') h = debriefHtml();
    else if (k === 'strook') h = doeHtml();
    else h = `<section class="b-scene"><p class="b-kick">Einde</p><h1>Dank jullie wel!</h1>${S.won ? '<p class="b-lead">De Papierberg is weg. Dat deed de hele klas samen.</p>' : ''}<p class="b-lead">Laat je kaart thuis zien.</p></section>`;
    $('stage').innerHTML = h; top(); hint(); hpShow(); if (k.startsWith('brief') && S.mode !== 'video') wirePodium(n); if (k.startsWith('brief') && S.mode === 'video') wireVideo(n); if (k === 'setup') probe();
    if (k === 'kast' || k.startsWith('reveal')) setTimeout(() => document.querySelectorAll('.b-lock.anim').forEach(l => l.classList.add('go')), RM() ? 0 : 400);
  }
  function top() {
    $('clock').textContent = mmss(clock()); $('phase').textContent = (S.paused ? 'Pauze · ' : '') + label(S.phase) + (nLate() >= 2 ? ` · ${nLate()} min later` : '');
    $('pauze').hidden = !S.paused; $('pauze').textContent = D.pauze; $('snd').textContent = S.snd ? 'Geluid aan' : 'Geluid uit'; $('snd').setAttribute('aria-pressed', String(S.snd));
    // eight blocks, so that the names stay readable on a 1366 px board too
    const i = PH.indexOf(S.phase), at = Object.fromEntries(D.plan.map(p => [p[0], p[1]])), shown = BLOKKEN.map(([k2, x], n) => ({ x, t: at[k2], a: PH.indexOf(k2), b: n + 1 < BLOKKEN.length ? PH.indexOf(BLOKKEN[n + 1][0]) : PH.indexOf('einde') }));
    $('line').innerHTML = shown.map(b => { const nu = i >= b.a && i < b.b; return `<li class="${nu ? 'now' : i >= b.b ? 'past' : ''}"${nu ? ' aria-current="step"' : ''}><b>${mmss(b.t)}</b> ${esc(b.x)}</li>`; }).join('');
  }
  function hint() {
    const k = S.phase, L8 = nLate(); let x = 'Spatie of ▶: verder.';
    if (k === 'setup') x = 'Test het geluid, controleer de klascode en druk op Start de les. Voorlezen staat klaar.';
    else if (k === 'intro') x = 'Het intro loopt vanzelf. Spatie: volgend beeld.';
    else if (k.startsWith('brief') && S.mode === 'video') x = (S.vid[numOf(k)] || {}).over ? 'De klas steekt vingers op. Spatie: het antwoord.' : 'Spatie: video starten of pauzeren. De video stopt vanzelf bij de gok.';
    else if (k.startsWith('brief')) { const st = zinnen(numOf(k))[S.sub]; x = !st ? 'Lees de zin voor.' : st.mark === 'gok' ? 'De klas steekt 1 of 2 vingers op. Spatie: het antwoord.' : st.mark === 'missie' ? 'Lees voor. Spatie: de missieklok start.' : `Zin ${S.sub + 1} van ${zinN}. Lees voor. Spatie: de volgende zin. Pijl omhoog: zin terug.`; }
    else if (k === 'reveal3' && S.sub) x = S.sub === 1 ? 'De klas roept. Spatie: de drie tekens.' : 'Lees de laatste regel voor. Spatie: briefing 3.';
    else if (k.startsWith('reveal') && late() >= LA.telVanaf) x = `De klas is ${L8} minuten later dan het plan. Sla het tellen over. Spatie: meteen verder.`;
    else if (k.startsWith('reveal')) x = 'Tel de handen en typ het getal (of sla over). Spatie: verder.';
    else if (k.startsWith('mis')) x = 'De missieklok loopt. Tweetallen typen de startcode; hij verandert elke 15 seconden. Om 0:00 gaat het bord vanzelf verder. Eerder stoppen: twee keer spatie.' + (S.misOff ? ` De klas is ${L8} minuten later: het bord maakte deze missie ${S.misOff} seconden korter. Dat hoeft u niet te zeggen.` : '');
    else if (k === 'kast') x = late() >= LA.telVanaf ? 'Niet tellen nu. Het bord gaat vanzelf naar de eindcheck.' : 'Hand op bij slot 4? Typ het getal. Na 2 minuten gaat het bord vanzelf naar de eindcheck.';
    else if (k === 'eindscherm') x = `Zeg: tik nu op Verstuur. Staat de klok op 0:00? Spatie: ${L8 >= 2 ? 'meteen de laatste klap (niet tellen).' : 'de Papierberg.'}`;
    else if (k === 'berg') x = S.sub ? 'Spatie: naar de nabespreking.' : 'Tel de handen en typ het getal. Spatie: de laatste klap. Pijl rechts: overslaan.';
    else if (k === 'strook') x = doe1() ? 'De klok loopt tot 45:00. Er is tijd voor een leerling op de laptop. De ander schrijft op het strookje.' : 'De klok loopt tot 45:00. Halverwege zegt het bord: wissel. Spatie: eerder verder.';
    else if (k === 'nabespreken') x = (deb().length < D.debrief.length ? `De klas is later: ${deb().length === 1 ? 'een stelling' : deb().length + ' stellingen'} in plaats van ${D.debrief.length}. ` : '') + 'Spatie: aftellen, dan het antwoord, dan de volgende stelling.';
    $('hint').textContent = x + ' · Pijltjes: fase terug of vooruit · M: geluid · F: volledig scherm · P: pauze';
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
    if (k === 'intro') { if (S.sub < INTRO.length - 1) { S.sub++; save(); render(); SFX.whoosh(); } else go('login'); return; }
    if (k.startsWith('brief') && S.mode === 'video') { const v = $('bv'), g = S.vid[n] || {}; if (!v || g.err) return go('mis' + n, 'key');
      if (g.over) { g.over = false; $('gok').hidden = true; SFX.ding(); playVideo(); save(); hint(); return; } if (v.paused) playVideo(); else v.pause(); return; }
    if (k.startsWith('brief')) { if (S.sub >= zinN - 1) return go('mis' + n, 'key'); S.sub++; save(); zin(n); return; }
    if (k === 'reveal3' && S.sub < 2) { S.sub++; save(); render(); (S.sub === 1 ? SFX.whoosh : SFX.ding)(); return; }
    if (k === 'berg') { if (S.sub === 2) return go('nabespreken', 'key'); if (S.sub === 1) return; S.sub = 1; save(); render(); countdown(lastBlow); return; }
    if (k === 'strook') { const x = doeAt(); if (x < 2) { S.sub = doeSub = doe1() ? 2 : x + 1; save(); render(); (x ? SFX.ding : SFX.fanfare)(); return; } return go('einde', 'key'); }
    if (k === 'nabespreken') { if (S.k >= deb().length) return go('strook', 'key'); if (S.sub === 0) { S.sub = 1; save(); render(); countdown(); return; } if (S.sub === 1) { S.sub = 2; save(); render(); SFX.ding(); return; } S.k++; S.sub = 0; save(); render(); SFX.whoosh(); return; }
    step(1);
  }
  function countdown(then) { let c = 3; SFX.drum(); const iv = setInterval(() => { const e = $('count'); if (!e) return clearInterval(iv); c--; if (c > 0) { e.textContent = String(c); SFX.tick(); } else { clearInterval(iv); if (then) return then(); e.textContent = 'Vingers op!'; e.classList.add('go'); SFX.klap(); } }, 1000); }
  // ----- the clock: the class minute, the mission clock (to the reveal at 0:00), the intro scenes -----
  let lastSec = -1, lastIntro = -1, doeSub = -1;
  function tick() {
    if (!S.t0) return; top(); if (S.paused) return; const k = S.phase, el = inPhase();
    if (k.startsWith('brief')) { const v = $('bv'), g = S.vid[numOf(k)]; if (v && g && !v.paused) { g.at = v.currentTime; if (Math.round(v.currentTime) % 3 === 0) save(); } }
    if (k === 'intro') { let acc = 0, idx = 0; for (let i = 0; i < INTRO.length; i++) { acc += INTRO[i].s; if (el >= acc) idx = i + 1; } idx = Math.max(idx, S.sub); if (idx >= INTRO.length) return go('login'); if (idx !== S.sub) { S.sub = idx; save(); render(); SFX.whoosh(); } return; }
    if (k === 'kast') { const left = kastLeft(), e = $('kleft'); if (e) e.textContent = left > 0 ? `Over ${mmss(left)} gaat iedereen.` : 'Tijd voor de eindcheck.'; if (left <= 0) { SFX.gong(); go('eindcheck'); } return; }
    if (k.startsWith('mis')) { const n = numOf(k), left = misLeft(n), e = $('mtimer'), cv = $('mcodev'); if (e) { e.textContent = mmss(left); e.closest('.b-mis').classList.toggle('low', left <= 30); } if (cv && cv.textContent !== String(codeNow(n))) cv.textContent = String(codeNow(n));
      arm(); const s = Math.ceil(left); if (s <= 10 && s > 0 && s !== lastSec) (s <= 3 ? SFX.last : SFX.tick)(); lastSec = s;
      if (left <= 0) { SFX.gong(); go(n < 4 ? 'reveal' + (n + 1) : 'kast'); } return; }
    if (k === 'berg') { if (S.sub === 0 && el >= KB.maxSec - 20) { S.sub = 1; save(); render(); countdown(lastBlow); } else if (el >= KB.maxSec) go('nabespreken'); return; }
    if (k === 'eindbaas') { const left = bossSec() - el, e = $('ptimer'), sp = $('sprint'), on = left <= D.sprintSec && left > 0; if (e) e.textContent = mmss(left); if (sp && sp.hidden === on) { sp.hidden = !on; $('bossn').hidden = on; if (on) { SFX.sprint(); say('Eindsprint. Goede antwoorden tellen dubbel.'); } } if (on) { const x = Math.ceil(left); if (x <= 5 && x !== lastSec) SFX.last(); lastSec = x; } if (left <= 0 && lastSec !== -9) { lastSec = -9; SFX.gong(); } return; }
    if (k === 'strook') { const left = doeAll() - el, x = doeAt(), e = $('dtimer'); if (left <= 0) { SFX.gong(); return go('einde'); } if (x !== doeSub) { if (doeSub >= 0 && x > doeSub) { render(); (x === 1 ? SFX.fanfare : SFX.ding)(); say(x === 1 ? 'Wissel. Nu je maatje.' : 'Hand op: wie deed de stap al?'); } doeSub = x; } if (e) e.textContent = mmss(left); return; } doeSub = -1;
    const se = $('stimer'); if (se) { se.textContent = mmss(stepLeft()); return; }
    const pt = $('ptimer'); if (pt) { const sec = k === 'startcheck' || k === 'eindcheck' ? 120 : 0, left = sec - el; pt.textContent = mmss(left); if (left <= 0 && lastSec !== -9) { lastSec = -9; SFX.gong(); } else if (left > 0) lastSec = -1; }
  }
  setInterval(tick, 250);

  // ----- input -----
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return;
    if (b.id === 'next') return step(1); if (b.id === 'prev') return step(-1);
    if (b.id === 'snd') { S.snd = !S.snd; save(); top(); if (S.snd) SFX.ding(); return; }
    if (b.id === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); return; }
    if (b.dataset.slot) { const i = slotI(); return setSlot((S.slots[i] == null ? Number(b.dataset.slot) < 0 ? pairs() + 1 : 0 : S.slots[i]) + Number(b.dataset.slot)); }
    if (b.dataset.boss) return setBoss((S.boss == null ? Number(b.dataset.boss) < 0 ? pairs() + 1 : 0 : S.boss) + Number(b.dataset.boss)); if (b.dataset.pairs) return setPairs(Number(b.dataset.pairs)); if (b.dataset.min) return setMin(Number(b.dataset.min));
    const a = b.dataset.b;
    if (a === 'test') { S.snd = true; save(); top(); SFX.fanfare(); setTimeout(SFX.gong, 1200); b.textContent = 'Nog een keer'; }
    else if (a === 'mode' || a === 'voorlees') { const m = a === 'voorlees' ? 'voorlees' : b.dataset.v; if (m === 'video' && !D.brief.every(x => (S.vid[x.n] || {}).ok)) return; S.mode = m; S.sub = 0; save(); render(); }
    else if (a === 'lapsnd') { S.lapSnd = !S.lapSnd; save(); render(); const e = $('lapsnd'); if (e) e.focus(); }
    else if (a === 'stopmis' && S.phase.startsWith('mis')) step(1);
    else if (a === 'start') go('intro', 'key');
  });
  // Videos come only from the address in bord-data.js (final videos, when hosted) or from files the teacher picks here. A draft (its name has
  // "concept") is taken for the briefing whose number is in its name, and Klaarzetten says that it is a draft with CONCEPT in the picture.
  document.addEventListener('change', e => { if (e.target.id === 'files') { [...e.target.files].forEach(f => { const m = /zaak(\d)/.exec(f.name), b = m && D.brief.find(x => x.n === +m[1]); if (!b) return; S.files[b.file] = URL.createObjectURL(f); S.vid[b.n] = {}; if (/concept/i.test(f.name)) S.draft = true; }); render(); } });
  document.addEventListener('submit', e => { if (e.target.id === 'klasf') { e.preventDefault(); const k = okKlas($('klasin').value); if (k) { KLAS = k; S.klas = k; save(); render(); } } });
  document.addEventListener('keydown', e => {
    if (e.target && e.target.closest && e.target.closest('input')) { if (e.key === 'Enter') e.target.blur(); return; }
    if (/^[0-9]$/.test(e.key) && slotI() >= 0 && !(S.phase === 'reveal3' && S.sub) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); return typeSlot(Number(e.key)); }
    if (e.key === 'ArrowUp' && S.phase.startsWith('brief') && S.mode !== 'video' && S.sub > 0) { e.preventDefault(); S.sub--; save(); return zin(numOf(S.phase)); }
    if (S.phase === 'berg' && !S.sub && /^[0-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); const d = Number(e.key); typed = { v: now() - typed.at < 1300 && typed.v ? typed.v * 10 + d : d, at: now() }; return setBoss(typed.v); }
    if (e.repeat && /^( |Spacebar|Enter|Arrow|Page)/.test(e.key)) return e.preventDefault(); // a key that is held down is one press
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter' && e.target === $('stage')) { e.preventDefault(); next(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); if (stopMis()) step(1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
    else if (e.key === 'm' || e.key === 'M') { S.snd = !S.snd; save(); top(); } else if (e.key === 'f' || e.key === 'F') $('full').click();
    else if (e.key === 'p' || e.key === 'P') { if (!S.t0) return; if (S.paused) { const d = now() - S.pausedAt, n = S.phase.startsWith('mis') ? numOf(S.phase) : 0; S.at += d; if (n && S.misAt[n]) S.misAt[n].at += d; S.paused = false; /* the laptops do not pause: S.m4End and S.bossEnd stay */ } else { S.paused = true; S.pausedAt = now(); } save(); top(); }
  });
  window.E18_BORD_STATE = () => JSON.parse(JSON.stringify(Object.assign({}, S, { files: Object.keys(S.files), clock: clock(), inPhase: inPhase(), klas: KLAS, late: late(), rest: rest(), doeAll: S.phase === 'strook' ? doeAll() : 0, code: S.phase.startsWith('mis') ? codeNow(numOf(S.phase)) : null })));
  window.E18_BORD_CODE = (seed, n, slot) => cyCode(seed, n, slot); // tests only: the same codes as the lesson page // tests only; nothing is sent
  render();
})();
