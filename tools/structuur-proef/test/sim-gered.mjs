// The counter Gered: does guessing lose? A simulation without a browser. It reads the rule from the lesson itself (cyDeel in motor/v12.js) and the tasks, cards and amounts from
// the lesson data, and plays the four missions many times with four pairs: one that taps without reading (every answer by chance), a middle one, a strong one, and a middle one that
// does not finish mission 1 and 3 (then mission 2 and 4 come in the short form). The chances per answer (0.85 and 0.97) are an assumption, not a measurement.
//   node tools/structuur-proef/test/sim-gered.mjs [times]
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../motor/v12.js', import.meta.url), 'utf8'), van = src.indexOf('function cyDeel('), tot = src.indexOf('} // end cyDeel'); if (van < 0 || tot < 0) throw new Error('cyDeel staat niet in motor/v12.js');
const cyDeel = new Function(src.slice(van, tot + 1) + '; return cyDeel;')(), C = JSON.parse(fs.readFileSync(new URL('../../lesfabriek/src/lesdata/route-18-cycli.json', import.meta.url))).cycli, GE = C.gered, N = Number(process.argv[2]) || 20000;
let zaad = 20261226; const rnd = () => { zaad = (zaad + 0x6D2B79F5) | 0; let t = Math.imul(zaad ^ (zaad >>> 15), 1 | zaad); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // always the same draw, so the test never changes by chance
const uit = a => a[Math.floor(rnd() * a.length)], kies = (goed, opties, p) => p == null ? uit(opties) : rnd() < p ? goed : uit(opties.filter(x => x !== goed)); // p null: by chance
// the first answer of a task, in the form of the event (firstChoice), and for a chat the number of tries
function doe(St, p, ids) {
  if (St.kind === 'veeg' || St.kind === 'kies') { const o = St.kind === 'veeg' ? [St.left[0], St.right[0]] : St.buckets.map(b => b[0]); return { firstChoice: St.cards.filter(c => !ids || ids.includes(c.id)).map(c => c.id + '-' + kies(c.good, o, p)) }; }
  if (St.kind === 'lijn') return { firstChoice: St.rows.map(([id]) => id + '-' + kies(St.correct[id], St.buckets.map(b => b[0]), p)) };
  if (St.kind === 'tik') { const alle = St.lines.map(x => x[0]), k = []; for (const g of St.correct) { const over = alle.filter(x => !k.includes(x)); k.push(p == null ? uit(over) : rnd() < p ? g : uit(over.filter(x => !St.correct.includes(x)))); } return { firstChoice: k }; }
  const o = St.options.map(x => x[0]), een = kies(St.correct, o, p); if (een === St.correct) return { firstChoice: een, tries: 1, right: true }; const twee = kies(St.correct, o.filter(x => x !== een), p); return { firstChoice: een, tries: 2, right: twee === St.correct };
}
function les(p, halen = [2, 2, 2, 2]) { // halen: how many tasks the pair finishes; after a mission that it did not finish the next one is short
  let euro = 0, jaar = 0, kort = false; C.missions.forEach((M, i) => { const z = GE.zaken[i], T = kort ? [M.steps[M.shortStep || 0]] : M.steps, n = kort ? 1 : halen[i], af = T.slice(0, n).map(St => [St, doe(St, p, kort ? St.shortCards : null)]);
    const k = z.perKaart ? af[0][0].cards.filter(c => af[0][1].firstChoice.includes(c.id + '-' + c.good)).length : af.reduce((a, [St, s]) => a + cyDeel(St, s), 0) / T.length; euro += z.euro * k; jaar += z.jaar * k; kort = n < T.length; }); return { euro, jaar, waarde: euro + jaar * GE.zaken[3].euro }; } // waarde: one number to compare with; a year for the price of a year of college
const PAREN = [['gokker', null], ['midden', .85], ['midden, 1 en 3 niet af', .85, [1, 2, 1, 2]], ['sterk', .97]], R = {}, euro = x => '€ ' + String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, '.'), q = (a, x) => a[Math.floor(x * (a.length - 1))];
for (const [naam, p, halen] of PAREN) { const A = Array.from({ length: N }, () => les(p, halen)); R[naam] = A; const E = A.map(x => x.euro).sort((a, b) => a - b), J = A.map(x => x.jaar).sort((a, b) => a - b), gem = X => X.reduce((a, b) => a + b, 0) / X.length;
  console.log(`${naam.padEnd(24)} gemiddeld ${euro(gem(E)).padStart(9)} en ${gem(J).toFixed(1).replace('.', ',')} jaar   de middelste 80%: ${euro(q(E, .1))} tot ${euro(q(E, .9))}, ${q(J, .1)} tot ${q(J, .9)} jaar`); }
let fout = 0; const ok = (v, m) => { console.log((v ? 'ok   ' : 'FOUT ') + m); if (!v) fout++; }, wint = (a, b) => R[a].filter((x, i) => x.waarde >= R[b][i].waarde).length / N, pct = x => (100 * x).toFixed(1).replace('.', ',') + '%', g = n => R[n].reduce((a, b) => a + b.waarde, 0) / N;
ok(g('gokker') < g('midden') / 2, 'wie gokt, redt gemiddeld minder dan de helft van een midden-tweetal'); ok(wint('gokker', 'midden') < .02, `de gokker haalt het midden-tweetal in ${pct(wint('gokker', 'midden'))} van de lessen in`);
ok(wint('gokker', 'midden, 1 en 3 niet af') < .1, `ook van een midden-tweetal dat twee missies niet afmaakt, wint de gokker zelden: ${pct(wint('gokker', 'midden, 1 en 3 niet af'))}`); ok(g('sterk') > g('midden'), 'sterk redt meer dan midden');
const top = GE.zaken.reduce((a, z) => a + (z.euro + z.jaar * GE.zaken[3].euro) * (z.perKaart ? 4 : 1), 0); ok(Math.abs(les(1).waarde - top) < 1e-6, 'alles in één keer goed is het hele bedrag'); ok(cyDeel(C.missions[0].steps[1], { firstChoice: ['r2-na1', 'r3-sep', 'r4-dan', 'r5-nee'] }) === .5, 'twee stappen verwisseld in de route is één fout');
process.exitCode = fout ? 1 : 0;
