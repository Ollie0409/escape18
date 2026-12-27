/* Alle geluid komt uit WebAudio, zonder bestanden. Uit tot de eerste klik. Op het bord staat het aan, op de laptops uit tot iemand het aanzet.
   Het Gerucht klinkt als een spraakbericht dat je door een muur hoort: klinkers zonder woorden. */
(function (g) {
  'use strict';
  const SL = 'zw-geluid';
  let ac = null, uit = null, aan = false, hart = null, ruisBuf = null, sterk = .32;
  function zet(standaard, kracht) { sterk = kracht; aan = standaard; try { const v = localStorage.getItem(SL + (standaard ? '-bord' : '')); if (v) aan = v === 'aan'; } catch (e) { /* opslag dicht */ } }
  function start() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = g.AudioContext || g.webkitAudioContext; if (!C) return;
    try { ac = new C(); uit = ac.createGain(); uit.gain.value = aan ? sterk : 0; const c = ac.createDynamicsCompressor(); uit.connect(c); c.connect(ac.destination);
      ruisBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const a = ruisBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } catch (e) { ac = null; }
  }
  const ok = () => ac && aan;
  function toon(f, t, d, v, soort, f2) { if (!ok()) return; const o = ac.createOscillator(), n = ac.currentTime + t, k = ac.createGain(); o.type = soort || 'sine'; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d);
    k.gain.setValueAtTime(.0001, n); k.gain.exponentialRampToValueAtTime(v, n + .012); k.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(k); k.connect(uit); o.start(n); o.stop(n + d + .03); }
  function ruis(t, d, v, f, q, f2) { if (!ok()) return; const n = ac.currentTime + t, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = ruisBuf; fl.type = 'bandpass'; fl.frequency.setValueAtTime(f, n); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, n + d); fl.Q.value = q || 1;
    k.gain.setValueAtTime(v, n); k.gain.exponentialRampToValueAtTime(.0001, n + d); s.connect(fl); fl.connect(k); k.connect(uit); s.start(n, Math.random()); s.stop(n + d + .02); }
  const KLINK = [[780, 1250], [480, 1900], [320, 2350], [460, 820], [340, 980]];
  function spraak(sec, diep) { // geeft terug hoe lang het duurt
    if (!ok()) return sec; let t = 0; const basis = 190 - (diep || 0) * 90;
    while (t < sec) { const lang = .09 + Math.random() * .09, k = KLINK[Math.floor(Math.random() * 5)], p = basis * (.85 + Math.random() * .4), n = ac.currentTime + t;
      if (Math.random() > .16) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(p, n); o.frequency.exponentialRampToValueAtTime(p * (.85 + Math.random() * .25), n + lang);
        const muur = ac.createBiquadFilter(); muur.type = 'lowpass'; muur.frequency.value = 900;
        k.forEach((f, i) => { const fl = ac.createBiquadFilter(), v = ac.createGain(), s = i ? .3 : .7; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 7; v.gain.setValueAtTime(.0001, n); v.gain.exponentialRampToValueAtTime(s, n + .015); v.gain.setValueAtTime(s, n + lang * .6); v.gain.exponentialRampToValueAtTime(.0001, n + lang); o.connect(fl); fl.connect(v); v.connect(muur); });
        muur.connect(uit); o.start(n); o.stop(n + lang + .02); }
      t += lang; }
    return t; }
  const G = {
    zet, start, aan: () => aan,
    wissel(bord) { aan = !aan; try { localStorage.setItem(SL + (bord ? '-bord' : ''), aan ? 'aan' : 'uit'); } catch (e) { /* de keuze geldt voor deze pagina */ } start(); if (uit) uit.gain.value = aan ? sterk : 0; return aan; },
    spraak,
    binnen() { toon(1175, 0, .07, .2); toon(1568, .07, .2, .2); },
    tik() { toon(520, 0, .045, .13, 'triangle'); },
    kies() { toon(300, 0, .06, .18, 'triangle', 220); ruis(0, .035, .12, 1800, 1); },
    stuur() { ruis(0, .26, .34, 500, 1.6, 2600); toon(392, .02, .14, .12, 'sine', 784); },
    streep() { ruis(0, .3, .34, 2100, 5, 3000); ruis(.05, .22, .2, 900, 3, 1400); },
    minder(k) { ruis(0, .16, .3, 2600, 1, 700); toon(523, .05, .22, .18, 'triangle'); toon(k ? 784 : 659, .16, .32, .2, 'triangle'); },
    meer() { for (let i = 0; i < 5; i++) { ruis(i * .075, .05, .42, 1500 - i * 150, 1); toon(150 - i * 12, i * .075, .08, .3, 'square'); } toon(74, .36, .5, .55, 'sawtooth', 46); },
    niks() { toon(330, 0, .13, .15, 'triangle', 290); },
    gong() { [196, 293, 392].forEach((f, i) => toon(f, 0, 1.9 - i * .3, .22 / (1 + i * .4))); ruis(0, .07, .22, 2200, 1); },
    tel(laatste) { toon(laatste ? 660 : 330, 0, laatste ? .35 : .12, .3, 'square'); },
    hartAan() { if (hart || !ok()) return; const b = () => { toon(62, 0, .17, .75, 'sine', 44); toon(56, .21, .2, .5, 'sine', 40); }; b(); hart = setInterval(b, 950); },
    hartUit() { if (hart) { clearInterval(hart); hart = null; } },
    bam() { toon(82, 0, .7, .95, 'sine', 34); ruis(0, .22, .9, 170, .8, 70); ruis(0, .05, .6, 1400, 1); for (let i = 0; i < 9; i++) ruis(.12 + i * .05, .06, .3 - i * .025, 900 + Math.random() * 1400, 1.4); },
    klik() { ruis(0, .03, .45, 3200, 2); toon(190, 0, .06, .26, 'square', 120); },
    slot() { ruis(0, .05, .7, 2400, 2); toon(140, .02, .3, .55, 'triangle', 70); [392, 523, 659, 784].forEach((f, i) => toon(f, .24 + i * .09, .55, .22, 'triangle')); },
    geld(n) { for (let i = 0; i < n; i++) toon(420 - i * 9, i * .055, .05, .15, 'square'); }
  };
  g.ZW = g.ZW || {}; g.ZW.geluid = G;
})(window);
