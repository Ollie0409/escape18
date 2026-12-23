#!/usr/bin/env python3
"""vl_losse_les.py <slug> <uit.html>: maak van een Vlaamse demoles een los bestand dat een lezer zonder website kan openen.

De lespagina is al zelfstandig; alleen ../config.js staat erbuiten. Die gaat eruit (de les stuurt niets) en de CSP staat geen enkele
verbinding meer toe. Zo kan een leerkracht de les spelen zonder dat er iets online staat. Niet voor klassen: duo's kunnen er niet samen in."""
import os, re, sys
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def main(slug, out):
    s = open(f'{REPO}/{slug}/index.html', encoding='utf-8').read()
    s, n = re.subn(r'<script src="\.\./config\.js"></script>\n?', '', s)
    assert n == 1, f'config.js {n}x'
    s, n = re.subn(r"connect-src https://script\.google\.com https://script\.googleusercontent\.com", "connect-src 'none'", s)
    assert n == 1, f'connect-src {n}x'
    s, n = re.subn(r"script-src 'self' ", 'script-src ', s, count=1)
    assert n == 1, f'script-src {n}x'
    assert 'noindex' in s[:6000] and '@gmail.com"' not in s
    open(out, 'w', encoding='utf-8').write(s)
    print(out, len(s))


if __name__ == '__main__':
    main(*sys.argv[1:3])
