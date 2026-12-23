// Extra beeldsoorten voor de briefing van zaak 1 (structuurproef "Gok, kijk, doe"). Laadt na stage.js en gebruikt zijn helpers
// ($, clamp, lerp, eOut, eBack, eInOut, prog, at, shake, buildTexts, updTexts, esc, MG). Ook hier: elk beeld is een pure functie van de tijd.
'use strict';
const DX3 = [560, 960, 1360];
function door3(root, x, y, w, h, label, small) {
  const d = $('div', 'd3', { left: (x - w / 2) + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }, root);
  const glow = $('div', 'd3-in', {}, d);
  const leaf = $('div', 'd3-leaf', {}, d);
  const lang = label.length > 8, pl = $('div', 'd3-plate', { fontSize: (lang ? 40 : small ? 44 : 50) + 'px', fontStretch: lang ? (small ? '62%' : '75%') : '100%', letterSpacing: lang ? '0' : '.04em' }, leaf); pl.textContent = label;
  $('div', 'd3-knob', {}, leaf);
  return { d, leaf, glow, pl };
}
MG.doors = (s, root) => {
  const D = s.p.doors.map((x, i) => { const o = door3(root, DX3[i], 230, 300, 440, x[0], false); if (i === 2) { const w = $('div', 'd3-sub', {}, o.leaf); w.textContent = '(wo)'; } return o; });
  const br = $('div', 'abs br3', { left: '810px', top: '700px', width: '700px' }, root);
  const bl = $('div', 'tx pill', { left: '1160px', top: '780px' }, root); bl.textContent = 'BACHELOR';
  const st = $('div', 'tx lb y', { left: '960px', top: '135px' }, root); st.textContent = 'GEEN LADDER';
  const texts = buildTexts(s, root);
  return { update(lt) {
    D.forEach((o, i) => { const t0 = at(s.p.show[i], s); const p = eBack(prog(lt, t0, .4)); o.d.style.opacity = String(clamp(prog(lt, t0, .2), 0, 1)); o.d.style.transform = `translateY(${lerp(60, 0, p)}px) scale(${lerp(.7, 1, p)})`; });
    const tb = at(s.p.bachelor, s), pb = eOut(prog(lt, tb, .45));
    br.style.transform = `scaleX(${pb})`; br.style.opacity = String(pb > 0 ? 1 : 0);
    bl.style.opacity = String(eOut(prog(lt, tb + .25, .3))); bl.style.transform = `translate(-50%,-50%) scale(${lerp(.6, 1, eBack(prog(lt, tb + .25, .35)))})`;
    const tl = at(s.p.ladder, s), q = eOut(prog(lt, tl, .22)); const [a, b] = shake(lt, tl + .2, 10);
    st.style.opacity = String(q); st.style.transform = `translate(-50%,-50%) translate(${a}px,${b}px) rotate(-5deg) scale(${lerp(2.4, 1, q)})`;
    updTexts(texts, lt, s);
  } };
};
const KX = [1090, 1390, 1690];
MG.keys = (s, root) => {
  const D = s.p.doors.map((x, i) => { const o = door3(root, KX[i], 150, 250, 360, x[0], true); const b = $('div', 'tx d3-open', {}, root); b.textContent = 'OPEN'; o.badge = b; return o; });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'abs'); svg.setAttribute('width', '1920'); svg.setAttribute('height', '1080'); root.appendChild(svg);
  const cards = s.p.cards.map(([name, open, t]) => {
    const c = $('div', 'dip', { left: '170px', top: '330px' }, root);
    const k = $('div', 'dip-k', {}, c); k.textContent = 'DIPLOMA'; const n = $('div', 'dip-n', {}, c); n.textContent = name; $('div', 'dip-seal', {}, c);
    const paths = open.map(i => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M 735 500 C ${880 + i * 60} 500, ${KX[i]} 700, ${KX[i]} 522`); p.setAttribute('class', 'arw'); svg.appendChild(p); return p; });
    return { c, open, t, paths };
  });
  const texts = buildTexts(s, root);
  return { update(lt) {
    D.forEach((o, i) => { const p = eBack(prog(lt, .05 + i * .12, .4)); o.d.style.opacity = String(clamp(p * 2, 0, 1)); o.d.style.transform = `scale(${lerp(.6, 1, p)})`; });
    let cur = -1; cards.forEach((c, i) => { if (lt >= at(c.t, s)) cur = i; });
    cards.forEach((c, i) => {
      const t0 = at(c.t, s), nxt = cards[i + 1] ? at(cards[i + 1].t, s) : 1e9;
      const pin = eBack(prog(lt, t0, .4)), pout = eInOut(prog(lt, nxt - .05, .3));
      c.c.style.display = lt >= t0 && pout < 1 ? '' : 'none';
      c.c.style.transform = `translateX(${lerp(-500, 0, pin) - 700 * pout}px) rotate(${lerp(-8, -2, pin)}deg)`;
      c.paths.forEach((p, j) => { const L = 900, q = i === cur ? eOut(prog(lt, t0 + .3 + j * .15, .45)) : 0; p.style.strokeDasharray = L; p.style.strokeDashoffset = String(L * (1 - q)); p.style.opacity = i === cur ? '1' : '0'; });
    });
    D.forEach((o, i) => {
      const c = cards[cur]; const on = c && c.open.includes(i); const t0 = c ? at(c.t, s) + .55 + c.open.indexOf(i) * .15 : 0;
      const q = on ? eBack(prog(lt, t0, .35)) : 0;
      o.leaf.style.transform = `perspective(900px) rotateY(${-38 * clamp(q, 0, 1)}deg)`; o.glow.style.opacity = String(clamp(q, 0, 1));
      o.d.classList.toggle('dim', !!c && !on);
      o.badge.style.left = KX[i] + 'px'; o.badge.style.top = '110px'; o.badge.style.opacity = String(clamp(q * 1.5, 0, 1)); o.badge.style.transform = `translate(-50%,-50%) scale(${lerp(.4, 1, q)})`;
    });
    updTexts(texts, lt, s);
  } };
};
MG.guess = (s, root) => {
  const k = $('div', 'tx k', { left: '960px', top: '150px', fontSize: '40px' }, root); k.textContent = s.p.kicker || 'GOK EERST';
  const q = $('div', 'tx box gq', { left: '960px', top: '290px', width: '1380px' }, root); q.textContent = s.p.q;
  const C = s.p.a.map((a, i) => { const x = i ? 1340 : 580; const c = $('div', 'circ', { left: (x - 125) + 'px', top: '445px', width: '250px', height: '250px', fontSize: '150px', background: i ? 'var(--sun)' : 'var(--teal2)', color: 'var(--ink)' }, root); c.textContent = String(i + 1);
    const l = $('div', 'tx m', { left: x + 'px', top: '770px', fontSize: '50px' }, root); l.textContent = a; const m = $('div', 'tx gmark', { left: (x + 100) + 'px', top: '470px' }, root); m.textContent = i === s.p.reveal ? '✓' : '✗'; return { c, l, m }; });
  const n = $('div', 'tx gcount', { left: '960px', top: '570px' }, root);
  const go = $('div', 'tx pill', { left: '960px', top: '570px', fontSize: '40px' }, root); go.textContent = 'VINGERS OP!';
  const texts = buildTexts(s, root); const rv = s.p.reveal != null;
  return { update(lt) {
    const a = rv ? 1 : eOut(prog(lt, 0, .35)); k.style.opacity = String(a); k.style.transform = 'translate(-50%,-50%)';
    const b = rv ? 1 : eBack(prog(lt, .15, .45)); q.style.opacity = String(clamp(b * 2, 0, 1)); q.style.transform = `translate(-50%,-50%) scale(${lerp(.85, 1, b)})`;
    C.forEach(({ c, l, m }, i) => {
      const p = rv ? 1 : eBack(prog(lt, .5 + i * .25, .4)); let sc = lerp(.3, 1, p), op = clamp(p * 2, 0, 1);
      if (rv) { const r = eBack(prog(lt, .1, .4)); if (i === s.p.reveal) sc = lerp(1, 1.14, r); else op = lerp(1, .35, eOut(prog(lt, .1, .3))); m.style.opacity = String(clamp(r * 1.5, 0, 1)); m.style.transform = `translate(-50%,-50%) scale(${lerp(.3, 1, r)})`; }
      else m.style.opacity = '0';
      c.style.transform = `scale(${sc})`; c.style.opacity = String(op); c.style.boxShadow = rv && i === s.p.reveal ? '0 30px 70px rgba(0,0,0,.5),0 0 60px rgba(242,180,60,.8)' : '';
      l.style.opacity = String(rv && i !== s.p.reveal ? .45 : eOut(prog(lt, .7 + i * .25, .3))); l.style.transform = 'translate(-50%,-50%)';
    });
    const tc = s.p.count != null ? at(s.p.count, s) : 1e9; const e = lt - tc;
    if (e >= 0 && e < 3) { const d = Math.floor(e); n.textContent = String(3 - d); const pp = eBack(prog(e - d, 0, .3)); n.style.opacity = String(1 - .6 * prog(e - d, .6, .4)); n.style.transform = `translate(-50%,-50%) scale(${lerp(1.8, 1, pp)})`; } else n.style.opacity = '0';
    const pg = e >= 3 ? eBack(prog(e, 3, .35)) : 0; go.style.opacity = String(clamp(pg * 2, 0, 1)); go.style.transform = `translate(-50%,-50%) scale(${lerp(.5, 1, pg)})`;
    updTexts(texts, lt, s);
  } };
};
const RX = [330, 780, 1230, 1650];
MG.route = (s, root) => {
  const k = $('div', 'tx k', { left: '960px', top: '150px', fontSize: '40px' }, root); k.textContent = s.p.kicker;
  const line = $('div', 'abs rline', { left: '230px', top: '465px', width: '1520px' }, root); const fill = $('div', 'abs rfill', {}, line);
  const direct = $('div', 'abs rdirect', { left: '330px', top: '250px', width: '1320px', height: '200px' }, root);
  const dx = $('div', 'tx lb', { left: '990px', top: '250px', fontSize: '56px', color: 'var(--red)' }, root); dx.textContent = '✗ NIET METEEN';
  const P = s.p.pins.map(([date, txt, t], i) => {
    const dt = $('div', 'tx k', { left: RX[i] + 'px', top: '396px', fontSize: '40px', letterSpacing: '.06em' }, root); dt.textContent = date;
    const dot = $('div', 'abs rdot', { left: (RX[i] - 22) + 'px', top: '448px' }, root);
    const c = $('div', 'rcard' + (i === 3 ? ' last' : ''), { left: (RX[i] - 190) + 'px', top: '525px' }, root); c.textContent = txt;
    if (i === 3) { const x = $('div', 'rsub', {}, c); x.textContent = 'soms · vaak extra vakken'; }
    return { dt, dot, c, t };
  });
  const so = $('div', 'tx lb y', { left: '1650px', top: '300px', fontSize: '60px' }, root); so.textContent = 'SOMS!';
  const ask = $('div', 'tx pill', { left: '960px', top: '820px' }, root); ask.textContent = 'VRAAG HET VOORAF NA';
  const walker = $('div', 'abs rwalk', {}, root);
  const texts = buildTexts(s, root);
  return { update(lt) {
    k.style.opacity = String(eOut(prog(lt, 0, .3))); k.style.transform = 'translate(-50%,-50%)';
    line.style.opacity = String(eOut(prog(lt, .05, .3)));
    const t1 = at(P[0].t, s), dd = eOut(prog(lt, .25, .5)) * (1 - eOut(prog(lt, t1 - .25, .3)));
    direct.style.opacity = String(dd); direct.style.clipPath = `inset(0 ${100 - 100 * eOut(prog(lt, .25, .6))}% 0 0)`;
    dx.style.opacity = String(clamp(eOut(prog(lt, .8, .25)) * (1 - eOut(prog(lt, t1 - .25, .3))), 0, 1)); dx.style.transform = `translate(-50%,-50%) rotate(-4deg) scale(${lerp(1.8, 1, eOut(prog(lt, .8, .25)))})`;
    let wx = RX[0], wv = 0;
    P.forEach((o, i) => {
      const t0 = at(o.t, s), p = eBack(prog(lt, t0, .4)), v = lt >= t0;
      o.dt.style.opacity = String(eOut(prog(lt, t0, .25))); o.dt.style.transform = 'translate(-50%,-50%)';
      o.dot.style.transform = `scale(${v ? lerp(1.6, 1, eOut(prog(lt, t0, .3))) : .6})`; o.dot.classList.toggle('on', v); o.dot.style.opacity = String(lt >= .2 ? 1 : 0);
      o.c.style.opacity = String(clamp(p * 2, 0, 1)); o.c.style.transform = `translateY(${lerp(40, 0, p)}px) scale(${lerp(.8, 1, p)})`;
      if (v) { const prev = i ? RX[i - 1] : RX[0]; wx = lerp(prev, RX[i], eInOut(prog(lt, t0, .45))); wv = 1; }
    });
    fill.style.width = Math.max(0, wx - 230) + 'px'; walker.style.left = (wx - 30) + 'px'; walker.style.top = '436px'; walker.style.opacity = String(wv);
    const ts = at(s.p.soms, s), q = eOut(prog(lt, ts, .22)); const [a, b] = shake(lt, ts + .2, 9);
    so.style.opacity = String(q); so.style.transform = `translate(-50%,-50%) translate(${a}px,${b}px) rotate(6deg) scale(${lerp(2.2, 1, q)})`;
    const ta = at(s.p.ask, s), r = eBack(prog(lt, ta, .35)); ask.style.opacity = String(clamp(r * 2, 0, 1)); ask.style.transform = `translate(-50%,-50%) scale(${lerp(.5, 1, r)})`;
    updTexts(texts, lt, s);
  } };
};
const SUMROWS = [['HAVO', ['mbo', 'hbo']], ['VWO', ['mbo', 'hbo', 'universiteit']], ['MBO 4', ['hbo']], ['OMWEG', ['hbo-propedeuse', '→ soms universiteit, vaak extra vakken']], ['21+', ['soms toelatingsonderzoek', 'zonder het juiste diploma']]];
MG.summary = (s, root) => {
  const b = $('div', 'board sumb', {}, root); const h = $('div', 'bh', {}, b); h.textContent = s.p.head || 'ROUTEKAART';
  // zaak 1: SUMROWS (as rendered on 20 Dec); zaak 2 to 4: p.rows from the lesson data [key, tags, note] and p.gap (first row of the second group)
  const gap = s.p.gap != null ? s.p.gap : 3, rows = s.p.rows ? s.p.rows.map(([k, tags, note]) => [k, tags.concat(note ? [note] : []), tags.length]) : SUMROWS.map(([k, v], i) => [k, v, i < 3 ? v.length : 1]);
  const R = rows.map(([k, v, nt], i) => { const r = $('div', 'srow' + (i === gap ? ' gap' : '') + (s.p.rows ? ' sm' : ''), {}, b); const c = $('b', '', {}, r); c.textContent = k; v.forEach((t, j) => { const g = $('span', j >= nt ? 'snote' : i < gap ? 'stag' : 'stag alt', {}, r); g.textContent = t; }); return r; });
  const texts = buildTexts(s, root);
  return { update(lt) {
    const p = eOut(prog(lt, 0, .35)); b.style.transform = `translateY(${lerp(120, 0, p)}px)`; b.style.opacity = String(p);
    R.forEach((r, i) => { const t0 = i < gap ? .3 + i * .55 : s.dur * .55 + (i - gap) * .7; const q = prog(lt, t0, .5); r.style.clipPath = `inset(-20px ${100 - q * 100}% -20px -20px)`; });
    updTexts(texts, lt, s);
  } };
};

// ----- zaak 2 to 4 (20 Dec 2026): cards side by side, a worked list, a year bar -----
// cards: { kicker, cards: [[title, sub, lines[], at]], plus: true (a + between cards), hi: [[card, at, mark, label]], foot: [[text, at, style, color]] }
MG.cards = (s, root) => {
  const n = s.p.cards.length, W = n === 2 ? 560 : 480, gapX = n === 2 ? 160 : 70, x0 = 960 - (n * W + (n - 1) * gapX) / 2, top = s.p.top || 250, H = s.p.h || 380;
  const k = $('div', 'tx k', { left: '960px', top: (top - 90) + 'px', fontSize: '40px' }, root); k.textContent = s.p.kicker || '';
  const C = s.p.cards.map(([title, sub, lines, t], i) => {
    const c = $('div', 'ccard', { left: (x0 + i * (W + gapX)) + 'px', top: top + 'px', width: W + 'px', height: H + 'px' }, root);
    const h = $('div', 'cc-t', { fontSize: Math.max(40, Math.min(60, Math.floor((W - 90) / (Math.max(...title.split(' ').map(w => w.length)) * 0.68)))) + 'px' }, c); h.textContent = title;
    if (sub) { const u = $('div', 'cc-s', {}, c); u.textContent = sub; }
    (lines || []).forEach(l => { const d = $('div', 'cc-l', {}, c); d.textContent = l; });
    const m = $('div', 'cc-m', {}, c);
    return { c, t, m };
  });
  const P = s.p.plus ? C.slice(1).map((o, i) => { const e = $('div', 'tx', { left: (x0 + (i + 1) * (W + gapX) - gapX / 2) + 'px', top: (top + H / 2) + 'px', font: '900 90px/1 var(--disp)', color: 'var(--sun)' }, root); e.textContent = '+'; return [e, C[i + 1].t]; }) : [];
  const F = (s.p.foot || []).map(([text, t, style, color], i) => { const e = $('div', 'tx ' + (style || 'pill') + (color ? ' ' + color : ''), { left: '960px', top: (top + H + 100 + i * 105) + 'px' }, root); e.textContent = text; return { e, t }; });
  const texts = buildTexts(s, root);
  return { update(lt) {
    k.style.opacity = String(eOut(prog(lt, 0, .3))); k.style.transform = 'translate(-50%,-50%)';
    C.forEach((o, i) => { const t0 = at(o.t, s), p = eBack(prog(lt, t0, .4)); o.c.style.opacity = String(clamp(p * 2, 0, 1)); o.c.style.transform = `translateY(${lerp(70, 0, p)}px) scale(${lerp(.75, 1, p)})`; o.c.classList.remove('hi', 'lo'); o.m.textContent = ''; o.m.style.opacity = '0'; });
    P.forEach(([e, t]) => { const p = eBack(prog(lt, at(t, s) - .1, .35)); e.style.opacity = String(clamp(p * 2, 0, 1)); e.style.transform = `translate(-50%,-50%) scale(${lerp(.3, 1, p)})`; });
    (s.p.hi || []).forEach(([ci, t, mark, label]) => { const t0 = at(t, s); if (lt < t0) return; const o = C[ci], q = eBack(prog(lt, t0, .35));
      C.forEach((x, j) => { if (j !== ci) x.c.classList.add('lo'); }); o.c.classList.add('hi'); o.c.style.transform = `scale(${lerp(1, 1.06, q)})`;
      o.m.textContent = (mark || '') + (label ? ' ' + label : ''); o.m.style.opacity = String(clamp(q * 2, 0, 1)); o.m.style.transform = `translate(-50%,0) scale(${lerp(.4, 1, q)})`; o.m.classList.toggle('no', mark === '✗'); });
    F.forEach(({ e, t }) => { const t0 = at(t, s), p = eBack(prog(lt, t0, .35)); e.style.display = lt >= t0 ? '' : 'none'; e.style.opacity = String(clamp(p * 2, 0, 1)); e.style.transform = `translate(-50%,-50%) scale(${lerp(.5, 1, p)})`; });
    updTexts(texts, lt, s);
  } };
};
// stappen: { kicker, who, rows: [[label, text, mark, at]], verdict: [text, at, 'ok' | 'no'] } (a worked example or a checklist; mark ✓, ✗ or '')
MG.stappen = (s, root) => {
  const b = $('div', 'board stb', {}, root); const h = $('div', 'bh', {}, b); h.textContent = s.p.kicker || '';
  if (s.p.who) { const w = $('div', 'st-who', {}, b); w.textContent = s.p.who; }
  const R = s.p.rows.map(([lab, text, mark, t]) => { const r = $('div', 'st-row', {}, b); const l = $('b', '', {}, r); l.textContent = lab; const x = $('span', 'st-x', {}, r); x.textContent = text; const m = $('i', 'st-m' + (mark === '✗' ? ' no' : mark === '✓' ? ' ok' : ''), {}, r); m.textContent = mark || ''; return { r, m, t, mark }; });
  const v = s.p.verdict ? $('div', 'tx lb' + (s.p.verdict[2] === 'ok' ? ' y' : ''), { left: '960px', top: '790px', fontSize: '64px' }, root) : null; if (v) { v.textContent = s.p.verdict[0]; if (s.p.verdict[2] === 'no') v.style.color = 'var(--red)'; }
  const texts = buildTexts(s, root);
  return { update(lt) {
    const p = eOut(prog(lt, 0, .35)); b.style.transform = `translateY(${lerp(120, 0, p)}px)`; b.style.opacity = String(p);
    R.forEach(o => { const t0 = at(o.t, s), q = eOut(prog(lt, t0, .4)); o.r.style.opacity = String(o.t === '-' ? .35 : Math.max(.22, q)); // a row waits dimmed, then lights up when it is said o.r.style.transform = `translateX(${lerp(-40, 0, q)}px)`;
      const mq = eBack(prog(lt, t0 + .6, .3)); o.m.style.transform = `scale(${o.mark ? lerp(.2, 1, mq) : 0})`; o.m.style.opacity = String(o.mark ? clamp(mq * 2, 0, 1) : 0); });
    if (v) { const tv = at(s.p.verdict[1], s), q = eOut(prog(lt, tv, .22)); const [a, c] = shake(lt, tv + .2, 9); v.style.opacity = String(q); v.style.transform = `translate(-50%,-50%) translate(${a}px,${c}px) rotate(-3deg) scale(${lerp(2.2, 1, q)})`; }
    updTexts(texts, lt, s);
  } };
};
// jaar: { kicker, months: [..], cut: [pos, label, at] (a deadline line), flags: [[pos, label, sub, at]], marks: [[label, [[pos, at, mark], ...]]] }
// pos: months from the left edge (0 = start of the first month; 4.5 = halfway through the 5th month)
MG.jaar = (s, root) => {
  const X0 = 200, X1 = 1720, Y = 520, n = s.p.months.length, px = pos => X0 + (X1 - X0) * pos / n;
  const k = $('div', 'tx k', { left: '960px', top: '150px', fontSize: '40px' }, root); k.textContent = s.p.kicker || '';
  const bar = $('div', 'abs jbar', { left: X0 + 'px', top: (Y - 9) + 'px', width: (X1 - X0) + 'px' }, root);
  const M = s.p.months.map((m, i) => { const e = $('div', 'tx jm', { left: px(i + .5) + 'px', top: (Y + 50) + 'px' }, root); e.textContent = m; const tk = $('div', 'abs jtick', { left: (px(i) - 2) + 'px', top: (Y - 16) + 'px' }, root); return e; });
  const cut = s.p.cut ? (() => { const [pos, lab, t] = s.p.cut; const l = $('div', 'abs jcut', { left: (px(pos) - 4) + 'px', top: (Y - 190) + 'px' }, root); const e = $('div', 'tx pill', { left: px(pos) + 'px', top: (Y + (s.p.cutY || -225)) + 'px' }, root); e.textContent = lab; return { l, e, t }; })() : null;
  const FL = (s.p.flags || []).map(([pos, lab, sub, t], i) => { const l = $('div', 'abs jflag', { left: (px(pos) - 3) + 'px', top: (Y - 150) + 'px' }, root); const e = $('div', 'tx jf', { left: px(pos) + 'px', top: (Y - 185) + 'px' }, root); e.innerHTML = `<b>${esc(lab)}</b>`; const u = $('div', 'tx jfs', { left: px(pos) + 'px', top: (Y + 120 + (i % 2) * 58) + 'px' }, root); u.textContent = sub || ''; return { l, e, u, t }; });
  const MK = (s.p.marks || []).map(([lab, path, rij], i) => { const e = $('div', 'tx jmk', { top: (Y + (s.p.markY || -80) - (rij == null ? i : rij) * 95) + 'px' }, root); /* rij: a mark may share the row of another one */ const tx = $('span', '', {}, e); tx.textContent = lab; const m = $('i', '', {}, e); return { e, m, path }; });
  const texts = buildTexts(s, root);
  return { update(lt) {
    k.style.opacity = String(eOut(prog(lt, 0, .3))); k.style.transform = 'translate(-50%,-50%)';
    const pb = eOut(prog(lt, .05, .5)); bar.style.transform = `scaleX(${pb})`; M.forEach((e, i) => { e.style.opacity = String(eOut(prog(lt, .1 + i * .04, .3))); e.style.transform = 'translate(-50%,-50%)'; });
    if (cut) { const t0 = at(cut.t, s), q = eBack(prog(lt, t0, .35)); cut.l.style.transform = `scaleY(${clamp(q, 0, 1.1)})`; cut.e.style.opacity = String(clamp(q * 2, 0, 1)); cut.e.style.transform = `translate(-50%,-50%) scale(${lerp(.4, 1, q)})`; }
    FL.forEach(o => { const t0 = at(o.t, s), q = eBack(prog(lt, t0, .4)); o.l.style.transform = `scaleY(${clamp(q, 0, 1.1)})`; o.e.style.opacity = String(clamp(q * 2, 0, 1)); o.e.style.transform = `translate(-50%,-50%) scale(${lerp(.4, 1, q)})`; o.u.style.opacity = String(eOut(prog(lt, t0 + .3, .3))); o.u.style.transform = 'translate(-50%,-50%)'; });
    MK.forEach(o => { let cur = -1; o.path.forEach(([, t], j) => { if (lt >= at(t, s)) cur = j; });
      if (cur < 0) { o.e.style.opacity = '0'; return; }
      const [pos, t, mark] = o.path[cur], prev = cur ? o.path[cur - 1][0] : pos, t0 = at(t, s), q = eInOut(prog(lt, t0, .5)), x = px(lerp(prev, pos, q));
      o.e.style.left = x + 'px'; o.e.style.opacity = '1'; o.e.style.transform = `translate(-50%,-50%) scale(${cur ? 1 : lerp(.4, 1, eBack(prog(lt, t0, .35)))})`;
      const mq = eBack(prog(lt, t0 + .5, .3)); o.m.textContent = mark || ''; o.m.className = mark === '✗' ? 'no' : mark === '✓' ? 'ok' : ''; o.m.style.transform = `scale(${mark ? lerp(.2, 1, mq) : 0})`; });
    updTexts(texts, lt, s);
  } };
};
