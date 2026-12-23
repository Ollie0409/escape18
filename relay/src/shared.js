/* Escape 18 relay: helpers shared by worker.js (Cloudflare) and dev-server.mjs (Node).
   Pure functions only: no I/O, no timers, no logging (S1). Frame contents are never logged anywhere in the relay. */
import P from '../../live/core/protocol.js';

export const MAX_BODY = 2048; // POST /api/klas body limit (bytes)
export const FALLBACK_BODY_MAX = 64 * 1024; // POST /api/klas/{code}/zend body limit (bytes)
export const DEFAULT_ORIGINS = ['https://ollie0409.github.io', 'http://localhost', 'http://127.0.0.1'];
// VE7, changed by Olivier on 19 December 2026: the pilot lessons (Route 18, its reserve address v1.1 and Verzekerd) never run
// as an ordinary live lesson. They run live only as the documented pilot trial: wedstrijd: 'proef' in the live catalog and a
// key (the pilot key, or the test key), also after 26 February 2027. Without 'proef' in the catalog they stay closed.
export const CLOSED_LESSONS = P.PROEF_LESSEN.slice();

// Parse a comma separated origin list (wrangler var ALLOWED_ORIGINS). Falls back to DEFAULT_ORIGINS.
export function originList(s) {
  const list = String(s || '').split(',').map((x) => x.trim().replace(/\/+$/, '')).filter(Boolean);
  return list.length ? list : DEFAULT_ORIGINS.slice();
}

// An origin is allowed when it equals a list entry, or equals an entry plus a port (http://localhost -> http://localhost:5173).
// self: the origin of the request URL itself. PLAN v3 VE8: pages, lessons and relay share one own domain, so a page of this
// Worker is always allowed and the domain never has to be added to ALLOWED_ORIGINS (the domain stays one line in wrangler.toml).
export function originAllowed(origin, list, self) {
  if (typeof origin !== 'string' || !origin) return false;
  if (typeof self === 'string' && self && origin === self) return true;
  return list.some((e) => origin === e || (origin.startsWith(e + ':') && /^\d{1,5}$/.test(origin.slice(e.length + 1))));
}

// Page routes of the own domain (PLAN v3 VE8, LE1). -> a redirect target (path plus query) or null (a static file or an API
// route). '/' and '/k' go to the start page of the live mode; the short join link '/k/<class code>' (spaces, dashes and lower
// case allowed, as typed from a poster) goes to the pupil page with the code. A code with the wrong form lands on the start
// page, never on an error page: the pupil types the code there. Check characters are tested by the pupil page and the relay.
export const SHORT_PREFIX = '/k/';
export function pageRedirect(pathname) {
  if (pathname === '/' || pathname === '/k' || pathname === '/k/') return '/live/';
  if (typeof pathname !== 'string' || !pathname.startsWith(SHORT_PREFIX)) return null;
  let raw = pathname.slice(SHORT_PREFIX.length);
  try { raw = decodeURIComponent(raw); } catch (e) { return '/live/'; }
  const code = P.normCode(raw.replace(/\/+$/, ''));
  return P.CLASS_RE.test(code) ? '/live/speel/?klas=' + code : '/live/';
}

export function corsHeaders(origin, methods) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': methods || 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Docentsleutel, X-Proefsleutel',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
}

// Body of POST /api/class -> {lesson, minutes, mode, tellen, onderzoek, lescode?} or null. Unknown fields are dropped (also an old research
// flag: the live mode itself never logs to Google, PLAN v3 DM3). tellen: false only when the teacher switched counting off (DM5,
// DO1). onderzoek: true only when the teacher chose to share the pilot research data in a pilot trial class (the lesson then
// sends its own data as on the pilot site; relay-core keeps it only for a proef class).
// mode is passed on only when it is a string (relay-core checks the value and refuses wedstrijd for lessons without the flag).
export function parseCreateBody(text) {
  if (typeof text !== 'string' || text.length > MAX_BODY) return null; // body readers already cap the bytes
  let b;
  try { b = JSON.parse(text); } catch (e) { return null; }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const lesson = typeof b.lesson === 'string' ? b.lesson : '';
  if (!P.SLUG_RE.test(lesson)) return null;
  const out = { lesson, tellen: b.tellen !== false, onderzoek: b.onderzoek === true };
  // lescode (pilot trial with research): the class code the lesson's own teacher page gave (5 characters, a Ja code with fewer
  // than 4 digits), so the lesson sends its research data under the code that has its teacher_start, as in every pilot lesson.
  if (typeof b.lescode === 'string') { const lc = P.normCode(b.lescode); if (P.CODE_RE.test(lc) && (lc.match(/[2-9]/g) || []).length < 4) out.lescode = lc; }
  if (typeof b.minutes === 'number' || typeof b.minutes === 'string') out.minutes = Number(b.minutes);
  if (typeof b.mode === 'string') out.mode = b.mode.slice(0, 20);
  else if (b.mode !== undefined && b.mode !== null) return null;
  return out;
}

// Catalog -> {rooms(slug), known(slug), wedstrijd(slug), proef(slug), product(slug)}. Only slugs in the catalog are known
// (relay-core then refuses others); wedstrijd(slug) is true for lessons with wedstrijd: true, and for the pilot trial lessons
// with wedstrijd: 'proef' (proef(slug) true; those need a key, see keyKind). A pilot lesson (P.PROEF_LESSEN) is never a plain
// wedstrijd: with wedstrijd: true in the catalog it stays closed. product(slug): the product its events carry.
export function catalogIndex(cat) {
  const map = new Map(), contest = new Set(), qmap = new Map(), base = new Map(), proef = new Set(), product = new Map();
  ((cat && cat.lessons) || []).forEach((l) => {
    if (l && typeof l.slug === 'string') {
      base.set(l.slug, typeof l.variantOf === 'string' ? l.variantOf : l.slug); // DM5: lesson and variant in the counts
      map.set(l.slug, (l.rooms || []).map((r) => r.id));
      // F3: the questions of the lesson ('room/q'), so the relay keeps a first choice only for a real question (heatmap).
      qmap.set(l.slug, (l.rooms || []).flatMap((r) => (Array.isArray(r.questions) ? r.questions : []).map((q) => r.id + '/' + q)));
      const pilotLesson = P.PROEF_LESSEN.indexOf(l.slug) >= 0;
      if (l.wedstrijd === true && !pilotLesson) contest.add(l.slug);
      if (l.wedstrijd === 'proef') { contest.add(l.slug); proef.add(l.slug); }
      if (typeof l.product === 'string' && P.PRODUCT_RE.test(l.product)) product.set(l.slug, l.product);
    }
  });
  return { rooms: (slug) => map.get(slug) || [], questions: (slug) => qmap.get(slug) || [], known: (slug) => map.has(slug), wedstrijd: (slug) => contest.has(slug),
    proef: (slug) => proef.has(slug) || P.PROEF_LESSEN.indexOf(slug) >= 0, product: (slug) => product.get(slug) || 'escape18-' + slug,
    base: (slug) => base.get(slug) || slug, size: map.size };
}

// One error frame as text (used when a connect is refused before relay-core has a conn).
export function errorFrame(code) { return P.encodeFrame({ t: 'error', code }); }

export function jsonHeaders(extra) { return Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra || {}); }

// Read a request body as text with a byte cap; resolves null when over the cap. For a WHATWG Request (Worker, DO).
export async function readBodyCapped(req, max) {
  if (Number(req.headers.get('Content-Length') || 0) > max) return null;
  if (!req.body) return '';
  const reader = req.body.getReader(), chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) { try { await reader.cancel(); } catch (e) { /* ignore */ } return null; }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.byteLength; }
  return new TextDecoder().decode(all);
}

// API paths (PLAN v3 4.1). -> {route, code} or null. route: 'klas' (POST, new class), 'ws', 'zend', 'stand', 'herstel'
// (with the class code), 'netwerktest', 'status', 'beheer', 'export' (the counts, DM5). The code is normalised but not checked here.
export function parsePath(pathname) {
  if (pathname === '/api/export') return { route: 'export', code: null };
  if (pathname === '/api/klas') return { route: 'klas', code: null };
  if (pathname === '/api/netwerktest') return { route: 'netwerktest', code: null };
  if (pathname === '/api/status') return { route: 'status', code: null };
  if (pathname === '/api/beheer') return { route: 'beheer', code: null };
  const m = /^\/api\/klas\/([A-Za-z0-9]{1,12})\/(ws|zend|stand|herstel)$/.exec(pathname);
  return m ? { route: m[2], code: P.normCode(m[1]) } : null;
}

// Body of POST /api/klas/{code}/zend -> {team, frames} or null. team only for pupils (the teacher sends the key in a header).
export function parseFallbackBody(text) {
  if (typeof text !== 'string') return null;
  let b;
  try { b = JSON.parse(text || '{}'); } catch (e) { return null; }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const frames = Array.isArray(b.frames) ? b.frames.filter((f) => f && typeof f === 'object' && !Array.isArray(f) && typeof f.t === 'string') : [];
  return { team: typeof b.team === 'string' ? b.team : null, frames };
}

// VE7 pilot lock, at POST /api/klas. Before OPEN_VANAF (Dutch date, default 2027-02-26) a class needs a key (header
// X-Proefsleutel equal to the secret PROEF_SLEUTEL or PILOT_SLEUTEL); from then on OPENBAAR = 'aan' or a key. A secret that is
// not set means that key never works. Returns null (allowed) or 'pilot'. now: ms; env: {PROEF_SLEUTEL, PILOT_SLEUTEL,
// OPEN_VANAF, OPENBAAR}.
export const OPEN_VANAF = '2027-02-26';
// proefLesson (19 December 2026): a pilot trial lesson always needs a key (pilot or test), also after 26 February 2027.
export function pilotGate(env, now, given, proefLesson) {
  env = env || {};
  if (keyKind(env, given)) return null;
  if (proefLesson === true) return 'pilot';
  const from = /^\d{4}-\d{2}-\d{2}$/.test(env.OPEN_VANAF || '') ? env.OPEN_VANAF : OPEN_VANAF;
  if (dutchDate(now) < from) return 'pilot';
  return env.OPENBAAR === 'aan' ? null : 'pilot';
}
// True when the request carries the valid test key. A class made with it is a practice class (oefenles): its counts are never
// kept (PLAN v3 DM5), also after 26 February 2027.
export function testKeyOk(env, given) {
  return secretOk(env && env.PROEF_SLEUTEL, given);
}
// The pilot key (secret PILOT_SLEUTEL, 19 December 2026): Olivier gives it only to teachers of pilot classes that opt in to the
// race trial. It opens a class before 26 February 2027, also for the pilot trial lessons. Unlike the test key the class is a
// real class from that date on; before it, its counts are never kept (nooitTellen).
export function pilotKeyOk(env, given) {
  return secretOk(env && env.PILOT_SLEUTEL, given);
}
// The class is stored as cls.oefen, which only decides that nothing is counted (tellingen.js): every test key class, and a
// pilot key class made before PILOT_TELT_VANAF (Dutch date; the promise in compliancetoets-v3.md). Not moved by OPEN_VANAF.
export const PILOT_TELT_VANAF = '2027-02-26';
export function nooitTellen(env, now, given) {
  const k = keyKind(env, given);
  return k === 'test' || (k === 'pilot' && dutchDate(now) < PILOT_TELT_VANAF);
}
// 'test', 'pilot' or null. Both keys are typed in the same field (header X-Proefsleutel). Each secret needs 16 characters.
export function keyKind(env, given) {
  if (testKeyOk(env, given)) return 'test';
  if (pilotKeyOk(env, given)) return 'pilot';
  return null;
}
function secretOk(secret, given) {
  secret = typeof secret === 'string' && secret.length >= 16 ? secret : '';
  return !!(secret && typeof given === 'string' && P.sameHash(P.sha256(given), P.sha256(secret)));
}
// YYYY-MM-DD in the Netherlands (CET/CEST: last Sunday of March and of October, 01:00 UTC).
export function dutchDate(now) {
  const d = new Date(now), y = d.getUTCFullYear();
  const lastSun = (m) => { const x = new Date(Date.UTC(y, m + 1, 0, 1)); x.setUTCDate(x.getUTCDate() - x.getUTCDay()); return x.getTime(); };
  const summer = now >= lastSun(2) && now < lastSun(9);
  return new Date(now + (summer ? 2 : 1) * 3600000).toISOString().slice(0, 10);
}
export function utcDay(now) { return new Date(now).toISOString().slice(0, 10); }

// VE10 and 5.4: daily cap on new classes per plan (PLAN = 'gratis' or 'betaald' in wrangler.toml), and the free plan limits
// per day for the whole account (5.1). PER_CLASS: what one class of 15 teams costs, from the local capacity measurement
// (bench/capacity.mjs; v3 5.2 estimated 85 requests, 36 Worker requests, 6 GB-s, 340 rows).
export const PLANS = { gratis: { cap: 60 }, betaald: { cap: 600 } };
export function planOf(env) { return env && env.PLAN === 'betaald' ? 'betaald' : 'gratis'; }
export const FREE_LIMITS = { doRequests: 100000, workerRequests: 100000, gbs: 13000, rowsWritten: 100000 };
export const PER_CLASS = { doRequests: 85, workerRequests: 36, gbs: 6, rowsWritten: 340 };
// 50 and 80 percent warnings (VE10). classes: new classes today. Returns {pct, level (0, 50 or 80), why}: the highest share of
// the daily cap or, on the free plan, of a daily account limit at PER_CLASS per class.
export function usageWarning(classes, plan, perClass) {
  plan = plan === 'betaald' ? 'betaald' : 'gratis';
  perClass = perClass || PER_CLASS;
  let pct = classes / PLANS[plan].cap, why = 'plafond';
  if (plan === 'gratis') {
    for (const k of Object.keys(FREE_LIMITS)) {
      const p = (classes * (perClass[k] || 0)) / FREE_LIMITS[k];
      if (p > pct) { pct = p; why = k; }
    }
  }
  return { pct, level: pct >= 0.8 ? 80 : pct >= 0.5 ? 50 : 0, why };
}
