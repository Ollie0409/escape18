/* Letter links (11 Dec 2026): the letters to schools and school boards carry https://ollie0409.github.io/escape18/?s=CODE, CODE = 5
   capitals or digits. The code names a school or a board, never a person. On the homepage and the teacher page this script:
   1. reads s from the address (only a code that matches [A-Z0-9]{5}; anything else: nothing happens, no request);
   2. sends one {action:'visit', s, page} POST per code per browser (localStorage e18_s_sent_<CODE>, set once the backend answered with
      action 'visit', so an older backend, offline or a blocked request is tried again on the next visit with the code), to the endpoint
      in config.js (nothing when that is missing or is not a script.google.com web app, so the platform sentinel is never used);
   3. keeps the code in localStorage e18_s for 30 days, so "Ik wil meer weten" (catalogus.js) can add it to a request;
   4. removes ?s= from the address bar with history.replaceState (other parameters and the hash stay).
   Fails silently, never blocks the page, sends no cookies. Backend: backend/Code.gs v2.11 (tab brieven: day, code, page). */
(function () {
  'use strict';
  try {
    var m = /[?&]s=([^&#]*)/.exec(location.search || '');
    if (!m) return;
    var code = decodeURIComponent(m[1]);
    if (!/^[A-Z0-9]{5}$/.test(code)) return;
    var KEEP_MS = 30 * 86400000;
    function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
    function set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
    set('e18_s', JSON.stringify({ c: code, t: Date.now() + KEEP_MS }));
    try { // address bar: drop only s
      var rest = location.search.replace(/^\?/, '').split('&').filter(function (p) { return p !== '' && p.split('=')[0] !== 's'; }).join('&');
      history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    } catch (e) { /* no history API */ }
    if (get('e18_s_sent_' + code)) return;
    var cfg = window.E18_CONFIG, endpoint = cfg && cfg.endpoint;
    if (!endpoint || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint) || /e18p-platform-relay/.test(endpoint) || typeof window.fetch !== 'function') return;
    var page = location.pathname.replace(/^\/escape18(?=\/)/, '').replace(/index\.html$/, '');
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) { /* ignore */ } }, 10000);
    window.fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', redirect: 'follow',
      signal: ctl ? ctl.signal : undefined, body: JSON.stringify({ action: 'visit', s: code, page: page }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { clearTimeout(timer); if (d && d.action === 'visit' && d.ok === true) set('e18_s_sent_' + code, '1'); })
      .catch(function () { clearTimeout(timer); });
  } catch (e) { /* never block the page */ }
})();
