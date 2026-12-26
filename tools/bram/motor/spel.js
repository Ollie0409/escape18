/* Stuur Bram: het scherm van het tweetal, van de proefbeller tot het personeelsnummer. De regels staan in regels.js, de meting en het opslaan in haken.js (api).
   B.speel(host, st, api): host is een leeg element; st is run().br (alles wat na herladen terug moet, staat daarin); api = { bewaar, log, eindcheck, lees, klas }. */
(function (B) {
  'use strict';
  const S = B.geluid, KALM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const STAPPEN = ['oefen', 'k_tr', 'k_zk', 'k_bel', 'k_her', 'a_tr', 'a_zk', 'a_bel', 'a_her', 'a_nog', 'wacht', 'mail', 's_tr', 's_zk', 's_bel', 's_her', 'b_tr', 'b_zk', 'b_bel', 'b_her', 'b_nog', 'nummer'];
  B.STAPPEN = STAPPEN;
  const Z = { k: 'z1-kiezen', a: 'z3-aanmelden', s: 'z2-beginnen', b: 'z4-kijken' }, zaakVan = s => Z[s[0]], ls = s => B.thema(zaakVan(s)), DEEL2 = STAPPEN.indexOf('mail');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  B.esc = esc;
  B.kopHtml = (naam, stand) => `<header class="br-kop"><b class="br-merk">Stuur Bram</b><ol class="br-weg" id="br-weg" aria-label="Waar je bent">${B.zaken.map((z, i) => `<li data-nr="${i + 1}">${z.naam}</li>`).join('')}<li data-nr="5">Finale</li></ol><button type="button" class="br-woordknop" id="br-woordknop" hidden>Woord van het bord</button><b class="br-score" id="br-score">${stand || ''}</b><button type="button" class="br-lees" id="br-lees" hidden>Lees voor</button><button type="button" class="br-demp" id="br-demp" aria-pressed="false">${B.icoon.geluid}</button></header>`;
  B.decor = `<svg class="br-decor" viewBox="0 0 1366 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 372H1366V460H0Z" fill="#62aea6"/><path d="M0 372H1366" stroke="#17161f" stroke-width="5"/>
    <g stroke="#17161f" stroke-width="5" stroke-linejoin="round" opacity=".9"><path d="M60 60H214V220H60Z" fill="#dff3f7"/><path d="M137 60V220M60 140H214"/><path d="M50 220H224V236H50Z" fill="#fff"/></g>
    <g stroke="#17161f" stroke-width="5" stroke-linejoin="round" opacity=".9"><path d="M560 300H880V316H560Z" fill="#c98a55"/><path d="M586 216H616V300H586Z" fill="#c9443a"/><path d="M616 204H650V300H616Z" fill="#f0c23b"/><path d="M650 222H680V300H650Z" fill="#fffdf7"/><path d="M688 300L712 214L742 222L718 306Z" fill="#a8d4e6"/><path d="M812 300V262Q830 226 848 262V300Z" fill="#c98a55"/><path d="M830 250Q800 214 812 186Q832 206 830 250Q834 200 862 190Q866 224 830 250Z" fill="#1d8a62"/></g></svg>`;
  B.dempKnop = (el, zeg) => { if (!el) return; const zet = () => { el.setAttribute('aria-pressed', S.stil); el.setAttribute('aria-label', S.stil ? 'Geluid staat uit. Tik voor geluid (M)' : 'Geluid staat aan. Tik voor stil (M)'); }; zet(); el.onclick = () => { S.wek(); S.demp(!S.stil); zet(); if (zeg) zeg(S.stil ? 'Geluid uit' : 'Geluid aan'); }; };

  B.speel = function (host, st, api) {
    let beurt = 0, klikker = null, rust = 0, dood = false, ring = 0, inWoord = false;
    host.innerHTML = `<div class="br br-spel" id="br-app">${B.kopHtml()}<main class="br-toneel" id="br-toneel">${B.decor}<div id="br-bram" class="br-bram"></div><div id="br-belB" class="br-ballon br-belB" hidden></div><div id="br-brB" class="br-ballon br-brB" hidden></div>
      <div id="br-wie" class="br-wie"><div id="br-lijst" class="br-lijst"></div><div id="br-bij" class="br-bij"></div><div id="br-kal" class="br-kal" hidden></div></div><div id="br-punt" class="br-punt" aria-hidden="true"></div></main>
      <section class="br-deck" id="br-deck" aria-label="Kiezen"><p id="br-op" class="br-op"></p><div id="br-keus" class="br-keus"></div></section><div id="br-mail" class="br-mail"></div></div><div id="br-live" class="sr" aria-live="polite"></div>`;
    const $ = s => host.querySelector(s), app = $('#br-app'), nu = () => Date.now();
    /* lusNr: na een sprong (woord van het bord, eindcheck) lossen oude beloften nooit meer op, zodat een oude ronde niet doorloopt */
    let lusNr = 0;
    const wacht = ms => { const n = lusNr; return new Promise(r => setTimeout(() => { if (n === lusNr && !dood) r(); }, KALM() ? Math.min(ms, 350) : ms)); }, uit = a => a[Math.floor(Math.random() * a.length)];
    let vorige = []; const zin = a => { let z; do z = uit(a); while (vorige.includes(z) && a.length > vorige.length); vorige = vorige.concat(z).slice(-4); return z; };
    const live = t => { $('#br-live').textContent = t; }, leeft = m => !dood && m === beurt;

    /* tijd: deel 1 telt vanaf het eind van de startcheck, deel 2 vanaf het woord van het bord. Geen klok op het scherm. */
    const deel2 = s => STAPPEN.indexOf(s) >= DEEL2, sec = () => (nu() - (deel2(st.stap) ? st.t2 : st.t1)) / 1000, laat = s => sec() > (B.d.tijd[s] || 1e9);

    /* figuren en ballonnen */
    const teken = (mood, arm) => { $('#br-bram').innerHTML = B.bramSvg({ mood, arm }); };
    const bram = (mood, arm) => { const s = $('#br-bram svg'); if (!s) return teken(mood, arm); s.classList.remove('praat'); s.dataset.mood = mood; if (arm) s.dataset.arm = arm; };
    async function zeg(sel, tekst, o) {
      o = o || {}; const el = $(sel), mijn = beurt; el.hidden = false; el.classList.toggle('hard', !!o.hard); el.classList.toggle('zacht', !!o.zacht); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
      const s = $('#br-bram svg'), vanBram = sel === '#br-brB'; if (vanBram && s) s.classList.add('praat'); if (o.hard) S.mega();
      if (KALM()) el.textContent = tekst;
      else for (let i = 0; i <= tekst.length; i += 2) { if (!leeft(mijn)) break; el.innerHTML = `<span>${esc(tekst.slice(0, i))}</span><span class="weg">${esc(tekst.slice(i))}</span>`; if (vanBram && i % 6 === 0) S.mompel(tekst[i] || ' ', o.hard ? 105 : 125); await wacht(22); }
      if (leeft(mijn)) { el.textContent = tekst; if (s) s.classList.remove('praat'); }
    }
    const stil = sel => { const e = $(sel); e.hidden = true; e.textContent = ''; e.classList.remove('hard', 'zacht'); };
    const lijst = (html, onder, dat) => { $('#br-lijst').innerHTML = html; $('#br-lijst').classList.remove('vlag', 'gaat'); $('#br-bij').textContent = onder || ''; $('#br-wie').classList.remove('later');
      const k = $('#br-kal'); k.hidden = !dat; if (dat) { k.innerHTML = `<b>${B.maand3(dat[1])}</b>${dat[0]}`; k.classList.remove('om'); void k.offsetWidth; k.classList.add('om'); } };
    const kast = (L, open) => lijst(`<div class="br-kast"><p>Zijn laatjes</p>${L.map(l => `<i class="${st.hoofd[l] !== undefined && l !== open ? 'vol' : ''}${l === open ? ' nu' : ''}">${B.laatjes[l].naam}</i>`).join('')}</div>`);

    /* onderkant */
    let toetsen = false; /* wie met het toetsenbord speelt, staat meteen op de eerste keuze */
    const deck = (opdracht, html, klas) => { const o = $('#br-op'), k = $('#br-keus'); o.textContent = opdracht || ''; o.hidden = !opdracht; k.className = 'br-keus ' + (klas || ''); k.innerHTML = html || ''; rust = performance.now() + 230; klikker = null; const b = k.querySelectorAll('button:not([disabled])'); if (b.length === 1 || (toetsen && b.length)) b[0].focus({ preventScroll: true }); };
    const kies = () => { const mijn = beurt, n = lusNr; return new Promise(r => { klikker = (k, b) => { if (leeft(mijn) && n === lusNr) r([k, b]); }; }); };
    const druk = b => { if (dood || !b || b.disabled || !klikker || performance.now() < rust) return; S.wek(); const k = klikker; klikker = null; k(b.dataset.k, b); };
    const dicht = () => $('#br-keus').querySelectorAll('button').forEach(b => { b.disabled = true; });
    const opKlik = e => { if (e.detail > 0) toetsen = false; const b = e.target.closest('[data-k]'); if (b && host.contains(b) && !b.dataset.gesleept) druk(b); };
    const opToets = e => { if (/^(Tab|Enter| |[0-9])$/.test(e.key)) toetsen = true; if (dood || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'm' || e.key === 'M') { $('#br-demp').click(); return; }
      const n = e.key === '0' ? 10 : +e.key; if (!(n >= 1) || e.repeat) return; const b = [...host.querySelectorAll(app.classList.contains('post') ? '#br-mail [data-k]' : '#br-keus [data-k]')].filter(x => !x.disabled)[n - 1]; if (b) { e.preventDefault(); druk(b); } };
    document.addEventListener('click', opKlik); document.addEventListener('keydown', opToets);
    /* een briefje mag je ook naar Bram slepen */
    let sl = null, sx = 0, sy = 0, ver = false;
    const neer = e => { sl = e.target.closest('.br-briefje'); if (!sl || sl.disabled) { sl = null; return; } sx = e.clientX; sy = e.clientY; ver = false; };
    const beweeg = e => { if (!sl) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!ver && Math.hypot(dx, dy) > 10) { ver = true; sl.classList.add('sleep'); sl.dataset.gesleept = '1'; S.plop(); } if (ver) sl.style.transform = `translate(${dx}px,${dy}px) rotate(-2deg)`; };
    const los = e => { if (!sl) return; const k = sl; sl = null; if (!ver) return; const r = $('#br-bram').getBoundingClientRect(), raak = e.type === 'pointerup' && e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 40 && e.clientY < r.bottom; k.classList.remove('sleep'); if (raak) { delete k.dataset.gesleept; druk(k); } else { k.style.transform = ''; setTimeout(() => delete k.dataset.gesleept, 60); } };
    $('#br-keus').addEventListener('pointerdown', neer); addEventListener('pointermove', beweeg); addEventListener('pointerup', los); addEventListener('pointercancel', los);

    const kop = () => {
      const s = st.stap, i0 = s === 'wacht' ? 1 : s === 'nummer' ? 4 : s === 'mail' ? 2 : s === 'oefen' ? 0 : ['k', 'a', 's', 'b'].indexOf(s[0]);
      host.querySelectorAll('#br-weg li').forEach((l, i) => { l.className = i === i0 ? 'nu' : i < i0 ? 'klaar' : ''; if (i === i0) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
      const p = B.stand(st); $('#br-score').textContent = p + (p === 1 ? ' punt' : ' punten'); $('#br-woordknop').hidden = deel2(s) || s === 'wacht';
    };
    const punten = p => {
      if (p) { const e = $('#br-punt'); e.textContent = (p > 0 ? '+' : '') + p; e.classList.toggle('min', p < 0); e.classList.remove('toon'); void e.offsetWidth; e.classList.add('toon'); setTimeout(() => e.classList.remove('toon'), 1300); }
      kop(); const s = $('#br-score'); s.classList.remove('op'); void s.offsetWidth; s.classList.add('op');
    };
    const schoon = () => { stil('#br-belB'); stil('#br-brB'); $('#br-toneel').classList.remove('staar'); };

    async function geefBriefje(knop) { /* het briefje vliegt naar Bram; wachten met de gewone klok, zodat het ook zonder beweging klopt */
      const van = knop.getBoundingClientRect(), r = $('#br-bram').getBoundingClientRect(), k = knop.cloneNode(true); S.plak(); knop.classList.add('weg');
      if (!KALM() && k.animate) { k.classList.add('vlucht'); k.removeAttribute('data-k'); k.setAttribute('aria-hidden', 'true'); app.append(k); Object.assign(k.style, { left: van.left + 'px', top: van.top + 'px', width: van.width + 'px', height: van.height + 'px', transform: 'none' });
        const nx = r.left + r.width * .5 - van.width / 2 - van.left, ny = r.top + r.height * .72 - van.top; try { k.animate([{ transform: 'none' }, { transform: `translate(${nx}px,${ny}px) rotate(-6deg) scale(.35)`, opacity: .9 }], { duration: 330, easing: 'ease-in', fill: 'forwards' }); } catch (e) { /* oude browser */ } }
      await wacht(340); k.remove(); await wacht(90);
    }
    const briefjes = (l, zonder) => { const L = B.laatjes[l]; return B.hussel([0, 1, 2], Math.random).map(i => `<button type="button" class="br-briefje" data-k="${i}">${esc(L.b[i].t)}</button>`).join('') + `<button type="button" class="br-briefje op" data-k="zoek">${B.icoon.map}<span>Weten we niet. Zoek het op.</span></button>`; };

    /* ----- een laatje vullen ----- */
    async function leer(l, vraag, L, herstel) {
      schoon(); kast(L, l); bram('denkt', 'rust'); deck(herstel ? 'Geef Bram een nieuw briefje' : 'Geef Bram een briefje', briefjes(l)); live(vraag); const t = nu();
      zeg('#br-brB', vraag); const [k, b] = await kies(); beurt++; const keuze = k === 'zoek' ? B.ZOEK : +k; B.train(st, l, keuze); st.sec = st.sec || {}; st.sec[l] = (st.sec[l] || 0) + Math.round((nu() - t) / 1000); st.k++; api.bewaar();
      dicht(); await geefBriefje(b); kast(L);
      if (herstel && keuze !== 0) { /* na een foute reparatie meteen de reden */
        bram(keuze === B.ZOEK ? 'denkt' : 'betrapt', keuze === B.ZOEK ? 'map' : 'schouders'); S.fout(); zeg('#br-brB', keuze === B.ZOEK ? uit(B.zinnen.zoekEcho) : zin(B.zinnen.weerfout));
        deck('', kaartje(keuze === B.ZOEK ? 'zoek' : 'fout', keuze === B.ZOEK ? 'Opzoeken' : 'Weer fout', '', keuze === B.ZOEK ? B.laatjes[l].regel : B.laatjes[l].b[keuze].w, 'Bij de volgende herstelronde mag je het nog een keer proberen.', 'Verder')); await kies(); beurt++; return;
      }
      bram('trots', keuze === B.ZOEK ? 'map' : 'mok'); if (herstel) S.goed(); await zeg('#br-brB', keuze === B.ZOEK ? zin(B.zinnen.zoekEcho) : herstel ? 'Dat klopt. Dat had ik zelf ook bijna.' : B.laatjes[l].b[keuze].echo); await wacht(560);
    }
    const kaartje = (soort, woord, klein, p1, p2, knop, extra) => `<div class="br-uitslag ${soort}"><div class="br-merkje">${woord}${klein ? `<small>${klein}</small>` : ''}</div><div><p>${esc(p1)}</p>${p2 ? `<p class="klein">${esc(p2)}</p>` : ''}</div><div class="br-knoppen">${extra || ''}<button type="button" class="br-knop" data-k="v">${knop}</button></div></div>`;
    async function training(s) {
      const L = ls(s), V = B.hussel(L.filter(l => l !== 'teLaat' && l !== 'mail'), B.rng(st.seed + 5)).concat(L.filter(l => l === 'teLaat' || l === 'mail'));
      while (st.k < V.length) { const l = V[st.k]; if (laat(s)) { B.train(st, l, B.ZOEK); st.k++; continue; } await leer(l, B.laatjes[l].vraag, L); if (dood) return; }
    }
    /* ----- Zeker of Twijfel, per briefje ----- */
    async function zeker(s) {
      const kan = ls(s).filter(l => st.hoofd[l] !== B.ZOEK); if (!kan.length) return; const aan = new Set(st.zeker.filter(l => kan.includes(l)));
      schoon(); kast(ls(s)); bram('zeker', 'mega'); S.mega(); zeg('#br-brB', s === 'k_zk' ? 'Ik heb een megafoon. Wat mag hard?' : 'De megafoon weer. Wat mag hard?');
      const html = () => kan.map(l => `<button type="button" class="br-mk${aan.has(l) ? ' aan' : ''}" data-k="${l}" aria-pressed="${aan.has(l)}"><b>${esc(B.laatjes[l].naam)}</b><span>${esc(B.laatjes[l].b[st.hoofd[l]].t)}</span><em>${aan.has(l) ? B.icoon.mega + 'Zeker' : B.icoon.fluister + 'Twijfel'}</em></button>`).join('') + '<button type="button" class="br-knop" data-k="klaar">Klaar</button>';
      deck('Tik aan wat jullie zeker weten. Zeker: goed 4 erbij, fout 4 eraf. Twijfel: goed 2, fout 1.', html(), 'mk');
      for (;;) { const [k] = await kies(); if (k === 'klaar') break; if (aan.has(k)) aan.delete(k); else aan.add(k); S.klik(); $('#br-keus').innerHTML = html(); const f = $(`#br-keus [data-k="${k}"]`); if (f) f.focus({ preventScroll: true }); }
      beurt++; st.zeker = st.zeker.filter(l => !kan.includes(l)).concat([...aan]); api.bewaar(); dicht(); S.klik(); bram(aan.size ? 'zeker' : 'rust', aan.size ? 'mega' : 'rust'); await zeg('#br-brB', aan.size ? 'Prima. Dat hoort straks het hele gebouw.' : 'Alles fluisteren dus. Ook goed.'); await wacht(500);
    }
    /* ----- bellen ----- */
    async function telefoon(tekst) {
      schoon(); lijst(`<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="#f1e3c8"/><text x="100" y="130" text-anchor="middle" font-family="Archivo,Arial" font-weight="900" font-size="90" fill="#17161f">?</text></svg>`); $('#br-lijst').classList.add('gaat');
      bram('schrik', 'bel'); if (tekst) zeg('#br-brB', tekst); S.bel(); clearInterval(ring); ring = setInterval(() => S.bel(), 2600); deck('', `<button type="button" id="br-tel" class="br-tel" data-k="op">${B.icoon.telefoon}<b>Neem op</b></button>`); await kies(); clearInterval(ring); beurt++; S.klik();
    }
    async function trekOpen(knop, tekst) { dicht(); knop.classList.add('uit'); knop.insertAdjacentHTML('beforeend', `<span>${esc(tekst)}</span>`); S.la(); stil('#br-brB'); bram('denkt', 'bel'); await wacht(680); }
    const later = (soort, p, tekst) => { $('#br-lijst').innerHTML = B.gevolg(soort, p); $('#br-lijst').classList.toggle('vlag', soort !== 'goed'); $('#br-bij').textContent = tekst; if (soort !== 'goed') { $('#br-kal').hidden = true; $('#br-wie').classList.add('later'); stil('#br-belB'); } };
    const TEL = { k_bel: 'De eerste echte. Laat mij maar.', a_bel: 'Vijf bellers. Dat red ik.', a_nog: 'Nog twee. Ik ben nu warm.', s_bel: 'Telefoon. Ik doe dit inmiddels blind.', b_bel: 'Weer eentje. Druk vandaag.', b_nog: 'De laatste twee. Daarna koffie.' };
    async function bellen(s) {
      if (st.rijVan !== s) { st.rij = B.maakRij(st, s); st.rijVan = s; st.k = 0; api.bewaar(); }
      if (st.k < st.rij.length && !laat(s)) await telefoon(TEL[s]); if (dood) return;
      while (st.k < st.rij.length && !laat(s)) { await beller(B.bellers[st.rij[st.k]], s, st.k + 1 >= st.rij.length); if (dood) return; }
      st.uitslag = B.sluit(st, s); st.uitslag.van = s; api.bewaar(); kop();
    }
    async function beller(b, s, laatste) {
      const L = B.laatjesBij(st, s); let poging = 0, eerste = '', zocht = false; const op = [], t = nu();
      schoon(); lijst(B.bellerSvg(b.p, 'vraag'), `${b.naam}, ${b.wie}`, b.dat); bram('denkt', 'bel'); live(`${b.naam}, ${b.wie}, ${B.datum(b.dat)}: ${b.v}`); zeg('#br-belB', b.v);
      for (;;) {
        deck('Welk laatje moet open?', L.map(l => `<button type="button" class="br-la" data-k="${l}"${op.includes(l) ? ' disabled' : ''}>${esc(l === B.TOETS ? B.oefen.naam : B.laatjes[l].naam)}</button>`).join(''), L.length > 6 ? 'veel' : '');
        const [l, knop] = await kies(); beurt++; eerste = eerste || l; $('#br-belB').textContent = b.v; const hard = st.zeker.includes(l), k = l === B.TOETS ? st.toets : st.hoofd[l], briefje = l === B.TOETS ? B.oefen.b[k].t : k === B.ZOEK || k === undefined ? 'Zoek op' : B.laatjes[l].b[k].t;
        const u = B.oordeel(st, b, l, poging), r = B.boek(st, b, l, u), klaar = u.soort !== 'zacht' && u.soort !== 'onzin'; if (u.soort === 'zoek') zocht = true;
        if (klaar) { st.k++; api.log('answer', { room: B.zaakVan[b.l], q: 'b-' + b.id, choice: eerste === B.TOETS ? 'toets' : 'l-' + eerste, first: u.soort === 'goed' && !op.length, tries: op.length + 1, hint: zocht, sec: Math.round((nu() - t) / 1000), right: u.soort === 'goed' }); }
        op.push(l); api.bewaar(); await trekOpen(knop, briefje);
        const zegt = l === B.TOETS ? B.oefen.b[k].zegt : B.zegt(st, l, b), kop2 = () => $('#br-lijst svg');
        if (u.soort === 'zoek' || !zegt) { bram('denkt', 'map'); S.blad(); await zeg('#br-brB', zin(B.zinnen.zoek)); await wacht(420); }
        else { bram('zeker', hard ? 'mega' : 'bel'); await zeg('#br-brB', zegt, { hard, zacht: !hard }); await wacht(300); }
        if (u.soort === 'zacht') { kop2().dataset.mood = 'hm'; await zeg('#br-belB', u.zegt); continue; }
        if (u.soort === 'onzin') { poging++; kop2().dataset.mood = 'mis'; punten(r.p); S.poef(); await zeg('#br-belB', zin(B.zinnen.onzin)); bram('trots', 'bel'); await wacht(500); $('#br-belB').textContent = b.v; continue; }
        const klein = `${r.p > 0 ? '+' : ''}${r.p}${r.hard ? ' (megafoon)' : ''}`, knopT = laatste ? 'Verder' : 'Volgende beller'; let af;
        if (u.soort === 'goed') {
          kop2().dataset.mood = 'blij'; S.goed(); punten(r.p); deck('', kaartje('goed', 'Tevreden', klein, B.laatjes[b.l].regel, '', knopT)); af = kies(); const m = beurt; (async () => { await zeg('#br-belB', b.ja); if (!leeft(m)) return; await wacht(300); if (!leeft(m)) return; bram('trots', 'mok'); await zeg('#br-brB', zin(B.zinnen.trots)); })();
        } else if (u.soort === 'zoek') {
          kop2().dataset.mood = 'hm'; deck('', kaartje('zoek', 'Opgezocht', '0', B.laatjes[b.l].regel, '', knopT)); af = kies(); const m = beurt; (async () => { await zeg('#br-brB', zin(B.zinnen.gevonden)); if (leeft(m)) zeg('#br-belB', 'Oké. Ik wachtte wel.'); })();
        } else {
          const rx = u.weg ? ['Laat maar. Ik bel iemand anders.', 'bank', `${b.naam} hing op.`] : l === 'teLaat' && u.wat === 'laatje' ? ['Te laat? Ik? O.', 'bank', `${b.naam} dacht: te laat. Dat klopte niet.`] : b.nee[u.briefje] || b.nee.x, waarom = u.wat === 'briefje' ? B.laatjes[l].b[u.briefje].w : b.tip;
          kop2().dataset.mood = u.weg ? 'mis' : 'blij'; bram('trots', 'bel'); await zeg('#br-belB', rx[0]); await wacht(420 + 26 * rx[0].length);
          S.fout(); punten(r.p); later(rx[1], b.p, rx[2]); deck('', kaartje('fout', 'Fout advies', klein, waarom, '', knopT)); af = kies(); const m = beurt;
          (async () => { await wacht(320); if (!leeft(m)) return; $('#br-toneel').classList.add('staar'); stil('#br-belB'); bram('betrapt', 'schouders'); await zeg('#br-brB', zin(u.wat === 'briefje' ? B.zinnen.betrapt : B.zinnen.laatje)); await wacht(1300); if (leeft(m)) $('#br-toneel').classList.remove('staar'); })();
        }
        live($('#br-deck').innerText); await af; beurt++; return;
      }
    }
    /* ----- na een ronde: de uitslag en herstellen ----- */
    const uitslagTekst = () => { const u = st.uitslag || { ronde: 0, van: '' }, N = st.log.slice(-9), n = B.zaken.find(z => z.id === B.RONDEN[u.van]); return { kop: n ? n.naam : 'Ronde', p: u.ronde }; };
    async function herstel(s) {
      const L = s === 'b_her' ? B.alle : ls(s); if (st.herstelVan !== s) { st.herstel = B.kapot(st, L).filter(l => st.hoofd[l] !== undefined).slice(0, 4); st.herstelVan = s; api.bewaar(); } const H = st.herstel;
      if (st.k === 0) {
        const u = uitslagTekst(); schoon(); kast(H.length ? H : ls(s)); bram(H.length ? 'betrapt' : 'trots', H.length ? 'schouders' : 'mok'); if (H.length) S.poef(); else S.goed();
        zeg('#br-brB', H.length ? (H.length === 1 ? 'Eén laatje klopt niet. Ik zeg niet wie het deed.' : `${['', '', 'Twee', 'Drie', 'Vier'][H.length]} laatjes kloppen niet. Ik zeg niet wie het deed.`) : 'Alles klopt. Ik ben ingewerkt.');
        const tijd = H.length && !laat(s); deck('', `<div class="br-uitslag ${u.p > 0 ? 'goed' : 'zoek'}"><div class="br-merkje">${u.kop}<small>${u.p > 0 ? '+' : ''}${u.p}</small></div><div><p>${u.p > 0 ? `Deze ronde: ${u.p} ${u.p === 1 ? 'punt' : 'punten'} erbij.` : u.p < 0 ? 'Een slechte ronde telt als 0. Jullie raken niets kwijt.' : 'Deze ronde: 0 punten.'}</p></div><div class="br-knoppen"><button type="button" class="br-knop" data-k="v">${tijd ? (H.length === 1 ? 'Nieuw briefje' : 'Nieuwe briefjes') : 'Verder'}</button></div></div>`); await kies(); beurt++; if (dood) return;
      }
      while (st.k < H.length && !laat(s)) { await leer(H[st.k], B.laatjes[H[st.k]].weer, H, true); if (dood) return; }
      logZaak(s[0]);
    }
    /* de meting per onderwerp, één keer: per laatje het eerste briefje, en de tijd van het onderwerp */
    function logZaak(c) {
      st.gelogd = st.gelogd || []; if (st.gelogd.includes(c)) return; st.gelogd.push(c); const id = Z[c], L = B.thema(id).filter(l => st.eerst[l] !== undefined); st.zaakT = st.zaakT || {};
      L.forEach(l => api.log('answer', { room: id, q: 'l-' + l, choice: st.eerst[l] === B.ZOEK ? 'zoek' : 'b' + st.eerst[l], first: st.eerst[l] === 0, tries: Math.min(20, st.pog[l] || 1), hint: !!st.zocht[l], sec: (st.sec || {})[l] || 0, right: st.hoofd[l] === 0 }));
      api.log('room', { room: id, sec: Math.round((nu() - (st.zaakT[c] || nu())) / 1000) }); api.zaakKlaar(id); api.bewaar();
    }

    /* ----- een mail voor Bram: zijn muis kruipt naar de knop. Elk teken van nep trekt hem terug. ----- */
    function mail() {
      return new Promise(klaar => {
        schoon(); deck('', ''); app.classList.add('post'); const M = B.mail, el = $('#br-mail'), mijn = beurt;
        el.innerHTML = `<div class="links"><div class="br-ballon" id="br-postB">Een mail van DUO. Ik klik even.</div><div class="b">${B.bramSvg({ mood: 'rust', arm: 'rust' })}</div></div>
          <div class="brief" role="group" aria-label="Oefenmail"><header><span>Houd Bram tegen. Tik 3 dingen aan die nep zijn.</span><span class="stempel">${M.stempel}</span></header>${M.delen.map((d, i) => `<button type="button" class="deel${d.knop ? ' knopje' : ''}" data-k="${i}">${esc(d.t)}</button>`).join('')}</div><div id="br-muis" class="br-muis">${B.icoon.hand}</div>`;
        const svg = el.querySelector('.bram'), hand = $('#br-muis'); let p = 0, nep = 0, mis = 0, vorig = performance.now(), aan = true; S.plop();
        const zegt = (t, m) => { $('#br-postB').textContent = t; svg.dataset.mood = m; };
        const zet = () => { const k = el.querySelector('.knopje').getBoundingClientRect(), a = el.getBoundingClientRect(), w = hand.offsetWidth, x1 = k.left - a.left + k.width * .7, y1 = k.top - a.top + k.height * .4, x0 = a.width - w - 10, y0 = Math.min(a.height - w * 1.3, y1 + a.height * .42); hand.style.transform = `translate(${x0 + (x1 - x0) * p}px,${y0 + (y1 - y0) * p}px)`; };
        zet(); rust = performance.now() + 450;
        const lus = n => { if (!aan || !leeft(mijn)) return; if (!KALM() && !document.hidden) p += Math.min(.1, Math.max(0, n - vorig) / 1000) / 55; vorig = n; if (p >= 1) return af(false); zet(); requestAnimationFrame(lus); };
        const volgende = () => { klikker = (k, b) => { if (leeft(mijn)) tik(+k, b); }; };
        const tik = (i, b) => { const d = M.delen[i]; b.disabled = true; b.insertAdjacentHTML('beforeend', `<em>${esc(d.w)}</em>`);
          if (d.nep) { b.classList.add('nep'); nep++; p = Math.max(0, p - .2); S.goed(); zegt(['', 'O. Dat adres is raar, ja.', 'Oké. Ik wacht nog even.', 'Nep. Dat zag ik ook al.'][nep], nep === 3 ? 'trots' : 'schrik'); if (nep === 3) return af(true); }
          else { b.classList.add('echt'); mis++; p = Math.min(1, p + .42); S.fout(); zegt('Zie je wel. Niks mis mee.', 'rust'); if (mis >= 2) return af(false); } zet(); volgende(); };
        const af = goed => { aan = false; const pt = goed ? (mis ? B.punt.mailMis : B.punt.mail) : B.punt.mailFout; st.ronde += pt; st.mail = goed ? 1 : 0; st.stap = 's_tr'; st.k = 0; api.bewaar(); rust = performance.now() + 300;
          M.delen.forEach((d, i) => { const b = el.querySelectorAll('.deel')[i]; if (!b.disabled) { b.disabled = true; if (d.nep) { b.classList.add('nep'); b.insertAdjacentHTML('beforeend', `<em>${esc(d.w)}</em>`); } } });
          if (!goed) { p = 1; zet(); S.fout(); zegt('Geklikt. Was dat niet goed?', 'betrapt'); svg.dataset.arm = 'schouders'; } else { hand.hidden = true; svg.dataset.arm = 'mok'; }
          kop(); el.insertAdjacentHTML('beforeend', `<div class="br-mailuit">${kaartje(goed ? 'goed' : 'fout', goed ? 'Niet geklikt' : 'Geklikt', (pt > 0 ? '+' : '') + pt, goed ? 'DUO zet nooit een inloglink in een mail. Bram gaat zelf naar de site van DUO.' : 'Dit was een oefening. In het echt had een oplichter nu zijn inlog.', '', 'Verder')}</div>`);
          live(el.querySelector('.br-mailuit').innerText); klikker = () => { app.classList.remove('post'); el.innerHTML = ''; klaar(); }; el.querySelector('.br-knop').focus({ preventScroll: true }); };
        volgende(); requestAnimationFrame(lus);
      });
    }

    /* ----- oom Ton nam op: klopt het wat hij zei? Twee van de drie lastige bellers. ----- */
    async function tonBelt(terug) {
      const x = B.maakTon(st); if (!x) return ''; const b = x.b, zei = B.zegtK(b.l, x.k, b); api.bewaar(); schoon(); lijst(B.bellerSvg(b.p, 'vraag'), `${b.naam}, ${b.wie}`, b.dat); $('#br-bram').innerHTML = B.tonSvg(); live(`${b.naam}: ${b.v} Oom Ton zegt: ${zei}`); zeg('#br-belB', b.v); await zeg('#br-brB', zei); if (dood) return 'stop';
      deck('Oom Ton nam op. Klopt het wat hij zegt?', `<button type="button" class="br-knop" data-k="ja">Klopt</button><button type="button" class="br-knop" data-k="nee">Klopt niet</button><button type="button" class="br-knop wit" data-k="stop">${terug}</button>`, 'rij'); const [k] = await kies(); beurt++; if (dood || k === 'stop') { $('#br-bram').innerHTML = B.bramSvg({ mood: 'rust', arm: 'rust' }); return 'stop'; }
      const goed = (k === 'ja') === (x.k === 0); st.reeks = goed ? st.reeks + 1 : 0; st.reeksMax = Math.max(st.reeksMax || 0, st.reeks); if (goed) S.goed(); else S.fout(); $('#br-lijst svg').dataset.mood = x.k === 0 ? 'blij' : 'mis'; $('#br-bram').innerHTML = B.bramSvg({ mood: goed ? 'trots' : 'betrapt', arm: goed ? 'mok' : 'schouders' }); zeg('#br-brB', goed ? B.zinnen.reeks[st.reeks] || (x.k === 0 ? 'Hij had gelijk. Dat komt voor.' : 'Dat dacht ik ook. Bijna.') : 'Ik had hem ook geloofd.');
      deck('', kaartje(goed ? 'goed' : 'fout', x.k === 0 ? 'Het klopte' : 'Het klopte niet', 'op rij: ' + st.reeks, x.k === 0 ? B.laatjes[b.l].regel : B.laatjes[b.l].b[x.k].w, '', 'Nog een', `<button type="button" class="br-knop wit" data-k="stop">${terug}</button>`)); const [j] = await kies(); beurt++; api.bewaar(); return dood || j === 'stop' ? 'stop' : 'door';
    }

    /* ----- lastige bellers: twee vragen, dus twee laatjes. Alleen een reeks, geen punten. ----- */
    async function lastig(terug) {
      st.reeks = 0; schoon(); for (;;) {
        st.lastigN = (st.lastigN || 0) + 1; if (st.lastigN % 3 !== 1) { const k = await tonBelt(terug); if (dood || k === 'stop') return; if (k) continue; }
        const x = B.dubbel[B.maakDubbel(st)], L = B.laatjesDubbel(st, x), aan = []; api.bewaar(); schoon(); lijst(B.bellerSvg(x.p, 'vraag'), `${x.naam}, ${x.wie}`, x.dat); bram('denkt', 'bel'); live(`${x.naam}: ${x.v}`); zeg('#br-belB', x.v);
        deck('Twee vragen. Open twee laatjes.', L.map(l => `<button type="button" class="br-la" data-k="${l}">${esc(B.laatjes[l].naam)}</button>`).join('') + `<button type="button" class="br-knop wit" data-k="stop">${terug}</button>`, 'veel');
        let stop = false; while (aan.length < 2) { const [k, b] = await kies(); if (dood) return; if (k === 'stop') { stop = true; break; } aan.push(k); b.classList.add('uit'); b.disabled = true; b.insertAdjacentHTML('beforeend', `<span>${esc(st.hoofd[k] === undefined || st.hoofd[k] === B.ZOEK ? 'Zoek op' : B.laatjes[k].b[st.hoofd[k]].t)}</span>`); S.la(); }
        beurt++; if (stop) return; dicht(); const u = B.oordeelDubbel(st, x, aan); await wacht(700); bram('zeker', 'bel'); for (const l of aan) { await zeg('#br-brB', B.zegt(st, l, { dat: x.dat }) || 'Dat zoek ik nog op.'); await wacht(500); }
        st.reeks = u.goed ? st.reeks + 1 : 0; st.reeksMax = Math.max(st.reeksMax || 0, st.reeks); $('#br-lijst svg').dataset.mood = u.goed ? 'blij' : 'mis'; if (u.goed) S.goed(); else S.fout(); bram(u.goed ? 'trots' : 'betrapt', u.goed ? 'mok' : 'schouders'); zeg('#br-brB', u.goed ? B.zinnen.reeks[st.reeks] || zin(B.zinnen.trots) : zin(B.zinnen.betrapt));
        const reden = u.goed ? x.ls.map(l => B.laatjes[l].regel) : (u.kapot.length ? u.kapot : u.mist).map(l => B.laatjes[l].regel);
        deck('', kaartje(u.goed ? 'goed' : 'fout', u.goed ? 'Tevreden' : 'Fout advies', 'op rij: ' + st.reeks, reden[0], reden[1] || '', 'Nog een', `<button type="button" class="br-knop wit" data-k="stop">${terug}</button>`)); const [k] = await kies(); beurt++; api.bewaar(); if (dood || k === 'stop') return;
      }
    }

    /* ----- wachten op het woord van het bord ----- */
    const woordForm = (terug) => `<form class="br-woord" id="br-woord" novalidate><label for="br-w">Woord van het bord</label><input id="br-w" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12"><button type="submit" class="br-knop">Naar deel 2</button><p class="br-fout" id="br-wfout" role="alert"></p></form>`;
    const naarDeel2 = () => { ['k', 'a'].forEach(c => { const L = B.thema(Z[c]); L.forEach(l => { if (st.hoofd[l] === undefined) st.hoofd[l] = B.ZOEK; }); if (L.some(l => st.eerst[l] !== undefined)) logZaak(c); }); if (st.ronde) B.sluit(st, 'deel1'); st.t2 = nu(); st.stap = 'mail'; st.k = 0; st.zaakT = Object.assign({}, st.zaakT, { s: nu() }); api.bewaar(); };
    const bindWoord = klaar => { const f = $('#br-woord'); if (!f) return; f.addEventListener('submit', e => { e.preventDefault(); S.wek(); const i = $('#br-w'); if (B.woordGoed(i.value)) { S.klik(); klaar(); } else { S.poef(); $('#br-wfout').textContent = i.value.trim() ? 'Dat woord staat niet op het bord.' : 'Typ het woord dat op het bord staat.'; i.focus(); } }); };
    async function wachtOp() {
      ['k', 'a'].forEach(c => { if (B.thema(Z[c]).some(l => st.eerst[l] !== undefined)) logZaak(c); });
      for (;;) {
        schoon(); lijst(`<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="#dfe8ea"/><rect x="26" y="40" width="148" height="92" rx="6" fill="#fff" stroke="#17161f" stroke-width="6"/><path d="M70 150H130M100 132V150" stroke="#17161f" stroke-width="6" stroke-linecap="round"/><path d="M52 74H148M52 96H124" stroke="#9aa3ad" stroke-width="8" stroke-linecap="round"/></svg>`, 'Kijk naar het bord'); bram('trots', 'mok');
        zeg('#br-brB', 'Pauze. Ik haal koffie.'); deck('Straks staat er een woord op het bord. Typ het hier.', woordForm() + `<div class="br-knoppen los"><button type="button" class="br-knop wit" data-k="extra">Zolang: lastige bellers</button><p class="br-tip">Of zonder laptop: verzin een beller en bel je buren.</p><button type="button" class="br-link" data-k="geen">Het bord doet het niet</button></div>`, 'kolom');
        let gaat; const w = new Promise(r => { gaat = r; }); bindWoord(() => gaat('woord')); const k = await Promise.race([w, kies().then(x => x[0])]); beurt++; if (dood) return;
        if (k === 'extra') { await lastig('Terug'); if (dood) return; continue; }
        if (k === 'geen') { schoon(); bram('denkt', 'rust'); zeg('#br-brB', 'Zegt je docent dat ook? Dan gaan we gewoon door.'); deck('', `<button type="button" class="br-knop" data-k="ja">Ja, ga door met deel 2</button><button type="button" class="br-knop wit" data-k="nee">Nee, terug</button>`); const [j] = await kies(); beurt++; if (dood) return; if (j !== 'ja') continue; }
        naarDeel2(); return;
      }
    }
    /* ----- het personeelsnummer ----- */
    async function nummer() {
      ['s', 'b'].forEach(c => { const L = B.thema(Z[c]); L.forEach(l => { if (st.hoofd[l] === undefined) st.hoofd[l] = B.ZOEK; }); if (L.some(l => st.eerst[l] !== undefined)) logZaak(c); });
      for (;;) {
        const n = B.nummer(st), over = B.kapot(st, B.alle), rang = B.rang(st.punten); schoon(); $('#br-bram').innerHTML = B.bramSvg({ mood: 'trots', arm: 'mok', nr: n }); S.klik();
        lijst(`<div class="br-cijfers"><p><b>${st.tevreden}</b> van ${st.gebeld} bellers tevreden</p><p><b>${B.alle.length - over.length}</b> van ${B.alle.length} laatjes kloppen</p><p><b>${st.punten}</b> ${st.punten === 1 ? 'punt' : 'punten'}</p></div>`, rang); zeg('#br-brB', 'Ik heb nu een personeelsnummer. Het gaat goed met mij.');
        deck('Het nummer van jullie Bram. Draai je scherm naar wie het bord typt.', `<div class="br-nummer" id="br-nummer" aria-label="Nummer ${n}">${n}</div><div class="br-knoppen los">${over.length ? `<button type="button" class="br-knop" data-k="her">Herstel ${over.length === 1 ? 'een laatje' : over.length + ' laatjes'}</button>` : ''}<button type="button" class="br-knop${over.length ? ' wit' : ''}" data-k="extra">Lastige bellers</button><button type="button" class="br-knop wit" data-k="eind" id="br-eind">Het bord zegt: eindcheck</button></div>`, 'rij');
        const [k] = await kies(); beurt++; if (dood) return;
        if (k === 'extra') { await lastig('Terug naar het nummer'); if (dood) return; continue; }
        if (k === 'her') { const H = over.slice(0, 4); for (const l of H) { await leer(l, B.laatjes[l].weer, H, true); if (dood) return; } api.bewaar(); continue; }
        stop(); api.eindcheck(); return;
      }
    }

    const stap = {
      async oefen() {
        const O = B.oefen; schoon(); lijst(`<div class="br-kast"><p>Zijn laatjes</p><i>leeg</i><i>leeg</i><i>leeg</i></div>`); bram('denkt', 'rust');
        deck('Geef Bram een briefje', O.b.map((x, i) => `<button type="button" class="br-briefje" data-k="${i}">${esc(x.t)}</button>`).join('')); zeg('#br-brB', O.vraag); let [k, b] = await kies(); beurt++; k = +k; st.toets = k; api.bewaar(); dicht(); await geefBriefje(b);
        lijst(`<div class="br-kast"><p>Zijn laatjes</p><i class="vol">${O.naam}</i><i>leeg</i><i>leeg</i></div>`); bram('trots', 'rust'); await zeg('#br-brB', O.b[k].echo); await wacht(600); if (dood) return;
        await telefoon(''); if (dood) return; schoon(); lijst(B.bellerSvg(O.beller.p, 'vraag'), `${O.beller.naam}, ${O.beller.wie}`, O.beller.dat); bram('denkt', 'bel'); deck('Welk laatje moet open?', `<button type="button" class="br-la" data-k="toets">${O.naam}</button>`); zeg('#br-belB', O.beller.v); [, b] = await kies(); beurt++;
        await trekOpen(b, O.b[k].t); bram('zeker', 'bel'); await zeg('#br-brB', O.b[k].zegt); await wacht(300); const R = k ? O.fout : O.goed; $('#br-lijst svg').dataset.mood = 'blij'; await zeg('#br-belB', R[0]); await wacht(800); if (dood) return;
        later(R[1], O.beller.p, R[2]); if (k) { S.fout(); $('#br-toneel').classList.add('staar'); bram('betrapt', 'schouders'); await zeg('#br-brB', 'Dat had ik van jullie.'); } else { S.goed(); bram('trots', 'mok'); await zeg('#br-brB', 'Dat wist ik.'); }
        deck('', kaartje('zoek', 'Bram zegt alles door', '', 'Goed advies: 2 punten erbij. Fout: 1 eraf.', 'Weten jullie iets niet? Laat het hem opzoeken: 0 punten.', 'Snap ik')); await kies(); beurt++;
      },
      wacht: wachtOp, mail, nummer
    };
    ['k', 'a', 's', 'b'].forEach(c => { stap[c + '_tr'] = () => training(c + '_tr'); stap[c + '_zk'] = () => zeker(c + '_zk'); stap[c + '_bel'] = () => bellen(c + '_bel'); stap[c + '_her'] = () => herstel(c + '_her'); });
    stap.a_nog = () => bellen('a_nog'); stap.b_nog = () => bellen('b_nog');

    function opnieuw() { beurt++; clearInterval(ring); app.classList.remove('post'); $('#br-mail').innerHTML = ''; inWoord = false; klikker = null; }
    /* Een tweetal dat achterloopt: het woord van het bord kan vanaf elk scherm van deel 1. */
    $('#br-woordknop').onclick = () => { if (inWoord) return; opnieuw(); inWoord = true; lusNr++; schoon(); bram('schrik', 'rust'); zeg('#br-brB', 'Is de klas al verder? Dan gaan we mee.'); deck('Staat er een woord op het bord? Typ het hier.', woordForm() + `<div class="br-knoppen los"><button type="button" class="br-knop wit" data-k="terug">Nee, terug</button></div>`, 'kolom'); bindWoord(() => { naarDeel2(); inWoord = false; beurt++; draaiNieuw(); }); kies().then(() => { inWoord = false; beurt++; draaiNieuw(); }); };
    /* de lus van daarvoor staat stil op een oude beurt; een nieuwe begint bij de opgeslagen stap */
    const draaiNieuw = () => { const n = ++lusNr; (async () => { kop(); while (!dood && n === lusNr) { const s = st.stap; if (/_tr$/.test(s) && st.k === 0) { st.zaakT = st.zaakT || {}; if (!st.zaakT[s[0]]) st.zaakT[s[0]] = nu(); } await stap[s](); if (dood || n !== lusNr) return; beurt++; if (st.stap === s) { st.stap = STAPPEN[Math.min(STAPPEN.length - 1, STAPPEN.indexOf(s) + 1)]; st.k = 0; } api.bewaar(); kop(); } })(); };

    /* de eindcheck komt vanzelf als het bord daar al is (tijd.eindcheck na het woord) */
    const klok = setInterval(() => { if (dood || !deel2(st.stap) || !st.t2) return; if ((nu() - st.t2) / 1000 > B.d.tijd.eindcheck && !$('#br-nood')) { app.insertAdjacentHTML('beforeend', `<div class="br-nood" id="br-nood" role="alertdialog" aria-labelledby="br-noodt"><div><p id="br-noodt">Tijd. De klas doet nu de eindcheck.</p><button type="button" class="br-knop" id="br-noodk">Naar de eindcheck</button></div></div>`); const b = $('#br-noodk'); b.onclick = () => { if (st.ronde) B.sluit(st, 'eind'); ['s', 'b'].forEach(c => { const L = B.thema(Z[c]); L.forEach(l => { if (st.hoofd[l] === undefined) st.hoofd[l] = B.ZOEK; }); if (L.some(l => st.eerst[l] !== undefined)) logZaak(c); }); st.stap = 'nummer'; st.k = 0; api.bewaar(); stop(); api.eindcheck(); }; b.focus(); } }, 1000);
    B.dempKnop($('#br-demp'), live);
    if (api.lees) { const b = $('#br-lees'); b.hidden = false; b.onclick = () => api.lees([...host.querySelectorAll('#br-belB,#br-brB,#br-op,#br-keus button:not([disabled]),.br-uitslag p')].filter(e => !e.hidden && e.offsetWidth).map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join('. ')); }
    function stop() { if (dood) return; dood = true; clearInterval(ring); clearInterval(klok); document.removeEventListener('click', opKlik); document.removeEventListener('keydown', opToets); removeEventListener('pointermove', beweeg); removeEventListener('pointerup', los); removeEventListener('pointercancel', los); }
    teken('rust', 'rust'); addEventListener('pointerdown', () => S.wek(), { once: true });
    if (api.alleenLastig) (async () => { kop(); await lastig('Terug naar het bord'); if (!dood) { stop(); api.alleenLastig(); } })(); else draaiNieuw();
    return { stop, st };
  };
})(globalThis.BRAM);
