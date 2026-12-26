// Loont gokken? Duizenden gespeelde lessen zonder scherm, met de echte rekenkern (src/kern.js) en de echte zaken (inhoud.json).
//   node tools/zeker/sim.mjs          exit 1 als gokken loont, als eerlijk twijfelen niet loont, of als bluffen loont
// Aannames, geen meting: een tweetal weet een antwoord (weet) of gokt. Zeker zeggen hangt af van of ze het weten.
import fs from 'node:fs'; import { createRequire } from 'node:module';
createRequire(import.meta.url)('./src/kern.js'); const K = globalThis.ZW.kern, I = JSON.parse(fs.readFileSync(new URL('./inhoud.json', import.meta.url), 'utf8'));
let zaad = 20261226; const rnd = () => { zaad = (zaad * 1664525 + 1013904223) % 4294967296; return zaad / 4294967296; };
const PAREN = {
  'gokker, altijd zeker': { weet: 0, zekerAlsWeet: 1, zekerAlsGok: 1, zaken: 11, feed: 14 },
  'gokker, altijd twijfel': { weet: 0, zekerAlsWeet: 0, zekerAlsGok: 0, zaken: 11, feed: 14 },
  'langzaam, eerlijk': { weet: .45, zekerAlsWeet: .7, zekerAlsGok: .2, zaken: 8, feed: 1 },
  'midden, eerlijk': { weet: .6, zekerAlsWeet: .8, zekerAlsGok: .25, zaken: 10, feed: 4 },
  'midden, schat zich goed in': { weet: .6, zekerAlsWeet: 1, zekerAlsGok: 0, zaken: 10, feed: 4 },
  'midden, bluft altijd': { weet: .6, zekerAlsWeet: 1, zekerAlsGok: 1, zaken: 10, feed: 4 },
  'midden, durft nooit': { weet: .6, zekerAlsWeet: 0, zekerAlsGok: 0, zaken: 10, feed: 4 },
  'sterk, eerlijk': { weet: .85, zekerAlsWeet: .95, zekerAlsGok: .3, zaken: 11, feed: 13 }
};
const keuze = (P, n) => { const weet = rnd() < P.weet; return { goed: weet || rnd() < 1 / n, zeker: rnd() < (weet ? P.zekerAlsWeet : P.zekerAlsGok) }; };
function les(P, set) { let n = K.START; const plus = d => { n = K.klem(n + d); }, tel = { goed: 0, alle: 0 };
  const zaak = (w, kans, kans2) => { const a = keuze(P, 1 / kans); tel.alle++; if (a.goed) tel.goed++; plus(K.eerste(a.goed, a.zeker, w)); if (!a.goed) plus(K.tweede(rnd() < Math.max(kans2, P.weet + .15), a.zeker, w)); };
  let nog = P.zaken; for (const r of ['r1', 'r2', 'r3']) for (const c of I.sets[set][r]) { if (nog-- <= 0) break;
    if (c.soort === 'stuur') c.kaarten.forEach(() => zaak(c.w, .5, .5)); else if (c.soort === 'punt') c.kaarten.forEach(() => zaak(c.w, .25, .25)); else if (c.soort === 'fix') zaak(c.w, 1 / 27, 1 / 3); else if (c.soort === 'vier') zaak(c.w, 1 / 81, 1 / 3); else if (c.soort === 'bron') zaak(c.w, .25, 1 / 3);
    else if (c.soort === 'mail') { let over = c.regels.length, vind = c.n; while (vind) { const goed = rnd() < P.weet + (1 - P.weet) * vind / over; plus(goed ? -c.w : c.w); over--; if (goed) vind--; if (over <= vind) { plus(-c.w * vind); break; } } } else zaak(c.w, 1 / c.opties.length, 1 / 3); }
  for (let i = 0; i < P.feed; i++) { const a = keuze(P, 2); plus(K.feed(a.goed, a.zeker)); }
  return { n, goed: tel.goed / tel.alle }; }
const uit = {}; console.log('telefoons na ronde 3 (begin 100, lager is beter), voor de echte dagen en het slot\n');
for (const [naam, P] of Object.entries(PAREN)) { const N = 20000, l = Array.from({ length: N }, (_, i) => les(P, i % 2 ? 'B' : 'A')), s = l.map(x => x.n).sort((a, b) => a - b), gem = s.reduce((a, b) => a + b, 0) / N; uit[naam] = gem;
  console.log(naam.padEnd(27), 'gemiddeld', String(Math.round(gem)).padStart(3), '  helft tussen', String(s[N / 4]).padStart(3), 'en', String(s[N * 3 / 4]).padStart(3), '  meteen goed', Math.round(l.reduce((a, x) => a + x.goed, 0) / N * 100) + '%'); }
const eis = [['gokken met zeker is duidelijk slechter dan het midden', uit['gokker, altijd zeker'] > uit['midden, eerlijk'] + 40], ['gokken met zeker maakt het gerucht groter, niet kleiner', uit['gokker, altijd zeker'] > 95],
  ['wie niets weet, is beter af met twijfel', uit['gokker, altijd twijfel'] < uit['gokker, altijd zeker']], ['wie iets weet, is beter af als hij dat durft te zeggen', uit['midden, eerlijk'] < uit['midden, durft nooit'] - 5],
  ['jezelf goed inschatten wint van bluffen', uit['midden, bluft altijd'] > uit['midden, schat zich goed in'] + 2], ['meer weten is steeds beter', uit['sterk, eerlijk'] < uit['midden, eerlijk'] && uit['midden, eerlijk'] < uit['langzaam, eerlijk']], ['ook een langzaam paar ziet het kleiner worden', uit['langzaam, eerlijk'] < 90], ['een sterk paar is niet al voor ronde 4 klaar', uit['sterk, eerlijk'] > 6]];
let mis = 0; console.log(''); for (const [t, g] of eis) { console.log(g ? 'goed ' : 'FOUT ', t); if (!g) mis++; } process.exit(mis ? 1 : 0);
