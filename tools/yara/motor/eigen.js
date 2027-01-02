/* Opnieuw, Yara: "Jij hebt één oktober". Elke leerling kiest zelf de laatste dag, zoekt één echte dag op een echte site en zet die in de eigen agenda.
   Alles blijft in dit tabblad (sessionStorage): niets wordt verstuurd, ook geen klik. Datums en regels: v13.transfer en cycli.doe van versie 1.3b. */
(function () {
  'use strict';
  const Y = window.Y, { D, esc, vul } = Y, E = D.eigen;
  const vandaag = () => { const d = new Date(Y.nu()); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const vanIso = t => { const [y, m, d] = String(t).split('-').map(Number); return new Date(y, m - 1, d); };
  const lang = (d, jaar = 1) => `${Y.WD[d.getDay()]} ${d.getDate()} ${Y.MND[d.getMonth()]}${jaar ? ' ' + d.getFullYear() : ''}`;
  const dagVan = (r, y) => { const x = E.dagen.find(z => z[0] === E.sleutel[r]); return new Date(y, x[2][0] - 1, x[2][1]); };
  const studie = a => a.route === 'hbo' || a.route === 'uni';
  const vraag = a => !a.route ? 'route' : studie(a) && !a.fix ? 'fix' : !a.jaar ? 'jaar' : !a.dag ? 'dag' : '';
  const regel = a => a.route === 'mbo' ? 'mbo' : studie(a) ? (a.fix === 'nee' ? 'bach' : a.fix === 'ja' ? 'fix' : '') : '';
  function info(a) { // de eigen laatste dag: { r, d, voorbij, soort, volgend, alt }
    const y = +a.jaar, t = vandaag(), r = regel(a);
    if (r) { const d = dagVan(r, y); return { r, d, voorbij: d < t, soort: 'eigen', volgend: dagVan(r, y + 1), alt: r === 'fix' && dagVan('bach', y) >= t ? dagVan('bach', y) : null }; }
    if (studie(a)) { const d = dagVan('fix', y); if (d >= t) return { r: 'fix', d, soort: 'soft' }; return { r: 'bach', d: dagVan('bach', y), soort: 'softPast', voorbij: dagVan('bach', y) < t }; }
    const Yr = y + (a.route === 'gap' ? 1 : 0), alle = ['fix', 'mbo', 'bach'].map(k => ({ r: k, d: dagVan(k, Yr) })), f = alle.find(x => x.d >= t) || { r: 'fix', d: dagVan('fix', Yr + 1) };
    return { r: f.r, d: f.d, soort: a.route };
  }
  const stap = a => E.stappen[a.route];

  /* ---------- agendabestand: de eigen stap en de laatste dag, zonder naam, gemaakt op dit apparaat ---------- */
  const ie = s => String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const vouw = x => { const T = new TextEncoder(), uit = []; let c = '', max = 74; for (const k of x) { if (T.encode(c + k).length > max) { uit.push(c); c = k; max = 73; } else c += k; } uit.push(c); return uit.join('\r\n '); };
  function ics(a) {
    const f = info(a), s = stap(a), t = vandaag(), st = new Date(Y.nu()).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), id = Y.LOG.newSession().toLowerCase(), k = d => iso(d).replace(/-/g, ''), ev = [];
    const wek = (tr, x) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + ie(x), 'TRIGGER:' + tr, 'END:VALARM'];
    const voeg = (d, titel, tekst, plek, al) => { const n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), over = Math.round((d - t) / 864e5); ev.push(['BEGIN:VEVENT', `UID:${id}-${ev.length}@escape18`, 'DTSTAMP:' + st, 'DTSTART;VALUE=DATE:' + k(d), 'DTEND;VALUE=DATE:' + k(n), 'SUMMARY:' + ie(titel)].concat(plek ? ['LOCATION:' + ie(plek)] : [], ['DESCRIPTION:' + ie(tekst), 'TRANSP:TRANSPARENT'], ...al.filter(x => over > x[1]).map(x => wek(x[0], titel)), ['END:VEVENT'])); };
    voeg(vanIso(a.wanneer), a.later ? s.zoek : s.ga, s.url.replace('https://www.', ''), a.plek, [['-PT8H', 1], ['PT8H', -1]]);
    if (f.d >= t) voeg(f.d, (f.soort === 'eigen' ? E.agendaT : E.agendaOpen)[f.r], E.waarom[f.r] + ' ' + E.bekijk, '', [['-P13DT8H', 14], ['-P1DT8H', 2]]);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Escape 18//Route 18//NL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...ev.flat(), 'END:VCALENDAR'].map(vouw).join('\r\n') + '\r\n';
  }
  function bestand(a) { const u = URL.createObjectURL(new Blob([ics(a)], { type: 'text/calendar;charset=utf-8' })), x = document.createElement('a'); x.href = u; x.download = 'mijn-oktober.ics'; x.hidden = true; document.body.append(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); }
  Y.eigenTest = { info, ics, vraag };

  Y.eigen = o => {
    const leeg = () => ({ n: 0, a: [{}, {}] }), st = Y.tab.lees('eigen') || leeg(), sleutel = o.solo ? null : 'eigen'; // op de eigen telefoon wordt ook in het tabblad niets bewaard
    const d = o.solo ? leeg() : st, zet = () => { if (sleutel) Y.tab.zet(sleutel, d); };
    function toon(focus) {
      const a = d.a[d.n], q = vraag(a), klaar = a.wanneer && !q;
      const opties = (k, l) => `<div class="opties${l.length > 3 ? ' veel' : ''}">${l.map(([v, t]) => `<button type="button" class="k${k === 'dag' ? ' datum' : ''}" data-zet="${k}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`;
      let h = '';
      if (q) { const t = q === 'dag' ? (regel(a) ? E.qDatum : E.qDatumNog) : E[q].q, l = q === 'jaar' ? E.jaar.o.map(x => [x, x]) : q === 'dag' ? E.dagen.map(x => [x[0], x[1]]) : E[q].o; h = `<h3 id="eq" tabindex="-1">${esc(t)}</h3>${q === 'fix' ? `<p>${esc(E.fix.sub)}</p>` : ''}${opties(q, l)}`; }
      else {
        const f = info(a), goed = a.dag === (regel(a) ? E.sleutel[regel(a)] : 'jan'), s = stap(a), we = [0, 6].includes(f.d.getDay()), P = E.past;
        const mijn = f.soort === 'eigen' && f.voorbij ? `<p><b>${esc(vul(P.h, { d: lang(f.d) }))}</b> ${esc(vul(P[f.r], { n: lang(f.volgend) }))}${f.alt ? ' ' + esc(vul(P.alt, { m: lang(f.alt) })) : ''}</p>` : `<p class="mijndag">${esc(f.soort === 'eigen' ? E.jouw : E.zacht[f.soort])} <b id="mijndag">${esc(lang(f.d))}</b></p>${we && !f.voorbij ? `<p>${esc(E.weekend)}</p>` : ''}`;
        const uitleg = `<div class="uitleg ${goed ? 'goed' : 'mis'}" id="euit" tabindex="-1"><p><b>${esc(goed ? E.goed : E.fout)}</b> ${esc(E.waarom[regel(a) || 'fix'])}</p>${mijn}</div>`;
        if (!klaar) { const picks = [0, ((6 - vandaag().getDay() + 7) % 7) || 7, 7].filter((x, i, l) => l.indexOf(x) === i).map(n => { const x = vandaag(); x.setDate(x.getDate() + n); return x; });
          h = `${uitleg}<h3>${esc(E.stap)}</h3><p>${esc(s.do)}</p><p><a class="k blauw knopl" id="esite" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}<span class="sr"> (opent in een nieuw tabblad)</span></a></p><p class="noot">${esc(a.route === 'mbo' ? E.bekijk : E.vooraf)}</p>
          ${a.later ? `<h3>${esc(E.laterQ)}</h3><div class="opties">${picks.map((x, i) => `<button type="button" class="k datum" data-later="${iso(x)}">${esc(i ? lang(x, 0) : 'vandaag')}</button>`).join('')}</div>` : ''}
          <form id="edag" novalidate><label for="edatum">${esc(a.later ? 'Of kies zelf een dag' : E.gevonden)}</label> <input type="date" id="edatum" min="${iso(vandaag())}" max="2030-12-31" value="${esc(a.wis || '')}">${a.later ? '' : `<label for="eplek">${esc(E.plek)}</label> <input type="text" id="eplek" maxlength="60" autocomplete="off" spellcheck="false">`}${a.err ? `<p class="fout" role="alert" id="eerr">${esc(a.err === 'oud' ? E.voorbij : E.kies)}</p>` : ''}<button type="submit" class="k hoofd">${esc(E.opKaart)}</button></form>${a.later ? '' : `<button type="button" class="link" id="elater">${esc(E.later)}</button>`}`; }
        else { const w = vanIso(a.wanneer), laat = f.soort === 'eigen' && !f.voorbij && w > f.d;
          h = `<div class="mijnkaart" id="ekaart" tabindex="-1"><p class="kaartkop">${esc(E.kaart)}</p><div class="kblad"><span>${esc(Y.WD[w.getDay()])}</span><b>${w.getDate()}</b><span>${esc(Y.MND[w.getMonth()])}</span></div><div><p><b>${esc(a.later ? s.zoek : s.ga)}</b></p>${a.plek ? `<p>${esc(a.plek)}</p>` : ''}<p>${esc((f.soort === 'eigen' ? E.agendaT : E.agendaOpen)[f.r])}: ${esc(lang(f.d))}</p></div></div>${laat ? `<p class="fout">${esc(E.telaat)}</p>` : ''}
          <button type="button" class="k ${a.agenda ? '' : 'hoofd'}" id="eics">${esc(E.agenda)}</button><p class="noot" role="status">${a.agenda ? esc(E.agendaKlaar) : esc(E.strook)}</p>${o.solo ? '' : `<p><b>${esc(E.maatje)}</b></p><button type="button" class="k mint" id="ewissel">${esc(d.a.every(x => x.wanneer) ? E.klaar : E.wissel)}</button>`} `; }
        h += `<button type="button" class="link" id="eopnieuw">${esc(E.opnieuw)}</button>`;
      }
      Y.blad(`${o.kop('')}<section class="papier smal eigen" aria-labelledby="eh"><h2 id="eh">${esc(E.h)}</h2>${o.solo ? `<p>${esc(E.lead)}</p>` : `<div class="wissels" role="group" aria-label="Wie">${E.wie.map((w, i) => `<button type="button" class="tabje" data-wie="${i}" aria-pressed="${d.n === i}">${esc(w)}${d.a[i].wanneer ? ' ✓' : ''}</button>`).join('')}</div>${!a.route && !d.n ? `<p>${esc(E.lead)}</p>` : ''}`}${h}</section>${o.solo ? '' : `<div class="midden"><button type="button" class="link" id="eklaar">Naar het laatste scherm</button></div>`}`);
      zet(); knoppen(a); if (focus) { const e = Y.$(focus); if (e) e.focus(); }
    }
    function knoppen(a) {
      const klik = (q, f) => { const b = Y.$(q); if (b) b.onclick = f; };
      Y.$$('[data-zet]').forEach(b => { b.onclick = () => { const k = b.dataset.zet; a[k] = b.dataset.v; if (k === 'dag') o.snd(a.dag === (regel(a) ? E.sleutel[regel(a)] : 'jan') ? 'raak' : 'mis'); else o.snd('tik'); toon(k === 'dag' ? '#euit' : '#eq'); }; });
      Y.$$('[data-wie]').forEach(b => { b.onclick = () => { d.n = +b.dataset.wie; toon(); }; });
      const zetDag = (v, plek) => { if (!v) { a.err = 'leeg'; return toon('#edatum'); } if (vanIso(v) < vandaag()) { a.err = 'oud'; a.wis = v; return toon('#edatum'); } a.err = ''; a.wanneer = v; a.plek = plek || ''; o.snd('goed'); toon('#ekaart'); };
      Y.$$('[data-later]').forEach(b => { b.onclick = () => zetDag(b.dataset.later); });
      const f = Y.$('#edag'); if (f) f.onsubmit = e => { e.preventDefault(); const p = Y.$('#eplek'); zetDag(Y.$('#edatum').value, p ? p.value.trim() : ''); };
      klik('#elater', () => { a.later = 1; a.err = ''; toon('#edatum'); }); klik('#eopnieuw', () => { d.a[d.n] = {}; toon('#eq'); });
      klik('#eics', () => { bestand(a); a.agenda = 1; o.snd('raak'); toon('#eics'); }); klik('#ewissel', () => { if (d.a.every(x => x.wanneer)) return o.klaar(); d.n = 1 - d.n; o.snd('blad'); toon('#eh'); }); klik('#eklaar', () => o.klaar());
    }
    toon();
  };
})();
