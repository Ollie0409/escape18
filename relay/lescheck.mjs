#!/usr/bin/env node
/* Escape 18 live mode: does live/catalog.json still match the lessons? (pilot trial, 19 December 2026)
   The relay counts only rooms and questions of the catalog (F6b fuzz finding), so a catalog entry whose rooms differ from the
   lesson file would give a race that never moves. This matters for Route 18: version 1.2 (PR #146) gives the rooms new ids,
   and the reserve address route-18-v11/ keeps version 1.1. The lesson files are never changed here: this only reads them from
   git (--ref, default origin/main), with the same parser as the teacher page (live/core/regie.js lessonData).
   check(): per lesson in the catalog that has a folder on the ref, the room ids and the question ids per room must be equal,
   in the same order. relay/bundle.mjs runs it for every lesson in a bundle, so a deploy with a stale catalog fails.
   --schrijf: write the room ids, titles and question ids of the lesson files into live/catalog.json (only for the lessons that
   differ; nothing else in the catalog changes). Run it after a new lesson version is on main, then commit the catalog.
   Usage: node relay/lescheck.mjs [--ref origin/main] [--les route-18] [--schrijf] */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..');
const RG = createRequire(import.meta.url)('../live/core/regie.js');
const CATALOG_FILE = path.join(REPO, 'live', 'catalog.json');

// Rooms of lesson data: [{id, title, questions: [ids]}].
export function roomsOf(data) {
  return (data && Array.isArray(data.rooms) ? data.rooms : []).map((r) => ({
    id: r && r.id, title: r && typeof r.title === 'string' ? r.title : '',
    questions: (r && Array.isArray(r.questions) ? r.questions : []).map((q) => q && q.id).filter((x) => typeof x === 'string')
  }));
}
// Problems between a catalog entry and lesson data (empty list = they match).
export function compare(entry, data) {
  const want = roomsOf(data), have = (entry && Array.isArray(entry.rooms) ? entry.rooms : []);
  const out = [];
  if (!data) return ['geen lesdata (window.E18_LESSON) gevonden'];
  if (want.map((r) => r.id).join('|') !== have.map((r) => r.id).join('|')) {
    out.push('kamers: catalogus ' + have.map((r) => r.id).join(', ') + '; les ' + want.map((r) => r.id).join(', '));
    return out;
  }
  want.forEach((r, i) => {
    const hq = Array.isArray(have[i].questions) ? have[i].questions : [];
    if (r.questions.join('|') !== hq.join('|')) out.push('vragen in ' + r.id + ': catalogus ' + hq.join(', ') + '; les ' + r.questions.join(', '));
  });
  return out;
}
export function lessonHtml(ref, slug) {
  try { return execFileSync('git', ['-C', REPO, 'show', ref + ':' + slug + '/index.html'], { maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8'); }
  catch (e) { return null; }
}
// -> {checked: [slugs], missing: [slugs without a folder on the ref], other: [slugs of an older engine without lesson data,
// which this check cannot read], problems: {slug: [..]}}
export function check(opts) {
  opts = opts || {};
  const ref = opts.ref || 'origin/main';
  const cat = opts.catalog || JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
  const res = { ref, checked: [], missing: [], other: [], problems: {} };
  for (const l of cat.lessons || []) {
    if (!l || typeof l.slug !== 'string' || (opts.slugs && opts.slugs.indexOf(l.slug) < 0)) continue;
    const html = (opts.read || lessonHtml)(ref, l.slug);
    if (html == null) { res.missing.push(l.slug); continue; }
    const data = RG.lessonData(html);
    if (!data) { res.other.push(l.slug); continue; }
    res.checked.push(l.slug);
    const p = compare(l, data);
    if (p.length) res.problems[l.slug] = p;
  }
  return res;
}
// Write the rooms of the lesson files into the catalog text (same layout: one space indent, no newline at the end).
export function rewrite(catText, ref, slugs, read) {
  const cat = JSON.parse(catText), changed = [];
  for (const l of cat.lessons || []) {
    if (!l || (slugs && slugs.indexOf(l.slug) < 0)) continue;
    const html = (read || lessonHtml)(ref, l.slug);
    const data = html == null ? null : RG.lessonData(html);
    if (!data || !compare(l, data).length) continue;
    l.rooms = roomsOf(data);
    changed.push(l.slug);
  }
  return { text: JSON.stringify(cat, null, 1), changed };
}

function arg(name, def) { const i = process.argv.indexOf(name); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def; }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ref = arg('--ref', 'origin/main'), les = arg('--les', null), slugs = les ? les.split(',') : null;
  if (process.argv.indexOf('--schrijf') >= 0) {
    const r = rewrite(fs.readFileSync(CATALOG_FILE, 'utf8'), ref, slugs);
    if (r.changed.length) fs.writeFileSync(CATALOG_FILE, r.text);
    console.log(r.changed.length ? 'live/catalog.json bijgewerkt uit ' + ref + ': ' + r.changed.join(', ') : 'Niets te doen: de catalogus klopt met ' + ref + '.');
  } else {
    const r = check({ ref, slugs });
    const bad = Object.keys(r.problems);
    for (const s of bad) for (const p of r.problems[s]) console.error(s + ': ' + p);
    console.log(r.checked.length + ' lessen gecontroleerd tegen ' + ref + (r.missing.length ? '; niet op ' + ref + ': ' + r.missing.join(', ') : '') +
      (r.other.length ? '; ouder sjabloon zonder lesdata: ' + r.other.join(', ') : '') + '; ' + (bad.length ? bad.length + ' wijken af (node relay/lescheck.mjs --schrijf)' : 'alles klopt') + '.');
    process.exit(bad.length ? 1 : 0);
  }
}
