// Schermafbeeldingen van elke fase van het klasbord, en de docentpagina en de planner. node bordbeelden.mjs <map> [1920x1080]
import fs from 'node:fs'; import { open, BASE } from './speel.mjs';
const map = process.argv[2] || '/tmp/kv18b', [w, h] = (process.argv[3] || '1920x1080').split('x').map(Number); fs.mkdirSync(map, { recursive: true });
const { browser, ctx, page: p, buiten, fouten } = await open({ ctx: { viewport: { width: w, height: h }, reducedMotion: 'reduce' } }); let n = 0; const uit = [];
const shot = async x => { await p.waitForTimeout(110); const m = await p.evaluate(() => { const s = document.getElementById('stage'), c = s && s.firstElementChild; if (!c) return 0; const a = s.getBoundingClientRect(), b = c.getBoundingClientRect(); return [Math.round(b.height - a.height), c.scrollWidth > a.width + 2 ? 'breed' : '']; }); if (m && (m[0] > 0 || m[1])) uit.push(`${x}: ${m[0]} px te hoog ${m[1]}`); await p.screenshot({ path: `${map}/${String(++n).padStart(2, '0')}-${x}.png` }); };
await p.goto(BASE + 'bord.html'); await p.evaluate(() => document.fonts.ready); await shot('klaarzetten');
const go = f => p.evaluate(f => window.KVBORD.go(f), f), verder = () => p.evaluate(() => window.KVBORD.verder());
await go('intro'); for (let i = 0; i < 7; i++) { await shot('intro' + (i + 1)); if (i < 6) await verder(); }
await go('laptops'); await shot('laptops');
for (const r of [1, 2, 3]) { await go('gok' + r); await shot('gok' + r); await go('brief' + r); const m = await p.evaluate(r => window.KV18.BRIEF[r - 1].scenes.length, r); for (let i = 0; i < m; i++) { await shot(`kijk${r}-${i + 1}`); if (i < m - 1) await verder(); } await go('mis' + r); await shot('missie' + r); await go('kies' + r); await shot('handen' + r); }
await go('doe'); await p.evaluate(() => window.KVBORD.zet({ doe: 17 })); await shot('doe'); await go('deur'); await shot('deur'); await verder(); await shot('aftellen'); await go('boss'); await shot('baas'); await p.evaluate(() => { const S = window.KVBORD.S(); window.KVBORD.zet({ at: S.at - 110000 }); }); await shot('baas-dubbel');
await go('klappen'); await shot('klappen0'); for (const x of [96, 120]) { await p.fill('#rin', String(x)); await p.keyboard.press('Enter'); await p.waitForTimeout(700); } await shot('klappen2'); await p.click('[data-b="lk"]'); await shot('laatste-klap'); await verder(); await shot('berg-weg');
await go('terug'); await shot('terug'); await verder(); await shot('terug-antwoord'); await go('thuis'); await shot('thuis'); await go('einde'); await shot('einde');
await p.setViewportSize({ width: 1280, height: 900 }); await p.goto(BASE + 'docent.html'); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${map}/zz-docent.png`, fullPage: true }); await p.pdf({ path: `${map}/docent.pdf`, preferCSSPageSize: true }).catch(e => console.log('pdf', e.message.split('\n')[0]));
await p.setViewportSize({ width: 390, height: 844 }); await p.goto(BASE + 'plan.html'); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${map}/zz-plan.png`, fullPage: true });
console.log(JSON.stringify({ n, uit, buiten, fouten }, null, 1)); void ctx; await browser.close();
