  // ===== Route 18 "Stuur Bram" begin (concept, 26 Dec 2026): only with the lesson field `bram` (route-18-bram.json, made by tools/bram/maak.py) =====
  // One intern per pair. The pair fills his drawers with notes (15 rules), he repeats them to callers, and the pair sees its own mistake when Bram says it. The
  // game (spel.js, regels.js, poppen.js, geluid.js) stands before this engine in the same script; here is only what ties it to the engine: the class code,
  // the start and end check, the events, saving, the teacher screen, the own step and the end screen are those of version 1.3b.
  // Events: the same types and shapes, no new field. answer { room, q: 'l-<drawer>', choice: 'b0'..'b2' or 'zoek' (the first note), first, tries, hint (looked up), sec,
  // right } when a topic closes, and answer { room, q: 'b-<caller>', choice: 'l-<drawer>' (the first drawer), ... } per caller; room { room, sec } per topic; lock { opened, sec }
  // when the pair types the code of the finale. Sure or doubt, the points and the number stay on the device.
  // Views: 'bram' (the game, before the end check) and 'win' (after it): run().br.na is 'fb', 'finale', 'jij', 'examen', 'klaar' or 'spel' (once more, nothing sent).
  const BR = CY && !!RAW.bram, BM = BR ? window.BRAM.laad(RAW.bram) : null;
  const BRS = {
    klasNote: '', tBoardH: 'Klasbord voor deze les (Stuur Bram)', tBoardText: 'Open het klasbord op de computer van het digibord. Het bord speelt de opening, het moment met oom Ton, de finale en het slot. Het bord en de laptops zijn los van elkaar: er gaat niets heen en weer.',
    tBoardScript: 'Reserve op papier (pdf)', tBoardNote: 'Geen bord? De les werkt ook zonder: lees de A4. Het woord voor deel 2 staat hieronder.', eyebrow: 'Escape 18',
    tClockText: ['U hoeft hier geen klok te starten. Het klasbord houdt de tijd bij, van 0:00 tot 45:00.', 'De laptops stoppen vanzelf aan het eind van deel 1 en deel 2.', 'Loopt de klas achter? Onderaan het klasbord staat hoeveel, en wat u kunt inkorten.'],
    qsPlan: ['plan', 'Lees de A4 Stuur Bram', 'Eén A4: wat u per minuut doet en zegt. Ongeveer 3 minuten.'],
    qsBoard: ['board', 'Maak de klascode en open het klasbord', 'Kies Ja of Nee bij de vraag over delen en tik op Maak de klascode. Open dan het klasbord: het toont de klascode en het woord voor deel 2.'],
    qsPrint: ['print', 'Print de strookjes', 'Mijn volgende stap, 4 per A4: één per leerling. Leg ze vooraf bij de laptops.'],
    probs: { join: ['Laat ze de QR-code op het bord scannen, of de link precies overtypen.', 'Wordt de klascode geweigerd? Vergelijk hem teken voor teken met het bord.', 'Werkt een laptop niet? Laat dat tweetal meedoen met een ander tweetal, of geef het blad Het hoofd van Bram (reserve op papier).'],
      timer: ['De klok staat op het klasbord. Herladen kan: het bord onthoudt waar u was.', 'Is het bord helemaal weg? Noem het woord voor deel 2 (bovenaan dit scherm). De laptops spelen de finale dan zelf: Geen bord? Speel de finale hier.'],
      typo: ['De laptop merkt een typefout meestal zelf en vraagt dan: kijk nog een keer op het bord.', 'Met een verkeerde klascode speelt het tweetal gewoon mee. Alleen tellen de antwoorden dan niet mee in de klasresultaten.', 'De klascode heeft geen letter O en geen cijfer 0. Typ hem in hoofdletters zonder spaties.'] }
  };
  if (BR) { const P0 = CYS.probs; Object.assign(CYS, BRS); CYS.probs = Object.assign({}, P0, BRS.probs); document.documentElement.classList.add('br-les'); }
  const brKlas = () => { const k = String((S.run && S.run.klas) || S.klas || T.code || '').toUpperCase(); return LOG.validCode(k) ? k : ''; };
  // the callers as questions of their topic, so the class results of the teacher can name the hardest one
  const brRoom = R => !BR ? R : Object.assign({}, R, { questions: R.questions.concat(RAW.bram.bellers.filter(b => BM.zaakVan[b.l] === R.id).map(b => ({ id: 'b-' + b.id, type: 'single', short: `${b.naam}: ${b.v}`, correct: 'l-' + b.l, options: Object.keys(BM.laatjes).map(l => ['l-' + l, 'laatje ' + BM.laatjes[l].naam]).concat([['toets', 'laatje ' + BM.oefen.naam]]) }))) });

  // ----- start screen: few words; the form, the class code and the consent line are those of the engine -----
  function brViewStart() {
    const consent = `<p class="consent">${t('consentChoice')}${logActive() ? ' ' + t('consent') : ''} <a href="${privacyHref()}">${t('privacyMore')}</a></p>`;
    const klas = S.klas && S.klasTyped == null ? `<p class="br-klas">${t('klasIs')} <b class="t-url">${esc(S.klas)}</b> <button type="button" class="br-link" data-br="andere-klas">Andere klas?</button></p>`
      : `<label class="field" for="klas">${t('klasLabel')} <small>${t('klasHelp')}</small><input id="klas" name="klas" class="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(S.klasTyped || '')}" ${S.klasErr ? 'aria-invalid="true" aria-describedby="klaserr"' : ''}></label>${S.klasErr ? `<p class="err" id="klaserr" role="alert">${t('klasErr')}</p>` : ''}${S.klasAsk && !S.klasErr ? `<p class="err cy-twice" id="klastwice" role="alert" tabindex="-1">${esc(CYS.klasTwice(S.klasAsk))}</p>` : ''}`;
    const resume = S.resume ? `<section class="br-hervat" id="resume" aria-labelledby="resumeh"><h2 id="resumeh" tabindex="-1">${t('resumeH')}</h2><p>${esc(t('resumeText', resumeWhere(S.resume)))}</p><div class="br-knoppen"><button class="br-knop" data-act="resume" id="resumego">${t('resumeGo')}</button><button class="br-knop wit" data-act="resume-no" id="resumeno">${t('resumeNo')}</button></div></section>` : '';
    return `<div class="br br-start"><div class="br-startb" aria-hidden="true">${BM.bramSvg({ mood: 'trots', arm: 'mok' })}</div><div class="br-startt"><p class="br-klein"><a href="../">Escape 18</a> · Route 18${teacherRoute() ? ` · <button type="button" class="br-link" data-act="teacher">${t('forTeacher')}</button>` : ''}</p><h1 tabindex="-1">${esc(L.title)}</h1><p class="br-lead">${esc(L.lead)}</p>${resume}
      <form class="br-kaart" data-form="start" novalidate>${klas}<button class="br-knop" type="submit" data-lees="gewoon" id="brstart">Start</button>${consent}</form></div></div>`;
  }

  // ----- the game -----
  let brNu = null;
  const brStop = () => { if (brNu) { brNu.stop(); brNu = null; } };
  const brZet = () => { const k = brKlas(); return BM.setVan(k); };
  function brNaStart() { const r = run(); r.t0 = now(); r.roomT0 = now(); const z = new Uint32Array(1); crypto.getRandomValues(z); r.br = BM.nieuw(z[0], brZet()); r.br.t1 = now(); S.view = 'bram'; render(); }
  const brView = () => '<div id="brhost"></div>';
  const brApi = vrij => ({ bewaar: () => vrij ? endSave() : saveRun(), log: (type, data) => { if (!vrij) plog(type, data); }, lees: cyStem.has() ? x => cyStem.say(x) : null,
    zaakKlaar: id => { if (vrij) return; const r = run(), i = L.rooms.findIndex(R => R.id === id); r.digits[i] = L.rooms[i].digit; r.ri = i; LOG.flush(); },
    eindcheck: () => { const r = run(); brNu = null; if (vrij) { r.br.na = 'klaar'; render('#brh'); return; } S.view = 'check'; S.phase = 'end'; r.chkDraft = {}; render(); } });
  function brPost(v) { // after every render
    const r = S.run, na = v === 'win' && r && r.br && !r.solo ? brNaFase(r) : ''; brStop(); cyStem.stop();
    document.documentElement.classList.toggle('br-vol', v === 'bram' || v === 'start' || (!!na && na !== 'fb'));
    if (v === 'bram') brNu = BM.speel(document.getElementById('brhost'), r.br, brApi(false));
    if (na === 'lastig') brNu = BM.speel(document.getElementById('brhost'), r.br, Object.assign(brApi(true), { alleenLastig: () => { brNu = null; r.br.na = 'finale'; render('#brh'); } }));
    if (na === 'spel') brNu = BM.speel(document.getElementById('brhost'), r.br.weer, brApi(true));
    if (na && na !== 'fb' && na !== 'spel' && na !== 'lastig') { BM.dempKnop(document.getElementById('br-demp')); const li = app.querySelectorAll('#br-weg li'); li.forEach((x, i) => { x.className = i === 4 ? 'nu' : 'klaar'; }); brRing(na === 'jij' && !r.br.op); brRol(r, na); } else brRing(false);
  }
  // the panel keeps its scroll position within one screen; a freshly opened day picker scrolls into view
  let brRolS = '', brRolY = 0; const brRol = (r, na) => { const P = app.querySelector('.br-paneel'); if (!P) return; const a = na === 'jij' ? doeA() : {}, sl = na + '|' + ((r.doe || {}).n || 0) + '|' + !!a.made + '|' + (na === 'jij' ? doeAsk(a) || '' : ''); if (sl === brRolS && brRolY) P.scrollTop = brRolY; else brRolY = 0; brRolS = sl; P.addEventListener('scroll', () => { brRolY = P.scrollTop; }, { passive: true });
    if (na === 'jij' && a.state && !a.made) { const k = P.querySelector('.br-examenlink') || P.querySelector('#cydpick'); if (k && P.scrollHeight > P.clientHeight + 4) { P.scrollTop = P.scrollHeight; brRolY = P.scrollTop; } } };
  let brRingT = 0; const brRing = aan => { clearInterval(brRingT); brRingT = 0; if (aan) { BM.geluid.bel(); brRingT = setInterval(() => BM.geluid.bel(), 2600); } };

  // ----- after the end check -----
  const brNaFase = r => { const b = r.br || (r.br = BM.nieuw(1, 'A')); if (!b.na) b.na = 'fb'; if (b.na === 'fb' && (r.fb.sent || !logActive())) b.na = 'finale'; return b.na; };
  const brKader = (mood, arm, zegt, inhoud, o) => `<div class="br br-na"><div class="br-nakop">${BM.kopHtml()}</div><div class="br-nab"><div class="br-ballon br-naballon" role="status">${esc(zegt)}</div><div class="br-nabram">${BM.bramSvg(Object.assign({ mood, arm }, o || {}))}</div></div><section class="br-paneel" aria-labelledby="brh">${inhoud}</section></div>`;
  function brNa(r) {
    const f = brNaFase(r), b = r.br;
    if (f === 'spel' || f === 'lastig') return '<div id="brhost"></div>';
    if (f === 'fb') { const box = document.createElement('div'); box.innerHTML = v13Step1(r); const x = box.querySelector('.v13-fb'); return `<header class="top">${brand()}</header><section class="esc-win v13-win v13-st1"><h1 class="esc-won v13-steph" tabindex="-1" id="v13endh">Klaar met de eindcheck. Hoe was het?</h1>${x ? x.outerHTML : ''}<div class="row v13-nav"><button type="button" class="btn ghost" data-br="skip-fb">Ga door zonder antwoord</button></div></section>`; }
    if (f === 'finale') return brFinale(r, b);
    if (f === 'jij') return brJij(r, b);
    if (f === 'examen') return brExamen(r, b);
    return brKlaar(r, b);
  }
  const brCijfer = i => L.rooms.find(R => R.id === BM.zaakVan[RAW.bram.finaleLaatjes[i]]).digit;
  function brFinale(r, b) {
    const n = b.eerst && Object.keys(b.eerst).length ? BM.nummer(b) : 0, th = b.thuis;
    if (th) {
      const F = RAW.bram.finale[b.set] || RAW.bram.finale.A, i = th.i, C = F[i], T0 = C && RAW.bram.ton[C.l];
      if (!C) return brKader('trots', 'mok', 'Vijf bellers. Vier cijfers. Dat is genoeg voor de kast.', `<h1 id="brh" tabindex="-1">De code van de kast</h1><p class="br-codebig">${lockCode()}</p>${brCodeForm(b)}`, { nr: n });
      const L3 = BM.laatjes[C.l], volg = BM.hussel([0, 1, 2], BM.rng(b.seed + i)), k = th.keus[i], letter = BM.letterVan(b, C.l), klaar = k != null;
      return brKader(klaar ? (k === 0 ? 'trots' : 'betrapt') : 'denkt', klaar ? (k === 0 ? 'mok' : 'schouders') : 'bel', klaar ? `Eerst zei ik: ${BM.bordje(C.l, letter, false)}. Nu: ${BM.bordje(C.l, letter, true)}.` : 'Eerst jullie. Dan ik.', `<h1 id="brh" tabindex="-1">Beller ${i + 1} van 5</h1><div class="br-beller"><div>${BM.bellerSvg(C.p, klaar && k === 0 ? 'blij' : klaar ? 'mis' : 'vraag')}</div><p><b>${esc(C.naam)}, ${esc(C.wie)}.</b> ${esc(C.v)}</p></div><p class="br-ton">Oom Ton zegt: "${esc(T0[0])}"</p>
        <div class="br-keuzes">${volg.map(x => `<button type="button" class="br-knop ${klaar ? (x === 0 ? 'ja' : x === k ? 'nee' : 'wit') : 'wit'}" data-br="thuis" data-v="${x}"${klaar ? ' disabled' : ''}>${esc(L3.kort[x])}</button>`).join('')}</div>${klaar ? `<p class="br-regel">${esc(k === 0 ? L3.regel : L3.b[k].w)}</p><div class="br-knoppen"><b class="br-cijfer">Cijfer: ${brCijfer(i)}</b><button type="button" class="br-knop" data-br="thuis-next" id="brnext">Verder</button></div>` : ''}`, { nr: n });
    }
    return brKader('rust', 'rust', 'Vijf bellers op het bord. Ik doe mee. Let op oom Ton.', `<h1 id="brh" tabindex="-1">Kijk naar het bord</h1><p>Zoek jullie Bram: nummer <b>${n || 'onbekend'}</b>. Op NU steek je 1, 2 of 3 vingers op.</p><p><button type="button" class="br-knop wit" data-br="lastig">Nog niet begonnen? Lastige bellers</button></p>${brCodeForm(b)}<details class="br-meer"><summary>Geen bord? Speel de finale hier</summary><p>Doe dit alleen als je docent het zegt.</p><button type="button" class="br-knop wit" data-br="thuis-start">Start de finale op deze laptop</button></details>`, { nr: n });
  }
  const brCodeForm = b => `<form class="br-code" data-brform="code" novalidate><label for="brcode">Na de finale: de code van het bord</label><input id="brcode" inputmode="numeric" autocomplete="off" maxlength="4"><button type="submit" class="br-knop">Open de kast</button>${b.codeErr ? `<p class="br-fout" role="alert" id="brcodeerr">${b.codeErr >= 3 ? `Dat is hem niet. De code is ${lockCode()}.` : 'Dat is niet de code. Kijk nog eens op het bord.'}</p>` : ''}</form>`;
  function brCode(v) { const r = run(), b = r.br, code = String(v || '').replace(/\D/g, ''); if (!code) return render('#brcode', true); r.lockTries++; const ok = code === lockCode(); plog('lock', { opened: ok, sec: elapsed() }); LOG.flush(); BM.geluid.wek();
    if (ok) { b.na = 'jij'; b.codeErr = 0; r.kastSec = elapsed(); BM.geluid.slot(); return render('#brh'); } b.codeErr = (b.codeErr || 0) + 1; BM.geluid.fout(); render('#brcode', true); }
  const BRJ = { route: 'Nu bel ik jou. Wat wil jij na je examen?', fix: 'Vast aantal plekken, of plek voor iedereen?', year: 'In welk jaar doe je examen? Voor mijn administratie.', date: 'En jouw laatste dag? Uit je hoofd. Ik kijk niet mee.' };
  function brJij(r, b) {
    if (!b.op) return brKader('zeker', 'bel', 'Neem op. Het is voor jou.', `<h1 id="brh" tabindex="-1">De kast is open. En de telefoon gaat.</h1><div class="br-midden"><button type="button" class="br-tel" data-br="op" id="brop">${BM.icoon.telefoon}<b>Neem op</b></button></div>`);
    const d = doeSt(), a = doeA(), q = doeAsk(a), made = a.made && !q, wie = d.n === 0 ? 'Leerling 1' : 'Leerling 2', off = navigator.onLine === false;
    const chips = [a.route ? (DOE.routes.find(x => x[0] === a.route) || [, ''])[1] : '', a.fix && doeStudy(a) ? DOES.fix[a.fix] : '', a.year ? DOES.year(a.year) : ''].filter(Boolean);
    const f = made ? doeInfo(a) : null, dag = made ? doeZelf(a) : '', late = made && dag && f && f.kind === 'own' && !f.past && dag > v13Iso(f.when.dt), next = d.n === 0 && !(d.a[1] || {}).made;
    const zegt = q ? BRJ[q] : made ? (late ? 'Die dag is na je laatste aanmelddag. Dat zou ik niet doen.' : `${dag ? doeIsoDay(dag).txt.replace(/ \d{4}$/, '').replace(/^./, c => c.toUpperCase()) + '. ' : ''}Genoteerd. Zet jij het ook in je agenda?`) : b.bk ? 'Binnenkort is geen dag. Zelfs ik weet dat.' : a.state ? 'Welke dag? Ik schrijf mee.' : 'Zoek nu één echte dag op. Ik wacht wel.';
    const inh = made ? `${doeCard(a, d.n + 1)}<div class="br-knoppen">${doeEvents(a).length ? `<button type="button" class="br-knop${a.cal ? ' wit' : ''}" data-doe="cal" id="cydcal">${esc(a.cal ? DOES.calAgain : DOES.calBtn)}</button>` : ''}${next ? `<button type="button" class="br-knop${a.cal ? '' : ' wit'}" data-doe="next" id="cydnext">Nu je maatje</button>` : ''}<button type="button" class="br-knop${next ? ' wit' : ''}" data-br="examen">Examen voor Bram</button><button type="button" class="br-link" data-doe="edit">${esc(DOES.edit)}</button></div><p class="br-kleintje">${a.cal ? '✓ ' + esc(DOES.calDone) : esc(DOES.calHelp)}</p>${doeQr(a)}`
      : `${chips.length && !q ? `<p class="br-chips">${chips.map(x => `<span>${esc(x)}</span>`).join('')}<button type="button" class="br-link" data-doe="again">${esc(DOES.again)}</button></p>` : ''}${off && !q ? '<p class="br-offline" role="status">Geen internet? Kies Ik doe het later, en de dag waarop je het opzoekt. Schrijf het adres op je strookje.</p>' : ''}${doeBody(a)}${a.state === 'dag' ? '<p class="br-binnen"><button type="button" class="br-link" data-br="binnenkort">Binnenkort</button></p>' : ''}`;
    return brKader(q ? 'zeker' : made ? 'trots' : b.bk ? 'betrapt' : 'denkt', q ? 'bel' : made ? 'mok' : 'map', zegt, `<p class="br-wieis" id="cydwho">${wie}. ${d.n === 0 ? 'Je maatje kijkt mee. Of doet het op de eigen telefoon.' : 'Wissel van plek.'}</p><h1 id="brh" tabindex="-1" class="${q ? 'sr' : ''}">${q ? 'Bram belt jou' : made ? 'Jouw stap' : 'Jouw echte stap'}</h1>${inh}${made ? '' : '<p class="br-examenlink"><button type="button" class="br-link" data-br="examen">Zegt het bord examen? Ga door</button></p>'}`);
  }
  // Bram's exam: the three dates and the loan from memory, after the end check. One blank at a time, no answer in between; then all four, and one more try.
  function brExamen(r, b) {
    const X = RAW.bram.examen, e = b.ex || (b.ex = { i: 0, a: {}, rond: 1 }), rij = (z, i) => { const v = e.a[z.l], ok = v === z.a; return `<li class="${e.klaar ? (ok ? 'ja' : 'nee') : i === e.i ? 'nu' : ''}"><span>${esc(z.z)}</span> <b>${v ? esc(v) : '........'}</b>${e.klaar && !ok ? ` <em>${esc((BM.laatjes[z.l].b.find(y => y.t === v) || {}).w || `Het is: ${z.a}.`)}</em>` : ''}</li>`; };
    const goed = X.zinnen.filter(z => e.a[z.l] === z.a).length, z = X.zinnen[e.i];
    return brKader(e.klaar ? (goed === 4 ? 'blij' : 'betrapt') : 'denkt', e.klaar ? (goed === 4 ? 'mok' : 'schouders') : 'rust', e.klaar ? (goed === 4 ? 'Vier van de vier. Ik ben er stil van.' : `${['Nul', 'Eén', 'Twee', 'Drie'][goed]} van de vier. Ik dacht dat jullie het wisten.`) : 'Ik mag niet afkijken. Jullie ook niet.', `<h1 id="brh" tabindex="-1">${esc(X.kop)}</h1><ol class="br-ex">${X.zinnen.map(rij).join('')}</ol>${e.klaar ? `<div class="br-knoppen">${goed < 4 ? '<button type="button" class="br-knop wit" data-br="ex-weer">Nog een keer</button>' : ''}<button type="button" class="br-knop" data-br="klaar" id="brexk">Geef Bram zijn pas</button></div>`
      : `<div class="br-keuzes" role="group" aria-label="${esc(z.z)}">${(z.l === 'lening' ? X.geld : X.dagen).map(x => `<button type="button" class="br-knop wit" data-br="ex" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}`);
  }
  function brKlaar(r, b) {
    const box = document.createElement('div'); box.innerHTML = v13Step1(r); const f = box.querySelector('.v13-fb'); if (f) f.remove(); const h1 = box.querySelector('h1'); if (h1) h1.remove(); box.querySelectorAll('#v13klas,#stopnote').forEach(x => x.remove());
    return brKader('trots', 'mok', 'Hulp-decaan. Ik werk nu alleen. Jullie mogen gaan.', `<h1 id="brh" tabindex="-1">Bram werkt nu alleen</h1>${cyGroei(r)}<p>${b.gebeld ? `${b.tevreden} van de ${b.gebeld} bellers waren tevreden. Beoordeling: <b>${esc(BM.rang(b.punten))}</b>.` : ''}${b.reeksMax ? ` Langste reeks lastige bellers: ${b.reeksMax}.` : ''}</p><p><b>Nu op papier:</b> je strookje (voor jou) en het stembriefje (inleveren).</p>
      <div class="br-knoppen"><button type="button" class="br-knop" data-br="weer">Nog een keer, met een nieuwe stagiair</button><button type="button" class="br-knop wit" data-br="nieuw">Nieuwe klas</button></div><details class="br-meer"><summary>Dit neem je mee</summary><ul>${Object.values(BM.laatjes).map(x => `<li>${esc(x.regel)}</li>`).join('')}</ul></details><details class="br-meer"><summary>Start- en eindcheck per vraag</summary>${box.innerHTML}</details>`, { pas: 'HULP-DECAAN' });
  }
  document.addEventListener('click', e => { if (!BR || !e.target.closest) return; const x = e.target.closest('[data-br]'); if (!x || x.disabled) return; const k = x.dataset.br, v = x.dataset.v, r = S.run, b = r && r.br; BM.geluid.wek();
    if (k === 'andere-klas' || k === 'nieuw') { clearRun(); endClear(); brStop(); S.run = null; S.klas = ''; S.klasTyped = ''; S.klasAsk = ''; S.view = 'start'; try { const u = new URL(location.href); u.searchParams.delete('klas'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (er) { /* no history */ } return render('#klas'); }
    if (!b || S.view !== 'win') return;
    if (k === 'skip-fb') { b.na = 'finale'; return render('#brh'); }
    if (k === 'lastig') { b.na = 'lastig'; return render(); }
    if (k === 'thuis-start') { b.thuis = { i: 0, keus: [] }; return render('#brh'); }
    if (k === 'thuis' && b.thuis) { b.thuis.keus[b.thuis.i] = Number(v); if (Number(v) === 0) BM.geluid.goed(); else BM.geluid.fout(); return render('#brnext', true); }
    if (k === 'thuis-next' && b.thuis) { b.thuis.i++; return render('#brh'); }
    if (k === 'op') { b.op = 1; BM.geluid.klik(); return render('#cydq'); }
    if (k === 'binnenkort') { b.bk = 1; BM.geluid.poef(); return render('#cydpick', true); }
    if (k === 'examen') { b.na = 'examen'; return render('#brh'); }
    if (k === 'ex' && b.ex && !b.ex.klaar) { const X = RAW.bram.examen.zinnen; b.ex.a[X[b.ex.i].l] = v; BM.geluid.plak(); do b.ex.i++; while (b.ex.i < X.length && b.ex.a[X[b.ex.i].l] === X[b.ex.i].a && b.ex.rond > 1); if (b.ex.i >= X.length) { b.ex.klaar = 1; if (X.every(z => b.ex.a[z.l] === z.a)) BM.geluid.goed(); else BM.geluid.fout(); } return render(b.ex.klaar ? '#brexk' : '.br-keuzes button', true); }
    if (k === 'ex-weer') { const X = RAW.bram.examen.zinnen; b.ex.rond++; X.forEach(z => { if (b.ex.a[z.l] !== z.a) delete b.ex.a[z.l]; }); b.ex.i = X.findIndex(z => !b.ex.a[z.l]); b.ex.klaar = 0; return render('.br-keuzes button', true); }
    if (k === 'klaar') { b.na = 'klaar'; BM.geluid.slot(); return render('#brh'); }
    if (k === 'weer') { const s = BM.nieuw(Math.floor(Math.random() * 1e9), b.set === 'A' ? 'B' : 'A'); s.vrij = 1; s.t1 = now(); b.weer = s; b.na = 'spel'; return render(); }
  });
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('form[data-brform]'); if (!f || !BR) return; e.preventDefault(); if (f.dataset.brform === 'code' && S.run && S.run.br) return brCode((f.querySelector('#brcode') || {}).value);
    if (f.dataset.brform === 'nr') { const i = f.querySelector('#brnr'), v = String(i.value || '').replace(/\D/g, ''), uit = f.querySelector('#brnruit'), ok = !!BM.vanNummer(v); if (ok) try { localStorage.setItem('e18-bram-in', JSON.stringify({ klas: T.code, nr: Number(v), at: now() })); } catch (er) { /* blocked */ } uit.textContent = ok ? `Nummer ${v} staat op het bord (als dat op deze computer open is).` : 'Dit nummer bestaat niet. Kijk nog eens op de laptop.'; if (ok) i.value = ''; i.focus(); } });
  document.addEventListener('keydown', e => { if (!BR || S.view !== 'win' || !S.run || !S.run.br || brNu || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'm' || e.key === 'M') { const d = document.getElementById('br-demp'); if (d) d.click(); } });
  // the teacher screen: the word of part 2 and the lock code for a dead board, and the number of a pair for the board on this computer
  const brCodes = () => { const k = T.code && LOG.validCode(T.code) ? String(T.code).toUpperCase() : ''; return k ? `<p class="note" id="cycodes">Als het bord niet werkt. Woord voor deel 2: <b>${esc(BM.woordVan(k))}</b>. Code na de finale: <b>${esc(lockCode())}</b>. Deze klas speelt bellers <b>${BM.setVan(k)}</b>.</p><form class="cy-tk" data-brform="nr" novalidate><label for="brnr" class="note">Nummer van een tweetal voor de finale</label> <input id="brnr" class="code" inputmode="numeric" maxlength="3" autocomplete="off"> <button type="submit" class="btn ghost small">Zet op het bord</button><p class="note" id="brnruit" role="status"></p></form>` : '<p class="note" id="cycodes">Het woord voor deel 2 staat hier zodra er een klascode is.</p>'; };
  if (BR) window.E18_BRAM = Object.freeze({ state: () => S.run && JSON.parse(JSON.stringify({ view: S.view, br: S.run.br, doe: S.run.doe || null })), B: BM, woord: k => BM.woordVan(k == null ? brKlas() : k), schuif: ms => { const b = S.run.br; ['t1', 't2'].forEach(x => { if (b[x]) b[x] -= ms; }); saveRun(); } }); // tests only; nothing is sent
  // ===== Route 18 "Stuur Bram" end =====
