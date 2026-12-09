#!/usr/bin/env python3
"""hernoem.py: hernoem het merk (nu "Escape 18") veilig in de hele repository. Alleen standaardbibliotheek, Python 3.9+.

  python3 tools/hernoem.py --inventaris [--uit PAD] [--volledig]
        Markdown-rapport met elke plek waar het merk voorkomt, in drie groepen:
          (a) zichtbare merktekst die verandert;
          (b) wat NIET mag veranderen (URL-pad, e-mailadressen, code-ids en opslagsleutels, Route 18, 18-check,
              Expeditie 18, historische notities, licentie, onderzoek/);
          (c) onduidelijk, voor een mens.
        --volledig voegt elke (a)- en (b)-treffer toe (het rapport is dan erg lang).
  python3 tools/hernoem.py --naar "Opgeregeld" --droog [--diff-volledig] [--uit PAD]
        Toont het exacte diff voor groep (a) en de bouwstappen die daarna moeten draaien. Schrijft niets.
  python3 tools/hernoem.py --naar "Opgeregeld" --toepassen [--forceer]
        Past groep (a) toe. Weigert bij een vuile werkmap (tenzij --forceer) en als de bescherming (zie
        controleer_beschermd) iets ziet veranderen dat niet mag. Print daarna de bouwstappen.

Indeling: tools/hernoem-regels.json (eerste passende regel wint; zet er een regel boven om een plek te verplaatsen).
Elke regel: groep (a/b/c), naam, reden, en een of meer van: pad (glob), regex (op een venster rond de treffer, met
«MERK» op de plek van de treffer), treffer_regex (op de treffer zelf), ingebouwd ("commentaar"), niet_commentaar (true).
Geen regel past: groep (a)."""
import argparse, ast, bisect, collections, difflib, fnmatch, io, json, os, re, subprocess, sys, tokenize
from urllib.parse import quote

sys.dont_write_bytecode = True

HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HIER)
REGELS_PAD = os.path.join(HIER, 'hernoem-regels.json')
TEKST_EXT = ('.html', '.htm', '.js', '.mjs', '.cjs', '.css', '.json', '.md', '.py', '.txt', '.xml', '.webmanifest', '.gs',
             '.tpl', '.vtt', '.svg')
TEKST_NAMEN = ('LICENSE', 'Code.gs')
MERK_PLEK = '«MERK»'
GROEPEN = {'a': 'zichtbare merktekst, wordt hernoemd', 'b': 'mag NIET veranderen', 'c': 'onduidelijk, mens beslist'}

# Beschermde tokens: hun aantal per bestand moet voor en na het toepassen gelijk zijn.
BESCHERMD = {
    'url': re.compile(r'https?://[^\s"\'<>)\]\\]+'),
    'pad-escape18': re.compile(r'/escape18(?![A-Za-z0-9])'),
    'e-mail': re.compile(r'(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'),
    'Route 18': re.compile(r'Route(?:\s|&nbsp;)18'),
    '18-check': re.compile(r'18[-‑]check', re.I),
    'Expeditie 18': re.compile(r'Expeditie(?:\s|&nbsp;)18'),
    'E18_': re.compile(r'E18_[A-Za-z0-9_]+'),
    'e18-': re.compile(r'(?<![A-Za-z0-9])[Ee]18[-:.][A-Za-z0-9_-]+'),
    'escape18-id': re.compile(r'escape18[A-Za-z0-9_-]*'),
    'opslag-sleutel': re.compile(r'(?:localStorage|sessionStorage)\s*(?:\.\s*(?:getItem|setItem|removeItem)\s*\(|\[)\s*([\'"`])([^\'"`]+)\1'),
    'cookie': re.compile(r'document\.cookie\s*=\s*([\'"`])([A-Za-z0-9_.-]+)='),
    'gebeurtenis': re.compile(r'(?:addEventListener|CustomEvent|new Event|removeEventListener)\s*\(\s*([\'"`])([^\'"`]*(?:e18|E18|escape18)[^\'"`]*)\1'),
}


# ----------------------------------------------------------------------------------------------- regels en bestanden
def laad_regels(pad=REGELS_PAD):
    with open(pad, encoding='utf-8') as f:
        cfg = json.load(f)
    for r in cfg['regels']:
        if r.get('groep') not in ('a', 'b', 'c'):
            raise SystemExit(f'regel {r.get("naam")!r}: groep moet a, b of c zijn')
        r['_regex'] = re.compile(r['regex'], re.S) if r.get('regex') else None
        r['_treffer'] = re.compile(r['treffer_regex']) if r.get('treffer_regex') else None
    cfg['_merk'] = re.compile(cfg['merk'])
    return cfg


def lijst_bestanden(root, cfg):
    try:
        uit = subprocess.run(['git', 'ls-files', '-z'], cwd=root, check=True, capture_output=True).stdout.decode('utf-8')
        namen = [n for n in uit.split('\0') if n]
    except (OSError, subprocess.CalledProcessError):
        namen = []
        for d, ds, fs in os.walk(root):
            ds[:] = [x for x in ds if x not in ('.git', 'node_modules')]
            namen += [os.path.relpath(os.path.join(d, x), root).replace(os.sep, '/') for x in fs]
    res = []
    for n in sorted(namen):
        if not (n.endswith(TEKST_EXT) or os.path.basename(n) in TEKST_NAMEN):
            continue
        if any(fnmatch.fnmatch(n, g) for g in cfg['uitgesloten']) or not os.path.isfile(os.path.join(root, n)):
            continue
        res.append(n)
    return namen, res


def lees(root, n):
    with open(os.path.join(root, n), 'rb') as f:
        data = f.read()
    try:
        return data.decode('utf-8')
    except UnicodeDecodeError:
        return None


# ----------------------------------------------------------------------------------------------- commentaar en context
def js_commentaar(s, basis=0):
    """Spans van // en /* */ in JavaScript (of CSS), met strings, template literals en regex-literals overgeslagen."""
    spans, i, n, prev = [], 0, len(s), ''
    while i < n:
        c = s[i]
        if c in '\'"':
            j = i + 1
            while j < n and s[j] != c and s[j] != '\n':
                j += 2 if s[j] == '\\' else 1
            i, prev = j + 1, 'a'
        elif c == '`':
            j = i + 1
            while j < n and s[j] != '`':
                j += 2 if s[j] == '\\' else 1
            i, prev = j + 1, 'a'
        elif c == '/' and s[i + 1:i + 2] == '/':
            j = s.find('\n', i)
            j = n if j < 0 else j
            spans.append((basis + i, basis + j)); i = j
        elif c == '/' and s[i + 1:i + 2] == '*':
            j = s.find('*/', i + 2)
            j = n if j < 0 else j + 2
            spans.append((basis + i, basis + j)); i = j
        elif c == '/' and (prev in '(,=:[!&|?{};+-*%<>~^' or prev == '' or s[max(0, i - 7):i].rstrip().endswith('return')):
            j, klas = i + 1, False
            while j < n and s[j] != '\n' and (s[j] != '/' or klas):
                if s[j] == '\\': j += 1
                elif s[j] == '[': klas = True
                elif s[j] == ']': klas = False
                j += 1
            i, prev = j + 1, 'a'
        else:
            if not c.isspace():
                prev = c if c in '(,=:[!&|?{};+-*%<>~^' else 'a'
            i += 1
    return spans


def css_commentaar(s, basis=0):
    spans, i = [], 0
    while True:
        i = s.find('/*', i)
        if i < 0: return spans
        j = s.find('*/', i + 2)
        j = len(s) if j < 0 else j + 2
        spans.append((basis + i, basis + j)); i = j


def py_commentaar(s):
    spans, regels = [], [0]
    for m in re.finditer('\n', s): regels.append(m.end())
    lijnen = s.split('\n')
    def off(l, c, byte=False):  # tokenize geeft tekens, ast geeft UTF-8-bytes; regels beginnen bij 1
        if byte: c = len(lijnen[l - 1].encode('utf-8')[:c].decode('utf-8', 'ignore'))
        return regels[l - 1] + c
    try:
        for t in tokenize.generate_tokens(io.StringIO(s).readline):
            if t.type == tokenize.COMMENT:
                spans.append((off(*t.start), off(*t.end)))
        boom = ast.parse(s)
        for node in ast.walk(boom):
            if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)) and node.body:
                d = node.body[0]
                if isinstance(d, ast.Expr) and isinstance(getattr(d, 'value', None), ast.Constant) and isinstance(d.value.value, str):
                    spans.append((off(d.lineno, d.col_offset, True), off(d.end_lineno, d.end_col_offset, True)))
    except (SyntaxError, tokenize.TokenError, IndexError):
        for m in re.finditer(r'#[^\n]*', s): spans.append((m.start(), m.end()))
    return spans


HTML_RE = re.compile(
    r'<!--.*?-->|<script\b[^>]*>.*?</script\s*>|<style\b[^>]*>.*?</style\s*>|<title\b[^>]*>.*?</title\s*>'
    r'|<[A-Za-z/][^>"\']*(?:(?:"[^"]*"|\'[^\']*\')[^>"\']*)*>', re.S | re.I)


class Context:
    """Geeft per positie het soort tekst: html-commentaar, html-titel, html-meta, html-attribuut, html-json-ld,
    html-script, html-script-commentaar, html-style, html-style-commentaar, html-tekst, js-..., enz."""
    def __init__(self, pad, tekst):
        self.starts, self.regio = [], []
        e = pad.lower()
        self.soort0 = None
        if e.endswith(('.html', '.htm', '.tpl', '.xml', '.svg')):
            self._html(tekst); self.soort0 = 'html-tekst'
        elif e.endswith(('.js', '.mjs', '.cjs', '.gs')):
            self._vast(tekst, 'js-tekst', 'code-commentaar', js_commentaar(tekst))
        elif e.endswith('.css'):
            self._vast(tekst, 'css-tekst', 'code-commentaar', css_commentaar(tekst))
        elif e.endswith('.py'):
            self._vast(tekst, 'py-tekst', 'code-commentaar', py_commentaar(tekst))
        else:
            self.soort0 = {'.json': 'json-tekst', '.webmanifest': 'webmanifest'}.get(os.path.splitext(e)[1], 'document')

    def _zet(self, a, b, soort):
        if b > a:
            self.starts.append(a); self.regio.append((a, b, soort))

    def _vast(self, tekst, basis, comm, spans):
        pos = 0
        for a, b in sorted(spans):
            if a < pos: continue
            self._zet(pos, a, basis); self._zet(a, b, comm); pos = b
        self._zet(pos, len(tekst), basis)
        self.soort0 = basis

    def _html(self, t):
        pos = 0
        for m in HTML_RE.finditer(t):
            a, b, s = m.start(), m.end(), m.group(0)
            self._zet(pos, a, 'html-tekst')
            low = s[:9].lower()
            if s.startswith('<!--'):
                self._zet(a, b, 'html-commentaar')
            elif low.startswith('<script') or low.startswith('<style'):
                gt = s.find('>') + 1
                sluit = s.lower().rfind('</')
                kop = s[:gt]
                self._zet(a, a + gt, 'html-attribuut')
                inhoud = s[gt:sluit]
                if low.startswith('<style'):
                    self._tussen(a + gt, inhoud, 'html-style', css_commentaar(inhoud))
                elif re.search(r'type\s*=\s*["\']?[^"\'>]*json', kop, re.I):
                    self._zet(a + gt, a + sluit, 'html-json-ld' if 'ld' in kop.lower() else 'html-json')
                else:
                    self._tussen(a + gt, inhoud, 'html-script', js_commentaar(inhoud))
                self._zet(a + sluit, b, 'html-attribuut')
            elif low.startswith('<title'):
                gt = s.find('>') + 1
                self._zet(a, a + gt, 'html-attribuut')
                self._zet(a + gt, b - len('</title>'), 'html-titel')
                self._zet(b - len('</title>'), b, 'html-attribuut')
            elif re.match(r'<meta\b', s, re.I):
                self._zet(a, b, 'html-meta')
            else:
                self._zet(a, b, 'html-attribuut')
            pos = b
        self._zet(pos, len(t), 'html-tekst')

    def _tussen(self, basis, inhoud, soort, spans):
        pos = 0
        for a, b in sorted(spans):
            if a < pos: continue
            self._zet(basis + pos, basis + a, soort); self._zet(basis + a, basis + b, soort + '-commentaar'); pos = b
        self._zet(basis + pos, basis + len(inhoud), soort)

    def soort(self, pos):
        if not self.regio:
            return self.soort0
        i = bisect.bisect_right(self.starts, pos) - 1
        if i >= 0 and self.regio[i][0] <= pos < self.regio[i][1]:
            return self.regio[i][2]
        return self.soort0 or 'html-tekst'


def is_commentaar(soort):
    return soort.endswith('commentaar')


# ----------------------------------------------------------------------------------------------- rol van een bestand
def laad_pagina_lijst(root):
    """Pagina's die lesfabriek/build_all.py bouwt (src/pages.json), als paden."""
    try:
        with open(os.path.join(root, 'tools/lesfabriek/src/pages.json'), encoding='utf-8') as f:
            return {k.replace('__', '/') + '/index.html' for k in json.load(f)}
    except (OSError, ValueError):
        return set()


def rol(pad, gebouwd):
    if pad.startswith('tools/lesfabriek/src/'): return 'lesfabriek-bron'
    if pad in gebouwd: return 'gebouwd-lesfabriek'
    if pad in ('je-eerste-maand-vmbo/index.html', 'je-eerste-maand-a2/index.html'): return 'gebouwd-vmbo-a2'
    if pad in ('index.html', 'lessen.html') or re.fullmatch(r'les/[^/]+\.html', pad): return 'catalogus'
    if pad.startswith('tools/'): return 'generator-tool'
    if pad.startswith('platform/'): return 'platform'
    if pad.startswith('backend/') and 'tests/' not in pad: return 'backend'
    if pad.startswith(('tests/', 'backend/tests/')): return 'test'
    if pad.endswith(('.md', '.txt')) or pad.startswith(('docs/', 'specs/')): return 'document'
    return 'handmatig'


# ----------------------------------------------------------------------------------------------- scannen en indelen
class Treffer:
    __slots__ = ('pad', 'start', 'eind', 'tekst', 'groep', 'naam', 'reden', 'soort', 'regel', 'venster', 'rol')

    def vorm(self):
        return f'{self.pad}:{self.regel}'


def venster(t, a, b, voor=80, na=100):
    return t[max(0, a - voor):a] + MERK_PLEK + t[b:b + na]


def deel(naam, tekst, cfg, ctx, a, b, soort, regels_per_pad):
    for r in cfg['regels']:
        if r.get('pad') and not any(fnmatch.fnmatch(naam, g) for g in ([r['pad']] if isinstance(r['pad'], str) else r['pad'])):
            continue
        if r.get('niet_commentaar') and is_commentaar(soort): continue
        if r.get('ingebouwd') == 'commentaar' and not is_commentaar(soort): continue
        if r.get('soort') and soort not in r['soort']: continue
        if r['_treffer'] and not r['_treffer'].search(tekst[a:b]): continue
        w = venster(tekst, a, b)
        if r['_regex'] and not r['_regex'].search(w):
            continue
        return r['groep'], r['naam'], r['reden']
    return 'a', soort, 'zichtbare merktekst'


def scan(root=ROOT, cfg=None):
    cfg = cfg or laad_regels()
    namen, bestanden = lijst_bestanden(root, cfg)
    gebouwd = laad_pagina_lijst(root)
    hits, niet_utf8 = [], []
    teksten = {}
    for n in bestanden:
        t = lees(root, n)
        if t is None:
            niet_utf8.append(n); continue
        teksten[n] = t
        ms = list(cfg['_merk'].finditer(t))
        if not ms: continue
        ctx = Context(n, t)
        nl = [m.start() for m in re.finditer('\n', t)]
        for m in ms:
            h = Treffer()
            h.pad, h.start, h.eind, h.tekst = n, m.start(), m.end(), m.group(0)
            h.soort = ctx.soort(m.start())
            h.groep, h.naam, h.reden = deel(n, t, cfg, ctx, m.start(), m.end(), h.soort, None)
            h.regel = bisect.bisect_right(nl, m.start()) + 1
            h.venster = (t[max(0, m.start() - 45):m.start()] + '[[' + m.group(0) + ']]' + t[m.end():m.end() + 55]).replace('\n', '\\n').replace('`', "'")
            h.rol = rol(n, gebouwd)
            hits.append(h)
    return {'root': root, 'cfg': cfg, 'namen': namen, 'bestanden': bestanden, 'teksten': teksten, 'hits': hits,
            'niet_utf8': niet_utf8, 'gebouwd': gebouwd}


def vervang_tekst(hit_tekst, naam):
    """Zelfde merk, in dezelfde schrijfwijze: %20-gecodeerd blijft gecodeerd."""
    return quote(naam) if '%' in hit_tekst else naam


def nieuwe_teksten(res, naam):
    """Past groep (a) toe in het geheugen. Geeft {pad: nieuwe tekst} voor gewijzigde bestanden."""
    per = collections.defaultdict(list)
    for h in res['hits']:
        if h.groep == 'a':
            per[h.pad].append(h)
    nieuw = {}
    for pad, hs in per.items():
        t, delen, pos = res['teksten'][pad], [], 0
        for h in sorted(hs, key=lambda x: x.start):
            delen += [t[pos:h.start], vervang_tekst(h.tekst, naam)]; pos = h.eind
        delen.append(t[pos:])
        nieuw[pad] = ''.join(delen)
    return nieuw


# ----------------------------------------------------------------------------------------------- bescherming
def beschermde_tokens(tekst):
    c = collections.Counter()
    for k, rx in BESCHERMD.items():
        for m in rx.finditer(tekst):
            c[(k, m.group(m.lastindex) if m.lastindex else m.group(0))] += 1
    return c


def beschermde_spans(tekst):
    """Spans (start, eind) die nooit door groep (a) geraakt mogen worden: URL's, opslagsleutels, cookies, gebeurtenissen,
    e-mailadressen, Route 18, 18-check, Expeditie 18 en code-ids."""
    sp = []
    for k, rx in BESCHERMD.items():
        for m in rx.finditer(tekst):
            sp.append((m.start(m.lastindex) if m.lastindex else m.start(), m.end(m.lastindex) if m.lastindex else m.end(), k))
    return sp


def controleer_beschermd(res, nieuw):
    """Lijst van fouten: beschermde tokens die na het toepassen anders zijn, en (a)-treffers die een beschermde span raken."""
    fouten = []
    for pad, t2 in nieuw.items():
        t1 = res['teksten'][pad]
        if beschermde_tokens(t1) != beschermde_tokens(t2):
            fouten.append(f'{pad}: beschermde tokens veranderen')
    per = collections.defaultdict(list)
    for h in res['hits']:
        if h.groep == 'a': per[h.pad].append(h)
    for pad, hs in per.items():
        sp = beschermde_spans(res['teksten'][pad])
        for h in hs:
            for a, b, k in sp:
                if h.start < b and a < h.eind:
                    fouten.append(f'{h.vorm()}: (a)-treffer raakt beschermd {k}')
                    break
    return fouten


# ----------------------------------------------------------------------------------------------- diff
def diff_tekst(res, nieuw, volledig=False):
    uit = []
    for pad in sorted(nieuw):
        oud, nw = res['teksten'][pad], nieuw[pad]
        uit.append(f'--- a/{pad}\n+++ b/{pad}')
        if volledig:
            ol, nl = oud.splitlines(keepends=True), nw.splitlines(keepends=True)
            uit += [x.rstrip('\n') for x in list(difflib.unified_diff(ol, nl, n=0))[2:]]
            continue
        ol, nl = oud.split('\n'), nw.split('\n')
        sm = difflib.SequenceMatcher(None, ol, nl, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == 'equal': continue
            uit.append(f'@@ -{i1 + 1},{i2 - i1} +{j1 + 1},{j2 - j1} @@')
            uit += ['-' + inkort(x, y) for x, y in zip(ol[i1:i2], nl[j1:j2])]
            uit += ['+' + inkort(y, x) for x, y in zip(ol[i1:i2], nl[j1:j2])]
    return '\n'.join(uit)


def inkort(regel, andere, rand=70):
    """Lange regels (hele pagina's op een regel) worden tot vensters rond elke wijziging ingekort."""
    if len(regel) <= 400: return regel
    sm = difflib.SequenceMatcher(None, regel, andere, autojunk=False) if len(regel) < 3000 else None
    delen = []
    if sm:
        spans = [(i1, i2) for tag, i1, i2, _, _ in sm.get_opcodes() if tag != 'equal']
    else:
        spans = [(m.start(), m.end()) for m in re.finditer(r'Escape(?:\s|&nbsp;)+18|Opgeregeld', regel)]
    samen = []
    for a, b in spans:
        a, b = max(0, a - rand), min(len(regel), b + rand)
        if samen and a <= samen[-1][1]: samen[-1][1] = b
        else: samen.append([a, b])
    for a, b in samen:
        delen.append(('…' if a else '') + regel[a:b] + ('…' if b < len(regel) else ''))
    return ' [...] '.join(delen) if delen else regel[:400] + '…'


# ----------------------------------------------------------------------------------------------- bouwstappen
def bouwstappen(res, nieuw):
    """Welke builds moeten na het toepassen draaien, afgeleid van de gewijzigde bestanden."""
    rol_van = {h.pad: h.rol for h in res['hits'] if h.groep == 'a'}
    per_rol = collections.defaultdict(list)
    for p in sorted(nieuw): per_rol[rol_van[p]].append(p)
    st = []
    if per_rol['lesfabriek-bron'] or per_rol['gebouwd-lesfabriek']:
        st.append(('lesfabriek', 'python3 tools/lesfabriek/make.py build',
                   'bouwt alle motor-pagina\'s uit tools/lesfabriek/src opnieuw (inclusief CSP-controle). De lesdata-sha1 verandert, dus '
                   'elke lessenbouw krijgt een nieuwe E18_BUILD-versie. Daarna: python3 tools/lesfabriek/build_all.py --verify (moet '
                   'zonder verschil eindigen) en python3 tools/lesfabriek/make.py check.'))
    if per_rol['catalogus'] or any(p in ('lessons.json', 'tools/catalogus.py') for p in nieuw):
        st.append(('catalogus', 'python3 tools/catalogus.py', 'schrijft de catalogusblokken in index.html, lessen.html en les/*.html '
                   'opnieuw uit lessons.json en tools/catalogus.py (die zijn al hernoemd; de uitvoer moet gelijk zijn aan de hernoemde pagina\'s).'))
    if 'eerste-maand/index.html' in nieuw or per_rol['gebouwd-vmbo-a2'] or any('make_vmbo' in p or 'make_a2' in p for p in nieuw):
        st.append(('vmbo/a2', 'python3 tools/lesfabriek/make_vmbo_eerste_maand.py . && python3 tools/lesfabriek/make_a2_eerste_maand.py .',
                   'maakt je-eerste-maand-vmbo en -a2 opnieuw uit eerste-maand/index.html (controle: geen extra diff).'))
    csp = [p for p in sorted(nieuw) if p.endswith('.html') and re.search(r'Content-Security-Policy', res['teksten'][p], re.I)
           and any(h.pad == p and h.groep == 'a' and h.soort in ('html-script', 'html-style', 'html-json') for h in res['hits'])]
    if csp:
        st.append(('csp', 'python3 tools/csp.py --write ' + ' '.join(csp),
                   f'de inline script- of stijlblokken van {len(csp)} pagina\'s veranderen, dus hun sha256-hashes in de CSP ook '
                   '(niet op pagina\'s zonder CSP draaien: dan komt er een standaardbeleid bij). Controle: python3 tools/csp.py <zelfde bestanden>.'))
    kandidaten = {n.split('/')[0] for n in res['namen'] if re.fullmatch(r'[a-z0-9-]+/docent\.pdf', n)}
    slugs = sorted(sl for sl in kandidaten if any(sl in re.split(r'[/.]|__', p) for p in nieuw))
    if slugs:
        st.append(('pdf', 'python3 tools/lesfabriek/make.py pdf ' + ' '.join(slugs),
                   'docent.pdf, checklist dag 1 en pilotpakket per les bevatten het merk en dragen de les-build als stempel; '
                   'dates.spec.mjs faalt als pdf en pagina niet bij elkaar passen. Handgemaakte pakketten (pilotpakket/eerste-maand.pdf, '
                   'tools/*.html naar pdf via tools/html2pdf.py) moeten apart opnieuw: zie het rapport, sectie niet-tekst.'))
    if per_rol['platform']:
        st.append(('platform', 'bouwtool van het platform (buiten deze repo): platform/precache-manifest.json en de cacheversie in platform/sw.js',
                   'hash en versie van de platformbestanden: ' + ', '.join(per_rol['platform'][:6]) + (' ...' if len(per_rol['platform']) > 6 else '')))
    if per_rol['backend']:
        st.append(('backend', 'handmatig: backend/Code.gs in het Apps Script-project plakken en een nieuwe versie uitrollen',
                   'het merk staat in mailonderwerp en afzendernaam; zonder uitrol blijven mails "Escape 18" heten.'))
    st.append(('sitemap', 'python3 tools/sitemap.py   (na het committen; lastmod volgt de laatste commit per bestand)', 'alleen datums, geen merknaam.'))
    st.append(('controle', 'python3 tests/test_hernoem.py  &&  python3 tools/hernoem.py --inventaris',
               'groep (a) moet 0 zijn; de rest staat in b of c. Daarna de e2e-specs content, lesfabriek, dates, english en audit-seo draaien.'))
    return st


def toon_bouwstappen(st):
    uit = ['Bouwstappen na het toepassen (in deze volgorde):']
    for i, (naam, cmd, uitleg) in enumerate(st, 1):
        uit.append(f'  {i}. [{naam}] {cmd}\n       {uitleg}')
    return '\n'.join(uit)


# ----------------------------------------------------------------------------------------------- inventarisrapport
ASSET_PATRONEN = [
    ('PDF-bestanden (docent.pdf, checklists, pilotpakketten, ouders-thuis): merknaam gerenderd in de pagina\'s', r'\.pdf$'),
    ('Open Graph-afbeeldingen (assets/img/og-*.png): merknaam/logo in de afbeelding', r'(^|/)og-[^/]*\.png$'),
    ('Video en poster van de uitleg (assets/video/, walkthrough.*): gesproken en getoonde merknaam', r'(assets/video/|walkthrough)[^/]*\.(mp4|webm|jpg|png)$'),
    ('Pictogrammen en favicons (platform/icons, assets/img/*icon*, *favicon*)', r'(icon|favicon|apple-touch)[^/]*\.(png|ico|svg)$'),
]


EMAIL_MERK = re.compile(r'(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*(?:escape-?18|(?<![A-Za-z0-9])[Ee]18)[A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[a-z]+')


def tel_tokens(res):
    """Aantallen per soort beschermd token over alle tekstbestanden (voor groep b)."""
    cat = collections.OrderedDict((k, collections.Counter()) for k in (
        'URL-pad ollie0409.github.io/escape18 en /escape18/', 'e-mailadressen met merknaam', 'E18_* (constanten, globals)',
        'e18-* (CSS-klassen, data-attributen, gebeurtenissen)', 'e18* overig (functies, variabelen, bestandsnamen)',
        'escape18-* (product-ids, UID\'s, bestandsnamen)', 'anker-id\'s escape-18-*'))
    sleutels, gebeurt = collections.Counter(), collections.Counter()
    tok = re.compile(r'(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*(?:escape-?18|(?<![A-Za-z0-9])[Ee]18)[A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+|https?://[^\s"\'<>)]*escape18[^\s"\'<>)]*'
                     r'|/escape18(?![A-Za-z0-9-])|E18_[A-Za-z0-9_]+|(?<![A-Za-z0-9])[Ee]18-[A-Za-z0-9_-]+|escape18-[A-Za-z0-9_-]*|escape18(?![A-Za-z0-9])'
                     r'|(?<![A-Za-z0-9])[Ee]18[A-Za-z0-9_]*|escape-18-[a-z0-9-]*')
    for pad, t in res['teksten'].items():
        for m in tok.finditer(t):
            s = m.group(0)
            if '@' in s: k = 'e-mailadressen met merknaam'
            elif s.startswith('http') or s == '/escape18': k = 'URL-pad ollie0409.github.io/escape18 en /escape18/'
            elif s.startswith('E18_'): k = 'E18_* (constanten, globals)'
            elif re.match(r'[Ee]18-', s): k = 'e18-* (CSS-klassen, data-attributen, gebeurtenissen)'
            elif s.startswith('escape18'): k = 'escape18-* (product-ids, UID\'s, bestandsnamen)' if len(s) > 8 else 'URL-pad ollie0409.github.io/escape18 en /escape18/'
            elif s.startswith('escape-18'): k = 'anker-id\'s escape-18-*'
            else: k = 'e18* overig (functies, variabelen, bestandsnamen)'
            cat[k][pad] += 1
        for k in ('opslag-sleutel', 'cookie'):
            for m in BESCHERMD[k].finditer(t): sleutels[m.group(2)] += 1
        for m in BESCHERMD['gebeurtenis'].finditer(t): gebeurt[m.group(2)] += 1
    return cat, sleutels, gebeurt


def tel_beschermde_namen(res):
    out = collections.OrderedDict()
    for k in ('Route 18', '18-check', 'Expeditie 18'):
        c = collections.Counter()
        for pad, t in res['teksten'].items():
            n = len(BESCHERMD[k].findall(t))
            if n: c[pad] = n
        out[k] = c
    return out


def rapport(res, volledig=False):
    hits, cfg = res['hits'], res['cfg']
    sha = ''
    try: sha = subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], cwd=res['root'], capture_output=True, text=True).stdout.strip()
    except OSError: pass
    uit = ['# Inventaris: Escape 18 naar Opgeregeld', '',
           f'Gegenereerd door `python3 tools/hernoem.py --inventaris` op commit `{sha}`. Er is nog niets hernoemd. '
           'Indeling per plek in `tools/hernoem-regels.json`: pas een regel aan of zet er een bovenaan om een plek te verplaatsen.', '']
    groepen = {g: [h for h in hits if h.groep == g] for g in 'abc'}
    uit += ['## Samenvatting', '', '| Groep | Betekenis | Treffers | Bestanden |', '|---|---|---:|---:|']
    for g in 'abc':
        uit.append(f'| ({g}) | {GROEPEN[g]} | {len(groepen[g])} | {len({h.pad for h in groepen[g]})} |')
    cat, sleutels, gebeurt = tel_tokens(res)
    ntok = sum(sum(c.values()) for c in cat.values())
    uit += ['', f'Daarnaast staan er {ntok} code-ids, URL-paden en e-mailadressen met "escape18" of "e18" (groep b, hieronder per soort; '
            'ze bevatten geen spatie en geen "Escape 18" en worden dus nooit door de vervanging geraakt).', '']

    # ---- a
    a = groepen['a']
    uit += ['## Groep (a): zichtbare merktekst die verandert', '', '### Per soort tekst', '', '| Soort | Treffers | Bestanden |', '|---|---:|---:|']
    per = collections.defaultdict(list)
    for h in a: per[h.naam].append(h)
    for k, v in sorted(per.items(), key=lambda x: -len(x[1])):
        uit.append(f'| {k} | {len(v)} | {len({h.pad for h in v})} |')
    uit += ['', '### Per rol van het bestand (bepaalt welke build daarna moet draaien)', '', '| Rol | Treffers | Bestanden |', '|---|---:|---:|']
    per = collections.defaultdict(list)
    for h in a: per[h.rol].append(h)
    for k, v in sorted(per.items(), key=lambda x: -len(x[1])):
        uit.append(f'| {k} | {len(v)} | {len({h.pad for h in v})} |')
    uit += ['', '### Meest voorkomende omgevingen (45 tekens voor en na, samengevoegd per gelijke omgeving)', '']
    om = collections.Counter(re.sub(r'\s+', ' ', h.venster[25:85]) for h in a)
    for s, n in om.most_common(25): uit.append(f'- {n}x `{s}`')
    uit += ['', '### Titels en meta-tags (voorbeelden)', '']
    voorb = collections.OrderedDict()
    for h in a:
        if h.naam in ('html-titel', 'html-meta', 'html-json-ld', 'webmanifest') and (h.naam, h.pad.split('/')[0]) not in voorb:
            voorb[(h.naam, h.pad.split('/')[0])] = h
    for (k, _), h in list(voorb.items())[:14]: uit.append(f'- {k}, `{h.vorm()}`: `{h.venster}`')
    uit += ['', '### Top 40 bestanden', '']
    for p, n in collections.Counter(h.pad for h in a).most_common(40): uit.append(f'- {n:4d}  `{p}`')
    if volledig:
        uit += ['', '### Alle (a)-treffers', ''] + [f'- `{h.vorm()}` [{h.naam}] `{h.venster}`' for h in a]
    else:
        uit += ['', f'Alle {len(a)} treffers per bestand en regel: `--inventaris --volledig`; het exacte diff: `--naar X --droog`.']

    # ---- b
    b = groepen['b']
    uit += ['', '## Groep (b): mag NIET veranderen', '', '### Treffers van "Escape 18" die toch niet mee mogen', '',
            '| Reden (regel) | Treffers | Bestanden | Voorbeeld |', '|---|---:|---:|---|']
    per = collections.defaultdict(list)
    for h in b: per[h.naam].append(h)
    for k, v in sorted(per.items(), key=lambda x: -len(x[1])):
        uit.append(f'| {k}: {v[0].reden} | {len(v)} | {len({h.pad for h in v})} | `{v[0].vorm()}` |')
    uit += ['', '### Code-ids, URL-pad en e-mail (bevatten escape18/e18, nooit geraakt)', '', '| Soort | Aantal | Bestanden |', '|---|---:|---:|']
    for k, c in cat.items(): uit.append(f'| {k} | {sum(c.values())} | {len(c)} |')
    mails = sorted({m.group(0) for t in res['teksten'].values() for m in EMAIL_MERK.finditer(t)})
    uit += ['', 'E-mailadressen: ' + (', '.join(f'`{m}`' for m in mails) or 'geen')]
    uit += ['', f'Opslagsleutels (localStorage, sessionStorage, cookie): {len(sleutels)} verschillende, {sum(sleutels.values())} plekken: '
            + ', '.join(f'`{k}`' for k in sorted(sleutels)[:60]) + (' ...' if len(sleutels) > 60 else '')]
    uit += ['', f'Gebeurtenisnamen met e18/escape18: ' + (', '.join(f'`{k}`' for k in sorted(gebeurt)) or 'geen')]
    uit += ['', '### Namen die op het merk lijken en blijven', '', '| Naam | Treffers | Bestanden |', '|---|---:|---:|']
    for k, c in tel_beschermde_namen(res).items(): uit.append(f'| {k} | {sum(c.values())} | {len(c)} |')
    uit += ['', '"Route 18" en "18-check" zijn lesnamen, "Expeditie 18" is het product van een andere organisatie. Ze bevatten het woord Escape niet '
            'en worden niet gematcht; de test controleert dat ze na het toepassen onveranderd zijn.']
    if volledig:
        uit += ['', '### Alle (b)-treffers', ''] + [f'- `{h.vorm()}` [{h.naam}] `{h.venster}`' for h in b]

    # ---- c
    c = groepen['c']
    uit += ['', '## Groep (c): onduidelijk, voor een mens', '', f'{len(c)} treffers. Verplaats ze via `tools/hernoem-regels.json`.', '']
    per = collections.defaultdict(list)
    for h in c: per[h.naam].append(h)
    for k, v in sorted(per.items(), key=lambda x: -len(x[1])):
        uit += [f'### {k} ({len(v)} treffers in {len({h.pad for h in v})} bestanden)', '', v[0].reden, '']
        for p, n in collections.Counter(h.pad for h in v).most_common(): uit.append(f'- `{p}` ({n}x), bijv. regel {next(h.regel for h in v if h.pad == p)}: `{next(h.venster for h in v if h.pad == p)}`')
        uit.append('')
    uit += ['### Niet-tekst: staat het merk in, maar de tekstvervanging raakt het niet', '']
    logo = [p for p, t in res['teksten'].items() if 'viewBox="0 -0.63 156.46 41.00"' in t]
    fav = [p for p, t in res['teksten'].items() if re.search(r'rel="icon" href="data:image/svg\+xml', t)]
    uit.append(f'- Logo: de letters "Escape" en het gele blok met "18" zijn als SVG-paden getekend, inline in {len(logo)} pagina\'s '
               '(`<svg viewBox="0 -0.63 156.46 41.00" class="logo">`) en in `assets/img/logo.svg`, `platform/icons/icon.svg`. Alleen het aria-label '
               'verandert door de tool; een nieuw logo moet apart worden gemaakt en op al die plekken worden vervangen.')
    uit.append(f'- Favicon: {len(fav)} pagina\'s hebben een data-URI-favicon met het "18"-blokje (en `assets/img/` pictogrammen). Idem: nieuw ontwerp nodig.')
    namen = res['namen']
    for omschr, pat in ASSET_PATRONEN:
        l = [n for n in namen if re.search(pat, n)]
        if l: uit.append(f'- {omschr}: {len(l)} bestanden, bijv. `{l[0]}`, `{l[-1]}`. Niet door tekstvervanging te wijzigen.')
    uit.append('- Bestandsnamen met escape18 of e18 (`assets/e18.css`, `assets/video/escape18-uitleg*`, `docenten/escape18-docenten.pdf`, `tools/e18_analyse.py`) '
               'blijven bewust zo: ze staan in URL\'s en in tests.')
    if res['niet_utf8']: uit.append('- Bestanden die geen geldige UTF-8 zijn en overgeslagen zijn: ' + ', '.join(f'`{p}`' for p in res['niet_utf8']))
    uit += ['', '### Bouwstappen die de echte hernoeming moet draaien (afgeleid met een proefnaam)', '']
    nieuw = nieuwe_teksten(res, 'Proefnaam')
    uit += ['```', toon_bouwstappen(bouwstappen(res, nieuw)), '```', '', '## Aandachtspunten voor februari', '',
            '- Elke (a)-wijziging in lesdata of sjabloon verandert de sha1 en dus de `E18_BUILD`-versie van alle motor-pagina\'s, ook van Route 18. '
            'De pilotafspraak (README lesfabriek): Route 18 blijft v1.0 tot eind februari behalve S1/S2-fixes. Kies de datum van de rename daarop.',
            '- `backend/Code.gs` moet handmatig opnieuw worden uitgerold; tot dan stuurt de live backend mails en een health-tekst ("results endpoint") '
            'met de oude naam en zijn de rookproef en backend-tests (die al op de nieuwe naam staan) niet gelijk aan live.',
            '- Wekelijkse digest-mail en verwijderprocedure (groep c, weekoverzicht): reeds verstuurde mails houden het oude onderwerp.',
            '- De omschrijving "escape-lessen" (lesvorm, geen merknaam) blijft staan; meta-descriptions worden 1 teken langer ("Escape 18" is 9, "Opgeregeld" is 10 tekens) '
            'en teksten als "een Escape 18-bestand" worden "een Opgeregeld-bestand".',
            '- Na het toepassen moet `python3 tools/hernoem.py --inventaris` groep (a) = 0 geven; wat dan nog in c staat is een bewuste keuze.']
    return '\n'.join(uit) + '\n'


# ----------------------------------------------------------------------------------------------- opdrachtregel
def geldige_naam(n):
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9 .\-]{0,40}', n or ''):
        raise SystemExit('--naar: alleen letters, cijfers, spaties, punten en koppeltekens (de naam komt ook in HTML, JS en JSON terecht)')
    return n


def main(argv=None):
    ap = argparse.ArgumentParser(description='Hernoem het merk veilig.')
    ap.add_argument('--inventaris', action='store_true'); ap.add_argument('--volledig', action='store_true')
    ap.add_argument('--naar'); ap.add_argument('--droog', action='store_true'); ap.add_argument('--toepassen', action='store_true')
    ap.add_argument('--diff-volledig', action='store_true'); ap.add_argument('--forceer', action='store_true')
    ap.add_argument('--uit'); ap.add_argument('--root', default=ROOT); ap.add_argument('--regels', default=REGELS_PAD)
    o = ap.parse_args(argv)
    if not (o.inventaris or o.droog or o.toepassen): ap.error('kies --inventaris, of --naar NAAM met --droog of --toepassen')
    if o.droog and o.toepassen: ap.error('--droog en --toepassen sluiten elkaar uit')
    res = scan(o.root, laad_regels(o.regels))
    if o.inventaris:
        tekst = rapport(res, o.volledig)
    else:
        naam = geldige_naam(o.naar)
        nieuw = nieuwe_teksten(res, naam)
        fouten = controleer_beschermd(res, nieuw)
        if fouten:
            sys.stderr.write('BESCHERMING SLAAT AAN, niets geschreven:\n  ' + '\n  '.join(fouten[:30]) + '\n'); return 2
        na = sum(1 for h in res['hits'] if h.groep == 'a')
        koptekst = (f'{"Droog: dit zou" if o.droog else "Toegepast:"} {na} treffers in {len(nieuw)} bestanden van "Escape 18" naar "{naam}" '
                    f'(groep a). Groep b en c blijven staan: {sum(h.groep == "b" for h in res["hits"])} en {sum(h.groep == "c" for h in res["hits"])} treffers.')
        if o.droog:
            tekst = koptekst + '\n\n' + diff_tekst(res, nieuw, o.diff_volledig) + '\n\n' + toon_bouwstappen(bouwstappen(res, nieuw)) + '\n'
        else:
            vuil = subprocess.run(['git', 'status', '--porcelain', '--untracked-files=no'], cwd=o.root, capture_output=True, text=True).stdout.strip()
            if vuil and not o.forceer:
                sys.stderr.write('Werkmap heeft wijzigingen; commit of stash ze eerst (of --forceer).\n'); return 2
            for pad, t in nieuw.items():
                with open(os.path.join(o.root, pad), 'wb') as f: f.write(t.encode('utf-8'))
            tekst = koptekst + '\n\n' + toon_bouwstappen(bouwstappen(res, nieuw)) + '\n'
    if o.uit:
        with open(o.uit, 'w', encoding='utf-8', newline='\n') as f: f.write(tekst)
        print(f'geschreven: {o.uit}')
    else:
        sys.stdout.write(tekst)
    return 0


if __name__ == '__main__':
    sys.exit(main())
