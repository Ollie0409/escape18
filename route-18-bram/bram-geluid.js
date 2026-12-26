/* Gemaakt door tools/bram/maak.py; niet met de hand wijzigen. */
/* Stuur Bram: geluid met WebAudio, zacht (veertien laptops in een lokaal) en altijd te dempen (M). Niets voor de eerste klik. Bron: tools/bram/motor/geluid.js. */
globalThis.BRAM = globalThis.BRAM || {};
(function (B) {
  'use strict';
  let ac = null, uit = null, stil = false, hard = .075; const SL = 'e18-bram-stil';
  try { stil = sessionStorage.getItem(SL) === '1'; } catch (e) { /* geen opslag */ }
  const G = B.geluid = {
    get stil() { return stil; },
    volume(v) { hard = v; if (uit) uit.gain.value = stil ? 0 : hard; },
    wek() { if (!ac) { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return; try { ac = new A(); } catch (e) { return; } uit = ac.createGain(); uit.gain.value = stil ? 0 : hard; uit.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); },
    demp(v) { stil = v; try { sessionStorage.setItem(SL, v ? '1' : '0'); } catch (e) { /* geen opslag */ } if (uit) uit.gain.value = v ? 0 : hard; },
    toon(f, t, d, soort, v, naar) { if (!ac || stil) return; const n = ac.currentTime + (t || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = soort || 'square'; o.frequency.setValueAtTime(f, n); if (naar) o.frequency.exponentialRampToValueAtTime(naar, n + d); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v || .3, n + .008); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g); g.connect(uit); o.start(n); o.stop(n + d + .02); },
    ruis(t, d, v, f) { if (!ac || stil) return; const n = ac.currentTime + (t || 0), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length); const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f || 1200; g.gain.value = v || .4; s.connect(q); q.connect(g); g.connect(uit); s.start(n); },
    klik() { G.toon(520, 0, .05, 'triangle', .3); },
    plop() { G.toon(180, 0, .09, 'sine', .7, 520); },
    plak() { G.ruis(0, .06, .6, 900); G.toon(150, .02, .07, 'triangle', .5); },
    bel() { for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) G.toon(i % 2 ? 1010 : 820, k * .55 + i * .05, .05, 'triangle', .3); },
    la() { G.ruis(0, .16, .6, 500); G.toon(140, .13, .07, 'square', .25); },
    goed() { [523, 659, 784].forEach((f, i) => G.toon(f, i * .08, .24, 'triangle', .45)); },
    fout() { G.toon(233, 0, .22, 'triangle', .5); G.toon(175, .2, .45, 'triangle', .5, 150); },
    poef() { G.ruis(0, .3, .5, 380); },
    blad() { for (let i = 0; i < 3; i++) G.ruis(i * .15, .1, .35, 2600); },
    tik() { G.toon(900, 0, .04, 'triangle', .3); },
    roffel(d) { for (let t = 0; t < d; t += .06) G.ruis(t, .05, .12 + .3 * t / d, 260); },
    slot() { G.ruis(0, .07, .6, 3000); [392, 523, 659, 784, 1046].forEach((f, i) => G.toon(f, .08 + i * .09, i > 3 ? .8 : .2, 'square', .22)); [262, 330, 392].forEach(f => G.toon(f, .44, .9, 'triangle', .35)); },
    mega() { G.toon(95, 0, .22, 'sawtooth', .4, 160); G.ruis(0, .2, .4, 900); },
    mompel(letter, hoog) { const k = 'aeiouy'.indexOf(String(letter).toLowerCase()); if (k < 0) return; G.toon((hoog || 125) * (1 + [0, .16, .3, .08, -.08, .2][k]), 0, .05, 'triangle', .22); }
  };
})(globalThis.BRAM);
