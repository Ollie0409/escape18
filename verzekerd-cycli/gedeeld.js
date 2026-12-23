// Gedeeld door de laptop (les.js), het klasbord (bord.js) en de losse pagina doen.html. Verstuurt niets.
// Startcodes: dezelfde soort codewoorden als in route-18-cycli (abc met a + 2b + 3c deelbaar door 11: een typefout of twee omgewisselde cijfers geven nooit een andere code, zoals in versie 1.1 daarvan).
// Hier zonder klascode (er wordt niets verstuurd, dus de code dient alleen om de klokken gelijk te zetten) en met 16 vakken van 15 s per missie.
'use strict';
window.VC = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const CAP = 16, SLOT = 15, hash = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const W = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let c = 0; c <= 9; c++) if ((a + 2 * b + 3 * c) % 11 === 0) W.push(a * 100 + b * 10 + c);
  const words = W.map(x => [hash(`e18|verzekerd|${x}`), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(x => x[1]);
  const code = (n, slot) => words[(n - 1) * CAP + Math.max(0, Math.min(CAP - 1, slot))]; // n: 1 tot 4 = missie, 5 = de baas
  const vind = (c, vanaf) => { const i = words.indexOf(Number(c)); if (i < 0 || i >= 5 * CAP) return null; const n = Math.floor(i / CAP) + 1; return n >= vanaf ? { n, slot: i % CAP } : null; };
  // De Kleine Letter: eigen tekening. Een opgerold contract met kleine lettertjes, wenkbrauwen en een papieren mond.
  const regels = (y, w) => `<path d="M${120 - w} ${y}h${w * 2}" stroke-dasharray="7 4 12 4 5 4"/>`;
  const baas = (schilden, raak, weg) => `<svg class="kl${raak ? ' raak' : ''}${weg ? ' op' : ''}" viewBox="0 0 240 250" role="img" aria-label="${weg ? 'De Kleine Letter is verslagen' : 'De Kleine Letter, een boos contract'}">
    <g class="kl-arm"><path d="M44 128q-30 6-34 40" /><path d="M196 128q30 6 34 40"/><circle cx="10" cy="170" r="9"/><circle cx="230" cy="170" r="9"/></g>
    <path class="kl-rol" d="M36 34q0-18 18-18h144q-14 4-14 22v158q0 18-10 22l-12-10-14 12-14-12-14 12-14-12-14 12-14-12-14 12-14-12-12 10q-10-6-10-22z"/>
    <path class="kl-krul" d="M184 38q0-22 16-22t16 16v8h-32z"/>
    <g class="kl-tekst">${regels(38, 52)}${regels(50, 60)}${regels(166, 58)}${regels(178, 50)}${regels(190, 56)}</g>
    ${weg ? '<path class="kl-brauw" d="M70 92l26 22M96 92l-26 22M144 92l26 22M170 92l-26 22"/><path class="kl-brauw" d="M88 154q32-22 64 0"/>' : `<path class="kl-brauw" d="M62 74l38 14M178 74l-38 14"/><ellipse class="kl-oog" cx="84" cy="102" rx="15" ry="13"/><ellipse class="kl-oog" cx="156" cy="102" rx="15" ry="13"/><circle class="kl-pup" cx="88" cy="104" r="6"/><circle class="kl-pup" cx="152" cy="104" r="6"/>
    <path class="kl-mond" d="M76 148q44-24 88 0l-9-2-7 9-9-12-9 11-10-12-10 12-9-11-9 12-7-9z"/>`}
    ${!schilden ? '' : `<g class="kl-sch">${[0, 1, 2, 3].map(i => `<path class="${i < 4 - schilden ? 'weg' : ''}" d="M${42 + i * 42} 206h30v17q-3 13-15 18q-12-5-15-18z"/>`).join('')}</g>`}</svg>`;
  const oog = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  function qr(tekst, label) { const M = window.E18QR.qr(tekst), n = M.length + 8; return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="${esc(label)}"><rect width="${n}" height="${n}" fill="#fff"/><path d="${window.E18QR.qrPath(M)}" fill="#000"/></svg>`; }
  return { esc, RM, mmss, code, vind, SLOT, baas, oog, qr };
})();
