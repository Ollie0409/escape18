// Speelt een vmbo-les (tools/lesfabriek/src/vmbo) uit de lesdata: elke opdracht goed, of eerst fout. Geeft bij elk scherm `kijk(naam)` een seintje.
export const data = p => p.evaluate(() => window.E18_LESSON);
const klik = (p, a, v) => p.locator(v == null ? `[data-a="${a}"]` : `[data-a="${a}"][data-v="${v}"]`).click();

export async function speelOpdracht(p, q, { fout = false, kijk = async () => {} } = {}) {
  await p.locator('h1', { hasText: q.kop || 'Weet je nog?' }).waitFor();
  await kijk(q.id);
  const check = () => klik(p, 'check');
  if (q.kind === 'tik') {
    if (fout) { const alle = (q.ob.rijen || q.ob.msgs).map(r => r[0]).filter(x => x && !q.goed.includes(x)); await klik(p, 'tik', alle[0]); await check(); await p.locator('.fb.no').waitFor(); await kijk(q.id + '-fout'); }
    for (const id of q.goed) await klik(p, 'tik', id); await check();
  } else if (q.kind === 'sorteer') {
    if (fout) { const k = q.kaarten[0]; await klik(p, 'bak', q.bakken.find(b => b[0] !== k[3])[0]); await p.locator('.fb.no').waitFor(); await kijk(q.id + '-fout'); }
    for (let i = 0; i < 20 && !await p.locator('#verder').count(); i++) { const x = await p.locator('#sk span').textContent(); await klik(p, 'bak', q.kaarten.find(k => k[2] === x.replace(/\u00a0/g, ' '))[3]); await p.waitForFunction(o => { const e = document.querySelector('#sk span'); return !e || e.textContent !== o; }, x); }
  } else if (q.kind === 'lijn') {
    const leg = async (k, v) => { const c = p.locator(`.los [data-v="${k}"]`); if (await c.getAttribute('aria-pressed') !== 'true') await c.click(); await klik(p, 'plek', v); };
    if (fout) { const v = q.kaarten.map(k => k[3]); for (let i = 0; i < v.length; i++) await leg(q.kaarten[i][0], v[(i + 1) % v.length]); await check(); await p.locator('.fb.no').waitFor(); await kijk(q.id + '-fout'); }
    for (const k of q.kaarten) if (await p.locator(`.los [data-v="${k[0]}"]`).count()) await leg(k[0], k[3]); await check();
  } else if (q.kind === 'getal') {
    if (fout) { await p.fill('#gi', '1'); await check(); await p.locator('.fb.no').waitFor(); }
    await p.fill('#gi', String(q.goed)); await check();
  } else if (q.kind === 'kal') {
    if (fout) { await klik(p, 'dag', q.goed === 1 ? 2 : 1); await check(); await p.locator('.fb.no').waitFor(); }
    await klik(p, 'dag', q.goed); await check();
  } else if (q.kind === 'budget') {
    if (fout) { await klik(p, 'tegel', q.items.find(x => !x.moet).id); await check(); await p.locator('.fb.no').waitFor(); await kijk(q.id + '-fout'); await klik(p, 'tegel', q.items.find(x => !x.moet).id); }
    for (const id of q.voorbeeld) await klik(p, 'tegel', id); await check();
  } else if (q.kind === 'bericht') {
    if (fout) { for (let i = 0; i < q.delen.length; i++) await klik(p, 'deel', i + '-' + q.delen[i].findIndex(o => !o[1])); await check(); await p.locator('.fb.no').waitFor(); await kijk(q.id + '-fout'); }
    for (let i = 0; i < q.delen.length; i++) await klik(p, 'deel', i + '-' + q.delen[i].findIndex(o => o[1])); await check();
  } else if (q.kind === 'chat') {
    if (fout) { await klik(p, 'stuur', q.opties.find(o => o[0] !== q.goed)[0]); await p.locator('.fb.no').waitFor(); }
    await klik(p, 'stuur', q.goed);
  }
  await p.locator('.fb.ok').waitFor(); await kijk(q.id + '-goed');
  await klik(p, 'verder');
}

export async function speelLes(p, L, o = {}) {
  const kijk = o.kijk || (async () => {});
  await kijk('start'); await klik(p, 'verder');
  for (const [i, m] of L.missies.entries()) {
    await p.locator('h1', { hasText: m.titel }).waitFor(); await kijk('intro' + i); await klik(p, 'verder');
    if (m.weet) await speelOpdracht(p, { kind: 'sorteer', id: 'weet' + i, bakken: [['nee'], ['ja']], ...m.weet }, o);
    for (const q of m.stappen) await speelOpdracht(p, q, o);
    await p.locator('.cijfer').waitFor(); await kijk('sleutel' + i);
    if (m.turbo && o.extra !== false) { await klik(p, 'turbo'); await speelOpdracht(p, m.turbo, o); } else await klik(p, 'verder');
  }
  await p.locator('h1', { hasText: 'Open de kluis' }).waitFor(); await kijk('kluis');
  if (o.fout) { for (let i = 0; i < 4; i++) await p.fill(`[data-k="${i}"]`, '0'); await klik(p, 'kluis'); await p.locator('.fb.no').waitFor(); }
  for (const [i, [m]] of L.kluis.entries()) await p.fill(`[data-k="${i}"]`, L.missies[m].sleutel.cijfer);
  await klik(p, 'kluis'); await p.locator('.fb.ok').waitFor(); await kijk('kluis-open'); await klik(p, 'verder');
  await speelOpdracht(p, { kind: 'sorteer', id: 'flits', kop: 'Laatste ronde', bakken: [['nee'], ['ja']], ...L.flits }, o);
  await p.locator('h1', { hasText: 'Doe het nu' }).waitFor(); await kijk('doe');
}
