// Prints route-18-cycli/docent-a4.html and voorleesscript.html to pdf (Chrome) and reports the page count of the A4 (must be 1).
//   python3 -m http.server 8766 --bind 127.0.0.1 (root of the repo), then: node tools/structuur-proef/test/a4-pdf.mjs
const { chromium } = await import(new URL('../../../tests/e2e/node_modules/playwright/index.mjs', import.meta.url));
import fs from 'node:fs';
const DIR = process.argv[2] || 'route-18-cycli'; // or route-18-cycli-v10 (the frozen version 1.0)
const BASE = process.env.BASE || 'http://127.0.0.1:8766/', REPO = new URL('../../../', import.meta.url).pathname;
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
for (const [f, out] of [['docent-a4.html', 'docent-a4.pdf'], ['voorleesscript.html', 'voorleesscript.pdf']]) {
  await p.goto(BASE + DIR + '/' + f); await p.evaluate(() => document.fonts.ready);
  const buf = await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true }); fs.writeFileSync(REPO + DIR + '/' + out, buf);
  const pages = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; console.log(out, pages, 'pagina(s)', Math.round(buf.length / 1024), 'kB');
}
await b.close();
