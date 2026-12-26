/* Gedeelde hulp: tekst, datums, opslag, berichten tekenen, stemmen, telemetrie. Geen style-attributen in HTML (CSP): kleuren en maten gaan via verf(). */
(function (g) {
  'use strict';
  const L = g.E18_LESSON, D = L.zeker, K = g.ZW.kern, LOG = g.E18Log;
  const $ = id => document.getElementById(id);
  const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const nu = () => Date.now();
  const MD = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'], DG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  const p2 = n => ('0' + n).slice(-2), iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const vanIso = s => { const p = String(s).split('-'); return new Date(+p[0], p[1] - 1, +p[2]); };
  const datum = (s, jaar) => { const d = vanIso(s); return DG[d.getDay()] + ' ' + d.getDate() + ' ' + MD[d.getMonth()] + (jaar ? ' ' + d.getFullYear() : ''); };
  const plus = (s, n) => { const d = vanIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const vandaag = () => iso(new Date(nu()));
  function lees(soort, sleutel) { try { return JSON.parse(g[soort].getItem(sleutel) || 'null'); } catch (e) { return null; } }
  function schrijf(soort, sleutel, waarde) { try { if (waarde == null) g[soort].removeItem(sleutel); else g[soort].setItem(sleutel, JSON.stringify(waarde)); return true; } catch (e) { return false; } }
  const woorden = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
  const zaad = () => (LOG && LOG.newSession ? LOG.newSession() : String(Math.random()));

  // data-kl = kleur van de afzender, data-css = losse eigenschappen; via CSSOM, want de CSP staat geen style-attribuut toe
  function verf(el) { el.querySelectorAll('[data-kl]').forEach(x => x.style.setProperty('--kl', x.dataset.kl)); el.querySelectorAll('[data-css]').forEach(x => x.dataset.css.split(';').forEach(r => { const i = r.indexOf(':'); if (i > 0) x.style.setProperty(r.slice(0, i).trim(), r.slice(i + 1).trim()); })); return el; }
  const IC = {
    door: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18c0-6 4-9 13-9M12 4l6 5-6 5"/></svg>',
    ja: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>',
    nee: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    aan: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path class="vol" d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/></svg>',
    uit: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path class="vol" d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.500l5 5M22 9.500l-5 5"/></svg>',
    terug: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>',
    pauze: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>',
    site: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5H5v14h14v-4M13 4h7v7M20 4l-9 9"/></svg>'
  };
  const golf = (n, s) => { let x = ''; for (let i = 0; i < n; i++) x += `<i data-css="--h:${Math.round(18 + Math.abs(Math.sin(i * 1.7 + s) * 52 + Math.sin(i * .6 + s) * 28))}%"></i>`; return x; };
  // Een bericht in de chat. o: {door: doorgestuurd, spraak: seconden, fout: rode streep erdoor, goed: groen vinkje, k: extra klasse, kop: false}
  function bericht(van, app, o) {
    o = o || {}; const v = D.van[van] || [van, '#C9D2DC'];
    return `<div class="b ${o.k || ''}${o.fout ? ' weg' : ''}${o.goed ? ' juist' : ''}" data-kl="${v[1]}"${o.id ? ` id="${o.id}"` : ''}><p class="b-n"><b>${esc(v[0])}</b>${o.door ? `<span class="b-d">${IC.door}${o.door === true ? 'doorgestuurd' : esc(o.door)}</span>` : ''}</p>`
      + (o.spraak ? `<p class="b-s" aria-hidden="true"><span class="b-play"></span><span class="b-g">${golf(26, app.length)}</span><span>0:0${o.spraak}</span></p>` : '')
      + `<p class="b-t">${esc(app)}</p>${o.fout ? '<svg class="streep" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 40C70 18 150 46 296 14"/></svg><span class="sr"> (klopt niet)</span>' : ''}${o.goed ? `<span class="b-v">${IC.ja}<span class="sr">klopt</span></span>` : ''}</div>`;
  }
  const mijn = (t, k) => `<div class="b ik ${k || ''}"><p class="b-t">${esc(t)}</p></div>`;
  const pil = t => `<p class="pil">${esc(t)}</p>`;

  // Stemmen: L.stemmen = {id: bestand}. Zonder bestand blijft het stil. Geeft de duur terug via een belofte; het bord wacht er niet op.
  const spelers = {}; let speelt = null;
  function stem(id) { const f = (L.stemmen || {})[id]; stemUit(); if (!f || !g.ZW.geluid.aan()) return false; const a = spelers[id] || (spelers[id] = new Audio(f)); speelt = a; try { a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { return false; } return true; }
  function stemUit() { if (speelt) { try { speelt.pause(); } catch (e) { /* niets */ } speelt = null; } }
  // Kopie van wat er op het scherm staat naar het klembord, met een reserve voor oudere browsers.
  function kopieer(t, klaar) { const oud = () => { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.className = 'sr'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } a.remove(); klaar(ok); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => klaar(true), oud); else oud(); }
  const grootte = n => D.maten.find(x => n <= x[0])[1];
  const jaCode = c => LOG.validCode(c) && !LOG.noLogCode(c);
  const qr = (tekst, naam) => { const M = g.E18QR.qr(tekst); return M ? `<svg class="qr" viewBox="0 0 ${M.length + 8} ${M.length + 8}" role="img" aria-label="${esc(naam)}"><path class="qr-w" d="M0 0h${M.length + 8}v${M.length + 8}H0z"/><path d="${g.E18QR.qrPath(M)}"/></svg>` : ''; };
  const basis = () => location.href.split(/[?#]/)[0].replace(/index\.html$/, '');
  g.ZW.hulp = { L, D, K, LOG, $, esc, nu, MD, DG, iso, vanIso, datum, plus, vandaag, lees, schrijf, woorden, zaad, verf, IC, golf, bericht, mijn, pil, stem, stemUit, kopieer, grootte, jaCode, qr, basis, PRODUCT: 'escape18-' + L.slug, VERSIE: (g.E18_BUILD || {}).version || 'dev' };
})(window);
