// Wedstrijdmodus e2e helpers: the platform relay (platform/relay/dev-server.mjs, in this process on a free port) and headless bot
// teams (WebSocket clients) that play a lesson with the event timeline of platform/demo/bots.js. Bots are fake data.
import { createRequire } from 'node:module';
import path from 'node:path';
import { REPO } from './servers.mjs';

const relayRequire = createRequire(path.join(REPO, 'platform', 'relay', 'package.json'));
const { WebSocket } = relayRequire('ws');
relayRequire(path.join(REPO, 'platform', 'demo', 'bots.js')); // sets globalThis.E18DemoBots
const P = relayRequire(path.join(REPO, 'platform', 'core', 'protocol.js'));
export const Bots = globalThis.E18DemoBots;
export { P };

export async function startRelay() {
  const { startDevServer } = await import(path.join(REPO, 'platform', 'relay', 'dev-server.mjs'));
  return startDevServer({ port: 0, host: '127.0.0.1', sweepMs: 3600000 });
}

const B62 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export function teamId(i) { let s = 'Bot'; const n = String(i).padStart(3, '0'); s += n; while (s.length < 10) s += B62[(i * 7 + s.length) % 62]; return s; }

// One bot team. Resolves after the welcome. bot.events(list) sends engine events (one frame, next seq).
export function bot(wsUrl, code, team, origin) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl + '/ws?code=' + code + '&role=pupil&team=' + team, { origin });
    const b = { team, ws, seq: 0, msgs: [], welcome: null, closed: false };
    b.send = (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
    b.events = (list) => b.send({ t: 'events', seq: ++b.seq, batch: list });
    b.close = () => { b.closed = true; try { ws.close(); } catch (e) { /* gone */ } };
    ws.on('open', () => b.send({ t: 'hello', team, v: 1 }));
    ws.on('message', (d) => {
      const m = JSON.parse(String(d));
      b.msgs.push(m);
      if (m.t === 'welcome' && !b.welcome) { b.welcome = m; resolve(b); }
      if (m.t === 'error' && !b.welcome) reject(new Error('bot refused: ' + m.code));
    });
    ws.on('error', (e) => { if (!b.welcome) reject(e); });
  });
}

// An engine event for lesson L (catalog entry) in class code, from team.
export function ev(L, code, team, type, data) {
  return { type, product: 'escape18-' + L.slug, version: 'bot', class: code, session: team, data };
}

// Plays the plan of platform/demo/bots.js for each bot, compressed into about `seconds` seconds. Returns {stop(), done}.
export function play(bots, L, code, seconds) {
  let stopped = false;
  const timers = [];
  const runs = bots.map((b, i) => new Promise((resolve) => {
    const plan = Bots.buildPlan(L, code, b.team, { pace: 0.6 + (i % 5) * 0.2, stuck: i === 2 }).events;
    const last = plan.length ? plan[plan.length - 1].at : 1;
    plan.forEach((step, k) => {
      timers.push(setTimeout(() => { if (!stopped) b.events([step.ev]); if (k === plan.length - 1) resolve(); }, Math.round(step.at / last * seconds * 1000)));
    });
    if (!plan.length) resolve();
  }));
  return { stop() { stopped = true; timers.forEach(clearTimeout); }, done: Promise.all(runs) };
}
