/* Escape 18 results logging, following /home/claude/e18_dev/LOGGING_SPEC.md (v3, 7 Nov 2026): v2 plus `lang` in `start` and
   `teacher_start`, `form` and `items` in `check`, the types `plan` and `reuse` (backend-v2/CLIENT_SPEC.md section 1) and three optional
   fields: `ceil` in `check` (start score = max), `conf` (1 to 3) per check item, `wish` (a topic id) in `pupil_feedback`.
   - Optional fields are marked with opt(): left out = fine, present and invalid = the whole event is refused. Any key that is not in the
     whitelist of its type also refuses the whole event.
   - Endpoint comes only from window.E18_CONFIG.endpoint. Empty endpoint: every call is a no-op, nothing touches storage or the network.
   - Every event is checked against a whitelist per type before it is queued; anything else is dropped. No free text from pupils can pass:
     the only free text fields allowed are the teacher's `worked` and `notworked` in `feedback` (cut to 500 characters).
   - Queue in memory, mirrored to localStorage['e18q'] (max 500, oldest dropped). Each event carries a random "eid" (8 characters a-z0-9)
     so the backend can drop a repeat. An event leaves the queue only when a fetch (mode cors, credentials omitted, keepalive,
     text/plain) is answered with JSON ok:true (handoff platform chat, 1 Dec 2026). Flush every 15 s, on request (room done, end),
     when the page is hidden, on 'online' and on page load when the queue holds events. After a failed send (network error, an error
     status, a reply without ok:true) the next try waits 15 s, 30 s, 60 s, then every 60 s. On pagehide only: sendBeacon of the queue;
     the events stay queued (no reply), a repeat is dropped by eid. Offline: keep the queue and flush on the 'online' event. */
(function (g) {
  'use strict';
  const KEY = 'e18q', MAX_Q = 500, MAX_BATCH = 50, EVERY_MS = 15000, MAX_NUM = 10000000; // MAX_BATCH = MAX_EVENTS of backend v2.9+ (more in one request: ok:false 'more')
  const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/;
  const ID_RE = /^[a-z0-9][a-z0-9_-]{0,39}$/i;
  const cfg = () => (g.E18_CONFIG && typeof g.E18_CONFIG === 'object') ? g.E18_CONFIG : {};
  const endpoint = () => { const e = cfg().endpoint; return typeof e === 'string' && /^https:\/\/script\.google(usercontent)?\.com\//.test(e.trim()) ? e.trim() : ''; };

  // Field checks. Each returns the clean value or undefined (which drops the whole event).
  const int = (lo, hi) => v => (Number.isInteger(v) && v >= lo && v <= hi) ? v : undefined;
  const oneOf = list => v => list.includes(v) ? v : undefined;
  const bool = v => typeof v === 'boolean' ? v : undefined;
  const id = v => (typeof v === 'string' && ID_RE.test(v)) ? v : undefined;
  const choice = v => {
    if (typeof v === 'number') return Number.isFinite(v) && Math.abs(v) <= MAX_NUM ? v : undefined; // MAX_NUM as in Code.gs
    if (typeof v === 'string') return id(v);
    if (Array.isArray(v) && v.length <= 20 && v.every(x => id(x) !== undefined)) return v.slice();
    return undefined;
  };
  const text500 = v => typeof v === 'string' ? v.slice(0, 500) : undefined;
  const SEC = int(0, 86400);
  const lang = v => (typeof v === 'string' && /^[a-z]{2}$/.test(v)) ? v : undefined;
  const CONF = [1, 2, 3];
  const itemOk = x => x && typeof x === 'object' && !Array.isArray(x) && id(x.q) !== undefined && typeof x.right === 'boolean' // E18-P1: choice (option id) and ctl (control question), backend v2.10
    && Object.keys(x).every(k => k === 'q' || k === 'right' || (k === 'conf' && CONF.includes(x.conf)) || (k === 'choice' && id(x.choice) !== undefined) || (k === 'ctl' && x.ctl === true));
  const items = v => (Array.isArray(v) && v.length >= 1 && v.length <= 50 && v.every(itemOk))
    ? v.map(x => Object.assign({ q: x.q, right: x.right }, x.conf === undefined ? {} : { conf: x.conf }, x.choice === undefined ? {} : { choice: x.choice }, x.ctl ? { ctl: true } : {})) : undefined;
  const HARD = ['uitleg', 'regels', 'rekenen', 'samen', 'techniek', 'niets'], SECOND = ['niets', 'tijd', 'ict', 'aanpassing', 'akkoord', 'anders'], COLLEAGUES = ['mentoren', 'vak', 'lob', 'sectie', 'niemand', 'weetniet'];
  const slug = v => (typeof v === 'string' && /^escape18-[a-z0-9-]{1,40}$/.test(v)) ? v : undefined;
  const OPT = Symbol('optional'), opt = f => { const g2 = v => f(v); g2[OPT] = true; return g2; };
  // Topic wish on the end screen (one tap, a fixed id, never text). The labels are in src/strings.js `wishes`. The last four (7 Nov 2026, persona QA m6:
  // topics beyond money and insurance) need the same ids in backend-v2 Code.gs WISHES; until then the backend drops the field and keeps the event.
  const WISHES = ['zorgverzekering', 'abonnementen', 'verzekeringen', 'belasting', 'budget', 'anders', 'studiekeuze', 'studiefinanciering', 'wonen', 'werk'];
  const TYPES = {
    teacher_start: { variant: id, rooms: int(1, 50), lang },
    start: { variant: id, lang },
    check: { phase: oneOf(['start', 'end']), form: oneOf(['A', 'B']), score: int(0, 100), max: int(1, 100), items, ceil: opt(bool) },
    answer: { room: id, q: id, choice: opt(choice), first: bool, tries: int(1, 20), hint: bool, sec: SEC, right: opt(bool) },
    room: { room: id, sec: SEC, clue: opt(int(0, 2)) },
    lock: { opened: bool, sec: SEC },
    pupil_feedback: { fun: int(1, 5), learned: int(1, 5), wish: opt(oneOf(WISHES)), hard: opt(oneOf(HARD)) },
    end: { sec: SEC },
    feedback: { again: oneOf(['ja', 'twijfel', 'nee']), used: oneOf(['heel', 'kort', 'deels']), pupils: opt(int(0, 500)), minutes: opt(int(0, 600)), worked: text500, notworked: text500, second: opt(oneOf(SECOND)), colleague: opt(oneOf(COLLEAGUES)), pay: opt(oneOf(['150', '300', 'niet', 'weetniet'])), decider: opt(v => typeof v === 'string' ? v.slice(0, 120) : undefined), quote: opt(bool) },
    plan: { product: slug, when: oneOf(['deze week', 'deze maand', 'later']), level: opt(oneOf(['pro', 'vmbo', 'havo', 'vwo', 'mbo', 'anders'])) },
    reuse: { product: slug, times: int(2, 5), since: oneOf(['week', 'maand', 'langer']) }
  };
  function clean(type, data) {
    const spec = TYPES[type]; if (!spec || !data || typeof data !== 'object') return null;
    if (Array.isArray(data) || Object.keys(data).some(k => !Object.prototype.hasOwnProperty.call(spec, k))) return null; // unknown key: refuse
    const out = {};
    for (const k of Object.keys(spec)) {
      if (spec[k][OPT] && data[k] === undefined) continue;
      const v = spec[k](data[k]); if (v === undefined) return null; out[k] = v;
    }
    return out;
  }

  let mem = [], timer = 0, wired = false, busy = false, fails = 0, nextAt = 0, retryT = 0;
  const BACKOFF = [15000, 30000, 60000]; // after 1, 2, 3 and more failed sends in a row
  const eidOk = v => typeof v === 'string' && /^[a-z0-9]{8}$/.test(v);
  const newEid = () => rand(8, 'abcdefghijklmnopqrstuvwxyz0123456789');
  // Read the stored queue; events from before the eid (or without a queue time) get one now, so a retry is never counted twice.
  function load() {
    try { const a = JSON.parse(g.localStorage.getItem(KEY) || '[]'); if (!Array.isArray(a)) return [];
      return a.filter(x => x && typeof x === 'object' && !Array.isArray(x)).map(x => Object.assign(x, { eid: eidOk(x.eid) ? x.eid : newEid(), _t: Number.isFinite(x._t) ? x._t : Date.now() })).filter(x => Date.now() - x._t <= 7 * 864e5); } catch (e) { return []; } // privacy-security #12: nothing older than 7 days
  }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* storage blocked or full: the memory queue still works */ } }
  function wire() {
    if (wired || !endpoint()) return; wired = true;
    const old = load(); if (old.length) { mem = old.concat(mem).slice(-MAX_Q); save(); } // save: the eids given in load() stay the same
    timer = g.setInterval(flush, EVERY_MS);
    g.addEventListener('pagehide', beacon);
    g.document.addEventListener('visibilitychange', () => { if (g.document.visibilityState === 'hidden') flush(); });
    g.addEventListener('online', () => flush());
  }
  const outOf = x => { const o = Object.assign({}, x); delete o._t; return o; }; // _t (time queued) never leaves this device
  // The page is closing: hand the queue to sendBeacon (no reply can come). The events stay queued; the next page load sends them again
  // and the backend drops the repeat by eid.
  function beacon() {
    const url = endpoint(); if (!url || !mem.length) return;
    // privacy-security #5 (audit 4 Dec): fetch with keepalive and no credentials in place of sendBeacon (which sends cookies); keepalive bodies stay under 60 kB.
    try { let n = Math.min(mem.length, MAX_BATCH), body = JSON.stringify(mem.slice(0, n).map(outOf)); while (body.length > 60000 && n > 1) { n = Math.floor(n / 2); body = JSON.stringify(mem.slice(0, n).map(outOf)); }
      g.fetch(url, { method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, e18Pagehide: true }).catch(() => {}); } catch (e) { /* nothing else to try */ }
  }
  let lastOk = null;
  function flush() {
    const url = endpoint(); if (!url || !mem.length || busy) return;
    if (g.navigator.onLine === false) return; // offline: keep the queue, the 'online' event flushes it
    if (Date.now() < nextAt) return; // waiting after a failed send (backoff)
    const batch = mem.slice(0, MAX_BATCH), ids = new Set(batch.map(x => x.eid)), json = JSON.stringify(batch.map(outOf));
    busy = true;
    const done = ok => {
      busy = false; lastOk = ok; try { g.dispatchEvent(new g.Event('e18log')); } catch (e) { /* no events */ } // E18-P1: the Delen status line
      if (ok) { mem = mem.filter(x => !ids.has(x.eid)); save(); fails = 0; nextAt = 0; if (mem.length) g.setTimeout(flush, 0); return; }
      const wait = BACKOFF[Math.min(fails, BACKOFF.length - 1)]; fails++; nextAt = Date.now() + wait;
      g.clearTimeout(retryT); retryT = g.setTimeout(flush, wait);
    };
    // keepalive has a 64 kB budget per page; a larger batch goes without it rather than being refused.
    let p = null, small = true; try { small = new Blob([json]).size <= 60000; } catch (e) { /* no Blob: assume small */ }
    try { p = typeof g.fetch === 'function' ? g.fetch(url, { method: 'POST', mode: 'cors', credentials: 'omit', keepalive: small, headers: { 'Content-Type': 'text/plain' }, body: json }) : null; } catch (e) { p = null; }
    if (!p || typeof p.then !== 'function') { done(false); return; }
    p.then(r => (r && r.ok ? r.json() : null)).then(j => done(!!(j && j.ok === true)), () => done(false));
  }
  // Events of this device's queue that wait longer than ms (teacher screen: "x resultaten nog niet verstuurd").
  const pending = ms => { const t = Date.now() - ms; return (wired ? mem : load()).filter(x => x._t <= t).length; };
  // ev: { type, product, version, cls, session, data }
  function send(ev) {
    if (!endpoint()) return false;
    const data = clean(ev.type, ev.data);
    if (!data || typeof ev.product !== 'string' || !/^escape18-[a-z0-9-]{1,40}$/.test(ev.product)) return false;
    const cls = CODE_RE.test(ev.cls || '') ? ev.cls : 'GEEN';
    if (typeof ev.session !== 'string' || !/^[A-Za-z0-9]{10}$/.test(ev.session)) return false;
    wire();
    mem.push({ type: ev.type, product: ev.product, version: String(ev.version || '').slice(0, 60), class: cls, session: ev.session, eid: newEid(), data, _t: Date.now() });
    if (mem.length > MAX_Q) mem = mem.slice(-MAX_Q);
    save();
    return true;
  }
  function rand(n, alphabet) {
    const a = new Uint8Array(n); g.crypto.getRandomValues(a);
    let s = ''; for (let i = 0; i < n; i++) s += alphabet[a[i] % alphabet.length]; // 32 divides 256 evenly; for the session id the small bias of 62 does not matter
    return s;
  }
  const newSession = () => rand(10, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789');
  // Class codes carry the teacher's sharing choice (privacy fix 15 Nov 2026), so a pupil device that only gets the typed code knows it:
  // a "Nee" code is five digits (2 to 9); any code with four or more digits counts as "Nee", so one mistyped digit still sends nothing.
  // A "Ja" code is as before (5 characters from ALPH, the backend's CODE_RE) but never has four or more digits (about 1.6% of random codes
  // are drawn again). The backend sees only Ja codes; a Nee code never leaves the teacher screen except in the teacher's own feedback.
  const digits = c => (String(c || '').match(/[2-9]/g) || []).length;
  const noLogCode = c => CODE_RE.test(c || '') && digits(c) >= 4;
  const newClassCode = () => { let c; do c = rand(5, ALPH); while (digits(c) >= 4); return c; };
  const newNoLogCode = () => rand(5, '23456789');
  g.E18Log = { on: () => !!endpoint(), endpoint, send, flush, pending, last: () => lastOk, newSession, newClassCode, newNoLogCode, noLogCode, validCode: c => CODE_RE.test(c || ''), WISHES: WISHES.slice(), _clean: clean };
  if (endpoint() && load().length) wire(); // events left from an earlier page load: send them again
})(typeof window !== 'undefined' ? window : globalThis);
