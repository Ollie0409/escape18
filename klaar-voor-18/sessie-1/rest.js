// Tweede helft van de laptop: Doe het nu, de deur, de eindbaas, de terugblik en het einde (concept). Zelfde stand en knoppen als les.js.
'use strict';
(() => {
  const L = window.KVLES, K = window.KV18, P = window.KVPLAN, { esc, mmss, eur, SFX, RM } = window.KG, S = () => L.S(), $ = id => document.getElementById(id), PROEF = L.PROEF;
  const vink = (id, t) => `<li class="${S().vink[id] ? 'is' : ''}"><label><input type="checkbox" data-vink="${id}"${S().vink[id] ? ' checked' : ''}><span>${t}</span></label></li>`;

  // ----- Doe het nu: drie gelijke routes naast elkaar; ieder kiest er een, op de eigen telefoon -----
  function doeHtml() {
    const s = S(), tot = s.doe.reduce((a, b) => a + b, 0), kn = (i, t) => `<div class="rij"><button type="button" class="btn ${s.doe[i] ? '' : 'go'}" data-act="gedaan" data-v="${i}"${tot >= 2 ? ' disabled' : ''}>${esc(t)}</button>${s.doe[i] ? `<b class="telop">${s.doe[i]} × ✓</b>` : ''}</div>`;
    return `<section class="vak doev"><div class="kopr"><h1 tabindex="-1">Doe het nu. Kies ieder één route.</h1><p class="telop">Klaar in dit tweetal <span class="sr">${tot} van 2</span><i class="${tot > 0 ? 'aan' : ''}"></i><i class="${tot > 1 ? 'aan' : ''}"></i></p><button type="button" class="btn ${tot >= 2 ? 'geel' : ''}" data-act="naardeur">Naar de deur</button></div>
      <p>${tot >= 2 ? '<b>Allebei klaar!</b> Doe er nog een, of help een ander. Naar de deur als het bord het zegt.' : 'Pak je eigen telefoon. Alle routes tellen even zwaar. Je maatje kijkt of het lukt, niet naar je gegevens.'}</p>
      <div class="doe"><article class="route r1${s.doe[0] ? ' klaar' : ''}"><h2>DigiD aanvragen <small>Nog geen DigiD? Ongeveer 5 minuten</small></h2><ol>
        ${vink('a1', 'Zoek je BSN op. Het staat op je paspoort of ID-kaart.')}${vink('a2', 'Typ zelf <kbd>digid.nl</kbd> op je telefoon. Geen link, geen QR-code.')}${vink('a3', 'Kies DigiD aanvragen. Vul alles in op je eigen telefoon, nooit op deze laptop.')}${vink('a4', 'Klaar? De code komt per brief, binnen 5 werkdagen. Activeer binnen 21 dagen.')}</ol>${kn(0, 'Aangevraagd')}</article>
      <article class="route r2${s.doe[1] ? ' klaar' : ''}"><h2>Plan met tijd en plek <small>Kan het nu niet? Ongeveer 3 minuten</small></h2><div id="planplek">${P.html({ klein: 1 })}</div>${kn(1, 'Staat in mijn telefoon')}</article>
      <article class="route r3${s.doe[2] ? ' klaar' : ''}"><h2>Reken het na <small>Al DigiD, of nieuwsgierig? Ongeveer 4 minuten</small></h2><div><ol>
        ${vink('c1', 'Typ zelf <kbd>toeslagen.nl</kbd> en zoek Proefberekening. Inloggen hoeft niet.')}${vink('c2', 'Vul de gegevens van Noa in, niet die van jou.')}</ol><dl class="vb"><dt>Jaar en toeslag</dt><dd>2027, zorgtoeslag</dd><dt>Geboren</dt><dd>12 - 03 - 2009</dd><dt>Toeslagpartner</dt><dd>Nee</dd><dt>Inkomen</dt><dd>€ 3.120</dd><dt>Betaalt premie</dt><dd>Ja</dd><dt>Veel vermogen</dt><dd>Nee</dd></dl><ol>${vink('c3', 'Tik op Toon resultaten. Vanaf welke maand krijgt Noa hoeveel?')}</ol></div>
        <div class="rij"><select id="pmaand" aria-label="Vanaf welke maand"><option value="">maand</option>${['maart', 'april', 'mei'].map(x => `<option${s.pm === x ? ' selected' : ''}>${x}</option>`).join('')}</select><select id="pbed" aria-label="Hoeveel per maand"><option value="">bedrag</option>${['€ 0', '€ 82', '€ 140', '€ 170'].map(x => `<option${s.pb === x ? ' selected' : ''}>${x}</option>`).join('')}</select><button type="button" class="btn ${s.doe[2] ? '' : 'go'}" data-act="proefok"${tot >= 2 ? ' disabled' : ''}>Klopt dit?</button>${s.doe[2] ? `<b class="telop">${s.doe[2]} × ✓</b>` : ''}</div>${s.pfout ? '<p class="pf" role="alert">Kijk nog eens naar Resultaat. Staat het jaar op 2027?</p>' : ''}</article></div></section>`;
  }

  // ----- de deur: drie cijfers die je uit de missies weet -----
  function deurHtml() {
    const d = S().deur, open = d.goed.every(Boolean);
    return `<section class="vak smal"><p class="kick">Kraak de code</p><div class="kaart"><h1 tabindex="-1">${open ? 'De deur is open!' : 'Achter deze deur ligt de Papierberg'}</h1><div class="deur">${K.DEUR.map((q, i) => `<div class="dq ${d.goed[i] ? 'goed' : ''}"><span>${esc(q.q)}${d.fout && !d.goed[i] ? `<small>${d.fout > 1 ? 'Het is ' + q.goed + '.' : 'Hint: ' + esc(q.hint)}</small>` : ''}</span><div>${d.goed[i] ? '' : `<button type="button" data-act="dq" data-v="${i},-1" aria-label="min 1">−</button>`}<output aria-label="gekozen getal">${d.v[i]}</output>${d.goed[i] ? '' : `<button type="button" data-act="dq" data-v="${i},1" aria-label="plus 1">+</button>`}</div></div>`).join('')}</div>
      <div class="rij eind">${open ? '<button type="button" class="btn geel groot" id="door" data-act="naarbaas">Naar binnen</button>' : '<button type="button" class="btn go groot" data-act="dopen">Open de deur</button>'}</div></div></section>`;
  }
  const klaarHtml = () => `<section class="bs"><div class="tier"><p class="dub">De Papierberg</p><h1 tabindex="-1">Hele klas tegen één berg post</h1><p class="bsx">Elk goed antwoord is een klap. In de laatste 45 seconden telt elke klap dubbel. Jullie ${L.sterren()} sterren tellen mee.<br>Rustig lezen loont: snel gokken levert niets op.</p><p class="bsx"><b>${PROEF ? 'Klaar?' : 'Vinger op de knop. Wacht op NU!'}</b></p><button type="button" class="btn geel groot" id="door" data-act="slaan">START</button></div></section>`;

  // ----- de eindbaas -----
  let vlucht = 0;
  const bs = () => S().boss, over = () => K.BOSSEC - (Date.now() - bs().t0) / 1000, item = () => K.BOSS.find(b => b[0] === bs().q[0]);
  function start() {
    const s = S(), eerst = [1, 2, 3].filter(r => s.gok[r] && s.gok[r].z && s.gok[r].a !== K.GOK[r - 1].right), v = L.shuffle(K.BOSS.map(b => b[0]), 11 + (Date.now() % 900));
    v.sort((a, b) => (eerst.includes(K.BOSS.find(x => x[0] === b)[6]) ? 1 : 0) - (eerst.includes(K.BOSS.find(x => x[0] === a)[6]) ? 1 : 0));
    s.boss = { t0: Date.now(), q: v, n: 0, goed: 0, tot: 0, res: null, joker: 1, dub: 0 }; SFX.klap(); L.naar('boss');
  }
  function bossHtml() {
    const b = bs(), it = item(), l = over(), dub = l <= K.DUBBEL, r = b.res; if (!it) return '';
    const os = it[1] === 'v' ? [['nee', 'Niet waar'], ['ja', 'Waar']] : it[5];
    return `<section class="bs"><div class="bs-top"><p class="bs-k">klappen<b id="bk">${b.n}</b></p><div class="bs-bar"><i id="bb"></i></div><p class="bs-tijd" id="bt">${mmss(l)}</p></div>${dub ? '<p class="dub">DUBBEL!</p>' : ''}
      <div class="kaart" id="kaart"><h1 class="q" tabindex="-1">${esc(it[2])}</h1>${L.optHtml(os, 'bos', { dis: !!r, k: v => (r ? (v === it[3] ? 'goed' : v === r.v ? 'fout' : '') : '') }).replace('class="opt"', `class="opt${it[1] === 'v' ? ' wn' : ''}"`)}${r && !r.ok ? L.fb(false, esc(it[4]), 'Verder', 'bosdoor') : ''}</div>
      <div class="rij eind">${b.joker && !r ? '<button type="button" class="btn" data-act="joker">Joker: sla over (1 keer)</button>' : ''}</div></section>`;
  }
  function envelop(x, y) { if (RM()) return; const e = document.createElement('div'); e.className = 'env'; document.body.appendChild(e); e.style.left = x - 27 + 'px'; e.style.top = y - 18 + 'px'; e.style.setProperty('--dx', (vlucht++ % 2 ? 1 : -1) * (40 + vlucht % 5 * 24) + 'px'); setTimeout(() => e.remove(), 650); }
  function bosseindHtml() {
    const s = S(), b = bs(), st = L.sterren(), pct = b.tot ? b.goed / b.tot * 100 : 0, R = K.RANG.find(([m]) => pct >= m);
    return `<section class="bs"><div class="tier"><div class="medal ${R[1]}" aria-hidden="true">${b.n + st}</div><h1 tabindex="-1">${R[1]}: ${R[2]}</h1><p class="bsx">${b.goed} van ${b.tot} goed. <b>${b.n} klappen + ${st} sterren = ${b.n + st}</b></p><div class="coach"><p><b>Tel per rij jullie getallen op.</b> Eén leerling roept het totaal. Dan krijgt de berg de klap.</p></div><button type="button" class="btn geel" data-act="naarterug">Naar de terugblik</button></div></section>`;
  }

  // ----- de terugblik: Yusuf, nieuwe maand -----
  function terugHtml() {
    const s = S(), t = s.terug, q = K.TERUG[t.i], a = t.a[q.id], g = s.gok[q.thema], wasZeker = g && g.z && g.a !== K.GOK[q.thema - 1].right;
    const tx = a == null ? '' : a === q.right ? `${wasZeker ? `<b>In ronde ${q.thema} was je zeker, maar het klopte niet. Nu wel!</b> ` : '<b>Goed.</b> '}${esc(q.ja)}` : `${wasZeker ? `<b>Deze bleef hangen, net als in ronde ${q.thema}.</b> ` : ''}${esc(q.ja)}`;
    return `<section class="vak smal"><p class="kick">Terugblik · vraag ${t.i + 1} van ${K.TERUG.length}</p><div class="kaart"><h1 tabindex="-1">${esc(q.q)}</h1>${L.optHtml(q.a.map((x, i) => [String(i), x]), 'tb', { dis: a != null, k: v => (a == null ? '' : Number(v) === q.right ? 'goed' : Number(v) === a ? 'fout' : '') })}${a == null ? '' : L.fb(a === q.right, tx, t.i < K.TERUG.length - 1 ? 'Volgende' : 'Naar het einde', 'tbdoor')}</div></section>`;
  }
  function eindHtml() {
    const s = S(), k = Object.assign({ 1: 'a', 2: 'a', 3: 'b' }, s.k), w = s.wat || k, m = window.KG.maand(w), zelf = JSON.stringify(w) === JSON.stringify(k);
    const veld = (n, t, o) => `<fieldset><legend>${esc(t)}</legend>${o.map(([v, x]) => `<label><input type="radio" name="w${n}" value="${v}"${w[n] === v ? ' checked' : ''}><span>${esc(x)}${k[n] === v ? ' <b>(jullie)</b>' : ''}</span></label>`).join('')}</fieldset>`;
    return `<section class="vak"><p class="kick">${zelf ? 'Zo liep jullie maand' : 'Wat als?'}</p><div class="kaart"><div class="uitk"><div>${window.KG.lijn(m)}</div><div class="vak"><h1 tabindex="-1">Op 1 mei: ${eur(m.saldo)}</h1><p class="verhaal">Stress: ${m.stress} van 5.${m.open ? ` Nog te betalen aan het ziekenhuis: ${eur(m.open)}.` : ''}</p><p>Verander een keuze. Wat gebeurt er met het geld?</p></div></div>
      <div class="watals">${veld(1, 'DigiD aanvragen', [['a', '15 februari'], ['c', '20 februari'], ['b', '1 maart']])}${veld(2, '21 maart', [['a', 'Geld apart'], ['b', 'Jas kopen'], ['c', 'Thuis bespreken']])}${veld(3, 'Rekening € 280', [['a', 'In één keer'], ['b', 'In 4 delen'], ['c', 'Laten liggen']])}</div></div>
      <div class="thuis"><p>Vraag vanavond:</p><b>${esc(K.THUIS.vraag)}</b><p>Schrijf hem op je kaart. ${s.doe.some(Boolean) ? 'Jullie deden al een stap in de les.' : 'Nog geen stap gedaan? Kies vanavond een moment.'}</p></div></section>`;
  }

  L.extra({
    SCH: { doe: doeHtml, deur: deurHtml, klaarboss: klaarHtml, boss: bossHtml, bosseind: bosseindHtml, terug: terugHtml, eind: eindHtml },
    ACT: {
      gedaan: v => { S().doe[v]++; SFX.fanfare(); L.render(false); }, naardeur: () => L.naar('deur'),
      proefok: () => { const s = S(); s.pm = $('pmaand').value; s.pb = $('pbed').value; if (s.pm === 'april' && s.pb === '€ 140') { s.pfout = 0; s.doe[2]++; SFX.fanfare(); } else { s.pfout = 1; SFX.fout(); } L.render(false); },
      dq: v => { const [i, d] = v.split(',').map(Number), D = S().deur; D.v[i] = Math.max(0, Math.min(K.DEUR[i].max, D.v[i] + d)); SFX.tik(); L.render(false); const b = document.querySelector(`[data-act="dq"][data-v="${v}"]`); if (b) b.focus(); },
      dopen: () => { const D = S().deur; D.goed = K.DEUR.map((q, i) => (String(D.v[i]) === q.goed ? 1 : 0)); if (D.goed.every(Boolean)) SFX.open(); else { D.fout++; SFX.fout(); if (D.fout > 1) D.v = K.DEUR.map((q, i) => (D.goed[i] ? D.v[i] : Number(q.goed))); } L.render(); },
      naarbaas: () => L.naar('klaarboss'), slaan: start,
      bos: (v, el) => { const b = bs(), it = item(); if (!it || b.res) return; const ok = v === it[3], dub = over() <= K.DUBBEL; b.tot++; b.res = { v, ok };
        if (ok) { b.goed++; b.n += dub ? 2 : 1; const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }; envelop(r.left + r.width / 2, r.top); if (dub) setTimeout(() => envelop(r.left + r.width / 3, r.top), 90); (dub ? SFX.kassa : SFX.goed)(); L.render(false); $('bk').classList.add('bump'); setTimeout(() => volgende(false), 480); }
        else { SFX.fout(); L.render(); } },
      bosdoor: () => volgende(true), joker: () => { const b = bs(); b.joker = 0; b.q.push(b.q.shift()); SFX.woesj(); L.render(false); },
      naarterug: () => L.naar('terug'), tb: v => { const s = S(), q = K.TERUG[s.terug.i]; if (s.terug.a[q.id] != null) return; s.terug.a[q.id] = Number(v); (Number(v) === q.right ? SFX.goed : SFX.fout)(); L.render(); }, tbdoor: () => { const s = S(); if (s.terug.i < K.TERUG.length - 1) { s.terug.i++; L.naar('terug'); } else L.naar('eind'); }
    }
  });
  // Een fout item komt na 4 andere terug; is de stapel op, dan begint hij opnieuw.
  function volgende(fout) { const b = bs(); if (S().scr !== 'boss' || !b.res) return; const id = b.q.shift(); if (fout) b.q.splice(Math.min(4, b.q.length), 0, id); if (!b.q.length) b.q = L.shuffle(K.BOSS.map(x => x[0]), Date.now() % 991); b.res = null; L.render('top'); }
  let kort = 0;
  setInterval(() => { const s = S(); if (s.scr !== 'boss' || !s.boss) return; const l = over(), t = $('bt'), i = $('bb'); if (t) t.textContent = mmss(l); if (i) i.style.width = Math.max(0, l / K.BOSSEC * 100) + '%'; const dub = l <= K.DUBBEL; if (dub !== document.body.classList.contains('dubbel')) { document.body.classList.toggle('dubbel', dub); if (dub && !bs().dub) { bs().dub = 1; SFX.open(); if (!bs().res) L.render(false); } }
    const sec = Math.ceil(l); if (sec <= 5 && sec > 0 && sec !== kort) { kort = sec; SFX.laatste(); } if (l <= 0) { document.body.classList.remove('dubbel'); SFX.gong(); L.naar('bosseind'); } }, 200);
  document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.vink) { S().vink[t.dataset.vink] = t.checked ? 1 : 0; t.closest('li').classList.toggle('is', t.checked); if (t.checked) SFX.tik(); L.save(); } if (/^w[123]$/.test(t.name || '')) { const s = S(); s.wat = Object.assign({ 1: 'a', 2: 'a', 3: 'b' }, s.k, s.wat || {}, { [t.name[1]]: t.value }); L.render(false); const r = document.querySelector(`input[name="${t.name}"]:checked`); if (r) r.focus(); } });
  P.wire(document);
  L.render('top');
})();
