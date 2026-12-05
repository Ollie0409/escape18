#!/usr/bin/env python3
"""Static link check (lesson factory, 5 Dec 2026): every relative href and src in the HTML markup of the site points to a file that exists
in the repository. Script and style contents are skipped (links built at runtime are checked by the e2e link specs), as are external
addresses (http, https, mailto, tel), anchors on the same page, data: and javascript: URLs, and anything with a template marker.
Usage: python3 tools/lesfabriek/linkcheck.py [repo]  (default: the repository that contains this file). Exit 1 on any broken link."""
import os, re, sys, html
from urllib.parse import unquote, urlsplit

ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SKIP_DIRS = {'.git', 'node_modules', 'tools', 'tests', 'test-results', 'playwright-report'}
ATTR = re.compile(r'\s(?:href|src)="([^"]*)"')
STRIP = re.compile(r'<(script|style)\b[^>]*>.*?</\1>|<!--.*?-->', re.S | re.I)


def pages():
    for d, dirs, files in os.walk(ROOT):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for f in files:
            if f.endswith('.html'):
                yield os.path.join(d, f)


def target_ok(page, url):
    u = html.unescape(url).strip()
    if not u or u.startswith(('#', 'http://', 'https://', 'mailto:', 'tel:', 'data:', 'javascript:', '//')) or '${' in u or '{{' in u:
        return True
    p = unquote(urlsplit(u).path)
    if not p:
        return True
    if p == '/escape18' or p.startswith('/escape18/'):  # GitHub Pages serves the repository under /escape18/
        p = p[len('/escape18'):] or '/'
    t = os.path.normpath(os.path.join(ROOT, p.lstrip('/')) if p.startswith('/') else os.path.join(os.path.dirname(page), p))
    if p.endswith('/') or os.path.isdir(t):
        t = os.path.join(t, 'index.html')
    return os.path.exists(t)


def main():
    bad, n = [], 0
    for f in pages():
        s = STRIP.sub(' ', open(f, encoding='utf-8', errors='replace').read())
        for url in ATTR.findall(s):
            n += 1
            if not target_ok(f, url):
                bad.append(f'{os.path.relpath(f, ROOT)} -> {url}')
    for b in bad:
        print('BROKEN', b)
    print(f'{n} links checked, {len(bad)} broken')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
