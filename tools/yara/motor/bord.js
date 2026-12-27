/* Opnieuw, Yara: het klasbord (#bord). Loopt op eigen klok, zonder verbinding met de laptops. Hoogstens 20 toetsen in de hele les.
   Stappen: lobby, code, lus, klas, vraag, tel, uit (per moment), wekker, aftel, dinsdag, eind, eigen, hand, klop, slot. */
(function () {
  'use strict';
  const Y = window.Y, { L, D, esc, vul, snd } = Y, B = window.Beeld, S0 = B.S, C = D.bord, TXT = D.txt, T0 = D.tijd;
  const CODE = L.kast.order.map(id => L.rooms.find(r => r.id === id).digit), STAPPEN = ['lobby', 'code', 'lus', 'klas', 'moment', 'wekker', 'dinsdag', 'eind', 'eigen', 'hand', 'klop', 'slot'];
  const DUUR = { fluister: 22, uitGoed: 9, uitMis: 11, dinsdag: 11, eind: 210, hand: 45, slot: 100, klopLees: 7, klopUit: 5.5, klopIn: 8 }, PER = DUUR.fluister + 3 + 8 + DUUR.uitGoed;
  let S, el = {}, toneel, timer = 0, laatst = -1, plan = {};

  const vers = klas => ({ v: 1, klas: klas || '', stap: 'lobby', t0: 0, op: 0, pauze: 0, i: 0, vr: 0, okt: 1, keuze: null, tape: [], cijfers: ['', '', '', ''], n: '', echt: null, k: 0, kfase: 'in', val: '', valN: '', valKlaar: 0, les: 45, over: [], toetsen: 0 });
  const bewaar = () => Y.lokaal.zet('bord', { at: Y.nu(), fp: L.lessonVersion, S });
  const nu = () => S.pauze || Y.nu(), les = () => S.t0 ? (nu() - S.t0) / 1000 : 0, sinds = () => (nu() - S.op) / 1000, schuif = () => (S.les - 45) * 60;
  const set = () => Y.setVan(S.klas), M = () => D.klas[set()], m = () => S.i < 0 ? valMoment() : M()[S.i], q = () => m().v[S.vr];
  // de val van een tweetal: drie cijfers van een laptop, hier weer een bericht met drie antwoorden. Er gaat niets over het net.
  const valMoment = () => { const z = D.val, v = Y.R.valVan(S.val), regel = D.briefjes[v.r + '-deur'][1], a = { q: `${vul(z.zin, { w: z.wie[v.wie - 1], r: z.r.find(x => x[0] === v.r)[1], d: z.deur.find(x => x[0] === v.deur)[1], l: D.ld.find(x => x[0] === v.ld)[1] })} ${z.vraag}`, o: z.o, ok: z.fout.findIndex(x => x[0] === v.fout), u: [regel, regel, regel] }; return { titel: z.titel, v: [a, a], beeld: 'val' }; };
  const VROEG = 420, magKlas = () => les() >= klasOp() - VROEG; // vanaf 17:00: zijn de meeste tweetallen klaar, dan mag het klasjaar eerder
  const klasOp = () => T0.klas + schuif(), wekkerOp = () => T0.eind - 45 + schuif();

  function kader() {
    Y.$('#app').innerHTML = `<div id="spel" class="spel bord"><header class="balk"><h1>${esc(TXT.naam)}</h1><p id="bklas"></p><p id="bklok" role="timer"></p><div id="cijfers"></div><button class="klein" id="geluid" type="button"></button></header>
      <div class="toneel" id="toneel"><div class="beeld"></div><div class="over"></div></div><section class="paneel"><div id="tekst" aria-live="polite"><p id="wie"></p><p id="zin"></p><p id="sub"></p></div><div id="rechts"><div id="aftel" aria-hidden="true"></div><div id="knoppen"></div></div></section><footer id="toets"></footer></div>`;
    ['wie', 'zin', 'sub', 'knoppen', 'aftel', 'toets', 'bklas', 'bklok', 'cijfers'].forEach(k => { el[k] = Y.$('#' + k); }); toneel = new Y.Toneel(Y.$('#toneel'));
    Y.$('#geluid').onclick = e => { if (e.detail) Y.$('#geluid').blur(); window.Geluid.zet(!window.Geluid.uit); if (window.Geluid.uit) Y.stil(); kop(); };
  }
  function kop() { const u = window.Geluid.uit, b = Y.$('#geluid'); b.setAttribute('aria-label', u ? 'Geluid aan' : 'Geluid uit'); b.innerHTML = Y.luidspreker(u); el.bklas.innerHTML = S.klas ? `Klascode <b>${esc(S.klas)}</b>` : ''; el.cijfers.innerHTML = ['moment', 'wekker'].includes(S.stap) ? `<span role="img" aria-label="Cijfers: ${S.cijfers.map(x => x || 'nog niet').join(', ')}">${B.klokje(S.cijfers)}</span>` : ''; }
  const zeg = (w, z, s, label) => { el.wie.className = label ? 'label' : ''; el.wie.textContent = Y.vast(w); el.zin.textContent = Y.vast(z); el.sub.textContent = Y.vast(s); };
  function knop(t, f, id) { el.knoppen.innerHTML = ''; if (!t) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'k hoofd'; b.id = id || 'bverder'; b.innerHTML = `<span>${esc(t)}</span>`; b.onclick = e => { e.stopPropagation(); f(); }; el.knoppen.append(b); }
  const toets = t => { el.toets.innerHTML = `<b>${esc(t)}</b><span>${esc('Pijlen: stap terug of verder. P: pauze. G: geluid. F: volledig scherm.')}</span>`; };
  const ga = (stap, x) => { Object.assign(S, { stap, op: nu() }, x || {}); laatst = -1; toon(); };

  /* ---------- de schermen ---------- */
  const F = {
    lobby() {
      toneel.teken(S0.kamer({ lus: 2, jaren: {}, wakker: 0 }));
      toneel.laag(`<div class="papier lobby"><div>${S.klas ? `<p>Ga naar</p><p class="adres">${esc(Y.kortAdres())}</p><p>Klascode</p><p class="grootcode" id="bcode">${esc(S.klas)}</p>` : `<form id="bkf" novalidate><label for="bk">Klascode van het docentscherm</label><input id="bk" class="codevak" maxlength="7" autocomplete="off" spellcheck="false"><p class="noot">Geen code? Laat het vak leeg.</p></form><p>Ga naar</p><p class="adres">${esc(Y.kortAdres())}</p>`}
        <p class="lesduur" role="group" aria-label="Duur van de les">${[40, 45, 50].map(x => `<button type="button" class="tabje" data-les="${x}" aria-pressed="${S.les === x}">${x} minuten</button>`).join('')}</p></div>${/^http/.test(Y.adres()) ? `<div class="qrvak">${Y.qr(Y.adres() + (S.klas ? '?klas=' + S.klas : ''), 'QR-code met de link naar de les')}</div>` : ''}</div>`);
      zeg('', C.lobby.kop, C.lobby.zin); knop('Start de les', verder); toets('Spatie: start de les');
      Y.$$('[data-les]').forEach(b => { b.onclick = e => { if (e.detail) b.blur(); /* na een muisklik is spatie weer: start de les */ S.les = +b.dataset.les; bewaar(); Y.$$('[data-les]').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
      const k = Y.$('#bk'); if (k) k.oninput = () => { const v = Y.klasNorm(k.value); S.klas = Y.LOG.validCode(v) ? v : ''; bewaar(); kop(); };
    },
    code() { toneel.teken(S0.kamer({ lus: 3, jaren: {}, wakker: 1 })); toneel.laag(`<div class="papier lobby"><div><p>${esc(C.code.kop)}</p><p class="grootcode">${esc(S.klas || 'zonder klascode')}</p><p>${esc(Y.kortAdres())}</p></div></div>`); if (les() < 90) zeg('', C.lobby.kop, C.lobby.zin); else zeg('Startcheck', C.code.kop, C.code.zin); knop(''); toets('U hoeft niets te doen. Het bord gaat vanzelf verder.'); },
    lus() { lusBeeld(); lusKnop(); },
    klas() { toneel.teken(S0.wekkers({ cijfers: [] })); toneel.klapwoord(D.klasT.nummer, C.klas.kop); zeg(C.klas.kop, C.klas.zin, C.klas.sub); knop('Eerste moment', verder); toets('Is iedereen er? Spatie: eerste moment. Een val van een tweetal? Typ eerst de 3 cijfers'); snd('gong'); Y.stem('klas-start', 1); valVak(); },
    moment() { ({ vraag: vraagBeeld, tel: telBeeld, uit: uitBeeld })[S.fase](); },
    wekker() { S.cijfers = CODE.slice(); toneel.teken(S0.wekkers({ cijfers: CODE, rinkel: S.fase === 'tel' })); zeg('06.59 uur', C.wekker.kop, C.wekker.zin); if (S.fase === 'tel') { knop(''); toets('...'); } else { knop('Tel af', verder); toets('Zit elke hand boven de knop? Spatie: 3, 2, 1'); snd('wekker'); } },
    dinsdag() { toneel.teken(S0.dinsdag({ jaren: jarenAlles() })); toneel.confetti(1); snd('slot'); Y.stem('klas-dinsdag', 1); zeg(C.dinsdag.kop, '"' + D.klasT.dinsdag + '"', S.okt === 1 ? C.dinsdag.een : vul(C.dinsdag.meer, { n: S.okt })); knop(''); toets('Even genieten. Het bord gaat vanzelf verder.'); },
    eind() { toneel.teken(S0.bureau({ yara: 'gewoon', arm: 'rust', x: 800 })); zeg('', C.eind.kop, C.eind.zin); knop('Iedereen klaar', verder); toets('Geef geen hulp. Spatie: verder, of wacht op de klok'); snd('gong'); },
    eigen() { const z = C.eigen, tweede = S.fase === 'l2'; toneel.teken(S0.maandag({ jaren: {} }), 'dim'); toneel.laag(`<div class="papier lobby eigenb"><div><p class="etiket">${esc(tweede ? z.l2 : z.l1)}</p><ol>${z.stappen.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p>${esc(z.mee)}</p></div>${/^http/.test(Y.adres()) ? `<div class="qrvak">${Y.qr(Y.adres() + '?stap=1', 'QR-code voor de eigen telefoon')}</div>` : ''}</div>`); zeg('', z.kop, D.eigen.vooraf); knop(tweede ? 'Naar de handen' : z.wissel, verder); toets('Loop rond. Bij de gong wisselen ze. Eerder? Spatie'); if (tweede) { snd('gong'); toneel.flits(z.wissel); } else { snd('gong'); Y.stem('eigen', 1); } },
    hand() { const z = C.hand; toneel.teken(S0.heel({ d: D.dromen[set()][0], goud: 1 })); if (S.echt != null) { toneel.klapwoord(String(S.echt), S.echt === 1 ? z.een : vul(z.uit, { n: S.echt })); toneel.confetti(1); snd('goud'); zeg('', z.kop, ''); knop(''); toets('Het bord gaat vanzelf verder.'); } else { toneel.klapwoord(S.n || '?'); zeg('', z.kop, ''); knop('Klaar', verder); toets(z.zin); } },
    klop() { klopBeeld(); },
    slot() { const z = C.slot; toneel.teken(S0.dinsdag({ jaren: jarenAlles() })); zeg(z.zin, z.kop, z.zin2 + (S.echt ? ' ' + (S.echt === 1 ? C.hand.een : vul(C.hand.uit, { n: S.echt })) : '')); Y.stem('slot', 1); el.knoppen.innerHTML = ''; knop('Nieuwe klas', () => { Y.lokaal.zet('bord', null); Y.lokaal.zet('nieuw', 1); location.hash = '#docent'; }, 'bnieuw'); toets('Klaar. Nieuwe klas: maak een nieuwe klascode, dan begint alles leeg.'); },
  };
  function lusKnop() { const mag = magKlas(); knop(mag ? C.lus.nu : '', verder); toets(mag ? 'Zijn de meeste knoppen Klasjaar geel? Spatie: nu beginnen. Anders roept het bord u om ' + Y.mmss(klasOp()) + '.' : 'Loop rond. Vraag alleen: waar scheurde het? Het bord roept u om ' + Y.mmss(klasOp()) + '.'); }
  function valVak() { const oud = Y.$('#valvak'); if (oud) oud.remove(); toneel.el.insertAdjacentHTML('beforeend', `<p class="valvak${S.val ? ' klaar' : ''}" id="valvak" role="status">${esc(S.val ? C.klas.valOk : C.klas.val)} <b>${[0, 1, 2].map(i => esc((S.val || S.valN)[i] || '_')).join(' ')}</b></p>`); }
  function valToets(k) { if (S.val) S.val = ''; S.valN = (S.valN + k).slice(-3); if (S.valN.length === 3) { toneel.el.querySelectorAll('.flits').forEach(x => x.remove()); if (Y.R.valVan(S.valN)) { S.val = S.valN; snd('raak'); } else { snd('mis'); toneel.flits(C.klas.valMis, 1); } S.valN = ''; } valVak(); bewaar(); }
  const jarenAlles = () => Object.fromEntries(D.dromen[set()].map(k => [k, 3]));
  let tipI = -1;
  function lusBeeld() { const z = C.lus, i = Math.floor(les() / 45); tipI = i; const n = 4 + Math.floor((les() - 360) / 120); toneel.teken(S0.kamer({ lus: Math.max(4, Math.min(10, n)), jaren: {}, wakker: i % 2 }));
    const t = les() - 360, d = T0.delen; toneel.laag(`<ol class="delen">${z.delen.map((x, k) => `<li class="${t >= d[k] ? 'was' : t >= (k ? d[k - 1] : 0) ? 'nu' : ''}"><b>${k + 1}</b> ${esc(x)}</li>`).join('')}</ol>`); zeg('', z.kop, z.tips[((i % z.tips.length) + z.tips.length) % z.tips.length]); }
  const naam = () => S.i < 0 ? D.val.titel : vul(C.moment, { i: kMom(), n: nMom() }) + ': ' + m().titel.toLowerCase();
  const nMom = () => M().length - S.over.length, kMom = () => S.i + 1 - S.over.filter(x => x < S.i).length;
  const kaarten = (klas = '', f) => { toneel.laag(`<div class="keuzes">${q().o.map((o, i) => `<button type="button" class="keus v${i} ${typeof klas === 'function' ? klas(i) : klas}" data-v="${i}"${f ? '' : ' tabindex="-1"'}>${Y.vormSvg(i)}<span><b>${i + 1}</b> ${esc(o)}</span></button>`).join('')}</div>`); if (f) Y.$$('.keus').forEach(b => { b.onclick = () => f(+b.dataset.v); }); };
  function vraagBeeld() { toneel.teken(S0.raden({ g: S.vr ? 'moe' : 'weg' }), 'laag'); kaarten(); zeg(naam(), q().q, '', 1); knop('Draai', verder); toets('De klas fluistert. Het bord telt zelf af'); }
  function telBeeld() { toneel.teken(S0.raden({ g: 'paniek' }), 'laag'); kaarten('', kies); toneel.flits(C.draai); snd('gong'); zeg(naam(), C.tel, q().q, 1); el.knoppen.innerHTML = ''; toets('Toets 1, 2 of 3 (of tik op het bord). Gelijk? U beslist'); }
  function uitBeeld() {
    if (S.i < 0) { const ok = S.keuze === q().ok, z = D.val; toneel.teken(S0.raden({ g: ok ? 'blij' : 'paniek' })); if (ok) { snd('goed'); toneel.confetti(1); } else { snd('scheur'); toneel.scheur(); } toneel.klapwoord(ok ? z.ja : z.nee, ok ? '' : C.weer, 'onder'); zeg(z.titel, q().o[q().ok] + '.', q().u[0], 1); knop('Verder', verder); return toets('Het bord gaat vanzelf verder. Sneller: spatie'); }
    const goed = S.keuze === q().ok, u = q().u[S.keuze], n = m().beeld, hb = S.i > 3, sd = { A: ['I', 'D'], B: ['F', 'S'] }[set()][S.vr]; toneel.teken(goed ? (n === 'spoor' ? S0.spoor({ van: S.vr ? 'vwo' : 'havo', naar: S.vr ? 'mbo 4' : 'universiteit', d: sd, kies: S.vr ? 0 : 1 }) : n === 'opendag' ? S0[['meeloop', 'proef', 'opendag', 'meeloop'][(set() === 'A' ? 0 : 2) + S.vr]]({ goed: 1 }) : hb ? S0.heel({ d: D.dromen[set()][1], lening: S.i === 6 }) : S0.sept({ d: { A: ['F', 'I', 'S', 'S'], B: ['O', 'T', 'D', 'S'] }[set()][(S.i - 2) * 2 + S.vr] || 'S' }))
      : n === 'spoor' ? S0.spoor({ van: S.vr ? 'vwo' : 'havo', naar: S.vr ? 'mbo 4' : 'universiteit', d: sd, gat: 1 }) : n === 'opendag' ? S0.opendag({}) : S0[n]({ n: 3, duo: 1, bedrag: '€ 1.968', mnd: 6 }));
    if (goed) { snd('goed'); Y.stem('klas-heel', 1); toneel.klapwoord(C.heel, '', 'onder'); toneel.confetti(S.i > 5); zeg(naam(), q().o[q().ok] + '.', m().na || u, 1); }
    else { snd('scheur'); toneel.scheur(); if (S.tapeNu) { toneel.klapwoord(C.tape); zeg(m().titel, (q().ok + 1) + ': ' + q().u[q().ok], m().na || q().u[S.keuze]); } else { setTimeout(() => { if (S.stap === 'moment' && S.fase === 'uit') { toneel.klapwoord(C.weer, C.weerSub); snd('knal'); Y.stem('klas-weer', 1); } }, Y.kalm ? 0 : 700); zeg(m().titel, u, ''); } }
    knop('Verder', verder); toets('Het bord gaat vanzelf verder. Sneller: spatie');
  }
  function klopBeeld() { const z = C.klop, x = D.klop[S.k];
    if (S.kfase === 'in') { toneel.teken(S0.bureau({ yara: 'blij', arm: 'op', x: 800 })); toneel.klapwoord(z.kop); zeg('Uit je hoofd', z.zin, ''); }
    else if (S.kfase === 'vraag') { toneel.teken(S0.raden({ g: 'weg' }), 'dim'); toneel.laag(`<div class="papier bericht">${esc(x.t)}</div>`); zeg(`${S.k + 1} van ${D.klop.length}`, z.nu, ''); }
    else { toneel.teken(S0.raden({ g: x.ok ? 'blij' : 'boos' }), 'dim'); toneel.laag(`<div class="papier bericht ${x.ok ? 'goed' : 'mis'}">${esc(x.t)}</div>`); toneel.flits(x.ok ? z.ja : z.nee, !x.ok); snd(x.ok ? 'knal' : 'mis'); zeg(`${S.k + 1} van ${D.klop.length}`, x.u, ''); }
    knop(''); toets('Loopt vanzelf. Zeg niets voor');
  }

  /* ---------- verder, terug, de klok ---------- */
  function moment(i, vr) { // welk moment nu? de reserve valt weg als de klas achterloopt
    while (i < M().length && M()[i].reserve && !S.over.includes(i) && les() + (M().length - i) * PER > wekkerOp()) { S.over.push(i); i++; }
    if (i >= M().length) return ga('wekker', { fase: 'scherp' }); ga('moment', { i, vr: vr || 0, fase: 'vraag', keuze: null, tapeNu: 0 });
  }
  function kies(k) { if (S.stap !== 'moment' || S.fase === 'uit') return; if (S.i < 0) { S.keuze = k; S.toetsen++; if (k !== q().ok) S.okt++; return ga('moment', { fase: 'uit' }); } S.keuze = k; S.toetsen++; const goed = k === q().ok; if (!goed && S.vr) S.tapeNu = 1; if (goed || S.tapeNu) { const c = m().cijfer; if (c) S.cijfers[CODE.indexOf(c)] = c; if (S.tapeNu) S.tape.push(S.i); } if (!goed && !S.tapeNu) S.okt++; ga('moment', { fase: 'uit' }); }
  function naUit() { if (S.i < 0) { S.valKlaar = 1; return moment(0, 0); } if (S.keuze !== q().ok && !S.tapeNu) return moment(S.i, 1); moment(S.i + 1, 0); }
  function verder() {
    const f = S.stap;
    if (f === 'lobby') { S.t0 = Y.nu(); return ga('code', { t0: Y.nu() }); } if (f === 'code') return ga('lus'); if (f === 'lus') return ga('klas'); if (f === 'klas') { if (S.val && !S.valKlaar) return ga('moment', { i: -1, vr: 0, fase: 'vraag', keuze: null, tapeNu: 0 }); return moment(0, 0); }
    if (f === 'moment') return S.fase === 'vraag' ? ga('moment', { fase: 'tel' }) : S.fase === 'uit' ? naUit() : undefined;
    if (f === 'wekker') return S.fase === 'tel' ? undefined : ga('wekker', { fase: 'tel' }); if (f === 'dinsdag') return ga('eind'); if (f === 'eind') { rekenPlan(); return ga('eigen', { fase: 'l1' }); }
    if (f === 'eigen') return S.fase === 'l1' ? ga('eigen', { fase: 'l2' }) : ga('hand', { n: '', echt: null }); if (f === 'hand') { if (S.echt == null && S.n) return ga('hand', { echt: Math.min(99, +S.n) }); return S.plan && S.plan.klop === 0 ? ga('slot') : ga('klop', { k: 0, kfase: 'in' }); }
    if (f === 'klop') return klopVerder();
  }
  function klopVerder() { if (S.kfase === 'in') return ga('klop', { kfase: 'vraag' }); if (S.kfase === 'vraag') return ga('klop', { kfase: 'uit' }); if (S.k + 1 < D.klop.length) return ga('klop', { k: S.k + 1, kfase: 'vraag' }); ga('slot'); }
  function terug() { const f = S.stap; if (f === 'moment') return S.fase === 'uit' ? ga('moment', { fase: 'tel', keuze: null, tapeNu: 0 }) : S.fase === 'tel' ? ga('moment', { fase: 'vraag' }) : S.i > 0 ? ga('moment', { i: S.i - 1, vr: 0, fase: 'vraag' }) : ga('klas'); if (f === 'wekker') return ga('moment', { i: M().length - 1, vr: 0, fase: 'vraag' }); if (f === 'hand' && S.echt != null) return ga('hand', { echt: null, n: '' }); if (f === 'klop' && S.k) return ga('klop', { k: S.k - 1, kfase: 'vraag' }); const i = STAPPEN.indexOf(f); if (i > 1) ga(STAPPEN[i - 1] === 'moment' ? 'klas' : STAPPEN[i - 1], { fase: STAPPEN[i - 1] === 'eigen' ? 'l1' : STAPPEN[i - 1] === 'wekker' ? 'scherp' : S.fase }); }
  function rekenPlan() { const over = S.les * 60 - les(), klop = over >= 600 ? 95 : 0; S.plan = { klop, eigen: Math.max(210, Math.min(480, over - DUUR.hand - klop - DUUR.slot)) }; } // de eigen dag gaat voor; loopt de klas uit, dan valt Klopt? Klop! weg
  function tik() {
    if (!S.t0 || S.pauze) return; const f = S.stap, s = sinds(), rest = x => { const r = Math.ceil(x - s); if (r !== laatst) { laatst = r; el.aftel.textContent = r > 0 ? (r > 59 ? Y.mmss(r) : r) : ''; return true; } return false; };
    el.bklok.textContent = `Lesminuut ${Math.floor(les() / 60)}`;
    if (f === 'code') { if (les() > 360) return ga('lus'); if (les() >= 90 && laatst !== 90) { laatst = 90; zeg('Startcheck', C.code.kop, C.code.zin); } }
    else if (f === 'lus') { if (les() >= klasOp()) return ga('klas'); if (Math.floor(les() / 45) !== tipI) lusBeeld(); if (magKlas() && !el.knoppen.firstChild) lusKnop(); const r = Math.max(0, klasOp() - les()); if (Math.ceil(r) !== laatst) { laatst = Math.ceil(r); el.aftel.innerHTML = `<small>${esc(C.lus.tot)}</small>${Y.mmss(r)}`; } }
    else if (f === 'moment' && S.fase === 'vraag') { if (rest(DUUR.fluister + 3) && laatst <= 3 && laatst > 0) snd('tel'); if (s >= DUUR.fluister + 3) return ga('moment', { fase: 'tel' }); }
    else if (f === 'moment' && S.fase === 'uit') { const d = S.keuze === q().ok ? DUUR.uitGoed : DUUR.uitMis; el.aftel.textContent = ''; if (s >= d) return naUit(); }
    else if (f === 'wekker' && S.fase === 'tel') { const r = 3 - Math.floor(s); if (r !== laatst) { laatst = r; if (r >= 0) toneel.ruim(); if (r > 0) { toneel.klapwoord(String(r)); snd('tel'); } else if (r === 0) { toneel.klapwoord(C.wekker.nu); snd('knal'); } } if (s >= 4.6) return ga('dinsdag'); }
    else if (f === 'dinsdag') { if (s >= DUUR.dinsdag) return ga('eind'); }
    else if (f === 'eind') { const d = Math.max(150, Math.min(DUUR.eind, S.les * 60 - (S.op - S.t0) / 1000 - 400)); rest(d); if (s >= d) { rekenPlan(); return ga('eigen', { fase: 'l1' }); } }
    else if (f === 'eigen') { const h = (S.plan ? S.plan.eigen : 390) / 2; rest(h); if (s >= h) return S.fase === 'l1' ? ga('eigen', { fase: 'l2' }) : ga('hand', { n: '', echt: null }); }
    else if (f === 'hand') { if (S.echt != null) { el.aftel.textContent = ''; if (s >= 7) return S.plan && S.plan.klop === 0 ? ga('slot') : ga('klop', { k: 0, kfase: 'in' }); } else { rest(DUUR.hand); if (s >= DUUR.hand && !S.n) return S.plan && S.plan.klop === 0 ? ga('slot') : ga('klop', { k: 0, kfase: 'in' }); } }
    else if (f === 'klop') { const d = { in: DUUR.klopIn, vraag: DUUR.klopLees, uit: DUUR.klopUit }[S.kfase]; if (S.kfase === 'vraag') { if (rest(d) && laatst <= 3 && laatst > 0) snd('tel'); } else el.aftel.textContent = ''; if (s >= d) return klopVerder(); }
    else el.aftel.textContent = '';
  }
  function toon() { document.body.dataset.scherm = 'bord'; document.body.dataset.fase = S.stap + (S.fase && ['moment', 'wekker', 'eigen'].includes(S.stap) ? '-' + S.fase : S.stap === 'klop' ? '-' + S.kfase : ''); el.aftel.textContent = ''; toneel.laag(''); kop(); F[S.stap](); bewaar(); }
  function pauze() { if (!S.t0) return; if (S.pauze) { const d = Y.nu() - S.pauze; S.t0 += d; S.op += d; S.pauze = 0; const p = Y.$('#pauze'); if (p) p.remove(); } else { S.pauze = Y.nu(); Y.stil(); const p = document.createElement('div'); p.id = 'pauze'; p.innerHTML = '<p>Pauze</p><p>De laptops lopen door. P: verder.</p>'; document.body.append(p); } bewaar(); }

  Y.bord = () => {
    window.Geluid.vol = .7; kader(); const x = Y.lokaal.lees('bord'), zelfde = x && x.fp === L.lessonVersion && x.S && x.S.v === 1 && Y.nu() - x.at < 3 * 3600000 && (!Y.urlKlas || x.S.klas === Y.urlKlas) && x.S.stap !== 'slot'; S = zelfde ? x.S : vers(Y.urlKlas); if (!zelfde && !S.klas) { const t = Y.lokaal.lees('docent'); if (t && t.code && Y.nu() - t.at < 3 * 3600000) S.klas = t.code; }
    document.addEventListener('pointerdown', () => { window.Geluid.mag = true; });
    document.addEventListener('keydown', e => { window.Geluid.mag = true; if (e.ctrlKey || e.metaKey || e.altKey) return; const inp = e.target.tagName === 'INPUT', k = e.key; if (inp && k !== 'Enter') return;
      const doe = f => { e.preventDefault(); f(); };
      if (k === ' ' || k === 'Enter' || k === 'PageDown') { if (e.repeat) return doe(() => {}); if (S.pauze) return doe(pauze); if (e.target.closest && e.target.closest('[data-les],#geluid') && k !== 'PageDown') return; return doe(() => { if (S.stap === 'lus' && !magKlas()) return; /* een losse spatie begint het klasjaar niet */ S.toetsen++; verder(); }); }
      if (k === 'ArrowRight') return doe(() => { if (S.stap === 'moment' && S.fase === 'tel') return; verder(); }); if (k === 'ArrowLeft' || k === 'PageUp') return doe(terug);
      if (/^[pP]$/.test(k)) return doe(pauze); if (/^[gG]$/.test(k)) return doe(() => Y.$('#geluid').click()); if (/^[fF]$/.test(k)) return doe(() => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); });
      if (S.stap === 'hand' && S.echt == null && /^\d$/.test(k)) return doe(() => { S.n = (S.n + k).slice(-2); S.toetsen++; toneel.ruim(); toneel.klapwoord(S.n); bewaar(); }); if (S.stap === 'hand' && k === 'Backspace') return doe(() => { S.n = ''; toneel.ruim(); toneel.klapwoord('?'); });
      if (S.stap === 'klas' && /^\d$/.test(k)) return doe(() => { S.toetsen++; valToets(k); });
      if (S.stap === 'moment' && /^[123]$/.test(k)) return doe(() => kies(+k - 1)); });
    toon(); clearInterval(timer); timer = setInterval(tik, 200); window.YaraBord = { get S() { return S; }, get ok() { return S.stap === 'moment' ? q().ok : null; }, les, plan };
  };
})();
