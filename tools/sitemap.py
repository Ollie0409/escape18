#!/usr/bin/env python3
"""Set the <lastmod> of every URL in sitemap.xml to the date of the last git commit that touched the file behind that URL
(audit techniek-seo 14, 7 Dec 2026). The set of URLs is not changed: add or remove a <url> by hand, then run this.
Run from the repo root after committing the changes of a page:  python3 tools/sitemap.py   (a check without writing: --check)
URL to file: the site root and a folder URL (".../docenten/") map to index.html of that folder; every other URL to the file of that path.
The date is the committer date (UTC, YYYY-MM-DD) of the last commit that changed the file; a file that git does not know keeps its
old lastmod. Needs the full history (not a shallow clone)."""
import os, re, subprocess, sys

ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '.'
SITE = 'https://ollie0409.github.io/escape18/'
URL = re.compile(r'<url><loc>([^<]+)</loc><lastmod>([^<]*)</lastmod></url>')


def path_of(loc):
    assert loc.startswith(SITE), loc
    rel = loc[len(SITE):]
    if rel == '' or rel.endswith('/'): rel += 'index.html'
    return rel


def last_commit_date(rel):
    out = subprocess.run(['git', '-C', ROOT, 'log', '-1', '--format=%cd', '--date=format:%Y-%m-%d', '--', rel],
                         capture_output=True, text=True, check=True).stdout.strip()
    return out or None


def main():
    p = os.path.join(ROOT, 'sitemap.xml')
    s = open(p, encoding='utf-8').read()
    changed = []

    def fix(m):
        loc, old = m.group(1), m.group(2)
        new = last_commit_date(path_of(loc)) or old
        if new != old: changed.append(loc)
        return f'<url><loc>{loc}</loc><lastmod>{new}</lastmod></url>'
    t = URL.sub(fix, s)
    if '--check' in sys.argv:
        print(len(changed), 'lastmod values differ from git')
        sys.exit(1 if changed else 0)
    open(p, 'w', encoding='utf-8').write(t)
    print('sitemap.xml:', len(URL.findall(t)), 'urls,', len(changed), 'lastmod values changed')


if __name__ == '__main__':
    main()
