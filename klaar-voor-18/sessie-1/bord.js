// Klasbord van "Klaar voor 18", sessie 1 (concept). Speelt de les van 45 minuten: intro, drie keer gok, kijk en missie, Doe het nu, de deur, de
// eindbaas met de klassenmeter, de terugblik en de vraag voor thuis. Verstuurt niets; geen verbinding met de laptops. De startcode zegt de laptop
// hoe ver de missie is (KG.code). Muziek en effecten: WebAudio. Opzet van de fasen: route-18-cycli/bord.js (structuurproef S4).
'use strict';
(() => {
  const K = window.KV18, { esc, mmss, SFX, G, SLOT } = window.KG, $ = id => document.getElementById(id), KEY = 'kv18-s1-bord', stage = $('stage');
  const PH = ['setup'].concat(K.PLAN.map(p => p[0])), P = k => K.PLAN.find(p => p[0] === k) || [k, 0, 'Klaarzetten', ''], start = k => P(k)[1], duur = k => { const i = PH.indexOf(k); return i < 1 ? 0 : (i + 1 < PH.length ? start(PH[i + 1]) : K.EIND) - start(k); }, nr = k => Number((/\d$/.exec(k) || [0])[0]);
  const NIEUW = { fase: 'setup', t0: 0, at: 0, sub: 0, subAt: 0, pauze: 0, snd: true, zelf: false, tw: 14, lln: 28, doe: 0, hits: [], plus: 0, rev: 0, lk: 0 };
  let S = Object.assign({}, NIEUW); try { const x = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (x && x.v === K.VERSIE && PH.includes(x.s.fase)) S = Object.assign(S, x.s); } catch (e) { /* nieuw */ }
  G.aan = S.snd;
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ v: K.VERSIE, s: S })); } catch (e) { /* geheugen */ } };
  const nu = () => S.pauze || Date.now(), les = () => (S.t0 ? Math.max(0, (nu() - S.t0) / 1000) : 0), inF = () => Math.max(0, (nu() - S.at) / 1000), inS = () => Math.max(0, (nu() - S.subAt) / 1000), say = x => { $('say').textContent = ''; setTimeout(() => { $('say').textContent = x; }, 50); };
  const INTRO = [
    { s: 7, h: () => `<section class="sc sc-bedrag y"><p class="sc-kick">Escape 18</p><p class="sc-n">€ 1.260</p><p class="sc-x">Zoveel zorgtoeslag kan Noa in 2027 krijgen.</p></section>` },
    { s: 8, h: () => `<section class="sc sc-bedrag"><p class="sc-kick">Doet Noa niets? Dan krijgt Noa</p><p class="sc-n">€ 0</p><p class="sc-x">Het gaat niet vanzelf.</p></section>` },
    { s: 12, h: () => `<div class="duo"><div class="noag">${window.KG.noa(1)}</div><div class="t"><p class="kick">Dit is Noa</p><h1>17 jaar. Nog 25 dagen.</h1><p class="x">Vakkenvuller. Twijfelt over een opleiding. Op 12 maart wordt Noa 18.</p></div></div>` },
    { s: 11, h: () => `<div class="t"><h1>Jullie sturen de maand.</h1><p class="x">Elke keuze verandert twee dingen:</p><div class="meters"><div>Geld<b>€ 120</b></div><div>Stress<b>${window.KG.stressHtml(3)}</b></div></div></div>` },
    { s: 12, h: () => `<div class="t"><h1>Drie rondes. Elke ronde:</h1><ol class="tegels"><li><span>1</span><b>Gok</b><small>zeker of niet?</small></li><li><span>2</span><b>Kijk</b><small>één minuut, op het bord</small></li><li><span>3</span><b>Doe</b><small>de missie op je laptop</small></li></ol></div>` },
    { s: 12, h: () => `<div class="t"><p class="kick">Na deze les</p><ul class="doel">${K.DOELEN.map(d => `<li>${esc(d)}</li>`).join('')}<li>En je hebt vandaag al één stap echt gedaan.</li></ul></div>` },
    { s: 8, h: () => `<section class="sc sc-bedrag y"><p class="sc-kick">Aan het eind: hele klas tegen</p><p class="sc-n pb">De Papierberg</p></section>` }
  ];
  const BLOK = [['Start', 'intro', 'gok1'], ['Ronde 1', 'gok1', 'gok2'], ['Ronde 2', 'gok2', 'gok3'], ['Ronde 3', 'gok3', 'doe'], ['Doe het nu', 'doe', 'deur'], ['Eindbaas', 'deur', 'terug'], ['Terugblik', 'terug', 'einde']];

  // ----- de Papierberg: 66 enveloppen; wat de klas wegslaat, verdwijnt van boven -----
  const MAX = () => Math.max(20, Math.round(S.tw * K.BERG)), weg = () => S.hits.reduce((a, b) => a + b, 0);
  function berg(af) {
    const n = 66, weggeslagen = Math.min(n, Math.round(af * n)); let i = 0, g = ''; for (let r = 11; r >= 1; r--) for (let c = 0; c < r; c++) { const x = 300 + (c - (r - 1) / 2) * 48 + ((i * 37) % 13 - 6), y = 256 - (11 - r) * 21, h = (i * 53) % 25 - 12, kl = ['#fff', '#e9f0ee', '#f7e3b4', '#dfe8e6'][(i * 7) % 4]; g += `<g data-i="${i}" class="${n - 1 - i < weggeslagen ? 'weg' : ''}"><g transform="translate(${x.toFixed(1)} ${y}) rotate(${h})"><rect x="-28" y="-18" width="56" height="36" rx="4" fill="${kl}" stroke="#0e252d" stroke-width="2"/><path d="M-28-17L0 5 28-17" fill="none" stroke="#8fa3a8" stroke-width="3"/>${i % 9 === 0 ? '<rect x="12" y="4" width="11" height="9" fill="#e0525c"/>' : ''}</g></g>`; i++; }
    return `<svg class="berg" viewBox="0 0 600 285" role="img" aria-label="Papierberg, ${Math.round((1 - Math.min(1, af)) * 100)} procent over"><ellipse cx="300" cy="272" rx="290" ry="12" fill="#0006"/>${g}</svg>`;
  }

  // ----- fasen -----
  const kop = (k, h, x) => `<p class="kick">${k}</p><h1>${h}</h1>${x ? `<p class="x">${x}</p>` : ''}`;
  const tijdP = () => `<p class="tijd" id="ft">${mmss(duur(S.fase) - inF())}</p>`;
  function html() {
    const f = S.fase, n = nr(f);
    if (f === 'setup') return `<div class="t setup"><p class="kick">Klaarzetten</p><h1>De maand dat Noa 18 wordt</h1><ol><li><button type="button" class="knop y" data-b="test">Test het geluid</button> Hoort u het achter in de klas?</li><li>Hoeveel tweetallen? <input id="tw" inputmode="numeric" maxlength="2" value="${S.tw}" aria-label="Aantal tweetallen"> Hoeveel leerlingen? <input id="lln" inputmode="numeric" maxlength="2" value="${S.lln}" aria-label="Aantal leerlingen"></li><li>Uitleg op het bord: <button type="button" class="knop${S.zelf ? '' : ' y'}" data-b="auto" aria-pressed="${!S.zelf}">loopt vanzelf</button> <button type="button" class="knop${S.zelf ? ' y' : ''}" data-b="zelf" aria-pressed="${S.zelf}">ik klik zelf</button></li><li>Laptops en telefoons van leerlingen: opgeladen en dicht.</li></ol><button type="button" class="knop y gr" data-b="start">Start de les</button></div>`;
    if (f === 'intro') return INTRO[Math.min(S.sub, INTRO.length - 1)].h();
    if (f === 'laptops') return `<div class="t">${kop('Pak de laptop', 'Met z’n tweeën op één scherm')}<p class="adres">${esc(K.URL)}</p><div class="rolb"><div><b>Links</b>bestuurder: klikt</div><div><b>Rechts</b>checker: leest voor en beslist mee</div></div><p class="x">Tik op We zijn klaar. Dan komt de eerste gok.</p>${tijdP()}</div>`;
    if (f.startsWith('gok')) { const g = K.GOK[n - 1]; return `<div class="t">${kop(`Ronde ${n} · gok op je laptop`, esc(g.q)).replace('<h1>', '<h1 class="kl">')}<ol class="opts">${g.a.map((x, i) => `<li><span>${i + 1}</span>${esc(x)}</li>`).join('')}</ol><p class="x">${n > 1 ? '<b>Wissel van rol.</b> ' : ''}Overleg. Kies. Zeker of gok?</p>${tijdP()}</div>`; }
    if (f.startsWith('brief')) { const sc = K.BRIEF[n - 1].scenes; return `<div class="t">${window.KG.scene(sc[Math.min(S.sub, sc.length - 1)])}<div class="puls" aria-hidden="true">${sc.map((_, i) => `<i class="${i === S.sub ? 'nu' : i < S.sub ? 'af' : ''}"></i>`).join('')}</div></div>`; }
    if (f.startsWith('mis')) { const m = K.MISSIES[n - 1]; return `<div class="t" id="mv"><h1 class="kick">Missie ${n} · ${esc(m.titel)}</h1><div class="mis"><p class="mt" id="mt">${mmss(over())}</p><p class="code">startcode<b id="mc">${code()}</b>typ hem op je laptop</p></div><ol class="tegels kl">${m.kort.map((x, i) => `<li><span>${i + 1}</span><b>${esc(x)}</b></li>`).join('')}<li><span>★</span><b>Turbo</b></li></ol><p class="x">Checker leest voor. Bestuurder klikt pas na overleg.</p></div>`; }
    if (f.startsWith('kies')) { const k = K.MISSIES[n - 1].stappen.find(x => x.vorm === 'keus'), basis = { 1: 'a', 2: 'a' }, ld = n === 1 ? '20 maart' : n === 2 ? '1 april' : '1 mei'; return `<div class="t"><p class="kick">Handen omhoog</p><h1 class="kl">Wat koos jullie Noa?</h1><ol class="opts">${k.opties.map(([v, t], i) => { const kz = {}; for (let j = 1; j < n; j++) kz[j] = basis[j]; kz[n] = v; const m = window.KG.maand(kz); return `<li><span>${i + 1}</span>${esc(t)}<em>${ld}: ${window.KG.eur(m.saldo)}</em>${window.KG.stressHtml(m.stress)}</li>`; }).join('')}</ol><p class="x">Eén tweetal per keuze: waarom?</p>${tijdP()}</div>`; }
    if (f === 'doe') return `<div class="t vol">${kop('Telefoons op tafel', 'Doe het nu')}<ol class="tegels"><li><span>1</span><b>DigiD aanvragen</b><small>typ zelf digid.nl</small></li><li><span>2</span><b>Plan met tijd en plek</b><small>in je eigen agenda</small></li><li><span>3</span><b>Reken het na</b><small>typ zelf toeslagen.nl</small></li></ol><p class="x">Kies ieder één route. Alle drie tellen even zwaar. Klaar? Hand op.</p><div class="teller"><button type="button" data-b="min" aria-label="een minder">−</button><b id="dn">${S.doe}</b><button type="button" class="y" data-b="erbij" aria-label="een erbij">+</button><div class="balk g"><i id="db"></i><b>${S.doe} van ${S.lln} hebben nu iets gedaan</b></div></div>${tijdP()}</div>`;
    if (f === 'deur') return S.sub ? `<div class="t"><p class="kick">Vinger op de knop</p><p class="aft" id="aft">${['', '3', '2', '1', 'NU!'][S.sub]}</p></div>` : `<div class="duok"><div>${berg(0)}</div><div class="t"><p class="kick">Kraak de code</p><h1 class="kl">Drie cijfers uit de drie missies</h1><p class="x">Open de deur op je laptop. Wacht dan op NU!</p>${tijdP()}</div></div>`;
    if (f === 'boss') { const d = over() <= K.DUBBEL; return `<div class="t">${d ? '<p class="dubb">DUBBEL!</p>' : '<p class="kick">Hele klas tegen de Papierberg</p>'}<div class="mis"><p class="mt" id="mt">${mmss(over())}</p><div>${berg(0)}</div></div><p class="x">${d ? 'Elk goed antwoord is nu twee klappen.' : 'Rustig lezen. Elk goed antwoord is een klap.'}</p></div>`; }
    if (f === 'klappen') { const a = weg() / MAX(), klaar = a >= 1; return `<div class="t vol"><p class="kick">Tel per rij jullie getallen op</p><h1 class="kl">${klaar ? 'De Papierberg is weg!' : S.lk ? `Nog ${MAX() - weg()} over. De laatste klap doen we samen!` : weg() ? `Nog ${MAX() - weg()} over. Volgende rij!` : 'Rij 1: roep jullie getal!'}</h1>${klaar ? `<div class="blij">${window.KG.noa(0)}</div>` : berg(a)}<div class="balk${klaar ? ' g' : ''}"><i id="bb"></i><b>${Math.min(weg(), MAX())} van de ${MAX()} klappen</b></div>${S.lk ? `<p class="x">${S.lk < 2 ? `Samen, hardop, na 3, 2, 1: <b>${esc(K.LAATSTE.q)}</b>` : `<b>${esc(K.LAATSTE.a)}</b>`}</p>` : ''}${klaar || S.lk ? '' : `<form class="rijf" id="rf"><label for="rin">Rij ${S.hits.length + 1}</label><input id="rin" inputmode="numeric" maxlength="3" autocomplete="off"><button type="submit" class="knop y gr">Sla!</button>${S.hits.length > 1 ? '<button type="button" class="knop gr" data-b="lk">Alle rijen geweest</button>' : ''}</form>`}</div>`; }
    if (f === 'terug') { const q = K.TERUG[Math.min(S.sub, 2)]; return `<div class="t">${kop(`Terugblik · ${Math.min(S.sub, 2) + 1} van 3`, esc(q.q)).replace('<h1>', '<h1 class="kl">')}<ol class="opts">${q.a.map((x, i) => `<li class="${S.rev ? (i === q.right ? 'ok' : 'weg') : ''}"><span>${i + 1}</span>${esc(x)}</li>`).join('')}</ol><p class="x">${S.rev ? esc(q.ja) : 'Kies eerst op je laptop. Daarna samen: 1, 2 of 3 vingers omhoog.'}</p></div>`; }
    if (f === 'thuis') return `<div class="t"><p class="kick">Schrijf op je kaart. Vraag het vanavond.</p><h1>${esc(K.THUIS.vraag)}</h1><ol class="tegels">${K.THUIS.stappen.map((x, i) => `<li><span>${i + 1}</span><small>${esc(x)}</small></li>`).join('')}</ol><p class="x">Over een week of twee vraag ik hoe het ging. Nog niet gedaan? Dan doen we het dan.</p></div>`;
    return `<div class="t"><p class="kick">Einde van sessie 1</p><h1>${S.doe ? `${S.doe} van ${S.lln} deden vandaag al een echte stap.` : 'Goed gedaan!'}</h1><p class="x">${weg() >= MAX() ? 'De Papierberg is weg. ' : ''}Volgende keer: Noa krijgt een loonstrook die niet klopt.</p></div>`;
  }
  const over = () => (S.fase === 'boss' ? K.BOSSEC : K.MISSEC[nr(S.fase) - 1]) - inF(), code = () => window.KG.code(nr(S.fase), Math.floor(inF() / SLOT));
  const HINT = { setup: 'Zet de laptops klaar en test het geluid. Spatie of Start de les.', intro: 'Loopt vanzelf.', laptops: 'Spatie: verder als de meeste tweetallen klaar zijn.', kies: 'Handen tellen, een tweetal per keuze laat je uitleggen. Er is geen goed of fout.', gok: 'Gaat vanzelf naar de uitleg. Spatie: nu.', brief: 'Loopt vanzelf. Lees gerust hardop mee. Spatie: volgend beeld.', mis: 'Is bijna iedereen klaar? Druk op ▶. Anders gaat het bord om 0:00 vanzelf verder.', doe: 'Loop rond. Tel elke hand met + . Kijk niet mee op telefoons.', deur: 'Spatie: aftellen. Bij NU! drukt iedereen op START.', boss: 'De laatste 45 seconden tellen dubbel. Gaat vanzelf verder.', klappen: 'Typ het getal van een rij en druk op Enter. Na de laatste klap samen: spatie.', terug: 'Spatie: het antwoord, dan de volgende vraag.', thuis: 'Deel de kaarten uit, of laat de vraag overschrijven.', einde: 'Klaar.' };
  function render() {
    stage.innerHTML = html(); document.body.classList.toggle('dubbel', S.fase === 'boss' && over() <= K.DUBBEL);
    $('hint').textContent = HINT[S.fase.replace(/\d$/, '')] || ''; $('pauze').textContent = S.pauze ? 'Verder' : 'Pauze'; $('pauze').setAttribute('aria-pressed', String(!!S.pauze)); $('snd').textContent = S.snd ? 'Geluid aan' : 'Geluid uit'; $('snd').setAttribute('aria-pressed', String(S.snd)); $('plus').hidden = !/^(mis|doe|laptops)/.test(S.fase);
    if ($('bb')) $('bb').style.width = (weg() >= MAX() ? 100 : 100 - weg() / MAX() * 100) + '%'; if ($('db')) $('db').style.width = Math.min(100, S.doe / S.lln * 100) + '%'; if ($('rin')) $('rin').focus();
    stage.querySelectorAll('.berg g[data-i]').forEach(g => g.style.setProperty('--bx', ((g.dataset.i * 71) % 260 - 130) + 'px')); balk(); save();
  }
  function balk() {
    const i = PH.indexOf(S.fase), pos = S.fase === 'setup' ? 0 : start(S.fase) + Math.min(inF(), duur(S.fase)); $('klok').textContent = mmss(les());
    const d = Math.round((les() - pos) / 60); $('schema').textContent = S.pauze ? 'gepauzeerd' : !S.t0 ? 'van 45:00' : d >= 1 ? `${d} min achter` : d <= -1 ? `${-d} min voor` : 'op schema';
    const L = $('lijn'); if (!L.children.length) L.innerHTML = BLOK.map(([n]) => `<li><i></i><span>${n}</span></li>`).join('');
    BLOK.forEach(([, a, b], j) => { const li = L.children[j], s0 = start(a), s1 = b === 'einde' ? K.EIND : start(b); li.style.flex = `${s1 - s0} 1 0`; li.firstChild.style.width = Math.max(0, Math.min(100, (pos - s0) / (s1 - s0) * 100)) + '%'; li.classList.toggle('nu', i > 0 && pos >= s0 && pos < s1); });
  }
  function go(f) {
    window.KG.stil(); if (S.pauze) pauze(); if (f !== 'setup' && !S.t0) S.t0 = Date.now(); if (f === 'intro') Object.assign(S, { t0: Date.now(), hits: [], doe: 0, lk: 0 }); S.fase = f; S.at = S.subAt = Date.now(); S.sub = 0; S.rev = 0; laatste = -1; render(); stage.focus({ preventScroll: true }); say(P(f)[2]);
    if (f.startsWith('mis')) SFX.klap(); else if (f === 'boss') window.KG.muziek(false); else if (f === 'intro') SFX.klap(); else if (f === 'einde') SFX.fanfare(); else if (f.startsWith('brief')) sceneGeluid(); else if (f !== 'setup') SFX.woesj();
  }
  const sceneGeluid = () => { const sc = K.BRIEF[nr(S.fase) - 1].scenes[S.sub]; ({ bedrag: SFX.ding, val: SFX.val, nep: SFX.tril, mee: SFX.goed, kalender: SFX.open }[sc.k] || SFX.woesj)(); };
  const stapF = d => { const i = PH.indexOf(S.fase) + d; if (i >= 0 && i < PH.length) go(PH[i]); };
  function verder() {
    const f = S.fase; if (f === 'setup') return go('intro');
    if (f === 'intro' || f.startsWith('brief')) { const n = f === 'intro' ? INTRO.length : K.BRIEF[nr(f) - 1].scenes.length; if (S.sub < n - 1) { S.sub++; S.subAt = nu(); render(); if (f === 'intro') (S.sub === 1 ? SFX.fout : S.sub === n - 1 ? SFX.klap : SFX.woesj)(); else sceneGeluid(); return; } return stapF(1); }
    if (f === 'deur') { if (!S.sub) tel(); return; }
    if (f === 'klappen' && S.lk === 1) { S.lk = 2; S.hits.push(MAX() - weg()); SFX.fanfare(); return render(); }
    if (f === 'terug') { if (!S.rev) { S.rev = 1; SFX.ding(); return render(); } if (S.sub < 2) { S.sub++; S.rev = 0; SFX.woesj(); return render(); } return stapF(1); }
    stapF(1);
  }
  function tel() { S.sub = 1; SFX.roffel(); render(); const iv = setInterval(() => { if (S.fase !== 'deur') return clearInterval(iv); S.sub++; if (S.sub > 4) { clearInterval(iv); return go('boss'); } render(); (S.sub === 4 ? SFX.klap : SFX.laatste)(); if (S.sub === 4) { clearInterval(iv); setTimeout(() => go('boss'), 700); } }, 1000); }
  function pauze() { if (S.pauze) { const d = Date.now() - S.pauze; S.at += d; S.subAt += d; S.pauze = 0; if (S.fase === 'boss') window.KG.muziek(over() <= K.DUBBEL); } else if (S.t0) { S.pauze = Date.now(); window.KG.stil(); } }
  let laatste = -1;
  function tik() {
    if (S.pauze || !S.t0) return; const f = S.fase; balk();
    if (f === 'intro' || (f.startsWith('brief') && !S.zelf)) { const sc = (f === 'intro' ? INTRO : K.BRIEF[nr(f) - 1].scenes)[S.sub]; if (sc && inS() >= sc.s) verder(); return; }
    if (f.startsWith('mis') || f === 'boss') {
      const l = over(), e = $('mt'), c = $('mc'), s = Math.ceil(l); if (e) { e.textContent = mmss(l); e.closest('.t').classList.toggle('laag', l <= 30); } if (c && c.textContent !== String(code())) c.textContent = code();
      if (f === 'boss' && l <= K.DUBBEL && !document.body.classList.contains('dubbel')) { SFX.open(); window.KG.muziek(true); render(); }
      if (s <= 10 && s > 0 && s !== laatste && f !== 'boss') (s <= 3 ? SFX.laatste : SFX.tik)(); laatste = s; if (l <= 0) { SFX.gong(); stapF(1); } return;
    }
    const t = $('ft'); if (t) { const l = duur(f) - inF(); t.textContent = mmss(l); t.classList.toggle('laag', l <= 15); if (l <= 0) { if (/^(gok|kies)/.test(f)) return stapF(1); if (laatste !== -9) { laatste = -9; SFX.gong(); } } }
  }
  setInterval(tik, 250);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return; const id = b.id, d = b.dataset.b;
    if (id === 'vorige') stapF(-1); else if (id === 'volgende') stapF(1); else if (id === 'plus') { S.at += Math.min(60000, nu() - S.at); render(); say('Een minuut erbij. Laptops: tik op de klok en typ de nieuwe code.'); $('hint').textContent = 'Een minuut erbij. Laptops: tik op je klok en typ de code opnieuw.'; } else if (id === 'pauze') { pauze(); render(); }
    else if (id === 'snd') { S.snd = !S.snd; G.aan = S.snd; if (!S.snd) window.KG.stil(); else SFX.ding(); render(); } else if (id === 'vol') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }
    else if (d === 'lk') { S.lk = 1; SFX.roffel(); render(); } else if (d === 'test') { SFX.fanfare(); } else if (d === 'start') verder(); else if (d === 'auto' || d === 'zelf') { S.zelf = d === 'zelf'; render(); } else if (d === 'erbij' || d === 'min') { S.doe = Math.max(0, Math.min(S.lln, S.doe + (d === 'min' ? -1 : 1))); (d === 'min' ? SFX.tik : S.doe === S.lln ? SFX.fanfare : SFX.kassa)(); render(); const n = stage.querySelector(`[data-b="${d}"]`); if (n) n.focus(); }
    if (document.activeElement && /^(vorige|volgende|plus|pauze|snd|vol)$/.test(document.activeElement.id)) document.activeElement.blur(); });
  document.addEventListener('input', e => { if (e.target.id === 'tw' || e.target.id === 'lln') { const n = Number(e.target.value); if (n > 0) { S[e.target.id] = n; if (e.target.id === 'tw') { S.lln = n * 2; $('lln').value = S.lln; } save(); } } });
  document.addEventListener('submit', e => { e.preventDefault(); const n = Math.round(Number($('rin').value)); if (!(n > 0)) return; S.hits.push(n); (weg() >= MAX() ? SFX.fanfare : SFX.klap)(); const a = weg() / MAX(); stage.querySelectorAll('.berg g[data-i]').forEach(g => { if (65 - g.dataset.i < Math.min(66, Math.round(a * 66))) g.classList.add('weg'); }); $('bb').style.width = Math.max(0, 100 - a * 100) + '%'; $('rin').value = ''; setTimeout(render, 620); });
  document.addEventListener('keydown', e => { if (e.target.matches && e.target.matches('input')) return; const k = e.key; if ((k === ' ' || k === 'Enter') && e.target.closest && e.target.closest('button,a')) return;
    if (k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); if (S.pauze) { pauze(); render(); } else verder(); } else if (k === 'ArrowRight') stapF(1); else if (k === 'ArrowLeft') stapF(-1); else if (/^p$/i.test(k)) { pauze(); render(); } else if (/^m$/i.test(k)) $('snd').click(); else if (/^f$/i.test(k)) $('vol').click(); });
  window.KVBORD = { S: () => S, go, verder, zet: x => { Object.assign(S, x); render(); }, MAX, weg };
  render(); if (S.fase === 'boss' && !S.pauze) window.KG.muziek(over() <= K.DUBBEL);
})();
