// Laptop van "Klaar voor 18", sessie 1 (concept). Een tweetal, een scherm. Volgorde: start, dan drie keer gok, kijk (startcode van het bord) en
// missie, dan Doe het nu, de deur, de eindbaas, de terugblik en het einde. Verstuurt niets; de stand staat alleen in sessionStorage van dit tabblad.
// Vormen: VORM (vormen.js, uit de structuurproef S4). Tekst: data.js en missies.js. ?proef=1: zonder bord, briefing op de laptop, klok uit.
'use strict';
(() => {
  const K = window.KV18, { esc, RM, mmss, eur, SFX, G } = window.KG, $ = id => document.getElementById(id), app = $('app'), kop = $('kop');
  const PROEF = new URLSearchParams(location.search).has('proef') || !!document.documentElement.dataset.proef, KEY = 'kv18-s1' + (PROEF ? '-proef' : '');
  const NIEUW = () => ({ scr: 'start', r: 1, i: 0, st: {}, gok: {}, k: {}, ster: {}, turbo: {}, t0: 0, tijd: {}, code: { x: '', fout: 0 }, snd: false, boss: null, deur: { v: [1, 0, 0], goed: [0, 0, 0], fout: 0 }, terug: { i: 0, a: {} }, doe: [0, 0, 0], vink: {}, sc: 0, eerste: false });
  let S = NIEUW();
  try { const x = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (x && x.v === K.VERSIE) S = Object.assign(NIEUW(), x.s); } catch (e) { /* nieuw */ }
  G.aan = S.snd;
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ v: K.VERSIE, s: S })); } catch (e) { /* alleen geheugen */ } };
  const now = () => Date.now(), M = () => K.MISSIES[S.r - 1], stap = () => (S.i === 'turbo' ? M().turbo : M().stappen[S.i]), left = () => K.MISSEC[S.r - 1] - (now() - S.t0) / 1000;
  const say = x => { $('say').textContent = ''; setTimeout(() => { $('say').textContent = x; }, 60); };
  const ST = () => { const s = stap(); return (S.st[s.id] = S.st[s.id] || {}); };
  const sterren = () => Object.values(S.ster).reduce((a, b) => a + b, 0) + Object.values(S.turbo).filter(x => x === 'ster').length;
  const shuffle = (a, z) => { a = a.slice(); let s = Math.floor(z) || 7; for (let i = a.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const goedFlits = () => { SFX.goed(); };
  const ster = id => { if (!S.ster[id]) { S.ster[id] = 1; const e = document.querySelector('.k-ster'); if (e) e.classList.add('bump'); } };

  // Klein feest na de eerste missie, en na elke missie die in één keer goed ging. Niets bij minder beweging.
  function feest(n) { if (RM()) return; for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'snip s' + i % 4; document.body.appendChild(e); e.style.left = 50 + ((i * 53) % 90 - 45) + 'vw'; e.style.animationDelay = (i * 37) % 420 + 'ms'; e.style.setProperty('--dr', ((i * 97) % 200 - 100) + 'px'); setTimeout(() => e.remove(), 2300); } }

  // ----- de kop: Noa's maand is altijd te zien -----
  let vorigSaldo = null;
  function kopHtml() {
    const m = window.KG.maand(S.k), ok1 = !!S.k[1], laat = m.laat, baas = S.scr === 'boss';
    const klok = S.scr === 'mis' && !S.tijd[S.r] ? (PROEF ? '<b class="klok">vrij</b>' : S.sync ? '<form class="sync" id="syncf"><label for="syncin">Code op het bord</label><input id="syncin" inputmode="numeric" maxlength="3" autocomplete="off"><button type="submit" class="klok">Zet gelijk</button></form>' : `<button type="button" class="klok" id="klok" data-act="sync" title="Loopt het bord anders? Tik om gelijk te zetten.">${mmss(left())}</button>`) : '';
    const d = S.scr === 'start' ? '15 februari' : m.datum;
    return `<div class="k-noa">${window.KG.noa(m.stress)}<div><b>Noa</b><small>${esc(d)} 2027</small></div></div>
      <div class="k-m"><span>Op de rekening</span><b id="ksaldo" class="${m.saldo < 0 ? 'min' : ''}">${eur(m.saldo)}</b></div><div class="k-m"><span>Stress</span><b>${window.KG.stressHtml(m.stress)}</b></div>
      ${baas ? '' : `<div class="k-m k-g"><span>Geregeld</span><div class="k-regel"><span class="${ok1 ? 'ok' : ''}">DigiD</span><span class="${ok1 ? 'ok' : ''}">Zorgtoeslag${ok1 && laat ? ' (later)' : ''}</span><span class="${S.k[2] && m.saldo >= 0 && !(m.mislukt && !S.k[3]) ? 'ok' : ''}">Premie</span></div></div>`}
      <div class="k-r"><span class="k-ster" aria-label="${sterren()} sterren"><i>★</i> ${sterren()}</span>${klok}<button type="button" class="geluid" role="switch" aria-checked="${S.snd}" data-act="snd"><span>Geluid ${S.snd ? 'aan' : 'uit'}</span><i aria-hidden="true"></i></button></div>`;
  }
  const rollen = () => `<p class="rol"><b>${S.r % 2 ? 'Links' : 'Rechts'}</b> is bestuurder en klikt. <b>${S.r % 2 ? 'Rechts' : 'Links'}</b> is checker: leest voor en beslist mee.</p>`;
  // Het spiekbriefje: de drie zinnen waarmee de uitleg op het bord eindigde. Altijd gratis, ook voor wie de uitleg miste.
  const spiek = () => `<details class="spiek"><summary>Spiekbriefje</summary><ul>${K.BRIEF[S.r - 1].scenes.find(x => x.k === 'mee').rij.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
  const chips = () => { const tot = M().stappen.length, nu = S.i === 'turbo' ? tot : S.i; return `<ol class="stappen" aria-label="Stappen van de missie">${M().kort.map((x, i) => `<li class="${i < nu ? 'af' : i === nu ? 'nu' : ''}"${i === nu ? ' aria-current="step"' : ''}><b>${i < nu ? '✓' : i + 1}</b>${esc(x)}</li>`).join('')}<li class="${S.i === 'turbo' ? 'nu' : S.turbo[S.r] ? 'af' : ''}"><b>★</b>Turbo</li></ol>`; };
  const fb = (ok, x, knop, act) => `<div class="fb ${ok ? 'ok' : 'no'}" id="fb" role="status"><span>${x}</span>${knop ? `<button type="button" class="btn go" id="door" data-act="${act || 'door'}">${esc(knop)}</button>` : ''}</div>`;
  const optHtml = (os, act, o) => `<div class="opt">${os.map(([v, t, sub], i) => `<button type="button" class="o ${o && o.k ? o.k(v) : ''}" data-act="${act}" data-v="${esc(v)}"${o && o.dis ? ' disabled' : ''}><i>${i + 1}</i><span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`).join('')}</div>`;

  // ----- schermen -----
  const SCH = {
    start: () => `<section class="vak"><div class="start"><div class="links">${window.KG.noa(1)}<p class="kick">Klaar voor 18 · sessie 1</p><h1 tabindex="-1">De maand dat Noa 18 wordt</h1></div>
      <div class="kaart"><p class="verhaal"><b>Dit is Noa.</b> 17 jaar, bijbaan als vakkenvuller. Noa twijfelt nog over een opleiding. Op 12 maart wordt Noa 18. Jullie sturen de maand: elke keuze telt.</p>
      <div class="rollen"><div><b>Bestuurder</b>zit links en klikt</div><div><b>Checker</b>zit rechts, leest voor en beslist mee</div></div><p>Na elke missie wissel je van rol.</p>
      <ul class="doelen" aria-label="Na deze les">${K.DOELEN.map(d => `<li>${esc(d)}</li>`).join('')}</ul><div class="rij eind"><button type="button" class="btn go groot" data-act="start">We zijn klaar</button></div></div></div></section>`,
    gok: () => { const g = K.GOK[S.r - 1], a = S.gok[S.r] || {}; return `<section class="vak smal"><p class="kick">Ronde ${S.r} van 3 · gok eerst</p>${S.r > 1 ? '<div class="coach"><p><b>Wissel van rol.</b> De bestuurder wordt checker. De checker wordt bestuurder.</p></div>' : ''}<div class="kaart"><h1 tabindex="-1">${esc(g.q)}</h1>
      ${optHtml(g.a.map((x, i) => [String(i), x]), 'gok', { k: v => (String(a.a) === v ? 'aan' : '') })}
      ${a.a != null ? `<div class="zeker"><p>Hoe zeker?</p><button type="button" class="btn geel" data-act="zeker" data-v="1">Zeker</button><button type="button" class="btn" data-act="zeker" data-v="0">Gok</button></div>` : '<p class="rol">Fout gokken mag. Zo weet je straks waar je op let.</p>'}</div></section>`; },
    kijk: () => {
      const g = K.GOK[S.r - 1], a = S.gok[S.r] || {};
      if (PROEF) { const sc = K.BRIEF[S.r - 1].scenes, x = sc[S.sc]; return `<section class="vak"><p class="kick">Ronde ${S.r} van 3 · kijk (dit speelt in de klas op het bord) · ${S.sc + 1} van ${sc.length}</p><div class="proefk">${window.KG.scene(x)}</div><div class="rij eind"><button type="button" class="btn go" data-act="scdoor">${S.sc < sc.length - 1 ? 'Volgende' : 'Start missie ' + S.r}</button></div></section>`; }
      return `<section class="vak smal kijk"><div class="kaart"><svg class="oog" viewBox="0 0 120 80" aria-hidden="true"><rect x="8" y="6" width="104" height="60" rx="8" fill="#10262f"/><rect x="16" y="14" width="88" height="44" rx="4" fill="#3db3a9"/><path d="M50 26l24 10-24 10z" fill="#fff"/><path d="M60 66v10M40 76h40" stroke="#10262f" stroke-width="6" stroke-linecap="round"/></svg>
      <h1 class="wacht" tabindex="-1">Kijk naar het bord</h1><p>Jullie gok: <b>${esc(g.a[a.a])}</b> (${a.z ? 'zeker' : 'gok'}). Klopt het?</p>
      <form class="code" id="codef"><label class="sr" for="codein">Startcode van missie ${S.r}, 3 cijfers</label><input id="codein" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="000"><button type="submit" class="btn go groot">Start missie ${S.r}</button></form>
      <p id="codemsg" role="alert">${S.code.vraag ? `Het bord is al bij missie ${S.code.vraag}. <button type="button" class="btn" data-act="spring">Ga mee naar missie ${S.code.vraag}</button>` : S.code.fout ? (S.code.fout > 2 ? 'Klopt niet. Vraag je docent om de noodcode.' : 'Klopt niet. Kijk nog eens op het bord.') : 'De startcode komt op het bord, na de uitleg.'}</p></div></section>`; },
    mis: () => `<section class="vak">${chips()}${S.i === 0 && !ST().los ? gokTerug() : ''}<div class="kaart" id="kaart">${VRM[stap().vorm].html(stap(), ST())}</div><div class="onder">${rollen()}${spiek()}</div></section>`,
    uit: () => uitHtml(), doe: () => doeHtml(), deur: () => deurHtml(), klaarboss: () => klaarHtml(), boss: () => bossHtml(), bosseind: () => bosseindHtml(), terug: () => terugHtml(), eind: () => eindHtml()
  };
  function gokTerug() { const g = K.GOK[S.r - 1], a = S.gok[S.r]; if (!a) return ''; const ok = a.a === g.right; return fb(ok, ok ? `<b>Jullie gok was goed.</b> ${esc(g.ja)}` : a.z ? `<b>Je was zeker, maar...</b> ${esc(g.zeker.replace(/^Je was zeker, maar /, ''))}` : `<b>De gok was mis, dat mag.</b> ${esc(g.ja)}`); }

  // ----- de vormen van de missie: html(stap, stand) en acties -----
  const klaar = (s, st, goed) => { st.af = true; if (goed && S.i !== 'turbo') ster(s.id); };
  const VRM = {
    tikzin: {
      html: (s, st) => { const n = st.n || 0, q = s.vragen[Math.min(n, s.vragen.length - 1)], res = st.res; return `<div class="brief"><div class="blad"><header><span>${esc(s.van)}</span><span>${esc(s.datum)}</span></header>${s.zinnen.map(([id, z]) => `<button type="button" class="z ${(st.gevonden || []).includes(id) ? 'goed' : res && res.v === id && !res.ok ? 'fout' : ''}" data-act="zin" data-v="${id}">${esc(z)}</button>`).join('')}<p class="verz">Wadlicht is verzonnen. De regels zijn echt.</p></div>
        <div class="rechts vak"><p class="kick">Vraag ${Math.min(n + 1, s.vragen.length)} van ${s.vragen.length}</p><h1 class="h2" tabindex="-1">${esc(st.af ? 'Brief gelezen!' : q.q)}</h1>${res ? fb(res.ok, esc(res.ok ? res.q.waarom : res.q.fout), st.af ? 'Verder' : '') : ''}</div></div>`; },
      act: { zin: (s, st, v) => { if (st.af) return; const q = s.vragen[st.n || 0]; if (v === q.goed) { (st.gevonden = st.gevonden || []).push(v); st.res = { ok: 1, v, q }; st.n = (st.n || 0) + 1; goedFlits(); if (st.n >= s.vragen.length) klaar(s, st, !st.mis); } else { st.mis = (st.mis || 0) + 1; st.res = { ok: 0, v, q }; SFX.fout(); } } }
    },
    lijn: {
      Q: s => ({ rows: s.rows, buckets: s.buckets, correct: s.correct, end: '' }), O: { p: 'vl', act: 'lijn', T: { turn: x => `Waar hoort <b>${esc(x)}</b>?`, pickOne: 'Tik op een kaart.', all: 'Alles ligt. Klopt de volgorde?', tray: 'Kaarten', trayEmpty: 'Alle kaarten liggen op de lijn.', line: 'Tijdlijn', here: 'leg hier', move: 'verplaats' } },
      html: (s, st) => { st.line = VORM.lineState(VRM.lijn.Q(s), st.line); return `<div><h1 tabindex="-1">${esc(s.kop)}</h1><p class="rol">${esc(s.uitleg)}</p></div>${VORM.lineHtml(VRM.lijn.Q(s), st.line, VRM.lijn.O)}${st.af ? fb(!st.getoond, `${st.getoond ? '<b>Zo hoort het.</b> ' : ''}${esc(s.goed)}`, 'Verder') : `${st.res ? fb(0, st.res.map(id => esc(s.waarom[id])).join(' ')) : ''}<div class="rij eind"><button type="button" class="btn go" id="lijnok" data-act="lijn-ok">Klopt dit?</button></div>`}`; },
      act: {
        'lijn-pick': (s, st, v) => { if (st.af) return 'niets'; VORM.lineAct(VRM.lijn.Q(s), st.line, 'pick', v); VORM.lineUpdate(VRM.lijn.Q(s), st.line, VRM.lijn.O, null); return 'niets'; },
        'lijn-put': (s, st, v) => { if (st.af) return 'niets'; const mv = VORM.lineAct(VRM.lijn.Q(s), st.line, 'put', v); if (mv) { SFX.tik(); VORM.lineUpdate(VRM.lijn.Q(s), st.line, VRM.lijn.O, mv); } return 'niets'; },
        'lijn-ok': (s, st) => { const r = VORM.lineCheck(VRM.lijn.Q(s), st.line); if (!r.all) { say('Leg eerst alle kaarten.'); st.res = null; const e = $('kaart'); e.classList.remove('schud'); void e.offsetWidth; e.classList.add('schud'); return 'niets'; } if (r.ok) { goedFlits(); klaar(s, st, !st.mis); } else { st.mis = (st.mis || 0) + 1; SFX.fout(); if (st.mis > 1) { st.line.put = Object.assign({}, s.correct); st.getoond = 1; klaar(s, st, false); } else { st.res = r.wrong.slice(0, 2); r.wrong.forEach(id => delete st.line.put[id]); st.line.pick = r.wrong[0]; } } }
      }
    },
    terugdenk: {
      html: (s, st) => `<p class="kick">${esc(s.kop)}</p><h1 tabindex="-1">${esc(s.q)}</h1>${optHtml(s.opties, 'td', { dis: st.a != null, k: v => (st.af ? (v === s.goed ? 'goed' : v === st.a ? 'fout' : '') : v === st.a ? 'aan' : '') })}${st.af ? fb(st.a === s.goed, esc(s.waarom), 'Verder') : st.a != null ? `<div class="rij eind"><p><b>Checker:</b> zeg hardop waarom.</p><button type="button" class="btn geel" id="door" data-act="gezegd">Gezegd</button></div>` : ''}`,
      act: { td: (s, st, v) => { if (st.a != null) return 'niets'; st.a = v; SFX.tik(); }, gezegd: (s, st) => { const ok = st.a === s.goed; klaar(s, st, ok); (ok ? goedFlits : SFX.fout)(); } }
    },
    budget: {
      html: (s, st) => {
        st.in = st.in || {}; const rest = s.kaarten.filter(c => !st.in[c[0]]), som = s.kaarten.reduce((a, c) => a + (st.in[c[0]] === 'in' ? c[2] : st.in[c[0]] === 'uit' ? -c[2] : 0), 0), pick = st.pick || (rest[0] || [])[0]; st.pick = pick;
        const bk = (c, aan, goed) => `<button type="button" class="bk ${aan ? 'aan' : ''} ${goed ? 'goed' : ''}" data-act="bud-pick" data-v="${c[0]}"${goed ? ' disabled' : ''} aria-pressed="${!!aan}"><span>${esc(c[1])}</span><b>${eur(c[2])}</b></button>`;
        return `<div><h1 tabindex="-1">${esc(s.kop)}</h1><p class="rol">${st.af ? 'Alles ligt goed.' : esc(s.uitleg)}</p></div>${rest.length ? `<div class="blad-k">${rest.map(c => bk(c, c[0] === pick)).join('')}</div>` : ''}
        <div class="bud">${s.vakken.map(([v, t]) => `<div class="bvak ${v} ${rest.length ? 'kan' : ''}" data-act="bud-put" data-v="${v}" role="button" tabindex="${rest.length ? 0 : -1}" aria-label="${esc(t)}: leg hier"><b>${esc(t)}</b>${s.kaarten.filter(c => st.in[c[0]] === v).map(c => bk(c, false, true)).join('')}</div>`).join('')}</div>
        <div class="saldo"><span>Houdt Noa over in april?</span><b class="${som < 0 ? 'min' : ''}">${eur(som)}</b></div>${st.af ? fb(true, esc(s.goed), 'Verder') : st.res ? fb(st.res.ok, esc(st.res.x)) : ''}`; },
      act: { 'bud-pick': (s, st, v) => { if (st.in[v]) return 'niets'; st.pick = v; st.res = null; }, 'bud-put': (s, st, v) => { const c = s.kaarten.find(x => x[0] === st.pick); if (!c || st.af) return 'niets'; if (c[3] === v) { st.in[c[0]] = v; st.pick = null; st.res = null; (v === 'in' ? SFX.kassa : SFX.tik)(); if (s.kaarten.every(x => st.in[x[0]])) { klaar(s, st, !st.mis); goedFlits(); } } else { st.mis = (st.mis || 0) + 1; st.res = { ok: 0, x: c[4] }; SFX.fout(); } } }
    },
    wijzer: {
      Q: s => ({ min: s.min, max: s.max, step: s.step, start: s.start, answer: s.answer, unit: '' }), O: { p: 'wz', act: 'wz', label: 'wzkop', T: { less: 'minder inkomen', more: 'meer inkomen' } },
      html: (s, st) => { const v = st.v == null ? s.start : st.v, t = K.toeslag(v), vast = st.vast; return `<div><h1 tabindex="-1">${esc(s.kop)}</h1><p class="verhaal">${esc(s.uitleg)}</p></div>${vast ? '' : `<h2 id="wzkop">${esc(s.vraag)}</h2>`}<div class="wz"><div>${vast ? `<p class="saldo">Nieuwe schatting <b>${eur(v)}</b></p>` : VORM.sliderHtml(VRM.wijzer.Q(s), v, VRM.wijzer.O)}</div><div class="meter"><span>Zorgtoeslag per maand</span><b id="wzt">${eur(t)}</b><progress id="wzp" max="140" value="${t}"></progress></div></div>
        ${!vast ? `${st.res ? fb(0, esc(s.fout)) : ''}<div class="rij eind"><button type="button" class="btn go" id="wzok" data-act="wz-ok">Zet vast</button></div>` : `${st.af ? '' : fb(1, esc(s.goed))}<h2>${esc(s.door.q)}</h2>${optHtml(s.door.opties, 'wz-door', { dis: st.af, k: x => (st.af ? (x === s.door.goed ? 'goed' : x === st.d ? 'fout' : '') : '') }).replace('class="opt"', 'class="opt drie"')}${st.af ? fb(st.d === s.door.goed, esc(s.door.waarom), 'Verder') : ''}`}`; },
      schuif: (s, st, v) => { st.v = VORM.sliderShow(VRM.wijzer.Q(s), v, VRM.wijzer.O); const e = $('wzval'); if (e) e.textContent = eur(st.v); const t = K.toeslag(st.v); if ($('wzt').textContent !== eur(t)) SFX.tik(); $('wzt').textContent = eur(t); $('wzp').value = t; },
      act: { 'wz-step': (s, st, v) => { VRM.wijzer.schuif(s, st, VORM.sliderStep(VRM.wijzer.Q(s), st.v == null ? s.start : st.v, Number(v))); return 'niets'; }, 'wz-ok': (s, st) => { if ((st.v == null ? s.start : st.v) === s.answer) { st.vast = 1; st.res = 0; goedFlits(); } else { st.mis = 1; st.res = 1; SFX.fout(); } }, 'wz-door': (s, st, v) => { st.d = v; const ok = v === s.door.goed; klaar(s, st, ok && !st.mis); (ok ? goedFlits : SFX.fout)(); } }
    },
    bedrag: {
      Q: s => ({ min: s.min, max: s.max, step: s.step, start: s.start, answer: s.answer, unit: '' }), O: { p: 'bd', act: 'bd', label: 'bdkop', T: { less: 'minder', more: 'meer' } },
      html: (s, st) => { const v = st.v == null ? s.start : st.v; return `<div><h1 tabindex="-1">${esc(s.kop)}</h1><p class="verhaal">${esc(s.uitleg)}</p></div><h2 id="bdkop">${esc(s.vraag)}</h2>${st.af ? `<p class="saldo">Dani zelf <b>${eur(s.answer)}</b> Verzekeraar <b>${eur(150)}</b></p>` : VORM.sliderHtml(VRM.bedrag.Q(s), v, VRM.bedrag.O)}${st.af ? fb(!st.getoond, esc(s.goed), 'Verder') : `${st.res ? fb(0, esc(s.fout)) : ''}<div class="rij eind"><button type="button" class="btn go" id="bdok" data-act="bd-ok">Zet vast</button></div>`}`; },
      schuif: (s, st, v) => { st.v = VORM.sliderShow(VRM.bedrag.Q(s), v, VRM.bedrag.O); const e = $('bdval'); if (e) e.textContent = eur(st.v); },
      act: { 'bd-step': (s, st, v) => { VRM.bedrag.schuif(s, st, VORM.sliderStep(VRM.bedrag.Q(s), st.v == null ? s.start : st.v, Number(v))); return 'niets'; }, 'bd-ok': (s, st) => { if ((st.v == null ? s.start : st.v) === s.answer) { goedFlits(); klaar(s, st, !st.mis); } else { st.mis = (st.mis || 0) + 1; st.res = 1; SFX.fout(); if (st.mis > 1) { st.getoond = 1; klaar(s, st, false); } } } }
    },
    veeg: {
      html: (s, st) => { st.q = st.q || s.kaarten.map(c => c[0]); const n = s.kaarten.length - st.q.length, c = s.kaarten.find(x => x[0] === st.q[0]);
        return `<div class="rij"><h1 tabindex="-1">${esc(s.kop)}</h1></div>${st.af ? fb(true, `<b>Alle 5 gesorteerd.</b> ${st.mis ? 'Huisarts en huisartsenpost: geen eigen risico.' : 'In één keer goed!'}`, 'Verder') : `<p class="kick">Kaart ${n + 1} van ${s.kaarten.length}</p>${VORM.swipeHtml({ id: 'vk', head: `<h2>${esc(c[1])}</h2>`, act: 'veeg', left: s.links, right: s.rechts, hint: 'Veeg de kaart of tik op een knop.', hintWide: 'De pijltjes ← en → werken ook.' })}`}${st.res && !(st.af && st.res.ok) ? fb(st.res.ok, esc(st.res.x)) : ''}`; },
      act: { veeg: (s, st, v, el) => { const c = s.kaarten.find(x => x[0] === st.q[0]); if (!c || st.af) return 'niets'; const ok = c[2] === v; VORM.swipeFly($('vk'), v, ok); st.q.shift(); st.res = { ok, x: c[3] }; if (ok) goedFlits(); else { SFX.fout(); st.mis = (st.mis || 0) + 1; } if (!st.q.length) klaar(s, st, !st.mis); } }
    },
    nep: {
      html: (s, st) => { st.raak = st.raak || []; st.misl = st.misl || []; const n = st.raak.length; return `<div class="tw"><div class="tel"><span class="oef">Oefening: dit is nep</span>${s.delen.map(([id, t, , w]) => { const r = st.raak.includes(id), m = st.misl.includes(id); return `<button type="button" class="d ${r ? 'raak' : m ? 'mis' : ''}" data-act="nep" data-v="${id}"${r || m ? ' disabled' : ''}>${esc(t)}${r || m ? `<em>${esc(w)}</em>` : ''}</button>`; }).join('')}</div>
        <div class="vak"><h1 tabindex="-1">${esc(s.kop)}</h1><p class="verhaal">${esc(s.uitleg)}</p><div class="sterren" aria-label="${n} van 3 gevonden">${[0, 1, 2].map(i => `<span class="${i < n ? 'aan' : ''}">●</span>`).join('')}</div>${st.af ? fb(true, esc(s.goed), 'Verder') : ''}</div></div>`; },
      act: { nep: (s, st, v) => { const d = s.delen.find(x => x[0] === v); if (!d || st.af) return 'niets'; if (d[2]) { st.raak.push(v); goedFlits(); } else { st.misl.push(v); SFX.fout(); } if (st.raak.length === 3) klaar(s, st, st.misl.length === 0); } }
    },
    keus: {
      html: (s, st) => { const laat = window.KG.maand(S.k).laat, v = typeof s.verhaal === 'string' ? s.verhaal : laat ? s.verhaal.laat : s.verhaal.op; return `<div class="keus">${window.KG.noa(window.KG.maand(S.k).stress)}<div class="vak"><p class="kick">${esc(s.kop)}</p><p class="verhaal">${esc(v)}</p><h1 tabindex="-1">${esc(s.vraag)}</h1>${optHtml(S.tijd[S.r] ? s.opties.map(o => o.slice(0, 2)) : s.opties, 'keus')}<p class="rol">${S.tijd[S.r] ? 'De missietijd is om. Kies snel samen.' : 'Geen goed of fout. Wel gevolgen.'}</p></div></div>`; },
      act: { keus: (s, st, v) => { st.af = true; S.k[s.nr] = v; S.scr = 'uit'; const vol = M().stappen.filter(x => x.vorm !== 'keus').every(x => S.ster[x.id]); if (S.r === 1 || vol) { SFX.fanfare(); setTimeout(() => feest(vol ? 34 : 18), 80); } else SFX.kassa(); } }
    },
    chat: { // twee berichten voor de ster, daarna twee moeilijke voor wie nog tijd heeft
      html: (s, st) => { const n = Math.min(st.n || 0, s.berichten.length - 1), b = s.berichten[n], a = st.a, laatst = n >= s.berichten.length - 1; const goed = b.opties.find(o => o[0] === b.goed); return `<p class="kick">${n < 2 ? `Turbo · bericht ${n + 1} van 2` : `Extra moeilijk · ${n - 1} van ${s.berichten.length - 2}`}</p><h1 tabindex="-1">${esc(s.kop)}</h1><div class="chat"><p class="bub"><b>${esc(b.wie)}</b>${esc(b.wat)}</p>${a != null ? `<p class="bub ik"><b>Noa</b>${esc(goed[1])}</p>` : ''}</div>${a == null ? `<h2>Wat antwoordt Noa?</h2>${optHtml(b.opties, 'chat')}` : fb(a === b.goed, esc(b.waarom), laatst ? 'Klaar' : n === 1 ? 'Nog een moeilijke' : 'Volgend bericht', laatst ? 'uitweer' : 'chatdoor')}${a != null && n >= 1 && !laatst ? '<div class="rij eind"><button type="button" class="btn stil" data-act="uitweer">Stoppen met de Turbo</button></div>' : ''}`; },
      act: { chat: (s, st, v) => { const n = st.n || 0, b = s.berichten[n]; st.a = v; if (v !== b.goed) { if (n < 2) st.mis = 1; SFX.fout(); } else goedFlits(); if (n === 1) { st.af = true; S.turbo[S.r] = st.mis ? 'af' : 'ster'; } }, chatdoor: (s, st) => { st.n = (st.n || 0) + 1; st.a = null; } }
    }
  };

  // ----- na een missie: wat deed de keuze? -----
  function uitHtml() {
    const s = M().stappen.find(x => x.vorm === 'keus'), v = S.k[S.r], m = window.KG.maand(S.k), g = s.gevolg[v], tx = Array.isArray(g) ? g : m.laat ? g.laat : g.op, eigen = M().stappen.filter(x => x.vorm !== 'keus').map(x => x.id), n = eigen.filter(id => S.ster[id]).length, tijd = PROEF || (!S.tijd[S.r] && left() > 45), t = S.turbo[S.r];
    const volg = S.r < 3 ? [`Naar gok ${S.r + 1}`, 'naargok'] : ['Naar Doe het nu', 'naardoe'];
    return `<section class="vak"><p class="kick">Missie ${S.r} klaar · zo staat Noa ervoor op ${esc(m.datum)}</p><div class="kaart"><div class="uitk"><div>${window.KG.lijn(m, S.r === 1 ? window.KG.maand({ 1: v, 2: 'a' }) : null)}</div><div class="vak"><h1 tabindex="-1">${m.saldo < 0 ? 'Noa komt geld tekort' : m.stress >= 4 ? 'Noa heeft veel stress' : m.stress >= 3 ? 'Het is krap' : 'Noa redt het'}</h1><ul>${tx.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="sterren" aria-label="${n} van ${eigen.length} sterren">${eigen.map((_, i) => `<span class="${i < n ? 'aan' : ''}">★</span>`).join('')}</div></div></div></div>
      ${tijd && !t ? `<div class="rij eind"><button type="button" class="btn" data-act="${volg[1]}">${volg[0]}</button><button type="button" class="btn geel" id="door" data-act="turbo">Tijd over: Turbo</button></div>` : `${t && tijd ? '<div class="coach"><p><b>Word coach.</b> Loop naar een tweetal dat nog bezig is. Stel een vraag, zeg het antwoord niet voor.</p></div>' : ''}<div class="rij eind"><button type="button" class="btn go" id="door" data-act="${volg[1]}">${volg[0]}</button></div>`}</section>`;
  }
  const doeHtml = () => '', deurHtml = () => '', klaarHtml = () => '', bossHtml = () => '', bosseindHtml = () => '', terugHtml = () => '', eindHtml = () => '';

  // ----- tekenen -----
  function render(focus) {
    document.body.classList.toggle('baas', ['klaarboss', 'boss', 'bosseind'].includes(S.scr)); document.body.dataset.scr = S.scr;
    kop.innerHTML = kopHtml(); app.innerHTML = SCH[S.scr]() + `<div class="voet"><button type="button" data-act="opnieuw">Opnieuw beginnen</button></div>`;
    const m = window.KG.maand(S.k); if (vorigSaldo !== null && vorigSaldo !== m.saldo) $('ksaldo').classList.add('bump'); vorigSaldo = m.saldo;
    VORM.sliderPlace(app); const sl = app.querySelector('.vs-range'); if (sl) { const st = ST(); if ($('wzval')) $('wzval').textContent = eur(Number(sl.value)); if ($('bdval')) $('bdval').textContent = eur(Number(sl.value)); app.querySelectorAll('.vs-ends span').forEach(e => { e.textContent = eur(Number(e.textContent)); }); void st; }
    const d = $('door'); if (d && focus !== false) d.focus({ preventScroll: false }); else if ($('codein')) $('codein').focus(); else if (focus === 'top') { const h = app.querySelector('h1'); if (h) h.focus({ preventScroll: true }); scrollTo(0, 0); }
    save();
  }
  const naar = (scr, r) => { S.scr = scr; if (r) S.r = r; SFX.woesj(); render('top'); };
  function startMis(n, sec) { S.r = n; S.scr = 'mis'; S.i = 0; S.t0 = now() - sec * 1000; S.code = { x: '', fout: 0 }; if (!S.gok[n]) S.gok[n] = null; SFX.klap(); render('top'); }
  function verder() { const s = stap(); if (S.i === 'turbo') { S.scr = 'uit'; return render('top'); } if (S.i < M().stappen.length - 1) S.i++; void s; render('top'); }
  // De tijd is om: geen straf. Alleen de keuze voor Noa komt nog, zonder klok; daarna gaat het tweetal mee met het bord.
  function tijdOm() { if (S.tijd[S.r]) return; S.tijd[S.r] = 1; SFX.gong(); if (S.k[S.r]) S.scr = 'uit'; else S.i = M().stappen.findIndex(x => x.vorm === 'keus'); say('De tijd is om.'); render('top'); }

  // ----- acties -----
  const ACT = {
    sync: () => { S.sync = 1; render(false); $('syncin').focus(); },
    snd: () => { S.snd = !S.snd; G.aan = S.snd; if (S.snd) SFX.goed(); render(false); }, opnieuw: () => { if (confirm('Alles van dit tweetal wissen en opnieuw beginnen?')) { S = Object.assign(NIEUW(), { snd: S.snd }); render('top'); } },
    start: () => naar('gok', 1), gok: v => { S.gok[S.r] = { a: Number(v) }; SFX.tik(); render(false); const z = app.querySelector('[data-act="zeker"]'); if (z) z.focus(); },
    zeker: v => { S.gok[S.r].z = Number(v); S.sc = 0; naar('kijk'); }, scdoor: () => { if (S.sc < K.BRIEF[S.r - 1].scenes.length - 1) { S.sc++; render('top'); } else startMis(S.r, 0); }, spring: () => startMis(S.code.vraag, S.code.sec),
    door: verder, turbo: () => { S.scr = 'mis'; S.i = 'turbo'; render('top'); }, uitweer: () => { S.scr = 'uit'; render('top'); }, naargok: () => naar('gok', S.r + 1), naardoe: () => naar('doe')
  };
  function doe(act, v, el) {
    if (ACT[act]) return ACT[act](v, el);
    if (S.scr === 'mis') { const s = stap(), a = VRM[s.vorm].act[act]; if (a) { const st = ST(); st.los = 1; const scr = S.scr; if (a(s, st, v, el) !== 'niets') render(S.scr !== scr ? 'top' : undefined); else save(); } }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act]'); if (!b || b.disabled) return; doe(b.dataset.act, b.dataset.v, b); });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'syncf') { const z = window.KG.zoek($('syncin').value.trim()); if (z && z.n === S.r && !K.NOOD.includes(Number($('syncin').value))) S.t0 = now() - z.sec * 1000; S.sync = 0; return render(false); } if (e.target.id !== 'codef') return; const x = $('codein').value.trim(), z = window.KG.zoek(x); S.code.vraag = 0;
    if (z && z.n === S.r) return startMis(z.n, z.sec); if (z && z.n > S.r) { S.code.vraag = z.n; S.code.sec = z.sec; } else S.code.fout++; SFX.fout(); render(false); $('codein').parentElement.classList.add('schud'); });
  document.addEventListener('input', e => { if (e.target.classList.contains('vs-range') && S.scr === 'mis') { const s = stap(); VRM[s.vorm].schuif(s, ST(), Number(e.target.value)); save(); } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { const b = e.target.closest && e.target.closest('.bvak.kan'); if (b && e.target === b) { e.preventDefault(); doe('bud-put', b.dataset.v, b); } return; }
    if (e.target.matches && e.target.matches('input')) return;
    const veeg = app.querySelector('.vf-bl'); if (veeg && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); (e.key === 'ArrowLeft' ? veeg : app.querySelector('.vf-br')).click(); return; }
    if (/^[1-4]$/.test(e.key)) { const o = app.querySelectorAll('.opt .o:not([disabled])')[Number(e.key) - 1]; if (o) o.click(); }
  });
  VORM.swipeInit(app, v => doe('veeg', v)); VORM.lineInit(app, (row, b) => { if (S.scr !== 'mis') return; const s = stap(), st = ST(); if (s.vorm !== 'lijn' || st.af) return; VORM.lineAct(VRM.lijn.Q(s), st.line, 'pick', row); doe('lijn-put', b); });
  setInterval(() => { if (S.scr === 'mis' || S.scr === 'uit') { if (PROEF || !S.t0) return; const l = left(), e = $('klok'); if (e && !S.sync) { e.textContent = mmss(l); e.classList.toggle('laag', l <= 30); } if (l <= 0 && !S.tijd[S.r]) tijdOm(); } }, 250);
  window.KVLES = { S: () => S, zet: x => { Object.assign(S, x); render('top'); }, render, ACT, SCH, naar, PROEF, K, fb, optHtml, kopHtml, sterren, shuffle, app, save, say, extra: o => { Object.assign(SCH, o.SCH); Object.assign(ACT, o.ACT); } };
  render('top');
})();
