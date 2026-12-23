#!/usr/bin/env python3
"""build.py vl|de [--bron MAP] [--release] [--pdf] [--uit MAP]: maakt dist/<editie>/, een los websitepakket voor een gewone webhost.

De lessen komen bij elke build uit de bron (een kopie van de repository, standaard deze), nooit uit een kopie in deze map.
  --bron MAP   map met de lesmappen, bijvoorbeeld een git worktree van claude/demo-deutschland
  --release    echte versie: zonder noindex en zonder voorbeeldbalk. Stopt met een lijst zolang er iets openstaat (plaatshouders,
               noindex, Concept, demo, ontbrekende pdf). Er wordt dan niets in dist gezet.
  --pdf        ook in een voorbeeld de leerkrachtenbladen opnieuw maken met identiteit.json (bij --release gebeurt dat altijd)
  --identiteit BESTAND   ander bestand dan identiteit.json, voor een proef
Zonder --release: voorbeeld met noindex en een zichtbare balk; de leerkrachtenbladen zijn dan nog de bladen uit de bron.

Wat er in een les verandert (alleen in het pakket): lang, noindex, de privacylink, de woorden uit les_tekst in vl.json of de.json, het
Google-adres in de CSP, en oude ongebruikte privacyteksten van de Nederlandse site met een persoonsnaam. Daarna krijgt de CSP nieuwe hashes."""
import argparse, hashlib, html, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

HIER = Path(__file__).resolve().parent
REPO = HIER.parent.parent
sys.path.insert(0, str(REPO / 'tools'))
sys.dont_write_bytecode = True
import csp

FONTS = ['Archivo-100_900-normal-0.woff2', 'AtkinsonHyperlegible-400-normal-1.woff2', 'AtkinsonHyperlegible-700-normal-2.woff2', 'LICENSES.txt']
BALK_CSS = ('.voorbeeldbalk{background:#f2b43c;color:#2a1d00;font:700 15px/1.4 system-ui,Arial,sans-serif;text-align:center;padding:6px 16px;margin:0}'
            '@media print{.voorbeeldbalk{display:none}}')
PLAATSHOUDER = re.compile(r'\[(?:Vertret|Anzahl|naam|vestig|KvK|bestuur|project|eigen|hoster|termijn|datum|aantal|ja,|AI-|KI-|Name|Anschrift|Projekt|Hoster|Frist|Datum)[^\]\n<>{}]{0,70}\]')
PLAATS_DE = {'naam': '[Name der Stiftung]', 'adres': '[Anschrift]', 'kvk': '[KvK-Nummer]', 'bestuurder': '[Vertretungsberechtigte Person]', 'mail': '[Projekt-E-Mail]',
             'datum_verwerkersovereenkomst': '[Datum des Auftragsverarbeitungsvertrags]', 'logtermijn_dagen': '[Anzahl Tage Logdateien]'}
RESTEN = [('plaatshouder', PLAATSHOUDER), ('noindex', re.compile('noindex')), ('Concept of Entwurf', re.compile(r'\b(?:concept|entwurf)', re.I)),
          ('demo', re.compile(r'\bdemo', re.I)), ('voorbeeldbalk', re.compile(r'class="voorbeeldbalk"'))]
VERBODEN = [('Google-adres', re.compile(r'script\.google|googleusercontent|docs\.google|Google Sheet')), ('github.io', re.compile(r'github\.io'))]
TEKST = {'.html', '.js', '.css', '.txt', '.xml', '.svg', ''}


def lees(p): return Path(p).read_text(encoding='utf-8')
def schrijf(p, s): p = Path(p); p.parent.mkdir(parents=True, exist_ok=True); p.write_text(s, encoding='utf-8')


def lesdata(h):
    m = re.search(r'E18_LESSON\s*=\s*', h)
    return json.JSONDecoder().raw_decode(h[m.end():])[0]


class Bouw:
    def __init__(self, a):
        self.a, self.ed, self.release = a, a.editie, a.release
        self.c = json.loads(lees(HIER / f'{a.editie}.json'))
        self.id = {k: str(v) for k, v in json.loads(lees(a.identiteit)).items()}
        if self.ed == 'de':  # nog niet ingevuld in identiteit.json: in de Duitse editie ook de plaatshouder in het Duits
            self.id.update({k: v for k, v in PLAATS_DE.items() if self.id.get(k, '').startswith('[')})
        self.bron = Path(a.bron).resolve()
        self.uit = Path(tempfile.mkdtemp(prefix='e18-site-')) / a.editie
        self.uit.mkdir()
        self.open = []       # wat --release tegenhoudt
        self.lessen = []

    # ---------- woorden ----------
    def datum(self, iso):
        m = re.fullmatch(r'(\d{4})-(\d\d)-(\d\d)', iso)
        if not m: return iso
        return self.c['datumvorm'].format(d=int(m[3]), m=self.c['maanden'][int(m[2]) - 1], j=m[1])

    def waarden(self):
        w = {k: html.escape(v, quote=False) for k, v in self.id.items()}
        if '@' in w['mail']: w['mail'] = f'<a href="mailto:{w["mail"]}">{w["mail"]}</a>'
        w['datum_verwerkersovereenkomst'] = self.datum(self.id['datum_verwerkersovereenkomst'])
        w['checked'] = self.datum(min(L['checked'] for _, L, _ in self.lessen))
        w['valid'] = self.datum(min(L['validUntil'] for _, L, _ in self.lessen))
        m = sorted({L['minutes'] for _, L, _ in self.lessen})
        w['minuten'] = str(m[0]) if len(m) == 1 else f'{m[0]} {"bis" if self.c["lang"] == "de" else "tot"} {m[-1]}'
        telwoord = {'nl-BE': ['', 'één', 'twee', 'drie', 'vier', 'vijf'], 'de': ['', 'eine', 'zwei', 'drei', 'vier', 'fünf']}[self.c['lang']]
        w['aantal'] = telwoord[len(self.lessen)]
        w['domein'] = self.c['domein']
        return w

    def vul(self, s, w):
        r = re.sub(r'\{\{(\w+)\}\}', lambda m: w[m[1]], s)
        assert '{{' not in r, re.findall(r'.{20}\{\{.{20}', r)
        return r

    # ---------- lessen ----------
    def les(self, spec):
        slug = next((m for m in spec['map'] if (self.bron / m / 'index.html').exists()), None)
        if not slug: sys.exit(f'Geen lesmap {" of ".join(spec["map"])} in {self.bron}. Geef de juiste map met --bron.')
        src, doel = self.bron / slug, self.uit / slug
        h = lees(src / 'index.html')
        h = self.les_html(h, slug)
        L = lesdata(h)
        schrijf(doel / 'index.html', h)
        subprocess_csp(doel / 'index.html')
        for f in sorted(src.iterdir()):
            if f.name in ['index.html', *self.c['eigen_paginas'], self.c['pdf']['bestand']] or f.is_dir(): continue
            if f.suffix == '.html':
                self.extra.append((slug, f.name, self.les_woorden(lees(f))))  # bijvoorbeeld stand.html van de Duitse lessen
            else: shutil.copyfile(f, doel / f.name)
        self.pdf(slug, L)
        if L['title'] != spec['titel']: self.open.append(f'{slug}/index.html: de les heet nog "{L["title"]}", de site zegt "{spec["titel"]}"')
        for ref in set(re.findall(r'\(((?:\.\./[\w-]+/)?[\w-]+\.html)\)', json.dumps(L['teacher'], ensure_ascii=False))):
            if not (doel / ref).resolve().exists(): self.later.append((slug, doel / ref, ref))
        self.lessen.append((spec, L, slug))

    def les_woorden(self, h):
        for a, b in self.c['les_tekst'] + (self.c['les_tekst_release'] if self.release else []):
            h = re.sub(a, b, h, flags=re.S)
        if self.release: h = re.sub(r'<meta name="robots" content="noindex">\n?', '', h)
        elif 'name="robots"' not in h: h = h.replace('<title>', '<meta name="robots" content="noindex"><title>', 1)
        return h

    def pagina_balk(self, h):
        if self.release: return h
        assert '</head>' in h and re.search(r'<body[^>]*>', h)
        h = h.replace('</head>', f'<style>{BALK_CSS}</style></head>', 1)
        return re.sub(r'(<body[^>]*>)', rf'\1<p class="voorbeeldbalk">{self.c["voorbeeldbalk"]}</p>', h, count=1)

    def les_html(self, h, slug):
        def een(a, b, s, n=None, flags=re.S):
            s, k = re.subn(a, b, s, flags=flags)
            if not k or (n and k != n): sys.exit(f'{slug}: "{a[:70]}" staat {k} keer in de les. De les is veranderd: pas build.py aan.')
            return s
        h = self.les_woorden(h)
        h = een(r'connect-src https://script\.google\.com https://script\.googleusercontent\.com', "connect-src 'none'", h, 1)
        h = een(r"const privacyHref = \(\) => '[^'\n]*';[^\n]*", f"const privacyHref = () => '../{self.c['privacypagina']}';", h, 1)
        # de deelregel na de les: altijd het adres van de les zelf, er is geen map les/ op deze site
        h = een(r'''listed = !document\.querySelector\('meta\[name="robots"\]\[content\*="noindex"\]'\);''', 'listed = false;', h, 1)
        if self.c['les_lang']:
            a, b = self.c['les_lang']
            h = een(rf'<html lang="{a}">', f'<html lang="{b}">', h, 1)
            h = een(r'document\.documentElement\.lang = lang;', f"document.documentElement.lang = lang === '{a}' ? '{b}' : lang;", h)
        # dode teksten van de Nederlandse privacypagina (de engine draagt ze mee, geen les toont ze) en interne notities
        h = re.sub(r"\b(google|where|who|dpa|fbQuote): '(?=[^'\n]*(?:Google|Olivier))(?:[^'\\\n]|\\.)*'", r"\1: ''", h)
        h = re.sub(r'"_note":"(?:[^"\\]|\\.)*",', '', h)
        h = re.sub(r',"_note":"(?:[^"\\]|\\.)*"', '', h)
        h = h.replace('Olivier Runge', 'Escape 18').replace('Olivier', 'Escape 18')
        h = h.replace('concept-afwijking', 'afwijking').replace('pilotafwijkingen, concept 12', 'pilotafwijkingen, 12')
        return self.pagina_balk(h)

    def pdf(self, slug, L):
        P, doel = self.c['pdf'], self.uit / slug / self.c['pdf']['bestand']
        if not (self.release or self.a.pdf):
            if (self.bron / slug / P['bestand']).exists(): shutil.copyfile(self.bron / slug / P['bestand'], doel)
            else: self.open.append(f'{slug}/{P["bestand"]}: ontbreekt in de bron')
            return
        # schaduwkopie van het pdf-script en de lesdata, met de woorden en de identiteit van deze site erin
        s = Path(tempfile.mkdtemp(prefix='e18-pdf-')); t = s / 'tools' / 'lesfabriek'
        shutil.copytree(self.bron / 'tools' / 'lesfabriek', t, ignore=shutil.ignore_patterns('__pycache__', 'out', 'site')); (s / slug).mkdir()
        w = {**self.id, 'domein': self.c['domein']}
        regels = P['tekst'] + (P['na_akkoord_ai'] if self.id['ai_zin_goedgekeurd'].strip().lower() == 'ja' else [])
        for f in (t / P['script'], t / 'src' / 'lesdata' / f'{slug}.json'):
            x = lees(f)
            for a, b in regels + self.c['les_tekst']:
                b = re.sub(r'\{\{(\w+)\}\}', lambda m: w[m[1]].replace('\\', '').replace("'", '’').replace('"', '’'), b)
                x = re.sub(a, b if '\\1' in b else b.replace('\\', '\\\\'), x)
            schrijf(f, x)
        r = subprocess.run([sys.executable, str(t / P['script']), slug], capture_output=True, text=True, env={**os.environ, 'PYTHONDONTWRITEBYTECODE': '1'})
        if (s / slug / P['bestand']).exists(): shutil.copyfile(s / slug / P['bestand'], doel)
        else: self.open.append(f'{slug}/{P["bestand"]}: maken mislukt: {(r.stderr or r.stdout).strip().splitlines()[-1:] }')
        shutil.rmtree(s)

    # ---------- gewone pagina's ----------
    def kaart(self, spec, L, slug):
        l, e = self.c['labels'], lambda x: html.escape(x, quote=False)
        beeld = HIER / 'beelden' / self.ed / f'{slug}.webp'
        fig = ''
        if beeld.exists():
            shutil.copyfile(beeld, self.uit / 'assets' / 'beelden' / beeld.name)
            fig = f'<figure><img src="assets/beelden/{slug}.webp" width="1280" height="800" alt="{html.escape(spec["beeld"])}" loading="lazy"></figure>'
        else: self.open.append(f'assets/beelden/{slug}.webp: geen schermbeeld, maak het met beelden.py')
        zaken = ''.join(f'<li><span class="nr" aria-hidden="true">{i}</span>{e(r["title"])}</li>' for i, r in enumerate(L['rooms'], 1))
        nag = l['nagekeken_tekst'].format(checked=self.datum(L['checked']), valid=self.datum(L['validUntil']), versie=L['lessonVersion'])
        blad = self.c['pdf']['bestand']
        knop = f'<a class="btn" href="{slug}/{blad}">{l["blad"]}</a>' if (self.uit / slug / blad).exists() else f'<span class="small">{l["geen_blad"]}</span>'
        naam = f' <span class="sr">: {e(spec["titel"])}</span>'
        return (f'<article class="les">{fig}<div><h3>{e(spec["titel"])}</h3><p>{e(spec["doen"])}</p><ol class="zaken">{zaken}</ol>'
                f'<dl class="rij"><div><dt>{l["eindterm"]}</dt><dd>{e(spec["eindterm"])}</dd></div>'
                f'<div><dt>{l["duur"]}</dt><dd>45 {f"Minuten, davon {L['minutes']} Minuten Escape" if self.c["lang"] == "de" else f"minuten, met {L['minutes']} minuten escape"}</dd></div>'
                f'<div><dt>{l["wie"]}</dt><dd>{e(spec["wie"])}</dd></div><div><dt>{l["nagekeken"]}</dt><dd>{nag}</dd></div></dl>'
                f'<p class="btns"><a class="btn hoofd" href="{slug}/">{l["open"]}{naam}</a> <a class="btn" href="{slug}/{self.lehrkraft(slug)}">{l["scherm"]}{naam}</a> {knop}</p></div></article>')

    def lehrkraft(self, slug):  # het Duitse adres van het leerkrachtenscherm, als de les het kent
        return '#lehrkraft' if self.ed == 'de' and "location.hash === '#lehrkraft'" in lees(self.uit / slug / 'index.html') else '#docent'

    def paginas(self):
        c, w = self.c, self.waarden()
        css = lees(HIER / 'site.css'); schrijf(self.uit / 'assets' / 'site.css', css); v = hashlib.sha256(css.encode()).hexdigest()[:8]
        w['lessen'] = '\n'.join(self.kaart(*x) for x in self.lessen)
        for p in c['paginas']: schrijf(self.uit / p['bestand'], self.pagina(p, self.vul(lees(HIER / 'teksten' / self.ed / (p['bestand'] + '.tpl')), w), w, v, '/' if p['bestand'] == '404.html' else ''))
        for slug, naam, t in self.extra:  # een losse pagina uit een lesmap krijgt het uiterlijk van de site
            body = re.search(r'<body[^>]*>(.*)</body>', t, re.S)[1]
            for x in c['eigen_paginas']: body = body.replace(f'href="{x}"', f'href="../{x}"')
            body = body.replace('<table>', '<table class="tabel">'); titel = re.search(r'<title>(.*?)</title>', t, re.S)[1]
            titel = re.sub(r'\s*\((?:Entwurf|concept)\)', '', html.unescape(titel))
            schrijf(self.uit / slug / naam, self.pagina({'bestand': naam, 'titel': titel, 'beschrijving': titel, 'map': slug + '/'}, f'<div class="wrap blad">{body}</div>', w, v, '../'))

    def pagina(self, p, body, w, v, diep):
            c, f = self.c, p['bestand']; is404 = f == '404.html'; url = f'https://{c["domein"]}/' + p.get('map', '') + ('' if f == 'index.html' else f)
            menu = ''.join(f'<li><a href="{h}"{" aria-current=" + chr(34) + "page" + chr(34) if h == f else ""}>{t}</a></li>' for h, t in c['menu'])
            kop = [f'<!doctype html>\n<html lang="{c["lang"]}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">',
                   f'<meta http-equiv="Content-Security-Policy" content="{PAGINA_CSP}">', '<meta name="referrer" content="no-referrer">',
                   f'<title>{html.escape(p["titel"])}</title>', f'<meta name="description" content="{html.escape(p["beschrijving"])}">']
            if not self.release: kop.append('<meta name="robots" content="noindex">')
            if not is404: kop += [f'<link rel="canonical" href="{url}">', '<meta property="og:type" content="website">', f'<meta property="og:title" content="{html.escape(p["titel"])}">',
                                  f'<meta property="og:description" content="{html.escape(p["beschrijving"])}">', f'<meta property="og:url" content="{url}">']
            kop += ['<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">', '<link rel="icon" href="assets/favicon-32.png" sizes="32x32" type="image/png">',
                    '<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">', f'<link rel="stylesheet" href="assets/site.css?v={v}">', '</head>']
            balk = '' if self.release else f'<p class="voorbeeldbalk">{c["voorbeeldbalk"]}</p>\n'
            s = '\n'.join(kop) + (f'\n<body>\n<a class="skip" href="{f}#inhoud">{c["naar_inhoud"]}</a>\n{balk}<header class="top"><div class="wrap"><a class="brand" href="./" aria-label="{c["home"]}">'
                 f'<span class="mark" aria-hidden="true">18</span><span><b>Escape 18</b><small>{c["merk"]}</small></span></a>\n<nav aria-label="{c["menunaam"]}"><ul>{menu}</ul></nav></div></header>\n'
                 f'<main id="inhoud">\n@@INHOUD@@\n</main>\n<footer class="voet"><div class="wrap"><ul>{"".join(f"<li>{x}</li>" for x in c["voet"])}</ul>'
                 f'<p>{self.vul(c["voettekst"], w)}</p><p>{c["voetlicentie"]}</p></div></footer>\n</body>\n</html>\n')
            vanaf = lambda x: re.sub(r'(href|src)="(?!https?:|mailto:|/|#)(?:\./)?', rf'\1="{diep}', x) if diep else x
            s = vanaf(s).replace(f'class="skip" href="{diep}{f}#', 'class="skip" href="#')  # 404 staat op elk adres: links vanaf de hoofdmap
            return s.replace('@@INHOUD@@', (vanaf(body) if is404 else body).strip())

    def rest(self):
        c, u = self.c, self.uit
        for n in ('favicon.svg', 'favicon-32.png', 'apple-touch-icon.png'): shutil.copyfile(REPO / 'assets' / 'img' / n, u / 'assets' / n)
        shutil.copyfile(REPO / 'assets' / 'img' / 'favicon-32.png', u / 'favicon.ico')  # browsers vragen dit adres vanzelf op; een png-inhoud werkt
        (u / 'assets' / 'fonts').mkdir()
        for n in FONTS: shutil.copyfile(REPO / 'assets' / 'fonts' / n, u / 'assets' / 'fonts' / n)
        mail = self.id['mail']
        schrijf(u / 'config.js', '/* Escape 18: deze site ontvangt geen antwoorden. endpoint blijft leeg. */\n'
                f'window.E18_CONFIG = {{ endpoint: "", contact: {json.dumps(mail, ensure_ascii=False)} }};\n')
        basis = f'https://{c["domein"]}/'
        schrijf(u / 'robots.txt', f'User-agent: *\nDisallow:\n\nSitemap: {basis}sitemap.xml\n' if self.release else 'User-agent: *\nDisallow: /\n')
        urls = [basis + ('' if p['bestand'] == 'index.html' else p['bestand']) for p in c['paginas'] if not p.get('buiten_sitemap')] + [f'{basis}{s}/' for _, _, s in self.lessen]
        schrijf(u / 'sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{x}</loc></url>\n' for x in urls) + '</urlset>\n')
        schrijf(u / '.htaccess', lees(HIER / 'htaccess.txt').replace('@DOMEIN@', c['domein']).replace('@CSP@', PAGINA_CSP + "; frame-ancestors 'none'")
                .replace('@ROBOTS@', '' if self.release else '  Header always set X-Robots-Tag "noindex"\n'))
        for _, _, s in self.lessen:
            for pad in sorted((u / s).glob('*.html')):
                if pad.name == 'index.html': les_csp = html.unescape(csp.META_RE.search(lees(pad))[1])
            schrijf(u / s / '.htaccess', '# Gemaakt door build.py: de hashes horen bij index.html in deze map. Upload ze altijd samen.\n<IfModule mod_headers.c>\n'
                    + f'  Header always set Content-Security-Policy "{les_csp}; frame-ancestors \'self\' https:"\n'
                    + ''.join(f'  <Files "{n}">\n    Header always set Content-Security-Policy "{b}; frame-ancestors \'none\'"\n  </Files>\n' for n, b in [(x, PAGINA_CSP) for m, x, _ in self.extra if m == s]) + '</IfModule>\n')

    # ---------- controle van de tekst ----------
    def controle(self):
        fout = []
        eigen = re.findall(r'[\w.+-]+@(?:gmail|googlemail)\.com', lees(REPO / 'config.js')) + re.findall(r'macros/s/([\w-]{30,})/exec', lees(REPO / 'config.js'))
        for f in sorted(self.uit.rglob('*')):
            if f.is_dir(): continue
            rel = str(f.relative_to(self.uit))
            if f.suffix == '.pdf': t = subprocess.run(['pdftotext', '-layout', str(f), '-'], capture_output=True, text=True).stdout
            elif f.suffix in TEKST: t = lees(f)
            else: continue
            if any(x in t for x in eigen): fout.append(f'{rel}: het persoonlijke mailadres of het Google-adres uit config.js')
            for naam, r in VERBODEN:
                if r.search(t): fout.append(f'{rel}: {naam}')
            for naam, r in RESTEN:
                v = [re.sub(r'\s+', ' ', t[max(0, m.start() - 25):m.end() + 25]).strip() if naam != 'plaatshouder' else m[0] for m in r.finditer(t)]
                if naam == 'plaatshouder': v = [x for x in v if x not in self.id.values()]  # die staan al bij identiteit.json
                if v: self.open.append(f'{rel}: {naam}, {len(v)} keer: ' + '; '.join(list(dict.fromkeys(v))[:4]))
        i = self.id
        leeg = [f'identiteit.json: {k} is nog {v}' for k, v in i.items() if v.startswith('[')]
        self.open[:0] = leeg
        if self.release and not leeg:
            if not re.fullmatch(r'\d{8}', i['kvk']): self.open.append('identiteit.json: kvk moet 8 cijfers zijn')
            if not re.fullmatch(r'[^@\s\[\]]+@[^@\s\[\]]+\.[a-z]+', i['mail']) or 'gmail' in i['mail']: self.open.append('identiteit.json: mail moet een projectadres zijn, geen Gmail')
            if not re.fullmatch(r'\d{4}-\d\d-\d\d', i['datum_verwerkersovereenkomst']): self.open.append('identiteit.json: datum_verwerkersovereenkomst moet JJJJ-MM-DD zijn')
            if not i['logtermijn_dagen'].isdigit(): self.open.append('identiteit.json: logtermijn_dagen moet een getal zijn, gelijk aan de instelling in konsoleH')
        if i['ai_zin_goedgekeurd'].strip().lower() != 'ja' and not leeg: self.open.append('identiteit.json: ai_zin_goedgekeurd is niet "ja" (de zin over AI staat op de site en op de bladen)')
        for slug, pad, ref in self.later:
            if not pad.resolve().exists(): self.open.append(f'{slug}/index.html: verwijst naar {ref}, die pagina bestaat niet')
        return fout

    def run(self):
        self.later, self.extra = [], []
        (self.uit / 'assets' / 'beelden').mkdir(parents=True)
        for spec in self.c['lessen']: self.les(spec)
        self.paginas(); self.rest()
        fout = self.controle()
        if fout: sys.exit('STOP, dit mag nooit in het pakket:\n  ' + '\n  '.join(fout))
        doel = Path(self.a.uit).resolve() if self.a.uit else HIER / 'dist' / self.ed
        if self.release and self.open:
            print(f'NIET KLAAR voor --release: {len(self.open)} punten. Er is niets in {doel} gezet.'); print('\n'.join('  - ' + x for x in self.open)); return 1
        shutil.rmtree(doel, ignore_errors=True); shutil.copytree(self.uit, doel); shutil.rmtree(self.uit.parent)
        n = [f for f in doel.rglob('*') if f.is_file()]
        print(f'{"RELEASE" if self.release else "VOORBEELD"} {self.ed}: {doel}, {len(n)} bestanden, {sum(f.stat().st_size for f in n) / 1e6:.2f} MB')
        if not self.release:
            for x in self.open:
                if 'schermbeeld' in x or 'ontbreekt' in x or 'bestaat niet' in x or 'heet nog' in x: print('  let op:', x)
            print(f'Wat nog open staat voor de echte site: python3 build.py {self.ed} --release')
        return 0


PAGINA_CSP = "default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'"


def subprocess_csp(f):
    st, p = csp.write(str(f))
    if st != 'OK': sys.exit(f'{f}: CSP klopt niet: {p}')


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('editie', choices=['vl', 'de'])
    p.add_argument('--bron', default=str(REPO)); p.add_argument('--release', action='store_true'); p.add_argument('--pdf', action='store_true')
    p.add_argument('--uit'); p.add_argument('--identiteit', default=str(HIER / 'identiteit.json'))
    sys.exit(Bouw(p.parse_args()).run())
