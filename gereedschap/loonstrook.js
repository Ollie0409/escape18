/* Escape 18, gereedschap: Ontleed je loonstrook. Tik op een regel; rechts (of eronder) staat de uitleg met bron.
   Alle namen en bedragen zijn verzonnen, behalve het minimumloon (Rijksoverheid, per 1 januari 2027). Niets wordt opgeslagen. */
(function () {
  'use strict';
  var RO = ['Rijksoverheid: Wat staat er op mijn loonstrook?', 'https://www.rijksoverheid.nl/onderwerpen/arbeidsovereenkomst-en-cao/vraag-en-antwoord/wat-staat-er-op-mijn-loonstrook'];
  var MIN = ['Rijksoverheid: Bedragen minimumloon 2027', 'https://www.rijksoverheid.nl/onderwerpen/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2027'];
  var BD = ['Belastingdienst: Ik werk in loondienst', 'https://www.belastingdienst.nl/wps/wcm/connect/nl/jongeren/content/ik-werk-in-loondienst'];
  var VG = ['Rijksoverheid: Hoe hoog is mijn vakantiegeld?', 'https://www.rijksoverheid.nl/onderwerpen/vakantiedagen-en-vakantiegeld/vraag-en-antwoord/hoe-hoog-is-mijn-vakantiegeld'];
  var R = {
    namen: { h: 'Werkgever en werknemer', p: ['Op je loonstrook staan jouw naam en de naam van je werkgever.', 'Kijk of je naam goed geschreven is. Klopt er iets niet? Vraag je werkgever om het te verbeteren.'], src: [RO] },
    periode: { h: 'Periode', p: ['De periode waarvoor je betaald krijgt, bijvoorbeeld de maand januari.', 'Veel werknemers krijgen elke maand een loonstrook, maar dat is niet verplicht. Je krijgt er in ieder geval een bij je eerste loon, en als er iets verandert in je loon of in de loonheffingen.'], src: [RO] },
    contract: { h: 'Contract', p: ['Op je loonstrook staat ook of je een schriftelijk contract hebt, of het contract voor onbepaalde tijd is en of het een oproepcontract is.', 'Sam heeft een schriftelijk oproepcontract. Dat staat hier.'], src: [RO] },
    uren: { h: 'Gewerkte uren', p: ['Het aantal uren dat je hebt gewerkt, staat op je loonstrook.', 'Leg je loonstrook naast je eigen rooster. Mist er een dienst? Dan krijg je te weinig loon.'], src: [RO] },
    uurloon: { h: 'Uurloon', p: ['Wat Sam per uur verdient, bruto: € 10,20.', 'Vergelijk je uurloon met het minimumloon voor jouw leeftijd. € 10,20 is hoger dan € 9,56, dus dat is goed.'], src: [MIN] },
    minimumloon: { h: 'Wettelijk minimumloon', p: ['Op je loonstrook moet het wettelijk minimumloon staan dat voor jou geldt.', 'Vanaf 1 januari 2027 is het minimumloon voor een 18-jarige € 9,56 bruto per uur. De tabel onder de loonstrook geeft alle leeftijden.'], src: [RO, MIN] },
    bruto: { h: 'Brutoloon', p: ['Je brutoloon is je loon voordat er iets van af gaat. Op je loonstrook staat ook waaruit het bestaat.'], calc: [['40 uur × € 10,20', '€ 408,00'], ['Brutoloon', '€ 408,00', 't']], src: [RO] },
    pensioen: { h: 'Pensioenpremie', p: ['Bouw je pensioen op bij je werkgever? Dan staat op je loonstrook hoeveel je daarvoor betaalt. Dat gaat van je brutoloon af.', 'Het bedrag hier is verzonnen.'], src: [RO] },
    loonheffing: { h: 'Loonheffing', p: ['Als je werkt, houdt je werkgever alvast belasting in op je loon. Dat heet loonheffing.', 'Bij Sam is de loonheffing deze maand € 0,00. In dit voorbeeld is de korting op de belasting groter dan de belasting zelf.'], src: [BD] },
    korting: { h: 'Loonheffingskorting', p: ['Je hebt recht op korting op de belasting: de loonheffingskorting. Je werkgever past die toe als je dat aangeeft.', 'Heb je tegelijk meer banen? Laat de korting dan maar bij 1 werkgever toepassen.'], src: [BD] },
    netto: { h: 'Nettoloon', p: ['Dit bedrag krijgt Sam op zijn rekening: het brutoloon min alles wat eraf gaat.'], calc: [['Brutoloon', '€ 408,00'], ['Pensioenpremie', '- € 12,24'], ['Loonheffing', '- € 0,00'], ['Nettoloon', '€ 395,76', 't']], src: [] },
    vakantiegeld: { h: 'Vakantiegeld', p: ['Je hebt recht op vakantiegeld van minimaal 8% van je brutoloon. Op je loonstrook staat hoeveel vakantiegeld je krijgt.', 'De meeste werknemers krijgen hun vakantiegeld in mei of juni.'], calc: [['8% van € 408,00', '€ 32,64', 't']], src: [VG] }
  };
  // Na 30 juni 2027 een zichtbare waarschuwing bij de tabel: de bedragen kunnen dan verouderd zijn
  var stale = document.querySelector('[data-stale]'); if (stale && Date.now() >= Date.UTC(2027, 5, 30, 22)) stale.hidden = false;
  var rows = Array.prototype.slice.call(document.querySelectorAll('[data-row]'));
  var panel = document.getElementById('ls-panel'), nav = document.querySelector('[data-ls-nav]');
  if (!rows.length || !panel) return;
  var cur = -1;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open(k, focusPanel) {
    cur = k;
    rows.forEach(function (r, j) { r.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
    var d = R[rows[k].getAttribute('data-row')];
    var h = '<h2 id="ls-h" tabindex="-1">' + esc(d.h) + '</h2>' + d.p.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    if (d.calc) h += '<div class="ls-calc">' + d.calc.map(function (c) { return '<span' + (c[2] ? ' class="t"' : '') + '><span>' + esc(c[0]) + '</span><span>' + esc(c[1]) + '</span></span>'; }).join('') + '</div>';
    if (d.src.length) h += '<p class="g-src">Bron: ' + d.src.map(function (s) { return '<a href="' + s[1] + '">' + esc(s[0]) + '</a>'; }).join(', ') + '. Gelezen op 18 december 2026.</p>';
    h += '<p class="g-small">Regel ' + (k + 1) + ' van ' + rows.length + '</p>';
    panel.innerHTML = h;
    panel.classList.remove('go'); void panel.offsetWidth; panel.classList.add('go');
    nav.hidden = false;
    nav.querySelector('[data-step="-1"]').disabled = k === 0;
    nav.querySelector('[data-step="1"]').disabled = k === rows.length - 1;
    if (focusPanel) document.getElementById('ls-h').focus();
    else if (window.matchMedia('(max-width: 999px)').matches) panel.scrollIntoView({ block: 'nearest' });
  }
  rows.forEach(function (r, j) { r.addEventListener('click', function () { open(j, false); }); });
  nav.addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]'); if (!b) return;
    var k = Math.max(0, Math.min(rows.length - 1, cur + Number(b.getAttribute('data-step'))));
    open(k, false);
  });
})();
