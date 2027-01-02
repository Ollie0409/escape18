// Drukt docent-a4.html en stemscript.html af als pdf (Chrome) en telt de pagina's; het docentblad moet één pagina zijn.
//   node tools/yara/test/a4-pdf.mjs
import fs from 'node:fs'; import { serveer, start } from './speler.mjs';
const REPO = new URL('../../../', import.meta.url).pathname, web = await serveer(), b = await start(), p = await b.newPage(); let mis = 0;
for (const [f, hoogstens] of [['docent-a4', 1], ['stemscript', 2]]) {
  await p.goto(web.url + f + '.html'); await p.evaluate(() => document.fonts.ready);
  const buf = await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true }), n = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  fs.writeFileSync(`${REPO}route-18-yara/${f}.pdf`, buf); console.log(f + '.pdf', n, 'pagina(s)', Math.round(buf.length / 1024), 'kB'); if (n > hoogstens) mis = 1;
}
await b.close(); web.stop(); process.exit(mis);
