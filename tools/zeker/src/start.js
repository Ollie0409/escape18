/* Welke kant van de les: leerling, bord (#bord) of docent (#docent). Een pagina, zodat alles er is zodra hij geladen is, ook als de wifi daarna wegvalt. */
(function (g) {
  'use strict';
  const deel = () => location.hash === '#bord' ? 'bord' : location.hash === '#docent' ? 'docent' : 'leerling', nu = deel();
  document.querySelectorAll('style[data-deel]').forEach(s => { if (s.dataset.deel === nu) s.media = 'all'; });
  document.documentElement.classList.add('is-' + nu); g.ZW[nu].start();
  addEventListener('hashchange', () => { if (deel() !== nu) location.reload(); });
})(window);
