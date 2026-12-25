// De leerlingpagina in jsdom, met een eigen klok, zonder browser: licht genoeg voor het tijdmodel en de inhoudstest. Geeft een "page" met het kleine
// stukje van de Playwright-API dat speel.mjs (stap) gebruikt. jsdom zit niet in de repo: JSDOM=/pad/naar/jsdom/lib/api.js node ...
import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const { JSDOM, VirtualConsole } = (await import(process.env.JSDOM || 'jsdom')).default || await import(process.env.JSDOM || 'jsdom');
const D = fileURLToPath(new URL('../../../klaar-voor-18/sessie-1/', import.meta.url));
export function lichtePagina(naam = 'index.html', q = '') {
  const fouten = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) fouten.push(e.message); });
  const html = fs.readFileSync(D + naam, 'utf8'), dom = new JSDOM(html.replace(/<script src="([^"]+)"><\/script>/g, '').replace(/<meta http-equiv[^>]*>/, ''), { url: 'http://127.0.0.1/' + naam + q, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }), w = dom.window;
  let t = Date.parse('2027-02-02T10:00:00+01:00'); const t0 = t; w.Date.now = () => Math.round(t); w.__ticks = []; const si = w.setInterval; void si; w.setInterval = f => { w.__ticks.push(f); return w.__ticks.length; }; w.clearInterval = i => { if (i) w.__ticks[i - 1] = null; };
  w.matchMedia = () => ({ matches: true }); w.scrollTo = () => {}; w.confirm = () => true; w.TextEncoder = TextEncoder; w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
  Object.defineProperty(w.HTMLElement.prototype, 'innerText', { get() { const o = []; const loop = n => n.childNodes.forEach(c => { if (c.nodeType === 3) o.push(c.data); else if (c.nodeType === 1 && !/^(SVG|STYLE)$/i.test(c.tagName) && !(c.classList && c.classList.contains('sr'))) loop(c); }); loop(this); return o.join(' ').replace(/\s+/g, ' ').trim(); } });
  w.eval([...html.matchAll(/<script src="([^"]+)"/g)].map(m => fs.readFileSync(D + m[1], 'utf8').replace(/^'use strict';$/gm, '')).join('\n;\n'));
  const tik = () => w.__ticks.forEach(f => f && f()), vind = sel => { const e = w.document.querySelector(sel); if (!e) throw new Error(`geen ${sel} op scherm ${w.document.body.dataset.scr}`); return e; };
  const page = { evaluate: async (f, a) => w.eval(`(${f})`)(a), waitForTimeout: async () => {}, locator: sel => ({ first() { return this; }, count: async () => w.document.querySelectorAll(sel).length, click: async () => { const e = vind(sel); if (e.disabled) throw new Error('uit: ' + sel); e.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); }, fill: async v => { const e = vind(sel); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); }, submit: async () => vind(sel).dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })) }) };
  return { w, page, fouten, sec: () => (t - t0) / 1000, vooruit: s => { t += Math.max(0, s) * 1000; tik(); } };
}
