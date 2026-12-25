// Maakt docent-a4.pdf (2 pagina's: A4 en strookjes) en voorleesscript.pdf. serve.py op 8766, dan: node tools/verzekerd-cycli/test/pdf.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright'), dir = new URL('../../../verzekerd-cycli/', import.meta.url).pathname, b = await chromium.launch(), p = await b.newPage();
for (const f of ['docent-a4', 'voorleesscript']) { await p.goto((process.env.BASE || 'http://127.0.0.1:8766/') + `verzekerd-cycli/${f}.html`); await p.evaluate(() => document.fonts.ready); const x = await p.pdf({ path: `${dir}${f}.pdf`, format: 'A4', printBackground: true, preferCSSPageSize: true }); console.log(f, (x.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length, 'pagina(s)'); }
await b.close();
