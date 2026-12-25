#!/usr/bin/env python3
"""voorpagina.py: the local front page per municipality, for a young person who got a letter about turning 18.

This is the core of the gemeente generator of branch gemeente-generator (PR #107): the same data file per municipality
(tools/gemeente/voorbeeld/data/<id>.json, same schema, two extra fields per item: hours and cost) and the same validation. Only the
parts needed for the front page are here; the demo lessons, the 18-check and the price proposal of PR #107 are not.

  python3 tools/gemeente/voorpagina.py build <id> [<id> ...] | --all   [--no-pdf]
  python3 tools/gemeente/voorpagina.py check                            validate and compare the pages with the data

Made per municipality (noindex, linked from nowhere, not in the sitemap):
  gemeente/<id>/index.html                        the page: five steps, help in the municipality, two links. No script, no storage.
  tools/gemeente/voorbeeld/<id>-kaartje-a6.pdf    example insert for a letter, with QR code
  tools/gemeente/voorbeeld/<id>-uitleg-a4.pdf     one page for the civil servant, with the same QR code
The PDFs need: pip install segno, Python Playwright and Chrome (or E18_CHROME)."""
import sys, os, re, json, html, io, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
DATA = f'{HERE}/voorbeeld/data'
LIVE = 'https://ollie0409.github.io/escape18/'
MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
ID_RE = re.compile(r'^[a-z][a-z0-9-]*$')
DATE_RE = re.compile(r'^20\d\d-\d\d-\d\d$')
# No banks or insurers as help. Matched on the name and on the host of the url.
BLOCK_WORDS = re.compile(r'\b(bank|rabobank|ing|abn ?amro|asn|sns|bunq|knab|triodos|verzeker\w*|zilveren kruis|cz|vgz|menzis|nationale.nederlanden|aegon|a\.s\.r)\b', re.I)
BLOCK_HOSTS = re.compile(r'(^|\.)(rabobank|ing|abnamro|asnbank|snsbank|bunq|knab|triodos|zilverenkruis|cz|vgz|menzis|nn|aegon|asr|centraalbeheer|fbto|interpolis)\.nl$')
DASHES = re.compile('[\u2013\u2014]')
esc = html.escape


def load(gid):
    with open(f'{DATA}/{gid}.json', encoding='utf-8') as f:
        return json.load(f)


def national():
    with open(f'{HERE}/nationaal.json', encoding='utf-8') as f:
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


def validate(gid, g):
    p = []
    if not ID_RE.match(gid):
        p.append('id must be lowercase letters, digits and hyphens')
    e = g.get('edition') or {}
    if e.get('edition') != gid:
        p.append(f'edition.edition is not {gid}')
    if e.get('demo') is not True or e.get('funded') is not False:
        p.append('a demo edition has demo true and funded false until there is an agreement')
    items = e.get('items') or []
    if len(items) < 3:
        p.append(f'{len(items)} help items; a demo needs at least 3 verified ones')
    seen = set()
    for it in items:
        i = it.get('id', '?')
        for k in ('id', 'who', 'what', 'how', 'hours', 'cost', 'url', 'source', 'checked'):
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
        if BLOCK_WORDS.search(it.get('who', '')) or BLOCK_HOSTS.search(host(it.get('url', ''))):
            p.append(f'{i}: banks and insurers are not help items')
    dates = [it['checked'] for it in items if DATE_RE.match(str(it.get('checked', '')))]
    if dates and e.get('checked') != min(dates):
        p.append(f'edition.checked must be the oldest item date ({min(dates)})')
    if DASHES.search(json.dumps([g, national()], ensure_ascii=False)):
        p.append('no em dash or en dash in the data')
    if len(national()['steps']) > 5:
        p.append('at most five steps on the first screen')
    return p


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def fill(name, values):
    t = open(f'{HERE}/{name}', encoding='utf-8').read()
    for k, v in values.items():
        t = t.replace(f'@@{k}@@', v)
    assert '@@' not in t, f'{name}: unfilled field'
    return t


def a(url, text):
    return f'<a href="{esc(url)}">{text}</a>'


def sources(pairs, checked):
    links = ', '.join(a(u, esc(n)) for n, u in pairs)
    return f'<p class="bron">Bron: {links}. Gelezen op {nl_date(checked)}.</p>'


def paras(text):
    return ''.join(f'<p>{esc(t)}</p>' for t in ([text] if isinstance(text, str) else text))


def lines(text):
    """Opening hours: one sentence per line, so a phone reader can scan the days."""
    return ''.join(f'<span>{esc(t)}</span>' for t in re.split(r'(?<=\.) (?=[A-Z])', text))


def front_html(gid, g):
    e, nat = g['edition'], national()
    steps = ''.join(
        f'<li><details><summary><span class="t">{esc(s["title"])}</span> <span class="w">{esc(s["when"])}</span></summary>'
        f'{paras(s["text"])}{sources([(x["name"], x["url"]) for x in s["sources"]], min(x["checked"] for x in s["sources"]))}</details></li>'
        for s in nat['steps'])
    cards = []
    for it in e['items']:
        phone = ''
        if it.get('phone'):
            num = re.sub(r'[^0-9+]', '', it['phone'])
            phone = f'<p class="bel"><a href="tel:{num}" aria-label="Bel {esc(it["who"])}: {esc(it["phone"])}">Bel {esc(it["phone"])}</a></p>'
        more = [(host(it['url']), it['url'])] + [(host(u) + (', tweede pagina' if host(u) == host(it['url']) else ''), u) for u in urls_in(it['source']) if u != it['url']]
        cards.append(
            f'<li class="kaart"><h3>{esc(it["who"])}</h3><p>{esc(it["what"])}</p><p>{esc(it["how"])}</p>'
            f'<dl><div><dt>Open</dt><dd>{lines(it["hours"])}</dd></div><div><dt>Kosten</dt><dd>{esc(it["cost"])}</dd></div></dl>'
            f'{phone}<p class="bron">Meer info (bron): {", ".join(a(u, esc(n)) for n, u in more)}. Gelezen op {nl_date(it["checked"])}.</p></li>')
    links = ''.join(f'<li>{a(x["url"], esc(x["label"]))}<span>{esc(x["note"])}</span></li>' for x in nat['links'])
    return fill('voorpagina.html.tpl', {'NAAM': esc(e['gemeente']), 'STAPPEN': steps, 'HULP': ''.join(cards), 'LINKS': links,
                                        'GECHECKT': nl_date(e['checked'])})


def qr_svg(url):
    import segno
    out = io.BytesIO()
    segno.make(url, error='q', micro=False).save(out, kind='svg', border=4, dark='#000', light='#fff', xmldecl=False, svgns=True, omitsize=True)
    return out.getvalue().decode()


def pdfs(gid, g):
    from playwright.sync_api import sync_playwright
    e = g['edition']
    url = f'{LIVE}gemeente/{gid}/'
    vals = {'NAAM': esc(e['gemeente']), 'QR': qr_svg(url), 'LINK': url.replace('https://', '').rstrip('/'), 'GECHECKT': nl_date(e['checked'])}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('E18_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        for tpl, name in (('kaartje.html.tpl', 'kaartje-a6'), ('uitleg.html.tpl', 'uitleg-a4')):
            page = b.new_page()
            page.set_content(fill(tpl, vals))
            out = f'{HERE}/voorbeeld/{gid}-{name}.pdf'
            os.makedirs(os.path.dirname(out), exist_ok=True)
            data = page.pdf(path=out, prefer_css_page_size=True, print_background=True, tagged=True)
            n = len(re.findall(rb'/Type\s*/Page\b', data))
            if n != 1:
                sys.exit(f'{gid} {name}: {n} pages, it must be one')
            page.close()
        b.close()


def main(argv):
    if not argv or argv[0] not in ('build', 'check'):
        sys.exit(__doc__)
    ids = [x for x in argv[1:] if not x.startswith('-')] or all_ids()
    for gid in ids:
        g = load(gid)
        bad = validate(gid, g)
        out = f'{REPO}/gemeente/{gid}/index.html'
        if argv[0] == 'check' and not bad:
            if not os.path.exists(out) or open(out, encoding='utf-8').read() != front_html(gid, g):
                bad = ['page is missing or out of date: run build']
        if bad:
            sys.exit(f'{gid}: ' + '\n'.join(bad))
        if argv[0] == 'build':
            write(out, front_html(gid, g))
            if '--no-pdf' not in argv:
                pdfs(gid, g)
        print(f'{argv[0]} {gid}: {len(g["edition"]["items"])} help items')


if __name__ == '__main__':
    main(sys.argv[1:])
