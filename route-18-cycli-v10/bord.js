// Klasbord "Gok, kijk, doe" (Route 18 cyclusversie, structuurproef, concept-afwijking 13, concept 20 December 2026).
// For the computer of the digibord: the class clock of 45 minutes, the intro, the four briefings (video with the class guess, or the teacher reads
// the script: Voorlezen), the mission clock, the lock that opens between the cycles, the archive cabinet, the end check, the boss, the end screen,
// the debrief with the four statements and the slip. It sends nothing and has no connection with the pupils' laptops (CSP connect-src 'none');
// only its own state is kept in sessionStorage, so a reload does not lose the lesson. Sound: short synthesized effects (WebAudio, no files), with mute.
// Keys: space = the next step of this phase, right and left arrow = next and previous phase, M = sound, F = full screen, P = pause the class clock.
// Fixes of 20 Dec 2026 (grade, MUSTs): Voorlezen is the default and the lesson works fully without video (Video only when all four play; a draft
// video is never loaded by itself, and one loaded by hand is named as a draft on Klaarzetten); a start code per mission from the class code
// (cyCode, the same as in the lesson page; nothing is sent), so laptops open a mission with the board and run its clock; the kast goes to the end
// check by itself after D.after.kastSec; two statements are true and two false.
'use strict';
(() => {
  const D = window.E18_BORD, Q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const okKlas = x => /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/.test(String(x || '').toUpperCase()) ? String(x).toUpperCase() : '';
  let KLAS = okKlas(Q.get('klas'));
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const now = () => Date.now(), KEY = 'e18-bord-cycli-v1';
  const PH = ['setup'].concat(D.plan.map(p => p[0])), planAt = k => { const p = D.plan.find(x => x[0] === k); return p ? p[1] : 0; }, label = k => k === 'setup' ? 'Klaarzetten' : (D.plan.find(x => x[0] === k) || [, , k])[2];
  const B = n => D.brief[n - 1], numOf = k => Number((/\d$/.exec(k) || ['0'])[0]);
  let S = { phase: 'setup', t0: 0, paused: false, pausedAt: 0, at: 0, mode: 'voorlees', snd: true, sub: 0, k: 0, record: '', klas: '', files: {}, vid: {}, draft: false };
  try { const x = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (x && x.v === 2 && PH.includes(x.s.phase)) S = Object.assign(S, x.s, { files: {}, draft: false }); } catch (e) { /* new lesson */ }
  if (S.mode === 'video' && !Object.keys(S.files).length && !D.brief.every(b => (S.vid[b.n] || {}).ok)) S.mode = 'voorlees'; // a reload: video only when the videos were there
  if (!KLAS) KLAS = okKlas(S.klas); else S.klas = KLAS;
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ v: 2, s: Object.assign({}, S, { files: {} }) })); } catch (e) { /* private mode: memory only */ } };
  // The start code of a mission (MUST 1): from the class code, the mission number and the 15-second slot of the mission clock; the lesson page has
  // the same function (cyCode in tools/structuur-proef/motor/cycli.js) and finds the slot, so its clock runs with this one. Nothing is sent.
  // Grade 74.5, MUST 3: the code words are the 90 numbers abc with a from 1 to 9 and (a + b + c) a multiple of 10, so two codes always differ in at
  // least 2 digits (a one-digit typo is never another valid code). Every class code orders them by its own hash; mission n takes 22 slots.
  const CY_CAP = 22, cyWordsMemo = {};
  const cyHash = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  function cyWords(seed) { if (cyWordsMemo[seed]) return cyWordsMemo[seed]; const w = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) w.push(a * 100 + b * 10 + (10 - (a + b) % 10) % 10);
    return (cyWordsMemo[seed] = w.map(x => [cyHash(`e18|${seed}|${x}`), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(x => x[1])); }
  function cyCode(seed, n, slot) { const W = cyWords(seed), k = ((slot % CY_CAP) + CY_CAP) % CY_CAP; return W[((n - 1) * CY_CAP + k) % W.length]; }
  const SLOT = D.codeSlot || 15, codeNow = n => cyCode(KLAS, n, Math.floor(inPhase() / SLOT));
  const clock = () => !S.t0 ? 0 : Math.max(0, ((S.paused ? S.pausedAt : now()) - S.t0) / 1000), inPhase = () => Math.max(0, ((S.paused ? S.pausedAt : now()) - S.at) / 1000);
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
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
    drum: () => { for (let i = 0; i < 14; i++) noise(.05, .18 + i * .015, i * .085, 200); }, ding: () => tones([[1318, 0, .7, .2], [1975, 0, .6, .12]], 'sine'), bonk: () => tones([[180, 0, .3, .3], [110, .05, .3, .2]], 'sine') };

  // ----- phases -----
  function go(k, how) {
    const v = $('bv'); if (v) { try { v.pause(); } catch (e) { /* no video */ } }
    if (k === 'intro' && !S.t0) S.t0 = now();
    S.phase = k; S.at = now(); S.sub = 0; S.k = 0; save(); render(); $('stage').focus({ preventScroll: true }); say(label(k));
    if (how === 'key' && k.startsWith('brief') && S.mode === 'video') playVideo();
    if (k.startsWith('reveal') || k === 'kast') SFX.unlock(); else if (k.startsWith('mis')) SFX.klap(); else if (k !== 'setup') SFX.whoosh();
  }
  const step = d => { const i = PH.indexOf(S.phase) + d; if (i >= 0 && i < PH.length) go(PH[i], 'key'); };
  const lockRow = (open, anim) => `<ol class="b-locks" aria-label="Sloten: ${open} van 4 open">${[1, 2, 3, 4].map(i => `<li class="b-lock${i <= open ? ' open' : ''}${i === anim ? ' anim' : ''}"><span class="sr">slot ${i} ${i <= open ? 'open' : 'dicht'}</span><i class="sh"></i><i class="bd"></i></li>`).join('')}</ol>`;
  const kastHtml = (open, anim) => `<div class="b-kast" aria-hidden="true">${lockRow(open, anim)}<div class="b-kbody"><i></i><i></i><i></i></div></div>`;
  const big = (n, x) => `<p class="b-num">${esc(n)}</p>${x ? `<p class="b-sub2">${esc(x)}</p>` : ''}`;

  // the intro: about 75 seconds, no content of the lesson (the start check comes after it)
  const INTRO = [
    [11, 'ESCAPE 18 · ROUTE 18', 'Dinsdag 12 januari 2027', 'title'],
    [11, 'Mevrouw Bakker is decaan.', 'Deze week is ze op cursus. Haar inbox loopt vol.', 'inbox'],
    [11, 'Jullie nemen haar kantoor over.', 'Vier zaken. Vier sloten. Eén archiefkast.', 'kast'],
    [13, 'Zo werkt elke zaak', '', 'gkd'],
    [12, 'Na deze les kun je:', '', 'goals'],
    [9, 'Aan het eind: de eindbaas.', 'Snelle vragen tegen de klok. Elke ster geeft tijd.', 'boss'],
    [8, 'Pak de laptop. Met z’n tweeën.', 'Wie leest voor? Wie klikt? Wissel per zaak.', 'go']
  ].map(([s, h, x, kind]) => ({ s, h: h.replace('’', "'"), x, kind }));
  function introHtml() {
    const it = INTRO[Math.min(S.sub, INTRO.length - 1)];
    const art = it.kind === 'title' ? '<div class="b-slam">ESCAPE 18</div>' : it.kind === 'inbox' ? '<div class="b-inbox" aria-hidden="true"><b>Inbox</b><span class="b-badge" id="badge">1</span><i></i><i></i><i></i></div>'
      : it.kind === 'kast' ? kastHtml(0) : it.kind === 'gkd' ? `<ol class="b-tiles">${[['1', 'GOK', 'Steek 1 of 2 vingers op'], ['2', 'KIJK', '2 minuten uitleg op het bord'], ['3', 'DOE', 'de missie op je laptop']].map(([n, h, x]) => `<li><span>${n}</span><b>${h}</b><small>${x}</small></li>`).join('')}</ol>`
      : it.kind === 'goals' ? `<ol class="b-goals">${D.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ol>` : it.kind === 'boss' ? '<div class="b-slam y">EINDBAAS</div>' : KLAS ? big(KLAS, 'klascode') : '';
    return `<section class="b-scene b-intro k-${it.kind}"><p class="b-kick">Intro · ${S.sub + 1} van ${INTRO.length}</p><h1>${esc(it.h)}</h1>${it.x ? `<p class="b-lead">${esc(it.x)}</p>` : ''}${art}</section>`;
  }
  function videoHtml(n) {
    const b = B(n), src = S.files[b.file] || b.video, g = S.vid[n] || {};
    return `<section class="b-scene b-video"><div class="b-vbox"><video id="bv" preload="auto" playsinline src="${esc(src)}"></video>
      <div class="b-gok" id="gok"${g.over ? '' : ' hidden'} role="status"><p class="b-go">Vingers op! 1 of 2? <small>Docent: druk op spatie voor het antwoord.</small></p></div>
      ${g.err ? `<div class="b-verr" role="alert"><p><b>De video van briefing ${n} speelt niet.</b> Kies Voorlezen en lees het script voor, of laad de video's bij Klaarzetten.</p><button type="button" class="b-btn y" data-b="voorlees">Voorlezen</button></div>` : ''}</div></section>`;
  }
  function playVideo() { const v = $('bv'); if (!v) return; const p = v.play(); if (p && p.catch) p.catch(() => { $('hint').textContent = 'Druk op spatie om de video te starten.'; }); }
  function readHtml(n) { // Voorlezen: four slides, the teacher reads the script (voorleesscript.html)
    const b = B(n), s = S.sub;
    if (s === 0) return `<section class="b-scene"><p class="b-kick">Zaak ${n} van 4 · voorlezen</p><h1>${esc(b.title)}</h1>${kastHtml(n - 1)}<p class="b-lead">Luister naar de uitleg. Straks gok je mee.</p></section>`;
    if (s === 1 || s === 2) return `<section class="b-scene b-gokv"><p class="b-kick">Gok eerst</p><p class="b-q">${esc(b.guess.q)}</p><ol class="b-two">${b.guess.a.map((x, i) => `<li class="${s === 2 ? (i === b.guess.right ? 'ok' : 'no') : ''}"><span>${i + 1}</span>${esc(x)}</li>`).join('')}</ol>${s === 1 ? '<p class="b-count" id="count">3</p>' : `<p class="b-go">Het is ${b.guess.right ? 'twee' : 'één'}.</p>`}</section>`;
    if (s === 3) return `<section class="b-scene">${sumHtml(b)}</section>`;
    return missionTilesHtml(n);
  }
  const sumHtml = b => `<div class="b-sum"><p class="b-kick">${esc(b.sum.head)}</p><ul>${b.sum.rows.map(([k, tags, note], j) => `<li class="${j === b.sum.gap ? 'gap' : ''}"><b>${esc(k)}</b><span>${tags.map(x => `<i class="${j >= b.sum.gap ? 'alt' : ''}">${esc(x)}</i>`).join('')}${note ? `<small>${esc(note)}</small>` : ''}</span></li>`).join('')}</ul></div>`;
  const missionTilesHtml = n => { const b = B(n); return `<section class="b-scene"><p class="b-kick">Missie ${n} · op je laptop</p><h1>Open zaak ${n}</h1><ol class="b-tiles small">${b.steps.map((x, i) => `<li><span>${i + 1}</span><b>${esc(x)}</b></li>`).join('')}<li><span>★</span><b>Turbo</b><small>klaar? bonus</small></li></ol><p class="b-num">${mmss(b.sec)}</p></section>`; };
  function misHtml(n) {
    const b = B(n), left = b.sec - inPhase();
    return `<section class="b-scene b-mis${left <= 30 ? ' low' : ''}"><p class="b-kick">Missie ${n} van 4 · ${esc(b.title)}</p><div class="b-mrow"><p class="b-timer" id="mtimer">${mmss(left)}</p>
      <p class="b-code" id="mcode"><small>startcode</small><b id="mcodev">${codeNow(n)}</b><small>${KLAS ? 'typ hem op je laptop' : 'zet eerst de klascode bij Klaarzetten, anders werkt de startcode niet'}</small></p></div>
      <ol class="b-tiles small">${b.steps.map((x, i) => `<li><span>${i + 1}</span><b>${esc(x)}</b></li>`).join('')}<li><span>★</span><b>Turbo</b><small>klaar? bonus</small></li></ol>
      <p class="b-lead">Iets gemist? Tik op <b>Terugkijken</b>: dat kost de ster. Klaar met de Turbo? Help als coach. Om 0:00 krijgt iedereen het cijfer.</p></section>`;
  }
  function revealHtml(z) { return `<section class="b-scene b-reveal"><p class="b-kick">Zaak ${z - 1} gesloten</p>${kastHtml(z - 1, z - 1)}<h1>Slot ${z - 1} is open!</h1><p class="b-lead">Hand op: wie deed de missie zonder Terugkijken? En wie was coach?</p><p class="b-next">Zo meteen: briefing ${z}, ${esc(B(z).title)}</p></section>`; }
  function kastViewHtml() {
    const P = D.planner, left = (D.after || {}).kastSec - inPhase();
    return `<section class="b-scene b-kastv"><div class="b-kcol">${kastHtml(4, 4)}<h1>De archiefkast</h1><p class="b-lead">${esc(D.kastIntro)} Tik de code in op je laptop.</p><p class="b-note">${esc(D.kastNote)}</p></div>
      <div class="b-plan"><p class="b-kick">${esc(P.title)}</p><ol>${P.rows.map(([ic, x]) => `<li><i class="ic ic-${esc(ic)}" aria-hidden="true"></i>${esc(x)}</li>`).join('')}</ol></div>
      <p class="b-small">Lees de code niet voor. Na drie foute codes toont de laptop hem zelf. <span id="kleft">${left > 0 ? `Over ${mmss(left)} gaan bord en laptops naar de eindcheck.` : 'Tijd voor de eindcheck.'}</span></p></section>`;
  }
  function timedHtml(kick, h, x, sec, extra) { const left = sec - inPhase(); return `<section class="b-scene"><p class="b-kick">${esc(kick)}</p><h1>${esc(h)}</h1>${x ? `<p class="b-lead">${esc(x)}</p>` : ''}<p class="b-timer small" id="ptimer">${mmss(left)}</p>${extra || ''}</section>`; }
  function debriefHtml() {
    const k = S.k, s = S.sub, n = D.debrief.length;
    if (k >= n) return `<section class="b-scene"><p class="b-kick">Nabespreken · tot slot</p><h1>${esc(D.debriefClose)}</h1><p class="b-lead">Eén of twee leerlingen vertellen. Daarna het papiertje Mijn volgende stap.</p></section>`;
    const [st, ans, yes] = D.debrief[k]; // MUST 6: two statements are true, two are not
    return `<section class="b-scene b-deb"><p class="b-kick">Stelling ${k + 1} van ${n}</p><h1 class="b-stel">${esc(st)}</h1><ol class="b-two"><li class="${s === 2 ? (yes ? 'ok' : 'no') : ''}"><span>1</span>klopt</li><li class="${s === 2 ? (yes ? 'no' : 'ok') : ''}"><span>2</span>klopt niet</li></ol>
      ${s === 0 ? '<p class="b-go">Overleg 20 seconden. Druk op spatie: aftellen.</p>' : s === 1 ? '<p class="b-count" id="count">3</p>' : `<p class="b-ans" id="ans">${esc(ans)}</p>`}</section>`;
  }
  function setupHtml() {
    const vids = D.brief.map(b => { const v = S.vid[b.n] || {}; return `<li>Briefing ${b.n} · ${esc(b.title)}: <b class="${v.ok ? 'ok' : ''}" id="vs${b.n}">${v.ok ? 'video klaar' : v.err ? 'geen video: Voorlezen werkt zonder' : 'video zoeken...'}</b></li>`; }).join('');
    const allOk = D.brief.every(b => (S.vid[b.n] || {}).ok);
    return `<section class="b-scene b-setup"><p class="b-kick">Klaarzetten · minder dan 10 minuten</p><h1>Route 18 · gok, kijk, doe</h1>${KLAS ? `<p class="b-lead">Klascode: <b class="b-code">${esc(KLAS)}</b></p>` : '<p class="b-lead">Geen klascode in de link. Open het klasbord vanaf het docentscherm, of typ de klascode hier: dan kloppen de startcodes van de missies.</p>'}
      <form class="b-klas" id="klasf"><label>Klascode <input id="klasin" maxlength="5" autocomplete="off" spellcheck="false" value="${esc(KLAS)}"></label> <button type="submit" class="b-btn">Zet</button></form>
      <ol class="b-check"><li><b>Geluid via het bord werkt.</b> <button type="button" class="b-btn y" data-b="test">Test geluid</button> <span>Hoort u de toon achter in de klas?</span></li>
      <li><b>Zo speelt het bord de briefings:</b> <span class="b-seg" role="group" aria-label="Briefings"><button type="button" class="b-btn${S.mode === 'voorlees' ? ' on' : ''}" data-b="mode" data-v="voorlees" aria-pressed="${S.mode === 'voorlees'}">Voorlezen</button><button type="button" class="b-btn${S.mode === 'video' ? ' on' : ''}" data-b="mode" data-v="video" aria-pressed="${S.mode === 'video'}"${allOk ? '' : ' disabled'}>Video</button></span> <a href="voorleesscript.html" target="_blank" rel="noopener">Voorleesscript</a><br><span>Voorlezen: u leest het script voor, het bord toont de gok, het antwoord, de samenvatting en de missie. De les werkt helemaal zonder video.</span></li>
      <li><b>Video's</b> (alleen als ze er alle vier zijn)<ul>${vids}</ul><label class="b-file">Video's van deze computer of een USB-stick laden <input type="file" id="files" accept="video/mp4" multiple></label>${S.draft ? '<p class="b-warn" role="alert" id="draftwarn"><b>Conceptvideo geladen.</b> In beeld staat CONCEPT en er is nog geen stem. Alleen om te proberen, niet voor een klas.</p>' : ''}</li>
      <li><b>Laptops</b>: open op elke laptop ${esc(D.url)}${KLAS ? `?klas=${esc(KLAS)}` : ''}. Het bord en de laptops zijn los van elkaar: er gaat niets heen en weer.</li></ol>
      <button type="button" class="b-btn big y" data-b="start" id="bstart">Start de les (intro, 0:00)</button></section>`;
  }
  function render() {
    const k = S.phase, n = numOf(k); let h = '';
    if (k === 'setup') h = setupHtml();
    else if (k === 'intro') h = introHtml();
    else if (k === 'login') h = `<section class="b-scene"><p class="b-kick">Inloggen</p><h1>Pak de laptop</h1>${KLAS ? big(KLAS, 'klascode') : ''}<p class="b-lead">${esc(D.url)}</p><p class="b-lead">Met z'n tweeën op één scherm. Wie leest voor? Wie klikt? Wissel per zaak.</p></section>`;
    else if (k === 'startcheck') h = timedHtml('Startcheck', 'Vier vragen en een extra vraag', 'Op je laptop. Je hoeft nog niets te weten. Geen hulp. Klaar? Kijk naar het bord.', 120);
    else if (k.startsWith('brief')) h = S.mode === 'video' ? videoHtml(n) : readHtml(n);
    else if (k.startsWith('mis')) h = misHtml(n);
    else if (k.startsWith('reveal')) h = revealHtml(n);
    else if (k === 'kast') h = kastViewHtml();
    else if (k === 'eindcheck') h = timedHtml('Eindcheck', 'Dezelfde soort vragen als aan het begin', 'Op je laptop. Geen hulp. Daarna de eindbaas.', 120);
    else if (k === 'eindbaas') h = timedHtml('Eindbaas', D.boss.title, D.boss.story, 120, `<label class="b-rec">Klasrecord (hoogste score, zonder naam) <input id="rec" inputmode="numeric" maxlength="4" value="${esc(S.record)}" autocomplete="off"></label>${S.record ? `<p class="b-num" id="recbig">${esc(S.record)}</p>` : ''}`);
    else if (k === 'eindscherm') h = `<section class="b-scene"><p class="b-kick">Eindscherm op je laptop</p><h1>Drie korte stappen</h1><ol class="b-tiles"><li><span>1</span><b>Wat jullie bereikten</b><small>en twee tikken: hoe leuk, hoeveel geleerd</small></li><li><span>2</span><b>Nabespreken</b><small>samen, op het bord</small></li><li><span>3</span><b>Jouw plan</b><small>een stap met een datum</small></li></ol></section>`;
    else if (k === 'nabespreken') h = debriefHtml();
    else if (k === 'strook') h = `<section class="b-scene"><p class="b-kick">${esc(D.slip)}</p><h1>Schrijf je stap op het papiertje. Met een datum.</h1><p class="b-lead">Op de laptop: stap 3, je plankaart. Nog geen datum? Schrijf de dag waarop je hem opzoekt.</p><p class="b-lead"><b>Hand op als je stap een datum heeft.</b></p></section>`;
    else h = `<section class="b-scene"><p class="b-kick">Einde</p><h1>Dank jullie wel!</h1>${S.record ? big(S.record, 'klasrecord eindbaas') : ''}<p class="b-lead">Laat je plankaart thuis zien.</p></section>`;
    $('stage').innerHTML = h; top(); hint(); if (k.startsWith('brief') && S.mode === 'video') wireVideo(n); if (k === 'setup') probe();
    if (k === 'kast' || k.startsWith('reveal')) setTimeout(() => document.querySelectorAll('.b-lock.anim').forEach(l => l.classList.add('go')), RM() ? 0 : 400);
  }
  function top() {
    $('clock').textContent = mmss(clock()); $('phase').textContent = (S.paused ? 'Pauze · ' : '') + label(S.phase);
    $('snd').textContent = S.snd ? 'Geluid aan' : 'Geluid uit'; $('snd').setAttribute('aria-pressed', String(S.snd));
    const i = PH.indexOf(S.phase), shown = D.plan.filter(p => p[0] !== 'einde');
    $('line').innerHTML = shown.map(([k2, at, x]) => `<li class="${k2 === S.phase ? 'now' : PH.indexOf(k2) < i ? 'past' : ''}"${k2 === S.phase ? ' aria-current="step"' : ''}><b>${mmss(at)}</b> ${esc(x)}</li>`).join('');
  }
  function hint() {
    const k = S.phase; let x = 'Spatie of ▶: verder.';
    if (k === 'setup') x = 'Test het geluid, controleer de klascode en druk op Start de les. Voorlezen staat klaar.';
    else if (k === 'intro') x = 'Het intro loopt vanzelf. Spatie: volgend beeld.';
    else if (k.startsWith('brief') && S.mode === 'video') x = (S.vid[numOf(k)] || {}).over ? 'De klas steekt vingers op. Spatie: het antwoord.' : 'Spatie: video starten of pauzeren. De video stopt vanzelf bij de gok.';
    else if (k.startsWith('brief')) x = ['Lees het begin van het script voor. Spatie: de gok.', 'Aftellen. Spatie: het antwoord.', 'Lees de uitleg voor. Spatie: Dit neem je mee.', 'Lees de samenvatting voor. Spatie: de missie.', 'Spatie: de missieklok start.'][S.sub] || x;
    else if (k.startsWith('mis')) x = 'De missieklok loopt. Tweetallen typen de startcode; hij verandert elke 15 seconden. Om 0:00 gaat het bord vanzelf verder.';
    else if (k === 'kast') x = 'Na 1 minuut gaat het bord vanzelf naar de eindcheck.';
    else if (k === 'nabespreken') x = 'Spatie: aftellen, dan het antwoord, dan de volgende stelling.';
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
    if (k === 'setup') return go('intro', 'key');
    if (k === 'intro') { if (S.sub < INTRO.length - 1) { S.sub++; save(); render(); SFX.whoosh(); } else go('login'); return; }
    if (k.startsWith('brief') && S.mode === 'video') { const v = $('bv'), g = S.vid[n] || {}; if (!v || g.err) return go('mis' + n, 'key');
      if (g.over) { g.over = false; $('gok').hidden = true; SFX.ding(); playVideo(); save(); hint(); return; } if (v.paused) playVideo(); else v.pause(); return; }
    if (k.startsWith('brief')) { if (S.sub === 0) { S.sub = 1; save(); render(); countdown(); return; } if (S.sub < 4) { S.sub++; save(); render(); if (S.sub === 2) SFX.ding(); else SFX.whoosh(); return; } return go('mis' + n, 'key'); }
    if (k === 'nabespreken') { if (S.k >= D.debrief.length) return go('strook', 'key'); if (S.sub === 0) { S.sub = 1; save(); render(); countdown(); return; } if (S.sub === 1) { S.sub = 2; save(); render(); SFX.ding(); return; } S.k++; S.sub = 0; save(); render(); SFX.whoosh(); return; }
    step(1);
  }
  function countdown() { let c = 3; SFX.drum(); const iv = setInterval(() => { const e = $('count'); if (!e) return clearInterval(iv); c--; if (c > 0) { e.textContent = String(c); SFX.tick(); } else { e.textContent = 'Vingers op!'; e.classList.add('go'); clearInterval(iv); SFX.klap(); } }, 1000); }
  // ----- the clock: the class minute, the mission clock (to the reveal at 0:00), the intro scenes -----
  let lastSec = -1, lastIntro = -1;
  function tick() {
    if (!S.t0 || S.paused) return; top(); const k = S.phase, el = inPhase();
    if (k.startsWith('brief')) { const v = $('bv'), g = S.vid[numOf(k)]; if (v && g && !v.paused) { g.at = v.currentTime; if (Math.round(v.currentTime) % 3 === 0) save(); } }
    if (k === 'intro') { let acc = 0, idx = 0; for (let i = 0; i < INTRO.length; i++) { acc += INTRO[i].s; if (el >= acc) idx = i + 1; } idx = Math.max(idx, S.sub); if (idx >= INTRO.length) return go('login'); if (idx !== S.sub) { S.sub = idx; save(); render(); SFX.whoosh(); } if (INTRO[S.sub].kind === 'inbox') { const b = $('badge'); if (b) b.textContent = String(Math.min(5, 1 + Math.floor((el - INTRO[0].s) / 1.5))); } return; }
    if (k === 'kast') { const left = (D.after || {}).kastSec - el, e = $('kleft'); if (e) e.textContent = left > 0 ? `Over ${mmss(left)} gaan bord en laptops naar de eindcheck.` : 'Tijd voor de eindcheck.'; if (left <= 0) { SFX.gong(); go('eindcheck'); } return; }
    if (k.startsWith('mis')) { const n = numOf(k), left = B(n).sec - el, e = $('mtimer'), cv = $('mcodev'); if (e) { e.textContent = mmss(left); e.closest('.b-mis').classList.toggle('low', left <= 30); } if (cv && cv.textContent !== String(codeNow(n))) cv.textContent = String(codeNow(n));
      const s = Math.ceil(left); if (s <= 10 && s > 0 && s !== lastSec) (s <= 3 ? SFX.last : SFX.tick)(); lastSec = s;
      if (left <= 0) { SFX.gong(); go(n < 4 ? 'reveal' + (n + 1) : 'kast'); } return; }
    const pt = $('ptimer'); if (pt) { const sec = k === 'startcheck' || k === 'eindcheck' || k === 'eindbaas' ? 120 : 0, left = sec - el; pt.textContent = mmss(left); if (left <= 0 && lastSec !== -9) { lastSec = -9; SFX.gong(); } else if (left > 0) lastSec = -1; }
  }
  setInterval(tick, 250);

  // ----- input -----
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return;
    if (b.id === 'next') return step(1); if (b.id === 'prev') return step(-1);
    if (b.id === 'snd') { S.snd = !S.snd; save(); top(); if (S.snd) SFX.ding(); return; }
    if (b.id === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); return; }
    const a = b.dataset.b;
    if (a === 'test') { S.snd = true; save(); top(); SFX.fanfare(); setTimeout(SFX.gong, 1200); b.textContent = 'Nog een keer'; }
    else if (a === 'mode' || a === 'voorlees') { const m = a === 'voorlees' ? 'voorlees' : b.dataset.v; if (m === 'video' && !D.brief.every(x => (S.vid[x.n] || {}).ok)) return; S.mode = m; S.sub = 0; save(); render(); }
    else if (a === 'start') go('intro', 'key');
  });
  // Videos come only from the address in bord-data.js (final videos, when hosted) or from files the teacher picks here. A draft (its name has
  // "concept") is taken for the briefing whose number is in its name, and Klaarzetten says that it is a draft with CONCEPT in the picture.
  document.addEventListener('change', e => { if (e.target.id === 'files') { [...e.target.files].forEach(f => { const m = /zaak(\d)/.exec(f.name), b = m && D.brief.find(x => x.n === +m[1]); if (!b) return; S.files[b.file] = URL.createObjectURL(f); S.vid[b.n] = {}; if (/concept/i.test(f.name)) S.draft = true; }); render(); } });
  document.addEventListener('submit', e => { if (e.target.id === 'klasf') { e.preventDefault(); const k = okKlas($('klasin').value); if (k) { KLAS = k; S.klas = k; save(); render(); } } });
  document.addEventListener('input', e => { if (e.target.id === 'rec') { S.record = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = S.record; save(); const r = $('recbig'); if (r) r.textContent = S.record; else if (S.record) { e.target.closest('section').insertAdjacentHTML('beforeend', `<p class="b-num" id="recbig">${esc(S.record)}</p>`); SFX.fanfare(); } } });
  document.addEventListener('keydown', e => {
    if (e.target && e.target.closest && e.target.closest('input')) { if (e.key === 'Enter') e.target.blur(); return; }
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter' && e.target === $('stage')) { e.preventDefault(); next(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
    else if (e.key === 'm' || e.key === 'M') { S.snd = !S.snd; save(); top(); } else if (e.key === 'f' || e.key === 'F') $('full').click();
    else if (e.key === 'p' || e.key === 'P') { if (!S.t0) return; if (S.paused) { const d = now() - S.pausedAt; S.t0 += d; S.at += d; S.paused = false; } else { S.paused = true; S.pausedAt = now(); } save(); top(); }
  });
  window.E18_BORD_STATE = () => JSON.parse(JSON.stringify(Object.assign({}, S, { files: Object.keys(S.files), clock: clock(), inPhase: inPhase(), klas: KLAS, code: S.phase.startsWith('mis') ? codeNow(numOf(S.phase)) : null })));
  window.E18_BORD_CODE = (seed, n, slot) => cyCode(seed, n, slot); // tests only: the same codes as the lesson page // tests only; nothing is sent
  render();
})();
