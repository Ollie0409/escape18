/* Origin: platform/docent/app.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/docent/app.js HEAD:live/docent/app.js` shows the live changes. */
/* Escape 18 platform: teacher dashboard (docent/).
   Flow: pick lesson -> create class -> lobby -> running -> results -> end. Offline mode: type result codes.
   Fase 3: before a start the relay check (transport.check) says whether the class can run live over a WebSocket, live over the
   reserve channel (long-polling), or not at all; then the class starts in the result-code mode. In a wedstrijd the teacher can
   type the long result code of a team that lost the relay: its points (core/score.js on the code's counts) replace the relay's.
   Live mode F2 (PLAN v3 SP2, BO1, BO2, BO6): the board shows the class goal by default; one click adds the top 3 on care score
   (game form 'race', sent to the relay so pupils see their own care score); one click empties the board ("Bord leeg"). In a
   wedstrijd this page shows no points, places or progress per team and no full ranking anywhere, also not at the end: teams
   are listed alphabetically with their connection only (a mirrored screen must not point at a team, P8).
   Live mode F3 (PLAN v3 DO1, DO3, DO6, DO7, DO9, DO16, IF4, VE3): a set-up screen for a wedstrijd (variant, end time of the
   lesson, board form, "Ziet de klas uw scherm?", up to 20 or 30 teams, the test key) and "Ik val in" on the lesson card; the
   play time is the end time minus 8 minutes for the debrief (core/regie.js), counted again at the start; a heatmap per
   question with the 80 percent rule and "uitlichten" (one click pauses the class and puts the question on the board); a board
   window (bord.html) that gets the board over a BroadcastChannel and never the teacher key; at the end the relay sends the
   final state once ({t:'eindstand'}) and the class result and the debrief of three concepts run here, also after the relay
   wiped the class ("Nu wissen" or the alarm). Nothing of that is stored: the final state lives in this tab's memory only.
   Light team management (DO9): take a team out of the class views and back, or give it the next free name from the list.
   Uses E18P_Transport (core/transport.js), E18P_ResultCode, E18P_Catalog, E18QR (qr.js). No external requests. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var CFG = window.E18P_CONFIG || { relay: '' };
  var P = window.E18P_Protocol || {};
  var RC = window.E18P_ResultCode;
  var COLOURS = P.COLOURS || ['Oranje', 'Blauw', 'Groen', 'Paars', 'Geel', 'Rood', 'Turquoise', 'Roze', 'Grijs', 'Bruin'];
  // Swatch fill per colour name; a pattern per index makes teams distinguishable without colour.
  var HEX = ['#e8770e', '#2463c9', '#2f9a43', '#7d4cc2', '#e3bb00', '#cf2e2e', '#119c9c', '#e0559a', '#868c92', '#87562a'];
  var STORE_KEY = 'e18p.docent.v1';
  // No relay configured (live site for now): do not pretend live. Default to the result-code flow; local mode (class hosted in this
  // browser) stays available as "Demo op deze computer", and is the default inside the demo page (?attach=) or with ?lokaal=1.
  var QS0 = new URLSearchParams(location.search);
  var CODES_MODE = !CFG.relay && !QS0.get('attach') && QS0.get('lokaal') !== '1';
  var CODES_NOTE = 'Live meekijken staat nog uit. Leerlingen spelen de les en geven aan het eind hun resultaatcode.';
  // Wedstrijdmodus: offered only when E18P_CONFIG.wedstrijd is true, or with ?wedstrijd=1 in the URL (testing before the launch),
  // and only for lessons with wedstrijd: true in catalog.json (the relay checks the flag as well).
  var WEDSTRIJD_ON = CFG.wedstrijd === true || QS0.get('wedstrijd') === '1';
  var PRIV_TEAMS_CONTEST = 'In een gewone les heten teams Team 1, Team 2 en zo verder, met een kleur. In een wedstrijd krijgt elk team een naam uit een vaste lijst, zoals De Spaarmuizen. Een team kan geen eigen naam typen.';
  var Score = window.E18P_Score, Board = window.E18P_Board, BoardView = window.E18P_BoardView, Regie = window.E18P_Regie;
  var OPEN_VANAF = new Date(2027, 1, 26); // PLAN v3 VE7: before 26 February 2027 a class needs the test key (local date)
  var BOARD_CHANNEL = 'e18p-bord';
  var STUCK_MS = 4 * 60 * 1000;

  var S = {
    catalog: null, lesson: null, mode: 'pick', tellen: true,
    code: null, key: null, recovery: null, waiting: [], conn: null, cls: null, teams: {}, offset: 0,
    minutes: 45, track: {}, roomStats: {}, offline: [], attached: false, net: 'idle',
    classMode: 'les', blank: false, blankTime: true, endStage: 'klas', podiumT: 0,
    relayVia: null, relayCheckP: null, relayCheckAt: 0, liveCodes: [],
    // F3 (memory only): set-up choices, lesson data for heatmap and debrief, the highlighted question, the final state.
    setup: null, endTime: '', mirror: true, pending: null, lessonData: null, spot: null, spotPaused: false, final: false, wiped: false, manage: false
  };

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(obj) { try { if (obj) sessionStorage.setItem(STORE_KEY, JSON.stringify(obj)); else sessionStorage.removeItem(STORE_KEY); } catch (e) { /* storage blocked */ } }
  function loadStore() { try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; } }
  function now() { return Date.now(); }
  function serverNow() { try { if (S.conn && S.conn.serverNow) return S.conn.serverNow(); } catch (e) { /* ignore */ } return Date.now(); }
  function show(id, on) { var el = $(id); if (el) el.hidden = !on; }
  function focusHeading(id) { var h = $(id); if (h) { try { h.focus({ preventScroll: false }); } catch (e) { h.focus(); } } }
  function mmss(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); var m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function lessonBySlug(slug) { var l = S.catalog && S.catalog.lessons || []; for (var i = 0; i < l.length; i++) if (l[i].slug === slug) return l[i]; return null; }
  function rooms() { return (S.lesson && S.lesson.rooms) || []; }
  function roomTitle(id) { var r = rooms(); for (var i = 0; i < r.length; i++) if (r[i].id === id) return r[i].title; return id || ''; }
  function colourIdx(n) { return ((Number(n) || 1) - 1) % 10; }
  function baseUrl() { return new URL('../', location.href); }
  // Lesson folder relative to the platform root (E18P_CONFIG.lessonBase: 'lessons/' in the bundle, '../' on the live site).
  function lessonBase() {
    try { if (window.E18P_Catalog && window.E18P_Catalog.lessonBase) return window.E18P_Catalog.lessonBase(); } catch (e) { /* fall through */ }
    var b = CFG.lessonBase; return typeof b === 'string' && b ? (b.charAt(b.length - 1) === '/' ? b : b + '/') : 'lessons/';
  }
  function lessonFile(slug, file) { return new URL(lessonBase() + encodeURIComponent(slug || '') + '/' + file, baseUrl()).href; }
  function pdfUrl(l) { return l && l.teacherPdf ? lessonFile(l.slug, 'docent.pdf') : null; }
  // PLAN v3 LE1, VE8: the short join link <origin>/k/<code> (the Worker and the dev server redirect it to speel/?klas=<code>).
  function joinUrl(code) { return new URL(CFG.kort ? '../k/' + encodeURIComponent(code) : 'speel/?klas=' + encodeURIComponent(code), baseUrl()).href; }
  function offlineUrl(slug) { return new URL('speel/?les=' + encodeURIComponent(slug) + '&offline=1', baseUrl()).href; }
  function shortUrl(u) { return String(u).replace(/^https?:\/\//, ''); }
  function lessonPaperUrl(l) {
    if (l && l.teacherPdf) return pdfUrl(l);
    return lessonFile(l ? l.slug : '', 'index.html#papier');
  }

  /* ---------- polite live region (joins + minute changes only, throttled) ---------- */
  var liveQ = [], liveT = null;
  function announce(text) {
    liveQ.push(text);
    if (liveT) return;
    liveT = setTimeout(function () {
      var msg = liveQ.length > 3 ? liveQ.slice(-3).join(' ') : liveQ.join(' ');
      liveQ = []; liveT = null;
      var el = $('live'); el.textContent = ''; setTimeout(function () { el.textContent = msg; }, 60);
    }, 2500);
  }
  var joinBuf = [], joinT = null;
  function announceJoin(label) {
    joinBuf.push(label);
    if (joinT) return;
    joinT = setTimeout(function () {
      var total = teamList().length;
      announce(joinBuf.length === 1 ? joinBuf[0] + ' doet mee. Nu ' + total + (total === 1 ? ' team.' : ' teams.') : joinBuf.length + ' teams erbij. Nu ' + total + ' teams.');
      joinBuf = []; joinT = null;
    }, 1500);
  }

  /* ---------- swatch with pattern ---------- */
  var PATTERNS = [
    '',
    '<path d="M0 8h30M0 15h30M0 22h30" stroke="#fff" stroke-width="3"/>',
    '<path d="M8 0v30M15 0v30M22 0v30" stroke="#fff" stroke-width="3"/>',
    '<path d="M-5 10l20-20M-5 25l35-35M5 35l30-30M20 35l15-15" stroke="#fff" stroke-width="3"/>',
    '<g fill="#fff"><circle cx="9" cy="9" r="3"/><circle cx="21" cy="9" r="3"/><circle cx="9" cy="21" r="3"/><circle cx="21" cy="21" r="3"/></g>',
    '<path d="M15 4v22M4 15h22" stroke="#fff" stroke-width="5"/>',
    '<g fill="#fff"><rect x="0" y="0" width="15" height="15"/><rect x="15" y="15" width="15" height="15"/></g>',
    '<circle cx="15" cy="15" r="7" fill="none" stroke="#fff" stroke-width="4"/>',
    '<path d="M0 12l7.5-6 7.5 6 7.5-6 7.5 6M0 22l7.5-6 7.5 6 7.5-6 7.5 6" fill="none" stroke="#fff" stroke-width="3"/>',
    '<path d="M15 5l11 20H4z" fill="#fff"/>'
  ];
  function swatch(n) {
    var i = colourIdx(n);
    return '<span class="swatch" aria-hidden="true"><svg viewBox="0 0 30 30" focusable="false"><rect width="30" height="30" fill="' + HEX[i] + '"/>' + PATTERNS[i] + '</svg></span>';
  }

  // Board marker: the swatch (colour + pattern) with the team number on a white disc, so the colour is never the only cue.
  function marker(n) {
    var i = colourIdx(n), num = Number(n) || 0;
    return '<svg class="mk" viewBox="0 0 30 30" aria-hidden="true" focusable="false"><rect width="30" height="30" rx="7" fill="' + HEX[i] + '"/>' + PATTERNS[i] +
      '<circle cx="15" cy="15" r="9.5" fill="#fff" stroke="#10262f" stroke-width="1.5"/><text x="15" y="15" dy=".36em" text-anchor="middle" font-size="' + (num > 9 ? 10.5 : 12.5) +
      '" font-weight="800" font-family="system-ui,sans-serif" fill="#10262f">' + num + '</text></svg>';
  }
  function isContest() { return S.cls ? S.cls.mode === 'wedstrijd' : S.classMode === 'wedstrijd'; }
  // DO9: teams the teacher took out count for nothing the class sees (goal, top 3, heatmap).
  function activeCount() { return Object.keys(S.teams).filter(function (k) { return S.teams[k] && S.teams[k].weg !== true; }).length; }

  /* ---------- QR ---------- */
  function qrSvg(text) {
    try {
      var M = window.E18QR && window.E18QR.qr(text);
      if (!M) return '';
      var n = M.length + 8;
      return '<svg viewBox="0 0 ' + n + ' ' + n + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" focusable="false"><rect width="' + n + '" height="' + n + '" fill="#fff"/><path fill="#000" d="' + window.E18QR.qrPath(M) + '"/></svg>';
    } catch (e) { return ''; }
  }

  /* ---------- big class code with read-aloud label ---------- */
  function codeHtml(code) {
    var spelled = String(code).split('').join(' ');
    return '<span class="sr">Klassencode: ' + esc(spelled) + '</span><span aria-hidden="true">' + esc(code) + '</span>';
  }

  /* ---------- catalog ---------- */
  function catalogPath() { return typeof CFG.catalog === 'string' && CFG.catalog ? CFG.catalog : 'lessons/catalog.json'; }
  function loadCatalog() {
    var p;
    if (window.E18P_Catalog && typeof window.E18P_Catalog.load === 'function') {
      p = Promise.resolve(window.E18P_Catalog.load(new URL(catalogPath(), baseUrl()).href));
    } else {
      p = fetch(new URL(catalogPath(), baseUrl()).href, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    }
    return p.then(function (c) { S.catalog = c && c.lessons ? c : { lessons: [] }; return S.catalog; });
  }

  function renderLessons() {
    var list = $('lessonList');
    var ls = S.catalog.lessons || [];
    list.setAttribute('aria-busy', 'false');
    if (!ls.length) { list.innerHTML = '<p class="err">Er zijn geen lessen gevonden.</p>'; return; }
    list.innerHTML = ls.map(function (l) {
      var pdf = l.teacherPdf ? '<a href="' + esc(pdfUrl(l)) + '" target="_blank" rel="noopener">Docentenblad<span class="sr"> van ' + esc(l.title) + '</span> (pdf)</a>' : '';
      var test = l.status === 'test' ? '<span class="badge warn">Testversie</span>' : '';
      return '<article class="card lesson-card" aria-labelledby="lt-' + esc(l.slug) + '">' +
        '<h2 id="lt-' + esc(l.slug) + '">' + esc(l.title) + '</h2>' +
        '<p class="muted">' + esc(l.lead || '') + '</p>' +
        '<div class="meta"><span class="badge">' + esc(l.minutes) + ' minuten</span><span class="badge">' + (l.rooms || []).length + ' kamers</span>' + test + '</div>' +
        (pdf ? '<p class="small">' + pdf + '</p>' : '') +
        modeChoice(l) +
        (WEDSTRIJD_ON && l.wedstrijd === true && !CODES_MODE ? '<p class="small invallen-hint">Valt u in? <b>Ik val in</b> start meteen een wedstrijd met het klasdoel, zonder verdere keuzes.</p>' : '') +
        '<div class="actions">' +
        (CODES_MODE
          ? '<button type="button" class="btn" data-offline="' + esc(l.slug) + '">Zonder internet<span class="sr">: ' + esc(l.title) + '</span></button>' +
            '<button type="button" class="btn ghost" data-start="' + esc(l.slug) + '">Demo op deze computer<span class="sr">: ' + esc(l.title) + '</span></button>'
          : '<button type="button" class="btn" data-start="' + esc(l.slug) + '">Start klas<span class="sr">: ' + esc(l.title) + '</span></button>' +
            (WEDSTRIJD_ON && l.wedstrijd === true ? '<button type="button" class="btn ghost" data-invallen="' + esc(l.slug) + '">Ik val in<span class="sr">: ' + esc(l.title) + ', wedstrijd met het klasdoel</span></button>' : '') +
            '<button type="button" class="btn ghost" data-offline="' + esc(l.slug) + '">Zonder internet<span class="sr">: ' + esc(l.title) + '</span></button>') +
        '</div></article>';
    }).join('');
  }

  // "Gewone les" or "Wedstrijd": only with the global switch (config or ?wedstrijd=1) and the lesson's catalog flag.
  function modeChoice(l) {
    if (!WEDSTRIJD_ON || l.wedstrijd !== true) return '';
    var n = 'mode-' + esc(l.slug);
    return '<fieldset class="modepick"><legend>Soort les</legend>' +
      '<label class="check inline"><input type="radio" name="' + n + '" value="les" checked><span>Gewone les</span></label>' +
      '<label class="check inline"><input type="radio" name="' + n + '" value="wedstrijd"><span>Wedstrijd <span class="hint">(teams spelen om punten, met een bord voor de klas)</span></span></label>' +
      '</fieldset>';
  }
  function chosenMode(slug) {
    var r = document.querySelector('input[name="mode-' + (window.CSS && CSS.escape ? CSS.escape(slug) : slug) + '"]:checked');
    return r && r.value === 'wedstrijd' ? 'wedstrijd' : 'les';
  }

  /* ---------- network adapter (core/transport.js) ---------- */
  function T() { return window.E18P_Transport; }

  function netCreate(lesson, minutes) {
    var tr = T();
    if (!tr || typeof tr.createClass !== 'function') return Promise.reject(new Error('geen transport'));
    var mode = S.classMode === 'wedstrijd' ? 'wedstrijd' : 'les';
    // PLAN v3 DM3: no research flag; DM5 and DO1: counting is on unless the teacher switched it off in the set-up.
    var args = { relay: CFG.relay, lesson: lesson.slug, minutes: minutes, catalog: S.catalog, mode: mode, tellen: S.tellen !== false };
    // PLAN v3 VE7: before 26 February 2027 a class needs the test key (staging and trial lessons only; kept in this tab).
    try { var proef = sessionStorage.getItem('e18p.proef'); if (proef) args.proef = proef; } catch (e) { /* storage blocked */ }
    if (!CFG.relay && typeof tr.findHost === 'function') {
      // Local mode: reuse a host that already runs in a parent or sibling frame (demo page) instead of starting a second one.
      var h = null; try { h = tr.findHost(); } catch (e) { h = null; }
      if (h && typeof h.createClass === 'function') {
        try { if (h.setCatalog) h.setCatalog(S.catalog); return Promise.resolve(h.createClass({ lesson: lesson.slug, minutes: minutes, mode: mode })); }
        catch (e) { return Promise.reject(e); }
      }
    }
    return Promise.resolve(tr.createClass(args));
  }

  function ensureLocalHost() {
    // After a reload in local mode the host (kept in this window) must come back before we connect; never start a second one.
    var tr = T();
    if (CFG.relay || !tr || typeof tr.hostLocal !== 'function') return;
    try { if (!(tr.findHost && tr.findHost())) tr.hostLocal({ catalog: S.catalog }); } catch (e) { /* connect will report */ }
  }

  function netConnect() {
    var tr = T();
    if (!tr || typeof tr.connect !== 'function') throw new Error('geen transport');
    if (S.conn) { try { S.conn.close(); } catch (e) { /* ignore */ } }
    if (!S.attached) ensureLocalHost();
    // The relay check found only the reserve channel: start there instead of trying the socket first.
    var c = tr.connect({ relay: CFG.relay, code: S.code, role: 'teacher', key: S.key, via: S.relayVia === 'poll' ? 'poll' : undefined });
    S.conn = c;
    ['snapshot', 'team', 'timer', 'state', 'lesson', 'error', 'waiting', 'eindstand', 'teams', 'vorm'].forEach(function (t) { c.on(t, function (m) { if (S.conn === c) onMsg(m); }); });
    c.on('status', function (st) { if (S.conn === c) onNet(st); });
    c.on('via', function () { if (S.conn === c) onNet(S.net); });
  }

  /* ---------- relay check (fase 3): live, live over the reserve channel, or result codes ---------- */
  var CHECK_TEXT = {
    busy: 'Live verbinding wordt getest...',
    ws: 'Live verbinding werkt.',
    poll: 'Live via reservekanaal (iets trager). Dit netwerk blokkeert de snelle verbinding, maar teams spelen gewoon live mee.',
    none: 'Geen live verbinding: leerlingen krijgen aan het eind een resultaatcode. Die typ je hier in.'
  };
  function relayCheckOn() { return !!CFG.relay && !S.attached && !CODES_MODE; }
  function renderRelayCheck(state) {
    var box = $('relayCheck');
    if (!box) return;
    box.hidden = !relayCheckOn();
    box.setAttribute('data-state', state);
    box.className = 'note relay-check' + (state === 'none' ? ' warn' : '');
    $('relayCheckMsg').textContent = CHECK_TEXT[state] || '';
    $('btnRelayCheck').hidden = state === 'busy';
  }
  // Runs transport.check once (or again when force or the last answer is older than a minute). Resolves to 'ws' | 'poll' | 'none'.
  function relayCheck(force) {
    if (!relayCheckOn()) return Promise.resolve(CFG.relay ? 'ws' : 'none');
    if (S.relayCheckP && !force && Date.now() - S.relayCheckAt < 60000) return S.relayCheckP;
    var tr = T();
    renderRelayCheck('busy');
    S.relayCheckAt = Date.now();
    S.relayCheckP = (tr && typeof tr.check === 'function' ? tr.check(CFG.relay) : Promise.resolve('ws')).then(function (v) {
      S.relayVia = v; renderRelayCheck(v); return v;
    }, function () { S.relayVia = 'none'; renderRelayCheck('none'); return 'none'; });
    return S.relayCheckP;
  }

  function send(msg) {
    if (!S.conn) return;
    try { S.conn.send(msg); } catch (e) { /* transport queues or drops */ }
  }

  function onNet(st) {
    var s = typeof st === 'string' ? st : (st && (st.status || st.state)) || '';
    S.net = s;
    var b = $('netBadge');
    if (!b || S.mode !== 'live') { if (b) b.hidden = true; return; }
    b.hidden = false;
    var local = !CFG.relay, poll = !!(S.conn && S.conn.via && S.conn.via() === 'poll');
    if (s === 'open' || s === 'online' || s === 'connected') { b.className = 'badge ok'; b.textContent = local ? 'Verbonden (lokaal)' : poll ? 'Verbonden via reservekanaal' : 'Verbonden'; }
    else if (s === 'connecting') { b.className = 'badge'; b.textContent = 'Verbinden...'; }
    else { b.className = 'badge warn'; b.textContent = 'Verbinding weg, opnieuw verbinden'; }
  }

  function onMsg(m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'snapshot') {
      S.cls = m.cls || S.cls;
      if (S.cls) { if (!S.cls.mode) S.cls.mode = 'les'; S.classMode = S.cls.mode; }
      if (S.cls && S.cls.lesson && (!S.lesson || S.lesson.slug !== S.cls.lesson)) S.lesson = lessonBySlug(S.cls.lesson) || S.lesson;
      if (S.cls && S.cls.mode === 'wedstrijd') loadLessonData();
      if (S.cls && S.cls.minutes && S.cls.state === 'lobby') S.minutes = S.cls.minutes;
      var fresh = {};
      (m.teams || []).forEach(function (t) { fresh[t.team] = t; trackTeam(t, true); });
      S.teams = fresh;
      if (Array.isArray(m.waiting)) { S.waiting = m.waiting; renderWaiting(); }
      applyPending();
      if (S.cls && S.cls.state === 'ended') { if (S.cls.mode === 'wedstrijd') S.final = true; onEnded(false); }
      renderClass();
      return;
    }
    // DO7 and DM2: the final state, once, at the end of a wedstrijd. From now on the debrief runs from it, here.
    if (m.t === 'eindstand' && Array.isArray(m.teams)) {
      var fin = {};
      m.teams.forEach(function (t) { if (t && typeof t.team === 'string') fin[t.team] = Object.assign({ online: !!(S.teams[t.team] && S.teams[t.team].online) }, t); });
      S.teams = fin; S.final = true;
      if (m.cls && S.cls) S.cls.state = 'ended';
      renderClass();
      return;
    }
    if (m.t === 'teams' && typeof m.max === 'number') { if (S.cls) S.cls.maxTeams = m.max; return; }
    if (m.t === 'team' && m.team) {
      var t = m.team, prev = S.teams[t.team];
      S.teams[t.team] = t;
      trackTeam(t, !prev);
      if (!prev) announceJoin(t.label || ('Team ' + t.n));
      scheduleRender();
      return;
    }
    if (m.t === 'timer' && m.timer) {
      if (S.cls) S.cls.timer = m.timer;
      // DO6: once the class plays again, the board shows the game again.
      if (m.timer.running && S.spot) { S.spot = null; S.spotPaused = false; renderBoard(); renderHeat(); }
      lastMin = null; renderTimerButtons(); tick(); return;
    }
    if (m.t === 'state' && m.state) { if (S.cls) S.cls.state = m.state; if (m.state === 'ended') onEnded(false); renderClass(); return; }
    if (m.t === 'lesson' && m.slug) {
      if (S.cls) {
        S.cls.lesson = m.slug;
        if (m.minutes) { S.cls.minutes = m.minutes; S.minutes = m.minutes; if (S.cls.timer && !S.cls.timer.running) S.cls.timer = { running: false, endsAt: null, leftMs: m.minutes * 60000 }; }
      }
      S.lesson = lessonBySlug(m.slug) || S.lesson; renderClass(); return;
    }
    if (m.t === 'waiting') { S.waiting = Array.isArray(m.teams) ? m.teams : []; renderWaiting(); return; }
    if (m.t === 'vorm' && P.VORMEN && P.VORMEN.indexOf(m.vorm) >= 0) { if (S.cls) S.cls.vorm = m.vorm; renderClass(); return; }
    if (m.t === 'error') { onRelayError(m.code); return; }
  }

  // PLAN v3 VE2: after the start a new team waits until the teacher lets it in (one click lets all waiting teams in).
  function renderWaiting() {
    var n = (S.waiting || []).length, box = $('waitNote');
    if (!box) return;
    box.hidden = !n || S.mode !== 'live';
    $('waitTxt').textContent = n === 1 ? '1 team wacht om mee te doen.' : n + ' teams wachten om mee te doen.';
  }

  function onRelayError(code) {
    if (S.mode !== 'live') return;
    // DM2 and DO7: the class was wiped after the end. The debrief stays on this device; only the connection goes.
    if (code === 'gone' && isContest() && S.cls && S.cls.state === 'ended' && S.final) {
      if (S.conn) { try { S.conn.close(); } catch (e) { /* ignore */ } }
      S.conn = null; S.wiped = true; store(null);
      $('netBadge').hidden = true;
      renderClass();
      return;
    }
    if (code === 'no-class' || code === 'ended' || code === 'key' || code === 'role' || code === 'gone' || code === 'taken') {
      var why = code === 'ended' ? 'Deze klas is al afgerond.' : code === 'gone' ? 'Deze les bestaat niet meer. De gegevens zijn gewist.'
        : code === 'taken' ? 'De les is overgenomen op een ander apparaat. Hier kunt u hem niet meer bedienen.' : 'Deze klas bestaat niet meer, of de link klopt niet.';
      if (S.conn) { try { S.conn.close(); } catch (e) { /* ignore */ } }
      S.conn = null; store(null);
      goPick(why);
    }
  }

  /* ---------- per-team progress tracking (client side, for "stuck" and hardest room) ---------- */
  function progKey(t) { return (t.roomsDone || []).length + '|' + ((t.answers && t.answers.n) || 0) + '|' + (t.finished ? 1 : 0) + '|' + (t.room || ''); }
  function trackTeam(t, first) {
    var k = progKey(t), tr = S.track[t.team];
    if (!tr) { S.track[t.team] = { key: k, at: now(), room: t.room, roomAt: now() }; return; }
    if (tr.key !== k) { tr.key = k; tr.at = now(); }
    if (tr.room !== t.room) {
      if (tr.room) { var rs = S.roomStats[tr.room] || (S.roomStats[tr.room] = { ms: 0, n: 0 }); rs.ms += now() - tr.roomAt; rs.n++; }
      tr.room = t.room; tr.roomAt = now();
    }
    void first;
  }
  function isStuck(t) {
    if (!S.cls || S.cls.state !== 'running' || t.finished) return false;
    var tr = S.track[t.team];
    return !!tr && now() - tr.at > STUCK_MS;
  }
  // Teams as the dashboard and the board show them: the relay's team states, where a team whose wedstrijd result code was typed
  // in gets the score of that code (it holds the pupil's own full count, also what the relay never received). A code is matched
  // to a team by its name index; a code without a matching team becomes its own row (n after the last team).
  function teamList() {
    var list = Object.keys(S.teams).map(function (k) { return S.teams[k]; }).sort(function (a, b) { return (a.n || 0) - (b.n || 0); });
    if (!S.liveCodes.length || !Score) return list;
    var extra = [], maxN = list.reduce(function (m, t) { return Math.max(m, t.n || 0); }, 0), best = {}, codes = [];
    // A code holds the pupil's whole record: more completed questions is the more complete record (points only within that).
    var pts = function (d) { var x = Score.score(Score.stateFromCounts(d, rooms()), rooms()); return x.done * 1000 + x.points; };
    var full = function (T) { var x = Score.score(T, rooms()); return x.done * 1000 + x.points; };
    // One row per team: a second code with the same name index (the pupil asked for a new code later) never counts twice, the better one stays.
    S.liveCodes.forEach(function (d) {
      if (d.name == null) { codes.push(d); return; }
      if (!best[d.name] || pts(d) > pts(best[d.name])) best[d.name] = d;
    });
    Object.keys(best).forEach(function (k) { codes.push(best[k]); });
    codes.forEach(function (d) {
      var hit = null;
      if (d.name != null) for (var i = 0; i < list.length; i++) if (list[i].name === d.name) { hit = list[i]; break; }
      if (hit) {
        // The team is on the relay too: the code only counts when it holds more than the relay has (never double, never less).
        var idx = list.indexOf(hit), fromCode = Score.stateFromCounts(d, rooms(), hit.roomsDone);
        if (full(fromCode) > full(hit)) list[idx] = Object.assign({}, hit, fromCode, { qs: null, byCode: d.code });
      } else {
        var n = maxN + extra.length + 1, nm = d.name != null && P.TEAM_NAMES ? P.TEAM_NAMES[d.name] : null;
        extra.push(Object.assign({ team: 'code-' + d.code.replace(/-/g, ''), n: n, label: nm || ('Groep ' + n), colour: COLOURS[colourIdx(n)], name: d.name, online: false,
          room: null, answers: { n: 0, firstRight: 0, hints: d.hints }, pre: null, post: null, sec: 0, byCode: d.code }, Score.stateFromCounts(d, rooms())));
      }
    });
    return list.concat(extra);
  }

  /* ---------- timer ---------- */
  function leftMs() {
    var t = S.cls && S.cls.timer;
    if (!t) return S.minutes * 60000;
    if (P.timerLeft) { try { var v = P.timerLeft(t, serverNow()); if (typeof v === 'number') return v; } catch (e) { /* fall through */ } }
    if (t.running && t.endsAt) return Math.max(0, t.endsAt - serverNow());
    return Math.max(0, t.leftMs || 0);
  }
  var lastMin = null, lastClock = '', lastBoardKey = '';
  function tick() {
    if (S.mode !== 'live' || !S.cls) return;
    var ms = leftMs(), txt = mmss(ms), state = S.cls.state, t = S.cls.timer || {};
    if (state === 'lobby') txt = mmss(S.minutes * 60000);
    if (txt !== lastClock) {
      lastClock = txt;
      $('clock').textContent = txt; $('pjClock').textContent = txt;
      $('clock').classList.toggle('low', state === 'running' && ms < 5 * 60000);
    }
    var st = state === 'ended' ? 'Afgerond' : state === 'lobby' ? 'Wachten op start' : (ms <= 0 ? 'Tijd is om' : t.running ? 'Bezig' : 'Gepauzeerd');
    if ($('timerState').textContent !== st) { $('timerState').textContent = st; $('pjState').textContent = st; }
    if (boardOn() && !$('projector').hidden) BoardView.clock($('board'), boardClock(), boardState(), boardPaused());
    if (state === 'lobby' && S.endTime) renderEndTime();
    // The board window gets a new board when its text changes (whole minutes, pause): publishBoard sends nothing otherwise.
    if (boardOn()) { var bk = boardClock() + '|' + boardState(); if (bk !== lastBoardKey) { lastBoardKey = bk; publishBoard(); } }
    if (state === 'running' && t.running) {
      var m = Math.ceil(ms / 60000);
      if (lastMin !== null && m !== lastMin) announce(ms <= 0 ? 'De tijd is om.' : 'Nog ' + m + (m === 1 ? ' minuut.' : ' minuten.'));
      lastMin = m;
    }
  }
  function renderTimerButtons() {
    var t = (S.cls && S.cls.timer) || {};
    var b = $('btnPause');
    b.textContent = t.running ? 'Pauze' : 'Verder';
    b.setAttribute('aria-label', t.running ? 'Pauze, de tijd stopt' : 'Verder, de tijd loopt weer');
  }

  /* ---------- class view rendering ---------- */
  // PLAN v3 S4: the relay sends a message per event; this page draws the class at most once per second.
  var renderPending = false, lastRender = 0;
  function scheduleRender() {
    if (renderPending) return;
    renderPending = true;
    setTimeout(function () { renderPending = false; renderClass(); }, Math.max(0, lastRender + 1000 - Date.now()));
  }

  function renderClass() {
    if (S.mode !== 'live') return;
    lastRender = Date.now();
    var cls = S.cls || {}, state = cls.state || 'lobby', L = S.lesson;
    $('hClass').textContent = L ? L.title : 'Les';
    $('pjTitle').textContent = L ? L.title : 'Les';
    $('clsStep').textContent = state === 'lobby' ? 'Stap 2 van 3: teams laten meedoen' : state === 'running' ? 'Stap 3 van 3: de les loopt' : 'Afgerond';
    show('lobby', state === 'lobby');
    show('running', state !== 'lobby');
    show('running2', state !== 'lobby');
    show('vResults', state !== 'lobby');
    show('vEnd', true);
    show('btnEnd', state !== 'ended');
    show('btnNew', state === 'ended');
    $('minVal').textContent = S.minutes + ' min';
    $('minDown').disabled = S.minutes <= 5; $('minUp').disabled = S.minutes >= 90;
    document.querySelector('.timer-btns').hidden = state === 'ended';
    renderLobby();
    renderGrid();
    renderSummary();
    renderResults();
    renderLiveCodes();
    renderProjectorBar();
    renderContest();
    renderHeat();
    renderDebrief();
    renderEndTime();
    renderTimerButtons();
    tick();
  }

  /* ---------- wedstrijd: labels in the dashboard, and the board in the projector view ---------- */
  function renderContest() {
    var on = isContest();
    show('clsMode', on);
    $('btnProjectorTxt').textContent = on ? 'Bord voor de klas' : 'Projectorweergave';
    $('lobbyLead').textContent = on
      ? 'Teams verschijnen hier zodra ze meedoen. Elk team krijgt een naam uit een vaste lijst.'
      : 'Teams verschijnen hier zodra ze meedoen. Elk team ziet zijn eigen naam en kleur groot op het scherm.';
    var stuck = document.querySelector('label[for="fltStuck"]');
    if (stuck) stuck.hidden = on; // BO2: no "stuck" filter with team names in a wedstrijd
    show('btnBoardWin', on && !!BoardView);
    var ended = !!S.cls && S.cls.state === 'ended';
    if (ended) S.manage = false;
    show('btnManage', on && !ended);
    $('btnManage').setAttribute('aria-expanded', String(S.manage));
    $('btnManage').textContent = S.manage ? 'Klaar met beheren' : 'Teams beheren';
    show('manageNote', on && S.manage);
    $('teamGrid').setAttribute('aria-label', on ? 'Teams' : 'Voortgang per team');
    // DO16: "Toon 10 seconden" only when the class does not see this screen.
    show('btnShowRec', !(on && S.mirror));
    if (on && $('fltStuck').checked) $('fltStuck').checked = false;
    renderBoard();
  }
  function vorm() { return (S.cls && S.cls.vorm === 'race') ? 'race' : 'klasdoel'; }
  function boardOn() { return isContest() && !!Board && !!BoardView && !!S.cls && S.cls.state !== 'lobby'; }
  function boardPaused() { var t = (S.cls && S.cls.timer) || {}; return !!(S.cls && S.cls.state === 'running' && !t.running && leftMs() > 0); }
  function boardState() {
    var st = S.cls && S.cls.state, t = (S.cls && S.cls.timer) || {};
    if (st === 'ended') return 'Afgelopen';
    if (leftMs() <= 0) return 'Maak je vraag af';
    return t.running ? 'Bezig' : 'Pauze';
  }
  // The board shows whole minutes, like the pupil screens (DO8: no seconds for the class).
  function boardClock() {
    var ms = leftMs();
    if (S.cls && S.cls.state === 'ended') return 'Klaar';
    if (ms <= 0) return 'Tijd is om';
    return 'Nog ' + Math.ceil(ms / 60000) + ' min';
  }
  function boardView() { return S.blank ? 'leeg' : vorm() === 'race' ? 'top3' : 'klasdoel'; }
  // BO6: at the end of a race the podium shows at most 20 seconds (the teacher can skip it), then the class result.
  function startEndStage() {
    clearTimeout(S.podiumT);
    S.endStage = vorm() === 'race' ? 'podium' : 'klas';
    if (S.endStage === 'podium') S.podiumT = setTimeout(function () { S.endStage = 'klas'; renderBoard(); }, Board ? Board.PODIUM_MS : 20000);
  }
  function renderBoard() {
    var on = boardOn(), lobbyOn = isContest() && !!S.cls && S.cls.state === 'lobby';
    show('pjView', on);
    show('pjBlank', on);
    show('board', on);
    document.querySelector('#projector .pj-body').hidden = on;
    show('pjLobby', lobbyOn);
    var js = $('pjJoinSmall');
    js.hidden = !on || S.cls.state === 'ended';
    if (S.code) js.textContent = 'Meedoen: ' + shortUrl(joinUrl(S.code)) + ', code ' + S.code;
    var ended = !!S.cls && S.cls.state === 'ended';
    Array.prototype.forEach.call(document.querySelectorAll('#pjView [data-vorm]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-vorm') === vorm()));
      b.disabled = ended;
    });
    $('pjBlank').setAttribute('aria-pressed', String(S.blank));
    show('pjBlankTime', on && S.blank);
    $('pjBlankTime').setAttribute('aria-pressed', String(!S.blankTime));
    show('pjSkip', on && ended && !S.blank && S.endStage === 'podium');
    if (lobbyOn) {
      $('pjLobby').innerHTML = teamList().slice().sort(Board ? Board.byName : undefined).map(function (t) { return '<li data-team="' + esc(t.team) + '"><span class="b-mark">' + marker(t.n) + '</span><span>' + esc(t.label) + '</span></li>'; }).join('');
    }
    show('pjDeb', on && ended && !S.blank && !S.spot && S.endStage !== 'nabespreking' && !!Regie);
    show('pjSpotEnd', on && !!S.spot);
    publishBoard();
    if (!on || $('projector').hidden) return;
    BoardView.render($('board'), boardData());
  }
  // What the board shows (in this tab and in the board window).
  function boardData() {
    var ts = teamList(), ended = !!S.cls && S.cls.state === 'ended';
    var m = Board.model(ts, rooms(), { view: boardView(), ended: ended });
    m.goal = Board.classGoal(ts, rooms(), activeCount() || ts.filter(function (t) { return t.weg !== true; }).length); // the relay's goal counts the active teams on the relay
    return { model: m, ended: ended, stage: S.blank ? 'klas' : S.endStage, title: S.lesson ? S.lesson.title : '',
      clock: boardClock(), stateText: boardState(), paused: boardPaused(), noTime: S.blank && !S.blankTime, mark: marker,
      spot: S.spot && Regie && !S.blank ? Regie.spotlight(ts, rooms(), regieOpts(), S.spot.room, S.spot.q) : null,
      debrief: ended && Regie ? Regie.debrief(ts, rooms(), { data: S.lessonData, nab: S.nab }) : null };
  }

  /* ---------- board window over a BroadcastChannel (PLAN v3 DO16) ---------- */
  // The window (bord.html) shows what this tab posts and can control nothing. Messages carry only board html, the lesson title
  // and the join line: never the teacher key, the recovery code or anything per team beyond the top 3 the board itself shows.
  var bc = null, lastPost = '';
  function channel() {
    if (bc === null) {
      try {
        bc = typeof BroadcastChannel === 'function' ? new BroadcastChannel(BOARD_CHANNEL) : false;
        if (bc) bc.onmessage = function (e) { if (e && e.data && e.data.t === 'hallo') { lastPost = ''; publishBoard(); } };
      } catch (e) { bc = false; }
    }
    return bc || null;
  }
  function lobbyBoardHtml() {
    var url = S.code ? joinUrl(S.code) : '', ts = teamList().slice().sort(Board ? Board.byName : undefined);
    return '<div class="bw-lobby"><div class="pj-join"><p class="pj-url">' + esc(shortUrl(url)) + '</p><p class="pj-code">' + (S.code ? codeHtml(S.code) : '') + '</p>' +
      '<div class="pj-qr" aria-hidden="true">' + (url ? qrSvg(url) : '') + '</div></div>' +
      '<div class="pj-status"><p class="pj-state">' + (ts.length === 1 ? '1 team doet mee' : ts.length + ' teams doen mee') + '</p></div>' +
      (ts.length ? '<ul class="pj-lobby" aria-label="Teams die meedoen">' + ts.map(function (t) { return '<li><span class="b-mark">' + marker(t.n) + '</span><span>' + esc(t.label) + '</span></li>'; }).join('') + '</ul>' : '') + '</div>';
  }
  function boardMessage() {
    var idle = { t: 'bord', html: '<p class="b-note">Wacht op het docentscherm. Laat het tabblad van de les open.</p>', title: 'Escape 18', join: '' };
    if (S.mode !== 'live' || !S.cls || !isContest() || !BoardView || !Board) return idle;
    var title = S.lesson ? S.lesson.title : 'Les';
    if (S.cls.state === 'lobby') return { t: 'bord', html: lobbyBoardHtml(), title: title, join: '' };
    return { t: 'bord', html: BoardView.html(boardData()), title: title, join: S.cls.state === 'ended' || S.blank ? '' : 'Meedoen: ' + shortUrl(joinUrl(S.code)) + ', code ' + S.code };
  }
  function publishBoard() {
    var c = channel();
    if (!c) return;
    var msg = boardMessage(), key = JSON.stringify(msg);
    if (key === lastPost) return;
    lastPost = key;
    try { c.postMessage(msg); } catch (e) { /* closed */ }
  }
  function openBoardWindow() {
    channel();
    // noopener: the window gets no handle on this tab, and browsers then give it no copy of this tab's sessionStorage (the
    // window clears any copy itself too).
    var w = null;
    try { w = window.open(new URL('bord.html', location.href).href, 'e18p-bord', 'noopener'); } catch (e) { w = null; }
    void w;
    lastPost = ''; publishBoard();
    announce('Het bordvenster is geopend. Sleep het naar het digibord.');
  }

  /* ---------- heatmap and uitlichten (PLAN v3 DO3, DO6) ---------- */
  function regieOpts() { return { data: S.lessonData, ended: !!(S.cls && S.cls.state === 'ended') }; }
  function heatCell(v, shade) {
    if (v == null) return '<td class="num heat-cell is-none">-</td>';
    var c = !shade ? '' : v <= 30 ? ' h-low' : v <= 60 ? ' h-mid' : ' h-high';
    return '<td class="num heat-cell' + c + '">' + v + '%</td>';
  }
  function optsText(r) {
    if (r.options) return r.options.map(function (o) { return '<span class="heat-opt' + (o.right ? ' is-right' : '') + '">' + esc(o.letter) + ' ' + o.pct + '%' + (o.right ? ' (goed)' : '') + '</span>'; }).join(' ');
    if (!r.answered) return '<span class="muted">-</span>';
    if (!r.open) return '<span class="muted">bij 80 procent voorbij</span>';
    return '<span class="muted">-</span>';
  }
  function renderHeat() {
    var on = isContest() && !!Regie && S.mode === 'live' && !!S.cls && S.cls.state !== 'lobby';
    show('heat', on);
    if (!on) return;
    var ended = S.cls.state === 'ended', hm = Regie.heatmap(teamList(), rooms(), regieOpts());
    $('hHeat').textContent = ended ? 'Hoe ging het per vraag?' : 'Welke vraag mist de klas?';
    var head = '<tr><th scope="col">Vraag</th><th scope="col" class="num">Voorbij</th><th scope="col" class="num">In één keer goed</th>' +
      '<th scope="col" class="num">Na hint of tweede poging</th><th scope="col" class="num">0 punten</th><th scope="col">Keuzes</th><th scope="col"><span class="sr">Uitlichten</span></th></tr>';
    var body = hm.rows.map(function (r) {
      var k = r.room + '/' + r.q, lit = !!S.spot && S.spot.room === r.room && S.spot.q === r.q;
      return '<tr' + (lit ? ' class="is-lit"' : '') + '><th scope="row"><span class="heat-room">' + esc(r.roomTitle) + '</span> ' + esc(r.label) + '</th>' +
        '<td class="num">' + r.past + ' van ' + hm.teams + '</td>' + heatCell(r.first, true) + heatCell(r.later) + heatCell(r.zero) +
        '<td class="heat-opts">' + optsText(r) + '</td>' +
        '<td><button type="button" class="btn ghost small" data-spot="' + esc(k) + '" aria-pressed="' + lit + '">Uitlichten<span class="sr">: ' + esc(r.label) + '</span></button></td></tr>';
    }).join('');
    var html = '<table class="table heat"><caption class="sr">Per vraag: deel van de teams, afgerond op 10 procent</caption><thead>' + head + '</thead><tbody>' + body + '</tbody></table>' +
      '<p class="small heat-legend"><span class="heat-key h-low">tot 30%</span> <span class="heat-key h-mid">40 tot 60%</span> <span class="heat-key h-high">70% of meer</span> in één keer goed. Een streepje: nog minder dan 3 antwoorden.</p>';
    var wrap = $('heatWrap');
    if (wrap.__html !== html) {
      var had = document.activeElement && wrap.contains(document.activeElement) ? document.activeElement.getAttribute('data-spot') : null;
      wrap.__html = html; wrap.innerHTML = html;
      if (had) { var b = wrap.querySelector('[data-spot="' + (window.CSS && CSS.escape ? CSS.escape(had) : had) + '"]'); if (b) b.focus(); }
    }
    var sp = S.spot ? Regie.spotlight(teamList(), rooms(), regieOpts(), S.spot.room, S.spot.q) : null;
    show('spotBar', !!sp);
    if (sp) $('spotTxt').textContent = 'Uitgelicht op het bord: ' + sp.label + '.' + (sp.open ? ' Het bord toont hoe de teams kozen en het goede antwoord.' : ' Het bord toont alleen de vraag: nog geen 80 procent van de teams is voorbij.') + (S.spotPaused ? ' De klas is op pauze.' : '');
  }
  function spotOn(k) {
    var cut = k.indexOf('/');
    if (!Regie || cut < 0 || !S.cls) return;
    var room = k.slice(0, cut), q = k.slice(cut + 1);
    if (S.spot && S.spot.room === room && S.spot.q === q) { spotOff(); return; }
    S.spot = { room: room, q: q }; S.blank = false;
    var t = S.cls.timer || {};
    // DO6: one click puts the question on the board and pauses the class.
    if (S.cls.state === 'running' && t.running) { send({ t: 'timer', action: 'pause' }); S.spotPaused = true; }
    renderBoard(); renderHeat();
    var sp = Regie.spotlight(teamList(), rooms(), regieOpts(), room, q);
    announce('Uitgelicht op het bord: ' + (sp ? sp.label : 'vraag') + '.' + (S.spotPaused ? ' De klas is op pauze.' : ''));
  }
  function spotOff() {
    if (!S.spot) return;
    var resume = S.spotPaused && S.cls && S.cls.state === 'running';
    S.spot = null; S.spotPaused = false;
    if (resume) send({ t: 'timer', action: 'resume' });
    renderBoard(); renderHeat();
    announce(resume ? 'Het bord toont het spel weer. De tijd loopt verder.' : 'Het bord toont het spel weer.');
  }

  /* ---------- debrief (PLAN v3 DO7) ---------- */
  function renderDebrief() {
    var on = isContest() && !!Regie && S.mode === 'live' && !!S.cls && S.cls.state === 'ended';
    show('deb', on);
    if (!on) return;
    var db = Regie.debrief(teamList(), rooms(), { data: S.lessonData, nab: S.nab });
    $('hDeb').textContent = db.few ? 'Nabespreking: om nog even te bespreken' : 'Nabespreking: drie begrippen';
    $('debLead').textContent = db.few ? 'Minder dan 5 teams speelden mee. Deze vragen kunt u nog even bespreken.'
      : 'De drie vragen die de klas het minst vaak in één keer goed had. Per vraag een begrip, één zin uitleg en een bespreekvraag uit de les.';
    var html = db.items.map(function (it) {
      return '<li>' + (it.concept ? '<b>' + esc(it.concept) + '</b>' + (it.pct != null ? ' <span class="muted">(' + it.pct + '% in één keer goed)</span>' : '') : '') +
        (it.explain ? '<br>' + esc(it.explain) : '') + '<br><i>Bespreek:</i> ' + esc(it.ask) + (it.bron ? '<br><span class="muted small">Bron: ' + esc(it.bron) + '</span>' : '') + '</li>';
    }).join('');
    if ($('debList').__html !== html) { $('debList').__html = html; $('debList').innerHTML = html; }
    show('btnWipe', !S.wiped && !!S.conn);
    $('wipeNote').textContent = S.wiped ? 'De gegevens van deze les zijn van de server gewist. De nabespreking staat alleen nog op dit scherm, tot u het tabblad sluit of een nieuwe les kiest.'
      : 'Over 10 minuten wist de server alles van deze les vanzelf. De nabespreking blijft hier staan.';
  }
  function showDebrief() {
    clearTimeout(S.podiumT);
    S.endStage = 'nabespreking'; S.spot = null; S.blank = false;
    renderBoard(); renderDebrief();
    announce('Het bord toont de nabespreking.');
  }

  /* ---------- end time and play time (PLAN v3 DO1) ---------- */
  function endTimeMinutes() { return Regie ? Regie.playMinutes(S.endTime, Date.now()) : { minutes: 25, raw: null, short: false, err: null }; }
  function renderEndTime() {
    var on = isContest() && !!S.endTime && !!S.cls && S.cls.state === 'lobby', el = $('endTimeNote');
    el.hidden = !on;
    if (!on) return;
    var r = endTimeMinutes();
    var txt = r.err ? 'De eindtijd ' + S.endTime + ' is al voorbij. De klas speelt ' + r.minutes + ' minuten.'
      : 'De les eindt om ' + S.endTime + '. Bij de start rekenen we de speeltijd opnieuw uit: nu ' + r.minutes + ' minuten, daarna 8 minuten voor de nabespreking.' + (r.short ? ' Er is weinig tijd. Kies een kortere variant.' : '');
    var cls = 'note' + (r.err || r.short ? ' warn' : '');
    if (el.textContent !== txt) el.textContent = txt;
    if (el.className !== cls) el.className = cls;
    if (S.minutes !== r.minutes) { S.minutes = r.minutes; $('minVal').textContent = S.minutes + ' min'; }
  }
  // SP2: one click switches the game form for the whole class (the relay tells the pupils; they then see their care score).
  function setVorm(v) {
    if (!P.VORMEN || P.VORMEN.indexOf(v) < 0 || !S.cls || S.cls.state === 'ended') return;
    S.blank = false;
    if (S.cls.vorm !== v) { S.cls.vorm = v; send({ t: 'vorm', vorm: v }); }
    renderBoard();
    announce(v === 'race' ? 'Het bord toont het klasdoel en de top 3.' : 'Het bord toont het klasdoel.');
  }

  function renderLobby() {
    var ts = teamList();
    if (isContest() && Board) ts = ts.slice().sort(Board.byName);
    $('lobbyCount').textContent = ts.length + (ts.length === 1 ? ' team' : ' teams');
    $('lobbyTeams').innerHTML = ts.length ? ts.map(function (t) {
      return '<li class="' + (t.online ? '' : 'off') + '" data-team="' + esc(t.team) + '">' + (isContest() ? '<span class="b-mark">' + marker(t.n) + '</span>' : swatch(t.n)) + '<span>' + esc(t.label) + '</span>' + (t.online ? '' : '<span class="badge muted">offline</span>') + '</li>';
    }).join('') : '<li class="off">Nog geen teams. Laat de leerlingen de code invoeren.</li>';
  }

  function pct(t) { var a = t.answers || {}; return a.n ? Math.round((a.firstRight || 0) / a.n * 100) : null; }
  function score(x) { return x && typeof x.score === 'number' ? x.score + '/' + (x.max || (S.lesson && S.lesson.checkMax) || 4) : '-'; }

  // BO2: in a wedstrijd the team list is alphabetical with the connection only: no points, rooms, "stuck" or "Klaar" per team.
  // DO9 (light): with "Teams beheren" open, each team gets "Uit de les halen" (or "Terugzetten") and "Andere naam" (the next
  // free name from the list). Still no points, rooms or places per team.
  function contestGrid(ts) {
    $('gridEmpty').hidden = !!ts.length; $('gridEmpty').textContent = ts.length ? '' : 'Nog geen teams.';
    var man = S.manage && !!S.cls && S.cls.state !== 'ended';
    var html = ts.slice().sort(Board.byName).map(function (t) {
      var relay = !!S.teams[t.team], weg = t.weg === true;
      return '<li class="team is-contest' + (t.online ? '' : ' is-off') + (weg ? ' is-weg' : '') + '" data-team="' + esc(t.team) + '">' +
        '<div class="team-head"><span class="b-mark">' + marker(t.n) + '</span><h3>' + esc(t.label) + '</h3></div>' +
        '<div class="badges">' + (t.online ? '<span class="badge ok"><span class="dot" aria-hidden="true"></span>online</span>' : '<span class="badge muted">offline</span>') +
        (weg ? '<span class="badge warn">uit de les</span>' : '') + '</div>' +
        (man && relay ? '<div class="row team-manage"><button type="button" class="btn ghost small" data-weg="' + esc(t.team) + '">' + (weg ? 'Terugzetten' : 'Uit de les halen') + '<span class="sr">: ' + esc(t.label) + '</span></button>' +
          (weg ? '' : '<button type="button" class="btn ghost small" data-hernoem="' + esc(t.team) + '">Andere naam<span class="sr">: ' + esc(t.label) + '</span></button>') + '</div>' : '') +
        '</li>';
    }).join('');
    var grid = $('teamGrid');
    if (grid.__html === html) return;
    var had = document.activeElement && grid.contains(document.activeElement) ? document.activeElement : null;
    var keep = had ? (had.getAttribute('data-weg') ? '[data-weg="' + had.getAttribute('data-weg') + '"]' : had.getAttribute('data-hernoem') ? '[data-hernoem="' + had.getAttribute('data-hernoem') + '"]' : null) : null;
    grid.__html = html; grid.innerHTML = html;
    if (keep) { var b = grid.querySelector(keep); if (b) b.focus(); }
  }
  function renderGrid() {
    if (isContest() && Board) { contestGrid(teamList()); return; }
    var ts = teamList(), only = $('fltStuck').checked, R = rooms(), total = R.length;
    var shown = ts.filter(function (t) { return !only || isStuck(t); });
    var empty = $('gridEmpty');
    if (!ts.length) { empty.hidden = false; empty.textContent = 'Nog geen teams.'; }
    else if (!shown.length) { empty.hidden = false; empty.textContent = 'Geen enkel team zit vast. Goed bezig.'; }
    else empty.hidden = true;
    $('teamGrid').__html = null;
    $('teamGrid').innerHTML = shown.map(function (t) {
      var done = (t.roomsDone || []).length, stuck = isStuck(t), p = pct(t), a = t.answers || {};
      var segs = R.map(function (r) {
        var d = (t.roomsDone || []).indexOf(r.id) >= 0, c = !d && t.room === r.id;
        return '<span class="' + (d ? 'done' : c ? 'cur' : '') + '"></span>';
      }).join('');
      var badges = [];
      badges.push(t.online ? '<span class="badge ok"><span class="dot" aria-hidden="true"></span>online</span>' : '<span class="badge muted">offline</span>');
      if (t.finished) badges.push('<span class="badge ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>Klaar in ' + Math.max(1, Math.round((t.sec || 0) / 60)) + ' min</span>');
      if (stuck) badges.push('<span class="badge warn"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2l7 12H1z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 6.5v3.5M8 11.5v1" stroke="currentColor" stroke-width="2"/></svg>Zit vast</span>');
      var cur = t.finished ? 'Klaar' : t.room ? roomTitle(t.room) : 'Nog niet begonnen';
      var c = colourIdx(t.n);
      return '<li class="team' + (t.online ? '' : ' is-off') + (t.finished ? ' is-done' : '') + '" style="--tc:' + HEX[c] + '">' +
        '<div class="team-head">' + swatch(t.n) + '<h3>' + esc(t.label) + '</h3></div>' +
        '<div class="badges">' + badges.join('') + '</div>' +
        '<div><div class="segs" aria-hidden="true">' + segs + '</div><p class="prog-text">' + done + ' van ' + total + ' kamers klaar</p></div>' +
        '<dl>' +
        '<dt>Nu in</dt><dd>' + esc(cur) + '</dd>' +
        '<dt>Eerste keer goed</dt><dd>' + (p === null ? '-' : p + '%') + (a.n ? ' <span class="muted">(' + a.n + ' vragen)</span>' : '') + '</dd>' +
        '<dt>Hints</dt><dd>' + (a.hints || 0) + '</dd>' +
        (isContest() ? '' : '<dt>Voortoets</dt><dd>' + score(t.pre) + '</dd>' + '<dt>Natoets</dt><dd>' + score(t.post) + '</dd>') +
        '</dl></li>';
    }).join('');
  }

  function median(arr) { if (!arr.length) return 0; var s = arr.slice().sort(function (a, b) { return a - b; }); var m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }

  var HARD_MIN_N = 5;
  function hardestRoom() {
    // Prefer per-room first-try data if the relay provides it (TeamState.perRoom), else the longest average time per room.
    var R = rooms(), best = null;
    var agg = {};
    teamList().forEach(function (t) {
      var pr = t.perRoom || t.roomAnswers;
      if (pr && typeof pr === 'object') Object.keys(pr).forEach(function (rid) {
        var x = pr[rid] || {}, g = agg[rid] || (agg[rid] = { n: 0, right: 0 });
        g.n += x.n || 0; g.right += x.firstRight || 0;
      });
    });
    // Name a room only with enough data: at least 2 rooms, each with at least HARD_MIN_N answers (LOW_MIN_N in backend/Code.gs).
    var counted = 0;
    Object.keys(agg).forEach(function (rid) {
      var g = agg[rid]; if (g.n < HARD_MIN_N) return;
      var p = g.right / g.n; counted++;
      if (!best || p < best.v) best = { id: rid, v: p, kind: 'pct' };
    });
    if (best && counted >= 2) return roomTitle(best.id) + ' (' + Math.round(best.v * 100) + '% eerste keer goed)';
    best = null; counted = 0;
    R.forEach(function (r) {
      var rs = S.roomStats[r.id]; if (!rs || rs.n < HARD_MIN_N) return;
      var avg = rs.ms / rs.n; counted++;
      if (!best || avg > best.v) best = { id: r.id, v: avg };
    });
    if (best && counted >= 2) return roomTitle(best.id) + ' (gemiddeld ' + Math.max(1, Math.round(best.v / 60000)) + ' min)';
    return null;
  }

  function renderSummary() {
    var ts = teamList(), total = rooms().length;
    var fin = ts.filter(function (t) { return t.finished; }).length;
    var med = median(ts.map(function (t) { return (t.roomsDone || []).length; }));
    var stuck = ts.filter(isStuck).length;
    var hard = hardestRoom();
    if (isContest() && Board) {
      ts = ts.filter(function (t) { return t.weg !== true; }); fin = ts.filter(function (t) { return t.finished; }).length;
      var g = Board.classGoal(ts, rooms(), activeCount() || ts.length);
      $('summary').innerHTML =
        '<div class="stat"><b>' + g.open + ' van ' + g.goal + '</b><span>kamers open voor het klasdoel</span></div>' +
        '<div class="stat"><b>' + fin + ' van ' + ts.length + '</b><span>teams klaar</span></div>' +
        '<div class="stat"><b>' + esc(hard || 'Nog te weinig gegevens') + '</b><span>lastigste kamer</span></div>';
      return;
    }
    $('summary').innerHTML =
      '<div class="stat"><b>' + fin + ' van ' + ts.length + '</b><span>teams klaar</span></div>' +
      '<div class="stat"><b>' + String(med).replace('.', ',') + ' van ' + total + '</b><span>kamers klaar (mediaan)</span></div>' +
      '<div class="stat"><b>' + stuck + '</b><span>' + (stuck === 1 ? 'team zit vast' : 'teams zitten vast') + '</span></div>' +
      '<div class="stat"><b>' + esc(hard || 'Nog te weinig gegevens') + '</b><span>lastigste kamer</span></div>';
  }

  function renderProjectorBar() {
    var ts = teamList(), total = rooms().length;
    var done = ts.reduce(function (s, t) { return s + (t.roomsDone || []).length; }, 0), max = ts.length * total;
    var pc = max ? Math.round(done / max * 100) : 0;
    $('pjBar').firstElementChild.style.width = pc + '%';
    $('pjBar').setAttribute('aria-valuenow', String(pc));
    var fin = ts.filter(function (t) { return t.finished; }).length;
    $('pjBarText').textContent = S.cls && S.cls.state === 'lobby'
      ? ts.length + (ts.length === 1 ? ' team doet mee' : ' teams doen mee')
      : done + ' van ' + max + ' kamers open. ' + fin + ' van ' + ts.length + ' teams klaar.';
  }

  /* ---------- results (live + offline share rows) ---------- */
  function resultRows() {
    if (S.mode === 'offline') return S.offline.map(function (r, i) {
      return { team: 'Groep ' + (i + 1), kleur: '', n: i + 1, points: null, roomsDone: r.roomsDone, roomsTotal: r.roomsTotal, pct: r.firstRightPct, hints: r.hints,
        pre: r.pre, post: r.post, max: r.checkMax, finished: r.finished, minutes: r.minutes, code: r.code };
    });
    var total = rooms().length, cm = (S.lesson && S.lesson.checkMax) || 4;
    return teamList().map(function (t) {
      return { team: isContest() ? t.label : 'Team ' + t.n, kleur: COLOURS[colourIdx(t.n)], n: t.n, points: null, byCode: t.byCode || null, roomsDone: (t.roomsDone || []).length, roomsTotal: total, pct: pct(t),
        hints: (t.answers && t.answers.hints) || 0, pre: t.pre ? t.pre.score : null, post: t.post ? t.post.score : null,
        max: (t.pre && t.pre.max) || (t.post && t.post.max) || cm, finished: !!t.finished, minutes: t.finished ? Math.max(1, Math.round((t.sec || 0) / 60)) : null };
    });
  }
  function nz(v) { return v === null || v === undefined ? '' : v; }

  // BO2 and BO6: in a wedstrijd no table per team, also not at the end; only the class result.
  function contestResults() {
    var ts = teamList(), g = Board.classGoal(ts, rooms(), activeCount() || ts.length);
    var fin = ts.filter(function (t) { return t.finished; }).length;
    $('resWrap').innerHTML = '<div class="res-class"><p><b>Samen ' + g.open + ' ' + (g.open === 1 ? 'kamer' : 'kamers') + ' open.</b> Klasdoel: ' + g.goal + ' ' + (g.goal === 1 ? 'kamer' : 'kamers') +
      (g.reached ? ', gehaald.' : '.') + '</p><p>' + fin + ' van ' + ts.length + ' teams hebben de les uitgespeeld.</p>' +
      '<p class="small muted">In de live-wedstrijd toont dit scherm geen uitslag per team. Zo wijst niemand een team aan, ook niet als de klas meekijkt.</p></div>';
    ['btnCsv', 'btnCopy', 'btnPrint'].forEach(function (id) { show(id, false); });
  }
  function renderResults() {
    ['btnCsv', 'btnCopy', 'btnPrint'].forEach(function (id) { show(id, true); });
    if (S.mode === 'live' && isContest() && Board) { contestResults(); return; }
    var rows = resultRows(), off = S.mode === 'offline', pc = false;
    var ck = checksCol(), cols = 7 + (pc ? 1 : 0) + (ck ? 2 : 0) + (off ? 1 : 0);
    var head = '<tr><th scope="col">Team</th>' + (off ? '<th scope="col">Code</th>' : '<th scope="col">Kleur</th>') + (pc ? '<th scope="col" class="num">Punten</th>' : '') +
      '<th scope="col" class="num">Kamers</th><th scope="col" class="num">Eerste keer goed</th><th scope="col" class="num">Hints</th>' +
      (ck ? '<th scope="col" class="num">Voortoets</th><th scope="col" class="num">Natoets</th>' : '') + '<th scope="col">Klaar</th><th scope="col" class="num">Minuten</th>' +
      (off ? '<th scope="col"><span class="sr">Verwijderen</span></th>' : '') + '</tr>';
    var body = rows.length ? rows.map(function (r, i) {
      return '<tr><th scope="row">' + (off ? '' : swatch(r.n)) + esc(r.team) + (r.byCode ? ' <span class="badge muted">code ' + esc(r.byCode) + '</span>' : '') + '</th>' +
        '<td>' + esc(off ? r.code : r.kleur) + '</td>' + (pc ? '<td class="num">' + r.points + '</td>' : '') +
        '<td class="num">' + r.roomsDone + ' van ' + r.roomsTotal + '</td>' +
        '<td class="num">' + (r.pct === null ? '-' : r.pct + '%') + '</td>' +
        '<td class="num">' + r.hints + '</td>' +
        (ck ? '<td class="num">' + (r.pre === null ? '-' : r.pre + '/' + r.max) + '</td>' + '<td class="num">' + (r.post === null ? '-' : r.post + '/' + r.max) + '</td>' : '') +
        '<td>' + (r.finished ? 'Ja' : 'Nee') + '</td>' +
        '<td class="num">' + (r.minutes === null ? '-' : r.minutes) + '</td>' +
        (off ? '<td><button type="button" class="btn ghost small row-del" data-del="' + i + '">Verwijder<span class="sr"> ' + esc(r.team) + '</span></button></td>' : '') +
        '</tr>';
    }).join('') : '<tr><td colspan="' + cols + '" class="muted">' + (off ? 'Nog geen codes ingevoerd.' : 'Nog geen teams.') + '</td></tr>';
    $('resWrap').innerHTML = '<table class="table"><caption class="sr">Resultaten per team</caption><thead>' + head + '</thead><tbody>' + body + '</tbody></table>';
    var none = !rows.length;
    $('btnCsv').disabled = none; $('btnCopy').disabled = none;
  }

  var CSV_COLS = ['team', 'kleur', 'kamers_klaar', 'kamers_totaal', 'eerste_poging_goed_pct', 'hints', 'voortoets', 'natoets', 'klaar', 'minuten'];
  function pointsCol() { return false; } // BO2: never points per team in a table
  // Start and end check: not in a live wedstrijd (the relay does not keep them there; they never count for points).
  function checksCol() { return S.mode === 'offline' || !isContest(); }
  function csvCols() {
    var c = checksCol() ? CSV_COLS : CSV_COLS.filter(function (k) { return k !== 'voortoets' && k !== 'natoets'; });
    return pointsCol() ? c.concat(['punten']) : c;
  }
  function tableData() {
    var pc = pointsCol(), ck = checksCol();
    return resultRows().map(function (r) {
      var a = [r.team, r.kleur, r.roomsDone, r.roomsTotal, nz(r.pct), r.hints].concat(ck ? [nz(r.pre), nz(r.post)] : []).concat([r.finished ? 'ja' : 'nee', nz(r.minutes)]);
      return pc ? a.concat([nz(r.points)]) : a;
    });
  }
  function csvCell(v) { var s = String(v); return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function downloadCsv() {
    var lines = [csvCols().join(';')].concat(tableData().map(function (r) { return r.map(csvCell).join(';'); }));
    var blob = new Blob(['﻿' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
    var d = new Date(), ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var name = 'escape18-' + (S.lesson ? S.lesson.slug : 'les') + '-' + (S.mode === 'offline' ? 'offline' : (S.code || 'klas')) + '-' + ds + '.csv';
    try {
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = name; a.hidden = true; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
      $('resMsg').textContent = 'CSV gedownload: ' + name;
    } catch (e) { $('resMsg').textContent = 'Downloaden lukte niet in deze browser.'; }
  }
  function copyText(text, msgEl, okMsg) {
    var fail = function () {
      // Fallback for browsers that refuse the async clipboard API
      try {
        var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); var ok = document.execCommand && document.execCommand('copy'); ta.remove();
        msgEl.textContent = ok ? okMsg : 'Kopieren werd geweigerd door de browser. Gebruik Download CSV of selecteer en kopieer zelf.';
      } catch (e) { msgEl.textContent = 'Kopieren werd geweigerd door de browser. Gebruik Download CSV of selecteer en kopieer zelf.'; }
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { msgEl.textContent = okMsg; }, fail);
      else fail();
    } catch (e) { fail(); }
  }
  function copyTable() {
    var tsv = [csvCols().join('\t')].concat(tableData().map(function (r) { return r.join('\t'); })).join('\n');
    copyText(tsv, $('resMsg'), 'Tabel gekopieerd. Plak hem in Excel of een document.');
  }

  /* ---------- views ---------- */
  function setView(mode) {
    S.mode = mode;
    show('vPick', mode === 'pick');
    show('vSetup', mode === 'setup');
    show('vClass', mode === 'live');
    show('vOffline', mode === 'offline');
    show('vResults', mode === 'offline');
    show('vEnd', mode === 'live');
    if (mode !== 'live') { $('netBadge').hidden = true; closeProjector(); }
  }

  function goPick(note) {
    if (S.conn) { try { S.conn.close(); } catch (e) { /* ignore */ } }
    S.conn = null; S.cls = null; S.teams = {}; S.track = {}; S.roomStats = {}; S.code = null; S.key = null; S.recovery = null; S.waiting = []; S.offline = []; S.classMode = 'les'; S.blank = false; S.blankTime = true; S.endStage = 'klas'; S.liveCodes = [];
    S.setup = null; S.endTime = ''; S.mirror = true; S.pending = null; S.lessonData = null; S.spot = null; S.spotPaused = false; S.final = false; S.wiped = false; S.manage = false;
    clearTimeout(S.podiumT);
    setView('pick');
    publishBoard();
    if (relayCheckOn()) relayCheck(false);
    var n = $('pickNote'); n.hidden = !note; n.textContent = note || '';
    if (!note && CODES_MODE) showCodesNote();
    focusHeading('hPick');
  }

  function showCodesNote() {
    var n = $('pickNote'); n.className = 'note'; n.textContent = CODES_NOTE; n.hidden = false;
    var lead = document.querySelector('#vPick .lead');
    if (lead) lead.textContent = 'Leerlingen spelen in teams op een laptop of Chromebook, één per team. Ze hebben geen account nodig en typen geen namen. Aan het eind typ je hier hun resultaatcodes in.';
  }

  var FULL_NOTE = 'De live-modus is vandaag vol. Speel de les gewoon of gebruik de bordroute. Leerlingen laten aan het eind een resultaatcode zien, die u hier intypt.';
  var NO_RELAY_NOTE = 'Geen live verbinding: leerlingen krijgen aan het eind een resultaatcode. Ze spelen de les los op hun apparaat en jij typt hun codes hier in. Werkt de verbinding later wel? Klik dan op Andere les kiezen en start de klas opnieuw.';
  function startLive(lesson) {
    // DO1 and DO8: a wedstrijd plays until 8 minutes before the end time of the lesson (15 to 30 minutes), 25 without one.
    S.lesson = lesson; S.minutes = S.classMode === 'wedstrijd' ? endTimeMinutes().minutes : Math.max(5, Math.min(90, Number(lesson.minutes) || 45));
    var btns = document.querySelectorAll('[data-start],[data-offline],[data-invallen],#suGo');
    Array.prototype.forEach.call(btns, function (b) { b.disabled = true; });
    var n = S.mode === 'setup' ? $('suNote') : $('pickNote'); n.hidden = false; n.className = 'note';
    n.textContent = 'Verbinding wordt getest...';
    // Relay check first (again if the last one found nothing: the network may be back). No relay: the result-code mode.
    relayCheck(S.relayVia === 'none').then(function (via) {
      if (via === 'none') throw new Error('geen relay');
      n.textContent = 'Klas wordt aangemaakt...';
      return netCreate(lesson, S.minutes);
    }).then(function (r) {
      if (!r || !r.code || !r.key) throw new Error('geen code');
      n.hidden = true; n.className = 'note warn';
      S.code = r.code; S.key = r.key; S.recovery = r.recovery || null; S.liveCodes = []; S.final = false; S.wiped = false; S.spot = null;
      saveLive();
      enterLive();
    }).catch(function (e) {
      n.hidden = true; n.className = 'note warn';
      // PLAN v3 VE10: the daily cap is reached (or the emergency switch is off): the lesson still works with result codes.
      startOffline(lesson, e && (e.code === 'vol' || e.code === 'uit') ? FULL_NOTE : NO_RELAY_NOTE);
    }).then(function () {
      Array.prototype.forEach.call(btns, function (b) { b.disabled = false; });
    });
  }
  // DO1: the set-up choices live in this tab's sessionStorage only (with the key, as before), so a reload keeps them.
  function saveLive() {
    store({ mode: 'live', code: S.code, key: S.key, recovery: S.recovery, lesson: S.lesson && S.lesson.slug, classMode: S.classMode,
      via: S.relayVia, codes: S.liveCodes.map(function (d) { return d.code; }), endTime: S.endTime || '', mirror: S.mirror, pending: S.pending });
  }
  // Settings the relay takes as commands once the teacher connection is there (board form, up to 30 teams).
  function applyPending() {
    var p = S.pending;
    if (!p || !S.cls || S.cls.state === 'ended') return;
    S.pending = null;
    if (p.vorm === 'race' && S.cls.vorm !== 'race' && S.cls.mode === 'wedstrijd') { S.cls.vorm = 'race'; send({ t: 'vorm', vorm: 'race' }); }
    if (p.max > (S.cls.maxTeams || P.MAX_TEAMS || 20)) send({ t: 'teams', max: Math.min(p.max, P.MAX_TEAMS_UP || 30) });
    saveLive();
  }
  // DO3, DO6, DO7: the lesson's own data (questions, options, explanations, discussion questions) from the same origin, read
  // once when the class starts, so heatmap, uitlichten and debrief need no relay. Lessons are only read, never changed.
  function loadLessonData() {
    var l = S.lesson;
    if (!l || !Regie || (S.lessonData && S.lessonData.__slug === l.slug) || S.lessonDataP === l.slug) return;
    S.lessonDataP = l.slug;
    fetch(lessonFile(l.slug, 'index.html'), { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (txt) {
      if (!S.lesson || S.lesson.slug !== l.slug) return;
      var d = Regie.lessonData(txt);
      S.lessonData = d ? Object.defineProperty(d, '__slug', { value: l.slug }) : { rooms: [], __slug: l.slug };
      renderClass();
    }, function () { S.lessonDataP = null; });
    // PLAN v3 IF3, DO7: the debrief file of the lesson (concept, one sentence, a discussion question and a source per question).
    // Without it the debrief takes the text from the lesson file itself.
    S.nab = null;
    fetch(new URL('nabespreking/' + encodeURIComponent(l.slug) + '.json', baseUrl()).href, { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (S.lesson && S.lesson.slug === l.slug && j && j.les === l.slug) { S.nab = j; renderClass(); } }, function () { /* no file: lesson text */ });
  }

  function enterLive() {
    setView('live');
    S.cls = S.cls || { code: S.code, lesson: S.lesson && S.lesson.slug, mode: S.classMode, minutes: S.minutes, state: 'lobby', timer: { running: false, endsAt: null, leftMs: S.minutes * 60000 } };
    var url = joinUrl(S.code);
    $('classCode').innerHTML = codeHtml(S.code);
    $('pjCode').innerHTML = codeHtml(S.code);
    $('joinUrl').href = url; $('joinUrl').textContent = shortUrl(url);
    $('pjUrl').textContent = shortUrl(url);
    var q = qrSvg(url); $('joinQr').innerHTML = q; $('pjQr').innerHTML = q;
    lastClock = ''; lastMin = null;
    if (S.classMode === 'wedstrijd') loadLessonData();
    onNet('connecting');
    try { netConnect(); } catch (e) { onNet('closed'); }
    $('recovery').hidden = !S.recovery || !CFG.relay;
    $('recCode').hidden = true; $('recCode').textContent = '';
    renderWaiting();
    renderClass();
    focusHeading('hClass');
  }

  function onEnded(local) {
    store(null);
    if (isContest()) startEndStage();
    var n = $('endNote'); n.hidden = false;
    S.manage = false;
    if (S.spotPaused) { S.spot = null; S.spotPaused = false; }
    n.textContent = isContest() ? 'De les is afgerond. Teams zien nu het eindscherm. Hieronder staat de nabespreking; die blijft op dit scherm staan, ook als de server de klas wist.'
      : 'De les is afgerond. Teams zien nu het eindscherm. De gegevens van deze klas worden over 10 minuten automatisch van de server gewist. Download de resultaten nu als je ze wilt bewaren.';
    if (local) setTimeout(function () { $('hResults').setAttribute('tabindex', '-1'); focusHeading('hResults'); }, 50);
  }

  function startOffline(lesson, why) {
    S.lesson = lesson; S.offline = []; S.classMode = 'les';
    if (S.conn) { try { S.conn.close(); } catch (e) { /* ignore */ } S.conn = null; }
    var saved = loadStore();
    if (saved && saved.mode === 'offline' && saved.lesson === lesson.slug && Array.isArray(saved.codes)) {
      saved.codes.forEach(function (c) { var d = RC && RC.decode(c); if (d && d.ok && d.slug === lesson.slug && !(d.score && Score && Score.countsFit(d, lesson.rooms))) S.offline.push(d); });
    }
    setView('offline');
    $('hOffline').textContent = lesson.title + ': zonder internet';
    var w = $('offlineWhy'); w.hidden = !why; w.textContent = why || ''; w.className = why === CODES_NOTE ? 'note' : 'note warn';
    var u = offlineUrl(lesson.slug);
    $('offUrl').href = u; $('offUrl').textContent = shortUrl(u);
    $('offQr').innerHTML = qrSvg(u);
    $('paperLink').href = lessonPaperUrl(lesson);
    $('paperLink').textContent = lesson.teacherPdf ? 'Docentenblad en papieren versie (pdf)' : 'Papieren versie van de les';
    saveOffline();
    renderResults();
    focusHeading('hOffline');
  }
  function saveOffline() { store({ mode: 'offline', lesson: S.lesson.slug, codes: S.offline.map(function (r) { return r.code; }) }); }

  var ERR_TEXT = {
    lengte: 'Een code heeft 8 of 12 tekens, bijvoorbeeld ABCD-EFGH.',
    versie: 'Deze code klopt niet. Controleer of je hem goed hebt overgetypt.',
    teken: 'Deze code bevat een teken dat niet kan. Let op: de letters I en O en de cijfers 0 en 1 komen niet voor.',
    controle: 'Deze code klopt niet. Controleer of je hem goed hebt overgetypt.',
    les: 'Deze code hoort bij een les die deze pagina niet kent.',
    oud: 'Deze code komt uit een oudere versie van de live-modus en telt niet mee. Vraag het team de les opnieuw te openen en de nieuwe code te laten zien.',
    waarde: 'Deze code klopt niet. Controleer of je hem goed hebt overgetypt.'
  };
  function addCode(ev) {
    ev.preventDefault();
    var inp = $('codeInput'), err = $('codeErr'), raw = inp.value.trim();
    var fail = function (msg) { err.textContent = msg; inp.setAttribute('aria-invalid', 'true'); inp.focus(); };
    if (!raw) return fail('Typ eerst een resultaatcode.');
    if (!RC) return fail('De resultaatcodes kunnen niet worden gelezen (bestand ontbreekt).');
    var d = RC.decode(raw);
    if (!d.ok) return fail(ERR_TEXT[d.err] || 'Deze code klopt niet.');
    if (d.slug !== S.lesson.slug) { var o = lessonBySlug(d.slug); return fail('Deze code hoort bij een andere les: ' + (o ? o.title : d.slug) + '.'); }
    if (d.score && Score && Score.countsFit(d, S.lesson.rooms)) return fail('Deze code past niet bij deze les. Controleer of je hem goed hebt overgetypt.');
    for (var i = 0; i < S.offline.length; i++) if (S.offline[i].code === d.code) return fail('Deze code is al ingevoerd (' + 'Groep ' + (i + 1) + ').');
    S.offline.push(d); saveOffline();
    inp.value = ''; inp.removeAttribute('aria-invalid');
    err.textContent = '';
    $('resMsg').textContent = 'Code ' + d.code + ' toegevoegd als Groep ' + S.offline.length + '.';
    renderResults(); inp.focus();
  }

  // Wedstrijd: the long result code of a team that could not reach the relay at the end. Its points go on the board.
  function addLiveCode(ev) {
    ev.preventDefault();
    var inp = $('liveCodeInput'), err = $('liveCodeErr'), raw = inp.value.trim();
    var fail = function (msg) { err.textContent = msg; inp.setAttribute('aria-invalid', 'true'); inp.focus(); };
    if (!raw) return fail('Typ eerst een resultaatcode.');
    if (!RC || !Score) return fail('De resultaatcodes kunnen niet worden gelezen (bestand ontbreekt).');
    var d = RC.decode(raw);
    if (!d.ok) return fail(ERR_TEXT[d.err] || 'Deze code klopt niet.');
    if (!S.lesson || d.slug !== S.lesson.slug) { var o = lessonBySlug(d.slug); return fail('Deze code hoort bij een andere les: ' + (o ? o.title : d.slug) + '.'); }
    if (d.score && Score && Score.countsFit(d, S.lesson.rooms)) return fail('Deze code past niet bij deze les. Controleer of je hem goed hebt overgetypt.');
    if (!d.score) return fail('Deze code heeft geen wedstrijdpunten. Vraag het team om de code van 12 tekens op het eindscherm.');
    for (var i = 0; i < S.liveCodes.length; i++) if (S.liveCodes[i].code === d.code) return fail('Deze code is al ingevoerd.');
    S.liveCodes.push(d);
    if (S.mode === 'live' && S.cls && S.cls.state !== 'ended') saveLive();
    inp.value = ''; inp.removeAttribute('aria-invalid'); err.textContent = '';
    var t = teamList().filter(function (x) { return x.byCode === d.code; })[0];
    $('resMsg').textContent = 'Code ' + d.code + ' toegevoegd' + (t ? ' voor ' + t.label + '.' : '.');
    renderClass(); inp.focus();
  }
  function renderLiveCodes() {
    var on = S.mode === 'live' && isContest() && !!S.cls && S.cls.state !== 'lobby';
    show('liveCodeForm', on);
  }

  /* ---------- projector ---------- */
  var pjReturn = null;
  function openProjector() {
    pjReturn = document.activeElement;
    show('projector', true);
    document.body.style.overflow = 'hidden';
    renderProjectorBar(); renderBoard(); lastClock = ''; tick();
    $('pjClose').focus();
    try { var el = document.documentElement; if (el.requestFullscreen && !document.fullscreenElement) { var p = el.requestFullscreen(); if (p && p.catch) p.catch(function () { /* not allowed */ }); } } catch (e) { /* ignore */ }
  }
  // Firefox and Safari use the first Escape to leave fullscreen and never pass the key to the page, so leaving the fullscreen of
  // the projector view also closes it (one Escape in every browser; e2e in Chromium, Firefox and WebKit).
  var pjFull = false;
  function onFullscreenChange() {
    var fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (fs) { pjFull = !$('projector').hidden; return; }
    if (pjFull) { pjFull = false; closeProjector(); }
  }
  function closeProjector() {
    if ($('projector').hidden) return;
    pjFull = false;
    show('projector', false);
    document.body.style.overflow = '';
    try { if (document.fullscreenElement && document.exitFullscreen) { var p = document.exitFullscreen(); if (p && p.catch) p.catch(function () { }); } } catch (e) { /* ignore */ }
    if (pjReturn && pjReturn.focus) pjReturn.focus();
  }

  /* ---------- end dialog ---------- */
  var dlgReturn = null;
  function openEnd() {
    var d = $('dlgEnd'); dlgReturn = document.activeElement;
    if (typeof d.showModal === 'function') { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
    else d.setAttribute('open', '');
    $('dlgEndNo').focus();
  }
  function closeEnd() {
    var d = $('dlgEnd');
    if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open');
    if (dlgReturn && dlgReturn.focus && document.contains(dlgReturn) && !dlgReturn.closest('[hidden]')) dlgReturn.focus();
  }
  function confirmEnd() {
    closeEnd();
    send({ t: 'state', state: 'ended' });
    if (S.cls) S.cls.state = 'ended';
    onEnded(true);
    renderClass();
  }

  /* ---------- wiring ---------- */
  function wire() {
    $('lessonList').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var slug = b.getAttribute('data-start') || b.getAttribute('data-offline') || b.getAttribute('data-invallen'), l = lessonBySlug(slug);
      if (!l) return;
      if (b.hasAttribute('data-invallen')) { invallen(l); return; }
      if (b.hasAttribute('data-start')) {
        S.classMode = WEDSTRIJD_ON && l.wedstrijd === true ? chosenMode(l.slug) : 'les';
        if (S.classMode === 'wedstrijd' && Regie) openSetup(l); else startLive(l);
      }
      else startOffline(l, CODES_MODE ? CODES_NOTE : '');
    });
    var setMin = function (d) {
      if (S.endTime) { S.endTime = ''; saveLive(); } // the teacher sets the play time by hand: the end time no longer counts
      S.minutes = Math.max(5, Math.min(90, S.minutes + d));
      if (S.lesson) send({ t: 'lesson', slug: S.lesson.slug, minutes: S.minutes });
      renderClass(); announce('Speeltijd ' + S.minutes + ' minuten.');
    };
    $('minDown').addEventListener('click', function () { setMin(-5); });
    $('minUp').addEventListener('click', function () { setMin(5); });
    $('btnStart').addEventListener('click', function () {
      // DO1: with an end time, the play time is counted again at the start (end time minus now minus 8 minutes).
      if (isContest() && S.endTime) S.minutes = endTimeMinutes().minutes;
      // Minutes were already sent with {t:'lesson'} while in the lobby; resend once in case that frame was lost.
      if (S.lesson && S.cls && S.cls.minutes !== S.minutes) send({ t: 'lesson', slug: S.lesson.slug, minutes: S.minutes });
      send({ t: 'state', state: 'running' });
      send({ t: 'timer', action: 'start' });
      if (S.cls) {
        S.cls.state = 'running';
        S.cls.timer = { running: true, endsAt: serverNow() + S.minutes * 60000, leftMs: S.minutes * 60000 };
      }
      Object.keys(S.track).forEach(function (k) { S.track[k].at = now(); });
      lastMin = null; renderClass();
      $('btnPause').focus();
    });
    $('btnPause').addEventListener('click', function () {
      var t = (S.cls && S.cls.timer) || {};
      send({ t: 'timer', action: t.running ? 'pause' : 'resume' });
    });
    $('btnPlus').addEventListener('click', function () { send({ t: 'timer', action: 'add', sec: 300 }); });
    $('btnMinus').addEventListener('click', function () { send({ t: 'timer', action: 'add', sec: -300 }); });
    $('fltStuck').addEventListener('change', renderGrid);
    $('btnProjector').addEventListener('click', openProjector);
    $('pjClose').addEventListener('click', closeProjector);
    $('pjView').addEventListener('click', function (e) {
      var b = e.target.closest('[data-vorm]'); if (!b || b.disabled) return;
      setVorm(b.getAttribute('data-vorm'));
    });
    // BO1 "Bord leeg": one click hides everything but the lesson title (and the time, which can go too); again to show it.
    $('pjBlank').addEventListener('click', function () { S.blank = !S.blank; renderBoard(); announce(S.blank ? 'Het bord is leeg.' : 'Het bord toont de stand weer.'); });
    $('pjBlankTime').addEventListener('click', function () { S.blankTime = !S.blankTime; renderBoard(); });
    $('pjSkip').addEventListener('click', function () { clearTimeout(S.podiumT); S.endStage = 'klas'; renderBoard(); $('pjClose').focus(); });
    window.addEventListener('resize', function () { if (!$('projector').hidden) renderBoard(); });
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('projector').hidden) { e.preventDefault(); closeProjector(); }
      if (e.key === 'Tab' && !$('projector').hidden) {
        // Focus stays inside the projector view: cycle through its visible buttons.
        e.preventDefault();
        var f = Array.prototype.filter.call($('projector').querySelectorAll('button'), function (b) { return !b.disabled && b.offsetParent !== null; });
        var i = f.indexOf(document.activeElement);
        (f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length] || $('pjClose')).focus();
      }
    });
    $('btnCopyUrl').addEventListener('click', function () { copyText(joinUrl(S.code), $('copyUrlMsg'), 'Link gekopieerd.'); });
    $('btnCopyOffUrl').addEventListener('click', function () { copyText(offlineUrl(S.lesson.slug), $('copyOffMsg'), 'Link gekopieerd.'); });
    $('btnCsv').addEventListener('click', downloadCsv);
    $('btnCopy').addEventListener('click', copyTable);
    $('btnPrint').addEventListener('click', function () { try { window.print(); } catch (e) { $('resMsg').textContent = 'Printen lukte niet.'; } });
    $('btnEnd').addEventListener('click', openEnd);
    $('dlgEndNo').addEventListener('click', closeEnd);
    $('dlgEndYes').addEventListener('click', confirmEnd);
    $('dlgEnd').addEventListener('cancel', function (e) { e.preventDefault(); closeEnd(); });
    $('btnNew').addEventListener('click', function () { store(null); goPick(''); });
    $('codeForm').addEventListener('submit', addCode);
    $('liveCodeForm').addEventListener('submit', addLiveCode);
    $('liveCodeInput').addEventListener('input', function () { if ($('liveCodeErr').textContent) { $('liveCodeErr').textContent = ''; this.removeAttribute('aria-invalid'); } });
    $('btnRelayCheck').addEventListener('click', function () { relayCheck(true); });
    wireRecovery();
    wireRegie();
    $('codeInput').addEventListener('input', function () { if ($('codeErr').textContent) { $('codeErr').textContent = ''; this.removeAttribute('aria-invalid'); } });
    $('resWrap').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]'); if (!b) return;
      var i = Number(b.getAttribute('data-del'));
      S.offline.splice(i, 1); saveOffline(); renderResults();
      $('resMsg').textContent = 'Rij verwijderd.'; $('codeInput').focus();
    });
    $('btnBackOff').addEventListener('click', function () { store(null); goPick(''); });
  }

  /* ---------- set-up (PLAN v3 DO1, IF4, VE3, VE7) ---------- */
  // IF4: a lesson and its variants (catalog field variantOf on a variant, such as the mbo version of a lesson).
  function variantsOf(l) {
    var base = l.variantOf || l.slug, out = [];
    ((S.catalog && S.catalog.lessons) || []).forEach(function (x) { if (x.slug === base || x.variantOf === base) out.push(x); });
    return out.length ? out : [l];
  }
  function radioVal(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : null; }
  function openSetup(l) {
    S.setup = { slug: l.slug };
    setView('setup');
    $('suLesson').textContent = l.title;
    var vs = variantsOf(l);
    $('suVariant').hidden = vs.length < 2;
    $('suVariantList').innerHTML = vs.map(function (v) {
      var ok = v.wedstrijd === true;
      return '<label class="check"><input type="radio" name="suVariant" value="' + esc(v.slug) + '"' + (v.slug === l.slug ? ' checked' : '') + (ok ? '' : ' disabled') + '><span><b>' + esc(v.title) + '</b>' +
        (ok ? '' : ' <span class="hint">(kan nog niet als wedstrijd)</span>') + '</span></label>';
    }).join('');
    $('suEnd').value = S.endTime || '';
    $('suTellen').checked = true; // DM5: counting is on by default for every new class
    $('suErr').textContent = ''; $('suNote').hidden = true;
    var proefOn = new Date() < OPEN_VANAF && !!CFG.relay;
    S.setup.proefOn = proefOn;
    var dev = document.querySelector('input[name="suRoute"][value="apparaten"]'); if (dev) dev.checked = true;
    renderSetupRoute();
    $('suProefWrap').hidden = !proefOn;
    if (proefOn) { try { $('suProef').value = sessionStorage.getItem('e18p.proef') || ''; } catch (e) { /* storage blocked */ } }
    renderSetupPlay();
    focusHeading('hSetup');
  }
  function renderSetupPlay() {
    var v = $('suEnd').value, r = Regie.playMinutes(v, Date.now()), el = $('suPlay');
    el.className = 'note' + (r.short || r.err ? ' warn' : '');
    el.textContent = r.err === 'voorbij' ? 'Die tijd is al voorbij. Zonder eindtijd speelt de klas 25 minuten.'
      : r.raw == null ? 'Speeltijd: 25 minuten.'
      : 'Speeltijd: ' + r.minutes + ' minuten. Daarna 8 minuten voor de nabespreking.' + (r.short ? ' Er is weinig tijd. Kies een kortere variant.' : '');
  }
  // IF2: "Alleen het bord" (no pupil devices) needs no relay, no teams and no test key: those choices hide.
  function renderSetupRoute() {
    var board = radioVal('suRoute') === 'bord';
    document.querySelectorAll('#setupForm [data-route="apparaten"]').forEach(function (el) { el.hidden = board; });
    $('suProefWrap').hidden = board || !(S.setup && S.setup.proefOn);
    $('suGo').textContent = board ? 'Naar het bord' : 'Klas aanmaken';
  }
  function submitSetup(ev) {
    ev.preventDefault();
    var slug = radioVal('suVariant') || (S.setup && S.setup.slug), l = lessonBySlug(slug);
    if (!l || l.wedstrijd !== true) { $('suErr').textContent = 'Deze variant kan nog niet als wedstrijd. Kies een andere variant, of een gewone les.'; return; }
    $('suErr').textContent = '';
    if (radioVal('suRoute') === 'bord') {
      // The board route runs on its own page, without a relay (PLAN v3 IF2). Play time as in DO1.
      location.href = new URL('bordroute/?les=' + encodeURIComponent(l.slug) + '&minuten=' + Regie.playMinutes($('suEnd').value, Date.now()).minutes, baseUrl()).href;
      return;
    }
    S.endTime = Regie.playMinutes($('suEnd').value, Date.now()).raw == null ? '' : $('suEnd').value;
    S.mirror = radioVal('suMirror') !== 'nee';
    S.pending = { vorm: radioVal('suVorm') === 'race' ? 'race' : 'klasdoel', max: radioVal('suMax') === '30' ? 30 : 20 };
    S.tellen = $('suTellen').checked; // DM5: on by default, one click to switch it off for this class
    if (!$('suProefWrap').hidden) { try { var k = $('suProef').value.trim(); if (k) sessionStorage.setItem('e18p.proef', k); } catch (e) { /* storage blocked */ } }
    S.classMode = 'wedstrijd';
    startLive(l);
  }
  // SP2 and DO1 "Ik val in": for a substitute teacher. A wedstrijd with the class goal (the calm view: no team on the board),
  // the default play time, "the class sees my screen", 20 teams. No other choices.
  function invallen(l) {
    S.endTime = ''; S.mirror = true; S.pending = { vorm: 'klasdoel', max: 20 }; S.classMode = 'wedstrijd'; S.tellen = true;
    startLive(l);
  }

  /* ---------- wiring for the F3 teacher control ---------- */
  function wireRegie() {
    $('setupForm').addEventListener('submit', submitSetup);
    $('suEnd').addEventListener('input', renderSetupPlay);
    document.querySelectorAll('input[name="suRoute"]').forEach(function (r) { r.addEventListener('change', renderSetupRoute); });
    $('suBack').addEventListener('click', function () { goPick(''); });
    $('btnBoardWin').addEventListener('click', openBoardWindow);
    $('heatWrap').addEventListener('click', function (e) { var b = e.target.closest('[data-spot]'); if (b) spotOn(b.getAttribute('data-spot')); });
    $('btnSpotEnd').addEventListener('click', spotOff);
    $('pjSpotEnd').addEventListener('click', function () { spotOff(); $('pjClose').focus(); });
    $('pjDeb').addEventListener('click', function () { showDebrief(); $('pjClose').focus(); });
    $('btnDebBoard').addEventListener('click', showDebrief);
    $('btnManage').addEventListener('click', function () { S.manage = !S.manage; renderContest(); renderGrid(); });
    $('teamGrid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-weg],[data-hernoem]');
      if (!b || !S.manage) return;
      var id = b.getAttribute('data-weg') || b.getAttribute('data-hernoem'), T = S.teams[id];
      if (!T) return;
      if (b.hasAttribute('data-weg')) {
        var on = T.weg !== true;
        send({ t: 'weg', team: id, on: on });
        announce(on ? T.label + ' is uit de les gehaald.' : T.label + ' doet weer mee.');
      } else {
        send({ t: 'hernoem', team: id });
        announce(T.label + ' krijgt een andere naam.');
      }
    });
    var wipeReturn = null;
    var closeWipe = function () { var d = $('dlgWipe'); if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open'); if (wipeReturn && wipeReturn.focus && document.contains(wipeReturn)) wipeReturn.focus(); };
    $('btnWipe').addEventListener('click', function () {
      var d = $('dlgWipe'); wipeReturn = document.activeElement;
      if (typeof d.showModal === 'function') { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } } else d.setAttribute('open', '');
      $('dlgWipeNo').focus();
    });
    $('dlgWipeNo').addEventListener('click', closeWipe);
    $('dlgWipe').addEventListener('cancel', function (e) { e.preventDefault(); closeWipe(); });
    $('dlgWipeYes').addEventListener('click', function () { closeWipe(); send({ t: 'wipe' }); $('wipeNote').textContent = 'Wordt gewist...'; wipeReturn = $('btnDebBoard'); });
  }

  /* ---------- recovery code and "Les overnemen" (PLAN v3 DO16) ---------- */
  // The recovery code is never shown by itself (the class may see this screen): copy it, or show it for 10 seconds.
  function wireRecovery() {
    var showT = 0;
    $('btnCopyRec').addEventListener('click', function () {
      var c = S.recovery || '', msg = $('recMsg');
      var done = function () { msg.textContent = 'Herstelcode gekopieerd. Bewaar hem tot het einde van de les.'; };
      try { navigator.clipboard.writeText(c).then(done, function () { msg.textContent = 'Kopieren lukt niet. Gebruik Toon 10 seconden.'; }); }
      catch (e) { msg.textContent = 'Kopieren lukt niet. Gebruik Toon 10 seconden.'; }
    });
    $('btnShowRec').addEventListener('click', function () {
      var el = $('recCode');
      el.textContent = (S.recovery || '').replace(/^(.{4})(.{4})(.{2})$/, '$1 $2 $3');
      el.hidden = false;
      clearTimeout(showT);
      showT = setTimeout(function () { el.hidden = true; el.textContent = ''; }, 10000);
    });
    $('btnAdmit').addEventListener('click', function () { send({ t: 'admit', all: true }); });
    $('takeover').hidden = !CFG.relay || CODES_MODE;
    $('takeoverForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var tr = T(), err = $('toErr');
      var code = String($('toCode').value || '').toUpperCase().replace(/[\s.\-_]/g, ''), rec = String($('toRec').value || '').toUpperCase().replace(/[\s.\-_]/g, '');
      var fail = function (t) { err.textContent = t; err.hidden = false; };
      err.hidden = true;
      if (!/^[A-HJKMNP-Z2-9]{7}$/.test(code)) { fail('Een klascode heeft 7 tekens.'); return; }
      if (!/^[A-HJKMNP-Z2-9]{10}$/.test(rec)) { fail('Een herstelcode heeft 10 tekens.'); return; }
      if (!tr || typeof tr.recover !== 'function') { fail('Overnemen lukt hier niet.'); return; }
      tr.recover(CFG.relay, code, rec).then(function (r) {
        if (r && r.key) {
          S.code = code; S.key = r.key; S.recovery = rec; S.liveCodes = []; S.lesson = null; S.classMode = 'les';
          saveLive();
          enterLive();
          return;
        }
        var why = r && r.error;
        if (why === 'herstel') fail('Deze herstelcode klopt niet.' + (r.left ? ' Nog ' + r.left + (r.left === 1 ? ' poging.' : ' pogingen.') : ''));
        else if (why === 'rate') fail('Te veel pogingen vanaf dit netwerk. Wacht een minuut en probeer het opnieuw.');
        else if (why === 'dicht') fail('Te vaak een verkeerde herstelcode. Probeer het over 10 minuten opnieuw, of start een nieuwe les.');
        else fail('Deze les bestaat niet meer, of de klascode klopt niet.');
      }, function () { fail('Geen verbinding. Probeer het opnieuw.'); });
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    wire();
    channel(); // a board window that reloads asks this tab for the board (DO16)
    // Privacy note on the pick screen: with the wedstrijd choice on, say how teams are named in both modes.
    if (WEDSTRIJD_ON && $('privTeams')) $('privTeams').textContent = PRIV_TEAMS_CONTEST;
    setInterval(tick, 250);
    setInterval(function () { if (S.mode === 'live' && S.cls && S.cls.state === 'running') { renderGrid(); renderSummary(); } }, 15000);
    var qs = new URLSearchParams(location.search);
    loadCatalog().then(renderLessons, function () {
      $('lessonList').setAttribute('aria-busy', 'false');
      $('lessonList').innerHTML = '<p class="err">De lessenlijst kon niet worden geladen. Ververs de pagina.</p>';
      S.catalog = S.catalog || { lessons: [] };
    }).then(function () {
      var att = qs.get('attach'), key = qs.get('key');
      if (att && key) {
        S.attached = true; S.code = String(att).toUpperCase(); S.key = key;
        try { qs.delete('key'); var rest = qs.toString(); history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash); } catch (e) { /* the key stays in the address bar of this old browser */ } // DO16: no key in the address bar or history
        S.lesson = lessonBySlug(qs.get('les')) || null;
        enterLive();
        return;
      }
      var saved = loadStore();
      if (saved && saved.mode === 'live' && saved.code && saved.key) {
        S.code = saved.code; S.key = saved.key; S.recovery = saved.recovery || null; S.classMode = saved.classMode === 'wedstrijd' ? 'wedstrijd' : 'les';
        S.endTime = typeof saved.endTime === 'string' ? saved.endTime : ''; S.mirror = saved.mirror !== false; S.pending = saved.pending && typeof saved.pending === 'object' ? saved.pending : null;
        S.relayVia = saved.via === 'poll' ? 'poll' : S.relayVia;
        S.lesson = lessonBySlug(saved.lesson);
        S.liveCodes = (Array.isArray(saved.codes) ? saved.codes : []).map(function (c) { return RC && RC.decode(c); }).filter(function (d) { return d && d.ok && d.score && S.lesson && d.slug === S.lesson.slug && !Score.countsFit(d, S.lesson.rooms); });
        if (S.lesson) S.minutes = S.classMode === 'wedstrijd' ? endTimeMinutes().minutes : S.lesson.minutes || 45;
        enterLive();
      } else if (saved && saved.mode === 'offline' && lessonBySlug(saved.lesson)) {
        startOffline(lessonBySlug(saved.lesson), CODES_MODE ? CODES_NOTE : '');
      } else {
        setView('pick');
        if (CODES_MODE) showCodesNote();
        if (relayCheckOn()) relayCheck(false);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
