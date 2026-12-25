#!/usr/bin/env python3
"""build_all.py [--out DIR] [--verify[=LIVE_DIR]] [page ...]

Rebuild shared-engine lesson pages from factory/src:
  src/engine/<variant>.html + src/lesdata/<page>.json (+ src/pages.json) -> DIR/<page>/index.html
DIR defaults to the repository root (two folders up from this file). Pages are given as site paths (verzekerd, en/verzekerd,
g/rotterdam/verzekerd; a trailing /index.html or the lesdata name en__verzekerd also works);
no pages = every page in src/pages.json.
--verify compares every built file byte for byte with LIVE_DIR/<page>/index.html
(default: the repository root) and exits 1 on any difference. With --verify and no --out, the pages are built in a
temporary folder, so the check never writes into the repository.

E18_BUILD version: the live version from src/pages.json while the lesson data is unchanged
(same sha1 as at extraction); after a content change it becomes <slug>-<YYYYMMDD>-<sha1[:7]>.

Reserve address (Verzekerd v1.2, concept-afwijking 8, 19 Dec 2026): an entry with "reserve": "<version>" in src/pages.json is an older
lesson version kept on its own address (like route-18-v11/, but without a frozen copy of the engine). The page gets a robots noindex
line before the CSP line and " · reserve versie <version>" in its <title>; nothing else changes. The version in its events is computed
from the engine file as it is (the two lines are not engine code), so it equals the version that lesson had on main.
"""
import sys, os, re, json, hashlib, base64, html, time

F = os.path.dirname(os.path.abspath(__file__))
SRC = f'{F}/src'
MARKER = 'window.E18_LESSON='
PH = {'lesson': '@@E18_LESSON@@', 'desc': '@@E18_DESC@@', 'title': '@@E18_TITLE@@',
      'build': '@@E18_BUILD@@', 'csp': '@@E18_CSP@@'}
PH_COUNT = {'lesson': 1, 'desc': 1, 'title': 2, 'build': 1, 'csp': 1}
DEFAULT_OUT = os.path.dirname(os.path.dirname(F))  # repository root (tools/lesfabriek -> repo)
DEFAULT_LIVE = DEFAULT_OUT


def serialize(lesson):
    """The live blob format: compact JSON, UTF-8, '<' written as \\u003c (keeps </script> out)."""
    return json.dumps(lesson, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


def page_key(page):
    return page.replace('/', '__')


def norm_page(p):
    p = p.strip().removeprefix('./').removesuffix('index.html').strip('/')
    return p.replace('__', '/')


# Age-neutral audience line (11 Dec 2026): the hub text names who the lessons are for, per lesson level (lessons.json leerjaren).
# Pages not listed (route-18, verzekerd: pilot lessons in #124) keep the template text until #124 is merged.
_VO, _MBO, _MIX = ('Leerlingen uit de bovenbouw', 'Pupils in the upper years of secondary school'), \
    ('Studenten in het mbo', 'Students in vocational education (mbo)'), \
    ('Leerlingen en studenten van ongeveer 15 tot 20 jaar', 'Pupils and students aged about 15 to 20')
AUDIENCE = {}
for _p in ('belasting-terug', 'eerste-bijbaan', 'op-kamers', 'studiefinanciering', 'en/belasting-terug', 'en/verzekerd', 'en/eerste-bijbaan',
           'en/op-kamers', 'en/studiefinanciering', 'g/rotterdam/verzekerd', 'g/rotterdam/op-kamers'):
    AUDIENCE[_p] = _VO
for _p in ('studiefinanciering-mbo', 'g/rotterdam/studiefinanciering-mbo', 'veilig-op-stage'):
    AUDIENCE[_p] = _MBO
for _p in ('eerste-bijbaan-mbo', 'g/rotterdam/eerste-bijbaan-mbo', 'rekening-blijft-liggen', 'en/rekening-blijft-liggen', 'g/rotterdam/rekening-blijft-liggen',
           'je-eerste-stem', 'zorgpremie-achterstand', 'lenen-en-rood-staan', 'huurder-rechten', 'toeslag-terugbetalen', 'studieschuld',
           'werk-rechten', 'maandbudget', 'bankzaken', 'kopen-onder-druk', 'je-eerste-contract', 'nu-kopen-later-betalen', 'samenwonen',
           'mag-ik-werken', 'je-eerste-papieren', 'werkproef-1'):
    AUDIENCE[_p] = _MIX
# Trein na de pilot: de gemeten lessen en hun reserveadressen houden hun oude doelgroepregel (andere paginabytes zouden de buildcode wijzigen).
for _p in ('route-18', 'route-18-cycli', 'verzekerd', 'route-18-v11', 'verzekerd-v11'):
    AUDIENCE.pop(_p, None)
_OLD_NL = ('Leerlingen uit de bovenbouw oefenen', 'Leerlingen van 16 tot 18 jaar oefenen')
_OLD_EN = ('Pupils in the upper years of secondary school practise', 'Pupils aged 16 to 18 practise')


def audience(html_text, page):
    a = AUDIENCE.get(page)
    if not a:
        return html_text
    for o in _OLD_NL: html_text = html_text.replace(o, a[0] + ' oefenen')
    for o in _OLD_EN: html_text = html_text.replace(o, a[1] + ' practise')
    return html_text


def manifest():
    return json.load(open(f'{SRC}/pages.json', encoding='utf-8'))


def version_for(lesson, entry=None, engine_sha=None):
    """Pilot 4 Dec 2026 (overzichtschat 19:25): the version in every event names the lesson data AND the engine, so results can be
    compared per version: <slug>-<date>-<data sha7>-e<engine sha6> (backend VERSION_RE: [A-Za-z0-9._-]{1,60}). Stable across
    rebuilds: src/pages.json keeps build, data_sha1 and engine_sha1 (main() writes them back when they change)."""
    blob = serialize(lesson)
    sha = hashlib.sha1(blob.encode('utf-8')).hexdigest()
    want = f"{lesson['slug']}-v{lesson['lessonVersion']}-" if lesson.get('lessonVersion') else ''
    if entry and entry.get('data_sha1') == sha and (engine_sha is None or entry.get('engine_sha1') == engine_sha) and str(entry.get('build', '')).startswith(want):
        return entry['build'], False
    if lesson.get('lessonVersion'):  # pilot P1 (R5 2.1): <slug>-v<lessonVersion>-<date of that version>-<hash of data and engine>
        day = str(((lesson.get('changes') or [{}])[-1]).get('date') or time.strftime('%Y-%m-%d')).replace('-', '')
        both = hashlib.sha1((sha + (engine_sha or '')).encode()).hexdigest()
        return f"{lesson['slug']}-v{lesson['lessonVersion']}-{day}-{both[:7]}", True
    return f"{lesson['slug']}-{time.strftime('%Y%m%d')}-{sha[:7]}" + (f'-e{engine_sha[:6]}' if engine_sha else ''), True


def render(template, lesson, version, page=None):
    template = audience(template, page)
    for k, n in PH_COUNT.items():
        c = template.count(PH[k])
        assert c == n, f'template has {c}x {PH[k]}, expected {n}'
    esc = lambda t: html.escape(t, quote=True)
    vals = {'LESSON': serialize(lesson), 'DESC': esc(lesson['lead']), 'TITLE': esc(lesson['title']), 'BUILD': version}
    s = re.sub(r'@@E18_(LESSON|DESC|TITLE|BUILD)@@', lambda m: vals[m.group(1)], template)
    mi = s.index(MARKER)
    st = s.rfind('<script>', 0, mi) + len('<script>')
    en = s.index('</script>', mi)
    ci = s.index(PH['csp'])
    assert ci < st, 'CSP placeholder must sit before the lesson script'
    h = base64.b64encode(hashlib.sha256(s[st:en].encode('utf-8')).digest()).decode()
    return s[:ci] + h + s[ci + len(PH['csp']):]


def reserve_page(template, version):
    """An older version on its own address: noindex, and the version in the title (see the docstring)."""
    i = template.rindex('\n', 0, template.index('http-equiv="Content-Security-Policy"')) + 1
    t = template[:i] + '<meta name="robots" content="noindex">\n' + template[i:]
    a = '<title>@@E18_TITLE@@ · Escape 18</title>'
    assert t.count(a) == 1, 'reserve: the engine has no plain title line'
    return t.replace(a, f'<title>@@E18_TITLE@@ · reserve versie {version} · Escape 18</title>')
def with_edition(template, gid):
    ed = json.load(open(f'{SRC}/gemeenten/{gid}.json', encoding='utf-8'))['edition']
    lines = template.split('\n')
    hit = [i for i, l in enumerate(lines) if l.startswith('window.E18_EDITION=')]
    meta = [i for i, l in enumerate(lines) if l.startswith('<meta name="e18-edition" content="')]
    assert len(hit) == 1 and len(meta) == 1, 'edition template needs one E18_EDITION line and one e18-edition meta'
    lines[hit[0]] = 'window.E18_EDITION=' + serialize(ed) + ';'
    lines[meta[0]] = f'<meta name="e18-edition" content="{gid}">'
    return '\n'.join(lines)


def build_page(page, out_dir=DEFAULT_OUT, man=None, site_root=None):
    man = man or manifest()
    page = norm_page(page)
    entry = man[page]
    lesson = json.load(open(f'{SRC}/lesdata/{page_key(page)}.json', encoding='utf-8'))
    template = open(f"{SRC}/engine/{entry['engine']}", encoding='utf-8', newline='').read()
    if entry.get('edition'):  # gemeente-editie from src/gemeenten/<id>.json (gemeente.py): its help card replaces the one in the template
        template = with_edition(template, entry['edition'])
    esha = hashlib.sha1(audience(template, page).encode('utf-8')).hexdigest()  # equals the engine file when no audience text applies
    if entry.get('reserve'):
        template = reserve_page(template, entry['reserve'])
    version, changed = version_for(lesson, entry, esha)
    if changed:
        print(f'note: {page}: lesson data or engine changed, E18_BUILD -> {version}', file=sys.stderr)
        entry.update(build=version, data_sha1=hashlib.sha1(serialize(lesson).encode('utf-8')).hexdigest(), engine_sha1=esha)
        man['_dirty'] = True
    out = f'{out_dir}/{page}/index.html'
    os.makedirs(os.path.dirname(out), exist_ok=True)
    html_out = render(template, lesson, version, page)
    if '/' not in page and os.path.exists(f'{site_root or out_dir}/les/{page}.html') and '<link rel="canonical"' not in html_out:  # audit 4 Dec block 2: canonical to the les page
        i = html_out.index('\n', html_out.index('<meta name="description"')) + 1
        html_out = html_out[:i] + f'<link rel="canonical" href="https://ollie0409.github.io/escape18/les/{page}.html">\n' + html_out[i:]
    # Techniek 4 and 8 (audit 7 Dec 2026): an English lesson page en/<slug>/ has no English landing page, so it is its own canonical, with absolute
    # hreflang nl, en and x-default back to the Dutch landing page les/<slug>.html (which lists this page as its en partner since PR #98).
    parts = page.split('/')
    if len(parts) == 2 and parts[0] == 'en' and os.path.exists(f'{site_root or out_dir}/les/{parts[1]}.html') and '<link rel="canonical"' not in html_out:
        B, slug = 'https://ollie0409.github.io/escape18/', parts[1]
        i = html_out.index('\n', html_out.index('<meta name="description"')) + 1
        html_out = html_out[:i] + (f'<link rel="canonical" href="{B}en/{slug}/">\n<link rel="alternate" hreflang="nl" href="{B}les/{slug}.html">\n'
                                   f'<link rel="alternate" hreflang="en" href="{B}en/{slug}/">\n<link rel="alternate" hreflang="x-default" href="{B}les/{slug}.html">\n') + html_out[i:]
    open(out, 'w', encoding='utf-8', newline='').write(html_out)
    return out


def main(argv):
    out_dir, live, pages, out_given = DEFAULT_OUT, None, [], False
    it = iter(argv)
    for a in it:
        if a == '--out':
            out_dir = next(it); out_given = True
        elif a == '--verify':
            live = DEFAULT_LIVE
        elif a.startswith('--verify='):
            live = a.split('=', 1)[1]
        elif a in ('-h', '--help'):
            sys.exit(__doc__)
        else:
            pages.append(a)
    man = manifest()
    pages = [norm_page(p) for p in pages] or sorted(man)
    unknown = [p for p in pages if p not in man]
    if unknown:
        sys.exit(f'not in src/pages.json: {unknown}')
    if live and not out_given:  # check only: build in a temporary folder, never write into the repository
        import tempfile
        out_dir = tempfile.mkdtemp(prefix='e18build-')
    bad = 0
    for p in pages:
        out = build_page(p, out_dir, man, site_root=live)
        if live:
            same = open(out, 'rb').read() == open(f'{live}/{p}/index.html', 'rb').read()
            bad += not same
            print(('OK   ' if same else 'DIFF ') + out)
        else:
            print(out)
    if man.pop('_dirty', False) and not live:  # keep the versions stable for the next rebuild (never in a check)
        open(f'{SRC}/pages.json', 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, indent=1) + '\n')
    if live:
        print(f'{len(pages) - bad}/{len(pages)} byte-identical to {live}')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
