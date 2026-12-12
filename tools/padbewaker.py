#!/usr/bin/env python3
"""Path guard for the live mode (wedstrijdmodus) branch: fail when a change touches paths this work must never touch.

Compares the branch to its base (default origin/main): committed changes (git diff --name-only BASE...HEAD), plus the working
tree (staged, unstaged and untracked files). Exit 0 = clean, 1 = forbidden paths changed (listed on stderr), 2 = git error.

Forbidden:
  - lesson folders: every top-level folder named by a slug in lessons.json, platform/catalog.json or live/catalog.json (on the
    base or in the working tree), plus every top-level folder whose index.html is an escape lesson (contains the engine event
    'pupil_feedback')
  - les/ (teacher lesson pages), the root config.js, platform/ (the pilot platform; the live mode keeps its own copy in live/),
    backend/, tools/lesfabriek/src/
These are the protected paths of PLAN v3 4.8 rule 2. tools/pilotpoort.py uses forbidden() and lesson_dirs() from here.

Usage: python3 tools/padbewaker.py [--base origin/main] [--repo PATH]
"""
import argparse
import json
import os
import subprocess
import sys

FIXED_PREFIXES = ('les/', 'platform/', 'backend/', 'tools/lesfabriek/src/')
FIXED_FILES = ('config.js',)
LESSON_MARKER = 'pupil_feedback'
CATALOGS = ('lessons.json', 'platform/catalog.json', 'live/catalog.json')


def git(repo, *args, check=True):
    r = subprocess.run(['git', '-C', repo] + list(args), capture_output=True, text=True)
    if check and r.returncode != 0:
        raise RuntimeError('git ' + ' '.join(args) + ': ' + (r.stderr.strip() or 'exit ' + str(r.returncode)))
    return r.stdout


def lines(s):
    return [x for x in s.splitlines() if x.strip()]


def slugs_from(text, key='lessons'):
    try:
        data = json.loads(text)
    except (ValueError, TypeError):
        return set()
    out = set()
    for l in (data.get(key) or []) if isinstance(data, dict) else []:
        if isinstance(l, dict) and isinstance(l.get('slug'), str) and l['slug'] and '/' not in l['slug']:
            out.add(l['slug'])
    return out


def read_base(repo, base, path):
    r = subprocess.run(['git', '-C', repo, 'show', base + ':' + path], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def read_work(repo, path):
    try:
        with open(os.path.join(repo, path), encoding='utf-8') as f:
            return f.read()
    except OSError:
        return None


def lesson_dirs(repo, base):
    dirs = set()
    for path in CATALOGS:
        for text in (read_base(repo, base, path), read_work(repo, path)):
            if text:
                dirs |= slugs_from(text)
    # Top-level folders whose index.html is a lesson page (on the base or in the working tree).
    tops = set(x.rstrip('/') for x in lines(git(repo, 'ls-tree', '--name-only', '-d', base, check=False)))
    tops |= set(d for d in os.listdir(repo) if os.path.isdir(os.path.join(repo, d)) and not d.startswith('.'))
    for d in tops:
        for text in (read_base(repo, base, d + '/index.html'), read_work(repo, d + '/index.html')):
            if text and LESSON_MARKER in text:
                dirs.add(d)
                break
    dirs -= {'platform', 'live', 'relay'}
    return dirs


def changed_paths(repo, base):
    paths = set(lines(git(repo, 'diff', '--name-only', '--no-renames', base + '...HEAD')))
    paths |= set(lines(git(repo, 'diff', '--name-only', '--no-renames', 'HEAD')))            # staged + unstaged
    paths |= set(lines(git(repo, 'ls-files', '--others', '--exclude-standard')))  # untracked
    return paths


def forbidden(paths, lessons):
    bad = []
    for p in sorted(paths):
        top = p.split('/', 1)[0]
        if p in FIXED_FILES or p.startswith(FIXED_PREFIXES) or ('/' in p and top in lessons):
            bad.append(p)
    return bad


def main(argv=None):
    ap = argparse.ArgumentParser(description='Fail when the branch changes lesson folders, les/, root config.js, platform/, backend/ or tools/lesfabriek/src/.')
    ap.add_argument('--base', default='origin/main')
    ap.add_argument('--repo', default=None)
    a = ap.parse_args(argv)
    try:
        repo = a.repo or git(os.getcwd(), 'rev-parse', '--show-toplevel').strip()
        git(repo, 'rev-parse', '--verify', a.base + '^{commit}')
        paths = changed_paths(repo, a.base)
        bad = forbidden(paths, lesson_dirs(repo, a.base))
    except RuntimeError as e:
        print('padbewaker: ' + str(e), file=sys.stderr)
        return 2
    if bad:
        print('padbewaker: verboden paden gewijzigd t.o.v. ' + a.base + ':', file=sys.stderr)
        for p in bad:
            print('  ' + p, file=sys.stderr)
        return 1
    print('padbewaker: in orde (' + str(len(paths)) + ' gewijzigde paden t.o.v. ' + a.base + ')')
    return 0


if __name__ == '__main__':
    sys.exit(main())
