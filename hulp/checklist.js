/* 18 Hulp: gedeelde code voor agendabestanden (.ics). De build zet dit bestand vóór checklist.js en agenda.js.
   Alles gebeurt in de browser: er gaat niets naar ons. Elke afspraak krijgt een willekeurige UID. */
var Ics = (function () {
  'use strict';
  var SLOT = 'Algemene herinnering. Kijk naar de datum op je eigen brief of op de officiële site.';

  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()); }
  function dag(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function esc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }

  function vouw(regel) { /* hooguit 75 octetten per regel (UTF-8), nooit midden in een teken */
    var uit = '', n = 0, i = 0;
    while (i < regel.length) {
      var c = regel.charCodeAt(i), ch, b;
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < regel.length) { ch = regel.substr(i, 2); b = 4; }
      else { ch = regel.charAt(i); b = c < 0x80 ? 1 : c < 0x800 ? 2 : 3; }
      if (n + b > 75) { uit += '\r\n '; n = 1; }
      uit += ch; n += b; i += ch.length;
    }
    return uit;
  }

  function hex(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16); return s; }

  function willekeurig(n) {
    var a = new Uint8Array(n);
    try { window.crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256); }
    return a;
  }

  /* afspraken: [{datum, titel, tekst, rrule, vooraf}] (hele dag, herinnering om 9.00 uur)
     opties: {neutraal, nu, rnd} */
  function kalender(afspraken, o) {
    var stamp = o.nu.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', o.neutraal ? 'PRODID:-//herinnering//NL' : 'PRODID:-//Escape 18//18 Hulp//NL',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    afspraken.forEach(function (a) {
      var d = dag(a.datum), eind = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      L.push('BEGIN:VEVENT', 'UID:' + hex(o.rnd(16)) + '@herinnering', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + ymd(d),
        'DTEND;VALUE=DATE:' + ymd(eind));
      if (a.rrule) L.push('RRULE:' + a.rrule);
      L.push('SUMMARY:' + esc(a.titel), 'DESCRIPTION:' + esc(a.tekst), 'TRANSP:TRANSPARENT');
      /* a.vooraf (optioneel, in dagen): extra melding om 9.00 uur zoveel dagen ervoor (gebruikt door de app rond je 18e) */
      if (a.vooraf > 0) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(a.titel), 'TRIGGER;RELATED=START:-P' + (a.vooraf - 1) + 'DT15H', 'END:VALARM');
      L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(a.titel), 'TRIGGER;RELATED=START:PT9H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return { tekst: L.map(vouw).join('\r\n') + '\r\n', aantal: afspraken.length };
  }

  function download(doc, tekst, naam) {
    var a = doc.createElement('a');
    a.href = URL.createObjectURL(new Blob([tekst], { type: 'text/calendar;charset=utf-8' }));
    a.download = naam;
    doc.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }

  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  function nlDatum(d) { return d.getDate() + ' ' + MAANDEN[d.getMonth()] + ' ' + d.getFullYear(); }
  function vandaag() { var v = new Date(); v.setHours(0, 0, 0, 0); return v; }

  return { SLOT: SLOT, ymd: ymd, dag: dag, esc: esc, vouw: vouw, hex: hex, willekeurig: willekeurig, kalender: kalender,
    download: download, nlDatum: nlDatum, vandaag: vandaag };
})();

/* 18 Hulp: 18-checklist (bron voor hulp/checklist.js; de build zet tools/hulp_ics.js ervoor).
   Niets wordt verstuurd. Opslaan op het toestel alleen als de gebruiker 'Onthoud op dit toestel' aanvinkt.
   Het agendabestand (.ics) wordt in de browser gemaakt. */
var Checklist = (function () {
  'use strict';
  var SLOT = Ics.SLOT, dag = Ics.dag, vouw = Ics.vouw, willekeurig = Ics.willekeurig, nlDatum = Ics.nlDatum;
  var SLEUTEL = '18hulp-checklist';
  var WEKEN = 26; /* wekelijkse herinnering stopt na een half jaar */

  /* Datum van de herinnering. start = 1e van de maand waarin je 18 wordt. */
  function datumVoor(herinnering, start) {
    var m = /^maand([+-])(\d{1,2}) dag (\d{1,2})$/.exec(herinnering || '');
    if (m) {
      var n = parseInt(m[2], 10) * (m[1] === '-' ? -1 : 1);
      return new Date(start.getFullYear(), start.getMonth() + n, parseInt(m[3], 10));
    }
    m = /^datum (\d{2})-(\d{2})$/.exec(herinnering || '');
    if (m) {
      var d = new Date(start.getFullYear(), parseInt(m[1], 10) - 1, parseInt(m[2], 10));
      if (d < start) d = new Date(start.getFullYear() + 1, parseInt(m[1], 10) - 1, parseInt(m[2], 10));
      return d;
    }
    return null;
  }

  /* Wanneer de herinnering valt, gezien vanaf vandaag. {datum, laat}; laat = de datum was al voorbij, dus morgen. */
  function plan(datum, herhaal, vandaag) {
    if (!datum) return null;
    var d = dag(datum);
    if (herhaal === 'wekelijks-zondag') {
      while (d.getDay() !== 0) d.setDate(d.getDate() + 1);
      while (d < vandaag) d.setDate(d.getDate() + 7);
      return { datum: d, laat: false };
    }
    if (herhaal === 'jaarlijks') {
      while (d < vandaag) d = new Date(d.getFullYear() + 1, d.getMonth(), d.getDate());
      return { datum: d, laat: false };
    }
    if (d < vandaag) return { datum: new Date(vandaag.getFullYear(), vandaag.getMonth(), vandaag.getDate() + 1), laat: true };
    return { datum: d, laat: false };
  }

  /* punten: [{id, titel, herinnering, herhaal}] (afgevinkte punten laat de pagina al weg)
     opties: {start, vandaag, neutraal, nu, rnd} */
  function maakIcs(punten, o) {
    var afspraken = [];
    punten.forEach(function (pt) {
      var w = plan(datumVoor(pt.herinnering, o.start), pt.herhaal, o.vandaag);
      if (!w) return;
      afspraken.push({
        datum: w.datum,
        titel: o.neutraal ? 'Iets regelen' + (pt.nr ? ' (punt ' + pt.nr + ')' : '') : '18 Hulp: ' + pt.titel + (w.laat ? ' (zo snel mogelijk)' : ''),
        tekst: (o.neutraal ? (pt.nr ? 'Kijk bij punt ' + pt.nr + ' van je checklist. ' : '') : pt.titel + '. ') + SLOT,
        rrule: pt.herhaal === 'jaarlijks' ? 'FREQ=YEARLY' : pt.herhaal === 'wekelijks-zondag' ? 'FREQ=WEEKLY;BYDAY=SU;COUNT=' + WEKEN : ''
      });
    });
    return Ics.kalender(afspraken, o);
  }

  /* Opgeslagen gegevens alleen gebruiken als ze de juiste vorm hebben. */
  function geldig(o) {
    return !!o && typeof o === 'object' && !Array.isArray(o) && /^(|[1-9]|1[0-2])$/.test(String(o.maand || '')) &&
      /^(|\d{4})$/.test(String(o.jaar || '')) && Array.isArray(o.klaar) && o.klaar.every(function (x) { return typeof x === 'string'; });
  }

  function opslag() { try { return window.localStorage; } catch (e) { return null; } }

  function start(doc) {
    var form = doc.getElementById('ck-form');
    if (!form || form.getAttribute('data-klaar')) return;
    form.setAttribute('data-klaar', '1');
    var maand = doc.getElementById('ck-maand'), jaar = doc.getElementById('ck-jaar');
    var onthoud = doc.getElementById('ck-onthoud'), neutraal = doc.getElementById('ck-neutraal');
    var status = doc.getElementById('ck-status'), wis = doc.getElementById('ck-wis'), vraag = doc.getElementById('ck-wisvraag');
    var items = [].slice.call(doc.querySelectorAll('[data-herinnering]'));
    var vinkjes = [].slice.call(doc.querySelectorAll('.ck-vink'));
    var nu = new Date();
    for (var j = nu.getFullYear() - 4; j <= nu.getFullYear() + 4; j++) {
      var opt = doc.createElement('option'); opt.value = String(j); opt.textContent = String(j); jaar.appendChild(opt);
    }
    form.hidden = false;

    function meld(tekst) { status.textContent = ''; setTimeout(function () { status.textContent = tekst; }, 50); }
    var vandaag = Ics.vandaag;
    function begin() {
      var m = parseInt(maand.value, 10), jr = parseInt(jaar.value, 10);
      return (m >= 1 && m <= 12 && jr >= 2000 && jr <= 2100) ? new Date(jr, m - 1, 1) : null;
    }
    function toon() {
      var s = begin(), v = vandaag();
      items.forEach(function (li) {
        var plek = li.querySelector('.ck-datum');
        var w = s && plan(datumVoor(li.getAttribute('data-herinnering'), s), li.getAttribute('data-herhaal'), v);
        plek.textContent = !w ? '' : w.laat ? 'Deze datum is al voorbij: doe dit zo snel mogelijk.' : 'Herinnering: ' + nlDatum(w.datum);
      });
    }
    function bewaar() {
      var st = opslag(); if (!st) return;
      try {
        if (onthoud.checked) {
          st.setItem(SLEUTEL, JSON.stringify({ maand: maand.value, jaar: jaar.value,
            klaar: vinkjes.filter(function (x) { return x.checked; }).map(function (x) { return x.value; }) }));
        } else st.removeItem(SLEUTEL);
      } catch (e) { /* opslag niet beschikbaar: niets doen */ }
    }
    function fout(veld) {
      [maand, jaar].forEach(function (x) { x.removeAttribute('aria-invalid'); });
      if (veld) { veld.setAttribute('aria-invalid', 'true'); veld.focus(); }
    }

    [maand, jaar].forEach(function (el) { el.addEventListener('change', function () { fout(null); toon(); bewaar(); }); });
    onthoud.addEventListener('change', bewaar);
    vinkjes.forEach(function (x) { x.addEventListener('change', bewaar); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });

    doc.getElementById('ck-ics').addEventListener('click', function () {
      var s = begin();
      if (!s) {
        fout(maand.value ? jaar : maand);
        meld(maand.value ? 'Kies het jaar waarin je 18 wordt.' : 'Kies de maand waarin je 18 wordt.');
        return;
      }
      var punten = items.filter(function (li) {
        var v = li.querySelector('.ck-vink'); return !(v && v.checked);
      }).map(function (li) {
        return { id: li.getAttribute('data-id'), titel: li.getAttribute('data-titel'),
          herinnering: li.getAttribute('data-herinnering'), herhaal: li.getAttribute('data-herhaal'), nr: li.getAttribute('data-nr') };
      });
      try {
        var ics = maakIcs(punten, { start: s, vandaag: vandaag(), neutraal: neutraal.checked, nu: new Date(), rnd: willekeurig });
        if (!ics.aantal) { meld('Er zijn geen herinneringen om te maken.'); return; }
        Ics.download(doc, ics.tekst, 'herinneringen.ics');
        meld(ics.aantal + ' herinneringen gemaakt. Open het bestand om ze in je agenda te zetten.');
      } catch (e) {
        meld('Het agendabestand maken lukte niet in deze browser.');
      }
    });

    wis.addEventListener('click', function () { vraag.hidden = false; doc.getElementById('ck-wisnee').focus(); });
    doc.getElementById('ck-wisnee').addEventListener('click', function () { vraag.hidden = true; wis.focus(); });
    doc.getElementById('ck-wisja').addEventListener('click', function () {
      try { var s2 = opslag(); if (s2) s2.removeItem(SLEUTEL); } catch (e) { /* niets */ }
      maand.value = ''; jaar.value = ''; onthoud.checked = false; neutraal.checked = true;
      vinkjes.forEach(function (x) { x.checked = false; });
      toon(); vraag.hidden = true; wis.focus();
      meld('De gegevens op deze pagina zijn gewist. Een gedownload agendabestand en afspraken in je agenda wis je zelf.');
    });

    /* Pas na het koppelen van de knoppen: opgeslagen gegevens terugzetten, alleen als ze kloppen. */
    var st = opslag(), oud = null;
    try { oud = st && JSON.parse(st.getItem(SLEUTEL) || 'null'); } catch (e) { oud = null; }
    if (oud && geldig(oud)) {
      maand.value = oud.maand || ''; jaar.value = oud.jaar || ''; onthoud.checked = true;
      vinkjes.forEach(function (x) { x.checked = oud.klaar.indexOf(x.value) >= 0; });
    } else if (oud !== null) {
      try { st.removeItem(SLEUTEL); } catch (e) { /* niets */ }
    }
    toon();
  }

  return { datumVoor: datumVoor, plan: plan, maakIcs: maakIcs, vouw: vouw, geldig: geldig, start: start, SLOT: SLOT, SLEUTEL: SLEUTEL };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Checklist;
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { Checklist.start(document); });
  else Checklist.start(document);
}
