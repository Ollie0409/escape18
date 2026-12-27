/* Opnieuw, Yara: welke kant op? #docent het docentscherm, #bord het klasbord, ?stap=1 alleen de eigen dag (telefoon van het maatje), anders de les. */
(function () {
  'use strict';
  const kies = () => {
    document.getElementById('app').innerHTML = '';
    document.body.className = '';
    if (location.hash === '#docent') window.Y.docent(); else if (location.hash === '#bord') window.Y.bord(); else window.Y.les();
  };
  window.addEventListener('hashchange', () => location.reload());
  kies();
})();
