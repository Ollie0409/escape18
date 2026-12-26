// Plays the pupil side of "Zeker weten?" (route-18-zeker/) through its own buttons. Used by zeker.spec.mjs.
// Every function reads the screen, not the code: what a pupil cannot see or tap, the player cannot do either.
export const st = p => p.evaluate(() => window.ZW.leerling.S());
export const lesson = p => p.evaluate(() => window.E18_LESSON);

// A class code for a set (A or B) with the checksum of the teacher screen. k: page with the lesson open.
export const codeFor = (p, set, nr = 0) => p.evaluate(([set, nr]) => { const K = window.ZW.kern, A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let n = 0; for (const a of A) for (const b of A) for (const c of A) for (const d of A) { const k = a + b + c + d + 'K'; if (K.codeOk(k) && K.setVan(k) === set && n++ === nr) return k; } return ''; }, [set, nr]);

export async function login(p, code) { if (await p.locator('#kl').count()) await p.locator('#kl').fill(code); await p.locator('#fs .knop').click(); await p.locator('form[data-form="check"]').waitFor(); }

// right: how many of the four scored questions are answered right
export async function check(p, L, right = 4) {
  const form = p.locator('form[data-form="check"]'), f = await form.getAttribute('data-f'); let n = 0;
  for (const Q of L.check[f]) { const good = Q.control || n++ < right; await form.locator(`input[name="c-${Q.id}"][value="${good ? Q.correct : Q.options.find(o => o[0] !== Q.correct)[0]}"]`).evaluate(e => e.closest('label').click()); }
  await form.locator('.knop').click(); return f;
}

const verder = async p => { const b = p.locator('.uitslag .knop'); await b.waitFor(); await p.waitForFunction(() => { const e = document.querySelector('.uitslag .knop'); return e && !e.disabled; }); await b.click(); };
export const norm = s => String(s || '').replace(/\s+/g, ' ').trim();

// A vote takes a moment to go to the next screen: wait until there is something to tap.
export const rust = p => p.waitForFunction(() => { const o = document.querySelector('#inh .optie'); return !o || !o.disabled || !!document.querySelector('.uitslag'); });

// One case on the screen. o.goed: answer right. o.zeker: tap Zeker. Returns the id of the case, 'feed' or null when there is no case.
export async function zaak(p, L, o = {}) {
  await rust(p); const goed = o.goed !== false, z = o.zeker !== false ? '.zk.z' : '.zk.t', s = await st(p), set = L.zeker.sets[s.set], D = L.zeker;
  if (await p.locator('.uitslag').count()) { await verder(p); return 'verder'; }
  if (await p.locator('#dagv').count()) { await p.locator('[data-r="bach"]').click(); await p.locator(`.dagen3.groot .dg[data-d="${goed ? 'mei' : 'jan'}"]`).click(); await verder(p); return 'route'; }
  if (await p.locator('.stuurkaart').count()) {
    const t = norm(await p.locator('.stuurkaart .b-t').textContent()), k = D.feed.concat(set.r1.flatMap(c => (c.kaarten || []).flatMap(x => [x, x.terug]))).find(x => x && norm(x.t) === t), door = goed ? k.ja : !k.ja;
    const feed = /Ongelezen/.test(await p.locator('#inh').textContent()); await p.locator(`.sch.${door ? 'door' : 'stop'}.${o.zeker === false ? 't' : 'z'}`).click(); await verder(p); return feed ? 'feed' : 'stuur'; }
  if (await p.locator('.mail').count()) { const c = set.r3.find(x => x.soort === 'mail'); if (!goed) await p.locator(`.mr[data-k="${c.regels.find(r => !r.nep).id}"]`).click(); for (const r of c.regels.filter(r => r.nep)) await p.locator(`.mr[data-k="${r.id}"]`).click(); await verder(p); return c.id; }
  if (await p.locator('.wie').count()) { const c = set.r2.find(x => x.soort === 'vier'); for (const k of c.kaarten) await p.locator(`.wie[data-w="${k.id}"] .dg[data-d="${goed ? k.d : k.d === 'jan' ? 'apr' : 'jan'}"]`).click(); await p.locator(z).click(); await verder(p); return c.id; }
  if (await p.locator('.schakel').count()) { const c = set.r2.find(x => x.soort === 'bron'); await p.locator(`.schakel[data-k="${c.keten.find(k => goed ? k.fout : !k.fout).id}"]`).click(); await p.locator(z).click(); await verder(p); return c.id; }
  if (await p.locator('.gat').count()) { const c = set.r1.find(x => x.soort === 'fix'); for (const d of c.delen.filter(x => typeof x !== 'string')) { await p.locator(`.gat[data-p="${c.delen.filter(x => typeof x !== 'string').indexOf(d)}"]`).click(); await p.locator(`.optie[data-k="${goed ? d.goed : d.o.find(x => x[0] !== d.goed)[0]}"]`).click(); } await p.locator(z).click(); await verder(p); return c.id; }
  if (await p.locator('.optie[data-k]').count()) {
    const app = norm(await p.locator('#inh .chat .b-t').first().textContent()), tw = /Tweede kans/.test(await p.locator('#inh').textContent()); const alle = []; (function f(x) { if (Array.isArray(x)) x.forEach(f); else if (x && typeof x === 'object') { if (x.opties || x.a) alle.push(x); Object.values(x).forEach(f); } })(set);
    const c = alle.find(x => norm(x.app || x.t) === app), k = c.opties ? c.opties.find(x => goed ? x.goed : !x.goed).id : goed ? c.a : D.puntkeuzes.find(x => x[0] !== c.a)[0];
    await p.locator(`.optie[data-k="${k}"]`).click(); if (!tw) await p.locator(z).click(); if (await p.locator('.uitslag').count()) await verder(p); return c.id || 'optie'; }
  return null;
}

// Type the start word of the board, or tap the round (late pair).
export const woord = (p, i = 0) => p.evaluate(i => window.ZW.kern.woorden(window.ZW.leerling.S().klas)[i], i);
export const naar = async (p, n) => { if (!await p.locator('[data-ronde]').count()) await p.locator('#gelijk').click(); await p.locator(`[data-ronde="${n}"]`).click(); };

// Round 4 for everyone at this laptop. o.niks: nothing found online.
export async function dagen(p, o = {}) {
  for (let i = 0, n = (await st(p)).p.length; i < n; i++) {
    await p.locator(`[data-we="${o.wens || 'mee'}"]`).click();
    if (o.niks) { await p.locator('#niks').click(); await p.locator('.chip[data-d]').nth(1).click(); } else { await p.locator('#dt').fill(o.dag || '2027-06-12'); await p.locator('#fd .knop').click(); }
    await p.locator('#staat').click();
  }
}
export async function slot(p, code = '4379') { for (let i = 0; i < 4; i++) await p.locator('#c' + i).fill(code[i]); }
export async function einde(p, L, right = 4) { // from the open lock to the last screen
  await p.locator('#v').click(); await check(p, L, right); await p.locator('[data-m="fun"][data-v="4"]').click(); await p.locator('[data-m="learned"][data-v="5"]').click(); await p.locator('#v').click(); await p.locator('#v').click();
  for (const h of L.zeker.hoofd) await p.locator('#' + h.id).fill({ jan: '15 januari', apr: '1 april', mei: '1 mei', feb: '1 feb', lening: 'lening' }[h.a]); await p.locator('#fh .knop').click(); await p.locator('#v').click();
  for (let i = 0, n = (await st(p)).p.length; i < n; i++) { await p.locator('[data-ob]').first().click(); await p.locator('[data-vr]').nth(1).click(); await p.locator('#v').click(); }
}
