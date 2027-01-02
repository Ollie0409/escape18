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
    late: d => `Let op: dat is na jouw laatste dag (${d}).`, past: 'Die dag is al voorbij. Kies vandaag of later.', cardH: 'Mijn stap', cardDone: 'in de les', cardStep: 'Dag van mijn stap:', cardLast: d => `Aanmelden: uiterlijk ${d}`, cardFirst: d => `Eerste aanmelddatum: ${d}`, cardAlt: d => `Andere bachelor, zonder numerus fixus: uiterlijk ${d}`, home: 'Laat deze kaart thuis zien.', homeGo: 'Laat deze kaart thuis zien. Wie gaat er mee?',
    next: 'Nu je maatje', edit: 'Aanpassen', slip: 'Geen tijd meer? Schrijf je stap en je dag op je papieren strookje.', slip2: 'Schrijf je stap en je dag ook op je papieren strookje.', newTab: ' (opent in een nieuw tabblad)', calBtn: 'Zet in mijn agenda', result: 'Uitslag', letter: 'Jullie letter:', fbH: 'Hoe was het?', dank: 'Bedankt!', geredH: g => `Jullie hielden ${g} bij de leerlingen.`
  };
  const doeSt = () => { const r = run(); return r.doe || (r.doe = { n: 0, a: [{}, {}] }); }, doeA = () => { const d = doeSt(); return d.a[d.n] || (d.a[d.n] = {}); };
  const doeStudy = a => a.route === 'hbo' || a.route === 'uni', doeStep = a => DOE.steps[doeStudy(a) && a.fix === 'ja' ? 'fix' : doeStudy(a) && a.fix === 'weet' ? 'weet' : a.route];
  // the day of the own step (grade 1.3b, bug 6): the day of the open day that the pupil found, or the day chosen for the step; never the last day to apply
  const doeZelf = a => a.state === 'gedaan' && doeStep(a).go ? a.day : a.when;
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
    if ((a.state === 'dag' || a.state === 'al' || (a.state === 'gedaan' && !s.go)) && a.when) { const d = doeIsoDay(a.when).dt, al = a.state === 'al'; if (!(d < td)) out.push({ dt: d, title: 'Mijn stap: ' + (al ? DOE.al.card : a.state === 'gedaan' ? s.next : s.card), text: al ? DOE.al.card : (a.state === 'gedaan' ? s.next + '.' : s.do) + ' ' + doeUrl(s), al: [['-PT8H', 0], ['PT16H', -1]] }); }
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
    return `<div class="plan-out v13-card cy-doecard" id="cydcard${who}" tabindex="-1"><p class="v13-card-k"><span class="mark" aria-hidden="true">18</span>${esc(DOES.cardH)} · ${esc(R[1])}</p><p class="v13-card-a"><b>${esc(a.state === 'al' ? DOE.al.card : a.state !== 'gedaan' ? s.card : s.go ? s.go : s.next)}</b></p>
      <p class="v13-card-d" id="cydstap"><small>${esc(DOES.cardStep)}</small> ${esc(a.state === 'gedaan' && s.go ? doeIsoDay(a.day).txt + (a.time ? ', ' + a.time.replace(':', '.') + ' uur' : '') : doeIsoDay(a.when).txt)}</p>${a.state === 'gedaan' && !s.go ? `<p class="v13-card-x">✓ ${esc(s.done)}, ${esc(DOES.cardDone)}</p>` : ''}${a.state === 'gedaan' && s.go && a.place ? `<p class="v13-card-d cy-place">${esc(a.place)}</p>` : ''}${f && f.cal ? `<p class="v13-card-x">${esc((open ? DOES.cardFirst : DOES.cardLast)(f.cal.txt))}${open ? ` (${esc(DOE.short[f.tr])})` : ''}</p>` : ''}${f && f.past && f.g && f.g.alt ? `<p class="v13-card-x" id="cydalt">${esc(DOES.cardAlt(f.g.alt.txt))}</p>` : ''}${a.state === 'al' ? '' : `<p class="v13-card-x cy-url">${esc(doeUrl(s))}</p>`}<p class="v13-card-h${a.seen ? ' cy-gezien' : ''}">${a.seen ? '✓ ' + esc(DOE.zien.gezien) : esc(s.go ? DOES.homeGo : DOES.home)}</p></div>`;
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
  function doePicks(a) { // quick days, none after the own last day
    const td = v13Today(), f = doeInfo(a), last = f && f.kind === 'own' && !f.past ? f.when.dt : null, add = n => new Date(td.getFullYear(), td.getMonth(), td.getDate() + n), sat = (6 - td.getDay() + 7) % 7 || 7;
    const D = [...new Set(a.state === 'dag' ? [0, sat, sat === 7 ? 3 : 7] : [1, sat, 7])].map(add), op = D.filter(d => !last || d <= last); // a next step is not for today,
    if (last && !op.length) op.push(add(0)); // except when today is the own last day
    return (op.length ? op : D).map(d => [v13Iso(d), +d === +td ? DOES.today : doeDay(d).txt.replace(/ \d{4}$/, '')]);
  }
  function doeBody(a) {
    const X = X13.transfer || {}, q = doeAsk(a);
    if (q) return `<h2 class="cy-doeq" id="cydq" tabindex="-1">${esc({ route: DOE.qRoute, fix: DOE.qFix, year: DOE.qYear, date: DOE.qDate }[q])}</h2>${q === 'fix' ? `<p class="cy-sub">${esc(DOE.fixHelp)}</p>` : ''}${doeOpts(q, q === 'route' ? DOE.routes : q === 'fix' ? DOE.fix : q === 'year' ? (X.years || []).map(y => [String(y), String(y)]) : (X.dates || []).map(d => [d[0], d[1]]))}`;
    const s = doeStep(a);
    const na = a.state === 'gedaan' && !s.go, days = a.state === 'dag' || a.state === 'al' || na ? `<div class="cy-doepick"><p id="cydpick" tabindex="-1">${na ? `${esc(DOE.zien.volgende)} <b>${esc(s.next)}.</b><br>` : ''}<b>${esc(a.state === 'al' ? DOE.al.h : a.kies ? DOE.zien.kies : na ? DOE.zien.dag : DOES.pick)}</b></p>${doeOpts('when', doePicks(a), a.when || '', true)}<label class="cy-doeown" for="cydwhen">${esc(DOES.other)} <input type="date" id="cydwhen" min="${v13Iso(v13Today())}" max="2030-12-31" value="${esc(a.when || '')}" autocomplete="off"></label>${a.err ? `<p class="err" role="alert" id="cyderr" tabindex="-1">${esc(DOES.past)}</p>` : ''}</div>` : '';
    const found = s.go && a.state === 'gedaan' ? `<form class="cy-doepick cy-found" data-doeform="day" novalidate><p id="cydpick" tabindex="-1"><b>${esc(DOES.pick)}</b></p><label class="cy-doeown" for="cydday">${esc(DOES.dayL)} <input type="date" id="cydday" min="${v13Iso(v13Today())}" max="2030-12-31" value="${esc(a.day || '')}" autocomplete="off"></label>
      <label class="cy-doeown" for="cydtime">${esc(DOES.timeL)} <input type="time" id="cydtime" value="${esc(a.time || '')}" autocomplete="off"></label><label class="cy-doeown" for="cydplace">${esc(DOES.placeL)} <input type="text" id="cydplace" maxlength="60" autocomplete="off" spellcheck="false" value="${esc(a.place || '')}"></label>${a.err ? `<p class="err" role="alert" id="cyderr" tabindex="-1">${esc(a.err === 'past' ? DOES.past : DOES.need)}</p>` : ''}<div class="row"><button type="submit" class="btn esc-go" id="cydput">${esc(DOES.put)}</button></div></form>` : '';
    return `<ol class="cy-doe"><li><h2>${esc(DOE.calH)}</h2>${doeDate(a)}</li>
      <li><h2>${esc(DOE.doH)}</h2><p class="cy-doedo">${esc(s.do)}</p><p class="cy-url"><a class="btn" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" id="cydurl">${esc(doeUrl(s))}<span class="sr">${esc(DOES.newTab)}</span></a></p></li>
      <li><h2>${esc(DOE.okH)}</h2>${doeOpts('state', [['gedaan', s.go ? DOES.found : DOES.done], ['dag', DOES.later], ['al', DOE.al.knop]], a.state || '')}${days}${found}</li></ol>`;
  }
  function cyDoeView(r) {
    const d = doeSt(), a = doeA(), q = doeAsk(a), made = a.made && !q, chips = [a.route ? (DOE.routes.find(x => x[0] === a.route) || [, ''])[1] : '', a.fix && doeStudy(a) ? DOES.fix[a.fix] : '', a.year ? DOES.year(a.year) : ''].filter(Boolean);
    const other = d.a.map((x, i) => x && x.made && i !== d.n ? made ? doeCard(x, i + 1) : `<details class="cy-more"><summary>${esc(DOES.cardN)}</summary>${doeCard(x, i + 1)}</details>` : '').join(''); // the card of the other pupil: folded while this one works, open again next to the own card
    const f = made ? doeInfo(a) : null, day = made && doeZelf(a), late = made && day && f && f.kind === 'own' && !f.past && day > v13Iso(f.when.dt);
    const nx = !r.solo && d.n === 0 && !(d.a[1] || {}).made, ev = made && doeEvents(a).length;
    const main = made ? `${a.seen ? '' : `<div class="cy-maatje" id="cymaatje" role="group" aria-labelledby="cymaatjeq"><p id="cymaatjeq"><b>${esc(DOE.zien.h)}</b> ${esc(DOE.zien.vraag)} <small>${esc(DOE.zien.let)}</small></p><button type="button" class="btn esc-go" data-doe="seen" id="cyseen">${esc(DOE.zien.ja)}</button><button type="button" class="btn ghost" data-doe="noday" id="cynoday">${esc(DOE.zien.nee)}</button></div>`}${late ? `<p class="cy-doelate" id="cydlate"><b>${esc(DOES.late(f.when.txt))}</b></p>` : ''}${ev ? `<div class="row"><button type="button" class="btn${a.cal ? ' ghost' : ' esc-go'}" data-doe="cal" id="cydcal">${esc(a.cal ? DOES.calAgain : DOES.calBtn)}</button>${nx ? `<button type="button" class="btn${a.cal ? ' esc-go' : ''}" data-doe="next" id="cydnext">${esc(DOES.next)}</button>` : ''}</div><p class="note" id="cydcaln">${a.cal ? '✓ ' + esc(DOES.calDone) : esc(DOES.calHelp)}</p>${doeQr(a)}` : nx ? `<div class="row"><button type="button" class="btn esc-go" data-doe="next" id="cydnext">${esc(DOES.next)}</button></div>` : ''}
      <div class="row"><button class="btn ghost small" data-act="print-plan">${esc(t('v13PlanPrint'))}</button><button type="button" class="btn ghost small" data-doe="edit">${esc(DOES.edit)}</button></div>`
      : `${chips.length && !q ? `<p class="cy-doechips"><span class="sr">${esc(DOES.chips)}: </span>${chips.map(x => `<span>${esc(x)}</span>`).join('')}<button type="button" class="btn ghost small" data-doe="again">${esc(DOES.again)}</button></p>` : ''}${doeBody(a)}`;
    const take = `<details class="card esc-wide esc-take v13-take"><summary>${esc(t('v13TakeH'))}</summary><ul>${L.rooms.filter(R => remText(R)).map(R => `<li>${esc(remText(R))}</li>`).join('')}</ul></details>`;
    return `<h1 class="esc-won v13-steph" tabindex="-1" id="v13endh">${esc(DOE.h)}</h1>${r.solo ? `<p class="cy-doewho">${!made ? esc(DOE.leadSolo) : ''}</p>` : `${d.n || made ? '' : cyEindHtml()}${cyLetter() ? `<p class="cy-letter" id="cyletter">${esc(DOES.letter)} <b>${cyLetter()}</b></p>` : ''}<p class="cy-doewho"><b id="cydwho">${esc(DOE.who[d.n])}</b> ${!made ? esc(DOE.lead[d.n]) : ''}</p>`}
      <section class="card esc-wide print-me cy-doebox" aria-labelledby="v13endh">${made ? doeCard(a, d.n + 1) + main + other : main + other}</section><p class="note" id="cydslip">${esc(made ? DOES.slip2 : DOES.slip)}</p><p class="note v13-local">${esc(t('v13Local'))}</p>${take}${logActive() || r.solo ? '' : `<div class="row"><button class="btn ghost" data-act="restart">${t('restart')}</button></div>`}${SPEELTEST && !r.solo ? playCard(r) : ''}`;
  }
  function doeMade() { const a = doeA(), id = '#cydcard' + (doeSt().n + 1); a.err = ''; a.cal = false; a.kies = false; a.seen = false; a.made = true; v13Snd('unlock'); render(id, true); inView(id); } // one tap on Gedaan or on a day finishes the step
  document.addEventListener('click', e => {
    if (!DOE || S.view !== 'win' || !S.run) return; const b = e.target.closest && e.target.closest('[data-doe]'); if (!b) return; const k = b.dataset.doe, v = b.dataset.v, d = doeSt(), a = doeA();
    if (k === 'cal') return doeSave();
    if (k === 'seen') { a.seen = true; v13Snd('unlock'); render('#cydcard' + (d.n + 1), true); return cyLive(DOE.zien.gezien); }
    if (k === 'noday') { a.made = false; a.state = a.state || 'dag'; a.when = ''; a.day = ''; a.kies = true; render('#cydpick', true); return inView('.cy-doepick'); }
    if (k === 'again') { d.a[d.n] = {}; // also the exam year
       return render('#cydq', true); }
    if (k === 'next') { d.n = 1; if (!d.a[1].year && d.a[0].year) d.a[1].year = d.a[0].year; /* the same class, so the same exam year; Opnieuw kiezen changes it */ render('#v13endh'); return inView('#cydwho'); }
    if (k === 'edit') { a.made = false; return render('#cyddate', true); }
    if (k === 'state') { a.state = v; a.err = ''; if (v !== 'dag') a.when = ''; a.kies = false; render('#cydpick', true); return inView('.cy-doepick'); }
    if (k === 'when') { a.when = v; return doeMade(); }
    if (['route', 'fix', 'year', 'date'].includes(k)) { a[k] = v; if (k === 'date') v13Snd(v === ((X13.transfer || {}).key || {})[(doeInfo(a) || {}).tr] ? 'right' : 'wrong'); const q = doeAsk(a); render(q ? '#cydq' : '#cyddate', true); return inView(q ? '#cydq' : '#cyddate'); }
  });
  document.addEventListener('change', e => { const x = e.target; if (!DOE || S.view !== 'win' || !S.run || !x || x.id !== 'cydwhen') return; const a = doeA(), v = String(x.value || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    if (v < v13Iso(v13Today())) { a.when = ''; a.err = 'past'; return render('#cyderr', true); } a.when = v; doeMade(); });
  // Bug 6: the day the pupil found (date; time and place may stay empty). Only in this tab, on the card and in the calendar file.
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('form[data-doeform]'); if (!f || !DOE || S.view !== 'win' || !S.run) return; e.preventDefault(); const a = doeA(), g = q => String((f.querySelector(q) || {}).value || '').trim();
    const v = g('#cydday'), tm = g('#cydtime'); a.time = /^\d{2}:\d{2}$/.test(tm) ? tm : ''; a.place = g('#cydplace').replace(/\s+/g, ' ').slice(0, 60); a.day = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
    if (!a.day || a.day < v13Iso(v13Today())) { a.err = a.day ? 'past' : 'need'; a.day = ''; return render('#cyderr', true); } doeMade(); });
  // ----- step 1 of the end screen, after the class round (version 1.2): the two feedback taps and Verstuur, 45 seconds before the debrief; the result of the pair is folded
  // under it. The parts are those of v1.3. -----
  // the boss stops with the number of pupils helped and the rank (grade 1.3b, bug 4); the number stays on the feedback screen
  const cyHielp = n => n === 1 ? '1 leerling' : `${n} leerlingen`;
  const cyTijd = X => `<section class="card bx-end cy-tijd" data-boss="end"><p class="eyebrow">${esc(BOSS.kicker)}</p><h1 id="bossh" tabindex="-1">${esc(X.helped ? `Tijd! Jullie hielpen ${cyHielp(X.helped)}.` : 'Tijd! De eindbaas stopt.')}</h1><div class="bx-result"><p class="bx-rank" id="bossrank"><span class="sr">${t('bxRankSr')} </span>${esc(X.rank)}</p></div><p>Nu de klasronde.</p></section>`;
  const cyBaasLijn = r => r.helped ? `<p class="cy-baasn" id="cybaas">Eindbaas: <b>${cyHielp(r.helped)}</b> geholpen${r.cyRang ? ` <span class="cy-rang">${esc(r.cyRang)}</span>` : ''}</p>` : '';
  // the learning gain, open on the screen after Verstuur (grade 1.3b, bug 7). Never a loss as a failure: when the end check is not higher, the line says what the pair
  // had right. The questions of form A and B have the same subject on the same place (groei.weet). Nothing new is sent.
  function cyGroei(r) { const A = r.chk.start, Z = r.chk.end, G = XC.groei; if (!G || !A || !Z) return '';
    const f = (s, x) => esc(s.replace('{a}', A.score).replace('{z}', Z.score).replace(/\{m\}/g, Z.max)), weet = formQs(Z.form).filter(Q => !Q.control).map((Q, i) => Z.ans[Q.id] === Q.correct ? G.weet[i] : '').filter(Boolean);
    if (Z.score > A.score || Z.score === Z.max) return `<p class="cy-groei" id="cygroei">${f(G.meer).split(/(?<=\.) /).map(x => `<span>${x}</span>`).join(' ')}</p>`;
    return weet.length ? `<div class="cy-groei" id="cygroei"><p>${esc(G.zeker)}</p><ul>${weet.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : `<p class="cy-groei" id="cygroei">${esc(G.nul)}</p>`; }
  function cyStep1(r) {
    const full = v13Step1(r), box = document.createElement('div'); box.innerHTML = full; const take = q => { const e = box.querySelector(q); if (!e) return ''; e.remove(); return e.outerHTML; };
    const fb = take('.v13-fb'), g = cyWat(cyGered()); take('#v13klas'); take('h1'); take('#stopnote');
    return `<h1 class="esc-won v13-steph${fb && !r.fb.sent ? ' sr' : ''}" tabindex="-1" id="v13endh">${esc(fb && !r.fb.sent ? DOES.fbH : g ? DOES.geredH(g) : fb ? DOES.dank : t('won'))}</h1>${cyBaasLijn(r)}${fb || ''}${fb && !r.fb.sent ? '' : cyGroei(r)}<details class="card esc-wide cy-uitslag" id="cyuitslag"><summary>${esc(DOES.result)}</summary>${box.innerHTML}</details>`;
  }
  // ----- the sprint of the boss (v1.3: v13Dbl): in this lesson a wrong answer in the sprint also costs what a right one would give, so a guess never pays:
  // true or false by chance is right half the time, and then the points cancel out while the clock still loses 15 seconds. The score never goes below 0. -----
  function cyLose() { BS.streak++; const m = bossMult(); BS.streak--; const x = v13Dbl() ? Math.min(BS.score, (BOSS.points || 10) * m * 2) : 0; BS.score -= x; BS.lost = x; } // m: the bonus that a right answer would have had now
  // The rules of the boss in short lines (the engine has more; a slow pair needs a minute and a half to read them)
  const CYB = { bxRuleCap: a => `Goed: ${a} seconden erbij en punten.`, bxRules: (a, b, c) => ['', `Fout: ${b} of ${c} seconden eraf. Gokken loont niet.`, ''], bxRuleForms: 'Onderweg: een nepmail, een tijdlijn en een schuif.', bxCalc: (b, p, x, tot) => `${tot} seconden: ${b}, plus ${p} per ster${run().cyX ? `, plus ${run().cyX} voor extra zaken` : ''}${cyGokSom(run()) ? `, ${cyGokSom(run()) > 0 ? 'plus' : 'min'} ${Math.abs(cyGokSom(run()))} voor jullie gokken` : ''}.`, bxNoRec: '', bxSkip: () => BS && BS.plays ? 'De tijd is om. Jullie score blijft staan.' : 'De tijd is om. Door naar het eindscherm.', bxOpenLine: () => 'Eerst de eindcheck. Daarna de eindbaas.', v13ShortL: 'Nu eerst één puzzel.', pfbTitle: 'Jullie mening', v12Kast: 'Op de kast:',
    v13DblRule: s => `Eindsprint, de laatste ${s} seconden: goed telt dubbel. Fout? Dan gaan die punten eraf.` };
  const cyT11 = t1 => (k, ...a) => Object.prototype.hasOwnProperty.call(CYB, k) ? (typeof CYB[k] === 'function' ? CYB[k](...a) : CYB[k]) : t1(k, ...a);
  if (CY) t = cyT11(t);
  // B5 and C6: the queue of the boss. A pair that played mission 4 short gets the short questions first (eight and more in the time it has); every pair
  // meets the two-rule question (cycli.eindbaas.regel2) among its first three on the first play. The pools, the balance and the seed are those of v1.3.
  function cyOrder() { const E = XC.eindbaas, x = (run().cyRes || [])[XC.missions.length - 1]; if (E) BOSS.order = !x || x.half || x.short ? E.kort : E.std; }
  function cySeq(q) { const E = XC.eindbaas, it = E && BOSS.items.find(x => x.id === E.regel2); if (!CY || !it || (BS && BS.plays)) return q; let at = q.findIndex(x => x.id === it.id);
    if (at < 0) { at = q.findIndex(x => x.type === it.type && x.answer === it.answer); if (at < 0) return q; q[at] = it; }
    if (at > 2) { const j = [1, 2, 0].find(i => q[i] && q[i].type === it.type); if (j != null) { const k = q[j]; q[j] = q[at]; q[at] = k; } } return q; }
  // C3: the teacher's one button for sound on the laptops stands on the board (Klaarzetten). It puts geluid=1 in the QR code and the link: then the sounds of
  // this page start on. The pair can still switch them off with Geluid. Without it: off, as before.
  if (CY && params.get('geluid') === '1') v13SndOn = true;
  // ----- the teacher screen (bug 4): no second class timer and no text that says the screens do not stop by themselves -----
  function cyTimerBlock() {
    return `<section class="t-card cy-tclock" id="cytclock" aria-labelledby="cytclockh"><h2 id="cytclockh">${esc(CYS.tClockH)}</h2>${CYS.tClockText.map(x => `<p>${esc(x)}</p>`).join('')}
      ${T.code && T.share === true ? `<div class="row"><button class="btn ghost" data-act="t-stop" id="tstop" aria-pressed="${T.stopped}">${esc(T.stopped ? CYS.tResUndo : CYS.tResBtn)}</button></div>` : ''}</section>`;
  }
  if (CY) window.E18_CYCLI11 = Object.freeze({ doe: () => JSON.parse(JSON.stringify((S.run && S.run.doe) || null)), info: a => { const f = DOE && doeInfo(a); return f && { tr: f.tr, kind: f.kind, past: f.past, when: f.when.txt, cal: f.cal ? v13Iso(f.cal.dt) : null }; }, ics: a => DOE ? cyIcs(Object.assign({}, a)) : null, klasOk: k => cyKlasOk(k), makeKlas: nee => cyMakeKlas(nee ? LOG.newNoLogCode : LOG.newClassCode), snd: () => v13SndOn, seq: () => BS && BS.seq ? BS.seq.map(x => [x.type, x.id || '']) : null, dbl: () => v13Dbl(), helped: () => S.run ? S.run.helped || 0 : null }); // tests only; nothing is sent
  // ===== Route 18 cycli v1.1 end =====
