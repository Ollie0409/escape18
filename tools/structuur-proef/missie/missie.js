// Missie 1 "De routekaart": de laptopmissie na de klasbriefing van zaak 1 (structuurproef "Gok, kijk, doe", concept).
// Leerlingen passen toe wat de briefing uitlegde: 1 Veeg (6 kaarten uit de inbox), 2 Tijdlijn (de route van Lina), Turbo (fabels, bonus).
// Vormen uit src/vormen (branch claude/boss-interactie, 6ccc81d), ongewijzigd gekopieerd. Feiten en antwoorden uit zaak 1 van route-18.json
// (z1a-inbox, z1b-route, z1c-fabels, remember, digit 4). Deze pagina verstuurt niets en bewaart niets: geen fetch, geen opslag (CSP connect-src 'none').
// Testen: ?tijd=30 (missie van 30 seconden), ?stil=1 (geen geluid).
'use strict';
(() => {
  const D = {
    minutes: 4,
    inbox: {
      title: 'Inbox: mag het meteen?',
      lead: 'Bij elke kaart: welk diploma? Welke soort opleiding? Welke regel past?',
      left: ['om', 'Eerst een omweg', '←'], right: ['ja', 'Mag meteen', '→'],
      rows: [
        // id, naam, diploma straks, extra, opleiding, soort, goed, waarom
        ['i4', 'Lina', 'havo', '', 'Software developer', 'mbo 4', 'ja', 'Havo: mbo en hbo staan open.'],
        ['i1', 'Ravi', 'vwo', '', 'Fysiotherapie', 'hbo-bachelor', 'ja', 'Vwo: mbo, hbo en universiteit staan open. Let op: Fysiotherapie heeft een numerus fixus, dus een plek is niet zeker.'],
        ['i3', 'Lina', 'havo', '', 'Informatica', 'universiteit', 'om', 'Havo: niet meteen naar de universiteit. Soms wel via een hbo-propedeuse.'],
        ['i5', 'Sami', 'mbo 4', 'laatste jaar Software developer', 'HBO-ICT', 'hbo-bachelor', 'ja', 'Mbo 4: je mag naar het hbo.'],
        ['i2', 'Ravi', 'vwo', '', 'Sport en bewegen', 'mbo 4', 'ja', 'Vwo: ook het mbo staat open.'],
        ['i6', 'Sami', 'mbo 4', 'laatste jaar Software developer', 'Bewegingswetenschappen', 'universiteit', 'om', 'Mbo 4: het hbo wel, de universiteit niet meteen.']
      ],
      clue: '4 van de 6 mogen meteen. Onthoud het cijfer.', digit: '4'
    },
    route: {
      title: 'Bouw de route van Lina',
      situ: "Lina mailt: 'Later wil ik Informatica aan de universiteit doen. In september wil ik al ergens beginnen. Wachten tot ik 21 ben, wil ik niet.'",
      rows: [['r2', 'Beginnen aan HBO-ICT'], ['r5', 'Meteen naar Informatica aan de universiteit'], ['r1', 'Havodiploma halen'], ['r4', 'Informatica aan de universiteit'], ['r6', 'Werken tot ze 21 is, dan een toelatingsonderzoek'], ['r3', 'Propedeuse halen']],
      buckets: [['jun', 'Juni'], ['sep', 'September'], ['na1', 'Na jaar 1'], ['dan', 'Daarna'], ['nee', '✗ Past niet']],
      correct: { r1: 'jun', r2: 'sep', r3: 'na1', r4: 'dan', r5: 'nee', r6: 'nee' },
      why: {
        r1: 'In juni haalt Lina haar havodiploma. Daar begint de route.',
        r2: 'Lina wil in september al beginnen. Met havo mag ze naar het hbo.',
        r3: 'De propedeuse is het eerste jaar van een hbo-bachelor, helemaal gehaald.',
        r4: 'Na de propedeuse kan Lina soms naar de universiteit, vaak met extra vakken. Vraag het vooraf na.',
        r5: 'Met havo kan Lina niet meteen naar de universiteit.',
        r6: 'Lina wil niet wachten tot ze 21 is. Een toelatingsonderzoek kan pas vanaf 21.'
      }
    },
    remember: 'Havo, vwo en mbo 4 openen elk meer dan één route. Een omweg via een hbo-propedeuse kan soms ook.',
    turbo: {
      title: 'Turbo: vind de 2 fabels',
      lead: 'In de groepsapp van klas 5H staan 2 fabels: dingen die mensen denken, maar die niet kloppen. Tik ze aan.',
      lines: [['t1', 'Noa', 'Met vwo mag je gewoon ook naar het mbo hoor.'], ['t2', 'Jesse', 'Havo en dan de uni? Dat kan nooit.'], ['t3', 'Fatima', 'Een hbo-propedeuse kan je naar de uni brengen. Vaak wel met extra vakken.'], ['t4', 'Tim', 'Hbo is alleen voor wie havo heeft.'], ['t5', 'Noa', 'Ben je 21 zonder het juiste diploma? Soms mag je dan een toelatingsonderzoek doen.']],
      correct: ['t2', 't4'],
      explain: 'Via een hbo-propedeuse kun je met havo soms op de universiteit komen. Het hbo staat open voor havo, vwo en mbo 4.'
    },
    sum: [['HAVO', ['mbo', 'hbo']], ['VWO', ['mbo', 'hbo', 'universiteit']], ['MBO 4', ['hbo']], ['OMWEG', ['hbo-propedeuse', 'dan soms universiteit, vaak extra vakken']], ['21+', ['zonder het juiste diploma: soms een toelatingsonderzoek']]]
  };

  const Q = new URLSearchParams(location.search);
  const SECS = Math.max(10, Number(Q.get('tijd')) || D.minutes * 60);
  const app = document.getElementById('app'), say = document.getElementById('say');
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = { step: 'intro', t0: 0, left: SECS, stars: 0, timeUp: false, sound: Q.get('stil') !== '1',
    inbox: { i: 0, queue: D.inbox.rows.map(r => r[0]), first: {}, redo: false, hint: false, fb: null },
    route: { st: null, tries: 0, hint: false, fb: null, wrong: [] }, turbo: { on: {}, done: false, fb: null }, lock: 'dicht' };

  // ---------- sound: short tones made in the browser, no files ----------
  let AC = null;
  function tone(seq) {
    if (!S.sound) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    let t = AC.currentTime;
    seq.forEach(([f, d, v]) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.8; });
  }
  const SND = { ok: () => tone([[784, .12], [1175, .2]]), no: () => tone([[220, .25, .1]]), lock: () => tone([[523, .1], [659, .1], [784, .1], [1047, .35]]), tick: () => tone([[1200, .05, .05]]) };

  // ---------- header ----------
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function head() {
    document.getElementById('stars').textContent = String(S.stars).replace('.', ',');
    document.getElementById('clock').textContent = fmt(Math.max(0, S.left));
    const L = document.getElementById('lock1'); L.className = 'lock' + (S.lock === 'open' ? ' open' : S.lock === 'half' ? ' half' : ' cur');
    document.getElementById('lock1t').textContent = S.lock === 'open' ? 'open' : S.lock === 'half' ? 'half open' : 'dicht, nu bezig';
    const p = document.getElementById('peek'); p.hidden = !(S.step === 'inbox' || S.step === 'route');
    const sn = document.getElementById('snd'); sn.setAttribute('aria-pressed', String(S.sound)); sn.textContent = S.sound ? 'Geluid aan' : 'Geluid uit';
    document.querySelector('.clock').classList.toggle('low', S.left <= 30 && !S.timeUp);
  }
  let timer = null;
  function startClock() {
    S.t0 = Date.now(); S.left = SECS;
    timer = setInterval(() => {
      const left = SECS - Math.floor((Date.now() - S.t0) / 1000);
      if (left !== S.left) { S.left = left; if (left <= 10 && left > 0) SND.tick(); head(); }
      if (left <= 0) { clearInterval(timer); timeUp(); }
    }, 250);
  }
  function timeUp() {
    S.timeUp = true;
    if (S.step === 'inbox' || S.step === 'clue' || S.step === 'route') { S.lock = 'half'; S.step = 'tijd'; }
    else if (S.step !== 'intro') S.step = 'open';
    peek(false); render(); focusH();
    head();
  }
  const addStar = n => { S.stars += n; head(); };

  // ---------- screens ----------
  function card(r) {
    const [, who, dip, extra, opl, kind] = r;
    return `<p class="who"><span class="av" aria-hidden="true">${esc(who[0])}</span> <b>${esc(who)}</b> krijgt straks <span class="chip c-dip">${esc(dip)}</span>${extra ? `<span class="ex">${esc(extra)}</span>` : ''}</p>
      <h2 id="cardq" tabindex="-1">wil naar ${esc(opl)}</h2><p class="kind">soort opleiding: <span class="chip c-kind">${esc(kind)}</span></p>`;
  }
  function fbHtml(fb) { return fb ? `<p class="fb ${fb.ok ? 'ok' : 'no'}"><b>${fb.ok ? '✓ Goed.' : '✗ Niet goed.'}</b> ${esc(fb.text)}</p>` : ''; }
  function stepper(n) {
    const it = [['1', 'Veeg 6 kaarten'], ['2', 'Bouw de route'], ['★', 'Turbo']];
    return `<ol class="steps" aria-label="Stappen van de missie">${it.map(([k, t], i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}"><b>${k}</b> ${t}${i === n ? '<span class="sr"> (nu)</span>' : ''}</li>`).join('')}</ol>`;
  }
  const routeT = { turn: t => `Waar hoort <b>${esc(t)}</b>? Tik op een plek op de lijn.`, pickOne: 'Tik op een kaart om hem te kiezen.', all: 'Alle kaarten liggen. Klopt de route? Tik op Controleer.', tray: 'Kaarten zonder plek', trayEmpty: 'Alle kaarten liggen op de lijn.', line: 'Route van Lina', here: 'leg de kaart hier', move: 'tik om te verplaatsen' };
  const RO = { p: 'r-', act: 'rt', T: routeT };

  function render() {
    const s = S.step; let h = '';
    if (s === 'intro') {
      h = `<section class="intro"><p class="t-k">Zaak 1 van 4 · De routekaart</p><h1 id="h" tabindex="-1">Missie 1: help mevrouw Bakker</h1>
        <p class="big">Kijk eerst naar de uitleg op het bord. Daarna heb je ${Math.round(SECS / 60) >= 1 ? Math.round(SECS / 60) + ' minuten' : SECS + ' seconden'}.</p>
        ${stepper(-1)}<p>Klaar met 1 en 2? Dan gaat slot 1 open en krijg je een cijfer voor de kast.</p>
        <button class="btn esc-go big-b" data-act="start">Start missie 1</button></section>`;
    } else if (s === 'inbox') {
      const I = S.inbox, id = I.queue[I.i], r = D.inbox.rows.find(x => x[0] === id), n = D.inbox.rows.length;
      const pos = I.redo ? `Nog een keer: kaart ${I.i + 1} van ${I.queue.length}` : `Kaart ${I.i + 1} van ${n}`;
      h = `<section>${stepper(0)}<h1 class="h1s">${esc(D.inbox.title)}</h1><p class="lead">${esc(D.inbox.lead)}</p>${fbHtml(I.fb)}
        <p class="pos">${pos}</p>${VORM.swipeHtml({ id: 'vcard', head: card(r), act: 'swipe', left: D.inbox.left, right: D.inbox.right, hint: 'Veeg de kaart, of tik op een knop.', hintWide: 'Pijltjestoetsen werken ook.' })}</section>`;
    } else if (s === 'clue') {
      h = `<section class="mid">${stepper(1)}<div class="note" role="group" aria-labelledby="h"><p class="t-k">Briefje 1 voor de kast</p><h1 id="h" tabindex="-1">${esc(D.inbox.clue)}</h1><p class="digit" aria-label="Cijfer ${D.inbox.digit}">${D.inbox.digit}</p></div>
        ${fbHtml(S.inbox.fb)}<p>${S.inbox.sum}</p><button class="btn esc-go" data-act="toRoute">Door naar stap 2</button></section>`;
    } else if (s === 'route') {
      const R = S.route; R.st = VORM.lineState(D.route, R.st);
      h = `<section>${stepper(1)}<h1 class="h1s" id="h" tabindex="-1">${esc(D.route.title)}</h1><p class="mail">${esc(D.route.situ)}</p>${fbHtml(R.fb)}
        ${R.wrong.length ? `<ul class="whys">${R.wrong.map(w => `<li><b>${esc(D.route.rows.find(x => x[0] === w)[1])}:</b> ${esc(D.route.why[w])}</li>`).join('')}</ul>` : ''}
        ${VORM.lineHtml(D.route, R.st, RO)}<div class="row"><button class="btn esc-go" data-act="checkRoute">Controleer</button></div></section>`;
    } else if (s === 'open' || s === 'tijd') {
      const half = s === 'tijd';
      h = `<section class="mid">${half ? '' : stepper(2)}<div class="lockbig ${half ? 'half' : 'open'}" aria-hidden="true"><span class="sh"></span><span class="bd"></span></div>
        <h1 id="h" tabindex="-1">${half ? 'Tijd! Kijk naar het bord.' : 'Slot 1 is open!'}</h1>
        ${half ? `<p class="big">Je slot gaat half open. Het cijfer krijg je toch: <b class="digit-s">${D.inbox.digit}</b></p>` : `<p class="big">Cijfer voor de kast: <b class="digit-s">${D.inbox.digit}</b> · sterren deze zaak: ${String(S.stars).replace('.', ',')}</p>`}
        <div class="keep"><p class="t-k">Dit neem je mee</p><p>${esc(D.remember)}</p></div>
        ${half ? '<p>Zo meteen begint briefing 2 op het bord.</p>' : S.timeUp ? '<p>De tijd is om. Kijk naar het bord: briefing 2.</p>' : `<p>Kijk naar het bord zodra briefing 2 begint. Tijd over?</p><button class="btn esc-go" data-act="turbo">Turbo: vind de 2 fabels (bonus)</button>`}</section>`;
    } else if (s === 'turbo') {
      const T = S.turbo;
      h = `<section>${stepper(2)}<h1 class="h1s" id="h" tabindex="-1">${esc(D.turbo.title)}</h1><p class="lead">${esc(D.turbo.lead)}</p>${fbHtml(T.fb)}
        <div class="app" role="group" aria-label="Groepsapp klas 5H"><p class="app-h">Groepsapp Klas 5H</p>${D.turbo.lines.map(([id, who, txt]) => `<button class="bub${T.on[id] ? ' on' : ''}${T.done ? (D.turbo.correct.includes(id) ? ' fab' : '') : ''}" data-act="bub" data-v="${id}" aria-pressed="${!!T.on[id]}" ${T.done ? 'disabled' : ''}><b>${esc(who)}</b> ${esc(txt)}${T.on[id] ? '<span class="tagf">fabel?</span>' : ''}</button>`).join('')}</div>
        ${T.done ? `<p class="keep">${esc(D.turbo.explain)}</p><p>Kijk naar het bord zodra briefing 2 begint.</p>` : `<div class="row"><button class="btn esc-go" data-act="checkTurbo">Controleer</button></div>`}</section>`;
    }
    app.innerHTML = h; head();
  }
  function focusH() { const h = document.getElementById(S.step === 'inbox' ? 'cardq' : 'h'); if (h) h.focus({ preventScroll: false }); }

  // ---------- actions ----------
  function pick(v, cardEl) {
    if (S.step !== 'inbox') return;
    const I = S.inbox, id = I.queue[I.i], r = D.inbox.rows.find(x => x[0] === id), ok = v === r[6];
    VORM.swipeFly(cardEl || document.getElementById('vcard'), v, ok);
    if (!I.redo) I.first[id] = ok; else if (ok) I.first[id] = I.first[id] || 'redo';
    I.fb = { ok, text: (ok ? '' : `${r[1]} naar ${r[4]}: ${r[6] === 'ja' ? 'mag meteen' : 'eerst een omweg'}. `) + r[7] };
    say.textContent = (ok ? 'Goed. ' : 'Niet goed. ') + I.fb.text;
    ok ? SND.ok() : SND.no();
    I.i++;
    if (I.i >= I.queue.length) {
      const wrong = D.inbox.rows.filter(x => I.first[x[0]] === false).map(x => x[0]);
      if (!I.redo && wrong.length) { I.redo = true; I.queue = wrong; I.i = 0; }
      else return endInbox();
    }
    render(); focusH();
  }
  function endInbox() {
    const I = S.inbox, n = D.inbox.rows.length, firstOk = D.inbox.rows.filter(x => I.first[x[0]] === true).length;
    const allNow = D.inbox.rows.every(x => I.first[x[0]]);
    const star = firstOk === n && !I.hint ? 1 : allNow ? 0.5 : 0;
    addStar(star);
    I.sum = `${firstOk} van de ${n} in één keer goed${I.hint ? ', met terugkijken' : ''}. ${star === 1 ? 'Een ster!' : star ? 'Een halve ster.' : 'Geen ster, wel het briefje.'}`;
    S.step = 'clue'; render(); focusH(); SND.ok();
  }
  function checkRoute() {
    const R = S.route, c = VORM.lineCheck(D.route, R.st);
    if (!c.all) { R.fb = { ok: false, text: 'Leg eerst alle kaarten op de lijn.' }; R.wrong = []; render(); focusH(); return; }
    R.tries++;
    if (c.ok) {
      const star = R.tries === 1 && !R.hint ? 1 : 0.5; addStar(star); SND.lock();
      S.lock = 'open'; S.step = 'open'; say.textContent = 'Goed. Slot 1 is open.'; render(); focusH(); return;
    }
    SND.no(); R.wrong = c.wrong;
    if (R.tries >= 2) { // tweede keer fout: de goede route staan, geen ster, slot toch open
      D.route.rows.forEach(([id]) => { R.st.put[id] = D.route.correct[id]; }); R.st.pick = '';
      R.fb = { ok: false, text: 'Zo is de route wel goed. Lees waarom bij de kaarten die eerst fout lagen.' };
      render(); focusH();
      setTimeoutFree(() => { S.lock = 'open'; S.step = 'open'; render(); focusH(); SND.lock(); });
      return;
    }
    R.fb = { ok: false, text: `${c.wrong.length} ${c.wrong.length === 1 ? 'kaart ligt' : 'kaarten liggen'} niet goed. Lees waarom en verplaats ${c.wrong.length === 1 ? 'hem' : 'ze'}.` };
    c.wrong.forEach(w => { delete R.st.put[w]; }); R.st.pick = c.wrong[0];
    render(); focusH();
  }
  // after the second wrong try the pupil reads the right route first and moves on with a button, not a timer
  function setTimeoutFree(next) { const row = app.querySelector('.row'); if (row) { row.innerHTML = '<button class="btn esc-go" data-act="afterRoute">Door: slot 1 open</button>'; S.after = next; } }

  function checkTurbo() {
    const T = S.turbo, sel = Object.keys(T.on).filter(k => T.on[k]).sort().join(','), ok = sel === D.turbo.correct.slice().sort().join(',');
    T.done = true; if (ok) { addStar(1); SND.ok(); } else SND.no();
    T.fb = { ok, text: ok ? 'Bonusster: je rang kan daardoor alleen hoger.' : 'De fabels zijn het bericht van Jesse en het bericht van Tim.' };
    say.textContent = (ok ? 'Goed. ' : 'Niet goed. ') + T.fb.text; render(); focusH();
  }
  function peek(open) {
    const d = document.getElementById('dlg');
    if (open) {
      if (S.step === 'inbox') S.inbox.hint = true; if (S.step === 'route') S.route.hint = true;
      document.getElementById('sum').innerHTML = D.sum.map(([k, v], i) => `<li class="${i === 3 ? 'gap' : ''}"><b>${esc(k)}</b> ${v.map((t, j) => `<span class="${i < 3 || j === 0 && i === 3 ? 'tag' : 'note'}">${esc(t)}</span>`).join(' ')}</li>`).join('');
      d.hidden = false; document.getElementById('dlgh').focus();
    } else { d.hidden = true; const b = document.getElementById('peek'); if (b) b.focus(); }
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, v = b.dataset.v;
    if (a === 'start') { S.step = 'inbox'; document.getElementById('top').hidden = false; startClock(); render(); focusH(); }
    else if (a === 'swipe') pick(v, document.getElementById('vcard'));
    else if (a === 'toRoute') { if (S.timeUp) return; S.step = 'route'; render(); focusH(); }
    else if (a === 'rt-pick' || a === 'rt-put') {
      const mv = VORM.lineAct(D.route, S.route.st, a === 'rt-pick' ? 'pick' : 'put', v); if (!mv) return;
      VORM.lineUpdate(D.route, S.route.st, RO, mv); if (mv.to) { SND.tick(); say.textContent = `${D.route.rows.find(x => x[0] === mv.row)[1]}: ${D.route.buckets.find(x => x[0] === mv.to)[1]}`; }
      const nx = S.route.st.pick ? document.getElementById('r-c-' + S.route.st.pick) : app.querySelector('[data-act="checkRoute"]'); if (nx && mv.to) nx.focus();
    }
    else if (a === 'checkRoute') checkRoute();
    else if (a === 'afterRoute') { const f = S.after; S.after = null; if (f) f(); }
    else if (a === 'turbo') { S.step = 'turbo'; render(); focusH(); }
    else if (a === 'bub') { S.turbo.on[v] = !S.turbo.on[v]; render(); const x = app.querySelector(`[data-v="${v}"]`); if (x) x.focus(); }
    else if (a === 'checkTurbo') checkTurbo();
    else if (a === 'peek') peek(true);
    else if (a === 'close') peek(false);
    else if (a === 'sound') { S.sound = !S.sound; head(); }
  });
  document.addEventListener('keydown', ev => {
    if (!document.getElementById('dlg').hidden) { if (ev.key === 'Escape') peek(false); return; }
    if (S.step === 'inbox' && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') && !(ev.target.closest && ev.target.closest('input,textarea'))) {
      ev.preventDefault(); pick(ev.key === 'ArrowLeft' ? D.inbox.left[0] : D.inbox.right[0], document.getElementById('vcard'));
    }
  });
  VORM.swipeInit(app, (v, cardEl) => pick(v, cardEl));
  VORM.lineInit(app, (row, bucket) => { S.route.st.pick = row; const mv = VORM.lineAct(D.route, S.route.st, 'put', bucket); if (mv) { VORM.lineUpdate(D.route, S.route.st, RO, mv); SND.tick(); } });
  window.E18_MISSIE = { D, S }; // for tests and screenshots only; nothing is sent
  render(); head(); focusH();
})();
