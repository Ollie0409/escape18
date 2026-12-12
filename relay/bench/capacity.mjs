#!/usr/bin/env node
/* Capacity gate, measured locally (PLAN v3 VE9, 5.2, 5.5, 8.5): src/worker.js in workerd (wrangler unstable_startWorker, the
   real bundle and wrangler.toml, SQLite-backed Durable Objects), with bot classes of 15 teams and a teacher over 40 class
   minutes (5 joining, 25 playing, 10 after the end until the wipe). Time runs SCALE times faster (default 30: 40 minutes in
   80 s); the relay's own times scale with it through its test vars (CHECKPOINT_MS, WIS_NA_MS, SNELHEID for the rate limit),
   and so do the clients' (5 s bundles, 185 s resends, 10 s and 3 s fallback polls).
   1. WebSocket class: every team sends 60 events frames (v3 5.2: about 60 bundled messages per team), the teacher starts,
      pauses, resumes and ends. In the middle all clients stay silent for IDLE_S real seconds: the object must hibernate
      (a new constructor call on the next frame, counted by the Worker's BENCH counters) and wake with the same state.
   2. Fallback class: the same class with every client on short requests (VE5): teams poll every 10 s, the teacher every 3 s,
      until the end.
   F5 (DM5): the WebSocket class qualifies for the anonymous counts (15 teams, counting on, no test key), so its one
   contribution to the counts object (one RPC, one les_week row and a row per question) is part of what is measured.
   Measured (BENCH = '1' counters in the Worker and the objects): Worker requests, Durable Object requests (socket upgrades, RPCs,
   alarms, incoming socket messages / 20, as Cloudflare counts them), invocations, wake-ups (constructor calls), rows written
   (cursor.rowsWritten), CPU of the workerd process per invocation, and the time from a team's frame to the teacher's update.
   Estimated duration: invocations x measured time per invocation x 128 MB (the object is not billed while it may hibernate,
   v3 4.3); also shown with v3's own 50 ms per invocation. Compared with v3 5.2 (about 85 requests, 36 Worker requests, 6 GB-s
   and 340 rows per class) and the VE9 gate (150 requests, 30 GB-s, 700 rows, CPU under 10 ms; fallback class at most 4000
   requests). Exit code 1 when over, or when the object did not hibernate.
   --teams N (15 to 30, default 15; PLAN v3 VE3 lets the teacher raise a class to 30): the teacher raises the limit first, and
   the budgets of v3 5.2 and VE9 (made for 15 teams) are scaled by N / 15 for the counts that grow with the teams (requests,
   rows, duration); CPU per invocation keeps its limit. Run it alone, not next to Playwright: the CPU measurement reads the
   whole workerd process.
   Usage: node bench/capacity.mjs [--scale 30] [--idle 12] [--teams 30] [--json out.json] [--quick] */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { unstable_startWorker } from 'wrangler';
import { WebSocket } from 'ws';
import P from '../../live/core/protocol.js';
import { ensureAssetsDir } from '../bundle.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const QUICK = process.argv.includes('--quick');
const SCALE = Number(arg('--scale', 30));
const IDLE_S = Number(arg('--idle', 12)); // workerd hibernates an idle object after about 10 s
const TEAMS = Math.max(15, Math.min(P.MAX_TEAMS_UP, Math.round(Number(arg('--teams', 15))) || 15)), FRAMES = QUICK ? 20 : 60;
const SCALED = TEAMS / 15; // budgets below are for a class of 15 teams
const MIN = 60000 / SCALE; // one class minute in real ms
const JOIN_MIN = 5, PLAY_MIN = 25, AFTER_MIN = 10;
const ORIGIN = 'http://localhost';
const SECRET = 'bench-geheim-' + P.randomString(8);
const LESSON = 'maandbudget'; // a lesson with the wedstrijd flag (live/sim)
const CAT = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const L = CAT.lessons.find((l) => l.slug === LESSON);
const QS = L.rooms.flatMap((r) => r.questions.map((q) => ({ room: r.id, q })));

// v3 5.2 (normal case, WebSocket) and the VE9 gate.
export const MODEL = { doRequests: 85, workerRequests: 36, gbs: 6, rowsWritten: 340 };
export const GATE = { doRequests: 150, gbs: 30, rowsWritten: 700, cpuMs: 10, fallbackRequests: 4000 };
const sc = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'cpuMs' ? v : Math.round(v * SCALED * 100) / 100]));
const MODEL_N = sc(MODEL), GATE_N = sc(GATE);
const FREE = { doRequests: 100000, workerRequests: 100000, gbs: 13000, rowsWritten: 100000 };
const GB = 0.128;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const plain = (v) => ({ type: 'plain_text', value: String(v) });
function pct(list, p) { if (!list.length) return 0; const s = list.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; }

// CPU seconds of the workerd processes started by this process (utime + stime from /proc).
function workerdCpu() {
  try {
    const tck = Number(execFileSync('getconf', ['CLK_TCK']).toString().trim()) || 100;
    const procs = fs.readdirSync('/proc').filter((d) => /^\d+$/.test(d));
    const parent = {}, comm = {}, cpu = {};
    for (const p of procs) {
      try {
        const st = fs.readFileSync('/proc/' + p + '/stat', 'utf8');
        const r = st.slice(st.lastIndexOf(')') + 2).split(' ');
        parent[p] = r[1]; comm[p] = st.slice(st.indexOf('(') + 1, st.lastIndexOf(')'));
        cpu[p] = (Number(r[11]) + Number(r[12])) / tck;
      } catch (e) { /* gone */ }
    }
    const mine = (p) => { for (let i = 0; i < 20 && p && p !== '0'; i++) { if (p === String(process.pid)) return true; p = parent[p]; } return false; };
    return procs.filter((p) => /workerd/.test(comm[p] || '') && mine(p)).reduce((s, p) => s + (cpu[p] || 0), 0);
  } catch (e) { return null; }
}

async function startWorker() {
  ensureAssetsDir(); // [assets] in wrangler.toml: the folder must exist (empty when no bundle was built)
  const w = await unstable_startWorker({
    config: fileURLToPath(new URL('../wrangler.toml', import.meta.url)),
    bindings: {
      JURISDICTION: plain(''), CODE_GEHEIM: plain(SECRET), BENCH: plain('1'), OPEN_VANAF: plain('2000-01-01'), OPENBAAR: plain('aan'),
      CHECKPOINT_MS: plain(Math.round(90000 / SCALE)), WIS_NA_MS: plain(Math.round(P.ENDED_TTL_MS / SCALE)), SNELHEID: plain(SCALE)
    },
    dev: { server: { hostname: '127.0.0.1', port: 0 }, inspector: false, logLevel: 'error', persist: false }
  });
  await w.ready;
  return w;
}

async function bench(base, reset) { return (await fetch(base + '/__bench' + (reset ? '?reset=1' : ''))).json(); }
async function newClass(base) {
  const r = await fetch(base + '/api/klas', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.' + (1 + Math.floor(Math.random() * 200)) }, body: JSON.stringify({ lesson: LESSON, minutes: PLAY_MIN, mode: 'wedstrijd' }) });
  const j = await r.json();
  if (!j.code) throw new Error('no class: ' + JSON.stringify(j));
  return j;
}
// One answer per frame. F3: with a choice (kept for the heatmap) and only the real question ids of the lesson: after the 12
// questions a team answers them again (the relay counts the answer, but scores and keeps only the first per question), as a
// replayed lesson does. Until F2 frame 13 and later used made-up ids ('vast-13'), which grew the team state past the size of a
// socket attachment once choices were kept too (then every frame writes a row: 446 rows instead of about 320, LOG F3).
const evt = (code, team, i) => { const x = QS[i % QS.length]; return { type: 'answer', product: 'escape18-' + LESSON, version: 'bench', class: P.lessonCode(code), session: team, data: { room: x.room, q: x.q, choice: 'abcd'[i % 4], first: i % 3 !== 0, tries: i % 3 === 0 ? 2 : 1 } }; };
const covers = (m, s) => m.seq === s || (typeof m.upto === 'number' && (s <= m.upto || (m.s || []).indexOf(s) >= 0));

// A socket client (teacher or team) like core/transport.js: unacked frames are resent after RESEND (65 s, scaled).
function sockClient(wsBase, code, first, onMsg) {
  const ws = new WebSocket(wsBase + '/api/klas/' + code + '/ws', { origin: ORIGIN });
  const c = { ws, queue: new Map(), sentAt: new Map(), seq: 0, msgs: 0 };
  c.ready = new Promise((ok, no) => { ws.on('open', () => { first.forEach((f) => ws.send(JSON.stringify(f))); ok(); }); ws.on('error', no); });
  ws.on('message', (d) => {
    const m = JSON.parse(String(d));
    if (m.t === 'ack') for (const s of Array.from(c.queue.keys())) if (covers(m, s)) { c.queue.delete(s); c.sentAt.delete(s); }
    onMsg(m);
  });
  c.send = (m) => { if (ws.readyState === 1) { ws.send(JSON.stringify(m)); c.msgs++; } };
  c.frame = (batch) => { const f = { t: 'events', seq: ++c.seq, batch }; c.queue.set(f.seq, f); c.sentAt.set(f.seq, Date.now()); c.send(f); return f.seq; };
  c.resend = () => { const t = Date.now(); for (const f of c.queue.values()) if (t - c.sentAt.get(f.seq) >= 185 * MIN / 60) { c.sentAt.set(f.seq, t); c.send(f); } };
  c.close = () => { try { ws.close(); } catch (e) { /* gone */ } };
  return c;
}

async function socketClass(base) {
  const wsBase = base.replace(/^http/, 'ws');
  await bench(base, true);
  const cpu0 = workerdCpu();
  const k = await newClass(base);
  const sentAt = new Map(); // team|n -> time
  const lat = [];
  const answers = {}; let teacherState = null;
  const T = sockClient(wsBase, k.code, [{ t: 'sleutel', key: k.key }, { t: 'hello', v: 1 }].concat(TEAMS > P.MAX_TEAMS ? [{ t: 'teams', max: TEAMS }] : []), (m) => {
    if (m.t === 'team') {
      const key = m.team.team + '|' + m.team.answers.n;
      if (sentAt.has(key)) { lat.push(Date.now() - sentAt.get(key)); sentAt.delete(key); }
      answers[m.team.team] = m.team.answers.n;
    }
    if (m.t === 'state') teacherState = m.state;
  });
  await T.ready;
  const t0 = Date.now();
  const at = (min) => sleep(Math.max(0, t0 + min * MIN - Date.now()));
  const teams = [];
  for (let i = 0; i < TEAMS; i++) {
    await at((i + 1) * (JOIN_MIN - 1) / TEAMS);
    const id = 'Bench' + String(i).padStart(5, '0');
    const c = sockClient(wsBase, k.code, [{ t: 'hello', team: id, v: 1 }], () => {});
    c.id = id; c.sent = 0;
    await c.ready;
    teams.push(c);
  }
  await at(JOIN_MIN);
  T.send({ t: 'state', state: 'running' }); T.send({ t: 'timer', action: 'start' });
  // Play: FRAMES frames per team spread over the play time, half before and half after a silent pause (hibernation check).
  const plan = [];
  teams.forEach((c, ti) => { for (let n = 0; n < FRAMES; n++) plan.push({ at: JOIN_MIN + (n + 0.3 + (ti % 7) / 10) * PLAY_MIN / FRAMES, c, n }); });
  plan.sort((a, b) => a.at - b.at);
  const half = Math.floor(plan.length / 2);
  let hib = null, paused = 0;
  for (let i = 0; i < plan.length; i++) {
    const s = plan[i];
    if (i === half) { // silence: nobody sends anything, then one frame must wake a fresh object with the same state
      const before = await bench(base);
      const p0 = Date.now();
      await sleep(IDLE_S * 1000);
      // The state the teacher had at the end of the silence (taken after it: with 30 teams the last updates of the frames sent
      // just before the silence could still be on their way when it began).
      const snap = Object.assign({}, answers);
      const c = s.c;
      sentAt.set(c.id + '|' + (c.sent + 1), Date.now());
      c.frame([evt(k.code, c.id, c.sent)]); c.sent++;
      for (let w = 0; w < 50 && answers[c.id] !== c.sent; w++) await sleep(20);
      const after = await bench(base);
      hib = { idleS: IDLE_S, wakesBefore: before.room.wakes || 0, wakesAfter: after.room.wakes || 0, hibernated: (after.room.wakes || 0) > (before.room.wakes || 0),
        stateKept: answers[c.id] === c.sent && Object.keys(snap).every((id) => id === c.id || answers[id] === snap[id]) };
      paused = Date.now() - p0;
      continue;
    }
    await sleep(Math.max(0, t0 + paused + s.at * MIN - Date.now()));
    sentAt.set(s.c.id + '|' + (s.c.sent + 1), Date.now());
    s.c.frame([evt(k.code, s.c.id, s.c.sent)]); s.c.sent++;
    if (i % TEAMS === 0) teams.forEach((c) => c.resend());
    if (i === Math.floor(plan.length / 4)) { T.send({ t: 'timer', action: 'pause' }); T.send({ t: 'timer', action: 'resume' }); }
  }
  await sleep(Math.max(0, t0 + paused + (JOIN_MIN + PLAY_MIN) * MIN - Date.now()));
  teams.forEach((c) => c.resend());
  T.send({ t: 'state', state: 'ended' });
  await sleep(500);
  const unacked = teams.reduce((n, c) => n + c.queue.size, 0);
  const sentFrames = teams.reduce((n, c) => n + c.sent, 0);
  const counted = Object.values(answers).reduce((a, b) => a + b, 0);
  // After the end: sockets stay open (the teacher discusses the lesson) until the alarm wipes the class.
  await sleep(Math.max(0, t0 + paused + (JOIN_MIN + PLAY_MIN + AFTER_MIN) * MIN + 1500 - Date.now()));
  const closed = teams.filter((c) => c.ws.readyState >= 2).length;
  const cpu1 = workerdCpu();
  const B = await bench(base);
  teams.forEach((c) => c.close()); T.close();
  return { B, hib, lat, cpu: cpu0 != null && cpu1 != null ? cpu1 - cpu0 : null, sentFrames, counted, unacked, closed, teacherState, wallS: (Date.now() - t0) / 1000 };
}

async function fallbackClass(base) {
  await bench(base, true);
  const k = await newClass(base);
  const url = (p) => base + '/api/klas/' + k.code + '/' + p;
  let requests = 0, errors = 0, ended = false;
  async function req(u, init, q) {
    requests++;
    try {
      const r = await fetch(u, init); const j = await r.json(); if (j.error) errors++;
      for (const m of j.msgs || []) {
        if (m.t === 'state' && m.state === 'ended') ended = true;
        if (q && m.t === 'ack') for (const s of Array.from(q.keys())) if (covers(m, s)) q.delete(s);
      }
      return j;
    } catch (e) { errors++; return {}; }
  }
  const t0 = Date.now();
  const at = (min) => Math.max(0, t0 + min * MIN - Date.now());
  const teacherH = { Origin: ORIGIN, 'X-Docentsleutel': k.key };
  const pupilH = { Origin: ORIGIN, 'Content-Type': 'text/plain' };
  if (TEAMS > P.MAX_TEAMS) await req(url('zend'), { method: 'POST', headers: teacherH, body: JSON.stringify({ frames: [{ t: 'teams', max: TEAMS }] }) });
  const loops = [];
  // the teacher: a snapshot every 3 s until the end; commands at once
  loops.push((async () => {
    let started = false, stopped = false;
    while (!ended) {
      const t = Date.now() - t0;
      if (!started && t >= JOIN_MIN * MIN) { started = true; await req(url('zend'), { method: 'POST', headers: teacherH, body: JSON.stringify({ frames: [{ t: 'state', state: 'running' }, { t: 'timer', action: 'start' }] }) }); continue; }
      if (!stopped && t >= (JOIN_MIN + PLAY_MIN) * MIN) { stopped = true; await req(url('zend'), { method: 'POST', headers: teacherH, body: JSON.stringify({ frames: [{ t: 'state', state: 'ended' }] }) }); continue; }
      await req(url('stand'), { headers: teacherH });
      await sleep(3 * MIN / 60);
    }
  })());
  for (let i = 0; i < TEAMS; i++) {
    const id = 'Http' + String(i).padStart(6, '0');
    loops.push((async () => {
      await sleep(at((i + 1) * (JOIN_MIN - 1) / TEAMS));
      await req(url('zend'), { method: 'POST', headers: pupilH, body: JSON.stringify({ team: id, frames: [{ t: 'hello', team: id, v: 1 }] }) });
      // like core/transport.js on the fallback: every request carries the frames not acked yet; a poll is a POST when there are any
      let seq = 0, last = Date.now();
      const q = new Map();
      const post = () => req(url('zend'), { method: 'POST', headers: pupilH, body: JSON.stringify({ team: id, frames: Array.from(q.values()).slice(0, 20) }) }, q);
      while (!ended) {
        const due = JOIN_MIN + (seq + 0.3 + (i % 7) / 10) * PLAY_MIN / FRAMES;
        if (seq < FRAMES && Date.now() >= t0 + due * MIN) {
          seq++;
          q.set(seq, { t: 'events', seq, batch: [evt(k.code, id, seq - 1)] });
          await post();
          last = Date.now();
        } else if (Date.now() - last >= 10 * MIN / 60) {
          if (q.size) await post(); else await req(url('stand') + '?team=' + id, { headers: { Origin: ORIGIN } }, q);
          last = Date.now();
        }
        await sleep(Math.min(10 * MIN / 60, 20));
      }
    })());
  }
  await Promise.all(loops);
  const B = await bench(base);
  return { B, requests, errors };
}

function costs(B, perInvocationS) {
  const R = B.room || {}, H = B.beheer || {}, TL = B.tellingen || {};
  const messages = R.messages || 0;
  const doRequests = (R.accepts || 0) + (R.rpc || 0) + (R.fallback || 0) + (R.alarms || 0) + (H.rpc || 0) + (TL.rpc || 0) + Math.ceil(messages / 20);
  const invocations = (R.accepts || 0) + (R.rpc || 0) + (R.fallback || 0) + (R.alarms || 0) + messages + (R.closes || 0) + (H.rpc || 0) + (TL.rpc || 0);
  const workerRequests = (B.worker.requests || 0);
  return { workerRequests, doRequests, invocations, wakes: R.wakes || 0, rowsWritten: (R.rowsWritten || 0) + (H.rowsWritten || 0) + (TL.rowsWritten || 0),
    countsRpc: TL.rpc || 0, countsRows: TL.rowsWritten || 0,
    gbs: invocations * perInvocationS * GB, gbsAt50ms: invocations * 0.05 * GB, messages };
}

async function main() {
  console.log('Capaciteitspoort (lokaal, workerd): ' + TEAMS + ' teams, 40 klasminuten, tijd x' + SCALE + (QUICK ? ', snel' : '') + (SCALED !== 1 ? ', grenzen van v3 5.2 en VE9 x' + SCALED.toFixed(2) + ' (gemaakt voor 15 teams)' : ''));
  const T0 = Date.now(); const step = (s) => { if (process.env.E18_BENCH_DEBUG) console.error('[' + ((Date.now() - T0) / 1000).toFixed(1) + ' s] ' + s); };
  const W = await startWorker();
  const base = (await W.url).origin;
  step('workerd gestart');
  let ws, fb;
  try {
    ws = await socketClass(base);
    step('WebSocket-klas klaar');
    fb = QUICK ? null : await fallbackClass(base);
    step('terugvalklas klaar');
  } finally { await W.dispose(); }
  // Requests to /__bench itself are not part of the class: the WebSocket class read it 4 times (before, 2 around the pause, after).
  ws.B.worker.requests -= 3;
  const p50 = pct(ws.lat, 0.5), p99 = pct(ws.lat, 0.99);
  const C = costs(ws.B, p50 / 1000);
  const cpuPer = ws.cpu != null && C.invocations ? (ws.cpu * 1000) / C.invocations : null;
  const F = fb ? costs(fb.B, p50 / 1000) : null;
  if (F) F.workerRequests -= 0;
  const perDay = (c) => Math.floor(Math.min(FREE.doRequests / c.doRequests, FREE.workerRequests / c.workerRequests, FREE.gbs / Math.max(c.gbs, 1e-9), FREE.rowsWritten / c.rowsWritten));
  const out = {
    scale: SCALE, teams: TEAMS, framesPerTeam: FRAMES,
    websocket: Object.assign({}, C, { gbs: +C.gbs.toFixed(3), gbsAt50ms: +C.gbsAt50ms.toFixed(2), latencyMsP50: p50, latencyMsP99: p99, cpuMsPerInvocation: cpuPer == null ? null : +cpuPer.toFixed(2),
      sentFrames: ws.sentFrames, countedAnswers: ws.counted, unackedAtEnd: ws.unacked, socketsClosedByWipe: ws.closed, classesPerDayFree: perDay(C), hibernation: ws.hib, counters: ws.B }),
    fallback: F ? Object.assign({}, F, { gbs: +F.gbs.toFixed(3), clientRequests: fb.requests, errors: fb.errors, counters: fb.B }) : null,
    model: MODEL_N, gate: GATE_N, budgetScale: SCALED
  };
  const fails = [];
  const chk = (ok, why) => { if (!ok) fails.push(why); };
  chk(C.doRequests <= MODEL_N.doRequests, 'Durable Object-verzoeken ' + C.doRequests + ' > ' + MODEL_N.doRequests + ' (v3 5.2)');
  chk(C.workerRequests <= MODEL_N.workerRequests, 'Worker-verzoeken ' + C.workerRequests + ' > ' + MODEL_N.workerRequests + ' (v3 5.2)');
  chk(C.gbs <= MODEL_N.gbs, 'duur ' + C.gbs.toFixed(2) + ' GB-s > ' + MODEL_N.gbs + ' (v3 5.2)');
  chk(C.rowsWritten <= MODEL_N.rowsWritten, 'geschreven rijen ' + C.rowsWritten + ' > ' + MODEL_N.rowsWritten + ' (v3 5.2)');
  chk(C.doRequests <= GATE_N.doRequests && C.rowsWritten <= GATE_N.rowsWritten, 'boven de capaciteitspoort VE9');
  chk(C.gbsAt50ms <= GATE_N.gbs, 'duur bij 50 ms per aanroep ' + C.gbsAt50ms.toFixed(1) + ' GB-s > ' + GATE_N.gbs + ' (VE9)');
  chk(cpuPer == null || cpuPer < GATE_N.cpuMs, 'CPU ' + (cpuPer || 0).toFixed(1) + ' ms per aanroep (VE9: onder 10)');
  chk(ws.hib && ws.hib.hibernated, 'het klasobject sliep niet na ' + IDLE_S + ' s stilte');
  chk(ws.hib && ws.hib.stateKept, 'stand na het wakker worden anders dan ervoor');
  chk(ws.counted === ws.sentFrames, 'getelde antwoorden ' + ws.counted + ' != verstuurde frames ' + ws.sentFrames);
  chk(ws.unacked === 0, ws.unacked + ' frames zonder ack na het einde');
  chk(ws.closed === TEAMS, 'het wisalarm sloot ' + ws.closed + ' van ' + TEAMS + ' verbindingen');
  chk(C.countsRpc === 1 && C.countsRows > 0, 'tellingen: ' + C.countsRpc + ' bijdragen (verwacht 1, DM5)');
  if (F) {
    chk(F.workerRequests <= GATE_N.fallbackRequests, 'terugvalklas ' + F.workerRequests + ' Worker-verzoeken > ' + GATE_N.fallbackRequests + ' (VE9)');
    chk(F.doRequests <= GATE_N.fallbackRequests, 'terugvalklas ' + F.doRequests + ' Durable Object-verzoeken > ' + GATE_N.fallbackRequests + ' (VE9)');
    chk(fb.errors === 0, 'terugvalklas: ' + fb.errors + ' fouten');
  }
  const line = (k, v, m, g) => console.log('  ' + k.padEnd(34) + String(v).padStart(10) + (m != null ? '   v3 5.2: ' + m : '') + (g != null ? '   VE9: ' + g : ''));
  console.log('\nWebSocket-klas (' + TEAMS + ' teams x ' + FRAMES + ' frames):');
  line('Worker-verzoeken', C.workerRequests, MODEL_N.workerRequests);
  line('Durable Object-verzoeken', C.doRequests, MODEL_N.doRequests, GATE_N.doRequests);
  line('  waarvan berichten (/20)', C.messages + ' / 20');
  line('aanroepen (wakker)', C.invocations);
  line('constructor-aanroepen (wakker worden)', C.wakes);
  line('duur (GB-s, gemeten ' + p50 + ' ms per aanroep)', C.gbs.toFixed(2), MODEL_N.gbs);
  line('duur (GB-s bij 50 ms per aanroep)', C.gbsAt50ms.toFixed(2), null, GATE_N.gbs);
  line('geschreven rijen', C.rowsWritten, MODEL_N.rowsWritten, GATE_N.rowsWritten);
  line('  waarvan tellingen (DM5)', C.countsRows + ' (' + C.countsRpc + ' bijdrage)');
  line('CPU per aanroep (ms, workerd totaal)', cpuPer == null ? 'onbekend' : cpuPer.toFixed(2), null, '< ' + GATE_N.cpuMs);
  line('frame tot docent (ms, p50 / p99)', p50 + ' / ' + p99);
  line('slaap na ' + IDLE_S + ' s stilte', ws.hib ? (ws.hib.hibernated ? 'ja' : 'NEE') + ', stand ' + (ws.hib.stateKept ? 'gelijk' : 'ANDERS') : '?');
  line('klassen per dag (gratis plan)', perDay(C));
  if (F) {
    console.log('\nTerugvalklas (alles via korte verzoeken):');
    line('Worker-verzoeken', F.workerRequests, null, GATE_N.fallbackRequests);
    line('Durable Object-verzoeken', F.doRequests, null, GATE_N.fallbackRequests);
    line('geschreven rijen', F.rowsWritten);
    line('klassen per dag (gratis plan)', perDay(F));
  }
  const json = arg('--json', '');
  if (json) fs.writeFileSync(json, JSON.stringify(out, null, 2) + '\n');
  if (fails.length) { console.error('\nCAPACITEITSPOORT MISLUKT:\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('\nCapaciteitspoort gehaald.');
  process.exit(0);
}

main().catch((e) => { console.error('Meting mislukt: ' + (e && e.stack || e)); process.exit(1); });
