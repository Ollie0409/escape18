/* Het Gerucht: geen poppetje maar een hoop doorgestuurde screenshots, berichten en spraakberichten die samen iets worden.
   Elke telefoon waar het op staat, voegt iets toe. Vanaf een klas groot kijken er twee profielfoto's terug en beweegt er een spraakbericht als een mond.
   Eigen tekening op een canvas; de berichten in de hoop hebben geen tekst (streepjes), dus er valt niets te lezen. */
(function (g) {
  'use strict';
  const KALM = !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const K = { papier: '#F3EFE6', oud: '#E6DCC3', grijs: '#AEBBC9', nacht: '#33424F', nacht2: '#24303C', geel: '#FFD84A', rood: '#FF5238', inkt: '#14212B' };
  const BW = 240, BH = 150;
  let sprites = null;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function blad(teken) { const e = document.createElement('canvas'); e.width = BW + 24; e.height = BH + 24; const c = e.getContext('2d'); c.translate(12, 9); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 9; c.shadowOffsetY = 4; teken(c, () => { c.shadowColor = 'transparent'; }); return e; }
  const balk = (c, k, x, y, w, h) => { c.fillStyle = k; rr(c, x, y, w, h || 9, 4.5); c.fill(); };
  function hoofd(c, x, y, r, k, k2) { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = k2; c.beginPath(); c.arc(x, y - r * .12, r * .4, 0, 7); c.arc(x, y + r * 1.05, r * .72, 0, 7); c.fill(); c.restore(); }
  function golf(c, x, y, w, k, zaad) { c.fillStyle = k; for (let i = 0; i < 15; i++) { const h = 6 + Math.abs(Math.sin(i * 1.7 + zaad) * 20 + Math.sin(i * .6 + zaad) * 9); rr(c, x + i * w / 15, y - h / 2, w / 15 * .5, h, 2); c.fill(); } }
  function pijl(c, x, y, k) { c.strokeStyle = k; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y + 8); c.quadraticCurveTo(x + 2, y - 4, x + 20, y - 4); c.moveTo(x + 13, y - 11); c.lineTo(x + 21, y - 4); c.lineTo(x + 13, y + 3); c.stroke(); }
  function maakSprites() {
    const lijst = [];
    const bericht = (bg, ink, naam, n, stuur, rond) => lijst.push(blad((c, plat) => { c.fillStyle = bg; rr(c, 0, 0, BW, BH, rond || 22); c.fill(); plat(); balk(c, naam, 20, 20, 70, 11); if (stuur) { pijl(c, 108, 26, ink); balk(c, ink, 138, 21, 56, 8); } for (let i = 0; i < n; i++) balk(c, ink, 20, 50 + i * 24, i === n - 1 ? 96 : 200 - i * 18, 11); }));
    bericht(K.papier, '#7C8894', '#B8260F', 3, false); bericht(K.nacht, '#A9B7C5', '#5FD3C4', 3, true); bericht('#DCE4EC', '#7C8894', '#3D5BD9', 2, true); bericht(K.oud, '#96875F', '#7A3E12', 3, false);
    const scherm = (boven, bg, a, b, rood) => lijst.push(blad((c, plat) => { c.fillStyle = bg; rr(c, 0, 0, BW, BH, 9); c.fill(); plat(); c.save(); rr(c, 0, 0, BW, BH, 9); c.clip(); c.fillStyle = boven; c.fillRect(0, 0, BW, 34); c.restore(); hoofd(c, 24, 17, 11, '#C9D2DC', '#7C8894'); balk(c, '#C9D2DC', 44, 12, 74, 9);
      c.fillStyle = a; rr(c, 14, 46, 146, 40, 12); c.fill(); balk(c, 'rgba(20,33,43,.45)', 26, 57, 110, 7); balk(c, 'rgba(20,33,43,.45)', 26, 71, 70, 7); c.fillStyle = b; rr(c, 92, 96, 134, 38, 12); c.fill(); balk(c, 'rgba(20,33,43,.45)', 104, 107, 100, 7); balk(c, 'rgba(20,33,43,.45)', 104, 120, 58, 7);
      if (rood) { c.strokeStyle = K.rood; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.ellipse(88, 66, 88, 29, -.06, .4, 6.9); c.stroke(); } }));
    scherm('#24303C', '#DFE6EC', '#FFFFFF', '#CFE3FF', true); scherm('#3B4A5C', '#1B2631', '#8FA0B1', K.geel, false); scherm('#5A3B30', '#F1E6D6', '#FFFFFF', '#FFE1B8', false); scherm('#1D3B44', '#D6E5E3', '#FFFFFF', '#BFE8D8', true);
    lijst.push(blad((c, plat) => { c.fillStyle = K.nacht; rr(c, 0, 24, BW, 100, 24); c.fill(); plat(); hoofd(c, 40, 74, 24, '#AEBBC9', '#5C6B7A'); golf(c, 78, 70, 146, '#DCE4EC', 1); balk(c, '#7C8894', 80, 102, 40, 7); }));
    lijst.push(blad((c, plat) => { c.fillStyle = K.geel; rr(c, 0, 26, BW, 96, 24); c.fill(); plat(); balk(c, 'rgba(20,33,43,.6)', 20, 50, 190, 11); balk(c, 'rgba(20,33,43,.6)', 20, 76, 120, 11); }));
    return lijst;
  }

  function Hoop(host, opt) {
    opt = opt || {}; sprites = sprites || maakSprites();
    const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'hoop'; host.appendChild(cv);
    let W = 1, H = 1, dpr = 1, s = 40, doel = 0, t = 0, praat = 0, onrust = 0, strak = false, kx = .3, ky = 0, doelx = .3, doely = 0, leeft = true, vuil = 9, open = .1;
    const kaarten = [], los = [], max = opt.max || 62;
    const aantal = n => n <= 0 ? 0 : Math.max(1, Math.min(max, Math.round(1 + n * .31)));
    function maat() { const b = host.getBoundingClientRect ? host : null, w = b.clientWidth || 300, h = b.clientHeight || 300; dpr = Math.min(1.6, g.devicePixelRatio || 1) * (opt.fijn || 1); if (w === W && h === H) return; W = w; H = h; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; s = Math.min(H * .165, W * .182) * (opt.schaal || 1); vuil = 9; }
    const grond = () => H - (opt.onder == null ? 14 : opt.onder);
    const straal = k => s * .4 * Math.sqrt(k + .6);
    function thuis(i, k) { // zonnebloemspiraal, platgedrukt op de vloer, met een bult
      const r = s * .4 * Math.sqrt(i + .25), a = i * 2.39996 + 1.1, R = straal(k), bult = 1 + .13 * Math.sin(2 * a + .8) + .08 * Math.sin(5 * a);
      let x = Math.cos(a) * r * 1.08 * bult, y = Math.sin(a) * r * .98 * bult - R * .82; const laag = -s * .22; if (y > laag) { y = laag - (i % 3) * s * .05; x *= 1.12; } return [x, y]; }
    const nieuw = (i, bron, wacht) => ({ i, sp: (i * 7 + 3) % sprites.length, hoek: (((i * 37) % 29) / 29 - .5) * .62, x: bron ? bron[0] : 0, y: bron ? bron[1] : -H * .3, vx: 0, vy: 0, dr: 0, wacht: wacht || 0, komt: bron ? 0 : 1, fase: i * 1.3 });
    function zet(n, o) { // o: {direct, bron: [x, y] in pixels van de host, linksboven is 0,0}
      o = o || {}; maat(); const k = aantal(n), bron = o.bron ? [o.bron[0] - W / 2, o.bron[1] - grond()] : [-W * .75, -H * .5]; doel = n; vuil = 40;
      while (kaarten.length < k) { const i = kaarten.length, kk = nieuw(i, bron, (i - kaarten.length + (k - i) * 0 + Math.random() * .5)); if (o.direct || KALM) { const h = thuis(i, k); kk.x = h[0]; kk.y = h[1]; kk.wacht = 0; } kaarten.push(kk); }
      while (kaarten.length > k) { const kk = kaarten.pop(); if (!o.direct && !KALM) { kk.vx = (kk.x || .1) * 2 + (Math.random() - .5) * s * 4; kk.vy = -s * (2 + Math.random() * 4); kk.dr = (Math.random() - .5) * 7; kk.streep = o.streep !== false; los.push(kk); } }
      if (!o.direct) onrust = Math.max(onrust, .5); if (KALM || o.direct) kaarten.forEach(kk => { const h = thuis(kk.i, kaarten.length); kk.x = h[0]; kk.y = h[1]; kk.vx = kk.vy = 0; kk.wacht = 0; }); straks(); }
    function klap(n) { maat(); while (kaarten.length > aantal(n)) { const kk = kaarten.pop(); if (!KALM) { kk.vx = (kk.x || .1) * 5 + (Math.random() - .5) * s * 9; kk.vy = -s * (5 + Math.random() * 11); kk.dr = (Math.random() - .5) * 13; kk.streep = kk.i % 3 === 0; los.push(kk); } } doel = n; onrust = 1.4; vuil = 90; if (KALM) zet(n, { direct: true }); }
    function streep(w, h) { c.strokeStyle = K.rood; c.lineWidth = Math.max(3, s * .07); c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * .42, h * .12); c.quadraticCurveTo(0, -h * .16, w * .44, -h * .06); c.stroke(); }
    function plaat(kk, dx, dy, schaal) { const w = s * 1.08 * (schaal || 1), h = w * BH / BW; c.save(); c.translate(kk.x + dx, kk.y + dy); c.rotate(kk.hoek + (kk.r || 0)); c.drawImage(sprites[kk.sp], -w / 2 - w * .05, -h / 2 - w * .0375, w * (BW + 24) / BW, h * (BH + 24) / BH); if (kk.streep) streep(w, h); c.restore(); }
    function gezicht(k) { // twee profielfoto's en een spraakbericht: pas te zien als er genoeg op elkaar ligt
      const f = Math.max(0, Math.min(1, (k - 7) / 2.5)), R = straal(k), y0 = -R * .86; if (f <= 0) return; const u = s * (.5 + .5 * Math.min(1, k / 40)), tril = strak ? Math.sin(t * 40) * u * .012 : 0;
      c.save(); c.globalAlpha = f; const mw = u * 2.5, mh = u * (.62 + open * .75), my = y0 + u * .62; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 12 * dpr; c.fillStyle = K.inkt; rr(c, -mw / 2 + tril, my - mh / 2, mw, mh, Math.min(mh / 2, u * .34)); c.fill(); c.shadowBlur = 0;
      c.fillStyle = K.papier; const px = -mw / 2 + u * .26 + tril; c.beginPath(); c.moveTo(px, my - u * .13); c.lineTo(px + u * .22, my); c.lineTo(px, my + u * .13); c.closePath(); c.fill();
      const n = 19, w0 = mw - u * .82; for (let i = 0; i < n; i++) { const mid = 1 - Math.pow((i + .5) / n * 2 - 1, 2) * .55, ruw = Math.abs(Math.sin(i * 2.1 + t * (praat > 0 ? 17 : 1.2)) + Math.sin(i * 1.3 - t * (praat > 0 ? 11 : .8))) / 2, h = Math.max(u * .07, mh * .84 * mid * (praat > 0 ? .25 + .75 * ruw : .12 + .14 * ruw)); c.fillStyle = praat > 0 && i / n < (t * 1.4 % 1) ? K.rood : K.papier; rr(c, -mw / 2 + u * .58 + i * w0 / n + tril, my - h / 2, w0 / n * .52, h, w0 / n * .26); c.fill(); }
      [[-.72, -.5, .47], [.66, -.62, .53]].forEach((o, j) => { const x = o[0] * u + tril, y = y0 + o[1] * u, r = o[2] * u; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 10 * dpr; c.fillStyle = j ? '#C9D2DC' : '#DCE4EC'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.shadowBlur = 0; c.save(); c.beginPath(); c.arc(x, y, r * .97, 0, 7); c.clip(); const ox = kx * r * .34, oy = ky * r * .26 + (strak ? -r * .05 : 0); c.fillStyle = K.inkt; c.beginPath(); c.arc(x + ox, y + oy - r * .1, r * (strak ? .3 : .37), 0, 7); c.fill(); c.beginPath(); c.arc(x + ox * .6, y + r * 1.12 + oy * .5, r * .74, 0, 7); c.fill(); c.restore(); });
      c.restore(); }
    let vorige = 0, tel = 0, gepland = 0;
    const straks = () => { if (KALM && leeft && !gepland) { gepland = 1; setTimeout(() => { gepland = 0; if (leeft) teken(0); }, 30); } };
    function lus(ms) { if (!leeft || KALM) return; g.requestAnimationFrame(lus); if (document.hidden) return; const dt = Math.min(.05, (ms - vorige) / 1000 || .016); vorige = ms; t += dt; if (praat > 0) praat -= dt; if (onrust > 0) onrust -= dt; tel++;
      if (vuil <= 0 && praat <= 0 && !strak && tel % 3) return; teken(dt * (vuil <= 0 && praat <= 0 && !strak ? 3 : 1)); }
    function teken(dt) { maat(); vuil--; kx += (doelx - kx) * Math.min(1, dt * 5 + (KALM ? 1 : 0)); ky += (doely - ky) * Math.min(1, dt * 5 + (KALM ? 1 : 0)); open += ((praat > 0 ? .35 + .5 * Math.abs(Math.sin(t * 9)) : strak ? .02 : .14) - open) * Math.min(1, dt * 14 + (KALM ? 1 : 0));
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(dpr, 0, 0, dpr, dpr * W / 2, dpr * grond()); const k = kaarten.length, R = straal(k), adem = KALM ? 0 : Math.sin(t * 1.35);
      if (k) { c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(0, s * .06, R * 1.02 + s * .35, s * .15, 0, 0, 7); c.fill(); } const klem = Math.min(1, (W / 2 - s * .6) / Math.max(1, R * 1.1));
      for (let i = k - 1; i >= 0; i--) { const kk = kaarten[i]; if (kk.wacht > 0) { kk.wacht -= dt * 1.6; vuil = Math.max(vuil, 30); continue; } const h = thuis(kk.i, k); h[0] *= klem; const ax = (h[0] - kk.x) * 62 - kk.vx * 10.5, ay = (h[1] - kk.y) * 62 - kk.vy * 10.5; if (dt) { kk.vx += ax * dt; kk.vy += ay * dt; kk.x += kk.vx * dt; kk.y += kk.vy * dt; if (Math.abs(ax) + Math.abs(ay) > 60) vuil = Math.max(vuil, 12); }
        const zw = KALM ? 0 : Math.sin(t * 1.1 + kk.fase) * s * .02 + (onrust > 0 ? Math.sin(t * 31 + kk.fase * 3) * s * .05 * onrust : 0), hoogte = -kk.y / Math.max(1, R * 1.7); plaat(kk, zw + kx * hoogte * s * .28, adem * hoogte * s * .07 + zw * .5, i < 3 ? .98 : 1); }
      gezicht(k);
      for (let i = los.length - 1; i >= 0; i--) { const kk = los[i]; kk.vy += s * 34 * dt; kk.x += kk.vx * dt; kk.y += kk.vy * dt; kk.r = (kk.r || 0) + kk.dr * dt; plaat(kk, 0, 0); if (kk.y > s * 3) los.splice(i, 1); vuil = Math.max(vuil, 6); } }
    maat(); if (g.ResizeObserver) new g.ResizeObserver(() => { vuil = 20; straks(); }).observe(host); KALM ? straks() : g.requestAnimationFrame(lus);
    return { zet, klap, maat: () => doel, praat(sec) { praat = sec; vuil = Math.max(vuil, 5); }, strak(a) { strak = !!a; vuil = 20; straks(); }, schok() { onrust = .7; vuil = 40; }, kijk(x, y) { doelx = Math.max(-1, Math.min(1, x)); doely = Math.max(-1, Math.min(1, y)); if (!KALM) vuil = Math.max(vuil, 4); }, kijkNaar(px, py) { const b = cv.getBoundingClientRect(), dx = px - b.left - b.width / 2, dy = py - b.top - b.height * .5, l = Math.hypot(dx, dy) || 1, q = Math.min(1, l / 260); this.kijk(dx / l * q, dy / l * q); }, stop() { leeft = false; cv.remove(); }, teken: () => teken(.016) };
  }
  g.ZW = g.ZW || {}; g.ZW.Hoop = Hoop; g.ZW.KALM = KALM;
})(window);
