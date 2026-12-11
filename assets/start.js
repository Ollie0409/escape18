/* Start pages (11 Dec 2026): /start/havo-vwo.html, /start/vmbo.html, /start/mbo.html. When someone taps the big button "Open de les"
   (a link with data-start-lesson="<slug>"), this script sends one {action:'start', page, lesson} POST to the endpoint in config.js, so we
   can count how many visitors start a lesson. Only the page and the lesson slug are sent: no letter code, no cookie, no identifier, no
   text. Backend: backend/Code.gs v2.12 (tab start: day, page, lesson). The link itself is never held back: it opens the lesson as a
   normal link, and the request is sent with keepalive so it survives the page change. Fails silently, sends nothing when the endpoint
   in config.js is missing or is not a script.google.com web app (so the platform sentinel is never used). */
(function () {
  'use strict';
  try {
    var cfg = window.E18_CONFIG, endpoint = cfg && cfg.endpoint;
    var page = location.pathname.replace(/^\/escape18(?=\/)/, '');
    document.addEventListener('click', function (ev) {
      try {
        var a = ev.target && ev.target.closest ? ev.target.closest('a[data-start-lesson]') : null;
        if (!a) return;
        var lesson = a.getAttribute('data-start-lesson');
        if (!/^[a-z0-9-]{1,40}$/.test(lesson || '')) return;
        endpoint = (window.E18_CONFIG || {}).endpoint;
        if (!endpoint || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint) || /e18p-platform-relay/.test(endpoint) || typeof window.fetch !== 'function') return;
        window.fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', redirect: 'follow', keepalive: true,
          body: JSON.stringify({ action: 'start', page: page, lesson: lesson }) }).catch(function () { /* never block the lesson */ });
      } catch (e) { /* never block the page */ }
    }, true);
  } catch (e) { /* never block the page */ }
})();
