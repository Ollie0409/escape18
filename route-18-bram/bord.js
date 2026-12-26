/* Gemaakt door tools/bram/maak.py; niet met de hand wijzigen. */
/* Klasbord "Stuur Bram": opening, inloggen, deel 1, oom Ton, deel 2, nummers, eindcheck, finale, de code, Bram belt jou en het slot. Verstuurt niets (CSP connect-src 'none').
   Toetsen: spatie = verder, pijl links en rechts = een fase terug of vooruit, S = alle laptops stil, M = geluid van het bord, F = volledig scherm. Bij de nummers en de eindcheck
   gaat het bord pas verder als de spatiebalk een seconde ingedrukt blijft: een leerling zit dan aan het toetsenbord. */
(function () {
  'use strict';
  const X = window.E18_BRAMBORD, B = window.BRAM.laad(X.d), S = B.geluid, el = document.getElementById('b'), $ = s => el.querySelector(s), q = new URLSearchParams(location.search), KALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const okKlas = k => /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/.test(String(k || '').toUpperCase()) ? String(k).toUpperCase() : '';
  const FASEN = ['klaar', 'o1', 'o2', 'o3', 'login', 'deel1', 'ton1', 'ton2', 'ton3', 'deel2', 'nummers', 'eindcheck', 'finale', 'code', 'jij', 'handen', 'slot', 'einde'];
  const PLAN = Object.fromEntries(X.plan.map(p => [p[0], p[1]])), PVAN = { o1: 'opening', o2: 'opening', o3: 'opening', login: 'login', deel1: 'deel1', ton1: 'ton', ton2: 'ton', ton3: 'ton', deel2: 'deel2', nummers: 'nummers', eindcheck: 'eindcheck', finale: 'finale', code: 'finale', jij: 'jij', handen: 'jij', slot: 'slot', einde: 'einde' };
  const VOLGT = { opening: 'login', login: 'deel1', deel1: 'ton', ton: 'deel2', deel2: 'nummers', nummers: 'eindcheck', eindcheck: 'finale', finale: 'jij', jij: 'slot', slot: 'einde' };
  const SL = 'e18-bram-bord', nieuw = klas => ({ v: 2, klas: klas || '', fase: 'klaar', t0: 0, at: {}, pauze: 0, brams: [], zonder: false, f: 0, rij: [0, 1, 2, 3, 4], uit: [], open: [], handen: null, stil: false });
  let st = null; try { st = JSON.parse(sessionStorage.getItem(SL)); } catch (e) { /* nieuwe les */ }
  const uKlas = okKlas(q.get('klas')); if (!st || st.v !== 2 || (uKlas && st.klas && st.klas !== uKlas)) st = nieuw(uKlas); if (uKlas) st.klas = uKlas; /* een andere klascode in het adres: een nieuwe les */
  const bewaar = () => { try { sessionStorage.setItem(SL, JSON.stringify(st)); } catch (e) { /* alleen in het geheugen */ } };
  const nu = () => Date.now(), klok = () => st.t0 ? (nu() - st.t0) / 1000 : 0, mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const esc = B.esc || (s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const setje = () => B.setVan(st.klas), p = (x, y, w, h) => `data-p="${x} ${y} ${w || ''} ${h || ''}"`;
  const plaats = wortel => wortel.querySelectorAll('[data-p]').forEach(e => { const [x, y, w, h] = e.dataset.p.split(' '); e.classList.add('ab'); e.style.left = `calc(${x}*var(--e))`; e.style.top = `calc(${y}*var(--e))`; if (w) e.style.width = `calc(${w}*var(--e))`; if (h) e.style.height = `calc(${h}*var(--e))`; });
  S.volume(.2);
  let beurt = 0, spatie = null, cijfer = null, vast = null, auto = 0, stem = null;
  const wacht = ms => { const m = beurt; return new Promise(r => setTimeout(() => { if (m === beurt) r(); }, ms)); };
  const laat = () => { const f = PVAN[st.fase]; return f && st.t0 ? klok() - PLAN[f] : 0; };
  function teken(html, o) {
    o = o || {}; beurt++; spatie = cijfer = vast = null; clearTimeout(auto); if (stem) { try { stem.pause(); } catch (e) { /* geen stem */ } stem = null; }
    el.className = o.klas || ''; el.innerHTML = html + (o.balk ? '<div class="balk" id="balk"></div>' : '') + `<div class="voet"><span class="wat" id="wat">${o.voet || ''}</span><span id="uur"></span><button type="button" data-t="terug" aria-label="Fase terug">←</button><button type="button" data-t="verder" aria-label="Fase vooruit">→</button><button type="button" data-t="stil" title="Zet alle laptops stil">S stil</button><button type="button" data-t="geluid">${S.stil ? 'M dempt nu' : 'M geluid'}</button><button type="button" data-t="groot">F groot</button></div>${st.stil ? sst() : ''}`;
    plaats(el); tik(); document.getElementById('live').textContent = o.zeg || ''; return beurt;
  }
  const sst = () => `<div class="sst" id="sst">${B.icoon.geluid}<p class="reus">Alle Brams stil.</p><p class="zin">Druk op M op je laptop. Of tik op de luidspreker rechtsboven.</p></div>`;
  function tik() { const u = document.getElementById('uur'), f = PVAN[st.fase]; if (u && st.t0) { const l = laat(), v = VOLGT[f]; u.innerHTML = `<b>${mmss(klok())}</b>${v ? ` · ${esc((X.plan.find(x => x[0] === v) || [, , ''])[2])} om ${mmss(PLAN[v])}` : ''}${l > 75 ? ` · <span class="laat">${Math.round(l / 60)} min achter</span>` : ''}`; }
    const b = document.getElementById('balk'); if (b && f) { const a = (st.at[st.fase] || nu()), eind = Math.max(a + 60000, st.t0 + PLAN[VOLGT[f]] * 1000), x = Math.max(0, Math.min(1, (eind - nu()) / (eind - a))); b.style.transform = `scaleX(${x})`; if (x <= 0 && !b.dataset.op) { b.dataset.op = 1; S.toon(660, 0, .3, 'triangle', .5); S.toon(880, .2, .5, 'triangle', .5); } }
    if (st.fase === 'jij') halverwege(); }
  setInterval(tik, 500);
  /* een stem als het bestand er is, anders alleen de tekst (met een zacht gemompel bij Bram) */
  async function zeg(sel, t, o) { o = o || {}; const e = $(sel), m = beurt, wie = o.wie ? $(o.wie) : null; if (!e) return; const f = o.stem && X.stem[o.stem]; let klaar = null;
    if (f && !S.stil) { try { stem = new Audio(f); klaar = new Promise(r => { stem.onended = stem.onerror = r; setTimeout(r, 12000); }); stem.play().catch(() => {}); } catch (er) { klaar = null; } }
    if (wie) wie.classList.add('praat'); if (KALM) e.textContent = t; else for (let i = 0; i <= t.length; i += 2) { if (m !== beurt) return; e.innerHTML = esc(t.slice(0, i)) + `<span class="weg">${esc(t.slice(i))}</span>`; if (!klaar && i % 6 === 0) S.mompel(t[i] || ' ', o.hoog || 120); await wacht(30); }
    if (m !== beurt) return; e.textContent = t; if (klaar) await klaar; if (wie) wie.classList.remove('praat'); }
  const ga = f => { if (f === 'o1' && !st.t0) st.t0 = nu(); st.fase = f; if (!st.at[f]) st.at[f] = nu(); bewaar(); F[f](); };
  const links = b => `https://${X.url}${b || ''}`, hier = b => /^https?:$/.test(location.protocol) ? new URL('./' + (b || ''), location.href).href : links(b);
  const qr = (u, label) => { const Q = window.E18QR, M = Q && Q.qr(u); if (!M) return ''; const n = M.length + 8; return `<div class="qr"><svg viewBox="0 0 ${n} ${n}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${Q.qrPath(M)}" fill="#000"/></svg></div>`; };
  /* Bram en oom Ton staan altijd op de onderrand: de hoogte volgt uit de breedte */
  const VLOER = 51.9, bram = (x, w, mood, arm, o) => `<div ${p(x, (VLOER - w * 480 / 460).toFixed(1), w)}>${B.bramSvg(Object.assign({ mood, arm }, o || {}))}</div>`;
  const ton = (x, w) => { const v = B.tonSvg(), m = v.match(/viewBox="\S+ \S+ (\S+) (\S+)"/); return `<div ${p(x, (VLOER - w * m[2] / m[1]).toFixed(1), w)}>${v}</div>`; };
  const kol = (x, y, w, h) => `<div class="kol" ${p(x, y, w)}>${h}</div>`;

  /* aftellen; daarna staat het woord er even */
  async function tel(woord, na) { for (const t of ['3', '2', '1', woord]) { $('.tel') && $('.tel').remove(); el.insertAdjacentHTML('beforeend', `<div class="tel${t.length > 1 ? ' nu' : ''}">${t}</div>`); if (t.length > 1) S.mega(); else S.toon(440, 0, .15, 'triangle', .5); await wacht(t.length > 1 ? na || 1500 : 800); } $('.tel') && $('.tel').remove(); }

  const F = {
    klaar() {
      teken(`${bram(3, 40, 'rust', 'mok')}<div class="zet" ${p(46, 6, 49)}><h1>Stuur Bram</h1><p>Voor u, voordat de klas er is.</p><form id="kf"><label for="kk">Klascode (van het docentscherm)</label><div class="rij"><input id="kk" maxlength="5" autocomplete="off" spellcheck="false" value="${esc(st.klas)}"><button type="button" class="knop wit" id="proef">Test geluid</button></div><p id="kfout" role="alert"></p><div class="rij"><button type="submit" class="knop">Start de les</button></div></form><p class="klein">Eén toets: de spatiebalk. Onderaan staat steeds wat u doet. Pijl links gaat terug.</p></div>`, { voet: '<b>U:</b> controleer de klascode en druk op Start de les.' });
      $('#proef').onclick = () => { S.wek(); S.goed(); }; $('#kf').onsubmit = e => { e.preventDefault(); S.wek(); const k = okKlas($('#kk').value); if (!k) { $('#kfout').textContent = 'Typ de klascode van vijf tekens. Die maakt u op het docentscherm.'; $('#kk').focus(); return; } const was = st.klas; if (was !== k) st = nieuw(k); st.klas = k; st.t0 = 0; st.at = {}; ga('o1'); };
    },
    async o1() {
      const m = teken(`${bram(2, 44, 'rust', 'rust')}${kol(50, 6, 46, '<h1 class="reus">Stuur Bram</h1><p class="zin">Bram, 19. Eerste dag aan de balie van een school.</p>')}<div class="ballon links" id="t" ${p(50, 26, 44)}></div>`, { voet: '<b>Bram stelt zich voor.</b> Het bord gaat vanzelf verder.' }); spatie = () => ga('o2'); await wacht(1200); await zeg('#t', 'Ik ben Bram. Ik ben ingewerkt. Het duurde vier minuten.', { wie: '.bram', stem: 'opening-bram' }); await wacht(2600); if (m === beurt) ga('o2');
    },
    async o2() {
      const sofie = B.bellers.m2.p, m = teken(`${bram(0, 41, 'denkt', 'bel')}<div class="foto" ${p(80, 3, 17)}>${B.bellerSvg(sofie, 'vraag')}</div><div class="ballon rechts" id="v" ${p(43, 4, 33)}></div><div class="ballon links" id="t" ${p(41, 19, 50)}></div><div id="k" hidden class="kol" ${p(41, 28, 57)}><p class="kop">Wat zegt hij?</p><p class="zin">Steek 1 of 2 vingers op.</p><div class="kies"><button class="kaart" data-c="1"><b>1</b>Om half elf</button><button class="kaart" data-c="2"><b>2</b>Nu</button></div></div>`, { voet: '<b>Typ 1 of 2:</b> wat de meesten kiezen.' });
      S.bel(); cijfer = n => { if (n < 3) { st.pauze = n; ga('o3'); } }; await wacht(900); await zeg('#v', 'Hoi, met Sofie. Wanneer is het pauze?', { stem: 'opening-beller', hoog: 230 }); await wacht(300); await zeg('#t', 'Zeg het maar. Ik geef het door.', { wie: '.bram' }); if (m === beurt) $('#k').hidden = false;
    },
    async o3() {
      const n = st.pauze !== 1, m = teken(`${bram(0, 41, 'zeker', 'mega')}<div class="ballon links hard" id="t" ${p(46, 6, 48)}></div><div class="uitleg" id="g" hidden ${p(46, 6, 48)}></div><div id="d" class="kol" hidden ${p(46, 24, 50)}><p class="kop">Bram geeft alles door wat jullie zeggen.</p><p class="zin" id="d2"></p></div>`, { voet: '<b>Spatie:</b> naar inloggen.' });
      spatie = () => ga('login'); await wacht(300); S.mega(); await zeg('#t', n ? 'Het is nu pauze.' : 'Het is om half elf pauze.', { wie: '.bram', hoog: 105 }); await wacht(1300); if (m !== beurt) return;
      if (n) { $('#t').hidden = true; $('#g').hidden = false; $('#g').innerHTML = '<p class="kop">10.04 uur.</p><p class="zin">Negenhonderd leerlingen staan op de gang. De conciërge zoekt Bram.</p>'; S.fout(); await wacht(2600); }
      const s = $('.bram'); s.dataset.mood = n ? 'betrapt' : 'trots'; s.dataset.arm = n ? 'schouders' : 'mok'; $('#g').hidden = true; $('#t').hidden = false; $('#t').classList.remove('hard'); await zeg('#t', n ? 'Dat had ik van jullie.' : 'Dat wist ik.', { wie: '.bram' }); await wacht(900); $('#d').hidden = false; $('#d2').textContent = 'Aan het eind van dit uur neemt hij de telefoon alleen op. Zonder jullie.';
    },
    login() {
      const u = hier('?klas=' + st.klas); teken(`<h1 ${p(4, 4, 60)}>Samen één laptop</h1><ol class="stap" ${p(4, 12.5, 58)}><b>1</b><span>Scan de code, of ga naar<br><span class="adres">${esc(X.url)}</span></span><b>2</b><span>Typ de klascode. Tik op Start.</span><b>3</b><span>Eerst vijf vragen. Overleg alleen met elkaar.</span><b>4</b><span>Daarna is Bram van jullie.</span></ol><p class="klein" ${p(4, 42, 52)}>De ene leest en vraagt: waarom? De ander klikt. Halverwege wisselen.</p><div ${p(68, 3.5, 26)}>${qr(u, 'QR-code met de link en de klascode')}</div><div ${p(60.5, 33, 38)}><p class="klein">Klascode</p><div class="code">${esc(st.klas)}</div></div>`, { voet: '<b>Startcheck:</b> geen hints. Zodra iemand Bram ziet, drukt u op <b>spatie</b>.', balk: 1 }); spatie = () => ga('deel1');
    },
    deel1() {
      teken(`${bram(59, 38, 'rust', 'mok')}<h1 ${p(4, 4, 70)}>Deel 1: werk Bram in</h1><ol class="stap" ${p(4, 12, 58)}><b>1</b><span>Bram vraagt iets. Geef hem een briefje.</span><b>2</b><span>Zeker of twijfel? Zeker gaat door de megafoon.</span><b>3</b><span>De telefoon gaat. Kies het goede laatje.</span><b>4</b><span>Fout gegaan? Dan mag het opnieuw.</span></ol><p class="zin" ${p(4, 43, 58)}>Weet je het niet? Laat hem het opzoeken.</p><p class="klein" ${p(70, 5, 27)}>Later binnen? Klascode ${esc(st.klas)}</p>`, { voet: '<b>Loop rond.</b> Zeg niets voor. Vraagt iemand wat goed is: "Laat Bram het opzoeken." <b>Spatie:</b> oom Ton.', balk: 1 }); spatie = () => ga('ton1');
    },
    async ton1() {
      teken(`${ton(60, 39)}<p class="fase" ${p(4, 4.5)}>Klep half dicht</p><div class="ballon rechts" id="t" ${p(26, 5, 34)}></div><div id="o" class="kol" hidden ${p(4, 26, 56)}><h1>Geloof je oom Ton?</h1><p class="zin">Ja? Ga staan, of steek je hand op.<br>Nee? Blijf zitten.</p></div>`, { voet: '<b>Lees voor. Wacht tot iedereen gekozen heeft.</b> Een hand is net zo goed als staan. <b>Spatie:</b> 20 seconden praten.' }); spatie = () => ga('ton2'); await wacht(700); await zeg('#t', X.klas.ton, { wie: '.ton', stem: 'ton-klas', hoog: 90 }); await wacht(500); $('#o').hidden = false;
    },
    async ton2() {
      const m = teken(`${ton(60, 39)}<div class="ballon rechts" ${p(26, 5, 34)}>${esc(X.klas.ton)}</div><div id="o" class="kol" ${p(4, 26, 56)}><h1>Praat je buren om.</h1><p class="zin">Straks kiest iedereen opnieuw. Nog <span id="s">20</span> seconden.</p></div>`, { voet: '<b>Het bord telt zelf af.</b> Spatie: meteen aftellen.' }); let snel = false; spatie = () => { snel = true; }; for (let i = 20; i > 0 && !snel; i--) { $('#s').textContent = i; await wacht(1000); } spatie = null; await tel('KIES'); if (m !== beurt) return; $('#o').innerHTML = '<h1>Sta je nog?</h1><p class="zin">Eén leerling vertelt waarom wel. Of waarom niet meer.</p>'; document.getElementById('wat').innerHTML = '<b>Vraag één leerling: waarom?</b> Zeg niet of het klopt. <b>Spatie:</b> de uitleg.'; spatie = () => ga('ton3');
    },
    async ton3() {
      teken(`${ton(64, 35)}<div class="ballon rechts" id="t" ${p(70, 4, 24)}></div><h1 ${p(4, 4, 62)}>${esc(X.klas.waar)}</h1><table class="tabel" ${p(4, 16)}><tbody>${X.klas.rijen.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table><p class="zin" ${p(4, 41, 56)}>Elke dag is de laatste dag. Eerder mag altijd.</p>`, { voet: '<b>Lees de drie regels voor.</b> Vraag: voor wie van jullie geldt 1 mei? <b>Spatie:</b> deel 2.' }); spatie = () => ga('deel2'); S.fout(); await wacht(900); await zeg('#t', X.klas.na, { wie: '.ton', stem: 'ton-vroeger', hoog: 90 });
    },
    deel2() {
      teken(`${bram(63, 37, 'trots', 'bel')}<h1 ${p(4, 4, 70)}>Deel 2. Wissel van plek.</h1><p class="zin" ${p(4, 11, 56)}>Typ dit woord op je laptop:</p><div ${p(4, 16)}><div class="code">${esc(B.woordVan(st.klas))}</div></div><ol class="stap" ${p(4, 32, 58)}><b>1</b><span>Bram krijgt een mail. Houd hem tegen.</span><b>2</b><span>Stoppen en kijken. Oude vragen komen terug.</span></ol>`, { voet: '<b>Loop rond.</b> Wie nog in deel 1 zit, tikt boven op Woord van het bord. <b>Spatie:</b> de nummers.', balk: 1 }); spatie = () => ga('nummers');
    },
    nummers() { zaalScherm(false); },
    eindcheck() { zaalScherm(true); },
    finale() { if (!st.uit.length) { st.rij = laat() > 150 ? [2, 3, 4] : [0, 1, 2, 3, 4]; if (st.rij[0] === 2) st.open = [0, 1]; st.f = 0; bewaar(); } if (st.f >= st.rij.length) return ga('code'); ronde(st.rij[st.f]); },
    async code() {
      const m = teken(`${bram(0, 40, 'trots', 'mok')}<h1 ${p(42, 5, 56)}>De code van de kast</h1><div class="slot groot" ${p(42, 13)}>${[...X.code].map(c => `<i class="op">${c}</i>`).join('')}</div><p class="zin" id="c" ${p(42, 31, 54)}>Typ hem op je laptop. Nog niet openen. Vinger boven de knop.</p>`, { voet: '<b>Wacht tot iedereen getypt heeft.</b> Spatie: 3, 2, 1, OPEN.' });
      spatie = async () => { spatie = null; await tel('OPEN', 1200); if (m !== beurt) return; S.slot(); $('.bram').dataset.arm = 'bel'; $('.bram').dataset.mood = 'zeker'; $('#c').innerHTML = 'Hoor je dat? Neem op. Het is voor jou.'; document.getElementById('wat').innerHTML = '<b>Alle laptops bellen.</b> Het bord gaat vanzelf verder.'; spatie = () => ga('jij'); await wacht(5500); ga('jij'); };
    },
    jij() {
      teken(`<h1 ${p(4, 4, 62)}>Bram belt jou</h1><ol class="stap" ${p(4, 13, 56)}><b>1</b><span>Kies wat jij na je examen wilt.</span><b>2</b><span>Jouw laatste dag, uit je hoofd.</span><b>3</b><span>Zoek één echte dag op een echte site.</span><b>4</b><span>Zet die dag in je agenda.</span></ol><p class="klein" ${p(4, 41.5, 56)}>Geen internet? Kies de dag waarop je het opzoekt. Schrijf het adres op je strookje.</p><div ${p(68, 6, 24)}>${qr(hier('?stap=1'), 'QR-code voor de eigen telefoon')}</div><p class="klein" ${p(66, 32, 30)}>Mag je telefoon aan? Scan: dan doet je maatje het tegelijk. Er wordt niets verstuurd.</p>`, { voet: '<b>Loop rond.</b> Vraag: op welke dag? Halverwege zegt het bord Wissel. <b>Spatie:</b> handen tellen.', balk: 1 }); spatie = () => ga('handen');
    },
    handen() {
      const klaar = st.handen != null; teken(`${bram(0, 39, klaar ? 'schrik' : 'rust', klaar ? 'bel' : 'map')}${klaar ? `<h1 class="reus" ${p(40, 7, 57)}>${st.handen} ${st.handen === 1 ? 'dag' : 'dagen'}</h1><p class="zin" ${p(40, 19, 56)}>${st.handen ? (st.handen === 1 ? 'Er staat een echte dag in een agenda.' : 'Zoveel echte dagen staan er nu in jullie agenda\'s.') : 'Nog geen dag. Schrijf op je strookje wanneer je zoekt.'}</p><p class="kop" ${p(40, 29, 56)}>Nog één ding: Bram doet examen. Op je laptop.</p>` : `${kol(41, 7, 56, '<h1>Wie heeft een dag?<br>Hand op.</h1><p class="zin">Een dag voor je stap. Je laatste aanmelddag telt niet.</p>')}<form class="nr-in" id="hf" ${p(41, 30)}><label for="h">Aantal handen</label><input id="h" inputmode="numeric" maxlength="2" autocomplete="off"><button type="submit" class="knop">Zet op het bord</button></form>`}`, { voet: klaar ? '<b>Examen op de laptop:</b> vier zinnen, uit het hoofd. Dan <b>spatie</b>.' : '<b>Tel de handen, typ het getal, druk op Enter.</b>' });
      if (klaar) { spatie = () => ga('slot'); return; } $('#h').focus(); $('#hf').onsubmit = e => { e.preventDefault(); const n = parseInt($('#h').value, 10); if (!(n >= 0)) return; st.handen = n; bewaar(); S.goed(); F.handen(); };
    },
    async slot() {
      const m = teken(`${bram(0, 41, 'schrik', 'bel')}<div class="ballon links" id="t" ${p(44, 7, 50)}></div><p class="kop" id="r" ${p(44, 27, 52)}></p>`, { voet: '<b>Spatie:</b> 3, 2, 1, en de klas beslist.' }); S.bel(); await wacht(700); await zeg('#t', 'De decaan. Ze vraagt of ik het alleen kan.', { wie: '.bram' }); if (m !== beurt) return; $('#r').textContent = 'Kan Bram het alleen? Hand op, of roep ja.';
      spatie = async () => { spatie = null; await tel('BESLIS', 1600); if (m !== beurt) return; $('.bram').parentNode.innerHTML = B.bramSvg({ mood: 'trots', arm: 'mok', pas: 'HULP-DECAAN' }); S.slot(); $('#r').textContent = ''; await zeg('#t', 'Hulp-decaan. Ik begin morgen om negen uur. Bedankt voor het inwerken.', { wie: '.bram' }); await wacht(1500); if (m !== beurt) return; $('#r').innerHTML = 'Strookje: voor jou.<br>Stembriefje: inleveren.'; document.getElementById('wat').innerHTML = '<b>Strookje invullen, stembriefje inleveren.</b> Spatie: klaar.'; spatie = () => ga('einde'); };
    },
    einde() { teken(`${bram(1, 41, 'trots', 'mok', { pas: 'HULP-DECAAN' })}${kol(46, 8, 50, '<h1>Bram werkt nu alleen.</h1><p class="zin">Vraag vanavond thuis één ding: op welke dag gaan we kijken?</p>')}<div ${p(46, 30, 50)}><button type="button" class="knop wit" id="nk">Nieuwe klas</button></div>`, { voet: '<b>Klaar.</b> Volgende groep? Tik op Nieuwe klas. Maak op het docentscherm ook een nieuwe klascode.' }); $('#nk').onclick = nieuweKlas; }
  };
  function nieuweKlas() { st = nieuw(''); try { sessionStorage.removeItem(SL); const u = new URL(location.href); u.searchParams.delete('klas'); history.replaceState(null, '', u.href); } catch (e) { /* bestand op schijf */ } bewaar(); F.klaar(); $('#kk').focus(); }
  function halverwege() { if (st.wissel || !st.at.jij) return; const eind = Math.max(st.at.jij + 120000, st.t0 + (PLAN.slot - 60) * 1000); if (nu() < (st.at.jij + eind) / 2) return; st.wissel = 1; bewaar(); S.toon(330, 0, 1.2, 'sine', .8); S.toon(495, .1, 1, 'sine', .5); el.insertAdjacentHTML('beforeend', '<div class="wissel" id="wis"><p class="reus">Wissel</p><p class="zin">Nu de ander. Tik op je laptop op Nu je maatje.</p></div>'); setTimeout(() => { const w = document.getElementById('wis'); if (w) w.remove(); }, 7000); }

  /* ----- de zaal: nummers typen (deel 2 tot de finale). De spatiebalk doet hier niets, behalve als hij een seconde ingedrukt blijft. ----- */
  const breed = n => n <= 6 ? 14 : n <= 8 ? 11.4 : n <= 16 ? 10.6 : 8.9; /* twee rijen passen onder de antwoorden */
  const mini = (b, i, extra) => `<button type="button" class="mini${extra || ''}" data-i="${i}" title="Weghalen" aria-label="Bram ${b.n}, weghalen"><div class="kopje">${B.bramSvg({ mood: 'rust', arm: 'rust' }).replace('viewBox="-30 20 460 480"', 'viewBox="60 40 286 340"')}</div><div class="bordje"><span></span></div><span class="nm">${b.n}</span></button>`;
  const zetBord = (x, t) => { const b = x.querySelector('.bordje'); b.classList.toggle('lang', t.length > 11); b.firstChild.textContent = t; };
  const zetBreed = () => { const z = $('.zaal'); if (z) { z.style.setProperty('--w', `calc(${breed(st.brams.length)}*var(--e))`); z.classList.toggle('veel', st.brams.length > 16); } };
  function binnen(n, nogmaals) {
    const s = B.vanNummer(n); if (!s) return 'Dat nummer bestaat niet. Kijk nog eens goed.'; if (st.brams.length >= 20) return 'De zaal is vol.';
    if (st.brams.some(b => b.n === n) && !nogmaals) return 'dubbel'; st.brams.push({ n, s }); bewaar(); return '';
  }
  function zaalScherm(check) {
    const m = teken(`<h1 ${p(3, 2.6, 70)}>${check ? 'Eindcheck, per tweetal' : 'Het nummer van jullie Bram'}</h1><p class="zin" ${p(3, 8.4, 66)}>${check ? 'Tik op je laptop op "Het bord zegt: eindcheck". Vijf vragen, dan twee tikken.' : 'Draai je scherm naar het bord. Eén leerling typt.'}</p>
      <form class="nr-in" id="nf" ${p(3, 17)}><label for="n">${check ? 'Nog een nummer' : 'Nummer'}</label><input id="n" inputmode="numeric" maxlength="3" autocomplete="off"><span id="nee" role="status"></span></form><p class="fase" id="aantal" ${p(75, 3)}></p><div ${p(75, 8, 24)}><button type="button" class="knop" id="door">${check ? 'Naar de finale' : 'Naar de eindcheck'}</button></div><div ${p(75, 14.4, 24)}><button type="button" class="knop wit" id="zonder" aria-pressed="${st.zonder}">${st.zonder ? 'Zonder nummers: aan' : 'Zonder nummers'}</button></div><div class="zaal" id="zaal"></div>`,
    { klas: 'nummers', balk: 1, voet: check ? '<b>Stil. Geen hints.</b> Is iedereen klaar? <b>Houd de spatiebalk 1 seconde ingedrukt:</b> de finale.' : '<b>Eén leerling typt de nummers.</b> De rest speelt door. <b>Houd de spatiebalk 1 seconde ingedrukt:</b> de eindcheck.' });
    const inp = $('#n'), nee = $('#nee'); let dubbel = 0;
    const vul = laatste => { $('#zaal').innerHTML = st.brams.map((b, i) => mini(b, i, i === laatste ? ' nieuw' : '')).join(''); zetBreed(); $('#aantal').textContent = `${st.brams.length} ${st.brams.length === 1 ? 'Bram' : 'Brams'} binnen`; $('#zaal').querySelectorAll('.mini').forEach(x => { x.onclick = () => { st.brams.splice(+x.dataset.i, 1); bewaar(); vul(); inp.focus(); }; }); }; vul(); inp.focus();
    const probeer = () => { S.wek(); const v = inp.value.replace(/\D/g, ''); if (v !== inp.value) inp.value = v; if (v.length < 3) return; const n = Number(v), r = binnen(n, dubbel === n); if (r === 'dubbel') { dubbel = n; nee.textContent = `${n} staat er al. Is dit een ander tweetal? Typ het nog een keer.`; S.poef(); } else if (r) { nee.textContent = r; S.poef(); dubbel = 0; } else { dubbel = 0; nee.textContent = `${n} is binnen.`; S.plop(); vul(st.brams.length - 1); } inp.value = ''; };
    inp.oninput = probeer; $('#nf').onsubmit = e => { e.preventDefault(); probeer(); }; $('#zonder').onclick = () => { st.zonder = !st.zonder; bewaar(); zaalScherm(check); };
    const verder = () => ga(check ? 'finale' : 'eindcheck'); vast = verder; const d = $('#door'); let zeker = 0; d.onclick = () => { S.wek(); if (nu() - zeker < 6000 && zeker) return verder(); zeker = nu(); d.textContent = 'Zeker? Tik nog een keer'; setTimeout(() => { if (m === beurt) { zeker = 0; d.textContent = check ? 'Naar de finale' : 'Naar de eindcheck'; } }, 6000); };
    zaalScherm.vul = vul;
  }
  addEventListener('storage', e => { if (e.key !== 'e18-bram-in' || !e.newValue) return; let x = null; try { x = JSON.parse(e.newValue); } catch (er) { return; } if (!x || (x.klas && st.klas && x.klas !== st.klas)) return; const r = binnen(Number(x.nr), false); if (!r && ['nummers', 'eindcheck'].includes(st.fase)) zaalScherm.vul(st.brams.length - 1); });

  /* ----- de finale: een beller, oom Ton, drie antwoorden; op NU steekt iedereen vingers op; dan de Brams: eerst wat ze aan het begin zeiden, dan wat ze nu zeggen ----- */
  const slot = net => `<div class="slot" ${p(76.5, 1.4)} aria-label="Cijfers van de code">${[...X.code].map((c, i) => `<i class="${st.open.includes(i) ? 'op' : ''}${net === i ? ' net' : ''}">${st.open.includes(i) ? c : ''}</i>`).join('')}</div>`;
  const stand = () => { const k = st.uit.filter(u => u.klas).length, t = st.uit.filter(u => u.ton).length; return `<div class="stand" ${p(36, 1.4)}><div>Klas<b>${k}</b></div><div>Oom Ton<b>${t}</b></div></div>`; };
  const PLEK = [0, 1, 2, 2, 3]; /* beller -> cijfer van de code; aanmelden heeft twee bellers, het cijfer komt na de tweede */
  async function ronde(i) {
    const C = X.d.finale[setje()][i], l = C.l, L = B.laatjes[l], T = X.d.ton[l], volg = B.hussel([0, 1, 2], B.rng(B.hash(st.klas + l))), stemId = `finale-${setje()}-${i + 1}`;
    const m = teken(`${stand()}${slot()}<div class="foto" ${p(2, 1.6, 12)}>${B.bellerSvg(C.p, 'vraag')}</div><p class="klein" ${p(2, 14.6, 14)}>${esc(C.naam)}<br>${esc(C.wie.split(',')[0])}</p><div class="ballon links" id="q" ${p(17, 7.4, 41)}></div><div ${p(82.5, 7.2, 16.5)}>${B.tonSvg()}</div><div class="ballon rechts" id="ton" ${p(61, 7.4, 19)}></div><div class="rij3" id="k" hidden ${p(2, 20.4, 78)}>${volg.map((x, n) => `<div class="kaart" data-x="${x}"><b>${n + 1}</b>${esc(L.kort[x])}</div>`).join('')}</div><div class="zaal" id="zaal">${st.zonder ? '' : st.brams.map((b, n) => mini(b, n)).join('')}</div>`, { klas: 'finale', voet: `<b>Beller ${st.f + 1} van ${st.rij.length}.</b> Lees de vraag voor. <b>Spatie:</b> 3, 2, 1, NU.`, zeg: C.v }); zetBreed();
    let bezig = false; const start = async () => {
      if (bezig) return; bezig = true; $('#q').textContent = C.v; $('#ton').textContent = T[0]; $('#k').hidden = false; document.getElementById('wat').innerHTML = '<b>Vingers omhoog: 1, 2 of 3.</b> Roepen mag.'; await tel('NU', 2600); if (m !== beurt) return;
      if (st.zonder || !st.brams.length) { document.getElementById('wat').innerHTML = '<b>Had jullie Bram het goed? Hand op.</b> Typ 1: meer dan de helft. Typ 2: minder.'; $('#zaal').innerHTML = '<p class="kop" id="zz">Had jullie Bram het goed? Hand op.</p>'; cijfer = n => { if (n < 3) { cijfer = null; uitslag(n === 1, null); } }; return; }
      const M = [...el.querySelectorAll('.mini')], van = st.brams.length, nodig = Math.ceil(van * .75), eerst = st.brams.filter(b => b.s[i] === 'G').length; $('#k').insertAdjacentHTML('afterend', `<p class="fase" id="fa" ${p(2, 28.1)}>Zo zeiden de Brams het eerst: ${eerst} van de ${van} goed</p>`); plaats(el); document.getElementById('wat').innerHTML = '<b>Dit zeiden de Brams aan het begin.</b> Zo draaien de bordjes.'; S.roffel(1);
      M.forEach((x, n) => { const s = st.brams[n].s[i]; setTimeout(() => { if (m !== beurt) return; zetBord(x, B.bordje(l, s, false)); x.classList.add('op', s === 'G' ? 'goed' : s === 'V' ? 'fout' : 'weet'); x.querySelector('.bram').dataset.mood = s === 'G' ? 'trots' : s === 'V' ? 'zeker' : 'denkt'; }, KALM ? 0 : n * 55); });
      await wacht(3000 + M.length * 55); if (m !== beurt) return; $('#fa').textContent = `En nu? Voor een punt: ${nodig} van de ${van}`; await wacht(1500); if (m !== beurt) return; M.forEach((x, n) => { const s = st.brams[n].s[i]; setTimeout(() => { if (m !== beurt) return; x.classList.remove('goed', 'fout', 'weet'); x.classList.add('om', s === 'N' ? 'weet' : 'goed'); zetBord(x, B.bordje(l, s, true)); x.querySelector('.bram').dataset.mood = s === 'N' ? 'betrapt' : 'trots'; S.tik(); }, KALM ? 0 : n * 45); }); await wacht(900 + M.length * 45); if (m !== beurt) return;
      const goed = st.brams.filter(b => b.s[i] !== 'N').length; uitslag(goed >= nodig, { eerst, nu: goed, van, vaak: st.brams.filter(b => b.s[i] === 'V').length });
    };
    const uitslag = (klas, t) => {
      st.uit[st.f] = { klas, ton: T[1] }; if (!(i === 2 && st.rij.includes(3)) && !st.open.includes(PLEK[i])) st.open.push(PLEK[i]); if (klas) S.goed(); else S.fout(); el.querySelectorAll('[data-x]').forEach(x => x.classList.add(x.dataset.x === '0' ? 'ja' : 'nee')); $('.foto').innerHTML = B.bellerSvg(C.p, 'blij'); $('.stand').outerHTML = stand(); $('.slot').outerHTML = slot(PLEK[i]);
      const v = X.d.vaak[l], fout = t && t.vaak > 0, z = $('#zz'), tekst = fout ? `${t.vaak} ${t.vaak === 1 ? 'Bram zei' : 'Brams zeiden'} eerst: ${L.kort[v].toLowerCase()}. ${L.b[v].w}` : L.regel; if (z) z.remove(); $('#q').remove(); $('#ton').textContent = T[1] ? 'Zei ik toch.' : X.klas.na; const f = $('#fa'); if (f && t) f.textContent = `Eerst ${t.eerst} van de ${t.van}. Nu ${t.nu}. ${klas ? 'Punt voor de klas.' : 'Geen punt.'}`;
      el.insertAdjacentHTML('beforeend', `<div class="uitleg f${tekst.length > 115 ? ' lang' : ''}" ${p(16, 7, 43.5)}><h2>${esc(L.kort[0])}</h2><p>${esc(tekst)}</p></div>`); plaats(el);
      document.getElementById('wat').innerHTML = `<b>${fout ? `Vraag: waarom leek "${esc(L.kort[v].toLowerCase())}" logisch?` : 'Lees de regel voor.'}</b> Het bord gaat na 25 s verder. <b>Spatie:</b> nu.`; st.f++; bewaar(); const door = () => { if (st.f >= st.rij.length) ga('code'); else F.finale(); }; spatie = door; auto = setTimeout(() => { if (m === beurt && !st.stil) door(); }, 25000);
    };
    spatie = start; S.bel(); await wacht(500); await zeg('#q', C.v, { stem: stemId, hoog: 220 }); await wacht(500); if (bezig) return; await zeg('#ton', T[0], { wie: '.ton', stem: 'ton-' + l, hoog: 90 }); await wacht(300); if (!bezig) $('#k').hidden = false;
  }

  /* ----- toetsen en knoppen ----- */
  const hoofd = d => { let i = FASEN.indexOf(st.fase) + d; if (d < 0) while (i > 1 && ['ton2', 'ton3', 'o2', 'o3', 'handen', 'code'].includes(FASEN[i])) i--; if (i < 0 || i >= FASEN.length) return; const f = FASEN[i]; if (d < 0 && ['nummers', 'eindcheck', 'deel2'].includes(f)) { st.f = 0; st.uit = []; st.open = []; } if (d < 0 && f === 'finale') { st.f = 0; st.uit = []; st.open = []; } if (d < 0 && f === 'jij') st.handen = null; if (f === 'o1' && d > 0) return $('#kf').requestSubmit ? $('#kf').requestSubmit() : 0; ga(f); };
  let hold = 0, holdT = 0; const losHoud = () => { clearInterval(holdT); hold = 0; const h = document.getElementById('houd'); if (h) h.remove(); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; S.wek(); const veld = e.target.tagName === 'INPUT', sp = e.key === ' ' || e.key === 'Spacebar' || e.key === 'PageDown';
    if (sp && vast) { e.preventDefault(); if (e.repeat || hold) return; hold = nu(); const f = vast; el.insertAdjacentHTML('beforeend', '<div class="houd" id="houd">Houd vast<i></i></div>'); const i = $('#houd i'); holdT = setInterval(() => { const x = Math.min(1, (nu() - hold) / 1000); i.style.transform = `scaleX(${x})`; if (x >= 1) { losHoud(); f(); } }, 50); return; }
    if (veld && !(sp && !e.target.value)) return;
    if (sp) { e.preventDefault(); if (!e.repeat && spatie) spatie(); return; }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); return hoofd(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); if (!vast) hoofd(1); return; }
    const k = e.key.toLowerCase(); if (k === 's') return stilte(); if (k === 'm') return knop('geluid'); if (k === 'f') return knop('groot'); if (/^[1-9]$/.test(k) && cijfer) cijfer(+k);
  });
  addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'PageDown') losHoud(); }); addEventListener('blur', losHoud);
  const stilte = () => { st.stil = !st.stil; bewaar(); const s = document.getElementById('sst'); if (s) s.remove(); else el.insertAdjacentHTML('beforeend', sst()); };
  function knop(t) { S.wek(); if (t === 'terug') hoofd(-1); else if (t === 'verder') { if (vast) { const d = $('#door'); if (d) d.click(); } else hoofd(1); } else if (t === 'stil') stilte(); else if (t === 'geluid') { S.demp(!S.stil); const b = el.querySelector('[data-t="geluid"]'); if (b) b.textContent = S.stil ? 'M dempt nu' : 'M geluid'; } else if (t === 'groot') { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* mag niet */ } } }
  el.addEventListener('click', e => { S.wek(); const t = e.target.closest('[data-t]'); if (t) { knop(t.dataset.t); t.blur(); return; } const c = e.target.closest('[data-c]'); if (c && cijfer) return cijfer(+c.dataset.c); if (e.target.closest('#sst')) return stilte(); if (e.target.closest('button,input,form,a,.voet')) return; if (!vast && spatie) spatie(); });
  window.E18_BRAMBORD_TEST = { get st() { return st; }, B, laat, klok };
  F[st.fase] ? F[st.fase]() : F.klaar();
})();
