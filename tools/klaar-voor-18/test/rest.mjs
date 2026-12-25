// De tweede helft van de laptop voor beelden.mjs: Doe het nu, de deur, de eindbaas, de terugblik en het einde.
import { S } from './speel.mjs';
export async function rest(p, shot, click) {
  await shot('doe'); await p.locator('[data-plan="wat"]').selectOption('toeslag'); const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }), click(p, '[data-plan-ics]')]); console.log('download', dl.suggestedFilename());
  await p.locator('#pmaand').selectOption('maart'); await click(p, '[data-act="proefok"]'); await shot('doe-fout'); await p.locator('#pmaand').selectOption('april'); await p.locator('#pbed').selectOption('€ 140'); await click(p, '[data-act="proefok"]'); await p.locator('[data-vink="a1"]').check(); await click(p, '[data-act="gedaan"][data-v="1"]'); await shot('doe-klaar'); await click(p, '[data-act="naardeur"]');
  await shot('deur'); await click(p, '[data-act="dopen"]'); await shot('deur-hint'); await click(p, '[data-act="dopen"]'); await click(p, '[data-act="dopen"]'); await shot('deur-open'); await click(p, '#door'); await shot('klaar-voor-baas'); await click(p, '[data-act="slaan"]');
  const goed = async fout => { const g = await p.evaluate(() => { const b = window.KVLES.S().boss; return window.KV18.BOSS.find(x => x[0] === b.q[0]); }); const os = g[1] === 'v' ? ['nee', 'ja'] : g[5].map(o => o[0]); await click(p, `[data-act="bos"][data-v="${fout ? os.find(x => x !== g[3]) : g[3]}"]`); };
  await shot('baas-1'); await goed(); await p.waitForTimeout(560); await shot('baas-2'); await goed(); await p.waitForTimeout(560); await goed(true); await shot('baas-fout'); await click(p, '[data-act="bosdoor"]');
  await p.evaluate(() => { window.KVLES.S().boss.t0 -= 106000; }); await p.waitForTimeout(500); await shot('baas-dubbel'); for (let i = 0; i < 5; i++) { await goed(); await p.waitForTimeout(560); }
  await p.evaluate(() => { window.KVLES.S().boss.t0 -= 100000; }); await p.waitForTimeout(500); await shot('baas-eind'); await click(p, '[data-act="naarterug"]');
  for (let i = 0; i < 3; i++) { const q = await p.evaluate(i => window.KV18.TERUG[i], i); await click(p, `[data-act="tb"][data-v="${i === 1 ? 0 : q.right}"]`); await shot('terug' + (i + 1)); await click(p, '#door'); } await shot('eind'); void S;
}
