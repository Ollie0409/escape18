// Gedeeld door het bord, de laptop en de docentpagina van "Klaar voor 18" (concept): geluid (WebAudio, geen bestanden), de startcode van een missie
// (cyCode uit de structuurproef S4, met een vaste sleutel: er is geen klascode), het portret van Noa, het rekenmodel van Noa's maand en de scenes
// van de briefings. Verstuurt niets. Eigen tekeningen.
'use strict';
window.KG = (() => {
  const K = window.KV18, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])).replace(/€ (?=\d)/g, '€\u00a0');
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const eur = n => (n < 0 ? '−\u00a0' : '') + '€\u00a0' + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '.');

  // ----- geluid -----
  const G = { aan: true }; let AC = null, muz = null;
  const ac = () => { if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (A) try { AC = new A(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
  function tones(seq, type) { if (!G.aan) return; const a = ac(); if (!a) return; const t0 = a.currentTime + .02;
    seq.forEach(([f, at, d, v]) => { const o = a.createOscillator(), g = a.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0 + at); g.gain.exponentialRampToValueAtTime(v || .2, t0 + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + d); o.connect(g); g.connect(a.destination); o.start(t0 + at); o.stop(t0 + at + d + .05); }); }
  function noise(dur, v, at = 0, hp = 800) { if (!G.aan) return; const a = ac(); if (!a) return; const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v || .25; s.buffer = buf; s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + .02 + at); }
  const SFX = { tik: () => tones([[1250, 0, .05, .1]], 'square'), laatste: () => tones([[1600, 0, .07, .14]], 'square'), woesj: () => noise(.3, .22, 0, 1200), klap: () => { tones([[70, 0, .35, .45]], 'sine'); noise(.1, .3, 0, 500); },
    goed: () => tones([[660, 0, .1, .16], [990, .08, .22, .16]]), fout: () => tones([[196, 0, .16, .18], [165, .1, .24, .16]], 'sine'), kassa: () => tones([[1319, 0, .08, .14], [1760, .07, .3, .14]]), gong: () => tones([[220, 0, 1.4, .3], [330, 0, 1.2, .2], [440, .02, 1, .12]], 'sine'),
    open: () => { noise(.06, .3, 0, 3000); tones([[587, .05, .1], [784, .14, .1], [1175, .24, .4]]); }, fanfare: () => tones([[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .5], [784, .6, .1], [1047, .7, .7]]), roffel: () => { for (let i = 0; i < 14; i++) noise(.05, .16 + i * .014, i * .085, 200); },
    ding: () => tones([[1318, 0, .7, .18], [1975, 0, .6, .1]], 'sine'), tril: () => { for (let i = 0; i < 2; i++) { tones([[150, i * .55, .32, .22], [156, i * .55, .32, .18]], 'square'); } }, val: () => { tones([[420, 0, .1, .2], [300, .09, .1, .2], [190, .18, .12, .22]], 'sawtooth'); noise(.35, .4, .3, 300); } };
  // De baslijn van de eindbaas: rustig, en sneller in de laatste 45 seconden. Alleen op het bord.
  function muziek(snel) { stil(); if (!G.aan) return; const bpm = snel ? 164 : 122, stap = 30 / bpm, rij = snel ? [110, 110, 165, 110, 131, 131, 196, 147] : [82, 0, 82, 98, 82, 0, 123, 98]; let i = 0;
    muz = { snel, iv: setInterval(() => { const f = rij[i++ % rij.length]; if (f) tones([[f, 0, stap * .9, .16]], 'sawtooth'); if (i % 2 === 0) noise(.03, .08, 0, 5000); }, stap * 1000) }; }
  function stil() { if (muz) { clearInterval(muz.iv); muz = null; } }

  // ----- startcode: het bord en de laptops rekenen dezelfde code uit; elke 15 seconden een nieuwe, zo weet de laptop hoe laat het bord is -----
  const CAP = 22, SLOT = 15, memo = {};
  const hash = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  function woorden(seed) { if (memo[seed]) return memo[seed]; const w = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) { const x = a * 100 + b * 10 + (10 - (a + b) % 10) % 10; if (!K.NOOD.includes(x)) w.push(x); }
    return (memo[seed] = w.map(x => [hash(`kv18|${seed}|${x}`), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(x => x[1])); }
  const code = (n, slot) => { const W = woorden('s1'); return W[((n - 1) * CAP + Math.max(0, Math.min(CAP - 1, slot))) % W.length]; };
  // zoek(getal): { n: missie, sec: hoe ver het bord is } of null. De noodcode van de docent start de klok op nul.
  function zoek(x) { x = Number(x); const m = K.NOOD.indexOf(x); if (m >= 0) return { n: m + 1, sec: 0 }; for (let n = 1; n <= 3; n++) for (let s = 0; s < CAP; s++) if (code(n, s) === x) return { n, sec: s * SLOT }; return null; }

  // ----- Noa's maand: wat er op de rekening staat, na elke keuze (loon, uitgaven, jas en rekening zijn verzonnen) -----
  function maand(k) {
    k = k || {}; const laat = k[1] === 'b', jas = k[2] === 'b', L = []; let s = 120;
    const zet = (d, txt, n) => { s += n; L.push({ d, txt, n, s }); };
    L.push({ d: 0, txt: 'Maandag 15 februari', n: 0, s }); zet(10, 'Loon', 260); zet(14, 'Telefoon, eten, uitgaan', -240);
    const na = {}; na[0] = 120;
    if (k[1]) { if (!laat) zet(33, 'Zorgtoeslag', 140); na[1] = s; }
    let mislukt = false;
    if (k[2]) { if (jas) zet(34, 'Jas', -95); zet(38, 'Loon', 260); zet(45, 'Telefoon, eten, uitgaan', -240); if (s >= 150) zet(45, 'Zorgpremie', -150); else { mislukt = true; L.push({ d: 45, txt: 'Zorgpremie lukt niet', n: 0, s, fout: 1 }); } na[2] = s; }
    if (k[3]) { zet(64, laat ? 'Zorgtoeslag, 2 maanden' : 'Zorgtoeslag', laat ? 280 : 140); if (mislukt) zet(65, 'Zorgpremie april', -150); zet(69, 'Loon', 260); if (k[3] === 'a') zet(71, 'Ziekenhuis', -280); if (k[3] === 'b') zet(71, 'Ziekenhuis, deel 1 van 4', -70); if (k[3] === 'c') L.push({ d: 71, txt: 'Rekening € 280 blijft liggen', n: 0, s, fout: 1 }); zet(75, 'Uitgaven en premie van mei', -390); na[3] = s; }
    let st = 2; if (k[1]) st = { a: 1, c: 2, b: 3 }[k[1]]; if (k[2]) st = laat ? { a: 3, c: 2, b: 5 }[k[2]] : { a: 1, c: 1, b: 2 }[k[2]] + (k[1] === 'c' && k[2] === 'b' ? 1 : 0);
    if (k[3]) st = Math.max(0, Math.min(5, st + { a: 2, b: 0, c: 3 }[k[3]] + (na[3] < 0 ? 0 : 0)));
    return { L, saldo: k[3] ? na[3] : k[2] ? na[2] : k[1] ? na[1] : 120, stress: st, laat, mislukt, open: k[3] === 'c' ? 280 : k[3] === 'b' ? 210 : 0, datum: k[3] ? '1 mei' : k[2] ? '1 april' : k[1] ? (laat ? '8 maart' : '20 maart') : '15 februari' };
  }
  // De lijn van het geld, met bij elke gebeurtenis een label. door: dezelfde maand een stuk verder, gestippeld (zo gaat het door als er niets verandert).
  function lijn(M, door) {
    const W = 640, H = 236, al = M.L.concat(door ? door.L : []), X = d => 48 + d / 76 * (W - 72), lo = Math.min(-150, ...al.map(p => p.s)) - 40, hi = Math.max(560, ...al.map(p => p.s)) + 70, Y = v => 8 + (hi - v) / (hi - lo) * (H - 40);
    const pad = L => { let q = ''; L.forEach((p, i) => { q += i ? `H${X(p.d).toFixed(1)}V${Y(p.s).toFixed(1)}` : `M${X(p.d).toFixed(1)} ${Y(p.s).toFixed(1)}`; }); return q; };
    const last = M.L[M.L.length - 1], mk = [[0, '15 feb'], [14, '1 mrt'], [25, '12 mrt: 18!'], [45, '1 apr'], [75, '1 mei']], N = [[/^Zorgtoeslag/, p => '+ ' + p.n], [/^Jas/, () => 'jas'], [/lukt niet/, () => 'premie lukt niet'], [/^Ziekenhuis/, p => (p.n < -100 ? 'ziekenhuis' : 'deel 1')], [/blijft liggen/, () => 'rekening open']];
    const lab = M.L.map(p => [p, N.find(([r]) => r.test(p.txt))]).filter(x => x[1]), eind = door && door.L[door.L.length - 1];
    return `<svg class="kg-lijn" viewBox="0 0 ${W} ${H}" role="img" aria-label="Geld op de rekening van Noa: nu ${esc(eur(last.s))}${eind ? `, op 1 april ${esc(eur(eind.s))}` : ''}"><rect class="rood" x="44" width="${W - 64}" y="${Y(0)}" height="${Y(lo) - Y(0)}"/><line class="nul" x1="44" x2="${W - 20}" y1="${Y(0)}" y2="${Y(0)}"/><text class="as" x="40" y="${Y(0) + 4}" text-anchor="end">€ 0</text><text class="as" x="40" y="${Y(500) + 4}" text-anchor="end">500</text>
      ${mk.map(([d, t]) => `<line class="tk" x1="${X(d)}" x2="${X(d)}" y1="8" y2="${H - 28}"/><text class="as${d === 25 ? ' j' : ''}" x="${X(d) + (d === 75 ? 8 : 0)}" y="${H - 8}" text-anchor="${d === 75 ? 'end' : d ? 'middle' : 'start'}">${t}</text>`).join('')}
      ${eind ? `<path class="ld" d="${pad([last].concat(door.L.slice(M.L.length)))}"/><circle class="nd" cx="${X(eind.d)}" cy="${Y(eind.s)}" r="6"/><text class="lb d" x="${X(eind.d) + 12}" y="${Y(eind.s) + 5}">1 april: ${esc(eur(eind.s))}</text>` : ''}
      <path class="lp" d="${pad(M.L)}" pathLength="100"/>${lab.map(([p, n], i) => `<circle class="${p.n > 0 ? 'plus' : p.fout ? 'fout' : 'min'}" cx="${X(p.d)}" cy="${Y(p.s)}" r="6"/><text class="lb" x="${X(p.d)}" y="${p.n > 0 || i % 2 ? Y(p.s) - 13 : Y(p.s) + 23}" text-anchor="middle">${esc(n[1](p))}</text>`).join('')}<circle class="nu" cx="${X(last.d)}" cy="${Y(last.s)}" r="8"/></svg>`;
  }

  // ----- Noa: eigen tekening, het gezicht volgt de stress (0 rustig tot 5 hoog) -----
  function noa(st) {
    const hoog = st >= 4, mid = st >= 2 && st < 4, mond = hoog ? 'M52 83q8-7 16 0' : mid ? 'M52 81h16' : 'M50 78q10 9 20 0', wb = hoog ? ['M42 55l12 4', 'M78 55l-12 4'] : ['M42 56q6-4 12-1', 'M66 55q6-3 12 1'];
    return `<svg class="kg-noa" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="58" fill="${hoog ? '#e0525c' : mid ? '#f2b43c' : '#3db3a9'}"/><path d="M14 112q6-30 46-30t46 30a58 58 0 0 1-92 0z" fill="#10262f"/><path d="M44 88q16 14 32 0l-4 16H48z" fill="#f2b43c"/><path d="M50 78h20v14q-10 8-20 0z" fill="#b97a50"/>
      <path d="M30 58c-6-34 16-44 32-43 20 0 34 14 28 44-2 12-6 14-6 14H36s-4-4-6-15z" fill="#2b1a14"/><ellipse cx="60" cy="63" rx="25" ry="28" fill="#c98a5e"/><path d="M34 58c0-20 14-28 27-27 12 0 26 8 25 27-6-8-12-14-20-16-8 8-22 8-32 16z" fill="#2b1a14"/><circle cx="48" cy="65" r="3.6" fill="#10262f"/><circle cx="72" cy="65" r="3.6" fill="#10262f"/><path d="${wb[0]}M${wb[1].slice(1)}" stroke="#2b1a14" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${mond}" stroke="#7a2f2a" stroke-width="3.4" fill="none" stroke-linecap="round"/>${hoog ? '<path d="M90 48q6 9 0 12-6-3 0-12z" fill="#bfe3ff"/>' : ''}</svg>`;
  }
  const stressHtml = st => `<span class="kg-stress" role="img" aria-label="Stress ${st} van 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= st ? 'aan s' + st : ''}"></i>`).join('')}</span>`;

  // ----- een scene van een briefing (bord groot, proefspel klein; alle maten in em) -----
  function kal(titel, start, n, m) { const c = []; for (let i = 0; i < start; i++) c.push('<i class="leeg"></i>'); for (let d = 1; d <= n; d++) c.push(`<i class="${m[d] || ''}">${d}</i>`); return `<div class="kal"><b>${titel}</b><div>${c.join('')}</div></div>`; }
  function scene(sc) {
    const h = `<h1>${esc(sc.h)}</h1>`, x = sc.x ? `<p class="sc-x">${esc(sc.x)}</p>` : ''; let art = '';
    if (sc.k === 'brief') art = `<div class="sc-env" aria-hidden="true"><div class="blad"><b>Wadlicht</b><i></i><i></i><i class="k"></i></div><div class="flap"></div><div class="voor">Noa</div></div>`;
    if (sc.k === 'kalender') art = `<div class="kals" aria-hidden="true">${kal('maart', 0, 31, { 12: 'ring' })}<span class="kpijl">→</span>${kal('april', 3, 30, { 1: 'vol' })}</div><p class="sc-leg" aria-hidden="true"><span class="ring">12</span> 18 jaar <span class="vol">1</span> eerste premie</p>`;
    if (sc.k === 'kalender2') art = `<div class="kals" aria-hidden="true">${kal('februari', 0, 28, { 15: 'ring', 22: 'dun', 26: 'vol' })}<span class="kpijl">→</span>${kal('maart', 0, 31, { 12: 'ring', 20: 'groen' })}</div><p class="sc-leg" aria-hidden="true"><span class="vol">26</span> aangevraagd <span class="groen">20</span> + € 140</p>`;
    if (sc.k === 'bedrag') return `<section class="sc sc-bedrag${sc.y ? ' y' : ''}"><p class="sc-kick">${esc(sc.h)}</p><p class="sc-n">${esc(sc.n)}</p>${x}</section>`;
    if (sc.k === 'stappen') art = `<ol class="sc-st">${sc.rij.map(([n, a, b], i) => `<li class="d${i}"><span>${esc(n)}</span><b>${esc(a)}</b><small>${esc(b)}</small></li>`).join('')}</ol>`;
    if (sc.k === 'mee') art = `<ul class="sc-ml">${sc.rij.map((r, i) => `<li class="d${i}">${esc(r)}</li>`).join('')}</ul>`;
    if (sc.k === 'staven') art = `<div class="sc-stv" aria-hidden="true">${[[20000, '€ 20.000'], [30000, '€ 30.000'], [34000, '€ 34.000'], [38000, '€ 38.000'], [42000, '€ 42.000'], [44000, '€ 44.000']].map(([v, l], i) => { const t = K.toeslag(v); return `<div class="d${i}"><b>€ ${t}</b><svg viewBox="0 0 10 150" preserveAspectRatio="none"><rect x="0" y="${150 - Math.max(2, t)}" width="10" height="${Math.max(2, t)}" rx="1"/></svg><small>${l}</small></div>`; }).join('')}</div>`;
    if (sc.k === 'tweedeur') art = `<div class="sc-2">${[['n', sc.l], ['j', sc.r]].map(([c, r], i) => `<div class="${c} d${i}"><b>${esc(r[0])}</b><small>${esc(r[1])}</small><em>${esc(r[2])}</em></div>`).join('')}</div>`;
    if (sc.k === 'nep') return `<section class="sc sc-nep"><h1>${esc(sc.h)}</h1><div class="sc-tel"><span class="oef">Oefening: dit is nep</span><p>${esc(sc.x)}</p></div></section>`;
    if (sc.k === 'vooraf') art = `<div class="sc-pad" aria-hidden="true"><span class="d0"><b>€ 140</b>elke maand</span><i>→</i><span class="d1"><b>na het jaar</b>klopt het wel?</span></div>`;
    if (sc.k === 'schat') art = `<div class="sc-stv twee" aria-hidden="true">${[['geschat', 29000, 90, ''], ['echt', 36000, 128, 'e']].map(([l, v, h, c], i) => `<div class="d${i}"><b>${eur(v)}</b><svg viewBox="0 0 10 150" preserveAspectRatio="none"><rect class="${c}" x="0" y="${150 - h}" width="10" height="${h}" rx="1"/></svg><small>${l}</small></div>`).join('')}</div>`;
    if (sc.k === 'potje') art = `<div class="sc-pad" aria-hidden="true"><span class="d0 g"><b>+ € 140</b>zorgtoeslag</span><i>→</i><span class="d1 p"><b>premie</b>1 april</span></div>`;
    if (sc.k === 'delen') art = `<div class="sc-del" aria-hidden="true"><s>€ 280</s>${[0, 1, 2, 3].map(i => `<b class="d${i}">€ 70</b>`).join('')}</div>`;
    if (sc.k === 'nooit') art = `<div class="sc-nooit" aria-hidden="true"><span class="d0"><b>www. ...</b></span><span class="d1"><svg viewBox="0 0 9 9"><path d="M0 0h3v3H0zM6 0h3v3H6zM0 6h3v3H0zM4 1h1v2H4zM4 4h2v1H4zM7 4h2v2H7zM4 6h1v3H4zM6 7h2v2H6z" fill="#10262f"/></svg></span></div>`;
    if (sc.k === 'val') art = `<svg class="sc-fiets" viewBox="0 0 260 130" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><g class="fk"><circle cx="62" cy="86" r="34"/><circle cx="184" cy="86" r="34"/><path d="M62 86l34-48h58l30 48M96 38l28 48H62M124 86l30-48M88 30h18M154 38l-6-18h18"/></g></g><path d="M20 124h220" stroke="#f2b43c" stroke-width="5" stroke-linecap="round"/></svg>`;
    const onder = ['mee', 'stappen', 'staven', 'tweedeur'].includes(sc.k); return `<section class="sc sc-${sc.k}">${onder ? '' : art}${h}${onder ? art : ''}${x}</section>`;
  }
  return { esc, RM, mmss, eur, G, ac, SFX, muziek, stil, code, zoek, SLOT, maand, lijn, noa, stressHtml, scene };
})();
