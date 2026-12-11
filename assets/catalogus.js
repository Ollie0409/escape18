/* Escape 18 lesson catalogue (index.html, lessen.html): filter chips, a swipe rail with buttons and arrow keys, a grid view on
   lessen.html, and the dialog "Ik wil meer weten". The dialog posts {action:'interest'} as text/plain to the endpoint in config.js
   (backend/Code.gs v2.7). Only an answer with action:'interest' counts: anything else (older backend, error, offline, timeout) shows
   a mail link with the lesson in the subject. Without JavaScript every "Ik wil meer weten" button is that mail link. No dependencies.
   Since 7 Dec 2026 the lesson pages les/<slug>.html load this too (no catalogue there, only the dialog): their dialog carries
   data-base="../", the way to the site root, for the paths set here (tools/catalogus.py writes both). */
(function () {
  'use strict';
  var CONTACT = 'olivierrunge@gmail.com';
  // Letter code from the postal mailing (assets/brieflink.js keeps it 30 days): 5 capitals or digits, a school or board, never a person.
  function letterCode() {
    try {
      var o = JSON.parse(window.localStorage.getItem('e18_s') || 'null');
      return (o && typeof o.c === 'string' && /^[A-Z0-9]{5}$/.test(o.c) && typeof o.t === 'number' && o.t > Date.now()) ? o.c : '';
    } catch (e) { return ''; }
  }
  var PERSONAL = /^(gmail|googlemail|hotmail|outlook|live|msn|icloud|me|mac|yahoo|ymail|aol|gmx|proton|protonmail|pm|ziggo|kpnmail|kpnplanet|planet|home|hetnet|xs4all|telfort|chello|casema|upcmail|tele2|caiway|online)\.[a-z.]{2,}$/;
  var EMAIL = /^[^\s@<>(),;:"\\]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,24}$/i;
  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function one(sel, root) { return (root || document).querySelector(sel); }

  // ---------- catalogue ----------
  all('[data-cat]').forEach(function (cat) {
    var rail = one('.cat-rail', cat), cards = all('.cat-card', cat), count = one('.count', cat);
    var prev = one('[data-step="prev"]', cat), next = one('[data-step="next"]', cat), views = all('button[data-view]', cat);
    if (!rail) return;
    var isGrid = function () { return cat.getAttribute('data-view') === 'grid'; };
    var shown = function () { return cards.filter(function (c) { return !c.hidden; }); };
    function stepW() {
      var c = shown()[0];
      if (!c) return rail.clientWidth;
      var gap = parseFloat(getComputedStyle(c.parentNode).columnGap) || 16;
      return c.getBoundingClientRect().width + gap;
    }
    function perPage() {
      var pad = parseFloat(getComputedStyle(rail).paddingLeft) || 0;
      return Math.max(1, Math.floor((rail.clientWidth - pad) / stepW()));
    }
    function edges() {
      if (!prev || !next) return;
      var max = rail.scrollWidth - rail.clientWidth;
      prev.setAttribute('aria-disabled', rail.scrollLeft <= 2 ? 'true' : 'false');
      next.setAttribute('aria-disabled', rail.scrollLeft >= max - 2 ? 'true' : 'false');
    }
    function move(n) { rail.scrollBy({ left: n * stepW(), behavior: reduce ? 'auto' : 'smooth' }); }
    function to(x) { rail.scrollTo({ left: x, behavior: reduce ? 'auto' : 'smooth' }); }
    [[prev, -1], [next, 1]].forEach(function (p) {
      if (p[0]) p[0].addEventListener('click', function () { if (p[0].getAttribute('aria-disabled') !== 'true') move(p[1] * perPage()); });
    });
    rail.addEventListener('keydown', function (e) {
      if (e.target !== rail || isGrid()) return;
      var k = e.key;
      if (k === 'ArrowRight') move(1);
      else if (k === 'ArrowLeft') move(-1);
      else if (k === 'Home') to(0);
      else if (k === 'End') to(rail.scrollWidth);
      else return;
      e.preventDefault();
    });
    var queued = false;
    rail.addEventListener('scroll', function () {
      if (queued) return;
      queued = true;
      (window.requestAnimationFrame || setTimeout)(function () { queued = false; edges(); });
    }, { passive: true });
    window.addEventListener('resize', edges);

    all('button[data-doel]', cat).forEach(function (chip) {
      chip.addEventListener('click', function () {
        var v = chip.getAttribute('data-doel'), n = 0;
        all('button[data-doel]', cat).forEach(function (o) { o.setAttribute('aria-pressed', o === chip ? 'true' : 'false'); });
        cards.forEach(function (c) {
          var ok = v === 'alle' || (' ' + c.getAttribute('data-doel') + ' ').indexOf(' ' + v + ' ') >= 0;
          c.hidden = !ok;
          if (ok) n++;
        });
        if (count) count.textContent = n + (n === 1 ? ' les' : ' lessen') + (v === 'alle' ? '' : ' voor ' + chip.textContent);
        rail.scrollLeft = 0;
        edges();
      });
    });

    function setView(v) {
      cat.setAttribute('data-view', v);
      views.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === v ? 'true' : 'false'); });
      if (v === 'grid') {
        rail.removeAttribute('tabindex');
        rail.removeAttribute('aria-roledescription');
        rail.setAttribute('aria-label', 'Lessen');
      } else {
        rail.setAttribute('tabindex', '0');
        rail.setAttribute('aria-roledescription', 'carrousel');
        rail.setAttribute('aria-label', 'Lessen, met pijltjestoetsen te verschuiven');
      }
      edges();
    }
    if (views.length) {
      if (!mq('(min-width: 760px)')) setView('rail'); // phones swipe; wide screens see every card at once
      else setView(cat.getAttribute('data-view') || 'grid');
      views.forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view')); }); });
    }
    edges();
  });

  // ---------- dialog "Ik wil meer weten" ----------
  var dlg = document.getElementById('meer');
  if (!dlg || typeof dlg.showModal !== 'function') return; // the buttons stay mail links
  var form = one('form', dlg), mail = form.elements.email, school = form.elements.school, web = form.elements.website;
  var news = form.elements.newsletter, note = document.getElementById('meer-mail-note'), err = document.getElementById('meer-mail-err');
  var send = one('[data-send]', dlg), img = one('[data-meer-img]', dlg), mailto = one('[data-mailto]', dlg);
  var cur = null, opener = null, busy = false, noteTimer = 0;
  var SEND = send.textContent;
  var BASE = dlg.getAttribute('data-base') || '';
  if (!/^(\.\.\/){0,3}$/.test(BASE)) BASE = '';

  function panel(name) {
    all('[data-panel]', dlg).forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
    dlg.setAttribute('aria-labelledby', name === 'form' ? 'meer-h' : name === 'done' ? 'meer-done-h' : 'meer-fb-h');
    if (name !== 'form') { var h = one('[data-panel="' + name + '"] h2', dlg); if (h) h.focus(); }
  }
  function setErr(msg) {
    err.textContent = msg;
    if (msg) { mail.setAttribute('aria-invalid', 'true'); mail.focus(); } else mail.removeAttribute('aria-invalid');
  }
  function domainNote() {
    var d = (mail.value.trim().toLowerCase().split('@')[1] || '');
    var txt = PERSONAL.test(d) ? 'Dit is een privéadres. Dat kan, maar een school- of werkadres heeft de voorkeur.' : '';
    if (note.textContent !== txt) note.textContent = txt;
  }
  function idle() { busy = false; send.disabled = false; send.textContent = SEND; }
  function open(a) {
    var slug = a.getAttribute('data-meer') || '';
    if (!/^[a-z0-9-]{1,40}$/.test(slug)) return false;
    cur = { slug: slug, title: a.getAttribute('data-title') || 'deze les' };
    opener = a;
    all('[data-meer-title]', dlg).forEach(function (el) { el.textContent = cur.title; });
    img.src = BASE + 'assets/img/lessen/' + slug + '.webp';
    img.srcset = BASE + 'assets/img/lessen/' + slug + '.webp 1x, ' + BASE + 'assets/img/lessen/' + slug + '@2x.webp 2x';
    idle();
    err.textContent = '';
    mail.removeAttribute('aria-invalid');
    domainNote();
    panel('form');
    dlg.showModal();
    mail.focus();
    return true;
  }
  function fallback() {
    var s = school.value.trim();
    var body = 'Ik wil graag meer weten over de les ' + cur.title + '.\n\n' + (s ? 'School: ' + s + '\n' : '');
    var to = (window.E18_CONFIG && /^[^\s@]+@[^\s@]+$/.test(window.E18_CONFIG.contact || '')) ? window.E18_CONFIG.contact : CONTACT;
    mailto.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Meer informatie over ' + cur.title) + '&body=' + encodeURIComponent(body);
    idle();
    panel('fallback');
  }
  // kind: 'sent' (mail on its way), 'repeat' (this lesson was already asked for) or 'today' (backend v2.7: this address already got
  // an info mail in the last 24 hours, so the request is stored but not mailed; the dialog shows the links of the lesson instead).
  function done(kind) {
    all('[data-done]', dlg).forEach(function (el) { el.hidden = (' ' + el.getAttribute('data-done') + ' ').indexOf(' ' + kind + ' ') < 0; });
    var les = one('[data-meer-les]', dlg), doc = one('[data-meer-docent]', dlg);
    if (les) {
      les.href = BASE + 'les/' + cur.slug + '.html';
      les.hidden = les.pathname === location.pathname; // on that lesson page itself the link would only reload it
    }
    if (doc) doc.href = BASE + cur.slug + '/#docent';
    idle();
    panel('done');
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[data-meer]') : null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (open(a)) e.preventDefault();
  });
  all('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); // the backdrop
  dlg.addEventListener('close', function () {
    if (opener && document.contains(opener)) { try { opener.focus({ preventScroll: true }); } catch (x) { opener.focus(); } }
  });
  // Keep Tab and Shift+Tab inside the dialog (the page behind is inert while it is open).
  dlg.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = all('a[href], button:not([disabled]), input:not([tabindex="-1"]), [tabindex="0"]', dlg).filter(function (el) {
      return el.getClientRects().length > 0 && !el.closest('[hidden]') && !el.closest('.hp');
    });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1], at = document.activeElement;
    if (e.shiftKey && (at === first || f.indexOf(at) < 0)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (at === last || f.indexOf(at) < 0)) { e.preventDefault(); first.focus(); }
  });
  mail.addEventListener('input', function () {
    if (err.textContent) { err.textContent = ''; mail.removeAttribute('aria-invalid'); }
    clearTimeout(noteTimer);
    noteTimer = setTimeout(domainNote, 450);
  });
  mail.addEventListener('blur', domainNote);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy || !cur) return;
    var email = mail.value.trim();
    if (!email) return setErr('Vul uw e-mailadres in, bijvoorbeeld naam@school.nl.');
    if (email.length > 254 || !EMAIL.test(email)) return setErr('Dit e-mailadres klopt niet. Controleer het, bijvoorbeeld naam@school.nl.');
    busy = true;
    send.disabled = true;
    send.textContent = 'Bezig met versturen';
    var endpoint = window.E18_CONFIG && window.E18_CONFIG.endpoint;
    if (!endpoint || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint) || typeof window.fetch !== 'function') return fallback();
    var req = { action: 'interest', lesson: cur.slug, email: email, school: school.value.trim().slice(0, 120),
      newsletter: !!news.checked, website: web.value };
    var lc = letterCode(); if (lc) req.s = lc; // letter code (assets/brieflink.js), 30 days; only the code, never a person
    var body = JSON.stringify(req);
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    window.fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, credentials: 'omit',
      redirect: 'follow', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        clearTimeout(timer);
        if (!dlg.open) return idle();
        if (d && d.action === 'interest' && d.ok === true) return done(d.today === true ? 'today' : d.repeat === true ? 'repeat' : 'sent');
        if (d && d.action === 'interest' && d.error === 'email') { idle(); return setErr('Dit e-mailadres klopt niet. Controleer het, bijvoorbeeld naam@school.nl.'); }
        fallback();
      })
      .catch(function () { clearTimeout(timer); if (dlg.open) fallback(); else idle(); });
  });
})();
