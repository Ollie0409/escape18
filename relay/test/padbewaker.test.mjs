/* tools/padbewaker.py on a throwaway git repo: a base commit as refs/remotes/origin/main, then one change at a time.
   Skipped when python3 or git is missing. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TOOL = fileURLToPath(new URL('../../tools/padbewaker.py', import.meta.url));
const has = (cmd) => spawnSync(cmd, ['--version']).status === 0;
const skip = has('python3') && has('git') ? false : 'python3 or git missing';

function sh(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: Object.assign({}, process.env, { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' }) });
  if (r.status !== 0) throw new Error(args.join(' ') + ': ' + r.stderr);
  return r.stdout;
}
function write(dir, rel, text) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), text); }
function guard(dir) { return spawnSync('python3', [TOOL, '--repo', dir], { encoding: 'utf8' }); }

// A repo whose base has a lessons.json lesson (route-18), a catalog-only lesson (verzekerd), an unlisted engine lesson
// (samenwonen, recognised by its index.html), the fixed paths, a platform file (protected since F0) and a live file that may change.
function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'padbewaker-'));
  sh(dir, 'init', '-q', '-b', 'claude/x');
  write(dir, 'lessons.json', JSON.stringify({ lessons: [{ slug: 'route-18' }] }));
  write(dir, 'platform/catalog.json', JSON.stringify({ lessons: [{ slug: 'verzekerd' }] }));
  write(dir, 'route-18/index.html', '<p>les</p>');
  write(dir, 'verzekerd/index.html', '<p>les</p>');
  write(dir, 'samenwonen/index.html', "<script>plog('pupil_feedback')</script>");
  write(dir, 'docenten/index.html', '<p>geen les</p>');
  write(dir, 'les/route-18.html', 'x');
  write(dir, 'config.js', 'x');
  write(dir, 'backend/Code.gs', 'x');
  write(dir, 'tools/lesfabriek/src/a.txt', 'x');
  write(dir, 'platform/core/config.js', 'x');
  write(dir, 'live/core/config.js', 'x');
  sh(dir, 'add', '-A');
  sh(dir, 'commit', '-q', '-m', 'base');
  sh(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  return dir;
}

test('padbewaker: allowed changes pass, committed or not', { skip }, () => {
  const dir = repo();
  try {
    assert.equal(guard(dir).status, 0);
    write(dir, 'live/core/config.js', 'y');
    write(dir, 'docenten/index.html', '<p>ander</p>');
    write(dir, 'live/core/score.js', 'new');
    write(dir, 'relay/src/worker.js', 'new');
    write(dir, 'docs/wedstrijdmodus/LOG.md', 'new');
    sh(dir, 'add', 'live/core/config.js');
    sh(dir, 'commit', '-q', '-m', 'ok');
    const r = guard(dir);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /in orde/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('padbewaker: each forbidden path fails, in a commit, unstaged, untracked or as a rename', { skip }, () => {
  const cases = [
    ['commit', 'route-18/index.html'],
    ['commit', 'verzekerd/nieuw.css'],
    ['unstaged', 'samenwonen/index.html'],
    ['untracked', 'les/nieuw.html'],
    ['unstaged', 'config.js'],
    ['commit', 'backend/Code.gs'],
    ['untracked', 'tools/lesfabriek/src/b.txt'],
    ['commit', 'platform/core/config.js'],
    ['unstaged', 'platform/core/config.js'],
    ['untracked', 'platform/sw.js'],
    ['commit', 'platform/relay/worker.js']
  ];
  for (const [how, rel] of cases) {
    const dir = repo();
    try {
      write(dir, rel, 'changed ' + rel);
      if (how === 'commit') { sh(dir, 'add', '-A'); sh(dir, 'commit', '-q', '-m', 'c'); }
      const r = guard(dir);
      assert.equal(r.status, 1, how + ' ' + rel + ': ' + r.stdout);
      assert.ok(r.stderr.includes(rel), r.stderr);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }
  const dir = repo();
  try { // a rename out of a lesson folder is a change to that folder
    sh(dir, 'mv', 'route-18/index.html', 'platform/weg.html');
    sh(dir, 'commit', '-q', '-m', 'mv');
    const r = guard(dir);
    assert.equal(r.status, 1);
    assert.ok(r.stderr.includes('route-18/index.html'));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('padbewaker: an unknown base is a git error (exit 2)', { skip }, () => {
  const dir = repo();
  try {
    const r = spawnSync('python3', [TOOL, '--repo', dir, '--base', 'origin/bestaat-niet'], { encoding: 'utf8' });
    assert.equal(r.status, 2);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('padbewaker: platform/ is protected (PLAN v3 4.8 rule 2): moving a file out of it or deleting one fails too', { skip }, () => {
  for (const how of ['mv', 'rm']) {
    const dir = repo();
    try {
      if (how === 'mv') sh(dir, 'mv', 'platform/core/config.js', 'live/core/config2.js');
      else sh(dir, 'rm', '-q', 'platform/core/config.js');
      sh(dir, 'commit', '-q', '-m', how);
      const r = guard(dir);
      assert.equal(r.status, 1, how);
      assert.ok(r.stderr.includes('platform/core/config.js'), r.stderr);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }
});

test('padbewaker: a lesson named only in live/catalog.json is protected as well', { skip }, () => {
  const dir = repo();
  try {
    write(dir, 'live/catalog.json', JSON.stringify({ lessons: [{ slug: 'maandbudget' }] }));
    write(dir, 'maandbudget/index.html', '<p>les</p>');
    sh(dir, 'add', '-A'); sh(dir, 'commit', '-q', '-m', 'les'); sh(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    assert.equal(guard(dir).status, 0);
    write(dir, 'maandbudget/index.html', '<p>anders</p>');
    const r = guard(dir);
    assert.equal(r.status, 1);
    assert.ok(r.stderr.includes('maandbudget/index.html'), r.stderr);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
