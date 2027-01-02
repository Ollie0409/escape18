// node tools/yara/test/truc.mjs   Loont een truc? Een tweetal dat altijd meteen op 5 oktober aanmeldt en bij de eerste kans stopt, met steeds dezelfde (foute of goede) laatste dag.
// Verder doet het alles goed. Naar scripts/yara-truc.mjs van de onafhankelijke keuring (27 december 2026), die de eerste versie zo met 80 punten zag winnen.
// 3 seconden per tik, 18 minuten: veel sneller dan een echt tweetal. Echte regels, geen beeld. Stopt met een fout als de truc loont.
import fs from 'node:fs'; import '../motor/regels.js';
const D = JSON.parse(fs.readFileSync(new URL('../../lesfabriek/src/lesdata/route-18-yara.json', import.meta.url), 'utf8')).yara, R = globalThis.YRegels.Regels(D); let mis = 0;
export function truc(set, ldGoed, zeker, dagen = { jan: 'mei', apr: 'jan', mei: 'jan' }) {
  const s = R.nieuw(set); let t = 0, n = 0; const d = (a, v) => { if (!R.doe(s, a, v, (t += 3) * 1000)) throw new Error(s.fase + ':' + a); }, log = [];
  while (s.deel < 4 && t < 1080 && n++ < 2000) { if (t > 420) R.tijdOp(s, 1); if (t > 780) R.tijdOp(s, 2); const L = s.leven, f = s.fase, r = L && L.w && R.wens(L.w).regel, G = r && R.REGEL[r];
    if (f === 'wekker') d('uit'); else if (['droom', 'zomer', 'sept', 'film', 'heel', 'heel3', 'spooruit', 'breuk', 'uitleg'].includes(f)) { if (f === 'heel') log.push(L.uitslag); if (f === 'breuk') log.push('scheur'); d('ok'); }
    else if (f === 'kal' || f === 'kal2') d('nu'); else if (f === 'deur') d('kies', G.deur); else if (f === 'kaart') d('kies', { ld: ldGoed ? G.ld : dagen[G.ld], zeker }); else if (f === 'kaart2') d('kies', { ld: ldGoed ? 'feb' : 'mrt', zeker });
    else if (f === 'dejavu') d('toch'); else if (f === 'zoek') d('kies', L.fouten[0].i); else if (f === 'snel') d('kies', G.deur + '-' + G.ld); else if (f === 'mail') d('nep'); else if (f === 'bewijs') d('kies', 'knop');
    else if (f === 'lok') d('kies', 'sep'); else if (f === 'knop') d('kies', { sf: 'duo', ov: 'paal' }); else if (f === 'geld') d('kies', 'lening'); else if (f === 'spoor') d('kies', { v: R.item3(s, L.id).ok, zeker }); else throw new Error('onbekend ' + f); }
  R.alles(s, t * 1000); const dag = s.post.filter(e => e.type === 'answer' && /^y1-|y2-stop/.test(e.data.q)); return { set, lus: s.lus, extra: s.extra, punten: R.punten(s), titel: R.titel(s), heel: R.heleJaren(s), first: dag.filter(e => e.data.first).length, dag: dag.length, log };
}
if (process.argv[1].endsWith('truc.mjs')) {
  for (const set of ['A', 'B']) for (const ldGoed of [0, 1]) for (const zeker of [0, 1]) { const u = truc(set, ldGoed, zeker); console.log(set, 'laatste dag', ldGoed ? 'goed' : 'FOUT', zeker ? 'zeker' : 'gok  ', '| oktobers', u.lus, '| punten', u.punten, '| titel', D.txt.titels[u.titel], '| dromen heel', u.heel, '| first bij de dagvragen', u.first, 'van', u.dag, '|', u.log.slice(0, 6).join(',') + (u.log.length > 6 ? '...' : ''));
    if (!ldGoed && (u.heel || u.first || u.titel < 3)) mis = 1; if (ldGoed && zeker && u.titel) mis = 1; }
  console.log(mis ? 'FOUT: de truc loont' : 'truc: OK'); process.exit(mis);
}
