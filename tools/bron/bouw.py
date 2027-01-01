#!/usr/bin/env python3
"""Maakt bron/ (de openbare pagina De bron) uit de feitenbank en tools/bron/bron.json.

  python3 tools/bron/bouw.py            schrijft bron/index.html, sw.js, icoon.svg en de downloads
  python3 tools/bron/bouw.py --check    schrijft niets; code 1 als ze achterlopen
  python3 tools/bron/bouw.py --open     mag de pagina open? Schrijft niets; code 1 als het nog niet mag, met de reden

Open of verborgen staat in instellingen.json. Zonder echt meldadres weigert dit script om de pagina open te zetten: er wordt dan niets geschreven.

De pagina staat compleet in de html, ook alle toekomstige waarden. bron.js kiest alleen welke je vandaag ziet. Zonder script zie je de stand van de leesdag, met de einddatum erbij."""
import base64, csv, hashlib, html, io, json, random, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import laad  # noqa: E402

HIER, WORTEL = laad.HIER, laad.HIER.parents[1]
UIT = WORTEL / 'bron'
dag, e = laad.dag, lambda s: html.escape(re.sub(r'(?<!\d)(\d{1,2}|1e|18e) (?=(?:%s)\b)' % '|'.join(laad.MND), '\\1\u00a0', str(s)), quote=True)
dagh = lambda s: e(dag(s))
lees = lambda n: (HIER / n).read_text(encoding='utf-8')
KOPJS = ("document.documentElement.classList.add('js');(function(){try{var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date())"
         ".forEach(function(x){p[x.type]=x.value});var h=document.documentElement;if(p.year+'-'+p.month+'-'+p.day!==h.getAttribute('data-stand'))h.classList.add('wacht')}catch(e){}})();")


ADRES = re.compile(r'[A-Za-z0-9._+-]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}')
NEP = re.compile(r'example|voorbeeld|contactadres|jouwadres|invullen|localhost|\.(?:test|invalid|example)$', re.I)


def instellingen():
    return json.loads(lees('instellingen.json'))


def poort(inst, pagina=''):
    """Waarom de pagina nog niet open mag. Leeg is goed. Een pagina zonder noindex telt als open, ook als iemand dat met de hand weghaalde."""
    c, uit = str(inst.get('contact', '')), []
    if not ADRES.fullmatch(c) or NEP.search(c):
        uit.append(f'het meldadres is nog geen echt e-mailadres: "{c}". Vul "contact" in tools/bron/instellingen.json in.')
    if pagina and c not in pagina:
        uit.append('het meldadres staat niet op de pagina')
    if '[CONTACT' in pagina:
        uit.append('op de pagina staat nog een plek die ingevuld moet worden: [CONTACTADRES]')
    return uit


def moet_dicht(inst, pagina):
    """De redenen om niets te schrijven: de pagina zou open gaan, maar dat mag nog niet."""
    return poort(inst, pagina) if inst.get('open') or 'content="noindex"' not in pagina else []


def klein(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    return re.sub(r'\s*\n\s*', '', css).strip()


VOOR = ('uiterlijk', 'hoogstens', 'minstens', 'tot', 'vanaf', 'meer dan')  # deze woorden staan voor de waarde, de rest erachter


def waarde(p, tag='b'):
    lang = '' if re.match(r'^(€\u00a0)?[\d.,]+%?$', p['w']) or len(p['w']) < 9 and re.search(r'\d', p['w']) else ' class="lang"'
    w, bij = f'<{tag}{lang}>{e(p["w"])}</{tag}>', f'<i>{e(p["bij"])}</i>' if p['bij'] else ''
    return f'{bij} {w}' if p['bij'] in VOOR else f'{w} {bij}'.strip()


def kortom(p):
    """De waarde in één regel, voor straks en het logboek: '€ 9,56 per uur'."""
    return f"{p['bij']} {p['w']}" if p['bij'] in VOOR else f"{p['w']} {p['bij']}".strip()


def geldig(p):
    v, t = p['van'], p['tot']
    if v and t:
        return e(f'Geldt van {dag(v)} tot en met {dag(t)}.')
    return e(f'Geldt vanaf {dag(v)}. Een einddatum is niet bekend.' if v else f'Geldt tot en met {dag(t)}.' if t else 'Geldt nu. Op de officiële pagina staat geen einddatum.')


def citaat_html(p):
    """(...) scheidt twee stukken van dezelfde pagina; || scheidt rijen en | cellen van een tabel."""
    rij = lambda r: ' <span class="cel"></span> '.join(e(c.strip()) for c in r.split('|'))
    return ''.join('<blockquote>' + ''.join(f'<span class="rij">{rij(r)}</span> ' for r in deel.split('||')).strip() + '</blockquote>' for deel in p['citaat'].split(' (...) '))


def periode_html(f, p):
    a = [f'data-{k}="{p[k]}"' for k in ('van', 'tot', 'na') if p[k]]
    soort = 'Zo staat het in de officiële tabel' if f['tabel'] else 'Zo staat het op de officiële pagina'
    return '\n'.join([
        f'<div class="p" {" ".join(a)}>', f'<p class="lab"></p><p class="wd">{waarde(p)}</p>',
        f'<p class="zin"><span class="vh">Neem over: </span><span class="z0">{e(p["zin"])}</span><span class="z1" hidden>{e(p["zin_straks"])}</span></p>',
        '<p class="knop"><button type="button" data-k="zin">Kopieer zin</button><button type="button" data-k="bron">Met datum en bron</button></p>', f'<p class="dat">{geldig(p)}</p>',
        f'<div class="of"><p>{soort}:</p>{citaat_html(p)}<p><a href="{e(p["url"])}" rel="noopener">{e(p["bron"])}</a></p>'
        f'<p class="lees" data-g="{dag(p["gelezen"])}">Gelezen op {dagh(p["gelezen"])}.<span class="weer"> We lezen het opnieuw vóór {dagh(laad.later(p["na"], 1))}.</span></p></div>', '</div>'])


def uitz_html(f):
    """De officiële zin bij een uitzondering. Zo hoeft de lezer ook die niet van ons te geloven."""
    c = (f.get('uitz') or {}).get('citaten')
    if not c:
        return ''
    r = ''.join(f'{citaat_html(dict(citaat=x[2]))}<p><a href="{e(x[1])}" rel="noopener">{e(x[0])}</a></p>' for x in c)
    return f'<div class="of"><p>Zo staat de uitzondering of voorwaarde er officieel:</p>{r}<p class="lees">Gelezen op {dagh(f["uitz"]["gelezen"])}.</p></div>'


def feit_html(f, stand):
    st, nu = laad.toestand(f, stand)
    ps, wp, sp, tp = f['periodes'], [], [], []
    for k, p in enumerate(ps):
        aan = st == 'nu' and p is nu
        wp.append(f'<span class="wp"{"" if aan else " hidden"}>{waarde(p)}</span>')
        kd = lambda s: f'{int(s[8:])}-{int(s[5:7])}-{s[:4]}'
        tp.append(f'<span class="tp"{"" if aan else " hidden"}>{e(re.split(", | [0-9(]", p["bron"])[0])}, gelezen {kd(p["gelezen"])}' + (f'. Geldt t/m {kd(p["tot"])}' if p['tot'] else '') + '</span>')
        if p['van'] and k:
            straks = p['van'] > stand and not any(q['van'] and stand < q['van'] < p['van'] for q in ps)
            j, m, d = p['van'].split('-')
            mnd = laad.MND[int(m) - 1]
            kort = mnd if len(mnd) < 5 else 'sept' if mnd == 'september' else mnd[:3]
            sp.append(f'<span class="sp" data-i="{k}"{"" if straks else " hidden"}>Vanaf {int(d)}\u00a0<span class="lang">{mnd} {j}</span><span class="kort" aria-hidden="true">{kort}</span>: <b>{e(p["w"])}</b></span>')
    voor = f'<span class="vh">{e(f["groep"])}, </span>' if f['groep'] else ''
    laatste = ps[-1]
    return '\n'.join([
        f'<details class="f{"" if st == "nu" else " uit"}" id="{f["id"]}" data-z="{e(" ".join([f["titel"], f["groep"] or "", f.get("zoek", "")]))}">',
        f'<summary><span class="t">{voor}{e(f["kort"] or f["titel"])}<span class="pr">{"".join(tp)}</span></span>'
        f'<span class="w">{"".join(wp)}<span class="wuit"{" hidden" if st == "nu" else ""}>Dit moeten we opnieuw nakijken</span></span><span class="s">{"".join(sp)}</span></summary>',
        '<div class="d">',
        f'<p class="nakijk" hidden><b>Dit moeten we opnieuw nakijken</b>Wat hier stond, is te oud om zomaar te vertrouwen. Kijk nu zelf bij <a href="{e(laatste["url"])}" rel="noopener">{e(laatste["bron"])}</a>.</p>',
        '<div class="per">', '\n'.join(periode_html(f, p) for p in ps), '</div>',
        f'<div class="bij"><p class="vw"><b>Voor wie:</b> {e(f["wie"])}</p>' + (f'<p class="vw"><b>Let op:</b> {e(f["letop"])}</p>' if f['letop'] else '')
        + uitz_html(f) + '<p class="knop"><button type="button" data-k="link">Kopieer link naar dit feit</button><a href="#fout">Meld een fout</a></p></div>',
        '</div>', '</details>'])


def thema_html(t, feiten, stand):
    id_, naam, uitleg = t
    r = [f'<section class="thema" id="thema-{id_}" aria-labelledby="h-{id_}">',
         f'<div class="band"><h2 id="h-{id_}">{e(naam)}</h2><span class="v">Vandaag</span><span class="s">Straks</span></div>']
    groep = None
    for f in feiten:
        if f['groep'] != groep:
            if groep:
                r.append('</div>')
            groep = f['groep']
            if groep:
                r.append(f'<div class="gr"><h3 class="groep">{e(groep)}</h3>')
        r.append(feit_html(f, stand))
    if groep:
        r.append('</div>')
    r.append(f'<p class="eind"><a href="#h-nav">Naar alle onderwerpen</a> <button type="button" data-k="print">Print {e(naam)}</button></p>')
    return '\n'.join(r + ['</section>'])


def veranderingen(feiten):
    """{datum: [(feit, oude periode, nieuwe periode)]}: alles waar de waarde echt anders wordt."""
    uit = {}
    for f in feiten:
        for a, b in zip(f['periodes'], f['periodes'][1:]):
            if kortom(a) != kortom(b):
                uit.setdefault(b['van'], []).append((f, a, b))
    return uit


def log_html(feiten, stand):
    r = []
    for op, rij in sorted(veranderingen(feiten).items(), reverse=True):
        r.append(f'<details data-op="{op}"><summary><b class="wn">{dag(op)}</b> <span>{len(rij)} {"verandering" if len(rij) == 1 else "veranderingen"}</span></summary><ul>')
        for f, a, b in rij:
            r.append(f'<li><a href="#{f["id"]}">{e(f["titel"])}</a><span class="oudnieuw"><s><span class="vh">was </span>{e(a["w"])}</s> <b><span class="vh">wordt </span>{e(b["w"])}</b></span></li>')
        r.append('</ul></details>')
    return '\n'.join(r)


def lamp():
    """De kap en de straal, gesneden als een linosnede: rechte mesjes, licht scheef. Eigen werk, in de stijl van bouw/beeld (De lamp)."""
    r = random.Random(18)
    j = lambda x, y, a=.7: f'{x + r.uniform(-a, a):.1f},{y + r.uniform(-a, a):.1f}'
    kap = ('<svg class="kap" viewBox="0 0 120 118" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"><g fill="#ffd64a">'
           f'<path d="M{j(58.4, -300, 0)} L{j(61.4, -300, 0)} L{j(61.8, 40)} L{j(61.2, 66)} L{j(58.8, 66)} L{j(58.2, 30)}Z"/>'
           f'<path d="M{j(48.5, 65)} L{j(51.5, 65.5)} L{j(30.5, 106)} L{j(27, 107)}Z"/><path d="M{j(71.5, 65)} L{j(68.8, 65.8)} L{j(90, 106.5)} L{j(93.4, 106.4)}Z"/>'
           f'<path d="M{j(26.5, 106)} L{j(60, 105)} L{j(93.6, 105.6)} L95.6,118.6 L24.4,118.6Z"/></g></svg>')
    # de straal rekt mee tot precies de breedte van de kolom
    links, rechts, n = [], [], 9
    for k in range(n + 1):
        y = k * 100 / n
        ruw = 0 if k in (0, n) else r.uniform(-.5, .5)
        links.append((24.4 / 120 * 100 * (1 - k / n) + ruw, y))
        rechts.append((100 - (24.4 / 120 * 100) * (1 - k / n) + ruw, y))
    pad = ' L'.join(f'{x:.2f},{y:.2f}' for x, y in links + rechts[::-1])
    spat = []
    for k in range(15):  # houtsplinters langs de rand, zoals op het affiche
        t = r.uniform(.12, .97)
        x0, lang_, b = 20.33 * (1 - t), r.uniform(3, 6.5), r.uniform(.5, 1.1)
        for kant in ((lambda x: x), (lambda x: 100 - x)):
            if r.random() < .72:
                o = r.uniform(.2, 2.6)
                x1, y1 = kant(x0 + o), t * 100
                x2, y2 = kant(max(0, x0 + o - lang_ * .24)), min(100, y1 + lang_)
                xm = kant(max(0, x0 + o - lang_ * .12) + b)
                spat.append(f'M{x1:.2f},{y1:.2f} L{xm:.2f},{(y1 + y2) / 2 + .6:.2f} L{x2:.2f},{y2:.2f} L{kant(max(0, x0 + o - lang_ * .16)):.2f},{(y1 + y2) / 2 - .4:.2f}Z')
    straal = f'<svg class="straal" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path fill="#ffd64a" d="M{pad}Z"/><path d="{" ".join(spat)}"/></svg>'
    return kap + straal


ICOON = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M0 0h64v64H0z"/><path fill="#ffd64a" d="M30.6 0h2.6l.2 11h-3zM19 26l26.4-.4L60 64H4z"/><path d="M27 10.6l10.4.3L47 26.4l-30 .3z" stroke="#ffd64a" stroke-width="2"/></svg>\n')


def regels(themas, feiten):
    """Eén rij per periode, voor de downloads."""
    naam = {t[0]: t[1] for t in themas}
    for f in feiten:
        for p in f['periodes']:
            yield dict(id=f['id'], onderwerp=naam[f['thema']], feit=f['titel'], waarde=p['w'].replace('\xa0', ' '), erbij=p['bij'].replace('\xa0', ' '), in_het_kort=kortom(p).replace('\xa0', ' '), geldt_vanaf=p['van'] or '', geldt_tot_en_met=p['tot'] or '',
                       zin=p['zin'].replace('\xa0', ' '), voor_wie=f['wie'].replace('\xa0', ' '), let_op=(f['letop'] or '').replace('\xa0', ' '), officiele_zin=p['citaat'].replace('\xa0', ' ').replace(' || ', ' | '), bron=p['bron'], link=p['url'],
                       gelezen_op=p['gelezen'], opnieuw_lezen_na=p['na'], uitzondering_officiele_zin=' || '.join(x[2].replace('\xa0', ' ').replace(' || ', ' | ') for x in f['uitz']['citaten']), uitzondering_link=' '.join(dict.fromkeys(x[1] for x in f['uitz']['citaten'])))


def csv_tekst(rijen):
    uit = io.StringIO()
    w = csv.DictWriter(uit, fieldnames=list(rijen[0]), delimiter=';', lineterminator='\r\n')
    w.writeheader()
    w.writerows(rijen)
    return '\ufeff' + uit.getvalue()


def bestanden(themas=None, feiten=None, inst=None):
    if feiten is None:
        themas, feiten = laad.laad()
    inst = inst or instellingen()
    echt = not poort(inst)
    gelezen = sorted(p['gelezen'] for f in feiten for p in f['periodes'])
    stand, oudst = gelezen[-1], gelezen[0]
    per = {t[0]: [f for f in feiten if f['thema'] == t[0]] for t in themas}
    themas = [t for t in themas if per[t[0]]]
    css, js = klein(lees('bron.css')), lees('bron.js').strip()
    sha = lambda s: "'sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() + "'"
    csp = (f"default-src 'none'; script-src {sha(KOPJS)} {sha(js)}; style-src {sha(css)}; img-src 'self'; font-src 'self'; worker-src 'self'; connect-src 'none'; object-src 'none'; "
           "base-uri 'none'; form-action 'none'")
    vul = {'STAND': stand, 'STANDLANG': dag(stand), 'STANDWOORD': 'Waarden van', 'NAGELEZEN': dag(stand) + (f', het oudste feit op {dag(oudst)}' if oudst != stand else ''),
           'ROBOTS': '' if inst.get('open') else '<meta name="robots" content="noindex">\n', 'MELDADRES': f'<a href="mailto:{e(inst["contact"])}">{e(inst["contact"])}</a>' if echt else e(inst['contact']),
           'STANDDAG': str(int(stand[8:])), 'STANDMAAND': dag(stand).split(' ', 1)[1], 'CSP': csp, 'CSS': css, 'KOPJS': KOPJS, 'JS': js, 'LAMP': lamp(),
           'AANTAL': str(len(feiten)), 'NTHEMA': str(len(themas)), 'NAV': '\n'.join(f'<li><a href="#thema-{t[0]}">{e(t[1])}</a></li>' for t in themas),
           'THEMAS': '\n'.join(thema_html(t, per[t[0]], stand) for t in themas), 'LOG': log_html(feiten, stand),
           'LOGBOEK': '\n'.join(f'<li>{dag(d)}: {e(t)}</li>' for d, t in json.loads(lees('logboek.json')))}
    pagina = re.sub(r'\{\{([A-Z]+)\}\}', lambda m: vul[m.group(1)], lees('sjabloon.txt'))
    rijen = list(regels(themas, feiten))
    uit = {'index.html': pagina, 'icoon.svg': ICOON, 'de-bron.csv': csv_tekst(rijen),
           'de-bron.json': json.dumps({'titel': 'De bron', 'gelezen_tot_en_met': stand, 'let_op': 'De officiële pagina gaat altijd voor. Kijk na de datum bij opnieuw_lezen_na zelf op de officiële pagina.', 'feiten': rijen}, ensure_ascii=False, indent=1) + '\n'}
    lett = sorted(p.name for p in (UIT / 'fonts').glob('*.woff2'))
    versie = hashlib.sha256(pagina.encode() + b''.join((UIT / 'fonts' / n).read_bytes() for n in lett)).hexdigest()[:12]
    uit['sw.js'] = lees('sw.js').replace('{{VERSIE}}', versie).replace('{{STUKKEN}}', json.dumps(['./', 'icoon.svg', 'de-bron.csv', 'de-bron.json'] + ['fonts/' + n for n in lett]))
    return uit


def main():
    themas, feiten = laad.laad()
    x = laad.fouten(*laad.laad(alles=True))
    if x:
        print('Er is een fout in de feiten. De pagina is niet gemaakt:\n' + '\n'.join('  ' + r for r in x))
        return 1
    inst = instellingen()
    if '--open' in sys.argv:
        r = poort(inst)
        print('De pagina mag nog niet open:\n' + '\n'.join('  ' + x for x in r) if r else 'Het meldadres is in orde. Zet "open" op true in instellingen.json en bouw opnieuw. Doe dat alleen na een ja van Olivier.')
        return 1 if r else 0
    m = bestanden(themas, feiten, inst)
    r = moet_dicht(inst, m['index.html'])
    if r:
        print('Geweigerd. De pagina gaat niet open en er is niets geschreven:\n' + '\n'.join('  ' + x for x in r))
        return 1
    if '--check' in sys.argv:
        oud = [n for n, t in m.items() if not (UIT / n).exists() or (UIT / n).read_text(encoding='utf-8', newline='') != t] if sys.version_info >= (3, 13) else \
              [n for n, t in m.items() if not (UIT / n).exists() or (UIT / n).read_bytes().decode('utf-8') != t]
        print('loopt achter: ' + ', '.join(oud) if oud else 'bron/ is bij')
        return 1 if oud else 0
    for n, t in m.items():
        (UIT / n).parent.mkdir(parents=True, exist_ok=True)
        (UIT / n).write_bytes(t.encode('utf-8'))
    v = veranderingen(feiten)
    print(f"{len(feiten)} feiten, {sum(len(f['periodes']) for f in feiten)} periodes, index.html {len(m['index.html']) // 1024} kB. Veranderingen: " + ', '.join(f'{k}: {len(r)}' for k, r in sorted(v.items())))
    return 0


if __name__ == '__main__':
    sys.exit(main())
