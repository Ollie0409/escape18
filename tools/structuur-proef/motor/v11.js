  // ===== Route 18 cycli v1.1 begin (concept-afwijking 13, versie 1.1, 23 Dec 2026): only with the lesson fields named below =====
  // ----- Doe het nu (cycli.doe): step 3 of the end screen in this lesson. Version 1.3 has the same idea in 8 minutes (four forms per pupil, v13Step3); here
  // the lesson has 4 minutes for the pair, so each pupil answers with single taps: route (also tussenjaar and weet ik nog niet, which v1.3 lacks), numerus
  // fixus, exam year, the own last day from memory, one action on an official site, then Gedaan or a day. The dates and the past-date rules (v13Reg), the
  // calendar helpers (v13IcsE, v13Fold, v13Day), the QR code and the card are those of v1.3. Nothing is sent or logged: the answers are in run.doe, in
  // this tab only (endSave).
  const DOE = CY && XC.doe && Array.isArray(XC.doe.routes) ? XC.doe : null;
  const DOES = {
    again: 'Opnieuw kiezen', chips: 'Gekozen', year: y => `examen in ${y}`, fix: { ja: 'numerus fixus', nee: 'geen numerus fixus', weet: 'numerus fixus: weet ik niet' },
    lastDay: d => d, ok: 'Goed!', no: 'Niet helemaal.', calAgain: 'Maak het bestand opnieuw', calDone: 'Gemaakt. Open mijn-stap.ics: dan staat het in je agenda.',
    calHelp: 'Een bestand zonder je naam, met een melding vooraf.', qr: 'Liever op je telefoon? Toon de QR-code',
    done: 'Gedaan!', found: 'Dag gevonden', later: 'Ik doe het later', pick: 'Welke dag?', other: 'Of kies zelf een dag', dayL: 'Dag', timeL: 'Hoe laat? (mag leeg)', placeL: 'Waar? (mag leeg)', put: 'Op mijn kaart', need: 'Kies de dag die je vond.', cardN: 'Kaart van leerling 1', dayText: 'Kijk op de site of je je vooraf moet aanmelden.', today: 'vandaag',
    late: d => `Let op: dat is na jouw laatste dag (${d}).`, past: 'Die dag is al voorbij. Kies vandaag of later.', cardH: 'Mijn stap', cardDone: 'gedaan in de les', cardOn: d => `op ${d}`, cardLast: d => `Aanmelden: uiterlijk ${d}`, cardFirst: d => `Eerste aanmelddatum: ${d}`, home: 'Laat deze kaart thuis zien.', homeGo: 'Laat deze kaart thuis zien. Wie gaat er mee?',
    next: 'Nu je maatje', edit: 'Aanpassen', slip: 'Geen tijd meer? Schrijf je stap en je dag op je papieren strookje.', slip2: 'Schrijf je stap en je dag ook op je papieren strookje.', newTab: ' (opent in een nieuw tabblad)', calBtn: 'Zet in mijn agenda', result: 'Uitslag', helped: n => `${n === 1 ? 'leerling' : 'leerlingen'} geholpen bij de eindbaas`
  };
  const doeSt = () => { const r = run(); return r.doe || (r.doe = { n: 0, a: [{}, {}] }); }, doeA = () => { const d = doeSt(); return d.a[d.n] || (d.a[d.n] = {}); };
  const doeStudy = a => a.route === 'hbo' || a.route === 'uni', doeStep = a => DOE.steps[doeStudy(a) && a.fix === 'ja' ? 'fix' : doeStudy(a) && a.fix === 'weet' ? 'weet' : a.route];
  const doeStep_ = a => a.route && doeStep(a).go; // a step that ends in a day: open day, day along, trial day
  const doeAsk = a => !a.route ? 'route' : doeStudy(a) && !a.fix ? 'fix' : !a.year ? 'year' : (a.route === 'mbo' || (doeStudy(a) && a.fix !== 'weet')) && !a.date ? 'date' : '';
  // The own date: { tr (mbo, fix or bach), when, past, today, cal (the day for the calendar, never past, or null), kind }
  function doeInfo(a) {
    const X = X13.transfer || {}, D = X.dates || [], K = X.key || {}, y = Number(a.year), td = v13Today(); if (!y) return null;
    const key = a.route === 'mbo' ? 'mbo' : doeStudy(a) ? (a.fix === 'nee' ? 'bach' : 'fix') : '';
    if (key) { const g = v13Reg({ route: key, year: y }); if (!g) return null;
      if (a.fix === 'weet' && doeStudy(a) && g.past && g.alt) return { tr: 'bach', when: g.alt, past: false, today: +g.alt.dt === +td, cal: g.alt, kind: 'softPast' };
      return { tr: key, when: g.when, past: g.past, today: g.today, cal: !g.past ? g.when : key === 'fix' ? g.next : null, g, kind: a.fix === 'weet' && doeStudy(a) ? 'soft' : 'own' }; }
    const Y = y + (a.route === 'gap' ? 1 : 0), of = k => Object.keys(K).find(x => K[x] === k), all = D.map(d => ({ tr: of(d[0]), w: v13Ymd(Y, d[2]) })).sort((p, q) => p.w.dt - q.w.dt), f = all.find(x => !(x.w.dt < td)) || { tr: all[0].tr, w: v13Ymd(Y + 1, D.find(d => K[all[0].tr] === d[0])[2]) };
    return { tr: f.tr, when: f.w, past: false, today: +f.w.dt === +td, cal: f.w, kind: a.route };
  }
  const doeDay = dt => v13Ymd(dt.getFullYear(), [dt.getMonth() + 1, dt.getDate()]), doeIsoDay = iso => { const [y, m, d] = String(iso).split('-').map(Number); return v13Ymd(y, [m, d]); };
  // ----- the calendar file: the own last day (never one that is past; two weeks and two days before at four in the afternoon) and the day of the step (the
  // day before and the day itself at four). All-day events, no name, no class code; a reminder that would already be past is left out. -----
  function doeEvents(a) {
    const s = doeStep(a), f = doeInfo(a), td = v13Today(), out = []; if (f && f.cal && !(f.cal.dt < td)) { const open = f.kind === 'gap' || f.kind === 'nog';
      out.push({ dt: f.cal.dt, title: (open ? DOE.calOpen : DOE.cal)[f.tr], text: DOE.why[f.tr] + ' Controleer de dag bij de opleiding.', al: [['-P13DT8H', 13], ['-P1DT8H', 1]] }); }
    if (a.state === 'gedaan' && s.go && a.day) { const d = doeIsoDay(a.day).dt; // the day the pupil found: with a time a normal appointment of an hour, else a whole day
      if (!(d < td)) out.push({ dt: d, time: a.time || '', place: a.place || '', title: s.go, text: DOES.dayText + ' ' + doeUrl(s), al: a.time ? [['-P7D', 6], ['-P1D', 0], ['-PT2H', -1]] : [['-P6DT8H', 6], ['-PT8H', 0]] }); }
    if (a.state === 'dag' && a.when) { const d = doeIsoDay(a.when).dt; if (!(d < td)) out.push({ dt: d, title: 'Mijn stap: ' + s.card, text: s.do + ' ' + doeUrl(s), al: [['-PT8H', 0], ['PT16H', -1]] }); }
    return out;
  }
  const doeWhen = x => x.time ? ['DTSTART:' + v13Ymdt(v13Iso(x.dt), x.time), 'DTEND:' + v13End1(v13Iso(x.dt), x.time)] : ['DTSTART;VALUE=DATE:' + v13Day(x.dt), 'DTEND;VALUE=DATE:' + v13Day(new Date(x.dt.getFullYear(), x.dt.getMonth(), x.dt.getDate() + 1))];
  function cyIcs(a) {
    const ev = doeEvents(a); if (!ev.length) return null; const uid = a.uid || (a.uid = LOG.newSession().toLowerCase()), st = new Date(now()).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), td = v13Today();
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Escape 18//Route 18//NL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'].concat(...ev.map((x, i) => { const left = Math.round((x.dt - td) / 864e5);
      return ['BEGIN:VEVENT', `UID:${uid}-${i}@escape18`, 'DTSTAMP:' + st, ...doeWhen(x), 'SUMMARY:' + v13IcsE(x.title), ...(x.place ? ['LOCATION:' + v13IcsE(x.place)] : []), 'DESCRIPTION:' + v13IcsE(x.text), 'TRANSP:TRANSPARENT']
        .concat(...x.al.filter(([, d]) => left > d + 1 || (d < 0 && left > 0)).map(([tr]) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + v13IcsE(x.title), 'TRIGGER:' + tr, 'END:VALARM']), ['END:VEVENT']); }), ['END:VCALENDAR']).map(v13Fold).join('\r\n') + '\r\n';
  }
  function doeSave() {
    const a = doeA(), ics = cyIcs(a); if (!ics) return; const u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' })), x = document.createElement('a');
    x.href = u; x.download = 'mijn-stap.ics'; x.hidden = true; document.body.appendChild(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); a.cal = true; v13Snd('unlock'); render('#cydcal', true); cyLive(DOES.calDone);
  }
  function doeQr(a) { const x = doeEvents(a).slice(-1)[0]; if (!x || !QR) return ''; const M = QR.qr(['BEGIN:VEVENT', 'SUMMARY:' + v13IcsE(x.title), ...doeWhen(x), ...(x.place ? ['LOCATION:' + v13IcsE(x.place)] : []), 'END:VEVENT'].join('\n')), n = M ? M.length + 8 : 0;
    return M ? `<details class="cy-more" id="cydqr"><summary>${esc(DOES.qr)}</summary><div class="v13-qr"><svg viewBox="0 0 ${n} ${n}" role="img" aria-label="${esc(t('v13QrL'))}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${QR.qrPath(M)}" fill="#000"/></svg></div></details>` : ''; }
  // ----- the view -----
  const doeUrl = s => String(s.url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  function doeCard(a, who) {
    const s = doeStep(a), f = doeInfo(a), R = DOE.routes.find(x => x[0] === a.route) || [, ''], open = f && (f.kind === 'gap' || f.kind === 'nog');
    return `<div class="plan-out v13-card cy-doecard" id="cydcard${who}" tabindex="-1"><p class="v13-card-k"><span class="mark" aria-hidden="true">18</span>${esc(DOES.cardH)} · ${esc(R[1])}</p><p class="v13-card-a"><b>${esc(a.state !== 'gedaan' ? s.card : s.go && a.day ? s.go : s.done)}</b></p>
      <p class="v13-card-d">${a.state !== 'gedaan' ? esc(DOES.cardOn(doeIsoDay(a.when).txt)) : s.go && a.day ? esc(doeIsoDay(a.day).txt + (a.time ? ', ' + a.time.replace(':', '.') + ' uur' : '')) : `✓ ${esc(DOES.cardDone)}`}</p>${a.state === 'gedaan' && s.go && a.day && a.place ? `<p class="v13-card-d cy-place">${esc(a.place)}</p>` : ''}${f && f.cal ? `<p class="v13-card-x">${esc((open ? DOES.cardFirst : DOES.cardLast)(f.cal.txt))}${open ? ` (${esc(DOE.short[f.tr])})` : ''}</p>` : ''}<p class="v13-card-x cy-url">${esc(doeUrl(s))}</p><p class="v13-card-h">${esc(s.go ? DOES.homeGo : DOES.home)}</p></div>`;
  }
  function doeDate(a) {
    const f = doeInfo(a), P = (X13.transfer || {}).past || {}, K = (X13.transfer || {}).key || {}; if (!f) return '';
    const hint = f.today ? ' ' + t('v13TrToday') : f.when.we && !f.past ? ' ' + t('v13TrWeekend') : '', big = `<p class="cy-doeday"><b>${esc(f.when.txt)}</b>${esc(hint)}</p>`;
    if (f.kind !== 'own') return `<div class="cy-doedate" id="cyddate" tabindex="-1"><p>${esc({ soft: DOE.softH, softPast: DOE.softPast, gap: DOE.gapH, nog: DOE.nogH }[f.kind])}</p>${big}${f.kind === 'gap' || f.kind === 'nog' ? `<p>${esc(DOE.why[f.tr])}</p>` : ''}</div>`;
    const ok = a.date === K[f.tr], fb = `<p><b>${esc(ok ? DOES.ok : DOES.no)}</b> ${esc(DOE.why[f.tr])}</p>`;
    return `<div class="cy-doedate ${ok && !f.past ? 'ok' : 'no'}" id="cyddate" tabindex="-1">${fb}${!f.past ? `<p class="cy-doeday"><b>${esc(DOES.lastDay(f.when.txt))}</b>${esc(hint)}</p>`
      : `<p class="cy-doeday"><b>${esc(v13Fill(P.h, { d: f.when.txt }))}</b></p><p>${esc(v13Fill(P[f.tr], { n: f.g.next.txt }))}${f.g.alt && P.alt ? ' ' + esc(v13Fill(P.alt, { m: f.g.alt.txt })) : ''}</p>`}</div>`;
  }
  const doeOpts = (k, opts, cur, small) => `<div class="cy-doeopts${small ? ' small' : ''}">${opts.map(([v, x]) => `<button type="button" class="cy-opt" data-doe="${k}" data-v="${esc(v)}"${cur == null ? '' : ` aria-pressed="${String(cur) === String(v)}"`}>${esc(x)}</button>`).join('')}</div>`;
  function doePicks(a) { // three quick days, none after the own last day
    const td = v13Today(), f = doeInfo(a), last = f && f.kind === 'own' && !f.past ? f.when.dt : null, add = n => new Date(td.getFullYear(), td.getMonth(), td.getDate() + n), sat = (6 - td.getDay() + 7) % 7 || 7;
    return [0, sat, sat === 7 ? 3 : 7].map(add).filter(d => !last || d <= last).map(d => [v13Iso(d), +d === +td ? DOES.today : doeDay(d).txt.replace(/ \d{4}$/, '')]);
  }
  function doeBody(a) {
    const X = X13.transfer || {}, q = doeAsk(a);
    if (q) return `<h2 class="cy-doeq" id="cydq" tabindex="-1">${esc({ route: DOE.qRoute, fix: DOE.qFix, year: DOE.qYear, date: DOE.qDate }[q])}</h2>${q === 'fix' ? `<p class="cy-sub">${esc(DOE.fixHelp)}</p>` : ''}${doeOpts(q, q === 'route' ? DOE.routes : q === 'fix' ? DOE.fix : q === 'year' ? (X.years || []).map(y => [String(y), String(y)]) : (X.dates || []).map(d => [d[0], d[1]]))}`;
    const s = doeStep(a);
    const days = a.state === 'dag' ? `<div class="cy-doepick"><p id="cydpick" tabindex="-1"><b>${esc(DOES.pick)}</b></p>${doeOpts('when', doePicks(a), a.when || '', true)}<label class="cy-doeown" for="cydwhen">${esc(DOES.other)} <input type="date" id="cydwhen" min="${v13Iso(v13Today())}" max="2030-12-31" value="${esc(a.when || '')}" autocomplete="off"></label>${a.err ? `<p class="err" role="alert" id="cyderr" tabindex="-1">${esc(DOES.past)}</p>` : ''}</div>` : '';
    const found = s.go && a.state === 'gedaan' ? `<form class="cy-doepick cy-found" data-doeform="day" novalidate><p id="cydpick" tabindex="-1"><b>${esc(DOES.pick)}</b></p><label class="cy-doeown" for="cydday">${esc(DOES.dayL)} <input type="date" id="cydday" min="${v13Iso(v13Today())}" max="2030-12-31" value="${esc(a.day || '')}" autocomplete="off"></label>
      <label class="cy-doeown" for="cydtime">${esc(DOES.timeL)} <input type="time" id="cydtime" value="${esc(a.time || '')}" autocomplete="off"></label><label class="cy-doeown" for="cydplace">${esc(DOES.placeL)} <input type="text" id="cydplace" maxlength="60" autocomplete="off" spellcheck="false" value="${esc(a.place || '')}"></label>${a.err ? `<p class="err" role="alert" id="cyderr" tabindex="-1">${esc(a.err === 'past' ? DOES.past : DOES.need)}</p>` : ''}<div class="row"><button type="submit" class="btn esc-go" id="cydput">${esc(DOES.put)}</button></div></form>` : '';
    return `<ol class="cy-doe"><li><h2>${esc(DOE.calH)}</h2>${doeDate(a)}</li>
      <li><h2>${esc(DOE.doH)}</h2><p class="cy-doedo">${esc(s.do)}</p><p class="cy-url"><a class="btn" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" id="cydurl">${esc(doeUrl(s))}<span class="sr">${esc(DOES.newTab)}</span></a></p></li>
      <li><h2>${esc(DOE.okH)}</h2>${doeOpts('state', [['gedaan', s.go ? DOES.found : DOES.done], ['dag', DOES.later]], a.state || '')}${days}${found}</li></ol>`;
  }
  function cyDoeView(r) {
    const d = doeSt(), a = doeA(), q = doeAsk(a), made = a.made && !q, chips = [a.route ? (DOE.routes.find(x => x[0] === a.route) || [, ''])[1] : '', a.fix && doeStudy(a) ? DOES.fix[a.fix] : '', a.year ? DOES.year(a.year) : ''].filter(Boolean);
    const other = d.a.map((x, i) => x && x.made && i !== d.n ? made ? doeCard(x, i + 1) : `<details class="cy-more"><summary>${esc(DOES.cardN)}</summary>${doeCard(x, i + 1)}</details>` : '').join(''); // the card of the other pupil: folded while this one works, open again next to the own card
    const f = made ? doeInfo(a) : null, day = a.state === 'dag' ? a.when : doeStep_(a) && a.day, late = made && day && f && f.kind === 'own' && !f.past && day > v13Iso(f.when.dt);
    const nx = d.n === 0 && !(d.a[1] || {}).made, ev = made && doeEvents(a).length;
    const main = made ? `${late ? `<p class="cy-doelate" id="cydlate"><b>${esc(DOES.late(f.when.txt))}</b></p>` : ''}${ev ? `<div class="row"><button type="button" class="btn${a.cal ? ' ghost' : ' esc-go'}" data-doe="cal" id="cydcal">${esc(a.cal ? DOES.calAgain : DOES.calBtn)}</button>${nx ? `<button type="button" class="btn${a.cal ? ' esc-go' : ''}" data-doe="next" id="cydnext">${esc(DOES.next)}</button>` : ''}</div><p class="note" id="cydcaln">${a.cal ? '✓ ' + esc(DOES.calDone) : esc(DOES.calHelp)}</p>${doeQr(a)}` : nx ? `<div class="row"><button type="button" class="btn esc-go" data-doe="next" id="cydnext">${esc(DOES.next)}</button></div>` : ''}
      <div class="row"><button class="btn ghost small" data-act="print-plan">${esc(t('v13PlanPrint'))}</button><button type="button" class="btn ghost small" data-doe="edit">${esc(DOES.edit)}</button></div>`
      : `${chips.length && !q ? `<p class="cy-doechips"><span class="sr">${esc(DOES.chips)}: </span>${chips.map(x => `<span>${esc(x)}</span>`).join('')}<button type="button" class="btn ghost small" data-doe="again">${esc(DOES.again)}</button></p>` : ''}${doeBody(a)}`;
    const take = `<details class="card esc-wide esc-take v13-take"><summary>${esc(t('v13TakeH'))}</summary><ul>${L.rooms.filter(R => remText(R)).map(R => `<li>${esc(remText(R))}</li>`).join('')}</ul></details>`;
    return `<h1 class="esc-won v13-steph" tabindex="-1" id="v13endh">${esc(DOE.h)}</h1><p class="cy-doewho"><b id="cydwho">${esc(DOE.who[d.n])}</b> ${!made ? esc(DOE.lead[d.n]) : ''}</p>
      <section class="card esc-wide print-me cy-doebox" aria-labelledby="v13endh">${made ? doeCard(a, d.n + 1) + main + other : main + other}</section><p class="note" id="cydslip">${esc(made ? DOES.slip2 : DOES.slip)}</p><p class="note v13-local">${esc(t('v13Local'))}</p>${take}${logActive() ? '' : `<div class="row"><button class="btn ghost" data-act="restart">${t('restart')}</button></div>`}${SPEELTEST ? playCard(r) : ''}`;
  }
  function doeMade() { const a = doeA(), id = '#cydcard' + (doeSt().n + 1); a.err = ''; a.cal = false; a.made = true; v13Snd('unlock'); render(id, true); inView(id); } // one tap on Gedaan or on a day finishes the step
  document.addEventListener('click', e => {
    if (!DOE || S.view !== 'win' || !S.run) return; const b = e.target.closest && e.target.closest('[data-doe]'); if (!b) return; const k = b.dataset.doe, v = b.dataset.v, d = doeSt(), a = doeA();
    if (k === 'cal') return doeSave();
    if (k === 'again') { d.a[d.n] = {}; // also the exam year
       return render('#cydq', true); }
    if (k === 'next') { d.n = 1; if (!d.a[1].year && d.a[0].year) d.a[1].year = d.a[0].year; /* the same class, so the same exam year; Opnieuw kiezen changes it */ render('#v13endh'); return inView('#cydwho'); }
    if (k === 'edit') { a.made = false; return render('#cyddate', true); }
    if (k === 'state') { a.state = v; a.err = ''; if (v === 'gedaan' && !doeStep_(a)) return doeMade(); render('#cydpick', true); return inView('.cy-doepick'); }
    if (k === 'when') { a.when = v; return doeMade(); }
    if (['route', 'fix', 'year', 'date'].includes(k)) { a[k] = v; if (k === 'date') v13Snd(v === ((X13.transfer || {}).key || {})[(doeInfo(a) || {}).tr] ? 'right' : 'wrong'); const q = doeAsk(a); render(q ? '#cydq' : '#cyddate', true); return inView(q ? '#cydq' : '#cyddate'); }
  });
  document.addEventListener('change', e => { const x = e.target; if (!DOE || S.view !== 'win' || !S.run || !x || x.id !== 'cydwhen') return; const a = doeA(), v = String(x.value || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    if (v < v13Iso(v13Today())) { a.when = ''; a.err = 'past'; return render('#cyderr', true); } a.when = v; doeMade(); });
  // Bug 6: the day the pupil found (date; time and place may stay empty). Only in this tab, on the card and in the calendar file.
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('form[data-doeform]'); if (!f || !DOE || S.view !== 'win' || !S.run) return; e.preventDefault(); const a = doeA(), g = q => String((f.querySelector(q) || {}).value || '').trim();
    const v = g('#cydday'), tm = g('#cydtime'); a.time = /^\d{2}:\d{2}$/.test(tm) ? tm : ''; a.place = g('#cydplace').replace(/\s+/g, ' ').slice(0, 60); a.day = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
    if (!a.day || a.day < v13Iso(v13Today())) { a.err = a.day ? 'past' : 'need'; a.day = ''; return render('#cyderr', true); } doeMade(); });
  // ----- step 1 of the end screen, short: the feedback and the class points in one look, the result of the pair folded under it. Every pair, also the slowest,
  // has sent its feedback before the class minute at 35:00 (time model of run-les.mjs). The parts are those of v1.3. -----
  function cyStep1(r) {
    const h = r.helped || 0; if (r.wr && r.wr.on && RIJ) return `<h1 class="esc-won v13-steph sr" tabindex="-1" id="v13endh">${esc(RIJ.h)}</h1><section class="card esc-wide">${cyRijHtml()}</section><p class="note" id="cyhelp"><b>${h}</b> ${esc(DOES.helped(h))}</p>`;
    const full = v13Step1(r), box = document.createElement('div'); box.innerHTML = full; const take = q => { const e = box.querySelector(q); if (!e) return ''; e.remove(); return e.outerHTML; };
    const fb = take('.v13-fb'); take('#v13klas'); take('h1'); take('#stopnote');
    const klas = `<section class="card esc-wide v13-klas" id="cyhelp"><p class="v13-klasn"><b>${h}</b><span>${esc(DOES.helped(h))}</span></p></section>`;
    return `<h1 class="esc-won v13-steph" tabindex="-1" id="v13endh">${esc(r.stopped === 'skip' ? t('roomsDone') : t('won'))}</h1><div class="v13-cols"><div class="v13-col">${fb || ''}</div><div class="v13-col">${klas}${RIJ && (r.fb.sent || !logActive()) ? cyRijIn(r) : ''}<details class="card esc-wide cy-uitslag" id="cyuitslag"><summary>${esc(DOES.result)}</summary>${box.innerHTML}</details></div></div>`;
  }
  // ----- the sprint of the boss (v1.3: v13Dbl): in this lesson a wrong answer in the sprint also costs what a right one would give, so a guess never pays:
  // true or false by chance is right half the time, and then the points cancel out while the clock still loses 15 seconds. The score never goes below 0. -----
  function cyLose() { BS.streak++; const m = bossMult(); BS.streak--; const x = v13Dbl() ? Math.min(BS.score, (BOSS.points || 10) * m * 2) : 0; BS.score -= x; BS.lost = x; } // m: the bonus that a right answer would have had now
  // The rules of the boss in short lines (the engine has more; a slow pair needs a minute and a half to read them)
  const CYB = { bxRuleCap: a => `Goed: ${a} seconden erbij en punten.`, bxRules: (a, b, c) => ['', `Fout: ${b} of ${c} seconden eraf. Gokken loont niet.`, ''], bxRuleForms: 'Onderweg: een nepmail, een tijdlijn en een schuif.', bxCalc: (b, p, x, tot) => `${tot} seconden: ${b}, plus ${p} per ster.`, bxNoRec: '', bxSkip: () => BS && BS.plays ? 'De tijd is om. Jullie score blijft staan.' : 'De tijd is om. Door naar het eindscherm.', bxOpenLine: () => 'Eerst de eindcheck. Daarna de eindbaas.', v13ShortL: 'Korte versie: één puzzel.', pfbTitle: 'Jullie mening', v12Kast: 'Op de kast:',
    v13DblRule: s => `Eindsprint, de laatste ${s} seconden: goed telt dubbel. Fout? Dan gaan die punten eraf.` };
  const cyT11 = t1 => (k, ...a) => Object.prototype.hasOwnProperty.call(CYB, k) ? (typeof CYB[k] === 'function' ? CYB[k](...a) : CYB[k]) : t1(k, ...a);
  if (CY) t = cyT11(t);
  // B5 and C6: the queue of the boss. A pair that played mission 4 short gets the short questions first (eight and more in the time it has); every pair
  // meets the two-rule question (cycli.eindbaas.regel2) among its first three on the first play. The pools, the balance and the seed are those of v1.3.
  function cyOrder() { const E = XC.eindbaas, x = (run().cyRes || [])[XC.missions.length - 1]; if (E) BOSS.order = !x || x.half || x.short ? E.kort : E.std; }
  function cySeq(q) { const E = XC.eindbaas, it = E && BOSS.items.find(x => x.id === E.regel2); if (!CY || !it || (BS && BS.plays)) return q; let at = q.findIndex(x => x.id === it.id);
    if (at < 0) { at = q.findIndex(x => x.type === it.type && x.answer === it.answer); if (at < 0) return q; q[at] = it; }
    if (at > 2) { const j = [1, 2, 0].find(i => q[i] && q[i].type === it.type); if (j != null) { const k = q[j]; q[j] = q[at]; q[at] = k; } } return q; }
  // ----- De wachtrij (v1.3, v13.queue), C5: new pupils made on the page, for a pair with time left: after the extra work of a mission and on step 1 of the
  // end screen. After case 1 and 2 only the rule about diplomas (two buttons), later diploma and date (five). A right answer goes on at once, a wrong one waits
  // with the rule. The row in a row counts. Nothing is sent, no stars.
  const RIJ = CY && XC.wachtrij && Array.isArray(XC.wachtrij.goals) ? XC.wachtrij : null, RIJT = { row: 'op rij', best: (n, k) => `Beste reeks: ${n}${k ? ' (' + k + ')' : ''}.`, next: (n, k) => `Vanaf ${n} op rij: ${k}.`, go: 'Volgende leerling' };
  const rijKort = () => S.view === 'mis' && run().ri < 2, rijRank = n => RIJ.ranks.reduce((k, [m, x]) => n >= m ? x : k, '');
  function rijMake(prev) {
    const X = RIJ, kort = rijKort(), K = X.kort, pick = a => a[Math.floor(Math.random() * a.length)], A = kort ? K.answers : X.answers, G = kort ? X.goals.filter(g => K.goals.includes(g[0])) : X.goals, want = pick(A)[0]; let it = null;
    for (let i = 0; i < 400; i++) { const dip = pick(X.dips), g = pick(G), dt = pick(X.dates), D = ((X13.transfer || {}).dates || []).find(x => x[0] === g[2]); if (X.skip.some(([a, b]) => a === dip[0] && b === g[0]) || !D) continue;
      const fits = g[3].includes(dip[0]), late = dt[1][0] > D[2][0] || (dt[1][0] === D[2][0] && dt[1][1] > D[2][1]), a = !fits ? 'om' : kort ? 'ja' : late ? 'laat' : g[2], who = pick(X.names);
      it = { a, who, q: `${who} ${dip[1]}. ${who} kiest ${kort ? K.text[g[0]] : g[1]}. ${kort ? K.q : `Vandaag is het ${dt[0]}.`}`, why: a === 'om' ? X.why.om[dip[0]] || '' : kort ? K.why[dip[0]] : X.why[g[2]], kort };
      if (a === want && (!prev || who !== prev.who)) break; }
    return it;
  }
  function rijGo() { const r = run(); r.wr = Object.assign({ best: 0, n: 0, ok: 0 }, r.wr, { on: true, row: 0, last: null, hold: false, it: rijMake() }); if (S.view === 'mis') { r.cy.ph = 'rij'; r.cy.last = null; } render('#cyrijq'); inView('#cyrijq'); }
  function rijAns(v) { const w = run().wr; if (!w || !w.on || w.hold || !w.it) return; const ok = w.it.a === v; w.n++; w.last = { ok, why: w.it.why, v }; v13Snd(ok ? 'right' : 'wrong');
    if (ok) { w.ok++; w.row++; w.best = Math.max(w.best, w.row); w.it = rijMake(w.it); } else { w.row = 0; w.hold = true; } render(ok ? '#cyrijq' : '#cyrijnext', true); if (!ok) inView('#cyrijnext'); }
  const cyRijIn = r => `<section class="cy-turbo cy-rijc"><p><b>${esc(RIJ.h)}.</b> ${esc(RIJ.lead)}${r.wr && r.wr.best ? ' ' + esc(RIJT.best(r.wr.best, rijRank(r.wr.best))) : ''}</p><button type="button" class="btn" data-rij="open" id="cyrijgo">${esc(RIJ.go)}</button></section>`;
  const cyRijCard = c => RIJ && !c.timeUp && (c.turbo === 'done' || (c.short && (c.rc || !cyM().recall))) ? cyRijIn(run()) : '';
  function cyRijHtml() {
    const w = run().wr, it = w.it, A = it.kort ? RIJ.kort.answers : RIJ.answers, nx = RIJ.ranks.find(([m]) => w.best < m), fb = w.last ? `<div class="cy-fb ${w.last.ok ? 'ok' : 'no'}" id="cyrijfb" role="status"><p><b>${esc(w.last.ok ? CYS.ok : CYS.no)}</b> ${esc(w.last.why)}</p></div>` : '';
    return `<div class="cy-rijh"><p class="cy-turbok">${esc(RIJ.h)}</p><p class="cy-rijn"><b id="cyrijn">${w.row}</b> ${esc(RIJT.row)}</p><p class="note">${esc(w.best ? RIJT.best(w.best, rijRank(w.best)) : '')}${nx ? ' ' + esc(RIJT.next(nx[0], nx[1])) : ''}</p></div>${w.last && w.last.ok ? fb : ''}
      <h2 class="cy-h2" id="cyrijq" tabindex="-1">${esc(it.q)}</h2><div class="cy-opts" role="group" aria-label="${t('answers')}">${A.map(([v, x], i) => `<button type="button" class="cy-opt${w.hold && v === it.a ? ' v13-good' : ''}" data-rija="${esc(v)}"${w.hold ? ' disabled' : ''}><span class="cy-kn" aria-hidden="true">${i + 1}</span> ${esc(x)}</button>`).join('')}</div>
      ${w.hold ? fb : ''}<div class="row">${w.hold ? `<button type="button" class="btn esc-go" data-rij="next" id="cyrijnext">${esc(RIJT.go)}</button>` : ''}<button type="button" class="btn ghost" data-rij="stop" id="cyrijstop">${esc(RIJ.stop)}</button></div>${it.kort ? '' : `<p class="note">${esc(RIJ.note)}</p>`}`;
  }
  const rijOn = () => !!RIJ && !!S.run && (S.view === 'win' || S.view === 'mis') && !!(S.run.wr && S.run.wr.on);
  document.addEventListener('click', e => { if (!RIJ || !S.run || (S.view !== 'win' && S.view !== 'mis') || !e.target.closest) return; const a = e.target.closest('[data-rija]'), b = e.target.closest('[data-rij]');
    if (a && !a.disabled) return rijAns(a.dataset.rija); if (!b) return; const k = b.dataset.rij, w = S.run.wr;
    if (k === 'open' && (S.view === 'win' || (run().cy && run().cy.ph === 'open' && !run().cy.timeUp))) return rijGo();
    if (k === 'next' && w && w.on) { w.hold = false; w.last = null; w.it = rijMake(w.it); render('#cyrijq', true); return inView('#cyrijq'); }
    if (k === 'stop' && w) { w.on = false; w.hold = false; if (S.view === 'mis') { run().cy.ph = 'open'; return render('#cyh2'); } render('#v13endh'); } });
  document.addEventListener('keydown', e => { if (!rijOn() || S.run.wr.hold || e.ctrlKey || e.metaKey || e.altKey || !/^[1-5]$/.test(e.key)) return; const it = S.run.wr.it, x = (it.kort ? RIJ.kort.answers : RIJ.answers)[Number(e.key) - 1]; if (x) { e.preventDefault(); rijAns(x[0]); } });
  // ----- E1: read aloud and two words explained. Read aloud uses a Dutch voice that is on the device itself (localService), as in Leeshulp of the engine: never a
  // voice service on the internet. Without such a voice there is no button. One button per card, in the same place; a second tap stops it. -----
  let cyVoice = null, cySaying = false; const cySyn = () => window.speechSynthesis;
  function cyVoices() { try { const v = cySyn() ? cySyn().getVoices() : []; cyVoice = v.find(x => /^nl/i.test(x.lang) && x.localService) || null; } catch (e) { cyVoice = null; } document.querySelectorAll('.cy-say').forEach(b => { b.hidden = !cyVoice; }); }
  function cySayStop() { if (!cySaying) return; cySaying = false; try { cySyn().cancel(); } catch (e) { /* no speech here */ } document.querySelectorAll('.cy-say').forEach(b => { b.textContent = CYS.say; b.setAttribute('aria-pressed', 'false'); }); }
  function cySayText() { // the first card of a task: the whole task; a next card: only that card and its choices
    const box = app.querySelector('.cy-mis'); if (!box) return ''; const c = run().cy, St = c.ph === 'step' || c.ph === 'turbo' ? cyStep() : null, s = St ? cyS(St.id) : null, deck = box.querySelector('.vf'), only = deck && s && s.i > 0, out = [], took = [];
    (only ? deck : box).querySelectorAll('h2,h3,p,li,.cy-opt,.cy-line,.vf-b,.cy-kb,.vl-card,[id^="cylc-"]').forEach(el => { if (el.closest('.cy-tools:not(.words),.cy-steps,.vf-hint,[aria-hidden="true"],.sr,.note') || !el.getClientRects().length || took.some(x => x.contains(el))) return; const b = el.closest('button'); if (b && b !== el && !el.matches('.cy-lt')) return; took.push(el);
      const k = el.cloneNode(true); k.querySelectorAll('[aria-hidden="true"],.sr').forEach(x => x.remove()); const x = (k.textContent || '').replace(/\s+/g, ' ').trim(); if (x) out.push(/[.!?:]$/.test(x) ? x : x + '.'); });
    return out.join(' ');
  }
  function cySay() {
    if (cySaying) return cySayStop(); const x = cyVoice ? cySayText() : ''; if (!x) return; const P = x.match(/[^.!?]+[.!?]*\s*/g) || [x]; cySyn().cancel(); cySaying = true;
    document.querySelectorAll('.cy-say').forEach(b => { b.textContent = CYS.sayStop; b.setAttribute('aria-pressed', 'true'); });
    P.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p.trim()); u.voice = cyVoice; u.lang = cyVoice.lang; u.rate = .95; if (i === P.length - 1) u.onend = u.onerror = cySayStop; cySyn().speak(u); });
  }
  function cyTools(c, body) {
    if (c.ph === 'open' || c.ph === 'half' || c.ph === 'clue') return ''; const W = XC.woorden || {}, txt = String(body).replace(/<[^>]+>/g, ' '), ws = Object.keys(W).filter(k => k[0] !== '_' && new RegExp(k, 'i').test(txt)), on = ws.includes(c.word) ? c.word : '';
    return `<div class="cy-tools"><button type="button" class="btn ghost small cy-say" data-cy="say" aria-pressed="false"${cyVoice ? '' : ' hidden'}>${esc(CYS.say)}</button>${ws.map(k => `<button type="button" class="btn ghost small" data-cy="word" data-v="${esc(k)}" aria-expanded="${k === on}">${esc(CYS.word(k))}</button>`).join('')}</div>${on ? `<p class="cy-wordx" id="cywordx" role="status"><b>${esc(on)}:</b> ${esc(W[on])}</p>` : ''}`;
  }
  if (CY && window.speechSynthesis) { cyVoices(); try { cySyn().addEventListener('voiceschanged', cyVoices); } catch (e) { cySyn().onvoiceschanged = cyVoices; } setTimeout(cyVoices, 1500); window.addEventListener('pagehide', cySayStop); }
  // C3: the teacher's one button for sound on the laptops stands on the board (Klaarzetten). It puts geluid=1 in the QR code and the link: then the sounds of
  // this page start on. The pair can still switch them off with Geluid. Without it: off, as before.
  if (CY && params.get('geluid') === '1') v13SndOn = true;
  // ----- the teacher screen (bug 4): no second class timer and no text that says the screens do not stop by themselves -----
  function cyTimerBlock() {
    return `<section class="t-card cy-tclock" id="cytclock" aria-labelledby="cytclockh"><h2 id="cytclockh">${esc(CYS.tClockH)}</h2>${CYS.tClockText.map(x => `<p>${esc(x)}</p>`).join('')}
      ${T.code && T.share === true ? `<div class="row"><button class="btn ghost" data-act="t-stop" id="tstop" aria-pressed="${T.stopped}">${esc(T.stopped ? CYS.tResUndo : CYS.tResBtn)}</button></div>` : ''}</section>`;
  }
  if (CY) window.E18_CYCLI11 = Object.freeze({ doe: () => JSON.parse(JSON.stringify((S.run && S.run.doe) || null)), info: a => { const f = DOE && doeInfo(a); return f && { tr: f.tr, kind: f.kind, past: f.past, when: f.when.txt, cal: f.cal ? v13Iso(f.cal.dt) : null }; }, ics: a => DOE ? cyIcs(Object.assign({}, a)) : null, rij: () => S.run && S.run.wr && S.run.wr.it ? S.run.wr.it.a : null, voice: () => !!cyVoice, sayText: () => cySayText(), klasOk: k => cyKlasOk(k), makeKlas: nee => cyMakeKlas(nee ? LOG.newNoLogCode : LOG.newClassCode), snd: () => v13SndOn, seq: () => BS && BS.seq ? BS.seq.map(x => [x.type, x.id || '']) : null, dbl: () => v13Dbl(), helped: () => { const e = document.querySelector('#cyhelp b'); return e ? Number(e.textContent) : null; } }); // tests only; nothing is sent
  // ===== Route 18 cycli v1.1 end =====
