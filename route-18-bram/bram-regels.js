/* Gemaakt door tools/bram/maak.py; niet met de hand wijzigen. */
/* Stuur Bram: de regels van het spel, zonder scherm. De les (spel.js), het klasbord (bord.js), sim.mjs en de tests gebruiken dezelfde functies.
   De inhoud komt uit tools/bram/inhoud.py (B.laad). Bron: tools/bram/motor/regels.js; niet wijzigen in route-18-bram/. */
globalThis.BRAM = globalThis.BRAM || {};
(function (B) {
  'use strict';
  const ZOEK = 'zoek', TOETS = 'toets';
  Object.assign(B, { ZOEK, TOETS });
  B.maanden = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  B.maand3 = m => ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'][m - 1];
  /* Fluisteren (Twijfel) of door de megafoon (Zeker). Zo loont eerlijk zijn: gokken levert gemiddeld niets op, Zeker loont pas vanaf twee van de drie keer goed. */
  B.punt = { goed: 2, fout: -1, megaGoed: 4, megaFout: -4, zoek: 0, onzin: -1, mail: 2, mailMis: 1, mailFout: -2 };
  B.RONDEN = { k_bel: 'z1-kiezen', a_bel: 'z3-aanmelden', a_nog: 'z3-aanmelden', s_bel: 'z2-beginnen', b_bel: 'z4-kijken', b_nog: 'z4-kijken' };

  B.laad = d => {
    B.d = d; B.laatjes = d.laatjes; B.zaken = d.zaken; B.alle = [].concat(...d.zaken.map(z => z.laatjes)); B.oefen = d.oefen; B.mail = d.mail; B.zinnen = d.zinnen; B.rangen = d.rangen;
    B.bellers = {}; d.bellers.forEach(x => { B.bellers[x.id] = x; }); B.dubbel = {}; d.dubbel.forEach(x => { B.dubbel[x.id] = x; });
    B.zaakVan = {}; d.zaken.forEach(z => z.laatjes.forEach(l => { B.zaakVan[l] = z.id; }));
    B.thema = id => d.zaken.find(z => z.id === id).laatjes;
    return B;
  };

  B.rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  B.hussel = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  B.hash = s => { let h = 2166136261; for (const c of String(s || '')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };

  /* Uit de klascode: welke bellers (set A of B) en welk woord het bord toont voor deel 2. Zonder klascode: set A. Laptop en bord rekenen het elk zelf uit. */
  B.setVan = klas => klas && klas !== 'GEEN' ? (B.hash('set|' + klas) >>> 7) & 1 ? 'B' : 'A' : 'A';
  B.WOORDEN = ['KANTINE', 'BALIE', 'ROOSTER', 'KLUISJE', 'PRINTER', 'AGENDA', 'KOFFIE', 'RUGZAK', 'STEMPEL', 'LADEKAST', 'NIETJE', 'BUREAU', 'STAGE', 'OPROEP', 'FOLDER', 'DEURBEL'];
  B.woordVan = klas => B.WOORDEN[B.hash('woord|' + (klas || '')) % B.WOORDEN.length];
  const afstand = (a, b) => { const m = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let v = m[0]; m[0] = i; for (let j = 1; j <= b.length; j++) { const w = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, v + (a[i - 1] === b[j - 1] ? 0 : 1)); v = w; } } return m[b.length]; };
  /* Elk woord van de lijst is goed, ook met één typefout: een laptop met een verkeerde klascode mag niet blijven hangen. */
  B.woordGoed = x => { const w = String(x || '').toUpperCase().replace(/[^A-Z]/g, ''); return w.length > 3 && B.WOORDEN.some(y => afstand(w, y) <= 1); };

  B.nieuw = (seed, set) => ({ v: 1, seed: seed >>> 0, set: set || 'A', toets: 0, hoofd: {}, eerst: {}, pog: {}, zocht: {}, zeker: [], punten: 0, ronde: 0, rondes: [], tevreden: 0, gebeld: 0, gefopt: 0, opgezocht: 0,
    gebruikt: [], rij: [], rijVan: '', stap: 'oefen', k: 0, log: [], zout: 0 });

  const isGoed = (st, l) => st.hoofd[l] === 0;
  B.isGoed = isGoed;
  B.train = (st, l, keuze) => { st.hoofd[l] = keuze; st.pog[l] = (st.pog[l] || 0) + 1; if (keuze === ZOEK) st.zocht[l] = 1; if (st.eerst[l] === undefined) st.eerst[l] = keuze; st.zeker = st.zeker.filter(x => x !== l); };
  B.kapot = (st, ls) => ls.filter(l => !isGoed(st, l));

  const dagNr = d => ((d[1] + 3) % 12) * 31 + d[0]; /* studiejaar: september is dag 0, zodat december voor januari komt */
  const kal = d => Date.UTC(d[1] >= 9 ? 2026 : 2027, d[1] - 1, d[0]) / 864e5;
  B.dagenTot = (nu, dan) => Math.round(kal(dan) - kal(nu));
  B.datum = d => d[0] + ' ' + B.maanden[d[1] - 1];

  /* Wat Bram zegt met dit laatje, tegen deze beller. */
  B.zegt = (st, l, beller) => { const k = st.hoofd[l]; return k === ZOEK || k === undefined ? null : B.zegtK(l, k, beller); };
  B.zegtK = (l, k, beller) => {
    const n = B.laatjes[l].b[k]; if (!n.d) return n.zegt;
    const over = B.dagenTot(beller.dat, n.d);
    return over < 0 ? `Dat kon tot en met ${B.datum(n.d)}. Je bent te laat.` : over === 0 ? `Tot en met ${B.datum(n.d)}. Dat is vandaag.` : over <= 14 ? `Tot en met ${B.datum(n.d)}. Nog ${over} ${over === 1 ? 'dag' : 'dagen'}.` : `Tot en met ${B.datum(n.d)}. Tijd genoeg.`;
  };

  /* Het oordeel over een gekozen laatje. poging: hoe vaak de beller al iets raars hoorde. */
  B.oordeel = (st, beller, l, poging) => {
    const onzin = () => poging > 0 ? { soort: 'fout', wat: 'laatje', briefje: 0, weg: true } : { soort: 'onzin' };
    if (l === TOETS) return onzin();
    const raak = l === beller.l, L = B.laatjes[l], doel = B.laatjes[beller.l], k = st.hoofd[l];
    if (!raak && beller.zacht && beller.zacht[l]) return { soort: 'zacht', zegt: beller.zacht[l] };
    const lijkt = L.soort === doel.soort && (L.soort === 'datum' || L.soort === 'kijk');
    if (k === ZOEK || k === undefined) return raak || lijkt ? { soort: 'zoek' } : onzin();
    if (raak) return k === 0 ? { soort: 'goed' } : { soort: 'fout', wat: 'briefje', briefje: k };
    if (lijkt) { const i = doel.kort.indexOf(L.kort[k]); return i === 0 ? { soort: 'goed', geluk: true } : { soort: 'fout', wat: 'laatje', briefje: Math.max(0, i) }; }
    if (l === 'teLaat' && doel.soort === 'datum') return { soort: 'fout', wat: 'laatje', briefje: 0 };
    return onzin();
  };
  /* Een beller met twee vragen: twee laatjes, allebei het goede en allebei met het goede briefje. */
  B.oordeelDubbel = (st, x, ls) => {
    const mist = x.ls.filter(l => !ls.includes(l)), kapot = x.ls.filter(l => ls.includes(l) && !isGoed(st, l));
    return { goed: !mist.length && !kapot.length, mist, kapot };
  };

  /* Punten bijschrijven. Een briefje dat Zeker is, gaat door de megafoon: goed en fout tellen zwaarder. Een ronde eindigt nooit onder nul (B.sluit). */
  B.boek = (st, beller, l, uit) => {
    const hard = st.zeker.includes(l) && (uit.soort === 'goed' || uit.soort === 'fout');
    const p = hard ? (uit.soort === 'goed' ? B.punt.megaGoed : B.punt.megaFout) : B.punt[uit.soort] || 0;
    st.ronde += p; if (uit.soort === 'zacht') return { p: 0, hard: false };
    if (uit.soort !== 'onzin') st.gebeld++;
    if (uit.soort === 'goed') st.tevreden++; if (uit.soort === 'fout') st.gefopt++; if (uit.soort === 'zoek') st.opgezocht++;
    st.log.push([beller.id, l, uit.soort, p]); return { p, hard };
  };
  B.sluit = (st, wat) => { const r = st.ronde, p = Math.max(0, r); st.punten += p; st.rondes.push([wat, r]); st.ronde = 0; return { ronde: r, telt: p }; };
  B.stand = st => st.punten + Math.max(0, st.ronde);
  B.rang = p => { let n = B.rangen[0][1]; for (const [g, t] of B.rangen) if (p >= g) n = t; return n; };

  const kies = (st, l, r) => {
    const A = Object.values(B.bellers).filter(b => b.l === l && b.set === st.set), vrij = A.filter(b => !st.gebruikt.includes(b.id)), pot = vrij.length ? vrij : A;
    const x = pot[Math.floor(r() * pot.length)]; st.gebruikt.push(x.id); return x.id;
  };
  const DATA = ['fixus', 'mboTot', 'bachelor'];
  /* Welke bellers in welke ronde. Wat fout ging komt terug; daarna de drie datums en de 1-februariregel. */
  B.maakRij = (st, ronde) => {
    const r = B.rng(st.seed * 7 + B.hash(ronde) + st.gebruikt.length), uit = ls => ls.map(l => kies(st, l, r)), T = B.thema, mis = ls => B.hussel(ls.filter(l => st.eerst[l] !== undefined && st.eerst[l] !== 0), r);
    const been = ls => ls.filter(l => st.eerst[l] !== undefined), nieuwst = (ls, n) => [...new Set(ls)].slice(0, n), aantal = l => st.gebruikt.filter(id => (B.bellers[id] || {}).l === l).length;
    const zelden = ls => B.hussel(been(ls), r).sort((a, b) => aantal(a) - aantal(b));
    const deel1 = T('z1-kiezen').concat(T('z3-aanmelden')), oud = st.gebruikt.slice(-2).map(id => (B.bellers[id] || {}).l);
    if (ronde === 'k_bel') return uit(B.hussel(T('z1-kiezen'), r));
    if (ronde === 'a_bel') return uit(T('z3-aanmelden')).sort((a, b) => dagNr(B.bellers[a].dat) - dagNr(B.bellers[b].dat));
    if (ronde === 'a_nog') return uit(nieuwst(mis(deel1).concat(zelden(DATA), zelden(deel1)), 2));
    if (ronde === 's_bel') { const terug = nieuwst(mis(DATA).filter(l => !oud.includes(l)).concat(zelden(DATA)), 1); return uit(B.hussel(T('z2-beginnen').concat(terug), r)); }
    if (ronde === 'b_bel') { const terug = nieuwst(['beurs'].concat(zelden(DATA)).filter(l => been([l]).length), 1); return uit(B.hussel(T('z4-kijken').concat(terug), r)); }
    if (ronde === 'b_nog') return uit(nieuwst(B.kapot(st, been(B.alle)).concat(mis(T('z2-beginnen').concat(T('z4-kijken'))), zelden(DATA), zelden(B.alle)), 2));
    return [];
  };
  /* De laatjes op het scherm: die van dit onderwerp, die de bellers nodig hebben, en oude erbij tot er acht zijn. Plus de toets van het derde uur. */
  B.laatjesBij = (st, ronde) => {
    const r = B.rng(st.seed + B.hash('la' + ronde)), T = B.thema, eigen = { k_bel: T('z1-kiezen'), a_bel: T('z3-aanmelden'), a_nog: T('z1-kiezen').concat(T('z3-aanmelden')), s_bel: T('z2-beginnen'), b_bel: T('z4-kijken'), b_nog: [] }[ronde] || [];
    let ls = [...new Set(eigen.concat(st.rij.map(id => (B.bellers[id] || {}).l).filter(Boolean)))];
    if (['s_bel', 'b_bel', 'b_nog'].includes(ronde)) ls = [...new Set(ls.concat(B.hussel(B.alle.filter(l => st.hoofd[l] !== undefined && !ls.includes(l)), r)))].slice(0, Math.max(8, ls.length));
    return B.hussel(ls.concat(TOETS), r);
  };
  B.maakDubbel = st => { const S0 = Object.values(B.dubbel).filter(x => x.set === st.set), A1 = S0.filter(x => x.ls.every(l => st.hoofd[l] !== undefined)), A = A1.length ? A1 : S0 /* alleen over laatjes die al besproken zijn */, r = B.rng(st.seed + 911 + st.gebruikt.length), vrij = A.filter(x => !st.gebruikt.includes(x.id)), pot = vrij.length ? vrij : A.filter(x => x.id !== st.gebruikt.slice(-1)[0]); const x = pot[Math.floor(r() * pot.length)]; st.gebruikt.push(x.id); return x.id; };
  /* Oom Ton neemt ook op: een beller van een laatje dat al besproken is, met een goed of een fout antwoord. Alles komt uit de bestaande briefjes. */
  B.maakTon = st => {
    const g = st.tonG || (st.tonG = []), r = B.rng(st.seed + 733 + g.length * 17), alle = Object.values(B.bellers).filter(b => b.set === st.set && st.hoofd[b.l] !== undefined), net = g.slice(-5).map(x => x.split(':')[0]);
    if (!alle.length) return null; const paren = [].concat(...alle.map(b => [0, 1, 2].map(k => ({ b, k, id: b.id + ':' + k })))); let pot = paren.filter(x => !g.includes(x.id)); if (!pot.length) { g.length = 0; pot = paren; }
    const goed = r() < .45, a = pot.filter(x => (x.k === 0) === goed), b = (a.length ? a : pot).filter(x => !net.includes(x.b.id)), c = b.length ? b : a.length ? a : pot, x = c[Math.floor(r() * c.length)]; g.push(x.id); return x;
  };
  B.laatjesDubbel = (st, x) => { const r = B.rng(st.seed + B.hash(x.id)); return B.hussel(x.ls.concat(B.hussel(B.alle.filter(l => !x.ls.includes(l) && (st.hoofd[l] !== undefined || Object.keys(st.hoofd).length < 6)), r).slice(0, 6)), r); };

  /* ----- het personeelsnummer: drie cijfers voor de finale op het bord -----
     Per finale-laatje een stand: G meteen goed, V eerst het foute briefje dat het vaakst komt (d.vaak) en nu goed, A eerst iets anders (of opgezocht) en nu goed, N nog niet goed.
     Het laatje bachelor kent alleen G, A en N: dat zijn 4 x 4 x 4 x 4 x 3 = 768 standen. De nummers die over zijn, gaan naar de standen die het vaakst voorkomen (meteen alles goed, of op een na).
     Er zit geen naam, school of klas in. Een dubbel nummer mag het bord op verzoek toch toelaten: twee tweetallen kunnen dezelfde Bram hebben. */
  const NEE = /69|88|^(112|113|114|118|187|311|318|379|420|666|911)$/;
  const letters = l => l === 'bachelor' ? 'GAN' : 'GVAN';
  let tabel = null;
  const maakTabel = () => {
    const nrs = B.hussel(Array.from({ length: 900 }, (_, i) => i + 100).filter(n => !NEE.test(String(n))), B.rng(1802)), van = {}, naar = {};
    let standen = ['']; for (const l of B.d.finaleLaatjes) standen = [].concat(...standen.map(s => [...letters(l)].map(c => s + c)));
    let at = 0; const geef = s => { if (at >= nrs.length) return; (naar[s] = naar[s] || []).push(nrs[at]); van[nrs[at]] = s; at++; };
    standen.forEach(geef); const vol = 'GGGGG', een = standen.filter(s => [...s].filter(c => c !== 'G').length === 1);
    for (let i = 0; at < nrs.length; i++) { geef(vol); if (i % 2 && at < nrs.length) geef(een[((i - 1) / 2) % een.length]); }
    return (tabel = { van, naar, standen: standen.length, nummers: nrs.length });
  };
  B.nummerTabel = () => tabel || maakTabel();
  B.letterVan = (st, l) => st.hoofd[l] !== 0 ? 'N' : st.eerst[l] === 0 ? 'G' : st.eerst[l] === B.d.vaak[l] && l !== 'bachelor' ? 'V' : 'A';
  B.finaleStand = st => B.d.finaleLaatjes.map(l => B.letterVan(st, l)).join('');
  B.nummer = st => { const A = B.nummerTabel().naar[B.finaleStand(st)]; return A[(st.seed + (st.zout || 0)) % A.length]; };
  B.vanNummer = n => { const x = String(n).replace(/\D/g, ''); return /^\d{3}$/.test(x) ? B.nummerTabel().van[Number(x)] || null : null; };
  /* Wat een Bram op het bord omhoog houdt: eerst wat hij aan het begin zei, dan wat hij nu zegt. */
  B.bordje = (l, c, nu) => { const K = B.laatjes[l].kort; return nu ? (c === 'N' ? 'Zoekt op' : K[0]) : c === 'G' ? K[0] : c === 'V' ? K[B.d.vaak[l]] : 'Weet ik niet'; };
})(globalThis.BRAM);
