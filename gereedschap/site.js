/* Escape 18, gereedschap: thema, kopieerknoppen en menu (zelfde gedrag als de andere infopagina's).
   Alleen de themakeuze wordt bewaard (localStorage 'e18-theme', net als op de rest van de site). Verder niets. */
(function () {
  'use strict';
  var root = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* geen opslag: dan geldt het thema alleen voor deze pagina */ } }
  var saved = get('e18-theme');
  if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  function isDark() { var t = root.getAttribute('data-theme'); if (t) return t === 'dark'; return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; }
  function sync() {
    var b = document.getElementById('themebtn'); if (!b) return;
    var d = isDark();
    b.setAttribute('aria-pressed', d ? 'true' : 'false');
    b.setAttribute('aria-label', d ? 'Licht thema gebruiken' : 'Donker thema gebruiken');
    var l = b.querySelector('.tlabel'); if (l) l.textContent = d ? 'Licht' : 'Donker';
  }
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    sync();
    var b = document.getElementById('themebtn');
    if (b) b.addEventListener('click', function () { var n = isDark() ? 'light' : 'dark'; root.setAttribute('data-theme', n); set('e18-theme', n); sync(); document.dispatchEvent(new CustomEvent('e18-theme')); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
      btn.addEventListener('click', function () {
        var txt = btn.getAttribute('data-copy'), out = btn.parentNode.querySelector('.copied');
        function done(m) { if (out) out.textContent = m; }
        function select() { var m = btn.parentNode.querySelector('.mail'); if (!m) return; try { var r = document.createRange(); r.selectNodeContents(m); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { } }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done('Gekopieerd'); }, function () { select(); done('Selecteer en kopieer het adres'); });
          else { select(); done('Selecteer en kopieer het adres'); }
        } catch (e) { select(); done('Selecteer en kopieer het adres'); }
      });
    });
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-exit-full]') && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () { }); });
    var menu = document.querySelector('.menu');
    if (menu) {
      menu.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) menu.removeAttribute('open'); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.hasAttribute('open')) { menu.removeAttribute('open'); menu.querySelector('summary').focus(); } });
    }
  });
})();
