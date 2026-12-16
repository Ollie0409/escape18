/* Escape 18: interactielaag voor de infopagina's (niet voor de lessen). Geen afhankelijkheden, geen tracking. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  var fine = mq('(hover: hover) and (pointer: fine)');
  root.classList.add('e18p');

  function ready(fn) { if (d.readyState !== 'loading') fn(); else d.addEventListener('DOMContentLoaded', fn); }
  function safe(fn) { try { fn(); } catch (e) { /* een effect mag de pagina nooit breken */ } }

  ready(function () {
    safe(header); safe(chips); safe(menu); safe(skeleton); safe(progress); safe(squash);
    if (!reduce) { safe(magnetic); safe(tilt); safe(reveal); safe(heroDepth); }
  });

  function header() {
    var top = d.querySelector('header.top'); if (!top) return;
    var on = null;
    function f() { var s = window.scrollY > 8; if (s !== on) { on = s; top.classList.toggle('is-scrolled', s); } }
    f(); window.addEventListener('scroll', f, { passive: true });
  }

  function wrap(el) {
    if (el.querySelector(':scope > .mag-label')) return;
    var s = d.createElement('span'); s.className = 'mag-label';
    while (el.firstChild) s.appendChild(el.firstChild);
    el.appendChild(s);
  }

  /* Chips: pil glijdt, voorkant eerst */
  function chips() {
    var groups = [];
    d.querySelectorAll('.chip').forEach(function (c) {
      var p = c.parentElement;
      if (p && groups.indexOf(p) < 0 && p.querySelectorAll(':scope > .chip').length > 1) groups.push(p);
    });
    groups.forEach(function (g) {
      g.classList.add('chipglide');
      var ind = d.createElement('span'); ind.className = 'chip-ind'; ind.setAttribute('aria-hidden', 'true');
      g.insertBefore(ind, g.firstChild);
      var last = null, e = 'cubic-bezier(.22,1,.36,1)';
      function place(animate) {
        var a = g.querySelector(':scope > .chip[aria-pressed="true"]');
        if (!a || !a.offsetWidth) { ind.style.opacity = '0'; return; }
        var l = a.offsetLeft, t = a.offsetTop, w = a.offsetWidth, h = a.offsetHeight, r = g.clientWidth - (l + w);
        if (!animate || reduce || last === null) { ind.style.transition = 'opacity .2s ease'; }
        else {
          var right = l > last, fast = '.2s', slow = '.42s';
          ind.style.transition = 'left ' + (right ? slow : fast) + ' ' + e + ',right ' + (right ? fast : slow) + ' ' + e +
            ',top .3s ' + e + ',height .3s ' + e + ',opacity .2s ease';
        }
        ind.style.left = l + 'px'; ind.style.right = r + 'px'; ind.style.top = t + 'px'; ind.style.height = h + 'px';
        ind.style.opacity = '1'; last = l;
      }
      place(false);
      new MutationObserver(function () { place(true); })
        .observe(g, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
      if ('ResizeObserver' in window) new ResizeObserver(function () { place(false); }).observe(g);
      else window.addEventListener('resize', function () { place(false); });
    });
  }

  /* Menu groeit uit de knop */
  function menu() {
    d.querySelectorAll('details.menu').forEach(function (m) {
      var s = m.querySelector('summary'), p = m.querySelector('.menu-panel'); if (!s || !p) return;
      p.querySelectorAll('li').forEach(function (li, i) { li.style.setProperty('--i', i); });
      s.addEventListener('click', function () {
        var host = m.closest('header') || d.body, sr = s.getBoundingClientRect(), hr = host.getBoundingClientRect();
        p.style.transformOrigin = Math.round(sr.left + sr.width / 2 - hr.left) + 'px 0px';
      });
    });
  }

  /* Skeleton: de glans onthult het beeld */
  function skeleton() {
    d.querySelectorAll('.cat-shot img').forEach(function (img) {
      if (img.complete && img.naturalWidth) return;
      var box = img.closest('.cat-shot'); if (!box) return;
      box.classList.add('sk');
      img.addEventListener('load', function () {
        box.classList.add('is-in');
        setTimeout(function () { box.classList.remove('sk', 'is-in'); }, 900);
      }, { once: true });
      img.addEventListener('error', function () { box.classList.remove('sk'); }, { once: true });
    });
  }

  /* Pdf-knop wordt kort een voortgangsbalk en dan een vinkje */
  function progress() {
    d.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a.btn[href$=".pdf"]');
      if (!a || a.classList.contains('is-busy')) return;
      wrap(a); a.classList.add('is-busy');
      setTimeout(function () {
        a.classList.remove('is-busy'); a.classList.add('is-done');
        setTimeout(function () { a.classList.remove('is-done'); }, 1400);
      }, reduce ? 0 : 900);
    });
  }

  /* Themaknop veert */
  function squash() {
    var t = d.getElementById('themebtn'); if (!t) return;
    t.addEventListener('click', function () { t.classList.remove('sq'); void t.offsetWidth; t.classList.add('sq'); });
  }

  /* Magnetische hoofdknoppen */
  function magnetic() {
    if (!fine) return;
    d.querySelectorAll('.btn-primary, .btn-sun').forEach(function (b) {
      if (b.closest('.cat-card, .mini-box, .dlg')) return;
      wrap(b);
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        b.style.setProperty('--mx', (x * 8).toFixed(2) + 'px'); b.style.setProperty('--my', (y * 6).toFixed(2) + 'px');
        b.style.setProperty('--lx', (x * 6).toFixed(2) + 'px'); b.style.setProperty('--ly', (y * 4).toFixed(2) + 'px');
      });
      b.addEventListener('pointerleave', function () {
        ['--mx', '--my', '--lx', '--ly'].forEach(function (k) { b.style.removeProperty(k); });
      });
    });
  }

  /* Hero-beeld volgt de muis een beetje */
  function heroDepth() {
    if (!fine) return;
    var hero = d.querySelector('.hero'), stage = hero && hero.querySelector('.stage'); if (!stage) return;
    var raf = 0, px = 0, py = 0;
    hero.addEventListener('pointermove', function (e) {
      px = e.clientX / window.innerWidth - 0.5; py = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; stage.style.setProperty('--px', px.toFixed(3)); stage.style.setProperty('--py', py.toFixed(3)); });
    });
    hero.addEventListener('pointerleave', function () { stage.style.setProperty('--px', '0'); stage.style.setProperty('--py', '0'); });
  }

  /* Lessenrail kantelt mee met de scrollsnelheid */
  function tilt() {
    d.querySelectorAll('.cat-rail').forEach(function (rail) {
      var list = rail.querySelector('.cat-list') || rail, lastX = rail.scrollLeft, lastT = performance.now(), idle = 0;
      rail.addEventListener('scroll', function () {
        var now = performance.now(), dx = rail.scrollLeft - lastX, dt = Math.max(16, now - lastT);
        lastX = rail.scrollLeft; lastT = now;
        var deg = Math.max(-2.5, Math.min(2.5, -(dx / dt) * 1.4));
        list.style.setProperty('--tilt', deg.toFixed(2) + 'deg');
        clearTimeout(idle); idle = setTimeout(function () { list.style.setProperty('--tilt', '0deg'); }, 90);
      }, { passive: true });
    });
  }

  /* Onthullen bij scrollen, alleen wat nog onder de vouw staat */
  function reveal() {
    if (!('IntersectionObserver' in window)) return;
    var sel = 'main .sec-head, main .tp-card, main .grid > *, main .cat-head, main .cat-more, main .mini-box, main .trust-line .wrap';
    var vh = window.innerHeight, set = [];
    d.querySelectorAll(sel).forEach(function (el) {
      if (set.indexOf(el) >= 0 || el.getBoundingClientRect().top < vh * 0.92) return;
      for (var i = 0; i < set.length; i++) if (set[i].contains(el)) return;
      set.push(el);
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    set.forEach(function (el) {
      var idx = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(idx, 6) * 60 + 'ms';
      el.classList.add('rv'); io.observe(el);
    });
  }
})();
