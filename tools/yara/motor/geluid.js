/* Geluid met WebAudio. Uit tot de eerste klik; de knop zet het uit. */
(function (w) {
  let ac = null, uit = false, m = null;
  const start = () => { if (!ac) { try { ac = new (w.AudioContext || w.webkitAudioContext)(); m = ac.createGain(); m.gain.value = w.Geluid.vol; m.connect(ac.destination); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); };
  const toon = (f, t0, d, v = .12, type = 'triangle', f2) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(m); o.start(t); o.stop(t + d + .02); };
  const ruis = (t0, d, v, f1, f2, korrel = 0) => { const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); let k = 1; for (let i = 0; i < n; i++) { if (korrel && i % korrel === 0) k = Math.random() < .55 ? 1 : .12; a[i] = (Math.random() * 2 - 1) * k; } const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0; s.buffer = b; q.type = 'bandpass'; q.Q.value = .8; q.frequency.setValueAtTime(f1, t); q.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q); q.connect(g); g.connect(m); s.start(t); };
  const K = {
    wekker: () => { for (let i = 0; i < 3; i++) { toon(988, i * .3, .09, .07, 'square'); toon(988, i * .3 + .13, .09, .07, 'square'); } },
    klap: () => { ruis(0, .07, .5, 500, 200); toon(150, 0, .14, .25, 'sine', 60); },
    deuntje: () => [392, 494, 587, 494].forEach((f, i) => toon(f, .1 + i * .13, .2, .09)), // het maandagdeuntje, elke lus hetzelfde
    blad: () => ruis(0, .2, .4, 2600, 900, 160),
    hart: n => { for (let i = 0; i < 2 + Math.floor(n / 2); i++) { const t = .12 + i * (.62 - n * .06); toon(70, t, .12, .3 + n * .03, 'sine', 45); toon(62, t + .13, .12, .22, 'sine', 40); } },
    tik: () => toon(420, 0, .06, .1, 'square', 300),
    deur: () => { toon(180, 0, .2, .2, 'sine', 70); ruis(.02, .1, .3, 400, 150); },
    scheur: () => { ruis(0, .75, .85, 3200, 500, 260); toon(196, .5, .5, .14, 'sawtooth', 92); toon(147, .62, .6, .12, 'sawtooth', 65); },
    terug: () => { toon(220, 0, .75, .08, 'sawtooth', 1500); for (let i = 0; i < 9; i++) ruis(i * .075, .04, .25, 1500 + i * 250, 2400); },
    goed: () => [523, 659, 784, 1047].forEach((f, i) => toon(f, i * .075, .32, .12)),
    goud: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { toon(f, i * .075, .5, .12); toon(f * 1.005, i * .075, .5, .06, 'sine'); }),
    raak: () => { toon(740, 0, .1, .12); toon(1109, .09, .22, .12); },
    mis: () => { toon(233, 0, .16, .13, 'triangle', 207); toon(196, .14, .24, .13, 'triangle', 165); },
    tril: () => { for (let i = 0; i < 2; i++) toon(92, i * .28, .2, .16, 'square'); },
    dejavu: () => { [880, 831, 784, 740].forEach((f, i) => toon(f, i * .1, .5, .06, 'sine')); },
    trein: () => { for (let i = 0; i < 7; i++) { ruis(i * .19, .05, .22, 700, 300); ruis(i * .19 + .07, .04, .16, 500, 250); } toon(622, .05, .3, .05, 'square', 587); },
    gong: () => { [196, 294, 392, 523].forEach((f, i) => toon(f, i * .03, 1.9, .16, 'sine')); ruis(0, .06, .3, 900, 300); },
    tel: () => toon(660, 0, .12, .16, 'square'),
    knal: () => { ruis(0, .16, .9, 420, 120); toon(98, 0, .4, .4, 'sine', 40); },
    slot: () => { [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => toon(f, i * .11, .9, .12)); [523, 659, 784].forEach(f => toon(f, .85, 1.6, .1)); },
  };
  w.Geluid = { mag: false, vol: .3, // op het bord .7: veertien laptops in één lokaal mogen zacht
    speel(n, a) { if (uit || !this.mag) return; start(); if (ac) try { K[n](a); } catch (e) { /* geen geluid is ook goed */ } }, zet(u) { uit = u; }, get uit() { return uit; } };
})(window);
