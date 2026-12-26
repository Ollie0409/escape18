  // ===== Route 18 cycli begin (structuurproef "Gok, kijk, doe", concept-afwijking 13, 20 Dec 2026) =====
  // Only with the lesson field `cycli` (route-18-cycli.json, made by tools/structuur-proef/maak_lesdata.py); without it nothing below runs.
  // Per case the pair first looks at the board (a briefing of about 2 minutes with one class guess, "Gok eerst"), then plays the mission here:
  // Weet je nog? (cases 2 to 4, not sent, as in v1.2), two tasks in the reusable forms (Veeg, Tijdlijn and Schuif from src/vormen; plus Kies, Tik
  // and Chat), the note with the digit, Turbo for fast pairs and Terugkijken (the briefing's summary card; it costs the star, like a hint).
  // A mission clock per case (cycli.missions[i].sec): at 0:00 the digit comes anyway (the lock goes half open) and the screen says to look at the
  // board, so nobody falls more than one mission behind. Fixes of 20 Dec 2026 (grade 73.4, MUSTs): a start code from the board opens each mission
  // and sets its clock to the board's (cyCode, offline); a hard stop to the end check 60 s after mission 4, the boss ends with the board's end screen;
  // the fake mail is the last step of mission 2 for every pair (no star, nothing sent); a coach round after the Turbo. Events keep the shapes of the existing puzzle types: answer {room, q, choice, first, tries,
  // hint, sec, right} and room {room, sec}; Veeg, Kies and Tijdlijn send a sort's choice (item-bucket ids), Tik a spot's (line ids), Chat a single's
  // (an option id), Schuif a number. No new event, no new field. The version in the events is this page's own build. The board (bord.html) has no
  // connection with the laptops. Progress is part of the run (saveRun), so a reload comes back to the same mission with the same clock.
  const CY = V13 && !!(RAW.cycli && Array.isArray(RAW.cycli.missions) && RAW.cycli.missions.length === RAW.rooms.length), XC = CY ? RAW.cycli : { missions: [] };
  const CY_BOSS_MIN = 28; // fallback without a start code of mission 4: minutes after the start check (minute 6), so the boss ends by about minute 34
  const CY_AFTER = Object.assign({ kastSec: 60, kastHalfSec: 30, kastGraceSec: 30, bossEndSec: 270, cutFromStartSec: 1440 }, XC.after || {}); // the board after mission 4: kast 1 min, end check at 30:00, boss to +4.5 min
  const CY_SLOT = 15; // seconds per start code on the board
  const CY_WAIT = 15; // seconds the field waits after three wrong start codes
  const CYQ = (() => { const n = Number(params.get('missie')); return Number.isFinite(n) && n >= 5 && n <= 900 ? n : 0; })(); // tests only: every mission n seconds
  const CYS = {
    zaakN: (i, n) => `Zaak ${i} van ${n}`, watchH: 'Kijk naar het bord',
    watchLead: 'Eerst een uitleg van ongeveer 2 minuten. Midden in de uitleg gok je mee: steek 1 of 2 vingers op.',
    start: i => `Start missie ${i}`, startNote: i => `Druk pas als het bord zegt: open zaak ${i}.`,
    codeL: 'Startcode van het bord', codeNote: 'De code staat op het bord als de missie begint. Hij verandert elke 15 seconden: elke code van het bord werkt.',
    codeBad: 'Deze code werkt niet. Kijk goed naar het bord en typ de code die daar nu staat. Klopt je klascode wel?', codeWait: 'Drie keer een foute code. Kijk goed naar het bord.', codeWaitN: n => `Je kunt het opnieuw proberen over ${n} seconden.`, codeAgain: 'Je kunt weer een code typen.',
    skipQ: (a, m) => { const n = Array.from({ length: m - a }, (x, i) => a + 1 + i); return `Je slaat missie ${n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' en ' + n[n.length - 1]} over. Zeker?`; }, skipNote: 'Het cijfer van die missies krijg je toch. Klopt de code niet? Ga dan terug en typ hem opnieuw.', skipYes: 'Ja, sla over', skipNo: 'Nee, typ de code opnieuw',
    klasIs: 'Klascode op deze laptop', klasEdit: 'Verkeerd? Pas de klascode aan', klasL: 'Klascode van het bord', klasSave: 'Bewaar klascode', klasBack: 'Terug', klasErr: 'Deze klascode klopt niet. Een klascode heeft 5 tekens: letters en cijfers. Kijk op het bord.', klasNone: 'Nog geen klascode. Typ de klascode van het bord.',
    klasNote: 'De startcode hoort bij de klascode. Staat de klascode hier anders dan op het bord, dan werkt de startcode niet. Je voortgang blijft staan.', klasHelp: 'Staat op het bord. 5 tekens.', klasStartErr: 'Typ de klascode van het bord. Een klascode heeft 5 tekens: letters en cijfers.', klasSaved: k => `Klascode is nu ${k}.`,
    tKlasL: 'Klascode van de laptops', tKlasGo: 'Toon de codes', tKlasErr: 'Deze klascode klopt niet. Een klascode heeft 5 tekens: letters en cijfers.', tCodesFor: k => `Startcodes voor klascode ${k} als het bord niet werkt (lees de code voor als de missie begint):`,
    codeShort: 'Typ de drie cijfers van het bord.', codePlay: c => `Speeltest zonder bord: de startcode is ${c}.`, codeSkip: (a, m) => `Deze code hoort bij missie ${m + 1}. ` + (m - a === 1 ? `Zaak ${a + 1} is voorbij: het cijfer krijg je toch.` : m - a === 2 ? `Zaak ${a + 1} en ${m} zijn voorbij: de cijfers krijg je toch.` : `Zaak ${a + 1} tot en met ${m} zijn voorbij: de cijfers krijg je toch.`),
    freeK: 'Pas op · zonder ster', freeTodo: 'Eerst nog dit: Fenna stuurt een mail door. Zie jij wat er niet klopt?', freeTodoShort: 'Eerst nog dit, 30 seconden: Fenna stuurt een mail door.', freeGo: 'Bekijk de mail',
    freeSeen: 'De tijd is op, maar lees dit nog even. Fenna stuurt een mail door: \'Moet ik hier inloggen?\' Drie dingen verraden dat hij nep is. Lees ze, en wat je doet.',
    coachK: 'Coach-ronde', coachH: 'Klaar? Word coach.', coachHelp: 'Zit een tweetal naast je vast? Help ze. Vraag alleen: welke regel? Welke kaart? Zeg nooit het antwoord.',
    coachTalk: 'Niemand vast? Praat samen:', coachMake: 'Of verzin samen een nieuwe kaart voor deze zaak: een verzonnen leerling, en klopt het of klopt het niet? Schrijf hem op. Misschien kiest je docent hem straks.',
    timeH: 'Tijd! Kijk naar het bord: de eindcheck.', timeNext: 'Nu de eindcheck: dezelfde soort vragen als aan het begin. Neem rustig de tijd.',
    moreQ: 'Nog twee vragen (mag je overslaan)',
    tCodes: 'Startcodes als het bord niet werkt (lees de code voor als de missie begint):', tCodesNone: 'Startcodes: start eerst de les, dan staan ze hier.',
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
    // afwijking 18 (24 Dec 2026): the next class, and the help that is right for this lesson (the class code is needed here: an empty box is refused)
    nextWhy: 'Komt er een volgende klas? Tik eerst op deze knop, anders tellen twee klassen als één.',
    askH: 'Dezelfde klas of een nieuwe klas?', askText: (c, time) => `Op deze computer staat nog een les${time ? ` van ${time} uur` : ''}, met klascode <b class="t-url">${c}</b>.`, askNew: 'Nieuwe klas: nieuwe klascode', askSame: 'Dezelfde klas: ga verder',
    askWhy: 'Gebruikt een nieuwe klas de oude code? Dan tellen twee klassen als één.',
    stopBoard: ['Tik op We stoppen, onderaan je scherm.', 'Tik dan op Naar de eindcheck.', 'Maak de eindcheck en daarna je plan.'],
    probs: { join: ['Leerlingen komen niet in de les', ['Laat ze de korte link precies overtypen. Of laat ze de QR-code scannen.', 'Klopt de klascode niet? Laat ze de QR-code of de lange link bij de QR-code gebruiken. Daar zit de klascode al in. Het vak mag niet leeg blijven: de startcodes van het bord horen bij de klascode.', 'Werkt de link op één laptop niet? Laat dat tweetal meedoen met een ander tweetal: met z\'n vieren op één scherm.']],
      typo: ['Een tweetal typte de klascode verkeerd', ['De klascode staat bovenaan bij de startcheck en op elk scherm Kijk naar het bord. Laat het tweetal die vergelijken met het bord.', 'Klopt hij niet? Laat het op het scherm Kijk naar het bord tikken op Verkeerd? Pas de klascode aan. De voortgang blijft staan.', 'Met een verkeerde klascode werkt de startcode van het bord vaak niet: de laptop weigert hem, of vraagt of het tweetal een missie wil overslaan. De antwoorden tellen dan niet mee in de klasresultaten.', 'De klascode heeft geen letter O en geen cijfer 0. Typ hem in hoofdletters zonder spaties.']] },
    qsPlan: ['plan', 'Lees de A4 Gok, kijk, doe', 'Eén A4: wat u per minuut doet en welke toets op het klasbord. Ongeveer 3 minuten.'],
    qsBoard: ['board', 'Start de les en open het klasbord', 'Kies Ja of Nee bij de vraag over delen en tik op Start de les. Open dan het klasbord: het toont de klascode en bij elke missie de startcode.'],
    qsPrint: ['print', 'Print de strookjes', 'Mijn volgende stap, 4 per A4: één per leerling. Leg ze vooraf bij de laptops.']
  };
  if (CY) { const t13 = t; t = (k, ...a) => k === 'klasHelp' ? CYS.klasHelp : k === 'klasErr' ? CYS.klasStartErr : k === 'accRules' ? CYS.rules : k === 'v13TimeH' ? CYS.timeH : k === 'v13TimeNext' ? CYS.timeNext : k === 'stopBoard' ? CYS.stopBoard : k === 'probs' ? t13(k, ...a).map(x => CYS.probs[x[0]] ? [x[0], ...CYS.probs[x[0]]] : x) : k === 'qsSteps' ? t13(k, ...a).map(x => x[0] === 'plan' ? CYS.qsPlan : x[0] === 'board' ? CYS.qsBoard : x[0] === 'print' ? CYS.qsPrint : x) : t13(k, ...a); document.documentElement.classList.add('cy'); }
  const cyM = i => XC.missions[i == null ? run().ri : i], cyRoom = i => L.rooms[i == null ? run().ri : i];
  const cyStep = () => { const c = run().cy, M = cyM(); return c.ph === 'turbo' ? M.turbo : c.ph === 'free' ? M.free : M.steps[c.k]; };
  // ----- the start code (MUST 1): offline, nothing sent. The board shows it when a mission starts; it comes from the class code (the seed: on the board
  // and on every laptop), the mission number and the 15-second slot of the board's mission clock, and every slot of a mission has its own code. The
  // laptop finds the slot of a typed code and starts its mission clock at the board's time left (within 15 s). A code of a later mission opens that
  // mission; the missions in between are over (their digit comes, no event). bord.js has the same cyCode; test/run-bord.mjs compares the two.
  const cySeed = () => { const k = String((S.run && S.run.klas) || S.klas || T.code || '').toUpperCase(); return /^[A-Z0-9]{5}$/.test(k) && k !== 'GEEN' ? k : ''; };
  // MUST 3 (grade 74.5): a one-digit typo of a start code never gives another valid code. The code words are the 90 numbers abc with a from 1 to 9 and
  // (a + b + c) a multiple of 10: two of them always differ in at least 2 digits. Every class code puts them in its own order (a hash of the class
  // code), and mission n takes slots n-1 times 22 to n times 22 minus 1 (4 x 22 = 88 of the 90), so no two codes of a class are the same. bord.js has the same.
  const CY_CAP = 22; // slots (of 15 s) per mission: the board uses at most 17 of them (240 s)
  const cyHash = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const cyWordsMemo = {};
  function cyWords(seed) { if (cyWordsMemo[seed]) return cyWordsMemo[seed]; const w = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) w.push(a * 100 + b * 10 + (10 - (a + b) % 10) % 10);
    return (cyWordsMemo[seed] = w.map(x => [cyHash(`e18|${seed}|${x}`), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(x => x[1])); }
  function cyCode(seed, n, slot) { const W = cyWords(seed), k = ((slot % CY_CAP) + CY_CAP) % CY_CAP; return W[((n - 1) * CY_CAP + k) % W.length]; }
  const cySecOf = m => CYQ || XC.missions[m].sec || 240;
  function cyFind(code) { const r = run(), seed = cySeed(), c = Number(code);
    for (let m = r.ri; m < XC.missions.length; m++) { const max = Math.min(CY_CAP - 1, Math.ceil(cySecOf(m) / CY_SLOT) + 3); for (let k = 0; k <= max; k++) if (cyCode(seed, m + 1, k) === c) return { m, slot: k }; }
    return null; }
  // MUST 3: the end of the escape and of the boss follow the board after mission 4 (its clock comes from the start code), else the start check
  const cyBossEnd = () => { const r = S.run; return !r || !r.t0 ? now() + 600000 : r.cyM4End ? r.cyM4End + CY_AFTER.bossEndSec * 1000 : r.t0 + CY_BOSS_MIN * 60000; };
  const cyCutAt = () => { const r = S.run; if (!r || !r.t0) return 0; const last = (r.cyLock || [])[XC.missions.length - 1]; // a pair that did not finish mission 4 goes sooner
    const grace = S.view === 'lock' && last === 'open' ? CY_AFTER.kastGraceSec : 0; // typing the code of the cabinet: a little longer
    return r.cyM4End ? r.cyM4End + (last === 'half' ? CY_AFTER.kastHalfSec : CY_AFTER.kastSec + grace) * 1000 : r.t0 + (CY_AFTER.cutFromStartSec + grace) * 1000; };
  const cyS = id => { const c = run().cy; return c.st[id] || (c.st[id] = {}); };
  const cyBoardHref = () => 'bord.html' + (T.code && !T.ask && LOG.validCode(T.code) ? '?klas=' + encodeURIComponent(T.code) : '');
  function cyLive(x) { let el = document.getElementById('cylive'); if (!el) { el = document.createElement('p'); el.id = 'cylive'; el.className = 'sr'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); } el.textContent = ''; setTimeout(() => { el.textContent = x; }, 60); }
  function cyTone(f, d) { if (!v13SndOn) return; const ac = v13Audio(); if (!ac) return; try { if (ac.state === 'suspended') ac.resume(); const t0 = ac.currentTime + .01, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = 'square';
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.05, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) { /* no sound here */ } }

  // ----- flow: start check -> brief 1 -> mission 1 -> ... -> mission 4 -> the cabinet (v1.2) -> end check -> boss -> end screen (v1.3) -----
  function cyAfterStart() { const r = run(); r.t0 = now(); r.cyLock = L.rooms.map(() => null); cyToBrief(0); }
  function cyToBrief(i, banner) {
    const r = run(); r.ri = i; r.qi = 0; r.q = null; r.cy = { m: i, ph: 'watch', k: 0, st: {}, endAt: 0, t0: 0, timeUp: false, peek: false, peeked: {}, pts: 0, turbo: '', rc: null, last: null, banner: banner || '' };
    S.view = 'brief'; render('#cyh2');
  }
  function cyStart(code) {
    let r = run(), c = r.cy; if (!c || c.ph !== 'watch' || c.skipAsk) return;
    const x = String(code || '').replace(/\D/g, ''); if (c.codeWait && now() < c.codeWait) return render('#cycode', true);
    if (c.codeWait) { c.codeWait = 0; c.codeMsg = ''; } // the 15 seconds are over (cyUnlock runs every 250 ms; this is the same check)
    if (x.length !== 3) { c.codeMsg = CYS.codeShort; return render('#cycodeerr', true); }
    const hit = cyFind(x);
    if (!hit) { c.codeErr = (c.codeErr || 0) + 1; c.codeMsg = c.codeErr >= 3 ? CYS.codeWait : CYS.codeBad; if (c.codeErr >= 3) { c.codeWait = now() + CY_WAIT * 1000; c.codeErr = 0; } v13Snd('wrong'); return render('#cycodeerr', true); }
    if (hit.m > r.ri) { c.skipAsk = { m: hit.m, slot: hit.slot, at: now() }; c.codeMsg = ''; c.codeErr = 0; return render('#cyskip', true); } // MUST 3: never skip silently
    cyBegin(hit, 0);
  }
  // The pair confirmed a code of a later mission ("Je slaat missie X over. Zeker?"), or went back.
  function cySkip(yes) {
    const r = run(), c = r.cy; if (!c || !c.skipAsk) return; const a = c.skipAsk; c.skipAsk = null;
    if (!yes || !(a.m > r.ri)) { c.codeMsg = ''; return render('#cycode', true); }
    cyBegin({ m: a.m, slot: a.slot }, now() - (a.at || now()));
  }
  // MUST 1: the 15 seconds of the lock are over: the field and the button come back (also after a reload: the end time is part of the run)
  let cyWaitTimer = 0;
  function cyUnlock() {
    cyWaitTimer = 0; const r = S.run, c = r && r.cy; if (!c || !c.codeWait) return; if (now() < c.codeWait) return cyArmWait();
    c.codeWait = 0; c.codeMsg = ''; saveRun(); if (S.view !== 'brief') return;
    const inp = document.getElementById('cycode'), btn = document.getElementById('cystart'); if (inp) inp.disabled = false; if (btn) btn.disabled = false; // no render: a pupil who is changing the class code keeps what was typed
    ['cywait', 'cycodeerr'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); }); if (inp && (!document.activeElement || document.activeElement === document.body)) inp.focus({ preventScroll: true }); cyLive(CYS.codeAgain);
  }
  function cyArmWait() { clearTimeout(cyWaitTimer); cyWaitTimer = 0; const c = S.run && S.run.cy; if (!c || !c.codeWait) return; cyWaitTimer = setTimeout(cyUnlock, Math.max(0, c.codeWait - now()) + 20); }
  function cyBegin(hit, elapsed) {
    let r = run(), c = r.cy; elapsed = Math.max(0, Math.min(120000, elapsed || 0));
    if (hit.m > r.ri) { const a = r.ri; for (let k = a; k < hit.m; k++) { if (r.digits[k] == null) r.digits[k] = L.rooms[k].digit; r.cyLock[k] = r.cyLock[k] || 'half'; } cyToBrief(hit.m, CYS.codeSkip(a, hit.m)); r = run(); c = r.cy; }
    const M = cyM();
    c.t0 = now(); c.endAt = c.t0 + (CYQ || Math.max(CY_SLOT, cySecOf(r.ri) - hit.slot * CY_SLOT - CY_SLOT / 2)) * 1000 - (CYQ ? 0 : elapsed); /* CYQ: tests only */ c.slot = hit.slot; r.roomT0 = c.t0 - elapsed; c.ph = M.recall ? 'recall' : 'step'; c.k = 0; c.codeMsg = ''; c.codeErr = 0; c.codeWait = 0; c.skipAsk = null;
    if (r.ri === XC.missions.length - 1) r.cyM4End = c.endAt;
    if (!M.recall) cyInit(M.steps[0]); S.view = 'mis'; v13Snd('unlock'); render(c.banner ? '#cybanner' : '#cyq');
  }
  // MUST 2: the class code on this laptop. The pair can change it on the screen where the start code is typed; the run (session, digits, locks, clocks) stays.
  function cyKlasSave(v) {
    const r = run(), c = r.cy; if (!c) return; v = String(v || '').trim().toUpperCase();
    if (!LOG.validCode(v)) { c.klasErr = true; c.klasTyped = v; return render('#cyklasin', true); }
    const other = v !== cySeed(); r.klas = v; S.klas = v; c.klasEdit = false; c.klasErr = false; c.klasTyped = ''; c.klasSaved = v;
    if (other) { c.codeMsg = ''; c.codeErr = 0; c.codeWait = 0; c.skipAsk = null; } // saving the same class code changes nothing: the 15 seconds, the count and the skip question stay
    try { const u = new URL(location.href); if (u.searchParams.has('klas')) { u.searchParams.set('klas', v); history.replaceState(null, '', u.pathname + u.search + u.hash); } } catch (e) { /* no history here */ } // a reload keeps this run
    saveRun(); render(c.skipAsk ? '#cyskip' : '#cycode', true); cyLive(CYS.klasSaved(v));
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
    if (St.free) { s.star = null; return; } // MUST 5: the fake mail for every pair, as in v1.3: no star, no count, nothing sent
    const star = right && !hint ? (tries === 1 ? 1 : tries === 2 ? 0.5 : 0) : 0; s.star = star;
    r.done = (r.done || 0) + 1; if (!bonus) r.std = (r.std || 0) + 1;
    if (star === 1) { r.first = (r.first || 0) + 1; if (bonus) r.bstars = (r.bstars || 0) + 1; } else if (star === 0.5) { r.half = (r.half || 0) + 1; if (bonus) r.bhalf = (r.bhalf || 0) + 1; }
    c.pts = (c.pts || 0) + star;
    plog('answer', Object.assign({ room: cyRoom().id, q: St.id }, s.firstChoice !== undefined ? { choice: s.firstChoice } : {}, { first: !!right && tries === 1, tries: Math.min(20, tries), hint, sec: Math.min(86400, s.sec), right: !!right }));
  }
  function cyAfter(St, s) { // after a task: its result goes on top of the next screen
    const r = run(), c = r.cy, M = cyM(); c.banner = ''; c.last = { ok: s.right, text: s.fb && s.fb.text ? s.fb.text : '', star: s.star, bonus: c.ph === 'turbo', free: !!St.free };
    if (c.ph === 'free') { c.ph = c.timeUp ? 'half' : 'open'; c.freeTodo = ''; c.last = null; return render('#cyh2'); } // after the mail: back to the open or half lock
    if (c.ph === 'turbo') { c.turbo = 'done'; c.ph = 'open'; return render('#cyh2'); }
    if (c.k === M.clueAfter) { cyDigit(); c.ph = 'clue'; return render('#cyclue'); }
    cyNext();
  }
  function cyNext() { const c = run().cy, M = cyM(); if (c.k + 1 < M.steps.length) { c.k++; c.ph = 'step'; cyInit(M.steps[c.k]); render('#cyq'); } else cyOpen(); }
  function cyOpen() { const r = run(), c = r.cy, F = cyM().free; c.ph = 'open'; r.cyLock[r.ri] = 'open'; if (F && !(c.st[F.id] && c.st[F.id].done)) c.freeTodo = F.id; // MUST 5: the mail for every pair, before the Turbo
    cyDigit(); r.roomSec[r.ri] = Math.round((now() - r.roomT0) / 1000); v13Snd('open'); render('#cyh2'); }
  function cyDigit() { const r = run(), i = r.ri, R = cyRoom(); if (r.digits[i] != null) return; r.digits[i] = R.digit; r.roomSec[i] = Math.round((now() - r.roomT0) / 1000); plog('room', { room: R.id, sec: r.roomSec[i] }); LOG.flush(); v13Snd('unlock'); }
  function cyTimeUp() {
    const r = run(), c = r.cy; if (!c || c.timeUp || S.view !== 'mis') return; c.timeUp = true; c.peek = false;
    if (c.ph === 'open' || c.ph === 'turbo' || c.ph === 'free') c.ph = 'open'; else { cyDigit(); r.cyLock[r.ri] = 'half'; c.ph = 'half'; }
    const F = cyM().free; if (F && !(c.st[F.id] && c.st[F.id].done)) { c.freeTodo = F.id; c.freeShort = true; } // MUST 5: the mail still comes; after the time as a short read (signs shown)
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
    return cyHead() + `<section class="card cy-watch">${c && c.banner ? `<p class="cy-banner" id="cybanner" role="status" tabindex="-1">${esc(c.banner)}</p>` : ''}
      <div class="cy-eye" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></div>
      <h2 id="cyh2" tabindex="-1">${CYS.watchH}</h2><p class="cy-big">${CYS.watchLead}</p>${M.watch ? `<p class="cy-cue">${esc(M.watch)}</p>` : ''}${story}
      ${cyCodeForm(i)}</section>`;
  }
  function cyKlasBlock() { // MUST 2: which class code this laptop holds, and a way to change it without losing the run
    const r = run(), c = r.cy, k = cySeed(), edit = c.klasEdit || !k;
    if (!edit) return `<p class="cy-klas" id="cyklas">${esc(CYS.klasIs)}: <b class="t-url" id="cyklasv">${esc(k)}</b> <button type="button" class="btn ghost small" data-cy="klas-edit" id="cyklasedit">${esc(CYS.klasEdit)}</button></p>${c.klasSaved ? `<p class="note" id="cyklassaved" role="status">${esc(CYS.klasSaved(c.klasSaved))}</p>` : ''}`;
    return `<form class="cy-klasf" data-cyform="klas" novalidate><label for="cyklasin" class="cy-codel">${esc(CYS.klasL)}</label><p class="note" id="cyklasnote">${esc(k ? CYS.klasNote : CYS.klasNone)}</p>
      <div class="row"><input id="cyklasin" name="cyklasin" class="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(c.klasTyped != null && c.klasTyped !== '' ? c.klasTyped : k)}" aria-describedby="cyklasnote${c.klasErr ? ' cyklaserr' : ''}"${c.klasErr ? ' aria-invalid="true"' : ''}>
      <button type="submit" class="btn esc-go" id="cyklassave">${esc(CYS.klasSave)}</button>${k ? `<button type="button" class="btn ghost" data-cy="klas-back" id="cyklasback">${esc(CYS.klasBack)}</button>` : ''}</div>${c.klasErr ? `<p class="err" role="alert" id="cyklaserr">${esc(CYS.klasErr)}</p>` : ''}</form>`;
  }
  function cySkipBlock() { // MUST 3: a code of a later mission asks first
    const r = run(), a = r.cy.skipAsk;
    return `<div class="cy-skip" id="cyskip" tabindex="-1" role="group" aria-labelledby="cyskipq"><p class="cy-skipq" id="cyskipq"><b>${esc(CYS.skipQ(r.ri, a.m))}</b></p><p class="note">${esc(CYS.skipNote)}</p>
      <div class="row"><button type="button" class="btn esc-go" data-cy="skip-no" id="cyskipno">${esc(CYS.skipNo)}</button><button type="button" class="btn ghost" data-cy="skip-yes" id="cyskipyes">${esc(CYS.skipYes)}</button></div></div>`;
  }
  const cyWaitLeft = c => c && c.codeWait ? Math.max(0, Math.ceil((c.codeWait - now()) / 1000)) : 0;
  function cyCodeForm(i) {
    const c = run().cy; if (c && c.codeWait && c.codeWait - now() > CY_WAIT * 1000) c.codeWait = now() + CY_WAIT * 1000; // a clock that jumped back never makes the wait longer than 15 s
    const wait = c && c.codeWait && now() < c.codeWait, msg = wait ? CYS.codeWait : c && c.codeMsg;
    if (c && c.skipAsk) return cyKlasBlock() + cySkipBlock();
    return cyKlasBlock() + `<form class="cy-code" data-cyform="code" novalidate><label for="cycode" class="cy-codel">${esc(CYS.codeL)}</label><div class="row"><input id="cycode" name="cycode" class="cy-codein" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" spellcheck="false" aria-describedby="cycodenote"${wait ? ' disabled' : ''}>
      <button type="submit" class="btn esc-go big" id="cystart"${wait ? ' disabled' : ''}>${esc(CYS.start(i + 1))}</button></div>${msg ? `<p class="err" role="alert" id="cycodeerr">${esc(msg)}</p>` : ''}${wait ? `<p class="note cy-waitn" id="cywait">${esc(CYS.codeWaitN('\u0001')).replace('\u0001', `<b id="cywaitn">${cyWaitLeft(c)}</b>`)}</p>` : ''}<p class="note" id="cycodenote">${esc(CYS.codeNote)}</p>
      ${SPEELTEST ? `<p class="note" id="cycodeplay">${esc(CYS.codePlay(cyCode(cySeed(), i + 1, 0)))}</p>` : ''}</form>`;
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
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${esc(St.title)}</h2><p class="cy-lead">${esc(s.short ? CYS.freeSeen : St.lead)}</p>${cyFb(s.fb)}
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
      ${VORM.sliderHtml(St, s.v, CYSO())}${s.done ? VORM.sliderReveal(St, s.v, CYSO()) : ''}<div class="row">${s.done ? cyNextBtn() : `<button type="button" class="btn esc-go" data-cy="slider-ok">${CYS.check}</button>`}</div>`;
  }
  function cyTask(St) { const s = cyInit(St); return St.kind === 'veeg' || St.kind === 'kies' ? cyVeegBody(St, s) : St.kind === 'lijn' ? cyLijnBody(St, s) : St.kind === 'tik' ? cyTikBody(St, s) : St.kind === 'chat' ? cyChatBody(St, s) : cySchuifBody(St, s); }
  const cyLast = c => c.last ? `<p class="cy-fb ${c.last.ok ? 'ok' : 'no'}" id="cyfb" tabindex="-1"><b>${c.last.ok ? CYS.ok : CYS.no}</b> ${esc(c.last.text || '')}${c.last.free ? '' : ` <span class="cy-star">${esc((c.last.bonus ? CYS.bonusStar : CYS.star)(c.last.star))}</span>`}</p>` : '';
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
    const turbo = !half && !c.timeUp && !c.freeTodo && M.turbo && c.turbo !== 'done' ? `<section class="cy-turbo"><p>${CYS.turboLead}</p><button type="button" class="btn esc-go" data-cy="turbo" id="cyturbo">${CYS.turboGo}</button></section>` : '';
    const free = c.freeTodo ? `<section class="cy-turbo cy-free"><p>${esc(half ? CYS.freeTodoShort : CYS.freeTodo)}</p><button type="button" class="btn esc-go" data-cy="free" id="cyfree">${esc(CYS.freeGo)}</button></section>` : '';
    const talk = (R.discuss || [])[0], coach = !half && c.turbo === 'done' && !c.timeUp ? `<section class="cy-coach" id="cycoach" aria-labelledby="cycoachh"><p class="cy-k">${esc(CYS.coachK)}</p><h3 id="cycoachh">${esc(CYS.coachH)}</h3><ul><li>${esc(CYS.coachHelp)}</li>${talk ? `<li>${esc(CYS.coachTalk)} <b>${esc(talk)}</b></li>` : ''}<li>${esc(CYS.coachMake)}</li></ul></section>` : '';
    return (c.ph === 'open' ? cyLast(c) : '') + `<div class="cy-lockbig ${half ? 'half' : 'open'}" aria-hidden="true">${LOCK_O}</div><h2 id="cyh2" tabindex="-1">${esc(h)}</h2>
      <p class="cy-big">${half ? esc(CYS.halfLead) : esc(CYS.digitLine)} <b class="cy-digit">${esc(R.digit)}</b>${half ? '' : ` <span class="cy-pts">· ${esc(CYS.starsHere)} ${esc(fmtPts(c.pts || 0))}</span>`}</p>
      ${free}${v13NoteGoal(R)}${remText2 ? `<div class="cy-keep"><p class="cy-k">${CYS.remember}</p><p>${esc(remText2)}</p></div>` : ''}${turbo}${coach}
      <p class="cy-wait">${esc(last ? CYS.waitKast : CYS.wait(i + 2))}</p>${free ? '' : `<div class="row"><button type="button" class="btn ${turbo ? 'ghost' : 'esc-go'}" data-cy="next" id="cynext">${esc(last ? CYS.toKast : CYS.toNext(i + 2))}</button></div>`}`;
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
      : c.ph === 'turbo' ? `<p class="cy-turbok">${CYS.turboK}</p>` + cyTask(cyStep()) : c.ph === 'free' ? `<p class="cy-turbok">${esc(CYS.freeK)}</p>` + cyTask(cyStep()) : '';
    return cyHead() + `<section class="card cy-mis cy-ph-${c.ph}">${c.banner ? `<p class="cy-banner" id="cybanner" role="status" tabindex="-1">${esc(c.banner)}</p>` : ''}${c.ph === 'half' || c.ph === 'open' || c.ph === 'free' ? '' : cyStepper()}${body}</section>${c.peek ? cyPeekHtml() : ''}`;
  }
  // MUST 3: the goals to tick on step 2 of the end screen (in v1.3 they are on step 1), so step 1 is short: rank, the feedback taps, the checks
  function cyGoalsCard(r) {
    const G = X13.goals || [], tk = r.v13tick || {}; if (!G.length) return '';
    return `<section class="card esc-wide v13-tickcard" aria-labelledby="v13tickh"><h2 class="h3" id="v13tickh">${esc(t('v13TickH'))}</h2><ul class="v13-ticks">${G.map((g, i) => { const done = v13GoalDone(g, r), ix = (g.rooms || []).map(id => L.rooms.findIndex(R => R.id === id)), got = ix.filter(k => k >= 0 && r.digits[k] != null).map(k => k + 1).join(' en ');
      return `<li><label class="v13-tk"><input type="checkbox" data-v13tick="${esc(g.id || String(i))}"${tk[g.id || String(i)] ? ' checked' : ''}><span><b>${esc(g.text)}</b><small class="${done ? 'ok' : ''}">${esc(done ? t('v13Practiced', got) : got ? t('v13Part', got) : t('v13NotPracticed'))}</small></span></label></li>`; }).join('')}</ul></section>`;
  }
  // afwijking 18: one button for the next class, first on the teacher screen (the same t-new that stood far below), and the question when the screen
  // opens, or comes back into view, with a class code that is finished. No code, link or start code to copy before the answer. Nothing is sent.
  const cyNextBlock = () => !T.code ? '' : `<div class="cy-next" id="tnext"><p>${esc(CYS.nextWhy)}</p><button class="btn ${T.stopped ? 'esc-go' : 'ghost'}" data-act="t-new">${t('newCode')}</button></div>`;
  const cyAskBlock = () => `<section class="t-stop cy-ask" id="task" aria-labelledby="taskh"><h2 id="taskh" tabindex="-1">${esc(CYS.askH)}</h2><p>${CYS.askText(esc(T.code), T.askAt ? hhmm(new Date(T.askAt)).replace(':', '.') : '')}</p>
      <div class="row"><button class="btn esc-go big" data-act="t-new" id="tasknew">${esc(CYS.askNew)}</button><button class="btn ghost" data-act="t-same" id="tasksame">${esc(CYS.askSame)}</button></div><p class="note">${esc(CYS.askWhy)}</p></section>`;
  document.addEventListener('visibilitychange', () => { if (CY && document.visibilityState === 'visible' && (S.view === 'teacher' || S.view === 'proj') && !T.ask && cyOld()) { T.ask = true; T.askAt = tsAt(); render('#taskh'); } });
  const cyKlasTag = () => cySeed() ? `<p class="cy-klastag">${t('klasLabel')} <b>${esc(cySeed())}</b></p>` : ''; // on the start check and the end check; the brief screens have cyKlasBlock
  function cyTeacherCard() {
    return `<section class="t-card cy-tcard" id="cybord">${cyNextBlock()}<h2>${esc(CYS.tBoardH)}</h2><p>${esc(CYS.tBoardText)}</p><div class="row"><a class="btn esc-go" href="${esc(cyBoardHref())}" target="_blank" rel="noopener" id="cybordlink">${esc(CYS.tBoardBtn)}</a>
      <a class="btn ghost" href="docent-a4.pdf" target="_blank" rel="noopener">${esc(CYS.tBoardA4)}</a><a class="btn ghost" href="voorleesscript.html" target="_blank" rel="noopener">${esc(CYS.tBoardScript)}</a></div><p class="note">${esc(CYS.tBoardNote)}</p>
      ${cyTeacherCodes()}</section>`;
  }
  // MUST 2: the fallback start codes for any valid class code (the class code of this lesson, or one typed here, e.g. when a pair's laptop holds another one)
  let cyTK = { v: '', err: false };
  function cyTeacherCodes() {
    const own = T.code && LOG.validCode(T.code) ? String(T.code).toUpperCase() : '', typed = cyTK.v && !cyTK.err ? cyTK.v : '', k = typed || own;
    const list = k ? `${esc(CYS.tCodesFor(k))} ${XC.missions.map((M, i) => `missie ${i + 1}: <b>${cyCode(k, i + 1, 0)}</b>`).join(' · ')}` : esc(CYS.tCodesNone);
    return `<p class="note" id="cycodes">${list}</p><form class="cy-tk" data-cyform="tcodes" novalidate><label for="cytklas" class="note">${esc(CYS.tKlasL)}</label> <input id="cytklas" name="cytklas" class="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(cyTK.v || own)}"${cyTK.err ? ' aria-invalid="true" aria-describedby="cytklaserr"' : ''}>
      <button type="submit" class="btn ghost small" id="cytkgo">${esc(CYS.tKlasGo)}</button>${cyTK.err ? `<p class="err" role="alert" id="cytklaserr">${esc(CYS.tKlasErr)}</p>` : ''}</form>`;
  }
  function cyWaitTick() { // MUST 1: the visible countdown of the lock, and the unlock at its end
    const c = S.run && S.run.cy; if (!c || !c.codeWait || S.view !== 'brief') return; if (now() >= c.codeWait) return cyUnlock();
    const el = document.getElementById('cywaitn'), n = String(cyWaitLeft(c)); if (el && el.textContent !== n) el.textContent = n;
  }
  function cyPost(v) { // after a render: the slider and its reveal need their positions (CSSOM; no inline style attributes under the CSP)
    if (v === 'brief') cyArmWait();
    if (v === 'mis') VORM.sliderPlace(app);
  }

  // ----- input: taps, keys, the swipe and the drag (the drag handlers are the boss's, see VORM.swipeInit and VORM.lineInit) -----
  document.addEventListener('click', e => {
    if (!CY || !S.run || (S.view !== 'brief' && S.view !== 'mis')) return; const b = e.target.closest && e.target.closest('[data-cy],[data-act^="cy-"]'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true' || b.disabled) return;
    const a = b.dataset.cy || b.dataset.act, v = b.dataset.v, c = run().cy; if (!c) return;
    if (S.view === 'brief') { // the start code screen: change the class code, confirm or cancel a skip
      if (a === 'klas-edit') { c.klasEdit = true; c.klasSaved = ''; c.klasErr = false; c.klasTyped = ''; return render('#cyklasin', true); }
      if (a === 'klas-back') { c.klasEdit = false; c.klasErr = false; c.klasTyped = ''; return render('#cycode', true); }
      if (a === 'skip-yes') return cySkip(true);
      if (a === 'skip-no') return cySkip(false);
      return;
    }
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
    if (a === 'free' && (c.ph === 'half' || c.ph === 'open') && c.freeTodo) { c.ph = 'free'; c.last = null; const St = cyStep(), s2 = cyInit(St);
      if (c.freeShort) { s2.done = true; s2.shown = true; s2.on = St.correct.slice(); s2.fb = null; s2.short = true; } // after the time: the signs shown, read and go
      return render('#cyq'); }
    if (a === 'next' && (c.ph === 'open' || c.ph === 'half')) return cyToNext();
  });
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('form[data-cyform]'); if (!f || !CY) return; const k = f.dataset.cyform;
    if (k === 'tcodes') { e.preventDefault(); const v = String((f.querySelector('#cytklas') || {}).value || '').trim().toUpperCase(); cyTK = { v, err: !LOG.validCode(v) }; return render('#cytklas', true); }
    if (S.view !== 'brief' || !S.run) return; e.preventDefault();
    if (k === 'code') cyStart((f.querySelector('#cycode') || {}).value); else if (k === 'klas') cyKlasSave((f.querySelector('#cyklasin') || {}).value); });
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
  function cyCut() { // MUST 3: when the board starts the end check, every pair still before the cabinet goes there (Tijd!, the lock event of We stoppen)
    const r = S.run; if (!CY || !r || !r.t0 || r.timeOut || r.kastSec != null || !['brief', 'mis', 'lock'].includes(S.view)) return;
    const at = cyCutAt(); if (!at || now() < at) return;
    if (r.cy) r.cy.peek = false; r.timeOut = true; r.stopAsk = false; r.prevView = S.view; r.lockErr = false; r.lockVals = null; S.view = 'stop'; render('#stoph'); v13Snd('time');
  }
  function cyTick() {
    cyCut(); cyWaitTick();
    if (!CY || S.view !== 'mis' || !S.run || !run().cy) return; const c = run().cy; if (!c.endAt || c.timeUp || c.ph === 'open' || c.ph === 'half') { if (c.endAt && !c.timeUp && now() >= c.endAt) cyTimeUp(); return; }
    const left = Math.max(0, Math.ceil((c.endAt - now()) / 1000)), el = document.getElementById('cyclock');
    if (el && el.textContent !== mmssS(left * 1000)) { el.textContent = mmssS(left * 1000); const w = document.getElementById('cyclockw'); if (w) w.classList.toggle('low', left <= 30); }
    if (left <= 10 && left > 0 && left !== cyLastSec) cyTone(left <= 3 ? 1400 : 1000, .05); cyLastSec = left;
    if (left <= 0) cyTimeUp();
  }
  if (CY) setInterval(cyTick, 250);
  window.E18_CYCLI = CY ? Object.freeze({ state: () => S.run && JSON.parse(JSON.stringify({ view: S.view, ri: S.run.ri, cy: S.run.cy, digits: S.run.digits, lock: S.run.cyLock, first: S.run.first, half: S.run.half, done: S.run.done, std: S.run.std, bstars: S.run.bstars, hints: S.run.hints, m4End: S.run.cyM4End || 0, cutAt: cyCutAt(), bossEnd: cyBossEnd() })), missions: XC.missions, code: (n, slot, seed) => cyCode(seed == null ? cySeed() : seed, n, slot || 0), find: c => cyFind(c), seed: () => cySeed() }) : undefined; // tests and screenshots only; nothing is sent
  // ===== Route 18 cycli end =====
