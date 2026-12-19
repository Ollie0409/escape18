/* Escape 18 live mode: the board window (bord.html, PLAN v3 DO16 "Het bordvenster krijgt de stand via BroadcastChannel en kan
   zelf niets bedienen"). The teacher tab draws the board and posts it on the channel 'e18p-bord' ({t:'bord', html, title,
   join}); this window only shows it. It never holds the teacher key: it reads no storage, opens no connection (CSP
   connect-src 'none'), and drops a copy of the teacher tab's sessionStorage that some browsers give a window opened from it.
   Reload safe: on load it says {t:'hallo'} and the teacher tab answers with the current board; until then it keeps what it
   last showed (or a waiting note). The board html is made by live/docent/bord.js from escaped values. */
(function () {
  'use strict';
  try { window.sessionStorage.clear(); } catch (e) { /* storage blocked */ }
  var $ = function (id) { return document.getElementById(id); };
  var board = $('board'), title = $('bwTitle'), join = $('bwJoin'), full = $('bwFull');
  // Another tab of this origin could post a made-up board. The CSP already stops scripts and connections; this also drops
  // anything that is not a picture of a board (links, forms, frames, event attributes) and refuses a huge message.
  var BAN = 'script,iframe,frame,object,embed,link,meta,base,form,input,button,select,textarea,a,style,template,audio,video,source,img,image,use,foreignObject';
  var MAX_HTML = 200000;
  function clean(html) {
    var t = document.createElement('template');
    t.innerHTML = html.replace(/[\s\/]on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, ' '); // event attributes go before parsing, so the browser has nothing to report
    Array.prototype.forEach.call(t.content.querySelectorAll(BAN), function (n) { n.remove(); });
    Array.prototype.forEach.call(t.content.querySelectorAll('*'), function (n) {
      Array.prototype.slice.call(n.attributes).forEach(function (a) {
        var k = a.name.toLowerCase();
        if (k.indexOf('on') === 0 || k === 'href' || k === 'src' || k === 'srcset' || k === 'action' || k === 'formaction' || k === 'xlink:href') n.removeAttribute(a.name);
      });
    });
    var d = document.createElement('div');
    d.appendChild(t.content);
    return d.innerHTML;
  }
  function show(m) {
    if (!m || typeof m !== 'object' || m.t !== 'bord' || typeof m.html !== 'string' || m.html.length > MAX_HTML) return;
    var t = typeof m.title === 'string' && m.title ? m.title : 'Escape 18';
    if (title.textContent !== t) { title.textContent = t; document.title = 'Bord: ' + t; }
    var j = typeof m.join === 'string' ? m.join : '';
    if (join.textContent !== j) join.textContent = j;
    join.hidden = !j;
    if (board.__html !== m.html) {
      board.__html = m.html;
      // In place (bord-morph.js), so the runners of the race move and their animations start once; else the whole board.
      if (window.E18P_BoardMorph && board.querySelector('.b-main, .b-end')) window.E18P_BoardMorph.apply(board, clean(m.html));
      else board.innerHTML = clean(m.html);
    }
  }
  if (typeof BroadcastChannel !== 'function') {
    board.innerHTML = '<p class="b-note">Deze browser kan geen bordvenster tonen. Gebruik het bord in het tabblad van de les.</p>';
  } else {
    var ch = new BroadcastChannel('e18p-bord');
    ch.onmessage = function (e) { show(e.data); };
    ch.postMessage({ t: 'hallo' });
  }
  // Fullscreen is the only button: it changes nothing in the lesson.
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function syncFull() { full.hidden = fsOn() || !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen); }
  full.addEventListener('click', function () {
    var el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
    try { var p = f && f.call(el); if (p && p.catch) p.catch(function () { /* not allowed */ }); } catch (e) { /* ignore */ }
  });
  document.addEventListener('fullscreenchange', syncFull);
  document.addEventListener('webkitfullscreenchange', syncFull);
  syncFull();
})();
