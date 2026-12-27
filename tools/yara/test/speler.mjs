// Speler voor "Opnieuw, Yara": opent de les, vangt alles af wat naar buiten wil (er gaat nooit iets naar de echte server) en speelt als een tweetal
// met een kennismodel en een tijdmodel op een nepklok. Gebruikt door run-les.mjs, run-schermen.mjs en run-bord.mjs.
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const REPO = new URL('../../../', import.meta.url).pathname;
const PW = [REPO + 'tests/e2e/node_modules/playwright/index.mjs', process.env.E18_PW || ''].find(p => p && fs.existsSync(p));
export const { chromium } = await import(PW);
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
export function serveer() { return new Promise(r => { const s = http.createServer((q, a) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/escape18\//, '/'); if (p.endsWith('/')) p += 'index.html'; const f = path.join(REPO, path.normalize(p)); if (!f.startsWith(REPO) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); a.end(fs.readFileSync(f)); }).listen(0, '127.0.0.1', () => r({ url: `http://127.0.0.1:${s.address().port}/escape18/route-18-yara/`, stop: () => s.close() })); }); }
export const start = () => chromium.launch(fs.existsSync('/usr/bin/google-chrome') ? { channel: 'chrome' } : {});

export async function tabblad(browser, { w = 1366, h = 768, tijd = '2027-01-16T09:00:00+01:00', klok = true, ctx = null, kalm = false } = {}) {
  const c = ctx || await browser.newContext({ viewport: { width: w, height: h }, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', reducedMotion: kalm ? 'reduce' : 'no-preference', acceptDownloads: true });
  const page = await c.newPage(), log = { events: [], buiten: [], fouten: [] }; page.log = log;
  await page.route(u => !/^http:\/\/127\.0\.0\.1/.test(u.href) && !/^(data|blob|about):/.test(u.href), async r => {
    const q = r.request(); if (/^https:\/\/script\.google/.test(q.url())) { if (q.method() === 'POST') { const b = JSON.parse(q.postData() || '[]'); log.events.push(...b); return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, stored: b.length }) }); } return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"enough":false}' }); }
    log.buiten.push(q.url()); return r.abort(); });
  page.on('pageerror', e => log.fouten.push('js: ' + e.message)); page.on('console', m => { if (m.type() === 'error' || /Content Security|Refused/.test(m.text())) log.fouten.push('console: ' + m.text().slice(0, 300)); });
  if (klok) { await page.clock.install({ time: new Date(new Date(tijd).getTime() - 1000) }); await page.clock.pauseAt(new Date(tijd)); } // de klok staat stil tot runFor
  return page;
}
export const rng = z => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// weet: kans dat het tweetal een regel al kent; leer: kans dat een gelezen briefje blijft hangen; wpm: leestempo hardop of samen; denk: seconden per keuze; tik: per tik
export const SOORT = {
  gokker: { weet: 0, leer: 0, zoek: 0, wpm: 900, denk: 1.2, tik: .8, zeker: .7 },
  sterk: { weet: .85, leer: .97, zoek: .9, wpm: 210, denk: 4.5, tik: 1, zeker: .85 },
  midden: { weet: .55, leer: .85, zoek: .6, wpm: 160, denk: 7, tik: 1.4, zeker: .6 },
  traag: { weet: .35, leer: .7, zoek: .45, wpm: 105, denk: 11, tik: 2.2, zeker: .4 },
};
export class Speler {
  constructor(page, soort, zaad = 1, opt = {}) { this.p = page; this.n = soort; this.k = SOORT[soort]; this.r = rng(zaad * 7919 + 13); this.ken = {}; this.opt = opt; this.t = 0; this.fase = []; this.woorden = {}; this.gezien = new Set(); this.shots = opt.shots; }
  kies(a) { return a[Math.floor(this.r() * a.length)]; }
  weet(o) { if (!(o in this.ken)) this.ken[o] = this.k.weet; return this.r() < this.ken[o]; }
  leer(...o) { if (this.k.leer) for (const x of o) this.ken[x] = Math.max(this.ken[x] ?? this.k.weet, this.k.leer); }
  async loop(s) { this.t += s; if (this.opt.echt) await this.p.waitForTimeout(s * 1000 * this.opt.echt); else await this.p.clock.runFor(Math.round(s * 1000)); }
  async st() { return this.p.evaluate(() => { const S = window.YaraLes && window.YaraLes.S; if (!S) return null; const g = S.g, l = g && g.leven; return { scherm: S.scherm, stap: S.stap, cfase: S.fase, f: g && g.fase, deel: g && g.deel, set: g && g.set, lus: g && g.lus, hulp: l && l.hulp, p: l && l.p, p2: l && l.p2, w: l && l.w, id: l && l.id, keus: l && l.keus, fouten: l && l.fouten, mist: l && l.mist, bw: l && l.bw, uit: g && g.sami && g.sami.uit, sam: g && g.sami && g.sami.rij[0], kj: S.kj, wk: S.wk, nr: S.kj && S.kj.stap }; }); }
  async leest() { // tijd om te lezen wat nieuw is op dit scherm
    const t = await this.p.evaluate(() => { const zicht = e => e && e.getClientRects().length; const d = [...document.querySelectorAll('#tekst p,.over p,.over button,.over b,#knoppen button,#blad')].filter(zicht).map(e => e.innerText).join(' '); return d; });
    const n = (t.match(/[\wÀ-ÿ€]+/g) || []).length, sleutel = t.slice(0, 160), oud = this.gezien.has(sleutel); this.gezien.add(sleutel); await this.loop(oud ? .8 : n / this.k.wpm * 60); return n; }
  async shot(naam) { if (!this.shots) return; const f = `${this.shots}/${String(this.nr = (this.nr || 0) + 1).padStart(3, '0')}-${naam}.png`; if (this.opt.alleenEerste && (this.gehad ||= new Set()).has(naam)) return; (this.gehad ||= new Set()).add(naam); await this.p.screenshot({ path: f }); }
  async tik(q) { await this.loop(this.k.tik); const l = this.p.locator(q).first(); await l.click({ timeout: 8000 }); if (!this.opt.echt) { await this.p.clock.runFor(420); this.t += .42; } }
  async knop(tekst) { return this.tik(`#knoppen button:has-text("${tekst}")`); }
  async stempel(zeker) { await this.tik(zeker ? '#zeker' : '#gok'); await this.loop(.6); }
  async stap() { // één scherm; geeft false als er niets te doen is
    const s = await this.st(), k = this.k, D = this.D || (this.D = await this.p.evaluate(() => window.E18_LESSON.yara)), L = this.L || (this.L = await this.p.evaluate(() => ({ check: window.E18_LESSON.check }))), rule = s.w && D.wensen[s.w].regel, R = { mbo: ['school', 'apr'], fix: ['link', 'jan'], bach: ['link', 'mei'] }[rule];
    const naam = s.scherm === 'lus' ? s.f : s.scherm + (s.scherm === 'proloog' ? s.stap : s.cfase && s.scherm === 'check' ? s.cfase : ''); await this.shot(naam); if (this.opt.bij) await this.opt.bij(this, s, naam);
    if (s.scherm === 'proloog') { await this.leest(); if (s.stap === 3) await this.tik('#knoppen button >> nth=' + (this.r() < .5 ? 0 : 1)); else await this.tik('#knoppen button >> nth=0'); await this.loop(.8); return true; }
    if (s.scherm === 'code') { await this.leest(); if (await this.p.locator('#klas').count()) { await this.p.fill('#klas', this.opt.klas || ''); } await this.tik(this.opt.klas || !(await this.p.locator('#zonder').count()) ? '#codego' : '#zonder'); return true; }
    if (s.scherm === 'check') { const f = this.p.locator('form[data-form="check"]'), v = await f.getAttribute('data-f'), eind = s.cfase === 'end'; for (const Q of L.check[v]) { await this.loop(Math.max(4, Q.prompt.split(' ').length + Q.options.length * 5) / k.wpm * 60 * .8 + k.denk * .7); const ok = this.r() < (eind ? .35 + .55 * k.leer : k.weet); await this.p.check(`input[name="c-${Q.id}"][value="${ok ? Q.correct : this.kies(Q.options)[0]}"]`); if (eind) await this.p.check(`input[name="k-${Q.id}"][value="${this.r() < k.zeker ? 3 : 1}"]`); } await this.tik('form[data-form="check"] button[type="submit"]'); return true; }
    if (s.scherm === 'mening') { if (await this.p.locator('[data-act="send-pfb"]').count()) { await this.leest(); await this.tik('[data-k="fun"][data-v="4"]'); await this.tik('[data-k="learned"][data-v="4"]'); await this.tik('[data-act="send-pfb"]'); return true; } await this.leest(); return false; }
    if (s.scherm !== 'lus') return false;
    const W = async (deel, ja, nee) => (await this.loop(k.denk * deel), ja);
    if (s.hulp && this.n !== 'gokker') { if (s.f === 'kal') this.ken['dag-' + rule] = this.ken['deur-' + rule] = Math.max(.9, k.leer); if (s.f === 'kal2') this.ken.stop = Math.max(.9, k.leer); } // de regel staat erbij
    switch (s.f) {
      case 'wekker': await this.leest(); await this.tik('#knoppen button'); return true;
      case 'droom': case 'zomer': case 'sept': case 'film': case 'heel': case 'heel3': { await this.leest(); await this.loop(k.tik); const n = await this.st(); if (n.f !== s.f) return true; /* de zomer loopt vanzelf door */ await this.p.locator('#knoppen button').first().click({ timeout: 8000 }); await this.loop(.42); return true; }
      case 'kal': { if (this.plan == null) { await this.leest(); await this.loop(k.denk); const max = D.kal[s.set].findIndex(b => b.k === R[1]); this.plan = this.n === 'gokker' ? -1 : this.weet('dag-' + rule) ? Math.max(1, max - 1 - Math.floor(this.r() * 2)) : this.kies([1, 2, 3, 4, 5, 6]); }
        const nu = this.plan < 0 ? this.r() < .4 : s.p >= this.plan; await this.loop(nu ? 0 : 60 / k.wpm * 6); if (!s.p && this.plan >= 2 && await this.p.locator('#spring').count()) { await this.tik('#spring'); return true; } await this.tik(`#knoppen button >> nth=${nu ? 1 : 0}`); return true; }
      case 'deur': await this.leest(); await this.loop(k.denk * .6); this.plan = null; await this.tik(`#knoppen button >> nth=${(this.weet('deur-' + rule) ? R[0] : this.kies(['link', 'school'])) === 'link' ? 0 : 1}`); return true;
      case 'kaart': case 'kaart2': { await this.leest(); await this.loop(k.denk * .6); this.plan = this.plan2 = null; const ok = s.f === 'kaart' ? R[1] : 'feb', kent = this.weet(s.f === 'kaart' ? 'dag-' + rule : 'stop'), ld = kent ? ok : this.kies(['jan', s.f === 'kaart' ? 'apr' : 'feb', s.f === 'kaart' ? 'mei' : 'mrt']); await this.tik(`[data-ld="${ld}"]`); await this.stempel(kent ? this.r() < .85 : this.r() < k.zeker * .5); return true; }
      case 'dejavu': await this.leest(); if (this.n === 'gokker' && this.r() < .5) await this.tik('#knoppen button >> nth=1'); else { this.leer('dag-' + rule, 'deur-' + rule, 'stop'); this.plan = this.plan2 = null; await this.tik('#knoppen button >> nth=0'); } return true;
      case 'snel': { await this.leest(); await this.loop(k.denk * .6); await this.tik(`[data-v="${this.weet('dag-' + rule) && this.weet('deur-' + rule) ? R.join('-') : this.kies(D.snel)[0]}"]`); return true; }
      case 'mail': await this.leest(); await this.loop(k.denk); await this.tik(`#knoppen button >> nth=${this.weet('mail') || (this.n !== 'gokker' && this.r() < .6) ? 1 : this.kies([0, 1])}`); return true;
      case 'bewijs': { await this.leest(); await this.loop(k.denk * .6); const o = (this.weet('mail') ? ['knop'] : ['van', 'knop', 'haast', 'groet', 'onderwerp', 'aanhef']).filter(x => !(s.bw || []).includes(x)); await this.tik(`[data-r="${this.kies(o)}"]:not([disabled])`); return true; }
      case 'kal2': { if (this.plan2 == null) { await this.leest(); await this.loop(k.denk); this.plan2 = this.n === 'gokker' ? -1 : this.weet('stop') ? 1 : this.kies([0, 1, 2, 3, 4]); } const nu = this.plan2 < 0 ? this.r() < .4 : s.p2 >= this.plan2; await this.loop(nu ? 0 : 60 / k.wpm * 6); await this.tik(`#knoppen button >> nth=${nu ? 1 : 0}`); return true; }
      case 'lok': await this.leest(); await this.loop(k.denk); await this.tik(`#knoppen button >> nth=${this.weet('nieuw') ? 1 : this.kies([0, 1])}`); return true;
      case 'knop': await this.leest(); await this.loop(k.denk); await this.tik(`[data-s="sf"][data-v="${this.weet('sf') ? 'duo' : this.kies(['zelf', 'duo', 'paal'])}"]`); await this.tik(`[data-s="ov"][data-v="${this.weet('ov') ? 'paal' : this.kies(['zelf', 'duo', 'paal'])}"]`); await this.tik('#knoppen button'); return true;
      case 'geld': await this.leest(); await this.loop(k.denk); await this.tik(`[data-v="${this.weet('geld') ? 'lening' : this.kies(['lening', 'niets', 'alles'])}"]`); return true;
      case 'breuk': await this.leest(); await this.loop(2.1); await this.tik('#knoppen button'); return true;
      case 'zoek': { await this.leest(); await this.loop(k.denk * .8); const alle = await this.p.$$eval('[data-i]:not([disabled])', a => a.map(b => +b.dataset.i)); const raak = s.fouten[0].i; await this.tik(`[data-i="${this.r() < k.zoek ? raak : this.kies(alle)}"]`); return true; }
      case 'uitleg': { await this.leest(); await this.loop(Math.max(0, 3.3)); const u = await this.p.evaluate(() => Object.assign({ jaar2: window.YaraLes.S.g.leven.soort === 2 }, window.YaraLes.S.g.leven.uitleg)); this.leer(...(u.t === 'tip' && u.jaar2 ? ['stop'] : u.t === 'dag' || u.t === 'deur' || u.t === 'tip' ? ['dag-' + rule, 'deur-' + rule] : u.t === 'knop' ? ['sf', 'ov'] : [{ stop: 'stop', mail: 'mail', geld: 'geld', lok: 'nieuw' }[u.t]])); this.plan = this.plan2 = null; await this.tik('#knoppen button'); await this.loop(1.3); return true; }
      case 'spoor': { const x = D.deel3[s.set].find(y => y.id === s.id); await this.leest(); await this.loop(k.denk); const q = 'i-' + x.soort + x.ok, ok = this.weet(q), v = ok ? x.ok : this.kies(x.soort === 'kiezen' ? ['0', '1', '2'] : ['open', 'mee', 'proef']); await this.tik(x.soort === 'kiezen' ? `#knoppen button >> nth=${v}` : `[data-v="${v}"]`); await this.loop(.4); await this.stempel(this.r() < k.zeker); return true; }
      case 'spooruit': { const x = D.deel3[s.set].find(y => y.id === s.id); if (!this.opt.echt) { await this.p.waitForFunction(() => document.querySelector('#knoppen button'), null, { timeout: 6000, polling: 60 }).catch(async () => { await this.p.clock.runFor(1500); }); } await this.loop(1.8); await this.shot('spooruit-' + x.soort + (s.keus === x.ok ? '-goed' : '-mis')); await this.leest(); await this.loop(2.7); if (s.keus !== x.ok) this.leer('i-' + x.soort + x.ok); await this.tik('#knoppen button'); return true; }
      case 'sami': { const x = D.sami[s.set].find(y => y.id === s.sam); await this.leest(); if (s.uit) { this.leer('s-' + s.sam); await this.tik('#knoppen button'); return true; } await this.loop(k.denk); await this.tik(`[data-v="${this.weet('s-' + s.sam) ? x.ok : this.kies(x.o)[0]}"]`); return true; }
      case 'lkal': { const max = D.lina.kal.findIndex(b => b.k === R[1]); if (!s.p) { await this.leest(); await this.loop(k.denk); this.planL = this.weet('dag-' + rule) ? max : this.kies([0, 1, 2, 3]); } await this.tik(rule === 'fix' && (this.planL < 0) ? '#dicht' : `#knoppen button >> nth=${s.p >= Math.max(0, this.planL - 1) ? 1 : 0}`); return true; }
      case 'ldeur': await this.leest(); await this.loop(k.denk * .6); await this.tik(`#knoppen button >> nth=${(this.weet('deur-' + rule) ? R[0] : 'link') === 'link' ? 0 : 1}`); return true;
      case 'luit': await this.leest(); this.leer('dag-' + rule, 'deur-' + rule); await this.tik('#knoppen button'); return true;
      case 'levens': { await this.leest(); await this.loop(k.denk * .7); if (await this.p.locator('#knoppen button').count()) { await this.loop(1.3); await this.tik('#knoppen button'); return true; } const o = this.p.locator('[data-o]:not([disabled])'), n = await o.count(); if (!n) { await this.loop(1); return true; } const goed = await this.p.evaluate(() => window.YaraLes.leven.goed); if (this.r() < { gokker: 0, traag: .6, midden: .78, sterk: .93 }[this.n]) await this.p.locator(`[data-o="${goed}"]`).click(); else await o.nth(Math.floor(this.r() * n)).click(); await this.loop(1); return true; }
      case 'val': { await this.leest(); for (const [r, v] of [['wie', this.kies(['1', '2', '3', '4'])], ['r', 'mbo'], ['deur', this.r() < .5 ? 'link' : 'school'], ['ld', 'apr']]) { await this.loop(k.denk * .5); await this.tik(`[data-val="${r}"][data-v="${v}"]`); } const school = await this.p.locator('[data-val="deur"][data-v="school"][aria-pressed="true"]').count(); await this.leest(); await this.loop(k.denk); await this.tik(`#knoppen button >> nth=${this.r() < Math.max(.3, this.k.leer) ? (school ? 2 : 0) : 1}`); return true; }
      case 'valuit': await this.leest(); this.valcode = (await this.p.textContent('#valcode')).trim(); await this.tik('#knoppen button >> nth=0'); return true;
      case 'uit': await this.leest(); this.uitOp ??= this.t; await this.loop(8); await this.tik('#knoppen button >> nth=1'); return true;
    }
    return false;
  }
}
