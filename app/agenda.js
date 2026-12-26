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

/* 18 Hulp: 'Zet in mijn agenda' op een briefpagina (bron voor hulp/agenda.js; de build zet tools/hulp_ics.js ervoor).
   Je vult zelf de laatste dag van je eigen brief in. We bewaren die datum niet en sturen hem nergens heen.
   Het agendabestand heeft twee herinneringen: 3 dagen ervoor en op de dag zelf. */
var Agenda = (function () {
  'use strict';
  var VOORAF = 3;

  /* laatste: Date (laatste dag van de brief), vandaag: Date. Geeft [{datum, wanneer}] zonder dagen in het verleden. */
  function data(laatste, vandaag) {
    var l = Ics.dag(laatste), uit = [];
    var voor = new Date(l.getFullYear(), l.getMonth(), l.getDate() - VOORAF);
    if (voor >= vandaag) uit.push({ datum: voor, wanneer: 'voor' });
    if (l >= vandaag) uit.push({ datum: l, wanneer: 'dag' });
    return uit;
  }

  /* opties: {vandaag, neutraal, nu, rnd, titel} */
  function maakIcs(laatste, o) {
    var afspraken = data(laatste, o.vandaag).map(function (x) {
      var neutraal = x.wanneer === 'voor' ? 'Iets regelen (nog ' + VOORAF + ' dagen)' : 'Iets regelen (vandaag)';
      var open = x.wanneer === 'voor' ? '18 Hulp: nog ' + VOORAF + ' dagen voor je brief' : '18 Hulp: laatste dag voor je brief';
      return {
        datum: x.datum,
        titel: o.neutraal ? neutraal : open,
        tekst: (o.neutraal ? 'Kijk naar je brief. ' : 'Over: ' + o.titel + '. ') + Ics.SLOT
      };
    });
    return Ics.kalender(afspraken, o);
  }

  /* Datum uit het veld: 'JJJJ-MM-DD' (datumveld) of 'DD-MM-JJJJ' (gewoon tekstveld, ook met / of .). Geeft een Date of null. */
  function lees(waarde) {
    var w = String(waarde || '').trim(), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(w), j, mm, dd;
    if (m) { j = +m[1]; mm = +m[2]; dd = +m[3]; }
    else {
      m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/.exec(w);
      if (!m) return null;
      dd = +m[1]; mm = +m[2]; j = +m[3];
    }
    var d = new Date(2000, mm - 1, dd);
    d.setFullYear(j, mm - 1, dd);
    return d.getFullYear() === j && d.getMonth() === mm - 1 && d.getDate() === dd ? d : null;
  }

  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* Wat de pagina zegt na een klik: {fout: tekst} of {ok: true}. */
  function controleer(d, v) {
    if (!d) return { fout: 'Vul de laatste dag in die op je brief staat, bijvoorbeeld 31-01-2027.' };
    if (d < v) return { fout: 'Die dag is al voorbij. Lees verderop bij \u201eIs de termijn al voorbij?\u201d wat je nu kunt doen.' };
    if (d > new Date(v.getFullYear() + 2, v.getMonth(), v.getDate())) return { fout: 'Die dag is meer dan 2 jaar weg. Kijk nog eens naar het jaartal.' };
    return { ok: true };
  }

  function start(doc) {
    var vak = doc.getElementById('ag-vak');
    if (!vak || vak.getAttribute('data-klaar')) return;
    vak.setAttribute('data-klaar', '1');
    var veld = doc.getElementById('ag-datum'), neutraal = doc.getElementById('ag-neutraal');
    var knop = doc.getElementById('ag-ics'), status = doc.getElementById('ag-status');
    var v0 = Ics.vandaag();
    veld.min = iso(v0);
    veld.max = iso(new Date(v0.getFullYear() + 2, v0.getMonth(), v0.getDate()));
    if (veld.type !== 'date') veld.placeholder = 'dd-mm-jjjj';
    function meld(t) { status.textContent = ''; setTimeout(function () { status.textContent = t; }, 50); }
    function fout(aan) {
      if (aan) veld.setAttribute('aria-invalid', 'true'); else veld.removeAttribute('aria-invalid');
    }
    veld.addEventListener('input', function () { fout(false); status.textContent = ''; });
    knop.addEventListener('click', function () {
      var d = lees(veld.value), v = Ics.vandaag(), c = controleer(d, v);
      if (c.fout) { fout(true); meld(c.fout); veld.focus(); return; }
      fout(false);
      try {
        var ics = maakIcs(d, { vandaag: v, neutraal: neutraal.checked, nu: new Date(), rnd: Ics.willekeurig,
          titel: vak.getAttribute('data-titel') || '' });
        Ics.download(doc, ics.tekst, 'herinnering.ics');
        var dagen = data(d, v).map(function (x) { return Ics.nlDatum(x.datum); });
        var vandaagIs = Ics.dag(d).getTime() === v.getTime();
        meld((vandaagIs ? 'Dat is vandaag. Regel het nu of vraag gratis hulp. ' : '') +
          (dagen.length === 1 ? 'In het bestand staat 1 dag: ' + dagen[0] + '.' : 'In het bestand staan 2 dagen: ' + dagen.join(' en ') + '.') +
          ' Open het bestand om het in je agenda te zetten. Kijk of je agenda je een melding geeft.');
      } catch (e) {
        meld('Het agendabestand maken lukte niet in deze browser.');
      }
    });
    var open = doc.getElementById('ag-open'), paneel = doc.getElementById('ag-paneel');
    open.addEventListener('click', function () {
      var dicht = paneel.hidden;
      paneel.hidden = !dicht;
      open.setAttribute('aria-expanded', dicht ? 'true' : 'false');
      if (dicht) veld.focus();
    });
    vak.hidden = false;
  }

  return { data: data, maakIcs: maakIcs, lees: lees, controleer: controleer, start: start, VOORAF: VOORAF };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Agenda;
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { Agenda.start(document); });
  else Agenda.start(document);
}
