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
