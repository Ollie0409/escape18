#!/usr/bin/env python3
"""Check the external (http/https) links in the site's HTML pages.

Standard library only. HEAD first, GET as fallback. Prints a clear list of broken links and, when
GITHUB_STEP_SUMMARY is set, writes the same list as a job summary. Always exits 0, so it never blocks.

Usage: python3 tools/check_links.py [--root DIR] [--timeout SECONDS] [--workers N]
"""
import argparse, os, re, socket, sys, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path

SKIP_DIRS = {'.git', '.github', 'node_modules', 'tests', 'backend', 'tools', 'docs', 'specs'}
# Hosts that block automated requests or only answer a real browser; a failure there says nothing.
SKIP_HOSTS = {'script.google.com', 'script.googleusercontent.com', 'localhost', '127.0.0.1', 'www.w3.org', 'schema.org'}
UA = 'Mozilla/5.0 (compatible; escape18-linkcheck/1.0; +https://ollie0409.github.io/escape18/)'


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = set()

    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style'):
            return
        for k, v in attrs:
            if k in ('href', 'src') and v and re.match(r'https?://', v):
                self.urls.add(v.split('#')[0])


def collect(root):
    found = {}
    for p in sorted(Path(root).rglob('*.html')):
        if SKIP_DIRS & set(p.relative_to(root).parts[:-1]):
            continue
        parser = Links()
        try:
            parser.feed(p.read_text(encoding='utf-8', errors='replace'))
        except Exception as e:  # a page that cannot be parsed must not stop the run
            print(f'warning: cannot parse {p}: {e}', file=sys.stderr)
            continue
        for u in parser.urls:
            host = re.sub(r'^https?://([^/:?#]+).*$', r'\1', u).lower()
            if host in SKIP_HOSTS or not u:
                continue
            found.setdefault(u, []).append(str(p.relative_to(root)))
    return found


def probe(url, timeout):
    """Return None when the link works, else a short reason."""
    last = ''
    for method in ('HEAD', 'GET'):
        req = urllib.request.Request(url, method=method, headers={'User-Agent': UA, 'Accept': '*/*'})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                if r.status < 400:
                    return None
                last = f'HTTP {r.status}'
        except urllib.error.HTTPError as e:
            last = f'HTTP {e.code}'
            if e.code in (401, 403, 429) and method == 'GET':
                return None  # reachable but refuses robots; not a dead link
        except (urllib.error.URLError, socket.timeout, TimeoutError, ConnectionError, ValueError) as e:
            last = f'{type(getattr(e, "reason", e)).__name__}: {getattr(e, "reason", e)}'
    return last


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    ap.add_argument('--timeout', type=float, default=15)
    ap.add_argument('--workers', type=int, default=8)
    a = ap.parse_args()
    found = collect(os.path.abspath(a.root))
    print(f'{len(found)} unique external links found')
    with ThreadPoolExecutor(a.workers) as ex:
        results = list(ex.map(lambda u: (u, probe(u, a.timeout)), sorted(found)))
    broken = [(u, why) for u, why in results if why]
    lines = [f'## Link check: {len(found)} external links, {len(broken)} broken', '']
    for u, why in broken:
        lines.append(f'- {u} ({why}) on: {", ".join(sorted(set(found[u]))[:5])}')
    if not broken:
        lines.append('All external links answered.')
    text = '\n'.join(lines)
    print(text)
    summary = os.environ.get('GITHUB_STEP_SUMMARY')
    if summary:
        with open(summary, 'a', encoding='utf-8') as f:
            f.write(text + '\n')
    return 0  # never blocks


if __name__ == '__main__':
    sys.exit(main())
