window.E18_LESSON=@@LESSON@@;
window.E18_BUILD={version:'@@BUILD@@'};
(() => {
'use strict';
const L = window.E18_LESSON, $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/€ (?=\d)/g, '€\u00a0');
const I = @@ICONS@@;
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.papier}</svg>`;
const mm = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

// ---------- voorwerpen: een papier, telefoon, pas of kassa. sel: regels zijn knoppen (tik) ----------
const RIJ = (r, sel, cls) => { const [id, l, rr, kl] = r, in_ = `<span>${esc(l)}${kl ? `<small>${esc(kl)}</small>` : ''}</span>`, re = rr ? `<span class="r">${esc(rr)}</span>` : '';
  if (!sel || !id) return `<div class="rij ${cls || ''}">${in_}${re}</div>`;
  const on = sel.on.includes(id), af = sel.af.includes(id);
  return `<button type="button" class="rij${af ? ' af' : ''}" data-a="tik" data-v="${id}" aria-pressed="${on || af}"${af ? ' disabled' : ''}>${in_}${re}${on || af ? `<span class="t">${af ? '✓ ' : ''}${esc(sel.merk)}</span>` : ''}</button>`; };
function ob(o, sel) {
  if (!o) return '';
  const kop = (a, b) => `<div class="ob-k"><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}</div>`;
  const rijen = (o.rijen || []).map(r => RIJ(r, sel, r[0] === 'tot' ? 'tot' : '')).join('');
  switch (o.k) {
    case 'pas': return `<div class="ob ob-pas" role="img" aria-label="Betaalpas van ${esc(o.naam)}"><p><span>${esc(o.bank)}</span><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8a6 6 0 0 1 0 8M11 6a9 9 0 0 1 0 12M15 4a12 12 0 0 1 0 16"/></svg></p><span class="chip"></span><span class="nr">NL00 DUIN 0123 4567 89</span><p><span>${esc(o.naam)}</span></p></div>`;
    case 'pin': return `<div class="ob ob-pin"><div class="sch">${esc(o.bedrag)}<small>${esc(o.x)}</small></div><ol aria-hidden="true">${'<li></li>'.repeat(12)}</ol></div>`;
    case 'kal': return `<div class="ob ob-kal"><p>${esc(o.m)}</p><b>${esc(o.d)}</b><span>${esc(o.x)}</span></div>`;
    case 'icoon': return `<div class="ob ob-icoon">${ic(o.i)}</div>`;
    case 'bedrag': return `<div class="ob ob-bedrag"><b>${esc(o.b)}</b><span>${esc(o.x)}</span></div>`;
    case 'stapel': return `<div class="ob ob-stapel" role="img" aria-label="Een stapel dichte enveloppen"><i></i><i></i><i></i><i></i></div>`;
    case 'poster': return `<div class="ob ob-poster">${ic(o.i)}<b>${esc(o.b)}</b>${o.x.map(x => `<span>${esc(x)}</span>`).join('')}</div>`;
    case 'tel': return `<div class="ob ob-tel">${kop(o.naam, o.sub)}<div class="msgs">${o.msgs.map(([id, w, x]) => { const c = 'msg' + (w === 'ik' ? ' me' : '');
      if (!sel || !id || w === 'ik') return `<p class="${c}">${esc(x)}</p>`; const on = sel.on.includes(id), af = sel.af.includes(id);
      return `<button type="button" class="${c}${af ? ' af' : ''}" data-a="tik" data-v="${id}" aria-pressed="${on || af}"${af ? ' disabled' : ''}>${esc(x)}${on || af ? `<span class="t">${af ? '✓ ' : ''}${esc(sel.merk)}</span>` : ''}</button>`; }).join('')}</div></div>`;
    case 'brief': return `<div class="ob ob-brief">${kop(o.titel, o.sub)}${rijen}</div>`;
    case 'shop': return `<div class="ob ob-shop">${kop(o.titel, o.sub)}<div class="pr">${ic(o.i)}<span><b>${esc(o.product)}</b>${esc(o.prijs)}</span></div>${rijen}</div>`;
    default: return `<div class="ob">${kop(o.titel, o.sub)}${rijen}</div>`;
  }
}

// ---------- voorlezen: alleen met een Nederlandse stem op het apparaat zelf ----------
let stem = null; const synth = window.speechSynthesis;
const zoekStem = () => { try { stem = synth.getVoices().find(v => /^nl/i.test(v.lang) && v.localService) || null; } catch (e) { stem = null; } document.querySelectorAll('.zeg').forEach(b => { b.hidden = !stem; }); };
if (synth) { zoekStem(); if (synth.addEventListener) synth.addEventListener('voiceschanged', zoekStem); }
const zeg = t => { if (!stem) return; synth.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/€\s?(\d+)/g, '$1 euro')); u.voice = stem; u.lang = 'nl-NL'; u.rate = .92; synth.speak(u); };
const zegKnop = () => `<button type="button" class="zeg" data-a="zeg" aria-label="Lees voor"${stem ? '' : ' hidden'}><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/></svg></button>`;
const live = t => { const l = $('#live'); l.textContent = ''; setTimeout(() => { l.textContent = t; }, 60); };

// ---------- stand: alleen in deze tab, nooit verstuurd, geen namen ----------
const SLEUTEL = 'e18-' + L.slug, NIEUW = () => ({ f: 'start', m: 0, s: 0, open: [], ster: 0, t: {} });
let S = NIEUW();
try { const o = JSON.parse(sessionStorage.getItem(SLEUTEL)); if (o && o.b === window.E18_BUILD.version && o.f !== 'start') S = o; } catch (e) { /* geen opslag: de les werkt gewoon */ }
const bewaar = () => { try { sessionStorage.setItem(SLEUTEL, JSON.stringify(Object.assign({ b: window.E18_BUILD.version }, S))); } catch (e) { /* idem */ } };
const M = () => L.missies[S.m];
const stap = () => S.f === 'weet' ? Object.assign({ kind: 'sorteer', id: 'weet' + S.m, kop: 'Weet je nog?', bakken: [['nee', 'Klopt niet'], ['ja', 'Klopt']] }, M().weet)
  : S.f === 'turbo' ? M().turbo : S.f === 'flits' ? Object.assign({ kind: 'sorteer', id: 'flits', kop: 'Laatste ronde', bakken: [['nee', 'Klopt niet'], ['ja', 'Klopt']] }, L.flits) : M().stappen[S.s];
const T = () => S.t; // stand van de opdracht op het scherm
function ga(f, m, s) { S.f = f; if (m != null) S.m = m; S.s = s || 0; S.t = {}; bewaar(); teken(true); }
function verder() {
  if (S.f === 'start') return ga('intro', 0);
  if (S.f === 'intro') return M().weet ? ga('weet') : ga('stap');
  if (S.f === 'weet') return ga('stap', null, 0);
  if (S.f === 'stap') { if (S.s + 1 < M().stappen.length) return ga('stap', null, S.s + 1); if (!S.open.includes(S.m)) S.open.push(S.m); return ga('sleutel'); }
  if (S.f === 'sleutel' || S.f === 'turbo') return S.m + 1 < L.missies.length ? ga('intro', S.m + 1) : ga('kluis');
  if (S.f === 'kluis') return ga('flits');
  if (S.f === 'flits') return ga('doe');
}
function klaar(goed) { const t = T(); t.ok = 1; if (goed && !t.mis) S.ster++; bewaar(); }

// ---------- opdrachten: elke soort heeft een beeld (html) en een controle ----------
const merkDicht = { veeg: 0 };
const K = {
  tik: {
    html: (q, t) => { t.on = t.on || []; t.af = t.af || []; return ob(q.ob, { on: t.ok ? [] : t.on, af: t.af, merk: q.merk }); },
    n: (q, t) => `${t.on.length + t.af.length} van ${q.goed.length}`, kan: (q, t) => t.on.length > 0,
    check: (q, t) => { const fout = t.on.filter(x => !q.goed.includes(x)); t.af = t.af.concat(t.on.filter(x => q.goed.includes(x))); t.on = [];
      if (!fout.length && t.af.length === q.goed.length) return true; const over = q.goed.length - t.af.length;
      return (fout.length ? q.waarom[fout[0]] + ' ' : '') + (over === q.goed.length ? q.tip : over ? `Zoek er nog ${over}.` : ''); },
    toon: (q, t) => { t.af = q.goed.slice(); t.on = []; }
  },
  lijn: {
    html: (q, t) => { t.in = t.in || {}; t.af = t.af || []; t.fout = t.fout || [];
      const vrij = q.kaarten.filter(k => !t.in[k[0]]); if (!t.nu || t.in[t.nu]) t.nu = vrij.length ? vrij[0][0] : null;
      const kaart = k => `<button type="button" class="lk${t.af.includes(k[0]) ? ' af' : t.fout.includes(k[0]) ? ' fout' : ''}" data-a="kaart" data-v="${k[0]}" ${t.in[k[0]] ? '' : `aria-pressed="${t.nu === k[0]}"`}${t.af.includes(k[0]) || t.ok ? ' disabled' : ''}>${ic(k[1])}<span>${esc(k[2])}${t.af.includes(k[0]) ? '<span class="sr"> (goed)</span>' : ''}</span></button>`;
      return `<div class="los" role="group" aria-label="Kaarten die je nog moet leggen">${vrij.map(kaart).join('')}</div><div class="lijn">${q.vakken.map(([id, x]) => { const hier = q.kaarten.filter(k => t.in[k[0]] === id);
        return `<div class="vak"><b>${esc(x)}</b><i></i>${hier.length ? `<div class="vol">${hier.map(kaart).join('')}</div>` : `<button type="button" class="plek" data-a="plek" data-v="${id}"${t.nu ? '' : ' disabled'} aria-label="Leg hier: ${esc(x)}">Leg hier</button>`}</div>`; }).join('')}</div>`; },
    n: (q, t) => `${Object.keys(t.in).length} van ${q.kaarten.length}`, kan: (q, t) => Object.keys(t.in).length === q.kaarten.length,
    check: (q, t) => { t.af = q.kaarten.filter(k => t.in[k[0]] === k[3]).map(k => k[0]); const mis = q.kaarten.filter(k => !t.af.includes(k[0])); mis.forEach(k => delete t.in[k[0]]); t.nu = null;
      return mis.length ? (t.af.length ? `${t.af.length} goed. ` : '') + q.tip : true; },
    toon: (q, t) => { q.kaarten.forEach(k => { t.in[k[0]] = k[3]; }); t.af = q.kaarten.map(k => k[0]); }
  },
  sorteer: {
    html: (q, t) => { t.rij = t.rij || q.kaarten.map(k => k[0]); t.in = t.in || {}; const k = q.kaarten.find(x => x[0] === t.rij[0]);
      return `<div class="veld">${k && !t.ok ? `<div class="sk" id="sk">${ic(k[1])}<span>${esc(k[2])}</span></div>${t.fout ? `<div class="fb no smal"><b>Niet goed: ${esc(t.wat)}</b><p>${esc(t.fout)} Hij komt straks terug.</p></div>` : ''}` : ''}<div class="bakken${q.bakken.length > 2 ? ' drie' : ''}">${q.bakken.map(([id, x]) => `<div class="bak"><button type="button" data-a="bak" data-v="${id}"${t.ok ? ' disabled' : ''}>${esc(x)}</button><ul>${q.kaarten.filter(c => t.in[c[0]] === id).map(c => `<li>${esc(c[2])}</li>`).join('')}</ul></div>`).join('')}</div></div>`; },
    zelf: 1, n: (q, t) => `${Object.keys(t.in).length} van ${q.kaarten.length}`
  },
  getal: {
    html: (q, t) => `<label class="som"><span class="sr">${esc(q.kop)}</span>${q.voor ? `<span aria-hidden="true">${esc(q.voor)}</span>` : ''}<input id="gi" inputmode="numeric" autocomplete="off" maxlength="6" value="${esc(t.v || '')}"${t.ok ? ' disabled' : ''}><span>${esc(q.na || '')}</span></label>`,
    kan: () => true, check: (q, t) => { const v = Number(String(t.v || '').replace(/[€\s.]/g, '').replace(',', '.')); if (!t.v || isNaN(v)) { t.gratis = 1; return 'Typ een getal.'; } return v === q.goed ? true : q.tip; },
    toon: (q, t) => { t.v = String(q.goed); }
  },
  kal: {
    html: (q, t) => { const c = [], m = q.merk || {}; for (let i = 0; i < q.eerste; i++) c.push('<td></td>');
      for (let d = 1; d <= q.dagen; d++) { const k = m[d]; c.push(`<td><button type="button" data-a="dag" data-v="${d}" class="${t.ok && d === q.goed ? 'af' : k ? 'm' : ''}" aria-pressed="${t.v === d}" aria-label="${d} ${esc(q.maand)}${k ? ', ' + esc(k) : ''}"${t.ok ? ' disabled' : ''}>${d}${k ? `<small>${esc(k)}</small>` : ''}</button></td>`); }
      while (c.length % 7) c.push('<td></td>'); const r = []; for (let i = 0; i < c.length; i += 7) r.push(`<tr>${c.slice(i, i + 7).join('')}</tr>`);
      return `<div class="maand"><table><caption>${esc(q.maand)}</caption><thead><tr>${['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.join('')}</tbody></table></div>`; },
    kan: (q, t) => t.v != null, check: (q, t) => t.v === q.goed ? true : q.tip, toon: (q, t) => { t.v = q.goed; }
  },
  budget: {
    som: (q, t) => q.items.filter(x => t.on.includes(x.id)).reduce((a, x) => a + x.p, 0),
    html: (q, t) => { t.on = t.on || []; const s = K.budget.som(q, t), r = q.in - s;
      return `<div class="pot"><p><span>Erin: € ${q.in}</span><span>Eruit: € ${s}</span></p><div class="balk${r < 0 ? ' te' : ''}"><i data-w="${Math.min(100, Math.round(s / q.in * 100))}"></i></div><p><span>${r < 0 ? 'Te veel:' : 'Over:'} <output>€ ${Math.abs(r)}</output></span><span>Doel: minstens € ${q.over} over</span></p></div>
      <div class="tegels">${q.items.map(x => `<button type="button" class="tegel${t.mist === x.id ? ' mist' : ''}" data-a="tegel" data-v="${x.id}" aria-pressed="${t.on.includes(x.id)}"${t.ok ? ' disabled' : ''}>${ic(x.icon)}<span>${esc(x.x)}</span><b>€ ${x.p}</b></button>`).join('')}</div>`; },
    kan: (q, t) => t.on.length > 0,
    check: (q, t) => { const m = q.items.find(x => x.moet && !t.on.includes(x.id)); if (m) { t.mist = m.id; return m.moet; } if (q.eenvan && !q.eenvan.ids.some(x => t.on.includes(x))) return q.eenvan.w; const r = q.in - K.budget.som(q, t);
      if (r < 0) return `Je geeft € ${-r} te veel uit. Haal iets weg.`; if (r < q.over) return `Je houdt € ${r} over. Dat is minder dan € ${q.over}.`; if (q.kies && t.on.filter(id => !q.items.find(x => x.id === id).moet).length < q.kies) return 'Er is nog plek. Kies ook iets wat leuk is.'; return true; },
    toon: (q, t) => { t.on = q.voorbeeld.slice(); t.mist = null; }
  },
  bericht: {
    html: (q, t) => { t.k = t.k || {}; t.fout = t.fout || [];
      return `<div class="twee"><div class="ob ob-tel"><div class="ob-k"><b>${esc(q.aan)}</b><span>jouw bericht</span></div><div class="msgs">${(q.eerst || []).map(x => `<p class="msg">${esc(x)}</p>`).join('')}${q.delen.map((d, i) => `<p class="msg me${t.k[i] == null ? ' leeg' : ''}">${t.k[i] == null ? 'kies deel ' + (i + 1) : esc(d[t.k[i]][0])}</p>`).join('')}</div></div>
      <div class="keus">${q.delen.map((d, i) => `<fieldset><legend>Deel ${i + 1}</legend>${d.map((o, j) => `<button type="button" class="op${t.ok && o[1] ? ' af' : t.fout.includes(i + '-' + j) ? ' fout' : ''}" data-a="deel" data-v="${i}-${j}" aria-pressed="${t.k[i] === j}"${t.ok ? ' disabled' : ''}>${esc(o[0])}</button>`).join('')}</fieldset>`).join('')}</div></div>`; },
    kan: (q, t) => Object.keys(t.k).length === q.delen.length, knop: 'Verstuur',
    check: (q, t) => { t.fout = q.delen.map((d, i) => d[t.k[i]][1] ? null : i + '-' + t.k[i]).filter(Boolean); if (!t.fout.length) return true; const [i, j] = t.fout[0].split('-'); return q.delen[i][j][2]; },
    toon: (q, t) => { q.delen.forEach((d, i) => { t.k[i] = d.findIndex(o => o[1]); }); t.fout = []; }
  },
  chat: {
    html: (q, t) => { t.fout = t.fout || []; const o = Object.assign({ k: 'tel' }, q.ob); if (t.ok) o.msgs = o.msgs.concat([['', 'ik', q.opties.find(x => x[0] === q.goed)[1]]], q.na ? [['', 'zij', q.na]] : []);
      return `<div class="twee">${ob(o)}<div class="keus" role="group" aria-label="Wat stuur jij?">${q.opties.map(([id, x]) => `<button type="button" class="op${t.ok && id === q.goed ? ' af' : t.fout.includes(id) ? ' fout' : ''}" data-a="stuur" data-v="${id}"${t.ok || t.fout.includes(id) ? ' disabled' : ''}>${esc(x)}</button>`).join('')}</div></div>`; },
    zelf: 1
  }
};
function controleer() {
  const q = stap(), k = K[q.kind], t = T(); t.zeg = null; t.mist = null; t.gratis = 0;
  const r = k.check(q, t);
  if (r === true) { klaar(1); live('Goed. ' + q.uitleg); } else { if (!t.gratis) t.mis = (t.mis || 0) + 1; t.zeg = r; live(r); }
  teken(); const f = $('.fb'); if (f) f.scrollIntoView({ block: 'nearest' }); if (r === true) { const n = $('#verder'); if (n) n.focus({ preventScroll: true }); }
}
function leg(bak) { // sorteer: een kaart in een bak
  const q = stap(), t = T(), id = t.rij[0], c = q.kaarten.find(k => k[0] === id); if (!c || t.ok || merkDicht.veeg) return;
  const el = $('#sk'), goed = c[3] === bak, eind = () => { merkDicht.veeg = 0; t.rij.shift();
    if (goed) { t.in[id] = bak; t.fout = null; live('Goed.'); if (!t.rij.length) { klaar(1); live('Alles goed. ' + q.uitleg); } } else { t.mis = (t.mis || 0) + 1; t.fout = c[4]; t.wat = c[2]; t.rij.push(id); live('Niet goed. ' + c[4]); }
    bewaar(); teken(); const b = t.ok ? $('#verder') : $(`[data-a="bak"][data-v="${bak}"]`); if (b) b.focus({ preventScroll: true }); if (t.ok) { const f = $('.fb'); if (f) f.scrollIntoView({ block: 'nearest' }); } };
  merkDicht.veeg = 1; if (el) { el.style.transform = ''; el.classList.add(!goed ? 'schud' : q.bakken[0][0] === bak ? 'weg-l' : 'weg-r'); }
  setTimeout(eind, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : goed ? 200 : 300);
}

// ---------- schermen ----------
const kop = (h, extra) => `<div class="kopr"><h1 tabindex="-1">${esc(h)}</h1>${extra === 0 ? '' : zegKnop()}</div>`;
function hud() { const n = S.f === 'kluis' || S.f === 'flits' ? 'De kluis' : S.f === 'doe' || S.f === 'spoor' || S.f === 'kaart' ? 'Doe het nu' : M().titel, wis = S.m % 2, spel = ['intro', 'weet', 'stap', 'turbo'].includes(S.f);
  return `<header class="hud"><b>${spel || S.f === 'sleutel' ? `<small>Missie ${S.m + 1} van ${L.missies.length}</small>` : ''}${esc(n)}</b>${spel ? `<div class="rol"><span>${ic('oog')}${wis ? 'Rechts' : 'Links'} leest</span><span>${ic('vinger')}${wis ? 'Links' : 'Rechts'} tikt</span></div>` : ''}<span class="ster" aria-label="${S.ster} sterren">★ ${S.ster}</span><ul class="locks" aria-label="${S.open.length} van ${L.missies.length} sleutels">${L.missies.map((x, i) => `<li class="${S.open.includes(i) ? 'open' : i === S.m && spel ? 'nu' : ''}">${ic(S.open.includes(i) ? 'sleutel' : 'slotje')}</li>`).join('')}</ul></header>`; }
const bronnen = q => (q.bron || []).length ? `<small>Bron: ${q.bron.map(b => `<a href="${esc(L.bronnen[b].url)}" target="_blank" rel="noopener noreferrer">${esc(L.bronnen[b].kort)}</a>`).join(', ')}</small>` : '';
function opdracht() {
  const q = stap(), k = K[q.kind], t = T(), m = M(); const beeld = k.html(q, t);
  const chips = S.f === 'flits' ? '' : `<ol class="stappen">${(m.weet ? [['weet', '?', 'Weet je nog?']] : []).concat(m.stappen.map((x, i) => [i, i + 1, x.kort]), m.turbo ? [['turbo', '★', 'Extra']] : []).map(([id, n, x], i, a) => { const nu = S.f === 'stap' ? id === S.s : id === S.f, hier = a.findIndex(y => S.f === 'stap' ? y[0] === S.s : y[0] === S.f); return `<li class="${nu ? 'nu' : i < hier ? 'ok' : ''}${id === 'turbo' ? ' ex' : ''}"${nu ? ' aria-current="step"' : ''}><b>${i < hier ? '✓' : n}</b><span>${esc(x)}</span></li>`; }).join('')}</ol>`;
  const fb = t.ok ? `<div class="fb ok"><b>${t.getoond ? 'Zo zit het' : 'Goed'}</b><p>${esc(q.uitleg)}</p>${bronnen(q)}</div>` : t.zeg ? `<div class="fb no"><b>Nog niet</b><p>${esc(t.zeg)}</p></div>` : '';
  const knop = t.ok ? `<button type="button" class="btn" id="verder" data-a="verder">Verder</button>` : k.zelf ? (k.n ? `<span class="tel-n">${k.n(q, t)}</span>` : '') : `<button type="button" class="btn" data-a="check"${k.kan(q, t) ? '' : ' disabled'}>${k.knop || 'Controleer'}</button>${k.n ? `<span class="tel-n">${k.n(q, t)}</span>` : ''}${(t.mis || 0) >= 2 ? '<button type="button" class="btn g" data-a="toon">Laat zien</button>' : ''}`;
  const naast = q.naast ? `<div class="twee">${ob(q.naast)}<div>${beeld}</div></div>` : beeld;
  return `<main class="kaart ${['tik', 'sorteer', 'kal'].includes(q.kind) && !q.naast ? 'smal' : ''}">${chips}${kop(q.kop)}<p class="lead">${esc(q.lead)}</p>${naast}${fb}<div class="onder${k.zelf && !t.ok ? '' : ' plak'}">${knop}</div></main>`;
}
const F = {
  start: () => `<main class="kaart start"><div class="kolom"><h1 tabindex="-1">${esc(L.kort)}</h1><p class="lead">${esc(L.start.lead)}</p><ul class="regels"><li>${ic('laptop')}Samen, op één scherm</li><li>${ic('slotje')}4 missies, 4 sleutels</li><li>${ic('telefoon')}Aan het eind: iets echt regelen</li></ul><button type="button" class="btn" data-a="verder">Start</button><p class="klein">Namen, bedrijven en berichten zijn verzonnen. De regels zijn echt. Deze les verstuurt niets.</p></div>${ob(L.start.ob)}</main>`,
  intro: () => `<main class="kaart smal"><div class="twee">${ob(M().ob)}<div class="kolom"><h1 tabindex="-1">${esc(M().titel)}</h1><p class="lead">${esc(M().intro)}</p><p class="tel-n">Kijk eerst naar het bord.</p><button type="button" class="btn" data-a="verder">Start de missie</button></div></div></main>`,
  sleutel: () => `<main class="kaart smal groot"><h1 tabindex="-1">Sleutel ${S.m + 1}</h1><p class="cijfer">${esc(M().sleutel.cijfer)}</p><p class="lead">${esc(M().sleutel.x)}</p><p class="tel-n">Onthoud dit cijfer. Je hebt het straks nodig.</p><div class="onder">${M().turbo ? '<button type="button" class="btn g" data-a="turbo">Tijd over? Doe de extra</button>' : ''}<button type="button" class="btn" data-a="verder">${S.m + 1 < L.missies.length ? 'Naar missie ' + (S.m + 2) : 'Naar de kluis'}</button></div></main>`,
  kluis: () => { const t = T(); t.v = t.v || {}; return `<main class="kaart smal">${kop('Open de kluis')}<p class="lead">Welk cijfer hoort bij elke regel?</p><ol class="kl">${L.kluis.map(([m, x], i) => `<li>${ic(L.missies[m].icon)}<span id="kl${i}">${esc(x)}</span><input inputmode="numeric" maxlength="1" autocomplete="off" data-k="${i}" aria-labelledby="kl${i}" value="${esc(t.v[i] || '')}"${t.ok ? ' disabled' : ''}></li>`).join('')}</ol>${t.ok ? `<div class="fb ok"><b>De kluis is open</b><p>${esc(L.open)}</p></div>` : t.zeg ? `<div class="fb no"><b>Nog dicht</b><p>${esc(t.zeg)}</p></div>` : ''}<div class="onder">${t.ok ? '<button type="button" class="btn" id="verder" data-a="verder">Verder</button>' : `<button type="button" class="btn" data-a="kluis">Open</button>${(t.mis || 0) >= 2 ? '<button type="button" class="btn g" data-a="kluistoon">Laat de sleutels zien</button>' : ''}`}</div></main>`; },
  doe: () => `<main class="kaart">${kop('Doe het nu')}<p class="lead">${esc(L.doe.lead)}</p><div class="sporen">${L.doe.sporen.map((s, i) => `<button type="button" class="spoor" data-a="spoor" data-v="${i}">${ic(s.icon)}<b>${esc(s.label)}</b><span>${esc(s.sub)}</span><em>${esc(s.voor)}</em></button>`).join('')}</div><p class="klein">${esc(L.doe.veilig)}</p></main>`,
  spoor: () => { const s = L.doe.sporen[S.s], t = T(); t.af = t.af || []; return `<main class="kaart smal">${kop(s.label)}<p class="lead">${esc(L.doe.veilig)}</p><div class="todo">${s.stappen.map((x, i) => `<label><input type="checkbox" data-c="${i}"${t.af.includes(i) ? ' checked' : ''}><span>${esc(x.x)}${x.typ ? `<br><span class="adres">${esc(x.typ)}</span>` : ''}${x.y ? `<small>${esc(x.y)}</small>` : ''}</span></label>`).join('')}</div><div class="onder"><button type="button" class="btn" data-a="gelukt">Gelukt</button><button type="button" class="btn g" data-a="later">Lukt nu niet</button><button type="button" class="btn g" data-a="terug">Andere keuze</button></div></main>`; },
  later: () => `<main class="kaart smal">${kop('Wanneer doe je het wel?')}<p class="lead">Kies een moment. Je krijgt een kaart om te bewaren.</p><div class="dagen">${['Vandaag na school', 'Morgen', 'Dit weekend', 'Volgende week'].map(d => `<button type="button" class="op" data-a="dagkies" data-v="${d}">${d}</button>`).join('')}</div></main>`,
  kaart: () => { const s = L.doe.sporen[S.s]; return `<main class="kaart smal groot"><h1 tabindex="-1">${S.dag ? 'Jouw afspraak' : 'Geregeld'}</h1><div class="afspraak">${ic(s.icon)}<b>${esc(s.plan)}</b><span>${S.dag ? esc(S.dag) : 'Gedaan, in de les.'}</span></div><p class="lead">${S.dag ? 'Maak een foto van deze kaart.' : 'Dat heb je alvast gedaan.'}</p><p>${esc(L.doe.hulp)}</p><div class="onder"><button type="button" class="btn g" data-a="nogeen">Nog iets regelen</button></div>${S.ster ? `<p class="tel-n">★ ${S.ster} van ${aantal()} in één keer goed</p>` : ''}</main>`; }
};
const aantal = () => L.missies.reduce((a, m) => a + m.stappen.length + (m.weet ? 1 : 0) + (m.turbo ? 1 : 0), 1);
function teken(nieuw) {
  const h = F[S.f] ? F[S.f]() : opdracht();
  app.innerHTML = `<div class="wrap">${S.f === 'start' ? '' : hud()}${h}</div>`;
  app.querySelectorAll('[data-w]').forEach(e => { e.style.width = e.dataset.w + '%'; });
  if (nieuw) { window.scrollTo(0, 0); if (synth) synth.cancel(); const t = $('h1'); if (t) t.focus({ preventScroll: true }); document.title = (F[S.f] ? L.title : stap().kop) + ' · Escape 18'; }
}
const hou = (sel) => { teken(); const e = $(sel); if (e) e.focus({ preventScroll: true }); };
const AC = {
  verder, check: controleer, zeg: () => zeg([...app.querySelectorAll('h1,.lead,.fb p')].map(e => e.textContent).join('. ')),
  tik: v => { const t = T(), q = stap(); t.zeg = null; if (t.on.includes(v)) t.on = t.on.filter(x => x !== v); else { t.on.push(v); if (t.on.length + t.af.length > q.goed.length) t.on.shift(); } hou(`[data-v="${v}"]`); },
  kaart: v => { const t = T(); t.zeg = null; if (t.in[v]) delete t.in[v]; t.nu = v; hou(`[data-v="${v}"]`); },
  plek: v => { const t = T(); if (!t.nu) return; t.in[t.nu] = v; t.nu = null; t.zeg = null; hou(Object.keys(t.in).length === stap().kaarten.length ? '[data-a="check"]' : '.lk[aria-pressed="true"]'); },
  bak: v => leg(v), dag: v => { T().v = Number(v); T().zeg = null; hou(`[data-v="${v}"]`); },
  tegel: v => { const t = T(); t.mist = null; t.zeg = null; t.on = t.on.includes(v) ? t.on.filter(x => x !== v) : t.on.concat(v); hou(`[data-v="${v}"]`); },
  deel: v => { const [i, j] = v.split('-').map(Number), t = T(); t.k[i] = j; t.fout = []; t.zeg = null; hou(`[data-v="${v}"]`); },
  stuur: v => { const q = stap(), t = T(); if (v === q.goed) { t.zeg = null; klaar(1); live('Goed. ' + q.uitleg); } else { t.fout.push(v); t.mis = (t.mis || 0) + 1; t.zeg = q.waarom[v]; live(t.zeg); } hou(t.ok ? '#verder' : '.op:not(:disabled)'); const f = $('.fb'); if (f) f.scrollIntoView({ block: 'nearest' }); },
  toon: () => { const q = stap(), t = T(); K[q.kind].toon(q, t); t.zeg = null; t.getoond = 1; klaar(0); live(q.uitleg); hou('#verder'); },
  turbo: () => ga('turbo'),
  kluis: () => { const t = T(), g = L.kluis.filter(([m], i) => t.v[i] === L.missies[m].sleutel.cijfer).length; if (g === L.kluis.length) { t.ok = 1; t.zeg = null; live('De kluis is open. ' + L.open); bewaar(); hou('#verder'); } else { t.mis = (t.mis || 0) + 1; t.zeg = `${g} van de ${L.kluis.length} cijfers kloppen. Lees elke regel nog eens.`; live(t.zeg); hou('[data-k="0"]'); } },
  kluistoon: () => { const t = T(); L.kluis.forEach(([m], i) => { t.v[i] = L.missies[m].sleutel.cijfer; }); t.zeg = null; hou('[data-a="kluis"]'); },
  spoor: v => ga('spoor', null, Number(v)), terug: () => ga('doe'), nogeen: () => ga('doe'), gelukt: () => { S.dag = ''; ga('kaart', null, S.s); }, later: () => ga('later', null, S.s), dagkies: v => { S.dag = v; ga('kaart', null, S.s); }
};

// ---------- docent: #docent ----------
const lesUrl = () => location.href.split('#')[0];
const antw = q => q.kind === 'tik' ? q.goed.map(id => { const r = (q.ob.rijen || q.ob.msgs).find(x => x[0] === id); return q.ob.msgs ? r[2] : r[1] + (r[2] ? ' ' + r[2] : ''); }).join(' / ')
  : q.kind === 'lijn' ? q.vakken.map(v => v[1] + ': ' + q.kaarten.filter(k => k[3] === v[0]).map(k => k[2]).join(', ')).join(' / ')
  : q.kind === 'sorteer' ? q.bakken.map(b => b[1] + ': ' + q.kaarten.filter(k => k[3] === b[0]).map(k => k[2]).join('; ')).join(' / ')
  : q.kind === 'getal' ? (q.voor || '') + ' ' + q.goed + ' ' + (q.na || '') : q.kind === 'kal' ? q.goed + ' ' + q.maand
  : q.kind === 'budget' ? 'Meer goede antwoorden. Moet erin: ' + q.items.filter(x => x.moet).map(x => x.x).join(', ') + `. Minstens € ${q.over} over.`
  : q.kind === 'bericht' ? q.delen.map(d => d.find(o => o[1])[0]).join(' ') : q.opties.find(o => o[0] === q.goed)[1];
function docent() {
  const D = L.docent, li = a => `<ul class="punten">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  app.innerHTML = `<div class="wrap doc"><header class="hud"><b><small>Docentpagina</small>${esc(L.title)}</b><span>${esc(D.niveau)}</span></header><main class="wrap">
  <p class="let">Concept. Deze les is nog niet in een klas gespeeld en staat niet op de website.</p>
  <section class="kaart"><h1 tabindex="-1">In het kort</h1><p>${esc(D.kort)}</p><div class="onder"><a class="btn" href="#bord" data-a="bordopen">Open het klasbord</a><a class="btn g" href="lesplan.pdf">Lesplan op 1 A4 (pdf)</a><a class="btn g" href="${esc(lesUrl())}" target="_blank" rel="noopener">Leerlingscherm</a></div><p>Adres voor de leerlingen: <span class="adres">${esc(lesUrl().replace(/^https?:\/\//, ''))}</span></p><p class="klein">Er is geen klascode nodig. De les verstuurt niets: geen antwoorden, geen namen, geen telling.</p></section>
  <section class="kaart"><h2>Wat leerlingen leren</h2>${li(D.doelen)}</section>
  <section class="kaart"><h2>Klaarzetten</h2>${li(D.nodig)}</section>
  <section class="kaart"><h2>De les in 45 minuten</h2><div class="tab"><table><thead><tr><th scope="col">Minuut</th><th scope="col">Wat</th><th scope="col">Hoe</th></tr></thead><tbody>${D.plan.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td><b>${esc(b)}</b></td><td>${esc(c)}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="kaart"><h2>Let op in de klas</h2>${li(D.zorg)}</section>
  <section class="kaart"><h2>Antwoorden</h2><p>Kluis, van boven naar beneden: <b>${L.kluis.map(([m]) => L.missies[m].sleutel.cijfer).join(' ')}</b></p>${L.missies.map((m, i) => `<details><summary>Missie ${i + 1}: ${esc(m.titel)}</summary><div class="tab"><table><tbody>${(m.weet ? [Object.assign({ kind: 'sorteer', kop: 'Weet je nog?', bakken: [['nee', 'Klopt niet'], ['ja', 'Klopt']] }, m.weet)] : []).concat(m.stappen, m.turbo ? [m.turbo] : []).map(q => `<tr><th scope="row">${esc(q.kort || 'Weet je nog?')}</th><td>${esc(antw(q))}<br><span class="klein">${esc(q.uitleg)}</span></td></tr>`).join('')}</tbody></table></div></details>`).join('')}</section>
  <section class="kaart"><h2>Vragen die u kunt krijgen</h2>${D.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
  <section class="kaart"><h2>Bronnen</h2><p>Gelezen op ${esc(L.gecontroleerd)}. Gebruik de les tot en met ${esc(L.geldig)}.</p><ul class="punten">${Object.values(L.bronnen).map(b => `<li><a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.naam)}</a>: ${esc(b.zin)}</li>`).join('')}</ul></section></main></div>`;
  document.title = 'Docent: ' + L.title + ' · Escape 18'; window.scrollTo(0, 0); $('h1').focus({ preventScroll: true });
}

// ---------- klasbord: #bord ----------
let B = null, klok = 0;
const fases = () => { const a = L.bord.open.map(d => ({ n: 'Begin', d })); a.push({ n: 'Begin', inlog: 1 });
  L.missies.forEach((m, i) => { const g = m.bord.gok; (m.bord.voor || []).forEach(d => a.push({ n: 'Missie ' + (i + 1), d })); a.push({ n: 'Missie ' + (i + 1), g, m }, { n: 'Missie ' + (i + 1), g, m, na: 1 }, { n: 'Missie ' + (i + 1), mis: i, sec: m.sec }); });
  a.push({ n: 'Kluis', kluis: 1, sec: 180 }, { n: 'Doe het nu', doe: 1, sec: 420 }, { n: 'Doe het nu', hand: 1 });
  L.praat.forEach(p => a.push({ n: 'Praten', p }, { n: 'Praten', p, na: 1 })); a.push({ n: 'Einde', eind: 1 }); return a; };
function bord() {
  if (!B) B = { a: fases(), i: 0, t0: 0 }; const f = B.a[B.i];
  const tx = (h, x, extra) => `<div class="tx"><h1 tabindex="-1">${esc(h)}</h1>${x ? `<p class="p2">${esc(x)}</p>` : ''}${extra || ''}</div>`, tijd = () => `<p class="klok" id="klok" role="timer">${mm(B.left)}</p>`;
  const dia = d => `<div class="sc">${ob(d.ob)}${tx(d.x[0], d.x[1])}</div>`, opl = (a, goed, na) => `<ol class="gok">${a.map((x, i) => `<li class="${na ? i === goed ? 'goed' : 'weg' : ''}"><b>${i + 1}</b>${esc(x)}</li>`).join('')}</ol>`;
  let h = '';
  if (f.d) h = dia(f.d);
  else if (f.inlog) h = `<div class="sc">${ob({ k: 'icoon', i: 'laptop' })}${tx('Open de les met z\'n tweeën.', 'Links leest. Rechts tikt. Na elke missie wissel je.', `<p class="p2">${esc(lesUrl().replace(/^https?:\/\//, ''))}</p>`)}</div>`;
  else if (f.g) h = `<div class="sc">${ob(f.g.ob)}<div class="tx"><p class="kop2">${f.na ? 'Het antwoord' : 'Gok mee: steek 1, 2 of 3 vingers op'}</p><h1 tabindex="-1">${esc(f.na ? f.g.x[0] : f.g.q)}</h1>${opl(f.g.a, f.g.goed, f.na)}${f.na && f.g.x[1] ? `<p class="p2">${esc(f.g.x[1])}</p>` : ''}</div></div>`;
  else if (f.mis != null) { const m = L.missies[f.mis]; h = `<div class="sc"><div class="tx"><p class="kop2">Nu jullie</p><h1 tabindex="-1">${esc(m.titel)}</h1>${tijd()}</div><ol class="bs">${m.stappen.map((s, i) => `<li><b>${i + 1}</b>${esc(s.kop)}</li>`).join('')}${m.turbo ? '<li><b>★</b>Tijd over? Doe de extra.</li>' : ''}<li>${f.mis % 2 ? 'Rechts leest. Links tikt.' : 'Links leest. Rechts tikt.'}</li></ol></div>`; }
  else if (f.kluis) h = `<div class="sc">${ob({ k: 'icoon', i: 'slotje' })}${tx('Open de kluis.', 'Bij elke regel hoort een cijfer. Daarna komt de laatste ronde.', tijd())}</div>`;
  else if (f.doe) h = `<div class="sc"><div class="tx"><p class="kop2">Doe het nu</p><h1 tabindex="-1">Nu voor echt.</h1><p class="p2">Pak je eigen telefoon. Niemand kijkt mee.</p>${tijd()}</div><ol class="bs">${L.doe.sporen.map(s => `<li>${ic(s.icon)}${esc(s.label)}</li>`).join('')}</ol></div>`;
  else if (f.hand) h = `<div class="sc een">${tx('Wie heeft iets geregeld?', 'Steek je hand op. Een afspraak met een dag telt ook.')}</div>`;
  else if (f.p) h = `<div class="sc een"><div class="tx"><p class="kop2">${f.na ? 'Het antwoord' : 'Klopt dit? 1 vinger is ja, 2 vingers is nee'}</p><h1 tabindex="-1">${esc(f.p.s)}</h1>${opl(['Klopt', 'Klopt niet'], f.p.ok ? 0 : 1, f.na)}${f.na ? `<p class="p2">${esc(f.p.x)}</p>` : ''}</div></div>`;
  else h = `<div class="sc een">${tx(L.bord.slot[0], L.bord.slot[1])}</div>`;
  if (f.sec && B.voor !== B.i) B.left = f.sec;
  clearInterval(klok); if (f.sec) { if (B.voor !== B.i) { B.left = f.sec; h = h.replace(/(id="klok" role="timer">)[^<]*/, '$1' + mm(f.sec)); } }
  B.voor = B.i;
  app.innerHTML = `<div class="bord"><div class="bk"><b>${esc(L.kort)}</b><span>${esc(f.n)} · ${B.i + 1} van ${B.a.length}</span><div class="re">${f.sec ? `<button type="button" class="bb" data-a="bpauze">${B.stil ? 'Start de tijd' : 'Pauze'}</button><button type="button" class="bb" data-a="bmin">+ 1 minuut</button>` : ''}<button type="button" class="bb" data-a="bterug" aria-label="Vorige"${B.i ? '' : ' disabled'}>◀</button><button type="button" class="bb y" data-a="bverder"${B.i + 1 < B.a.length ? '' : ' disabled'}>Verder ▶</button><button type="button" class="bb" data-a="bvol">Volledig scherm</button></div></div><main>${h}</main><p class="vt">Spatie of pijl: verder. P: pauze. Lees de zinnen hardop voor.</p></div>`;
  document.title = 'Klasbord: ' + L.title + ' · Escape 18'; $('h1').focus({ preventScroll: true });
  if (f.sec) klok = setInterval(() => { if (B.stil) return; B.left = Math.max(0, B.left - 1); const k = $('#klok'); if (!k) return; k.textContent = B.left ? mm(B.left) : 'Tijd!'; k.classList.toggle('op', !B.left); }, 1000);
}
const bga = d => { const n = B.i + d; if (n < 0 || n >= B.a.length) return; B.i = n; B.stil = 0; bord(); };
Object.assign(AC, { bverder: () => bga(1), bterug: () => bga(-1), bpauze: () => { B.stil = !B.stil; $('[data-a="bpauze"]').textContent = B.stil ? 'Start de tijd' : 'Pauze'; }, bmin: () => { B.left += 60; $('#klok').textContent = mm(B.left); $('#klok').classList.remove('op'); }, bvol: () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); } });

// ---------- invoer ----------
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.dataset.a === 'bordopen') return; if (b.id !== 'x') AC[b.dataset.a](b.dataset.v); });
app.addEventListener('input', e => { const t = T(); if (e.target.id === 'gi') t.v = e.target.value; if (e.target.dataset.k != null) { const v = e.target.value.replace(/\D/g, ''); e.target.value = v; t.v[e.target.dataset.k] = v; const n = $(`[data-k="${Number(e.target.dataset.k) + 1}"]`); if (v && n) n.focus(); } if (e.target.dataset.c != null) { const i = Number(e.target.dataset.c); t.af = t.af.includes(i) ? t.af.filter(x => x !== i) : t.af.concat(i); } bewaar(); });
document.addEventListener('keydown', e => {
  if (location.hash === '#bord' && B) { if (e.target.closest('button') && e.key === ' ') return; if ([' ', 'ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); bga(1); } else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); bga(-1); } else if (/^p$/i.test(e.key) && B.a[B.i].sec) AC.bpauze(); return; }
  if (e.key === 'Enter' && e.target.id === 'gi') controleer(); if (e.key === 'Enter' && e.target.dataset && e.target.dataset.k != null) AC.kluis(); });
let sleep = null;
app.addEventListener('pointerdown', e => { const c = e.target.closest('.sk'); if (c && !merkDicht.veeg) { sleep = { x: e.clientX, c }; try { c.setPointerCapture(e.pointerId); } catch (x) { /* mag */ } } });
app.addEventListener('pointermove', e => { if (sleep) sleep.c.style.transform = `translateX(${e.clientX - sleep.x}px) rotate(${(e.clientX - sleep.x) / 26}deg)`; });
app.addEventListener('pointerup', e => { if (!sleep) return; const d = e.clientX - sleep.x, b = stap().bakken; sleep.c.style.transform = ''; sleep = null; if (b.length === 2 && Math.abs(d) > 80) leg(b[d < 0 ? 0 : 1][0]); });
app.addEventListener('pointercancel', () => { if (sleep) { sleep.c.style.transform = ''; sleep = null; } });
const kies = () => { clearInterval(klok); if (location.hash === '#docent') docent(); else if (location.hash === '#bord') bord(); else teken(true); };
window.addEventListener('hashchange', kies); kies();
})();
