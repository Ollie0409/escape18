/* Opnieuw, Yara: het docentscherm (#docent). Klascode, delen ja of nee, link en QR-code, het bord, het plan, antwoorden (dicht), klasresultaten en feedback.
   Vragen, keuzes en events gelijk aan versie 1.3b (teacher_start, feedback, reuse). Teksten met u. */
(function () {
  'use strict';
  const Y = window.Y, { L, D, LOG, PRODUCT, esc } = Y, C = D.docent, TTL = 3 * 3600000;
  let T;
  const leeg = () => ({ code: '', share: null, sessie: '', start: 0, oud: '' });
  const bewaar = () => Y.lokaal.zet('docent', { at: Y.nu(), code: T.code, T });
  const lijst = a => a.map(x => `<li>${x}</li>`).join('');
  function tlog(type, data) { if ((T.share === false && type !== 'feedback') || !LOG.on()) return false; if (!T.sessie) T.sessie = LOG.newSession(); return LOG.send({ type, product: PRODUCT, version: Y.versie, cls: T.code || 'GEEN', session: T.sessie, data }); }
  /* op welke dagen dit apparaat de les startte (alleen na Ja; zelfde record als de andere lessen) */
  function hergebruik() {
    if (!(LOG.on() && T.share === true)) return; const d = new Date(Y.nu()), dag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, no = i => { const [y, m, x] = i.split('-').map(Number); return Date.UTC(y, m - 1, x) / 864e5; };
    let r; try { r = JSON.parse(localStorage.getItem('e18-docent') || 'null'); } catch (e) { r = null; } if (!r || r.v !== 1 || !r.les) r = { v: 1, les: {} }; const p = r.les[L.slug], n = p && p.n >= 1 ? p : null;
    if (n && n.d !== dag) { const v = no(dag) - no(n.d); tlog('reuse', { product: PRODUCT, times: Math.min(5, n.n + 1), since: v <= 7 ? 'week' : v <= 31 ? 'maand' : 'langer' }); }
    if (!n || n.d !== dag) r.les[L.slug] = { n: (n ? n.n : 0) + 1, d: dag }; try { localStorage.setItem('e18-docent', JSON.stringify(r)); } catch (e) { /* vol of dicht */ }
  }
  function maak() { // een nieuwe klas krijgt altijd de andere vragenset dan de vorige: dan kan niemand antwoorden doorgeven
    const vorige = T.oud ? Y.setVan(T.oud) : ''; T.code = Y.maakKlas(T.share === true ? LOG.newClassCode : LOG.newNoLogCode, vorige); T.oud = T.code; T.sessie = LOG.newSession(); T.start = Y.nu(); T.fb = ''; Y.lokaal.zet('bord', null);
    tlog('teacher_start', { variant: L.variant, rooms: L.rooms.length, lang: 'nl' }); hergebruik(); LOG.flush(); bewaar(); toon('#tcode');
  }
  function nieuweKlas() { res = ''; T = Object.assign(leeg(), { oud: T.oud }); /* delen kiest u per klas opnieuw */ Y.lokaal.zet('bord', null); bewaar(); toon('#tstart'); }
  const link = () => Y.adres() + '?klas=' + T.code;
  function antwoorden() {
    const q = f => L.check[f].map((Q, i) => `${i + 1}: ${Q.options.find(o => o[0] === Q.correct)[1]}`).join('; ');
    const s = Y.setVan(T.code), regels = Object.values(D.briefjes).map(b => b[1]).filter((x, i, a) => a.indexOf(x) === i);
    return `<details class="kaartd" id="tans"><summary>Antwoorden <b class="waarschuw">Niet tonen op het bord</b></summary><h3>Code van de wekker: 4379</h3><h3>De regels in de briefjes</h3><ul>${lijst(regels.map(esc))}</ul><h3>Klasjaar, vragenset ${s}</h3><ol>${lijst(D.klas[s].map(m => m.v.map(v => `${esc(v.q)} <b>${v.ok + 1}: ${esc(v.o[v.ok])}</b>`).join('<br>')))}</ol><h3>Klopt? Klop!</h3><ol>${lijst(D.klop.map(k => `${esc(k.t)} <b>${k.ok ? 'Klopt' : 'Klopt niet'}</b>`))}</ol><h3>Start- en eindcheck</h3><p>Vorm A. ${esc(q('A'))}.</p><p>Vorm B. ${esc(q('B'))}.</p></details>`;
  }
  /* de hele klas samen, nooit per tweetal; onder de 3 tweetallen geeft de server geen aantal */
  let res = '';
  function resultaten() {
    const uit = Y.$('#tresb'), ep = LOG.endpoint(); if (!uit || !ep) return; uit.textContent = 'Klasresultaten laden...'; const code = T.code, fout = () => { res = 'De klasresultaten zijn nu niet te laden. Probeer het later opnieuw.'; if (Y.$('#tresb')) Y.$('#tresb').textContent = res; };
    fetch(ep + (ep.includes('?') ? '&' : '?') + 'action=class&code=' + encodeURIComponent(code) + '&product=' + encodeURIComponent(PRODUCT), { method: 'GET', credentials: 'omit', cache: 'no-store', redirect: 'follow', referrerPolicy: 'no-referrer' }).then(r => r.ok ? r.json() : null).then(x => {
      if (!x || x.error || code !== T.code) return fout(); if (x.enough !== true) { res = 'Nog te weinig tweetallen voor een samenvatting. Er zijn er minstens 3 nodig.'; Y.$('#tresb').textContent = res; return; }
      const ck = k => x.check && x.check[k] && Number.isFinite(x.check[k].mean) ? `${String(x.check[k].mean).replace('.', ',')} van ${x.check[k].max}` : 'onbekend', eind = Number.isFinite(x.ended) ? x.ended : 'Minder dan 3';
      res = `${eind} van ${x.pairs} tweetallen klaar. Startcheck gemiddeld ${ck('start')}. Eindcheck gemiddeld ${ck('end')}.`; Y.$('#tresb').textContent = res; }).catch(fout);
  }
  function feedback() {
    if (T.fb === 'ja') return '<section class="kaartd" id="tfb" tabindex="-1"><h2>Hoe ging de les?</h2><p><b>Dank u wel!</b> Uw feedback wordt naar Escape 18 verstuurd.</p></section>';
    const radio = (n, v, t) => `<label class="opt"><input type="radio" name="${n}" value="${v}"><span>${t}</span></label>`, sel = (n, t, o) => `<label>${t}<select name="${n}">${o.map(([v, x]) => `<option value="${v}">${x}</option>`).join('')}</select></label>`;
    return `<section class="kaartd"><h2>Hoe ging de les?</h2><p>Vul dit in na de les. Het kost ongeveer een minuut. Alleen de eerste twee vragen zijn verplicht.</p><form data-form="fb" novalidate><fieldset><legend>Zou u deze les nog eens geven?</legend><div class="confrij">${radio('again', 'ja', 'Ja')}${radio('again', 'twijfel', 'Twijfel')}${radio('again', 'nee', 'Nee')}</div></fieldset>
      <fieldset><legend>Hoeveel van de les hebt u gebruikt?</legend><div class="confrij">${radio('used', 'heel', 'De hele les')}${radio('used', 'kort', 'Een korte versie')}${radio('used', 'deels', 'Een deel')}</div></fieldset>
      ${sel('second', 'Wat hebt u nodig om deze les een tweede keer te geven?', [['', 'Kies (mag leeg blijven)'], ['niets', 'Niets, ik kan het zo opnieuw doen'], ['tijd', 'Meer tijd in het rooster'], ['ict', 'Laptops of wifi die werken'], ['aanpassing', 'Een aanpassing aan mijn klas of vak'], ['akkoord', 'Akkoord van mijn sectie of leiding'], ['anders', 'Iets anders']])}
      <p class="noot">Noem geen namen van leerlingen of collega's.</p><label>Wat werkte goed?<textarea name="worked" maxlength="500"></textarea></label><label>Wat zou u de volgende keer anders willen?<textarea name="notworked" maxlength="500"></textarea></label>
      <div class="twee2"><label>Aantal leerlingen (mag leeg blijven)<input name="pupils" type="number" min="0" max="500"></label><label>Hoeveel minuten duurde de les? (mag leeg blijven)<input name="minutes" type="number" min="0" max="600"></label></div>
      ${T.share === false ? '<label class="opt"><input type="checkbox" name="fbok" value="1"><span>Ja, verstuur mijn feedback naar Escape 18.</span></label>' : ''}<p class="fout" id="fberr" role="alert" hidden></p><p class="noot">Uw feedback gaat naar Escape 18, los van uw keuze over de antwoorden van de klas. E-mailadressen en telefoonnummers worden weggehaald. De tekst in de tekstvakken wordt 90 dagen na ontvangst gewist.</p><button class="k hoofd" type="submit">Verstuur feedback</button></form></section>`;
  }
  function stuur(f) { const d = new FormData(f), e = Y.$('#fberr'), toonF = t => { e.textContent = t; e.hidden = false; }, num = k => { const s = String(d.get(k) || '').trim(); return /^\d{1,3}$/.test(s) ? parseInt(s, 10) : null; };
    if (!d.get('again') || !d.get('used')) return toonF('Vul de eerste twee vragen in: nog eens geven en hoeveel u hebt gebruikt.'); if (T.share === false && !d.get('fbok')) return toonF('U koos Nee bij delen. Zet het vinkje als uw feedback toch naar Escape 18 mag.');
    const p = num('pupils'), m = num('minutes'), s = d.get('second'); const ok = tlog('feedback', Object.assign({ again: d.get('again'), used: d.get('used'), worked: String(d.get('worked') || '').slice(0, 500), notworked: String(d.get('notworked') || '').slice(0, 500), quote: false }, p != null ? { pupils: p } : {}, m != null ? { minutes: m } : {}, s ? { second: s } : {})); LOG.flush(); if (ok) { T.fb = 'ja'; bewaar(); toon('#tfb'); } else toonF('In deze versie is versturen niet ingesteld. Er wordt niets verstuurd.'); }

  const isOud = () => !!T.code && Y.nu() - T.start > 50 * 60000, ouder = () => { const p = Y.$('#toud'); if (p) p.hidden = !isOud(); }; // ook op een scherm dat open blijft staan
  function toon(focus) {
    document.body.dataset.scherm = 'docent';
    const aan = LOG.on();
    const keuze = aan ? `<div id="tshare" role="group" aria-labelledby="shareq"><p id="shareq"><b>Antwoorden van deze klas zonder namen delen met Escape 18?</b></p><div class="confrij"><button type="button" class="k" data-act="t-share" data-v="ja" aria-pressed="${T.share === true}"${T.code ? ' disabled' : ''}>Ja</button><button type="button" class="k" data-act="t-share" data-v="nee" aria-pressed="${T.share === false}"${T.code ? ' disabled' : ''}>Nee</button></div><p class="noot">Kiest u Ja, dan krijgt u na de les een klasrapport met de resultaten van uw klas, zonder namen. Escape 18 ontvangt alleen de antwoorden die de tweetallen kiezen, hoe lang ze erover doen en hoeveel hints ze nemen. Nooit namen. Twijfelt u? Kies Nee. <a href="../privacy.html">Privacy</a></p>${T.share === false ? '<p class="noot">Nee: er wordt uit deze klas niets verstuurd. De klascode bestaat dan uit vijf cijfers.</p>' : ''}</div>` : '<p class="noot" id="tshare">In deze versie is delen niet ingesteld. Er wordt niets verstuurd. <a href="../privacy.html">Privacy</a></p>';
    document.getElementById('app').innerHTML = `<div class="docent"><header class="dkop"><div><p class="etiket">Voor de docent</p><h1 tabindex="-1">${esc(L.title)}: ${esc(D.txt.naam)}</h1><p>${esc(C.niveau)}</p></div><p class="waarschuw">${esc(C.nog)}</p></header>
      <section class="kaartd eerst" id="tstart" tabindex="-1">${T.code ? `<p class="fout" id="toud" role="status"${isOud() ? '' : ' hidden'}><b>Dit is de klascode van een eerdere les.</b> Komt er een andere klas? Kies dan eerst Nieuwe klas.</p><div class="dcode"><div><p>Klascode</p><p class="grootcode" id="tcode" tabindex="-1">${esc(T.code)}</p><p>Leerlingen openen <b id="tshort">${esc(Y.kortAdres())}</b> en typen de klascode, of ze openen deze link:</p><p id="tlink">${esc(link().replace(/^https?:\/\//, ''))}</p><p class="noot">Vragenset ${Y.setVan(T.code)}. Een volgende klas krijgt de andere set.</p></div>${/^http/.test(link()) ? Y.qr(link(), 'QR-code met de link naar deze les') : ''}</div>
        <div class="confrij"><a class="k hoofd" id="tbord" href="?klas=${encodeURIComponent(T.code)}#bord" target="_blank" rel="noopener">Open het bord</a><button type="button" class="k geel" id="tnieuw">Nieuwe klas</button></div>${keuze}`
        : `${keuze}<button type="button" class="k hoofd" data-act="t-start"${aan && T.share === null ? ' disabled' : ''}>Maak de klascode</button><p class="noot">Doe dit pas in de klas. Eerst rondkijken? <a href="?log=0">Open het leerlingscherm</a>. Dan wordt er niets verstuurd.</p>`}</section>
      <section class="kaartd"><h2>De les in 45 minuten</h2><p><a href="docent-a4.pdf">Alles op één A4 (pdf)</a>. Strookje: <a href="../pilotpakket/route-18-strookje.pdf">Mijn volgende stap</a>, één per leerling. <a href="../pilotpakket/route-18-stembriefje.pdf">Stembriefje</a>, ook één per leerling.</p><table><tbody>${C.plan.map(p => `<tr><th scope="row">${esc(p[0])}</th><td><b>${esc(p[1])}${/[!?]$/.test(p[1]) ? '' : '.'}</b> ${esc(p[2])}</td></tr>`).join('')}</tbody></table><p><b>Toetsen op het bord.</b> ${esc(C.toetsen)}</p></section>
      <section class="kaartd"><h2>Als het anders loopt</h2><ul>${lijst(C.anders.map(a => `<b>${esc(a[0])}.</b> ${esc(a[1])}`))}</ul><h2>Let op</h2><ul>${lijst(C.let.map(esc))}</ul><p><a href="../docenten/terugblik-route-18.pdf">De Terugblik (pdf)</a></p></section>${antwoorden()}
      ${T.code && T.share === true && aan ? `<section class="kaartd"><h2>Klasresultaten</h2><p id="tresb">${esc(res || 'Na de les: de hele klas samen, nooit per tweetal. Minder dan 3 tweetallen? Dan is er geen samenvatting.')}</p><button type="button" class="k" id="tres">Toon de klasresultaten</button></section>` : ''}${feedback()}
      <details class="kaartd"><summary>Bronnen</summary><ul>${lijst(Object.values(L.sources).map(s => `<a href="${esc(s.url)}" rel="noopener noreferrer" target="_blank">${esc(s.name)}</a> (gecontroleerd op ${esc(Y.dag(s.checked))})`))}</ul></details>
      <p class="noot">Educatief materiaal, geen financieel of juridisch advies. Gecontroleerd op ${esc(Y.dag(L.checked))}; regels en bedragen kunnen na ${esc(Y.dag(L.validUntil))} veranderen. ${esc(L.fictional)} Versie ${esc(L.lessonVersion)}. Lesmateriaal: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.nl" rel="license noopener">CC BY-NC-SA 4.0</a>.</p></div>`;
    Y.$$('[data-act="t-share"]').forEach(b => { b.onclick = () => { T.share = b.dataset.v === 'ja'; bewaar(); toon(`[data-act="t-share"][data-v="${b.dataset.v}"]`); }; }); const k = (q, f) => { const b = Y.$(q); if (b) b.onclick = f; };
    k('[data-act="t-start"]', maak); k('#tnieuw', nieuweKlas); k('#tres', resultaten); const f = Y.$('form[data-form="fb"]'); if (f) f.onsubmit = e => { e.preventDefault(); stuur(f); }; if (focus) { const e = Y.$(focus); if (e) e.focus({ preventScroll: focus === '#tstart' }); }
  }
  Y.docent = () => { const x = Y.lokaal.lees('docent'); T = x && x.T && Y.nu() - x.at < TTL ? Object.assign(leeg(), x.T) : Object.assign(leeg(), { oud: x && x.T ? x.T.oud : '' }); if (Y.lokaal.lees('nieuw')) { Y.lokaal.zet('nieuw', null); T = Object.assign(leeg(), { oud: T.oud }); bewaar(); } toon(); setInterval(ouder, 30000); document.addEventListener('visibilitychange', ouder); };
})();
