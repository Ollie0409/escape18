// docent-a4.pdf (moet 1 bladzijde zijn) en stemmen.pdf. node tools/zeker/test/pdf.mjs
import fs from 'node:fs'; import { chromium, serve, REPO } from './lib.mjs';
const S = await serve(), b = await chromium.launch(), p = await b.newPage(); let fout = 0;
for (const [f, max] of [['docent-a4', 1], ['stemmen', 2]]) { await p.goto(S.url + f + '.html'); await p.evaluate(() => document.fonts.ready); const buf = await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true }), n = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; fs.writeFileSync(`${REPO}/route-18-zeker/${f}.pdf`, buf); console.log(f, n, 'bladzijde(n)', Math.round(buf.length / 1024), 'kB'); if (n > max) fout++; }
await b.close(); S.stop(); process.exit(fout ? 1 : 0);
