// node oude_motor.mjs <pagina.html>: haalt de lesgegevens uit een les op de oude motor (eerste-maand, je-eerste-maand-vmbo) en print JSON.
// Draait alleen de gegevensmodules van de eigen pagina, zonder browser en zonder netwerk.
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(process.argv[2], 'utf8');
const ctx = vm.createContext({ console, Intl, URL });
ctx.globalThis = ctx;
for (const regel of html.split('\n')) {
  if (!regel.startsWith('(function(g){"use strict";const E18=g.E18')) continue;
  const m = regel.match(/^(.*\}\)\(typeof globalThis[^)]*\);?)/);
  vm.runInContext(m ? m[1] : regel, ctx);
}
const { escaperun: X, herhaling: H, teacher: T } = ctx.E18;
const kaal = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'function' ? undefined : v) ?? 'null');
process.stdout.write(JSON.stringify({
  SRC: kaal(X.SRC), RULES: kaal(X.RULES), QS: kaal(X.QS), ROOMS: kaal(X.ROOMS), CHECKIDS: Object.values(kaal(X.CHECK)),
  HCHECKS: kaal(H.CHECKS), HERHAAL: kaal(T.HERHAAL), HRULES: kaal(T.HRULES), HSRC: kaal(T.HSRC), NSRC: kaal(T.NSRC), NEWS: kaal(T.NEWS)
}));
