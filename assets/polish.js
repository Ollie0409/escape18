/* Escape 18: afwerking voor de infopagina's (niet voor de lessen). Geen afhankelijkheden, geen tracking.
   Dit script verbergt nooit inhoud die er al staat: zonder dit script, of als het laat komt, ziet de pagina er hetzelfde uit
   (alleen zonder schaduw onder de kopbalk en zonder het rustig verschijnen van foto's die nog moesten laden). */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('e18p');

  function ready(fn) { if (d.readyState !== 'loading') fn(); else d.addEventListener('DOMContentLoaded', fn); }
  function safe(fn) { try { fn(); } catch (e) { /* een effect mag de pagina nooit breken */ } }

  ready(function () { safe(header); safe(images); safe(theme); });

  /* Licht en donker: zet alle overgangen één frame uit, zodat kopbalk, knoppen en randen tegelijk wisselen.
     Dit luistert vóór de knop zelf (capture), dus de klasse staat er al als het thema verandert. */
  function theme() {
    var b = d.getElementById('themebtn'); if (!b) return;
    b.addEventListener('click', function () {
      root.classList.add('e18-notrans');
      requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('e18-notrans'); }); });
    }, true);
  }

  /* Kopbalk: schaduw zodra de pagina gescrold is (de schaduw is een eigen laag in polish.css) */
  function header() {
    var top = d.querySelector('header.top'); if (!top) return;
    var on = null, queued = false;
    function f() { queued = false; var s = window.scrollY > 4; if (s !== on) { on = s; top.classList.toggle('is-scrolled', s); } }
    f();
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(f); } }, { passive: true });
  }

  /* Foto's die nog laden en buiten beeld staan: eerst onzichtbaar, dan rustig erin zodra ze binnen zijn.
     Een foto die al geladen is of al in beeld staat, blijft precies zoals hij is (anders flitst hij weg).
     Uitzondering: het telefoonscherm in de hero. Dat laadt lui (zo wacht de eerste weergave er niet op) en gaat aan zodra het binnen is. */
  function images() {
    var vw = window.innerWidth, vh = window.innerHeight;
    d.querySelectorAll('main img').forEach(function (img) {
      if (img.complete) return;
      var r = img.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw && !img.closest('.hero .phone')) return;
      img.classList.add('e18-fade', 'e18-wait');
      function show() { img.classList.remove('e18-wait'); }
      img.addEventListener('load', show, { once: true });
      img.addEventListener('error', show, { once: true });
      if (img.complete) show();
    });
  }
})();
