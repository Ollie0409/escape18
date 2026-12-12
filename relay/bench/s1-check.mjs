#!/usr/bin/env node
/* PLAN v3 4.3 S1 (and 8.2): no setTimeout, setInterval or other waiting promise in the relay code (relay/src/). A timer or a
   pending promise keeps a Durable Object awake, and then it is billed for duration the whole lesson. Time comes from the alarm.
   Exit code 1 with the places when one is found. Usage: node bench/s1-check.mjs [dir] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src'));
// What keeps an object awake: timers, waiting for time, never-settling promises, work after the response.
export const FORBIDDEN = [
  /\bsetTimeout\s*\(/, /\bsetInterval\s*\(/, /\bsetImmediate\s*\(/, /\bscheduler\s*\.\s*wait\s*\(/,
  /\bnew\s+Promise\s*\(/, /\bwaitUntil\s*\(/, /\bblockConcurrencyWhile\s*\(/, /\bqueueMicrotask\s*\(/
];

export function check(dir) {
  const hits = [];
  for (const f of fs.readdirSync(dir).filter((x) => /\.(m?js)$/.test(x)).sort()) {
    const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
    let inBlock = false;
    lines.forEach((raw, i) => {
      let line = raw;
      // Comments may name the forbidden calls (this explains S1 in the code); only code counts.
      if (inBlock) { const end = line.indexOf('*/'); if (end < 0) return; line = line.slice(end + 2); inBlock = false; }
      line = line.replace(/\/\*.*?\*\//g, '');
      const open = line.indexOf('/*');
      if (open >= 0) { line = line.slice(0, open); inBlock = true; }
      line = line.replace(/\/\/.*$/, '').replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g, "''");
      for (const re of FORBIDDEN) if (re.test(line)) hits.push(f + ':' + (i + 1) + ': ' + raw.trim().slice(0, 120));
    });
  }
  return hits;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const hits = check(DIR);
  if (hits.length) { console.error('S1: timers or waiting promises in ' + DIR + ':\n' + hits.join('\n')); process.exit(1); }
  console.log('S1 ok: no timers or waiting promises in ' + path.relative(process.cwd(), DIR) + ' (' + fs.readdirSync(DIR).filter((x) => /\.m?js$/.test(x)).length + ' files)');
}
