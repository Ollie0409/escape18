#!/usr/bin/env python3
"""de_losseles.py <slug> <out.html>: a German demo lesson as one file that a reader opens from disk, without a website.

The lesson page is already self-contained apart from ../config.js. That goes out (the lesson sends nothing), the CSP allows no connection at
all, and the relative links are turned into something that works next to the file: the teacher sheet points at the PDF in the reading kit,
the privacy draft (not in the kit) goes nowhere and the home link reloads the file.
The name of a person in unused text tables of the engine is taken out. Changed inline scripts get a new CSP hash. Not for classes: pairs cannot join it."""
import base64, hashlib, json, os, re, sys, urllib.parse
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def sha(x):
    return "'sha256-" + base64.b64encode(hashlib.sha256(x.encode('utf-8')).digest()).decode() + "'"


def main(slug, out):
    s = open(f'{REPO}/{slug}/index.html', encoding='utf-8').read()
    title = json.load(open(f'{REPO}/tools/lesfabriek/src/lesdata/{slug}.json', encoding='utf-8'))['title']
    s, n = re.subn(r'<script src="\.\./config\.js"></script>\n?', '', s)
    assert n == 1, f'config.js {n}x'
    s, n = re.subn(r"connect-src https://script\.google\.com https://script\.googleusercontent\.com", "connect-src 'none'", s)
    assert n == 1, f'connect-src {n}x'
    s, n = re.subn(r"script-src 'self' ", 'script-src ', s, count=1)
    assert n == 1, f'script-src {n}x'
    scripts = re.findall(r'<script>(.*?)</script>', s, re.S)
    for old in scripts:
        new = old.replace("'lehrkraefteblatt.pdf'", "'" + urllib.parse.quote(f'Lehrkräfteblatt {title}.pdf') + "'")
        new = new.replace("'../de-akte-azubi/datenschutz.html'", "'#datenschutz-entwurf'").replace('href="./"', 'href=""')  # from disk './' is the folder
        new = re.sub(r'\bOlivier( Runge)?\b', 'Escape 18', new)
        if new != old:
            assert s.count(sha(old)) == 1, 'CSP hash of a changed script not found'
            s = s.replace(sha(old), sha(new)).replace(old, new)
    s = s.replace('href="./"', 'href=""')
    assert 'Olivier' not in s
    assert "'../de-akte-azubi/" not in s and 'noindex' in s[:6000] and '@gmail.com"' not in s
    open(out, 'w', encoding='utf-8').write(s)
    print(out, len(s))


if __name__ == '__main__':
    main(*sys.argv[1:3])
