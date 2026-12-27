/* Zeker weten?, de rekenkern: dezelfde code in de les, op het bord, in sim.mjs en in de tests. Geen scherm, geen opslag, geen toeval.
   Het bord en de laptops hebben geen verbinding. Wat ze delen: de klascode (set, volgorde van de antwoorden, startwoorden) en het tijdplan. */
(function (g) {
  'use strict';
  const START = 100, KLEINST = 2, GROOTST = 200; // telefoons waar Het Gerucht op staat
  const klem = n => Math.max(KLEINST, Math.min(GROOTST, n));
  // w = gewicht van een zaak in telefoons. Zeker en goed: w eraf. Zeker en fout: w erbij. Twijfel en goed: 30 procent eraf. Twijfel en fout: niets.
  const eerste = (goed, zeker, w) => goed ? (zeker ? -w : -Math.round(w * .3)) : zeker ? w : 0;
  // Tweede kans na een fout: na Zeker pak je alles terug, na Twijfel win je de helft.
  const tweede = (goed, wasZeker, w) => goed ? (wasZeker ? -w : -Math.round(w / 2)) : 0;

  // De feed: alleen Zeker en goed haalt er 1 af. Twijfel en goed doet niets, twijfel en fout is 1 erbij, zeker en fout 2. Wie doorklikt of nooit durft, wint hier dus niets.
  // Klein, zodat een snel tweetal niet al voor ronde 4 klaar is.
  const feed = (goed, zeker) => goed ? (zeker ? -1 : 0) : zeker ? 2 : 1;

  function hash(t) { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; return (h ^ (h >>> 13)) >>> 0; }
  function trek(zaad) { let h = hash(zaad); return () => { h = (h + 0x6D2B79F5) >>> 0; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  function schud(lijst, zaad) { const r = trek(zaad), a = lijst.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Welke set berichten een klas krijgt. Het docentscherm maakt codes tot de set anders is dan bij de vorige klas.
  const setVan = klas => hash('set:' + klas) % 2 ? 'B' : 'A';
  // Een startwoord per les. Het woord zegt ook welk tijdplan het bord volgt: gewoon, kort of heel kort (als het inloggen lang duurde).
  const WOORDEN = ['mist', 'klok', 'brom', 'vlam', 'stip', 'knal', 'pluk', 'zwam', 'blik', 'grot', 'kwal', 'prut', 'snor', 'tros', 'wolk', 'draf', 'flut', 'kier', 'lamp', 'muts', 'nest', 'pink', 'spek', 'trui'];
  const woorden = klas => schud(WOORDEN, 'woord:' + klas).slice(0, 3);
  // Zelfde controlesom als het docentscherm van Route 18 "Gok, kijk, doe": een typefout in de klascode valt op.
  const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ65243897'; // dezelfde volgorde als CY_ALPH in Gok, kijk, doe
  const som = k => [...String(k || '')].reduce((s, c, i) => s + (i + 1) * ALFABET.indexOf(c), 0);
  const codeOk = k => ((som(k) % 31) + 31) % 31 === 5;

  // Het tijdplan vanaf het startwoord, in seconden. Bord en laptop lopen dit allebei af. b* = kijk naar het bord.
  const PLANNEN = [
    [['r1', 205], ['b1', 26], ['s2a', 48], ['praat', 45], ['s2b', 24], ['b2', 40], ['r2', 200], ['b2c', 6], ['s3', 54], ['b3', 128], ['r3', 255], ['b3c', 6], ['b4', 20], ['r4', 360]],
    [['r1', 170], ['b1', 26], ['s2a', 45], ['praat', 40], ['s2b', 22], ['b2', 40], ['r2', 165], ['b2c', 6], ['s3', 52], ['b3', 128], ['r3', 185], ['b3c', 6], ['b4', 20], ['r4', 310]],
    [['r1', 140], ['b1', 26], ['s2a', 42], ['praat', 30], ['s2b', 20], ['b2', 40], ['r2', 130], ['b2c', 6], ['s3', 50], ['b3', 128], ['r3', 150], ['b3c', 6], ['b4', 20], ['r4', 260]]];
  const duur = (plan, k) => (PLANNEN[plan].find(x => x[0] === k) || [k, 0])[1];
  const totaal = plan => PLANNEN[plan].reduce((s, x) => s + x[1], 0);
  function begin(plan, k) { let t = 0; for (const [n, d] of PLANNEN[plan]) { if (n === k) return t; t += d; } return t; }
  function faseOp(plan, sec) { let t = 0; const P = PLANNEN[plan]; for (let i = 0; i < P.length; i++) { t += P[i][1]; if (sec < t) return { i, k: P[i][0], over: t - sec }; } return { i: P.length, k: 'slot', over: 0 }; }
  const NA_WOORD = 14 * 60; // slot, eindcheck, mening, uit het hoofd, plan en strookje, met twee minuten speling
  // Kies het plan dat voor de bel past: gebruikt = seconden sinds het begin van de les, les = lengte van de les in seconden.
  const kiesPlan = (gebruikt, les) => { for (let p = 0; p < 3; p++) if (gebruikt + totaal(p) + NA_WOORD <= les) return p; return 2; };
  const BEGINRONDE = { 1: 'r1', 2: 's2a', 3: 's3', 4: 'b4' };

  const CODE = '4379';
  const half = klas => Math.ceil(klas / 2);
  // Hoe klein Het Gerucht op het bord wordt als n van de klas een echte dag heeft.
  const klasMaat = (n, klas) => Math.round(klem(92 - (klas ? Math.min(1, n / klas) : 0) * 100));

  g.ZW = g.ZW || {};
  g.ZW.kern = { START, KLEINST, GROOTST, klem, eerste, tweede, feed, hash, trek, schud, setVan, WOORDEN, woorden, codeOk, PLANNEN, duur, totaal, begin, faseOp, kiesPlan, NA_WOORD, BEGINRONDE, CODE, half, klasMaat };
})(typeof window !== 'undefined' ? window : globalThis);
