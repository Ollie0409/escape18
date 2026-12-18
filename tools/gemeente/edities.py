#!/usr/bin/env python3
"""edities.py: a local edition for a municipality as a repeatable job (7 Dec 2026 plan, built 8 Dec 2026).

This reuses the mechanism of tools/lesfabriek (gemeente.py, build_all.py, src/gemeenten/<id>.json). It adds the research file per
municipality, a validation, the demo pages around the lessons and the one-page proposal (voorstel) as PDF.

  python3 tools/gemeente/edities.py new <id> "<Naam>" <https://www.gemeente.nl/>   start a data file (no help items yet)
  python3 tools/gemeente/edities.py build <id> [<id> ...]                          validate, then build everything for these
  python3 tools/gemeente/edities.py build --all                                    the same for every file in tools/gemeente/data
  python3 tools/gemeente/edities.py check [--all | <id> ...]                       validate and check that the generated files are
                                                                                   present and up to date; writes nothing

What "build" makes per municipality (all noindex, linked from nowhere, not in the sitemap):
  tools/lesfabriek/src/gemeenten/<id>.json   copy of tools/gemeente/data/<id>.json (the schema of src/gemeenten/voorne-aan-zee.json)
  g/<id>/<lesson>/index.html                 the five lessons with the help card (via tools/lesfabriek/gemeente.py)
  g/<id>/18-check/index.html                 the 18-check with the help of this municipality (made from 18-check.html, which is not changed)
  g/<id>/index.html                          overview page with the demo links and the sources
  tools/gemeente/voorstellen/<id>.pdf        one A4: what the local edition is, what the municipality gets, demo link, price tier by population
Needs Python Playwright with Chrome (html2pdf.py) and qpdf for the PDF; use --no-pdf to skip it."""
import sys, os, re, json, html, shutil, subprocess, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
LF = f'{REPO}/tools/lesfabriek'
DATA = f'{HERE}/data'
LIVE = 'https://ollie0409.github.io/escape18/'
MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
LESSONS = ['eerste-bijbaan-mbo', 'op-kamers', 'rekening-blijft-liggen', 'studiefinanciering-mbo', 'verzekerd']
# Price tiers, excl. btw (approved by Olivier 8 Dec 2026): (upper bound of the population, label, setup EUR, yearly EUR).
TIERS = [(50000, 'onder 50.000 inwoners', 750, 1500), (150000, '50.000 tot 150.000 inwoners', 1500, 3000), (None, 'boven 150.000 inwoners', 3000, 6000)]


def tier(pop):
    for top, label, setup, year in TIERS:
        if top is None or pop < top:
            return label, setup, year


def eur(n):
    return '\u20ac ' + f'{n:,}'.replace(',', '.')


ID_RE = re.compile(r'^[a-z][a-z0-9-]*$')
DATE_RE = re.compile(r'^20\d\d-\d\d-\d\d$')
# No banks or insurers as help (plan, point 2). Matched on the name and on the host of the url.
BLOCK_WORDS = re.compile(r'\b(bank|rabobank|ing|abn ?amro|asn|sns|bunq|knab|triodos|verzeker\w*|zilveren kruis|cz|vgz|menzis|nationale.nederlanden|aegon|a\.s\.r)\b', re.I)
BLOCK_HOSTS = re.compile(r'(^|\.)(rabobank|ing|abnamro|asnbank|snsbank|bunq|knab|triodos|zilverenkruis|cz|vgz|menzis|nn|aegon|asr|centraalbeheer|fbto|interpolis)\.nl$')
DASHES = re.compile('[–—]')


def load(gid):
    with open(f'{DATA}/{gid}.json', encoding='utf-8') as f:
        return json.load(f)


def all_ids():
    return sorted(f[:-5] for f in os.listdir(DATA) if f.endswith('.json'))


def nl_date(iso):
    y, m, d = map(int, iso.split('-'))
    return f'{d} {MONTHS[m - 1]} {y}'


def host(u):
    return re.sub(r'^www\.', '', re.sub(r'^https://([^/]+).*$', r'\1', u))


def urls_in(s):
    return re.findall(r'https://[^\s,;)]+', s)


# ---------------------------------------------------------------- validation

def email_allowed(addr):
    """content.spec.mjs allows help addresses on a fixed list of domains (allowExample); the same list is read here."""
    src = open(f'{REPO}/tests/e2e/specs/content.spec.mjs', encoding='utf-8').read()
    m = re.search(r'const allowExample = /@\((.*?)\)\$\|', src)
    return bool(m and re.match(r'^(?:%s)$' % m.group(1), addr.lower().split('@')[1]))


def validate(gid, g):
    p = []
    if not ID_RE.match(gid):
        p.append('id must be lowercase letters, digits and hyphens')
    e = g.get('edition') or {}
    if e.get('edition') != gid:
        p.append(f'edition.edition is not {gid}')
    if e.get('demo') is not True or e.get('funded') is not False:
        p.append('a demo edition has demo true and funded false until there is an agreement')
    if not (e.get('gemeente') and str(e.get('website', '')).startswith('https://')):
        p.append('gemeente and website (https) are required')
    if g.get('lessons') != LESSONS:
        p.append('lessons must be the five of the Rotterdam edition: ' + ', '.join(LESSONS))
    pop = g.get('population') or {}
    if not (isinstance(pop.get('value'), int) and pop['value'] > 0 and DATE_RE.match(str(pop.get('date', ''))) and str(pop.get('source', '')).startswith('https://')):
        p.append('population needs value (int), date (YYYY-MM-DD, the reference date) and source (https url)')
    items = e.get('items') or []
    if len(items) < 3:
        p.append(f'{len(items)} help items; a demo needs at least 3 verified ones (skipped items belong in REVIEW.md)')
    seen = set()
    for it in list(items) + list(e.get('teacherOnly') or []):
        i = it.get('id', '?')
        for k in ('id', 'who', 'what', 'how', 'url', 'source', 'checked'):
            if not it.get(k):
                p.append(f'{i}: field {k} is missing')
        if i in seen:
            p.append(f'{i}: id used twice')
        seen.add(i)
        if not str(it.get('url', '')).startswith('https://'):
            p.append(f'{i}: url must be https')
        if not urls_in(str(it.get('source', ''))):
            p.append(f'{i}: source must contain the url of the page it was read on')
        if not DATE_RE.match(str(it.get('checked', ''))):
            p.append(f'{i}: checked must be YYYY-MM-DD')
        elif datetime.date.fromisoformat(it['checked']) > datetime.date.today():
            p.append(f'{i}: checked is in the future')
        if it.get('for') not in (None, 'tot 18', 'vanaf 18', 'iedereen'):
            p.append(f'{i}: for must be tot 18, vanaf 18 or iedereen')
        if BLOCK_WORDS.search(it.get('who', '')) or BLOCK_HOSTS.search(host(it.get('url', ''))):
            p.append(f'{i}: banks and insurers are not help items')
        if it.get('email') and not email_allowed(it['email']):
            p.append(f'{i}: e-mail domain is not in the allow list of content.spec.mjs ("one contact address everywhere"); use phone and url, or add the domain there')
    dates = [it['checked'] for it in items if DATE_RE.match(str(it.get('checked', '')))]
    if dates and e.get('checked') != min(dates):
        p.append(f'edition.checked must be the oldest item date ({min(dates)})')
    s = json.dumps(g, ensure_ascii=False)
    if DASHES.search(s):
        p.append('no em dash or en dash in the data')
    return p


# ---------------------------------------------------------------- build steps

def run(cmd, **kw):
    r = subprocess.run(cmd, cwd=REPO, **kw)
    if r.returncode:
        sys.exit(f'failed: {" ".join(cmd)}')


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def sync_src(gid):
    shutil.copyfile(f'{DATA}/{gid}.json', f'{LF}/src/gemeenten/{gid}.json')


def check18_html(gid, g):
    """The 18-check of this municipality, made from 18-check.html at build time. 18-check.html itself is not changed: its JSON block
    #ck-gemeenten is replaced by this municipality only, the page opens in this edition without ?g=, and relative links get ../../../"""
    e = g['edition']
    s = open(f'{REPO}/18-check.html', encoding='utf-8').read()
    block = re.compile(r'(<script type="application/json" id="ck-gemeenten">\n)(.*?)(\n</script>)', re.S)
    assert block.search(s), '18-check.html has no #ck-gemeenten block'
    hulp = [{k: it[k] for k in ('id', 'who', 'what', 'how', 'phone', 'email', 'url', 'source', 'checked') if k in it} for it in e['items']]
    data = {gid: {'naam': e['gemeente'], 'demo': True, 'site': e['website'], 'gecheckt': e['checked'], 'hulp': hulp}}
    s = block.sub(lambda m: m.group(1) + json.dumps(data, ensure_ascii=False, indent=1) + m.group(3), s, count=1)
    key = "new URLSearchParams(location.search).get('g')||new URLSearchParams(location.hash.slice(1)).get('g')"
    assert s.count(key) == 1, '18-check.html: the way the edition key is read has changed; update edities.py'
    s = s.replace(key, f"'{gid}'")
    s = re.sub(r'<link rel="canonical"[^>]*>\n?', '', s)
    s = re.sub(r'<meta (?:property="og:|name="twitter:)[^>]*>\n?', '', s)
    s = re.sub(r'<link rel="alternate"[^>]*>\n?', '', s)
    assert 'name="robots"' not in s
    s = s.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"', 1)
    s = re.sub(r'(\b(?:href|src)=")(?!https?:|mailto:|tel:|#|data:|/)', r'\1../../../', s)
    old_url = 'https%3A%2F%2Follie0409.github.io%2Fescape18%2F18-check.html'
    assert old_url in s
    s = s.replace(old_url, LIVE.replace(':', '%3A').replace('/', '%2F') + f'g%2F{gid}%2F18-check%2F')
    return s


def overview_html(gid, g):
    e = g['edition']
    naam = html.escape(e['gemeente'])
    titles = {}
    for slug in LESSONS:
        with open(f'{LF}/src/lesdata/{slug}.json', encoding='utf-8') as f:
            titles[slug] = json.load(f)['title']
    lessons = ''.join(f'<li><a href="{s}/">{html.escape(titles[s])}</a></li>' for s in LESSONS)
    rows = []
    for it in e['items']:
        links = ', '.join(f'<a href="{html.escape(u)}">{html.escape(host(u))}</a>' for u in urls_in(it['source']))
        rows.append(f'<li><strong>{html.escape(it["who"])}</strong>. Bron: {links}, gecontroleerd op {nl_date(it["checked"])}.</li>')
    t = open(f'{HERE}/overzicht.html.tpl', encoding='utf-8').read()
    for k, v in {'NAAM': naam, 'LESSEN': lessons, 'BRONNEN': ''.join(rows), 'N': str(len(e['items'])), 'GECHECKT': nl_date(e['checked']),
                 'GELDIG': nl_date(e['validUntil']), 'SITE': html.escape(e['website'])}.items():
        t = t.replace(f'@@{k}@@', v)
    assert '@@' not in t
    return t


def pdf(gid, g):
    e = g['edition']
    t = open(f'{HERE}/voorstel.html.tpl', encoding='utf-8').read()
    logo = re.search(r'<svg viewBox="0 -0.63 156.46 41.00".*?</svg>', open(f'{REPO}/tools/ouders-thuis.html', encoding='utf-8').read(), re.S).group(0)
    pop = g['population']['value']
    label, setup, year = tier(pop)
    total = setup + 3 * year
    price = {'INWONERS': f'{pop:,}'.replace(',', '.'), 'CATEGORIE': label, 'OPZET': eur(setup), 'JAAR': eur(year), 'TOTAAL': eur(total), 'TOTAAL_INTRO': eur(total - setup)}
    vals = {**price, 'NAAM': html.escape(e['gemeente']), 'LOGO': logo, 'N': str(len(e['items'])), 'GECHECKT': nl_date(e['checked']), 'GELDIG': nl_date(e['validUntil']),
            'LINK': f'ollie0409.github.io/escape18/g/{gid}/', 'MAILSUBJECT': 'Escape%20voor%20gemeenten%3A%20' + gid}
    for k, v in vals.items():
        t = t.replace(f'@@{k}@@', v)
    assert '@@' not in t
    tmp = f'{HERE}/.voorstel-{gid}.html'
    out = f'{HERE}/voorstellen/{gid}.pdf'
    os.makedirs(os.path.dirname(out), exist_ok=True)
    write(tmp, t)
    try:
        raw = f'{out}.raw.pdf'
        run([sys.executable, f'{REPO}/tools/html2pdf.py', tmp, raw], stdout=subprocess.DEVNULL)
        run(['qpdf', '--object-streams=generate', '--compression-level=9', '--recompress-flate', raw, out])
        os.remove(raw)
    finally:
        os.path.exists(tmp) and os.remove(tmp)
    n = subprocess.run(['qpdf', '--show-npages', out], capture_output=True, text=True).stdout.strip()
    if n != '1':
        sys.exit(f'{gid}: the voorstel is {n} pages, it must be one A4')


def build(gid, with_pdf=True):
    g = load(gid)
    bad = validate(gid, g)
    if bad:
        sys.exit(f'{gid}: ' + '\n'.join(bad))
    sync_src(gid)
    run([sys.executable, f'{LF}/gemeente.py', gid], stdout=subprocess.DEVNULL)  # lessons g/<id>/<slug>/ and pages.json
    write(f'{REPO}/g/{gid}/18-check/index.html', check18_html(gid, g))
    write(f'{REPO}/g/{gid}/index.html', overview_html(gid, g))
    run([sys.executable, f'{REPO}/tools/csp.py', '--write', f'g/{gid}/18-check/index.html', f'g/{gid}/index.html'], stdout=subprocess.DEVNULL)
    if with_pdf:
        pdf(gid, g)
    print(f'built {gid}: {len(g["edition"]["items"])} help items')


def check(gid):
    g = load(gid)
    bad = validate(gid, g)
    if os.path.exists(f'{LF}/src/gemeenten/{gid}.json') and open(f'{LF}/src/gemeenten/{gid}.json', 'rb').read() != open(f'{DATA}/{gid}.json', 'rb').read():
        bad.append('src/gemeenten file differs from tools/gemeente/data: run build')
    for rel, want in ((f'g/{gid}/18-check/index.html', check18_html(gid, g)), (f'g/{gid}/index.html', overview_html(gid, g))):
        p = f'{REPO}/{rel}'
        if not os.path.exists(p):
            bad.append(f'{rel} is missing: run build')
            continue
        # the CSP meta tag is rewritten by csp.py after the build: compare without it
        strip = lambda x: re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?', '', x)
        if strip(open(p, encoding='utf-8').read()) != strip(want):
            bad.append(f'{rel} is not what build makes now: run build')
    if not os.path.exists(f'{HERE}/voorstellen/{gid}.pdf'):
        bad.append(f'tools/gemeente/voorstellen/{gid}.pdf is missing: run build')
    r = subprocess.run([sys.executable, f'{LF}/gemeente.py', gid, '--check'], cwd=REPO, capture_output=True, text=True)
    if r.returncode:
        bad.append('lesson data of the edition differ from national + local texts: run build')
    return bad


def new(gid, naam, site):
    if not ID_RE.match(gid) or not site.startswith('https://'):
        sys.exit('usage: new <id> "<Naam>" https://www.gemeente.nl/   (id: lowercase, hyphens)')
    p = f'{DATA}/{gid}.json'
    if os.path.exists(p):
        sys.exit(f'{p} exists')
    ref = load('veenendaal')
    d = {'_about': f'Gemeente-editie {naam} (demo, niet in opdracht). Elke hulpverwijzing is op de datum bij het item opgehaald van de bron in het veld source. Bouwen: python3 tools/gemeente/edities.py build {gid}.',
         'edition': {'edition': gid, 'gemeente': naam, 'website': site, 'funded': False, 'demo': True, 'checked': datetime.date.today().isoformat(),
                     'validUntil': ref['edition']['validUntil'], 'items': [], 'teacherOnly': []},
         'lessons': LESSONS, 'template': ref['template'], 'local': json.loads(json.dumps(ref['local']).replace('Veenendaal', naam))}
    write(p, json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    print(f'wrote {p}\nNext: research step in tools/gemeente/README.md (fetch the pages, fill "items", list what you skipped in REVIEW.md), then:\n'
          f'  python3 tools/gemeente/edities.py build {gid}')


def main(a):
    if not a or a[0] in ('-h', '--help'):
        sys.exit(__doc__)
    cmd, rest = a[0], a[1:]
    if cmd == 'new':
        if len(rest) != 3:
            sys.exit('usage: new <id> "<Naam>" https://www.gemeente.nl/')
        return new(*rest)
    ids = all_ids() if '--all' in rest else [x for x in rest if not x.startswith('--')]
    if not ids:
        sys.exit('give an id or --all')
    if cmd == 'build':
        for gid in ids:
            build(gid, with_pdf='--no-pdf' not in rest)
        return 0
    if cmd == 'check':
        worst = 0
        for gid in ids:
            bad = check(gid)
            print(('OK   ' if not bad else 'DIFF ') + gid)
            for b in bad:
                print('     ' + b)
            worst |= bool(bad)
        return worst
    sys.exit(__doc__)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
