  // ===== Route 18 cycli begin (structuurproef "Gok, kijk, doe", concept-afwijking 13, 20 Dec 2026) =====
  // Only with the lesson field `cycli` (route-18-cycli.json, made by tools/structuur-proef/maak_lesdata.py); without it nothing below runs.
  // Per case the pair first looks at the board (a briefing of about 2 minutes with one class guess, "Gok eerst"), then plays the mission here:
  // Weet je nog? (cases 2 to 4, not sent, as in v1.2), two tasks in the reusable forms (Veeg, Tijdlijn and Schuif from src/vormen; plus Kies, Tik
  // and Chat), the note with the digit, Turbo for fast pairs and Terugkijken (the briefing's summary card; it costs the star, like a hint).
  // A mission clock per case (cycli.missions[i].sec): at 0:00 the digit comes anyway (the lock goes half open) and the screen says to look at the
  // board, so nobody falls more than one mission behind. Events keep the shapes of the existing puzzle types: answer {room, q, choice, first, tries,
  // hint, sec, right} and room {room, sec}; Veeg, Kies and Tijdlijn send a sort's choice (item-bucket ids), Tik a spot's (line ids), Chat a single's
  // (an option id), Schuif a number. No new event, no new field. The version in the events is this page's own build. The board (bord.html) has no
  // connection with the laptops. Progress is part of the run (saveRun), so a reload comes back to the same mission with the same clock.
  const CY = V13 && !!(RAW.cycli && Array.isArray(RAW.cycli.missions) && RAW.cycli.missions.length === RAW.rooms.length), XC = CY ? RAW.cycli : { missions: [] };
  const CY_BOSS_MIN = 28; // minutes after the start check (minute 6): the boss ends by about minute 34, before the end screen and the debrief at 35
  const CYQ = (() => { const n = Number(params.get('missie')); return Number.isFinite(n) && n >= 5 && n <= 900 ? n : 0; })(); // tests only: every mission n seconds
  const CYS = {
    zaakN: (i, n) => `Zaak ${i} van ${n}`, watchH: 'Kijk naar het bord',
    watchLead: 'Eerst een uitleg van ongeveer 2 minuten. Midden in de uitleg gok je mee: steek 1 of 2 vingers op.',
    start: i => `Start missie ${i}`, startNote: i => `Druk pas als het bord zegt: open zaak ${i}.`,
    rules: ['Elke zaak begint op het bord: een uitleg van ongeveer 2 minuten. Gok mee met je vingers.', 'Dan de missie op de laptop, met z\'n tweeën. In één keer goed: een ster. De tweede keer goed: een halve ster.',
      'Iets gemist? Tik op Terugkijken. Dat kost de ster van die opdracht.', 'Elke missie geeft een cijfer en opent een slot. Klaar en nog tijd? Doe de Turbo.', 'Na vier zaken: de code van de archiefkast, de eindcheck en de eindbaas.'],
    stepsL: 'Stappen van de missie', recallS: 'Weet je nog?', turboS: 'Turbo', now: ' (nu)',
    clockSr: 'Tijd voor de missie: ', peek: 'Terugkijken', peekCost: 'kost je ster', peekH: 'Dit neem je mee',
    peekK: 'Zo eindigde de uitleg op het bord.', peekClose: 'Terug naar de missie', peekUsed: 'Terugkijken gebruikt: geen ster voor deze opdracht.',
    ok: '✓ Goed.', no: '✗ Niet goed.', firstRight: (a, n, x) => `${a} van de ${n} kaarten in één keer goed. Laatste kaart: ${x}`, swipeHint: 'Veeg de kaart, of tik op een knop.', swipeWide: 'Pijltjestoetsen werken ook.',
    kiesHint: 'Tik op een knop. De toetsen 1, 2 en 3 werken ook.', pos: (i, n) => `Kaart ${i} van ${n}`, redo: (i, n) => `Nog een keer: kaart ${i} van ${n}`,
    lineT: { turn: x => `Waar hoort <b>${esc(x)}</b>? Tik op een plek op de lijn.`, pickOne: 'Tik op een kaart om hem te kiezen.', all: 'Alle kaarten liggen. Klopt het? Tik op Controleer.',
      tray: 'Kaarten zonder plek', trayEmpty: 'Alle kaarten liggen op de lijn.', line: 'De lijn', here: 'leg de kaart hier', move: 'tik om te verplaatsen' },
    check: 'Controleer', needAll: 'Leg eerst alle kaarten op de lijn.', needPick: 'Tik eerst iets aan.',
    lineWrong: n => `${n} ${n === 1 ? 'kaart ligt' : 'kaarten liggen'} niet goed. Lees waarom en leg ${n === 1 ? 'hem' : 'ze'} opnieuw.`,
    lineShown: 'Zo is het wel goed. Lees waarom bij de kaarten die fout lagen.',
    tikN: (a, n) => `Aangetikt: ${a}. Zoek er ${n}.`, tikWrong: n => `Nog niet goed. Er zijn er precies ${n}. Kijk nog een keer.`, tikShown: 'Zo is het goed. Lees waarom.',
    keyWord: { app: 'Fabel', mail: 'Teken van nep', notitie: 'Fout', flyer: 'Fout' }, noKeyWord: { mail: 'Geen teken van nep' },
    chatPick: 'Kies wat jullie terugsturen.', chatWrong: 'Kies nog een keer.', chatShown: 'Dit antwoord helpt wel.', chatWith: x => `Chat met ${x}`, you: 'Jullie',
    sliderLess: 'Een dag eerder', sliderMore: 'Een dag later', mine: 'jullie', right: 'goed', sliderNear: 'Bijna! Reken nog een keer.', sliderOff: 'Niet goed. Reken nog een keer.',
    star: s => s === 1 ? 'Een ster!' : s === 0.5 ? 'Een halve ster.' : 'Geen ster, wel door.', bonusStar: s => s === 1 ? 'Bonusster!' : s === 0.5 ? 'Een halve bonusster.' : 'Geen bonusster.',
    next: 'Verder', toStep: i => `Door naar stap ${i}`, toOpen: 'Door: open het slot',
    clueK: 'Briefje voor de kast', clueDo: 'Schrijf het cijfer op. Je hebt het straks nodig voor de kast.', clueSr: (d, x) => `Briefje voor de kast: cijfer ${d}. ${x}`,
    openH: i => `Slot ${i} is open!`, halfH: 'Tijd! Kijk naar het bord.', halfLead: 'Je slot gaat half open. Het cijfer krijg je toch:', digitLine: 'Cijfer voor de kast:', starsHere: 'sterren in deze zaak:',
    timeOpen: i => `Tijd! Slot ${i} was al open. Kijk naar het bord.`, remember: 'Dit neem je mee',
    turboGo: 'Turbo: een bonusopdracht', turboLead: 'Klaar en nog tijd? Een bonusster kan je rang alleen hoger maken.', turboDone: 'Turbo klaar.', turboK: 'Turbo · bonus',
    wait: i => `Kijk naar het bord zodra briefing ${i} begint.`, waitKast: 'Kijk naar het bord: zo meteen de archiefkast.', toNext: i => `Naar zaak ${i}`, toKast: 'Naar de archiefkast',
    recallSub: 'Uit de vorige zaak. Telt niet mee voor je sterren.', recallQ: 'Klopt dit?', recallOk: 'Goed onthouden!', recallNo: 'Niet helemaal.',
    lockSr: (k, n) => `Sloten van de archiefkast: ${k} van ${n} open`, lk: { open: 'open', half: 'half open', now: 'dicht, nu bezig', '': 'dicht' }, starsSr: ' sterren',
    tBoardH: 'Klasbord voor deze les (gok, kijk, doe)',
    tBoardText: 'Open het klasbord op de computer van het digibord. Het bord speelt het intro, de vier briefings met de gok, de klok van elke missie, de sloten, de kast en de nabespreking. Het bord en de laptops zijn los van elkaar: er gaat niets heen en weer.',
    tBoardBtn: 'Open het klasbord', tBoardA4: 'De A4 voor deze les (pdf)', tBoardScript: 'Voorleesscript van de vier briefings',
    tBoardNote: 'Geen geluid of geen video op het bord? Kies op het bord Voorlezen en lees het script voor. De laptops werken hetzelfde.',
    qsPlan: ['plan', 'Lees de A4 Gok, kijk, doe', 'Eén A4: wat u per minuut doet en welke toets op het klasbord. Ongeveer 3 minuten.'],
    qsBoard: ['board', 'Start de les en open het klasbord', 'Kies Ja of Nee bij de vraag over delen en tik op Start de les. Open dan het klasbord en druk op Test geluid: hoort u de toon achter in de klas?']
  };
  if (CY) { const t13 = t; t = (k, ...a) => k === 'accRules' ? CYS.rules : k === 'qsSteps' ? t13(k, ...a).map(x => x[0] === 'plan' ? CYS.qsPlan : x[0] === 'board' ? CYS.qsBoard : x) : t13(k, ...a); document.documentElement.classList.add('cy'); }
  const cyM = i => XC.missions[i == null ? run().ri : i], cyRoom = i => L.rooms[i == null ? run().ri : i];
  const cyStep = () => { const c = run().cy, M = cyM(); return c.ph === 'turbo' ? M.turbo : M.steps[c.k]; };
  const cyS = id => { const c = run().cy; return c.st[id] || (c.st[id] = {}); };
  const cyBoardHref = () => 'bord.html' + (T.code && LOG.validCode(T.code) ? '?klas=' + encodeURIComponent(T.code) : '');
  function cyLive(x) { let el = document.getElementById('cylive'); if (!el) { el = document.createElement('p'); el.id = 'cylive'; el.className = 'sr'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); } el.textContent = ''; setTimeout(() => { el.textContent = x; }, 60); }
  function cyTone(f, d) { if (!v13SndOn) return; const ac = v13Audio(); if (!ac) return; try { if (ac.state === 'suspended') ac.resume(); const t0 = ac.currentTime + .01, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = 'square';
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.05, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) { /* no sound here */ } }

  // ----- flow: start check -> brief 1 -> mission 1 -> ... -> mission 4 -> the cabinet (v1.2) -> end check -> boss -> end screen (v1.3) -----
  function cyAfterStart() { const r = run(); r.t0 = now(); r.cyLock = L.rooms.map(() => null); cyToBrief(0); }
  function cyToBrief(i, banner) {
    const r = run(); r.ri = i; r.qi = 0; r.q = null; r.cy = { m: i, ph: 'watch', k: 0, st: {}, endAt: 0, t0: 0, timeUp: false, peek: false, peeked: {}, pts: 0, turbo: '', rc: null, last: null, banner: banner || '' };
    S.view = 'brief'; render('#cyh2');
  }
  function cyStart() {
    const r = run(), c = r.cy, M = cyM(); if (!c || c.ph !== 'watch') return;
    c.t0 = now(); c.endAt = c.t0 + (CYQ || M.sec || 240) * 1000; r.roomT0 = c.t0; c.ph = M.recall ? 'recall' : 'step'; c.k = 0; c.banner = '';
    if (!M.recall) cyInit(M.steps[0]); S.view = 'mis'; v13Snd('unlock'); render(M.recall ? '#cyq' : '#cyq');
  }
  function cyInit(St) {
    const s = cyS(St.id); if (s.t0) return s;
    s.t0 = now(); s.tries = 0; s.done = false; s.fb = null;
    if (St.kind === 'veeg' || St.kind === 'kies') { s.queue = St.cards.map(x => x.id); s.i = 0; s.first = {}; s.pick = {}; s.fixed = {}; s.redo = false; }
    else if (St.kind === 'lijn') { s.line = VORM.lineState(St, null); s.wrong = []; }
    else if (St.kind === 'tik') s.on = [];
    else if (St.kind === 'chat') s.tried = [];
    else if (St.kind === 'schuif') s.v = VORM.sliderStart(St);
    return s;
  }
  // A task is over: its star (first try 1, second try a half, never after Terugkijken), the counts the rank and the boss read, and one answer event.
  function cyDone(St, s, right) {
    const r = run(), c = r.cy, bonus = c.ph === 'turbo', hint = !!c.peeked[St.id], tries = Math.max(1, s.tries || 1);
    s.done = true; s.right = !!right; s.sec = Math.round((now() - s.t0) / 1000);
    const star = right && !hint ? (tries === 1 ? 1 : tries === 2 ? 0.5 : 0) : 0; s.star = star;
    r.done = (r.done || 0) + 1; if (!bonus) r.std = (r.std || 0) + 1;
    if (star === 1) { r.first = (r.first || 0) + 1; if (bonus) r.bstars = (r.bstars || 0) + 1; } else if (star === 0.5) { r.half = (r.half || 0) + 1; if (bonus) r.bhalf = (r.bhalf || 0) + 1; }
    c.pts = (c.pts || 0) + star;
    plog('answer', Object.assign({ room: cyRoom().id, q: St.id }, s.firstChoice !== undefined ? { choice: s.firstChoice } : {}, { first: !!right && tries === 1, tries: Math.min(20, tries), hint, sec: Math.min(86400, s.sec), right: !!right }));
  }
  function cyAfter(St, s) { // after a task: its result goes on top of the next screen
    const r = run(), c = r.cy, M = cyM(); c.last = { ok: s.right, text: s.fb && s.fb.text ? s.fb.text : '', star: s.star, bonus: c.ph === 'turbo' };
    if (c.ph === 'turbo') { c.turbo = 'done'; c.ph = 'open'; return render('#cyh2'); }
    if (c.k === M.clueAfter) { cyDigit(); c.ph = 'clue'; return render('#cyclue'); }
    cyNext();
  }
  function cyNext() { const c = run().cy, M = cyM(); if (c.k + 1 < M.steps.length) { c.k++; c.ph = 'step'; cyInit(M.steps[c.k]); render('#cyq'); } else cyOpen(); }
  function cyOpen() { const r = run(), c = r.cy; c.ph = 'open'; r.cyLock[r.ri] = 'open'; cyDigit(); r.roomSec[r.ri] = Math.round((now() - r.roomT0) / 1000); v13Snd('open'); render('#cyh2'); }
  function cyDigit() { const r = run(), i = r.ri, R = cyRoom(); if (r.digits[i] != null) return; r.digits[i] = R.digit; r.roomSec[i] = Math.round((now() - r.roomT0) / 1000); plog('room', { room: R.id, sec: r.roomSec[i] }); LOG.flush(); v13Snd('unlock'); }
  function cyTimeUp() {
    const r = run(), c = r.cy; if (!c || c.timeUp || S.view !== 'mis') return; c.timeUp = true; c.peek = false;
    if (c.ph === 'open' || c.ph === 'turbo') c.ph = 'open'; else { cyDigit(); r.cyLock[r.ri] = 'half'; c.ph = 'half'; }
    v13Snd('time'); render('#cyh2'); cyLive(CYS.halfH);
  }
  function cyToNext() { const r = run(); if (r.ri < L.rooms.length - 1) return cyToBrief(r.ri + 1); r.cy = null; S.view = 'lock'; r.lockVals = null; r.lockErr = false; render('#d0'); }

  // ----- answers -----
  function cyPick(v, cardEl) { // one card of Veeg or Kies
    const c = run().cy, St = cyStep(); if (!St || (St.kind !== 'veeg' && St.kind !== 'kies')) return; const s = cyS(St.id); if (s.done) return;
    const id = s.queue[s.i], card = St.cards.find(x => x.id === id), ok = v === card.good; if (!card) return;
    if (St.kind === 'veeg') VORM.swipeFly(cardEl || document.getElementById('cycard'), v, ok);
    if (!s.redo) { s.first[id] = ok; s.pick[id] = v; } else if (ok) s.fixed[id] = true;
    const name = (St.kind === 'veeg' ? [St.left, St.right] : St.buckets).find(b => b[0] === card.good)[1];
    s.fb = { ok, text: (ok ? '' : `${card.who}: ${name.toLowerCase()}. `) + card.why }; v13Snd(ok ? 'right' : 'wrong'); cyLive((ok ? CYS.ok : CYS.no) + ' ' + s.fb.text);
    s.i++;
    if (s.i >= s.queue.length) {
      const wrong = St.cards.filter(x => s.first[x.id] === false).map(x => x.id);
      if (!s.redo && wrong.length) { s.redo = true; s.queue = wrong; s.i = 0; }
      else { s.tries = s.redo ? 2 : 1; s.firstChoice = St.cards.map(x => x.id + '-' + s.pick[x.id]).sort(); const right = St.cards.every(x => s.first[x.id] || s.fixed[x.id]);
        s.fb = { ok: right, text: CYS.firstRight(St.cards.filter(x => s.first[x.id]).length, St.cards.length, s.fb.text) }; cyDone(St, s, right); return cyAfter(St, s); }
    }
    render('#cyc', true);
  }
  function cyRecall(v, cardEl) {
    const c = run().cy, M = cyM(); if (c.ph !== 'recall' || c.rc) return; const ok = (v === 'ja') === !!M.recall.ok;
    VORM.swipeFly(cardEl || document.getElementById('cycard'), v, ok); c.rc = v; v13Snd(ok ? 'right' : 'wrong'); render('#cyfb', true);
  }
  function cyLineCheck() {
    const St = cyStep(), s = cyS(St.id); if (s.done) return; const ck = VORM.lineCheck(St, s.line);
    if (!ck.all) { s.err = CYS.needAll; return render('#cyerr', true); }
    s.err = ''; s.tries++; if (s.tries === 1) s.firstChoice = St.rows.map(([id]) => id + '-' + s.line.put[id]).sort();
    if (ck.ok) { s.fb = { ok: true, text: '' }; v13Snd('right'); cyDone(St, s, true); return cyAfter(St, s); }
    v13Snd('wrong'); s.wrong = ck.wrong;
    if (s.tries >= 2) { St.rows.forEach(([id]) => { s.line.put[id] = St.correct[id]; }); s.line.pick = ''; s.shown = true; s.fb = { ok: false, text: CYS.lineShown }; cyDone(St, s, false); return render('#cyfb', true); }
    s.fb = { ok: false, text: CYS.lineWrong(ck.wrong.length) }; ck.wrong.forEach(w => { delete s.line.put[w]; }); s.line.pick = ck.wrong[0]; render('#cyfb', true);
  }
  function cyTikCheck() {
    const St = cyStep(), s = cyS(St.id); if (s.done) return; if (!s.on.length) { s.err = CYS.needPick; return render('#cyerr', true); }
    s.err = ''; s.tries++; const pick = s.on.slice().sort(); if (s.tries === 1) s.firstChoice = pick;
    const right = pick.length === St.correct.length && St.correct.every(x => pick.includes(x));
    if (right) { s.fb = { ok: true, text: '' }; v13Snd('right'); cyDone(St, s, true); return St.after ? render('#cyfb', true) : cyAfter(St, s); }
    v13Snd('wrong');
    if (s.tries >= 2) { s.shown = true; s.fb = { ok: false, text: CYS.tikShown }; cyDone(St, s, false); return render('#cyfb', true); }
    s.fb = { ok: false, text: CYS.tikWrong(St.correct.length) }; render('#cyfb', true);
  }
  function cyChat(v) {
    const St = cyStep(), s = cyS(St.id); if (s.done || s.tried.includes(v)) return; s.tries++; if (s.tries === 1) s.firstChoice = v;
    if (v === St.correct) { s.fb = { ok: true, text: '' }; v13Snd('right'); cyDone(St, s, true); return render('#cyfb', true); }
    v13Snd('wrong'); s.tried.push(v);
    if (s.tries >= 2) { s.shown = true; s.fb = { ok: false, text: (St.why[v] || '') + ' ' + CYS.chatShown }; cyDone(St, s, false); return render('#cyfb', true); }
    s.fb = { ok: false, text: (St.why[v] || '') + ' ' + CYS.chatWrong }; render('#cyfb', true);
  }
  const CYSO = () => ({ p: 'cys', act: 'cy-s', label: 'cyqq', T: { less: CYS.sliderLess, more: CYS.sliderMore, mine: CYS.mine, right: CYS.right } });
  function cySlide(v) { const St = cyStep(), s = cyS(St.id); if (s.done) return; s.v = VORM.sliderShow(St, v, CYSO()); }
  function cySliderCheck() {
    const St = cyStep(), s = cyS(St.id); if (s.done) return; s.tries++; if (s.tries === 1) s.firstChoice = s.v;
    const g = VORM.sliderGrade(St, s.v);
    if (g === 'exact') { s.fb = { ok: true, text: St.why }; v13Snd('right'); cyDone(St, s, true); return render('#cyfb', true); }
    v13Snd('wrong');
    if (s.tries >= 2) { s.shown = true; s.fb = { ok: false, text: St.why }; cyDone(St, s, false); return render('#cyfb', true); }
    s.fb = { ok: false, text: g === 'near' ? CYS.sliderNear : CYS.sliderOff }; render('#cyfb', true);
  }
  function cyPeek(open) {
    const r = run(), c = r.cy; if (!c) return;
    if (open) { const St = (c.ph === 'step' || c.ph === 'turbo') ? cyStep() : null; if (St && !c.peeked[St.id] && !cyS(St.id).done) { c.peeked[St.id] = true; r.hints = (r.hints || 0) + 1; } c.peek = true; render('#cypeekh', true); }
    else { c.peek = false; render('#cypeek', true); }
  }

  // ----- views -----
  const cyFb = fb => fb && (fb.text || fb.ok != null) ? `<p class="cy-fb ${fb.ok ? 'ok' : 'no'}" id="cyfb" tabindex="-1"><b>${fb.ok ? CYS.ok : CYS.no}</b> ${esc(fb.text || '')}</p>` : '';
  function cyHead() {
    const r = run(), c = r.cy, n = L.rooms.length, R = cyRoom(), k = (r.cyLock || []).filter(Boolean).length, mis = S.view === 'mis';
    const locks = L.rooms.map((x, i) => { const st = (r.cyLock || [])[i] || (i === r.ri && mis && c && !c.timeUp ? 'now' : ''); return `<li class="cy-lk ${st}"><span class="sr">${esc(CYS.lk[st])}</span>${st === 'open' || st === 'half' ? LOCK_O : LOCK_C}</li>`; }).join('');
    const left = c && c.endAt ? Math.max(0, Math.ceil((c.endAt - now()) / 1000)) : 0, clock = mis && c && !c.timeUp && c.ph !== 'open' && c.ph !== 'half' ? `<p class="cy-clock${left <= 30 ? ' low' : ''}" id="cyclockw"><span class="sr">${CYS.clockSr}</span><b id="cyclock" role="timer" aria-live="off">${mmssS(left * 1000)}</b></p>` : '';
    const canPeek = mis && c && !c.timeUp && (c.ph === 'step' || c.ph === 'turbo');
    return `<header class="cy-top"><div class="cy-tl"><p class="cy-k">${esc(CYS.zaakN(r.ri + 1, n))}</p><h1 id="cyh" tabindex="-1">${esc(R.title)}</h1></div>
      <ol class="cy-locks" aria-label="${esc(CYS.lockSr(k, n))}">${locks}</ol><p class="cy-stars"><span aria-hidden="true">★</span> <b>${esc(fmtPts(v12Pts(r)))}</b><span class="sr">${CYS.starsSr}</span></p>${clock}
      ${canPeek ? `<button type="button" class="btn ghost small cy-peekb" data-cy="peek" id="cypeek">${CYS.peek} <small>${CYS.peekCost}</small></button>` : ''}</header>`;
  }
  function cyStepper() {
    const c = run().cy, M = cyM(), it = (M.recall ? [['?', CYS.recallS, 'recall']] : []).concat(M.steps.map((x, i) => [String(i + 1), x.short || x.title, 's' + i])).concat(M.turbo ? [['★', CYS.turboS, 'turbo']] : []);
    const cur = c.ph === 'recall' ? 'recall' : c.ph === 'turbo' ? 'turbo' : c.ph === 'step' ? 's' + c.k : c.ph === 'clue' ? 's' + c.k : '';
    const idx = it.findIndex(x => x[2] === cur), past = i => idx >= 0 ? i < idx : (c.ph === 'open' || c.ph === 'half') && it[i][2] !== 'turbo';
    return `<ol class="cy-steps" aria-label="${CYS.stepsL}">${it.map(([k, x, id], i) => `<li class="${i === idx ? 'now' : past(i) ? 'done' : ''}"><b aria-hidden="true">${esc(k)}</b> ${esc(x)}${i === idx ? `<span class="sr">${CYS.now}</span>` : ''}</li>`).join('')}</ol>`;
  }
  function cyBriefView() {
    const r = run(), c = r.cy, i = r.ri, M = cyM(), first = i === 0, P = L.prologue || {};
    const story = first && Array.isArray(P.story) ? `<div class="cy-story">${P.story.map(x => `<p>${esc(x)}</p>`).join('')}</div>${v13Goals('pro')}` : '';
    return cyHead() + `<section class="card cy-watch">${c && c.banner ? `<p class="cy-banner" role="status">${esc(c.banner)}</p>` : ''}
      <div class="cy-eye" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></div>
      <h2 id="cyh2" tabindex="-1">${CYS.watchH}</h2><p class="cy-big">${CYS.watchLead}</p>${M.watch ? `<p class="cy-cue">${esc(M.watch)}</p>` : ''}${story}
      <div class="row"><button class="btn esc-go big" data-cy="start" id="cystart">${esc(CYS.start(i + 1))}</button></div><p class="note">${esc(CYS.startNote(i + 1))}</p></section>`;
  }
  const cyCardHead = card => `<p class="cy-who">${card.tag ? `<span class="cy-tag">${esc(card.tag)}</span> ` : ''}<span class="cy-av" aria-hidden="true">${esc(card.who[0])}</span> <b>${esc(card.who)}</b>${card.pre ? ' ' + esc(card.pre) : ''}${card.chip ? ` <span class="cy-chip">${esc(card.chip)}</span>` : ''}</p>${card.sub ? `<p class="cy-sub">${esc(card.sub)}</p>` : ''}
    <h3 class="cy-main" id="cyc" tabindex="-1">${esc(card.main)}</h3>${(card.facts || []).map(([k, v]) => `<p class="cy-fact">${esc(k)}: <span class="cy-chip c2">${esc(v)}</span></p>`).join('')}`;
  function cyVeegBody(St, s) {
    const id = s.queue[s.i], card = St.cards.find(x => x.id === id); if (!card) return '';
    const pos = s.redo ? CYS.redo(s.i + 1, s.queue.length) : CYS.pos(s.i + 1, St.cards.length);
    const pts = St.points ? `<ol class="cy-points" aria-label="De drie punten">${St.points.map((p, j) => `<li><b aria-hidden="true">${j + 1}</b> ${esc(p)}</li>`).join('')}</ol>` : '';
    const deck = St.kind === 'veeg' ? VORM.swipeHtml({ id: 'cycard', head: cyCardHead(card), act: 'cy-veeg', left: [St.left[0], St.left[1], '←'], right: [St.right[0], St.right[1], '→'], hint: CYS.swipeHint, hintWide: CYS.swipeWide })
      : `<div class="vf cy-kies"><div class="vf-deck"><span class="vf-under vf-u2" aria-hidden="true"></span><span class="vf-under vf-u1" aria-hidden="true"></span><div class="vf-card" id="cycard">${cyCardHead(card)}</div></div><p class="vf-hint">${esc(CYS.kiesHint)}</p>
        <div class="cy-3" role="group" aria-label="${esc(St.lead)}">${St.buckets.map(([v, x], j) => `<button type="button" class="btn esc-go cy-kb" data-act="cy-kies" data-v="${esc(v)}"><span class="cy-kn" aria-hidden="true">${j + 1}</span> ${esc(x)}</button>`).join('')}</div></div>`;
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${esc(St.title)}</h2><p class="cy-lead">${esc(St.lead)}</p>${pts}${cyFb(s.fb)}<p class="cy-pos" id="cypos">${esc(pos)}</p>${deck}`;
  }
  const cyNextBtn = () => `<button type="button" class="btn esc-go" data-cy="after" id="cyafter">${CYS.next}</button>`;
  function cyLijnBody(St, s) {
    s.line = VORM.lineState(St, s.line);
    const whys = (s.wrong || []).map(w => `<li><b>${esc((St.rows.find(x => x[0] === w) || [w, w])[1])}:</b> ${esc(St.why[w])}</li>`).join('');
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${esc(St.title)}</h2>${St.situ ? `<p class="cy-mail">${esc(St.situ)}</p>` : ''}${cyFb(s.fb)}${whys ? `<ul class="cy-whys">${whys}</ul>` : ''}
      ${VORM.lineHtml(St, s.line, { p: 'cyl', act: 'cy-l', T: CYS.lineT })}${s.err ? `<p class="err" role="alert" id="cyerr">${esc(s.err)}</p>` : ''}<div class="row cy-stick">${s.done ? cyNextBtn() : `<button type="button" class="btn esc-go" data-cy="line-ok">${CYS.check}</button>`}</div>`;
  }
  function cyTikBody(St, s) {
    const H = St.head || {}, show = s.done, kw = CYS.keyWord[H.kind] || 'Fout', nkw = CYS.noKeyWord[H.kind] || '';
    const line = ([id, who, x], j) => { const on = s.on.includes(id), key = St.correct.includes(id), why = show && St.why && St.why[id] && (key || on || nkw) ? (key ? kw : nkw || 'Klopt') + ': ' + St.why[id] : '';
      return `<li><button type="button" class="cy-line${on ? ' on' : ''}${show && key ? ' key' : ''}${show && on && !key ? ' bad' : ''}" data-cy="tik" data-v="${esc(id)}" aria-pressed="${on}"${show ? ' aria-disabled="true"' : ''}>${St.numbered ? `<span class="cy-ln" aria-hidden="true">${j + 1}</span><span class="sr">Regel ${j + 1}: </span>` : ''}${who ? `<b>${esc(who)}</b> ` : ''}<span class="cy-lt">${esc(x)}</span>${on && !show ? `<span class="cy-mk" aria-hidden="true">${esc(kw.toLowerCase())}?</span>` : ''}${why ? `<small class="cy-why">${esc(why)}</small>` : ''}</button></li>`; };
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${esc(St.title)}</h2><p class="cy-lead">${esc(St.lead)}</p>${cyFb(s.fb)}
      <div class="cy-doc cy-${esc(H.kind || 'notitie')}" role="group" aria-label="${esc(H.title || '')}"><p class="cy-doch">${esc(H.title || '')}</p>${St.stamp ? `<p class="v13-stamp">${esc(St.stamp)}</p>` : ''}<ul>${St.lines.map(line).join('')}</ul></div>
      ${show ? '' : `<p class="cy-n" id="cytikn" role="status">${esc(CYS.tikN(s.on.length, St.correct.length))}</p>`}${show && St.after ? `<div class="v13-todo"><p><b>${esc(t('v13Todo'))}</b> ${esc(St.after)}</p></div>` : ''}${s.err ? `<p class="err" role="alert" id="cyerr">${esc(s.err)}</p>` : ''}
      <div class="row cy-stick">${show ? cyNextBtn() : `<button type="button" class="btn esc-go" data-cy="tik-ok">${CYS.check}</button>`}</div>`;
  }
  function cyChatBody(St, s) {
    const txt = v => (St.options.find(o => o[0] === v) || [v, ''])[1];
    const after = s.done ? `<p class="cy-bub me"><b>${CYS.you}</b> ${esc(txt(St.correct))}</p>` + (St.after || []).map(([who, nm, x]) => `<p class="cy-bub ${who === 'me' ? 'me' : 'them'}"><b>${esc(nm)}</b> ${esc(x)}</p>`).join('') : '';
    const opts = s.done ? '' : `<p class="cy-pickq" id="cypickq">${CYS.chatPick}</p><div class="cy-opts" role="group" aria-labelledby="cypickq">${St.options.map(([v, x]) => `<button type="button" class="cy-opt" data-cy="chat" data-v="${esc(v)}"${s.tried.includes(v) ? ' disabled' : ''}>${esc(x)}</button>`).join('')}</div>`;
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${esc(St.title)}</h2><div class="cy-chat" role="group" aria-label="${esc(CYS.chatWith(St.name))}"><p class="cy-chath"><span class="cy-av" aria-hidden="true">${esc(St.name[0])}</span> <b>${esc(St.name)}</b> <small>${esc(St.sub || '')}</small></p>${St.msgs.map(x => `<p class="cy-bub them">${esc(x)}</p>`).join('')}${after}</div>
      ${cyFb(s.fb)}${opts}${s.done ? `<div class="row cy-stick">${cyNextBtn()}</div>` : ''}`;
  }
  function cySchuifBody(St, s) {
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${esc(St.title)}</h2><p class="cy-mail">${esc(St.situ)}</p><p class="cy-sq" id="cyqq"><b>${esc(St.q)}</b></p>${cyFb(s.fb)}
      ${VORM.sliderHtml(St, s.v, CYSO())}${s.done ? VORM.sliderReveal(St, s.v, CYSO()) : ''}<div class="row cy-stick">${s.done ? cyNextBtn() : `<button type="button" class="btn esc-go" data-cy="slider-ok">${CYS.check}</button>`}</div>`;
  }
  function cyTask(St) { const s = cyInit(St); return St.kind === 'veeg' || St.kind === 'kies' ? cyVeegBody(St, s) : St.kind === 'lijn' ? cyLijnBody(St, s) : St.kind === 'tik' ? cyTikBody(St, s) : St.kind === 'chat' ? cyChatBody(St, s) : cySchuifBody(St, s); }
  const cyLast = c => c.last ? `<p class="cy-fb ${c.last.ok ? 'ok' : 'no'}" id="cyfb" tabindex="-1"><b>${c.last.ok ? CYS.ok : CYS.no}</b> ${esc(c.last.text || '')} <span class="cy-star">${esc((c.last.bonus ? CYS.bonusStar : CYS.star)(c.last.star))}</span></p>` : '';
  function cyRecallBody() {
    const c = run().cy, M = cyM(), R = M.recall;
    if (c.rc) { const ok = (c.rc === 'ja') === !!R.ok; return `<h2 class="cy-h2" id="cyq" tabindex="-1">${CYS.recallS}</h2><p class="cy-rcs">${esc(R.s)}</p><div class="cy-fb ${ok ? 'ok' : 'no'}" id="cyfb" tabindex="-1"><p><b>${ok ? CYS.recallOk : CYS.recallNo}</b> ${esc(R.ok ? t('v13Klopt') : t('v13KloptNiet'))}. ${esc(R.fix)}</p></div>
      <div class="row"><button type="button" class="btn esc-go" data-cy="rc-next" id="cyrcnext">${esc(CYS.toStep(1))}</button></div>`; }
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${CYS.recallS}</h2><p class="cy-lead">${CYS.recallSub}</p>${VORM.swipeHtml({ id: 'cycard', head: `<p class="cy-who">${CYS.recallQ}</p><h3 class="cy-main" id="cyc" tabindex="-1">${esc(R.s)}</h3>`, act: 'cy-rc', left: ['nee', t('v13KloptNiet'), '✗'], right: ['ja', t('v13Klopt'), '✓'], hint: CYS.swipeHint, hintWide: CYS.swipeWide })}`;
  }
  function cyClueBody() {
    const c = run().cy, M = cyM(), R = cyRoom(), more = c.k + 1 < M.steps.length;
    return cyLast(c) + `<div class="v12-note cy-note stamp" id="cyclue" tabindex="-1" role="img" aria-label="${esc(CYS.clueSr(R.digit, M.clue))}">${icon(R.icon)}<b class="v12-dg" aria-hidden="true">${esc(R.digit)}</b><p aria-hidden="true"><small>${CYS.clueK}</small><br>${esc(M.clue)}</p></div>
      <p class="cy-do">${CYS.clueDo}</p><div class="row"><button type="button" class="btn esc-go" data-cy="clue-next" id="cygo">${esc(more ? CYS.toStep(c.k + 2) : CYS.toOpen)}</button></div>`;
  }
  function cyOpenBody(half) {
    const r = run(), c = r.cy, R = cyRoom(), M = cyM(), i = r.ri, last = i === L.rooms.length - 1, remText2 = R.remember || '';
    const h = half ? CYS.halfH : c.timeUp ? CYS.timeOpen(i + 1) : CYS.openH(i + 1);
    const turbo = !half && !c.timeUp && M.turbo && c.turbo !== 'done' ? `<section class="cy-turbo"><p>${CYS.turboLead}</p><button type="button" class="btn esc-go" data-cy="turbo" id="cyturbo">${CYS.turboGo}</button></section>` : '';
    return (c.ph === 'open' ? cyLast(c) : '') + `<div class="cy-lockbig ${half ? 'half' : 'open'}" aria-hidden="true">${LOCK_O}</div><h2 id="cyh2" tabindex="-1">${esc(h)}</h2>
      <p class="cy-big">${half ? esc(CYS.halfLead) : esc(CYS.digitLine)} <b class="cy-digit">${esc(R.digit)}</b>${half ? '' : ` <span class="cy-pts">· ${esc(CYS.starsHere)} ${esc(fmtPts(c.pts || 0))}</span>`}</p>
      ${v13NoteGoal(R)}${remText2 ? `<div class="cy-keep"><p class="cy-k">${CYS.remember}</p><p>${esc(remText2)}</p></div>` : ''}${turbo}
      <p class="cy-wait">${esc(last ? CYS.waitKast : CYS.wait(i + 2))}</p><div class="row"><button type="button" class="btn ${turbo ? 'ghost' : 'esc-go'}" data-cy="next" id="cynext">${esc(last ? CYS.toKast : CYS.toNext(i + 2))}</button></div>`;
  }
  function cyPeekHtml() {
    const M = cyM(), P = M.sum || { rows: [] };
    return `<div class="cy-dlg" id="cydlg"><div class="cy-dlgbox" role="dialog" aria-modal="true" aria-labelledby="cypeekh"><h2 id="cypeekh" tabindex="-1">${CYS.peekH}</h2><p class="cy-k">${CYS.peekK}</p><p class="cy-sumh">${esc(P.head || '')}</p>
      <ul class="cy-sum">${P.rows.map(([k, tags, note], j) => `<li class="${j === P.gap ? 'gap' : ''}"><b>${esc(k)}</b> <span>${tags.map(x => `<span class="cy-tg${j >= P.gap ? ' alt' : ''}">${esc(x)}</span>`).join(' ')}${note ? `<small>${esc(note)}</small>` : ''}</span></li>`).join('')}</ul>
      <p class="note">${CYS.peekUsed}</p><button type="button" class="btn esc-go" data-cy="peek-close" id="cypeekx">${CYS.peekClose}</button></div></div>`;
  }
  function cyMisView() {
    const r = run(), c = r.cy; if (!c) return '';
    const body = c.ph === 'recall' ? cyRecallBody() : c.ph === 'step' ? (c.k > 0 || (cyM().recall && c.rc) ? cyLast(c) : '') + cyTask(cyStep()) : c.ph === 'clue' ? cyClueBody() : c.ph === 'open' ? cyOpenBody(false) : c.ph === 'half' ? cyOpenBody(true)
      : c.ph === 'turbo' ? `<p class="cy-turbok">${CYS.turboK}</p>` + cyTask(cyStep()) : '';
    return cyHead() + `<section class="card cy-mis cy-ph-${c.ph}">${c.ph === 'half' || c.ph === 'open' ? '' : cyStepper()}${body}</section>${c.peek ? cyPeekHtml() : ''}`;
  }
  function cyTeacherCard() {
    return `<section class="t-card cy-tcard" id="cybord"><h2>${esc(CYS.tBoardH)}</h2><p>${esc(CYS.tBoardText)}</p><div class="row"><a class="btn esc-go" href="${esc(cyBoardHref())}" target="_blank" rel="noopener" id="cybordlink">${esc(CYS.tBoardBtn)}</a>
      <a class="btn ghost" href="docent-a4.pdf" target="_blank" rel="noopener">${esc(CYS.tBoardA4)}</a><a class="btn ghost" href="voorleesscript.html" target="_blank" rel="noopener">${esc(CYS.tBoardScript)}</a></div><p class="note">${esc(CYS.tBoardNote)}</p></section>`;
  }
  function cyPost(v) { // after a render: the slider and its reveal need their positions (CSSOM; no inline style attributes under the CSP)
    if (v === 'mis') VORM.sliderPlace(app);
  }

  // ----- input: taps, keys, the swipe and the drag (the drag handlers are the boss's, see VORM.swipeInit and VORM.lineInit) -----
  document.addEventListener('click', e => {
    if (!CY || !S.run || (S.view !== 'brief' && S.view !== 'mis')) return; const b = e.target.closest && e.target.closest('[data-cy],[data-act^="cy-"]'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true' || b.disabled) return;
    const a = b.dataset.cy || b.dataset.act, v = b.dataset.v, c = run().cy; if (!c) return;
    if (a === 'start') return cyStart();
    if (S.view !== 'mis') return;
    if (a === 'peek') return cyPeek(true);
    if (a === 'peek-close') return cyPeek(false);
    if (a === 'cy-rc') return cyRecall(v);
    if (a === 'rc-next' && c.ph === 'recall') { c.ph = 'step'; c.k = 0; c.last = null; cyInit(cyM().steps[0]); return render('#cyq'); }
    if (a === 'cy-veeg' || a === 'cy-kies') return cyPick(v);
    if (a === 'cy-l-pick' || a === 'cy-l-put') { const St = cyStep(), s = cyS(St.id); if (s.done) return; const mv = VORM.lineAct(St, s.line, a === 'cy-l-put' ? 'put' : 'pick', v); if (!mv) return;
      VORM.lineUpdate(St, s.line, { p: 'cyl', act: 'cy-l', T: CYS.lineT }, mv); if (mv.to) { cyTone(1300, .04); cyLive(`${(St.rows.find(x => x[0] === mv.row) || [, ''])[1]}: ${(St.buckets.find(x => x[0] === mv.to) || [, ''])[1]}`); }
      const nx = s.line.pick ? document.getElementById('cylc-' + s.line.pick) : app.querySelector('[data-cy="line-ok"]'); if (nx && mv.to) nx.focus(); saveRun(); return; }
    if (a === 'line-ok') return cyLineCheck();
    if (a === 'tik') { const St = cyStep(), s = cyS(St.id); if (s.done) return; s.on = s.on.includes(v) ? s.on.filter(x => x !== v) : s.on.concat(v); s.err = ''; cyTone(s.on.includes(v) ? 1100 : 700, .05); return render(`[data-cy="tik"][data-v="${CSS.escape(v)}"]`, true); }
    if (a === 'tik-ok') return cyTikCheck();
    if (a === 'chat') return cyChat(v);
    if (a === 'cy-s-step') { const St = cyStep(), s = cyS(St.id); return cySlide(VORM.sliderStep(St, s.v, Number(v) || 0)); }
    if (a === 'slider-ok') return cySliderCheck();
    if (a === 'after') { const St = cyStep(), s = cyS(St.id); if (s.done) return cyAfter(St, s); return; }
    if (a === 'clue-next' && c.ph === 'clue') return cyNext();
    if (a === 'turbo' && c.ph === 'open' && !c.timeUp) { c.ph = 'turbo'; c.last = null; cyInit(cyM().turbo); return render('#cyq'); }
    if (a === 'next' && (c.ph === 'open' || c.ph === 'half')) return cyToNext();
  });
  app.addEventListener('input', e => { const x = e.target; if (!CY || S.view !== 'mis' || !x || x.id !== 'cysrange') return; cySlide(Number(x.value)); });
  document.addEventListener('keydown', e => {
    if (!CY || S.view !== 'mis' || !S.run || !run().cy) return; const c = run().cy;
    if (c.peek) { if (e.key === 'Escape') { e.preventDefault(); cyPeek(false); } return; }
    if (e.target && e.target.closest && e.target.closest('input,textarea,select')) return;
    const St = c.ph === 'step' || c.ph === 'turbo' ? cyStep() : null;
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (c.ph === 'recall' && !c.rc || (St && St.kind === 'veeg' && !cyS(St.id).done))) {
      e.preventDefault(); const L0 = c.ph === 'recall' ? ['nee', 'ja'] : [St.left[0], St.right[0]]; const v = e.key === 'ArrowLeft' ? L0[0] : L0[1]; return c.ph === 'recall' ? cyRecall(v) : cyPick(v); }
    if (St && St.kind === 'kies' && !cyS(St.id).done && /^[1-9]$/.test(e.key)) { const B = St.buckets[Number(e.key) - 1]; if (B) { e.preventDefault(); cyPick(B[0]); } }
  });
  function cySwipe(v, card) { const c = run() && run().cy; if (!c) return; if (c.ph === 'recall') return cyRecall(v, card); return cyPick(v, card); }
  function cyLineDrop(row, bucket) { const St = cyStep(), s = cyS(St.id); if (!St || St.kind !== 'lijn' || s.done) return; s.line.pick = row; const mv = VORM.lineAct(St, s.line, 'put', bucket); if (mv) { VORM.lineUpdate(St, s.line, { p: 'cyl', act: 'cy-l', T: CYS.lineT }, mv); cyTone(1300, .04); saveRun(); } }
  // the mission clock: the text only (no render, so a tap or focus is never lost); a tick in the last 10 seconds; at 0:00 the time-up screen
  let cyLastSec = -1;
  function cyTick() {
    if (!CY || S.view !== 'mis' || !S.run || !run().cy) return; const c = run().cy; if (!c.endAt || c.timeUp || c.ph === 'open' || c.ph === 'half') { if (c.endAt && !c.timeUp && now() >= c.endAt) cyTimeUp(); return; }
    const left = Math.max(0, Math.ceil((c.endAt - now()) / 1000)), el = document.getElementById('cyclock');
    if (el && el.textContent !== mmssS(left * 1000)) { el.textContent = mmssS(left * 1000); const w = document.getElementById('cyclockw'); if (w) w.classList.toggle('low', left <= 30); }
    if (left <= 10 && left > 0 && left !== cyLastSec) cyTone(left <= 3 ? 1400 : 1000, .05); cyLastSec = left;
    if (left <= 0) cyTimeUp();
  }
  if (CY) setInterval(cyTick, 250);
  window.E18_CYCLI = CY ? Object.freeze({ state: () => S.run && JSON.parse(JSON.stringify({ view: S.view, ri: S.run.ri, cy: S.run.cy, digits: S.run.digits, lock: S.run.cyLock, first: S.run.first, half: S.run.half, done: S.run.done, std: S.run.std, bstars: S.run.bstars, hints: S.run.hints })), missions: XC.missions }) : undefined; // tests and screenshots only; nothing is sent
  // ===== Route 18 cycli end =====
