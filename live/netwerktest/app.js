/* Escape 18 live mode: network test (PLAN v3 DO2, VE8). New in F4, no origin on main.
   One button, four checks, each with one plain sentence:
     1. Deze website: a file of this site loads again (the own domain answers).
     2. Live-modus: HTTPS to the relay (GET /api/netwerktest -> {ok: true}).
     3. Snelle verbinding: a WebSocket to the relay (/api/netwerktest answers one pong), within 5 seconds.
     4. Reserveverbinding: a short POST to the relay, as the fallback sends its events (VE5).
   Verdict: groen (all four), oranje (only the WebSocket fails: "werkt via de reserveverbinding"), rood (anything else). With
   rood the ICT box names the domain list and port 443. The page stores nothing: no storage, no cookies, no log. */
(function () {
  'use strict';
  var CFG = window.E18P_CONFIG || { relay: '' };
  var WAIT_MS = 5000;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function relay() { var r = typeof CFG.relay === 'string' ? CFG.relay.replace(/\/+$/, '') : ''; return /^wss?:\/\//i.test(r) ? r : ''; }
  function httpOf(r) { return r.replace(/^ws/i, 'http'); }
  function hostOf(u) { try { return new URL(u).host; } catch (e) { return ''; } }

  // One fetch with a time limit. -> true when the answer is ok (and, for the relay, JSON with ok: true).
  function tryFetch(url, init, wantJson) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, WAIT_MS);
    init = Object.assign({ cache: 'no-store', credentials: 'omit' }, init || {});
    if (ctl) init.signal = ctl.signal;
    return fetch(url, init).then(function (r) {
      if (!r.ok) return false;
      return wantJson ? r.json().then(function (j) { return !!(j && j.ok === true); }, function () { return false; }) : true;
    }, function () { return false; }).then(function (v) { clearTimeout(t); return v; });
  }
  function trySocket(r) {
    return new Promise(function (resolve) {
      if (typeof WebSocket !== 'function') { resolve(false); return; }
      var done = false, sock = null, t = 0;
      function fin(v) { if (done) return; done = true; clearTimeout(t); try { if (sock) sock.close(); } catch (e) { /* ignore */ } resolve(v); }
      t = setTimeout(function () { fin(false); }, WAIT_MS);
      try { sock = new WebSocket(r + '/api/netwerktest'); } catch (e) { fin(false); return; }
      sock.onmessage = function (m) { fin(typeof m.data === 'string' && m.data.indexOf('pong') >= 0); };
      sock.onerror = function () { fin(false); };
      sock.onclose = function () { fin(false); };
    });
  }

  var PARTS = [
    { id: 'site', name: 'Deze website', ok: 'De website laadt.', bad: 'De website laadt niet goed. Controleer de internetverbinding.' },
    { id: 'https', name: 'Live-modus', ok: 'De live-modus is bereikbaar.', bad: 'De live-modus is niet bereikbaar. Het netwerk blokkeert hem misschien.' },
    { id: 'ws', name: 'Snelle verbinding', ok: 'De snelle verbinding werkt.', bad: 'De snelle verbinding is geblokkeerd. De reserveverbinding neemt het dan over.' },
    { id: 'poll', name: 'Reserveverbinding', ok: 'De reserveverbinding werkt.', bad: 'De reserveverbinding werkt niet.' }
  ];

  function domains() {
    var list = [location.host], r = relay(), h = r ? hostOf(httpOf(r)) : '';
    if (h && list.indexOf(h) < 0) list.push(h);
    return list;
  }
  function renderDomains() { $('nwDomain').textContent = domains().map(function (d) { return d.replace(/:\d+$/, '') + '  (poort 443, HTTPS en WebSocket)'; }).join('\n'); }

  function run() {
    var btn = $('btnTest'), r = relay();
    btn.disabled = true;
    btn.textContent = 'Bezig met testen...';
    $('nwResult').hidden = false;
    $('nwVerdict').className = 'note';
    $('nwVerdict').setAttribute('data-state', 'bezig');
    $('nwVerdict').textContent = 'De test loopt. Dit duurt hooguit 10 seconden.';
    $('nwRows').innerHTML = '';
    var base = r ? httpOf(r) : '';
    var checks = [
      tryFetch(new URL('../catalog.json', location.href).href, { method: 'GET' }, false),
      r ? tryFetch(base + '/api/netwerktest', { method: 'GET' }, true) : Promise.resolve(false),
      r ? trySocket(r) : Promise.resolve(false),
      r ? tryFetch(base + '/api/netwerktest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"t":"test"}' }, true) : Promise.resolve(false)
    ];
    return Promise.all(checks).then(function (res) {
      var got = {};
      PARTS.forEach(function (p, i) { got[p.id] = res[i] === true; });
      $('nwRows').innerHTML = PARTS.map(function (p) {
        var ok = got[p.id];
        return '<tr data-part="' + p.id + '" data-ok="' + (ok ? 'ja' : 'nee') + '"><th scope="row">' + esc(p.name) + '</th><td><b class="nw-' + (ok ? 'ok' : 'bad') + '">' +
          (ok ? 'Werkt' : 'Werkt niet') + '</b> ' + esc(ok ? p.ok : p.bad) + '</td></tr>';
      }).join('');
      var state = got.site && got.https && got.ws && got.poll ? 'groen' : got.site && got.https && got.poll ? 'oranje' : 'rood';
      var v = $('nwVerdict');
      v.setAttribute('data-state', state);
      v.className = 'note' + (state === 'oranje' ? ' warn' : state === 'rood' ? ' stop' : ' nw-green');
      v.innerHTML = state === 'groen' ? '<b>Groen: alles werkt.</b> De live-modus kan hier gebruikt worden.'
        : state === 'oranje' ? '<b>Oranje: werkt via de reserveverbinding.</b> De les werkt, het bord kan iets later bijwerken. Wilt u de snelle verbinding? Vraag ICT om WebSockets toe te staan voor het domein hieronder.'
        : !r ? '<b>Rood: deze website heeft geen live-verbinding.</b> Speel de les gewoon met resultaatcodes, of gebruik de bordroute.'
        : '<b>Rood: de live-modus werkt hier nu niet.</b> Speel de les gewoon met resultaatcodes, of gebruik de bordroute. Vraag ICT om het domein hieronder toe te staan.';
      $('nwIct').classList.toggle('nw-focus', state !== 'groen');
      btn.disabled = false;
      btn.textContent = 'Test opnieuw';
      return state;
    });
  }

  renderDomains();
  $('btnTest').addEventListener('click', function () { run(); });
  window.E18P_Netwerktest = { run: run, domains: domains };
})();
