// Klasbord "Gok, kijk, doe" voor Je eerste maand (vmbo) en Je eerste baan (mbo), versie 1.3 (concept, 23 december 2026).
// For the computer of the digibord. Every sentence the class has to hear stands on the board next to a picture, so the teacher reads from the board; with
// "Bord leest voor" the device's own Dutch voice reads (speechSynthesis, localService only: no voice service on the internet). One briefing is at most
// 60 seconds. The class plays together against De Stapel (100 unopened letters): after each mission the teacher counts hands and the pile shrinks; the
// last letters go in Doe het nu, by real steps. Counts stay on this board. The board sends nothing and has no connection with the laptops (CSP connect-src
// 'none'); its own state is in sessionStorage, so a reload does not lose the lesson.
// Keys: space = next step, arrows left and right = phase back and on, up and down = the count of hands, V = read aloud, M = sound, F = full screen, P = pause.
'use strict';
(() => {
  const D = window.E18_BORD, Q = new URLSearchParams(location.search), $ = id => document.getElementById(id), OB = window.E18_OBJ;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const okKlas = x => /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/.test(String(x || '').toUpperCase()) ? String(x).toUpperCase() : '';
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), now = () => Date.now(), KEY = 'e18-bord-doe-' + D.slug;
  const FASEN = ['setup'].concat(D.plan.map(p => p[0])), durOf = k => (D.plan.find(p => p[0] === k) || [0, 0, 60])[2], naam = k => k === 'setup' ? 'Klaarzetten' : (D.plan.find(p => p[0] === k) || [, , , k])[3], numOf = k => Number((/\d$/.exec(k) || ['0'])[0]), M = n => D.missies[n - 1];
  let S = { phase: 'setup', t0: 0, at: 0, paused: false, pausedAt: 0, sub: 0, snd: true, voice: false, klas: '', twee: 12, hand: null, weg: {} };
  try { const x = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (x && x.v === 1 && FASEN.includes(x.s.phase)) S = Object.assign(S, x.s); } catch (e) { /* a new lesson */ }
  S.klas = okKlas(Q.get('klas')) || okKlas(S.klas);
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ v: 1, s: S })); } catch (e) { /* memory only */ } };
  const over = () => Math.max(0, 100 - Object.values(S.weg).reduce((a, b) => a + b, 0));
  // the start code: the same function as in the lesson page (doe.html.tpl, cyCode); the spec compares the two
  const CAP = 20, SLOT = 15, memo = {}, hash = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ65243897', som = k => [...String(k || '')].reduce((n, ch, i) => n + (i + 1) * ALPH.indexOf(ch), 0), klasKlopt = k => ((som(k) % 31) + 31) % 31 === 5;
  function words(seed) { if (memo[seed]) return memo[seed]; const w = [], rest = ((som(seed) % 11) + 11) % 11; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let c = 0; c <= 9; c++) if ((a + 2 * b + 3 * c) % 11 === rest) w.push(a * 100 + b * 10 + c); return (memo[seed] = w.map(x => [hash(`e18|${seed}|${x}`), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(x => x[1])); }
  const cyCode = (seed, n, slot) => { const W = words(seed), k = ((slot % CAP) + CAP) % CAP; return W[((n - 1) * CAP + k) % W.length]; };
  const tijd = () => (S.paused ? S.pausedAt : now()), klok = () => S.t0 ? Math.max(0, (tijd() - S.t0) / 1000) : 0, inFase = () => Math.max(0, (tijd() - S.at) / 1000), codeNu = n => S.klas ? cyCode(S.klas, n, Math.floor(inFase() / SLOT)) : '...';
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  // ----- sound: short synthesized tones -----
  let AC = null; const ac = () => { if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (A) try { AC = new A(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
  function tones(seq, type) { if (!S.snd) return; const a = ac(); if (!a) return; const t0 = a.currentTime + .02; seq.forEach(([f, at, d, v]) => { const o = a.createOscillator(), g = a.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0 + at); g.gain.exponentialRampToValueAtTime(v || .22, t0 + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + d); o.connect(g); g.connect(a.destination); o.start(t0 + at); o.stop(t0 + at + d + .05); }); }
  function noise(dur, v, at, hp) { if (!S.snd) return; const a = ac(); if (!a) return; const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'highpass'; f.frequency.value = hp || 800; g.gain.value = v || .25; s.buffer = buf; s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + .02 + (at || 0)); }
  const SFX = { tick: () => tones([[1250, 0, .05, .12]], 'square'), last: () => tones([[1600, 0, .07, .16]], 'square'), whoosh: () => noise(.3, .22, 0, 1200), klap: () => { tones([[70, 0, .4, .5]], 'sine'); noise(.12, .35, 0, 400); }, gong: () => tones([[220, 0, 1.4, .3], [330, 0, 1.2, .2], [440, .02, 1, .12]], 'sine'), ding: () => tones([[1318, 0, .7, .2], [1975, 0, .6, .12]], 'sine'),
    vlieg: n => { for (let i = 0; i < Math.min(14, n); i++) noise(.09, .16, i * .07, 2400); }, feest: () => tones([[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .5], [784, .6, .1], [1047, .7, .7]]) };
  // ----- the device's own voice -----
  let V = null, vq = 0; const syn = window.speechSynthesis;
  function pick() { try { const v = syn ? syn.getVoices() : []; V = v.find(x => /^nl[-_]NL/i.test(x.lang) && x.localService) || v.find(x => /^nl/i.test(x.lang) && x.localService) || null; } catch (e) { V = null; } knop(); }
  const uit = x => String(x).replace(/€\s?(\d+),00/g, '$1 euro').replace(/€\s?(\d+),(\d\d)/g, '$1 euro $2').replace(/€\s?(\d+)/g, '$1 euro').replace(/(\d\d):00/g, '$1 uur').replace(/(\d\d):(\d\d)/g, '$1 uur $2');
  function zeg(list, klaar) { const my = ++vq; if (syn) syn.cancel(); if (!S.voice || !V) return; let i = 0; const go = () => { if (my !== vq) return; if (i >= list.length) return klaar && setTimeout(() => my === vq && !S.paused && klaar(), 500); const u = new SpeechSynthesisUtterance(uit(list[i++])); u.voice = V; u.lang = V.lang; u.rate = .95; u.onend = go; u.onerror = go; syn.speak(u); }; go(); }
  const stil = () => { vq++; if (syn) try { syn.cancel(); } catch (e) { /* no speech */ } };
  // ----- views -----
  const stapel = (wegNu) => { const o = over(); return `<div class="st" role="img" aria-label="De Stapel: nog ${o} van de 100 brieven">${Array.from({ length: 100 }, (x, i) => `<i class="${i >= o ? (i < o + (wegNu || 0) ? 'nu' : 'weg') : ''}"></i>`).join('')}</div><p class="st-n"><b id="stn">${o}</b> brieven over</p>`; };
  const plaat = o => o ? `<div class="b-ob">${OB.html(o)}</div>` : '', scene = (cls, h) => `<section class="b-s ${cls}">${h}</section>`;
  const INTRO = [[9, 'stapel', ['Dit is De Stapel.', '100 brieven die niemand open durft te maken.']], [9, 'wie', D.story], [10, 'plan', ['Per zaak: gok, kijk, doe.', 'Elk slot dat jullie openen, haalt brieven weg.']], [9, 'rol', ['Speel met z\'n tweeën.', 'Eén leest, één tikt. Per zaak wissel je.']], [10, 'echt', ['Aan het eind regel je iets voor echt.', 'Met je eigen telefoon.']]];
  function introHtml() { const [, k, x] = INTRO[Math.min(S.sub, INTRO.length - 1)];
    const art = k === 'stapel' ? `<div class="b-st">${stapel()}</div>` : k === 'plan' ? `<ol class="b-gkd"><li><b>1</b>Gok</li><li><b>2</b>Kijk</li><li><b>3</b>Doe</li></ol>` : plaat({ k: 'icoon', i: k === 'wie' ? D.icoon : k === 'rol' ? 'vinger' : 'telefoon' });
    return scene('two', `${art}<div class="b-tx">${x.map((y, i) => `<p class="${i ? 'b-2' : 'b-1'}">${esc(y)}</p>`).join('')}</div>`); }
  function briefHtml(n) { const m = M(n), d = m.dias[Math.min(S.sub, m.dias.length - 1)], g = m.guess;
    const opts = d.gok || d.ant ? `<ol class="b-op">${g.a.map((x, i) => `<li class="${d.ant ? (i === g.right ? 'ok' : 'no') : ''}"><b>${i + 1}</b>${esc(x)}</li>`).join('')}</ol>` : '';
    return scene('two b-brief', `${plaat(d.obj)}<div class="b-tx">${d.x.map((y, i) => `<p class="${i ? 'b-2' : 'b-1'}">${esc(y)}</p>`).join('')}${opts}${d.gok ? '<p class="b-tel" id="count" aria-live="assertive">3</p>' : ''}</div>`); }
  function misHtml(n) { const m = M(n), left = durOf('mis' + n) - inFase(); return scene('b-mis' + (left <= 30 ? ' low' : ''), `<p class="b-k">Zaak ${n}: ${esc(m.title)}</p><div class="b-row"><div class="b-code"><span>startcode</span><b id="mcode">${codeNu(n)}</b></div><p class="b-klok" id="mtimer">${mmss(left)}</p></div><ol class="b-stap">${m.stappen.map((x, i) => `<li><b>${i + 1}</b>${esc(x)}</li>`).join('')}<li class="t"><b>★</b>Turbo</li></ol><p class="b-1 small">${n % 2 ? 'Links leest. Rechts tikt.' : 'Wissel! Rechts leest. Links tikt.'}</p>`); }
  function telHtml(k, h, x, max) { const klaar = S.weg[k] != null; if (S.hand == null) S.hand = klaar ? 0 : Math.round(max * .7);
    return scene('two b-telv', `<div class="b-st">${stapel(klaar ? S.weg[k] : 0)}</div><div class="b-tx"><p class="b-1">${esc(h)}</p><p class="b-2">${esc(x)}</p>${klaar ? `<p class="b-min">− ${S.weg[k]} brieven</p>${over() ? '' : '<p class="b-1 win">De Stapel is weg. De klas wint!</p>'}` : `<div class="b-hand"><button type="button" class="b-btn" data-b="min" aria-label="Eén hand minder">−</button><b id="handn">${S.hand}</b><button type="button" class="b-btn" data-b="plus" aria-label="Eén hand meer">+</button><span>${k === 'doe' ? 'leerlingen' : 'tweetallen'}</span></div><button type="button" class="b-btn y big" data-b="tel">Haal de brieven weg</button>`}</div>`); }
  const groot = (h, x, extra, cls) => scene(cls || '', `<p class="b-1">${esc(h)}</p>${x ? `<p class="b-2">${esc(x)}</p>` : ''}${extra || ''}`), tikker = () => `<p class="b-klok" id="ptimer">${mmss(durOf(S.phase) - inFase())}</p>`;
  function setupHtml() { return scene('b-setup', `<h1>${esc(D.title)}</h1><p class="b-2">Klasbord voor de docent. Klaar in 5 minuten.</p><ol>
      <li><b>Klascode.</b> <form id="klasf"><input id="klasin" maxlength="5" autocomplete="off" spellcheck="false" aria-label="Klascode" value="${esc(S.klas)}"> <button class="b-btn" type="submit">Zet</button></form> ${S.klas ? klasKlopt(S.klas) || okKlas(Q.get('klas')) ? '<span class="ok">Staat klaar.</span>' : '<span id="klaskijk"><b>Klopt deze klascode?</b> Vergelijk hem met uw docentscherm.</span>' : 'De code staat op uw docentscherm. Zonder code werken de startcodes niet.'}</li>
      <li><b>Hoeveel tweetallen?</b> <span class="b-hand s"><button type="button" class="b-btn" data-b="tmin" aria-label="Eén tweetal minder">−</button><b id="tween">${S.twee}</b><button type="button" class="b-btn" data-b="tplus" aria-label="Eén tweetal meer">+</button></span></li>
      <li><b>Voorlezen.</b> <button type="button" class="b-btn${S.voice ? ' y' : ''}" data-b="voice" aria-pressed="${S.voice}"${V ? '' : ' disabled'}>Bord leest voor: ${S.voice ? 'aan' : 'uit'}</button> <span id="vnoot">${V ? 'De stem van deze computer. Of u leest zelf voor: alle zinnen staan op het bord.' : 'Deze computer heeft geen Nederlandse stem. U leest voor: alle zinnen staan op het bord.'}</span></li>
      <li><b>Geluid.</b> <button type="button" class="b-btn" data-b="test">Test geluid</button></li>
      <li><b>Laptops:</b> ${esc(D.url)}${S.klas ? '?klas=' + esc(S.klas) : ''}</li></ol><button type="button" class="b-btn y big" data-b="start" id="bstart">Start de les</button>`); }
  function html() { const k = S.phase, n = numOf(k);
    if (k === 'setup') return setupHtml(); if (k === 'intro') return introHtml();
    if (k === 'login') return groot('Open de laptop met z\'n tweeën.', D.url, `<p class="b-klas">${esc(S.klas || '.....')}</p><p class="b-2">Typ deze klascode. Links leest, rechts tikt.</p>`);
    if (k === 'startcheck') return groot('Eerst een paar vragen.', 'Weet je het niet? Gok gerust. Klaar? Kijk naar het bord.', tikker());
    if (k.startsWith('brief')) return briefHtml(n); if (k.startsWith('mis')) return misHtml(n);
    if (k.startsWith('tel')) return telHtml('s' + n, 'Slot zelf open? Hand omhoog!', 'Eén hand per tweetal.', S.twee);
    if (k === 'kast') return scene('two', `<div class="b-pl"><p class="b-k">${esc(D.planner.title)}</p><ol>${D.planner.rows.map(([i, x]) => `<li>${OB.icon(i)}${esc(x)}</li>`).join('')}</ol></div><div class="b-tx"><p class="b-1">Open de kast.</p><p class="b-2">${esc(D.kastNote)}</p>${tikker()}</div>`);
    if (k === 'eindcheck') return groot('Nog een keer een paar vragen.', 'Zo zie je wat je geleerd hebt.', tikker());
    if (k === 'eindbaas') return groot(D.boss.title + ': de eindbaas', D.boss.story, tikker());
    if (k === 'uitslag') return telHtml('baas', 'Hielpen jullie er 5 of meer? Hand omhoog!', 'Geef op de laptop ook je twee cijfers.', S.twee);
    if (k === 'doe') return scene('b-doe', `<div class="b-row"><p class="b-1">Doe het nu. Voor echt.</p>${tikker()}</div><ol class="b-sp">${D.sporen.map(s => `<li>${OB.icon(s[0])}<b>${esc(s[1])}</b><span>${esc(s[2])}</span></li>`).join('')}</ol><p class="b-2">Telefoon mag aan. Je scherm is van jou: niemand kijkt mee.</p>`);
    if (k === 'doetel') return telHtml('doe', 'Wie deed net een echte stap? Hand omhoog!', 'Ook een stap telt: je kaart met een datum.', S.twee * 2);
    if (k === 'praat') { const i = Math.floor(S.sub / 2), a = S.sub % 2, d = D.debrief[i]; if (!d) return groot(D.debriefClose, 'Eén of twee leerlingen vertellen. Het mag, het hoeft niet.'); return scene('', `<p class="b-k">Stelling ${i + 1}</p><p class="b-1">${esc(d[0])}</p><ol class="b-op"><li class="${a ? (d[2] ? 'ok' : 'no') : ''}"><b>1</b>klopt</li><li class="${a ? (d[2] ? 'no' : 'ok') : ''}"><b>2</b>klopt niet</li></ol>${a ? `<p class="b-2">${esc(d[1])}</p>` : '<p class="b-tel" id="count">3</p>'}`); }
    return scene('two', `<div class="b-st">${stapel()}</div><div class="b-tx"><p class="b-1">${over() ? `Nog ${over()} brieven. De rest doen jullie na de les.` : 'De Stapel is weg. Goed gedaan!'}</p><p class="b-2">Maak een foto van je kaart. Laat hem zien aan iemand die je helpt.</p></div>`);
  }
  const HINT = { setup: 'Zet de klascode en druk op Start de les.', brief: 'Lees de zinnen voor. Spatie: verder.', mis: 'De klok loopt. De startcode verandert steeds. Op 0:00 gaat het bord zelf verder.', tel: 'Tel de handen: pijl omhoog en omlaag. Spatie: haal de brieven weg, dan verder.', kast: 'Lees de code niet voor. Na de tijd gaat het bord zelf verder.', doe: 'Loop rond. Kijk niet op schermen. Help met vragen, niet met gegevens.', praat: 'Spatie: antwoord, dan de volgende stelling.' };
  function hint() { if (S.paused) { $('hint').textContent = 'Pauze stopt alleen het bord. De laptops lopen door. · P: verder'; return; } const k = S.phase, x = HINT[k] || HINT[k.replace(/\d$/, '')] || (/^(uitslag|doetel)$/.test(k) ? HINT.tel : 'Spatie: verder.'); $('hint').textContent = x + ' · pijltjes: fase · V: voorlezen · M: geluid · F: volledig scherm · P: pauze'; }
  function knop() { const b = $('voice'); if (b) { b.hidden = !V; b.setAttribute('aria-pressed', String(S.voice)); b.textContent = 'Bord leest voor: ' + (S.voice ? 'aan' : 'uit'); } if (S.phase === 'setup' && $('vnoot')) render(true); }
  function top() { $('clock').textContent = mmss(klok()); $('phase').textContent = (S.paused ? 'Pauze · ' : '') + naam(S.phase); $('snd').textContent = 'Geluid ' + (S.snd ? 'aan' : 'uit'); $('snd').setAttribute('aria-pressed', String(S.snd)); const m = $('meter'); if (m) { m.hidden = S.phase === 'setup'; $('metern').textContent = over(); $('meterb').style.width = over() + '%'; }
    const i = FASEN.indexOf(S.phase); $('line').innerHTML = D.plan.map(([k, at, , x], j) => `<li class="${j + 1 === i ? 'now' : j + 1 < i ? 'past' : ''}"${j + 1 === i ? ' aria-current="step"' : ''}><b>${mmss(at)}</b><span>${esc(x)}</span></li>`).join(''); }
  let iv = 0;
  function aftellen() { clearInterval(iv); let c = 3; iv = setInterval(() => { const e = $('count'); if (!e) return clearInterval(iv); c--; if (c > 0) { e.textContent = String(c); SFX.tick(); } else { e.textContent = 'Vingers op!'; e.classList.add('go'); clearInterval(iv); SFX.klap(); } }, 1000); }
  function render(stilhouden) {
    const st = $('stage'); st.innerHTML = html(); st.querySelectorAll('[data-l]').forEach(x => { x.style.left = x.dataset.l + '%'; }); st.querySelectorAll('[data-w]').forEach(x => { x.style.width = x.dataset.w + '%'; }); top(); hint(); if (stilhouden) return;
    if ($('count')) aftellen();
    const k = S.phase; if (S.voice && V && k !== 'setup' && !k.startsWith('mis')) { const l = Array.from(st.querySelectorAll('.b-1,.b-2,.b-op li')).filter(e => !e.closest('.b-op') || $('count')).map(e => e.textContent.replace(/^(\d)/, '$1, ')); const auto = k === 'intro' || (k.startsWith('brief') && !$('count')); zeg(l, auto ? next : null); } else stil();
  }
  const looptMee = k => k.startsWith('mis') || k === 'kast', voorbij = k => looptMee(k) && !!(S.klok || {})[k] && tijd() - S.klok[k] >= durOf(k) * 1000;
  function go(k) { if (k === 'intro' && !S.t0) S.t0 = now(); if (k === 'intro' || !S.klok) S.klok = {}; gewapend = 0;
    if (looptMee(S.phase) && FASEN.indexOf(k) < FASEN.indexOf(S.phase) && inFase() < 20) delete S.klok[S.phase]; // started by mistake and back within 20 seconds: the clock starts again
    S.phase = k; S.at = looptMee(k) ? (S.klok[k] = S.klok[k] || now()) : now(); S.sub = 0; S.hand = null; save(); render(); $('stage').focus({ preventScroll: true }); if (k.startsWith('mis')) SFX.klap(); else if (/^(eindcheck|doe|slot)$/.test(k)) SFX.gong(); else if (k !== 'setup') SFX.whoosh(); }
  const stap = d => { let i = FASEN.indexOf(S.phase) + d; while (i > 0 && i < FASEN.length - 1 && voorbij(FASEN[i])) i += d; if (i >= 0 && i < FASEN.length) go(FASEN[i]); };
  function tel() { const k = S.phase === 'uitslag' ? 'baas' : S.phase === 'doetel' ? 'doe' : 's' + numOf(S.phase), max = k === 'doe' ? S.twee * 2 : S.twee, w = k === 'doe' ? D.stapel.doe : k === 'baas' ? D.stapel.baas : D.stapel.slot; if (S.weg[k] != null) return; const n = Math.min(k === 'doe' ? over() : Math.max(0, over() - 5), S.hand ? Math.max(1, Math.round(w * Math.min(1, S.hand / max))) : 0); S.weg[k] = n; save(); render(true); SFX.vlieg(n); if (!over()) setTimeout(SFX.feest, 700); }
  // A running mission (or the cabinet) stops on a key only on the second press within 3 seconds; the buttons on screen work at once.
  let gewapend = 0;
  function magStoppen() { const k = S.phase; if (!(k.startsWith('mis') || k === 'kast') || durOf(k) - inFase() <= 0) return true; const d = now() - gewapend; if (gewapend && d < 300) return false; /* a bouncing key */ if (gewapend && d <= 3000) { gewapend = 0; return true; } gewapend = now(); $('hint').textContent = 'De tijd loopt nog. Druk nog een keer op spatie om te stoppen.'; setTimeout(hint, 3100); return false; }
  function next() {
    if (!magStoppen()) return; const k = S.phase; if (k === 'setup') return go('intro'); if (k === 'intro' && S.sub < INTRO.length - 1) { S.sub++; save(); return render(); }
    if (k.startsWith('brief') && S.sub < M(numOf(k)).dias.length - 1) { S.sub++; save(); render(); if (M(numOf(k)).dias[S.sub].ant) SFX.ding(); return; }
    if ((k.startsWith('tel') && S.weg['s' + numOf(k)] == null) || (k === 'uitslag' && S.weg.baas == null) || (k === 'doetel' && S.weg.doe == null)) return tel();
    if (k === 'praat' && S.sub < D.debrief.length * 2) { S.sub++; save(); render(); if (S.sub % 2) SFX.ding(); return; } stap(1);
  }
  const zetHand = d => { const e = $('handn'); if (!e) return; const max = S.phase === 'doetel' ? S.twee * 2 : S.twee; S.hand = Math.max(0, Math.min(max, S.hand + d)); e.textContent = S.hand; save(); };
  let lastS = -1;
  function tick() { if (!S.t0 || S.paused) return; $('clock').textContent = mmss(klok()); const k = S.phase, el = inFase();
    if (k === 'intro' && !S.voice) { let a = 0, i = 0; for (; i < INTRO.length; i++) { a += INTRO[i][0]; if (el < a) break; } if (i >= INTRO.length) return go('login'); if (i > S.sub) { S.sub = i; save(); render(); } return; }
    const e = $('mtimer') || $('ptimer'); if (!e) return; const left = durOf(k) - el, s = Math.ceil(left); e.textContent = mmss(left); if (k.startsWith('mis')) { const c = $('mcode'), v = String(codeNu(numOf(k))); if (c.textContent !== v) c.textContent = v; e.closest('.b-s').classList.toggle('low', left <= 30); }
    if (s <= 10 && s > 0 && s !== lastS) (s <= 3 ? SFX.last : SFX.tick)(); lastS = s; if (left <= 0) { if (k.startsWith('mis') || k === 'kast') { SFX.gong(); stap(1); } else if (!e.dataset.op) { e.dataset.op = '1'; e.textContent = 'Tijd!'; SFX.gong(); } else e.textContent = 'Tijd!'; } }
  setInterval(tick, 250);
  const vol = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
  const pauze = () => { if (!S.t0) return; if (S.paused) { const d = now() - S.pausedAt; S.t0 += d; S.at += d; Object.keys(S.klok || {}).forEach(x => { S.klok[x] += d; }); S.paused = false; } else { S.paused = true; S.pausedAt = now(); stil(); } save(); top(); hint(); };
  const doe = { next: () => stap(1), prev: () => stap(-1), snd: () => { S.snd = !S.snd; save(); top(); }, voice: () => { if (!V) return; S.voice = !S.voice; save(); knop(); if (!S.voice) stil(); else if (S.phase !== 'setup') render(); }, full: vol, start: () => go('intro'), test: () => SFX.feest(), min: () => zetHand(-1), plus: () => zetHand(1), tel, tmin: () => { S.twee = Math.max(1, S.twee - 1); save(); render(true); }, tplus: () => { S.twee = Math.min(20, S.twee + 1); save(); render(true); } };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return; const f = doe[b.dataset.b || b.id]; if (f) f(); });
  document.addEventListener('submit', e => { if (e.target.id !== 'klasf') return; e.preventDefault(); S.klas = okKlas($('klasin').value.trim()); save(); render(true); });
  document.addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
    if (k === ' ' || k === 'Enter') { if (e.target.closest && e.target.closest('button') && e.target.id !== 'stage') return; e.preventDefault(); if (!e.repeat) next(); } else if (k === 'ArrowRight') { if (magStoppen()) stap(1); } else if (k === 'ArrowLeft') stap(-1); else if (k === 'ArrowUp') { e.preventDefault(); zetHand(1); } else if (k === 'ArrowDown') { e.preventDefault(); zetHand(-1); } else if (/^m$/i.test(k)) doe.snd(); else if (/^v$/i.test(k)) doe.voice(); else if (/^f$/i.test(k)) vol(); else if (/^p$/i.test(k)) pauze(); });
  if (syn) { pick(); if (syn.addEventListener) syn.addEventListener('voiceschanged', pick); setTimeout(pick, 1200); }
  window.E18_BORDTEST = Object.freeze({ code: (n, s, seed) => cyCode(seed || S.klas, n, s || 0), fase: () => S.phase, over, plan: D.plan }); // tests only
  render(true); knop();
})();
