"""Echte hulp: de pagina route/echte-hulp/ voor 18 Hulp en de app rond je 18e, uit tools/echte_hulp.json.

Eén geverifieerde bron voor alle builds. Elk getal (nummer, tijd, leeftijd) en elk 'gratis' of 'anoniem' in de tekst staat in
het citaat, en het citaat komt van de eigen site van die organisatie of van rijksoverheid.nl, met leesdatum. Een verzonnen
lijn (voorbeeld, verzonnen, example.org) is een bouwfout, in elke build, ook in de voorbeeldbuild.

Codes:
  E01 bestand ontbreekt of is geen geldige JSON          E05 verzonnen lijn of voorbeeld (voorbeeld, verzonnen, example)
  E02 bron zonder https, titel, uitgever of leesdatum    E06 geldig_tot voorbij, of verloopt binnen de testperiode
  E03 bron niet van de eigen site of rijksoverheid.nl    E07 taal: gedachtestreepje of u-vorm
  E04 getal, 'gratis' of 'anoniem' niet in het citaat     E08 uitvoer: pagina ontbreekt, mist een lijn, of toont een verzonnen lijn
Alleen de standaardbibliotheek.
"""
import datetime as dt
import html
import json
import re
from pathlib import Path
from urllib.parse import urlparse

PAD = Path(__file__).resolve().parent / 'echte_hulp.json'
STREEPJES = '\u2012\u2013\u2014\u2015\u2212'
UVORM_RE = re.compile(r'\b(u|uw|uzelf)\b', re.I)
NEP_RE = re.compile(r'\bvoorbeeld\w*|\bverzonnen\b|example\.|\.example\b', re.I)
GETAL_RE = re.compile(r'\d+(?:[.:\-]\d+)*')
WOORDEN = ('gratis', 'anoniem')
OVERHEID = 'rijksoverheid.nl'
MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']


def esc(s):
    return html.escape(s, quote=True)


def nl_datum(s):
    d = dt.date.fromisoformat(s)
    return '%d %s %d' % (d.day, MAANDEN[d.month - 1], d.year)


def laad(pad=PAD):
    try:
        return json.loads(Path(pad).read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return None


def getallen(s):
    return {re.sub(r'\D', '', g) for g in GETAL_RE.findall(s or '')}


def host(url):
    h = (urlparse(url).hostname or '').lower()
    return h[4:] if h.startswith('www.') else h


def items(data):
    """Alle stukken tekst met hun citaat: (plek, tekst, citaat, bron)."""
    n = data.get('nood') or {}
    yield 'nood', n.get('tekst', ''), n.get('citaat', ''), n.get('bron', ''), n.get('eigen_sites') or []
    for i, z in enumerate(data.get('slot') or []):
        yield 'slot[%d]' % i, z.get('tekst', ''), z.get('citaat', ''), z.get('bron', ''), z.get('eigen_sites') or []
    for lid, l in sorted((data.get('lijnen') or {}).items()):
        eigen = l.get('eigen_sites') or []
        for soort in ('zinnen', 'klein'):
            for i, z in enumerate(l.get(soort) or []):
                yield '%s:%s[%d]' % (lid, soort, i), z.get('tekst', ''), z.get('citaat', ''), z.get('bron', ''), eigen
        for i, c in enumerate(l.get('contact') or []):
            if c.get('kanaal') == 'intern':
                continue
            tekst = ' '.join(x for x in (c.get('knop', ''), c.get('tijden', ''), c.get('waarde', '') if c.get('kanaal') == 'telefoon' else '') if x)
            yield '%s:contact[%d]' % (lid, i), tekst, c.get('citaat', ''), c.get('bron', ''), eigen


def controleer(data, vandaag=None, test_tot=None):
    """Lijst met meldingen '<code> <plek> <tekst>'. Leeg = in orde. test_tot: laatste dag van de testperiode (datum)."""
    if not isinstance(data, dict) or data.get('versie') != 1 or not isinstance(data.get('lijnen'), dict):
        return ['E01 echte_hulp.json ontbreekt of heeft de verkeerde vorm']
    uit = []
    vandaag = vandaag or dt.date.today()
    try:
        tot = dt.date.fromisoformat(data.get('geldig_tot', ''))
        dt.date.fromisoformat(data.get('gecontroleerd', ''))
    except ValueError:
        return ['E01 echte_hulp.json: gecontroleerd of geldig_tot is geen datum']
    if tot < vandaag:
        uit.append('E06 echte_hulp.json geldig_tot %s is voorbij: lees alle nummers en tijden opnieuw op de eigen sites' % tot)
    if test_tot and tot < test_tot:
        uit.append('E06 echte_hulp.json geldig_tot %s valt in de testperiode (tot %s)' % (tot, test_tot))
    bronnen = data.get('bronnen') or {}
    for bid, b in sorted(bronnen.items()):
        if not str(b.get('url', '')).startswith('https://') or not b.get('titel') or not b.get('uitgever'):
            uit.append('E02 bron:%s zonder https, titel of uitgever' % bid)
        try:
            dt.date.fromisoformat(b.get('gelezen', ''))
        except ValueError:
            uit.append('E02 bron:%s zonder leesdatum' % bid)
    if NEP_RE.search(json.dumps({k: v for k, v in data.items() if k != 'uitleg'}, ensure_ascii=False)):
        uit.append('E05 echte_hulp.json bevat een verzonnen lijn of voorbeeld: alleen echte, gecontroleerde hulplijnen')
    for lid in [x for g in data.get('groepen') or [] for x in g.get('lijnen') or []]:
        if lid not in data['lijnen']:
            uit.append('E01 groep noemt onbekende lijn %s' % lid)
    for plek, tekst, citaat, bid, eigen in items(data):
        if not tekst:
            uit.append('E01 %s zonder tekst' % plek)
            continue
        if any(c in tekst for c in STREEPJES):
            uit.append('E07 %s gedachtestreepje' % plek)
        if UVORM_RE.search(tekst):
            uit.append('E07 %s u-vorm' % plek)
        b = bronnen.get(bid)
        if not b or not citaat:
            uit.append('E04 %s zonder citaat of met onbekende bron %s' % (plek, bid))
            continue
        h = host(b.get('url', ''))
        if not (h == OVERHEID or h in eigen):
            uit.append('E03 %s bron %s (%s) is niet de eigen site van de organisatie of rijksoverheid.nl' % (plek, bid, h))
        los = getallen(tekst) - getallen(citaat)
        if los:
            uit.append('E04 %s getal %s staat niet in het citaat' % (plek, ', '.join(sorted(los))))
        for w in WOORDEN:
            if w in tekst.lower() and w not in citaat.lower():
                uit.append("E04 %s '%s' staat niet in het citaat" % (plek, w))
    for lid, l in sorted(data['lijnen'].items()):
        for c in l.get('contact') or []:
            k, w = c.get('kanaal'), str(c.get('waarde', ''))
            if k == 'telefoon' and not re.match(r'^\d[\d-]*$', w):
                uit.append('E01 %s telefoonnummer alleen met cijfers en streepjes' % lid)
            if k in ('chat', 'site') and not (w.startswith('https://') and host(w) in (l.get('eigen_sites') or [])):
                uit.append('E03 %s link %s is niet de eigen site' % (lid, w))
            if k == 'intern' and not re.match(r'^[a-z0-9/#-]+$', w):
                uit.append('E01 %s interne link heeft een vreemde vorm' % lid)
    return uit


def tel(nummer):
    return 'tel:' + re.sub(r'\D', '', nummer)


def contact_html(c, p):
    k, w = c['kanaal'], c['waarde']
    tijden = '<span class="klein"> %s</span>' % esc(c['tijden']) if c.get('tijden') else ''
    if k == 'telefoon':
        return '<p><a class="bel" href="%s">%s</a>%s</p>' % (tel(w), esc(c['knop']), tijden)
    if k == 'intern':
        return '<p><a class="bel" href="%s%s">%s</a>%s</p>' % (p, esc(w), esc(c['knop']), tijden)
    return '<p><a class="bel" href="%s">%s</a>%s</p>' % (esc(w), esc(c['knop']), tijden)


def lijn_html(lid, l, p):
    zinnen = ' '.join(esc(z['tekst']) for z in l['zinnen'])
    klein = ''.join('<p class="klein">%s</p>' % esc(z['tekst']) for z in l.get('klein') or [])
    return '<div class="kaart lijn" id="%s"><h3>%s</h3><p>%s</p>%s%s</div>' % (
        esc(lid), esc(l['naam']), zinnen, ''.join(contact_html(c, p) for c in l['contact']), klein)


def pagina(data, p):
    """Inhoud van <main> voor route/echte-hulp/ (p: pad naar de wortel van de site, zoals '../../')."""
    n = data['nood']
    delen = ['<h1>Gaat het niet goed met je?</h1>',
             '<p class="lead">Je hoeft het niet alleen te doen. Hieronder staan mensen die naar je luisteren. '
             'Je mag ook bellen of chatten als je niet weet wat je wilt zeggen.</p>',
             '<div class="nood" role="note"><p><strong>%s</strong></p><p><a class="bel" href="%s">Bel %s</a></p></div>' % (
                 esc(n['tekst']), tel(n['nummer']), esc(n['nummer']))]
    for g in data['groepen']:
        delen.append('<section><h2>%s</h2>%s</section>' % (esc(g['kop']), ''.join(lijn_html(i, data['lijnen'][i], p) for i in g['lijnen'])))
    delen.append('<section><h2>Lukt het niet om iemand te bereiken?</h2>%s<p>Praat je liever met iemand die je kent? Een mentor, '
                 'je huisarts of iemand uit je familie kan ook helpen.</p></section>' % ''.join('<p>%s</p>' % esc(z['tekst']) for z in data['slot']))
    bronnen = ''.join('<li><a href="%s">%s</a>, %s. Gelezen op %s.</li>' % (esc(b['url']), esc(b['titel']), esc(b['uitgever']), esc(nl_datum(b['gelezen'])))
                      for _, b in sorted(data['bronnen'].items(), key=lambda kv: (kv[1]['uitgever'], kv[0])))
    delen.append('<section class="bronnen"><h2>Bronnen</h2><ul class="klein">%s</ul><p class="klein">We lazen de nummers en tijden op %s '
                 'op de eigen site van elke organisatie. Is er iets veranderd? Dan geldt wat op hun site staat. Volgende controle uiterlijk %s.</p></section>' % (
                     bronnen, esc(nl_datum(data['gecontroleerd'])), esc(nl_datum(data['geldig_tot']))))
    return '\n'.join(delen)


def controleer_uitvoer(bestanden, data):
    """Na de build: de pagina bestaat, noemt elke lijn met haar nummer, en geen pagina toont een verzonnen hulplijn."""
    uit = []
    s = bestanden.get('route/echte-hulp/index.html')
    if not isinstance(s, str):
        return ['E08 route/echte-hulp/index.html ontbreekt']
    for lid, l in data['lijnen'].items():
        if 'id="%s"' % lid not in s:
            uit.append('E08 route/echte-hulp mist de lijn %s' % lid)
        for c in l['contact']:
            if c['kanaal'] == 'telefoon' and tel(c['waarde']) not in s:
                uit.append('E08 route/echte-hulp mist het nummer van %s' % lid)
    for rel, tekst in sorted(bestanden.items()):
        if isinstance(tekst, str) and rel.endswith('.html') and re.search(r'voorbeeldlijn|hulplijn \(verzonnen\)|lijn \(verzonnen\)', tekst, re.I):
            uit.append('E08 %s toont een verzonnen hulplijn' % rel)
    return uit
