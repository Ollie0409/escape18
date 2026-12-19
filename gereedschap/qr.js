/* Escape 18, klasgereedschap: QR-code voor een les. Leest alleen ../lessons.json (zelfde site) en maakt de QR-code lokaal met
   ../platform/docent/qr.js (eigen code van Escape 18, geschreven naar ISO/IEC 18004). Alleen de leslink, nooit een klascode.
   ?les=<slug> kiest een les vooraf. Niets wordt opgeslagen of verstuurd. */
(function () {
  'use strict';
  var box = document.querySelector('[data-qr]'); if (!box) return;
  var sel = box.querySelector('[data-les]'), code = box.querySelector('[data-code]'), title = box.querySelector('[data-title]'), link = box.querySelector('[data-link]'), board = box.querySelector('[data-board]');
  var lessons = [];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function show(slug) {
    var l = lessons.filter(function (x) { return x.slug === slug; })[0] || lessons[0]; if (!l) return;
    sel.value = l.slug;
    var url = l.url, short = url.replace(/^https?:\/\//, '');
    title.textContent = l.title;
    link.textContent = short;
    var QR = window.E18QR;
    if (QR) {
      var m = QR.qr(url), n = m.length + 8;
      code.innerHTML = '<svg viewBox="0 0 ' + n + ' ' + n + '" role="img" aria-label="QR-code naar ' + esc(short) + '" shape-rendering="crispEdges"><rect width="' + n + '" height="' + n + '" fill="#fff"/><path d="' + QR.qrPath(m) + '" fill="#000"/></svg>';
      code.setAttribute('data-url', url);
    }
    try { history.replaceState(null, '', '?les=' + l.slug); } catch (e) { }
  }
  fetch('../lessons.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
    lessons = (j.lessons || []).filter(function (l) { return l.status === 'live' && /^https:\/\//.test(l.url || ''); });
    if (!lessons.length) throw new Error('leeg');
    sel.innerHTML = lessons.map(function (l) { return '<option value="' + esc(l.slug) + '">' + esc(l.title) + '</option>'; }).join('');
    var q = /[?&]les=([a-z0-9-]+)/.exec(location.search);
    show(q ? q[1] : lessons[0].slug);
  }).catch(function () { box.querySelector('[data-err]').hidden = false; sel.innerHTML = '<option value="">Niet geladen</option>'; title.textContent = 'De lessenlijst laadt niet'; });
  sel.addEventListener('change', function () { show(sel.value); });
  var full = box.querySelector('[data-full]');
  if (!board.requestFullscreen) full.hidden = true;
  full.addEventListener('click', function () { if (board.requestFullscreen) board.requestFullscreen().catch(function () { }); });
  box.querySelector('[data-copy-link]').addEventListener('click', function () {
    var out = box.querySelector('[data-copied]'), url = code.getAttribute('data-url') || '';
    function done(m) { out.textContent = m; }
    if (!url) return done('Kies eerst een les');
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { done('Gekopieerd'); }, function () { done('Selecteer de link en kopieer hem'); }); else done('Selecteer de link en kopieer hem'); } catch (e) { done('Selecteer de link en kopieer hem'); }
  });
})();
