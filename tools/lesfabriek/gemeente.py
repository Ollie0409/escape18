#!/usr/bin/env python3
"""gemeente.py <id> [--check]: build a gemeente-editie (werkorder lesfabriek deel 2, item 3) from one file, src/gemeenten/<id>.json.

That file holds the help card (key "edition", the same JSON as window.E18_EDITION in g/rotterdam), the lessons of the edition and,
per lesson, the few local texts ("local": text replacements, sources to drop or add, extra source ids per question). The lesson data
of g/<id>/<slug> is always the national lesson src/lesdata/<slug>.json plus those local changes, so a fix in a national lesson
reaches every edition on the next run. The page uses the edition engine template named in the file; build_all.py puts the help
card of this file into it (pages.json entry "edition": "<id>"), so no template is copied per gemeente.

  python3 tools/lesfabriek/gemeente.py voorne-aan-zee          write src/lesdata/g__<id>__<slug>.json and the pages.json entries,
                                                               then build the pages (make.py build) into the repository
  python3 tools/lesfabriek/gemeente.py voorne-aan-zee --check  exit 1 if the stored lesson data differ from national + local
                                                               (make.py check runs this for every file in src/gemeenten)
Every edition stays "demo": true until there is an agreement with the gemeente; the card then says it is not commissioned.
g/rotterdam predates this file format and is not built from it."""
import sys, os, json, subprocess

F = os.path.dirname(os.path.abspath(__file__))
SRC = f'{F}/src'
sys.path.insert(0, F)
from build_all import serialize  # noqa: E402


def load(p):
    return json.load(open(p, encoding='utf-8'))


def derive(gid, slug, g):
    lesson = load(f'{SRC}/lesdata/{slug}.json')
    loc = g.get('local', {}).get(slug, {})
    s = json.dumps(lesson, ensure_ascii=False)
    for r in loc.get('replace', []):
        n = s.count(r['old'])
        assert n == r.get('count', 1), f'{gid}/{slug}: "{r["old"][:60]}" found {n}x, expected {r.get("count", 1)}x'
        s = s.replace(r['old'], r['new'])
    lesson = json.loads(s)
    v = lesson.get('variant', 'basis')
    lesson['variant'] = f'g-{gid}' if v == 'basis' else f'{v}_g-{gid}'
    for k in loc.get('dropSources', []):
        del lesson['sources'][k]
    lesson['sources'].update(loc.get('sources', {}))
    for path, ids in loc.get('addSources', {}).items():  # "rooms.3.questions.2": ["gemIdo"]
        node = lesson
        for part in path.split('.'):
            node = node[int(part)] if part.isdigit() else node[part]
        node.setdefault('sources', []).extend(ids)
    for sid in [x for room in lesson.get('rooms', []) for q in room.get('questions', []) for x in q.get('sources', [])]:
        assert sid in lesson['sources'], f'{gid}/{slug}: source {sid} used but not defined'
    return lesson


def main(argv):
    if not argv or argv[0] in ('-h', '--help'):
        sys.exit(__doc__)
    gid, check = argv[0], '--check' in argv
    g = load(f'{SRC}/gemeenten/{gid}.json')
    assert g['edition']['edition'] == gid, f'edition id in the file is not {gid}'
    assert g['edition'].get('demo') is True or g['edition'].get('funded') is True, 'demo stays true until there is an agreement'
    man = load(f'{SRC}/pages.json')
    bad, pages = 0, []
    for slug in g['lessons']:
        page, key = f'g/{gid}/{slug}', f'g__{gid}__{slug}'
        want = derive(gid, slug, g)
        out = f'{SRC}/lesdata/{key}.json'
        have = load(out) if os.path.exists(out) else None
        if check:
            same = have == want and man.get(page, {}).get('edition') == gid
            bad += not same
            print(('OK   ' if same else 'DIFF ') + page)
            continue
        if have != want:
            open(out, 'w', encoding='utf-8').write(json.dumps(want, ensure_ascii=False, indent=4) + '\n')
        man.setdefault(page, {}).update(engine=g['template'], edition=gid)
        pages.append(page)
    if check:
        return 1 if bad else 0
    open(f'{SRC}/pages.json', 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, indent=1) + '\n')
    return subprocess.run([sys.executable, f'{F}/make.py', 'build'] + pages).returncode


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
