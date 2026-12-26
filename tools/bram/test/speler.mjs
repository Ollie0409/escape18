/* Speelt de les van Stuur Bram op het scherm: voor het tijdmodel (nepklok), de e2e-tests en de schermfoto's. Leest wat er staat en kiest als een tweetal.
   Personen: leestempo (woorden per minuut), denktijd per keuze (ms) en wat ze weten. De tijden zijn aannames van de maker, geen meting in een klas. */
export const PERSONEN = {
  sterk:  { wpm: 260, denk: 1700, weet: .8, lees: .95, zoek: .6, leer: .9, zeker: [.9, .1], check: 9000, mail: .95, seed: 3 },
  midden: { wpm: 200, denk: 3400, weet: .5, lees: .87, zoek: .3, leer: .75, zeker: [.7, .25], check: 15000, mail: .85, seed: 5 },
  traag:  { wpm: 140, denk: 6500, weet: .35, lees: .8, zoek: .3, leer: .65, zeker: [.5, .2], check: 24000, mail: .75, seed: 7 },
  gokt:   { wpm: 900, denk: 500, weet: 0, lees: null, zoek: .25, leer: 0, zeker: [.5, .5], check: 2500, mail: .5, seed: 11 }
};
export const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const ECHT = p => ({ adv: ms => p.waitForTimeout(ms), nu: async () => Date.now() });
export const NEP = p => ({ adv: ms => p.clock.runFor(ms), nu: () => p.evaluate(() => Date.now()) });

const lees = p => p.evaluate(() => {
  const X = window.E18_BRAM.state(); if (!X) return { view: 'start' }; const b = X.br || {}, post = !!document.querySelector('.br-spel.post'), root = document.querySelector(post ? '#br-mail' : '#br-keus');
  const zicht = e => !!(e.offsetWidth || e.offsetHeight); const ks = root ? [...root.querySelectorAll('[data-k]')].filter(e => !e.disabled && zicht(e) && !e.classList.contains('weg')) : [];
  const nood = !!document.querySelector('#br-noodk');
  const tekst = [...document.querySelectorAll(post ? '#br-mail' : '#br-belB,#br-brB,#br-op,#br-keus')].filter(zicht).map(e => e.innerText).join(' ');
  return { view: X.view, na: b.na || '', stap: b.stap, k: b.k, rij: b.rij, hoofd: b.hoofd, ks: ks.map(e => e.dataset.k), kl: ks[0] ? ks[0].className : '', uitslag: !!(root && root.querySelector('.br-uitslag')), woord: !!document.querySelector('#br-woord'), nood, tekst, post };
});
export const klik = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel);

/* de start- en eindcheck: n vragen goed, vaste tijd per vraag */
export async function check(p, L, n, K, perVraag) {
  const f = p.locator('form[data-form="check"]'); await f.waitFor(); const Q = L.check[await f.getAttribute('data-f')];
  for (let i = 0; i < Q.length; i++) { await K.adv(perVraag); const v = i < n ? Q[i].correct : Q[i].options.map(o => o[0]).find(o => o !== Q[i].correct); await p.locator(`input[name="c-${Q[i].id}"][value="${v}"]`).check({ force: true }); }
  await K.adv(600); await f.locator('button[type="submit"]').click();
}
export async function start(p, url, code, K) {
  await p.goto(url); const f = p.locator('#klas'); if (await f.count()) await f.fill(code); await K.adv(600); await p.locator('#brstart').click();
}

/* van na de startcheck tot de eindcheck. opt.woord: () => het woord zodra het bord het toont, anders null. opt.zie(naam, s): voor een schermfoto. */
export async function speel(p, P, K, opt = {}) {
  const r = rng(P.seed * 9973), B = await p.evaluate(() => { const b = window.E18_BRAM.B; return { alle: b.alle, bellers: b.bellers, dubbel: b.dubbel }; }), kent = {}; for (const l of B.alle) kent[l] = r() < P.weet;
  const T = {}, t0 = await K.nu(); let vorige = '', stil = 0, wasTekst = '', lastig = 0, woorden = 0; const log = [];
  const zeker = l => r() < P.zeker[kent[l] ? 0 : 1];
  for (let i = 0; i < 6000; i++) {
    const s = await lees(p); if (s.view !== 'bram') break; const t = (await K.nu()) - t0;
    if (s.stap !== vorige) { T[s.stap] = Math.round(t / 1000); vorige = s.stap; }
    if (s.nood) { if (opt.zie) await opt.zie('nood', s); await K.adv(1500); await klik(p, '#br-noodk'); break; }
    if (s.woord) { const w = opt.woord ? await opt.woord(t / 1000) : 'KANTINE'; if (w) { if (opt.zie) await opt.zie('wacht', s); await K.adv(P.denk); await p.evaluate(x => { document.querySelector('#br-w').value = x; document.querySelector('#br-woord button[type="submit"]').click(); }, w); T.woord = Math.round(t / 1000); await K.adv(400); continue; } if (s.ks.includes('extra') && opt.lastig !== false) { lastig = 1; await klik(p, '#br-keus [data-k="extra"]'); await K.adv(500); continue; } await K.adv(1000); continue; }
    if (!s.ks.length) { await K.adv(120); if (++stil > 400) throw new Error('vast bij ' + s.stap + ' ' + s.k); continue; } stil = 0;
    if (opt.zie) await opt.zie(s.stap + '-' + (s.uitslag ? 'uitslag' : (s.kl.match(/br-(\w+)/) || [, 'x'])[1]), s);
    const nieuw = s.tekst === wasTekst ? 0 : s.tekst.split(/\s+/).length; wasTekst = s.tekst; woorden += nieuw; const kort = s.uitslag || /br-tel/.test(s.kl);
    await K.adv(Math.round(nieuw * 60000 / P.wpm * (kort ? .8 : 1) + (kort ? P.denk * .25 : P.denk)));
    let k = s.ks[0]; const soort = s.uitslag ? 'uitslag' : s.kl, la = B.bellers[(s.rij || [])[s.k]];
    if (s.stap === 'nummer' && !s.uitslag && /br-knop|br-la/.test(s.kl) && s.ks.includes('eind')) { if (opt.nummer) { const x = await opt.nummer(t / 1000, s); if (x) { k = x; } } else k = 'eind'; if (k === 'wacht') { await K.adv(1000); continue; } }
    else if (s.stap === 'oefen' && /briefje/.test(soort)) k = r() < .5 ? '1' : '0';
    else if (/briefje/.test(soort)) { const l = await p.evaluate(() => { const st = window.E18_BRAM.state().br, n = document.querySelector('.br-kast i.nu'); const B = window.E18_BRAM.B; return Object.keys(B.laatjes).find(x => n && B.laatjes[x].naam === n.textContent) || st.herstel && st.herstel[st.k]; }); k = kent[l] ? '0' : P.lees === null ? s.ks[Math.floor(r() * s.ks.length)] : r() < P.zoek ? 'zoek' : ['0', '1', '2'][Math.floor(r() * 3)]; if (/her/.test(s.stap) && r() < P.leer) kent[l] = true; }
    else if (/br-mk/.test(soort)) { for (const l of s.ks.filter(x => x !== 'klaar')) if (zeker(l)) { await klik(p, `#br-keus [data-k="${l}"]`); await K.adv(350); } k = 'klaar'; }
    else if (s.stap === 'mail') { const goed = ['0', '2', '3'].filter(x => s.ks.includes(x)); k = s.uitslag ? 'v' : r() < P.mail && goed.length ? goed[0] : s.ks[Math.floor(r() * s.ks.length)]; }
    else if (/br-la/.test(soort) && s.stap === 'oefen') k = 'toets';
    else if (s.ks.includes('ja') && s.ks.includes('nee') && s.ks.includes('stop')) { const w = opt.woord ? await opt.woord(t / 1000) : 'X', uit = s.stap === 'nummer' ? opt.nummer && (await opt.nummer(t / 1000, s)) === 'eind' : !!w; k = uit ? 'stop' : r() < .7 ? 'nee' : 'ja'; lastig++; }
    else if (/br-la/.test(soort) && s.ks.includes('stop')) { const w = opt.woord ? await opt.woord(t / 1000) : 'X'; const uit = s.stap === 'nummer' ? opt.nummer && (await opt.nummer(t / 1000, s)) === 'eind' : !!w; if (uit) k = 'stop'; else { const x = Object.values(B.dubbel).find(d => s.tekst.includes(d.v)); const over = x ? x.ls.filter(l => s.ks.includes(l)) : []; k = over.length && r() < (P.lees || .3) ? over[0] : s.ks[Math.floor(r() * (s.ks.length - 1))]; } lastig++; }
    else if (/br-la/.test(soort) && la) { k = P.lees !== null && r() < P.lees && s.ks.includes(la.l) ? la.l : s.ks[Math.floor(r() * s.ks.length)]; }
    else if (soort === 'uitslag') { k = s.ks.includes('v') ? 'v' : s.ks[0]; if (la && r() < P.leer && !/_her/.test(s.stap)) kent[la.l] = true; }
    log.push([Math.round(t / 1000), s.stap, k]); await klik(p, `${s.post ? '#br-mail' : '#br-keus'} [data-k="${k}"]:not([disabled])`); await K.adv(260);
  }
  const eind = await p.evaluate(() => window.E18_BRAM.state().br); return { T, eind, sec: Math.round(((await K.nu()) - t0) / 1000), lastig, woorden, log };
}
