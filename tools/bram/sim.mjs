/* Speelt de hele les met dezelfde regels als het scherm. node tools/bram/sim.mjs [aantal]
   Vier soorten tweetallen. De aannames (kans op het goede laatje, onthouden na uitleg) zijn van de maker, niet uit een klas. */
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
import './motor/regels.js';
const HIER = path.dirname(fileURLToPath(import.meta.url)), B = globalThis.BRAM.laad(JSON.parse(execFileSync('python3', [path.join(HIER, 'maak.py'), '--data'], { maxBuffer: 1 << 25 }))), N = +process.argv[2] || 5000;
/* weet: kans dat ze een regel vooraf kennen. lees: kans op het goede laatje. zoek: kans op 'zoek op' als ze het niet weten. leer: kans dat ze een regel onthouden na uitleg.
   zeker: [kans op Zeker als ze het weten, kans op Zeker als ze gokken]. mail: kans per tik op een echt teken van nep. */
export const SOORTEN = {
  'gokt alles':          { weet: 0,  lees: null, zoek: .25, leer: .1,  zeker: [.5, .5], mail: null },
  'leest, maar gokt':    { weet: 0,  lees: .85, zoek: 0,   leer: .25, zeker: [.5, .5], mail: null },
  'gokt, leert daarna':  { weet: 0,  lees: .85, zoek: .1,  leer: .75, zeker: [.7, .2], mail: .7 },
  'midden (weet 50%)':   { weet: .5, lees: .85, zoek: .3,  leer: .75, zeker: [.7, .25], mail: .8 },
  'goed (weet 80%)':     { weet: .8, lees: .95, zoek: .6,  leer: .9,  zeker: [.9, .1], mail: .93 }
};
export function speel(s, seed) {
  const r = B.rng(seed * 9973 + 17), st = B.nieuw(seed, seed & 1 ? 'A' : 'B'), kent = {}; for (const l of B.alle) kent[l] = r() < s.weet; let eerst = 0, raak = 0;
  const vul = l => B.train(st, l, kent[l] ? 0 : s.lees === null ? [0, 1, 2, B.ZOEK][Math.floor(r() * 4)] : r() < s.zoek ? B.ZOEK : Math.floor(r() * 3));
  const zeker = ls => { st.zeker = st.zeker.concat(ls.filter(l => st.hoofd[l] !== B.ZOEK && r() < s.zeker[kent[l] ? 0 : 1])); };
  const bel = (ronde, tel) => { st.rij = B.maakRij(st, ronde); const open = B.laatjesBij(st, ronde); for (const id of st.rij) { const b = B.bellers[id]; let poging = 0; for (;;) {
    const l = s.lees !== null && r() < s.lees ? b.l : open[Math.floor(r() * open.length)], u = B.oordeel(st, b, l, poging); B.boek(st, b, l, u); if (u.soort === 'zacht') continue; if (u.soort === 'onzin') { poging++; continue; }
    if (tel) { eerst++; if (u.soort === 'goed' && !poging) raak++; } if (u.soort !== 'goed' && r() < s.leer) kent[b.l] = true; break; } } };
  const herstel = ls => B.kapot(st, ls).slice(0, 4).forEach(l => { vul(l); if (!B.isGoed(st, l) && r() < s.leer) kent[l] = true; });
  const T = B.thema, ronde = (ls, naam) => { ls.forEach(vul); zeker(ls); bel(naam, true); B.sluit(st, naam); herstel(ls); };
  ronde(T('z1-kiezen'), 'k_bel'); ronde(T('z3-aanmelden'), 'a_bel'); bel('a_nog'); B.sluit(st, 'a_nog');
  let nep = 3, echt = 2, mis = 0; while (nep && mis < 2) { const p = s.mail === null ? nep / (nep + echt) : s.mail; if (r() < p || !echt) nep--; else { echt--; mis++; } }
  st.ronde += nep ? B.punt.mailFout : mis ? B.punt.mailMis : B.punt.mail; if (!nep && s.mail !== null && r() < s.leer) kent.mail = true;
  ronde(T('z2-beginnen'), 's_bel'); ronde(T('z4-kijken'), 'b_bel'); herstel(B.alle); bel('b_nog'); B.sluit(st, 'b_nog');
  return { p: st.punten, eerst: raak / eerst, tevreden: st.tevreden / st.gebeld, goed: B.alle.filter(l => B.isGoed(st, l)).length, fin: B.finaleStand(st), st };
}
export const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))], gem = a => a.reduce((x, y) => x + y, 0) / a.length;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const uit = {}; console.log(`${N} tweetallen per soort\n\n${'soort'.padEnd(22)} gem   p10  p50  p90  eerste keer goed  tevreden  laatjes goed (15)  finale (G meteen, V vaak fout, A anders, N nog niet)`);
  for (const [n, s] of Object.entries(SOORTEN)) { const u = Array.from({ length: N }, (_, i) => speel(s, i + 1)), p = u.map(x => x.p).sort((a, b) => a - b); uit[n] = u;
    console.log(n.padEnd(22), gem(p).toFixed(1).padStart(4), String(q(p, .1)).padStart(5), String(q(p, .5)).padStart(4), String(q(p, .9)).padStart(4), (100 * gem(u.map(x => x.eerst))).toFixed(0).padStart(12) + '%', (100 * gem(u.map(x => x.tevreden))).toFixed(0).padStart(12) + '%', gem(u.map(x => x.goed)).toFixed(1).padStart(12), '      ' + [...'GVAN'].map(c => c + ' ' + gem(u.map(x => [...x.fin].filter(y => y === c).length)).toFixed(1)).join('  ')); }
  const M = uit['midden (weet 50%)'], kans = a => { let n = 0; for (let i = 0; i < N; i++) if (uit[a][i].p >= M[(i * 7919) % N].p) n++; return (100 * n / N).toFixed(1) + '%'; };
  console.log('\nKans dat een gokker minstens gelijk eindigt met een midden-tweetal:'); for (const g of Object.keys(SOORTEN).slice(0, 3)) console.log(' ', g.padEnd(20), kans(g));
  console.log('\nRang:'); for (const n of Object.keys(SOORTEN)) { const t = {}; uit[n].forEach(x => { const k = B.rang(x.p); t[k] = (t[k] || 0) + 1; }); console.log(' ', n.padEnd(20), B.rangen.map(([, k]) => `${k} ${Math.round(100 * (t[k] || 0) / N)}%`).join(', ')); }
}
