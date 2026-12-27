// Loont gokken? Duizenden gespeelde lessen zonder scherm, met de echte rekenkern (src/kern.js) en de echte zaken (inhoud.json).
//   node tools/zeker/sim.mjs          exit 1 als gokken loont, als eerlijk twijfelen niet loont, of als bluffen loont
// Aannames, geen meting: een tweetal weet een antwoord (weet) of gokt. Zeker zeggen hangt af van of ze het weten.
import fs from 'node:fs'; import { createRequire } from 'node:module';
createRequire(import.meta.url)('./src/kern.js'); const K = globalThis.ZW.kern, I = JSON.parse(fs.readFileSync(new URL('./inhoud.json', import.meta.url), 'utf8'));
let zaad = 20261226; const rnd = () => { zaad = (zaad * 1664525 + 1013904223) % 4294967296; return zaad / 4294967296; };
const PAREN = {
  'gokker, altijd zeker': { weet: 0, zekerAlsWeet: 1, zekerAlsGok: 1, zaken: 11, feed: 70 },
  'gokker, altijd twijfel': { weet: 0, zekerAlsWeet: 0, zekerAlsGok: 0, zaken: 11, feed: 70 },
  'langzaam, eerlijk': { weet: .45, zekerAlsWeet: .7, zekerAlsGok: .2, zaken: 8, feed: 1 },
  'midden, eerlijk': { weet: .6, zekerAlsWeet: .8, zekerAlsGok: .25, zaken: 10, feed: 4 },
  'midden, schat zich goed in': { weet: .6, zekerAlsWeet: 1, zekerAlsGok: 0, zaken: 10, feed: 4 },
  'midden, bluft altijd': { weet: .6, zekerAlsWeet: 1, zekerAlsGok: 1, zaken: 10, feed: 4 },
  'midden, durft nooit': { weet: .6, zekerAlsWeet: 0, zekerAlsGok: 0, zaken: 10, feed: 4 },
  'sterk, eerlijk': { weet: .85, zekerAlsWeet: .95, zekerAlsGok: .3, zaken: 11, feed: 13 }
};
const FEED = I.feed.filter(x => x.r < 4);
const keuze = (P, n) => { const weet = rnd() < P.weet; return { goed: weet || rnd() < 1 / n, zeker: rnd() < (weet ? P.zekerAlsWeet : P.zekerAlsGok) }; };
function les(P, set) { let n = K.START; const plus = d => { n = K.klem(n + d); }, tel = { goed: 0, alle: 0 };
  const zaak = (w, kans, kans2) => { const a = keuze(P, 1 / kans); tel.alle++; if (a.goed) tel.goed++; plus(K.eerste(a.goed, a.zeker, w)); if (!a.goed) plus(K.tweede(rnd() < Math.max(kans2, P.twee || 0, P.weet ? P.weet + .15 : 0), a.zeker, w)); };
  let nog = P.zaken; for (const r of ['r1', 'r2', 'r3']) for (const c of I.sets[set][r]) { if (nog-- <= 0) break;
    if (c.soort === 'stuur') c.kaarten.forEach(k => zaak(c.w, P.kant && P.kant !== 'willekeurig' ? +(k.ja === (P.kant === 'altijd door')) : .5, .5)); else if (c.soort === 'punt') c.kaarten.forEach(() => zaak(c.w, .25, .25)); else if (c.soort === 'fix') zaak(c.w, 1 / 27, 1 / 3); else if (c.soort === 'vier') zaak(c.w, 1 / 81, 1 / 3); else if (c.soort === 'bron') zaak(c.w, .25, 1 / 3);
    else if (c.soort === 'mail') { let over = c.regels.length, vind = c.n; while (vind) { const goed = rnd() < P.weet + (1 - P.weet) * vind / over; plus(goed ? -c.w : c.w); over--; if (goed) vind--; if (over <= vind) { plus(-c.w * vind); break; } } } else zaak(c.w, 1 / c.opties.length, 1 / 3); }
  for (let i = 0; i < P.feed; i++) { const a = keuze(P, 2), k = FEED[Math.floor(rnd() * FEED.length)]; if (P.kant && P.kant !== 'willekeurig') a.goed = k.ja === (P.kant === 'altijd door'); if (P.feedZeker != null) a.zeker = !!P.feedZeker; plus(K.feed(a.goed, a.zeker)); }
  return { n, goed: tel.goed / tel.alle }; }
const uit = {}; console.log('telefoons na ronde 3 (begin 100, lager is beter), voor de echte dagen en het slot\n');
const meet = P => { const N = 20000, l = Array.from({ length: N }, (_, i) => les(P, i % 2 ? 'B' : 'A')), s = l.map(x => x.n).sort((a, b) => a - b); return { gem: s.reduce((a, b) => a + b, 0) / N, q1: s[N / 4], q3: s[N * 3 / 4], goed: l.reduce((a, x) => a + x.goed, 0) / N }; };
for (const [naam, P] of Object.entries(PAREN)) { const m = meet(P); uit[naam] = m.gem; console.log(naam.padEnd(27), 'gemiddeld', String(Math.round(m.gem)).padStart(3), '  helft tussen', String(m.q1).padStart(3), 'en', String(m.q3).padStart(3), '  meteen goed', Math.round(m.goed * 100) + '%'); }
// Wie niets leest: elke mengvorm van zeker of twijfel bij de zaken en in de feed, steeds dezelfde kant of willekeurig, met een tweede kans op de gok of na het lezen van alleen de uitleg, en met geen, weinig of heel veel feed.
const mix = []; for (const z of [0, 1]) for (const fz of [0, 1]) for (const kant of ['willekeurig', 'altijd stop', 'altijd door']) for (const twee of [0, .7]) for (const feed of [0, 14, 70]) mix.push([`zaken ${z ? 'zeker' : 'twijfel'}, feed ${fz ? 'zeker' : 'twijfel'}, ${kant}, ${twee ? 'leest wel de uitleg' : 'leest niets'}, ${feed} feed`, meet({ weet: 0, zekerAlsWeet: z, zekerAlsGok: z, feedZeker: fz, kant, twee, zaken: 11, feed }).gem]);
mix.sort((a, b) => a[1] - b[1]); console.log(`\n${mix.length} mengvormen zonder lezen. De beste vijf:`); mix.slice(0, 5).forEach(m => console.log('  ' + String(Math.round(m[1])).padStart(3), m[0])); const besteMix = mix[0][1];
const eis = [['gokken met zeker maakt het gerucht groter, niet kleiner', uit['gokker, altijd zeker'] > 100], ['altijd twijfel met veel feed maakt het gerucht niet klein', uit['gokker, altijd twijfel'] > uit['midden, eerlijk'] + 30],
  ['het eerlijke midden wint ruim van elke mengvorm die niet leest', uit['midden, eerlijk'] < besteMix - 15], ['wie iets weet maar nooit durft, verliest ruim van het eerlijke midden', uit['midden, eerlijk'] < uit['midden, durft nooit'] - 15],
  ['jezelf goed inschatten wint van bluffen', uit['midden, bluft altijd'] > uit['midden, schat zich goed in'] + 5], ['meer weten is steeds beter', uit['sterk, eerlijk'] < uit['midden, eerlijk'] && uit['midden, eerlijk'] < uit['langzaam, eerlijk']],
  ['ook een langzaam paar ziet het kleiner worden', uit['langzaam, eerlijk'] < 90], ['een sterk paar is niet al voor ronde 4 klaar', uit['sterk, eerlijk'] > 6]];
let mis = 0; console.log(''); for (const [t, g] of eis) { console.log(g ? 'goed ' : 'FOUT ', t); if (!g) mis++; } process.exit(mis ? 1 : 0);
