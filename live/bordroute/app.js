/* Escape 18 live mode: board route, "Alleen het bord" (PLAN v3 IF2, F4). New in F4, no origin on main.
   An emergency route for a class without pupil devices: the class plays one lesson together on the board and the teacher
   clicks the answer the class chooses. The lesson runs in a same-origin frame; the lesson bridge (root config.js) hands its
   events to this page because it sets E18P_SHELL. This page then keeps, in memory only (PLAN v3 4.6):
     - the class goal (core/board.js classGoal with one team: rooms open of the goal),
     - per question right at the first try or not (core/regie.js boardRows), and the debrief (boardDebrief),
     - the play time: a timer in this page; pause, 5 minutes more, "Verberg de tijd", at 0 "Maak de vraag af" and 30 s later
       the end view.
   No relay, no WebSocket, no storage, no service worker: once the page and the lesson have loaded, everything works offline
   ("Het bord heeft bij de start internet nodig"). Anonymous counts at the end come with DM5 (F5); there are none yet.
   URL: bordroute/?les=<slug>[&minuten=15..30]. Only a lesson of the live catalog with the wedstrijd flag; never Route 18 or
   Verzekerd. */
(function () {
  'use strict';
  window.E18P_SHELL = true; // the lesson bridge (root config.js) hands its events to a same-origin parent that sets this
  var CFG = window.E18P_CONFIG || {};
  var Score = window.E18P_Score, Board = window.E18P_Board, Regie = window.E18P_Regie, Catalog = window.E18P_Catalog;
  var NEVER = ['route-18', 'verzekerd'];
  var GRACE_MS = 30000; // DO8: 30 seconds "Maak de vraag af" after 0
  var MIN_MIN = 15, MAX_MIN = 30;
  var ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var params = new URLSearchParams(location.search);

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(text) { var l = $('live'); l.textContent = ''; setTimeout(function () { l.textContent = text; }, 60); }
  function focusEl(el) { if (!el) return; try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
  function lessonBase() { var b = CFG.lessonBase; return typeof b === 'string' && b ? (b.charAt(b.length - 1) === '/' ? b : b + '/') : 'lessons/'; }
  function rootUrl() { return new URL('../', location.href); }
  // The lesson's own class code (5 characters, fewer than 4 digits, as the offline pupil page makes it).
  function lessonCode() {
    var c, buf = new Uint32Array(5);
    do {
      try { crypto.getRandomValues(buf); } catch (e) { for (var j = 0; j < 5; j++) buf[j] = Math.floor(Math.random() * 4294967296); }
      c = ''; for (var i = 0; i < 5; i++) c += ALPH.charAt(buf[i] % ALPH.length);
    } while ((c.match(/[2-9]/g) || []).length >= 4);
    return c;
  }

  var S = {
    slug: params.get('les') || '', lesson: null, data: null,
    minutes: clampMin(parseInt(params.get('minuten') || '', 10) || 25),
    phase: 'setup',            // setup | play | ended
    endsAt: 0, leftMs: 0, running: false, paused: false, timeUp: false, graceT: 0, tick: 0, hideTime: false, lastMin: null,
    team: Score.newState(), loaded: false, goalReached: false
  };
  function clampMin(m) { return Math.max(MIN_MIN, Math.min(MAX_MIN, Math.round(m / 5) * 5)); }
  function rooms() { return S.lesson && Array.isArray(S.lesson.rooms) ? S.lesson.rooms : []; }
  function goal() { return Board.classGoal([S.team], rooms(), 1); }

  // ---------- set-up ----------
  function fail(msg) {
    $('brLoad').hidden = true;
    $('brErr').hidden = false; $('brErr').textContent = msg;
    $('btnStart').disabled = true;
  }
  function renderMin() { if (S.phase === 'setup') S.leftMs = S.minutes * 60000; $('minVal').textContent = S.minutes + ' min'; $('minDown').disabled = S.minutes <= MIN_MIN; $('minUp').disabled = S.minutes >= MAX_MIN; }
  function boot() {
    renderMin();
    focusEl($('hSetup'));
    (Catalog && Catalog.load ? Catalog.load() : Promise.reject(new Error('catalogus'))).then(function (cat) {
      var l = (cat.lessons || []).filter(function (x) { return x && x.slug === S.slug; })[0];
      if (!S.slug) return fail('Er is geen les gekozen. Kies een les op het docentenscherm.');
      if (!l || NEVER.indexOf(l.slug) >= 0) return fail('Deze les bestaat niet in de live-modus. Kies een andere les op het docentenscherm.');
      if (l.wedstrijd !== true) return fail('Deze les kan nog niet met alleen het bord. Kies een andere les.');
      S.lesson = l;
      $('brLesson').textContent = l.title;
      $('brTitle').textContent = l.title;
      document.title = l.title + ' · Alleen het bord';
      var url = new URL(lessonBase() + encodeURIComponent(l.slug) + '/index.html', rootUrl());
      // The lesson data (questions, explanations, debrief questions) for the debrief, read once while there is network.
      fetch(url.href, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { S.data = Regie.lessonData(t); }, function () { S.data = null; });
      // PLAN v3 IF3: the debrief file of the lesson, also read once while there is network.
      fetch(new URL('../nabespreking/' + encodeURIComponent(l.slug) + '.json', location.href).href, { credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { S.nab = j && j.les === l.slug ? j : null; }, function () { S.nab = null; });
      var frame = $('lesson');
      frame.title = 'Les: ' + l.title;
      frame.inert = true;
      frame.addEventListener('load', function () {
        if (S.loaded) return;
        S.loaded = true;
        $('brLoad').textContent = 'De les staat klaar.';
        $('btnStart').disabled = false;
      });
      frame.src = url.href + '?klas=' + lessonCode() + '&tijd=' + S.minutes;
      renderBar();
    }, function () { fail('De lessen konden niet worden geladen. Controleer de internetverbinding en laad de pagina opnieuw.'); });
  }

  // ---------- timer (in this page only) ----------
  function left() { return S.running ? Math.max(0, S.endsAt - Date.now()) : S.leftMs; }
  function start() {
    if (!S.loaded || S.phase !== 'setup') return;
    S.phase = 'play';
    S.leftMs = S.minutes * 60000;
    resume(true);
    $('brSetup').hidden = true;
    $('lesson').inert = false;
    S.tick = setInterval(renderTime, 1000);
    renderBar();
    say('De les is begonnen. Speeltijd ' + S.minutes + ' minuten.');
    focusEl($('lesson'));
  }
  function pause() {
    if (S.phase !== 'play' || S.paused) return;
    S.leftMs = left(); S.running = false; S.paused = true;
    clearTimeout(S.graceT);
    $('brPause').hidden = false;
    $('brPlay').inert = true;
    $('btnPause').textContent = 'Verder';
    renderTime();
    focusEl($('btnResume'));
  }
  function resume(first) {
    S.paused = false;
    S.endsAt = Date.now() + S.leftMs; S.running = S.leftMs > 0;
    $('brPause').hidden = true;
    $('brPlay').inert = false;
    $('btnPause').textContent = 'Pauze';
    if (S.timeUp) graceLater();
    renderTime();
    if (!first) focusEl($('btnPause'));
  }
  function more() {
    if (S.phase !== 'play') return;
    S.leftMs = left() + 5 * 60000;
    S.timeUp = false; clearTimeout(S.graceT);
    $('brTimeUp').hidden = true;
    if (!S.paused) { S.endsAt = Date.now() + S.leftMs; S.running = true; }
    S.lastMin = null;
    renderTime();
    say('5 minuten erbij.');
  }
  function graceLater() { clearTimeout(S.graceT); S.graceT = setTimeout(function () { if (S.timeUp && !S.paused) end('tijd'); }, GRACE_MS); }
  function renderTime() {
    var ms = left(), min = Math.ceil(ms / 60000), el = $('brTime');
    el.hidden = S.hideTime;
    el.textContent = S.paused ? 'Pauze, nog ' + min + ' min' : 'Nog ' + min + ' min';
    if (S.phase === 'play' && !S.paused && S.running && ms <= 0) {
      S.running = false; S.leftMs = 0; S.timeUp = true;
      $('brTimeUp').hidden = false;
      say('De tijd is om. Maak de vraag af.');
      graceLater();
    }
    // DO8: a calm notice at 5 and 1 minute, never seconds
    if (S.phase === 'play' && S.running && min !== S.lastMin) {
      if (S.lastMin != null && (min === 5 || min === 1)) say('Nog ' + min + (min === 1 ? ' minuut.' : ' minuten.'));
      S.lastMin = min;
    }
  }

  // ---------- class goal and lesson events ----------
  function renderBar() {
    var g = goal();
    $('brGoalText').textContent = 'Klasdoel: ' + g.open + ' van ' + g.goal + (g.goal === 1 ? ' kamer' : ' kamers');
    $('brGoalBar').style.width = g.pct + '%';
    $('brGoal').classList.toggle('done', g.reached);
    if (g.reached && !S.goalReached && S.phase === 'play') say('Het klasdoel is gehaald.');
    S.goalReached = g.reached;
    renderTime();
  }
  window.addEventListener('message', function (ev) {
    var frame = $('lesson');
    if (!frame || ev.source !== frame.contentWindow || ev.origin !== location.origin) return;
    var d = ev.data;
    if (!d || d.e18p !== 'events' || !Array.isArray(d.batch)) return;
    d.batch.slice(0, 500).forEach(function (e) {
      if (!e || typeof e !== 'object' || typeof e.type !== 'string') return;
      // Only during play: the lesson may already send events while the set-up cover is still there.
      if (S.phase !== 'play') return;
      Score.track(S.team, e);
      if (e.type === 'end') setTimeout(function () { end('klaar'); }, 1500);
    });
    renderBar();
  });

  // ---------- end: class result, per question, debrief ----------
  function end(why) {
    if (S.phase !== 'play') return;
    S.phase = 'ended';
    S.leftMs = left(); S.running = false; S.paused = false; S.timeUp = false;
    clearTimeout(S.graceT); clearInterval(S.tick);
    $('brPause').hidden = true; $('brTimeUp').hidden = true;
    var g = goal();
    $('hEnd').textContent = why === 'tijd' ? 'Tijd is om' : 'De les is klaar';
    $('brResult').textContent = 'Samen hebben jullie ' + g.open + (g.open === 1 ? ' kamer' : ' kamers') + ' geopend.';
    $('brGoalEnd').textContent = g.reached ? 'Het klasdoel is gehaald.' : 'Het klasdoel was ' + g.goal + (g.goal === 1 ? ' kamer.' : ' kamers.');
    var rows = Regie.boardRows(S.team, rooms(), S.data);
    var word = { ja: 'Ja', nee: 'Nee', open: 'Niet gedaan' };
    $('brRows').innerHTML = rows.map(function (r) {
      return '<tr data-q="' + esc(r.room + '/' + r.q) + '" data-state="' + r.state + '"><th scope="row">' + esc(r.label) + '</th><td>' + esc(r.roomTitle) + '</td><td>' + word[r.state] + '</td></tr>';
    }).join('');
    var deb = Regie.boardDebrief(S.team, rooms(), S.data, S.nab);
    $('hDeb').textContent = deb.title;
    $('brDeb').innerHTML = deb.items.length ? deb.items.map(function (it) {
      return '<li>' + (it.concept ? '<b>' + esc(it.concept) + '</b>' : '') + (it.explain ? '<p>' + esc(it.explain) + '</p>' : '') + '<p class="br-ask">' + esc(it.ask) + '</p>' + (it.bron ? '<p class="br-src">Bron: ' + esc(it.bron) + '</p>' : '') + '</li>';
    }).join('') : '<li><p class="br-ask">Wat was voor jullie het lastigst, en waarom?</p></li>';
    $('brEnd').hidden = false;
    $('brPlay').hidden = true;
    forget();
    focusEl($('hEnd'));
  }
  // Nothing of the lesson stays in this browser after the end (PLAN v3 4.6): the keys of the lesson bridge (e18p.*) and of the
  // lesson itself (e18-*) in this tab, and the lesson's event queue in localStorage when it is empty. This page stores nothing.
  function forget() {
    try {
      var keys = [];
      for (var i = 0; i < sessionStorage.length; i++) keys.push(sessionStorage.key(i));
      keys.forEach(function (k) { if (/^e18p\.|^e18-/.test(k || '')) sessionStorage.removeItem(k); });
    } catch (e) { /* storage blocked: nothing was stored */ }
    try { var q = localStorage.getItem('e18q'); if (q != null && JSON.parse(q).length === 0) localStorage.removeItem('e18q'); } catch (e) { /* ignore */ }
  }
  function backToLesson() {
    $('brEnd').hidden = true;
    $('brPlay').hidden = false;
    $('brTime').textContent = 'Tijd is om';
    S.phase = 'play';
    S.running = false; S.leftMs = 0;
    focusEl($('btnEnd'));
  }

  $('minDown').addEventListener('click', function () { S.minutes = clampMin(S.minutes - 5); renderMin(); });
  $('minUp').addEventListener('click', function () { S.minutes = clampMin(S.minutes + 5); renderMin(); });
  $('btnStart').addEventListener('click', start);
  $('btnPause').addEventListener('click', function () { if (S.paused) resume(); else pause(); });
  $('btnResume').addEventListener('click', function () { resume(); });
  $('btnMore').addEventListener('click', more);
  $('btnHideTime').addEventListener('click', function () {
    S.hideTime = !S.hideTime;
    this.setAttribute('aria-pressed', S.hideTime ? 'true' : 'false');
    this.textContent = S.hideTime ? 'Toon de tijd' : 'Verberg de tijd';
    renderTime();
  });
  $('btnEnd').addEventListener('click', function () { end('klaar'); });
  $('btnBack').addEventListener('click', backToLesson);
  // Read-only view for the tests: what this page counted (no storage anywhere).
  window.E18P_Bordroute = { state: function () { return { phase: S.phase, minutes: S.minutes, team: JSON.parse(JSON.stringify(S.team)), goal: goal(), paused: S.paused }; } };
  boot();
})();
