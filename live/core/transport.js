/* Origin: platform/core/transport.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/transport.js HEAD:live/core/transport.js` shows the live changes. */
/* Escape 18 platform: browser transports (SPEC "Wire protocol", "Offline fallback" level 1).
   Needs core/protocol.js and core/relay-core.js loaded first (globals E18P_Protocol, E18P_RelayCore).
   - ws mode: relay = 'wss://host' -> POST https://host/api/class, socket wss://host/ws?code=..&role=..&key=..|team=..
   - local mode: relay = '' -> the window that calls createClass (or hostLocal) runs a RelayCore and serves it to
     same-origin windows: directly (same window, parent, top, sibling frames), over BroadcastChannel('e18p-local') (other tabs)
     and over window.postMessage (frames whose host window cannot be reached directly).
   - ws mode falls back to long-polling (fase 3): when the WebSocket cannot open, or keeps dropping before the relay greets it
     (WS_FAILS times in a row), or WebSocket does not exist, the client uses POST/GET https://host/api/poll with the same frames
     (relay/shared.js makePollHub). While on polling it checks every PROBE_MS whether /ws?probe=1 works again and then moves
     back to the socket. Apps see no difference except client.via() ('ws', 'poll' or 'local') and the 'via' event.
     o.via = 'poll' starts on polling (the teacher screen does this when its relay check found only the reserve channel).
   - check(relay) -> Promise of 'ws' | 'poll' | 'none': the relay check for the teacher screen (probes, no class needed).
   The client sends hello itself on every (re)connect; callers never send hello. Outgoing 'events' frames get a seq (when they have
   none), are kept in memory + sessionStorage until the relay acks them, and are resent after a reconnect (backoff 1 to 15 s). */
(function (root) {
  'use strict';
  var P = root.E18P_Protocol, RC = root.E18P_RelayCore;
  var CHANNEL = 'e18p-local', ENV = 'e18pl';
  var FATAL = ['no-class', 'ended', 'full', 'key', 'team', 'role'];

  function jclone(o) { return JSON.parse(JSON.stringify(o)); }
  function ss() { try { return root.sessionStorage; } catch (e) { return null; } }
  function ssGet(k) { try { var s = ss(); return s ? s.getItem(k) : null; } catch (e) { return null; } }
  function ssSet(k, v) { try { var s = ss(); if (s) { if (v == null) s.removeItem(k); else s.setItem(k, v); } } catch (e) { /* private mode */ } }
  function isWs(relay) { return typeof relay === 'string' && /^wss?:\/\//i.test(relay); }
  function httpBase(relay) { return relay.replace(/^ws/i, 'http').replace(/\/ws\/?$/, '').replace(/\/+$/, ''); }
  function wsBase(relay) { return relay.replace(/\/+$/, '').replace(/\/ws$/, ''); }
  var TEXT = { 'Content-Type': 'text/plain;charset=UTF-8' }; // a "simple" request: no CORS preflight per poll
  var WS_FAILS = 2;            // socket failures in a row before switching to long-polling
  var POLL_FAILS = 2;          // polling failures in a row before trying the socket again (the relay may simply be down)
  var PROBE_MS = 120000;       // on polling: how often to check whether the socket works again
  var SHORT_MS = 10000;        // a socket that closes this soon after opening, before any welcome, counts as a failure
  var POLL_TIMEOUT_MS = 35000; // a held GET answers within 20 s; no answer within this = the connection is gone

  // fetch with a timeout; resolves to the JSON answer, rejects on network errors, timeouts, 429 and other HTTP errors.
  function fetchJson(url, init, ms, ctrls) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    if (ctrl) { init.signal = ctrl.signal; if (ctrls) ctrls.push(ctrl); }
    init.cache = 'no-store';
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, ms);
    function done() { clearTimeout(t); if (ctrl && ctrls) { var i = ctrls.indexOf(ctrl); if (i >= 0) ctrls.splice(i, 1); } }
    return fetch(url, init).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) { done(); return j; }, function (e) { done(); throw e; });
  }
  function probeWs(relay, ms) {
    return new Promise(function (resolve) {
      if (typeof root.WebSocket !== 'function') { resolve(false); return; }
      var finished = false, sock = null, t = 0;
      function fin(v) { if (finished) return; finished = true; clearTimeout(t); try { if (sock) sock.close(); } catch (e) { /* ignore */ } resolve(v); }
      t = setTimeout(function () { fin(false); }, ms);
      try { sock = new root.WebSocket(wsBase(relay) + '/ws?probe=1'); } catch (e) { fin(false); return; }
      sock.onmessage = function () { fin(true); };
      sock.onerror = function () { fin(false); };
      sock.onclose = function () { fin(false); };
    });
  }
  function probePoll(relay, ms) {
    return fetchJson(httpBase(relay) + '/api/poll?probe=1', { method: 'GET' }, ms).then(function (j) { return !!(j && j.ok); }, function () { return false; });
  }
  // Relay check for the teacher screen: 'ws' (live), 'poll' (live over the reserve channel), 'none' (no relay reachable).
  function check(relay, opts) {
    opts = opts || {};
    var ms = opts.timeoutMs || 5000;
    if (!isWs(relay)) return Promise.resolve('none');
    return probeWs(relay, ms).then(function (ok) {
      return ok ? 'ws' : probePoll(relay, ms).then(function (ok2) { return ok2 ? 'poll' : 'none'; });
    });
  }

  // ---------------- local host ----------------
  var HOST = null;
  function LocalHost(opts) {
    opts = opts || {};
    var self = this, KEY = 'e18p.localhost', roomMap = {}, contestMap = {};
    function setCatalog(c) {
      if (!c || !c.lessons) return;
      c.lessons.forEach(function (l) { roomMap[l.slug] = (l.rooms || []).map(function (r) { return r.id; }); contestMap[l.slug] = l.wedstrijd === true; });
      ssSet(KEY + '.rooms', JSON.stringify(roomMap));
      ssSet(KEY + '.wedstrijd', JSON.stringify(contestMap));
    }
    try { roomMap = JSON.parse(ssGet(KEY + '.rooms') || '{}') || {}; } catch (e) { roomMap = {}; }
    try { contestMap = JSON.parse(ssGet(KEY + '.wedstrijd') || '{}') || {}; } catch (e) { contestMap = {}; }
    setCatalog(opts.catalog);
    var core = RC.create({ rooms: function (slug) { return roomMap[slug] || []; }, known: function (slug) { return !Object.keys(roomMap).length || Object.prototype.hasOwnProperty.call(roomMap, slug); },
      wedstrijd: function (slug) { return contestMap[slug] === true; } });
    // A reloaded teacher tab gets its classes back (sessionStorage of this tab only).
    try { var saved = JSON.parse(ssGet(KEY) || 'null'); if (saved) core.load(saved); } catch (e) { /* fresh */ }
    var links = {};   // core conn -> {deliver(msg)}
    var byCid = {};   // cid -> core conn
    var bc = null, saveT = 0;
    function save() { if (saveT) return; saveT = setTimeout(function () { saveT = 0; ssSet(KEY, JSON.stringify(core.dump())); }, 500); }
    function route(outs) {
      outs.forEach(function (o) {
        core.conns(o.code, o.to).forEach(function (c) {
          var L = links[c]; if (!L) return;
          try { L.deliver(jclone(o.msg)); } catch (e) { /* window gone */ }
          if (o.close) self._drop(c, true);
        });
      });
      save();
    }
    this.core = core;
    this.setCatalog = setCatalog;
    this.createClass = function (a) { var r = core.createClass(a); save(); return r; };
    // Attach a client. deliver(msg) receives relay messages. Returns {ok, err, send(msg), close()}.
    this.attach = function (p, deliver) {
      var r = core.connect(p.code, { role: p.role, key: p.key, team: p.team });
      if (!r.ok) return { ok: false, err: r.err };
      var conn = r.conn;
      links[conn] = { deliver: deliver };
      return {
        ok: true, err: null, conn: conn,
        send: function (msg) { if (links[conn]) route(core.receive(conn, jclone(msg))); },
        close: function () { self._drop(conn, false); }
      };
    };
    this._drop = function (conn, already) { if (!links[conn]) return; delete links[conn]; if (!already) route(core.disconnect(conn)); else core.disconnect(conn); };
    // Messaging links (BroadcastChannel and postMessage) use envelopes {e18pl:1, kind, cid, ...}.
    function onEnvelope(d, reply) {
      if (!d || d[ENV] !== 1 || typeof d.cid !== 'string') return;
      if (d.kind === 'connect') {
        if (byCid[d.cid]) return; // already attached on another channel
        if (!core.hasClass(d.code)) { reply({ kind: 'refused', err: 'no-class' }); return; } // another host may still answer 'open'
        var a = self.attach(d, function (msg) { reply({ kind: 'msg', msg: msg }); });
        if (!a.ok) { reply({ kind: 'refused', err: a.err }); return; }
        byCid[d.cid] = a; reply({ kind: 'open' });
      } else if (d.kind === 'frame') { var a2 = byCid[d.cid]; if (a2) a2.send(d.msg); }
      else if (d.kind === 'close') { var a3 = byCid[d.cid]; if (a3) { a3.close(); delete byCid[d.cid]; } }
    }
    if (typeof BroadcastChannel === 'function') {
      try {
        bc = new BroadcastChannel(CHANNEL);
        bc.onmessage = function (ev) { var d = ev.data; onEnvelope(d, function (m) { m[ENV] = 1; m.cid = d.cid; m.to = 'client'; bc.postMessage(m); }); };
        bc.postMessage({ e18pl: 1, kind: 'host-up', cid: '-', to: 'client' });
      } catch (e) { bc = null; }
    }
    root.addEventListener('message', function (ev) {
      if (ev.origin !== location.origin || !ev.data || ev.data[ENV] !== 1 || ev.data.to === 'client') return;
      var src = ev.source, d = ev.data;
      onEnvelope(d, function (m) { m[ENV] = 1; m.cid = d.cid; m.to = 'client'; try { src.postMessage(m, location.origin); } catch (e) { /* gone */ } });
    });
    var sweepT = setInterval(function () { route(core.sweep()); }, 60000);
    this.stop = function () { clearInterval(sweepT); if (bc) bc.close(); };
    root.__E18P_LOCALHOST = this;
  }
  function hostLocal(opts) {
    if (HOST) { if (opts && opts.catalog) HOST.setCatalog(opts.catalog); return HOST; }
    HOST = new LocalHost(opts);
    return HOST;
  }
  // Find a host object directly in this same-origin window tree.
  function findHost() {
    var seen = [], list = [];
    function add(w) { try { if (w && seen.indexOf(w) < 0) { seen.push(w); list.push(w); } } catch (e) { /* cross-origin */ } }
    add(root); try { add(root.parent); add(root.top); add(root.opener); } catch (e) { /* ignore */ }
    try { var t = root.top; for (var i = 0; i < t.frames.length; i++) add(t.frames[i]); } catch (e) { /* ignore */ }
    for (var j = 0; j < list.length; j++) { try { var h = list[j].__E18P_LOCALHOST; if (h && typeof h.attach === 'function') return h; } catch (e) { /* cross-origin */ } }
    return null;
  }

  // ---------------- createClass ----------------
  function createClass(o) {
    o = o || {};
    if (isWs(o.relay)) {
      return fetch(httpBase(o.relay) + '/api/class', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lesson: o.lesson, minutes: o.minutes, research: o.research === true, mode: o.mode }) })
        .then(function (r) { if (!r.ok) throw new Error('relay ' + r.status); return r.json(); });
    }
    try { return Promise.resolve(hostLocal({ catalog: o.catalog }).createClass({ lesson: o.lesson, minutes: o.minutes, research: o.research === true, mode: o.mode })); }
    catch (e) { return Promise.reject(e); }
  }

  // ---------------- client ----------------
  function connect(o) {
    o = o || {};
    var code = P.normCode(o.code), role = o.role === 'teacher' ? 'teacher' : 'pupil', team = o.team || null, key = o.key || null;
    var qkey = 'e18p.q.' + code + '.' + (team || 'teacher'), skey = 'e18p.seq.' + code + '.' + (team || 'teacher');
    var handlers = {}, closed = false, fatal = false, status = '', attempt = 0, retryT = 0, pingT = 0, lastRx = 0;
    var offset = 0, bestRtt = Infinity, pingAt = {};
    var queue = []; try { queue = JSON.parse(ssGet(qkey) || '[]'); if (!Array.isArray(queue)) queue = []; } catch (e) { queue = []; }
    var other = []; // non-event frames waiting for a connection (memory only)
    var seq = parseInt(ssGet(skey) || '0', 10) || 0;
    queue.forEach(function (f) { if (f.seq > seq) seq = f.seq; });
    var link = null; // {send(msg), close()}
    var ws = isWs(o.relay), PING_MS = ws ? 20000 : 4000, DEAD_MS = ws ? 60000 : 12000;
    // Channel: 'local', or for a relay 'ws' (WebSocket) or 'poll' (long-polling); see WS_FAILS and PROBE_MS.
    var via = !ws ? 'local' : (o.via === 'poll' || typeof root.WebSocket !== 'function') ? 'poll' : 'ws';
    var wsFails = 0, pollFails = 0, greeted = false, switchNow = false, switching = false, probeT = 0;
    // The relay acks an events frame only once it is stored (relay/room.js stores at most every ~12 s). A frame still unacked
    // RESEND_MS after it was last sent is sent again on the next ping tick; the relay dedups by seq, so this never counts twice.
    var RESEND_MS = 45000, sentAt = {};

    function emit(type, data) { (handlers[type] || []).slice().forEach(function (fn) { try { fn(data); } catch (e) { setTimeout(function () { throw e; }); } }); }
    function setStatus(s) { if (s !== status) { status = s; emit('status', s); } }
    function persist() { ssSet(qkey, queue.length ? JSON.stringify(queue) : null); ssSet(skey, String(seq)); }
    function rawSend(msg) { if (!link) return false; try { link.send(msg); return true; } catch (e) { return false; } }
    function ping() { var id = Date.now(); pingAt.last = id; rawSend({ t: 'ping' }); }
    function onMsg(msg) {
      if (!msg || typeof msg.t !== 'string') return;
      lastRx = Date.now();
      if (msg.t === 'pong' && typeof msg.now === 'number' && pingAt.last) {
        var t1 = Date.now(), rtt = t1 - pingAt.last; pingAt.last = 0;
        if (rtt <= bestRtt * 1.5 || bestRtt === Infinity) { bestRtt = Math.min(bestRtt, rtt); offset = msg.now - (t1 - rtt / 2); }
      }
      if ((msg.t === 'welcome' || msg.t === 'snapshot') && typeof msg.now === 'number' && bestRtt === Infinity) offset = msg.now - Date.now();
      if (msg.t === 'ack') { var n = queue.length; queue = queue.filter(function (f) { return f.seq !== msg.seq; }); delete sentAt[msg.seq]; if (queue.length !== n) persist(); }
      if (msg.t === 'welcome' || msg.t === 'snapshot') { attempt = 0; greeted = true; if (via === 'ws') wsFails = 0; else pollFails = 0; flushQueue(); }
      if (msg.t === 'error' && FATAL.indexOf(msg.code) >= 0) { fatal = true; }
      emit(msg.t, msg);
      if (fatal) { stop(); setStatus('offline'); }
    }
    function sendFrame(f) { var ok = rawSend(f); if (ok) sentAt[f.seq] = Date.now(); return ok; }
    function flushQueue() {
      queue.forEach(function (f) { sendFrame(f); });
      var o2 = other; other = []; o2.forEach(function (f) { if (!rawSend(f)) other.push(f); });
    }
    function setVia(v) { if (v !== via) { via = v; emit('via', v); } }
    function onOpen() {
      switching = false;
      setStatus('online'); lastRx = Date.now();
      emit('via', via);
      rawSend(role === 'pupil' ? { t: 'hello', team: team, v: P.V } : { t: 'hello', v: P.V });
      if (via !== 'poll') ping(); // on polling the held GET is the heartbeat; a ping would only cost a request
      clearInterval(pingT);
      clearInterval(probeT); probeT = 0;
      if (via === 'poll' && typeof root.WebSocket === 'function') probeT = setInterval(probeBack, PROBE_MS);
      pingT = setInterval(function () {
        if (Date.now() - lastRx > DEAD_MS) { drop(); return; }
        if (via !== 'poll') ping();
        var t = Date.now();
        queue.forEach(function (f) { if (t - (sentAt[f.seq] || 0) > RESEND_MS) sendFrame(f); });
      }, PING_MS);
    }
    function drop() { // connection lost: go offline and retry
      clearInterval(pingT); pingT = 0;
      clearInterval(probeT); probeT = 0;
      switching = false;
      var l = link; link = null;
      if (l) { try { l.close(); } catch (e) { /* ignore */ } }
      if (closed || fatal) return;
      setStatus('offline');
      if (switchNow) { switchNow = false; clearTimeout(retryT); retryT = setTimeout(open, 50); return; } // other channel: at once
      schedule();
    }
    function stop() { clearInterval(pingT); pingT = 0; clearInterval(probeT); probeT = 0; clearTimeout(retryT); var l = link; link = null; if (l) { try { l.close(); } catch (e) { /* ignore */ } } }
    // A socket attempt ended. opened: it got as far as onopen; it counts as a failure when it never opened, or closed within
    // SHORT_MS without a welcome (a proxy that accepts the upgrade and then kills it). WS_FAILS in a row: switch to polling.
    function wsEnded(opened, openedAt, hadWelcome) {
      if (!opened || (!hadWelcome && Date.now() - openedAt < SHORT_MS)) wsFails++; else wsFails = 0;
      if (wsFails >= WS_FAILS) { wsFails = 0; setVia('poll'); switchNow = true; }
    }
    function pollFailed() {
      pollFails++;
      if (pollFails >= POLL_FAILS && typeof root.WebSocket === 'function') { pollFails = 0; setVia('ws'); }
    }
    // On polling: does the socket work again? Then move over without going offline for the app.
    function probeBack() {
      if (via !== 'poll' || !link || closed || fatal) return;
      probeWs(o.relay, 5000).then(function (ok) {
        if (!ok || via !== 'poll' || !link || closed || fatal) return;
        clearInterval(pingT); pingT = 0; clearInterval(probeT); probeT = 0;
        var l = link; link = null;
        try { l.close(); } catch (e) { /* ignore */ }
        setVia('ws'); switching = true; attempt = 0;
        open();
      });
    }
    function schedule() {
      clearTimeout(retryT);
      var d = Math.min(15000, 1000 * Math.pow(2, attempt++)) * (0.8 + Math.random() * 0.4);
      retryT = setTimeout(open, Math.max(1000, Math.min(15000, d)));
    }
    function open() {
      if (closed || fatal) return;
      if (!switching) setStatus('connecting');
      greeted = false;
      if (!ws) openLocal(); else if (via === 'poll') openPoll(); else openWs();
    }
    function authQuery() { return 'code=' + encodeURIComponent(code) + '&role=' + role + (role === 'teacher' ? '&key=' + encodeURIComponent(key || '') : '&team=' + encodeURIComponent(team || '')); }
    function openWs() {
      var sock, opened = false, openedAt = 0;
      if (typeof root.WebSocket !== 'function') { setVia('poll'); openPoll(); return; }
      try { sock = new root.WebSocket(wsBase(o.relay) + '/ws?' + authQuery()); } catch (e) { wsEnded(false, 0, false); drop(); return; }
      var mine = { send: function (m) { if (sock.readyState !== 1) throw new Error('closed'); sock.send(JSON.stringify(m)); }, close: function () { try { sock.close(); } catch (e) { /* ignore */ } } };
      sock.onopen = function () { opened = true; openedAt = Date.now(); link = mine; onOpen(); };
      sock.onmessage = function (ev) { var p = P.parseFrame(String(ev.data)); if (p.ok) onMsg(p.msg); };
      sock.onclose = function () { if (link === mine || !link) { wsEnded(opened, openedAt, greeted); link = null; drop(); } };
      sock.onerror = function () { /* onclose follows */ };
    }
    // Long-polling link: POST sends frames (in order, at most 50 per request), one GET is always waiting for messages.
    // Message ids grow per session; since = the last id delivered, sent with every request so the relay drops what we have.
    function openPoll() {
      var base = httpBase(o.relay) + '/api/poll?' + authQuery();
      var alive = true, sid = null, since = 0, outq = [], posting = false, ctrls = [];
      function abortAll() { ctrls.slice().forEach(function (c) { try { c.abort(); } catch (e) { /* ignore */ } }); ctrls = []; }
      var mine = {
        send: function (m) { if (!alive) throw new Error('closed'); outq.push(m); kick(); },
        close: function () {
          if (!alive) return;
          alive = false; abortAll();
          if (sid) { try { fetch(base + '&sid=' + sid, { method: 'POST', headers: TEXT, body: '{"close":true}', keepalive: true }).catch(function () { /* gone */ }); } catch (e) { /* ignore */ } }
        }
      };
      function lose() { if (!alive) return; alive = false; abortAll(); if (link === mine) { link = null; drop(); } }
      function deliver(res) {
        if (!alive) return;
        lastRx = Date.now();
        var list = (res && res.msgs) || [];
        for (var i = 0; i < list.length && alive; i++) { var x = list[i]; if (x && typeof x.id === 'number' && x.id > since) { since = x.id; onMsg(x.m); } }
        if (res && res.end) lose();
      }
      function kick() {
        if (posting || !outq.length || !sid || !alive) return;
        posting = true;
        var frames = outq.splice(0, 50);
        fetchJson(base + '&sid=' + sid, { method: 'POST', headers: TEXT, body: JSON.stringify({ frames: frames, since: since }) }, 20000, ctrls).then(function (res) {
          posting = false;
          if (!alive) return;
          if (res.error) { lose(); return; } // 'sid': the relay forgot this session (restart, idle): start a new one
          deliver(res); kick();
        }, function () { posting = false; lose(); });
      }
      function poll() {
        if (!alive) return;
        fetchJson(base + '&sid=' + sid + '&since=' + since, { method: 'GET' }, POLL_TIMEOUT_MS, ctrls).then(function (res) {
          if (!alive) return;
          if (res.error) { lose(); return; }
          deliver(res); poll();
        }, function () { lose(); });
      }
      fetchJson(base, { method: 'POST', headers: TEXT, body: '{"frames":[]}' }, 15000, ctrls).then(function (res) {
        if (!alive) return;
        if (closed || fatal) { alive = false; return; }
        if (res.error) { alive = false; onMsg({ t: 'error', code: res.error }); if (!fatal) drop(); return; }
        sid = res.sid;
        link = mine;
        onOpen();
        deliver(res);
        poll();
      }, function () {
        if (!alive) return;
        alive = false;
        pollFailed();
        if (link === mine) link = null;
        drop();
      });
    }
    function openLocal() {
      var params = { code: code, role: role, key: key, team: team };
      var h = findHost();
      if (!h && role === 'teacher') h = hostLocal({}); // the teacher window is the host (also after a reload)
      if (h) {
        var a = h.attach(params, function (msg) { setTimeout(function () { onMsg(msg); }, 0); });
        if (!a.ok) { onMsg({ t: 'error', code: a.err }); return; }
        link = { send: a.send, close: a.close };
        onOpen();
        return;
      }
      // Messaging: BroadcastChannel and postMessage to parent/top/opener; the first channel that answers 'open' wins.
      var cid = P.randomString(12), chosen = null, bc = null, timer = 0, refused = null;
      var targets = [];
      try { if (root.parent && root.parent !== root) targets.push(root.parent); if (root.top && root.top !== root && root.top !== root.parent) targets.push(root.top); if (root.opener) targets.push(root.opener); } catch (e) { /* ignore */ }
      function post(via, m) {
        m[ENV] = 1; m.cid = cid; m.to = 'host';
        if ((via === 'bc' || via === 'all') && bc) { try { bc.postMessage(m); } catch (e) { /* closed */ } }
        if (via === 'pm' || via === 'all') targets.forEach(function (w) { try { w.postMessage(m, location.origin); } catch (e) { /* gone */ } });
      }
      function handle(via, d) {
        if (!d || d[ENV] !== 1 || d.to !== 'client') return;
        if (d.kind === 'host-up') { // a (re)started host: connect to it now instead of waiting for the backoff or the dead timer
          clearTimeout(timer); cleanup(); attempt = 0;
          if (!chosen) open(); else if (link) { link = null; drop(); }
          return;
        }
        if (d.cid !== cid) return;
        if (d.kind === 'open' && !chosen) {
          chosen = via; clearTimeout(timer);
          link = { send: function (m) { post(chosen, { kind: 'frame', msg: m }); }, close: function () { post(chosen, { kind: 'close' }); cleanup(); } };
          onOpen();
        } else if (d.kind === 'refused') { refused = refused || d.err; }
        else if (d.kind === 'msg' && chosen === via) onMsg(d.msg);
      }
      var onPm = function (ev) { if (ev.origin === location.origin) handle('pm', ev.data); };
      function cleanup() { if (bc) { try { bc.close(); } catch (e) { /* ignore */ } bc = null; } root.removeEventListener('message', onPm); }
      if (typeof BroadcastChannel === 'function') { try { bc = new BroadcastChannel(CHANNEL); bc.onmessage = function (ev) { handle('bc', ev.data); }; } catch (e) { bc = null; } }
      root.addEventListener('message', onPm);
      post('all', { kind: 'connect', code: code, role: role, key: key, team: team });
      // No host answered: keep the channel open for 'host-up', retry with backoff.
      // Refusals count only when no host opened within the window (several teacher tabs may each host a class).
      timer = setTimeout(function () { if (chosen) return; cleanup(); if (refused) onMsg({ t: 'error', code: refused }); else drop(); }, 1500);
    }

    var client = {
      code: code, role: role, team: team,
      on: function (type, fn) { (handlers[type] = handlers[type] || []).push(fn); return function () { handlers[type] = (handlers[type] || []).filter(function (f) { return f !== fn; }); }; },
      send: function (msg) {
        if (!msg || typeof msg.t !== 'string' || msg.t === 'hello') return false;
        if (msg.t === 'events') {
          var f = { t: 'events', seq: typeof msg.seq === 'number' ? msg.seq : ++seq, batch: msg.batch || [] };
          if (f.seq > seq) seq = f.seq;
          queue.push(f); if (queue.length > 500) queue = queue.slice(-500);
          persist();
          return sendFrame(f);
        }
        if (rawSend(msg)) return true;
        if (msg.t !== 'ping') other.push(msg);
        return false;
      },
      close: function () { closed = true; netOff(); stop(); setStatus('offline'); },
      clockOffset: function () { return offset; },
      serverNow: function () { return Date.now() + offset; },
      status: function () { return status; },
      via: function () { return via; },
      pending: function () { return queue.length; }
    };
    // A dropped wifi leaves a half-open socket that the heartbeat only notices after DEAD_MS: react to the browser's own
    // offline/online events so the pupil sees the offline badge at once and reconnects (queue resent) as soon as it is back.
    function onNetOff() { if (link) drop(); }
    function onNetOn() { if (closed || fatal || link) return; attempt = 0; clearTimeout(retryT); open(); }
    function netOff() { try { root.removeEventListener('offline', onNetOff); root.removeEventListener('online', onNetOn); } catch (e) { /* no window */ } }
    if (ws && root.addEventListener) { root.addEventListener('offline', onNetOff); root.addEventListener('online', onNetOn); }
    setTimeout(open, 0);
    return client;
  }

  // Pupil team id kept in sessionStorage e18p.team.<code> (reconnect = same team).
  function teamId(code) {
    var k = 'e18p.team.' + P.normCode(code), t = ssGet(k);
    if (!t || !P.TEAM_RE.test(t)) { t = P.newTeamId(); ssSet(k, t); }
    return t;
  }

  root.E18P_Transport = { createClass: createClass, connect: connect, check: check, hostLocal: hostLocal, LocalHost: LocalHost, findHost: findHost, teamId: teamId, isWs: isWs, httpBase: httpBase };
})(typeof window !== 'undefined' ? window : this);
