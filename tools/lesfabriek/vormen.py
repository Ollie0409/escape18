#!/usr/bin/env python3
"""vormen.py: keep the interactive forms (Veeg, Tijdlijn, Schuif; concept-afwijking 11, 20 Dec 2026) equal in every engine template that uses them.

  python3 tools/lesfabriek/vormen.py check               every template in src/engine/ that has the begin markers holds exactly the source
                                                          blocks of src/vormen/ (vormen.js and vormen.css), and its CSP style-src hashes match
                                                          its inline <style> blocks; exit 1 on drift
  python3 tools/lesfabriek/vormen.py sync TEMPLATE...    put the source blocks into these templates (replace between the markers, or insert:
                                                          the CSS before the first </style>, the JS before the eindbaas section) and set the
                                                          style-src hashes of the template's CSP meta to its inline <style> blocks

The source lives in one place (src/vormen/); a template holds a copy, so the engine hash in the event version covers the forms and the page needs no
extra file or CSP source. A new lesson engine (for example zaken.html.tpl for vmbo and mbo) runs `sync` once and wires the views to its own state.
"""
import sys, os, re, hashlib, base64, glob

F = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(F, 'src', 'vormen')
ENG = os.path.join(F, 'src', 'engine')
FROZEN = {'route-18-cycli.html.tpl', 'route-18-cycli-v10.html.tpl'}  # afwijking 13: made from its own fixed base (tools/structuur-proef); it keeps the forms it was tested with
KINDS = {  # kind: (source file, begin marker, end marker, anchor to insert before)
    'css': ('vormen.css', '/* ===== E18 vormen v1 begin', '/* ===== E18 vormen v1 end ===== */\n', '</style>'),
    'js': ('vormen.js', '  // ===== E18 vormen v1 begin', '  // ===== E18 vormen v1 end =====\n', '  // ----- Route 18 v1.2 eindbaas'),
}


def source(kind):
    s = open(os.path.join(SRC, KINDS[kind][0]), encoding='utf-8').read()
    b, e = KINDS[kind][1], KINDS[kind][2]
    assert s.startswith(b) and s.endswith(e), f'{kind}: source must start with the begin marker and end with the end marker'
    return s


def block(s, kind):
    b, e = KINDS[kind][1], KINDS[kind][2]
    i = s.find(b)
    if i < 0:
        return None
    j = s.find(e, i)
    assert j > 0, f'{kind}: begin marker without end marker'
    return i, j + len(e)


def style_hashes(s):
    return ["'sha256-" + base64.b64encode(hashlib.sha256(x.encode('utf-8')).digest()).decode() + "'" for x in re.findall(r'<style>(.*?)</style>', s, re.S)]


def set_style_csp(s):
    m = re.search(r'(<meta http-equiv="Content-Security-Policy" content="[^"]*?style-src )([^;"]*)', s)
    if not m:
        return s
    keep = [v for v in m.group(2).split() if not v.startswith("'sha256-")]
    return s[:m.start(2)] + ' '.join(keep + style_hashes(s)) + s[m.end(2):]


def style_csp_ok(s):
    m = re.search(r'<meta http-equiv="Content-Security-Policy" content="[^"]*?style-src ([^;"]*)', s)
    return True if not m else sorted(v for v in m.group(1).split() if v.startswith("'sha256-")) == sorted(style_hashes(s))


def sync(path):
    s = open(path, encoding='utf-8').read()
    for kind in ('css', 'js'):
        src, at = source(kind), block(s, kind)
        if at:
            s = s[:at[0]] + src + s[at[1]:]
        else:
            anchor = KINDS[kind][3]
            i = s.find(anchor)
            assert i >= 0, f'{path}: no markers and no anchor {anchor!r} for {kind}'
            s = s[:i] + src + s[i:]
    s = set_style_csp(s)
    open(path, 'w', encoding='utf-8', newline='').write(s)
    return path


def check():
    bad, seen = [], 0
    for path in sorted(glob.glob(os.path.join(ENG, '*.tpl'))):
        s = open(path, encoding='utf-8').read()
        has = [k for k in KINDS if block(s, k)]
        if not has:
            continue
        seen += 1
        name = os.path.basename(path)
        for kind in () if name in FROZEN else KINDS:
            at = block(s, kind)
            if not at:
                bad.append(f'{name}: {kind} block missing')
            elif s[at[0]:at[1]] != source(kind):
                bad.append(f'{name}: {kind} block differs from src/vormen/{KINDS[kind][0]} (run vormen.py sync {name})')
        if not style_csp_ok(s):
            bad.append(f'{name}: CSP style-src hashes do not match the inline <style> blocks')
    for b in bad:
        print('BAD', b)
    print(f'vormen: {seen} template(s) with the forms, {"OK" if not bad else str(len(bad)) + " problem(s)"}')
    return 1 if bad else 0


def main(argv):
    if not argv or argv[0] not in ('check', 'sync'):
        print(__doc__)
        return 2
    if argv[0] == 'check':
        return check()
    for t in argv[1:]:
        p = t if os.path.exists(t) else os.path.join(ENG, t)
        print('synced', sync(p))
    return check()


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
