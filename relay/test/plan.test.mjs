/* F6b (VE11): the same code on both plans; only PLAN changes the daily cap (60 free, 600 Workers Paid). The class flow of the
   other tests runs unchanged on both; here the cap, the "vol" answer and the status route are compared. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startDevServer } from '../dev-server.mjs';
import { createClass, classScenario } from './helpers.mjs';

for (const [plan, cap] of [['gratis', 60], ['betaald', 600]]) {
  test('PLAN=' + plan + ': the class flow works, the first class over the cap is refused with vol, running classes are not touched', { timeout: 120000 }, async () => {
    const S = await startDevServer({ port: 0, checkpointMs: 0, plan });
    try {
      await classScenario(S.url, S.wsUrl, { pongHasNow: true, secret: S.secret }); // counts as one class
      let last = null, ok = 0;
      for (let i = 1; i < cap; i++) { last = await createClass(S.url); if (last.status === 200) ok++; }
      assert.equal(ok, cap - 1, 'classes up to the cap are made');
      const over = await createClass(S.url);
      assert.equal(over.status, 503);
      assert.equal(over.json.error, 'vol');
      const st = await (await fetch(S.url + '/api/status')).json();
      assert.equal(st.nieuweKlassen, false);
    } finally { await S.close(); }
  });
}
