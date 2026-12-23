// De planner van "Doe het nu" (laptop en plan.html op de telefoon): kies wat, dag, tijd en plek, en maak op dit apparaat een agendabestand (.ics)
// met twee herinneringen. Alleen keuzelijsten: er wordt niets getypt, niets bewaard en niets verstuurd.
'use strict';
window.KVPLAN = (() => {
  const esc = window.KG.esc, WAT = [
    ['digid', 'DigiD aanvragen', 'Typ zelf digid.nl. Leg je paspoort of ID-kaart klaar: daarop staat je BSN. De code komt per brief, binnen 5 werkdagen.'],
    ['premie', 'Thuis vragen: wie betaalt mijn premie?', 'Vraag: wie betaalt mijn premie vanaf de maand na mijn 18e verjaardag? Zoek samen de laatste brief van je zorgverzekeraar.'],
    ['toeslag', 'Zorgtoeslag aanvragen', 'Typ zelf toeslagen.nl en log in op Mijn toeslagen met DigiD. Aanvragen is gratis. Je hebt eerst een zorgverzekering nodig.'],
    ['code', 'DigiD activeren met de brief', 'Vul de code uit de brief in, binnen 21 dagen nadat je DigiD aanvroeg.']],
  PLEK = ['thuis, aan tafel', 'op school', 'in de bibliotheek', 'bij iemand die het kent'],
  ALS = ['Als ik mijn BSN niet weet, dan pak ik mijn paspoort of ID-kaart.', 'Als ik vastloop, dan vraag ik iemand die het al heeft.', 'Als ik geen zin heb, dan doe ik alleen stap 1.'];
  const DG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'], MN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'], p2 = n => String(n).padStart(2, '0');
  const dag = (d, i) => (i === 0 ? 'vandaag, ' : i === 1 ? 'morgen, ' : '') + `${DG[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]}`;
  const K = { wat: 'digid', dag: 1, tijd: '16:00', plek: 0, als: 0 };
  const datum = i => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + Number(i)); return d; };
  const sel = (id, lab, os) => `<label class="pl"><span>${lab}</span><select data-plan="${id}">${os.map(([v, t]) => `<option value="${esc(v)}"${String(K[id]) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  function html(o) {
    const tijden = []; for (let u = 8; u <= 21; u++) tijden.push([p2(u) + ':00', u + '.00 uur'], [p2(u) + ':30', u + '.30 uur']);
    return `<div class="plan">${sel('wat', 'Ik ga', WAT.map(w => [w[0], w[1]]))}<div class="pl2">${sel('dag', 'op', Array.from({ length: 21 }, (_, i) => [i, dag(datum(i), i)]))}${sel('tijd', 'om', tijden)}</div><div class="pl2 g">${sel('plek', 'waar', PLEK.map((x, i) => [i, x]))}${sel('als', 'als het tegenzit', ALS.map((x, i) => [i, x]))}</div>
      <div class="rij"><button type="button" class="btn geel" data-plan-ics="1">Zet in mijn agenda</button>${o && o.klein ? '<span class="qr"><img src="qr-plan.svg" alt="QR-code naar de planner op je eigen telefoon" width="84" height="84"><small>Op je telefoon plannen? Scan deze code van je docent.</small></span>' : ''}</div><p class="planmsg" role="status"></p></div>`;
  }
  const vouw = s => { const r = []; let b = s; while (new TextEncoder().encode(b).length > 73) { let n = 73; while (new TextEncoder().encode(b.slice(0, n)).length > 73) n--; r.push(b.slice(0, n)); b = ' ' + b.slice(n); } r.push(b); return r.join('\r\n'); };
  const tx = s => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  function ics(k, nu) {
    const w = WAT.find(x => x[0] === k.wat), d = datum(k.dag), t = k.tijd.split(':'), D = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${t[0]}${t[1]}00`, z = (nu || new Date()).toISOString().replace(/[-:]|\.\d+/g, ''), u = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(16).padStart(2, '0')).join('');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Escape 18//Klaar voor 18//NL', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:${u}@escape18`, `DTSTAMP:${z}`, `DTSTART:${D}`, 'DURATION:PT20M', `SUMMARY:${tx(w[1])}`, `LOCATION:${tx(PLEK[k.plek])}`, `DESCRIPTION:${tx(w[2] + '\n' + ALS[k.als])}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${tx('Morgen: ' + w[1])}`, 'TRIGGER:-P1D', 'END:VALARM', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${tx('Nu: ' + w[1])}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(vouw).join('\r\n');
  }
  function wire(root) {
    root.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.plan) K[t.dataset.plan] = t.value; });
    root.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-plan-ics]'); if (!b) return; const a = document.createElement('a'), url = URL.createObjectURL(new Blob([ics(K)], { type: 'text/calendar;charset=utf-8' })); a.href = url; a.download = 'mijn-plan-klaar-voor-18.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 20000);
      const w = WAT.find(x => x[0] === K.wat), m = b.closest('.plan').querySelector('.planmsg'); m.textContent = `Open het bestand en tik op Bewaar. Je plan: ${w[1].replace(/\?$/, '')}, ${dag(datum(K.dag), Number(K.dag))}, ${K.tijd.replace(':', '.')} uur.`; });
  }
  return { html, wire, ics, K };
})();
