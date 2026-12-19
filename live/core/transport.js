/* Origin: platform/core/transport.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/transport.js HEAD:live/core/transport.js` shows the live changes. */
/* Escape 18 live mode: browser transports (PLAN v3 4.1, VE5, DO16, S5, S7, S8).
   Needs core/protocol.js and core/relay-core.js loaded first (globals E18P_Protocol, E18P_RelayCore).
   - Relay mode: relay = 'wss://host' -> POST https://host/api/klas, socket wss://host/api/klas/{code}/ws. Nothing secret in a URL:
     the teacher's first frame is {t:'sleutel', key}, a team's first frame is its hello.
   - Fallback (VE5): when the socket does not open within WS_OPEN_MS, or drops twice in a row before the relay greets it, or
     WebSocket does not exist, the client uses short requests only (no long polling, S7): POST /api/klas/{code}/zend with its
     frames (answered at once with the replies and the class state), and GET /api/klas/{code}/stand when it has sent nothing
     for POLL_PUPIL_MS (10 s) or, for the teacher, POLL_TEACHER_MS (3 s). The teacher key goes in the header X-Docentsleutel.
     While on the fallback the client checks every PROBE_MS whether a socket works again (/api/netwerktest) and moves back.
     Apps see no difference except client.via() ('ws', 'poll' or 'local') and the 'via' event.
     o.via = 'poll' starts on the fallback (the teacher screen does this when its relay check found only the fallback).
   - local mode: relay = '' -> the window that calls createClass (or hostLocal) runs a RelayCore and serves it to same-origin
     windows: directly (same window, parent, top, sibling frames), over BroadcastChannel('e18p-local') (other tabs) and over
     window.postMessage (frames whose host window cannot be reached directly).
   - check(relay) -> Promise of 'ws' | 'poll' | 'none': the relay check for the teacher screen (network test, no class needed).
   - S5: lesson events are bundled: at most one events frame per BUNDLE_MS (5 s), the first one after a quiet period at once.
   - S8: an events frame stays in memory and sessionStorage until the relay acks it. The relay acks a frame once its checkpoint
     holds it ({t:'ack', upto, s}: everything up to upto, plus the seqs in s; or {t:'ack', seq} for one frame). Unacked frames
     are sent again after a reconnect, after RESEND_MS (just over two relay checkpoints of 90 s) on a socket, and with every request on the fallback (there the relay
     keeps a team's newest state in memory only); the relay never counts a seq twice.
   The client sends hello (and the key) itself on every (re)connect; callers never send hello. Reconnects back off 1 to 15 s. */
(function (root) {
  'use strict';
  var P = root.E18P_Protocol, RC = root.E18P_RelayCore;
  var CHANNEL = 'e18p-local', ENV = 'e18pl';
  var FATAL = ['no-class', 'ended', 'full', 'key', 'team', 'role', 'gone', 'taken'];

  function jclone(o) { return JSON.parse(JSON.stringify(o)); }
  function ss() { try { return root.sessionStorage; } catch (e) { return null; } }
  function ssGet(k) { try { var s = ss(); return s ? s.getItem(k) : null; } catch (e) { return null; } }
  function ssSet(k, v) { try { var s = ss(); if (s) { if (v == null) s.removeItem(k); else s.setItem(k, v); } } catch (e) { /* private mode */ } }
  function isWs(relay) { return typeof relay === 'string' && /^wss?:\/\//i.test(relay); }
  function httpBase(relay) { return relay.replace(/^ws/i, 'http').replace(/\/+$/, ''); }
  function wsBase(relay) { return relay.replace(/\/+$/, ''); }
  var TEXT = { 'Content-Type': 'text/plain;charset=UTF-8' }; // a "simple" request: no CORS preflight for a team's requests
  var WS_FAILS = 2;            // socket failures in a row before switching to the fallback (VE5: "valt hij twee keer meteen weg")
  var WS_OPEN_MS = 5000;       // a socket that has not opened within this time counts as a failure (VE5)
  var POLL_FAILS = 2;          // fallback failures in a row before trying the socket again (the relay may simply be down)
  var PROBE_MS = 120000;       // on the fallback: how often to check whether the socket works again
  var SHORT_MS = 10000;        // a socket that closes this soon after opening, before any welcome, counts as a failure
  var POLL_PUPIL_MS = 10000, POLL_TEACHER_MS = 3000; // VE5: how often the fallback asks for the state when it sent nothing
  var REQ_MS = 10000;          // a fallback request without an answer within this time counts as failed
  var BUNDLE_MS = 5000;        // S5: at most one events frame per 5 s
  var FLUSH_BURST = 6;         // unacked frames sent at once after a reconnect; hello, key and ping use the rest of the relay's burst of 10 (VE3)
  var FLUSH_PACE_MS = 1500;    // the others follow one by one, below the relay's 1 frame per second
  var RESEND_MS = 185000;      // S8: an unacked frame goes again after this (just over two relay checkpoints of 90 s): its resend brings the checkpoint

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
      try { sock = new root.WebSocket(wsBase(relay) + '/api/netwerktest'); } catch (e) { fin(false); return; }
      sock.onmessage = function () { fin(true); };
      sock.onerror = function () { fin(false); };
      sock.onclose = function () { fin(false); };
    });
  }
  function probeHttp(relay, ms) {
    return fetchJson(httpBase(relay) + '/api/netwerktest', { method: 'GET' }, ms).then(function (j) { return !!(j && j.ok); }, function () { return false; });
  }
  // Relay check for the teacher screen: 'ws' (live), 'poll' (live over the fallback), 'none' (no relay reachable).
  function check(relay, opts) {
    opts = opts || {};
    var ms = opts.timeoutMs || WS_OPEN_MS;
    if (!isWs(relay)) return Promise.resolve('none');
    return probeWs(relay, ms).then(function (ok) {
      return ok ? 'ws' : probeHttp(relay, ms).then(function (ok2) { return ok2 ? 'poll' : 'none'; });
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
    var sweepT = setInterval(function () { route(core.tick()); }, 30000); // hard stop and wipe (the relay's alarm does this there)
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
  // Resolves to {code, key, recovery, expiresAt}. o.proef: the test key (PLAN v3 VE7, before 26 February 2027). o.tellen: false
  // when the teacher switched counting off for this class (PLAN v3 DM5, DO1); on by default. No research flag (DM3).
  function createClass(o) {
    o = o || {};
    if (isWs(o.relay)) {
      var h = { 'Content-Type': 'application/json' };
      if (o.proef) h['X-Proefsleutel'] = String(o.proef);
      // onderzoek: only in a pilot trial class (19 December 2026), the teacher's choice to let the lesson send its own pilot data.
      var body = { lesson: o.lesson, minutes: o.minutes, mode: o.mode, tellen: o.tellen !== false };
      if (o.onderzoek === true) { body.onderzoek = true; if (typeof o.lescode === 'string') body.lescode = o.lescode; }
      return fetch(httpBase(o.relay) + '/api/klas', { method: 'POST', headers: h, body: JSON.stringify(body) })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (!r.ok) { var e = new Error('relay ' + r.status); e.code = j && j.error; throw e; }
            return j;
          });
        });
    }
    try { return Promise.resolve(hostLocal({ catalog: o.catalog }).createClass({ lesson: o.lesson, minutes: o.minutes, mode: o.mode })); }
    catch (e) { return Promise.reject(e); }
  }

  // DO16 "Les overnemen": the recovery code gives a new teacher key. Resolves to {key} or {error, left?, until?}.
  function recover(relay, code, recovery) {
    if (!isWs(relay)) return Promise.resolve({ error: 'no-class' });
    return fetchJson(httpBase(relay) + '/api/klas/' + encodeURIComponent(P.normCode(code)) + '/herstel',
      { method: 'POST', headers: TEXT, body: JSON.stringify({ herstel: P.normCode(recovery) }) }, REQ_MS);
  }

  // ---------------- client ----------------
  function connect(o) {
    o = o || {};
    var code = P.normCode(o.code), role = o.role === 'teacher' ? 'teacher' : 'pupil', team = o.team || null, key = o.key || null;
    var qkey = 'e18p.q.' + code + '.' + (team || 'teacher'), skey = 'e18p.seq.' + code + '.' + (team || 'teacher'), pkey = 'e18p.b.' + code + '.' + (team || 'teacher');
    var handlers = {}, closed = false, fatal = false, status = '', attempt = 0, retryT = 0, pingT = 0, lastRx = 0;
    var offset = 0, bestRtt = Infinity, pingAt = {};
    var queue = []; try { queue = JSON.parse(ssGet(qkey) || '[]'); if (!Array.isArray(queue)) queue = []; } catch (e) { queue = []; }
    var pending = []; try { pending = JSON.parse(ssGet(pkey) || '[]'); if (!Array.isArray(pending)) pending = []; } catch (e) { pending = []; }
    var other = []; // non-event frames waiting for a connection (memory only)
    var seq = parseInt(ssGet(skey) || '0', 10) || 0;
    queue.forEach(function (f) { if (f.seq > seq) seq = f.seq; });
    var link = null; // {send(msg), close()}
    var ws = isWs(o.relay), PING_MS = ws ? 20000 : 4000, DEAD_MS = ws ? 60000 : 12000;
    var bundleMs = typeof o.bundleMs === 'number' && o.bundleMs >= 0 ? o.bundleMs : BUNDLE_MS, bundleT = 0, lastBundle = 0;
    // Channel: 'local', or for a relay 'ws' (WebSocket) or 'poll' (the fallback with short requests); see WS_FAILS and PROBE_MS.
    var via = !ws ? 'local' : (o.via === 'poll' || typeof root.WebSocket !== 'function') ? 'poll' : 'ws';
    var wsFails = 0, pollFails = 0, greeted = false, switchNow = false, switching = false, probeT = 0;
    var sentAt = {}, outbox = [], paceT = 0; // outbox: seqs still to go out, paced

    function emit(type, data) { (handlers[type] || []).slice().forEach(function (fn) { try { fn(data); } catch (e) { setTimeout(function () { throw e; }); } }); }
    function setStatus(s) { if (s !== status) { status = s; emit('status', s); } }
    function persist() { ssSet(qkey, queue.length ? JSON.stringify(queue) : null); ssSet(skey, String(seq)); ssSet(pkey, pending.length ? JSON.stringify(pending) : null); }
    function rawSend(msg) { if (!link) return false; try { link.send(msg); return true; } catch (e) { return false; } }
    function ping() { var id = Date.now(); pingAt.last = id; rawSend({ t: 'ping' }); }
    function acked(msg) {
      var n = queue.length;
      if (typeof msg.upto === 'number') {
        var set = Array.isArray(msg.s) ? msg.s : [];
        queue = queue.filter(function (f) { var done = f.seq <= msg.upto || set.indexOf(f.seq) >= 0; if (done) delete sentAt[f.seq]; return !done; });
      } else { queue = queue.filter(function (f) { return f.seq !== msg.seq; }); delete sentAt[msg.seq]; }
      if (queue.length !== n) persist();
    }
    function onMsg(msg) {
      if (!msg || typeof msg.t !== 'string') return;
      lastRx = Date.now();
      if (msg.t === 'pong' && typeof msg.now === 'number' && pingAt.last) {
        var t1 = Date.now(), rtt = t1 - pingAt.last; pingAt.last = 0;
        if (rtt <= bestRtt * 1.5 || bestRtt === Infinity) { bestRtt = Math.min(bestRtt, rtt); offset = msg.now - (t1 - rtt / 2); }
      }
      if ((msg.t === 'welcome' || msg.t === 'snapshot') && typeof msg.now === 'number' && bestRtt === Infinity) offset = msg.now - Date.now();
      if (msg.t === 'ack') acked(msg);
      if (msg.t === 'welcome' || msg.t === 'snapshot') { attempt = 0; greeted = true; if (via === 'ws') wsFails = 0; else pollFails = 0; flushQueue(); }
      if (msg.t === 'error' && FATAL.indexOf(msg.code) >= 0) { fatal = true; }
      // Too many frames at once: the relay does not say which one it refused, so everything unacked goes again, slowly (it never counts a seq twice).
      if (msg.t === 'error' && msg.code === 'rate' && via === 'ws' && link && queue.length) { outbox = queue.map(function (f) { return f.seq; }); clearTimeout(paceT); paceT = setTimeout(pace, 5 * FLUSH_PACE_MS); }
      emit(msg.t, msg);
      if (fatal) { stop(); setStatus('offline'); }
    }
    function sendFrame(f) { var ok = rawSend(f); if (ok) sentAt[f.seq] = Date.now(); return ok; }
    // One paced frame, then the next after FLUSH_PACE_MS. Frames acked in the meantime are skipped.
    function pace() {
      paceT = 0;
      var f = null;
      while (outbox.length && !f) { var q = outbox.shift(); f = queue.filter(function (x) { return x.seq === q; })[0]; }
      if (f && !sendFrame(f)) { outbox = []; return; }
      if (outbox.length) paceT = setTimeout(pace, FLUSH_PACE_MS);
    }
    function unpace() { clearTimeout(paceT); paceT = 0; outbox = []; }
    // Frames that go out now, in order: all at once, or on a socket FLUSH_BURST at once and the rest paced.
    function sendAll(list) {
      if (via !== 'ws') { list.forEach(sendFrame); return; }
      unpace();
      list.slice(0, FLUSH_BURST).forEach(sendFrame);
      outbox = list.slice(FLUSH_BURST).map(function (f) { return f.seq; });
      if (outbox.length) paceT = setTimeout(pace, FLUSH_PACE_MS);
    }
    function flushQueue() { // after a (re)connect: everything unacked again, in order
      if (pending.length) { clearTimeout(bundleT); bundleT = 0; pack(); }
      sendAll(queue);
      var o2 = other; other = []; o2.forEach(function (f) { if (!rawSend(f)) other.push(f); });
    }
    // S5: everything pending becomes one events frame (more only when over MAX_BATCH events). Returns the new frames.
    function pack() {
      var fresh = [];
      if (!pending.length) return fresh;
      lastBundle = Date.now();
      while (pending.length) { var f = { t: 'events', seq: ++seq, batch: pending.splice(0, P.MAX_BATCH) }; queue.push(f); fresh.push(f); }
      if (queue.length > 500) queue = queue.slice(-500);
      persist();
      return fresh;
    }
    function bundle() { // at most once per bundleMs; sent at once when the relay greeted us, else after the next welcome
      bundleT = 0;
      if (!link || (!greeted && ws)) return; // no connection: the events stay in pending (stored), and go as one frame after the welcome
      pack().forEach(function (f) { if (outbox.length) outbox.push(f.seq); else sendFrame(f); });
    }
    function scheduleBundle() {
      if (bundleT) return;
      var wait = lastBundle + bundleMs - Date.now();
      if (wait <= 0) bundle(); else bundleT = setTimeout(bundle, wait);
    }
    function setVia(v) { if (v !== via) { via = v; emit('via', v); } }
    function onOpen() {
      switching = false;
      setStatus('online'); lastRx = Date.now();
      emit('via', via);
      if (role === 'teacher' && via === 'ws') rawSend({ t: 'sleutel', key: key || '' }); // DO16: the key in the first frame
      rawSend(role === 'pupil' ? { t: 'hello', team: team, v: P.V } : { t: 'hello', v: P.V });
      if (via === 'ws') ping(); // on the fallback every request is the heartbeat; a ping would only cost a request
      clearInterval(pingT);
      clearInterval(probeT); probeT = 0;
      if (via === 'poll' && typeof root.WebSocket === 'function') probeT = setInterval(probeBack, PROBE_MS);
      pingT = setInterval(function () {
        if (Date.now() - lastRx > DEAD_MS) { drop(); return; }
        if (via === 'ws') ping();
        var t = Date.now();
        if (!outbox.length) sendAll(queue.filter(function (f) { return t - (sentAt[f.seq] || 0) > RESEND_MS; }));
      }, PING_MS);
    }
    function drop() { // connection lost: go offline and retry
      clearInterval(pingT); pingT = 0;
      clearInterval(probeT); probeT = 0;
      unpace();
      switching = false;
      var l = link; link = null;
      if (l) { try { l.close(); } catch (e) { /* ignore */ } }
      if (closed || fatal) return;
      setStatus('offline');
      if (switchNow) { switchNow = false; clearTimeout(retryT); retryT = setTimeout(open, 50); return; } // other channel: at once
      schedule();
    }
    function stop() { unpace(); clearInterval(pingT); pingT = 0; clearInterval(probeT); probeT = 0; clearTimeout(retryT); clearTimeout(bundleT); bundleT = 0; var l = link; link = null; if (l) { try { l.close(); } catch (e) { /* ignore */ } } }
    // A socket attempt ended. opened: it got as far as onopen; it counts as a failure when it never opened, or closed within
    // SHORT_MS without a welcome (a proxy that accepts the upgrade and then kills it). WS_FAILS in a row: the fallback.
    function wsEnded(opened, openedAt, hadWelcome) {
      if (!opened || (!hadWelcome && Date.now() - openedAt < SHORT_MS)) wsFails++; else wsFails = 0;
      if (wsFails >= WS_FAILS) { wsFails = 0; setVia('poll'); switchNow = true; }
    }
    function pollFailed() {
      pollFails++;
      if (pollFails >= POLL_FAILS && typeof root.WebSocket === 'function') { pollFails = 0; setVia('ws'); }
    }
    // On the fallback: does the socket work again? Then move over without going offline for the app.
    function probeBack() {
      if (via !== 'poll' || !link || closed || fatal) return;
      probeWs(o.relay, WS_OPEN_MS).then(function (ok) {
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
    function classUrl(tail) { return '/api/klas/' + encodeURIComponent(code) + '/' + tail; }
    function openWs() {
      var sock, opened = false, openedAt = 0, openT = 0;
      if (typeof root.WebSocket !== 'function') { setVia('poll'); openPoll(); return; }
      try { sock = new root.WebSocket(wsBase(o.relay) + classUrl('ws')); } catch (e) { wsEnded(false, 0, false); drop(); return; }
      var mine = { send: function (m) { if (sock.readyState !== 1) throw new Error('closed'); sock.send(JSON.stringify(m)); }, close: function () { try { sock.close(); } catch (e) { /* ignore */ } } };
      openT = setTimeout(function () { if (!opened) { try { sock.close(); } catch (e) { /* ignore */ } } }, WS_OPEN_MS); // VE5: not open within 5 s
      sock.onopen = function () { clearTimeout(openT); opened = true; openedAt = Date.now(); link = mine; onOpen(); };
      sock.onmessage = function (ev) { var p = P.parseFrame(String(ev.data)); if (p.ok) onMsg(p.msg); };
      sock.onclose = function () { clearTimeout(openT); if (link === mine || !link) { wsEnded(opened, openedAt, greeted); link = null; drop(); } };
      sock.onerror = function () { /* onclose follows */ };
    }
    // The fallback (VE5, S7): every request is answered at once. POST zend carries the frames waiting to go (at most 20), GET stand
    // asks for the class state when nothing was sent for a while. Repeated equal state messages are passed to the app only once.
    function openPoll() {
      var alive = true, outq = [], busy = false, lastReq = 0, tickT = 0, ctrls = [], seen = {}, ended = false;
      var every = role === 'teacher' ? POLL_TEACHER_MS : POLL_PUPIL_MS;
      var headers = role === 'teacher' ? { 'Content-Type': 'text/plain;charset=UTF-8', 'X-Docentsleutel': key || '' } : TEXT;
      function abortAll() { ctrls.slice().forEach(function (c) { try { c.abort(); } catch (e) { /* ignore */ } }); ctrls = []; }
      var mine = {
        send: function (m) { if (!alive) throw new Error('closed'); outq.push(m); kick(); },
        close: function () { if (!alive) return; alive = false; clearInterval(tickT); abortAll(); }
      };
      function lose() { if (!alive) return; alive = false; clearInterval(tickT); abortAll(); pollFailed(); if (link === mine) { link = null; drop(); } }
      function deliver(res) {
        if (!alive) return;
        lastRx = Date.now(); pollFails = 0;
        if (res && res.error) { onMsg({ t: 'error', code: res.error }); if (!fatal && res.error !== 'rate') lose(); return; }
        var list = (res && res.msgs) || [];
        for (var i = 0; i < list.length && alive; i++) {
          var m = list[i];
          if (!m || typeof m.t !== 'string') continue;
          if ((m.t === 'state' && m.state === 'ended') || (m.t === 'snapshot' && m.cls && m.cls.state === 'ended')) ended = true;
          if (m.t === 'state' || m.t === 'timer' || m.t === 'lesson' || m.t === 'names' || m.t === 'snapshot') {
            var c = jclone(m); delete c.now;
            var k = JSON.stringify(c);
            if (seen[m.t] === k) continue;
            seen[m.t] = k;
          }
          onMsg(m);
        }
      }
      function request(url, init) {
        busy = true; lastReq = Date.now();
        return fetchJson(url, init, REQ_MS, ctrls).then(function (res) { busy = false; deliver(res); if (alive) kick(); }, function () { busy = false; lose(); });
      }
      function kick() {
        if (busy || !alive) return false;
        // Not greeted yet (a new team, or one waiting for the teacher): every request carries the hello again.
        if (!greeted && role === 'pupil' && !outq.some(function (m) { return m.t === 'hello'; })) outq.unshift({ t: 'hello', team: team, v: P.V });
        var frames = outq.splice(0, 20);
        // S8 on the fallback: between checkpoints the relay holds this team's newest state in memory only, so every request
        // carries the frames that are not acked yet (a wake-up of the relay then loses nothing; it never counts one twice).
        if (role === 'pupil' && greeted) queue.forEach(function (f) { if (frames.length < 20 && !frames.some(function (x) { return x.t === 'events' && x.seq === f.seq; })) frames.push(f); });
        if (!frames.length) return false;
        request(httpBase(o.relay) + classUrl('zend'), { method: 'POST', headers: headers, body: JSON.stringify(role === 'pupil' ? { team: team, frames: frames } : { frames: frames }) });
        return true;
      }
      function tick() {
        if (busy || !alive || Date.now() - lastReq < every) return;
        if (ended) return; // after the end nothing changes any more: no more polling (the teacher has the final state, DO7)
        if (!greeted && role === 'pupil') { kick(); return; }
        if (kick()) return; // unacked frames: the poll carries them
        var url = httpBase(o.relay) + classUrl('stand') + (role === 'pupil' ? '?team=' + encodeURIComponent(team || '') : '');
        request(url, role === 'teacher' ? { method: 'GET', headers: { 'X-Docentsleutel': key || '' } } : { method: 'GET' });
      }
      link = mine;
      tickT = setInterval(tick, Math.min(1000, every));
      onOpen(); // sends the hello: the first POST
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
        if (!msg || typeof msg.t !== 'string' || msg.t === 'hello' || msg.t === 'sleutel') return false;
        if (msg.t === 'events') {
          if (typeof msg.seq === 'number') { // a frame with its own seq goes as it is (tests, bots)
            var f = { t: 'events', seq: msg.seq, batch: msg.batch || [] };
            if (f.seq > seq) seq = f.seq;
            queue.push(f); if (queue.length > 500) queue = queue.slice(-500);
            persist();
            return sendFrame(f);
          }
          pending = pending.concat(Array.isArray(msg.batch) ? msg.batch : []);
          persist();
          scheduleBundle();
          return true;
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
      pending: function () { return queue.length + (pending.length ? 1 : 0); }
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

  root.E18P_Transport = { createClass: createClass, recover: recover, connect: connect, check: check, hostLocal: hostLocal, LocalHost: LocalHost, findHost: findHost, teamId: teamId, isWs: isWs, httpBase: httpBase };
})(typeof window !== 'undefined' ? window : this);
