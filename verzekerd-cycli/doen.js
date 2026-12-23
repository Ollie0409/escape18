// Doe het nu: een echte stap in 8 minuten. Drie keuzes: DigiD, een plan met dag en plek (agendabestand en QR, op het apparaat zelf gemaakt), of een
// proefberekening met voorbeeldgetallen op de officiele site. Er is geen tekstveld: niemand typt hier iets van zichzelf. Niets wordt verstuurd of bewaard.
// Gebruikt in de les (les.js) en op doen.html, voor de telefoon van de tweede leerling. Een plan gaat alleen als keuzenummers achter de # mee in de QR.
'use strict';
window.VCDoen = (() => {
  const { esc, qr } = window.VC, D = window.E18_VC.doen, pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, dag = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  const zaterdag = () => dag(((6 - new Date().getDay() + 7) % 7) || 7);
  const DG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'], MN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const lees = d => { const x = new Date(d + 'T12:00:00'); return `${DG[x.getDay()]} ${x.getDate()} ${MN[x.getMonth()]}`; };
  const goedeDag = d => /^\d{4}-\d\d-\d\d$/.test(d || '') && !isNaN(new Date(d + 'T12:00:00')), goedeTijd = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '');
  let P = { v: 'kies', a: '', d: '', t: '', w: '', af: false, proef: '', aan: false }, el = null, klaarKnop = '';
  const af = () => P.a && goedeDag(P.d) && goedeTijd(P.t) && P.w !== '';
  const actie = () => D.acties.find(x => x[0] === P.a);
  const zin = () => `Op ${lees(P.d)} om ${P.t} ga ik ${D.plekken[P.w]} ${actie()[1]}.`;
  const link = () => { const u = new URL('doen.html', location.href); u.search = ''; u.hash = `p=${P.a}&d=${P.d}&t=${P.t}&w=${P.w}`; return u.href; };
  function uitHash() { const h = new URLSearchParams(location.hash.slice(1)), a = h.get('p'), w = h.get('w'); if (!D.acties.some(x => x[0] === a) || !goedeDag(h.get('d')) || !goedeTijd(h.get('t')) || !D.plekken[w]) return false; Object.assign(P, { v: 'plan', a, d: h.get('d'), t: h.get('t'), w, af: true }); return true; }
  function ics() {
    const s = x => x.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), vouw = r => { const o = []; let cur = '', n = 0; for (const ch of r) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { o.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } o.push(cur); return o.join('\r\n'); };
    const a = actie(), st = new Date(`${P.d}T${P.t}:00`), en = new Date(st.getTime() + 30 * 60000), f = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Escape 18//Verzekerd na je 18e//NL', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:e18-${P.a}-${P.d.replace(/-/g, '')}-${P.t.replace(':', '')}@escape18`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART:${f(st)}`, `DTEND:${f(en)}`,
      `SUMMARY:${s(a[1][0].toUpperCase() + a[1].slice(1))}`, `LOCATION:${s(D.plekken[P.w])}`, `DESCRIPTION:${s(a[2] + (a[3] ? '\n' + a[3] : ''))}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${s('Over een uur: ' + a[1])}`, 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(vouw).join('\r\n') + '\r\n';
  }
  function bewaar() { const u = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = `escape18-plan-${P.d}.ics`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
  const terug = '<button type="button" class="btn ghost small" data-doen="kies">◀ Andere keuze</button>';
  const ext = (u, x) => `<a class="btn esc-go" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(x)} <span aria-hidden="true">↗</span></a>`;
  const chips = (naam, lijst, nu) => `<div class="chips" role="group" aria-label="${esc(naam)}">${lijst.map(([v, x]) => `<button type="button" class="chip" data-doen="${naam}" data-v="${esc(v)}" aria-pressed="${String(v) === String(nu)}">${esc(x)}</button>`).join('')}</div>`;
  function kies() {
    return `<p class="eyebrow">Doe het nu · 8 minuten</p><h1 tabindex="-1" id="kop">Zet vandaag één echte stap</h1><p class="lead">Ieder kiest zelf. De een werkt op deze laptop, de ander op een telefoon met de QR-code van het bord. Geen telefoon? Wissel na 4 minuten.</p>
      <div class="doen3"><button type="button" class="dkaart" data-doen="digid"><span class="dn">1</span><b>Vraag DigiD aan</b><small>Voor wie nog geen DigiD heeft. Je hebt je burgerservicenummer nodig.</small><i>ongeveer 5 minuten, op je telefoon</i></button>
      <button type="button" class="dkaart" data-doen="plan"><span class="dn">2</span><b>Maak een plan met een dag</b><small>Kies wat, wanneer en waar. Zet het in je agenda.</small><i>ongeveer 2 minuten</i></button>
      <button type="button" class="dkaart" data-doen="proef"><span class="dn">3</span><b>Reken met Bram</b><small>Maak een proefberekening op de site van Dienst Toeslagen, met verzonnen getallen.</small><i>ongeveer 4 minuten, op de laptop</i></button></div>
      <p class="note">Nog geen 18? DigiD en een plan kunnen nu al. Kies voor zorgtoeslag een dag rond je verjaardag.</p>${klaarKnop}`;
  }
  function digid() {
    const G = D.digid; if (P.aan) return `${terug}<h1 tabindex="-1" id="kop">Goed bezig. Nog één ding.</h1><p class="lead">Binnen 5 werkdagen komt er een brief met een activeringscode. Pas daarna werkt je DigiD. Kies nu een dag om dat te doen.</p><div class="row"><button type="button" class="btn esc-go big" data-doen="activeer">Kies een dag</button></div>`;
    return `${terug}<h1 tabindex="-1" id="kop">Vraag DigiD aan</h1><div class="doen2"><div class="card"><h2 class="h3">Dit heb je nodig</h2><ul>${G.need.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="let"><b>Alleen op digid.nl.</b> Typ niets van jezelf op deze pagina, en niet op de laptop van een ander.</p></div>
      <div class="card"><h2 class="h3">Zo gaat het</h2><ol>${G.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div></div><div class="row">${ext(G.url, 'Naar digid.nl')}<button type="button" class="btn ghost big" data-doen="aangevraagd">Aangevraagd</button><button type="button" class="btn ghost" data-doen="plandigid">Nummer niet bij je? Kies een dag</button></div>`;
  }
  function plan() {
    if (P.af && af()) return `${terug}<h1 tabindex="-1" id="kop">Jouw plan</h1><p class="planzin" id="planzin">${esc(zin())}</p><div class="doen2"><div class="card"><h2 class="h3">Zet het in je agenda</h2><p>Je krijgt een agendabestand, met een seintje een uur van tevoren. Het wordt op dit apparaat gemaakt.</p><button type="button" class="btn esc-go" data-doen="ics" id="ics">Bewaar in mijn agenda</button>
        <p class="note">${esc(actie()[2])}</p><button type="button" class="btn ghost small" data-doen="wijzig">Verander mijn plan</button></div>
      <div class="card qrk"><h2 class="h3">Of naar je telefoon</h2>${qr(link(), 'QR-code met je plan')}<p>Scan met je camera. Open de pagina en tik op Bewaar in mijn agenda.</p></div></div><p class="let"><b>Zeg je plan nu hardop tegen je tweetal.</b> Alleen de stap en de dag. Meer hoeft niet.</p>${klaarKnop}`;
    const wis = [[iso(dag(1)), 'morgen'], [iso(zaterdag()), 'zaterdag'], [iso(dag(7)), 'over een week']], tijden = [['16:00', '16:00'], ['19:30', '19:30'], ['11:00', '11:00']];
    return `${terug}<h1 tabindex="-1" id="kop">Maak een plan met een dag</h1><div class="planf"><section><h2 class="h3">Ik ga</h2>${chips('a', D.acties.map(x => [x[0], x[1]]), P.a)}</section>
      <section><h2 class="h3">Dag</h2>${chips('d', wis, P.d)}<label class="kl">of kies een datum <input type="date" id="pd" min="${iso(new Date())}" value="${esc(P.d)}"></label></section>
      <section><h2 class="h3">Tijd</h2>${chips('t', tijden, P.t)}<label class="kl">of kies een tijd <input type="time" id="pt" value="${esc(P.t)}"></label></section>
      <section><h2 class="h3">Plek</h2>${chips('w', D.plekken.map((x, i) => [i, x]), P.w)}</section></div>
      <div class="row"><button type="button" class="btn esc-go big" data-doen="planaf" id="planaf"${af() ? '' : ' disabled'}>Maak mijn plan</button><p class="note">${af() ? esc(zin()) : 'Kies in elke rij iets. Je dag en tijd blijven op dit apparaat.'}</p></div>`;
  }
  function proef() {
    const R = D.proef, ok = P.proef === R.right;
    return `${terug}<h1 tabindex="-1" id="kop">Reken met Bram</h1><p class="lead">Vul op de site alleen deze verzonnen getallen in. Niets van jezelf.</p><div class="doen2"><div class="card"><h2 class="h3">Bram</h2><dl class="vb">${R.vb.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>
      <div class="card"><h2 class="h3">Zo gaat het</h2><ol><li>Open de proefberekening van Dienst Toeslagen.</li><li>De een leest Brams getallen voor, de ander vult in. De volgorde kan anders zijn.</li><li>Zoek het bedrag per maand. Kom terug naar deze pagina.</li></ol>${ext(R.url, 'Open de proefberekening')}</div></div>
      <div class="card"><h2 class="h3">Hoeveel zorgtoeslag krijgt Bram per maand?</h2>${chips('proef', R.opts, P.proef)}<div role="status">${P.proef ? `<p class="fb ${ok ? 'ok' : 'no'}"><b>${ok ? '✓' : '✗'}</b> ${esc(ok ? R.why : R.no)}</p>` : ''}</div>${ok ? '<p class="let"><b>Nu jij.</b> Doe dit thuis met je eigen getallen. Kies een dag.</p><button type="button" class="btn esc-go" data-doen="plantoeslag">Maak mijn plan</button>' : ''}</div>`;
  }
  function teken(focus) { el.innerHTML = `<section class="doen">${({ kies, digid, plan, proef })[P.v]()}</section>`; if (focus) { const k = document.getElementById('kop'); if (k) k.focus({ preventScroll: true }); window.scrollTo(0, 0); } }
  function klik(ev) {
    const b = ev.target.closest && ev.target.closest('[data-doen]'); if (!b || !el || !el.contains(b)) return; const a = b.dataset.doen, v = b.dataset.v, naar = x => { Object.assign(P, x); teken(true); };
    if (a === 'kies') return naar({ v: 'kies', af: false }); if (a === 'digid') return naar({ v: 'digid', aan: false }); if (a === 'proef' && v == null) return naar({ v: 'proef', proef: '' });
    if (a === 'plan') return naar({ v: 'plan', af: false }); if (a === 'aangevraagd') return naar({ aan: true }); if (a === 'activeer') return naar({ v: 'plan', a: 'digid', d: iso(dag(7)), af: false });
    if (a === 'plandigid') return naar({ v: 'plan', a: 'digid', af: false }); if (a === 'plantoeslag') return naar({ v: 'plan', a: 'toeslag', af: false }); if (a === 'planaf' && af()) return naar({ af: true }); if (a === 'wijzig') return naar({ af: false }); if (a === 'ics') return bewaar();
    if (['a', 'd', 't', 'w', 'proef'].includes(a)) { P[a] = v; teken(); const n = el.querySelector(`[data-doen="${a}"][data-v="${CSS.escape(v)}"]`); if (n) n.focus({ preventScroll: true }); }
  }
  function wijzig(ev) { if (!el) return; const x = ev.target; if (x.id === 'pd') P.d = goedeDag(x.value) && x.value >= iso(new Date()) ? x.value : ''; else if (x.id === 'pt') P.t = goedeTijd(x.value) ? x.value : ''; else return; teken(); }
  document.addEventListener('click', klik); document.addEventListener('change', wijzig);
  return { start(node, opt = {}) { el = node; klaarKnop = opt.klaar || ''; if (opt.hash) uitHash(); teken(!!opt.focus); }, stop() { el = null; }, ics, plan: () => Object.assign({}, P) };
})();
