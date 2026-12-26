/* docent-a4.pdf en kaarten.pdf uit de html in route-18-bram/. node tools/bram/pdf.mjs */
import path from 'node:path'; import { omgeving, REPO } from './test/omgeving.mjs';
const VOET = '<div style="width:100%;font-size:7px;font-family:Arial,sans-serif;color:#555;text-align:center">Escape 18, ollie0409.github.io/escape18. Licentie CC BY-NC-SA 4.0.</div>';
const M = await omgeving({ viewport: { width: 900, height: 1200 } });
for (const [naam, max] of [['docent-a4', 1], ['kaarten', 4]]) {
  const p = await M.pagina(M.site + `route-18-bram/${naam}.html`); await p.evaluate(() => document.fonts.ready); await p.emulateMedia({ media: 'print' });
  const b = await p.pdf({ path: path.join(REPO, 'route-18-bram', naam + '.pdf'), format: 'A4', preferCSSPageSize: true, printBackground: true, tagged: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: VOET }), n = (b.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(naam, n, 'bladzijden'); if (n !== max) { console.error(`FOUT: ${naam} hoort ${max} bladzijde(n) te zijn`); process.exitCode = 1; } await p.close();
}
console.log('fouten', M.fouten.length, M.fouten.slice(0, 3)); await M.klaar();
