// Schermafbeeldingen van elk scherm op de laptop (en de hoogte: past het zonder scrollen?). node beelden.mjs <map> <breedte>x<hoogte> [tot]
import fs from 'node:fs'; import { open, stap, click, S, BASE } from './speel.mjs';
const map = process.argv[2] || '/tmp/kv18', [w, h] = (process.argv[3] || '1280x720').split('x').map(Number), KEUS = JSON.parse(process.argv[4] || '{"1":"b","2":"b","3":"a"}'); fs.mkdirSync(map, { recursive: true });
const { browser, page: p, buiten, fouten } = await open({ ctx: { viewport: { width: w, height: h }, hasTouch: w < 600, isMobile: w < 600, reducedMotion: 'reduce' } }); let n = 0; const hoog = [];
const shot = async x => { await p.waitForTimeout(120); const m = await p.evaluate(() => [document.documentElement.scrollHeight, innerHeight, document.documentElement.scrollWidth > innerWidth + 1]); if (m[0] > m[1] + 1 || m[2]) hoog.push(`${x}: ${m[0]} van ${m[1]}${m[2] ? ' BREED' : ''}`); await p.screenshot({ path: `${map}/${String(++n).padStart(2, '0')}-${x}.png` }); };
await p.goto(BASE + 'index.html?proef=1'); await p.evaluate(() => document.fonts.ready); await shot('start'); await click(p, '[data-act="start"]');
for (let r = 1; r <= 3; r++) {
  await click(p, `[data-act="gok"][data-v="${r === 2 ? 1 : 0}"]`); await shot(`gok${r}`); await click(p, `[data-act="zeker"][data-v="${r === 3 ? 0 : 1}"]`);
  const ns = await p.evaluate(r => window.KV18.BRIEF[r - 1].scenes.length, r); for (let i = 0; i < ns; i++) { if (i === 1 || (r === 3 && i === 4)) await shot(`kijk${r}-${i}`); await click(p, '[data-act="scdoor"]'); }
  const st = await p.evaluate(r => window.KV18.MISSIES[r - 1].stappen.map(s => s.id), r);
  for (const id of st) { await shot(`m${r}-${id}`); await stap(p, { fout: ['lijn', 'budget', 'veeg'].includes(id), keus: KEUS, shot: x => shot(`m${r}-${id}-${x}`) }); }
  await shot(`uit${r}`); await click(p, '[data-act="turbo"]'); await shot(`turbo${r}`); await stap(p, { shot: x => shot(`turbo${r}-${x}`) }); await shot(`uit${r}-coach`); await click(p, r < 3 ? '[data-act="naargok"]' : '[data-act="naardoe"]');
}
if (await p.locator('.route').count()) { const { rest } = await import('./rest.mjs'); await rest(p, shot, click); }
console.log(JSON.stringify({ n, hoog, buiten, fouten }, null, 1)); await browser.close();
