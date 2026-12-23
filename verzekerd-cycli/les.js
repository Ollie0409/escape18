// Verzekerd na je 18e, "Gok, kijk, doe" (les 2): de laptop van een tweetal. Verstuurt niets: geen events, geen verbinding met het bord.
// Per ronde: gok (antwoord plus zeker of gok) -> kijk (uitleg op het bord, dan de startcode) -> feedback op de gok -> doe (missie, Turbo, spoedzaak, coach of oefenen).
// Daarna de baas (kiezen, aantikken, volgorde en rekenen; goed +2 of +3, fout -1 en even wachten; de laatste 45 s dubbel), de schade voor de klasmeter, Doe het nu (doen.js) en het slot.
// De startcode geeft het vak van 15 s op het bord, zo loopt de klok hier gelijk. De stand staat in sessionStorage (herladen kost niets).
'use strict';
(() => {
  const D = window.E18_VC, { esc, RM, mmss, vind, SLOT, baas, oog } = window.VC, V = window.VORM, app = document.getElementById('app'), now = () => Date.now(), KEY = 'e18-verzekerd-cycli-1';
  const nieuw = () => ({ v: 'start', r: 0, gok: [null, null, null, null], fix: [null, null, null, null], ph: '', k: 0, end: 0, st: {}, ster: 0, klaar: [], peek: {}, open: false, turbo: false, spoed: false, laatst: null, code: { fout: 0, wacht: 0, msg: '', vraag: null }, b: null });
  let S = nieuw(); try { const x = JSON.parse(sessionStorage.getItem(KEY)); if (x && x.t > now() - 3 * 3600000) S = Object.assign(nieuw(), x.s); } catch (e) { /* nieuwe les */ }
  const bewaar = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ t: now(), s: S })); } catch (e) { /* alleen in het geheugen */ } };
  const R = () => D.rounds[S.r], M = () => R().mis, extra = () => S.ph === 'turbo' || S.ph === 'spoed', stap = () => extra() ? M()[S.ph] : M().steps[S.k], st = () => { const q = stap(); return S.st[q.id] || (S.st[q.id] = { n: 0, i: 0, rij: null, fout: [], aan: [], weg: [], klaar: false, fb: null }); };
  const zeg = x => { const e = document.getElementById('zeg'); e.textContent = ''; setTimeout(() => { e.textContent = x; }, 60); };
  const sec = n => n === 5 ? D.boss.sec : D.plan.find(p => p[0] === 'mis' + n)[3];
  const lezer = i => i % 2 ? 'rechts' : 'links', klikker = i => i % 2 ? 'links' : 'rechts';
  const rol = i => `<p class="rol" id="rol"><span class="r1"><b>${lezer(i) === 'links' ? 'Links' : 'Rechts'}</b> leest voor en zegt waarom</span><span class="r2"><b>${klikker(i) === 'links' ? 'Links' : 'Rechts'}</b> klikt, pas als jullie het eens zijn</span></p>`;
  const pt = x => String(x).replace('.', ',');
  function kop() {
    const mis = S.v === 'mis' && !S.open, n = S.klaar.length;
    return `<header class="top"><p class="merk"><span class="mark" aria-hidden="true">18</span><b>${esc(['baas0', 'baas', 'uit'].includes(S.v) ? 'De Kleine Letter' : S.v === 'start' ? 'Verzekerd na je 18e' : S.v === 'doen' ? 'Doe het nu' : S.v === 'klaar' ? 'Nabespreken' : `Ronde ${S.r + 1} van 4 · ${R().short}`)}</b></p>
      <ol class="schild" aria-label="Schilden van De Kleine Letter: ${4 - n} van 4 over">${[0, 1, 2, 3].map(i => `<li class="${i < n ? 'weg' : ''}"></li>`).join('')}</ol>${S.v === 'baas' ? '' : `<p class="sterren"><span aria-hidden="true">★</span> <b>${pt(S.ster)}</b><span class="sr"> sterren</span></p>`}${mis ? `<p class="klok" id="klok" role="timer" aria-live="off">${mmss((S.end - now()) / 1000)}</p>` : ''}</header>`;
  }

  // ----- schermen -----
  function start() {
    return `<section class="card held"><div><p class="eyebrow">Gok, kijk, doe · conceptversie voor na 26 februari 2027</p><h1 id="kop" tabindex="-1">Verzekerd na je 18e</h1><p class="lead">De Kleine Letter leeft van mensen die net 18 zijn en de regels niet kennen. Vandaag pakken jullie zijn vier schilden af. Daarna vecht de hele klas.</p>
      <ol class="drie"><li><b>Gok</b> op de laptop</li><li><b>Kijk</b> naar het bord</li><li><b>Doe</b> de missie</li></ol>
      <div class="rolkies"><p><b>Wie links zit</b> begint met voorlezen.</p><p><b>Wie rechts zit</b> begint met klikken.</p><p>Elke ronde wissel je.</p></div>
      <button type="button" class="btn esc-go big" data-a="begin">Wij zitten klaar</button><p class="note">${esc(D.fictional)} Je typt hier niets van jezelf. Er wordt niets verstuurd.</p></div><div class="held-kl">${baas(4)}</div></section>`;
  }
  function gok() {
    const g = R().gok, x = S.gok[S.r] || {}, gekozen = x.a != null;
    return `${S.r ? `<p class="wissel" id="wissel"><b>Wissel van rol!</b> Schuif de laptop door.</p>` : ''}${rol(S.r)}<section class="card gokk"><p class="eyebrow">Gok eerst · telt niet mee voor je sterren</p><p class="situ groot">${esc(g.situ)}</p><h1 id="kop" tabindex="-1">${esc(g.q)}</h1>
      <div class="twee" role="group" aria-label="Jullie antwoord">${g.a.map((t, i) => `<button type="button" class="keus" data-a="gok" data-v="${i}" aria-pressed="${x.a === i}"><span>${i + 1}</span>${esc(t)}</button>`).join('')}</div>
      <div class="zeker${gekozen ? '' : ' dicht'}"><p id="zq"><b>Hoe zeker zijn jullie?</b> Wees eerlijk.</p><div class="twee" role="group" aria-labelledby="zq"><button type="button" class="keus z" data-a="zeker" data-v="1"${gekozen ? '' : ' disabled'}>Zeker weten</button><button type="button" class="keus z" data-a="zeker" data-v="0"${gekozen ? '' : ' disabled'}>Een gok</button></div></div></section>
      <p class="onder"><button type="button" class="link" data-a="naarkijk">Is het bord al verder? Sla de gok over</button></p>`;
  }
  function codeVeld(n) {
    const c = S.code, w = c.wacht > now();
    if (c.vraag) return `<div class="vraag" role="group" aria-labelledby="vq"><p id="vq" tabindex="-1"><b>${c.vraag.n === 5 ? 'Deze code is van De Kleine Letter.' : `Deze code is van missie ${c.vraag.n}.`}</b> Slaan jullie over wat ertussen zit?</p><div class="row"><button type="button" class="btn esc-go" data-a="nee">Nee, typ opnieuw</button><button type="button" class="btn ghost" data-a="ja">Ja, ga mee met de klas</button></div></div>`;
    return `<form class="code" id="cf" novalidate><label for="code">Startcode van het bord</label><div class="row"><input id="code" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off"${w ? ' disabled' : ''} aria-describedby="cmsg"><button type="submit" class="btn esc-go big" id="cgo"${w ? ' disabled' : ''}>${n === 5 ? 'Begin het gevecht' : 'Start missie ' + n}</button></div><p class="note${c.msg ? ' err' : ''}" id="cmsg" role="${c.msg ? 'alert' : 'note'}">${esc(c.msg || 'De code komt op het bord als de uitleg klaar is.')}${w ? ` Nog <b id="cw">${Math.ceil((c.wacht - now()) / 1000)}</b> seconden.` : ''}</p></form>`;
  }
  function kijk() {
    const g = R().gok, x = S.gok[S.r];
    return `${rol(S.r)}<section class="card kijkk"><div class="oog">${oog}</div><h1 id="kop" tabindex="-1">Kijk naar het bord</h1><p class="lead">${x && x.z != null ? `Jullie zeiden: <b>${esc(g.a[x.a])}</b>. ${x.z ? 'Zeker weten.' : 'Een gok.'} Klopt het?` : 'De uitleg duurt ongeveer een minuut.'}</p>${codeVeld(S.r + 1)}</section>`;
  }
  function feedback() { // na de uitleg: vooral wie zeker was en het mis had, krijgt een extra stap
    const g = R().gok, x = S.gok[S.r], ok = x.a === g.right, z = x.z, f = S.fix[S.r];
    const h = ok ? (z ? 'Zeker, en goed!' : 'Goed gegokt. Nu weet je het.') : (z ? 'Jullie waren zeker. Toch zit het anders.' : 'Mis gegokt. Nu weet je het.');
    const fix = !ok && z ? `<div class="fix"><p><b>Hier leer je het meest van.</b> ${esc(g.fix.q)}</p><div class="twee">${g.fix.a.map((t, i) => `<button type="button" class="keus${f === i && i === g.fix.right ? ' goed' : ''}${f === i && i !== g.fix.right ? ' fout' : ''}" data-a="fix" data-v="${i}"${f === g.fix.right ? ' disabled' : ''}>${esc(t)}</button>`).join('')}</div>${f != null ? `<p class="fb ${f === g.fix.right ? 'ok' : 'no'}" role="status">${f === g.fix.right ? '✓ Zo is het. Bij De Kleine Letter komt dit als eerste terug.' : '✗ Dat dachten jullie eerst. Kies de andere.'}</p>` : ''}</div>` : '';
    return `<section class="card fbk ${ok ? 'ok' : 'no'}${!ok && z ? ' herstel' : ''}"><p class="eyebrow">Jullie gok</p><h1 id="kop" tabindex="-1">${esc(h)}</h1><p class="vgl">${ok ? '' : `<span class="was"><small>Jullie dachten</small>${esc(g.a[x.a])}</span>`}<span class="is"><small>Het is</small>${esc(g.a[g.right])}</span></p>${fix ? '' : `<p class="situ">${esc(g.why)}</p>`}${fix}
      ${fix && f !== g.fix.right ? '' : `<button type="button" class="btn esc-go big" data-a="opdracht" id="verder">Naar de missie</button>`}</section>`;
  }
  const stappen = () => `<ol class="stappen" aria-label="Stappen">${M().steps.map((x, i) => `<li class="${extra() || i < S.k ? 'af' : i === S.k ? 'nu' : ''}"${i === S.k && !extra() ? ' aria-current="step"' : ''}><b>${i + 1}</b> ${esc(x.short)}</li>`).join('')}<li class="${extra() ? 'nu' : ''}"><b>★</b> ${S.ph === 'spoed' ? 'Spoed' : 'Turbo'}</li></ol>`;
  const fb = f => f ? `<p class="fb ${f.ok ? 'ok' : 'no'}" id="fb"><b>${f.ok ? '✓' : '✗'}</b> ${esc(f.t)}</p>` : '';
  const verder = '<div class="row"><button type="button" class="btn esc-go big" data-a="verder" id="verder">Verder</button></div>';
  const kaartKop = c => `<p class="wie"><span class="av" aria-hidden="true">${esc(c.who[0])}</span><b>${esc(c.who)}</b></p><h2 class="hoofd" id="kaart" tabindex="-1">${esc(c.main)}</h2>${c.fact ? `<p class="feit">${esc(c.fact)}</p>` : ''}`;
  const SO = q => ({ p: 'vc', act: 'vs', label: 'sq', T: { less: q.less, more: q.more, mine: 'jullie', right: 'goed' } });
  function opdracht() {
    const q = stap(), s = st(), H = `<h1 id="kop" tabindex="-1">${esc(q.title)}</h1>`; let b = '';
    if (q.kind === 'veeg' || q.kind === 'kies') {
      if (!s.rij) s.rij = q.cards.map(c => c.id);
      if (s.klaar) b = fb(s.fb) + verder;
      else { const c = q.cards.find(x => x.id === s.rij[s.i]), her = s.her;
        b = `${fb(s.fb)}<p class="pos">${her ? 'Nog een keer: kaart' : 'Kaart'} ${s.i + 1} van ${s.rij.length}</p>` + (q.kind === 'veeg' ? V.swipeHtml({ id: 'vk', head: kaartKop(c), act: 'veeg', left: [q.left[0], q.left[1], '←'], right: [q.right[0], q.right[1], '→'], hint: 'Veeg de kaart, of tik op een knop.', hintWide: 'Pijltjestoetsen werken ook.' })
          : `<div class="vf"><div class="vf-deck"><span class="vf-under vf-u2" aria-hidden="true"></span><span class="vf-under vf-u1" aria-hidden="true"></span><div class="vf-card" id="vk">${kaartKop(c)}</div></div><div class="knop3" role="group" aria-label="${esc(q.title)}">${q.buckets.map(([v, x], i) => `<button type="button" class="btn esc-go" data-a="kies" data-v="${esc(v)}"><small aria-hidden="true">${i + 1}</small> ${esc(x)}</button>`).join('')}</div></div>`); }
      return `${H}<p class="situ">${esc(q.lead)}</p>${b}`;
    }
    if (q.kind === 'tik') {
      const rij = q.lines.map(([id, t]) => { const aan = s.aan.includes(id), goed = q.correct.includes(id), w = s.klaar && q.why[id]; return `<li><button type="button" class="regel${aan ? ' aan' : ''}${s.klaar && goed ? ' goed' : ''}" data-a="tik" data-v="${id}" aria-pressed="${aan}"${s.klaar ? ' disabled' : ''}><span class="vink" aria-hidden="true">${s.klaar ? (goed ? '✓' : '') : aan ? '✓' : ''}</span><span>${esc(t)}${s.klaar && goed ? ` <em>${esc(q.word)}</em>` : ''}${w ? `<small>${esc(q.why[id])}</small>` : ''}</span></button></li>`; }).join('');
      return `${H}<p class="situ">${esc(q.lead)}</p>${fb(s.fb)}<div class="doc"><p class="doct">${esc(q.doc)}</p><ul>${rij}</ul></div>${s.klaar ? verder : `<div class="row"><button type="button" class="btn esc-go big" data-a="tikok"${s.aan.length === q.correct.length ? '' : ' disabled'}>Controleer</button><p class="note">Aangetikt: ${s.aan.length} van ${q.correct.length}</p></div>`}`;
    }
    if (q.kind === 'chat' || q.kind === 'keuze') {
      const chat = q.kind === 'chat', txt = id => q.options.find(o => o[0] === id)[1];
      const vb = chat ? `<div class="chat"><p class="chatk"><span class="av" aria-hidden="true">${esc(q.name[0])}</span><b>${esc(q.name)}</b> <small>${esc(q.sub)}</small></p>${q.msgs.map(m => `<p class="bub">${esc(m)}</p>`).join('')}${s.klaar ? `<p class="bub ik">${esc(txt(q.correct))}</p>${(q.after || []).map(([w, t]) => `<p class="bub${w === 'Jullie' ? ' ik' : ''}">${esc(t)}</p>`).join('')}` : ''}</div>` : `${q.recall ? `<p class="terugb"><span aria-hidden="true">↺</span> Uit uitleg ${q.recall}. Weet je het nog zonder te spieken?</p>` : ''}<p class="situ">${esc(q.situ)}</p><p class="sq">${esc(q.q)}</p>`;
      return `${H}<div class="${chat ? 'praatv' : 'keuzev'}">${vb}<div class="rechts">${fb(s.fb)}${s.klaar && chat ? '' : `<div class="opties${chat ? '' : ' kort'}">${q.options.map(([id, t]) => `<button type="button" class="optie${s.klaar && id === q.correct ? ' goed' : ''}" data-a="optie" data-v="${id}"${s.klaar || s.weg.includes(id) ? ' disabled' : ''}>${esc(t)}</button>`).join('')}</div>`}${s.klaar ? verder : ''}</div></div>`;
    }
    if (s.w == null) s.w = q.start;
    return `${H}<p class="situ">${esc(q.situ)}</p><p class="sq" id="sq">${esc(q.q)}</p>${fb(s.fb)}${V.sliderHtml(q, s.w, SO(q))}${s.klaar ? V.sliderReveal(q, s.w, SO(q)) + verder : '<div class="row"><button type="button" class="btn esc-go big" data-a="schuifok">Controleer</button></div>'}`;
  }
  const neem = () => { const s = R().slides[2]; return `<ul class="neem">${s.rows.map(([a, b, c]) => `<li><b>${esc(a)}</b><span>${esc(b)}<small>${esc(c)}</small></span></li>`).join('')}</ul>`; };
  function openS() {
    const tijd = S.ph === 'tijd', t = !tijd && !S.turbo && S.end > now(), l = S.r === 3;
    return `<section class="card openk"><div class="brk" aria-hidden="true"><svg viewBox="0 0 40 46"><path class="s1" d="M4 3h15l-5 12 6 8-6 9 4 10Q6 36 4 24z"/><path class="s2" d="M22 3h14v21q-2 12-14 18l-3-10 6-9-6-8z"/></svg></div><h1 id="kop" tabindex="-1">${tijd ? 'Tijd! Het schild breekt toch.' : `Schild ${S.r + 1} is gebroken!`}</h1>${S.laatst ? fb(S.laatst) : ''}
      ${t ? `<div class="turbo"><p><b>Nog tijd over?</b> De Turbo geeft een bonusster.</p><button type="button" class="btn esc-go" data-a="turbo">Doe de Turbo</button></div>` : !tijd && !S.spoed && S.end > now() ? '<div class="turbo"><p><b>Spoed!</b> Er belt nog iemand. Ook goed voor een bonusster.</p><button type="button" class="btn esc-go" data-a="spoed">Neem de spoedzaak</button></div>' : !tijd && S.end > now() ? '<div class="turbo coach"><p><b>Word coach.</b> Zit een ander tweetal vast? Vraag: welke regel hoort hierbij? Zeg niet het antwoord.</p><button type="button" class="btn esc-go" data-a="oefen">Niemand vast? Oefen voor De Kleine Letter</button></div>' : ''}
      <h2 class="h3">Dit neem je mee</h2>${neem()}<div class="row"><button type="button" class="btn ${t ? 'ghost' : 'esc-go'} big" data-a="ronde">${l ? 'Naar De Kleine Letter' : `Naar gok ${S.r + 2}`}</button></div></section>`;
  }
  // voor snelle tweetallen: oefenvragen uit de rondes tot nu toe, zonder punten, tot de missieklok op 0 staat
  function oefen() {
    const L = D.boss.items.filter(x => !x.t && x.r <= S.r + 1), o = S.oef, it = L[o.i % L.length], v = o.v;
    return `<section class="card misk"><p class="terugb">Oefenen · zonder punten</p><h1 class="bq" id="kop" tabindex="-1">${esc(it.q)}</h1><div class="opties ${it.o.length === 3 ? 'drieo' : 'tweeo'}">${it.o.map((t, j) => `<button type="button" class="optie${v != null && j === it.c ? ' goed' : ''}${v === j && j !== it.c ? ' fout' : ''}" data-a="oefv" data-v="${j}"${v != null ? ' disabled' : ''}>${esc(t)}</button>`).join('')}</div>${v != null ? fb({ ok: v === it.c, t: it.w }) : ''}<div class="row">${v != null ? '<button type="button" class="btn esc-go" data-a="oefn" id="verder">Volgende</button>' : ''}<button type="button" class="btn ghost" data-a="oefx">Stop met oefenen</button></div></section>`;
  }
  function mis() {
    if (S.oef) return oefen();
    if (S.open) return openS();
    if (S.ph === 'fb') return feedback();
    const q = stap(), s = st();
    return `${rol(S.r)}<section class="card misk">${stappen()}${S.laatst && !s.fb && !s.klaar ? fb(S.laatst) : ''}${opdracht()}</section>${s.klaar ? '' : `<p class="onder"><button type="button" class="link" data-a="spiek">Spiek bij de uitleg (kost de ster van deze stap)</button></p>`}
      ${S.spiek ? `<div class="dlg"><div class="dlgb" role="dialog" aria-modal="true" aria-labelledby="dh"><h2 id="dh" tabindex="-1">${esc(q.recall ? 'Spieken helpt hier niet: dit komt uit uitleg ' + q.recall + '. Probeer het samen.' : 'Dit neem je mee')}</h2>${q.recall ? '' : neem()}<button type="button" class="btn esc-go" data-a="spiekdicht">Terug</button></div></div>` : ''}`;
  }
  function baas0() {
    return `<section class="card held"><div><p class="eyebrow">Samen tegen één</p><h1 id="kop" tabindex="-1">De Kleine Letter staat zonder schild</h1><ul class="spel"><li><b>Goed: +2 schade.</b> Aantikken, volgorde of rekenen: +3.</li><li><b>Fout: 1 punt eraf</b> en 5 seconden wachten. Snel gokken helpt dus niet.</li><li><b>Laatste 45 seconden: alles telt dubbel.</b></li><li>Jullie sterren zijn startschade: <b>${pt(Math.round(S.ster))}</b>.</li><li>Wissel van klikker na elke vraag.</li></ul>${codeVeld(5)}</div><div class="held-kl">${baas(0)}</div></section>`;
  }
  const dubbel = () => S.b && S.b.end - now() <= D.boss.dubbel * 1000;
  const goedT = it => it.t === 'getal' ? '€ ' + it.c : it.t === 'tik' ? it.c.map(i => it.o[i]).join(' en ') : it.t === 'volg' ? it.c.map((i, n) => `${n + 1} ${it.o[i]}`).join(', ') : it.o[it.c];
  const BO = { p: 'vb', act: 'vb', label: 'kop', T: { less: 'minder', more: 'meer' } }; // de schuif van de baas (VORM)
  function baasIn(it, b, f) { // vier soorten vragen: kiezen, aantikken, volgorde, rekenen
    if (it.t === 'getal') return V.sliderHtml({ ...it, unit: 'euro' }, b.w2 == null ? it.start : b.w2, BO) + (f ? '' : '<div class="row midden"><button type="button" class="btn esc-go big" data-a="bok">Klaar</button></div>');
    if (it.t === 'tik' || it.t === 'volg') { const sel = b.sel || [], n = it.o.length;
      return `<div class="opties ${n === 3 ? 'drieo' : 'viero'}">${it.o.map((t, j) => { const p = sel.indexOf(j), g = f && it.c.includes(j), nr = f ? it.c.indexOf(j) : p; return `<button type="button" class="optie tk${p >= 0 && !f ? ' aan' : ''}${g ? ' goed' : f && p >= 0 ? ' fout' : ''}" data-a="btik" data-v="${j}" aria-pressed="${p >= 0}"${f ? ' disabled' : ''}><span class="vink" aria-hidden="true">${it.t === 'volg' ? (nr >= 0 ? nr + 1 : '') : (f ? g : p >= 0) ? '✓' : ''}</span>${esc(t)}</button>`; }).join('')}</div>${f || it.t === 'volg' ? '' : `<div class="row midden"><button type="button" class="btn esc-go big" data-a="bok"${sel.length ? '' : ' disabled'}>Klaar</button></div>`}`; }
    return `<div class="opties ${it.o.length === 3 ? 'drieo' : 'tweeo'}">${it.o.map((t, j) => `<button type="button" class="optie${f && j === it.c ? ' goed' : ''}${f && j === f.v ? ' fout' : ''}" data-a="baas" data-v="${j}"${f ? ' disabled' : ''}>${esc(t)}</button>`).join('')}</div>`;
  }
  function baasV() {
    const b = S.b, it = D.boss.items[b.rij[b.i % b.rij.length]], f = b.fout, i = b.n;
    return `<section class="card baask${dubbel() ? ' x2' : ''}" id="baask"><div class="hud"><p class="dmg"><small>Jullie schade</small><b id="dmg">${b.p}</b></p><p class="x2l" id="x2l"${dubbel() ? '' : ' hidden'}>DUBBEL</p><p class="klok groot" id="klok" role="timer" aria-live="off">${mmss((b.end - now()) / 1000)}</p></div>
      <p class="wiek"><b>${i % 2 ? 'Links' : 'Rechts'}</b> klikt, ${i % 2 ? 'rechts' : 'links'} leest voor</p><h1 class="bq" id="kop" tabindex="-1">${esc(it.q)}</h1>${baasIn(it, b, f)}
      <div class="bfb" role="status">${f ? `<p class="fb no"><b>✗ Het is: ${esc(goedT(it))}.</b> ${esc(it.w)}</p><p class="balk"><i></i></p>` : b.goed ? `<p class="fb ok"><b>✓ +${b.goed} voor de vorige vraag.</b> ${esc(b.w)}</p>` : ''}</div></section>`;
  }
  function uit() {
    const b = S.b || { p: 0, g: 0, m: [] }, mis = [...new Set(b.m)].map(i => D.boss.items[i]);
    return `<section class="card uitk"><p class="eyebrow">Tijd! Kijk naar het bord</p><h1 id="kop" tabindex="-1">Jullie schade</h1><p class="groot" id="eind">${b.p}</p><p class="lead">Straks vraagt het bord: hoeveel schade deden jullie? Steek dan je hand op. Samen slaan jullie De Kleine Letter.</p>
      ${mis.length ? `<h2 class="h3">Deze gingen mis. Zo zit het:</h2><ul class="mis">${mis.slice(0, 4).map(x => `<li>${esc(x.w)}</li>`).join('')}</ul>` : ''}<div class="row"><button type="button" class="btn esc-go big" data-a="doen">Naar Doe het nu</button></div></section>`;
  }
  function klaar() {
    return `<section class="card"><p class="eyebrow">Nabespreken</p><h1 id="kop" tabindex="-1">Kijk naar het bord</h1><p class="lead">Vier stellingen. Eén vinger: klopt. Twee vingers: klopt niet. Zeg erbij waarom.</p><ul class="goals">${D.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
      <div class="row"><button type="button" class="btn ghost" data-a="doen">Terug naar Doe het nu</button><button type="button" class="btn ghost" data-a="opnieuw">Wis deze les van de laptop</button></div>
      <details><summary>Bronnen</summary><ul>${D.sources.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a></li>`).join('')}</ul><p class="note">Gelezen op ${esc(D.checked)}. ${esc(D.fictional)} Deze les raadt geen verzekering aan.</p></details></section>`;
  }
  const VIEW = { start, gok, kijk, mis, baas0, baas: baasV, uit, klaar };
  function teken(focus) {
    bewaar(); document.body.dataset.v = S.v; document.body.dataset.ph = S.ph;
    if (S.v === 'doen') { app.innerHTML = `<main class="wrap">${kop()}<div id="dn"></div></main>`; window.VCDoen.start(document.getElementById('dn'), { klaar: '<div class="row"><button type="button" class="btn ghost" data-a="klaar">Klaar? Naar het nabespreken</button></div>', focus }); return; }
    window.VCDoen.stop(); app.innerHTML = `<main class="wrap">${kop()}${VIEW[S.v]()}</main>`; V.sliderPlace(app);
    if (focus) { const e = document.querySelector(focus === true ? (S.spiek ? '#dh' : '#kop') : focus); if (e) e.focus({ preventScroll: true }); if (focus === true) window.scrollTo(0, 0); }
  }

  // ----- de startcode -----
  function typ(x) {
    const c = S.code, nu = S.v === 'baas0' ? 5 : S.r + 1; if (c.wacht > now()) return; const f = /^\d{3}$/.test(x) ? vind(x, nu) : null;
    if (!/^\d{3}$/.test(x)) { c.msg = 'Typ de drie cijfers van het bord.'; return teken('#code'); }
    if (!f) { c.fout++; c.msg = 'Deze code werkt niet. Kijk goed naar het bord.'; if (c.fout >= 3) { c.fout = 0; c.wacht = now() + 10000; } return teken('#code'); }
    if (f.n > nu) { c.vraag = { n: f.n, slot: f.slot, at: now() }; return teken('#vq'); }
    begin(f.n, f.slot, 0);
  }
  function begin(n, slot, al) {
    S.code = { fout: 0, wacht: 0, msg: '', vraag: null }; const end = now() - al + Math.max(SLOT, sec(n) - slot * SLOT - SLOT / 2) * 1000;
    if (n === 5) { S.r = 3; S.klaar = [0, 1, 2, 3]; return vecht(end); }
    for (let i = S.r; i < n - 1; i++) if (!S.klaar.includes(i)) S.klaar.push(i);
    const x = S.gok[n - 1]; Object.assign(S, { v: 'mis', oef: null, r: n - 1, k: 0, end, open: false, turbo: false, spoed: false, laatst: null, spiek: false, ph: x && x.z != null ? 'fb' : 'stap' }); teken(true);
  }

  // ----- antwoorden -----
  function af(goed, ster, t) { const s = st(), q = stap(); s.klaar = true; s.goed = goed; s.ster = S.peek[q.id] ? 0 : ster; S.ster += s.ster; s.fb = { ok: goed, t: `${t} ${S.peek[q.id] ? 'Gespiekt: geen ster.' : s.ster === 1 ? 'Een ster!' : s.ster ? 'Een halve ster.' : ''}`.trim() }; zeg(s.fb.t); teken('#verder'); }
  function kaart(v, el) {
    const q = stap(), s = st(); if (!s || s.klaar || !s.rij) return; const c = q.cards.find(x => x.id === s.rij[s.i]); if (!c) return; const ok = v === c.good;
    if (q.kind === 'veeg') V.swipeFly(el || document.getElementById('vk'), v, ok);
    if (!ok) s.fout.push(c.id); const n = (q.kind === 'veeg' ? [q.left, q.right] : q.buckets).find(b => b[0] === c.good)[1];
    s.fb = { ok, t: `${c.who}: ${ok ? '' : n.toLowerCase().replace(/^wa$/, 'WA') + '. '}${c.why}` }; zeg((ok ? 'Goed. ' : 'Niet goed. ') + s.fb.t); s.i++;
    if (s.i >= s.rij.length) {
      const f = [...new Set(s.fout)]; if (!s.her && f.length) { s.her = true; s.eerst = f.length; s.rij = f; s.i = 0; return teken('#kaart'); }
      const e = s.eerst || 0; return af(true, e === 0 ? 1 : e === 1 ? 0.5 : 0, `${s.fb.t} ${q.cards.length - e} van de ${q.cards.length} in één keer goed.`);
    }
    teken('#kaart');
  }
  function tikOk() {
    const q = stap(), s = st(); s.n++; const ok = s.aan.length === q.correct.length && q.correct.every(x => s.aan.includes(x));
    if (ok) return af(true, s.n === 1 ? 1 : 0.5, 'Goed gezien.');
    if (s.n >= 2) { s.aan = q.correct.slice(); return af(false, 0, 'Deze twee waren het. Lees waarom.'); }
    const g = s.aan.filter(x => q.correct.includes(x)).length; s.fb = { ok: false, t: g ? 'Eén van de twee is goed. Kijk nog een keer.' : 'Nog niet. Kijk nog een keer.' }; zeg(s.fb.t); teken('[data-a="tik"]');
  }
  function optie(v) {
    const q = stap(), s = st(); if (s.klaar) return; s.n++;
    if (v === q.correct) return af(true, s.n === 1 ? 1 : 0.5, q.kind === 'keuze' ? q.why : 'Dit helpt.');
    s.weg.push(v); if (s.n >= 2) return af(false, 0, q.kind === 'keuze' ? q.why : 'Dit antwoord helpt wel.');
    s.fb = { ok: false, t: q.kind === 'keuze' ? 'Nee. Denk terug aan de uitleg en kies nog een keer.' : q.why[v] }; zeg(s.fb.t); teken('.optie:not([disabled])');
  }
  function schuifOk() {
    const q = stap(), s = st(); s.n++; const g = V.sliderGrade(q, s.w); if (g === 'exact') return af(true, s.n === 1 ? 1 : 0.5, q.why);
    if (s.n >= 2) return af(false, 0, q.why); s.fb = { ok: false, t: (g === 'near' ? 'Bijna. ' : 'Nog niet. ') + q.tip }; zeg(s.fb.t); teken('#vcrange');
  }
  function verderStap() { S.laatst = null; if (extra()) { S[S.ph] = true; return openen(); } if (S.k < M().steps.length - 1) { S.k++; S.ph = 'stap'; return teken(true); } openen(); }
  function openen() { S.ph = 'open'; S.open = true; if (!S.klaar.includes(S.r)) S.klaar.push(S.r); teken(true); }
  function ronde() { if (S.r < 3) { S.r++; Object.assign(S, { v: 'gok', ph: '', oef: null, open: false, laatst: null, end: 0 }); } else Object.assign(S, { v: 'baas0', ph: '', open: false, end: 0 }); teken(true); }

  // ----- de baas -----
  const baasNu = () => D.boss.items[S.b.rij[S.b.i % S.b.rij.length]];
  function vecht(end) {
    const mis = D.rounds.map((r, i) => S.gok[i] && S.gok[i].z === 1 && S.gok[i].a !== r.gok.right ? i + 1 : 0).filter(Boolean), alle = D.boss.items.map((x, i) => i); // zeker en fout: die ronde komt eerst terug
    const eerst = mis.map(r => alle.find(i => D.boss.items[i].r === r)); S.b = { p: Math.round(S.ster), end, rij: eerst.concat(alle.filter(i => !eerst.includes(i))), i: 0, n: 0, g: 0, f: 0, m: [], fout: null, goed: 0, w: '' }; S.v = 'baas'; teken(true);
  }
  function slaan(v) {
    const b = S.b; if (!b || b.fout || now() >= b.end || now() < (b.vanaf || 0)) return; const id = b.rij[b.i % b.rij.length], it = D.boss.items[id], x = dubbel() ? 2 : 1;
    const ok = !it.t ? v === it.c : it.t === 'getal' ? (b.w2 == null ? it.start : b.w2) === it.c : it.t === 'volg' ? it.c.every((k, i) => (b.sel || [])[i] === k) : (b.sel || []).length === it.c.length && it.c.every(k => b.sel.includes(k)), w = it.t ? 3 : 2;
    if (ok) { b.p += w * x; b.g++; b.vanaf = now() + 500; b.sel = null; b.w2 = null; b.goed = w * x; b.w = it.w; b.i++; b.n++; b.m = b.m.filter(k => k !== id); teken('#kop'); const e = document.getElementById('dmg'); if (e && !RM()) e.classList.add('pop'); }
    else { b.p = Math.max(0, b.p - x); b.f++; b.m.push(id); b.rij.splice(Math.min(b.rij.length, b.i + 5), 0, id); b.fout = { v, tot: now() + 5000 }; b.goed = 0; teken(); }
  }
  function uitslag() { S.b.fout = null; S.v = 'uit'; teken(true); }

  function tick() {
    if (S.v === 'mis' && !S.open) { const l = (S.end - now()) / 1000, e = document.getElementById('klok'); if (e) { const t = mmss(l); if (e.textContent !== t) e.textContent = t; e.classList.toggle('laag', l <= 30); } if (l <= 0) { S.laatst = null; S.spiek = false; S.ph = extra() ? 'open2' : 'tijd'; S.open = true; if (!S.klaar.includes(S.r)) S.klaar.push(S.r); teken(true); zeg('Tijd! Kijk naar het bord.'); } }
    else if (S.v === 'mis' && S.open && S.ph === 'open' && now() >= S.end) { S.ph = 'open2'; S.oef = null; teken(); }
    else if (S.v === 'baas') { const b = S.b, l = (b.end - now()) / 1000, e = document.getElementById('klok'); if (l <= 0) return uitslag(); if (e) { const t = mmss(l); if (e.textContent !== t) e.textContent = t; } const k = document.getElementById('baask'); if (k && dubbel() && !k.classList.contains('x2')) { k.classList.add('x2'); document.getElementById('x2l').hidden = false; zeg('Laatste 45 seconden: alles telt dubbel.'); }
      if (b.fout && now() >= b.fout.tot) { b.fout = null; b.sel = null; b.w2 = null; b.i++; b.n++; teken('#kop'); } }
    if (S.code.wacht) { const l = Math.ceil((S.code.wacht - now()) / 1000), e = document.getElementById('cw'); if (l <= 0) { S.code.wacht = 0; S.code.msg = ''; teken('#code'); } else if (e) e.textContent = l; }
  }
  setInterval(tick, 200);

  // ----- invoer -----
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-a],[data-act]'); if (!b || b.disabled) return; const a = b.dataset.a || b.dataset.act, v = b.dataset.v, c = S.code;
    if (a === 'begin') { S.v = 'gok'; return teken(true); }
    if (a === 'gok') { S.gok[S.r] = { a: +v, z: null }; return teken(`[data-a="gok"][data-v="${v}"]`); }
    if (a === 'zeker') { S.gok[S.r].z = +v; S.v = 'kijk'; return teken(true); }
    if (a === 'naarkijk') { S.gok[S.r] = null; S.v = 'kijk'; return teken(true); }
    if (a === 'nee') { c.vraag = null; c.msg = ''; return teken('#code'); }
    if (a === 'ja') { const q = c.vraag; return begin(q.n, q.slot, now() - q.at); }
    if (a === 'fix') { S.fix[S.r] = +v; const ok = +v === R().gok.fix.right; zeg(ok ? 'Zo is het.' : 'Kies de andere.'); return teken(ok ? '#verder' : '[data-a="fix"]'); }
    if (a === 'opdracht') { S.ph = 'stap'; return teken(true); }
    if (a === 'veeg' || a === 'kies') return kaart(v);
    if (a === 'tik') { const s = st(), n = stap().correct.length; s.aan = s.aan.includes(v) ? s.aan.filter(x => x !== v) : s.aan.length < n ? s.aan.concat(v) : s.aan.slice(1).concat(v); return teken(`[data-a="tik"][data-v="${v}"]`); }
    if (a === 'tikok') return tikOk(); if (a === 'optie') return optie(v); if (a === 'schuifok') return schuifOk();
    if (a === 'vs-step') { const s = st(); if (s.klaar) return; s.w = V.sliderStep(stap(), s.w, Number(v)); V.sliderShow(stap(), s.w, SO(stap())); return bewaar(); }
    if (a === 'verder') return verderStap(); if (a === 'ronde') return ronde();
    if (a === 'turbo' || a === 'spoed') { S.ph = a; S.open = false; return teken(true); }
    if (a === 'oefen') { S.oef = { i: 0, v: null }; return teken(true); } if (a === 'oefv' && S.oef) { S.oef.v = +v; return teken('#verder'); } if (a === 'oefn' && S.oef) { S.oef = { i: S.oef.i + 1, v: null }; return teken(true); } if (a === 'oefx') { S.oef = null; return teken(true); }
    if (a === 'spiek') { const q = stap(); if (!q.recall) S.peek[q.id] = true; S.spiek = true; return teken(true); } if (a === 'spiekdicht') { S.spiek = false; return teken('#kop'); }
    if (a === 'baas') return slaan(+v); if (a === 'bok') return slaan(null);
    if (a === 'btik') { const q = S.b, it = baasNu(); if (q.fout || now() < (q.vanaf || 0)) return; const s = q.sel || (q.sel = []); q.sel = s.includes(+v) ? s.filter(k => k !== +v) : s.concat(+v); if (it.t === 'volg' && q.sel.length === it.o.length) return slaan(null); return teken(`[data-a="btik"][data-v="${v}"]`); }
    if (a === 'vb-step') { const q = S.b, it = baasNu(); if (q.fout) return; q.w2 = V.sliderShow({ ...it, unit: 'euro' }, V.sliderStep(it, q.w2 == null ? it.start : q.w2, Number(v)), BO); return bewaar(); } if (a === 'doen') { S.v = 'doen'; return teken(true); } if (a === 'klaar') { S.v = 'klaar'; return teken(true); }
    if (a === 'opnieuw') { S = nieuw(); return teken(true); }
  });
  document.addEventListener('submit', ev => { ev.preventDefault(); if (ev.target.id === 'cf') typ(document.getElementById('code').value.trim()); });
  app.addEventListener('input', ev => { if (ev.target.id === 'vbrange' && S.b && !S.b.fout) { S.b.w2 = V.sliderShow({ ...baasNu(), unit: 'euro' }, Number(ev.target.value), BO); return bewaar(); } if (ev.target.id !== 'vcrange') return; const s = st(); if (s.klaar) return; s.w = Number(ev.target.value); V.sliderShow(stap(), s.w, SO(stap())); bewaar(); });
  document.addEventListener('keydown', ev => {
    if (S.spiek && ev.key === 'Escape') { S.spiek = false; return teken('#kop'); } if (ev.target.closest && ev.target.closest('input')) return;
    if (S.v === 'mis' && !S.open && !S.oef && S.ph !== 'fb') { const q = stap(); if (q.kind === 'veeg' && !st().klaar && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) { ev.preventDefault(); kaart(ev.key === 'ArrowLeft' ? q.left[0] : q.right[0]); } if (q.kind === 'kies' && !st().klaar && q.buckets[+ev.key - 1]) kaart(q.buckets[+ev.key - 1][0]); }
    else if (S.v === 'baas' && S.b && !S.b.fout && /^[123]$/.test(ev.key)) { const it = baasNu(); if (!it.t && it.o[+ev.key - 1] != null) slaan(+ev.key - 1); }
  });
  V.swipeInit(app, (v, el) => { if (S.v === 'mis' && !S.open) kaart(v, el); });
  window.E18_VC_STATE = () => JSON.parse(JSON.stringify(S)); // alleen voor tests en schermafbeeldingen
  teken();
})();
