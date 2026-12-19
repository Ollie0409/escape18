"""18 Hulp: statische HTML uit gecontroleerde inhoud (fase 2, verticale plak, 12 december 2026).

Wordt aangeroepen door tools/hulp_build.py --html <map>. Geen JavaScript nodig om te lezen, geen verzoek naar andere
domeinen (alleen gewone links), CSP per pagina, noindex. De uitvoer is deterministisch: opnieuw bouwen geeft geen verschil.
"""
import datetime as dt
import hashlib
import html
import json
import re
import shutil
from pathlib import Path

import echte_hulp as eh
import hulp_build as hb
import hulp_iconen

AFZENDER_NAAM = {
    'cak': 'CAK', 'zorgverzekeraar': 'Zorgverzekeraar', 'toeslagen': 'Toeslagen', 'belastingdienst': 'Belastingdienst',
    'duo': 'DUO', 'cjib': 'CJIB', 'gemeente': 'Gemeente', 'incassobureau': 'Incassobureau', 'deurwaarder': 'Deurwaarder',
    'energie-telecom': 'Energie of telefoon', 'svb': 'SVB', 'betaaldienst': 'Achteraf betalen', 'rdw': 'RDW', 'donorregister': 'Donorregister',
    'defensie': 'Defensie', 'werkgever': 'Werkgever', 'school': 'School of stage', 'nep': 'Nepberichten',
}
CSP = ("default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; script-src 'self'; worker-src 'self'; "
       "manifest-src 'self'; base-uri 'none'; form-action 'none'")
CONTACT = 'olivierrunge@gmail.com'
GEGENEREERD = ('index.html', 'hulp.css', 'checklist.js', 'app.js', 'sw.js', 'manifest.webmanifest', 'icoon.svg', 'icoon-192.png', 'icoon-512.png', 'icoon-maskable-512.png', 'apple-touch-icon.png', 'zoek.js', 'agenda.js', 'gemeente.js', 'zoek', 'brief', 'afzender', 'route', 'gratis-hulp', 'checklist')
GROEPEN = [('nu-al', 'Nu al'), ('maand-van-verjaardag', 'In de maand dat je 18 wordt'), ('daarna', 'Daarna'),
           ('jaarlijks', 'Elk jaar'), ('ouders', 'Voor je ouders')]
MAAND_NAMEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober',
               'november', 'december']

CSS = """/* 18 Hulp: gegenereerd door tools/hulp_html.py. Kleuren en maten uit het Escape 18-designsystem. */
@font-face{font-family:"Atkinson Hyperlegible";font-weight:400;font-display:swap;src:url(../assets/fonts/AtkinsonHyperlegible-400-normal-1.woff2) format("woff2")}
@font-face{font-family:"Atkinson Hyperlegible";font-weight:700;font-display:swap;src:url(../assets/fonts/AtkinsonHyperlegible-700-normal-2.woff2) format("woff2")}
@font-face{font-family:"Archivo";font-weight:100 900;font-display:swap;src:url(../assets/fonts/Archivo-100_900-normal-0.woff2) format("woff2")}
:root{color-scheme:light dark;--bg:#f3f6f5;--panel:#fff;--sunk:#e8efed;--ink:#10262f;--muted:#52666d;--line:#d0dcd9;--teal:#036b66;--teal-ink:#fff;--teal-soft:#d9efec;--sun:#f2b43c;--sun-ink:#2a1d00;--warn:#9a5b00;--warn-soft:#fbecd2;--stop:#a3313a;--stop-soft:#f8dfe1}
@media screen and (prefers-color-scheme:dark){:root{--bg:#0d191d;--panel:#132328;--sunk:#0f1e22;--ink:#e3eeec;--muted:#9db1b3;--line:#2a4047;--teal:#3db3a9;--teal-ink:#06201e;--teal-soft:#183a38;--warn:#f0b35a;--warn-soft:#3a2b12;--stop:#f08a90;--stop-soft:#3d1c20}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 "Atkinson Hyperlegible",system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--teal);text-underline-offset:2px}
a:focus-visible,.skip:focus{outline:3px solid var(--ink);outline-offset:2px;box-shadow:0 0 0 6px var(--sun)}
.skip{position:absolute;left:-9999px}.skip:focus{left:16px;top:8px;background:var(--panel);padding:8px;z-index:2}
header,main,footer{max-width:40rem;margin:0 auto;padding:16px;overflow-wrap:anywhere}
header{background:var(--panel);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;border-bottom:1px solid var(--line)}
.merk{display:flex;align-items:center;gap:10px;font:800 17px/1 Archivo,"Arial Narrow",Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:var(--ink);text-decoration:none;min-height:44px}
.terug{display:inline-flex;align-items:center;min-height:44px;font-weight:700}
.merk span{display:inline-flex;width:34px;height:34px;border-radius:9px;background:var(--sun);color:var(--sun-ink);align-items:center;justify-content:center}
.stempel{background:var(--sun);color:var(--sun-ink);font-weight:700;font-size:14px;padding:2px 10px;border-radius:99px}
h1,h2{font-family:Archivo,"Arial Narrow",Arial,sans-serif;line-height:1.15}
h1{font-size:1.9rem;font-weight:800;margin:.4rem 0}
h2{font-size:1.35rem;font-weight:750;margin:0 0 .4rem}
h3{font-size:1rem;margin:0 0 .2rem}
.kicker,.klein{font-size:14px;line-height:1.5;color:var(--muted)}
.kicker{font-weight:700;margin:0}
.lead{font-size:1.125rem;color:var(--muted)}
section{margin:1.5rem 0}
.kaart{background:var(--panel);border:1px solid var(--line);border-radius:11px;padding:12px 14px;margin:.6rem 0}
.snel{background:var(--teal-soft);border-radius:11px;padding:16px}
.nood{background:var(--stop-soft);border-radius:11px;padding:12px 16px;margin:1rem 0}
.nood p{margin:.3rem 0}
.naar-echte-hulp{background:var(--stop-soft);border-radius:11px;padding:10px 14px;margin:1rem 0;font-weight:700}
.snel p{margin:.2rem 0 .8rem}
.groot{font-weight:700;font-size:1.125rem}
.let-op{background:var(--warn-soft);border-radius:11px;padding:16px}
.uitleg{background:var(--sunk);border-radius:11px;padding:14px}
.begrip{text-decoration-style:dotted;text-decoration-thickness:2px}
.tegels a{overflow-wrap:break-word;hyphens:auto;-webkit-hyphens:auto}.tegels small{hyphens:manual;-webkit-hyphens:manual}
.begrip:target{background:var(--warn-soft);scroll-margin-top:24px}
.terug-tekst{display:inline-flex;align-items:center;min-height:44px}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
.woord:target{outline:3px solid var(--sun);outline-offset:4px;border-radius:4px;scroll-margin-top:24px}
.letters{display:flex;flex-wrap:wrap;gap:6px}.letters a{display:inline-flex;min-width:44px;min-height:44px;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:9px;background:var(--panel);font-weight:700}
.zk-lijst{list-style:none;padding:0}.zk-lijst>li{padding:8px 0;border-bottom:1px solid var(--line)}.zk-lijst ul{margin:4px 0 0;padding-left:18px}
#zk{width:100%;box-sizing:border-box;min-height:44px;font:inherit;padding:8px;border:2px solid var(--ink);border-radius:9px;background:var(--panel);color:var(--ink)}
.agenda{border-top:1px solid var(--line);margin-top:12px;padding-top:4px}
input[type=date]{min-width:12rem;min-height:44px;font:inherit;padding:6px 8px;border:2px solid var(--ink);border-radius:9px;background:var(--panel);color:var(--ink)}
input[aria-invalid=true]{border-color:var(--stop)}
.zoekstart #zs{min-height:44px;font:inherit;padding:8px;border:2px solid var(--ink);border-radius:9px;background:var(--panel);color:var(--ink);width:100%;max-width:22rem;box-sizing:border-box}
.zoekstart .bel{margin-top:8px}
::placeholder{color:var(--muted);opacity:1}
.balk{background:var(--warn-soft);border-left:6px solid var(--warn);padding:10px 16px;margin:0}
.balk p{max-width:46rem;margin:0 auto}
.tegels{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.tegels a,.knop{position:relative;display:flex;flex-direction:column;justify-content:center;min-height:56px;padding:12px 34px 12px 12px;background:var(--panel);border:1px solid var(--muted);border-radius:11px;color:var(--ink);text-decoration:none;font-weight:700}
.tegels small{font-weight:400;color:var(--muted);font-size:14px}
.tegels a::after,.knop::after{content:"";position:absolute;right:16px;top:50%;width:9px;height:9px;border-top:2px solid var(--muted);border-right:2px solid var(--muted);transform:translateY(-50%) rotate(45deg)}
.knop{min-height:48px;margin:.5rem 0}
.vast{color:var(--ink);font-weight:700;margin:0}
.breed{display:flex;width:100%}
.lijst-links a{display:inline-flex;align-items:center;min-height:44px}
.knop.rood{background:var(--stop-soft)}
.knop.groen{background:var(--teal-soft)}
.bel{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border:2px solid var(--teal);border-radius:9px;font-weight:700;text-decoration:none}
label.vink{display:flex;gap:10px;align-items:flex-start;min-height:44px}
label.vink input{width:24px;height:24px;margin:0;flex-shrink:0}
.ck-lijst{list-style:none;padding:0}
select,input[type=number]{font:inherit;min-height:44px;padding:0 10px;border:2px solid var(--muted);border-radius:8px;background:var(--panel);color:var(--ink)}
button.bel{background:var(--panel);color:var(--teal);font:inherit;font-weight:700;cursor:pointer}
button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid var(--ink);outline-offset:2px;box-shadow:0 0 0 6px var(--sun)}
[hidden]{display:none!important}
details summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}
ol,ul{padding-left:1.4rem}li{margin:.3rem 0}
blockquote{margin:.6rem 0;padding:10px 14px;border-radius:11px;background:var(--teal-soft)}
footer{border-top:1px solid var(--line);font-size:14px;color:var(--muted)}
@media print{:root{--ink:#000;--muted:#333;--teal:#000}body{background:#fff}.skip{display:none}header .stempel{border:1px solid #000}.snel,.let-op,.uitleg,.kaart{border:1px solid #000;break-inside:avoid}a{color:inherit}.bronnen a::after,#gratis-hulp a[href^="http"]::after,.kaart a[href^="http"]::after{content:" (" attr(href) ")";word-break:break-all}#ck-form,#zk-form,#zs-form,#ag-vak,#gm-vak>p,#wis-vak,.letters,.terug-tekst{display:none!important}}
"""


def esc(s):
    return html.escape(s, quote=True)


def tekst_html(tekst, diensten, diepte):
    """Tags weg, {hulp:id} als link naar de hulpkaart, rest ge-escaped."""
    tekst = hb.TAG_RE.sub('', tekst).strip()
    delen, pos = [], 0
    for m in hb.HULP_RE.finditer(tekst):
        delen.append(esc(tekst[pos:m.start()]))
        d = diensten.get(m.group(1), {})
        pagina = 'route/echte-hulp/' if d.get('soort') == hb.ECHTE_HULP else 'gratis-hulp/'
        delen.append('<a href="%s%s#%s">%s</a>' % ('../' * diepte, pagina, esc(m.group(1)), esc(d.get('naam', m.group(1)))))
        pos = m.end()
    delen.append(esc(tekst[pos:]))
    return re.sub(r'\s+', ' ', ''.join(delen)).strip()


def blokken(regels):
    """Regels van een sectie als blokken: ('p'|'ol'|'ul'|'citaat', [teksten])."""
    uit = []
    for nr, tekst, citaat in hb.alineas(regels):
        bron = next((r for n, r in regels if n == nr), '').strip()
        soort = 'citaat' if citaat else 'ol' if re.match(r'^\d+\.\s', bron) else 'ul' if bron.startswith('- ') else 'p'
        if uit and uit[-1][0] == soort and soort in ('ol', 'ul'):
            uit[-1][1].append(tekst)
        else:
            uit.append((soort, [tekst]))
    return uit


def sectie_html(regels, diensten, diepte):
    uit = []
    for soort, teksten in blokken(regels):
        t = [tekst_html(x, diensten, diepte) for x in teksten]
        if soort == 'p':
            uit.append('<p>%s</p>' % t[0])
        elif soort == 'citaat':
            uit.append('<blockquote><p>%s</p></blockquote>' % re.sub(r'^&quot;(.*)&quot;$', '\u201e\\1\u201d', t[0]))
        else:
            uit.append('<%s>%s</%s>' % (soort, ''.join('<li>%s</li>' % x for x in t), soort))
    return '\n'.join(uit)


def contact_html(c, naam=''):
    k, w = c['kanaal'], c['waarde']
    tijden = ' <span class="klein">%s</span>' % esc(c['tijden']) if c.get('tijden') else ''
    nummer = re.sub(r'[^\d+]', '', w)
    if k == 'telefoon':
        return '<a class="bel" href="tel:%s">Bel %s</a>%s' % (nummer, esc(w), tijden)
    if k == 'sms':
        return '<a class="bel" href="sms:%s">Stuur een sms naar %s</a>%s' % (nummer, esc(w), tijden)
    if k == 'whatsapp':
        return 'WhatsApp: %s%s' % (esc(w), tijden)
    if k == 'mail':
        return '<a href="mailto:%s">%s</a>%s' % (esc(w), esc(w), tijden)
    if k in ('chat', 'formulier'):
        return '<a class="bel" href="%s">%s</a>%s' % (esc(w), ('Chat met ' + naam) if k == 'chat' else 'Naar het formulier', tijden)
    return '%s%s' % (esc(w), tijden)


def dienst_html(did, d, met_id, niveau=3):
    kosten = ' Gratis.' if d.get('kosten') == 'gratis' else ' Lokaal tarief.' if d.get('kosten') == 'lokaal-tarief' else ''
    lo, hi = d.get('leeftijd_min'), d.get('leeftijd_max')
    leeftijd = (' Voor %s tot en met %s jaar.' % (lo, hi) if lo and hi else ' Vanaf %s jaar.' % lo if lo
                else ' Tot en met %s jaar.' % hi if hi else '')
    contact = ''.join('<p>%s</p>' % contact_html(c, d['naam']) for c in d.get('contact', []))
    return '<div class="kaart"%s><h%d>%s</h%d><p>%s%s%s</p>%s</div>' % (
        ' id="%s"' % esc(did) if met_id else '', niveau, esc(d['naam']), niveau, esc(d.get('wat', '')), kosten, leeftijd, contact)


class Site:
    def __init__(self, build):
        self.b = build
        self.voorbeeld = any(f.fm.get('voorbeeld') == 'ja' for f in build.bestanden)
        self.diensten = {k: v for k, v in build.diensten.items() if v.get('status') == 'geverifieerd'}
        per = {}
        for f in build.bestanden:
            per.setdefault(f.fm.get('soort'), []).append(f)
        self.brieven = sorted(per.get('brief', []), key=lambda f: f.fm['id'])
        # De route Echte hulp komt altijd uit tools/echte_hulp.json (geverifieerd, in elke build), nooit uit de inhoud.
        self.routes = {f.fm['id']: f for f in per.get('route', []) if f.fm['id'] != hb.ECHTE_HULP}
        self.echte = eh.laad()
        self.begrippen = {f.fm['id']: f for f in per.get('begrip', [])}
        self.checklist = sorted(per.get('checklist', []), key=lambda f: f.fm['id'])

    def geldig(self, bestanden, link=True):
        """Balk voor verouderde uitleg: verborgen; app.js laat hem zien na de vroegste geldig_tot van de bestanden op de pagina."""
        bestanden = [f for f in bestanden if f.fm.get('geldig_tot')]
        if not bestanden:
            return None
        return min(f.fm['geldig_tot'] for f in bestanden), min(f.fm['gecontroleerd'] for f in bestanden), link

    def geldig_hulp(self):
        """Voor gratis-hulp: hulpgegevens gelden tot 6 maanden (183 dagen) na de vroegste controle, net als poort P20."""
        data = sorted(d['gecontroleerd'] for d in self.diensten.values() if hb.datum(d.get('gecontroleerd', '')))
        if not data:
            return None
        return (hb.datum(data[0]) + dt.timedelta(days=183)).isoformat(), data[0], False

    def pagina(self, titel, diepte, inhoud, terug=None, script=None, balk=None):
        p = '../' * diepte
        balk_html = ''
        if balk:
            tot, gec, link = balk
            hulp = '<a href="%sgratis-hulp/">gratis hulp</a>' % p if link else 'gratis hulp'
            balk_html = (
                '<div class="balk" id="verouderd" role="note" data-geldig-tot="%s" hidden><p><strong>Let op: deze uitleg is misschien '
                'oud.</strong> We hebben hem voor het laatst gecontroleerd op %s. Regels en bedragen kunnen sindsdien veranderd zijn. '
                'Zoek zelf de officiële site van de organisatie op, of vraag %s.</p></div>') % (esc(tot), esc(nl_datum(gec)), hulp)
        v = '?v=' + self.av if getattr(self, 'av', '') else ''
        stempel = '<span class="stempel">Voorbeeld: verzonnen tekst</span>' if self.voorbeeld else ''
        nav = '<a href="%s" class="merk"><span aria-hidden="true">18</span>18 Hulp</a>' % (p or './')
        if terug:
            nav = '<a href="%s" class="terug"><span aria-hidden="true">\u2039\u00a0</span>%s</a>%s' % (terug[0], esc(terug[1]), nav)
        return '\n'.join([
            '<!doctype html>', '<html lang="nl">', '<head>', '<meta charset="utf-8">',
            '<meta name="viewport" content="width=device-width, initial-scale=1">',
            '<meta http-equiv="Content-Security-Policy" content="%s">' % CSP,
            '<meta name="robots" content="noindex">', '<meta name="referrer" content="no-referrer">',
            '<title>%s</title>' % esc(titel), '<link rel="stylesheet" href="%shulp.css%s">' % (p, v),
            '<link rel="manifest" href="%smanifest.webmanifest">' % p, '<link rel="icon" href="%sicoon.svg" type="image/svg+xml">' % p,
            '<link rel="apple-touch-icon" href="%sapple-touch-icon.png">' % p,
            '<script src="%sapp.js%s" defer></script>' % (p, v),
            ''.join('<script src="%s%s%s" defer></script>' % (p, x, v) for x in ((script,) if isinstance(script, str) else script or ())),
            '</head>', '<body>',
            '<a class="skip" href="#inhoud">Naar de inhoud</a>',
            '<header>%s%s</header>' % (nav, stempel),
            '<main id="inhoud">', balk_html, inhoud, '</main>',
            '<footer>%s<p>Dit is geen overheidssite. Je leest algemene uitleg, geen advies over jouw situatie.</p>'
            '<p>Wij bewaren niets over jou. Onze hostingpartij kan technische gegevens, zoals je IP-adres, kort bewaren.</p>'
            '<p>Zie je een fout? Mail naar <a href="mailto:%s">%s</a>. Stuur geen foto of gegevens van je brief mee.</p>%s</footer>' % (
                '<p><a href="%sroute/echte-hulp/">Gaat het niet goed met je? Kijk bij Echte hulp</a></p>' % p,
                CONTACT, CONTACT, '<p><a href="%sroute/over/">Over 18 Hulp en privacy</a></p>' % p if 'over' in self.routes else ''),
            '</body>', '</html>', ''])

    def sectie(self, f, kop):
        for k, nr, regels in getattr(f, 'secties', []):
            if k == kop:
                return regels
        return []

    def bronnen_van(self, f):
        ids = set()
        for k, nr, regels in getattr(f, 'secties', []):
            if k == 'Claims':
                continue
            for tekst in [r for _, r in regels] + [v for v in f.fm.values() if isinstance(v, str)]:
                for tag in hb.TAG_RE.findall(tekst):
                    for cid in tag.split(','):
                        c = self.b.claims.get(cid.strip())
                        if c:
                            ids.update(x.strip() for x in c['bron'].split(','))
        return sorted(i for i in ids if i in self.b.bronnen)

    def bronnenlijst(self, f):
        rijen = []
        for bid in self.bronnen_van(f):
            br = self.b.bronnen[bid][0]
            rijen.append('<li><a href="%s">%s</a>, %s. Gelezen op %s.</li>' % (
                esc(br['url']), esc(br['titel']), esc(br['uitgever']), esc(nl_datum(br['gelezen']))))
        return '<section class="bronnen"><h2>Bronnen</h2><ul class="klein">%s</ul><p class="klein">Gecontroleerd op %s. Algemene uitleg, ' \
               'geen advies over jouw situatie. Kijk goed naar je eigen brief.</p></section>' % (
                   ''.join(rijen), esc(nl_datum(f.fm['gecontroleerd'])))

    def start(self):
        afz = sorted({f.fm['afzender'] for f in self.brieven}, key=lambda a: AFZENDER_NAAM.get(a, a))
        ondertitel = getattr(self.b, 'afzenders', {})
        tegels = ''.join('<li><a href="afzender/%s/">%s%s</a></li>' % (
            a, esc(AFZENDER_NAAM.get(a, a)),
            '<span class="vh">. </span><small>%s</small>' % tekst_html(ondertitel[a], self.diensten, 0).rstrip('.') if ondertitel.get(a) else '')
            for a in afz)
        if self.brieven:
            tegels += '<li><a href="zoek/">Weet ik niet<span class="vh">. </span><small>Zoek op wat bovenaan je brief staat</small></a></li>'
        snel = []
        if 'echt-of-nep' in self.routes:
            snel.append('<a class="knop rood" href="route/echt-of-nep/">Is dit bericht echt?</a>')
        snel.append('<a class="knop groen" href="gratis-hulp/">Ik snap het niet of durf niet</a>')
        if self.lokaal():
            snel.append('<a class="knop" href="gratis-hulp/#buurt">Hulp bij jou in de buurt</a>')
        if 'meerdere-brieven' in self.routes:
            snel.append('<a class="knop" href="route/meerdere-brieven/">Ik heb meerdere brieven</a>')
        if self.checklist:
            snel.append('<a class="knop" href="checklist/">Bijna 18? Doe de 18-checklist</a>')
        meer = [(rid, f) for rid, f in sorted(self.routes.items()) if rid not in ('echt-of-nep', 'meerdere-brieven')]
        meer_html = '<section><h2>Meer uitleg</h2><ul class="lijst-links">%s<li><a href="route/echte-hulp/">Gaat het niet goed met je?</a></li></ul></section>' % ''.join(
            '<li><a href="route/%s/">%s</a></li>' % (esc(rid), tekst_html(f.fm['h1'], self.diensten, 0).rstrip('.')) for rid, f in meer)
        inhoud = ('<h1>Je kreeg een brief. Wat nu?</h1><p class="lead">Kies van wie hij komt. Je ziet wat je moet doen '
                  'en tot wanneer.</p>%s<section><h2>Van wie komt je brief?</h2><ul class="tegels">%s</ul>%s</section>%s') % (
                      ''.join(snel), tegels, ZOEK_START if self.brieven else '', meer_html)
        return self.pagina('18 Hulp: je kreeg een brief, wat nu?', 0, inhoud, balk=self.geldig(self.brieven + list(self.routes.values())),
                           script='zoek.js' if self.brieven else None)

    def afzender(self, a):
        lijst = [f for f in self.brieven if f.fm['afzender'] == a]
        kaarten = ''.join('<li><a href="../../brief/%s/"><span>%s</span><span class="vh">. </span><small>%s</small></a></li>' % (
            f.fm['id'], esc(f.fm['titel']), tekst_html(f.fm['tegel'], self.diensten, 2)) for f in lijst)
        naam = AFZENDER_NAAM.get(a, a)
        echtlink = '<p><a href="../../route/echt-of-nep/">Kijk of het bericht echt is</a></p>' if 'echt-of-nep' in self.routes else ''
        inhoud = ('<p class="kicker">%s</p><h1>Welke brief kreeg je?</h1><p>Kijk eerst naar de afzender bovenaan. Dat zegt '
                  'het meest.</p><ul class="tegels">%s</ul><section class="uitleg"><h2>Niet zeker?</h2><p>Zoek de '
                  'organisatie zelf op. Gebruik niet de links of nummers uit een bericht.</p>%s</section>'
                  '<p>Staat jouw brief er niet bij? <a href="../../zoek/">Zoek op wat bovenaan je brief staat</a> of '
                  '<a href="../../gratis-hulp/">vraag gratis hulp</a>.</p>') % (esc(naam), kaarten, echtlink)
        return self.pagina('18 Hulp: %s' % naam, 2, inhoud, ('../../', 'Terug naar start'), balk=self.geldig(lijst))

    def brief(self, f):
        fm, d = f.fm, self.diensten
        gs = [(bid, self.begrippen[bid]) for bid in (fm.get('begrippen') or []) if bid in self.begrippen]
        koppel = Koppelaar([(bid, g.fm['woord']) for bid, g in gs])
        t = lambda kop: koppel(sectie_html(self.sectie(f, kop), d, 2))
        begrip = ''
        if gs:
            items = ''.join('<div id="woord-%s" class="woord"><p><strong>%s:</strong> %s</p><!--terug:%s--></div>' % (
                esc(bid), esc(g.fm['woord']), ' '.join(tekst_html(x[1], d, 2) for x in hb.alineas(self.sectie(g, ''))), esc(bid))
                for bid, g in gs)
            begrip = '<section class="uitleg" id="woorden"><h2>Wat betekent dit woord?</h2>%s</section>' % items
        echt = '<p><a href="../../route/echt-of-nep/">Meer over nepberichten</a></p>' if 'echt-of-nep' in self.routes else ''
        hulpkaarten = ''.join(dienst_html(i, d[i], False) for i in sorted(set(hb.HULP_RE.findall(f.tekst))) if i in d)
        les = ''
        if fm.get('les') and (hb.REPO / fm['les'] / 'index.html').exists():
            les = '<p><a class="knop" href="../../../%s/">Speel de les %s</a></p>' % (esc(fm['les']), esc(les_titel(fm['les'])))
        inhoud = '\n'.join([
            '<p class="kicker">Brief van: %s</p>' % esc(AFZENDER_NAAM.get(fm['afzender'], fm['afzender'])),
            '<h1>%s</h1>' % tekst_html(fm['h1'], d, 2).rstrip('.'),
            '<p class="klein">Gecontroleerd op %s. Volgende controle uiterlijk %s.</p>' % (
                esc(nl_datum(fm['gecontroleerd'])), esc(nl_datum(fm['geldig_tot']))),
            '<div class="kaart"><h2>Herken je hem?</h2>%s<p><a href="../../afzender/%s/">Dit is mijn brief niet</a></p></div>' % (
                t('Herken je hem'), esc(fm['afzender'])),
            '<section class="snel" aria-labelledby="snel"><h2 id="snel">Snel antwoord</h2><h3>Tot wanneer</h3>'
            '<p class="groot">%s</p><p class="vast">De datum op jouw brief gaat voor.</p><h3>Je eerste stap</h3><p>%s</p>'
            '<p><a class="bel breed" href="#gratis-hulp">Gratis hulp</a></p>%s</section>' % (
                tekst_html(fm['termijn'], d, 2), tekst_html(fm['eerste_stap'], d, 2),
                agenda_html(fm['titel']) if fm.get('agenda') == 'ja' and fm.get('afzender') != 'nep' else ''),
            '<section><h2>Wat is dit?</h2>%s</section>' % t('Wat is dit'),
            '<section><h2>Wat moet je doen?</h2>%s</section>' % t('Wat moet je doen'),
            '<section><h2>Wat als je niets doet?</h2>%s</section>' % t('Wat als je niets doet'),
            '<section class="let-op"><h2>Is de termijn al voorbij?</h2>%s</section>' % t('Termijn al voorbij'),
            '<section><h2>Is hij echt?</h2>%s<p class="vast">Kenmerken bewijzen niets. Zoek de officiële site zelf op en kijk daar.</p>%s</section>' % (
                t('Is hij echt'), echt),
            '<section id="gratis-hulp"><h2>Gratis hulp</h2>%s%s%s<p><a href="../../gratis-hulp/">Alle hulp, ook bij jou in de buurt</a></p></section>' % (
                t('Gratis hulp'), hulpkaarten, gemeente_html(True) if self.lokaal() else ''),
            meer_uitleg(self.sectie(f, 'Meer uitleg'), d), begrip, self.bronnenlijst(f), les])
        inhoud = re.sub(r'<!--terug:([^>]+)-->', lambda m: '<p><a class="terug-tekst" href="#terug-%s">Terug naar de tekst<span class="vh"> bij %s</span></a></p>' % (
                            m.group(1), esc(self.begrippen[m.group(1)].fm['woord'].lower()))
                        if m.group(1) in koppel.gekoppeld else '', inhoud)
        titel = '18 Hulp: %s' % fm['titel']
        gebruikt = [f] + [self.begrippen[g] for g in (fm.get('begrippen') or []) if g in self.begrippen]
        return self.pagina(titel, 2, inhoud, ('../../afzender/%s/' % fm['afzender'], 'Andere brief kiezen'),
                           script=tuple(x for x in ('agenda.js' if fm.get('agenda') == 'ja' and fm.get('afzender') != 'nep' else '',
                                                    'gemeente.js' if self.lokaal() else '') if x),
                           balk=self.geldig(gebruikt))

    def route(self, f):
        delen = ['<h1>%s</h1>' % tekst_html(f.fm['h1'], self.diensten, 2).rstrip('.')]
        getoond = set()
        for kop, nr, regels in f.secties:
            if kop in ('', 'Claims'):
                continue
            # Echte hulp: de kaart met het nummer staat direct onder de tekst die hem noemt, niet onderaan.
            lijnen = [i for i in dict.fromkeys(hb.HULP_RE.findall('\n'.join(t for _, t in regels)))
                      if i not in getoond and self.diensten.get(i, {}).get('soort') == hb.ECHTE_HULP]
            getoond.update(lijnen)  # elke kaart één keer (unieke id)
            delen.append('<section><h2>%s</h2>%s%s</section>' % (esc(kop), sectie_html(regels, self.diensten, 2), ''.join(
                dienst_html(i, self.diensten[i], True) for i in lijnen)))
        kaarten = ''.join(dienst_html(i, self.diensten[i], False) for i in sorted(set(hb.HULP_RE.findall(f.tekst)))
                          if i in self.diensten and self.diensten[i].get('soort') != hb.ECHTE_HULP)
        if kaarten:
            delen.append('<section><h2>Hulp</h2>%s</section>' % kaarten)
        if f.fm['id'] == 'over':
            delen.append(PRIVACY)
        delen.append(self.bronnenlijst(f) if self.bronnen_van(f) else
                     '<p class="klein">Gecontroleerd op %s. Volgende controle uiterlijk %s.</p>' % (
                         esc(nl_datum(f.fm['gecontroleerd'])), esc(nl_datum(f.fm['geldig_tot']))))
        return self.pagina('18 Hulp: %s' % hb.TAG_RE.sub('', f.fm['h1']).strip().rstrip('.'), 2, '\n'.join(delen), ('../../', 'Terug naar start'),
                           balk=self.geldig([f]))

    def checklist_pagina(self):
        groepen = []
        nummer = {}
        for gid, _ in GROEPEN:
            for f in self.checklist:
                if f.fm.get('groep') == gid:
                    nummer[f.fm['id']] = len(nummer) + 1
        for gid, naam in GROEPEN:
            punten = [f for f in self.checklist if f.fm.get('groep') == gid]
            if not punten:
                continue
            items = ''.join(
                '<li class="kaart" data-id="%s" data-nr="%d" data-titel="%s" data-herinnering="%s" data-herhaal="%s">'
                '<p class="kicker">Punt %d</p>'
                '<label class="vink"><input type="checkbox" class="ck-vink" value="%s" autocomplete="off"> <strong>%s</strong></label>%s'
                '<p class="klein ck-datum"></p></li>' % (
                    esc(f.fm['id']), nummer[f.fm['id']], esc(f.fm['titel']), esc(f.fm['herinnering']), esc(f.fm['herhaal']),
                    nummer[f.fm['id']], esc(f.fm['id']), esc(f.fm['titel']), sectie_html(self.sectie(f, ''), self.diensten, 1)) for f in punten)
            groepen.append('<section><h2>%s</h2><ul class="ck-lijst">%s</ul></section>' % (esc(naam), items))
        maanden = ''.join('<option value="%d">%s</option>' % (i + 1, m) for i, m in enumerate(MAAND_NAMEN))
        form = (
            '<form id="ck-form" class="snel" hidden autocomplete="off">'
            '<h2>Herinneringen in je agenda</h2>'
            '<p><label for="ck-maand">Maand waarin je 18 wordt</label><br><select id="ck-maand" autocomplete="off" aria-describedby="ck-status"><option value="">Kies een maand</option>%s</select></p>'
            '<p><label for="ck-jaar">Jaar waarin je 18 wordt</label><br><select id="ck-jaar" autocomplete="off" aria-describedby="ck-status"><option value="">Kies een jaar</option></select></p>'
            '<p><label class="vink"><input type="checkbox" id="ck-neutraal" checked autocomplete="off"> Gewone titels in je agenda, zoals \u201eIets regelen (punt 2)\u201d, zodat niemand ziet waar het over gaat</label></p>'
            '<p><button type="button" class="bel breed" id="ck-ics">Download agendabestand</button></p>'
            '<p class="klein">Het bestand wordt op je eigen toestel gemaakt. Er gaat niets naar ons. Afgevinkte punten komen er niet in. '
            'Let op: de datums in het bestand laten zien in welke maand je 18 wordt.</p>'
            '<p id="ck-status" role="status" aria-live="polite"></p>'
            '<div class="uitleg"><p><label class="vink"><input type="checkbox" id="ck-onthoud" autocomplete="off"> <strong>Onthoud op dit toestel</strong></label></p>'
            '<p class="klein">Staat uit. Zet je het aan, dan bewaart alleen deze browser je maand, je jaar en je vinkjes. '
            'Er gaat niets naar ons. Deel je deze telefoon of laptop? Laat het dan uit.</p>'
            '<p><button type="button" class="bel" id="ck-wis">Wis alles</button></p>'
            '<div id="ck-wisvraag" role="group" aria-labelledby="ck-wistekst" hidden><p id="ck-wistekst">Weet je het zeker? Dan wis je je maand, je jaar en je vinkjes.</p>'
            '<p><button type="button" class="bel" id="ck-wisja">Ja, wis alles</button> <button type="button" class="bel" id="ck-wisnee">Nee</button></p></div>'
            '</div></form>') % maanden
        inhoud = ('<h1>Jouw 18-checklist</h1><p class="lead">Dit regel je rond je 18e verjaardag, op volgorde. '
                  'Vink af wat klaar is.</p><noscript><p class="uitleg">Herinneringen voor je agenda maken werkt alleen met '
                  'JavaScript. De lijst hieronder kun je ook zo lezen of printen.</p></noscript>%s%s') % (form, ''.join(groepen))
        return self.pagina('18 Hulp: jouw 18-checklist', 1, inhoud, ('../', 'Terug naar start'), script='checklist.js',
                           balk=self.geldig(self.checklist))

    def zoekwoorden(self):
        """Woord van bovenaan een brief: zoekwoorden van de brief, de naam van de afzender en de woorden die hij uitlegt.
        Schrijfwijze zoals in de bron; bij dubbele woorden wint een vorm met hoofdletters, daarna het zoekwoord, de afzender
        en het begrip."""
        woorden = {}
        for f in self.brieven:
            namen = [(0, w) for w in (f.fm.get('zoek') or [])] + [(1, AFZENDER_NAAM.get(f.fm['afzender'], f.fm['afzender']))] + [
                (2, self.begrippen[b].fm['woord']) for b in (f.fm.get('begrippen') or []) if b in self.begrippen]
            for rang, w in namen:
                rang += 0 if any(c.isupper() for c in w) else 10  # hoofdletters (CJIB, Belastingdienst) winnen
                x = woorden.setdefault(w.casefold(), [rang, w, []])
                if rang < x[0]:
                    x[0], x[1] = rang, w
                if f not in x[2]:
                    x[2].append(f)
        return sorted(([w, lijst] for _, w, lijst in woorden.values()), key=lambda x: (zonder_accent(x[0].casefold()), x[0]))

    def zoek(self):
        groepen, letter, items = [], None, []
        for w, lijst in self.zoekwoorden():
            l = zonder_accent(w[0].upper()) if w[0].isalpha() else 'Overig'
            if l != letter and items:
                groepen.append((letter, items))
                items = []
            letter = l
            items.append('<li data-z="%s"><strong>%s</strong><ul>%s</ul></li>' % (
                esc(re.sub(r'\s+', ' ', zonder_accent(w.casefold()).replace('-', ' ')).strip()), esc(w), ''.join('<li><a href="../brief/%s/">%s</a> <small>(%s)</small></li>' % (
                    esc(f.fm['id']), esc(f.fm['titel']), esc(AFZENDER_NAAM.get(f.fm['afzender'], f.fm['afzender']))) for f in lijst)))
        if items:
            groepen.append((letter, items))
        letters = '<nav class="letters" aria-label="Spring naar letter">%s</nav>' % ' '.join(
            '<a href="#letter-%s">%s</a>' % (esc(l.lower()), esc(l)) for l, _ in groepen)
        lijst = ''.join('<section class="zk-groep" id="letter-%s"><h2>%s</h2><ul class="zk-lijst">%s</ul></section>' % (
            esc(l.lower()), esc(l), ''.join(i)) for l, i in groepen)
        inhoud = ('<h1>Van wie komt je brief?</h1><p class="lead">Weet je het niet? Kijk bovenaan je brief.</p>'
                  '<section class="uitleg"><h2>Zo vind je het</h2><ol>'
                  '<li>Bovenaan staat de naam of het logo van wie de brief stuurde.</li>'
                  '<li>Kijk ook naar de titel boven de tekst. Zoek een woord daaruit in de lijst hieronder.</li>'
                  '<li>Staat er een nummer bij, zoals een kenmerk? Bewaar dat. Je hebt het nodig als je belt.</li>'
                  '<li>Vind je het niet? <a href="../gratis-hulp/">Vraag gratis hulp</a>. Neem de brief mee.</li></ol></section>'
                  '<form id="zk-form" class="snel" role="search" hidden autocomplete="off"><p><label for="zk">Typ wat bovenaan je brief staat'
                  '</label><br><input id="zk" type="search" maxlength="100" autocomplete="off" spellcheck="false" ></p>'
                  '<p id="zk-status" role="status" aria-live="polite"></p></form>'
                  '<p id="zk-niets" class="uitleg" hidden>Niets gevonden. Probeer een ander woord, of <a href="../gratis-hulp/">vraag gratis hulp</a>.</p>'
                  '%s%s<p><a class="terug-tekst" href="#inhoud">Naar boven</a></p>') % (letters, lijst)
        return self.pagina('18 Hulp: van wie komt je brief?', 1, inhoud, ('../', 'Terug naar start'), script='zoek.js',
                           balk=self.geldig(self.brieven + list(self.begrippen.values())))

    def lokaal(self):
        """[(code, [(id, dienst)])] van gemeenten met geverifieerde lokale hulp, op naam."""
        gem = {}
        for i, x in sorted(self.diensten.items()):
            for code in x.get('gemeenten', []):
                if code in self.b.gemeenten:
                    gem.setdefault(code, []).append((i, x))
        return sorted(gem.items(), key=lambda kv: self.b.gemeenten[kv[0]]['naam'])

    def gemeente_js(self):
        data = {self.b.gemeenten[c]['slug']: {'naam': self.b.gemeenten[c]['naam'],
                                             'html': ''.join(dienst_html(i, x, False, 4) for i, x in lijst)}
                for c, lijst in self.lokaal()}
        return '/* Gegevens: gegenereerd door tools/hulp_html.py uit hulp.json (alleen geverifieerde hulp). */\nvar GEMEENTEN = %s;\n' % (
            json.dumps(data, ensure_ascii=False, sort_keys=True).replace('\u2028', '\\u2028').replace('\u2029', '\\u2029'))

    def gratis_hulp(self):
        land = [(i, x) for i, x in sorted(self.diensten.items()) if x.get('bereik') == 'landelijk' and x.get('soort') != hb.ECHTE_HULP]
        volgorde = self.lokaal()
        links = '<ul class="lijst-links">%s</ul>' % ''.join('<li><a href="#%s">%s</a></li>' % (
            esc(self.b.gemeenten[c]['slug']), esc(self.b.gemeenten[c]['naam'])) for c, _ in volgorde)
        lokaal = links + ''.join('<section id="%s"><h3>%s</h3>%s</section>' % (
            esc(self.b.gemeenten[c]['slug']), esc(self.b.gemeenten[c]['naam']), ''.join(dienst_html(i, x, False, 4) for i, x in lijst))
            for c, lijst in volgorde)
        inhoud = ('<h1>Gratis hulp</h1><p class="lead">Je bent niet de enige. Bellen mag ook als je nog niet weet wat je '
                  'wilt vragen.</p>' + NAAR_ECHTE_HULP % '../' + '<section class="snel"><h2>Dit kun je zeggen als je belt</h2><blockquote><p>\u201eIk kreeg een brief en ik '
                  'snap hem niet. Ik wil graag hulp.\u201d</p></blockquote></section><section><h2>Overal in Nederland</h2>%s</section><section id="buurt"><h2>Bij jou in de buurt</h2>'
                  '<p class="klein">We vragen niet waar je bent. Kies je gemeente hieronder. Staat hij er niet bij? Zoek op '
                  'de site van je gemeente naar schuldhulp.</p>%s%s</section>') % (
                      ''.join(dienst_html(i, x, True) for i, x in land), gemeente_html(False) if volgorde else '', lokaal)
        return self.pagina('18 Hulp: gratis hulp', 1, inhoud, ('../', 'Terug naar start'), balk=self.geldig_hulp(),
                           script='gemeente.js' if volgorde else None)

    def schrijf(self, uit, sw_aan=True):
        uit = Path(uit)
        uit.mkdir(parents=True, exist_ok=True)
        for naam in GEGENEREERD:
            p = uit / naam
            if p.is_dir():
                shutil.rmtree(p)
            elif p.exists():
                p.unlink()
        hier = Path(__file__).resolve().parent
        middelen = {'hulp.css': CSS,
                    'app.js': (hier / 'hulp_app.js').read_text(encoding='utf-8').replace('__SW_AAN__', 'true' if sw_aan else 'false')}
        ics = (hier / 'hulp_ics.js').read_text(encoding='utf-8')
        if self.brieven:
            middelen['zoek.js'] = (hier / 'hulp_zoek.js').read_text(encoding='utf-8')
            middelen['agenda.js'] = ics + '\n' + (hier / 'hulp_agenda.js').read_text(encoding='utf-8')
        if self.lokaal():
            middelen['gemeente.js'] = self.gemeente_js() + (hier / 'hulp_gemeente.js').read_text(encoding='utf-8')
        if self.checklist:
            middelen['checklist.js'] = ics + '\n' + (hier / 'hulp_checklist.js').read_text(encoding='utf-8')
        self.av = hash_van(middelen)[:10]
        bestanden = dict(middelen, **{'index.html': self.start(), 'gratis-hulp/index.html': self.gratis_hulp(),
                                      'manifest.webmanifest': MANIFEST, 'icoon.svg': ICOON})
        if self.checklist:
            bestanden['checklist/index.html'] = self.checklist_pagina()
        if self.brieven:
            bestanden['zoek/index.html'] = self.zoek()
        for a in sorted({f.fm['afzender'] for f in self.brieven}):
            bestanden['afzender/%s/index.html' % a] = self.afzender(a)
        for f in self.brieven:
            bestanden['brief/%s/index.html' % f.fm['id']] = self.brief(f)
        for rid, f in sorted(self.routes.items()):
            bestanden['route/%s/index.html' % rid] = self.route(f)
        bestanden['route/echte-hulp/index.html'] = self.echte_hulp()
        for naam in hulp_iconen.GROOTTES:  # vastgelegde PNG's (tools/hulp_iconen.py)
            bestanden[naam] = (hulp_iconen.MAP / naam).read_bytes()
        bestanden['sw.js'] = service_worker(bestanden, sw_aan, self.av)
        self.controleer_echte_hulp(bestanden)
        for rel, tekst in bestanden.items():
            p = uit / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            if isinstance(tekst, bytes):
                p.write_bytes(tekst)
            else:
                p.write_text(tekst, encoding='utf-8')
        return sorted(bestanden)

    # ---------- echte hulp (tools/echte_hulp.json, voor elke build) ----------
    def echte_hulp(self):
        d = self.echte
        if not d:
            raise SystemExit('E01 tools/echte_hulp.json ontbreekt: zonder geverifieerde hulplijnen geen build')
        return self.pagina('18 Hulp: gaat het niet goed met je?', 2, eh.pagina(d, '../../'), ('../../', 'Terug naar start'),
                           balk=(d['geldig_tot'], d['gecontroleerd'], False))

    def controleer_echte_hulp(self, bestanden, test_tot=None):
        """Bouwfout bij een fout in de hulplijnen of een verzonnen lijn in de uitvoer (E01 tot en met E08)."""
        fouten = eh.controleer(self.echte, getattr(self.b, 'vandaag', None), test_tot) + (
            eh.controleer_uitvoer(bestanden, self.echte) if self.echte else [])
        if fouten:
            raise SystemExit('\n'.join(fouten + ['bouwfout: echte hulp (tools/echte_hulp.json)']))


NAAR_ECHTE_HULP = '<p class="naar-echte-hulp"><a href="%sroute/echte-hulp/">Gaat het niet goed met je? Hier vind je mensen die naar je luisteren.</a></p>'


# Zoekveld op de start: verborgen zonder JavaScript (dan blijft de tegel 'Weet ik niet'). zoek.js stuurt je naar
# zoek/#q=<woord>; dat deel na # gaat niet naar de server. Geen formulierverzending (form-action 'none').
ZOEK_START = ('<form id="zs-form" class="zoekstart" role="search" hidden autocomplete="off">'
              '<p><label for="zs">Of typ wat bovenaan je brief staat</label><br>'
              '<input id="zs" type="search" maxlength="100" autocomplete="off" spellcheck="false" placeholder="bijvoorbeeld: aanmaning"> '
              '<button type="submit" class="bel">Zoek</button></p></form>')


# Vaste tekst op de pagina Over: wat 18 Hulp op je toestel kan zetten, en een knop om dat te wissen (app.js).
PRIVACY = ('<section id="privacy"><h2>Wat 18 Hulp op je toestel zet</h2><ul>'
           '<li>Niets, tenzij jij het kiest.</li>'
           '<li>Vink je Onthoud aan bij de 18-checklist? Dan staan je maand, je jaar en je vinkjes in deze browser.</li>'
           '<li>Vink je Onthoud aan bij je gemeente? Dan staat je gemeente in deze browser.</li>'
           '<li>Je browser bewaart de pagina\u2019s van 18 Hulp, zodat je ze ook zonder internet kunt lezen.</li>'
           '<li>Kies je een gemeente, dan staat die in het adres van de pagina. Zo komt hij in je browsergeschiedenis.</li>'
           '<li>Een agendabestand dat je downloadt, staat bij je downloads.</li></ul>'
           '<p>Wij krijgen hier niets van. Onze hostingpartij kan technische gegevens, zoals je IP-adres, kort bewaren.</p>'
           '<div id="wis-vak" hidden><p><button type="button" class="bel" id="wis-alles">Wis alles van 18 Hulp op dit toestel</button></p>'
           '<p id="wis-status" role="status" aria-live="polite"></p></div>'
           '<p class="klein">Je browsergeschiedenis en je downloads wis je zelf in je browser.</p></section>')


def gemeente_html(met_kop):
    """Gemeente kiezen: verborgen zonder JavaScript (dan blijft de lijst op Gratis hulp). Geen locatie, geen formulier."""
    kop = '<h3 id="gm-kop">Hulp bij jou in de buurt</h3>' if met_kop else ''
    return ('<div id="gm-vak" class="gemeente" role="group" %s data-resultaat="%s" hidden>%s'
            '<p><label for="gm-kies">Kies je gemeente</label><br><select id="gm-kies" autocomplete="off">'
            '<option value="">Kies je gemeente</option></select></p>'
            '<p><label class="vink"><input type="checkbox" id="gm-onthoud" autocomplete="off"> Onthoud mijn gemeente op dit toestel</label></p>'
            '<p class="klein">Onthouden staat standaard uit. Kies je een gemeente, dan staat die in het adres van deze pagina en in '
            'je browsergeschiedenis. Vink je Onthoud aan, dan staat die gemeente ook op dit toestel. Haal je het vinkje weg, dan is '
            'die daar weg. Er gaat niets naar ons.</p>'
            '<p id="gm-status" class="vh" role="status" aria-live="polite"></p><div id="gm-uit"></div></div>') % (
                'aria-labelledby="gm-kop"' if met_kop else 'aria-label="Hulp bij jou in de buurt"', 'kicker' if met_kop else 'h3', kop)


def agenda_html(titel):
    """'Zet in mijn agenda' op een briefpagina (alleen als de brief agenda: "ja" heeft). Zonder JavaScript verborgen;
    met JavaScript eerst alleen een knop, die het veld opent. Geen formulier (form-action 'none'); niets wordt
    opgeslagen of verstuurd."""
    return ('<div id="ag-vak" class="agenda" data-titel="%s" hidden>'
            '<p><button type="button" class="bel breed" id="ag-open" aria-expanded="false" aria-controls="ag-paneel">Zet in mijn agenda</button></p>'
            '<div id="ag-paneel" role="group" aria-label="Zet in mijn agenda" hidden>'
            '<p><label for="ag-datum">Laatste dag op jouw brief</label><br>'
            '<span class="klein" id="ag-hint">Neem de laatste dag over die op je brief staat. Staat er geen datum? Vraag gratis hulp.</span><br>'
            '<input type="date" id="ag-datum" autocomplete="off" aria-describedby="ag-hint ag-status"></p>'
            '<p><label class="vink"><input type="checkbox" id="ag-neutraal" checked autocomplete="off"> Gewone titel in je agenda, '
            'zoals \u201eIets regelen (vandaag)\u201d, zodat niemand ziet waar het over gaat</label></p>'
            '<p><button type="button" class="bel breed" id="ag-ics">Download agendabestand</button></p>'
            '<p class="klein">In het bestand staan 2 herinneringen: 3 dagen ervoor en op de dag zelf. Kijk of je agenda je een '
            'melding geeft. Het bestand wordt op je eigen toestel gemaakt. We bewaren je datum niet en er gaat niets naar ons.</p>'
            '<p id="ag-status" role="status" aria-live="polite"></p></div></div>') % esc(titel)


def zonder_accent(s):
    import unicodedata
    return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))


class Koppelaar:
    """Zet de eerste keer dat een uitgelegd woord in de tekst staat een link naar de uitleg (#woord-id), met een id
    (terug-id) zodat de uitleg een link terug naar de tekst kan geven. Niet in links. Ook -en, -s, -n, -e, 's en
    samenstellingen met een streepje (DigiD-code). Niet in een domeinnaam (cjib.nl) en niet in een eigennaam midden in
    een zin (Dienst Toeslagen) als het woord zelf een gewoon woord is. Hoogstens MAX links per pagina."""
    MAX = 6

    def __init__(self, begrippen):
        self.open = {}
        self.gewoon = {}
        for gid, w in begrippen:
            self.open[gid] = re.compile(r"(?<![\w-])(%s(?:en|s|n|e|&#x27;s)?)(?!\w)(?!\.\w)" % re.escape(esc(w)), re.I)
            self.gewoon[gid] = w[1:] == w[1:].lower()
        self.gekoppeld = []

    def goed(self, gid, tekst, m):
        if not self.gewoon[gid]:
            return True
        voor = tekst[:m.start()]
        naam = re.search(r'(?<![\w-])[A-Z][\w-]* $', voor)  # Mijn toeslagen, Dienst Toeslagen: deel van een naam
        if naam:
            ervoor = voor[:naam.start()].rstrip()
            if ervoor and ervoor[-1] not in '.!?:':
                return False
        if m.group(1)[0].isupper():
            voor = voor.rstrip()
            return voor == '' or voor[-1] in '.!?:'
        return True

    def __call__(self, html_):
        delen = re.split(r'(<[^>]+>)', html_)
        in_a = 0
        for i, d in enumerate(delen):
            if d.startswith('<'):
                if re.match(r'<a[\s>]', d):
                    in_a += 1
                elif re.match(r'</a\s*>', d):
                    in_a = max(0, in_a - 1)
                continue
            if in_a or not d.strip():
                continue
            uit, rest = [], d
            while self.open and len(self.gekoppeld) < self.MAX:
                beste = None
                for gid, pat in self.open.items():
                    m = next((m for m in pat.finditer(rest) if self.goed(gid, rest, m)), None)
                    if m and (beste is None or m.start() < beste[1].start()):
                        beste = (gid, m)
                if not beste:
                    break
                gid, m = beste
                uit.append(rest[:m.start()] + '<a class="begrip" id="terug-%s" href="#woord-%s">%s</a>' % (esc(gid), esc(gid), m.group(1)))
                rest = rest[m.end():]
                del self.open[gid]
                self.gekoppeld.append(gid)
            delen[i] = ''.join(uit) + rest
        return ''.join(delen)


def meer_uitleg(regels, diensten):
    """Optionele sectie, ingeklapt zonder JavaScript (details en summary)."""
    if not regels:
        return ''
    return '<details class="kaart"><summary>Meer uitleg</summary>%s</details>' % sectie_html(regels, diensten, 2)


def les_titel(slug):
    try:
        for les in __import__('json').loads((hb.REPO / 'lessons.json').read_text(encoding='utf-8')).get('lessons', []):
            if les.get('slug') == slug:
                return les.get('title') or les.get('titel') or slug
    except (OSError, ValueError):
        pass
    return slug.replace('-', ' ')


MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober',
           'november', 'december']


def nl_datum(s):
    d = hb.datum(s)
    return '%d %s %d' % (d.day, MAANDEN[d.month - 1], d.year) if d else s


LETTERS = sorted(set(re.findall(r'url\((\.\./assets/fonts/[^)]+\.woff2)\)', CSS)))
# De kopletter (90 kB) bewaren we niet offline: dat scheelt bijna een derde van de download. Koppen vallen dan terug op Arial.
OFFLINE_LETTERS = [b for b in LETTERS if '/Archivo-' not in b]
MIDDELEN = ('hulp.css', 'app.js', 'checklist.js', 'zoek.js', 'agenda.js', 'gemeente.js')
# Secties van een brief waarin uitgelegde woorden een link krijgen, in de volgorde van de pagina.
GEKOPPELDE_KOPPEN = ('Herken je hem', 'Wat is dit', 'Wat moet je doen', 'Wat als je niets doet', 'Termijn al voorbij', 'Is hij echt',
                     'Gratis hulp')


def hash_van(bestanden):
    """sha256 over de bestanden en de letterbestanden, zodat elke wijziging een nieuwe versie geeft."""
    h = hashlib.sha256()
    for rel in sorted(bestanden):
        data = bestanden[rel]
        h.update(rel.encode('utf-8') + b'\0' + (data if isinstance(data, bytes) else data.encode('utf-8')) + b'\0')
    for rel in LETTERS:
        f = hb.REPO / 'hulp' / rel
        h.update(rel.encode('utf-8') + b'\0' + (f.read_bytes() if f.exists() else b'') + b'\0')
    return h.hexdigest()


def service_worker(bestanden, sw_aan, av):
    """sw.js met de lijst van alle gebouwde bestanden en een versie (hash van de inhoud). Bij sw_aan=False: de noodknop."""
    lijst = []
    for rel in sorted(bestanden):
        if rel in MIDDELEN:
            lijst.append('%s?v=%s' % (rel, av))
        else:
            lijst.append('./' if rel == 'index.html' else rel[:-len('index.html')] if rel.endswith('/index.html') else rel)
    versie = hash_van(dict(bestanden, _stand='aan' if sw_aan else 'uit'))[:12]
    sjabloon = (Path(__file__).resolve().parent / 'hulp_sw.js').read_text(encoding='utf-8')
    return (sjabloon.replace('__VERSIE__', versie).replace('__UIT__', 'false' if sw_aan else 'true')
            .replace('__BESTANDEN__', json.dumps(lijst if sw_aan else []))
            .replace('__LETTERS__', json.dumps(OFFLINE_LETTERS if sw_aan else [])))


MANIFEST = json.dumps({
    'name': '18 Hulp', 'short_name': '18 Hulp', 'description': 'Uitleg over officiële brieven en een checklist voor als je 18 wordt.',
    'lang': 'nl', 'id': './', 'start_url': './', 'scope': './', 'display': 'standalone',
    'background_color': '#f3f6f5', 'theme_color': '#036b66',
    'icons': [{'src': 'icoon.svg', 'sizes': 'any', 'type': 'image/svg+xml', 'purpose': 'any'},
              {'src': 'icoon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
              {'src': 'icoon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
              {'src': 'icoon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
}, ensure_ascii=False, indent=1) + '\n'

ICOON = hulp_iconen.svg()  # zelfde vaste vorm als de PNG's, zonder lettertype


def bouw(build, uit, sw_aan=True):
    return Site(build).schrijf(uit, sw_aan)
