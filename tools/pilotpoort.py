#!/usr/bin/env python3
"""Pilot gate (pilotpoort) for the live mode (wedstrijdmodus): PLAN v3 4.8 and 8.8 as one CI check.

The pilot runs on GitHub Pages, which publishes everything on main. Until the pilot report of 26 February 2027 no live code
may reach main, and live work must never touch what pilot classes load. Every rule prints "in orde", "FOUT" or "n.v.t.".

Rules (PLAN v3 4.8):
  1. Before OPEN_VANAF (2027-02-26, calendar date in the Netherlands) nothing of the live mode reaches main. When the target is
     main, it fails if the change touches live/, relay/ or deploy configuration, or if the resulting tree holds live/, relay/ or
     deploy configuration at all (also catches a direct push to main). Deploy configuration: any wrangler.toml, wrangler.json or
     wrangler.jsonc, and any workflow in .github/workflows/ that runs `wrangler deploy`, `wrangler publish` or wrangler-action.
     Target: --target, else GITHUB_BASE_REF (pull_request), else GITHUB_REF_NAME (push), else the current branch.
     On any other target (the build branch claude/wedstrijdmodus) the rule is n.v.t.
  2. Live work never changes the protected paths: lesson folders, les/, the root config.js, platform/, backend/,
     tools/lesfabriek/src/ (same list and code as tools/padbewaker.py). Live work: the head branch starts with
     claude/wedstrijdmodus, or the change touches live/ or relay/. Any other change is n.v.t. here, so this gate can run in one
     shared workflow next to platform work (padbewaker itself stays the guard of the build branch).
  3. The switches default off: LIVE_AAN and OPENBAAR are never set on (true, 1, yes, "aan", "ja", "on", !0) in any text file
     in live/ (test-named folders included: it is all served) or relay/ (relay/test fixtures, comments and Markdown excluded),
     nor in any wrangler.*, .dev.vars or .env* file anywhere in the repo, and the UI switch `wedstrijd` in live/**/config*.js
     is false. The production values only live in the Worker environment (PLAN v3 4.7).
  4. route-18, its reserve address route-18-v11 and verzekerd never have the wedstrijd flag true: no JSON in live/ or relay/
     gives an object with that slug (any nesting, any case) a "wedstrijd" other than false (or none) or exactly "proef", and
     lessons.json and platform/catalog.json (the pilot site) never give them any truthy "wedstrijd". "proef" is the documented
     pilot trial in opt-in classes (decision Olivier, 19 December 2026): the relay then needs a key, also after 26 February.
  5. No service worker in live/: no file or folder named sw, sw-*, service-worker* or workbox*, and no text serviceWorker,
     'service'+'Worker', sw-register, E18P_SW or workbox in any text file there (PLAN v3 IF2 and 4.8 rule 5).
  6. The lesson copy in the deploy bundle is byte-identical to main: with --bundle DIR (made by relay/bundle.mjs), every
     lesson folder and the root config.js in DIR must hold exactly the files of the main tree (--main-ref), byte for byte.
     The bundle also holds nothing else: only live/, the lesson folders, config.js and _headers at the top; route-18,
     route-18-v11 or verzekerd only when the bundle's catalog marks them "proef" (still byte-identical to main); the lesson
     folders are exactly the lessons of the bundle's live/catalog.json, whose entries equal those of
     live/catalog.json; every other file in live/ equals the working tree (live/sim/ may be left out), and
     live/core/config.js differs only in the relay value. Without a bundle the rule is n.v.t.
  7. No Google in the live mode (PLAN v3 DM3, 6.2 "Google doet in de live-modus niet mee"): no text file in live/ names
     script.google.com, script.googleusercontent.com or googleapis. With --bundle the same holds for every file of the bundle
     except the byte-identical lesson copy and the root config.js (rule 6: they stay as on main, where the lesson's own CSP and
     the bridge name the Apps Script origin); for those, _headers must give every lesson folder a Content-Security-Policy whose
     connect-src is 'self' or 'none', so a lesson in the bundle can never reach Google, also not by mistake. One exception
     (pilot trial, 19 December 2026): the folder of a lesson marked "proef" gets connect-src with exactly the two Apps Script
     origins of the lesson's own CSP and nothing else, so the lesson can send its pilot research data as on the pilot site
     (only when the teacher chose that; the shell then adds r=1). That CSP line is the only place in the bundle outside the
     lesson copy that may name Google.

Exit 0 = every rule in orde or n.v.t., 1 = a rule fails (details on stderr), 2 = git or usage error.

Usage: python3 tools/pilotpoort.py [--base origin/main] [--main-ref origin/main] [--main-branch main] [--target REF]
                                   [--head-ref NAME] [--today YYYY-MM-DD] [--bundle DIR] [--repo PATH]
"""
import argparse
import datetime
import hashlib
import json
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True  # no tools/__pycache__ in the working tree (padbewaker counts untracked files)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import padbewaker  # noqa: E402  (same folder; shares the protected paths of rule 2)

OPEN_VANAF = datetime.date(2027, 2, 26)
LIVE_PREFIXES = ('live/', 'relay/')
LIVE_BRANCH_PREFIX = 'claude/wedstrijdmodus'
NEVER_CONTEST = ('route-18', 'route-18-v11', 'verzekerd')
PROEF = 'proef'
RESEARCH_CSP_RE = re.compile(r"^content-security-policy:\s*connect-src https://script\.google\.com https://script\.googleusercontent\.com;\s*form-action 'none'\s*$", re.I)
DEPLOY_NAMES = ('wrangler.toml', 'wrangler.json', 'wrangler.jsonc')
# `npx wrangler@4 deploy`, `wrangler pages deploy`, `wrangler versions upload`, the Cloudflare actions, `npm run deploy`
DEPLOY_WORKFLOW_RE = re.compile(r'wrangler\S*(?:\s+[\w-]+){0,2}?\s+(?:deploy|publish|versions\s+upload)\b|wrangler-action|pages-action|(?:npm|pnpm|yarn)\s+(?:run\s+)?deploy\b', re.I)
ON_WORDS = r'(?:true|1|yes|y|on|aan|ja|!0)'
SWITCH_RE = re.compile(r'''["']?\b(LIVE_AAN|OPENBAAR)\b["']?\]?\s*[:=]\s*(?:(?<![\w"'])''' + ON_WORDS + r'''(?![\w"'])|(["'])\s*''' + ON_WORDS + r'''\s*\2)''', re.I)
UI_SWITCH_RE = re.compile(r'\bwedstrijd\s*:\s*([^,}\s]+)')
# sw.js, sw-x.js, sw2.mjs, service-worker.js, serviceworker.ts, workbox-*.js (not switch.js or swipe.js), in any extension, or a folder of that name
SW_NAME_RE = re.compile(r'(^|/)(sw\d*|service-?worker\w*|workbox\w*)([-_.][^/]*)?(/|$)', re.I)
SW_TEXT_RE = re.compile(r'''service[-_]?worker|["']service["']\s*\+|sw-register|E18P_SW|workbox''', re.I)
SCAN_EXT = ('.js', '.mjs', '.cjs', '.json', '.jsonc', '.toml', '.html', '.htm', '.yml', '.yaml', '.webmanifest', '.css', '.txt')
SKIP_DIRS = {'node_modules', '.wrangler', '.git'}
GOOGLE_RE = re.compile(r'script\.google(?:usercontent)?\.com|googleapis|gstatic|googletagmanager|google-analytics|doubleclick|(?:www|ssl|fonts|apis|accounts|maps|translate|storage|chart|docs|drive|script)\.google\.com|googleusercontent|googlesyndication', re.I)
LESSON_CSP_RE = re.compile(r"connect-src\s+'(?:self|none)'\s*(?:;|$)", re.I)
BUNDLE_DIR = 'relay/dist'  # output of relay/bundle.mjs (git-ignored), checked by rule 6 with --bundle, not scanned as source
ENV_FILE_RE = re.compile(r'^(wrangler\.(toml|json|jsonc)|\.dev\.vars.*|\.env.*|.*\.vars)$', re.I)
CATALOGS = ('lessons.json', 'platform/catalog.json')


def git(repo, *args, check=True, binary=False):
    r = subprocess.run(['git', '-C', repo] + list(args), capture_output=True, text=not binary)
    if check and r.returncode != 0:
        err = r.stderr if not binary else r.stderr.decode('utf-8', 'replace')
        raise RuntimeError('git ' + ' '.join(args) + ': ' + (err.strip() or 'exit ' + str(r.returncode)))
    return r.stdout


def short_ref(ref):
    ref = (ref or '').strip()
    for p in ('refs/heads/', 'refs/remotes/origin/', 'origin/'):
        if ref.startswith(p):
            return ref[len(p):]
    return ref


def today_nl():
    try:
        from zoneinfo import ZoneInfo
        return datetime.datetime.now(ZoneInfo('Europe/Amsterdam')).date()
    except Exception:  # no tz database: CET is UTC+1, which is right around 26 February
        return (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=1)).date()


def current_branch(repo):
    return git(repo, 'rev-parse', '--abbrev-ref', 'HEAD', check=False).strip()


def strip_comments(text, kind):
    """Drop comments so prose never trips a rule. kind: 'js' (// and /* */, quotes respected), 'hash' (# to end of line,
    quotes respected), 'html' (<!-- -->), anything else: unchanged."""
    if kind == 'html':
        return re.sub(r'<!--.*?-->', '', text, flags=re.S)
    if kind not in ('js', 'hash'):
        return text
    out, i, n, q = [], 0, len(text), None
    while i < n:
        c = text[i]
        if q:
            out.append(c)
            if c == '\\' and i + 1 < n:
                out.append(text[i + 1]); i += 2; continue
            if c == q:
                q = None
            i += 1
            continue
        if c in ('"', "'", '`'):
            q = c; out.append(c); i += 1; continue
        if kind == 'js' and text.startswith('//', i):
            j = text.find('\n', i); i = n if j < 0 else j; continue
        if kind == 'js' and text.startswith('/*', i):
            j = text.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if kind == 'hash' and c == '#':
            j = text.find('\n', i); i = n if j < 0 else j; continue
        out.append(c); i += 1
    return ''.join(out)


def comment_kind(path):
    ext = os.path.splitext(path)[1].lower()
    if ext in ('.js', '.mjs', '.cjs', '.css', '.jsonc'):
        return 'js'
    if ext in ('.toml', '.yml', '.yaml'):
        return 'hash'
    if ext in ('.html', '.htm'):
        return 'html'
    return ''


def walk(repo, top):
    """Relative paths of the files under top/ in the working tree (node_modules and friends skipped). Test folders are NOT
    skipped: everything under live/ is served, whatever the folder is called."""
    base = os.path.join(repo, top)
    out = []
    if not os.path.isdir(base):
        return out
    for d, dirs, files in os.walk(base):
        dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS and os.path.relpath(os.path.join(d, x), repo).replace(os.sep, '/') != BUNDLE_DIR)
        for f in sorted(files):
            out.append(os.path.relpath(os.path.join(d, f), repo).replace(os.sep, '/'))
    return out


def read(repo, rel):
    try:
        with open(os.path.join(repo, rel), encoding='utf-8') as f:
            return f.read()
    except (OSError, UnicodeDecodeError):
        return None


def is_deploy_config(repo, rel, text_of=None):
    name = rel.rsplit('/', 1)[-1]
    if name in DEPLOY_NAMES:
        return True
    if rel.startswith('.github/workflows/') and rel.endswith(('.yml', '.yaml')):
        text = text_of(rel) if text_of else read(repo, rel)
        return bool(text and DEPLOY_WORKFLOW_RE.search(strip_comments(text, 'hash')))
    return False


# ---------- rules ----------

def rule1(repo, ctx):
    target, main = ctx['target'], ctx['main_branch']
    if target != main:
        return 'n.v.t.', 'doel is ' + (target or '(onbekend)') + ', niet ' + main
    if ctx['today'] >= OPEN_VANAF:
        return 'in orde', 'datum ' + ctx['today'].isoformat() + ' is vanaf ' + OPEN_VANAF.isoformat()
    is_live = lambda p: p.lower().startswith(LIVE_PREFIXES)  # noqa: E731  (GitHub Pages is case-sensitive, a Live/ folder is live code too)
    bad = sorted(p for p in ctx['changed'] if is_live(p) or is_deploy_config(repo, p))
    tree = [p for p in lines(git(repo, 'ls-tree', '-r', '--name-only', 'HEAD', check=False))]
    show = lambda p: git(repo, 'show', 'HEAD:' + p, check=False)  # noqa: E731
    bad += sorted(p for p in tree if (is_live(p) or is_deploy_config(repo, p, show)) and p not in bad)
    if bad:
        return 'FOUT', ['live-code of deployconfiguratie naar ' + main + ' vóór ' + OPEN_VANAF.isoformat() + ':'] + bad
    return 'in orde', 'geen live-code richting ' + main


def rule2(repo, ctx):
    live_work = ctx['head_ref'].lower().startswith(LIVE_BRANCH_PREFIX) or any(p.lower().startswith(LIVE_PREFIXES) for p in ctx['changed'])
    if not live_work:
        return 'n.v.t.', 'geen live-werk (branch ' + (ctx['head_ref'] or '(onbekend)') + ', niets in live/ of relay/)'
    bad = padbewaker.forbidden(ctx['changed'], padbewaker.lesson_dirs(repo, ctx['base']))
    if bad:
        return 'FOUT', ['beschermde paden gewijzigd (lesmappen, les/, config.js, platform/, backend/, tools/lesfabriek/src/):'] + bad
    return 'in orde', str(len(ctx['changed'])) + ' gewijzigde paden, geen beschermd pad'


def env_files(repo):
    """Deploy and environment files anywhere in the repo (a root wrangler.toml, .dev.vars, .env.production), as relative paths."""
    out = []
    for d, dirs, files in os.walk(repo):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS and os.path.relpath(os.path.join(d, x), repo).replace(os.sep, '/') != BUNDLE_DIR]
        for f in files:
            if ENV_FILE_RE.match(f):
                out.append(os.path.relpath(os.path.join(d, f), repo).replace(os.sep, '/'))
    return sorted(out)


def rule3(repo, ctx):
    bad = []
    files = [r for top in ('live', 'relay') for r in walk(repo, top)] + env_files(repo)
    for rel in sorted(set(files)):
        low = rel.lower()
        if low.endswith('.md'):
            continue
        # Test fixtures of the relay may switch things on; anything under live/ is served, so nothing there is skipped
        if low.startswith('relay/test/') or (low.startswith('relay/') and '.test.' in low):
            continue
        text = read(repo, rel)
        if text is None:
            continue
        code = strip_comments(text, comment_kind(rel))
        for m in SWITCH_RE.finditer(code):
            bad.append(rel + ': ' + m.group(0).strip())
    for rel in walk(repo, 'live'):
        if rel.lower().endswith('.js') and not rel.lower().endswith('.md'):
            text = read(repo, rel)
            if text is None:
                continue
            for m in UI_SWITCH_RE.finditer(strip_comments(text, 'js')):
                # the UI switch lives in live/core/config.js (and any other config*.js there); other files may use the word
                if os.path.basename(rel).lower().startswith('config') and m.group(1) != 'false':
                    bad.append(rel + ': wedstrijd: ' + m.group(1) + ' (moet false zijn)')
    if bad:
        return 'FOUT', ['schakelaar standaard aan:'] + bad
    return 'in orde', 'LIVE_AAN, OPENBAAR en wedstrijd (live/**/config*.js) staan uit'


def never_contest(slug):
    return isinstance(slug, str) and slug.strip().strip('/').lower() in NEVER_CONTEST


def flagged(node, rel, bad, proef_ok=True):
    """Walk any JSON value: every object with a slug of route-18, route-18-v11 or verzekerd must not carry a truthy wedstrijd,
    except exactly "proef" when proef_ok (the live catalog; never in the catalogs of the pilot site)."""
    if isinstance(node, dict):
        w = node.get('wedstrijd')
        if never_contest(node.get('slug')) and w not in (None, False, 0, '', 'false', 'uit') and not (proef_ok and w == PROEF):
            bad.append(rel + ': ' + node['slug'] + ' heeft wedstrijd = ' + json.dumps(w))
        for v in node.values():
            flagged(v, rel, bad, proef_ok)
    elif isinstance(node, list):
        for v in node:
            flagged(v, rel, bad, proef_ok)


def rule4(repo, ctx):
    bad = []
    files = [r for top in ('live', 'relay') for r in walk(repo, top)] + [c for c in CATALOGS if os.path.isfile(os.path.join(repo, c))]
    for rel in sorted(set(files)):
        if not rel.lower().endswith(('.json', '.jsonc')):
            continue
        try:
            data = json.loads(read(repo, rel) or '')
        except ValueError:
            continue
        flagged(data, rel, bad, proef_ok=rel not in CATALOGS)
    if bad:
        return 'FOUT', ['Route 18 of Verzekerd met de wedstrijdvlag (alleen "proef" mag, en alleen in live/ of relay/):'] + bad
    return 'in orde', 'route-18, route-18-v11 en verzekerd zonder wedstrijdvlag (hooguit "proef", de pilotproef met sleutel)'


def rule5(repo, ctx):
    bad = []
    for rel in walk(repo, 'live'):
        if SW_NAME_RE.search(rel[len('live/'):]):
            bad.append(rel + ': naam van een service worker')
            continue
        if rel.lower().endswith('.md'):
            continue
        text = read(repo, rel)  # any text file, whatever its extension
        m = SW_TEXT_RE.search(text) if text else None
        if m:
            bad.append(rel + ':' + str(text.count('\n', 0, m.start()) + 1) + ': ' + m.group(0))
    if bad:
        return 'FOUT', ['service worker in live/:'] + bad
    return 'in orde', 'geen service worker in live/'


def blob_sha(data):
    return hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()


def rule6(repo, ctx):
    bundle = ctx['bundle']
    if not bundle:
        return 'n.v.t.', 'geen deploybundel opgegeven (--bundle; maken met node relay/bundle.mjs)'
    if not os.path.isdir(bundle):
        return 'FOUT', ['deploybundel bestaat niet: ' + bundle]
    main_ref = ctx['main_ref']
    lessons = padbewaker.lesson_dirs(repo, main_ref)
    want = {}
    for row in lines(git(repo, 'ls-tree', '-r', main_ref)):
        meta, path = row.split('\t', 1)
        mode, kind, sha = meta.split()
        top = path.split('/', 1)[0]
        if kind == 'blob' and (path == 'config.js' or ('/' in path and top in lessons)):
            want[path] = sha
    have = {}
    for d, dirs, files in os.walk(bundle):
        dirs[:] = sorted(dirs)
        for f in files:
            full = os.path.join(d, f)
            rel = os.path.relpath(full, bundle).replace(os.sep, '/')
            top = rel.split('/', 1)[0]
            if rel == 'config.js' or ('/' in rel and top in lessons):
                with open(full, 'rb') as fh:
                    have[rel] = blob_sha(fh.read())
    tops = set(p.split('/', 1)[0] for p in have)
    bad = bundle_shape(repo, bundle, lessons)
    for p in sorted(have):
        if p not in want:
            bad.append(p + ': staat niet op ' + main_ref)
        elif have[p] != want[p]:
            bad.append(p + ': wijkt af van ' + main_ref)
    for p in sorted(want):
        top = p.split('/', 1)[0] if '/' in p else p
        if top in tops and p not in have:
            bad.append(p + ': ontbreekt in de bundel')
    if bad:
        return 'FOUT', ['deploybundel klopt niet (lessenkopie niet byte-identiek aan ' + main_ref + ', of live/ anders dan de werkboom; opnieuw maken met node relay/bundle.mjs):'] + bad
    return 'in orde', (str(len(have)) + ' lesbestanden byte-identiek aan ' + main_ref + ' (lessen: ' + (', '.join(sorted(tops - {'config.js'})) or 'geen')
                       + '); live/ gelijk aan de werkboom')


BUNDLE_TOPS = ('live', 'config.js', '_headers')
BUNDLE_OPTIONAL = ('live/sim/', 'live/docs/architecture.html')  # Node-only tools and internal notes of live/ that a bundle leaves out
BUNDLE_NEVER = ('live/docs/architecture.html',)  # internal notes: must not be served
RELAY_RE = re.compile(r'relay:\s*(?:\'[^\']*\'|\(location\.protocol === \'https:\' \? \'wss://\' : \'ws://\'\) \+ location\.host)')


def bundle_shape(repo, bundle, lessons):
    """What a deploy bundle may hold besides the byte-identical lesson copy (rule 6). -> list of problems."""
    bad = []
    entries = sorted(os.listdir(bundle))
    try:
        with open(os.path.join(bundle, 'live', 'catalog.json'), encoding='utf-8') as f:
            bcat = json.load(f)
        with open(os.path.join(repo, 'live', 'catalog.json'), encoding='utf-8') as f:
            scat = json.load(f)
    except (OSError, ValueError) as e:
        return bad + ['live/catalog.json in bundel of werkboom niet leesbaar: ' + str(e)]
    proef = proef_slugs(bcat)
    for top in entries:
        if top.lower().strip('/') in NEVER_CONTEST and top not in proef:
            bad.append(top + '/: Route 18 en Verzekerd horen alleen als pilotproef ("proef") in de bundel')
        elif top not in BUNDLE_TOPS and top not in lessons:
            bad.append(top + ': hoort niet in de bundel (alleen live/, lesmappen, config.js en _headers)')
    src = {l.get('slug'): l for l in scat.get('lessons', []) if isinstance(l, dict)}
    slugs = []
    for l in bcat.get('lessons', []) if isinstance(bcat, dict) else []:
        slug = l.get('slug') if isinstance(l, dict) else None
        slugs.append(slug)
        if never_contest(slug) and not (isinstance(l, dict) and l.get('wedstrijd') == PROEF):
            bad.append('live/catalog.json: ' + str(slug) + ' hoort alleen als pilotproef ("proef") in de bundel')
        elif src.get(slug) != l:
            bad.append('live/catalog.json: ' + str(slug) + ' wijkt af van live/catalog.json in de werkboom')
    lesson_tops = set(t for t in entries if t in lessons)
    for slug in sorted(set(s for s in slugs if isinstance(s, str)) - lesson_tops):
        bad.append(slug + '/: staat in de catalogus van de bundel, maar de lesmap ontbreekt')
    for top in sorted(lesson_tops - set(slugs)):
        bad.append(top + '/: lesmap zonder les in de catalogus van de bundel')
    # live/: equal to the working tree, except the generated config.js (relay only) and catalog.json (checked above)
    want = set(walk(repo, 'live'))
    have = set('live/' + os.path.relpath(os.path.join(d, f), os.path.join(bundle, 'live')).replace(os.sep, '/')
               for d, _, files in os.walk(os.path.join(bundle, 'live')) for f in files)
    for rel in sorted(have & set(BUNDLE_NEVER)):
        bad.append(rel + ': interne notities horen niet in de bundel')
    for rel in sorted(have - want):
        bad.append(rel + ': staat niet in live/ van de werkboom')
    for rel in sorted(want - have):
        if not rel.startswith(BUNDLE_OPTIONAL):
            bad.append(rel + ': ontbreekt in de bundel')
    for rel in sorted(want & have):
        if rel == 'live/catalog.json':
            continue
        with open(os.path.join(repo, rel), 'rb') as f:
            a = f.read()
        with open(os.path.join(bundle, rel), 'rb') as f:
            b = f.read()
        if rel == 'live/core/config.js':
            na = RELAY_RE.sub('relay: X', a.decode('utf-8', 'replace'))
            nb = RELAY_RE.sub('relay: X', b.decode('utf-8', 'replace'))
            if na != nb or len(RELAY_RE.findall(b.decode('utf-8', 'replace'))) != 1:
                bad.append(rel + ': wijkt meer af dan de relay (eigen oorsprong)')
        elif a != b:
            bad.append(rel + ': wijkt af van live/ in de werkboom')
    return bad


def proef_slugs(cat):
    """Slugs of the pilot trial lessons in a catalog: route-18, route-18-v11 or verzekerd with wedstrijd exactly "proef"."""
    out = set()
    for l in (cat.get('lessons', []) if isinstance(cat, dict) else []):
        if isinstance(l, dict) and never_contest(l.get('slug')) and l.get('wedstrijd') == PROEF:
            out.add(l['slug'])
    return out


def google_hits(base, rels):
    bad = []
    for rel in rels:
        try:
            with open(os.path.join(base, rel), 'rb') as f:
                text = f.read().decode('utf-8', 'replace')
        except OSError:
            continue
        m = GOOGLE_RE.search(text)
        if m:
            bad.append(rel + ':' + str(text.count('\n', 0, m.start()) + 1) + ': ' + m.group(0))
    return bad


def header_rules(text):
    """_headers of Workers static assets -> {path pattern: [header lines]}."""
    out, cur = {}, None
    for line in (text or '').splitlines():
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        if not line[:1].isspace():
            cur = line.strip()
            out.setdefault(cur, [])
        elif cur is not None:
            out[cur].append(line.strip())
    return out


def rule7(repo, ctx):
    live = walk(repo, 'live')
    bad = google_hits(repo, live)
    detail = 'geen Google-adres in live/ (' + str(len(live)) + ' bestanden)'
    bundle = ctx['bundle']
    if bundle and os.path.isdir(bundle):
        lessons, proef = set(), set()
        try:
            with open(os.path.join(bundle, 'live', 'catalog.json'), encoding='utf-8') as f:
                bcat = json.load(f)
            lessons = set(l.get('slug') for l in bcat.get('lessons', []) if isinstance(l, dict))
            proef = proef_slugs(bcat)
        except (OSError, ValueError, AttributeError):
            pass
        rels = []
        for d, _, files in os.walk(bundle):
            for f in files:
                rel = os.path.relpath(os.path.join(d, f), bundle).replace(os.sep, '/')
                if rel == 'config.js' or rel.split('/')[0] in lessons or rel == '_headers':
                    continue
                rels.append(rel)
        bad += ['bundel: ' + x for x in google_hits(bundle, sorted(rels))]
        try:
            with open(os.path.join(bundle, '_headers'), encoding='utf-8') as f:
                htext = f.read()
        except OSError:
            htext = ''
        rules = header_rules(htext)
        # _headers: Google only in the research CSP line of a pilot trial lesson folder, nowhere else in the file
        cur = None
        for i, line in enumerate(htext.splitlines(), 1):
            if line.strip() and not line[:1].isspace():
                cur = line.strip()
            m = GOOGLE_RE.search(line)
            if not m:
                continue
            ok_line = cur is not None and cur.startswith('/') and cur.endswith('/*') and cur[1:-2] in proef and RESEARCH_CSP_RE.match(line.strip())
            if not ok_line:
                bad.append('bundel: _headers:' + str(i) + ': ' + m.group(0))
        for slug in sorted(s for s in lessons if isinstance(s, str)):
            lines_ = rules.get('/' + slug + '/*', [])
            csp = [l for l in lines_ if l.lower().startswith('content-security-policy:')]
            if slug in proef:
                if len(csp) != 1 or not RESEARCH_CSP_RE.match(csp[0]):
                    bad.append('bundel: _headers geeft /' + slug + '/* (pilotproef) niet precies connect-src met de twee Apps Script-adressen van de les zelf')
            elif not any(LESSON_CSP_RE.search(l) for l in csp):
                bad.append("bundel: _headers geeft /" + slug + "/* geen Content-Security-Policy met connect-src 'self'")
        detail += ('; bundel zonder Google buiten de lessenkopie, ' + str(len(lessons - proef)) + " les(sen) met connect-src 'self'"
                   + (', ' + str(len(proef)) + ' pilotproef met alleen de onderzoeksadressen van de les zelf' if proef else ''))
    if bad:
        return 'FOUT', ['Google in de live-modus (PLAN v3 DM3):'] + bad
    return 'in orde', detail


RULES = [
    (1, 'geen live-code naar main vóór ' + OPEN_VANAF.isoformat(), rule1),
    (2, 'beschermde paden ongemoeid', rule2),
    (3, 'LIVE_AAN, OPENBAAR en wedstrijd standaard uit', rule3),
    (4, 'Route 18 en Verzekerd zonder wedstrijdvlag, hooguit "proef"', rule4),
    (5, 'geen service worker in live/', rule5),
    (6, 'lessenkopie byte-identiek aan main', rule6),
    (7, 'geen Google in de live-modus', rule7),
]


def lines(s):
    return [x for x in (s or '').splitlines() if x.strip()]


def main(argv=None):
    ap = argparse.ArgumentParser(description='Pilot gate for the live mode (PLAN v3 4.8, DM3): seven rules, see the module docstring.')
    ap.add_argument('--base', default='origin/main', help='diff base for the changed paths (default origin/main)')
    ap.add_argument('--main-ref', default='origin/main', help='the main tree for rule 6 (default origin/main)')
    ap.add_argument('--main-branch', default='main')
    ap.add_argument('--target', default=None, help='branch the change goes to (default: GITHUB_BASE_REF, GITHUB_REF_NAME, current branch)')
    ap.add_argument('--head-ref', default=None, help='branch the change comes from (default: GITHUB_HEAD_REF, current branch)')
    ap.add_argument('--today', default=None, help='YYYY-MM-DD, for tests (default: today in Europe/Amsterdam)')
    ap.add_argument('--bundle', default=None, help='deploy bundle folder for rule 6')
    ap.add_argument('--repo', default=None)
    a = ap.parse_args(argv)
    env = os.environ
    try:
        repo = a.repo or git(os.getcwd(), 'rev-parse', '--show-toplevel').strip()
        git(repo, 'rev-parse', '--verify', a.base + '^{commit}')
        branch = current_branch(repo)
        target = short_ref(a.target or env.get('GITHUB_BASE_REF') or env.get('GITHUB_REF_NAME') or env.get('GITHUB_REF') or branch)
        head_ref = short_ref(a.head_ref or env.get('GITHUB_HEAD_REF') or (env.get('GITHUB_REF_NAME') if not env.get('GITHUB_BASE_REF') else '') or branch)
        try:
            today = datetime.date.fromisoformat(a.today) if a.today else today_nl()
        except ValueError:
            print('pilotpoort: --today moet JJJJ-MM-DD zijn', file=sys.stderr)
            return 2
        if a.bundle:
            git(repo, 'rev-parse', '--verify', a.main_ref + '^{commit}')
        ctx = {'base': a.base, 'main_ref': a.main_ref, 'main_branch': a.main_branch, 'target': target, 'head_ref': head_ref,
               'today': today, 'bundle': os.path.abspath(a.bundle) if a.bundle else None,
               'changed': padbewaker.changed_paths(repo, a.base)}
        results = [(n, title, fn(repo, ctx)) for n, title, fn in RULES]
    except RuntimeError as e:
        print('pilotpoort: ' + str(e), file=sys.stderr)
        return 2
    print('pilotpoort: doel ' + (target or '?') + ', bron ' + (head_ref or '?') + ', datum ' + today.isoformat() + ', basis ' + a.base)
    failed = False
    for n, title, (status, detail) in results:
        if status == 'FOUT':
            failed = True
            print('  regel ' + str(n) + ' (' + title + '): FOUT')
            for d in detail:
                print('  regel ' + str(n) + ': ' + d, file=sys.stderr)
        else:
            print('  regel ' + str(n) + ' (' + title + '): ' + status + ' (' + detail + ')')
    print('pilotpoort: ' + ('FOUT' if failed else 'in orde'))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
