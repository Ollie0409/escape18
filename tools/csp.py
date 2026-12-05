#!/usr/bin/env python3
"""CSP check and fix for pages with a Content-Security-Policy meta tag (lesson factory, 4-5 Dec 2026).

  python3 tools/csp.py FILE...            check: every inline <script> and <style> is allowed by its sha256 hash (or by
                                          'unsafe-inline'); prints OK/BAD per file, exit 1 on any BAD or missing CSP.
  python3 tools/csp.py --write FILE...    set the hashes of script-src and style-src to exactly the inline blocks of the page
                                          (other sources such as 'self' stay); a page without a CSP gets the --policy below.
  --policy "..."                          policy for pages without a CSP when writing (default: DEFAULT_POLICY).

Inline style="" attributes and inline event handlers are not hashed; a page that needs them must allow them itself."""
import sys, re, hashlib, base64, html

DEFAULT_POLICY = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self' data:; "
                  "connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'")
META_RE = re.compile(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)">')


def inline_blocks(s, tag):
    out = []
    for a, body in re.findall(r'<%s(\s[^>]*)?>(.*?)</%s>' % (tag, tag), s, re.S):
        if tag == 'script' and a and ('src=' in a or re.search(r'type="(?!text/javascript|module)', a)):
            continue
        out.append("'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'")
    return out


def parse(csp):
    return [(p.split()[0], p.split()[1:]) for p in csp.split(';') if p.strip()]


def check(f):
    s = open(f, encoding='utf-8').read()
    m = META_RE.search(s)
    if not m:
        return 'SKIP', ['no csp']
    d = dict(parse(html.unescape(m.group(1))))
    probs = []
    for tag, key in (('script', 'script-src'), ('style', 'style-src')):
        src = d.get(key, d.get('default-src', []))
        if "'unsafe-inline'" in src:
            continue
        probs += [f'{tag} {h[:20]}' for h in inline_blocks(s, tag) if h not in src]
    return ('BAD', probs) if probs else ('OK', [])


def write(f, policy=DEFAULT_POLICY):
    s = open(f, encoding='utf-8').read()
    m = META_RE.search(s)
    dirs = parse(html.unescape(m.group(1)) if m else policy)
    out = []
    for name, vals in dirs:
        tag = {'script-src': 'script', 'style-src': 'style'}.get(name)
        if tag and "'unsafe-inline'" not in vals:
            vals = [v for v in vals if not v.startswith("'sha256-")] + list(dict.fromkeys(inline_blocks(s, tag)))
        out.append(' '.join([name] + vals))
    meta = '<meta http-equiv="Content-Security-Policy" content="%s">' % html.escape('; '.join(out), quote=True).replace('&#x27;', "'")
    if m:
        s = s[:m.start()] + meta + s[m.end():]
    else:
        i = s.index('<meta name="viewport"') if '<meta name="viewport"' in s else s.index('<head>') + len('<head>')
        j = s.index('>', i) + 1 if '<meta name="viewport"' in s else i
        s = s[:j] + '\n' + meta + s[j:]
    open(f, 'w', encoding='utf-8').write(s)
    return check(f)


def main(argv):
    mode, policy, files = 'check', DEFAULT_POLICY, []
    it = iter(argv)
    for a in it:
        if a == '--write':
            mode = 'write'
        elif a == '--policy':
            policy = next(it)
        else:
            files.append(a)
    bad = 0
    for f in files:
        st, probs = write(f, policy) if mode == 'write' else check(f)
        bad += st != 'OK'
        print(st, f, probs[:3] if probs else '')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
