/* Opnieuw, Yara: het leerlingscherm. Volgorde: proloog, klascode, startcheck, de lus (deel 1 tot 4), klasjaar, wekker, eindcheck, mening, eigen dag.
   De regels van de lus staan in regels.js, de zinnen in de lesdata, de tekeningen in beeld.js. S is alles wat bewaard wordt. */
(function () {
  'use strict';
  const Y = window.Y, { L, D, T, R, LOG, esc, vast, vul, van, snd } = Y, B = window.Beeld, S0 = B.S, K = D.klasT;
  const FP = L.lessonVersion + '|' + D.tijd.delen.join('-'), TTL = 60 * 60000, STIL = 6 * 60000, STIL2 = 14 * 60000, NUMMER = K.nummer;
  const CODE = L.kast.order.map(id => L.rooms.find(r => r.id === id).digit).join('');
  let S, el = {}, toneel, bezig = false, klok = 0, tikker = 0, toets = false, getekend = 0, spoor = [], stand = {}, bordje = null, laatsteTik = 0, muziek = 0;

  /* ---------- stand ---------- */
  const vers = () => ({ v: 1, scherm: 'proloog', stap: 0, keus: '', klas: Y.urlKlas, link: !!Y.urlKlas, begin: 0, run: null, g: null, kj: null, wk: null, fout: '', vraag2: '' });
  function bewaar() { if (S.solo) return; laatsteTik = Y.nu(); const x = JSON.parse(JSON.stringify(S)); Y.lokaal.zet('les', { fp: FP, at: Y.nu(), S: x }); if (S.run) Y.tab.zet('bezig', S.run.sessie); }
  function laad() {
    const x = Y.lokaal.lees('les'); if (!x || x.fp !== FP || !x.S || x.S.v !== 1 || !(Y.nu() - x.at < TTL && x.at <= Y.nu() + 60000)) return null;
    if (Y.urlKlas && x.S.klas !== Y.urlKlas) return null; // een link met een andere klascode: de volgende klas
    if (!x.S.run && x.S.scherm === 'proloog') return null;
    const zelfde = x.S.run ? Y.tab.lees('bezig') === x.S.run.sessie : false;
    return { S: x.S, zelfde, oud: Y.nu() - x.at > stil(x.S) };
  }
  const stil = s => ['eigen', 'mening', 'klaar'].includes(s.scherm) ? STIL2 : STIL; // zo lang niets gedaan: dan vraagt de laptop of er een nieuw tweetal zit
  const run = () => S.run, g = () => S.g;
  const sinds = () => run() && run().t0 ? Math.round((Y.nu() - run().t0) / 1000) : 0;
  const plog = (type, data) => Y.plog(run(), type, data);
  function leeg() { const s = g(); if (!s) return; for (const e of s.post.splice(0)) plog(e.type, e.data); if (s.fase) { /* niets */ } }

  /* ---------- het kader ---------- */
  function kader() {
    Y.$('#app').innerHTML = `<div id="spel" class="spel"><header class="balk"><h1>${esc(T.naam)}</h1><p id="deel"></p><div id="teller"></div><div id="dromen"></div><div id="cijfers"></div><button class="klein" id="geluid" type="button"></button><button class="klein" id="naarklas" type="button" hidden>${esc(K.knop)}</button></header>
      <div class="toneel" id="toneel"><div class="beeld"></div><div class="over"></div></div>
      <section class="paneel" aria-label="Wat nu"><div id="tekst" aria-live="polite"><p id="wie"></p><p id="zin"></p><p id="sub"></p></div><div id="knoppen"></div></section><div id="strook" class="strook" aria-hidden="true"></div></div><div id="blad" class="blad" hidden></div>`;
    ['spel', 'toneel', 'wie', 'zin', 'sub', 'knoppen', 'strook', 'blad', 'deel', 'teller', 'dromen', 'cijfers'].forEach(k => { el[k] = Y.$('#' + k); });
    toneel = new Y.Toneel(el.toneel);
    if (Y.tab.lees('stil')) window.Geluid.zet(true);
    Y.$('#geluid').onclick = () => { window.Geluid.zet(!window.Geluid.uit); Y.tab.zet('stil', window.Geluid.uit ? 1 : null); if (window.Geluid.uit) Y.stil(); balk(); if (!window.Geluid.uit) snd('tik'); };
    Y.$('#naarklas').onclick = () => { if (!bezig) { S.terug = S.scherm; S.scherm = 'nummer'; S.fout = ''; toon(); } };
  }
  const cijferLijst = s => L.kast.order.map(id => s && s.cijfers[id] ? L.rooms.find(r => r.id === id).digit : '');
  function balk() {
    const s = g(), in3 = s && s.deel < 4 && S.scherm === 'lus';
    el.deel.textContent = in3 ? `Deel ${s.deel} van 3` : S.scherm === 'proloog' ? T.doel : '';
    const n = s ? s.lus : 0; el.teller.innerHTML = s && S.scherm === 'lus' ? `<svg viewBox="-4 -4 ${Math.ceil(Math.min(15, n) / 5) * 92 - (Math.min(15, n) % 5 ? 0 : 24)} 56" aria-hidden="true">${B.streepjes(Math.min(15, n), 4, 0, '#ffd447').replaceAll('62)', '0)')}</svg><span id="oktober">${Y.smal() ? 'okt.' : 'oktober nr.'} ${n}</span>` : '';
    const rij = D.dromen[S.klas ? Y.setVan(S.klas) : 'A'];
    el.dromen.innerHTML = (S.scherm === 'proloog' && S.stap < 6) ? '<span></span><span></span><span></span>' : S.scherm === 'lus' || S.scherm === 'proloog' ? rij.map(r => { const w = s ? s.jaren[r] : 0; return `<span class="${w === 3 ? 'goud' : w ? 'heel' : ''}" role="img" aria-label="${esc(D.wensen[r].naam)}: ${w === 3 ? 'gouden jaar' : w ? 'heel jaar' : 'nog niet heel'}">${s ? B.icoon(r) : ''}</span>`; }).join('') : '';
    el.cijfers.innerHTML = s && Object.keys(s.cijfers).length && S.scherm === 'lus' ? `<span role="img" aria-label="Cijfers van de wekker: ${cijferLijst(s).map(x => x || 'nog niet').join(', ')}">${B.klokje(cijferLijst(s))}</span>` : '';
    el.spel.classList.toggle('metcijfers', !!el.cijfers.innerHTML); const b = Y.$('#geluid'), u = window.Geluid.uit; b.setAttribute('aria-label', u ? 'Geluid aan' : 'Geluid uit'); b.innerHTML = Y.luidspreker(u);
    const k = Y.$('#naarklas'); k.hidden = !(S.scherm === 'lus' && sinds() > 540); el.spel.classList.toggle('metklas', !k.hidden); k.classList.toggle('roept', !!(run() && (run().straks || (s && s.deel === 4)))); // geel: dit tweetal kan naar het klasjaar
  }
  function zeg(wie, zin, sub, label) { el.wie.className = label ? 'label' : ''; el.wie.textContent = vast(wie); el.zin.textContent = vast(zin); el.sub.textContent = vast(sub); }
  function knoppen(a) { // a: [{ t, f, kl, link, na, aan, id }]
    el.knoppen.innerHTML = ''; el.knoppen.className = a.filter(k => !k.link).length === 2 ? 'twee' : a.filter(k => !k.link).length === 3 ? 'drie3' : '';
    a.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.className = k.link ? 'link' : 'k ' + (k.kl || ''); if (k.id) b.id = k.id; b.innerHTML = (k.pre || '') + `<span>${esc(k.t)}</span>`; b.disabled = !!k.uit; if (k.aan != null) b.setAttribute('aria-pressed', !!k.aan);
      b.onclick = e => { e.stopPropagation(); if (!b.disabled) k.f(b); };
      if (k.na && !Y.kalm) { b.disabled = true; setTimeout(() => { b.disabled = false; if (toets && document.activeElement === document.body) b.focus({ preventScroll: true }); }, k.na); }
      el.knoppen.append(b); });
  }
  function focus() { if (!toets) return; const f = toneel.over.querySelector('button:not([disabled]),input') || el.knoppen.querySelector('button:not([disabled])'); if (f) f.focus({ preventScroll: true }); }
  const teken = (t, kl) => toneel.teken(t, kl), laag = h => toneel.laag(h), strook = (a, b, c) => Y.strook(el.strook, a, b, c);
  const scene = (t, kl) => { teken(t, kl); spoor.push(t); if (spoor.length > 8) spoor.shift(); };
  function kaarten(opties, f, kl = '') { // grote keuzekaarten in beeld
    laag(`<div class="keuzes ${kl}">${opties.map((o, i) => `<button type="button" class="keus v${i % 3}" data-v="${esc(o.v)}">${o.icoon || ''}<span>${esc(o.t)}</span></button>`).join('')}</div>`);
    toneel.over.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => f(b.dataset.v, b); });
  }
  const blad = h => { el.spel.hidden = true; el.blad.hidden = false; el.blad.innerHTML = h; el.blad.scrollTop = 0; scrollTo(0, 0); };
  const podium = () => { el.spel.hidden = false; el.blad.hidden = true; el.blad.innerHTML = ''; };
  Y.blad = blad;

  /* ---------- welk scherm ---------- */
  const SCHERM = {};
  function toon() {
    clearTimeout(klok); clearInterval(muziek); if (bordje) { bordje.remove(); bordje = null; } getekend = Y.nu();
    document.body.dataset.scherm = S.scherm; document.body.dataset.fase = S.scherm === 'lus' ? g().fase : '';
    if (['code', 'check', 'mening', 'eigen', 'klaar', 'verder'].includes(S.scherm)) { SCHERM[S.scherm](); } else { podium(); balk(); laag(''); SCHERM[S.scherm](); focus(); }
    if (S.scherm !== 'verder') bewaar();
  }
  const naar = (scherm, extra) => { Object.assign(S, { scherm }, extra || {}); toon(); };

  /* ---------- proloog: de lus uitleggen door hem te beleven, zonder één woord over studeren ---------- */
  SCHERM.proloog = () => {
    const i = S.stap, P = T.proloog[i], nr = [1, 1, 2, 2, S.keus === 'kat' ? 1 : 3, 3, 4][i];
    teken(S0.kamer({ lus: nr, jaren: {}, wakker: P.beeld === 'slaap' ? 0 : 1 })); strook(-1);
    zeg(P.wie || '', P.zin || P[S.keus] || P.glas, P.sub || '');
    const door = k => { if (bezig) return; window.Geluid.mag = true; if (!S.begin) S.begin = Y.nu(); if (k) S.keus = k; snd(P.beeld === 'slaap' ? 'klap' : 'blad');
      if (i === 6) return naar('code'); bezig = true; el.toneel.classList.add(P.beeld === 'slaap' ? 'schok' : 'nacht'); setTimeout(() => { bezig = false; S.stap++; toon(); if (T.proloog[S.stap].beeld === 'slaap') snd('wekker'); else if (P.beeld === 'slaap') { snd('deuntje'); Y.stem('proloog-' + (S.stap === 1 ? 1 : S.stap === 3 ? 2 : 3)); } }, Y.kalm ? 30 : P.beeld === 'slaap' ? 180 : 620); };
    knoppen(P.keuzes ? P.keuzes.map(([v, t], n) => ({ t, kl: n ? 'blauw' : 'hoofd', f: () => door(v) })) : [{ t: P.knop, kl: 'hoofd', f: () => door() }].concat(i && i < 6 ? [{ t: 'Overslaan', link: 1, f: () => { S.stap = 5; door(); } }] : []));
    toneel.beeld.onclick = P.keuzes ? null : () => { if (Y.nu() - getekend > Y.RUST) door(); };
  };

  /* ---------- klascode ---------- */
  const kop = (extra = '') => `<header class="bladkop"><b class="merk">${esc(T.naam)}</b>${extra}</header>`;
  const klasTag = () => S.klas ? `<p class="klastag">Klascode <b>${esc(S.klas)}</b></p>` : '';
  const deelt = () => S.run ? Y.logt(S.run.klas) : S.klas ? Y.logt(S.klas) : LOG.on() && Y.params.get('log') !== '0'; // zonder klascode gaat er niets weg, dus dan ook geen vragen 'voor Escape 18'
  SCHERM.code = () => {
    blad(`${kop()}<form class="papier smal" id="codef" novalidate><h2 tabindex="-1">Klascode</h2>${S.link && S.klas ? `<p class="grootcode" id="klasvast">${esc(S.klas)}</p>` : `<label for="klas">De klascode staat op het bord.</label><input id="klas" name="klas" class="codevak" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(S.typ || '')}"${S.fout ? ' aria-invalid="true" aria-describedby="klaserr"' : ''}>`}
      ${S.fout ? `<p class="fout" id="klaserr" role="alert">${esc(S.fout)}</p>` : ''}<button class="k hoofd" type="submit" id="codego">Naar de startcheck</button>${S.link && S.klas ? '' : '<button class="link" type="button" id="zonder">Zonder klascode</button>'}
      <p class="noot">Je docent heeft gekozen of de klas antwoorden zonder namen deelt.${deelt() ? ' Escape 18 bewaart alleen welke antwoorden de klas kiest, nooit namen.' : ''} <a href="../privacy.html">Lees meer over privacy</a></p></form>`);
    const f = Y.$('#codef'), inp = Y.$('#klas'); if (inp) inp.focus({ preventScroll: true }); else Y.$('#codego').focus({ preventScroll: true });
    f.onsubmit = e => { e.preventDefault(); if (inp) { const k = Y.klasNorm(inp.value); S.typ = k;
      if (!LOG.validCode(k) || (!Y.klasOk(k) && S.vraag2 !== k)) { S.vraag2 = LOG.validCode(k) ? k : ''; S.fout = LOG.validCode(k) ? `Staat ${k} echt op het bord? Kijk nog eens. Klopt het? Tik dan weer.` : 'Deze code klopt niet. Kijk nog eens op het bord.'; return toon(); } S.klas = k; }
      S.fout = ''; start(); };
    const z = Y.$('#zonder'); if (z) z.onclick = () => { S.klas = ''; S.fout = ''; start(); };
  };
  function start() {
    const munt = new Uint8Array(1); crypto.getRandomValues(munt);
    S.run = { sessie: LOG.newSession(), klas: S.klas || 'GEEN', vormen: munt[0] & 1 ? ['B', 'A'] : ['A', 'B'], t0: 0, eind: 0, chk: { start: null, end: null }, kl: {}, conf: {}, fb: { fun: 0, learned: 0, hard: '', sent: false }, slot: false, klaar: false };
    S.g = R.nieuw(Y.setVan(S.klas)); Y.tab.zet('eigen', null);
    plog('start', { variant: L.variant, lang: 'nl' }); naar('check', { fase: 'start', fout: '' });
  }

  /* ---------- start- en eindcheck: vragen, volgorde, zekerheid en event gelijk aan versie 1.3b ---------- */
  const ZAAD = (() => { let v = ''; try { v = sessionStorage.getItem('e18-ord') || ''; } catch (e) { /* uit */ } if (!v) { v = Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem('e18-ord', v); } catch (e) { /* uit */ } } return v; })();
  function volgorde(Q) { // de antwoorden in een vaste, geschudde volgorde per tabblad (zelfde rekenwijze als 1.3b)
    let h = 2166136261; for (const c of ZAAD + ':' + Q.id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const r = () => { h = (h + 0x6D2B79F5) >>> 0; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const o = Q.options.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o;
  }
  SCHERM.check = () => {
    const eind = S.fase === 'end', vorm = run().vormen[eind ? 1 : 0], qs = L.check[vorm], kl = run().kl, cf = run().conf;
    const zeker = Q => eind ? `<fieldset class="conf"><legend>Hoe zeker zijn jullie? <small>Niet verplicht.</small></legend><div class="confrij">${['Gok', 'Een beetje', 'Heel zeker'].map((x, i) => `<label class="opt"><input type="radio" name="k-${Q.id}" value="${i + 1}"${cf[Q.id] === i + 1 ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>` : '';
    blad(`${kop(klasTag())}<div class="papier check"><p class="etiket">${eind ? 'Eindcheck' : 'Startcheck'}</p><h2 tabindex="-1" id="checkh">${eind ? 'Wat weet je nu?' : 'Wat weet je al?'}</h2>
      <p>${eind ? 'Nu een paar andere vragen. Daarna zien jullie wat er goed was, voor en na.' : 'Beantwoord deze vragen samen, voordat jullie Yara helpen. Jullie zien nog niet wat goed is. Gok gerust.'}</p>${eind ? '' : `<p>${esc(L.startLine)}</p>`}
      <form data-form="check" data-phase="${eind ? 'end' : 'start'}" data-f="${vorm}" novalidate>${qs.map((Q, i) => `<fieldset class="vraag"><legend>${i + 1}. ${esc(Q.prompt)}</legend>${volgorde(Q).map(([id, x]) => `<label class="opt"><input type="radio" name="c-${Q.id}" value="${esc(id)}"${kl[Q.id] === id ? ' checked' : ''}><span>${esc(x)}</span></label>`).join('')}${zeker(Q)}</fieldset>`).join('')}
      ${S.fout ? `<p class="fout" id="chkerr" role="alert" tabindex="-1">${esc(S.fout)}</p>` : ''}<button class="k hoofd" type="submit">Klaar</button></form></div>`);
    const f = Y.$('form[data-form="check"]');
    f.onchange = e => { const [t, id] = [e.target.name.slice(0, 1), e.target.name.slice(2)]; if (t === 'c') kl[id] = e.target.value; else cf[id] = parseInt(e.target.value, 10); bewaar(); };
    f.onsubmit = e => { e.preventDefault(); if (qs.some(Q => !kl[Q.id])) { S.fout = 'Kies bij elke vraag een antwoord.'; toon(); const x = Y.$('#chkerr'); x.focus(); x.scrollIntoView({ block: 'center' }); return; } klaarCheck(eind ? 'end' : 'start', vorm, qs); };
    if (S.fout) return; Y.$('#checkh').focus({ preventScroll: true });
  };
  function klaarCheck(phase, form, qs) {
    const r = run(), a = r.kl, c = r.conf, items = qs.map(Q => Object.assign({ q: Q.id, right: a[Q.id] === Q.correct }, { choice: String(a[Q.id]) }, c[Q.id] ? { conf: c[Q.id] } : {}, Q.control ? { ctl: true } : {}));
    const score = items.filter((x, i) => x.right && !qs[i].control).length, max = qs.filter(Q => !Q.control).length;
    r.chk[phase] = { form, score, max, ans: Object.assign({}, a) }; r.kl = {}; r.conf = {}; S.fout = '';
    plog('check', Object.assign({ phase, form, score, max, items }, phase === 'start' ? { ceil: score === max } : {}));
    if (phase === 'start') { // de klok van het tweetal: wie later klaar was dan 5:30 na de eerste tik, krijgt iets kortere delen
      r.t0 = Y.nu(); const laat = S.begin ? (r.t0 - S.begin) / 1000 - D.tijd.laat : 0, m = laat > 0 && laat < 480 ? Math.max(.55, 1 - laat / D.tijd.delen[2]) : 1; r.grens = D.tijd.delen.map(x => Math.round(x * m));
      LOG.flush(); naar('lus'); snd('wekker');
    } else { r.eind = sinds(); plog('end', { sec: r.eind }); LOG.flush(); r.klaar = true; naar('mening'); }
  }

  /* ---------- één stap in de lus ---------- */
  async function zet(act, val) {
    if (bezig || !g()) return; bezig = true; clearTimeout(klok); const s = g(), f = s.fase, w0 = s.leven && s.leven.w;
    if ((f === 'kal' || f === 'kal2') && (act === 'wacht' || act === 'spring')) { snd('blad'); const b = toneel.beeld.querySelector('.blad-k'); if (b) b.classList.add('af'); await Y.wacht(280); }
    if (f === 'wekker') { snd('klap'); await Y.wacht(60); }
    if (f === 'uitleg') await terugspoelen();
    const mis0 = s.leven && s.leven.mis, ken0 = s.ken.knop;
    R.doe(s, act, val, Y.nu()); const k = f + (['sept', 'heel'].includes(f) ? w0 : ''); if (s.fase !== f) s.gezien[k] = (s.gezien[k] || 0) + 1;
    const n = s.fase;
    if (n === 'kal' && (act === 'wacht' || act === 'spring')) snd('hart', s.leven.p - 1); else if (n === 'kal2' && act === 'wacht') snd('hart', s.leven.p2); else if (n === 'dejavu') snd('dejavu'); else if (n === 'mail') snd('tril'); else if (n === 'zomer') snd('deur'); else if (n === 'sept') snd('goed'); else if (f === 'wekker') snd('deuntje');
    else if (!['zoek', 'uitleg', 'bewijs', 'spoor', 'spooruit', 'sami', 'ldeur', 'lkal'].includes(f)) snd('tik');
    if (f === 'zoek') snd(n === 'uitleg' ? (s.leven.zelf ? 'raak' : 'mis') : s.leven.mis > mis0 ? 'mis' : 'tik');
    let fl = '', rood = 0;
    if (f === 'bewijs') { if (s.ken.mail && n !== 'breuk') { snd('raak'); fl = D.mailRaak[val]; } else snd('mis'); }
    if (f === 'knop' && !ken0 && s.ken.knop) fl = T.knop.goed;
    if (f === 'snel') { if (s.laatst.snel) { snd('raak'); fl = T.snel.goed; } else { snd('mis'); rood = 1; fl = vul(T.snel.fout, { r: D.briefjes[s.laatst.regel + '-deur'][1] }); } }
    leeg(); toon(); if (fl) toneel.flits(fl, rood);
    await Y.wacht(140); bezig = false;
  }
  async function terugspoelen() {
    Y.stil(); snd('scheur'); Y.$$('.helft').forEach(h => { h.classList.remove('weg'); h.classList.add('val'); }); laag(''); await Y.wacht(320);
    snd('terug'); toneel.ruim(); el.toneel.className = 'toneel spoelen'; zeg('', T.terug, ''); knoppen([]);
    const oud = spoor.slice(-6).reverse(), n = 7; for (let i = 0; i < n; i++) { if (oud.length) toneel.beeld.innerHTML = B.svg(oud[i % oud.length]); strook(Math.round(20 - 20 * i / (n - 1))); await Y.wacht(100); }
    spoor = [];
  }
  function auto(ms) { const s = g(), f = s.fase; klok = setTimeout(() => { if (S.scherm === 'lus' && g() === s && s.fase === f) zet('ok'); }, ms); }
  const wens = () => D.wensen[g().leven.w], label = () => `${wens().naam} (${wens().soort})`;
  const verder = (t = 'Verder', kl = 'hoofd') => [{ t, kl, f: () => zet('ok') }];
  const grap = () => g().lus + 3, blad1 = () => R.kal(g())[Math.min(g().leven.p, 7)], blad2 = () => R.kal2(g())[Math.min(g().leven.p2, 4)];
  const maand = () => { const l = g().leven; return !l ? 0 : l.soort === 2 ? (l.p2 === 99 ? 21 : blad2().m) : l.p === 99 ? 9 : blad1().m; };

  const F = {
    wekker() {
      const s = g(), br = s.open && s.deel > 1 ? T.brug['d' + s.deel] : null;
      if (br) {
        const heel = s.deel === 2 ? !s.rij.length : s.deel === 3 ? s.hbo : !s.rij.length && s.hbo;
        teken(S0.wekkers({ cijfers: cijferLijst(s), rinkel: 1 })); strook(0); zeg('Maandag 5 oktober 2026', heel ? br.heel : br.half, br.sub); snd('slot');
        const vierde = s.deel === 4 ? R.naar4(s) : '';
        return knoppen([{ t: s.deel < 4 ? `Naar deel ${s.deel}` : vierde === 'sami' ? 'Help Sami' : vierde === 'droom' ? `Repareer ${D.wensen[s.rij[0]].naam}` : 'Repareer het hbo-jaar', kl: 'hoofd', na: 500, f: () => zet('uit') }]);
      }
      scene(S0.kamer({ lus: grap(), jaren: s.jaren, wakker: 0 })); strook(0); if (s.lus > 1) snd('wekker');
      zeg('07.00 uur', van(T.wekker, s.lus), s.dubbel ? T.dubbel : s.lus === 1 ? T.doel + '.' : T.wissel); s.dubbel = 0;
      knoppen([{ t: 'Zet de wekker uit', kl: 'hoofd', f: () => zet('uit') }].concat(s.lus === 1 ? [{ t: K.later, link: 1, id: 'later', f: () => { S.terug = 'lus'; naar('nummer', { fout: '' }); } }] : []));
    },
    droom() { const s = g(), w = wens(), weer = s.keer[s.leven.w] > 1; scene(S0.kamer({ lus: grap(), jaren: s.jaren, wakker: 1 })); strook(0); zeg(s.lus < 9 ? van(T.wakker, s.lus) : '', '"' + (weer ? w.weer : w.zin) + '"', weer ? label() : w.uit); knoppen(verder('Doen!')); },
    kal() { const s = g(), p = s.leven.p, b = blad1(), z = T.kal, eerst = s.lus === 1, keer = (s.gezien.kal || 0) + 1, sprong = p < R.SPRONG && s.lus > 1; scene(S0.kal({ t: b.d, sub: b.w, stap: p, z: b.z, d: s.leven.w, smal: Y.smal() })); strook(b.m);
      if (!p) zeg(label(), eerst ? z.eerst : z.weer, s.leven.hulp ? vul(z.hulp, { r: D.briefjes[wens().regel + '-deur'][1] }) : eerst ? z.eerstSub : van(b.q, keer), 1); else zeg(label(), '"' + van(b.q, keer) + '"', '', 1);
      knoppen([{ t: z.wacht, kl: 'blauw', f: () => zet('wacht') }, { t: z.nu, kl: 'hoofd', f: () => zet('nu') }].concat(sprong ? [{ t: vul(z.spring, { m: R.kal(s)[R.SPRONG].d.split(' ')[1] }), link: 1, id: 'spring', f: () => zet('spring') }] : [])); },
    deur() { const b = blad1(), z = T.deur; scene(S0.deur({})); strook(b.m); zeg(label(), z.q, g().lus === 1 ? z.sub : `Het is ${b.w} ${b.d}.`, 1);
      knoppen([{ t: z.link, kl: 'blauw', f: () => zet('kies', 'link') }, { t: z.school, kl: 'hoofd', f: () => zet('kies', 'school') }, { t: z.terug, link: 1, f: () => zet('terug') }]); },
    kaart() { const s = g(), l = s.leven, z = T.kaart, b = l.p === 99 ? null : blad1(); teken(S0.bureau({ yara: 'gewoon', trui: '#ffd447' })); strook(maand());
      stempelkaart(z.kop, [wens().naam, b ? `${b.d}, ${l.deur === 'link' ? T.deur.link : T.deur.school.toLowerCase()}` : z.niet], z.q, D.ld, s.lus < 3 ? z.sub : ''); },
    kaart2() { const s = g(), l = s.leven, z = T.kaart2, b = l.p2 === 99 ? null : blad2(); teken(S0.bureau({ yara: 'moe' })); strook(maand());
      stempelkaart(z.kop, [D.wensen[l.w].naam + ', jaar 1', b ? 'per ' + b.d : z.niet], z.q, D.ld2, z.sub); },
    dejavu() { const z = T.dejavu; el.toneel.classList.add('dim'); toneel.klapwoord('Déjà vu'); zeg(z.wie, z.zin, ''); knoppen([{ t: z.anders, kl: 'mint', f: () => zet('anders') }, { t: z.toch, f: () => zet('toch') }]); },
    zomer() { const n = (g().gezien.zomer || 0) + 1; scene(S0.zomer({ n: van([14, 31, 88, 207, 999], n) })); strook(9); zeg('Zomer 2027', '"' + van(T.zomer, n) + '"', ''); knoppen(verder()); if (n > 1) auto(1900); },
    sept() { const s = g(), w = s.leven.w; scene(S0.sept({ d: w })); strook(11); zeg('Maandag 6 september 2027', '"' + D.wensen[w].sept + '"', ''); knoppen(verder()); if (s.gezien['sept' + w] || s.leven.soort === 2) auto(1800); },
    snel() { const s = g(); teken(S0.kamer({ lus: grap(), jaren: s.jaren, wakker: 1 }), 'laag'); strook(0); zeg(label(), T.snel.q, '', 1); knoppen([]); kaarten(D.snel.map(([v, t]) => ({ v, t })), v => zet('kies', v), 'vier'); },
    mail() { const s = g(), z = T.mail; teken(S0.bureau({ yara: s.mailNr ? 'moe' : 'twijfel' })); strook(13); laag(mailHtml(D.mail[Math.min(2, s.mailNr)])); zeg(z.wie, s.mailNr ? z.weer : z.q, ''); knoppen([{ t: z.klik, kl: 'blauw', f: () => zet('klik') }, { t: z.nep, kl: 'hoofd', f: () => zet('nep') }]); },
    bewijs() { const s = g(), m = D.mail[Math.min(2, s.mailNr)], bw = s.leven.bw, l = bw[bw.length - 1]; teken(S0.bureau({ yara: 'boos' })); strook(13); laag(mailHtml(m, 1, bw)); zeg('', l ? D.mailMis[l === 'onderwerp' && stand.leeg ? 'leeg' : l] : T.mail.bewijs, ''); knoppen([]);
      toneel.over.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { let v = b.dataset.r; stand.leeg = false; if (v === 'van' && !m.adres) { v = 'onderwerp'; stand.leeg = true; } if (!bw.includes(v)) zet('kies', v); }; }); },
    film() { const s = g(), n = (s.gezien.film || 0) + 1; scene(S0.film({ d: s.leven.w, naam: wens().naam })); strook(13); zeg(T.filmWie, '"' + van(T.film, n) + '"', ''); knoppen(verder()); if (n > 1) auto(2100); },
    kal2() { const s = g(), p = s.leven.p2, b = blad2(), z = T.kal2, eerst = !s.gezien.kal2, keer = (s.gezien.kal2 || 0) + 1; scene(S0.kal({ t: b.d, sub: z.blad, stap: p, soort: 2, d: s.leven.w })); strook(b.m); zeg(z.label, p ? '"' + van(b.q, keer) + '"' : eerst ? z.eerst : z.weer, !p && s.leven.hulp ? vul(T.kal.hulp, { r: D.briefjes.stop[1] }) : '', 1);
      knoppen([{ t: z.wacht, kl: 'blauw', f: () => zet('wacht') }, { t: z.nu, kl: 'hoofd', f: () => zet('nu') }]); },
    lok() { const z = T.lok; teken(S0.bureau({ yara: 'twijfel' })); strook(maand()); laag(`<div class="papier app binnen"><div class="appkop">${B.kopIcoon('#f0b48a', '#7a4a5e', '#ff5470', 1, 'blij')}</div><p><b>Lina</b><br>"${esc(z.zin)}"</p></div>`); zeg(z.wie, z.q, ''); knoppen([{ t: z.feb, kl: 'blauw', f: () => zet('kies', 'feb') }, { t: z.sep, kl: 'hoofd', f: () => zet('kies', 'sep') }]); },
    knop() { teken(S0.bureau({ yara: 'gewoon', arm: 'rust', x: 1455 })); strook(maand()); stand.sf = stand.ov = null; schakelaars(); },
    geld() { const z = T.geld, s = g(); teken(S0.geldpot(), 'laag'); strook(21); zeg(z.wie, z.q, ''); knoppen([]); const o = z.o.map(([v, t]) => ({ v, t })), d = s.lus % 3; kaarten([...o.slice(d), ...o.slice(0, d)], v => zet('kies', v), 'tekst'); },
    breuk() { const s = g(), l = s.leven, k = R.breuk(s), n = (s.gezien['b' + k] = (s.gezien['b' + k] || 0) + 1), m = BM[k], duo = k === 'winkel' && l.zeker; scene(breukBeeld(k, n, duo)); strook(m); zeg(T.wanneer[k], '"' + (duo && n < 3 ? T.breuk.duo : van(T.breuk[k], n)) + '"', ''); knoppen([]);
      klok = setTimeout(() => { if (S.scherm !== 'lus' || g() !== s || s.fase !== 'breuk') return; snd('scheur'); toneel.scheur(0, s.lus); strook(m, 'kapot', m); el.sub.textContent = T.scheur; knoppen([{ t: T.zoekKnop, kl: 'hoofd', f: () => zet('ok') }]); focus(); }, Y.kalm ? 100 : n > 1 ? 1300 : 2000); },
    zoek() { const s = g(), l = s.leven, k = R.breuk(s), m = BM[k]; kapot(k, s); strook(m, 'kapot', m); el.toneel.classList.add('zoekt');
      laag(`<div class="kaarten binnen">${l.kz.map((x, i) => tegel(l, x, i)).join('')}</div>`); toneel.over.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => zet('kies', +b.dataset.i); });
      const x = l.mist.length ? l.kz[l.mist[l.mist.length - 1]] : null; zeg(l.soort === 1 ? label() : T.kal2.label, x ? T.nietHier[x.t === 'tip' && l.soort === 2 ? 'tip2' : x.t === 'zomer' && l.fouten.every(f => f.t === 'tip') ? 'zomerGoed' : x.t] + ' ' + T.zoek.nog : T.zoek.q, !x && Object.keys(s.fout).length === 0 ? T.zoek.sub : '', 1); knoppen([]); },
    uitleg() { const s = g(), l = s.leven, u = briefId(l), z = T.brief, k = R.breuk(s); kapot(k, s); strook(21, 'kapot', l.uitleg.t === 'mail' ? 13 : l.uitleg.t === 'geld' ? 21 : maand()); el.toneel.classList.add('zoekt'); briefje(u, T.wanneer[k].replace(/^Maandag \d+ /, '').toLowerCase());
      zeg(l.zelf ? z.zelf : '', z.onthoud, Object.keys(s.fout).length ? '' : z.mee); knoppen([{ t: z.knop, kl: 'hoofd', na: 3200, f: () => zet('ok') }]); },
    heel() { const s = g(), l = s.leven, u = l.uitslag, z = T.heel, goud = u === 'goud', st = l.soort === 2; scene(S0.heel({ d: l.w, goud, lening: st })); strook(21, goud ? 'goudj' : 'heel'); snd(goud ? 'goud' : 'goed'); toneel.confetti(goud); Y.stem('klas-heel');
      zeg(st ? 'Juli 2028' : 'September 2027', z.kop, st && goud ? z.goud2 : z[u]); knoppen(verder(z.knop)); },
    spoor() { const s = g(), x = R.item3(s, s.leven.id); s.leven.keus = null; (x.soort === 'kiezen' ? spoorVraag : kijkVraag)(x); },
    spooruit() { const s = g(), x = R.item3(s, s.leven.id); (x.soort === 'kiezen' ? spoorUit : kijkUit)(x); },
    heel3() { scene(S0.heel({ d: D.dromen[g().set][1], goud: 1 })); strook(21, 'goudj'); snd('goud'); toneel.confetti(1); zeg('', T.heel3.kop, T.heel3.sub); knoppen(verder(T.heel3.knop)); },
    sami() { const s = g(), m = s.sami, x = D.sami[s.set].find(y => y.id === m.rij[0]), u = m.uit, n = D.sami[s.set].length - m.rij.length + 1; teken(S0.sami({ n: m.goed + (u && !u.goed ? 1 : 0) + 1 }), 'laag'); strook(0);
      kaarten(x.o.map(([v, t]) => ({ v, t })), v => { if (g().sami.uit) return; const ok = v === x.ok; zet('kies', v); snd(ok ? 'raak' : 'mis'); }, 'tekst');
      if (u) toneel.over.querySelectorAll('[data-v]').forEach(b => { b.disabled = true; b.classList.add(b.dataset.v === x.ok ? 'goed' : b.dataset.v === u.v ? 'mis' : 'stil'); });
      if (!u) { zeg(`${D.samiT.kop}, ${n} van ${D.sami[s.set].length}`, x.q, ''); knoppen([]); } else { zeg(u.goed ? 'Sami slaapt door.' : 'Weer maandag voor Sami.', x.u, ''); knoppen(verder(m.rij.length === 1 && u.goed ? 'Naar Lina' : 'Volgende')); } },
    lkal() { const s = g(), l = s.leven, z = D.lina, b = R.kal(s)[l.p], p0 = !l.p, eerst = !s.gezien.ldeur && !s.gezien.luit; teken(S0.kal({ t: b.d, sub: b.w, stap: l.p + 2, z: b.z, d: l.w, smal: Y.smal(), kop: LINA(l.p > 2 ? 'paniek' : l.p ? 'twijfel' : 'gewoon') })); strook(b.m);
      zeg(label(), p0 ? (eerst ? z.start : z.q) : '"' + van(b.q, eerst ? 1 : 2) + '"', p0 && eerst ? z.q : '', 1); knoppen([{ t: T.kal.wacht, kl: 'blauw', f: () => zet('wacht') }, { t: T.kal.nu, kl: 'hoofd', f: () => zet('nu') }, { t: z.dicht, link: 1, id: 'dicht', f: () => zet('dicht') }]); },
    ldeur() { const b = R.kal(g())[g().leven.p], z = T.deur; teken(S0.deur({})); strook(b.m); zeg(label(), D.lina.deur, `Het is ${b.w} ${b.d}.`, 1); knoppen([{ t: z.link, kl: 'blauw', f: () => zet('kies', 'link') }, { t: z.school, kl: 'hoofd', f: () => zet('kies', 'school') }, { t: z.terug, link: 1, f: () => zet('terug') }]); },
    luit() { const s = g(), l = s.leven, u = l.uit, z = D.lina, r = wens().regel, b = R.kal(s)[Math.min(4, l.p)]; teken(S0.sami({ n: 2, kop: LINA(), blij: u.goed })); strook(b.m, u.goed ? 'heel' : ''); snd(u.goed ? 'goed' : 'scheur'); if (u.goed) toneel.confetti(); else toneel.scheur(0, l.p);
      zeg(z.kop, u.goed ? (u.dicht ? z.goedDicht : z.goed) : z.mis, u.goed ? '' : (u.fout === 'dicht' ? z.foutDicht + ' ' : '') + D.briefjes[r + '-laat'][1]); knoppen(verder(z.klaar)); },
    val() { valMaken(); }, valuit() { const z = D.val, c = g().val; teken(S0.raden({ g: 'blij' }), 'laag'); strook(0); laag(`<div class="papier valkaart"><p class="grootcode" id="valcode">${esc(c)}</p><p>${esc(valZin(R.valVan(c)))}</p></div>`); zeg('', vul(z.klaar, { c }), z.klaarSub); knoppen([{ t: g().uit ? 'Verder' : z.verder, kl: 'hoofd', f: () => zet('ok') }, { t: z.weer, link: 1, f: () => zet('weer') }]); },
    levens() { leven(); },
    uit() { const z = T.uit, m = g().reeks; scene(S0.heel({ d: D.dromen[g().set][0], goud: 1 })); strook(21, 'goudj'); snd('goud'); toneel.confetti(1); zeg(z.wie, z.kop, z.sub); knoppen([{ t: z.val, kl: 'blauw', f: () => zet('val') }, { t: z.door, kl: 'geel', f: () => { stand.l = null; zet('door'); } }]); },
  };
  const LINA = g2 => ['#f0b48a', '#7a4a5e', '#ff5470', 1].concat(g2 ? [g2] : []);
  const BM = { winkel: 11, vriendin: 11, leeg: 15, brief: 21, vriend: 21, trein: 17, festival: 21 };
  function breukBeeld(k, n, duo) { const l = g().leven, f = l.fouten[0], b = k === 'vriend' ? (f.soort === 'laat' ? R.kal2(g()).find(x => x.id === 'mrt1') : D.niet) : k !== 'brief' ? {} : f.t === 'knop' ? D.doorgelopen : l.p2 === 99 ? D.niet : R.kal2(g())[l.p2]; /* de beurs tot de gekozen dag; liep hij door, dan tot de zomer. Ravi doet wat Yara zei: te laat is per 1 maart, of helemaal niet */
    return S0[k === 'vriendin' ? 'winkel' : k === 'vriend' ? 'brief' : k]({ n, duo, bedrag: b.bedrag, mnd: b.mnd, lina: k === 'vriendin', kop: k === 'vriend' ? ['#8a5236', '#1b1646', '#ff5470', 0, 'paniek'] : null }); }
  function kapot(k, s) { if (!Y.$('.helft')) { teken(breukBeeld(k, s.gezien['b' + k] || 1, k === 'winkel' && s.leven.zeker)); toneel.scheur(1, s.lus); } }
  function tegel(l, x, i) { const z = T.tegel, k = x.t === 'dag' ? R.kal(g())[x.p] : x.t === 'stop' ? R.kal2(g())[x.p] : null, dag = k ? k.d : '';
    const ldn = x.t === 'tip' ? (l.soort === 2 ? D.ld2 : D.ld).find(y => y[0] === x.ld)[1] : '';
    const [a, b] = { tip: l.soort === 2 ? [z.tip2, vul(z.tip2X, { d: ldn })] : [z.tip, vul(z.tipX, { d: ldn })], droom: [z.droom, vul(z.wil, { n: D.wensen[l.w].naam })], dag: [z.dag, dag ? vul(z.dagOp, { d: dag }) : z.dagNiet], deur: [z.deur, x.deur === 'link' ? T.deur.link : T.deur.school], zomer: [z.zomer, z.zomerX], snel: [z.dag, z.snel], start: [z.start, vul(z.startX, { n: D.wensen[l.w].naam })], mail: [z.mail, x.klik ? z.mailK : z.mailW], stop: [z.stop, dag ? vul(z.stopOp, { d: dag }) : z.stopNiet], knop: [z.knop, x.sf ? `${kort(x.sf)}, ${kort(x.ov)}` : ''], lok: [z.lok, x.v === 'feb' ? z.lokF : z.lokN], geld: [z.geld, (T.geld.o.find(o => o[0] === x.v) || ['', ''])[1].split(/[!.]/)[0]] }[x.t];
    return `<button type="button" class="moment${l.mist.includes(i) ? ' mis' : ''}" data-i="${i}"${l.mist.includes(i) ? ' disabled' : ''}>${B.tegelSvg(l, Object.assign({}, x, { dag: (dag || ldn).split(' ')[0] }))}<b>${esc(a)}</b>${esc(b)}</button>`; }
  const kort = v => ({ zelf: 'vanzelf', duo: 'Mijn DUO', paal: 'automaat' })[v];
  const briefId = l => { const f = l.uitleg, w = D.wensen[l.w].regel; if (f.t === 'tip') return (l.soort === 2 ? 'stop' : w) + '-tip-' + f.soort; if (f.t === 'dag' && l.p === 99) return w + '-niet'; return f.t === 'dag' || f.t === 'deur' ? `${D.wensen[l.w].regel}-${f.soort}` : f.t === 'knop' ? 'uit-' + f.soort : { mail: 'mail', stop: 'stop', lok: 'nieuw', geld: 'geld' }[f.t]; };
  function briefje(id, van2) { const b = D.briefjes[id], z = T.brief; laag(`<div class="papier brief binnen"><p class="hand">${esc(z.aanhef)}</p><p>${esc(b[0])}</p><p class="regel">${esc(b[1])}</p><p class="hand">${esc(z.groet)} ${esc(van2)}</p></div>`); Y.stem('briefje-' + id); }
  function mailHtml(m, zoek, mist = []) {
    const r = (id, h, kl = '') => zoek ? `<button type="button" class="rij ${kl}${mist.includes(id) ? ' fout' : ''}" data-r="${id}"${mist.includes(id) ? ' disabled' : ''}>${h}</button>` : `<div class="rij ${kl}">${h}</div>`;
    return `<div class="papier mail binnen${zoek ? ' zoek' : ''}"><span class="stempelm">${esc(T.mail.stempel)}</span>${r('van', `<b>Van:</b> ${esc(m.van)}${m.adres ? ' &lt;' + esc(m.adres) + '&gt;' : ''}`)}${r('onderwerp', `<b>Onderwerp:</b> ${esc(m.onderwerp)}`)}${r('aanhef', 'Beste student,')}${r('haast', esc(m.haast))}${r('knop', `<span>${esc(m.knop)}</span>`, 'knopje')}${r('groet', 'Groet, DUO')}</div>`;
  }
  /* de stempelkaart: laatste dag kiezen, dan Zeker of Gok. Met stempel gaat hij de deur uit. */
  function stempelkaart(kop1, regels, vraag, opties, sub) {
    let ld = null; const z = T.kaart;
    laag(`<div class="papier kaart binnen"><p class="kaartkop">${esc(kop1)}</p>${regels.map(r => `<p>${esc(r)}</p>`).join('')}<p class="kvraag" id="kvraag">${esc(vraag)}</p><div class="drie" role="group" aria-labelledby="kvraag">${opties.map(([v, t]) => `<button type="button" data-ld="${v}" aria-pressed="false">${esc(t)}</button>`).join('')}</div><div class="afdruk" aria-hidden="true"></div></div>`);
    zeg('', z.hoe, sub);
    const st = () => knoppen([{ t: z.zeker, kl: 'zeker', id: 'zeker', uit: !ld, f: () => druk(1) }, { t: z.gok, kl: 'gok', id: 'gok', uit: !ld, f: () => druk(0) }]); st();
    toneel.over.querySelectorAll('[data-ld]').forEach(b => { b.onclick = () => { if (bezig) return; ld = b.dataset.ld; snd('tik'); toneel.over.querySelectorAll('[data-ld]').forEach(x => x.setAttribute('aria-pressed', x === b)); st(); }; });
    async function druk(zeker) { if (bezig || !ld) return; bezig = true; const a = toneel.over.querySelector('.afdruk'); a.textContent = zeker ? z.zeker : z.gok; a.className = 'afdruk ' + (zeker ? 'z' : 'g') + ' slag'; snd('klap'); knoppen([]); await Y.wacht(520); bezig = false; zet('kies', { ld, zeker }); }
  }
  function schakelaars() {
    const z = T.knop, rij = (id, n) => `<fieldset><span class="naam" id="n-${id}">${esc(n)}</span><div class="drie" role="group" aria-labelledby="n-${id}">${z.o.map(x => `<button type="button" data-s="${id}" data-v="${x[0]}" aria-pressed="${stand[id] === x[0]}">${esc(x[1])}</button>`).join('')}</div></fieldset>`;
    laag(`<div class="papier schakel">${rij('sf', z.sf)}${rij('ov', z.ov)}</div>`); const act = () => knoppen([{ t: z.klaar, kl: 'hoofd', uit: !(stand.sf && stand.ov), f: () => { snd('deur'); zet('kies', { sf: stand.sf, ov: stand.ov }); } }]);
    toneel.over.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { stand[b.dataset.s] = b.dataset.v; snd('tik'); toneel.over.querySelectorAll(`[data-s="${b.dataset.s}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); act(); }; });
    zeg(z.wie, z.q, ''); act();
  }

  /* ---------- deel 3 ---------- */
  function stempel3(tekst, terug) { const z = T.kaart, l = g().leven; zeg(tekst, K.zeker, ''); knoppen([{ t: z.zeker, kl: 'zeker', id: 'zeker', f: () => zet('kies', { v: l.keus, zeker: 1 }) }, { t: z.gok, kl: 'gok', id: 'gok', f: () => zet('kies', { v: l.keus, zeker: 0 }) }, { t: K.anders, link: 1, f: terug }]); focus(); }
  const spoorBeeld = (x, o) => S0.spoor(Object.assign({ van: x.dip, naar: x.naar, d: x.d, kop: x.kop }, o));
  function spoorVraag(x) {
    teken(spoorBeeld(x, {})); strook(1); zeg(T.spoor.kiezen, x.zin, '', 1);
    const kies = v => { g().leven.keus = v; snd('tik'); teken(spoorBeeld(x, { kies: +v })); stempel3(D.sporen[+v], () => spoorVraag(x)); };
    knoppen(D.sporen.map((t, i) => ({ t, kl: ['geel', 'blauw', 'hoofd'][i], f: () => kies(String(i)) }))); focus();
  }
  function rijd(k, goed, klaar) { // het treintje over zijn spoor (alleen beeld; bij minder beweging meteen de uitkomst)
    const t = toneel.beeld.querySelector('#trein'); if (!t || Y.kalm || !t.animate) return klaar(); const P = B.PAD[k], p = P.map(a => `translate(${a[0] - 560}px,${a[1] - 300}px)`), stop = goed ? p : k === 2 ? p.slice(0, 3) : p.slice(0, 2).concat([`translate(${800 - 560}px,${P[1][1] - 300}px)`]);
    snd('trein'); const a = t.animate(stop.map(x => ({ transform: x })), { duration: goed ? 1500 : 1100, easing: 'ease-in-out', fill: 'forwards' });
    a.onfinish = () => { if (goed) return klaar(); if (k === 2) { snd('mis'); return setTimeout(klaar, 350); } snd('scheur'); t.animate([{ transform: stop[2] }, { transform: `translate(${800 - 560}px,${420}px) rotate(38deg)` }], { duration: 480, easing: 'ease-in', fill: 'forwards' }).onfinish = klaar; };
  }
  function uit3(x, goed, tekst) { const l = g().leven, z = T.spoor;
    if (goed) { snd('goed'); toneel.klapwoord(x.soort === 'kiezen' ? z.goed : z.kijkGoed, '', 'onder'); zeg('', tekst, l.zeker ? '' : z.gok); return knoppen(verder(z.knop)); }
    const f = x.fout[l.keus]; toneel.scheur(0, g().lus); el.toneel.classList.add('zoekt'); balk();
    laag(`<div class="papier brief binnen"><p class="hand">${esc(T.brief.aanhef)}</p><p>${esc(f[0])}</p><p class="regel">${esc(f[1])}</p></div>`); zeg('', z.fout, l.kost > 1 ? T.dubbel : ''); knoppen([{ t: z.briefKnop, kl: 'hoofd', na: 2600, f: () => zet('ok') }]); focus(); }
  function spoorUit(x) { const s = g(), l = s.leven, k = +l.keus; teken(spoorBeeld(x, { kies: k, gat: !l.goed && k < 2 })); strook(1); zeg(T.spoor.kiezen, D.sporen[k] + '.', '', 1); knoppen([]); rijd(k, l.goed, () => { if (g() !== s || s.fase !== 'spooruit' || S.scherm !== 'lus') return; uit3(x, l.goed, x.goed); }); }
  function kijkVraag(x) {
    teken(S0.vrij({}), 'laag'); strook(2); zeg(T.spoor.kijken, '"' + x.zin + '"', T.spoor.kijkQ, 1); knoppen([]);
    kaarten(D.kijk.map(([v, t]) => ({ v, t, icoon: B.kijkIcoon(v) })), (v, b) => { g().leven.keus = v; snd('tik'); toneel.over.querySelectorAll('.keus').forEach(y => { y.classList.toggle('stil', y !== b); }); stempel3(D.kijk.find(y => y[0] === v)[1], () => kijkVraag(x)); }); focus();
  }
  function kijkUit(x) { const l = g().leven; teken(S0[{ open: 'opendag', mee: 'meeloop', proef: 'proef' }[l.keus]]({ goed: l.goed })); strook(2, l.goed ? 'heel' : ''); if (l.goed) return uit3(x, true, x.goed); zeg(T.spoor.kijken, D.kijk.find(y => y[0] === l.keus)[1] + '...', '', 1); knoppen([]); const s = g(); klok = setTimeout(() => { if (g() === s && s.fase === 'spooruit' && S.scherm === 'lus') { snd('scheur'); uit3(x, false); } }, Y.kalm ? 60 : 1100); }

  /* ---------- een val voor de klas: hoogstens één fout, en het tweetal moet zelf weten waar ---------- */
  const valZin = v => vul(D.val.zin, { w: D.val.wie[v.wie - 1], r: D.val.r.find(x => x[0] === v.r)[1], d: D.val.deur.find(x => x[0] === v.deur)[1], l: D.ld.find(x => x[0] === v.ld)[1] }), valRegel = v => D.briefjes[v.r + '-deur'][1];
  function valMaken() {
    const z = D.val, v = stand.v || (stand.v = {}), rijen = [['wie', z.rijen[0], z.wie.map((t, i) => [String(i + 1), t])], ['r', z.rijen[1], z.r], ['deur', z.rijen[2], z.deur], ['ld', z.rijen[3], D.ld]], vol = () => rijen.every(r => v[r[0]]);
    teken(S0.sami({ n: 1, kop: LINA(), blij: 1 }), 'laag'); strook(0);
    laag(`<div class="papier schakel valbouw">${rijen.map(([k, n, o]) => `<fieldset><span class="naam" id="n-${k}">${esc(n)}</span><div class="drie n${o.length}" role="group" aria-labelledby="n-${k}">${o.map(x => `<button type="button" data-val="${k}" data-v="${x[0]}" aria-pressed="${v[k] === x[0]}">${esc(x[1])}</button>`).join('')}</div></fieldset>`).join('')}</div>`);
    const act = () => { const klaar = vol(), a = klaar && Object.assign({}, v, { wie: +v.wie }), f = klaar && R.valFout(a); zeg('', klaar ? valZin(a) : z.eerst, !klaar ? z.sub : f ? z.q : z.twee); knoppen(klaar && f ? z.fout.map(([k, t], i) => ({ t, kl: ['geel', 'blauw', 'hoofd'][i], f: () => { const goed = k === f; snd(goed ? 'raak' : 'mis'); if (goed) stand.v = null; zet('zet', Object.assign(a, { fout: k })).then(() => { if (!goed) toneel.flits(vul(z.zelf, { r: valRegel(a) }), 1); }); } })) : []); };
    toneel.over.querySelectorAll('[data-val]').forEach(b => { b.onclick = () => { v[b.dataset.val] = b.dataset.v; snd('tik'); toneel.over.querySelectorAll(`[data-val="${b.dataset.val}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); act(); }; }); act();
  }

  /* ---------- andere levens: tien op een rij, met een knoop bij vijf. Elke soort raakt eerst op voordat iets terugkomt ---------- */
  const VALLEN = D.val.r.flatMap(r => D.val.deur.flatMap(d => D.ld.map(l => ({ r: r[0], deur: d[0], ld: l[0] })))).map(v => Object.assign(v, { ok: R.valFout(v) })).filter(v => v.ok);
  const SOORTEN = { aan: D.levens, gift: D.giften, spoor: D.spoorlevens, kijk: D.kijklevens, val: VALLEN }, BEURT = ['aan', 'val', 'spoor', 'val', 'gift', 'aan', 'kijk', 'val'];
  function nieuwLeven() { const x = stand.l || (stand.l = { n: 0, zak: {} }); x.soort = BEURT[x.n % BEURT.length]; x.n++; const z = x.zak[x.soort] && x.zak[x.soort].length ? x.zak[x.soort] : (x.zak[x.soort] = SOORTEN[x.soort].map((_, i) => i)); Object.assign(x, { i: z.splice(Math.floor(Math.random() * z.length), 1)[0], wie: 1 + Math.floor(Math.random() * 4), uit: null, keus: null }); toon(); }
  function leven() {
    const s0 = g(), m = s0.reeks || { reeks: 0, record: 0 }, z = T.levens, x = stand.l; if (!x) return nieuwLeven(); const k = SOORTEN[x.soort][x.i], r = x.soort === 'aan' ? R.REGEL[k.r] : null, goed = r ? r.deur + '-' + r.ld : String(k.ok); x.goed = goed;
    teken(S0.bureau({})); strook(Math.min(21, m.reeks * (s0.uit ? 1 : 2)), 'goudj'); const huid = x.i % 2 ? '#8a5236' : '#f0b48a';
    const opt = { gift: [['1', z.ja], ['0', z.nee]], spoor: z.spoorO.map((t, n) => [String(n), t]), kijk: D.kijk, val: D.val.fout.map((f, i) => [f[0], D.val.o[i]]), aan: [['link', 'Studielink'], ['school', 'School zelf']].flatMap(d => [['jan', '15 jan'], ['apr', '1 apr'], ['mei', '1 mei']].map(p => [d[0] + '-' + p[0], d[1] + ', ' + p[1]])) }[x.soort];
    const vraag = x.soort === 'val' ? valZin(Object.assign({ wie: x.wie }, k)) + ' ' + D.val.vraag : r ? `${k.n} (${k.d}) wil ${k.w}: ${k.s}. ${z.q}` : `${k.q} ${z[x.soort]}`;
    laag(`<div class="papier leven binnen"><div class="wie">${x.soort === 'val' && x.wie === 4 ? B.katIcoon() : B.kopIcoon(huid, ['#1b1646', '#ff9a3d', '#7a4a5e'][x.i % 3], ['#ffd447', '#45cf9b', '#ff5470', '#9fd3ff'][x.i % 4], x.i, x.uit === false ? 'paniek' : x.uit ? 'blij' : 'gewoon')}</div><div><p class="q">${esc(vraag)}</p><div class="opt n${opt.length}">${opt.map(o => `<button type="button" class="k${x.uit != null ? o[0] === goed ? ' mint' : o[0] === x.keus ? ' hoofd' : ' stil' : ''}" data-o="${o[0]}"${x.uit != null ? ' disabled' : ''}>${esc(o[1])}</button>`).join('')}</div></div></div>`);
    toneel.over.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { if (x.uit != null) return; x.keus = b.dataset.o; x.uit = x.keus === goed; x.oud = m.reeks; R.doe(g(), 'tel', x.uit, Y.nu()); snd(x.uit ? 'raak' : 'scheur'); toon();
      if (x.uit) { const n = x.n; klok = setTimeout(() => { if (stand.l === x && x.n === n && S.scherm === 'lus' && g().fase === 'levens') { if (!g().uit && g().reeks.reeks >= R.REEKS) zet('ok'); else nieuwLeven(); } }, 800); } }; });
    const stil = s0.uit && m.record ? vul(z.record, { n: m.record }) : '';
    if (x.uit === false) { const [d, p] = x.keus.split('-'), dag = Object.fromEntries(D.ld), wrm = x.soort === 'val' ? valRegel(k) : !r ? k.u : (d !== r.deur ? (r.deur === 'school' ? 'Mbo: bij de school zelf. ' : 'Hbo en universiteit: via Studielink. ') : '') + (p !== r.ld ? `De laatste dag is ${dag[r.ld]}.` : ''); zeg(vul(z.stuk, { n: x.oud }), wrm, stil || (m.reeks ? z.terug : x.oud ? z.nul : '')); knoppen([{ t: z.opnieuw, kl: 'hoofd', na: 1200, f: nieuwLeven }]); }
    else { zeg(z.kop, x.uit ? z.heel : m.reeks ? vul(s0.uit ? z.vrij : z.reeks, { n: m.reeks }) : s0.uit ? z.kop : z.start, stil || (m.reeks < R.KNOOP && !x.uit ? z.knoop : '')); knoppen([]); }
  }

  SCHERM.lus = () => { const s = g(); F[s.fase](); };
  function tik() { // elke seconde: de tijd van de delen, en een laptop die lang stil lag
    if (!S || S.solo) return; if (S.scherm === 'lus' && run() && run().t0) { const s = g(), e = sinds(), G = run().grens; if (e > G[0]) R.tijdOp(s, 1); if (e > G[1]) R.tijdOp(s, 2); if (e > G[2]) R.tijdOp(s, 3); s.krap = s.deel === 2 && e > G[1] - 150 ? 1 : 0;
      if (e > G[2] && !run().straks) { run().straks = 1; balk(); if (S.scherm === 'lus') toneel.flits(T.straks); } else if (Y.$('#naarklas').hidden && e > 540) balk(); }
    if (laatsteTik && run() && S.scherm !== 'verder' && Y.nu() - laatsteTik > stil(S)) { S.vorig = S.scherm; naar('verder'); }
  }

  /* ---------- het nummer van het bord ---------- */
  SCHERM.nummer = () => {
    teken(S0.raden({ g: 'weg' }), 'laag dim'); strook(0); zeg('', K.nummerQ, '');
    laag(`<form class="papier code binnen" id="nrf" novalidate><label class="sr" for="nr">${esc(K.nummerQ)}</label><input id="nr" inputmode="numeric" maxlength="4" autocomplete="off">${S.fout ? `<p class="fout" role="alert" id="nrerr">${esc(S.fout)}</p>` : ''}<button class="k hoofd" type="submit">${esc(K.nummerKnop)}</button></form>`);
    knoppen([{ t: 'Terug', link: 1, f: () => naar(S.terug || 'lus', { fout: '' }) }]); Y.$('#nr').focus({ preventScroll: true });
    Y.$('#nrf').onsubmit = e => { e.preventDefault(); const v = Y.$('#nr').value.replace(/\D/g, ''); if (v === NUMMER) { snd('goed'); return naar('klas', { kj: { stap: 'kies' }, fout: '' }); } if (v === CODE && sinds() > 900) return naar('wekker', { wk: { stap: 'code', n: 0 }, fout: '' }); S.fout = v === CODE ? K.nummerVroeg : K.nummerFout; snd('mis'); toon(); };
  };

  /* ---------- klasjaar: de laptop is alleen het stembordje. De vraag staat op het bord, dus niemand kan bij een andere vraag zitten. ---------- */
  SCHERM.klas = () => {
    const k = S.kj; if (k.stap === 'lees') return leesVraag();
    teken(S0.raden({ g: 'weg' }), 'laag'); strook(0);
    const extra = [{ t: K.wekker, link: 1, id: 'naarwekker', f: () => naar('wekker', { wk: { stap: 'code', n: 0 } }) }, { t: K.geenBord, link: 1, id: 'geenbord', f: () => { k.stap = 'lees'; k.m = null; toon(); } }];
    if (k.stap === 'kies') { zeg(g() && g().val ? vul(K.jullieVal, { c: g().val }) : 'Klasjaar', K.kies, ''); laag(`<div class="keuzes stem">${[0, 1, 2].map(i => `<button type="button" class="keus v${i}" data-v="${i}" aria-label="${i + 1}, ${D.vormen[i]}">${Y.vormSvg(i)}<span>${i + 1}</span></button>`).join('')}</div>`); toneel.over.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { snd('tik'); k.keus = +b.dataset.v; k.stap = 'zeker'; toon(); }; }); return knoppen(extra); }
    if (k.stap === 'zeker') { zeg(`${k.keus + 1}, ${D.vormen[k.keus]}`, K.zeker, ''); laag(`<div class="keuzes een"><div class="keus v${k.keus}">${Y.vormSvg(k.keus)}<span>${k.keus + 1}</span></div></div>`); return knoppen([{ t: T.kaart.zeker, kl: 'zeker', id: 'zeker', f: () => { k.zeker = 1; k.stap = 'bord'; toon(); } }, { t: T.kaart.gok, kl: 'gok', id: 'gok', f: () => { k.zeker = 0; k.stap = 'bord'; toon(); } }, { t: K.anders, link: 1, f: () => { k.stap = 'kies'; toon(); } }]); }
    zeg('', '', ''); knoppen([]); bordje = document.createElement('div'); bordje.id = 'bordje'; bordje.className = 'v' + k.keus; bordje.innerHTML = `<p>${esc(K.geheim)}<br><small>${esc(K.vingers)}</small></p><div>${Y.vormSvg(k.keus)}<div class="wat">${k.keus + 1}<span class="${k.zeker ? 'z' : 'g'}">${esc(k.zeker ? T.kaart.zeker : T.kaart.gok)}</span></div></div><div class="onder"><button type="button" class="k" id="volgende">${esc(K.volgende)}</button><button type="button" class="link" id="anders">${esc(K.anders)}</button></div>`;
    document.body.append(bordje); const door = () => { k.stap = k.m == null ? 'kies' : 'lees'; k.toon = k.m != null; k.keus0 = k.keus; toon(); }; Y.$('#volgende').onclick = door; Y.$('#anders').onclick = () => { k.stap = 'kies'; toon(); }; if (toets) Y.$('#volgende').focus();
  };
  function leesVraag() { // zonder bord: de laptop leest de vraag voor die de klas behandelt, op nummer
    const k = S.kj, M = D.klas[g() ? g().set : 'A']; strook(0);
    if (k.m == null) { teken(S0.raden({ g: 'weg' }), 'dim'); zeg('Klasjaar', K.geenBordQ, ''); laag(`<div class="papier spring binnen">${M.map((x, i) => `<b>${i + 1}. ${esc(x.titel)}</b><button type="button" class="k" data-m="${i}" data-n="0">${esc(K.eerste)}</button><button type="button" class="k" data-m="${i}" data-n="1">${esc(K.tweede)}</button>`).join('')}</div>`); toneel.over.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { k.m = +b.dataset.m; k.vr = +b.dataset.n; k.toon = false; toon(); }; }); return knoppen([{ t: K.terug, link: 1, f: () => { k.stap = 'kies'; k.m = null; toon(); } }]); }
    const m = M[k.m], q = m.v[k.vr]; teken(S0.raden({ g: 'weg' }), 'laag'); zeg(`Moment ${k.m + 1}: ${m.titel.toLowerCase()}`, q.q, k.toon ? (q.ok === k.keus0 ? 'Goed: ' : 'Goed is ' + (q.ok + 1) + ': ') + q.u[q.ok] + (m.na ? ' ' + m.na : '') : ''); laag(`<div class="keuzes">${q.o.map((o, i) => `<button type="button" class="keus v${i}${k.toon ? i === q.ok ? ' goed' : ' stil' : ''}" data-v="${i}"${k.toon ? ' disabled' : ''}>${Y.vormSvg(i)}<span>${esc(o)}</span></button>`).join('')}</div>`);
    toneel.over.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { k.keus = +b.dataset.v; k.stap = 'zeker'; toon(); }; });
    knoppen(k.toon ? [{ t: K.volgende, kl: 'hoofd', f: () => { k.m = null; k.toon = false; toon(); } }] : [{ t: K.terug, link: 1, f: () => { k.stap = 'kies'; k.m = null; toon(); } }]);
  }

  /* ---------- alle wekkers uit ---------- */
  SCHERM.wekker = () => {
    const w = S.wk; strook(0);
    if (w.stap === 'code') { teken(S0.wekkers({ cijfers: cijferLijst(g()) }), 'dim laag'); zeg('Maandag 5 oktober 2026, 06.59 uur', K.wekkerQ, w.n >= 3 ? K.wekkerHulp : '');
      laag(`<form class="papier code binnen" id="wkf" novalidate><label class="sr" for="wk">${esc(K.wekkerQ)}</label><input id="wk" inputmode="numeric" maxlength="4" autocomplete="off">${S.fout ? `<p class="fout" role="alert" id="wkerr">${esc(S.fout)}</p>` : ''}<button class="k hoofd" type="submit">${esc(K.wekkerKnop)}</button></form>`); knoppen([{ t: K.terug, link: 1, f: () => naar('klas', { fout: '', kj: { stap: 'kies' } }) }]); Y.$('#wk').focus({ preventScroll: true });
      Y.$('#wkf').onsubmit = e => { e.preventDefault(); const goed = Y.$('#wk').value.replace(/\D/g, '') === CODE; if (!run().slot) plog('lock', { opened: goed, sec: sinds() }); if (goed) { run().slot = true; S.fout = ''; w.stap = 'scherp'; R.alles(g(), Y.nu()); leeg(); } else { w.n++; S.fout = K.wekkerFout; snd('mis'); } toon(); }; return; }
    if (w.stap === 'scherp') { teken(S0.wekkers({ cijfers: CODE.split(''), rinkel: 1 })); el.toneel.classList.add('rammel'); zeg('06.59 uur', K.scherp, ''); snd('wekker'); if (!Y.kalm) muziek = setInterval(() => snd('wekker'), 1500);
      return knoppen([{ t: K.uit, kl: 'hoofd reus', id: 'wekkeruit', f: () => { clearInterval(muziek); snd('klap'); w.stap = 'dinsdag'; setTimeout(() => { toon(); snd('slot'); toneel.confetti(1); Y.stem('klas-dinsdag'); }, Y.kalm ? 30 : 380); knoppen([]); } }]); }
    teken(S0.dinsdag({ jaren: g().jaren })); strook(0, 'goudj'); zeg(K.dinsdagWie, '"' + K.dinsdag + '"', ''); knoppen([{ t: K.naar, kl: 'hoofd', na: 1200, id: 'naareind', f: naarEind }]);
  };
  function naarEind() { if (!run().slot) plog('lock', { opened: false, sec: sinds() }); R.alles(g(), Y.nu()); leeg(); naar('check', { fase: 'end', fout: '' }); }

  /* ---------- mening (vragen en event gelijk aan 1.3b) en uitslag ---------- */
  const HARD = [['uitleg', 'De opdracht was niet duidelijk'], ['regels', 'De regels of wetten zelf'], ['rekenen', 'Het rekenen'], ['samen', 'Samenwerken op één scherm'], ['techniek', 'De laptop of het internet'], ['niets', 'Niets, het was makkelijk']];
  function uitslag() {
    const s = g(), r = run(), n = R.titel(s), a = r.chk.start, z = r.chk.end, goud = Object.values(s.jaren).concat(s.hbo).filter(x => x === 3).length, c = s.zeker;
    return `<section class="papier uitslag" aria-labelledby="uith"><div class="kopje">${B.svg(S0.kamer({ lus: Math.min(10, grap()), jaren: s.jaren, wakker: 1, feest: n < 2 }))}</div><div><p>Jullie zijn</p><h2 id="uith" class="groot" tabindex="-1">${esc(T.titels[n])}</h2><p>${esc(T.titelSub[n])}</p><p><b>${s.lus} ${s.lus === 1 ? 'oktober' : 'oktobers'} nodig.</b></p><p>${R.heleJaren(s)} van de 3 dromen heel. ${goud} keer goud.</p>${c.z + c.g ? `<p>${c.z} keer zeker, ${c.zg} keer terecht. ${c.g} keer gegokt.</p>` : ''}${a && z ? `<p id="groei">Startcheck: ${a.score} van ${a.max} goed. Eindcheck: ${z.score} van ${z.max} goed.</p>` : ''}</div></section>`;
  }
  SCHERM.mening = () => {
    const f = run().fb, rij = (k, t, lo, hi) => `<fieldset><legend>${t}</legend><div class="taps" role="group">${[1, 2, 3, 4, 5].map(v => `<button type="button" class="tap" data-act="tap" data-k="${k}" data-v="${v}" aria-pressed="${f[k] === v}" aria-label="${v} van 5${v === 1 ? ', ' + lo : v === 5 ? ', ' + hi : ''}">${v}</button>`).join('')}</div><small class="schaal"><span>${lo}</span><span>${hi}</span></small></fieldset>`;
    blad(`${kop(klasTag())}${deelt() && !f.sent ? `<section class="papier smal mening" aria-labelledby="pfbh"><h2 id="pfbh" tabindex="-1">Wat vonden jullie ervan?</h2>${rij('fun', 'Hoe leuk was de les?', 'niet leuk', 'heel leuk')}${rij('learned', 'Hoeveel hebben jullie geleerd?', 'niets', 'heel veel')}<details${f.hard ? ' open' : ''}><summary>Meer vragen (mag)</summary><fieldset><legend>Wat was het lastigst?</legend><div class="hard" role="group">${HARD.map(([v, t]) => `<button type="button" class="tap breed" data-act="hard" data-v="${v}" aria-pressed="${f.hard === v}">${t}</button>`).join('')}</div></fieldset></details><button type="button" class="k hoofd" data-act="send-pfb"${f.fun && f.learned ? '' : ' disabled'}>Verstuur</button><p class="noot">Alleen jullie tikken worden verstuurd, zonder namen.</p></section>`
      : `${uitslag()}<div class="midden"><button type="button" class="k hoofd" id="naareigen">${esc(D.eigen.h)}</button></div>`}`);
    Y.$$('[data-act="tap"]').forEach(b => { b.onclick = () => { f[b.dataset.k] = +b.dataset.v; toonStil(`[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`); }; }); Y.$$('[data-act="hard"]').forEach(b => { b.onclick = () => { f.hard = f.hard === b.dataset.v ? '' : b.dataset.v; toonStil(`[data-act="hard"][data-v="${b.dataset.v}"]`); }; });
    const st = Y.$('[data-act="send-pfb"]'); if (st) st.onclick = () => { if (!f.fun || !f.learned || f.sent) return; plog('pupil_feedback', Object.assign({ fun: f.fun, learned: f.learned }, f.hard ? { hard: f.hard } : {})); LOG.flush(); f.sent = true; snd('goed'); toon(); };
    const n = Y.$('#naareigen'); if (n) n.onclick = () => { snd('blad'); Y.stem('eigen'); naar('eigen'); }; const h = Y.$('#uith'); if (h && toets) h.focus({ preventScroll: true });
  };
  function toonStil(q) { const y = scrollY; toon(); scrollTo(0, y); const e = Y.$(q); if (e) e.focus({ preventScroll: true }); }

  SCHERM.eigen = () => Y.eigen({ solo: S.solo, bewaar, klaar: () => naar('klaar'), kop, snd });
  SCHERM.klaar = () => { blad(`${kop(klasTag())}${uitslag()}<section class="papier smal midden"><p><b>${esc(D.bord.slot.kop)}</b></p><p>${esc(D.bord.slot.zin)} ${esc(D.bord.slot.zin2)}</p><button type="button" class="k" id="terugeigen">Terug naar onze dagen</button> <button type="button" class="k geel" id="nieuwtwee">Nieuw tweetal</button></section>`); Y.$('#terugeigen').onclick = () => naar('eigen'); Y.$('#nieuwtwee').onclick = nieuwTweetal; };
  function nieuwTweetal() { if (Y.urlKlas) { try { const u = new URL(location.href); u.searchParams.delete('klas'); history.replaceState(null, '', u.href); } catch (e) { /* dan zo */ } } Y.lokaal.zet('les', null); Y.tab.zet('bezig', null); Y.tab.zet('eigen', null); stand = {}; spoor = []; Y.urlKlas = ''; S = vers(); /* een nieuwe klas typt de eigen code: de link van de vorige klas telt niet meer */ laatsteTik = 0; toon(); }
  /* er stond nog een spel op deze laptop */
  SCHERM.verder = () => {
    const s = g(), waar = S.vorig === 'check' ? (S.fase === 'end' ? 'bij de eindcheck' : 'bij de startcheck') : S.vorig === 'lus' && s ? `in oktober nr. ${s.lus}, deel ${Math.min(3, s.deel)}` : S.vorig === 'code' ? 'bij de klascode' : 'aan het eind van de les';
    blad(`${kop(klasTag())}<section class="papier smal midden" id="resume"><h2 tabindex="-1" id="verderh">Er is hier al gespeeld</h2><p>Dit tweetal was ${esc(waar)}.</p><button type="button" class="k hoofd" id="resumego">Dat zijn wij, verder</button><button type="button" class="k geel" id="resumeno">Nieuw tweetal</button></section>`);
    Y.$('#resumego').onclick = () => { laatsteTik = Y.nu(); window.Geluid.mag = true; naar(S.vorig || 'lus'); }; Y.$('#resumeno').onclick = () => { window.Geluid.mag = true; nieuwTweetal(); }; Y.$('#resumego').focus({ preventScroll: true });
  };

  /* ---------- start ---------- */
  Y.les = () => {
    kader(); const solo = Y.params.get('stap') === '1';
    document.addEventListener('keydown', e => { toets = true; if (/^[1-6]$/.test(e.key) && e.target.tagName !== 'INPUT' && !e.ctrlKey && !e.metaKey && !e.altKey && !el.spel.hidden) { const b = [...(bordje || toneel.over).querySelectorAll('button:not([disabled])'), ...(bordje ? [] : el.knoppen.querySelectorAll('button:not([disabled])'))][+e.key - 1]; if (b) { e.preventDefault(); b.click(); } } });
    document.addEventListener('pointerdown', () => { toets = false; window.Geluid.mag = true; });
    document.addEventListener('click', e => { if (Y.nu() - getekend < Y.RUST && e.isTrusted && e.target.closest('#knoppen,.over,#bordje') && !e.target.closest('input')) { e.stopPropagation(); e.preventDefault(); } }, true);
    toneel.beeld.addEventListener('click', e => { if (S.scherm !== 'lus' || bezig || Y.nu() - getekend < Y.RUST) return; const s = g(), d = e.target.closest('[data-k]'); if (d && s.fase === 'deur') return zet('kies', d.dataset.k); if (s.fase === 'wekker' && !(s.open && s.deel > 1)) return zet('uit'); if (e.target.closest('.blad-k') && (s.fase === 'kal' || s.fase === 'kal2')) zet('wacht'); });
    let sm = Y.smal(); addEventListener('resize', () => { if (Y.smal() !== sm) { sm = Y.smal(); if (!bezig && !el.spel.hidden && !['breuk', 'spooruit'].includes(document.body.dataset.fase) && S.scherm !== 'nummer') toon(); } });
    if (solo) { S = Object.assign(vers(), { solo: true, scherm: 'eigen' }); return toon(); }
    const x = laad(); S = x ? x.S : vers(); if (x && (!x.zelfde || x.oud)) { S.vorig = S.scherm === 'verder' ? S.vorig || 'lus' : S.scherm; S.scherm = 'verder'; } else if (S.scherm === 'verder') S.scherm = S.vorig || 'lus';
    laatsteTik = x ? Y.nu() : 0; toon(); tikker = setInterval(tik, 1000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tik(); });
    window.YaraLes = { get S() { return S; }, get leven() { return stand.l; }, R, naar, tikker };
  };
})();
