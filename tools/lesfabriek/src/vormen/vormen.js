  // ===== E18 vormen v1 begin: source tools/lesfabriek/src/vormen/vormen.js, copied into each template by tools/lesfabriek/vormen.py sync (check: vormen.py check) =====
  // Interactive forms for the eindbaas and for lesson puzzles (concept-afwijking 11, 20 Dec 2026). Three views, each draws HTML and handles input:
  // - Veeg: a card that is swiped left or right (finger, mouse or pen; up and down still scroll), or one of two buttons, or an arrow key.
  // - Tijdlijn: cards on dated pins along a line. The next card without a place is "up": a tap on a pin puts it there. A tap on a card makes it up
  //   (to move it). With a mouse or pen, or a finger on a wide screen, a card can also be dragged onto a pin. Tab and Enter work too.
  // - Schuif: a number on a slider, with - and + buttons and the arrow keys (a native range input).
  // A view says nothing about points, time or events: the caller keeps the state (plain objects, saved as JSON) and decides what an answer is worth.
  // The data shapes are those of existing puzzle types, so a lesson puzzle can use a view and keep its event shape: Veeg and Tijdlijn are sort
  // (rows, buckets, correct; Veeg has two buckets), Schuif is a number (min, max, step, answer). No inline style attributes (CSP): positions are set
  // with the CSSOM after a render. Motion lasts 150 to 600 ms and never blocks a tap; with reduced motion nothing moves. No syntax newer than Chrome 90.
  const VORM = (() => {
    const RMv = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const ve = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bare = el => { el.removeAttribute('id'); el.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); el.querySelectorAll('[tabindex]').forEach(x => x.removeAttribute('tabindex')); el.setAttribute('aria-hidden', 'true'); return el; };
    const replay = (el, k) => { if (!el || RMv()) return; el.classList.remove(k); void el.offsetWidth; el.classList.add(k); };
    let swallowUntil = 0; // a drag ends with a click on the card: that click is not a tap
    window.addEventListener('click', ev => { if (Date.now() < swallowUntil && ev.target.closest && ev.target.closest('[data-vl-card],[data-vf-card]')) { ev.stopPropagation(); ev.preventDefault(); } swallowUntil = 0; }, true);

    // ---------- Veeg ----------
    // o: { id: id of the card, head: HTML inside the card (the question with its own heading), act: data-act of the two buttons,
    //      left: [value, label, sign], right: [value, label, sign], hint: a line under the card ('' for none), hintWide: more of that line, shown only
    //      on a screen of 641 px or more (for the keyboard) }
    function swipeHtml(o) {
      const L = o.left, R = o.right;
      return `<div class="vf"><div class="vf-deck"><span class="vf-under vf-u2" aria-hidden="true"></span><span class="vf-under vf-u1" aria-hidden="true"></span>
        <div class="vf-card" id="${ve(o.id)}" data-vf-card="1"><span class="vf-tag vf-tl" aria-hidden="true"><b>${ve(L[2] || '←')}</b> ${ve(L[1])}</span><span class="vf-tag vf-tr" aria-hidden="true"><b>${ve(R[2] || '→')}</b> ${ve(R[1])}</span>${o.head}</div></div>
        ${o.hint ? `<p class="vf-hint">${ve(o.hint)}${o.hintWide ? `<span class="vf-wide"> ${ve(o.hintWide)}</span>` : ''}</p>` : ''}<div class="vf-btns"><button class="btn esc-go vf-b vf-bl" data-act="${ve(o.act)}" data-v="${ve(L[0])}"><span class="vf-ar" aria-hidden="true">←</span> ${ve(L[1])}</button><button class="btn esc-go vf-b vf-br" data-act="${ve(o.act)}" data-v="${ve(R[0])}">${ve(R[1])} <span class="vf-ar" aria-hidden="true">→</span></button></div></div>`;
    }
    const swipeSide = (card, dx) => { const vf = card.closest('.vf'), b = vf && vf.querySelector(dx > 0 ? '.vf-br' : '.vf-bl'); return b ? b.dataset.v : null; };
    function swipePaint(card, dx) {
      card.style.transform = dx ? `translateX(${dx.toFixed(1)}px) rotate(${(dx / 22).toFixed(2)}deg)` : '';
      const k = Math.min(1, Math.abs(dx) / Math.min((card.offsetWidth || 300) * 0.33, 140)), l = card.querySelector('.vf-tl'), r = card.querySelector('.vf-tr');
      if (l) l.style.transform = `scale(${dx < 0 ? k.toFixed(3) : 0})`; if (r) r.style.transform = `scale(${dx > 0 ? k.toFixed(3) : 0})`;
      card.classList.toggle('vf-armL', dx < 0 && k >= 1); card.classList.toggle('vf-armR', dx > 0 && k >= 1);
    }
    // swipeInit(root, pick): once per page. A sideways drag on a card in root moves and tilts it; past a third of its width (at most 140 px), or a
    // quick flick, it counts: pick(value of the button on that side, card). A shorter drag springs back.
    function swipeInit(root, pick) {
      let D = null;
      root.addEventListener('pointerdown', ev => {
        const card = ev.target.closest && ev.target.closest('[data-vf-card]'); if (!card || ev.button > 0 || !ev.isPrimary) return;
        D = { card, id: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: 0, drag: false, vx: 0, lx: ev.clientX, lt: performance.now() };
      });
      root.addEventListener('pointermove', ev => {
        if (!D || ev.pointerId !== D.id) return; const dx = ev.clientX - D.x, dy = ev.clientY - D.y;
        if (!D.drag) { if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx)) { D = null; return; } if (Math.abs(dx) < 10) return;
          D.drag = true; try { D.card.setPointerCapture(D.id); } catch (er) { /* the pointer is gone */ } D.card.classList.add('vf-drag'); }
        const t = performance.now(); D.vx = (ev.clientX - D.lx) / Math.max(1, t - D.lt); D.lx = ev.clientX; D.lt = t; D.dx = dx; swipePaint(D.card, dx); ev.preventDefault();
      });
      const up = ev => {
        if (!D || ev.pointerId !== D.id) return; const d = D; D = null; if (!d.drag) return; swallowUntil = Date.now() + 400;
        const w = d.card.offsetWidth || 300, go = Math.abs(d.dx) >= Math.min(w * 0.33, 140) || (Math.abs(d.vx) > 0.6 && Math.abs(d.dx) > 40 && d.vx * d.dx > 0);
        d.card.classList.remove('vf-drag');
        if (go && ev.type === 'pointerup') { const v = swipeSide(d.card, d.dx); if (v != null) { pick(v, d.card); return; } }
        d.card.classList.add('vf-back'); swipePaint(d.card, 0); setTimeout(() => d.card.classList.remove('vf-back'), 300);
      };
      root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    }
    // swipeFly(card, v, ok): the card leaves to the side of the button with value v, from where it is now, with a sign for right or wrong (ok null: no sign, the answer
    // comes later, as in a puzzle of Route 18 v1.3). A copy
    // outside the app flies, so the next render does not cut it. Nothing with reduced motion.
    function swipeFly(card, v, ok) {
      if (!card || RMv()) return;
      const vf = card.closest('.vf'), br = vf && vf.querySelector('.vf-br'), right = !!br && br.dataset.v === String(v), r = card.getBoundingClientRect();
      const g = bare(card.cloneNode(true)); g.removeAttribute('data-vf-card'); g.classList.remove('vf-drag', 'vf-back', 'vf-armL', 'vf-armR');
      g.classList.add('vf-ghost', right ? 'vf-goR' : 'vf-goL', ok == null ? 'vf-plain' : ok ? 'vf-ok' : 'vf-no');
      g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
      g.style.setProperty('--vf-from', card.style.transform || 'translateX(0)');
      if (ok != null) g.insertAdjacentHTML('beforeend', `<span class="vf-badge">${ok ? '✓' : '✗'}</span>`);
      document.body.appendChild(g); setTimeout(() => g.remove(), 650);
    }

    // ---------- Tijdlijn ----------
    // Q: { rows: [[id, text]], buckets: [[id, label]] in time order, correct: { row: bucket }, end: a label after the last pin ('' for none) }
    // st (the caller keeps it, JSON): { put: { row: bucket }, pick: the row that is up, or '' }. A pin may hold more than one card.
    const lineNext = (Q, st) => { const r = Q.rows.find(([id]) => !st.put[id]); return r ? r[0] : ''; };
    function lineState(Q, st) {
      st = st && typeof st === 'object' ? st : {}; st.put = st.put && typeof st.put === 'object' ? st.put : {};
      Object.keys(st.put).forEach(k => { if (!Q.rows.some(r => r[0] === k) || !Q.buckets.some(b => b[0] === st.put[k])) delete st.put[k]; });
      if (st.pick == null || (st.pick && !Q.rows.some(r => r[0] === st.pick))) st.pick = lineNext(Q, st);
      return st;
    }
    // o: { p: id prefix, act: data-act prefix ('-pick' and '-put' are added), T: { turn: text => HTML, pickOne, all, tray, trayEmpty, line, here, move } }
    function lineHtml(Q, st, o) {
      const T = o.T, put = st.put, pk = st.pick, row = id => Q.rows.find(r => r[0] === id) || [id, id], tray = Q.rows.filter(([id]) => !put[id]);
      const card = ([id, x], on) => `<li><button class="vl-card${pk === id ? ' up' : ''}${on ? ' on' : ''}" id="${o.p}c-${ve(id)}" data-act="${o.act}-pick" data-v="${ve(id)}" data-vl-card="${ve(id)}" aria-pressed="${pk === id}">${pk === id ? '<span class="vl-upm" aria-hidden="true">▶ </span>' : ''}${ve(x)}${on ? `<span class="sr"> (${ve(T.move)})</span>` : ''}</button></li>`;
      return `<div class="vl" id="${o.p}vl"><p class="vl-turn" id="${o.p}turn">${pk ? T.turn(row(pk)[1]) : tray.length ? ve(T.pickOne) : ve(T.all)}</p>
        <ul class="vl-tray" aria-label="${ve(T.tray)}">${tray.map(r => card(r, false)).join('') || `<li class="vl-none">${ve(T.trayEmpty)}</li>`}</ul>
        <ol class="vl-line" aria-label="${ve(T.line)}">${Q.buckets.map(([b, lab]) => `<li class="vl-slot" data-vl-slot="${ve(b)}"><button class="vl-pin" id="${o.p}s-${ve(b)}" data-act="${o.act}-put" data-v="${ve(b)}"><span class="vl-dot" aria-hidden="true"></span><span class="vl-date">${ve(lab)}</span>${pk ? `<span class="sr">: ${ve(T.here)}</span>` : ''}</button>
          <ul class="vl-here">${Q.rows.filter(([id]) => put[id] === b).map(r => card(r, true)).join('')}</ul></li>`).join('')}${Q.end ? `<li class="vl-slot vl-end"><span class="vl-pin vl-pinend"><span class="vl-dot" aria-hidden="true"></span><span class="vl-date">${ve(Q.end)}</span></span></li>` : ''}</ol></div>`;
    }
    // A tap on a card makes it up (a tap on the card that is up keeps it up). A tap on a pin puts the card that is up there; then the next card
    // without a place is up. Returns { row, to } after a move (to: the bucket), { row, to: null } after a card is up, or null when nothing changed.
    function lineAct(Q, st, kind, v) {
      if (kind === 'pick') { if (!Q.rows.some(r => r[0] === v)) return null; st.pick = v; return { row: v, to: null }; }
      if (kind === 'put') { if (!Q.buckets.some(b => b[0] === v) || !st.pick) return null; const row = st.pick; st.put[row] = v; st.pick = lineNext(Q, st); return { row, to: v }; }
      return null;
    }
    function lineCheck(Q, st) {
      const put = (st && st.put) || {}, all = Q.rows.every(([id]) => put[id]), wrong = Q.rows.filter(([id]) => put[id] && put[id] !== Q.correct[id]).map(r => r[0]);
      return { all, ok: all && !wrong.length, wrong };
    }
    // lineUpdate(Q, st, o, mv): draws the line again in place (no full render) and slides each card from where it was (FLIP). mv: lineAct's result.
    function lineUpdate(Q, st, o, mv) {
      const old = document.getElementById(o.p + 'vl'); if (!old) return null;
      const was = {}; old.querySelectorAll('[data-vl-card]').forEach(c => { was[c.dataset.vlCard] = c.getBoundingClientRect(); });
      const box = document.createElement('div'); box.innerHTML = lineHtml(Q, st, o); const nu = box.firstElementChild; old.replaceWith(nu);
      if (!RMv()) nu.querySelectorAll('[data-vl-card]').forEach(c => {
        const a = was[c.dataset.vlCard], b = c.getBoundingClientRect(); if (!a) return; const dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
        c.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; void c.offsetWidth; c.classList.add('vl-move'); c.style.transform = '';
        setTimeout(() => c.classList.remove('vl-move'), 420);
      });
      if (mv && mv.to) { replay(document.getElementById(o.p + 's-' + mv.to), 'vl-hit'); replay(document.getElementById(o.p + 'c-' + mv.row), 'vl-land'); }
      if (lineCheck(Q, st).all) replay(nu.querySelector('.vl-line'), 'vl-full');
      return nu;
    }
    // lineInit(root, drop): once per page. A card dragged onto a pin: drop(row, bucket). The pin under the pointer lights up. A finger drags only on a
    // wide screen (641 px or more); on a phone a finger taps (the page must still scroll).
    function lineInit(root, drop) {
      let D = null;
      root.addEventListener('pointerdown', ev => {
        const c = ev.target.closest && ev.target.closest('[data-vl-card]'); if (!c || ev.button > 0 || !ev.isPrimary) return;
        if (ev.pointerType === 'touch' && !(window.matchMedia && matchMedia('(min-width: 641px)').matches)) return;
        D = { c, id: ev.pointerId, x: ev.clientX, y: ev.clientY, drag: false, g: null, over: null };
      });
      root.addEventListener('pointermove', ev => {
        if (!D || ev.pointerId !== D.id) return; const dx = ev.clientX - D.x, dy = ev.clientY - D.y;
        if (!D.drag) { if (Math.abs(dx) + Math.abs(dy) < 8) return; D.drag = true; try { D.c.setPointerCapture(D.id); } catch (er) { /* the pointer is gone */ }
          const r = D.c.getBoundingClientRect(); D.g = bare(D.c.cloneNode(true)); D.g.classList.add('vl-ghost'); D.g.style.width = r.width + 'px'; D.ox = r.left - D.x; D.oy = r.top - D.y;
          document.body.appendChild(D.g); D.c.classList.add('vl-lift'); }
        D.g.style.left = (ev.clientX + D.ox) + 'px'; D.g.style.top = (ev.clientY + D.oy) + 'px';
        const el = document.elementFromPoint(ev.clientX, ev.clientY), s = el && el.closest ? el.closest('[data-vl-slot]') : null, ok = s && root.contains(s) && s.querySelector('[data-act]') ? s : null;
        if (ok !== D.over) { if (D.over) D.over.classList.remove('vl-over'); D.over = ok; if (ok) ok.classList.add('vl-over'); }
        ev.preventDefault();
      });
      const end = ev => {
        if (!D || ev.pointerId !== D.id) return; const d = D; D = null; if (!d.drag) return; swallowUntil = Date.now() + 400;
        d.g.remove(); d.c.classList.remove('vl-lift'); if (d.over) d.over.classList.remove('vl-over');
        if (d.over && ev.type === 'pointerup') drop(d.c.dataset.vlCard, d.over.dataset.vlSlot);
      };
      root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
    }

    // ---------- Schuif ----------
    // Q: { min, max, step, answer, tol (0: only the exact answer is right), near (counts as close), unit, start (the slider starts here) }
    const sNum = (Q, v) => { const s = Number(Q.step) || 1, x = Math.round((Number(v) - Q.min) / s) * s + Q.min; return Math.max(Q.min, Math.min(Q.max, Number(x.toFixed(6)))); };
    const sStart = Q => sNum(Q, Q.start != null ? Q.start : (Q.min + Q.max) / 2);
    const sTxt = v => String(v).replace('.', ',');
    const sFmt = (Q, v) => sTxt(v) + (Q.unit ? ' ' + Q.unit : '');
    const sPct = (Q, v) => Math.max(0, Math.min(100, (sNum(Q, v) - Q.min) / ((Q.max - Q.min) || 1) * 100));
    // o: { p: id prefix, act: data-act prefix ('-step' is added), label: id of the heading that names the slider, T: { less, more } }
    function sliderHtml(Q, v, o) {
      v = v == null ? sStart(Q) : sNum(Q, v);
      return `<div class="vs" id="${o.p}vs"><p class="vs-val" aria-hidden="true"><b id="${o.p}val">${ve(sTxt(v))}</b>${Q.unit ? ` <span>${ve(Q.unit)}</span>` : ''}</p>
        <div class="vs-row"><button class="vs-step" id="${o.p}dec" data-act="${o.act}-step" data-v="-1" aria-label="${ve(o.T.less)}">−</button><input type="range" class="vs-range" id="${o.p}range" data-vs="1" min="${Q.min}" max="${Q.max}" step="${Number(Q.step) || 1}" value="${v}" aria-labelledby="${ve(o.label)}" aria-valuetext="${ve(sFmt(Q, v))}"><button class="vs-step" id="${o.p}inc" data-act="${o.act}-step" data-v="1" aria-label="${ve(o.T.more)}">+</button></div>
        <p class="vs-ends" aria-hidden="true"><span>${ve(sFmt(Q, Q.min))}</span><span>${ve(sFmt(Q, Q.max))}</span></p></div>`;
    }
    // sliderShow(Q, v, o): the number above the slider, the slider, its spoken value and its filled part; returns the value on the grid.
    function sliderShow(Q, v, o) {
      v = sNum(Q, v); const b = document.getElementById(o.p + 'val'), r = document.getElementById(o.p + 'range');
      if (b && b.textContent !== sTxt(v)) { b.textContent = sTxt(v); replay(b, 'vs-tick'); }
      if (r) { if (Number(r.value) !== v) r.value = String(v); r.setAttribute('aria-valuetext', sFmt(Q, v)); r.style.setProperty('--vs-k', sPct(Q, v).toFixed(2) + '%'); }
      return v;
    }
    const sliderStep = (Q, v, dir) => sNum(Q, (v == null ? sStart(Q) : Number(v)) + dir * (Number(Q.step) || 1));
    function sliderGrade(Q, v) { const d = Math.abs(sNum(Q, v) - Q.answer); return d <= (Number(Q.tol) || 0) + 1e-9 ? 'exact' : d <= (Number(Q.near) || 0) + 1e-9 ? 'near' : 'off'; }
    // The reveal after an answer: a small scale with the pair's value and the right one (the right one slides in from theirs).
    // o: { T: { mine, right } }. Place it after the render with sliderPlace(root).
    function sliderReveal(Q, v, o) {
      v = sNum(Q, v); const same = sliderGrade(Q, v) === 'exact';
      return `<div class="vs-rev" aria-hidden="true"><span class="vs-revbar"></span>${same ? '' : `<i class="vs-mark vs-mine" data-k="${sPct(Q, v).toFixed(2)}"><span>${ve(o.T.mine)}: ${ve(sTxt(v))}</span></i>`}<i class="vs-mark vs-true" data-k="${sPct(Q, Q.answer).toFixed(2)}" data-from="${sPct(Q, v).toFixed(2)}"><span>${ve(o.T.right)}: ${ve(sTxt(Q.answer))}</span></i></div>`;
    }
    function sliderPlace(root) {
      (root || document).querySelectorAll('.vs-range').forEach(r => { r.style.setProperty('--vs-k', ((r.value - r.min) / ((r.max - r.min) || 1) * 100).toFixed(2) + '%'); });
      (root || document).querySelectorAll('.vs-rev .vs-mark').forEach(m => {
        const to = m.dataset.k + '%', from = m.dataset.from;
        if (from == null || from === m.dataset.k || RMv()) { m.style.left = to; return; }
        m.style.left = from + '%'; void m.offsetWidth; m.classList.add('vs-slide'); m.style.left = to;
      });
    }
    return { swipeHtml, swipeInit, swipeFly, lineState, lineHtml, lineAct, lineCheck, lineUpdate, lineInit, sliderHtml, sliderShow, sliderStep, sliderGrade, sliderReveal, sliderPlace, sliderStart: sStart, sliderFmt: sFmt, sliderNum: sNum };
  })();
  // ===== E18 vormen v1 end =====
