/* Gegevens: gegenereerd door tools/app_html.py uit hulp.json (alle gemeenten; geverifieerde en deels gecontroleerde hulp, nooit op leeftijd gefilterd). */
var GEMEENTEN = {"voorbeeldstad": {"html": "<div class=\"kaart\"><h4>Voorbeeldloket (verzonnen)</h4><p>Voor werk, school, inkomen en schulden. Voor 18 tot en met 26 jaar.</p><p><a class=\"bel\" href=\"https://example.org/formulier\" rel=\"noreferrer noopener\">Naar het formulier</a></p><p class=\"klein\">Gecontroleerd op 12 december 2026.</p></div><p class=\"klein\">Staat de hulp die je zoekt er niet bij? Kijk op de <a href=\"https://example.org/\" rel=\"noreferrer noopener\">site van de gemeente Voorbeeldstad (verzonnen)</a>.</p>", "naam": "Voorbeeldstad (verzonnen)"}};
/* 18 Hulp: gemeente kiezen voor lokale hulp (bron voor hulp/gemeente.js; de build zet de gegevens GEMEENTEN ervoor).
   We vragen niet waar je bent. Je keuze staat in het adres na een # (dat deel gaat niet naar de server), of op dit
   toestel als je 'Onthoud' aanzet. Uitzetten wist hem. Er gaat niets naar ons. */
var Gemeente = (function () {
  'use strict';
  var SLEUTEL = '18hulp-gemeente';
  var DATA = typeof GEMEENTEN !== 'undefined' ? GEMEENTEN : {};

  function bekend(slug) { return typeof slug === 'string' && Object.prototype.hasOwnProperty.call(DATA, slug) ? slug : null; }

  /* '#g=rotterdam' (ook naast andere delen, gescheiden door &) geeft 'rotterdam', als die gemeente bestaat. */
  function uitHash(hash) {
    var m = /(?:^#|&)g=([a-z0-9-]+)(?:&|$)/.exec(hash || '');
    return m ? bekend(m[1]) : null;
  }

  function opslag(win) { try { return win.localStorage; } catch (e) { return null; } }
  function bewaard(win) {
    try { var s = opslag(win); return s ? bekend(s.getItem(SLEUTEL)) : null; } catch (e) { return null; }
  }
  function bewaar(win, slug) {
    try { var s = opslag(win); if (!s) return; if (slug) s.setItem(SLEUTEL, slug); else s.removeItem(SLEUTEL); } catch (e) { /* niets */ }
  }

  function namen() {
    return Object.keys(DATA).sort(function (a, b) { return DATA[a].naam.localeCompare(DATA[b].naam, 'nl'); });
  }

  function start(doc, win) {
    var vak = doc.getElementById('gm-vak');
    if (!vak || vak.getAttribute('data-klaar')) return;
    vak.setAttribute('data-klaar', '1');
    var kies = doc.getElementById('gm-kies'), onthoud = doc.getElementById('gm-onthoud');
    var uit = doc.getElementById('gm-uit'), status = doc.getElementById('gm-status');
    var resultaat = vak.getAttribute('data-resultaat') || 'h3';
    namen().forEach(function (slug) {
      var o = doc.createElement('option'); o.value = slug; o.textContent = DATA[slug].naam; kies.appendChild(o);
    });
    /* Links naar de pagina Gratis hulp nemen je keuze mee in het adres. */
    var links = Array.prototype.slice.call(doc.querySelectorAll('a[href]')).filter(function (a) {
      var h = a.getAttribute('href');
      return !/:|^\/\//.test(h) && /(^|\/)gratis-hulp\/(#buurt)?$/.test(h);  /* zelfde regel als in app.js */
    });
    links.forEach(function (a) { a.setAttribute('data-basis', a.getAttribute('href').replace(/#buurt$/, '')); });

    function meld(t) { status.textContent = ''; if (t) setTimeout(function () { status.textContent = t; }, 50); }
    /* adres: alleen als de keuze uit de keuzelijst of het adres komt. Een keuze van dit toestel komt niet in het adres
       of de geschiedenis, zodat een gedeelde link je gemeente niet laat zien. */
    function toon(slug, zeg, adres) {
      uit.innerHTML = '';
      if (slug) {
        var kop = doc.createElement(resultaat === 'kicker' ? 'p' : 'h3');
        if (resultaat === 'kicker') kop.className = 'kicker';
        kop.textContent = 'Hulp in ' + DATA[slug].naam;
        uit.appendChild(kop);
        uit.insertAdjacentHTML('beforeend', DATA[slug].html); /* door de build gemaakt en ge-escaped */
      }
      if (resultaat === 'h3') {  /* Gratis hulp: de gekozen gemeente niet ook nog in de lijst eronder */
        Object.keys(DATA).forEach(function (k) {
          var el = doc.getElementById(k);
          if (el && el.tagName === 'SECTION') el.hidden = k === slug;
        });
      }
      if (!adres) return;
      try { win.history.replaceState(null, '', win.location.pathname + win.location.search + (slug ? '#g=' + slug : '')); }
      catch (e) { /* file:// of oude browser */ }
      links.forEach(function (a) { a.setAttribute('href', a.getAttribute('data-basis') + (slug ? '#g=' + slug : '')); });
      if (zeg) meld(slug ? 'Hulp in ' + DATA[slug].naam + ' staat hieronder.' : 'Je hebt geen gemeente gekozen.');
    }

    kies.addEventListener('change', function () {
      var slug = bekend(kies.value);
      if (onthoud.checked) bewaar(win, slug);
      toon(slug, true, true);
    });
    onthoud.addEventListener('change', function () {
      if (onthoud.checked) {
        bewaar(win, bekend(kies.value));
        meld(kies.value ? 'Je gemeente staat nu op dit toestel.' : 'Kies je gemeente. Dan onthouden we hem op dit toestel.');
      } else {
        bewaar(win, null);
        meld('Je gemeente is gewist uit de opslag van dit toestel.');
      }
    });
    win.addEventListener('hashchange', function () {
      var slug = uitHash(win.location.hash);
      if (slug && slug !== kies.value) {
        kies.value = slug; toon(slug, false, true);
        if (onthoud.checked) bewaar(win, slug);
      }
    });

    var eerst = uitHash(win.location.hash), oud = bewaard(win);
    /* Een link met een andere gemeente wint voor deze pagina, maar verandert niet wat op dit toestel staat. */
    onthoud.checked = !!oud && (!eerst || eerst === oud);
    if (eerst) {
      kies.value = eerst; toon(eerst, false, true);
      /* Gratis hulp via een link met #g=: meteen naar 'Bij jou in de buurt'. */
      var buurt = doc.getElementById('buurt');
      if (buurt && resultaat === 'h3') { buurt.setAttribute('tabindex', '-1'); buurt.scrollIntoView(); buurt.focus({ preventScroll: true }); }
    }
    else if (oud) { kies.value = oud; toon(oud, false, false); }
    /* In de app rond je 18e: de gemeente uit je profiel (staat al op dit toestel; komt niet in het adres). */
    else if (typeof win.APP_PROFIEL_GEMEENTE === 'function') {
      var pg = null;
      try { pg = bekend(win.APP_PROFIEL_GEMEENTE()); } catch (e) { pg = null; }
      if (pg) { kies.value = pg; toon(pg, false, false); }
    }
    if (eerst && oud && eerst !== oud) {
      meld('Op dit toestel staat ' + DATA[oud].naam + '. Deze link laat ' + DATA[eerst].naam + ' zien.');
    }
    vak.hidden = false;
  }

  return { uitHash: uitHash, bekend: bekend, namen: namen, start: start, SLEUTEL: SLEUTEL };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Gemeente;
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { Gemeente.start(document, window); });
  else Gemeente.start(document, window);
}
