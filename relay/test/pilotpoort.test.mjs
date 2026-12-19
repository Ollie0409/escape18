/* tools/pilotpoort.py on throwaway git repos (PLAN v3 8.8): a base commit as refs/remotes/origin/main, then one forbidden
   change at a time. Every case passes --target, --head-ref and --today and runs without GITHUB_* variables, so the result does
   not depend on the CI event that runs the suite. Skipped when python3 or git is missing. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TOOL = fileURLToPath(new URL('../../tools/pilotpoort.py', import.meta.url));
const has = (cmd) => spawnSync(cmd, ['--version']).status === 0;
const skip = has('python3') && has('git') ? false : 'python3 or git missing';
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GITHUB_')));
const GIT_ENV = Object.assign({}, ENV, { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' });

function sh(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV });
  if (r.status !== 0) throw new Error(args.join(' ') + ': ' + r.stderr);
  return r.stdout;
}
function write(dir, rel, text) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), text); }
function commit(dir, msg) { sh(dir, 'add', '-A'); sh(dir, 'commit', '-q', '-m', msg || 'c'); }

const BEFORE = '2026-12-12', OPEN = '2027-02-26', LAST_DAY = '2027-02-25';
// Gate on the build branch by default; opts: target, head, today, bundle, extra args
function gate(dir, opts = {}) {
  const args = [TOOL, '--repo', dir, '--target', opts.target || 'claude/wedstrijdmodus', '--head-ref', opts.head || 'claude/wedstrijdmodus', '--today', opts.today || BEFORE];
  if (opts.bundle) args.push('--bundle', opts.bundle);
  return spawnSync('python3', args, { encoding: 'utf8', env: ENV });
}
const CATALOG = (flags) => JSON.stringify({ lessons: [{ slug: 'route-18', wedstrijd: flags.r18 }, { slug: 'verzekerd', wedstrijd: flags.ver }, { slug: 'maandbudget', wedstrijd: true }] });

// Main as the pilot sees it: lessons, root config.js, platform/ with its own service worker, backend/. No live code.
function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pilotpoort-'));
  sh(dir, 'init', '-q', '-b', 'main');
  write(dir, 'lessons.json', JSON.stringify({ lessons: [{ slug: 'route-18' }, { slug: 'maandbudget' }] }));
  write(dir, 'route-18/index.html', '<p>les</p>');
  write(dir, 'verzekerd/index.html', "<script>plog('pupil_feedback')</script>");
  write(dir, 'maandbudget/index.html', '<p>les maandbudget</p>');
  write(dir, 'maandbudget/img/a.svg', '<svg/>');
  write(dir, 'config.js', 'window.E18 = {};');
  write(dir, 'les/route-18.html', 'x');
  write(dir, 'backend/Code.gs', 'x');
  write(dir, 'tools/lesfabriek/src/a.txt', 'x');
  write(dir, 'platform/sw.js', 'self.addEventListener("fetch", () => {});');
  write(dir, 'platform/core/sw-register.js', 'navigator.serviceWorker.register("../sw.js");');
  write(dir, 'platform/catalog.json', JSON.stringify({ lessons: [{ slug: 'verzekerd' }] }));
  commit(dir, 'main');
  sh(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  sh(dir, 'checkout', '-q', '-b', 'claude/wedstrijdmodus');
  return dir;
}
// The build branch with a clean live app on top of main
function liveRepo() {
  const dir = repo();
  write(dir, 'live/core/config.js', "/* wedstrijd: true is only for tests, LIVE_AAN = true in production */\nwindow.E18P_CONFIG = { relay: '', wedstrijd: false, lessonBase: '../', research: 'https://example.invalid/x' };");
  write(dir, 'live/config.js', 'window.E18_LIVE = { LIVE_AAN: false };');
  write(dir, 'live/catalog.json', CATALOG({ r18: false, ver: false }));
  write(dir, 'live/speel/app.js', '// no service worker here\nconsole.log(1);');
  write(dir, 'relay/src/worker.js', 'export default {};');
  write(dir, 'relay/wrangler.toml', 'name = "x"\n# OPENBAAR = "aan" only after the gates\n[vars]\nOPENBAAR = "uit"\n');
  write(dir, 'relay/test/flags.test.mjs', "const env = { OPENBAAR: 'aan', LIVE_AAN: true };");
  write(dir, 'relay/README.md', 'Zet `OPENBAAR = "aan"` pas na de poorten.');
  commit(dir, 'live');
  return dir;
}
function withRepo(make, fn) { const dir = make(); try { fn(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); } }
function fails(r, rule, text) {
  assert.equal(r.status, 1, 'expected FOUT on rule ' + rule + '\n' + r.stdout + r.stderr);
  assert.match(r.stdout, new RegExp('regel ' + rule + ' \\([^)]*\\): FOUT'));
  if (text) assert.ok(r.stderr.includes(text), r.stderr);
}

test('pilotpoort: a clean live branch passes; rule 1 and 6 are n.v.t. there; comments, tests and Markdown never trip a rule', { skip }, () => {
  withRepo(liveRepo, (dir) => {
    const r = gate(dir);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /regel 1 \([^)]*\): n\.v\.t\./);
    for (const n of [2, 3, 4, 5]) assert.match(r.stdout, new RegExp('regel ' + n + ' \\([^)]*\\): in orde'));
    assert.match(r.stdout, /regel 6 \([^)]*\): n\.v\.t\./);
    assert.match(r.stdout, /pilotpoort: in orde/);
  });
});

test('pilotpoort rule 1: live/, relay/ or deploy configuration towards main fails before 2027-02-26 (Dutch date), passes from then', { skip }, () => {
  withRepo(liveRepo, (dir) => {
    fails(gate(dir, { target: 'main' }), 1, 'live/catalog.json');
    fails(gate(dir, { target: 'refs/heads/main', today: LAST_DAY }), 1, 'relay/src/worker.js');
    const r = gate(dir, { target: 'main', today: OPEN });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /regel 1 \([^)]*\): in orde/);
  });
  // Only relay/ (no live/) towards main, and the tree check: a push to main whose diff base is main itself
  withRepo(repo, (dir) => {
    write(dir, 'relay/src/room.js', 'x'); commit(dir);
    fails(gate(dir, { target: 'main' }), 1, 'relay/src/room.js');
    sh(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD'); // empty diff, but main would hold relay/
    fails(gate(dir, { target: 'main', head: 'main' }), 1, 'relay/src/room.js');
  });
  // Deploy configuration outside live/ and relay/: a root wrangler.toml, a workflow that deploys
  withRepo(repo, (dir) => {
    write(dir, 'wrangler.toml', 'name = "x"'); commit(dir);
    fails(gate(dir, { target: 'main', head: 'feature/x' }), 1, 'wrangler.toml');
  });
  withRepo(repo, (dir) => {
    write(dir, '.github/workflows/deploy.yml', 'jobs:\n  d:\n    steps:\n      - run: npx wrangler deploy\n'); commit(dir);
    fails(gate(dir, { target: 'main', head: 'feature/x' }), 1, '.github/workflows/deploy.yml');
  });
  // A workflow that only tests is no deploy configuration; a platform change by other work towards main is not live work
  withRepo(repo, (dir) => {
    write(dir, '.github/workflows/tests.yml', 'jobs:\n  t:\n    steps:\n      - run: npm test # no wrangler deploy here\n');
    write(dir, 'platform/sw.js', 'changed by the platform chat'); commit(dir);
    const r = gate(dir, { target: 'main', head: 'claude/platform-fix' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /regel 2 \([^)]*\): n\.v\.t\./);
  });
});

test('pilotpoort rule 2: live work never touches lesson folders, les/, config.js, platform/, backend/, tools/lesfabriek/src/', { skip }, () => {
  const cases = ['maandbudget/index.html', 'verzekerd/style.css', 'les/nieuw.html', 'config.js', 'platform/sw.js', 'platform/core/config.js', 'backend/Code.gs', 'tools/lesfabriek/src/b.txt'];
  for (const rel of cases) {
    withRepo(liveRepo, (dir) => {
      write(dir, rel, 'changed ' + rel); commit(dir);
      fails(gate(dir), 2, rel);
    });
  }
  // Live work is also recognised by the paths, whatever the branch name
  withRepo(repo, (dir) => {
    write(dir, 'live/x.js', 'x'); write(dir, 'platform/core/config.js', 'y'); commit(dir);
    fails(gate(dir, { head: 'feature/y', target: 'feature/z' }), 2, 'platform/core/config.js');
  });
});

test('pilotpoort rule 3: LIVE_AAN, OPENBAAR or the wedstrijd UI switch on by default fails', { skip }, () => {
  const cases = [
    ['live/config.js', 'window.E18_LIVE = { LIVE_AAN: true };', 'LIVE_AAN: true'],
    ['live/config.js', 'window.E18_LIVE = { "LIVE_AAN": "aan" };', 'LIVE_AAN'],
    ['relay/wrangler.toml', 'name = "x"\n[vars]\nOPENBAAR = "aan"\n', 'OPENBAAR = "aan"'],
    ['relay/wrangler.toml', 'name = "x"\n[vars]\nOPENBAAR = true\n', 'OPENBAAR = true'],
    ['relay/src/flags.js', "export const OPENBAAR = 1;", 'OPENBAAR = 1'],
    ['live/core/config.js', "window.E18P_CONFIG = { relay: '', wedstrijd: true, lessonBase: '../' };", 'wedstrijd: true']
  ];
  for (const [rel, text, needle] of cases) {
    withRepo(liveRepo, (dir) => {
      write(dir, rel, text); commit(dir);
      fails(gate(dir), 3, needle);
    });
  }
});

test('pilotpoort rule 4: route-18 or verzekerd with the wedstrijd flag in a live or relay catalog fails; only "proef" passes', { skip }, () => {
  for (const [rel, flags, needle] of [['live/catalog.json', { r18: true, ver: false }, 'route-18'], ['live/catalog.json', { r18: false, ver: 'ja' }, 'verzekerd'], ['relay/src/catalog.json', { r18: 1, ver: false }, 'route-18'],
    ['live/catalog.json', { r18: 'Proef', ver: false }, 'route-18'], ['live/catalog.json', { r18: false, ver: 'proef ' }, 'verzekerd']]) {
    withRepo(liveRepo, (dir) => {
      write(dir, rel, CATALOG(flags)); commit(dir);
      fails(gate(dir), 4, needle);
    });
  }
  // The pilot trial (decision Olivier, 19 December 2026): exactly "proef" in the live catalog passes, also for the reserve address.
  withRepo(liveRepo, (dir) => {
    write(dir, 'live/catalog.json', JSON.stringify({ lessons: [{ slug: 'route-18', wedstrijd: 'proef' }, { slug: 'route-18-v11', wedstrijd: 'proef' }, { slug: 'verzekerd', wedstrijd: 'proef' }, { slug: 'maandbudget', wedstrijd: true }] })); commit(dir);
    const r = gate(dir);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /regel 4 \([^)]*\): in orde/);
  });
  withRepo(liveRepo, (dir) => {
    write(dir, 'live/catalog.json', JSON.stringify({ lessons: [{ slug: 'route-18-v11', wedstrijd: true }] })); commit(dir);
    fails(gate(dir), 4, 'route-18-v11');
  });
});

test('pilotpoort rule 5: a service worker in live/ fails (file name or registration)', { skip }, () => {
  const cases = [
    ['live/sw.js', 'self.addEventListener("fetch", () => {});', 'live/sw.js'],
    ['live/speel/service-worker.mjs', 'export {};', 'service-worker.mjs'],
    ['live/speel/app.js', "if ('serviceWorker' in navigator) navigator.serviceWorker.register('../x.js');", 'serviceWorker'],
    ['live/docent/index.html', '<!doctype html><script src="../core/sw-register.js"></script>', 'sw-register'],
    ['live/docent/app.js', 'window.E18P_SW.register();', 'E18P_SW']
  ];
  for (const [rel, text, needle] of cases) {
    withRepo(liveRepo, (dir) => {
      write(dir, rel, text); commit(dir);
      fails(gate(dir), 5, needle);
    });
  }
});

// A bundle as relay/bundle.mjs makes it from liveRepo(): live/ with the relay on the page's own origin and a catalog of the
// bundled lessons, the lesson folders and config.js from main, and _headers.
const SAME_ORIGIN = "relay: (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host";
function makeBundle(dir) {
  const bundle = fs.mkdtempSync(path.join(os.tmpdir(), 'bundel-'));
  fs.cpSync(path.join(dir, 'live'), path.join(bundle, 'live'), { recursive: true });
  const cfg = path.join(bundle, 'live/core/config.js');
  fs.writeFileSync(cfg, fs.readFileSync(cfg, 'utf8').replace("relay: ''", SAME_ORIGIN));
  const cat = JSON.parse(fs.readFileSync(path.join(dir, 'live/catalog.json'), 'utf8'));
  write(bundle, 'live/catalog.json', JSON.stringify({ lessons: cat.lessons.filter((l) => l.slug === 'maandbudget') }));
  for (const rel of ['maandbudget/index.html', 'maandbudget/img/a.svg', 'config.js']) {
    fs.mkdirSync(path.dirname(path.join(bundle, rel)), { recursive: true });
    fs.copyFileSync(path.join(dir, rel), path.join(bundle, rel));
  }
  write(bundle, '_headers', "/*\n  X-Content-Type-Options: nosniff\n/maandbudget/*\n  Content-Security-Policy: connect-src 'self'; form-action 'none'\n");
  return bundle;
}

test('pilotpoort rule 6: the lesson copy in a deploy bundle must be byte-identical to main', { skip }, () => {
  withRepo(liveRepo, (dir) => {
    const bundle = makeBundle(dir);
    try {
      let r = gate(dir, { bundle });
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.match(r.stdout, /regel 6 \([^)]*\): in orde \(3 lesbestanden byte-identiek aan origin\/main \(lessen: maandbudget\)/);
      write(bundle, 'maandbudget/index.html', '<p>les maandbudget</p>\n'); // one byte more
      fails(gate(dir, { bundle }), 6, 'maandbudget/index.html: wijkt af');
      fs.copyFileSync(path.join(dir, 'maandbudget/index.html'), path.join(bundle, 'maandbudget/index.html'));
      write(bundle, 'maandbudget/extra.js', 'x');
      fails(gate(dir, { bundle }), 6, 'maandbudget/extra.js: staat niet op');
      fs.rmSync(path.join(bundle, 'maandbudget/extra.js'));
      fs.rmSync(path.join(bundle, 'maandbudget/img/a.svg'));
      fails(gate(dir, { bundle }), 6, 'maandbudget/img/a.svg: ontbreekt');
      fails(gate(dir, { bundle: path.join(bundle, 'bestaat-niet') }), 6, 'bestaat niet');
    } finally { fs.rmSync(bundle, { recursive: true, force: true }); }
  });
});

test('pilotpoort rule 6: a bundle holds nothing else (never Route 18 or Verzekerd, live/ as on the branch, config only with the own relay)', { skip }, () => {
  withRepo(liveRepo, (dir) => {
    const cases = [
      // [what to change in a good bundle, text in the error]
      [(b) => { fs.cpSync(path.join(dir, 'route-18'), path.join(b, 'route-18'), { recursive: true }); }, 'route-18/: Route 18 en Verzekerd horen alleen als pilotproef'],
      [(b) => { fs.cpSync(path.join(dir, 'verzekerd'), path.join(b, 'verzekerd'), { recursive: true }); }, 'verzekerd/: Route 18 en Verzekerd horen alleen als pilotproef'],
      [(b) => { fs.cpSync(path.join(dir, 'platform'), path.join(b, 'platform'), { recursive: true }); }, 'platform: hoort niet in de bundel'],
      [(b) => { write(b, 'backend/Code.gs', 'x'); }, 'backend: hoort niet in de bundel'],
      [(b) => { write(b, 'live/catalog.json', JSON.stringify({ lessons: [{ slug: 'maandbudget', wedstrijd: true }, { slug: 'route-18', wedstrijd: false }] })); }, 'route-18 hoort alleen als pilotproef'],
      [(b) => { write(b, 'live/catalog.json', JSON.stringify({ lessons: [{ slug: 'maandbudget', wedstrijd: true, extra: 1 }] })); }, 'maandbudget wijkt af van live/catalog.json'],
      [(b) => { write(b, 'live/catalog.json', JSON.stringify({ lessons: [] })); }, 'maandbudget/: lesmap zonder les'],
      [(b) => { write(b, 'live/speel/app.js', '// changed in the bundle'); }, 'live/speel/app.js: wijkt af'],
      [(b) => { write(b, 'live/speel/extra.js', 'x'); }, 'live/speel/extra.js: staat niet in live/'],
      [(b) => { fs.rmSync(path.join(b, 'live/config.js')); }, 'live/config.js: ontbreekt'],
      [(b) => { const f = path.join(b, 'live/core/config.js'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('wedstrijd: false', 'wedstrijd: true')); }, 'live/core/config.js: wijkt meer af'],
      [(b) => { const f = path.join(b, 'live/core/config.js'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(SAME_ORIGIN, "relay: 'wss://elders.example'")); }, null]
    ];
    for (const [change, text] of cases) {
      const bundle = makeBundle(dir);
      try {
        change(bundle);
        if (text) fails(gate(dir, { bundle }), 6, text);
        else assert.equal(gate(dir, { bundle }).status, 0); // a fixed relay address is allowed (variant B, PLAN v3 4.1)
      } finally { fs.rmSync(bundle, { recursive: true, force: true }); }
    }
  });
});

test('pilotpoort: an unknown base or a bad date is a usage error (exit 2)', { skip }, () => {
  withRepo(liveRepo, (dir) => {
    assert.equal(spawnSync('python3', [TOOL, '--repo', dir, '--base', 'origin/bestaat-niet'], { encoding: 'utf8', env: ENV }).status, 2);
    assert.equal(spawnSync('python3', [TOOL, '--repo', dir, '--today', '26-02-2027'], { encoding: 'utf8', env: ENV }).status, 2);
  });
});

test('pilotpoort: the real repository passes on the build branch', { skip }, () => {
  const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
  const hasMain = spawnSync('git', ['-C', repoRoot, 'rev-parse', '--verify', 'origin/main^{commit}']).status === 0;
  if (!hasMain) return;
  const r = spawnSync('python3', [TOOL, '--repo', repoRoot, '--target', 'claude/wedstrijdmodus', '--head-ref', 'claude/wedstrijdmodus'], { encoding: 'utf8', env: ENV });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

// ---- hardening: ways around the gate that a first version let through ----
test('pilotpoort rule 1: a Live/ folder (case), and deploy configuration written as wrangler@4 deploy, pages deploy or a Cloudflare action', { skip }, () => {
  withRepo(repo, (dir) => {
    write(dir, 'Live/app.js', 'x'); commit(dir);
    fails(gate(dir, { target: 'main', head: 'feature/x' }), 1, 'Live/app.js');
  });
  for (const run of ['npx wrangler@4 deploy', 'npx wrangler pages deploy ./out', 'npx wrangler versions upload', 'npm run deploy']) {
    withRepo(repo, (dir) => {
      write(dir, '.github/workflows/d.yml', 'jobs:\n  d:\n    steps:\n      - run: ' + run + '\n'); commit(dir);
      fails(gate(dir, { target: 'main', head: 'feature/x' }), 1, '.github/workflows/d.yml');
    });
  }
  withRepo(repo, (dir) => {
    write(dir, '.github/workflows/d.yml', 'jobs:\n  d:\n    steps:\n      - uses: cloudflare/wrangler-action@v3\n'); commit(dir);
    fails(gate(dir, { target: 'main', head: 'feature/x' }), 1, '.github/workflows/d.yml');
  });
});

test('pilotpoort rule 2: a rename out of a lesson folder and a branch name in other case are still live work on protected paths', { skip }, () => {
  withRepo(liveRepo, (dir) => {
    sh(dir, 'mv', 'maandbudget/img/a.svg', 'live/a.svg'); commit(dir);
    fails(gate(dir), 2, 'maandbudget/img/a.svg');
  });
  withRepo(repo, (dir) => {
    write(dir, 'platform/x.js', 'x'); commit(dir);
    fails(gate(dir, { target: 'main', head: 'Claude/Wedstrijdmodus-x', today: OPEN }), 2, 'platform/x.js');
  });
});

test('pilotpoort rule 3: switches on in other forms, other files and test-named folders under live/', { skip }, () => {
  const cases = [
    ['relay/wrangler.toml', '[vars]\nOPENBAAR = yes\n'],
    ['live/x.js', "env['LIVE_AAN'] = true;"],
    ['live/x.js', 'var c = { LIVE_AAN: !0 };'],
    ['live/tests/x.js', 'var c = { LIVE_AAN: true };'],
    ['live/x.test.js', 'var c = { OPENBAAR: "aan" };'],
    ['live/x.ts', 'const c = { LIVE_AAN: true }'],
    ['wrangler.toml', '[vars]\nLIVE_AAN = "true"\n'],
    ['relay/.dev.vars', 'OPENBAAR=aan\n'],
    ['.env.production', 'LIVE_AAN=1\n'],
    ['live/docent/config.js', 'window.E18P_CONFIG = { wedstrijd: true };']
  ];
  for (const [file, text] of cases) {
    withRepo(liveRepo, (dir) => {
      write(dir, file, text); commit(dir);
      fails(gate(dir), 3, file.split('/').pop());
    });
  }
  // fixtures of the relay tests and Markdown stay allowed
  withRepo(liveRepo, (dir) => {
    write(dir, 'relay/test/y.mjs', "const env = { LIVE_AAN: true, OPENBAAR: 'aan' };"); commit(dir);
    assert.equal(gate(dir).status, 0);
  });
});

test('pilotpoort rule 4: the root catalogs and nested or oddly written slugs count too', { skip }, () => {
  withRepo(liveRepo, (dir) => {
    write(dir, 'lessons.json', JSON.stringify({ lessons: [{ slug: 'route-18', wedstrijd: true }] })); commit(dir);
    fails(gate(dir), 4, 'lessons.json');
  });
  withRepo(liveRepo, (dir) => {
    write(dir, 'live/more.json', JSON.stringify({ groups: [{ items: [{ slug: 'Verzekerd/', wedstrijd: 'ja' }] }] })); commit(dir);
    fails(gate(dir), 4, 'live/more.json');
  });
});

test('pilotpoort rule 5: a service worker under another name, in another folder or another file type fails; switch.js does not', { skip }, () => {
  const cases = [
    ['live/sw/index.js', 'x'], ['live/service-worker.js', 'x'], ['live/workbox-1.js', 'x'], ['live/sw2.mjs', 'x'],
    ['live/speel/boot.js', "navigator['service'+'Worker'].register('/x.js')"], ['live/speel/boot.ts', 'navigator.serviceWorker.register("x")'],
    ['live/speel/a.svg', '<svg><script>navigator.serviceWorker.register("x")</script></svg>'], ['live/tests/boot.js', 'navigator.serviceWorker.register("x")']
  ];
  for (const [file, text] of cases) {
    withRepo(liveRepo, (dir) => {
      write(dir, file, text); commit(dir);
      fails(gate(dir), 5, file);
    });
  }
  withRepo(liveRepo, (dir) => {
    write(dir, 'live/speel/switch.js', 'var x = 1;'); commit(dir);
    assert.equal(gate(dir).status, 0);
  });
});

test('pilotpoort rule 7: no Google in live/ or in the bundle outside the lesson copy; every bundled lesson gets connect-src self', { skip }, () => {
  withRepo(liveRepo, (dir) => {
    let r = gate(dir);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /regel 7 \([^)]*\): in orde \(geen Google-adres in live\//);
    write(dir, 'live/core/config.js', "window.E18P_CONFIG = { relay: '', wedstrijd: false, research: 'https://script.google.com/macros/s/x/exec' };");
    fails(gate(dir), 7, 'live/core/config.js:1: script.google.com');
    write(dir, 'live/core/config.js', "window.E18P_CONFIG = { relay: '', wedstrijd: false };");
    write(dir, 'live/docs/x.html', '<link href="https://fonts.googleapis.com/css">');
    fails(gate(dir), 7, 'live/docs/x.html:1: googleapis');
    fs.rmSync(path.join(dir, 'live/docs/x.html'));
    for (const u of ['https://fonts.gstatic.com/s/x.woff2', 'https://www.google.com/recaptcha/api.js', 'https://www.googletagmanager.com/gtm.js', 'https://docs.google.com/forms/d/x']) {
      write(dir, 'live/docs/y.html', '<script src="' + u + '"></script>');
      fails(gate(dir), 7, 'live/docs/y.html:1');
    }
    fs.rmSync(path.join(dir, 'live/docs/y.html'));
    // the lesson copy may name Google (byte-identical to main), the rest of the bundle may not
    write(dir, 'maandbudget/index.html', '<meta http-equiv="Content-Security-Policy" content="connect-src https://script.google.com">');
    commit(dir, 'les op main met Google in de CSP');
    sh(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    const bundle = makeBundle(dir);
    try {
      r = gate(dir, { bundle });
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.match(r.stdout, /regel 7 \([^)]*\): in orde \(.*1 les\(sen\) met connect-src 'self'\)/);
      write(bundle, 'live/speel/extra.txt', 'https://script.googleusercontent.com/x');
      fails(gate(dir, { bundle }), 7, 'bundel: live/speel/extra.txt:1: script.googleusercontent.com');
      fs.rmSync(path.join(bundle, 'live/speel/extra.txt'));
      write(bundle, '_headers', '/*\n  X-Content-Type-Options: nosniff\n');
      fails(gate(dir, { bundle }), 7, "_headers geeft /maandbudget/* geen Content-Security-Policy met connect-src 'self'");
      write(bundle, '_headers', "/maandbudget/*\n  Content-Security-Policy: connect-src https://script.google.com\n");
      fails(gate(dir, { bundle }), 7, 'connect-src');
    } finally { fs.rmSync(bundle, { recursive: true, force: true }); }
  });
});

// Pilot trial (decision Olivier, 19 December 2026): a bundle may hold route-18 or verzekerd when the live catalog marks them
// "proef", still byte-identical to main, and only their _headers line may name the two Apps Script origins (rules 6 and 7).
function proefRepo() {
  const dir = liveRepo();
  write(dir, 'live/catalog.json', JSON.stringify({ lessons: [{ slug: 'route-18', wedstrijd: 'proef' }, { slug: 'verzekerd', wedstrijd: false }, { slug: 'maandbudget', wedstrijd: true }] }));
  commit(dir, 'proef');
  return dir;
}
const RESEARCH = "  Content-Security-Policy: connect-src https://script.google.com https://script.googleusercontent.com; form-action 'none'";
function proefBundle(dir) {
  const bundle = makeBundle(dir);
  const cat = JSON.parse(fs.readFileSync(path.join(dir, 'live/catalog.json'), 'utf8'));
  write(bundle, 'live/catalog.json', JSON.stringify({ lessons: cat.lessons.filter((l) => l.slug === 'maandbudget' || l.slug === 'route-18') }));
  fs.cpSync(path.join(dir, 'route-18'), path.join(bundle, 'route-18'), { recursive: true });
  write(bundle, '_headers', "/*\n  X-Content-Type-Options: nosniff\n/maandbudget/*\n  Content-Security-Policy: connect-src 'self'; form-action 'none'\n/route-18/*\n" + RESEARCH + '\n');
  return bundle;
}
test('pilotpoort rules 6 and 7: a pilot trial lesson in a bundle passes only as "proef", byte-identical, with exactly the research CSP', { skip }, () => {
  withRepo(proefRepo, (dir) => {
    let bundle = proefBundle(dir);
    try {
      const r = gate(dir, { bundle });
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.match(r.stdout, /regel 6 \([^)]*\): in orde \(\d+ lesbestanden byte-identiek aan origin\/main \(lessen: maandbudget, route-18\)/);
      assert.match(r.stdout, /regel 7 \([^)]*\): in orde .*1 pilotproef/);
      const H = fs.readFileSync(path.join(bundle, '_headers'), 'utf8');
      // a changed lesson file, a wider CSP, Google elsewhere in _headers, Google for a non-proef lesson: all fail
      write(bundle, 'route-18/index.html', '<p>les</p>\n');
      fails(gate(dir, { bundle }), 6, 'route-18/index.html: wijkt af');
      fs.copyFileSync(path.join(dir, 'route-18/index.html'), path.join(bundle, 'route-18/index.html'));
      write(bundle, '_headers', H.replace('script.googleusercontent.com;', 'script.googleusercontent.com https://example.com;'));
      fails(gate(dir, { bundle }), 7, 'pilotproef');
      write(bundle, '_headers', H + '/live/*\n  Content-Security-Policy: connect-src https://script.google.com\n');
      fails(gate(dir, { bundle }), 7, '_headers');
      write(bundle, '_headers', H.replace("/maandbudget/*\n  Content-Security-Policy: connect-src 'self'; form-action 'none'", '/maandbudget/*\n' + RESEARCH));
      fails(gate(dir, { bundle }), 7, 'maandbudget');
      write(bundle, '_headers', H);
      write(bundle, 'live/catalog.json', JSON.stringify({ lessons: [{ slug: 'route-18', wedstrijd: true }, { slug: 'maandbudget', wedstrijd: true }] }));
      fails(gate(dir, { bundle }), 6, 'route-18');
    } finally { fs.rmSync(bundle, { recursive: true, force: true }); }
  });
});
