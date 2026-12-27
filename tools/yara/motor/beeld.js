/* Opnieuw, Yara: alle tekeningen. Eén stijl: geknipt papier, rechte knippen, harde schaduw. Zelf getekend, geen plaatjes, geen style-attributen (CSP).
   Op een telefoon is alleen het midden van een scène te zien (ongeveer x 490 tot 1110): wat telt, staat daar. */
(function (w) {
  'use strict';
  const C = { ink: '#1b1646', wit: '#fffdfb', kor: '#ff5470', geel: '#ffd447', lucht: '#9fd3ff', blauw: '#3f6bff', mint: '#45cf9b', lila: '#c9bdfb', grijs: '#8a84b3', nacht: '#2c2566', huid: '#c07a4c', huid2: '#a5623a', oranje: '#ff9a3d', mist: '#d9d5ea', bruin: '#7a4a5e' };
  let z = 1;
  const seed = n => { z = n * 7919 + 13; };
  const R = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  const j = a => (R() - .5) * 2 * a;
  const n1 = v => Math.round(v * 10) / 10;
  const P = (pts, f, x = '') => `<polygon points="${pts.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ')}" fill="${f}" ${x}/>`;
  const rond = (cx, cy, rx, ry, f, n = 11, k = .05, x = '') => { const a0 = R() * 6; return P(Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.2832, q = 1 + j(k); return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; }), f, x); };
  const blok = (x, y, b, h, f, k = 3, e = '') => P([[x + j(k), y + j(k)], [x + b + j(k), y + j(k)], [x + b + j(k), y + h + j(k)], [x + j(k), y + h + j(k)]], f, e);
  const lijn = (pts, f, d = 6, x = '') => `<polyline points="${pts.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ')}" fill="none" stroke="${f}" stroke-width="${d}" stroke-linejoin="bevel" stroke-linecap="butt" ${x}/>`;
  const G = (s, t = '', c = 's') => `<g class="${c}" ${t ? `transform="${t}"` : ''}>${s}</g>`;
  const T = (x, y, t, d, f = C.ink, e = '') => `<text x="${x}" y="${y}" font-size="${d}" fill="${f}" font-family="Kop, Impact, sans-serif" text-anchor="middle" ${e}>${t}</text>`;
  const W = (x, y, t, d, f = C.ink, e = '') => `<text x="${x}" y="${y}" font-size="${d}" fill="${f}" font-family="Work, Arial, sans-serif" font-weight="700" text-anchor="middle" ${e}>${t}</text>`;
  const svg = (s, vb = '0 0 1600 520', c = '') => `<svg class="${c}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${s}</svg>`;

  /* ---------- mensen ---------- */
  const krul = (r, f, van = 150, tot = 392, n = 11) => { let s = ''; for (let i = 0; i < n; i++) { const a = (van + (tot - van) * i / (n - 1)) * Math.PI / 180; s += rond(Math.cos(a) * r, -150 + Math.sin(a) * r * .98, 33 + j(4), 33 + j(4), f, 8, .08); } return s; };
  function gezicht(g) {
    const o = C.ink; let s = '';
    const oog = (x, h = 9, b = 7) => rond(x, -152, b, h, o, 8, .03);
    if (g === 'slaap') s += lijn([[-34, -150], [-24, -144], [-12, -150]], o, 5) + lijn([[12, -150], [24, -144], [34, -150]], o, 5);
    else if (g === 'moe') s += oog(-23, 6) + oog(23, 6) + blok(-36, -164, 26, 9, C.huid2, 1) + blok(10, -164, 26, 9, C.huid2, 1);
    else if (g === 'paniek') s += rond(-23, -154, 15, 17, C.wit, 9) + rond(23, -154, 15, 17, C.wit, 9) + rond(-22, -152, 6, 7, o, 7) + rond(24, -152, 6, 7, o, 7);
    else if (g === 'weg') s += rond(-23, -154, 13, 13, C.wit, 9) + rond(23, -154, 13, 13, C.wit, 9) + rond(-16, -154, 6, 7, o, 7) + rond(30, -154, 6, 7, o, 7);
    else s += oog(-23) + oog(23);
    const br = { twijfel: [[-38, -176, -12, -170], [12, -182, 38, -178]], paniek: [[-40, -180, -12, -188], [12, -188, 40, -180]], boos: [[-38, -182, -12, -170], [12, -170, 38, -182]], blij: [[-36, -178, -12, -182], [12, -182, 36, -178]], weg: [[-38, -178, -12, -180], [12, -184, 38, -176]] }[g] || [[-36, -174, -12, -176], [12, -176, 36, -174]];
    br.forEach(b => { s += lijn([[b[0], b[1]], [b[2], b[3]]], o, 6); });
    s += P([[-4, -140], [5, -140], [9, -124], [-7, -124]], C.huid2);
    if (g === 'blij') s += P([[-22, -112], [22, -112], [13, -94], [-13, -94]], o) + P([[-16, -111], [16, -111], [14, -105], [-14, -105]], C.wit);
    else if (g === 'paniek') s += P([[-14, -112], [14, -112], [17, -90], [-16, -90]], o) + P([[-10, -97], [11, -97], [12, -91], [-11, -91]], C.kor);
    else if (g === 'twijfel') s += lijn([[-17, -103], [-5, -108], [7, -101], [18, -106]], o, 6);
    else if (g === 'moe' || g === 'boos') s += lijn([[-16, -100], [0, -105], [16, -100]], o, 6);
    else if (g === 'slaap') s += rond(0, -102, 7, 8, o, 7);
    else s += lijn([[-15, -106], [0, -101], [16, -107]], o, 6);
    return s;
  }
  const arm = (pts, f, hand = 1) => lijn(pts, f, 38) + (hand ? rond(pts[pts.length - 1][0], pts[pts.length - 1][1], 20, 20, C.huid, 8, .05) : '');
  const ARMEN = { rust: [[[-72, -42], [-96, 40], [-84, 118]], [[72, -42], [96, 40], [84, 118]]], op: [[[-72, -42], [-96, 40], [-84, 118]], [[72, -42], [128, -76], [122, -164]]], hoofd: [[[-72, -42], [-134, -86], [-74, -168]], [[72, -42], [134, -86], [74, -168]]], juich: [[[-72, -42], [-124, -110], [-116, -212]], [[72, -42], [124, -110], [116, -212]]], voor: [[[-72, -42], [-98, 34], [-24, 54]], [[72, -42], [98, 34], [30, 40]]], wijs: [[[-72, -42], [-96, 40], [-84, 118]], [[72, -42], [130, -20], [190, -52]]], kin: [[[-72, -42], [-96, 40], [-10, 62]], [[72, -42], [104, 22], [30, -78]]] };
  function yara({ x, y, s = 1, g = 'gewoon', a = 'rust', trui = C.geel, streep = C.kor, op = '', kl = '' }) {
    seed(5); const A = ARMEN[a];
    const lijf = P([[-78, -62], [-34, -80], [34, -80], [78, -62], [92, 170], [-92, 170]], trui) + P([[-83, 20], [83, 20], [87, 54], [-87, 54]], streep);
    return `<g class="s ${kl}" transform="translate(${x} ${y}) scale(${s})">${G(krul(74, C.ink) + rond(0, -160, 80, 78, C.ink, 12))}${P([[-22, -100], [22, -100], [26, -66], [0, -52], [-26, -66]], C.huid2)}${lijf}${a === 'kin' || a === 'hoofd' ? '' : arm(A[0], trui) + arm(A[1], trui)}${G(P([[-50, -192], [-22, -208], [22, -208], [50, -192], [56, -146], [42, -100], [14, -82], [-14, -82], [-42, -100], [-56, -146]], C.huid))}${rond(-50, -146, 9, 14, C.huid, 7) + rond(50, -146, 9, 14, C.huid, 7)}<g class="gez">${gezicht(g)}</g>${P([[-58, -186], [-40, -214], [0, -224], [40, -214], [58, -186], [46, -184], [0, -200], [-46, -184]], C.kor)}${a === 'kin' || a === 'hoofd' ? arm(A[0], trui) + arm(A[1], trui) : ''}${op}</g>`;
  }
  const kop = (x, y, s, huid, haar, trui, soort = 0, g = 'gewoon') => { // andere mensen: zelfde schaar, ander haar
    seed(40 + soort); const h = [() => P([[-62, -150], [-56, -206], [-10, -226], [44, -214], [62, -160], [52, -178], [10, -190], [-46, -176]], haar), () => P([[-66, -90], [-66, -190], [-30, -222], [30, -222], [66, -190], [66, -90], [44, -96], [46, -176], [0, -186], [-46, -176], [-44, -96]], haar), () => rond(0, -216, 30, 26, haar, 9) + P([[-58, -160], [-44, -208], [0, -216], [44, -208], [58, -160], [40, -186], [-40, -186]], haar)][soort % 3]();
    return `<g class="s" transform="translate(${x} ${y}) scale(${s})">${P([[-20, -100], [20, -100], [24, -60], [-24, -60]], huid)}${P([[-76, -60], [-30, -78], [30, -78], [76, -60], [90, 170], [-90, 170]], trui)}${P([[-48, -190], [0, -204], [48, -190], [54, -146], [40, -100], [0, -84], [-40, -100], [-54, -146]], huid)}${gezicht(g).replaceAll(C.huid2, huid)}${h}</g>`; };
  function kat(x, y, s, p = 'zit') {
    seed(9); const f = C.oranje;
    const k = rond(0, -78, 32, 27, f, 9) + P([[-30, -88], [-32, -122], [-8, -102]], f) + P([[30, -88], [32, -122], [8, -102]], f);
    const o = p === 'slaap' ? lijn([[-18, -78], [-11, -74], [-5, -78]], C.ink, 4) + lijn([[5, -78], [11, -74], [18, -78]], C.ink, 4) : rond(-12, -80, 5, 7, C.ink, 7) + rond(12, -80, 5, 7, C.ink, 7);
    return `<g class="s kat" transform="translate(${x} ${y}) scale(${s})">${lijn([[-34, -10], [-66, -22], [-74, -62]], f, 14)}${P([[-36, 0], [-26, -66], [26, -66], [38, 0]], f)}${p === 'mep' ? lijn([[20, -44], [66, -52]], f, 16) : ''}${k}${o}${P([[-4, -70], [4, -70], [0, -65]], C.kor)}${P([[-16, -30], [16, -30], [20, 0], [-20, 0]], C.wit)}</g>`;
  }
  const glas = (x, y, h = 0, vol = 1) => `<g class="s" transform="translate(${x} ${y}) rotate(${h})">${P([[-15, -46], [15, -46], [12, 0], [-12, 0]], '#e9f4ff')}${vol ? P([[-14, -30], [14, -30], [12, -2], [-12, -2]], C.blauw) : ''}</g>`;
  function wekker(x, y, s, st = 0, kl = '') { // st: 0 heel, 1 deuk, 2 tape, 3 sok, 4 stil
    seed(21); let e = rond(-26, -78, 18, 16, C.ink, 8) + rond(26, -78, 18, 16, C.ink, 8) + lijn([[-24, -8], [-34, 6]], C.ink, 9) + lijn([[24, -8], [34, 6]], C.ink, 9) + rond(0, -40, 46, 44, C.kor, 13, .02) + rond(0, -40, 34, 33, C.wit, 13, .02);
    e += lijn([[0, -40], [-12, -58]], C.ink, 6) + lijn([[0, -40], [0, -66]], C.ink, 5);
    if (st >= 1) e += P([[30, -72], [48, -62], [36, -50]], C.nacht);
    if (st >= 2) e += blok(-50, -30, 98, 14, C.mist, 2);
    if (st >= 3) e += P([[-50, -88], [18, -96], [26, -60], [-54, -50]], C.mint) + P([[-50, -88], [-54, -50], [-70, -46], [-72, -80]], C.wit);
    return `<g class="s ${kl}" transform="translate(${x} ${y}) scale(${s})"><g class="wk">${e}</g></g>`;
  }
  /* ---------- dromen ---------- */
  function droom(d) { // 200 x 160, midden op 0,0
    seed(33);
    if (d === 'S') return rond(-34, 14, 50, 50, C.oranje, 13, .02) + lijn([[-82, 6], [-34, 16], [14, 8]], C.ink, 5) + lijn([[-46, -34], [-32, 16], [-44, 62]], C.ink, 5) + P([[14, 40], [22, -14], [48, -14], [56, 16], [98, 28], [98, 48]], C.blauw) + P([[12, 40], [100, 48], [98, 62], [12, 58]], C.wit) + lijn([[40, 0], [58, 6]], C.wit, 5) + lijn([[44, 12], [62, 16]], C.wit, 5);
    if (d === 'F') { let s = P([[-90, 20], [92, 20], [92, 40], [-90, 40]], C.mint) + lijn([[-70, 40], [-70, 72]], C.ink, 9) + lijn([[72, 40], [72, 72]], C.ink, 9) + P([[-84, 18], [-80, -10], [-20, -16], [50, -8], [88, 4], [88, 18]], C.huid); for (let i = 0; i < 6; i++) s += blok(-62 + i * 20, -12 + Math.abs(i - 2) * 1.5, 13, 13, C.wit, 1); return s + rond(-2, -6, 13, 11, C.kor, 9) + P([[8, -62], [46, -74], [52, -54], [20, -22], [-8, -18], [-12, -32]], C.geel); }
    if (d === 'O') return P([[-88, -8], [0, -78], [88, -8]], C.kor) + blok(-66, -8, 132, 74, C.wit, 2) + blok(-16, 18, 32, 48, C.blauw, 1) + blok(-52, 6, 26, 24, C.lucht, 1) + blok(28, 6, 26, 24, C.lucht, 1) + blok(38, -66, 18, 34, C.oranje, 1);
    if (d === 'T') return P([[-58, -52], [-30, -70], [0, -58], [30, -70], [58, -52], [62, -8], [46, 26], [38, 70], [16, 70], [6, 30], [-6, 30], [-16, 70], [-38, 70], [-46, 26], [-62, -8]], C.lucht) + P([[-38, -50], [-22, -58], [-24, -20], [-40, -18]], C.wit) + lijn([[30, 56], [98, -44]], C.mint, 13) + P([[84, -66], [112, -48], [98, -28], [72, -46]], C.kor);
    if (d === 'I') return blok(-74, -58, 148, 96, C.ink, 2) + blok(-64, -48, 128, 76, C.nacht, 1) + blok(-52, -36, 46, 9, C.mint, 1) + blok(-36, -20, 68, 9, C.geel, 1) + blok(-36, -4, 40, 9, C.kor, 1) + blok(-52, 12, 26, 9, C.mint, 1) + P([[-96, 42], [96, 42], [108, 62], [-108, 62]], C.lucht);
    return blok(-46, -74, 92, 146, C.ink, 2) + blok(-37, -62, 74, 116, C.lucht, 1) + rond(0, -20, 26, 26, C.geel, 11, .02) + P([[-9, -34], [16, -20], [-9, -6]], C.ink) + blok(-26, 18, 52, 9, C.ink, 1) + blok(-26, 34, 34, 9, C.kor, 1);
  }
  function wolk(x, y, s, d, z01) { // hoe zekerder, hoe meer kleur
    seed(17); const id = 'w' + Math.round(x) + d; let v = ''; for (const [a, b, r] of [[-86, 0, 58], [-40, -44, 62], [32, -48, 64], [88, -6, 58], [46, 40, 60], [-42, 42, 60]]) v += rond(a, b, r, r * .86, C.wit, 10, .04); v += blok(-90, -44, 180, 90, C.wit, 2);
    const h = 170 * z01;
    return `<g transform="translate(${x} ${y}) scale(${s})">${G(v + rond(-104, 96, 17, 15, C.wit, 8) + rond(-134, 126, 10, 9, C.wit, 7))}<g class="schets" opacity=".3">${droom(d)}</g><clipPath id="${id}"><rect class="vul" x="-130" y="${90 - h}" width="260" height="${h + 10}"/></clipPath><g clip-path="url(#${id})">${droom(d)}</g></g>`;
  }
  /* ---------- plekken ---------- */
  const muur = (f, v, y = 420, plint = C.wit) => `<rect width="1600" height="520" fill="${f}"/>` + P([[0, y], [1600, y + 4], [1600, 520], [0, 520]], v) + P([[0, y - 10], [1600, y - 6], [1600, y + 4], [0, y]], plint);
  const streepjes = (n, x, y, f = C.ink) => { seed(3); let s = ''; for (let i = 0; i < Math.min(n, 30); i++) { const g = Math.floor(i / 5), k = i % 5, bx = x + (g % 3) * 92, by = y + Math.floor(g / 3) * 62; s += k < 4 ? lijn([[bx + k * 15 + j(2), by + j(3)], [bx + k * 15 + j(3), by + 44 + j(4)]], f, 6) : lijn([[bx - 10, by + 36], [bx + 58, by + 8]], f, 6); } return s; };
  const raam = (x, y, b, h, lucht, extra = '') => G(blok(x - 12, y - 12, b + 24, h + 24, C.wit, 2) + blok(x, y, b, h, lucht, 1) + extra + blok(x + b / 2 - 5, y, 10, h, C.wit, 1) + blok(x, y + h / 2 - 5, b, 10, C.wit, 1));
  const snippers = (n, x0, x1, y) => { seed(70); let s = ''; const k = [C.wit, C.lucht, C.geel, C.mint, C.wit, C.kor]; for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), q = y + R() * 62, r = 16 + R() * 16, h = R() * 6; s += P([0, 1, 2, 3].map(i => [x + Math.cos(h + i * 1.6 + j(.3)) * r, q + Math.sin(h + i * 1.6 + j(.3)) * r * .55]), k[i % 6]); } return G(s); };
  const poster = (x, y, d, goud) => G(blok(x - 62, y - 52, 124, 104, goud ? C.geel : C.wit, 3) + `<g transform="translate(${x} ${y}) scale(.56)">${droom(d)}</g>` + blok(x - 16, y - 62, 32, 16, C.lila, 2));

  const S = {};
  S.kamer = o => { // o: lus, jaren, wakker
    const n = o.lus, w = o.wakker; seed(1);
    let s = muur('#b9a8f5', '#7a5fd0', 424, '#e4dcff');
    s += P([[1040, 0], [1600, 0], [1600, 300], [1230, 424], [900, 424]], '#c9bafb');
    s += raam(1210, 60, 210, 210, C.oranje, P([[1210, 200], [1290, 170], [1360, 205], [1420, 180], [1420, 270], [1210, 270]], C.kor) + rond(1330, 180, 34, 34, C.geel, 13, .02));
    s += G(blok(110, 120, 230, 312, C.nacht, 3) + blok(122, 134, 100, 286, C.blauw, 2) + blok(230, 134, 100, 286, C.blauw, 2) + rond(214, 280, 6, 8, C.geel, 7) + rond(238, 280, 6, 8, C.geel, 7));
    const slot = [[420, 110], [560, 96], [420, 236]];
    Object.keys(o.jaren || {}).forEach((r, i) => { if (o.jaren[r]) s += poster(slot[i][0], slot[i][1], r, o.jaren[r] === 3); });
    s += streepjes(n, 846, 40);
    // bed
    s += G(blok(520, 250, 40, 190, C.ink, 3) + blok(548, 350, 430, 84, C.nacht, 3) + P([[556, 270], [680, 262], [690, 352], [556, 356]], C.wit));
    s += '<clipPath id="bedklem"><rect x="380" y="0" width="800" height="404"/></clipPath><g clip-path="url(#bedklem)">';
    const gz = w ? (n === 1 ? 'gewoon' : n === 2 ? 'twijfel' : n % 3 === 0 ? 'moe' : 'weg') : 'slaap';
    s += w ? yara({ x: 672, y: 330, s: .86, g: o.feest ? 'blij' : gz, a: o.feest ? 'juich' : n >= 5 ? 'kin' : 'rust', trui: C.mint, streep: C.wit }) : `<g transform="rotate(-62 690 330)">${yara({ x: 690, y: 330, s: .8, g: 'slaap', trui: C.mint, streep: C.wit })}</g>`;
    s += '</g>';
    s += G(P([[590, 366], [720, 338], [860, 346], [984, 352], [990, 440], [560, 442]], C.kor) + P([[586, 366], [720, 338], [860, 346], [984, 352], [984, 374], [860, 368], [722, 360], [582, 390]], C.wit));
    // nachtkastje, wekker, kat, glas
    s += G(blok(1000, 336, 108, 104, C.bruin, 3) + blok(1012, 354, 84, 30, '#93607a', 2) + rond(1054, 369, 6, 6, C.geel, 7));
    s += wekker(1066, 334, .92, w ? Math.min(3, Math.floor(n / 2)) : Math.min(3, Math.floor((n - 1) / 2)), w ? '' : 'rinkel');
    if (!w) s += kat(930, 352, .8, 'mep') + glas(1008, 332, 8);
    else if (n === 1) s += kat(930, 352, .8) + glas(966, 468, 96, 0) + G(rond(990, 474, 60, 12, C.blauw, 11));
    else if (n === 2) s += kat(930, 352, .8, 'mep') + glas(1000, 408, 70) + G(rond(1010, 474, 34, 8, C.blauw, 9));
    else if (n === 3) s += kat(930, 352, .8) + `<g>${lijn([[752, 300], [870, 300], [966, 372]], C.mint, 32)}${rond(972, 380, 20, 19, C.huid, 8)}</g>` + glas(990, 398, 12);
    else if (n === 4) s += kat(930, 352, .8, 'mep') + glas(1016, 336) + G(blok(996, 306, 42, 12, C.mist, 2));
    else if (n === 5) s += kat(930, 352, .8) + G(blok(998, 300, 40, 36, C.wit, 2)) + W(1018, 324, 'nee', 17);
    else if (n === 6) s += kat(930, 354, .8, 'slaap') + G(P([[912, 262], [946, 262], [942, 300], [916, 300]], '#e9f4ff'));
    else if (n === 7) s += kat(930, 352, .8) + G(P([[904, 280], [956, 280], [952, 298], [934, 298], [930, 288], [926, 298], [908, 298]], C.ink)) + glas(1010, 336);
    else if (n === 8) s += kat(930, 352, .8) + kat(1150, 474, .72, 'mep') + glas(1212, 440, 60);
    else if (n === 9) s += kat(964, 352, .8, 'mep') + glas(880, 352, 0) + G(P([[936, 268], [964, 232], [992, 268]], C.geel));
    else s += kat(930, 354, .8, n % 2 ? 'slaap' : 'zit') + glas(1012, 336) + G(P([[902, 264], [930, 226], [958, 264]], C.kor));
    s += snippers(Math.min(46, (n - 1) * 7), 380, 1300, 446);
    return s;
  };
  const datum = (t, sub, f = C.kor, kl = 'blad-k') => { const [d, m] = t.split(' '); seed(12); return `<g class="${kl}"><g class="s">${P([[-134, -128], [134, -130], [136, 176], [60, 178], [20, 172], [-60, 179], [-133, 175]], C.wit)}${P([[-134, -128], [134, -130], [134, -66], [-134, -64]], f)}</g>${W(0, -84, sub, 28, f === C.kor || f === C.blauw ? (f === C.kor ? C.ink : C.wit) : C.ink)}${T(0, 72, d, 150)}${W(0, 132, m, 40)}</g>`; };
  S.kal = o => { // o: t datum, sub, stap, max, d droom, soort 1|2
    const k = Math.min(6, o.stap); seed(2);
    const L = o.soort === 2 ? ['#9fb6e8', '#8aa0dc', '#a9c8f5', '#a9c8f5', '#a9c8f5', '#b7e3c5', '#ffd98a'][k] : ['#a9c8f5', '#a9c8f5', '#b9c9f0', '#b7e3c5', '#b7e3c5', '#ffd98a', '#ffc46b'][k];
    let s = muur(L, C.nacht, 440, C.wit);
    for (let i = 0; i < 5; i++) s += blok(60 + i * 330, 0, 120, 430, '#ffffff', 0, 'opacity=".16"');
    s += G(blok(150, 200, 240, 18, C.bruin, 2) + [0, 1, 2, 3, 4, 5].map(i => blok(168 + i * 34, 120 + (i % 3) * 12, 26, 80 - (i % 3) * 12, [C.kor, C.geel, C.blauw, C.wit, C.mint, C.ink][i], 2)).join(''));
    s += G(blok(1260, 250, 220, 200, C.mint, 3) + P([[1290, 250], [1330, 120], [1362, 250]], '#2f9e74') + P([[1340, 250], [1410, 90], [1420, 250]], '#2f9e74') + P([[1390, 250], [1470, 150], [1450, 250]], '#2f9e74'));
    // kalender met ringband; de stapel wordt dunner
    s += `<g transform="translate(664 224) rotate(-2)">`;
    for (let i = Math.max(1, (o.soort === 2 ? 5 : 7) - o.stap); i > 0; i--) s += G(P([[-134 + i * 3, -128 + i * 5], [134 + i * 3, -130 + i * 5], [136 + i * 3, 176 + i * 5], [-133 + i * 3, 175 + i * 5]], i % 2 ? C.wit : C.mist));
    s += datum(o.t, o.sub, o.soort === 2 ? C.geel : C.kor);
    for (let i = -2; i < 3; i++) s += lijn([[i * 48, -146], [i * 48, -112]], C.ink, 9);
    s += '</g>';
    const g = k < 2 ? 'gewoon' : k < 4 ? 'twijfel' : k < 5 ? 'weg' : 'paniek';
    s += `<g class="${k >= 3 ? 'bibber' : ''}">` + yara({ x: 1000, y: 400, s: .92, g: o.soort === 2 ? ['moe', 'moe', 'twijfel', 'weg', 'weg', 'moe', 'moe'][k] : g, a: k < 2 ? 'rust' : k < 5 ? 'kin' : 'hoofd', trui: o.soort === 2 ? C.lucht : C.geel }) + '</g>';
    if (o.kop) s = s.slice(0, s.lastIndexOf('<g class="' + (k >= 3 ? 'bibber' : '') + '">')) + kop(1000, 410, 1.02, ...o.kop) + ''; // een ander leven voor dezelfde kalender
    s += o.soort === 2 ? '' : wolk(o.smal ? 1000 : 1236, o.smal ? 74 : 128, o.smal ? .52 : .82, o.d, .1 + .9 * (o.z || 0));
    return s;
  };
  S.deur = o => { seed(4); let s = muur('#ffd98a', C.ink, 440, C.wit);
    s += P([[560, 520], [700, 440], [780, 440], [760, 520]], '#3a3180') + P([[900, 520], [860, 440], [950, 440], [1090, 520]], '#3a3180');
    s += '<g data-k="link">' + G(blok(530, 70, 230, 372, C.blauw, 3) + blok(552, 130, 186, 300, C.ink, 2) + blok(568, 146, 154, 98, C.lucht, 1) + rond(645, 188, 22, 22, C.wit, 11, .02) + P([[606, 244], [616, 216], [674, 216], [684, 244]], C.wit) + blok(568, 262, 154, 24, C.wit, 1) + blok(568, 298, 154, 24, C.wit, 1) + blok(568, 342, 90, 32, C.geel, 1)) + W(645, 112, 'Studielink', 30, C.wit) + '</g>';
    s += '<g data-k="school">' + G(P([[838, 150], [963, 60], [1088, 150], [1088, 442], [838, 442]], C.kor) + blok(908, 232, 110, 210, C.ink, 2) + blok(918, 244, 42, 198, C.mint, 2) + blok(966, 244, 42, 198, C.mint, 2) + blok(858, 260, 36, 50, C.wit, 1) + blok(1032, 260, 36, 50, C.wit, 1) + rond(963, 122, 24, 24, C.wit, 12, .02)) + lijn([[963, 122], [963, 106]], C.ink, 5) + lijn([[963, 122], [974, 126]], C.ink, 5) + W(963, 208, 'De school zelf', 30, C.ink) + '</g>';
    s += `<g>${yara({ x: 800, y: 560, s: .62, g: 'twijfel', a: 'kin' })}</g>`;
    s += G(P([[100, 520], [180, 300], [260, 520]], '#2f9e74') + P([[210, 520], [300, 240], [390, 520]], C.mint) + P([[1240, 520], [1330, 250], [1420, 520]], C.mint) + P([[1360, 520], [1450, 320], [1540, 520]], '#2f9e74'));
    return s; };
  const mails = (x, y, n) => G(P([[x - 44, y - 28], [x + 44, y - 32], [x + 46, y + 28], [x - 42, y + 32]], C.wit) + lijn([[x - 42, y - 26], [x + 2, y + 6], [x + 43, y - 30]], C.ink, 5)) + G(rond(x + 48, y - 34, 27, 25, C.kor, 11)) + W(x + 48, y - 26, n, 23);
  S.zomer = o => { seed(6); let s = `<rect width="1600" height="520" fill="${C.lucht}"/>` + rond(1130, 96, 62, 62, C.geel, 15, .02) + P([[0, 250], [1600, 244], [1600, 380], [0, 380]], C.blauw) + P([[0, 344], [420, 326], [900, 350], [1600, 330], [1600, 520], [0, 520]], C.geel);
    for (let i = 0; i < 9; i++) s += lijn([[60 + i * 180, 290 + (i % 3) * 14], [110 + i * 180, 282 + (i % 3) * 14], [160 + i * 180, 290 + (i % 3) * 14]], C.lucht, 6);
    s += G(P([[300, 196], [470, 110], [640, 210]], C.kor) + P([[400, 145], [470, 110], [540, 152], [520, 172], [420, 168]], C.wit) + lijn([[468, 116], [450, 420]], C.ink, 9));
    s += G(P([[640, 440], [980, 420], [1040, 470], [620, 480]], C.kor) + lijn([[640, 440], [560, 330]], C.kor, 30));
    s += `<g transform="rotate(-24 740 400)">${yara({ x: 740, y: 404, s: .84, g: 'blij', a: 'rust', trui: C.mint, streep: C.wit, op: G(P([[-46, -168], [46, -168], [40, -138], [8, -138], [0, -156], [-8, -138], [-40, -138]], C.ink)) })}</g>`;
    s += G(P([[760, 430], [930, 402], [1050, 436], [1040, 474], [760, 482]], C.nacht));
    s += mails(1000, 250, o.n || 14); return s; };
  S.sept = o => { const d = o.d; seed(8); let s;
    if (d === 'S') { s = muur('#ffd98a', C.oranje, 400, C.wit) + lijn([[200, 460], [1400, 456]], C.wit, 8) + lijn([[800, 410], [780, 520]], C.wit, 8);
      s += G(blok(1080, 50, 170, 120, C.wit, 2) + blok(1130, 96, 70, 50, C.wit, 1, `stroke="${C.kor}" stroke-width="7"`) + lijn([[1130, 160], [1144, 214], [1186, 214], [1202, 160]], C.kor, 6));
      s += kop(560, 420, .74, '#f0b48a', C.oranje, C.blauw, 0, 'blij') + kop(420, 430, .74, '#8a5236', C.ink, C.kor, 2) + yara({ x: 800, y: 400, s: .98, g: 'blij', a: 'juich', trui: C.blauw, streep: C.wit }) + G(rond(800, 60, 44, 44, C.oranje, 13, .02) + lijn([[758, 56], [842, 64]], C.ink, 5) + lijn([[796, 18], [804, 102]], C.ink, 5)); }
    else if (d === 'O') { s = `<rect width="1600" height="520" fill="${C.lucht}"/>` + rond(1300, 90, 48, 48, C.geel, 15, .02) + P([[0, 420], [1600, 414], [1600, 520], [0, 520]], C.bruin);
      s += G(lijn([[300, 430], [300, 40], [620, 40]], C.oranje, 16) + lijn([[300, 110], [370, 40]], C.oranje, 10) + lijn([[580, 40], [580, 120]], C.ink, 5) + blok(556, 118, 50, 34, C.kor, 2));
      for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) if (!(r > 2 && i > 3 - (r - 3) * 2)) s += G(blok(930 + i * 62 + (r % 2) * 26, 384 - r * 42, 56, 34, r % 2 ? C.kor : C.oranje, 2));
      s += kop(560, 432, .74, '#8a5236', C.ink, C.lucht, 0, 'blij') + G(P([[522, 292], [530, 262], [560, 252], [592, 262], [600, 292]], C.geel)) + yara({ x: 780, y: 404, s: .98, g: 'blij', a: 'wijs', trui: C.oranje, streep: C.geel, op: G(P([[-66, -190], [-52, -226], [0, -244], [52, -226], [66, -190]], C.geel)) }); }
    else if (d === 'T') { s = muur('#c9f0ff', C.blauw, 420, C.wit) + G(blok(180, 70, 150, 190, C.wit, 2) + blok(196, 88, 118, 70, C.mint, 1) + blok(196, 172, 118, 12, C.kor, 1) + blok(196, 196, 80, 12, C.geel, 1));
      s += G(`<g transform="translate(1000 270) scale(2.05)">${P([[-58, -52], [-30, -70], [0, -58], [30, -70], [58, -52], [62, -8], [46, 26], [38, 70], [16, 70], [6, 30], [-6, 30], [-16, 70], [-38, 70], [-46, 26], [-62, -8]], C.wit)}${rond(-20, -20, 6, 8, C.ink, 8)}${rond(20, -20, 6, 8, C.ink, 8)}${lijn([[-14, 4], [0, 10], [14, 4]], C.ink, 5)}</g>`);
      s += kop(520, 440, .74, '#f0b48a', C.ink, C.geel, 1) + yara({ x: 740, y: 404, s: .96, g: 'blij', a: 'wijs', trui: C.wit, streep: C.lucht }) + G(lijn([[918, 336], [1010, 236]], C.mint, 20) + P([[994, 206], [1040, 232], [1016, 266], [972, 238]], C.kor)); }
    else if (d === 'F') { s = muur('#bfeedb', '#2f9e74', 420, C.wit); // Henk
      s += G(blok(560, 370, 420, 34, C.wit, 2) + lijn([[600, 400], [600, 480]], C.ink, 12) + lijn([[940, 400], [940, 480]], C.ink, 12)); s += skelet(1050, 420, 1) + yara({ x: 750, y: 400, s: .96, g: 'blij', a: 'wijs', trui: C.wit, streep: C.mint }) + G(blok(560, 356, 420, 22, C.lucht, 2)) + kop(470, 440, .74, '#f0b48a', C.ink, C.geel, 1); }
    else { s = muur('#9fb6e8', C.nacht, 420, C.wit); for (const [x, f] of [[330, C.mint], [1230, C.geel]]) s += G(blok(x - 90, 220, 180, 120, C.ink, 2) + blok(x - 78, 232, 156, 96, C.nacht, 1) + blok(x - 62, 248, 70, 10, f, 1) + blok(x - 44, 268, 90, 10, C.lucht, 1) + blok(x - 62, 288, 50, 10, C.kor, 1) + blok(x - 14, 340, 28, 30, C.ink, 1));
      s += kop(540, 440, .76, '#8a5236', C.ink, C.kor, 2, 'blij') + yara({ x: 800, y: 400, s: .96, g: 'blij', a: 'op' }) + kop(1060, 440, .76, '#f0b48a', C.bruin, C.lucht, 1, 'gewoon') + G(blok(180, 392, 1240, 140, C.bruin, 2) + blok(180, 392, 1240, 22, '#93607a', 2)) + `<g transform="translate(800 366) scale(.6)" class="s">${droom('I')}</g>`; }
    return s; };
  function skelet(x, y, s) { seed(50); let r = ''; for (let i = 0; i < 5; i++) r += lijn([[-38 + i * 3, -88 + i * 17], [0, -82 + i * 17], [38 - i * 3, -88 + i * 17]], C.wit, 8); return `<g class="s" transform="translate(${x} ${y}) scale(${s})">${lijn([[0, -110], [0, 20]], C.wit, 11)}${r}${lijn([[-40, -92], [-66, -20], [-40, 30]], C.wit, 9)}${lijn([[40, -92], [84, -120], [70, -190]], C.wit, 9)}${P([[-28, 10], [28, 10], [18, 38], [-18, 38]], C.wit)}${lijn([[-14, 36], [-18, 90]], C.wit, 10)}${lijn([[14, 36], [18, 90]], C.wit, 10)}${rond(0, -158, 37, 40, C.wit, 11, .03)}${P([[-20, -128], [20, -128], [15, -106], [-15, -106]], C.wit)}${rond(-14, -160, 9, 11, C.ink, 8)}${rond(14, -160, 9, 11, C.ink, 8)}${lijn([[-14, -118], [14, -118]], C.ink, 4)}${P([[-46, -188], [46, -194], [30, -216], [-26, -212]], C.kor)}${P([[-22, -212], [24, -216], [18, -246], [-16, -242]], C.kor)}</g>`; }
  S.winkel = o => { const n = o.n; seed(11); let s = muur('#a9a4c6', '#6d678f', 430, '#cfcbe2');
    for (let r = 0; r < 3; r++) { s += G(blok(140, 138 + r * 106, 1320, 16, C.ink, 2)); for (let i = 0; i < 20; i++) { const x = 160 + i * 65; if (x > 640 && x < 930 && r > 0) continue; if (R() < .1) continue; const f = [C.kor, C.geel, C.lucht, C.mint][(i + r * 2) % 4], h = 56 + (i % 3) * 8; s += G(blok(x, 138 + r * 106 - h, 42, h, f, 2) + blok(x + 5, 138 + r * 106 - h * .7, 32, h * .34, C.wit, 1)); } }
    if (n >= 3) s += G(blok(1000, 34, 92, 112, C.geel, 3) + blok(1010, 46, 72, 70, C.wit, 2)) + `<g transform="translate(1046 112) scale(.26)">${yara({ x: 0, y: 60, s: 1, g: 'moe', trui: C.mint, streep: C.wit })}</g>` + W(1046, 138, 'Sept.', 17);
    const schort = t => G(P([[-46, -58], [46, -58], [60, 170], [-60, 170]], C.wit)) + G(blok(-34, -26, 68, 30, C.kor, 1)) + W(0, -4, t, 20) + G(blok(-30, 26, 56, 62, C.geel, 2) + blok(-25, 42, 46, 24, C.wit, 1));
    if (o.lina) s += kop(786, 402, 1, '#f0b48a', '#7a4a5e', C.mint, 1, n % 2 ? 'boos' : 'moe') + `<g transform="translate(786 402)">${schort('Lina')}</g>`; // Lina deed wat Yara zei
    else s += yara({ x: 786, y: 402, s: 1, g: n % 2 ? 'moe' : 'boos', a: 'voor', trui: C.mint, streep: C.mint, op: schort('Yara') });
    if (o.duo) s += kop(990, 430, .86, '#f0b48a', '#7a4a5e', C.mint, 1, 'boos');
    s += G(blok(480, 398, 130, 84, C.bruin, 3) + lijn([[482, 420], [608, 420]], C.geel, 8)) + G(blok(986, 408, 110, 76, C.bruin, 3) + lijn([[988, 430], [1094, 430]], C.geel, 8)); return s; };
  S.film = o => { seed(13); let s = `<rect width="1600" height="520" fill="#443a96"/>` + P([[0, 0], [250, 0], [190, 520], [0, 520]], C.kor) + P([[1600, 0], [1350, 0], [1410, 520], [1600, 520]], C.kor) + P([[60, 0], [100, 0], [80, 520], [40, 520]], '#c93354') + P([[1500, 0], [1540, 0], [1560, 520], [1520, 520]], '#c93354');
    s += G(blok(470, 26, 660, 230, C.wit, 3)) + `<g transform="translate(610 148) scale(1.05)">${droom(o.d)}</g>` + W(900, 104, 'Nu in jouw hoofd:', 27) + T(900, 160, o.naam, o.naam.length > 11 ? 38 : 46, C.ink) + W(900, 206, 'Duurt 4 jaar', 27);
    for (let i = 0; i < 9; i++) s += G(P([[180 + i * 142, 520], [186 + i * 142, 410], [300 + i * 142, 410], [306 + i * 142, 520]], i % 2 ? '#8a2747' : '#a32f55'));
    s += kop(500, 480, .62, '#f0b48a', C.oranje, C.mint, 0, 'blij') + kop(642, 486, .62, '#8a5236', C.ink, C.geel, 2, 'blij') + yara({ x: 800, y: 474, s: .78, g: 'moe', a: 'kin', trui: C.lucht }) + kop(960, 486, .62, '#f0b48a', C.bruin, C.kor, 1, 'blij') + kop(1100, 480, .62, '#8a5236', C.ink, C.lucht, 0, 'blij');
    for (let i = 0; i < 9; i++) s += G(P([[110 + i * 156, 520], [118 + i * 156, 470], [240 + i * 156, 470], [248 + i * 156, 520]], '#6b1d39')); return s; };
  S.bureau = o => { seed(14); let s = muur('#8a9be0', C.nacht, 400, C.wit); s += raam(180, 60, 200, 200, o.nacht ? C.ink : C.lucht, o.nacht ? rond(320, 110, 24, 24, C.geel, 11) : '') + G(blok(60, 330, 330, 20, C.bruin, 2) + blok(80, 274, 60, 56, C.kor, 2) + P([[180, 330], [200, 262], [226, 330]], '#2f9e74') + P([[206, 330], [240, 240], [262, 330]], C.mint));
    if (o.yara) s += yara({ x: o.x || 1400, y: 424, s: .98, g: o.yara, a: o.arm || 'kin', trui: o.trui || C.lucht }); return s; };
  S.raden = o => { seed(23); let s = muur('#8a9be0', C.nacht, 430, C.wit) + raam(180, 60, 200, 200, C.lucht) + raam(1220, 60, 200, 200, C.lucht); return s + yara({ x: 800, y: 330, s: 1.06, g: o.g || 'weg', a: 'rust', trui: C.geel }); };
  S.geldpot = o => { seed(24); let s = muur('#ffb7a5', '#7a5fd0', 420, C.wit) + raam(1180, 50, 220, 210, C.lucht, rond(1330, 100, 30, 30, C.geel, 13));
    s += G(blok(180, 90, 170, 210, C.wit, 3)) + `<g transform="translate(265 180) scale(.62)">${droom('S')}</g>`;
    s += yara({ x: 670, y: 412, s: 1, g: 'twijfel', a: 'kin', trui: C.geel }) + G(blok(800, 392, 330, 140, C.bruin, 3) + blok(800, 392, 330, 20, '#93607a', 2));
    s += G(rond(965, 310, 104, 78, C.kor, 15, .02) + P([[1048, 276], [1104, 284], [1100, 334], [1054, 344]], C.kor) + P([[900, 250], [880, 206], [940, 236]], C.kor) + blok(894, 372, 30, 26, C.kor, 2) + blok(1000, 372, 30, 26, C.kor, 2) + blok(930, 246, 72, 12, C.ink, 1) + rond(1034, 296, 8, 9, C.ink, 8) + lijn([[862, 300], [838, 284], [846, 312]], C.kor, 9));
    s += G(rond(966, 200, 32, 32, C.geel, 13, .02)) + T(966, 213, '€', 34); return s; };
  S.brief = o => { seed(15); let s = muur('#8d87b5', '#5a5386', 330, '#bcb6da') + raam(1180, 40, 220, 190, C.grijs) + G(P([[340, 330], [1260, 326], [1380, 520], [220, 520]], C.bruin)) + kat(1120, 350, .95);
    s += (o.kop ? kop(620, 346, .96, ...o.kop) : yara({ x: 620, y: 346, s: .96, g: 'paniek', a: 'hoofd', trui: C.lucht })) + G(P([[340, 336], [1260, 332], [1300, 400], [300, 404]], '#93607a'));
    // geen aanmaning: in Mijn DUO staat de beurs nu nog als lening. Terugbetalen hoeft pas als er binnen 10 jaar geen diploma is (duoGift).
    s += `<g transform="translate(908 262) rotate(3)">${G(blok(-176, -214, 352, 408, C.wit, 3) + blok(-176, -214, 352, 50, C.blauw, 2))}${W(0, -180, 'Mijn DUO', 26, C.wit)}${W(0, -126, `Basisbeurs, ${o.mnd} ${o.mnd === 1 ? 'maand' : 'maanden'}`, 26)}${W(0, -96, 'op kamers, bedragen 2026-2027', 19, '#4d4778')}${T(0, -30, o.bedrag, 56, C.ink)}${W(0, 18, 'Nog geen gift.', 26)}${lijn([[-140, 42], [140, 42]], C.mist, 5)}${W(0, 84, 'Binnen 10 jaar', 26)}${W(0, 116, 'geen diploma?', 26)}${W(0, 152, 'Dan terugbetalen.', 27)}</g>`; return s; };
  S.trein = o => { seed(16); let s = `<rect width="1600" height="520" fill="${C.geel}"/>` + G(blok(60, 60, 430, 210, C.lucht, 3) + P([[60, 220], [200, 170], [340, 210], [490, 180], [490, 270], [60, 270]], C.mint)) + G(blok(1130, 60, 420, 210, C.lucht, 3) + P([[1130, 230], [1300, 180], [1420, 220], [1550, 190], [1550, 270], [1130, 270]], C.mint)) + P([[0, 430], [1600, 430], [1600, 520], [0, 520]], C.blauw);
    for (const x of [120, 330, 1160, 1370]) s += G(blok(x, 300, 150, 160, C.blauw, 3) + blok(x + 10, 284, 130, 40, C.wit, 2));
    s += yara({ x: 680, y: 412, s: .98, g: 'paniek', a: 'voor', trui: C.lucht }) + kop(960, 392, 1, '#f0b48a', C.grijs, C.ink, 0, 'gewoon') + G(P([[890, 192], [1030, 188], [1022, 164], [990, 130], [928, 132], [896, 166]], C.ink) + blok(894, 178, 132, 12, C.kor, 1));
    s += G(blok(800, 300, 110, 150, C.wit, 3) + lijn([[800, 330], [910, 328]], C.kor, 9)) + W(855, 366, 'Reist', 21) + W(855, 392, 'zonder', 21) + W(855, 418, 'recht', 21); return s; };
  S.leeg = o => { seed(17); let s = muur('#6d678f', C.ink, 430, C.grijs) + raam(200, 60, 220, 200, C.ink, rond(350, 110, 26, 26, C.geel, 11)); s += yara({ x: 660, y: 412, s: 1, g: 'paniek', a: 'hoofd', trui: C.lucht });
    s += `<g transform="translate(950 250) rotate(6)">${G(blok(-110, -190, 220, 400, C.ink, 3) + blok(-96, -168, 192, 350, C.wit, 1))}${W(0, -112, 'Saldo', 28)}${T(0, -34, '€ 0,00', 40)}${lijn([[-66, 20], [66, 20]], C.mist, 10)}${lijn([[-66, 50], [40, 50]], C.mist, 10)}${G(P([[0, 104], [-40, 78], [-44, 118], [-8, 116]], C.grijs) + P([[0, 104], [40, 78], [44, 118], [8, 116]], C.grijs) + lijn([[0, 88], [0, 130]], C.ink, 9) + lijn([[-14, 70], [0, 90], [14, 70]], C.ink, 4) + rond(-24, 98, 5, 5, C.wit, 7) + rond(24, 98, 5, 5, C.wit, 7))}</g>`; return s; };
  S.festival = o => { seed(18); let s = `<rect width="1600" height="520" fill="${C.oranje}"/>` + rond(1080, 110, 70, 70, C.geel, 15, .02) + P([[0, 380], [1600, 370], [1600, 520], [0, 520]], '#2f9e74') + G(P([[420, 400], [560, 170], [700, 400]], C.blauw) + P([[530, 400], [560, 250], [590, 400]], C.ink)) + G(P([[180, 420], [300, 230], [420, 420]], C.kor) + P([[275, 420], [300, 300], [325, 420]], C.ink)) + G(P([[1180, 410], [1310, 200], [1440, 410]], C.lila));
    for (let i = 0; i < 12; i++) s += G(P([[60 + i * 130, 26 + (i % 2) * 18], [110 + i * 130, 32 + (i % 2) * 10], [84 + i * 130, 76]], [C.kor, C.geel, C.blauw, C.mint][i % 4]));
    s += yara({ x: 760, y: 424, s: .98, g: 'paniek', a: 'voor', trui: C.kor, streep: C.geel }) + `<g transform="translate(960 300) rotate(7)">${G(blok(-106, -100, 212, 210, C.wit, 3))}${W(0, -58, 'Uw lening', 27)}${W(0, -26, 'staat nog open.', 23)}${T(0, 32, 'Terug-', 34)}${T(0, 68, 'betalen', 34)}</g>`; return s; };
  S.heel = o => { seed(19); let s = `<rect width="1600" height="520" fill="${C.lucht}"/>` + rond(800, 250, 300, 250, C.geel, 17, .02) + P([[0, 420], [300, 380], [520, 420], [1100, 410], [1300, 372], [1600, 410], [1600, 520], [0, 520]], C.mint);
    const k = [C.kor, C.geel, C.blauw, C.wit, C.mint, C.oranje]; for (let i = 0; i < 22; i++) { const x = 30 + i * 72, y = 54 + Math.sin(i / 21 * Math.PI) * 44; s += G(P([[x, y], [x + 54, y + 2], [x + 52, y + 58], [x + 2, y + 56]], k[i % 6])); }
    s += yara({ x: 800, y: 410, s: 1.02, g: 'blij', a: 'juich', trui: o.goud ? C.geel : C.wit, streep: C.kor }); s += `<g transform="translate(1040 330) scale(.98)" class="s">${droom(o.d)}</g>`;
    if (o.lening) s += `<g transform="translate(560 320) rotate(-7)">${G(blok(-104, -70, 208, 140, C.wit, 3))}${W(0, -26, 'Beurs: gift', 26)}${W(0, 12, 'Lening: betaal', 24)}${W(0, 42, 'ik terug', 24)}</g>`;
    return s; };
  S.dinsdag = o => { let s = S.kamer({ lus: 6, wakker: 1, feest: 1, jaren: o.jaren }); return s + `<g transform="translate(985 160) scale(.84)">${datum('6 oktober', 'dinsdag', C.geel, 'nieuwblad')}</g>`; };
  S.maandag = o => { let s = S.kamer({ lus: 6, wakker: 0, jaren: o.jaren }); return s + `<g transform="translate(985 160) scale(.84)">${datum('5 oktober', 'maandag', C.kor, 'oudblad')}</g>`; };


  /* ---------- deel 3: het spoor (kiezen) ---------- */
  // Drie sporen van een diploma naar een droom: 0 meteen, 1 via jaar 1 van het hbo, 2 het doodlopende spoor. PAD: de knikpunten voor het treintje.
  const PAD = [[[560, 300], [650, 118], [930, 118], [1040, 300]], [[560, 300], [660, 300], [930, 300], [1040, 300]], [[560, 300], [650, 468], [800, 468], [860, 468]]];
  const bord1 = (x, y, t, f, br) => { const b = br || Math.max(92, t.length * 17 + 26); return G(blok(x - b / 2, y - 26, b, 50, f, 2)) + W(x, y + 9, t, 26); };
  S.spoor = o => { seed(31); let s = `<rect width="1600" height="520" fill="#bfeedb"/>` + P([[0, 60], [300, 20], [620, 70], [1000, 30], [1600, 76], [1600, 0], [0, 0]], C.lucht) + P([[0, 470], [500, 500], [1100, 480], [1600, 504], [1600, 520], [0, 520]], '#2f9e74');
    for (const [x, y] of [[90, 420], [220, 250], [390, 160], [1330, 210], [1460, 400], [1240, 180]]) s += G(P([[x - 40, y], [x, y - 110], [x + 40, y]], x % 4 ? C.mint : '#2f9e74') + blok(x - 7, y, 14, 22, C.bruin, 1));
    PAD.forEach((p, k) => { const q = k < 2 ? p : p, stil = o.kies != null && o.kies !== k; s += `<g opacity="${stil ? .45 : 1}">` + G(lijn(q, C.bruin, 30)) + lijn(q, C.wit, 5, 'stroke-dasharray="5 15"').replace('stroke-width="5"', 'stroke-width="26"') + lijn(q.map(a => [a[0], a[1] - 9]), C.ink, 5) + lijn(q.map(a => [a[0], a[1] + 9]), C.ink, 5) + '</g>'; });
    s += G(blok(852, 432, 22, 74, C.kor, 2) + blok(846, 440, 34, 16, C.wit, 1) + blok(846, 474, 34, 16, C.wit, 1)); // het stootblok
    s += G(blok(744, 216, 104, 66, C.geel, 2) + P([[734, 216], [796, 180], [858, 216]], C.kor)) + W(796, 246, 'hbo', 24) + W(796, 270, 'jaar 1', 21); // het station onderweg
    if (o.gat) s += `<g>${P([[776, 90], [800, 82], [826, 96], [840, 118], [822, 146], [794, 150], [772, 136], [764, 112]], C.nacht)}${P([[770, 92], [790, 76], [830, 90], [846, 118], [826, 152], [792, 156], [764, 138], [756, 110]], C.wit, 'opacity=".0"')}</g>`;
    s += bord1(544, 176, o.van, C.geel) + G(rond(1090, 300, 84, 80, C.wit, 13, .03)) + `<g transform="translate(1090 292) scale(.66)" class="s">${droom(o.d)}</g>`;
    if (o.naar) s += bord1(1090, 404, o.naar, C.wit);
    s += `<g id="trein"><g transform="translate(560 300)">${G(blok(-62, -22, 124, 40, C.blauw, 2) + rond(-38, 22, 15, 15, C.ink, 10) + rond(0, 22, 15, 15, C.ink, 10) + rond(38, 22, 15, 15, C.ink, 10) + blok(36, -58, 18, 38, C.ink, 1) + blok(50, -6, 18, 14, C.geel, 1))}${o.kop ? kop(-14, -12, .42, ...o.kop) : `<g transform="translate(-14 -8)">${yara({ x: 0, y: 0, s: .42, g: o.g || 'gewoon', a: 'rust' }).replace(/<polyline[^>]*stroke-width="38"[^>]*>/g, '')}</g>`}${G(blok(-62, -8, 104, 28, C.blauw, 2))}</g></g>`;
    return s; };
  /* ---------- deel 3: kijken ---------- */
  const kijkje = { // drie kaartjes, midden op 0,0
    open: () => { seed(90); return G(P([[-90, 60], [-90, -10], [0, -62], [90, -10], [90, 60]], C.kor) + blok(-24, 4, 48, 58, C.ink, 1)) + [-70, -36, 36, 70].map((x, i) => G(lijn([[x, -18], [x, -70]], C.ink, 4) + P([[x, -70], [x + 26, -60], [x, -50]], [C.geel, C.mint, C.lucht, C.geel][i]))).join(''); },
    mee: () => { seed(91); return kop(-40, 66, .6, '#f0b48a', C.oranje, C.blauw, 0, 'gewoon') + `<g transform="translate(44 62)">${yara({ x: 0, y: 0, s: .56, g: 'blij' })}</g>`; },
    proef: () => { seed(92); return G(blok(-62, -72, 104, 134, C.wit, 3) + blok(-46, -54, 60, 11, C.kor, 1) + blok(-46, -32, 74, 8, C.mist, 1) + blok(-46, -16, 74, 8, C.mist, 1) + blok(-46, 0, 50, 8, C.mist, 1) + lijn([[-44, 32], [-34, 42], [-16, 20]], C.mint, 8)) + G(P([[34, 44], [84, -40], [102, -30], [52, 54], [32, 62]], C.geel) + P([[34, 44], [52, 54], [32, 62]], C.ink)); },
  };
  S.vrij = o => { seed(93); let s = muur('#ffd98a', C.oranje, 430, C.wit) + raam(150, 60, 220, 200, C.lucht, rond(300, 110, 28, 28, C.geel, 13)) + yara({ x: 1330, y: 410, s: .98, g: 'twijfel', a: 'kin', trui: C.mint, streep: C.wit });
    return s + G(blok(420, 90, 150, 170, C.wit, 3) + blok(420, 90, 150, 38, C.mint, 2)) + W(495, 118, 'vrije dag', 22) + T(495, 222, '1x', 66); };
  S.opendag = o => { seed(94); let s = muur('#ffd98a', C.kor, 420, C.wit); const k = [C.kor, C.geel, C.blauw, C.wit, C.mint, C.oranje];
    for (let i = 0; i < 22; i++) { const x = 30 + i * 72, y = 30 + Math.sin(i / 21 * Math.PI * 2) * 14; s += G(P([[x, y], [x + 54, y + 2], [x + 28, y + 54]], k[i % 6])); }
    for (const [x, f, d] of [[230, C.blauw, 'S'], [520, C.mint, 'O'], [1080, C.lila, 'I'], [1370, C.lucht, 'T']]) s += G(blok(x - 90, 150, 180, 130, C.wit, 3)) + `<g transform="translate(${x} 212) scale(.62)">${droom(d)}</g>` + G(blok(x - 100, 330, 200, 120, f, 3) + blok(x - 108, 318, 216, 22, C.wit, 2));
    s += kop(400, 440, .7, '#8a5236', C.ink, C.kor, 2, 'blij') + kop(1230, 440, .7, '#f0b48a', C.oranje, C.geel, 0, 'blij');
    return s + yara({ x: 800, y: 402, s: 1, g: o.goed ? 'blij' : 'twijfel', a: 'voor', trui: C.geel, op: G(P([[-46, 40], [46, 40], [56, 150], [-56, 150]], C.wit) + lijn([[-26, 40], [-20, 4], [20, 4], [26, 40]], C.wit, 8)) + W(0, 104, 'gratis pen', 19) }); };
  S.meeloop = o => { seed(95); let s = muur('#9fd3ff', C.nacht, 420, C.wit) + G(blok(470, 40, 520, 220, '#2f9e74', 3) + blok(486, 54, 488, 192, '#26855f', 1)) + lijn([[540, 110], [620, 92], [700, 128], [780, 96]], C.wit, 6) + lijn([[540, 190], [820, 184]], C.wit, 6) + kop(1080, 380, .9, '#f0b48a', C.grijs, C.ink, 0, 'gewoon');
    for (const x of [280, 1330]) s += G(blok(x - 110, 420, 220, 26, C.bruin, 2) + blok(x - 90, 446, 16, 74, C.ink, 1) + blok(x + 74, 446, 16, 74, C.ink, 1));
    s += kop(280, 430, .74, '#8a5236', C.ink, C.geel, 2, 'moe') + kop(1330, 430, .74, '#f0b48a', '#7a4a5e', C.kor, 1, 'slaap') + kop(600, 420, .8, '#f0b48a', C.oranje, C.blauw, 0, 'gewoon') + yara({ x: 800, y: 418, s: .92, g: o.goed ? 'blij' : 'twijfel', a: o.goed ? 'op' : 'kin', trui: C.geel });
    return s + G(blok(480, 440, 460, 90, C.bruin, 2) + blok(480, 440, 460, 20, '#93607a', 2)); };
  S.proef = o => { seed(96); let s = muur('#c9bdfb', '#7a5fd0', 420, C.wit) + G(blok(500, 40, 300, 180, C.wit, 3)) + W(650, 100, 'Opdracht 1', 32) + lijn([[540, 136], [760, 134]], C.mist, 9) + lijn([[540, 164], [700, 163]], C.mist, 9);
    s += kop(420, 440, .72, '#8a5236', C.ink, C.mint, 0, 'gewoon') + kop(1200, 440, .72, '#f0b48a', '#7a4a5e', C.lucht, 1, 'twijfel') + yara({ x: 800, y: 416, s: .96, g: o.goed ? 'blij' : 'twijfel', a: o.goed ? 'juich' : 'kin', trui: C.kor, streep: C.wit });
    return s + G(blok(560, 442, 480, 90, C.bruin, 2) + blok(560, 442, 480, 20, '#93607a', 2)) + G(P([[700, 436], [820, 430], [828, 462], [696, 466]], C.wit) + lijn([[716, 446], [800, 442]], C.ink, 4)); };
  /* ---------- Sami heeft het nu ook ---------- */
  S.sami = o => { const n = o.n || 1, w = o.wakker !== 0, H = o.kop || ['#c07a4c', C.ink, C.kor, 0]; seed(97); let s = muur('#a9c8f5', '#3f6bff', 424, C.wit) + P([[0, 0], [420, 0], [620, 424], [0, 424]], '#b9d4f9') + raam(150, 60, 200, 200, C.oranje, rond(270, 180, 34, 34, C.geel, 13, .02));
    s += G(blok(1240, 90, 200, 340, C.bruin, 3) + [0, 1, 2].map(i => blok(1254, 110 + i * 104, 172, 86, '#93607a', 2) + blok(1270 + i * 30, 130 + i * 104, 60, 66, [C.kor, C.geel, C.mint][i], 2)).join(''));
    s += G(blok(520, 250, 40, 190, C.ink, 3) + blok(548, 350, 430, 84, C.nacht, 3) + P([[556, 270], [680, 262], [690, 352], [556, 356]], C.wit));
    s += '<clipPath id="samiklem"><rect x="380" y="0" width="800" height="404"/></clipPath><g clip-path="url(#samiklem)">' + (w ? kop(676, 330, .92, ...H, o.blij ? 'blij' : ['paniek', 'twijfel', 'moe', 'boos'][(n - 1) % 4]) : `<g transform="rotate(-62 690 330)">${kop(690, 330, .86, ...H, 'slaap')}</g>`) + '</g>';
    s += G(P([[590, 366], [720, 338], [860, 346], [984, 352], [990, 440], [560, 442]], C.mint) + P([[586, 366], [720, 338], [860, 346], [984, 352], [984, 374], [860, 368], [722, 360], [582, 390]], C.wit));
    s += G(blok(1000, 336, 128, 104, C.bruin, 3)) + G(blok(1010, 306, 30, 32, C.ink, 2) + blok(1014, 310, 22, 22, C.geel, 1)); // telefoon als wekker
    s += G(rond(1086, 296, 44, 42, '#e9f4ff', 13, .02) + P([[1046, 296], [1126, 292], [1118, 324], [1100, 336], [1072, 336], [1054, 324]], C.lucht)) + `<g class="vis">${P([[1070, 306], [1092, 296], [1102, 306], [1092, 316]], C.oranje)}${P([[1072, 306], [1060, 298], [1060, 314]], C.oranje)}${rond(1094, 304, 2.6, 2.6, C.ink, 6)}</g>`;
    return s; };
  /* ---------- de grote wekker met vier cijfers ---------- */
  const cijfers = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${G(blok(-190, -76, 380, 152, C.ink, 4))}${[0, 1, 2, 3].map(i => { const px = [-138, -58, 58, 138][i], v = c[i]; return blok(px - 34, -54, 68, 108, v ? C.geel : '#3a3180', 2) + T(px, 32, v || '?', 88, v ? C.ink : '#8a84b3'); }).join('')}${rond(0, -22, 8, 8, C.geel, 8)}${rond(0, 22, 8, 8, C.geel, 8)}</g>`;
  S.wekkers = o => { seed(98); const c = o.cijfers || []; let s = muur(o.stil ? '#ffd98a' : '#5a4fb8', o.stil ? C.oranje : C.ink, 430, C.wit);
    for (let i = 0; i < 9; i++) s += G(P([[800, 210], [800 + Math.cos(i * .7) * 1100, 210 + Math.sin(i * .7) * 700], [800 + Math.cos(i * .7 + .28) * 1100, 210 + Math.sin(i * .7 + .28) * 700]], o.stil ? '#ffe3a3' : '#6b60cc'), '', '');
    s += `<g class="${o.rinkel ? 'rinkel' : ''}"><g class="wk">${G(rond(610, 96, 62, 58, C.kor, 12) + rond(990, 96, 62, 58, C.kor, 12) + lijn([[640, 340], [600, 420]], C.ink, 20) + lijn([[960, 340], [1000, 420]], C.ink, 20))}${G(blok(560, 110, 480, 240, C.kor, 6))}${cijfers(800, 230, 1.12, c)}</g></g>`;
    return s + kat(1120, 432, 1.1, o.stil ? 'zit' : 'mep'); };
  /* ---------- klein ---------- */
  const icoon = (d, vb = '-115 -90 230 180') => svg(`<g class="s">${droom(d)}</g>`, vb, 'ico').replace('slice', 'meet');
  const VORM = [f => P([[0, -86], [92, 74], [-92, 74]], f), f => rond(0, 0, 84, 84, f, 19, .012), f => blok(-76, -76, 152, 152, f, 4)];
  const vorm = (i, f) => { seed(80 + i); return svg(VORM[i](f), '-100 -100 200 200', 'vorm').replace('slice', 'meet'); };
  const tegel = { // plaatjes bij het zoeken
    tip: (L, k) => { seed(68); return G(P([[-72, -60], [72, -66], [78, 28], [6, 32], [-24, 66], [-26, 32], [-70, 32]], L.soort === 2 ? C.lucht : C.mint)) + T(0, 0, k.dag || '?', 50) + W(0, 24, 'app', 18); },
    droom: L => `<g class="s">${droom(L.w)}</g>`,
    dag: (L, k) => { seed(60); return G(blok(-52, -74, 104, 120, C.wit, 2) + blok(-52, -74, 104, 28, C.kor, 2)) + T(0, 26, k.dag || '?', 58); },
    deur: (L, k) => { seed(66); return G(k.deur === 'link' ? blok(-46, -74, 92, 144, C.blauw, 2) + blok(-34, -52, 68, 112, C.ink, 1) + blok(-26, -44, 52, 36, C.lucht, 1) + blok(-26, 2, 52, 11, C.wit, 1) + blok(-26, 20, 52, 11, C.wit, 1) + blok(-26, 40, 30, 12, C.geel, 1) : P([[-62, -20], [0, -74], [62, -20], [62, 70], [-62, 70]], C.kor) + blok(-22, 4, 44, 66, C.ink, 1) + blok(-17, 10, 16, 60, C.mint, 1) + blok(2, 10, 16, 60, C.mint, 1) + rond(0, -34, 13, 13, C.wit, 10)); },
    snel: (L, k) => tegel.deur(L, { deur: 'link' }),
    start: L => `<g class="s">${droom(L.w)}</g>`,
    zomer: () => { seed(67); return P([[-115, 20], [115, 14], [115, 90], [-115, 90]], C.geel) + mails(-6, -6, '14'); },
    mail: () => { seed(61); return mails(-6, 4, '!'); },
    stop: (L, k) => { seed(62); return G(blok(-52, -74, 104, 120, C.wit, 2) + blok(-52, -74, 104, 28, C.geel, 2)) + T(0, 26, k.dag || '?', 58) + G(P([[28, 30], [80, 30], [80, 78], [28, 78]], C.ink) + lijn([[40, 54], [66, 54]], C.wit, 7) + P([[60, 42], [76, 54], [60, 66]], C.wit)); },
    knop: () => { seed(63); return G(blok(-70, -60, 140, 120, C.ink, 3) + rond(-30, -4, 24, 24, C.geel, 11) + rond(32, -4, 24, 24, C.mint, 11)) + lijn([[-30, -4], [-30, -24]], C.ink, 7) + lijn([[32, -4], [46, 10]], C.ink, 7); },
    lok: () => { seed(64); return G(P([[-70, -30], [70, -50], [80, 10], [10, 14], [-14, 48], [-18, 14], [-66, 18]], C.lila)) + W(4, -4, '1 feb?', 30); },
    geld: () => { seed(65); return G(rond(-6, 6, 60, 44, C.kor, 13, .02) + P([[44, -10], [76, -6], [74, 20], [48, 26]], C.kor) + blok(-44, 40, 18, 26, C.kor, 1) + blok(20, 40, 18, 26, C.kor, 1) + blok(-28, -40, 40, 7, C.ink, 1)) + rond(34, -8, 5, 6, C.ink, 7); },
  };
  const tegelSvg = (L, k) => svg(tegel[k.t](L, k), '-115 -90 230 180', 'ico').replace('slice', 'meet');
  const kijkIcoon = k => svg(kijkje[k](), '-115 -90 230 180', 'ico').replace('slice', 'meet');
  const kopIcoon = (huid, haar, trui, soort, g) => svg(kop(0, 0, 1, huid, haar, trui, soort, g), '-90 -240 180 200', 'ico').replace('slice', 'meet');
  const katIcoon = () => { seed(99); return svg(kat(0, 40, 1.5), '-110 -110 220 200', 'ico').replace('slice', 'meet'); };
  const klokje = c => svg(cijfers(0, 0, 1, c), '-196 -82 392 164', 'klokje').replace('slice', 'meet');
  w.Beeld = { C, S, PAD, svg, icoon, vorm, tegelSvg, kijkIcoon, kopIcoon, katIcoon, klokje, streepjes, yara, kop, rond, blok, G, P, W, T, seed, wekker };
})(window);
