/* Opnieuw, Yara: de kern. Opslag, klascode, versturen, hulpjes. Alles hangt aan window.Y; beeld, geluid en regels staan in hun eigen bestand.
   Wat verstuurd wordt, is gelijk aan versie 1.3b (motor 1.3b: plog, tlog): alleen na Ja van de docent, alleen onder een Ja-klascode, nooit met &log=0.
   Zeker of gok, het klasjaar, de titel en de eigen dag blijven op dit apparaat: daar is geen veld voor en er komt er geen bij. */
(function () {
  'use strict';
  const L = window.E18_LESSON, D = L.yara, B = window.E18_BUILD || { version: 'dev' }, LOG = window.E18Log, PRODUCT = 'escape18-' + L.slug;
  const Y = window.Y = { L, D, T: D.txt, LOG, PRODUCT, versie: B.version };
  const params = new URLSearchParams(location.search);
  Y.R = window.YRegels.Regels(D); Y.setVan = window.YRegels.setVan;
  Y.nu = () => Date.now();
  Y.kalm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  Y.smal = () => innerWidth <= 700;
  Y.wacht = ms => new Promise(r => setTimeout(r, Y.kalm ? Math.min(ms, 60) : ms));
  Y.$ = q => document.querySelector(q); Y.$$ = q => [...document.querySelectorAll(q)];
  // een datum breekt nooit af; een bedrag ook niet
  Y.vast = t => String(t == null ? '' : t).replace(/(\d+) (januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)/g, '$1\u00a0$2').replace(/€ (\d)/g, '€\u00a0$1');
  Y.esc = t => Y.vast(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  Y.vul = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => o[k] == null ? m : o[k]);
  Y.van = (a, n) => a[Math.min(a.length, Math.max(1, n)) - 1];
  Y.mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  Y.MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  Y.WD = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  Y.dag = iso => { const [y, m, d] = String(iso).split('-').map(Number); return `${d} ${Y.MND[m - 1]} ${y}`; };

  /* ---------- opslag: eigen sleutels, zodat deze les nooit de stand van een andere Route 18 oppakt ---------- */
  const lees = (st, k) => { try { return JSON.parse(st().getItem(k) || 'null'); } catch (e) { return null; } };
  const schrijf = (st, k, v) => { try { if (v == null) st().removeItem(k); else st().setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  Y.lokaal = { lees: k => lees(() => localStorage, 'e18-yara-' + k), zet: (k, v) => schrijf(() => localStorage, 'e18-yara-' + k, v) };
  Y.tab = { lees: k => lees(() => sessionStorage, 'e18-yara-' + k), zet: (k, v) => schrijf(() => sessionStorage, 'e18-yara-' + k, v) };

  /* ---------- klascode (gelijk aan 1.3b: een code van het docentscherm controleert zichzelf) ---------- */
  const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ65243897', som = k => [...String(k || '')].reduce((s, c, i) => s + (i + 1) * ALPH.indexOf(c), 0);
  Y.klasOk = k => ((som(k) % 31) + 31) % 31 === 5;
  Y.maakKlas = (f, niet) => { let k = f(); for (let i = 0; i < 20000 && !(Y.klasOk(k) && (!niet || Y.setVan(k) !== niet)); i++) k = f(); return k; };
  Y.klasNorm = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  Y.urlKlas = (() => { const k = Y.klasNorm(params.get('klas')); return LOG.validCode(k) ? k : ''; })();
  Y.params = params;
  const jaCode = c => LOG.validCode(c) && !LOG.noLogCode(c);
  Y.docentRoute = () => location.hash === '#docent' || location.hash === '#bord';

  /* ---------- versturen ---------- */
  let mag = params.get('log') !== '0' && params.get('speeltest') !== '1';
  Y.logt = klas => LOG.on() && mag && jaCode(klas);
  Y.plog = (run, type, data) => { if (!run || !Y.logt(run.klas)) return false; return LOG.send({ type, product: PRODUCT, version: B.version, cls: run.klas, session: run.sessie, data }); };

  /* ---------- geluid, stem ---------- */
  Y.snd = (n, a) => window.Geluid.speel(n, a);
  let stemEl = null;
  Y.stem = (id, luid) => { Y.stil(); if (window.Geluid.uit || !D.stem.klaar.includes(id)) return false; try { stemEl = new Audio(D.stem.map + id + '.mp3'); stemEl.volume = luid ? 1 : .8; const p = stemEl.play(); if (p) p.catch(() => {}); return true; } catch (e) { return false; } };
  Y.stil = () => { if (stemEl) { try { stemEl.pause(); } catch (e) { /* al klaar */ } stemEl = null; } };
  Y.luidspreker = uit => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/>${uit ? '<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.4"/>' : '<path d="M16 8.5q3 3.5 0 7M19 6q5 6 0 12" fill="none" stroke="currentColor" stroke-width="2.2"/>'}</svg>`;

  /* ---------- beeld: scène, scheur, confetti (gedeeld door laptop en bord) ---------- */
  const Beeld = window.Beeld;
  Y.Toneel = function (el) { // el: .toneel met .beeld en .over
    const beeld = el.querySelector('.beeld'), over = el.querySelector('.over'); let zaad = 7;
    const ruim = () => { el.querySelectorAll('.helft,.klapwoord,.flits,.snip,.valvak').forEach(x => x.remove()); el.classList.remove('leeg'); };
    return {
      el, beeld, over,
      teken(t, kl) { ruim(); el.className = 'toneel ' + (kl || ''); beeld.innerHTML = Beeld.svg(t); },
      laag(h) { over.innerHTML = h || ''; over.scrollTop = 0; }, ruim,
      klapwoord(t, klein, kl) { const d = document.createElement('div'); d.className = 'klapwoord ' + (kl || ''); d.innerHTML = `<div>${Y.esc(t)}${klein ? `<small>${Y.esc(klein)}</small>` : ''}</div>`; el.append(d); return d; },
      flits(t, rood) { el.querySelectorAll('.flits').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'flits binnen' + (rood ? ' rood' : ''); d.setAttribute('role', 'status'); d.textContent = Y.vast(t); el.append(d); setTimeout(() => d.remove(), 3000); },
      scheur(direct, z) {
        const h = beeld.innerHTML, pts = []; let x = 50; zaad = (z || zaad + 1) * 31 + 7; const r = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i <= 16; i++) { x += (r() - .5) * 7; x = Math.max(40, Math.min(60, x)); pts.push([x, i / 16 * 100]); }
        const cl = a => 'polygon(' + a.map(p => p[0].toFixed(1) + '% ' + p[1].toFixed(1) + '%').join(',') + ')', pg = a => a.map(p => p.join(',')).join(' ');
        [['l', [[0, 0], ...pts, [0, 100]], -1], ['r', [[100, 0], ...pts, [100, 100]], 1]].forEach(([k, vorm, d]) => {
          const e = document.createElement('div'); e.className = 'helft ' + k; e.style.clipPath = cl(vorm); e.setAttribute('aria-hidden', 'true');
          e.innerHTML = h + `<svg class="rand" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon fill="#fffdfb" points="${pg([...pts, ...pts.map((p, i) => [p[0] + d * (i % 2 ? 1.5 : .7), p[1]]).reverse()])}"/></svg>`;
          el.append(e); if (!direct) void e.offsetWidth; e.classList.add('weg');
        });
        el.classList.add('leeg');
      },
      confetti(goud) { if (Y.kalm || !el.animate) return; const k = goud ? ['#ffd447', '#fffdfb', '#ff9a3d'] : ['#45cf9b', '#fffdfb', '#9fd3ff', '#ff5470'];
        for (let i = 0; i < (goud ? 46 : 26); i++) { const d = document.createElement('div'), b = 9 + Math.random() * 13; d.className = 'snip'; Object.assign(d.style, { left: Math.random() * 100 + '%', width: b + 'px', height: b * .7 + 'px', background: k[i % k.length] }); el.append(d);
          d.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - .5) * 160}px,${el.clientHeight + 40}px) rotate(${Math.random() * 900 - 450}deg)` }], { duration: 1200 + Math.random() * 1200, delay: Math.random() * 350, easing: 'cubic-bezier(.3,.1,.6,1)' }).onfinish = () => d.remove(); } },
    };
  };
  Y.strook = (el, tot, kl, van) => { const M = ['okt', 'nov', 'dec', 'jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep']; // tot: huidige maand; kl: kapot, heel of goudj
    el.className = 'strook' + (kl === 'kapot' ? ' kapot' : '');
    el.innerHTML = Array.from({ length: 22 }, (_, i) => `<i class="${kl === 'kapot' && i >= van ? (i === van ? 'stuk' : 'los') : i < tot ? (kl && kl !== 'kapot' ? kl : 'was') : i === tot ? (kl && kl !== 'kapot' ? kl : 'nu') : ''}">${M[i % 12]}</i>`).join(''); };
  Y.vormSvg = i => Beeld.vorm(i, '#1b1646');
  Y.qr = (tekst, label) => { const M = window.E18QR.qr(tekst); if (!M) return ''; const n = M.length + 8; return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="${Y.esc(label)}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${window.E18QR.qrPath(M)}" fill="#000"/></svg>`; };
  Y.adres = () => location.origin + location.pathname.replace(/index\.html$/, '');
  Y.kortAdres = () => (location.host + location.pathname.replace(/index\.html$/, '')).replace(/^www\./, '');
  Y.RUST = typeof window.E18_REST_MS === 'number' ? window.E18_REST_MS : 350; // even geen tik na een nieuw scherm, tegen dubbel tikken
})();
