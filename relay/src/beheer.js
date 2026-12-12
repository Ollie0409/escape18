/* Escape 18 relay: the admin object (PLAN v3 4.1 "Beheerobject", VE10, 5.4). One Durable Object for the whole relay, EU
   jurisdiction, with a meaningless fixed name. It counts new classes per UTC day and holds the emergency switch
   NIEUWE_KLASSEN. No Cloudflare imports, so Node tests and the dev server run it with a stand-in sql.
   - reserve(): called by the Worker before every new class. Refuses when the switch is off ('uit') or today's count reached
     the cap of the plan (60 on the free plan, 600 on Workers Paid): then the switch goes off by itself for the rest of the UTC
     day ('vol'); running classes are not touched. Otherwise counts the class.
   - 50 and 80 percent warnings (usageWarning in shared.js): the first time today's count crosses a level, alert() runs once
     for that level. Here alert() only records the warning in this object (GET /api/status shows it with the admin key); the
     hourly GitHub Action of VE10 (F6) reads it. No external service is called.
   - Rows: one per UTC day ('d:YYYY-MM-DD': {n, off, alerts}) plus 'knop' for the manual switch. Days older than yesterday are
     deleted (2 days, PLAN v3 4.6). Nothing about a class or a person is stored, only counts. */
import { PLANS, usageWarning, utcDay } from './shared.js';

const SCHEMA = 'CREATE TABLE IF NOT EXISTS beheer (k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID';
const UPSERT = 'INSERT INTO beheer (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v';

export class Beheer {
  // sql: ctx.storage.sql (or a stand-in). opts: {now, alert(warning), stats}.
  constructor(sql, opts) {
    opts = opts || {};
    this.sqlApi = sql;
    this.now = opts.now || (() => Date.now());
    this.alert = opts.alert || null;
    this.stats = opts.stats || null;
    this.ready = false;
  }
  sql(q, ...args) {
    if (!this.ready) { this.sqlApi.exec(SCHEMA); this.ready = true; }
    const c = this.sqlApi.exec(q, ...args);
    if (this.stats) this.stats.rowsWritten = (this.stats.rowsWritten || 0) + (c.rowsWritten || 0);
    return c;
  }
  get(k) { const r = this.sql('SELECT v FROM beheer WHERE k = ?', k).toArray(); try { return r.length ? JSON.parse(r[0].v) : null; } catch (e) { return null; } }
  put(k, v) { this.sql(UPSERT, k, JSON.stringify(v)); }

  // plan: 'gratis' | 'betaald'. switchOn: the deploy-time switch (env NIEUWE_KLASSEN !== 'uit').
  // Returns {ok: true, n} or {ok: false, error: 'uit' | 'vol'}.
  reserve(plan, switchOn) {
    const day = utcDay(this.now()), k = 'd:' + day, cap = PLANS[plan === 'betaald' ? 'betaald' : 'gratis'].cap;
    const knop = this.get('knop');
    if (switchOn === false || (knop && knop.on === false)) return { ok: false, error: 'uit' };
    const d = this.get(k) || { n: 0, off: false, alerts: [] };
    if (d.off) return { ok: false, error: 'vol' };
    if (d.n >= cap) { d.off = true; this.put(k, d); return { ok: false, error: 'vol' }; }
    if (d.n === 0) this.forgetOld(day);
    d.n++;
    if (d.n >= cap) d.off = true; // the cap is reached: the switch goes off for new classes until 00.00 UTC
    const w = usageWarning(d.n, plan);
    if (w.level && d.alerts.indexOf(w.level) < 0) {
      d.alerts.push(w.level);
      const note = { day, level: w.level, pct: Math.round(w.pct * 100), why: w.why, n: d.n, plan };
      if (this.alert) { try { this.alert(note); } catch (e) { /* an alert never blocks a class */ } }
    }
    this.put(k, d);
    return { ok: true, n: d.n };
  }

  // The manual emergency switch (POST /api/beheer with the admin key). on: true or false.
  setSwitch(on) { this.put('knop', { on: on !== false, at: this.now() }); return this.status(true); }

  // full: with today's count and warnings (admin key). Otherwise only whether new classes can start.
  status(full) {
    const day = utcDay(this.now()), d = this.get('d:' + day) || { n: 0, off: false, alerts: [] }, knop = this.get('knop');
    const open = !(knop && knop.on === false) && !d.off;
    return full ? { nieuweKlassen: open, dag: day, vandaag: d.n, vol: d.off, meldingen: d.alerts.slice(), knop: !(knop && knop.on === false) } : { nieuweKlassen: open };
  }

  forgetOld(day) {
    const y = utcDay(Date.parse(day + 'T00:00:00Z') - 86400000);
    this.sql("DELETE FROM beheer WHERE k LIKE 'd:%' AND k < ?", 'd:' + y);
  }
}
