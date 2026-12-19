/* Escape 18 live mode: bot simulation of the wedstrijd score (PLAN v3 SP1 tests and the IF3 rule of 25 minutes).
   Reads live/catalog.json (rooms and question ids per lesson) and, read only, the lesson files (<slug>/index.html) for the
   real question structure: question type, number of options, and the number of words a team reads. Lessons are never changed.
   Every team plays with the real score (live/core/score.js questionPoints) and the real engine rules: at most two tries per
   question, after two wrong tries the lesson shows the answer (right: false), a hint costs 15. A lesson engine that does not
   send `right` (Je eerste maand and its vmbo variant) is played as such: a shown answer then scores like a right second try.

   Team profiles (per question):
     zorgvuldig  careful and slow: 80 percent right at the first try, 80 percent at the second, no hints, reads 1.5 times slower
     gokker      fast guesser: picks a random option it has not tried yet, reads nothing (0.3 times the reading time)
     hint        hint user: a hint on 60 percent of the questions (then 90 percent right at the first try, else 60), 1.1 times slower
     gemiddeld   average: 60 percent right at the first try, 70 percent at the second, a hint on 15 percent, normal pace
   A realistic class mixes them (half average, the rest a fifth careful, 15 percent hint users, 15 percent guessers); every
   team also gets its own pace (lognormal, sigma 0.2).

   Time model at normal pace (an assumption, documented in docs/wedstrijdmodus/sim-uitkomst.md): a pair reads together at
   READ_WPM words per minute; documents in a room are scanned at half the words; per question 20 s to think, 5 s per try,
   5 s to read the feedback after the explanation words, 8 s waiting before a shown answer; per room 20 s to start and 25 s
   for the code digit; 60 s at the start, 30 s for the lock and 60 s at the end; the start and end check: words plus 8 s per item.

   SP1 checks per lesson (PLAN v3 3.1):
     (1) careful and slow (reaches 2 of 4 rooms) ends above the fast guesser (reaches every room) in at least 99 percent of 1,000
         seeded runs, on care score;
     (2) speed neutral: two profiles with the same accuracy and a different pace differ less than 1 point of care score on
         average over 10,000 runs;
     (3) per question, with its real number of options: the expected care score of guessing is below that of a team with
         70 percent right at the first try.
   A lesson gets the wedstrijd flag only when all three hold, the median team of a realistic class finishes within 25 minutes,
   and it is not Route 18 or Verzekerd.
   CLI: node live/sim/sim.mjs [--schrijf]  prints the table; --schrijf also sets the flags in live/catalog.json. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('../core/score.js');
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
export const CATALOG = path.join(REPO, 'live', 'catalog.json');
export const NEVER = ['route-18', 'verzekerd'];
export const LIMIT_MIN = 25;
export const READ_WPM = 130;

export const PROFILES = {
  zorgvuldig: { first: 0.8, second: 0.8, hint: 0, hintFirst: 0, pace: 1.5 },
  gokker: { guess: true, pace: 0.3 },
  hint: { first: 0.6, second: 0.7, hint: 0.6, hintFirst: 0.9, pace: 1.1 },
  gemiddeld: { first: 0.6, second: 0.7, hint: 0.15, hintFirst: 0.8, pace: 1.0 }
};
const MIX = [['gemiddeld', 0.5], ['zorgvuldig', 0.2], ['hint', 0.15], ['gokker', 0.15]];

// Seeded PRNG (mulberry32), so every run is the same.
export function prng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function normal(rand) { let u = 0, v = 0; while (u === 0) u = rand(); while (v === 0) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

function words(x) {
  if (x == null) return 0;
  if (typeof x === 'string') return x.split(/\s+/).filter(Boolean).length;
  if (typeof x === 'number' || typeof x === 'boolean') return 0;
  if (Array.isArray(x)) return x.reduce((n, y) => n + words(y), 0);
  return Object.keys(x).reduce((n, k) => n + (k === 'id' || k === 'type' || k === 'correct' ? 0 : words(x[k])), 0);
}
function choose(n, k) { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }

// The lesson data of a lesson file (window.E18_LESSON = {...}), or null for an engine without that block.
export function lessonData(slug) {
  const file = path.join(REPO, slug, 'index.html');
  let src;
  try { src = fs.readFileSync(file, 'utf8'); } catch (e) { return null; }
  const at = src.indexOf('window.E18_LESSON=');
  const sendsRight = /right: q\.right === true/.test(src);
  if (at < 0) return { data: null, sendsRight };
  // The block is one JSON object; find its end by counting braces outside strings.
  let i = at + 'window.E18_LESSON='.length, depth = 0, inStr = false, esc = false, end = -1;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  try { return { data: JSON.parse(src.slice(i, end)), sendsRight }; } catch (e) { return { data: null, sendsRight }; }
}

// Chance that one random try is right, and that a second random try (another option) is right.
function guessOdds(q) {
  if (q.type === 'single' && q.options > 1) return [1 / q.options, 1 / (q.options - 1)];
  if (q.type === 'multi' && q.options > 1) { const c = choose(q.options, Math.max(1, q.pick)); return [1 / c, 1 / Math.max(1, c - 1)]; }
  return [0.02, 0.02]; // a number to type, or a type the simulation does not know: guessing hardly ever hits
}

// Lesson structure: catalog rooms and question ids, enriched with the lesson file. Fallback per question for an engine
// without a data block: a single choice with 4 options and the average words of the lessons that have one.
export function structure(lesson, fallback) {
  const L = lessonData(lesson.slug) || { data: null, sendsRight: false };
  const d = L.data;
  const byRoom = new Map((d && Array.isArray(d.rooms) ? d.rooms : []).map((r) => [r.id, r]));
  const rooms = lesson.rooms.map((cr) => {
    const r = byRoom.get(cr.id);
    const qs = cr.questions.map((qid) => {
      const q = r && Array.isArray(r.questions) ? r.questions.find((x) => x.id === qid) : null;
      if (!q) return Object.assign({ id: qid, type: 'single', options: 4, pick: 1, est: true }, fallback ? fallback.q : { readW: 40, explainW: 25, hintW: 12 });
      return {
        id: qid, type: q.type, options: Array.isArray(q.options) ? q.options.length : 0, pick: Array.isArray(q.correct) ? q.correct.length : 1,
        readW: words(q.prompt) + words(q.options) + words(q.unit), explainW: words(q.explain), hintW: words(q.hint), est: false
      };
    });
    const roomW = r ? words(r.intro) + words(r.where) + Math.round(words(r.docs) / 2) + words(r.rules) : (fallback ? fallback.roomW : 150);
    const clueW = r ? words(r.clue) : (fallback ? fallback.clueW : 20);
    return { id: cr.id, questions: qs, roomW, clueW };
  });
  const checkItems = d && d.check ? ['A', 'B'].map((k) => (Array.isArray(d.check[k]) ? d.check[k] : [])) : null;
  const checkW = checkItems ? checkItems.map((list) => list.reduce((n, it) => n + words(it.prompt) + words(it.options), 0)) : (fallback ? fallback.checkW : [100, 100]);
  const checkN = checkItems ? checkItems.map((list) => list.length) : [5, 5];
  return { slug: lesson.slug, title: lesson.title, rooms, sendsRight: L.sendsRight, hasData: !!d, checkW, checkN, catalogRooms: lesson.rooms };
}

// Averages of the lessons with a data block, for the engine without one.
export function fallbackFrom(structs) {
  const qs = structs.filter((s) => s.hasData).flatMap((s) => s.rooms.flatMap((r) => r.questions));
  const rs = structs.filter((s) => s.hasData).flatMap((s) => s.rooms);
  const cs = structs.filter((s) => s.hasData);
  const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0);
  return {
    q: { readW: avg(qs.map((q) => q.readW)), explainW: avg(qs.map((q) => q.explainW)), hintW: avg(qs.map((q) => q.hintW)) },
    roomW: avg(rs.map((r) => r.roomW)), clueW: avg(rs.map((r) => r.clueW)), checkW: [avg(cs.map((c) => c.checkW[0])), avg(cs.map((c) => c.checkW[1]))]
  };
}

let WPM = READ_WPM;
const sec = (w) => (w / WPM) * 60;

// One team plays a lesson. p: profile; pace: its own reading factor; limitSec: stop after this much play time (null: play on);
// maxRooms: stop after this many rooms (null: all). Returns {qs, roomsDone, finishedAt (s) | null, t (s)}.
export function playTeam(st, p, rand, opts) {
  opts = opts || {};
  const pace = (opts.pace || 1) * p.pace, limit = opts.limitSec == null ? Infinity : opts.limitSec;
  const T = { qs: {}, roomsDone: [], finished: false };
  let t = 60 + (sec(st.checkW[0]) + 8 * st.checkN[0]) * pace; // start and start check
  for (let ri = 0; ri < st.rooms.length; ri++) {
    if (opts.maxRooms != null && ri >= opts.maxRooms) return { T, t, finishedAt: null };
    const R = st.rooms[ri];
    t += 20 + sec(R.roomW) * pace;
    for (const q of R.questions) {
      if (t > limit) return { T, t, finishedAt: null };
      t += 20 * Math.max(0.3, pace) + sec(q.readW) * pace;
      let first, right, tries, hint = false;
      if (p.guess) {
        const [g1, g2] = guessOdds(q);
        first = rand() < g1; right = first || rand() < g2; tries = first ? 1 : 2;
      } else {
        hint = rand() < p.hint;
        if (hint) t += 5 + sec(q.hintW) * pace;
        first = rand() < (hint ? p.hintFirst : p.first);
        right = first || rand() < p.second; tries = first ? 1 : 2;
      }
      t += 5 * tries + (right ? 0 : 8) + 5 + sec(q.explainW) * pace;
      const ev = { first, tries, hint };
      if (st.sendsRight) ev.right = right;
      T.qs[R.id + '/' + q.id] = S.toUnits(S.questionPoints(ev));
    }
    t += 25 + sec(R.clueW) * pace;
    if (t > limit) return { T, t, finishedAt: null };
    T.roomsDone.push(R.id);
  }
  t += 30 + (sec(st.checkW[1]) + 8 * st.checkN[1]) * pace + 60; // lock, end check, end
  T.finished = true;
  return { T, t, finishedAt: t };
}

function careOf(st, T) { return S.score(T, st.catalogRooms).care; }
function median(a) { const s = a.slice().sort((x, y) => x - y), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function pickProfile(rand) { let x = rand(); for (const [k, w] of MIX) { if ((x -= w) < 0) return k; } return 'gemiddeld'; }

// Expected points of one question for a guesser and for a team with 70 percent right at the first try (70 percent at the
// second, no hint), with this lesson engine. -> {guess, seventy} in points (of 30).
export function questionOdds(q, sendsRight) {
  const [g1, g2] = guessOdds(q);
  const pts = (first, right) => S.questionPoints(Object.assign({ first, tries: first ? 1 : 2, hint: false }, sendsRight ? { right } : {}));
  const ev = (p1, p2) => p1 * pts(true, true) + (1 - p1) * (p2 * pts(false, true) + (1 - p2) * pts(false, false));
  return { guess: ev(g1, g2), seventy: ev(0.7, 0.7) };
}

// Median finish time (minutes) of the teams of o.classes realistic classes, at wpm words per minute.
export const FAST_WPM = 170;
function classMedian(st, o, wpm, byProfile) {
  const keep = WPM; WPM = wpm;
  const finish = [];
  try {
    for (let c = 0; c < o.classes; c++) {
      const r = prng(o.seed * 15485863 + c);
      for (let k = 0; k < o.classTeams; k++) {
        const prof = pickProfile(r), pace = Math.exp(0.2 * normal(r));
        const x = playTeam(st, PROFILES[prof], r, { pace });
        finish.push(x.finishedAt / 60);
        if (byProfile) (byProfile[prof] = byProfile[prof] || []).push(x.finishedAt / 60);
      }
    }
  } finally { WPM = keep; }
  return median(finish);
}

// All checks and the timing of one lesson. runs: seeded runs for check 1 (1,000), runsSpeed for check 2 (10,000), class: teams
// per realistic class run, classes: class runs for the median.
export function simulateLesson(st, o) {
  o = Object.assign({ runs: 1000, runsSpeed: 10000, classTeams: 15, classes: 200, seed: 1 }, o || {});
  const limit = LIMIT_MIN * 60;
  const fastMin = classMedian(st, o, FAST_WPM); // sensitivity: the same classes when pairs read faster
  // (1) careful and slow (2 of 4 rooms) above the fast guesser (all rooms)
  let above = 0;
  const carefulCare = [], guessCare = [];
  for (let i = 0; i < o.runs; i++) {
    const r = prng(o.seed * 7919 + i);
    const a = playTeam(st, PROFILES.zorgvuldig, r, { maxRooms: 2 }), b = playTeam(st, PROFILES.gokker, r, {});
    const ca = careOf(st, a.T), cb = careOf(st, b.T);
    carefulCare.push(ca); guessCare.push(cb);
    if (ca > cb) above++;
  }
  // (2) speed neutral: the average profile at pace 1 and at pace 2, both within the 25 minutes
  let diff = 0;
  for (let i = 0; i < o.runsSpeed; i++) {
    const r1 = prng(o.seed * 104729 + 2 * i), r2 = prng(o.seed * 104729 + 2 * i + 1);
    const p = Object.assign({}, PROFILES.gemiddeld, { hint: 0 });
    const a = playTeam(st, p, r1, { pace: 1, limitSec: limit }), b = playTeam(st, p, r2, { pace: 2, limitSec: limit });
    diff += (careOf(st, a.T) || 0) - (careOf(st, b.T) || 0);
  }
  const speedDiff = diff / o.runsSpeed;
  // (3) per question: guessing below a team with 70 percent right at the first try
  const qs = st.rooms.flatMap((R) => R.questions.map((q) => Object.assign({ room: R.id }, q, questionOdds(q, st.sendsRight))));
  const guessPays = qs.filter((q) => !(q.guess < q.seventy));
  // Timing: realistic classes; the median team, and per profile
  const byProfile = {};
  const medianMin = classMedian(st, o, READ_WPM, byProfile);
  const medians = {};
  for (const k of Object.keys(PROFILES)) medians[k] = byProfile[k] ? median(byProfile[k]) : null;
  const sp1 = above / o.runs >= 0.99 && Math.abs(speedDiff) < 1 && guessPays.length === 0;
  const never = NEVER.includes(st.slug);
  return {
    slug: st.slug, title: st.title, sendsRight: st.sendsRight, estimated: !st.hasData, questions: qs.length, rooms: st.rooms.length,
    carefulAbove: above / o.runs, carefulCare: median(carefulCare), guessCare: median(guessCare),
    carefulCareMean: carefulCare.reduce((x, y) => x + y, 0) / o.runs, guessCareMean: guessCare.reduce((x, y) => x + y, 0) / o.runs,
    speedDiff, guessPays: guessPays.map((q) => q.room + '/' + q.id), medianMin, fastMin, medians, sp1, never,
    flag: !never && sp1 && medianMin <= LIMIT_MIN
  };
}

export function loadCatalog() { return JSON.parse(fs.readFileSync(CATALOG, 'utf8')); }

export function simulateAll(o) {
  const cat = loadCatalog();
  const first = cat.lessons.map((l) => structure(l, null));
  const fb = fallbackFrom(first);
  const structs = cat.lessons.map((l, i) => (first[i].hasData ? first[i] : structure(l, fb)));
  return { catalog: cat, results: structs.map((st) => simulateLesson(st, o)) };
}

// Set the wedstrijd flag of every lesson to its simulation outcome (and never for Route 18 and Verzekerd). Returns the changes.
// A pilot lesson marked 'proef' (the pilot trial, decision Olivier 19 December 2026) keeps that mark: it is no simulation outcome.
export function writeFlags(catalog, results) {
  const changes = [];
  for (const l of catalog.lessons) {
    if (l.wedstrijd === 'proef' && (NEVER.includes(l.slug) || l.variantOf === 'route-18')) continue;
    const r = results.find((x) => x.slug === l.slug);
    const want = !!(r && r.flag) && !NEVER.includes(l.slug);
    if (l.wedstrijd !== want) changes.push([l.slug, l.wedstrijd, want]);
    l.wedstrijd = want;
  }
  fs.writeFileSync(CATALOG, JSON.stringify(catalog, null, 1));
  return changes;
}

function fmt(n, d) { return n == null ? '-' : Number(n).toFixed(d == null ? 1 : d).replace('.', ','); }
export function table(results) {
  const head = '| Les | Vragen | Stuurt `right` | Zorgvuldig boven gokker | Zorgscore zorgvuldig (mediaan) | Zorgscore gokker (mediaan) | Tempoverschil zorgscore | Gokken loont bij | Mediaan klas (min) | Gemiddeld team (min) | Mediaan bij ' + FAST_WPM + ' woorden/min | Vlag |\n|---|---|---|---|---|---|---|---|---|---|---|---|';
  const rows = results.map((r) => '| ' + r.slug + (r.estimated ? ' (geschat)' : '') + ' | ' + r.questions + ' | ' + (r.sendsRight ? 'ja' : 'nee') + ' | ' + fmt(r.carefulAbove * 100) + '% | ' +
    fmt(r.carefulCare, 0) + ' | ' + fmt(r.guessCare, 0) + ' | ' + fmt(r.speedDiff, 2) + ' | ' + (r.guessPays.length ? r.guessPays.join(', ') : 'geen vraag') + ' | ' +
    fmt(r.medianMin) + ' | ' + fmt(r.medians.gemiddeld) + ' | ' + fmt(r.fastMin) + ' | ' + (r.never ? 'nooit' : r.flag ? 'aan' : 'uit') + ' |');
  return head + '\n' + rows.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { catalog, results } = simulateAll();
  console.log(table(results));
  if (process.argv.includes('--schrijf')) {
    const ch = writeFlags(catalog, results);
    console.log('\nVlaggen in live/catalog.json gezet. Gewijzigd: ' + (ch.length ? ch.map((c) => c[0] + ' ' + c[1] + ' -> ' + c[2]).join(', ') : 'niets'));
  }
}
