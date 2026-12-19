#!/usr/bin/env node
/* Escape 18 live mode: the deploy bundle (PLAN v3 4.1, VE8, 4.8 rule 6). Builds the folder that the Worker serves as static
   assets on the own domain, next to the relay routes:
     <out>/live/            live/ of this branch (without live/sim/, a Node tool), with two generated files:
                            live/core/config.js  relay = this page's own origin (wss://<host>), so the domain is never in code
                            live/catalog.json    only the lessons in this bundle
     <out>/<slug>/          an unchanged copy of each lesson in the bundle, read from git (--ref, default origin/main) blob by
                            blob, so it is byte-identical to main whatever the working tree holds
     <out>/config.js        the root config.js from the same ref: the lessons load it and it recognises the shell only on the
                            same origin, which is why lessons and shell share one domain
     <out>/_headers         response headers for Workers static assets (nosniff, no referrer, no camera or sensors; per
                            lesson folder connect-src 'self', so a lesson never reaches Google, PLAN v3 DM3; for a pilot
                            trial lesson the same Apps Script origins as its own CSP, see headersFor)
   and <out>/../bundel.json (not served): ref, commit, lessons, file count and bytes.
   Lessons: by default those with the wedstrijd flag in live/catalog.json (PLAN v3 4.1); --lessen alle takes every lesson of the
   live catalog. Route 18, its reserve address and Verzekerd only with wedstrijd: 'proef' (pilot trial, decision Olivier,
   19 December 2026), never with true; a pilot lesson whose folder is not on the ref yet (route-18-v11/ before PR #146) is left
   out of the bundle and its catalog. Every lesson in the bundle must match its catalog entry (relay/lescheck.mjs).
   The output folder is git-ignored (relay/.gitignore: dist/). Check it with: python3 tools/pilotpoort.py --bundle <out>.
   Usage: node bundle.mjs [--out dist/site] [--ref origin/main] [--lessen wedstrijd|alle] [--quiet] */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CLOSED_LESSONS } from './src/shared.js';
import { compare as lessonCompare } from './lescheck.mjs';
import { createRequire } from 'node:module';

const RG = createRequire(import.meta.url)('../live/core/regie.js');

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..');
export const DEFAULT_OUT = path.join(HERE, 'dist', 'site');
// The relay of a bundled page is its own origin: one domain for pages, lessons and relay (VE8).
export const SAME_ORIGIN_RELAY = "relay: (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host";
export const HEADERS = [
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: no-referrer',
  '  X-Frame-Options: SAMEORIGIN',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=(), accelerometer=(), gyroscope=(), magnetometer=(), payment=(), usb=()',
  ''
].join('\n');
// PLAN v3 DM3: a lesson in the bundle never reaches Google. The lesson copy stays byte-identical to main (its own CSP names the
// Apps Script origin for the normal site), so the bundle adds a second policy per lesson folder: the browser enforces both,
// and connect-src 'self' leaves only this domain. The shell never sends r=1, so the lesson bridge sends nothing anyway.
// Pilot trial (19 December 2026): in a proef class whose teacher chose to share the pilot research data, the shell opens the
// lesson with r=1 and the lesson sends its own research batches exactly as on the pilot site. For those lesson folders the
// second policy names the same two Apps Script origins as the lesson's own CSP (nothing more), so it adds no new destination.
export const RESEARCH_CONNECT = 'https://script.google.com https://script.googleusercontent.com';
export function headersFor(slugs, proefSlugs) {
  proefSlugs = proefSlugs || [];
  return HEADERS + slugs.map((s) => ['/' + s + '/*', '  Content-Security-Policy: connect-src ' + (proefSlugs.indexOf(s) >= 0 ? RESEARCH_CONNECT : "'self'") + "; form-action 'none'", ''].join('\n')).join('');
}
const SKIP_LIVE = ['sim']; // live/sim/ is the bot simulation for Node, never served
const SKIP_LIVE_FILES = ['docs/architecture.html']; // internal notes (what Olivier must do, paths of platform/), never served

function git(args, opts) {
  return execFileSync('git', ['-C', REPO].concat(args), Object.assign({ maxBuffer: 256 * 1024 * 1024 }, opts || {}));
}

// Lessons for the bundle from the live catalog. which: 'wedstrijd' (default) or 'alle'. A pilot lesson (CLOSED_LESSONS) only
// with wedstrijd: 'proef'; any other lesson with 'proef' is treated like a lesson without the flag.
export function pickLessons(catalog, which) {
  const list = catalog && Array.isArray(catalog.lessons) ? catalog.lessons : [];
  return list.filter((l) => l && typeof l.slug === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(l.slug))
    .filter((l) => CLOSED_LESSONS.indexOf(l.slug) < 0 ? (which === 'alle' || l.wedstrijd === true) : l.wedstrijd === 'proef');
}
export function isProef(l) { return !!l && CLOSED_LESSONS.indexOf(l.slug) >= 0 && l.wedstrijd === 'proef'; }

// Blobs under the given top-level paths at ref: [{path, sha, mode}]. Symlinks and submodules are refused.
function treeFiles(ref, tops) {
  const out = [];
  const raw = git(['ls-tree', '-r', '-z', '--full-tree', ref, '--'].concat(tops)).toString('utf8');
  raw.split('\0').filter(Boolean).forEach((row) => {
    const tab = row.indexOf('\t'), meta = row.slice(0, tab).split(' '), p = row.slice(tab + 1);
    if (meta[1] !== 'blob' || meta[0] === '120000') throw new Error('geen gewoon bestand in de les: ' + p);
    out.push({ path: p, sha: meta[2], mode: meta[0] });
  });
  return out;
}

// Contents of many blobs at once (git cat-file --batch), byte for byte.
function readBlobs(shas) {
  if (!shas.length) return new Map();
  const r = spawnSync('git', ['-C', REPO, 'cat-file', '--batch'], { input: shas.join('\n') + '\n', maxBuffer: 1024 * 1024 * 1024 });
  if (r.status !== 0) throw new Error('git cat-file: ' + String(r.stderr || '').trim());
  const buf = r.stdout, out = new Map();
  let at = 0;
  for (const sha of shas) {
    const nl = buf.indexOf(10, at);
    const head = buf.slice(at, nl).toString('utf8').split(' ');
    if (head[0] !== sha || head[1] !== 'blob') throw new Error('git cat-file gaf iets anders voor ' + sha + ': ' + head.join(' '));
    const size = Number(head[2]);
    out.set(sha, buf.subarray(nl + 1, nl + 1 + size));
    at = nl + 1 + size + 1; // the content is followed by a newline
  }
  return out;
}

function copyDir(from, to, skip, skipFiles, rel) {
  rel = rel || '';
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (skip && skip.indexOf(e.name) >= 0) continue;
    if (e.name.startsWith('.')) continue;
    if (skipFiles && skipFiles.indexOf(rel + e.name) >= 0) continue;
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copyDir(a, b, null, skipFiles, rel + e.name + '/');
    else if (e.isFile()) fs.copyFileSync(a, b);
    else throw new Error('geen gewoon bestand in live/: ' + path.relative(REPO, a));
  }
}

// The live config of a bundle: the relay is the page's own origin. Fails when the source line is not there exactly once.
export function bundleConfig(src) {
  const re = /relay:\s*'[^']*'/g, hits = src.match(re) || [];
  if (hits.length !== 1) throw new Error('live/core/config.js: verwacht precies één "relay: \'...\'", gevonden ' + hits.length);
  return src.replace(re, SAME_ORIGIN_RELAY);
}

function walkFiles(dir, base) {
  let n = 0, bytes = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const s = walkFiles(p, base); n += s.n; bytes += s.bytes; } else { n++; bytes += fs.statSync(p).size; }
  }
  return { n, bytes };
}

// Build the bundle. opts: {out, ref, lessons ('wedstrijd'|'alle'), catalog (object, tests)}. -> summary for bundel.json.
export function buildBundle(opts) {
  opts = opts || {};
  const out = path.resolve(opts.out || DEFAULT_OUT);
  const ref = opts.ref || 'origin/main';
  // The folder is emptied first: inside the repo only under relay/dist/ (git-ignored), never the repo or a folder above it.
  const inRepo = out === REPO || out.startsWith(REPO + path.sep), dist = path.join(HERE, 'dist');
  if (REPO.startsWith(out + path.sep) || (inRepo && !out.startsWith(dist + path.sep)) || !path.basename(out)) throw new Error('uitvoermap niet bruikbaar: ' + out);
  const commit = git(['rev-parse', '--verify', ref + '^{commit}']).toString().trim();
  const catalog = opts.catalog || JSON.parse(fs.readFileSync(path.join(REPO, 'live', 'catalog.json'), 'utf8'));
  let picked = pickLessons(catalog, opts.lessons === 'alle' ? 'alle' : 'wedstrijd');
  // A pilot lesson whose folder is not on the ref yet (the reserve address before PR #146) stays out, with a note.
  const onRef = new Set(git(['ls-tree', '--name-only', ref]).toString('utf8').split('\n').filter(Boolean));
  const skipped = picked.filter((l) => isProef(l) && !onRef.has(l.slug)).map((l) => l.slug);
  picked = picked.filter((l) => skipped.indexOf(l.slug) < 0);
  if (!picked.length) throw new Error('geen les voor de bundel (geen les met de wedstrijdvlag in live/catalog.json)');
  const slugs = picked.map((l) => l.slug), proefSlugs = picked.filter(isProef).map((l) => l.slug);
  for (const l of picked) if (CLOSED_LESSONS.indexOf(l.slug) >= 0 && !isProef(l)) throw new Error('les mag nooit in de bundel: ' + l.slug);

  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  // live/ of this branch, then the two generated files
  copyDir(path.join(REPO, 'live'), path.join(out, 'live'), SKIP_LIVE, SKIP_LIVE_FILES);
  const cfgFile = path.join(out, 'live', 'core', 'config.js');
  fs.writeFileSync(cfgFile, bundleConfig(fs.readFileSync(cfgFile, 'utf8')));
  const cat = Object.assign({}, catalog, { lessons: (catalog.lessons || []).filter((l) => slugs.indexOf(l.slug) >= 0) });
  fs.writeFileSync(path.join(out, 'live', 'catalog.json'), JSON.stringify(cat, null, 1) + '\n');
  // the lessons and the root config.js, byte for byte from git
  const files = treeFiles(ref, slugs.concat(['config.js']));
  for (const s of slugs) if (!files.some((f) => f.path.startsWith(s + '/'))) throw new Error('les ' + s + ' staat niet op ' + ref);
  if (!files.some((f) => f.path === 'config.js')) throw new Error('config.js staat niet op ' + ref);
  const blobs = readBlobs([...new Set(files.map((f) => f.sha))]);
  // The catalog must match each lesson (rooms and questions): the relay counts only those of the catalog.
  for (const l of picked) {
    const f = files.find((x) => x.path === l.slug + '/index.html');
    const data = f ? RG.lessonData(blobs.get(f.sha).toString('utf8')) : null;
    const p = data ? lessonCompare(l, data) : [];
    if (p.length) throw new Error('live/catalog.json klopt niet met ' + l.slug + ' op ' + ref + ' (' + p.join('; ') + '). Draai: node relay/lescheck.mjs --schrijf --ref ' + ref);
  }
  for (const f of files) {
    const dest = path.join(out, ...f.path.split('/'));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, blobs.get(f.sha));
  }
  fs.writeFileSync(path.join(out, '_headers'), headersFor(slugs, proefSlugs));
  const size = walkFiles(out);
  const summary = { ref, commit, lessons: slugs, proef: proefSlugs, notOnRef: skipped, lessonFiles: files.length - 1, files: size.n, bytes: size.bytes, out: path.relative(REPO, out) };
  fs.writeFileSync(path.join(path.dirname(out), 'bundel.json'), JSON.stringify(summary, null, 2) + '\n');
  return summary;
}

// wrangler needs the assets folder of wrangler.toml to exist. Tests and the capacity measurement only need the relay routes, so
// they make an empty folder when there is no bundle (they never build one: node:test runs files in parallel).
export function ensureAssetsDir() { fs.mkdirSync(DEFAULT_OUT, { recursive: true }); return DEFAULT_OUT; }

function arg(name, def) { const i = process.argv.indexOf(name); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def; }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const s = buildBundle({ out: arg('--out', DEFAULT_OUT), ref: arg('--ref', 'origin/main'), lessons: arg('--lessen', 'wedstrijd') });
    if (process.argv.indexOf('--quiet') < 0) {
      console.log('Bundel in ' + s.out + ': ' + s.files + ' bestanden, ' + (s.bytes / 1024 / 1024).toFixed(2) + ' MB');
      console.log('Lessen (' + s.lessons.length + ', van ' + s.ref + ' ' + s.commit.slice(0, 7) + '): ' + s.lessons.join(', '));
      if (s.proef.length) console.log('Pilotproef (alleen met sleutel): ' + s.proef.join(', '));
      if (s.notOnRef.length) console.log('Niet op ' + s.ref + ', dus niet in de bundel: ' + s.notOnRef.join(', '));
      console.log('Controle (vanuit de hoofdmap van de repo): python3 tools/pilotpoort.py --bundle ' + s.out);
    }
  } catch (e) {
    console.error('Bundel mislukt: ' + (e && e.message ? e.message : e));
    process.exit(1);
  }
}
