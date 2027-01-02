// Gemaakt door tools/structuur-proef/maak_bord.py uit tools/structuur-proef/video/. Niet met de hand wijzigen.
// Escape 18 video-stage: één pure functie van de tijd. window.loadTimeline(TL), dan await window.seek(t) per frame.
// Alles wat beweegt, hangt af van t: geen CSS-overgangen, geen timers. Zo is elke frame te herhalen.
'use strict';
const W = 1920, H = 1080, FPS = 30;
const $ = (h, cls, css, parent) => { const e = document.createElement(h); if (cls) e.className = cls; if (css) Object.assign(e.style, css); if (parent) parent.appendChild(e); return e; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const eInOut = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eBack = t => { t = clamp(t, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const prog = (lt, at, dur) => clamp((lt - at) / dur, 0, 1);
let TL = null, SHOTS = [], REC = '', PRINT = '';
// time spec: number = fraction of the shot; '1.2s' = seconds from the start; 'm2' or 'm2+0.3s' = start of the shot's 3rd segment (+ seconds); '-0.5s' = seconds before the end
function at(spec, s) {
  if (spec == null) return 0;
  if (typeof spec === 'number') return spec * s.dur;
  let m = /^m(\d+)(?:([+-][\d.]+)s)?$/.exec(spec); if (m) return (s.marks[+m[1]] || 0) + (m[2] ? parseFloat(m[2]) : 0);
  m = /^(-?[\d.]+)s$/.exec(spec); if (m) { const v = parseFloat(m[1]); return v < 0 ? s.dur + v : v; }
  return 0;
}
function shake(lt, t0, amp = 8, dur = .28) { const p = (lt - t0) / dur; if (p < 0 || p > 1) return [0, 0]; const a = amp * (1 - p); return [Math.sin(p * 47) * a, Math.cos(p * 39) * a * .7]; }
// ---------- overlay texts (any shot) ----------
function buildTexts(s, root) {
  return (s.p.texts || []).map(x => {
    const e = $('div', 'tx ' + (x.style || 'pill') + (x.color ? ' ' + x.color : ''), {}, root);
    e.innerHTML = x.html || esc(x.text);
    if (x.width) Object.assign(e.style, { whiteSpace: 'normal', width: x.width + 'px' });
    return { x, e };
  });
}
function esc(s) { return String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]); }
function updTexts(list, lt, s) {
  for (const { x, e } of list) {
    const t0 = at(x.at || 0, s), t1 = x.until != null ? at(x.until, s) : 1e9;
    const p = prog(lt, t0, x.anim === 'slow' ? .5 : .32), q = lt > t1 ? prog(lt, t1, .2) : 0;
    const vis = lt >= t0 && q < 1;
    e.style.display = vis ? '' : 'none'; if (!vis) continue;
    const [px, py] = x.pos || [960, 540]; const anchor = x.anchor || 'c';
    const sc = x.anim === 'slam' ? lerp(2.2, 1, eOut(p)) : x.anim === 'none' ? 1 : lerp(.55, 1, eBack(p));
    const dy = x.anim === 'up' ? lerp(40, 0, eOut(p)) : 0;
    const [sx, sy] = x.anim === 'slam' ? shake(lt, t0 + .3 * .32, 10) : [0, 0];
    const tx = anchor === 'l' ? '0%' : anchor === 'r' ? '-100%' : '-50%';
    e.style.left = px + 'px'; e.style.top = py + 'px';
    e.style.transform = `translate(${tx},-50%) translate(${sx}px,${sy + dy}px) scale(${sc}) rotate(${x.rot || 0}deg)`;
    e.style.opacity = String(Math.min(eOut(p * 1.6), 1 - q));
  }
}
// ---------- screen recordings and paper ----------
function buildSO(s, root) {
  const p = s.p, mode = p.mode || 'full';
  const iw = p.size ? p.size[0] : 1366, ih = p.size ? p.size[1] : 768;
  const box = mode === 'full' ? [0, 0, W, H] : mode === 'card' ? (TL.card || [200, 62, 1520, 855]) : [0, 0, W, H];
  if (mode === 'paper') root.classList.add('mg');
  const win = $('div', 'win ' + mode, { left: box[0] + 'px', top: box[1] + 'px', width: box[2] + 'px', height: box[3] + 'px' }, root);
  const cam = $('div', 'cam', { width: iw + 'px', height: ih + 'px' }, win);
  const img = $('img', mode === 'paper' ? 'paperimg' : '', { width: iw + 'px', height: ih + 'px' }, cam);
  const marks = (p.marks || []).map(m => { const e = $('div', 'mk' + (m.kind === 'ring' ? ' ring' : ''), {}, cam); let l = null; if (m.label) { l = $('div', 'mkl', {}, cam); l.textContent = m.label; } return { m, e, l }; });
  const tags = (p.tags || []).map(g => { const e = $('div', 'tag', {}, cam); e.textContent = g.text || 'VOORBEELD'; return { g, e }; });
  for (const b of p.blur || []) $('div', 'blurbox', { left: b[0] + 'px', top: b[1] + 'px', width: (b[2] - b[0]) + 'px', height: (b[3] - b[1]) + 'px' }, cam);
  let chip = null; if (p.chip) { chip = $('div', 'phchip', { position: 'absolute', left: (mode === 'paper' ? (TL.card || [200])[0] : box[0]) + 'px', top: '0px', zIndex: 6 }, root); chip.innerHTML = p.chip; }
  const texts = buildTexts(s, root);
  const base = mode === 'paper' ? (p.fit || 940) / ih : box[2] / iw;
  const cams = (p.cam || [{ at: 0, z: 1 }]).map(k => ({ ...k }));
  return {
    imgs: [img],
    async update(lt) {
      // image: still or clip frame
      let src;
      if (p.clip) { const n = Math.floor(lt * FPS * (p.rate || 1)); const f = clamp((p.f0 || 0) + n, p.f0 || 0, p.f1); src = `${REC}${p.clip}/f${String(f).padStart(4, '0')}.jpg`; }
      else src = p.print ? PRINT + p.print : REC + p.src + '.jpg';
      if (img.dataset.src !== src) { img.dataset.src = src; img.src = src; await img.decode().catch(() => {}); }
      // camera
      let k0 = cams[0], k1 = cams[0];
      for (let i = 0; i < cams.length; i++) { if (at(cams[i].at, s) <= lt) k0 = cams[i], k1 = cams[i + 1] || cams[i]; }
      const a0 = at(k0.at, s), a1 = at(k1.at, s), u = k1 === k0 ? 0 : eInOut((lt - a0) / Math.max(.001, a1 - a0));
      const z = lerp(k0.z || 1, k1.z || 1, u), fx = lerp(k0.x ?? iw / 2, k1.x ?? iw / 2, u), fy = lerp(k0.y ?? ih / 2, k1.y ?? ih / 2, u);
      const sc = base * z; let tx = box[2] / 2 - fx * sc, ty = box[3] / 2 - fy * sc;
      if (mode !== 'paper') { tx = clamp(tx, Math.min(0, box[2] - iw * sc), 0); ty = clamp(ty, Math.min(0, box[3] - ih * sc), 0); }
      const [shx, shy] = p.shakeAt != null ? shake(lt, at(p.shakeAt, s), 9) : [0, 0];
      cam.style.transform = `translate(${tx + shx}px,${ty + shy}px) scale(${sc})` + (p.rot ? ` rotate(${p.rot}deg)` : '');
      for (const { m, e, l } of marks) {
        const t0 = at(m.at || 0, s), t1 = m.until != null ? at(m.until, s) : 1e9; const vis = lt >= t0 && lt < t1;
        e.style.display = vis ? '' : 'none'; if (l) l.style.display = vis ? '' : 'none'; if (!vis) continue;
        const pp = eBack(prog(lt, t0, .35)), pad = lerp(40, 10, pp), [x0, y0, x1, y1] = m.rect;
        const bw = 6 / sc; e.style.borderWidth = bw + 'px'; e.style.borderRadius = (m.kind === 'ring' ? '50%' : (14 / sc) + 'px');
        e.style.boxShadow = `0 0 0 ${4 / sc}px rgba(16,38,47,.55),0 0 ${34 / sc}px rgba(242,180,60,.75)`;
        Object.assign(e.style, { left: (x0 - pad / sc) + 'px', top: (y0 - pad / sc) + 'px', width: (x1 - x0 + 2 * pad / sc) + 'px', height: (y1 - y0 + 2 * pad / sc) + 'px', opacity: String(clamp(pp * 1.5, 0, 1)) });
        if (l) { Object.assign(l.style, { left: (x0 - 10 / sc) + 'px', top: (m.below ? y1 + 70 / sc : y0 - 14 / sc) + 'px', fontSize: (30 / sc) + 'px', padding: `${10 / sc}px ${16 / sc}px`, borderRadius: (12 / sc) + 'px', opacity: String(clamp(pp * 1.5, 0, 1)) }); }
      }
      for (const { g, e } of tags) { const t0 = at(g.at || 0, s); e.style.display = lt >= t0 ? '' : 'none'; Object.assign(e.style, { left: g.pos[0] + 'px', top: g.pos[1] + 'px', fontSize: (22 / sc) + 'px', padding: `${7 / sc}px ${11 / sc}px`, borderWidth: (3 / sc) + 'px', borderRadius: (8 / sc) + 'px' }); }
      if (chip) { const pp = eOut(prog(lt, 0, .35)); chip.style.transform = `translateY(${lerp(-80, 0, pp)}px)`; }
      updTexts(texts, lt, s);
    }
  };
}
// ---------- motion graphics ----------
const MG = {};
MG.stamp = (s, root) => {
  const clk = $('div', 'tx', { font: '600 300px/1 var(--mono)', color: '#fff', left: '960px', top: '560px', textShadow: '0 20px 60px rgba(0,0,0,.6)' }, root); clk.textContent = s.p.clock || '24:00';
  const st = $('div', 'tx', { font: '900 120px/1 var(--disp)', color: 'var(--sun)', border: '12px solid var(--sun)', borderRadius: '22px', padding: '18px 40px 10px', left: '960px', top: '300px', letterSpacing: '.08em' }, root); st.textContent = s.p.word || 'MISSIE';
  return { update(lt) {
    const p = eOut(prog(lt, 0, .22)); const [a, b] = shake(lt, .22, 14);
    clk.style.transform = `translate(-50%,-50%) translate(${a}px,${b}px) scale(${lerp(2.6, 1, p)})`; clk.style.opacity = String(p);
    const q = eOut(prog(lt, .38, .2)); const [c, d] = shake(lt, .58, 12);
    st.style.transform = `translate(-50%,-50%) translate(${c}px,${d}px) rotate(-7deg) scale(${lerp(3, 1, q)})`; st.style.opacity = String(q);
  } };
};
function kastEl(root, x, y, sc = 1) {
  const k = $('div', 'kast', { left: x + 'px', top: y + 'px', transform: `scale(${sc})`, transformOrigin: '50% 100%' }, root);
  const locks = $('div', 'locks', {}, k); const L = [];
  for (let i = 0; i < 4; i++) { const l = $('div', 'lock', {}, locks); $('div', 'sh', {}, l); $('div', 'bd', {}, l); L.push(l); }
  for (let i = 0; i < 3; i++) { const d = $('div', 'dr', { top: (48 + i * 190) + 'px' }, k); $('i', '', {}, d); $('em', '', {}, d); }
  return { k, L };
}
MG.kast = (s, root) => {
  const { k, L } = kastEl(root, 700, 380); k.style.transformOrigin = '50% 0';
  const texts = buildTexts(s, root);
  return { update(lt) {
    const z = lerp(.72, .82, eInOut(lt / s.dur)); const p = eBack(prog(lt, 0, .45));
    k.style.transform = `translateY(${lerp(240, 0, p)}px) scale(${z})`; k.style.opacity = String(clamp(p * 2, 0, 1));
    const opens = s.p.open || [];
    L.forEach((l, i) => { const t0 = opens[i] != null ? at(opens[i], s) : 1e9; const q = eBack(prog(lt, t0, .25)); l.classList.toggle('open', lt >= t0); l.firstChild.style.transform = `translateY(${-22 * q}px)`; l.style.transform = `translateY(${lt < t0 ? Math.sin(lt * 18 + i) * 1.5 : 0}px)`; });
    updTexts(texts, lt, s);
  } };
};
MG.clock = (s, root) => {
  const c = $('div', 'tx', { font: '600 330px/1 var(--mono)', left: '960px', top: '500px', color: '#fff', textShadow: '0 20px 60px rgba(0,0,0,.6)' }, root);
  const texts = buildTexts(s, root); const start = s.p.from || 24 * 60, speed = s.p.speed || 1;
  return { update(lt) {
    const sec = Math.max(0, Math.ceil(start - lt * speed)); c.textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    const p = eBack(prog(lt, 0, .3)); const pulse = 1 + .025 * Math.max(0, Math.cos((lt * speed % 1) * Math.PI * 2)) * (lt > .3 ? 1 : 0);
    c.style.transform = `translate(-50%,-50%) scale(${lerp(.6, 1, p) * pulse})`; c.style.opacity = String(clamp(p * 2, 0, 1));
    updTexts(texts, lt, s);
  } };
};
MG.inbox = (s, root) => {
  const door = $('div', 'door', { left: '260px', top: '300px' }, root); const pl = $('div', 'plate', {}, door); pl.textContent = s.p.plate || 'DECAAN'; $('div', 'knob', {}, door);
  const sign = $('div', 'sign', { left: '310px', top: '520px', width: '230px' }, root); sign.textContent = s.p.sign || 'Deze week op cursus';
  const ib = $('div', 'inbox', { left: '880px', top: '330px' }, root); const tt = $('div', 'ttl', {}, ib); tt.textContent = 'Inbox';
  for (let i = 0; i < 5; i++) $('div', 'row', { width: (90 - i * 9) + '%' }, ib);
  const bd = $('div', 'badge', {}, ib);
  const texts = buildTexts(s, root); const counts = s.p.counts || [3, 12, 27];
  return { update(lt) {
    const p = eOut(prog(lt, 0, .35)); door.style.transform = `translateX(${lerp(-200, 0, p)}px)`; door.style.opacity = String(p);
    sign.style.transform = `rotate(${Math.sin(lt * 5) * 6 * Math.exp(-lt * .8)}deg)`; sign.style.opacity = String(eOut(prog(lt, .15, .3)));
    const q = eBack(prog(lt, .12, .4)); ib.style.transform = `translateY(${lerp(80, 0, q)}px) scale(${lerp(.8, 1, q)})`; ib.style.opacity = String(clamp(q * 2, 0, 1));
    const n = counts.length; let idx = 0; const step = s.dur * .62 / n; for (let i = 0; i < n; i++) if (lt >= .3 + i * step) idx = i;
    bd.textContent = counts[idx]; const tb = .3 + idx * step; const bp = eBack(prog(lt, tb, .22)); bd.style.transform = `scale(${lerp(1.5, 1, bp)})`;
    ib.style.marginLeft = (Math.sin((lt - tb) * 60) * 6 * Math.max(0, 1 - (lt - tb) * 5)) + 'px';
    updTexts(texts, lt, s);
  } };
};
MG.words = (s, root) => { const texts = buildTexts(s, root); return { update(lt) { root.style.setProperty('--drift', (lt * 30) + 'px'); updTexts(texts, lt, s); } }; };
MG.ranks = (s, root) => {
  const R = [['BRONS', 'linear-gradient(160deg,#e2a46b,#a8612d)', s.p.lines[0]], ['ZILVER', 'linear-gradient(160deg,#eef3f5,#9fb0b7)', s.p.lines[1]], ['GOUD', 'linear-gradient(160deg,#ffe08a,#e0a226)', s.p.lines[2]]];
  const cards = R.map(([nm, g, th], i) => { const c = $('div', 'rank', { left: (250 + i * 500) + 'px', top: '170px' }, root); const md = $('div', 'md', { background: g }, c); md.textContent = '★'; const n = $('div', 'nm', {}, c); n.textContent = nm; const t = $('div', 'th', {}, c); t.textContent = th; return c; });
  const texts = buildTexts(s, root);
  return { update(lt) {
    cards.forEach((c, i) => { const p = eBack(prog(lt, .1 + i * .22, .45)); c.style.transform = `perspective(1400px) rotateY(${lerp(95, 0, eOut(prog(lt, .1 + i * .22, .45)))}deg) scale(${lerp(.7, i === 2 ? 1.08 : 1, p)})`; c.style.opacity = String(clamp(p * 3, 0, 1)); });
    const g = cards[2]; const glow = .5 + .5 * Math.sin(lt * 5); g.style.boxShadow = `0 30px 70px rgba(0,0,0,.55),0 0 ${40 + glow * 50}px rgba(242,180,60,${.35 + glow * .35})`; g.style.borderColor = 'rgba(242,180,60,.9)';
    updTexts(texts, lt, s);
  } };
};
MG.board = (s, root) => {
  const b = $('div', 'board', {}, root); const h = $('div', 'bh', {}, b); h.textContent = s.p.head || 'OP HET BORD';
  const lines = s.p.lines.map(l => { const d = $('div', 'ln', {}, b); d.innerHTML = `<b>${esc(l[0])}</b><span>${esc(l[1] || '')}</span>` + (l[2] ? ` <span class="v">${esc(l[2])}</span>` : '') + (l[3] ? `<span class="ex">${esc(l[3])}</span>` : ''); return { d, l }; });
  const texts = buildTexts(s, root);
  return { update(lt) {
    const p = eOut(prog(lt, 0, .35)); b.style.transform = `translateY(${lerp(120, 0, p)}px)`; b.style.opacity = String(p);
    lines.forEach(({ d, l }, i) => { const t0 = l[4] != null ? at(l[4], s) : .25 + i * .35; const q = prog(lt, t0, .45); d.style.clipPath = `inset(-20px ${100 - q * 100}% -20px -20px)`; const v = d.querySelector('.v'); if (v) { const tv = l[5] != null ? at(l[5], s) : t0 + .5; const r = eBack(prog(lt, tv, .3)); v.style.display = lt >= tv ? '' : 'none'; v.style.transform = `scale(${lerp(1.8, 1, r)})`; v.style.display = lt >= tv ? 'inline-block' : 'none'; } });
    updTexts(texts, lt, s);
  } };
};
MG.split = (s, root) => {
  const L = $('div', 'half', { left: '0', background: 'linear-gradient(160deg,#04807a,#035652)' }, root), R = $('div', 'half', { left: '960px', background: 'linear-gradient(160deg,#1d3d45,#0f252c)' }, root);
  const mk = (txt, sub, x) => { const t = $('div', 'tx l', { left: x + 'px', top: '600px' }, root); t.textContent = txt; const u = $('div', 'tx s', { left: x + 'px', top: '720px', color: 'rgba(255,255,255,.9)' }, root); u.textContent = sub; return [t, u]; };
  const icoL = $('div', 'abs', { left: '370px', top: '250px', width: '220px', height: '160px', borderRadius: '40px', background: '#fff' }, root); $('div', 'abs', { left: '40px', top: '140px', width: 0, height: 0, borderLeft: '30px solid transparent', borderRight: '30px solid transparent', borderTop: '50px solid #fff' }, icoL);
  for (let i = 0; i < 3; i++) $('div', 'abs', { left: '40px', top: (36 + i * 34) + 'px', width: (140 - i * 30) + 'px', height: '16px', borderRadius: '8px', background: 'var(--teal)' }, icoL);
  const icoR = $('div', 'abs', { left: '1360px', top: '260px', width: '140px', height: '140px', borderRadius: '50%', background: 'var(--sun)' }, root);
  const ring = $('div', 'abs', { left: '1330px', top: '230px', width: '200px', height: '200px', borderRadius: '50%', border: '8px solid var(--sun)' }, root);
  const [lt1, ls1] = mk('LEZER', s.p.subL || 'leest zacht voor', 480), [rt1, rs1] = mk('KLIKKER', s.p.subR || 'tikt als jullie het eens zijn', 1440);
  const sw = $('div', 'tx', { left: '960px', top: '450px', width: '170px', height: '170px', borderRadius: '50%', background: '#fff', color: 'var(--ink)', font: '900 96px/170px var(--disp)', textAlign: 'center' }, root); sw.textContent = '⇄';
  const lab = $('div', 'tx pill', { left: '960px', top: '880px' }, root); lab.textContent = s.p.swapText || 'WISSEL BIJ ELKE ZAAK';
  return { update(lt) {
    const p = eOut(prog(lt, 0, .3)); L.style.transform = `translateX(${lerp(-960, 0, p)}px)`; R.style.transform = `translateX(${lerp(960, 0, p)}px)`;
    const ts = s.p.swapAt != null ? at(s.p.swapAt, s) : 1e9; const q = eInOut(prog(lt, ts, .55));
    const xa = lerp(480, 1440, q), xb = lerp(1440, 480, q);
    for (const [e, x] of [[lt1, xa], [ls1, xa], [rt1, xb], [rs1, xb]]) { e.style.left = x + 'px'; e.style.transform = `translate(-50%,-50%) scale(${lerp(.7, 1, eBack(prog(lt, .15, .35)))})`; e.style.opacity = String(eOut(prog(lt, .15, .25))); }
    icoL.style.transform = `translateX(${q * 960}px) scale(${lerp(.5, 1, eBack(prog(lt, .2, .35)))})`; icoR.style.transform = `translateX(${-q * 960}px) scale(${lerp(.5, 1, eBack(prog(lt, .25, .35)))})`;
    const rp = (lt * 1.6) % 1; ring.style.transform = `translateX(${-q * 960}px) scale(${.7 + rp * .6})`; ring.style.opacity = String(1 - rp);
    const sp = eBack(prog(lt, ts - .1, .35)); sw.style.transform = `translate(-50%,-50%) rotate(${q * 180}deg) scale(${lt >= ts - .1 ? lerp(.2, 1, sp) : 0})`;
    lab.style.transform = `translate(-50%,-50%) scale(${lt >= ts ? lerp(.5, 1, eBack(prog(lt, ts, .35))) : 0})`;
  } };
};
MG.queue = (s, root) => {
  $('div', 'abs', { left: 0, right: 0, top: '880px', height: '200px', background: 'rgba(0,0,0,.25)' }, root);
  const door = $('div', 'door', { left: '1420px', top: '260px' }, root); const pl = $('div', 'plate', {}, door); pl.textContent = 'DECAAN'; $('div', 'knob', {}, door);
  const cols = ['#e2a46b', '#3db3a9', '#9db1b3', '#f2b43c', '#c98a9a', '#7fa7d9', '#a3c47a'];
  const figs = cols.map((c, i) => { const f = $('div', 'fig', { left: (1270 - i * 150) + 'px', top: '680px' }, root); $('div', 'hd', { background: c }, f); $('div', 'by', { background: c, filter: 'brightness(.85)' }, f); return f; });
  const bar = $('div', 'abs', { left: '200px', top: '200px', width: '1100px', height: '26px', borderRadius: '13px', background: 'rgba(255,255,255,.15)', overflow: 'hidden' }, root); const fill = $('div', 'abs', { left: 0, top: 0, bottom: 0, background: 'var(--sun)' }, bar);
  const tm = $('div', 'tx', { left: '200px', top: '160px', font: '600 46px/1 var(--mono)', color: '#fff' }, root);
  const texts = buildTexts(s, root); const vig = $('div', 'abs', { inset: 0, pointerEvents: 'none' }, root);
  return { update(lt) {
    figs.forEach((f, i) => { const p = eOut(prog(lt, .05 * i, .4)); f.style.transform = `translateX(${lerp(-300, 0, p)}px) translateY(${Math.abs(Math.sin(lt * 7 + i)) * -10}px)`; f.style.opacity = String(p); });
    const left = Math.max(0, 103 - lt * 9); fill.style.width = (left / 120 * 100) + '%'; tm.textContent = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'); tm.style.transform = 'translate(0,-50%)';
    const hb = Math.pow(Math.max(0, Math.sin(lt * Math.PI * 2 * .9)), 8); vig.style.boxShadow = `inset 0 0 ${200 + hb * 120}px rgba(120,10,20,${.25 + hb * .25})`;
    updTexts(texts, lt, s);
  } };
};
MG.player = (s, root) => {
  const pl = $('div', 'player', {}, root);
  const t = $('div', 'tx', { left: '608px', top: '260px', transform: 'translate(-50%,-50%)', font: '600 30px/1 var(--mono)', letterSpacing: '.14em', color: 'var(--sun)' }, pl); t.textContent = s.p.kicker || 'ROUTE 18 · KLASVIDEO · VERSIE 1.2';
  const h = $('div', 'tx', { left: '608px', top: '350px', transform: 'translate(-50%,-50%)', font: '900 76px/1 var(--disp)', color: '#fff' }, pl); h.textContent = s.p.title || 'MISSIE: OPEN DE ARCHIEFKAST';
  const play = $('div', 'abs', { left: '545px', top: '440px', width: '130px', height: '130px', borderRadius: '50%', background: 'var(--sun)' }, pl); $('div', 'abs', { left: '50px', top: '35px', width: 0, height: 0, borderTop: '30px solid transparent', borderBottom: '30px solid transparent', borderLeft: '48px solid var(--ink)' }, play);
  const pb = $('div', 'abs', { left: '60px', right: '60px', top: '640px', height: '12px', borderRadius: '6px', background: 'rgba(255,255,255,.2)' }, pl); const pf = $('div', 'abs', { left: 0, top: 0, bottom: 0, borderRadius: '6px', background: 'var(--sun)' }, pb);
  const sp = $('div', 'tx', { left: '1120px', top: '600px', font: '800 40px/1 var(--disp)', color: '#fff' }, pl); sp.textContent = '🔊';
  const texts = buildTexts(s, root);
  return { update(lt) { const p = eOut(prog(lt, 0, .4)); pl.style.transform = `scale(${lerp(.9, 1, p)})`; pl.style.opacity = String(p); pf.style.width = Math.min(100, lt / s.dur * 35) + '%'; play.style.transform = `scale(${1 + .06 * Math.sin(lt * 6)})`; updTexts(texts, lt, s); } };
};
MG.tiles = (s, root) => {
  const T = s.p.tiles.map((x, i) => { const e = $('div', 'tile', { left: (150 + i * 590) + 'px', top: '300px' }, root); e.innerHTML = `<div class="n">${i + 1}</div><div class="h">${esc(x[0])}</div><div class="s">${esc(x[1] || '')}</div>`; return e; });
  const A = [0, 1].map(i => { const a = $('div', 'arrow', { left: (585 + i * 590) + 'px', top: '400px' }, root); a.textContent = '→'; return a; });
  const texts = buildTexts(s, root);
  return { update(lt) { T.forEach((e, i) => { const t0 = s.p.at ? at(s.p.at[i], s) : .1 + i * .4; const p = eBack(prog(lt, t0, .4)); e.style.transform = `translateY(${lerp(80, 0, p)}px) scale(${lerp(.7, 1, p)})`; e.style.opacity = String(clamp(p * 2, 0, 1)); }); A.forEach((a, i) => { const t0 = s.p.at ? at(s.p.at[i + 1], s) - .15 : .35 + i * .4; a.style.opacity = String(eOut(prog(lt, t0, .25))); }); updTexts(texts, lt, s); } };
};
MG.vote = (s, root) => {
  const c1 = $('div', 'circ', { left: '420px', top: '260px', background: 'var(--teal2)', color: 'var(--ink)' }, root); c1.textContent = '1';
  const c2 = $('div', 'circ', { left: '1200px', top: '260px', background: 'var(--sun)', color: 'var(--ink)' }, root); c2.textContent = '2';
  const l1 = $('div', 'tx m', { left: '570px', top: '650px' }, root); l1.textContent = 'klopt';
  const l2 = $('div', 'tx m', { left: '1350px', top: '650px' }, root); l2.textContent = 'klopt niet';
  const texts = buildTexts(s, root);
  return { update(lt) { [[c1, .1], [c2, .35]].forEach(([c, t0]) => { const p = eBack(prog(lt, t0, .4)); c.style.transform = `scale(${lerp(.3, 1, p)})`; c.style.opacity = String(clamp(p * 2, 0, 1)); }); [[l1, .3], [l2, .55]].forEach(([l, t0]) => { l.style.transform = 'translate(-50%,-50%)'; l.style.opacity = String(eOut(prog(lt, t0, .3))); }); updTexts(texts, lt, s); } };
};
MG.watch = (s, root) => {
  const w = $('div', 'watch', { left: '1280px', top: '320px' }, root); const tx = $('div', '', {}, w);
  const texts = buildTexts(s, root);
  return { update(lt) { const p = eBack(prog(lt, .1, .4)); w.style.transform = `scale(${lerp(.4, 1, p)})`; w.style.opacity = String(clamp(p * 2, 0, 1)); const sec = Math.min(300, Math.floor(lt * 60)); tx.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); updTexts(texts, lt, s); } };
};
MG.title = (s, root) => {
  const k = $('div', 'tx k', { left: '960px', top: '330px', fontSize: '34px' }, root); k.textContent = s.p.kicker || '';
  const h = $('div', 'tx', { left: '960px', top: '470px', font: '900 132px/1 var(--disp)', color: '#fff', fontStretch: '90%' }, root); h.textContent = s.p.title || '';
  const u = $('div', 'tx s', { left: '960px', top: '610px', color: 'rgba(255,255,255,.88)' }, root); u.textContent = s.p.sub || '';
  const bar = $('div', 'abs', { left: '760px', top: '690px', height: '10px', borderRadius: '5px', background: 'var(--sun)' }, root);
  let lock = null; if (s.p.kast) { const kk = kastEl(root, 1500, 470, .55); lock = kk; }
  const texts = buildTexts(s, root);
  return { update(lt) {
    const a = eOut(prog(lt, .05, .45)), b = eBack(prog(lt, .2, .5)), c = eOut(prog(lt, .45, .45));
    k.style.transform = `translate(-50%,-50%) translateY(${lerp(30, 0, a)}px)`; k.style.opacity = String(a);
    h.style.transform = `translate(-50%,-50%) scale(${lerp(.8, 1, b)})`; h.style.opacity = String(clamp(b * 2, 0, 1));
    u.style.transform = `translate(-50%,-50%) translateY(${lerp(30, 0, c)}px)`; u.style.opacity = String(c);
    bar.style.width = (400 * eInOut(prog(lt, .5, .6))) + 'px';
    if (lock) { lock.k.style.opacity = String(eOut(prog(lt, .4, .5))); lock.L.forEach((l, i) => { const o = i < (s.p.open || 0); l.classList.toggle('open', o); l.firstChild.style.transform = o ? 'translateY(-22px)' : ''; }); }
    updTexts(texts, lt, s);
  } };
};
MG.endklas = (s, root) => {
  const { k, L } = kastEl(root, 700, 330); k.style.transformOrigin = '50% 0';
  const texts = buildTexts(s, root);
  return { update(lt) {
    const hold = s.p.hold != null ? at(s.p.hold, s) : 1e9;
    const p = eBack(prog(lt, 0, .3)); const [a, b] = lt < hold ? shake(lt, (Math.floor(lt / .45)) * .45, 10, .35) : [0, 0];
    const z = lt < hold ? lerp(.62, .86, p) : lerp(.86, .72, eInOut(prog(lt, hold, .45)));
    const y = lt < hold ? 0 : lerp(0, -40, eInOut(prog(lt, hold, .45)));
    const x = lt < hold ? 0 : lerp(0, -470, eInOut(prog(lt, hold, .45)));
    k.style.transform = `translate(${a + x}px,${b + y}px) scale(${z})`; k.style.opacity = String(clamp(p * 2, 0, 1));
    L.forEach((l, i) => { const t0 = hold + .5 + i * .12; const q = eBack(prog(lt, t0, .25)); l.classList.toggle('open', lt >= t0); l.firstChild.style.transform = `translateY(${-22 * q}px)`; });
    updTexts(texts, lt, s);
  } };
};
// ---------- timeline ----------
function build(s) {
  const root = $('div', 'shot' + (s.type === 'so' ? '' : ' mg'), { display: 'none' }, document.getElementById('shots'));
  const r = s.type === 'so' ? buildSO(s, root) : MG[s.type](s, root);
  r.root = root; return r;
}
window.loadTimeline = (tl, rec, print) => {
  TL = tl; REC = rec; PRINT = print;
  document.getElementById('shots').innerHTML = '';
  SHOTS = TL.shots.map(s => { const x = { ...s, p: s.p || {}, dur: s.t1 - s.t0, marks: s.marks || [0] }; x.r = build(x); return x; });
  document.getElementById('prog').style.display = TL.progress ? '' : 'none';
  const tb = document.getElementById('tlbar'); tb.innerHTML = ''; const cb = TL.card || [200, 62, 1520, 855]; Object.assign(tb.style, { left: cb[0] + 'px', width: cb[2] + 'px', top: (cb[1] + cb[3] + 14) + 'px' });
  document.getElementById('cap').style.setProperty('--cs', (TL.capSize || 50) + 'px');
  for (const [f, lab] of TL.phases || []) { const d = $('div', '', {}, tb); d.style.setProperty('--f', f); d.textContent = lab; }
  return SHOTS.length;
};
function trans(type, p, dir) { // returns [transform, opacity] for incoming (dir=1) or outgoing (dir=-1)
  const e = eOut(p);
  if (type === 'push') return dir > 0 ? [`translateX(${(1 - e) * 100}%)`, 1] : [`translateX(${-e * 35}%) scale(${1 - .06 * e})`, 1 - .5 * e];
  if (type === 'zoom') return dir > 0 ? [`scale(${lerp(.82, 1, e)})`, e] : [`scale(${lerp(1, 1.18, e)})`, 1 - e];
  if (type === 'up') return dir > 0 ? [`translateY(${(1 - e) * 100}%)`, 1] : [`translateY(${-e * 25}%)`, 1 - .6 * e];
  if (type === 'fade') return dir > 0 ? ['none', eInOut(p)] : ['none', 1];
  return ['none', 1];
}
window.seek = async t => {
  let cur = -1; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t0) cur = i;
  cur = Math.max(0, cur);
  const tasks = [];
  SHOTS.forEach((s, i) => {
    const nxt = SHOTS[i + 1]; const outP = nxt && i === cur - 1 ? (t - nxt.t0) / (nxt.tr || 0) : null;
    const showOut = i === cur - 1 && nxt && nxt.tr > 0 && t < nxt.t0 + nxt.tr;
    const vis = i === cur || showOut;
    s.r.root.style.display = vis ? '' : 'none'; if (!vis) return;
    let tf = 'none', op = 1, z = 1;
    if (i === cur && s.tr > 0 && t < s.t0 + s.tr) { [tf, op] = trans(s.trType || 'push', (t - s.t0) / s.tr, 1); z = 2; }
    else if (showOut) { [tf, op] = trans(nxt.trType || 'push', outP, -1); z = 1; }
    else z = 2;
    s.r.root.style.transform = tf; s.r.root.style.opacity = String(op); s.r.root.style.zIndex = String(z);
    tasks.push(s.r.update(Math.max(0, t - s.t0)));
  });
  await Promise.all(tasks);
  // brand, progress, phases, captions
  const s = SHOTS[cur];
  document.getElementById('brand').style.display = !s || s.type === 'so' || s.p.nobrand ? 'none' : '';
  if (TL.progress) document.getElementById('prog').style.width = (clamp(t / TL.duration, 0, 1) * 100) + '%';
  const tb = document.getElementById('tlbar'); const ph = s && s.p.phase != null ? s.p.phase : null;
  tb.style.opacity = ph == null ? '0' : '1'; [...tb.children].forEach((d, i) => { d.className = ph == null ? '' : i === ph ? 'on' : i < ph ? 'past' : ''; });
  const cap = document.getElementById('cap'); const c = (TL.captions || []).find(x => t >= x.t0 && t < x.t1);
  if (!c || TL.nocaps) cap.innerHTML = '';
  else if (TL.wordHighlight && c.words) cap.innerHTML = '<div class="cb">' + c.lines.map((ln, li) => c.words.filter(w => w.line === li).map(w => `<span class="${t >= w.t1 ? 'done' : t >= w.t0 ? 'on' : 'todo'}">${esc(w.w)}</span>`).join(' ')).join('<br>') + '</div>';
  else cap.innerHTML = '<div class="cb">' + c.lines.map(esc).join('<br>') + '</div>';
  return true;
};
window.ready = () => document.fonts.ready.then(() => true);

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

// ----- the board plays the stage per sentence (route-18-cycli/bord.js calls this in its iframe) -----
(() => {
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let run = 0, D = null; const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 900), b = document.body; b.style.transformOrigin = '0 0'; b.style.transform = `scale(${k})`; };
  addEventListener('resize', fit); fit();
  window.E18_PODIUM = {
    load(z) { D = window.E18_BRIEFING[z]; window.loadTimeline(Object.assign({ nocaps: true, captions: [] }, D.tl), '', ''); return D.steps.length; },
    steps: z => window.E18_BRIEFING[z].steps,
    async play(i, sound) { // sentence i: from its first frame to just before the next one, then the picture waits for the teacher
      const me = ++run, s = D.steps[i], end = Math.max(s.t0, s.t1 - .04); if (!s) return; if (RM()) { await window.seek(end); return; }
      const t0 = performance.now(); let last = s.t0 - .001;
      const step = async () => { if (me !== run) return; const t = Math.min(end, s.t0 + (performance.now() - t0) / 1000); await window.seek(t); if (sound) D.sfx.forEach(([at, n]) => { if (at > last && at <= t) sound(n); }); last = t; if (t < end) requestAnimationFrame(step); }; step();
    },
    async still(i) { run++; await window.seek(Math.max(0, D.steps[i].t1 - .04)); }
  };
  window.ready().then(() => { document.documentElement.dataset.klaar = '1'; });
})();
