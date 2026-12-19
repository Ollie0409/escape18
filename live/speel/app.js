/* Origin: platform/speel/app.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/speel/app.js HEAD:live/speel/app.js` shows the live changes. */
/* Escape 18 platform: pupil shell (speel/) and the code field on the landing page.
   Online: joins a class through E18P_Transport, shows the team label, runs the lesson in a
   same-origin iframe and forwards the lesson's events to the relay.
   Offline (speel/?les=<slug>&offline=1): runs the lesson without a relay, tracks progress
   locally and shows a result code (E18P_ResultCode) for the teacher.
   F6 (data minimisation): every live class is a wedstrijd; the ordinary lesson with live viewing is gone. This page keeps no
   start and end check scores and no 1 to 5 ratings, and the result code is always the long code with the points. */
(function () {
  'use strict';

  var ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var CODE_RE = /^[A-HJ-NP-Z2-9]{5}$/;            // the lesson's own class code (5 characters; offline play)
  var CLASS_RE = /^[A-HJKMNP-Z2-9]{7}$/;          // a live class code: 5 plus 2 check characters, no 0, O, 1, I or L (PLAN v3 LE1)
  var COLOURS = ['Oranje', 'Blauw', 'Groen', 'Paars', 'Geel', 'Rood', 'Turquoise', 'Roze', 'Grijs', 'Bruin'];
  var HEX = ['#d9660b', '#1f5fbf', '#1f7a4a', '#6b3fa0', '#e3ad1d', '#b3261e', '#0e8a8a', '#c2417f', '#69737a', '#7a4a24'];
  var SLOW_MS = 8000;

  // ---------- small helpers ----------
  function $(id) { return document.getElementById(id); }
  function show(el, on) { if (el) el.hidden = !on; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ss(key, val) {
    try {
      if (val === undefined) return sessionStorage.getItem(key);
      if (val === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, val);
    } catch (e) { /* storage blocked: work in memory */ }
    return null;
  }
  function randStr(n, alphabet) {
    var out = '', buf = new Uint32Array(n);
    try { crypto.getRandomValues(buf); } catch (e) { for (var j = 0; j < n; j++) buf[j] = Math.floor(Math.random() * 4294967296); }
    for (var i = 0; i < n; i++) out += alphabet.charAt(buf[i] % alphabet.length);
    return out;
  }
  function normCode(v) { return String(v || '').toUpperCase().replace(/[\s\-_.]/g, ''); }
  function digitCount(c) { return (c.match(/[2-9]/g) || []).length; }
  function lessonCodeOk(c) { return CODE_RE.test(c) && digitCount(c) < 4; }
  function codeOk(c) { return CLASS_RE.test(c) && digitCount(c.slice(0, 5)) < 4; }
  // The class code that the lesson itself gets (?klas=): the first 5 characters of a live class code.
  function lessonCode(c) { return String(c || '').length === 7 ? String(c).slice(0, 5) : String(c || ''); }
  function codeError(c) {
    if (!c) return 'Vul de klascode in.';
    if (/[OIL01]/.test(c)) return 'In een klascode staan geen O, I, L, 0 of 1. Kijk nog eens op het bord.';
    if (!/^[A-Z2-9]*$/.test(c)) return 'Een klascode heeft alleen letters en cijfers.';
    if (c.length !== 7) return 'Een klascode heeft 7 tekens. Je hebt er nu ' + c.length + '.';
    if (!codeOk(c)) return 'Deze code bestaat niet. Kijk nog eens op het bord.';
    return '';
  }
  function offlineCode() {
    // Random lesson code that satisfies the SPEC regex and has fewer than 4 digits (so the engine logs).
    var c;
    do { c = randStr(5, ALPH); } while (!lessonCodeOk(c));
    return c;
  }
  function mmss(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  function spaced(code) { return String(code).split('').map(function (ch) { return ch === '-' ? 'streepje' : ch; }).join(' '); }

  // Team swatch: colour plus a distinct pattern so the colour is never the only cue.
  var swatchSeq = 0;
  function swatchSvg(n, size) {
    var i = ((n || 1) - 1) % 10, id = 'tp' + (++swatchSeq), fg = i === 4 ? '#2a1d00' : '#ffffff';
    var p = [
      '<path d="M0 8L8 0" stroke="' + fg + '" stroke-width="2.2"/>',
      '<circle cx="4" cy="4" r="1.8" fill="' + fg + '"/>',
      '<path d="M0 4H8" stroke="' + fg + '" stroke-width="2"/>',
      '<rect x="0" y="0" width="4" height="4" fill="' + fg + '" opacity=".85"/><rect x="4" y="4" width="4" height="4" fill="' + fg + '" opacity=".85"/>',
      '<path d="M4 0V8" stroke="' + fg + '" stroke-width="2"/>',
      '<path d="M0 8L8 0M0 0L8 8" stroke="' + fg + '" stroke-width="1.4"/>',
      '<circle cx="4" cy="4" r="2.4" fill="none" stroke="' + fg + '" stroke-width="1.3"/>',
      '<path d="M0 6L2 2L4 6L6 2L8 6" fill="none" stroke="' + fg + '" stroke-width="1.4"/>',
      '<path d="M0 4H8M4 0V8" stroke="' + fg + '" stroke-width="1.3"/>',
      '<path d="M1 1H3V3H1Z M5 5H7V7H5Z" fill="' + fg + '"/>'
    ][i];
    return '<svg viewBox="0 0 32 32" width="' + size + '" height="' + size + '" focusable="false" aria-hidden="true">' +
      '<defs><pattern id="' + id + '" width="8" height="8" patternUnits="userSpaceOnUse">' + p + '</pattern></defs>' +
      '<rect x="1" y="1" width="30" height="30" rx="7" fill="' + HEX[i] + '"/>' +
      '<rect x="1" y="1" width="30" height="30" rx="7" fill="url(#' + id + ')"/>' +
      '<rect x="1" y="1" width="30" height="30" rx="7" fill="none" class="swatch-edge" stroke-width="2"/></svg>';
  }
  function teamText(n, label) {
    var colour = COLOURS[((n || 1) - 1) % 10];
    if (label) { for (var k = 0; k < COLOURS.length; k++) if (label.indexOf(COLOURS[k]) >= 0) colour = COLOURS[k]; }
    var base = label && /^Team \d+/.test(label) ? label.match(/^Team \d+/)[0] : 'Team ' + (n || '?');
    return { base: base, colour: colour, full: base + ' · ' + colour };
  }

  var ICON = {
    online: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    offline: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2v7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="8" cy="12.8" r="1.4" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 4.5V8l2.4 1.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    pause: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><rect x="3.5" y="3" width="3" height="10" rx=".8" fill="currentColor"/><rect x="9.5" y="3" width="3" height="10" rx=".8" fill="currentColor"/></svg>'
  };

  // ---------- code field (landing and speel) ----------
  function attachCodeForm(form, input, errEl, onCode) {
    if (!form || !input) return;
    input.addEventListener('input', function () {
      var before = input.value, v = normCode(before);
      if (v !== before) {
        var pos = input.selectionStart == null ? v.length : normCode(before.slice(0, input.selectionStart)).length;
        input.value = v;
        try { input.setSelectionRange(pos, pos); } catch (e) { /* ignore */ }
      }
      if (input.getAttribute('aria-invalid') === 'true' && codeOk(v)) clearErr();
    });
    function clearErr() { input.removeAttribute('aria-invalid'); if (errEl) { errEl.textContent = ''; errEl.hidden = true; } }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = normCode(input.value);
      input.value = c;
      var msg = codeError(c);
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        if (errEl) { errEl.textContent = msg; errEl.hidden = false; }
        input.focus();
        return;
      }
      clearErr();
      onCode(c);
    });
  }

  // ---------- page boot ----------
  var page = document.documentElement.getAttribute('data-page');
  if (page === 'landing') {
    var boot = function () {
      attachCodeForm($('join-form'), $('join-code'), $('join-err'), function (c) {
        location.href = 'speel/?klas=' + encodeURIComponent(c);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
    return;
  }
  if (page !== 'speel') return;

  // ---------- pupil shell ----------
  // Marker for the lesson bridge (config.js): only a lesson whose same-origin parent sets this hands its events to the shell.
  window.E18P_SHELL = true;
  var params = new URLSearchParams(location.search);
  var CFG = window.E18P_CONFIG || { relay: '' };
  var LOCAL_WAIT_MS = 1500; // relay '': how long to look for a local host (teacher tab on this computer) before going offline
  // Platform root (the folder that holds speel/ and core/); lessons and catalog are resolved against it.
  function rootUrl() { return new URL('../', location.href); }
  function lessonBase() {
    try { if (window.E18P_Catalog && window.E18P_Catalog.lessonBase) return window.E18P_Catalog.lessonBase(); } catch (e) { /* fall through */ }
    var b = CFG.lessonBase; return typeof b === 'string' && b ? (b.charAt(b.length - 1) === '/' ? b : b + '/') : 'lessons/';
  }
  var P = {
    mode: 'online',          // 'online' | 'offline'
    code: '',                // class code (online) or random local code (offline)
    team: '', n: 0, label: '',
    lesson: params.get('les') || '', minutes: 0, research: false,
    state: 'connecting',     // connecting | lobby | running | ended
    timer: null, offset: 0, lastMin: null, paused: false,
    conn: null, online: false, welcomed: false, everOnline: false,
    loaded: '',              // slug currently loaded in the iframe
    catalog: null, slowTimer: 0, seq: 0, outbox: [], lostClass: false,
    // Wedstrijdmodus (class mode 'wedstrijd'): own name index, time is up, game form (klasdoel or race) and the class goal
    // ({open, goal} from the relay). PLAN v3 LE3: name, room, own points, in the race also the own care score, the class goal.
    contest: false, nameI: null, timeUp: false, vorm: 'klasdoel', doel: null,
    // Pilot trial (19 December 2026): proef = a race class with Route 18 or Verzekerd; the lesson then runs on after the race,
    // so the team can do the end check as in every pilot lesson. onderzoek = the teacher chose to let the lesson send its own
    // pilot research data (the lesson URL gets r=1, exactly as on the pilot site). mening: this team's tap answer after the lesson.
    proef: false, onderzoek: false, lesCode: null, mening: null, meningSent: false, meningShown: false
  };
  var Score = window.E18P_Score || null;
  var T = null; // progress tracker (same mapping as SPEC TeamState)

  function screen(id) {
    ['s-join', 's-wait', 's-error', 's-pick', 's-play'].forEach(function (s) { show($(s), s === id); });
    document.body.classList.toggle('is-playing', id === 's-play');
    show($('bar'), id === 's-play');
    if (id !== 's-play') {
      var h = document.querySelector('#' + id + ' h1');
      if (h) try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
    }
  }
  function say(text) {
    var live = $('live');
    live.textContent = '';
    setTimeout(function () { live.textContent = text; }, 60);
  }

  // ---------- catalog ----------
  function loadCatalog() {
    if (P.catalog) return Promise.resolve(P.catalog);
    var p;
    try {
      var C = window.E18P_Catalog;
      if (C && typeof C.load === 'function') p = Promise.resolve(C.load());
    } catch (e) { p = null; }
    if (!p) p = fetch(new URL(CFG.catalog || 'lessons/catalog.json', rootUrl()).href, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('catalog'); return r.json(); });
    return p.then(function (c) {
      var list = c && (c.lessons || (Array.isArray(c) ? c : null));
      P.catalog = { lessons: list || [] };
      return P.catalog;
    }).catch(function () { P.catalog = { lessons: [] }; return P.catalog; });
  }
  function lessonMeta(slug) {
    var l = P.catalog && P.catalog.lessons;
    if (!l) return null;
    for (var i = 0; i < l.length; i++) if (l[i].slug === slug) return l[i];
    return null;
  }
  function roomIds(slug) {
    var m = lessonMeta(slug);
    return m && Array.isArray(m.rooms) ? m.rooms.map(function (r) { return typeof r === 'string' ? r : r.id; }) : [];
  }

  // ---------- progress tracker ----------
  function trackKey() { return 'e18p.track.' + (P.mode === 'offline' ? 'off.' + P.lesson : P.code); }
  function newTrack() {
    return { slug: P.lesson, t0: null, room: null, roomsDone: [], answers: { n: 0, firstRight: 0, hints: 0, tries: 0 },
      lock: null, finished: false, sec: 0, sc: Score ? Score.newState() : null };
  }
  function loadTrack() {
    T = null;
    try { T = JSON.parse(ss(trackKey()) || 'null'); } catch (e) { T = null; }
    if (!T || typeof T !== 'object' || T.slug !== P.lesson) T = newTrack();
    delete T.pre; delete T.post; delete T.fun; delete T.learned; // F6: a tracker saved by an older version
    if (Score && (!T.sc || typeof T.sc !== 'object')) T.sc = Score.newState();
  }
  function saveTrack() { ss(trackKey(), JSON.stringify(T)); }
  function track(ev) {
    if (!ev || typeof ev !== 'object' || !T) return;
    var d = ev.data && typeof ev.data === 'object' ? ev.data : {};
    var rooms = roomIds(P.lesson);
    // Own points (wedstrijd): the same rules as the board (core/score.js), from this team's own events.
    if (Score && T.sc) { Score.track(T.sc, ev, Date.now()); if (P.contest) setTimeout(renderPoints, 0); }
    switch (ev.type) {
      case 'start':
        if (!T.t0) T.t0 = Date.now();
        T.room = rooms[0] || null;
        break;
      case 'answer':
        T.answers.n++;
        if (d.first) T.answers.firstRight++;
        if (d.hint) T.answers.hints++;
        T.answers.tries += Math.max(0, Math.min(20, +d.tries || 0));
        break;
      case 'room':
        if (d.room && T.roomsDone.indexOf(d.room) < 0) T.roomsDone.push(d.room);
        var idx = rooms.indexOf(d.room);
        T.room = idx >= 0 && idx + 1 < rooms.length ? rooms[idx + 1] : null;
        break;
      case 'lock':
        T.lock = { opened: !!d.opened };
        break;
      case 'end':
        T.finished = true; T.sec = +d.sec || 0; T.room = null;
        break;
      default: return;
    }
    if (!T.t0) T.t0 = Date.now();
    saveTrack();
    if (ev.type === 'end') onLessonEnd();
  }
  // Fields for the result code: always the long code (fase 3, F6) with the counts that core/score.js scores and the team name
  // index, so the teacher can type it in and the board shows exactly the points this page shows. Also offline (no name then).
  // Never a check score or a rating (F6, data minimisation).
  function resultFields() {
    var meta = lessonMeta(P.lesson) || {};
    var a = T.answers;
    var minutes = T.finished && T.sec ? Math.round(T.sec / 60) : (T.t0 ? Math.round((Date.now() - T.t0) / 60000) : 0);
    var sc = Score && T.sc ? Score.score(T.sc, meta && Array.isArray(meta.rooms) ? meta.rooms : null) : null;
    var done = sc ? sc.roomsDone : T.roomsDone.length;
    return {
      slug: P.lesson, roomsDone: done, roomsTotal: roomIds(P.lesson).length || done,
      firstRightPct: a.n ? Math.round(100 * a.firstRight / a.n) : 0, hints: a.hints,
      minutes: minutes, finished: sc ? sc.finished : !!T.finished,
      score: sc ? { n30: sc.n30, n15: sc.n15, n0: sc.n0 } : { n30: 0, n15: 0, n0: 0 }, name: P.mode === 'online' ? P.nameI : null
    };
  }
  function resultCode() {
    var RC = window.E18P_ResultCode;
    if (!RC || typeof RC.encode !== 'function' || !T) return '';
    try {
      var out = RC.encode(resultFields());
      return typeof out === 'string' ? out : (out && out.code) || '';
    } catch (e) { return ''; }
  }

  // ---------- wedstrijd: own points and team name ----------
  function ownScore() {
    if (!Score || !T || !T.sc) return null;
    var m = lessonMeta(P.lesson);
    return Score.score(T.sc, m && Array.isArray(m.rooms) ? m.rooms : null);
  }
  function points() { var s = ownScore(); return s ? s.points : 0; }
  function adoptScore(sc) {
    if (!Score || !sc) return;
    if (!T || T.slug !== P.lesson) loadTrack();
    if (!T || !T.sc) return;
    var qs = sc.qs && typeof sc.qs === 'object' ? sc.qs : {};
    Object.keys(qs).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.sc.qs, k) && typeof qs[k] === 'number') T.sc.qs[k] = Score.toUnits(Score.asPoints(qs[k])); });
    (Array.isArray(sc.roomsDone) ? sc.roomsDone : []).forEach(function (r) { if (typeof r === 'string' && T.sc.roomsDone.indexOf(r) < 0) T.sc.roomsDone.push(r); });
    if (sc.finished === true) T.sc.finished = true;
    saveTrack();
  }
  function ptsText(n) { return n + (n === 1 ? ' punt' : ' punten'); }
  function renderPoints() {
    var on = P.contest && P.mode === 'online';
    show($('bar-pts'), on);
    var sc = on ? ownScore() : null, race = on && (P.vorm === 'race' || P.vorm === 'banen');
    // Race: the own care score too (never a place, PLAN v3 LE3). Shown once a question is done.
    show($('bar-care'), race && !!sc && sc.care != null);
    if (race && sc && sc.care != null) $('bar-care-n').textContent = String(sc.care);
    renderGoal();
    if (!on) return;
    var n = points();
    $('bar-pts-n').textContent = String(n);
    $('time-pts').textContent = 'Jullie hebben ' + ptsText(n) + '.';
    $('pause-pts').textContent = 'Jullie hebben nu ' + ptsText(n) + '.';
  }
  function teamFull() { return P.contest ? P.label : teamText(P.n, P.label).full; }
  // SP2: the class goal in the bar ("Klas: 12 van 30 kamers"), from the relay. Not during the lobby.
  function renderGoal() {
    var g = P.doel, on = !!(P.contest && P.mode === 'online' && g && P.state !== 'lobby');
    show($('bar-goal'), on);
    if (!on) return;
    var txt = g.open + ' van ' + g.goal;
    if ($('bar-goal-n').textContent !== txt) $('bar-goal-n').textContent = txt;
  }
  function onDoel(m) {
    if (typeof m.open !== 'number' || typeof m.goal !== 'number') return;
    var was = P.doel;
    P.doel = { open: m.open, goal: m.goal };
    renderGoal();
    if (was && was.open < was.goal && m.open >= m.goal) say('Het klasdoel is gehaald.');
  }
  function onVorm(v) {
    if (v !== 'race' && v !== 'klasdoel' && v !== 'banen') return;
    P.vorm = v;
    renderPoints();
  }

  // ---------- end overlay ----------
  function renderSummary() {
    var f = resultFields(), rows = [];
    rows.push(['Kamers klaar', f.roomsDone + ' van ' + f.roomsTotal]);
    if (T.answers.n) rows.push(['In een keer goed', f.firstRightPct + '% van ' + T.answers.n + ' vragen']);
    rows.push(['Hints gebruikt', String(f.hints)]);
    if (f.minutes) rows.push(['Speeltijd', f.minutes + (f.minutes === 1 ? ' minuut' : ' minuten')]);
    rows.push(['Les uitgespeeld', f.finished ? 'ja' : 'nog niet']);
    $('end-summary').innerHTML = rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
  }
  function showCode() {
    var code = resultCode();
    show($('end-code-box'), true);
    show($('btn-show-code'), false);
    var el = $('end-code');
    if (code) {
      el.textContent = code;
      el.setAttribute('aria-label', 'Code: ' + spaced(code));
      $('end-code-note').textContent = 'Schrijf de code op of laat je scherm zien.';
    } else {
      el.textContent = '----';
      el.removeAttribute('aria-label');
      $('end-code-note').textContent = 'De code kon niet worden gemaakt. Laat je docent dit scherm zien.';
    }
  }
  var lastFocus = null;
  function openEnd(kind) {
    // kind: 'ended' (teacher ended the class), 'done' (offline, lesson finished or pupil tapped)
    var o = $('o-end');
    renderSummary();
    $('h-end').textContent = kind === 'ended' ? 'De les is afgelopen' : (T && T.finished ? 'Goed gedaan, de les is klaar' : 'Jullie resultaat tot nu toe');
    $('end-team').textContent = P.mode === 'online' && P.n ? teamFull() : '';
    show($('end-team'), !!$('end-team').textContent);
    var contest = P.contest && P.mode === 'online';
    if (contest && kind === 'ended') $('h-end').textContent = 'Tijd is om';
    $('end-pts').textContent = contest ? 'Jullie hebben ' + ptsText(points()) + '.' : '';
    show($('end-pts'), contest);
    if (P.mode === 'offline' || P.lostClass || (kind === 'done' && !P.online)) showCode();
    else { show($('end-code-box'), false); show($('btn-show-code'), true); }
    // Pilot trial: after the race the lesson goes on (end check), so the end screen can be closed.
    show($('btn-end-close'), kind !== 'ended' || (P.proef && P.mode === 'online'));
    show($('end-proef'), kind === 'ended' && P.proef && P.mode === 'online');
    if (contest && kind === 'ended' && P.proef) $('h-end').textContent = 'De race is voorbij';
    renderMening();
    if (o.hidden) lastFocus = document.activeElement;
    o.hidden = false;
    $('shell').inert = true;
    try { $('h-end').focus({ preventScroll: true }); } catch (e) { $('h-end').focus(); }
  }
  function closeEnd() {
    $('o-end').hidden = true;
    $('shell').inert = false;
    var f = lastFocus && document.contains(lastFocus) ? lastFocus : $('lesson');
    try { f.focus(); } catch (e) { /* ignore */ }
  }
  function onLessonEnd() {
    // Offline, or online without a connection to the class: hand the result over as a code.
    if (P.mode === 'offline' || P.lostClass || !P.online) { setTimeout(function () { openEnd('done'); }, 600); return; }
    // Online and the team finished the lesson before the class ended: the tap question now, under the lesson.
    if (P.contest && P.mode === 'online') { P.meningShown = true; renderMening(); }
  }

  // ---------- the tap question after the lesson (decision Olivier, 19 December 2026) ----------
  // "Maakte de race de les leuker?" with three buttons. One answer per team; a new tap replaces it. It goes to the relay as
  // {t:'mening', v}, which keeps it only until the class is wiped and gives the teacher only the class count (from 5 answers).
  // Shown in the end screen, and under the lesson when the team finished before the end. Nothing is stored on this device.
  var MENING = [['ja', 'Ja'], ['beetje', 'Een beetje'], ['nee', 'Nee']];
  function meningBlock(id) {
    return '<h3 class="mening-q" id="' + id + '-h">Maakte de race de les leuker?</h3><div class="row mening-btns" role="group" aria-labelledby="' + id + '-h">' +
      MENING.map(function (o) { return '<button type="button" class="btn ' + (P.mening === o[0] ? '' : 'ghost') + '" data-mening="' + o[0] + '" aria-pressed="' + (P.mening === o[0]) + '">' + o[1] + '</button>'; }).join('') +
      '</div><p class="small mening-note" role="status">' + (P.mening ? (P.meningSent ? 'Bedankt. Jullie antwoord telt mee in de telling van de klas.' : 'Wordt verstuurd...') : 'Eén tik per team. We tellen alleen de antwoorden van de hele klas.') + '</p>';
  }
  function renderMening() {
    var on = P.contest && P.mode === 'online' && !P.lostClass && P.state !== 'lobby' && P.everOnline;
    var endBox = $('end-mening'), bar = $('bar-mening');
    if (endBox) { endBox.hidden = !on; if (on) endBox.innerHTML = meningBlock('em'); }
    var inBar = on && P.meningShown && P.state === 'running' && $('o-end').hidden;
    if (bar) { bar.hidden = !inBar; if (inBar) bar.innerHTML = meningBlock('bm') + '<button type="button" class="linkbtn" data-mening-weg="1">Verberg</button>'; }
  }
  function sendMening(v) {
    if (MENING.map(function (o) { return o[0]; }).indexOf(v) < 0) return;
    P.mening = v; P.meningSent = false;
    var ok = false;
    try { ok = !!(P.conn && typeof P.conn.send === 'function' && P.conn.send({ t: 'mening', v: v })); } catch (e) { ok = false; }
    renderMening();
    say(ok ? 'Gekozen: ' + MENING.filter(function (o) { return o[0] === v; })[0][1] + '.' : 'Nog geen verbinding. Jullie keuze gaat mee zodra er weer verbinding is.');
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-mening],[data-mening-weg]') : null;
    if (!b) return;
    if (b.hasAttribute('data-mening-weg')) { P.meningShown = false; renderMening(); return; }
    sendMening(b.getAttribute('data-mening'));
  });

  // ---------- lesson iframe ----------
  function loadLesson() {
    if (!P.lesson) return;
    var meta = lessonMeta(P.lesson);
    var frame = $('lesson');
    var mins = P.minutes || (meta && meta.minutes) || 45;
    if (P.loaded !== P.lesson) {
      // The live mode itself never sends to Google (PLAN v3 DM3): no r=1. One exception (pilot trial, 19 December 2026): in a
      // pilot class whose teacher chose to share the pilot research data, r=1, so the lesson sends its own data exactly as on the
      // pilot site (the bundle allows only the Apps Script origins of the lesson's own CSP for those lesson folders).
      var url = new URL(lessonBase() + encodeURIComponent(P.lesson) + '/index.html', rootUrl()).href + '?klas=' + encodeURIComponent(P.lesCode || lessonCode(P.code)) + '&tijd=' + encodeURIComponent(mins) + (P.proef && P.onderzoek && P.lesCode ? '&r=1' : '');
      frame.title = 'Les: ' + ((meta && meta.title) || P.lesson);
      frame.src = url;
      P.loaded = P.lesson;
    }
    screen('s-play');
    renderBar();
    setTimeout(function () { try { frame.focus(); } catch (e) { /* ignore */ } }, 50);
  }

  window.addEventListener('message', function (ev) {
    var frame = $('lesson');
    if (!frame || ev.source !== frame.contentWindow) return;
    if (ev.origin !== location.origin) return;
    var d = ev.data;
    if (!d || d.e18p !== 'events' || !Array.isArray(d.batch)) return;
    var batch = d.batch.filter(function (e) { return e && typeof e === 'object' && typeof e.type === 'string'; }).slice(0, 500);
    if (!batch.length) return;
    batch.forEach(track);
    if (P.mode === 'online') sendEvents(batch);
  });

  // ---------- transport (core/transport.js: connect() -> {on, send, close, clockOffset, status}) ----------
  // PLAN v3 6.2 and DM1 (compliancetoets v3): only the fields the relay may keep leave this device. The lesson's raw events
  // carry more (seconds per question, the check items); protocol.js cleanEvent keeps only the allowed fields, exactly as the
  // relay does, so "Hoe lang een team over een vraag doet, sturen we niet mee" holds on the wire too. Check scores and 1 to 5
  // ratings are not in its whitelist (F6), so those events are not sent at all. The own points (track) use the raw events.
  function wireEvents(batch) {
    var Proto = window.E18P_Protocol; // transport.js needs it too, so it is always there when a connection exists
    if (!Proto || typeof Proto.cleanEvent !== 'function') return [];
    var out = [];
    for (var i = 0; i < batch.length; i++) {
      var e = Proto.cleanEvent(batch[i]);
      if (e) out.push(e);
    }
    return out;
  }
  function sendEvents(batch) {
    var c = P.conn;
    if (!c || typeof c.send !== 'function' || P.wiped) return; // LE4: after the wipe nothing is sent (or queued in storage)
    batch = wireEvents(batch);
    if (!batch.length) return;
    // Chunk so a frame stays well under 64 KB. The transport adds seq, queues and resends until acked.
    for (var i = 0; i < batch.length; i += 40) {
      try { c.send({ t: 'events', batch: batch.slice(i, i + 40) }); } catch (e) { /* transport keeps the queue */ }
    }
  }
  function setOnline(on) {
    if (P.online === on) return;
    P.online = on;
    if (on) P.everOnline = true;
    renderBar();
  }
  function syncOffset() {
    try { if (P.conn && typeof P.conn.clockOffset === 'function') P.offset = +P.conn.clockOffset() || 0; } catch (e) { /* keep last */ }
  }

  function connectOnline() {
    P.mode = 'online';
    var TR = window.E18P_Transport;
    try { P.team = TR && typeof TR.teamId === 'function' ? TR.teamId(P.code) : ''; } catch (e) { P.team = ''; }
    if (!/^[A-Za-z0-9]{10}$/.test(P.team || '')) {
      P.team = ss('e18p.team.' + P.code) || '';
      if (!/^[A-Za-z0-9]{10}$/.test(P.team)) { P.team = randStr(10, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'); ss('e18p.team.' + P.code, P.team); }
    }
    var known = ss('e18p.lesson.' + P.code);
    if (known && !P.lesson) P.lesson = known;
    if (ss('e18p.contest.' + P.code) === '1') {
      P.contest = true;
      var nm = parseInt(ss('e18p.name.' + P.code) || '', 10);
      P.nameI = isFinite(nm) && nm >= 0 ? nm : null;
    }
    if (P.lesson) loadTrack(); // events may arrive before the welcome after a reload
    $('wait-code').textContent = 'Klas ' + P.code;
    screen('s-wait');
    clearTimeout(P.slowTimer);
    var local = !CFG.relay;
    P.slowTimer = setTimeout(function () { if (!P.welcomed) show($('wait-slow'), true); }, SLOW_MS);
    if (local) {
      // No relay configured (live site without a relay): a class can only exist in a teacher tab on this computer (demo, ?lokaal=1).
      // The transport looks for one for 1.5 s; if none answers, go straight to the result-code flow instead of waiting.
      clearTimeout(P.slowTimer);
      P.slowTimer = setTimeout(function () { autoOffline(); }, LOCAL_WAIT_MS + 400);
    }
    if (!TR || typeof TR.connect !== 'function') { if (local) autoOffline(); else show($('wait-slow'), true); return; }
    try { P.conn = TR.connect({ relay: CFG.relay || '', code: P.code, role: 'pupil', team: P.team }); } catch (e) { P.conn = null; show($('wait-slow'), true); return; }
    var c = P.conn;
    if (!c || typeof c.on !== 'function') { show($('wait-slow'), true); return; }
    // The transport sends hello itself on every (re)connect.
    ['welcome', 'error', 'state', 'timer', 'lesson', 'wait', 'vorm', 'doel', 'weg', 'naam', 'mening'].forEach(function (t) { c.on(t, onMsg); });
    c.on('error', function (m) { if (!passing(m && m.code)) P.replied = true; });
    c.on('status', function (s) { setOnline(s === 'online'); if (local && s === 'offline' && !P.welcomed) autoOffline(); });
  }
  function autoOffline() {
    // Only before the class answered: once welcomed (or refused with an error screen) the normal flow owns the page.
    if (P.welcomed || P.replied || P.mode !== 'online' || CFG.relay) return;
    clearTimeout(P.slowTimer);
    try { if (P.conn && typeof P.conn.close === 'function') P.conn.close(); } catch (e) { /* ignore */ }
    P.conn = null;
    var slug = P.lesson || ss('e18p.lesson.' + P.code) || '';
    location.replace(slug ? '?les=' + encodeURIComponent(slug) + '&offline=1' : '?offline=1');
  }

  function onMsg(m) {
    if (typeof m === 'string') { try { m = JSON.parse(m); } catch (e) { return; } }
    if (!m || typeof m !== 'object') return;
    if (m.data && typeof m.data === 'string' && !m.t) { try { m = JSON.parse(m.data); } catch (e) { return; } }
    switch (m.t) {
      case 'welcome': onWelcome(m); break;
      case 'wait': onWait(); break;
      case 'error': onError(m); break;
      case 'vorm': onVorm(m.vorm); break;
      case 'mening': if (m.ok === true && m.v === P.mening) { P.meningSent = true; renderMening(); } break;
      case 'doel': onDoel(m); break;
      case 'weg': setWeg(m.on === true); break;
      case 'naam': onNaam(m); break;
      case 'state': setState(m.state); break;
      case 'timer': setTimer(m.timer); break;
      case 'lesson':
        if (P.state !== 'running') {
          P.lesson = m.slug || P.lesson; if (m.minutes) P.minutes = m.minutes;
          ss('e18p.lesson.' + P.code, P.lesson); renderWait();
        }
        break;
      default: break;
    }
  }
  function onWelcome(m) {
    var first = !P.welcomed;
    P.welcomed = true;
    clearTimeout(P.slowTimer);
    show($('wait-slow'), false);
    P.n = m.n || P.n; P.label = m.label || P.label;
    syncOffset();
    if (m.team && /^[A-Za-z0-9]{10}$/.test(m.team) && m.team !== P.team) { P.team = m.team; ss('e18p.team.' + P.code, P.team); }
    if (m.lesson) { P.lesson = m.lesson; ss('e18p.lesson.' + P.code, P.lesson); }
    if (m.minutes) P.minutes = m.minutes;
    var cls = m.cls || {};
    P.research = false; // PLAN v3 DM3: no research logging in the live mode, whatever the relay says
    P.contest = true; // F6: every live class is a wedstrijd (the relay has no other mode)
    // Kept for this tab, so a reload while the relay is gone still shows the points and the team name.
    ss('e18p.contest.' + P.code, '1');
    if (P.contest) {
      P.nameI = typeof m.name === 'number' ? m.name : null;
      ss('e18p.name.' + P.code, P.nameI == null ? '' : String(P.nameI));
      P.vorm = m.vorm === 'race' || m.vorm === 'banen' ? m.vorm : 'klasdoel';
      P.proef = m.proef === true;
      P.onderzoek = P.proef && m.onderzoek === true;
      // The class code of the lesson's own teacher page (it logged the teacher_start of the pilot research): the lesson gets it.
      P.lesCode = P.onderzoek && typeof m.lesCode === 'string' && CODE_RE.test(m.lesCode) ? m.lesCode : null;
      ss('e18p.proef.' + P.code, P.proef ? (P.onderzoek ? 'r' : '1') : null);
      if (typeof m.mening === 'string') { P.mening = m.mening; P.meningSent = true; }
      if (m.doel && typeof m.doel === 'object') P.doel = { open: +m.doel.open || 0, goal: +m.doel.goal || 1 };
      // A pupil with empty session storage (new tab, app restart) takes over what the relay has scored, so the points match the board.
      if (m.sc && typeof m.sc === 'object') adoptScore(m.sc);
      P.weg = m.weg === true; // DO9: taken out by the teacher (the overlay comes with the lesson)
      document.body.classList.add('is-contest');
      // DO5: one plain message during a pause.
      $('h-pause').textContent = 'Kijk even naar het bord';
      $('pause-text').textContent = 'De tijd staat stil. Zodra je docent verder gaat, kunnen jullie weer spelen.';
      show($('pause-pts'), true);
    }
    loadCatalog().then(function () {
      if (!T || T.slug !== P.lesson) loadTrack();
      setTimer(m.timer || cls.timer || null, true);
      setState(m.state || cls.state || 'lobby', first);
    });
  }
  // PLAN v3 VE2: the lesson started already; the teacher lets a new team in with one click.
  function onWait() {
    if (P.welcomed) return;
    clearTimeout(P.slowTimer);
    show($('wait-slow'), false);
    P.waiting = true;
    $('h-wait').textContent = 'Wacht op je docent';
    $('wait-status').textContent = 'De les is al begonnen. Je docent laat jullie zo meedoen.';
  }
  // About one frame or one moment, not about the class: the transport sends the frame again or reconnects by itself.
  function passing(code) { return ['rate', 'bad-frame', 'docent', 'druk'].indexOf(code) >= 0; }
  function onError(m) {
    var code = m && typeof m === 'object' ? (m.code || m.err) : m;
    if (passing(code)) return;
    clearTimeout(P.slowTimer);
    if (P.state === 'ended') return;
    if (code === 'ended' && P.loaded) { setState('ended'); return; }
    if (P.state === 'running' && P.loaded) {
      // Class vanished while playing (for example relay restarted): keep playing, offer the result code.
      P.lostClass = true;
      renderBar();
      return;
    }
    var title = 'Er ging iets mis', text = 'Probeer het opnieuw of vraag je docent om hulp.';
    if (code === 'no-class') { title = 'Deze code bestaat niet'; text = 'Kijk nog eens naar de klascode op het bord en vul hem opnieuw in. Let op: geen O, I, L, 0 of 1.'; }
    else if (code === 'gone') { title = 'Deze les bestaat niet meer'; text = 'De les is afgelopen en gewist. Vraag je docent om een nieuwe klascode.'; wipeDevice(); }
    else if (code === 'ended') { title = 'Deze les is al afgelopen'; text = 'Je docent heeft de les gestopt. Vraag je docent om een nieuwe klascode.'; }
    else if (code === 'full') { title = 'Deze klas is vol'; text = 'Er doen al genoeg teams mee. Speel samen met een ander team, of vraag je docent wat je kunt doen.'; }
    $('h-error').textContent = title;
    $('error-text').textContent = text;
    try { if (P.conn && typeof P.conn.close === 'function') P.conn.close(); } catch (e) { /* ignore */ }
    P.conn = null;
    screen('s-error');
  }
  function setState(st, initial) {
    if (!st) return;
    P.state = st;
    renderGoal();
    if (st === 'lobby') {
      renderWait();
    } else if (st === 'running') {
      if (!P.lesson) { renderWait(); return; }
      loadLesson();
      updatePause(initial);
      if (P.weg) setWeg(true);
    } else if (st === 'ended') {
      setPause(false); setTimeUp(false); setWeg(false);
      // LE4: the relay itself said the class ended, so everything reached it: after a short flush nothing stays on the device.
      // Pilot trial: the lesson stays for the end check, so only the shell's own keys go (the lesson keeps what it keeps on
      // the pilot site).
      if (P.mode === 'online' && P.online && !P.lostClass) { clearTimeout(P.wipeT); P.wipeT = setTimeout(function () { wipeDevice(P.proef); }, WIPE_AFTER_MS); }
      if (P.loaded) openEnd('ended');
      else { $('h-error').textContent = 'De les is afgelopen'; $('error-text').textContent = 'Je docent heeft de les gestopt.'; screen('s-error'); show($('btn-retry'), false); }
    }
  }
  // LE4 (PLAN v3): after the end of a class nothing of it stays on this device. Unloads the lesson (the end overlay covers
  // it and cannot be closed) and removes this tab's keys of the shell, the transport and the lesson bridge (e18p.*) and of the
  // lesson itself (e18-*), plus the lesson's event queue in localStorage when it is empty (in the shell every event is answered
  // at once). Nothing is sent after that. The connection stays open, so the teacher does not see every team go offline at the
  // end; it stores nothing. What the end overlay shows stays in memory.
  var WIPE_AFTER_MS = 3000;
  // keepLesson (pilot trial): the lesson runs on for the end check, so the frame, the lesson's own keys (e18-*), its event queue
  // and the bridge's list of forwarded events (e18p.fwd) stay; only the shell's own keys go.
  function wipeDevice(keepLesson) {
    if (P.wiped) return;
    P.wiped = true;
    if (!keepLesson) { try { var f = $('lesson'); if (f && P.loaded) f.src = 'about:blank'; } catch (e) { /* ignore */ } }
    try {
      var keys = [];
      for (var i = 0; i < sessionStorage.length; i++) keys.push(sessionStorage.key(i));
      keys.forEach(function (k) {
        if (keepLesson ? (/^e18p\./.test(k || '') && k !== 'e18p.fwd') : /^e18p\.|^e18-/.test(k || '')) sessionStorage.removeItem(k);
      });
    } catch (e) { /* storage blocked: nothing was stored */ }
    if (keepLesson) return;
    try { var q = localStorage.getItem('e18q'); if (q != null && JSON.parse(q).length === 0) localStorage.removeItem('e18q'); } catch (e) { /* ignore */ }
  }
  function renderWait() {
    var full = teamFull();
    show($('wait-connecting'), !P.welcomed);
    show($('wait-team'), P.welcomed);
    if (P.welcomed) {
      $('wait-swatch').innerHTML = swatchSvg(P.n, 72);
      $('wait-label').textContent = full;
      $('wait-eyebrow').textContent = P.contest ? 'Jullie teamnaam in de wedstrijd' : 'Jullie zijn';
      var meta = lessonMeta(P.lesson);
      $('wait-lesson').textContent = meta ? 'Les: ' + meta.title : '';
      var st = P.state === 'running' && !P.lesson ? 'Even wachten op de les.' : P.contest ? 'Wacht op de start.' : 'Wacht tot je docent start.';
      $('wait-status').innerHTML = '<span class="sr">Jullie zijn ' + esc(full) + '. </span>' + esc(st);
    }
    if (!$('s-wait').hidden) return;
    screen('s-wait');
  }

  // ---------- timer ----------
  function leftMs() {
    var t = P.timer;
    if (!t) return null;
    syncOffset();
    if (t.running && typeof t.endsAt === 'number') return Math.max(0, t.endsAt - (Date.now() + P.offset));
    return Math.max(0, +t.leftMs || 0);
  }
  function setTimer(t, initial) {
    if (!t || typeof t !== 'object') return;
    var was = P.timer;
    P.timer = { running: !!t.running, endsAt: typeof t.endsAt === 'number' ? t.endsAt : null, leftMs: +t.leftMs || 0, paused: t.paused };
    if (!initial && was && was.running && !P.timer.running && P.timer.leftMs > 0) P.pausedByTeacher = true;
    if (P.timer.running) P.pausedByTeacher = false;
    P.lastMin = null;
    renderTimer(true);
    updatePause(initial);
  }
  function updatePause(initial) {
    var t = P.timer;
    var paused = false;
    // The dashboard starts the timer together with state 'running', so a stopped timer with time left
    // during 'running' means the teacher paused.
    if (P.state === 'running' && t && !t.running && t.leftMs > 0) paused = true;
    clearTimeout(P.pauseT);
    if (!paused || P.paused) { setPause(paused); return; }
    // Debounce: state 'running' and the timer start arrive as two frames; do not flash the overlay in between.
    P.pauseT = setTimeout(function () {
      var t2 = P.timer;
      setPause(P.state === 'running' && !!t2 && !t2.running && t2.leftMs > 0);
    }, 900);
  }
  function setPause(on) {
    var o = $('o-pause');
    if (!o || P.paused === on) return;
    P.paused = on;
    o.hidden = !on;
    syncInert();
    if (on) renderPoints();
    if (on) {
      try { $('h-pause').focus({ preventScroll: true }); } catch (e) { $('h-pause').focus(); }
    } else {
      try { $('lesson').focus(); } catch (e) { /* ignore */ }
      say('Je docent gaat verder. Jullie kunnen weer spelen.');
    }
    renderTimer(true);
  }
  // "Tijd is om" without a connection to the relay: the board cannot get the points, so offer the result code.
  function renderTimeCode() {
    var noRelay = P.lostClass || !P.online;
    show($('btn-time-code'), !!(P.timeUp && noRelay));
    $('time-text').textContent = P.timeUp && noRelay ? 'Geen verbinding met het bord. Laat je docent jullie resultaatcode zien.' : 'Kijk naar het bord voor de stand.';
  }
  function syncInert() { $('lesson').inert = !!(P.paused || P.timeUp || P.wegShown); }
  // DO9: the teacher took the team out of the class views ({t:'weg', on}). The lesson is covered until the teacher puts the
  // team back; its points stay as they are.
  function setWeg(on) {
    P.weg = on;
    var o = $('o-weg'), show_ = on && P.state === 'running';
    if (!o || !!P.wegShown === show_) return;
    P.wegShown = show_;
    o.hidden = !show_;
    syncInert();
    if (show_) { try { $('h-weg').focus({ preventScroll: true }); } catch (e) { $('h-weg').focus(); } }
    else if (P.state === 'running') { try { $('lesson').focus(); } catch (e) { /* ignore */ } say('Jullie doen weer mee.'); }
  }
  // DO9: a new name from the list, given by the teacher ({t:'naam', name, label}).
  function onNaam(m) {
    if (!P.contest || typeof m.label !== 'string' || typeof m.name !== 'number') return;
    P.label = m.label; P.nameI = m.name;
    ss('e18p.name.' + P.code, String(m.name));
    renderBar();
    if (P.welcomed && P.state === 'lobby') renderWait();
    say('Jullie team heet nu ' + m.label + '.');
  }
  // Wedstrijd: when the class timer reaches 0 the lesson is covered ("Tijd is om", own points) until the teacher adds time
  // or ends the class. The lesson engine itself is not touched.
  function setTimeUp(on) {
    if (P.timeUp === on) return;
    P.timeUp = on;
    show($('o-time'), on);
    syncInert();
    renderTimeCode();
    if (on) {
      renderPoints();
      try { $('h-time').focus({ preventScroll: true }); } catch (e) { $('h-time').focus(); }
    } else if (P.state === 'running') {
      try { $('lesson').focus(); } catch (e) { /* ignore */ }
      say('Er is tijd bij. Jullie kunnen weer spelen.');
    }
  }
  // DO8: at 0 the team gets 30 seconds "Maak je vraag af" (the bar says so), then the relay's alarm ends the lesson. The cover
  // only comes when that end does not arrive (no connection): a few seconds after the grace time.
  function overMs() {
    var t = P.timer;
    if (!t || !t.running || typeof t.endsAt !== 'number') return 0;
    syncOffset();
    return (Date.now() + P.offset) - t.endsAt;
  }
  var GRACE_MS = ((window.E18P_Protocol && window.E18P_Protocol.STOP_GRACE_MS) || 30000) + 5000;
  function checkTimeUp(ms) {
    // Pilot trial: the lesson is never covered, the team goes on to the end check in the lesson itself.
    setTimeUp(!!(P.contest && !P.proef && P.mode === 'online' && P.state === 'running' && P.loaded && !P.paused && P.timer && P.timer.running && ms !== null && ms <= 0 && overMs() >= GRACE_MS));
  }
  // Pupil screens never show seconds (PLAN v3 T-eisen, DO8): whole minutes, rounded up.
  function minText(ms) {
    if (ms <= 0) return P.contest ? 'Maak je vraag af' : 'Tijd is om';
    return 'Nog ' + Math.ceil(ms / 60000) + ' min';
  }
  function renderTimer(force) {
    var wrap = $('bar-timer');
    var ms = leftMs();
    checkTimeUp(ms);
    if (P.mode !== 'online' || ms === null || P.state !== 'running') { show(wrap, false); return; }
    show(wrap, true);
    var txt = minText(ms);
    var el = $('bar-timer-txt');
    if (el.textContent !== txt) el.textContent = txt;
    var running = P.timer.running;
    var iconKey = running ? 'clock' : 'pause';
    if (force || wrap.getAttribute('data-icon') !== iconKey) {
      $('bar-timer-icon').innerHTML = ICON[iconKey];
      wrap.setAttribute('data-icon', iconKey);
      $('bar-timer-sr').textContent = running ? '' : ' (gepauzeerd)';
    }
    wrap.classList.toggle('low', running && ms <= 5 * 60000);
    // Announce only at whole-minute changes while the timer runs, never every second.
    var mins = Math.ceil(ms / 60000);
    if (!running) { P.lastMin = mins; return; }
    if (P.lastMin === null) { P.lastMin = mins; return; }
    if (mins !== P.lastMin) {
      P.lastMin = mins;
      if (mins === 0 || ms === 0) say(P.contest ? 'De tijd is om. Maak je vraag af.' : 'De tijd is om.');
      else if (mins === 1) say('Nog 1 minuut.');
      else if (mins === 5) say('Nog 5 minuten.'); // DO8: a calm message at 5 and at 1 minute only
    }
  }
  setInterval(function () { if (P.timer && P.timer.running) renderTimer(false); }, 500);

  // ---------- bar ----------
  function renderBar() {
    var teamTxt = $('bar-team-txt');
    if (P.mode === 'offline') {
      $('bar-swatch').innerHTML = '';
      show($('bar-swatch'), false);
      teamTxt.innerHTML = '<span>Zonder verbinding</span>';
      show($('bar-conn'), false);
      show($('bar-done'), true);
    } else {
      var tt = teamText(P.n, P.label);
      show($('bar-swatch'), !!P.n);
      if (P.n && $('bar-swatch').getAttribute('data-n') !== String(P.n)) { $('bar-swatch').innerHTML = swatchSvg(P.n, 22); $('bar-swatch').setAttribute('data-n', String(P.n)); }
      teamTxt.innerHTML = P.contest ? esc(P.label) : esc(tt.base) + '<span class="bar-colour"> · ' + esc(tt.colour) + '</span>';
      var conn = $('bar-conn');
      show(conn, true);
      var on = P.online && !P.lostClass;
      conn.className = 'badge bar-conn ' + (on ? 'ok' : 'warn');
      conn.innerHTML = on ? ICON.online + '<span>online</span>'
        : ICON.offline + (P.lostClass ? '<span>geen klas</span>' : '<span>offline<span class="bar-more">, wordt bewaard</span></span>');
      // Wedstrijd without a relay (fase 3): the team can show its result code at any time; the teacher types it in.
      show($('bar-done'), P.lostClass || (P.contest && P.everOnline && !P.online));
    }
    renderTimeCode();
    renderPoints();
    renderTimer(true);
  }

  // ---------- offline flow ----------
  function startOffline(slug) {
    P.mode = 'offline';
    P.lesson = slug;
    try { if (P.conn && typeof P.conn.close === 'function') P.conn.close(); } catch (e) { /* ignore */ }
    P.conn = null;
    clearTimeout(P.slowTimer);
    var key = 'e18p.offcode.' + slug;
    P.code = ss(key) || '';
    if (!lessonCodeOk(P.code)) { P.code = offlineCode(); ss(key, P.code); }
    loadCatalog().then(function () {
      if (!lessonMeta(slug) && P.catalog.lessons.length) { showPicker('Deze les staat niet in de lijst. Kies een les.'); return; }
      var meta = lessonMeta(slug);
      P.minutes = (meta && meta.minutes) || 45;
      loadTrack();
      P.state = 'running';
      loadLesson();
    });
  }
  function showPicker(msg) {
    screen('s-pick');
    $('pick-status').textContent = msg || 'Lessen laden...';
    loadCatalog().then(function (c) {
      var list = c.lessons.filter(function (l) { return l && l.slug; });
      if (!list.length) { $('pick-status').textContent = 'De lessen zijn niet gevonden op dit apparaat. Vraag je docent om hulp.'; return; }
      $('pick-status').textContent = msg || '';
      $('pick-list').innerHTML = list.map(function (l) {
        return '<li><a class="pick btn ghost block" href="?les=' + encodeURIComponent(l.slug) + '&amp;offline=1"><span class="pick-title">' + esc(l.title || l.slug) + '</span>' +
          (l.minutes ? '<span class="pick-min muted">' + esc(l.minutes) + ' min</span>' : '') + '</a></li>';
      }).join('');
    });
  }

  // ---------- wiring ----------
  function goOffline() {
    var slug = P.lesson || ss('e18p.lesson.' + P.code) || '';
    location.href = slug ? '?les=' + encodeURIComponent(slug) + '&offline=1' : '?offline=1';
  }
  $('btn-offline').addEventListener('click', goOffline);
  $('btn-retry-slow').addEventListener('click', function () { location.reload(); });
  $('btn-retry').addEventListener('click', function () { location.reload(); });
  $('bar-done').addEventListener('click', function () { openEnd('done'); });
  $('btn-time-code').addEventListener('click', function () { openEnd('done'); });
  $('btn-show-code').addEventListener('click', function () { showCode(); try { $('end-code').focus(); } catch (e) { /* ignore */ } });
  $('btn-end-close').addEventListener('click', closeEnd);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('o-end').hidden && !$('btn-end-close').hidden) closeEnd();
  });

  function boot() {
    attachCodeForm($('join-form'), $('join-code'), $('join-err'), function (c) { location.search = '?klas=' + encodeURIComponent(c); });
    var offline = params.get('offline') === '1';
    var klas = normCode(params.get('klas'));
    if (offline) {
      var slug = (params.get('les') || '').toLowerCase();
      if (/^[a-z0-9-]{1,40}$/.test(slug)) startOffline(slug); else showPicker();
      return;
    }
    if (!klas) { screen('s-join'); return; }
    if (!codeOk(klas)) {
      $('join-code').value = klas;
      screen('s-join');
      $('join-code').setAttribute('aria-invalid', 'true');
      $('join-err').textContent = codeError(klas) || 'Deze code bestaat niet.';
      $('join-err').hidden = false;
      return;
    }
    P.code = klas;
    loadCatalog();
    connectOnline();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  // Test hook (no data leaves the page).
  window.E18P_Pupil = { state: function () { return { mode: P.mode, code: P.code, team: P.team, n: P.n, label: P.label, state: P.state, lesson: P.lesson, online: P.online, paused: P.paused,
    contest: P.contest, name: P.nameI, timeUp: P.timeUp, points: points(), care: ownScore() ? ownScore().care : null, vorm: P.vorm, doel: P.doel, track: T,
    via: P.conn && typeof P.conn.via === 'function' ? P.conn.via() : null, wiped: !!P.wiped }; }, resultCode: resultCode };
})();
