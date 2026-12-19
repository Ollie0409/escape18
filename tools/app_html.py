"""App rond je 18e (fase 1 MVP): statische PWA uit de tijdlijninhoud en de 18 Hulp-inhoud.

Wordt aangeroepen door tools/app_build.py. Bouwt voort op tools/hulp_html.py: de brievenhulp en de lokale hulp zijn de
pagina's van 18 Hulp, met de navigatie van de app eromheen. Nieuw: Mijn lijst (start en tijdlijn), een pagina per taak
en Ik. Geen verzoek naar andere domeinen, CSP per pagina, noindex, referrer uit. Deterministisch: opnieuw bouwen geeft
geen verschil.

Naam: de werktitel is intern. In de app staat alleen APP_NAAM, een beschrijving zonder merk (besluit 1 is open).
Wie erachter zit: Escape 18 (op "Wat is deze app?", zoals op over.html). Tellen: niets (besluit 3).
Contact: een eigen, niet-persoonlijk adres is een besluit van Olivier. Tot dan staat er [CONTACTADRES] en faalt de build,
behalve met --concept (stempel "concept") of in de voorbeeldbuild (stempel "Voorbeeld, niet gebruiken").
Echte hulp: altijd uit tools/echte_hulp.json (geverifieerd), bereikbaar vanuit de kop en de voet van elke pagina.
"""
import html
import json
import re
import shutil
from pathlib import Path
from urllib.parse import quote

import echte_hulp as eh
import hulp_build as hb
import hulp_html as hh
import hulp_iconen

esc = hh.esc
nl_datum = hh.nl_datum

APP_NAAM = 'Rond je 18e'  # beschrijving, geen merk; de publieke naam is besluit 1
CACHE = 'app18-'
HIER = Path(__file__).resolve().parent
CSP = hh.CSP
# Contactadres van de app: besluit van Olivier (eigen, niet-persoonlijk adres; geen Gmail of ander persoonlijk adres).
# Leeg = plaatshouder [CONTACTADRES] en een bouwfout (A14), behalve met --concept of in de voorbeeldbuild.
CONTACT_APP = ''
PLAATSHOUDER = '[CONTACTADRES]'
PERSOONLIJK_RE = re.compile(r'@(gmail|googlemail|hotmail|outlook|live|icloud|me|yahoo|msn|ziggo|kpnmail|kpnplanet|xs4all|home)\.', re.I)


def foutmail(adres):
    return 'mailto:%s?subject=%s&body=%s' % (adres, quote('Fout in de app rond je 18e', safe=''), quote(
        'Stuur geen brief, foto, BSN of naam mee. Schrijf alleen op welke pagina het is en wat er niet klopt.\n\nPagina:\nWat klopt er niet:\n', safe=''))
TABS = [('lijst', '', 'Mijn lijst'), ('brieven', 'brieven/', 'Brieven'), ('hulp', 'gratis-hulp/', 'Hulp'), ('ik', 'ik/', 'Ik')]
MIDDELEN = ('app.css', 'app.js', 'ui.js', 'taken.js', 'tijdlijn.js', 'ics.js', 'zoek.js', 'agenda.js', 'gemeente.js')
# Alles wat de build in de uitvoermap zet. Alleen deze namen worden vooraf weggehaald.
GEGENEREERD = ('index.html', 'app.css', 'app.js', 'ui.js', 'taken.js', 'tijdlijn.js', 'ics.js', 'zoek.js', 'agenda.js', 'gemeente.js',
               'sw.js', 'manifest.webmanifest', 'icoon.svg', 'icoon-192.png', 'icoon-512.png', 'icoon-maskable-512.png',
               'apple-touch-icon.png', 'start', 'taak', 'ik', 'brieven', 'zoek', 'brief', 'afzender', 'route', 'gratis-hulp', 'fonts')
LETTERMAP = hb.REPO / 'assets' / 'fonts'
LETTERS = ('Archivo-100_900-normal-0.woff2', 'AtkinsonHyperlegible-400-normal-1.woff2', 'AtkinsonHyperlegible-700-normal-2.woff2')

ICONEN = {  # 24 x 24, lijnen in de tekstkleur; altijd aria-hidden
    'sleutel': '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
    'post': '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 7l9 6 9-6"/>',
    'hart': '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    'munt': '<circle cx="12" cy="12" r="8"/><path d="M14.5 9a3 3 0 1 0 0 6M8 11h5M8 13h5"/>',
    'huis': '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    'trein': '<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12M9 21l1.5-4M15 21l-1.5-4"/>',
    'kalender': '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    'kompas': '<circle cx="12" cy="12" r="8"/><path d="M15 9l-2 4-4 2 2-4z"/>',
    'werk': '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
    'stem': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 12l3 3 7-7"/>',
}


def icoon(naam):
    return ('<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">%s</svg>') % ICONEN.get(naam, ICONEN['kalender'])


CSS_APP = """
/* App rond je 18e: aanvulling op de 18 Hulp-stijl. Mobiel eerst, werkt op 360 px en bij 200 procent zoom. */
.kop{max-width:40rem;margin:0 auto;padding:10px 16px 0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
body>header.kop{background:transparent;border:0}
.tabs{max-width:40rem;margin:0 auto;padding:6px 16px 0;display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid var(--line)}
.tabs a{flex:1 1 0;white-space:nowrap;display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 6px;font-size:15px;border-radius:10px 10px 0 0;font-weight:700;text-decoration:none;color:var(--ink)}
.tabs a[aria-current=page]{background:var(--panel);box-shadow:inset 0 -4px 0 var(--teal);color:var(--teal)}
.held{background:linear-gradient(160deg,var(--teal-soft),var(--panel));border-radius:16px;padding:18px 16px;margin-top:1rem}
.held h1{font-size:clamp(1.6rem,6vw,2.2rem)}
.groot-knop{background:var(--sun);color:var(--sun-ink);border-color:var(--sun-ink);font-size:1.125rem;min-height:56px}
.groot-knop::after{border-color:var(--sun-ink)}
.belofte ul{list-style:none;padding:0}.belofte li{padding-left:28px;position:relative}
.belofte li::before{content:"";position:absolute;left:4px;top:.45em;width:12px;height:7px;border-left:3px solid var(--teal);border-bottom:3px solid var(--teal);transform:rotate(-45deg)}
.ico{flex-shrink:0;width:26px;height:26px;color:var(--teal)}
.kop-rij{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
.voortgang{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:1rem 0}
.voortgang p{margin:.2rem 0}
.balkje{height:14px;border-radius:99px;background:var(--sunk);overflow:hidden;border:1px solid var(--line)}
.balkje span{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--teal),var(--sun));border-radius:99px;transition:width .5s ease}
.vandaag{background:var(--teal-soft);border-radius:14px;padding:14px;margin:1rem 0}
.vandaag ol{padding-left:1.4rem}
.deadline{background:var(--warn-soft);border-radius:11px;padding:10px 12px;margin:.6rem 0 0}
.tijdlijn{list-style:none;margin:1rem 0;padding:0 0 0 18px;border-left:3px solid var(--line)}
.tijdlijn>li{position:relative;margin:0 0 1.2rem}
.tijdlijn>li>h2{font-size:1.15rem;margin:0 0 .4rem;position:relative}
.tijdlijn>li>h2::before{content:"";position:absolute;left:-27px;top:.3em;width:15px;height:15px;border-radius:50%;background:var(--panel);border:3px solid var(--teal)}
.tijdlijn>li.achttien>h2::before{background:var(--sun);border-color:var(--sun-ink)}
.taken{list-style:none;margin:0;padding:0}
.taak{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:.6rem 0}
.taak-kop{display:flex;gap:10px;align-items:center}
.taak h3{font-size:1.06rem;margin:0}
.taak h3 a{color:var(--ink)}
.taak p{margin:.35rem 0}
.taak .wanneer{font-weight:700}
.taak.is-klaar{opacity:.85}
.taak.is-klaar h3 a{text-decoration:line-through}
.label{display:inline-block;font-size:14px;font-weight:700;border-radius:99px;padding:2px 10px;margin:.2rem 0}
.label.geld{background:var(--warn-soft);color:var(--ink)}
.label.oud{background:var(--stop-soft);color:var(--ink)}
.label.achttien{background:var(--sun);color:var(--sun-ink)}
.acties{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-top:.4rem}
.acties label.vink{align-items:center;font-weight:700}
.taak details summary{font-weight:400;color:var(--teal);text-decoration:underline;min-height:44px}
details summary:focus-visible{outline:3px solid var(--ink);outline-offset:2px;box-shadow:0 0 0 6px var(--sun)}
@keyframes pop{0%{transform:scale(1)}40%{transform:scale(1.04)}100%{transform:scale(1)}}
.taak.net-klaar{animation:pop .45s ease;border-color:var(--teal);box-shadow:0 0 0 3px var(--teal-soft)}
.toast{background:var(--ink);color:var(--bg);border-radius:12px;padding:10px 14px;margin:.6rem 0;font-weight:700}
.toast:empty{display:none}
.feest{background:var(--sun);color:var(--sun-ink);border-radius:14px;padding:14px;font-weight:700}
fieldset{border:1px solid var(--line);border-radius:14px;padding:10px 14px 14px;margin:1rem 0;background:var(--panel)}
legend{font-weight:800;font-family:Archivo,"Arial Narrow",Arial,sans-serif;font-size:1.1rem;padding:0 6px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
label.chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:4px 14px;border:2px solid var(--line);border-radius:99px;background:var(--bg);cursor:pointer;font-weight:700}
label.chip input{width:20px;height:20px;margin:0;accent-color:var(--teal)}
label.chip:has(input:checked){background:var(--teal-soft);border-color:var(--teal)}
label.chip:has(input:focus-visible){outline:3px solid var(--ink);outline-offset:2px}
.rij{display:flex;flex-wrap:wrap;gap:10px 16px}
.rij p{margin:.3rem 0}
.foutmelding{background:var(--stop-soft);border-radius:11px;padding:10px 12px;font-weight:700}
.foutmelding:empty{display:none}
.knoppen{display:flex;flex-direction:column;gap:8px}
button.knop{font:inherit;font-weight:700;width:100%;text-align:left;cursor:pointer}
input[type=file]{font:inherit;max-width:100%}
.bronnen li{overflow-wrap:anywhere}
.persoonlijk{background:var(--teal-soft);border-radius:14px;padding:14px;margin:1rem 0}
.persoonlijk:empty{display:none}
.vraag{background:var(--teal-soft);border-radius:11px;padding:8px 12px;margin:.5rem 0}
.vraag .vraag-tekst{font-weight:700;margin:.2rem 0}
.kop .nood-link{font-weight:700;color:var(--stop);text-decoration:underline;min-height:44px;display:inline-flex;align-items:center}
.stempel.stop{background:var(--stop-soft);color:var(--ink);outline:2px solid var(--stop)}
.plaatshouder{background:var(--warn-soft);padding:0 4px;border-radius:4px}
.woord{font-size:15px;border-left:4px solid var(--teal);padding:2px 0 2px 10px;margin:.4rem 0}
.al-lijst{list-style:none;padding:0}.al-lijst li{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:6px 12px;margin:.4rem 0}
.al-lijst label.vink{display:flex;gap:10px;align-items:center;min-height:44px;font-weight:700}
.status-label{display:inline-block;font-size:14px;font-weight:700;border-radius:99px;padding:2px 10px;background:var(--warn-soft);color:var(--ink)}
@media (prefers-reduced-motion:reduce){.taak.net-klaar{animation:none}.balkje span{transition:none}}
@media print{.tabs,.acties,#agenda-alles,.toast{display:none!important}}
"""

AGENDA_ALLES = (
    '<div id="agenda-alles" class="kaart"><h2>In je eigen agenda</h2>'
    '<p class="klein">Je krijgt een bestand voor je agenda (Google, Apple, Outlook). Het wordt op dit toestel gemaakt. Er gaat niets naar ons.</p>'
    '<p><label class="vink"><input type="checkbox" id="ag-neutraal-alles" autocomplete="off"> Gewone titels, zoals \u201eIets regelen (1)\u201d, '
    'zodat niemand in je agenda ziet waar het over gaat</label></p>'
    '<p><button type="button" class="bel breed" id="ag-alles">Zet alles in mijn agenda</button></p>'
    '<p class="klein">Let op: afspraken in je agenda worden niet bijgewerkt. De datum op je brief of de officiële site gaat voor. '
    'Je agenda kan in de cloud staan of gedeeld zijn: kijk in de instellingen van je agenda.</p>'
    '<p id="ag-alles-status" role="status" aria-live="polite"></p></div>')

PRIVACY = (
    '<section id="privacy"><h2>Privacy in gewone taal</h2><ul>'
    '<li>Je hoeft geen account te maken. Er is geen inlog.</li>'
    '<li>Wat je invult (geboortemaand, school, antwoorden, vinkjes) blijft op dit toestel. Wij krijgen het niet.</li>'
    '<li>Kies je <strong>Alleen nu</strong>, dan onthoudt de browser het tot je het tabblad sluit.</li>'
    '<li>We vragen nooit om je naam, DigiD, BSN of bankgegevens. Vraagt iemand dat namens ons? Dan is het nep.</li>'
    '<li>Je browser bewaart de pagina\u2019s, zodat de app ook zonder internet werkt.</li>'
    '<li>Een agendabestand of een kopie die je downloadt, staat bij je downloads. Afspraken in je agenda wis je zelf.</li>'
    '<li>Onze hostingpartij kan technische gegevens, zoals je IP-adres, kort bewaren. Wij gebruiken die niet.</li>'
    '<li>We tellen niets en volgen niets: geen cookies, geen statistieken.</li></ul></section>')

DISCLAIMER = ('<section><h2>Wij zijn geen overheid</h2><p>Dit is een gratis hulpmiddel. Wij zijn geen overheid, geen DUO, geen '
              'Belastingdienst en geen verzekeraar. Je leest algemene uitleg, geen advies over jouw situatie. We controleren de '
              'data en bedragen bij de bron. Toch kan er iets veranderd zijn. Dan geldt wat op de officiële site of op je eigen '
              'brief staat.</p></section>')


def extern(html_):
    """Elke link naar een andere site krijgt rel="noreferrer noopener" (naast de meta referrer en de header op de host)."""
    def zet(m):
        tag = m.group(0)
        if ' rel=' in tag:
            return tag
        return tag[:-1] + ' rel="noreferrer noopener">'
    return re.sub(r'<a\s[^>]*href="https?://[^"]*"[^>]*>', zet, html_)


def verschuif(html_):
    """Pagina van diepte 0 naar diepte 1: elk relatief adres krijgt ../ ervoor."""
    return re.sub(r'((?:href|src)=")(?![a-z]+:|#|/)', r'\1../', html_)


class AppSite(hh.Site):
    def __init__(self, build, inhoud, contact=None, concept=False):
        super().__init__(build)
        self.inh = inhoud
        self.checklist = []  # de tijdlijn vervangt de 18-checklist van 18 Hulp
        self.routes.pop('over', None)  # "Wat is deze app?" is een eigen pagina van de app, niet de 18 Hulp-tekst
        self.data = inhoud.als_js_data(brieven={f.fm['id'] for f in self.brieven})
        self.scherm = 'lijst'
        self.av = ''
        self.contact = CONTACT_APP if contact is None else contact
        self.concept = concept
        self.test_tot = None
        if self.voorbeeld:
            self.stempel = ('Voorbeeld, niet gebruiken', ' stop')
        elif not self.contact:
            self.stempel = ('Testversie, concept', ' stop')
        else:
            self.stempel = ('Testversie', '')

    def mail(self, tekst=None):
        """Link naar het contactadres, of de plaatshouder zolang Olivier geen adres koos."""
        if self.contact:
            return '<a href="%s">%s</a>' % (esc(foutmail(self.contact)), esc(tekst or self.contact))
        return '<strong class="plaatshouder">%s</strong>' % PLAATSHOUDER

    # ---------- raamwerk ----------
    def pagina(self, titel, diepte, inhoud, terug=None, script=None, balk=None):
        p = '../' * diepte
        if terug and terug[1] == 'Terug naar start':
            terug = None if self.scherm == 'hulp' else (terug[0] + 'brieven/', 'Naar alle brieven')
        balk_html = ''
        if balk:
            tot, gec, link = balk
            balk_html = (
                '<div class="balk" id="verouderd" role="note" data-geldig-tot="%s" hidden><p><strong>Let op: deze uitleg is misschien '
                'oud.</strong> We hebben hem voor het laatst gecontroleerd op %s. Regels en bedragen kunnen sindsdien veranderd zijn. '
                'Kijk op de officiële site of vraag <a href="%sgratis-hulp/">hulp</a>.</p></div>') % (esc(tot), esc(nl_datum(gec)), p)
        v = '?v=' + self.av if self.av else ''
        scripts = ['app.js'] + list((script,) if isinstance(script, str) else script or ())
        nav = ''.join('<a href="%s"%s>%s</a>' % (p + pad or './', ' aria-current="page"' if s == self.scherm else '', esc(naam))
                      for s, pad, naam in TABS)
        terug_html = '<p><a href="%s" class="terug"><span aria-hidden="true">\u2039\u00a0</span>%s</a></p>' % (terug[0], esc(terug[1])) if terug else ''
        titel = titel.replace('18 Hulp: ', '') if titel.startswith('18 Hulp: ') else titel
        return extern('\n'.join([
            '<!doctype html>', '<html lang="nl">', '<head>', '<meta charset="utf-8">',
            '<meta name="viewport" content="width=device-width, initial-scale=1">',
            '<meta http-equiv="Content-Security-Policy" content="%s">' % CSP,
            '<meta name="robots" content="noindex">', '<meta name="referrer" content="no-referrer">',
            '<meta name="theme-color" content="#036b66">',
            '<title>%s | %s</title>' % (esc(titel), esc(APP_NAAM)), '<link rel="stylesheet" href="%sapp.css%s">' % (p, v),
            '<link rel="manifest" href="%smanifest.webmanifest">' % p, '<link rel="icon" href="%sicoon.svg" type="image/svg+xml">' % p,
            '<link rel="apple-touch-icon" href="%sapple-touch-icon.png">' % p,
            ''.join('<script src="%s%s%s" defer></script>' % (p, x, v) for x in scripts if x),
            '</head>', '<body data-scherm="%s" data-diepte="%d">' % (self.scherm, diepte),
            '<a class="skip" href="#inhoud">Naar de inhoud</a>',
            '<header class="kop"><a href="%s" class="merk"><span aria-hidden="true">18</span>%s</a><span class="stempel%s">%s</span>'
            '<a class="nood-link" href="%sroute/echte-hulp/">Gaat het niet goed?</a></header>' % (
                p or './', esc(APP_NAAM), self.stempel[1], esc(self.stempel[0]), p),
            '<nav class="tabs" aria-label="Menu">%s</nav>' % nav,
            '<main id="inhoud">', balk_html, terug_html, inhoud, '</main>',
            '<footer><p><a href="%sroute/echte-hulp/">Gaat het niet goed met je? Kijk bij Echte hulp</a></p>'
            '<p><strong>Wij zijn geen overheid.</strong> Je leest algemene uitleg, geen advies over jouw situatie. '
            'Kijk bij elke datum ook op de officiële site of je eigen brief.</p>'
            '<p>Wat je invult, blijft op dit toestel. We vragen nooit om je DigiD, BSN of bankgegevens.</p>'
            '<p><a href="%sroute/over/">Wat is deze app?</a> Zie je een fout? Mail naar %s. Stuur geen brief, foto, BSN of naam mee.</p>'
            '<p>Inhoud van de lijst gecontroleerd op %s.</p></footer>' % (
                p, p, self.mail(), esc(nl_datum(self.data['gecontroleerd']))),
            '</body>', '</html>', '']))

    # ---------- brievenhulp ----------
    def brief(self, f):
        """De briefpagina van 18 Hulp. In de app: de knop opent agenda en lijst, en "Zet in mijn lijst" staat als eigen knop
        naast "Download agendabestand". De zin onder de knoppen zegt eerlijk dat de lijst de datum op dit toestel bewaart."""
        uit = super().brief(f)
        knop = '<p><button type="button" class="bel breed" id="ag-ics">Download agendabestand</button></p>'
        if knop in uit:
            uit = uit.replace(knop, '<p class="acties"><button type="button" class="bel" id="ag-ics">Download agendabestand</button> '
                                    '<button type="button" class="bel" id="ag-lijst" data-brief="%s" data-titel="%s" hidden>Zet in mijn lijst</button></p>' % (
                                        esc(f.fm['id']), esc(f.fm['titel'])))
            for oud, nieuw in (('aria-controls="ag-paneel">Zet in mijn agenda</button>', 'aria-controls="ag-paneel">Zet in mijn agenda of lijst</button>'),
                               ('aria-label="Zet in mijn agenda"', 'aria-label="Zet in mijn agenda of lijst"'),
                               ('Het bestand wordt op je eigen toestel gemaakt. We bewaren je datum niet en er gaat niets naar ons.',
                                'Het bestand wordt op je eigen toestel gemaakt. Zet je de brief in je lijst, dan staat de datum alleen op dit '
                                'toestel. Er gaat niets naar ons.')):
                assert oud in uit, oud
                uit = uit.replace(oud, nieuw)
        return uit

    # ---------- lokale hulp: alle gemeenten uit hulp.json ----------
    def lokaal(self):
        """[(code, [(id, dienst)])] voor alle gemeenten uit hulp.json, op naam. Per gemeente de lokale hulp die geverifieerd of
        deels gecontroleerd is (geverifieerd eerst). Nooit gefilterd op leeftijd: de leeftijd staat er alleen als uitleg bij.
        Een gemeente zonder gecontroleerde hulp staat er ook in, met de site van de gemeente."""
        gem = {c: [] for c in self.b.gemeenten}
        for i, x in sorted(self.b.diensten.items()):
            if x.get('bereik') != 'lokaal' or x.get('status') not in ('geverifieerd', 'deels') or x.get('soort') == hb.ECHTE_HULP:
                continue
            for code in x.get('gemeenten', []):
                if code in gem:
                    gem[code].append((i, x))
        for lijst in gem.values():
            lijst.sort(key=lambda ix: (ix[1].get('status') != 'geverifieerd', ix[1].get('naam', '')))
        return sorted(gem.items(), key=lambda kv: self.b.gemeenten[kv[0]]['naam'])

    @staticmethod
    def dienst(did, d, met_id, niveau=4):
        """Een hulpkaart. Geverifieerd: de kaart van 18 Hulp ('Gratis.' alleen als kosten gratis is, met kosten_bron; P19) plus
        de controledatum. Deels gecontroleerd: naam, wat en hun site, zonder telefoonnummer of kosten, met een label."""
        gec = 'Gecontroleerd op %s.' % esc(nl_datum(d['gecontroleerd'])) if hb.datum(d.get('gecontroleerd', '')) else ''
        if d.get('status') == 'geverifieerd':
            kaart = hh.dienst_html(did, d, met_id, niveau)
            return kaart[:-len('</div>')] + ('<p class="klein">%s</p>' % gec if gec else '') + '</div>'
        site = '<p><a href="%s">Naar hun site</a></p>' % esc(d['url']) if str(d.get('url', '')).startswith('https://') else ''
        return ('<div class="kaart"%s><h%d>%s</h%d><p><span class="status-label">Nog niet alles gecontroleerd</span></p><p>%s</p>'
                '<p class="klein">We konden niet alles op hun site lezen. Kijk daar zelf hoe je ze bereikt en of het iets kost. %s</p>%s</div>') % (
                    ' id="%s"' % esc(did) if met_id else '', niveau, esc(d['naam']), niveau, esc(d.get('wat', '')), gec, site)

    def gemeente_blok(self, code, lijst):
        g = self.b.gemeenten[code]
        site = ('de <a href="%s">site van de gemeente %s</a>' % (esc(g['site']), esc(g['naam']))
                if str(g.get('site', '')).startswith('https://') else 'de site van je gemeente')
        kaarten = ''.join(self.dienst(i, x, False) for i, x in lijst)
        if any(x.get('status') == 'geverifieerd' for _, x in lijst):
            return kaarten + '<p class="klein">Staat de hulp die je zoekt er niet bij? Kijk op %s.</p>' % site
        return kaarten + ('<p>Voor %s konden we nog geen hulp helemaal controleren. Kijk op %s en zoek naar schuldhulp of hulp bij '
                          'geldzaken. Of kijk bij de hulp voor heel Nederland.</p>') % (esc(g['naam']), site)

    def gemeente_js(self):
        data = {self.b.gemeenten[c]['slug']: {'naam': self.b.gemeenten[c]['naam'], 'html': extern(self.gemeente_blok(c, lijst))}
                for c, lijst in self.lokaal()}
        return ('/* Gegevens: gegenereerd door tools/app_html.py uit hulp.json (alle gemeenten; geverifieerde en deels gecontroleerde '
                'hulp, nooit op leeftijd gefilterd). */\nvar GEMEENTEN = %s;\n') % (
            json.dumps(data, ensure_ascii=False, sort_keys=True).replace('\u2028', '\\u2028').replace('\u2029', '\\u2029'))

    def gratis_hulp(self):
        land = [(i, x) for i, x in sorted(self.diensten.items()) if x.get('bereik') == 'landelijk' and x.get('soort') != hb.ECHTE_HULP]
        volgorde = self.lokaal()
        links = '<ul class="lijst-links">%s</ul>' % ''.join('<li><a href="#%s">%s</a></li>' % (
            esc(self.b.gemeenten[c]['slug']), esc(self.b.gemeenten[c]['naam'])) for c, _ in volgorde)
        lokaal = links + ''.join('<section id="%s"><h3>%s</h3>%s</section>' % (
            esc(self.b.gemeenten[c]['slug']), esc(self.b.gemeenten[c]['naam']), self.gemeente_blok(c, lijst)) for c, lijst in volgorde)
        inhoud = ('<h1>Hulp</h1><p class="lead">Je bent niet de enige. Bellen mag ook als je nog niet weet wat je wilt vragen.</p>' +
                  hh.NAAR_ECHTE_HULP % '../' +
                  '<section class="snel"><h2>Dit kun je zeggen als je belt</h2><blockquote><p>\u201eIk kreeg een brief en ik snap hem niet. '
                  'Ik wil graag hulp.\u201d</p></blockquote></section>'
                  '<p class="klein">Staat er bij een hulp \u201eGratis\u201d? Dan zegt die organisatie dat zelf op haar site. Staat het er niet? '
                  'Vraag dan wat het kost.</p>'
                  '<section><h2>Overal in Nederland</h2>%s</section><section id="buurt"><h2>Bij jou in de buurt</h2>'
                  '<p class="klein">We vragen niet waar je bent. Kies je gemeente hieronder. Staat hij er niet bij? Kijk op de site van je '
                  'gemeente.</p>%s%s</section>') % (
                      ''.join(self.dienst(i, x, True, 3) for i, x in land), hh.gemeente_html(False) if volgorde else '', lokaal)
        return self.pagina('Hulp', 1, inhoud, script='gemeente.js' if volgorde else None, balk=self.geldig_hulp())

    # ---------- eigen schermen ----------
    def alle_taken(self, p):
        return '<ul class="lijst-links">%s</ul>' % ''.join(
            '<li><a href="%staak/%s/">%s</a></li>' % (p, esc(t['id']), esc(t['titel'])) for t in self.data['taken'])

    def home(self):
        self.scherm = 'lijst'
        inhoud = (
            '<section id="welkom" class="held"><p class="kicker">Voor jongeren van 17 tot 19</p>'
            '<h1>Alles wat je rond je 18e moet regelen, op een rij</h1>'
            '<p class="lead">Beantwoord een paar vragen. Dat duurt 1 minuut. Je krijgt je eigen lijst: wat je moet regelen, '
            'v\u00f3\u00f3r wanneer, en waar. Zet het met \u00e9\u00e9n tik in je eigen agenda.</p>'
            '<p><a class="knop groot-knop" href="start/">Maak mijn lijst</a></p>'
            '<p><a class="knop" href="brieven/">Ik kreeg een brief en snap hem niet</a></p>'
            '<div class="belofte"><h2>Zo werkt het</h2><ul><li>Gratis en zonder account.</li>'
            '<li>Wat je invult, blijft op dit toestel. Wij krijgen niets.</li>'
            '<li>We vragen nooit om je DigiD, BSN of bankgegevens.</li>'
            '<li>Wij zijn geen overheid. Bij elke taak staan de offici\u00eble site en de bron.</li></ul></div></section>'
            '<noscript><p class="uitleg">Je eigen lijst maken werkt alleen met JavaScript. Alle taken, de brieven en de hulp kun je ook zo lezen.</p></noscript>'
            '<section id="mijn" hidden aria-labelledby="mijn-kop"></section>'
            '<section id="alle"><h2>Alle taken rond je 18e</h2><p class="klein">Ook taken die misschien niet voor jou gelden.</p>%s</section>'
        ) % self.alle_taken('')
        return self.pagina('Mijn lijst', 0, inhoud, script=('taken.js', 'tijdlijn.js', 'ics.js', 'ui.js'))

    def start_scherm(self):
        self.scherm = 'lijst'
        maanden = ''.join('<option value="%02d">%s</option>' % (i + 1, m) for i, m in enumerate(hh.MAAND_NAMEN))
        gemeenten = sorted(((g['slug'], g['naam']) for c, g in self.b.gemeenten.items()), key=lambda x: x[1])

        def chips(naam, opties):
            return '<div class="chips">%s</div>' % ''.join(
                '<label class="chip"><input type="radio" name="%s" value="%s" autocomplete="off"> %s</label>' % (naam, w, esc(t)) for w, t in opties)
        inhoud = (
            '<h1>Je lijst in 1 minuut</h1><p class="lead">Geen naam, geen adres. Alleen wat nodig is om de goede taken en data te laten zien.</p>'
            '<noscript><p class="uitleg">Je lijst maken werkt alleen met JavaScript. <a href="../#alle">Bekijk alle taken</a>.</p></noscript>'
            '<form id="pf" hidden novalidate autocomplete="off">'
            '<fieldset><legend>1. Wanneer ben je geboren?</legend><p class="klein">Alleen de maand en het jaar. Zo weten we in welke maand je 18 wordt.</p>'
            '<div class="rij"><p><label for="pf-maand">Maand</label><br><select id="pf-maand" aria-describedby="pf-fout"><option value="">Kies</option>%s</select></p>'
            '<p><label for="pf-jaar">Jaar</label><br><select id="pf-jaar" aria-describedby="pf-fout"><option value="">Kies</option></select></p></div></fieldset>'
            '<fieldset><legend>2. Wat doe je nu?</legend>%s'
            '<div id="pf-jaar-vak" hidden><p><label for="pf-leerjaar" id="pf-leerjaar-label">In welk leerjaar zit je?</label><br>'
            '<select id="pf-leerjaar" aria-describedby="pf-fout"><option value="">Kies</option></select></p></div>'
            '<fieldset id="pf-leerweg-vak" hidden><legend>Welke leerweg?</legend>%s</fieldset></fieldset>'
            '<p class="klein">Vraag 3 tot en met 6 mag je overslaan. Met een antwoord wordt je lijst preciezer.</p>'
            '<fieldset><legend>3. Wat wil je na deze school?</legend>%s'
            '<fieldset id="pf-fixus-vak" hidden><legend>Heeft jouw studie een numerus fixus?</legend>'
            '<p class="klein">Dan meld je je eerder aan. Weet je het niet? Dan krijg je een taak om het te checken. '
            'Andere selectie of extra eisen? De datum staat op de site van je opleiding.</p>%s</fieldset></fieldset>'
            '<fieldset id="pf-bijbaan-vak"><legend>4. Heb je een bijbaan?</legend>%s</fieldset>'
            '<fieldset><legend>5. Waar woon je?</legend>%s</fieldset>'
            '<fieldset><legend>6. In welke gemeente woon je?</legend><p class="klein">Alleen om hulp bij jou in de buurt te laten zien.</p>'
            '<p><label for="pf-gemeente">Gemeente</label><br><select id="pf-gemeente"><option value="">Zeg ik liever niet</option>%s'
            '<option value="anders">Mijn gemeente staat er niet bij</option></select></p></fieldset>'
            '<p id="pf-fout" class="foutmelding" role="alert"></p>'
            '<div class="knoppen"><button type="submit" class="knop groot-knop" id="pf-bewaar">Maak mijn lijst en bewaar op dit toestel</button>'
            '<button type="button" class="knop" id="pf-nu">Alleen nu bekijken</button></div>'
            '<p class="klein">Bewaren: alleen deze browser onthoudt je antwoorden. Er gaat niets naar ons. Deel je dit toestel met anderen? '
            'Kies dan Alleen nu: dan is alles weg als je het tabblad sluit.</p></form>'
            '<section id="pf-al" hidden aria-labelledby="pf-al-kop"><h2 id="pf-al-kop" tabindex="-1">Wat heb je al geregeld?</h2>'
            '<p>Vink aan wat al klaar is. Dan begint je lijst met een voorsprong. Niets geregeld? Ook goed: daar is de lijst voor.</p>'
            '<ul id="pf-al-lijst" class="al-lijst"></ul>'
            '<div class="knoppen"><button type="button" class="knop groot-knop" id="pf-al-klaar">Naar mijn lijst</button>'
            '<button type="button" class="knop" id="pf-al-over">Overslaan</button></div></section>'
        ) % (maanden,
             chips('school', [('vmbo', 'vmbo'), ('havo', 'havo'), ('vwo', 'vwo'), ('mbo', 'mbo'), ('werk', 'Ik werk'), ('anders', 'Iets anders')]),
             chips('leerweg', [('bol', 'bol (vooral school)'), ('bbl', 'bbl (vooral werken)'), ('weetniet', 'Weet ik niet')]),
             chips('daarna', [('mbo', 'mbo'), ('havo', 'havo'), ('hbo', 'hbo'), ('wo', 'universiteit'), ('werk', 'werken'), ('weetniet', 'Weet ik nog niet')]),
             chips('fixus', [('ja', 'Ja'), ('nee', 'Nee'), ('weetniet', 'Weet ik niet')]),
             chips('bijbaan', [('ja', 'Ja'), ('nee', 'Nee')]),
             chips('wonen', [('thuis', 'Thuis'), ('kamers', 'Op kamers of zelf')]),
             ''.join('<option value="%s">%s</option>' % (esc(s), esc(n)) for s, n in gemeenten))
        return self.pagina('Je lijst in 1 minuut', 1, inhoud, terug=('../', 'Terug naar mijn lijst'), script=('taken.js', 'tijdlijn.js', 'ui.js'))

    def taak_pagina(self, t):
        self.scherm = 'lijst'
        p = '../../'
        hoe = ''.join('<li>%s</li>' % esc(s) for s in t['hoe'])
        bronnen = ''.join('<li><a href="%s">%s</a>, %s. Gelezen op %s.%s</li>' % (
            esc(b['url']), esc(b['titel']), esc(b['uitgever']), esc(nl_datum(b['gelezen'])),
            ' Pagina gewijzigd op %s.' % esc(nl_datum(b['gewijzigd'])) if b.get('gewijzigd') else '') for b in t['bronnen'])
        links = '<p><a class="knop groen" href="%s">%s</a></p>' % (esc(t['link']['url']), esc(t['link']['tekst']))
        if t.get('link2'):
            links += '<p><a class="knop groen" href="%s">%s</a></p>' % (esc(t['link2']['url']), esc(t['link2']['tekst']))
        brief = ('<section class="uitleg"><h2>Hoort bij een brief</h2><p><a href="%sbrief/%s/">Zo ziet de brief eruit en dit doe je ermee</a></p></section>'
                 % (p, esc(t['brief']))) if t.get('brief') else ''
        les = ''
        if t.get('les') and (hb.REPO / 'les' / (t['les'] + '.html')).exists():
            les = '<p class="klein">Hierover gaat ook de les <a href="%s../les/%s.html">%s</a>.</p>' % (p, esc(t['les']), esc(hh.les_titel(t['les'])))
        geld = '<section class="let-op"><h2>Kost het geld?</h2><p>%s</p></section>' % esc(t['geld']) if t.get('geld') else ''
        voorbij = '<p>%s</p>' % esc(t['voorbij']) if t.get('voorbij') else ''
        inhoud = (
            '<p class="kicker">Taak</p><div class="taak-kop">%s<h1>%s</h1></div><p class="lead">%s</p>%s'
            '<div id="persoonlijk" class="persoonlijk" data-taak="%s" role="region" aria-label="Voor jou"></div>'
            '<section><h2>Wat moet je doen?</h2><p>%s</p></section>'
            '<section><h2>Waarom?</h2><p>%s</p></section>'
            '<section><h2>Wanneer?</h2><p>%s</p>%s<p class="vast">Kijk ook op de offici\u00eble site. Die gaat voor.</p></section>'
            '<section><h2>Hoe doe je het?</h2><ol>%s</ol>%s</section>%s%s'
            '<section class="bronnen"><h2>Bronnen</h2><ul class="klein">%s</ul><p class="klein">Gecontroleerd op %s. Opnieuw controleren uiterlijk %s. '
            'Algemene uitleg, geen advies over jouw situatie. Wij zijn geen overheid.</p></section>%s'
        ) % (icoon(t['icoon']), esc(t['titel']), esc(t['kort']), '<p class="woord">%s</p>' % esc(t['woord']) if t.get('woord') else '',
             esc(t['id']), esc(t['wat']), esc(t['waarom']),
             esc(t['wanneer']['label']), voorbij, hoe, links, geld, brief, bronnen, esc(nl_datum(self.data['gecontroleerd'])),
             esc(nl_datum(t['geldig_tot'])), les)
        balk = (t['geldig_tot'], self.data['gecontroleerd'], True)
        return self.pagina(t['titel'], 2, inhoud, terug=('../../', 'Terug naar mijn lijst'), script=('taken.js', 'tijdlijn.js', 'ics.js', 'ui.js'), balk=balk)

    def ik(self):
        self.scherm = 'ik'
        inhoud = (
            '<h1>Ik</h1><section id="ik-bewaard" class="kaart" aria-live="polite"><h2>Wat staat er op dit toestel?</h2>'
            '<p id="ik-stand">Er staat niets op dit toestel.</p><p><a href="../start/">Antwoorden invullen of aanpassen</a></p></section>'
            '<section id="ik-kopie" hidden><h2>Bewaar een kopie</h2><p>Nieuwe telefoon, of browser leeg gemaakt? Met een kopie zet je je lijst terug. '
            'De kopie is een bestand op je eigen toestel. Er gaat niets naar ons.</p>'
            '<p><button type="button" class="bel breed" id="ik-export">Download een kopie</button></p>'
            '<p><label for="ik-import">Zet een kopie terug</label><br><input type="file" id="ik-import" accept=".json,application/json"></p>'
            '<p id="ik-status" role="status" aria-live="polite"></p></section>'
            '<section id="ik-wis" hidden><h2>Alles wissen</h2><p>Wis je antwoorden, je vinkjes en je brieven van dit toestel.</p>'
            '<p><button type="button" class="bel" id="ik-wisknop">Wis alles</button></p>'
            '<div id="ik-wisvraag" role="group" aria-labelledby="ik-wistekst" hidden><p id="ik-wistekst">Weet je het zeker? Dit kun je niet terugdraaien, '
            'behalve met een kopie.</p><p><button type="button" class="bel" id="ik-wisja">Ja, wis alles</button> '
            '<button type="button" class="bel" id="ik-wisnee">Nee</button></p></div><p id="ik-wisstatus" role="status" aria-live="polite"></p></section>'
            '<section><h2>Op je beginscherm</h2><p>Zet deze site op je beginscherm. Dan open je hem als een app en werkt hij ook zonder internet. '
            'Op een iPhone blijft je lijst dan ook beter bewaard.</p></section>'
            '%s%s<section><h2>Wat is deze app?</h2><p>Wie de app maakt en wat er met je gegevens gebeurt, lees je bij '
            '<a href="../route/over/">Wat is deze app?</a></p></section>'
            '<section><h2>Zie je een fout?</h2><p>Mail naar %s. Stuur geen brief, foto, BSN of naam mee. '
            'Schrijf alleen op welke pagina het is en wat er niet klopt.</p></section>'
        ) % (PRIVACY, DISCLAIMER, self.mail())
        return self.pagina('Ik', 1, inhoud, script=('taken.js', 'tijdlijn.js', 'ui.js'))

    def over(self):
        """Wat is deze app? Eigen tekst (niet de 18 Hulp-tekst): wie erachter zit, dat het een test is, wat er met gegevens gebeurt."""
        self.scherm = 'ik'
        inhoud = (
            '<h1>Wat is deze app?</h1>'
            '<p class="lead">%s helpt je met wat je rond je 18e moet regelen, en met brieven die je niet snapt. Dit is een testversie.</p>'
            '<section><h2>Wie maakt dit?</h2><p>De app is van Escape 18. Escape 18 begon als studentenproject van team Klaar voor Later, '
            'in de minor Entrepreneurship van Rotterdam School of Management (RSM), Erasmus Universiteit Rotterdam. Olivier Runge, student '
            'aan de Erasmus Universiteit Rotterdam, zet het nu zelf voort. Er is geen stichting en geen bedrijf, en het is geen officieel '
            'project van de universiteit.</p><p>De uitleg is gemaakt en gecontroleerd met hulp van AI (Claude). Regels, data en bedragen '
            'zijn gecontroleerd bij officiële bronnen. Bij elke taak en elke brief staan de bron en de datum van de controle.</p></section>'
            '<section><h2>Wij zijn geen overheid</h2><p>We werken niet voor DUO, de Belastingdienst, een gemeente of een verzekeraar. '
            'Je leest algemene uitleg, geen advies over jouw situatie. Staat er op de officiële site of op je eigen brief iets anders? '
            'Dan geldt dat. Er staan geen advertenties in de app.</p></section>'
            '<section><h2>Dit is een test</h2><p>De app is nog niet af. Het kan zijn dat iets niet klopt of nog ontbreekt. Zie je een fout? '
            'Laat het ons weten.</p></section>'
            '<section><h2>Wat gebeurt er met wat je invult?</h2><ul>'
            '<li>Je maakt geen account. Er is geen inlog.</li>'
            '<li>Wat je invult (geboortemaand, school, antwoorden, vinkjes, brieven in je lijst) blijft in deze browser op dit toestel. '
            'Wij krijgen het niet en kunnen het niet zien.</li>'
            '<li>We vragen niet om je naam, DigiD, BSN of bankgegevens. Vraagt iemand dat namens ons? Dan is het nep.</li>'
            '<li>We tellen niets en volgen niets: geen cookies, geen statistieken.</li>'
            '<li>Wissen kan bij <a href="../../ik/">Ik</a>.</li></ul></section>'
            '<section><h2>Contact</h2><p>Een vraag, of zie je een fout? Mail naar %s. Stuur geen brief, foto, BSN of naam mee.</p>'
            '<p>Wij mailen je niet uit onszelf, en we sturen je geen sms of app.</p></section>'
            '<p class="naar-echte-hulp"><a href="../../route/echte-hulp/">Gaat het niet goed met je? Hier vind je mensen die naar je luisteren.</a></p>'
        ) % (esc(APP_NAAM), self.mail())
        return self.pagina('Wat is deze app?', 2, inhoud, script=None)

    def echte_hulp(self):
        self.scherm = 'hulp'
        d = self.echte
        if not d:
            raise SystemExit('E01 tools/echte_hulp.json ontbreekt: zonder geverifieerde hulplijnen geen build')
        return self.pagina('Gaat het niet goed met je?', 2, eh.pagina(d, '../../'), balk=(d['geldig_tot'], d['gecontroleerd'], False))

    def start(self):
        """Brieven: de pagina van 18 Hulp, met Echte hulp en Wat is deze app? bij Meer uitleg."""
        uit = super().start()
        kop = '<section><h2>Meer uitleg</h2><ul class="lijst-links">'
        assert kop in uit
        return uit.replace(kop, kop + '<li><a href="route/over/">Wat is deze app?</a></li>', 1)

    def taken_js(self):
        data = dict(self.data, iconen={k: icoon(k) for k in ICONEN}, brieven={
            f.fm['id']: hb.TAG_RE.sub('', f.fm['titel']).strip() for f in self.brieven})
        return ('/* Gegenereerd door tools/app_html.py uit tools/app/taken.json. Niet met de hand aanpassen. */\nvar TAKEN = %s;\n' %
                json.dumps(data, ensure_ascii=False, sort_keys=True).replace('\u2028', '\\u2028').replace('\u2029', '\\u2029'))

    def schrijf(self, uit, sw_aan=True):
        uit = Path(uit)
        if (uit.resolve() in (hb.REPO, hb.REPO.parent, hb.REPO / 'hulp') or (uit / 'lessons.json').exists() or (uit / '.git').exists()
                or (uit / 'voorbeeld-inhoud').exists()):
            raise SystemExit('weiger: %s is geen aparte uitvoermap' % uit)
        uit.mkdir(parents=True, exist_ok=True)
        for naam in GEGENEREERD:
            p = uit / naam
            if p.is_dir():
                shutil.rmtree(p)
            elif p.exists():
                p.unlink()
        ics = (HIER / 'hulp_ics.js').read_text(encoding='utf-8')
        middelen = {
            'app.css': hh.CSS.replace('/* 18 Hulp: gegenereerd door tools/hulp_html.py.', '/* App rond je 18e: gegenereerd door tools/app_html.py (basis uit tools/hulp_html.py).')
                       .replace('url(../assets/fonts/', 'url(fonts/') + CSS_APP,
            'app.js': (HIER / 'app_kern.js').read_text(encoding='utf-8').replace('__SW_AAN__', 'true' if sw_aan else 'false').replace('__CACHE__', CACHE),
            'ui.js': (HIER / 'app_ui.js').read_text(encoding='utf-8').replace("'__AGENDA_ALLES__'", json.dumps(AGENDA_ALLES, ensure_ascii=False)),
            'tijdlijn.js': (HIER / 'app_tijdlijn.js').read_text(encoding='utf-8'),
            'taken.js': self.taken_js(),
            'ics.js': ics,
        }
        if self.brieven:
            middelen['zoek.js'] = (HIER / 'hulp_zoek.js').read_text(encoding='utf-8')
            middelen['agenda.js'] = ics + '\n' + (HIER / 'hulp_agenda.js').read_text(encoding='utf-8')
        if self.lokaal():
            middelen['gemeente.js'] = self.gemeente_js() + (HIER / 'hulp_gemeente.js').read_text(encoding='utf-8')
        self.av = hh.hash_van(middelen)[:10]
        bestanden = dict(middelen)
        bestanden['index.html'] = self.home()
        bestanden['start/index.html'] = self.start_scherm()
        for t in self.data['taken']:
            bestanden['taak/%s/index.html' % t['id']] = self.taak_pagina(t)
        bestanden['ik/index.html'] = self.ik()
        self.scherm = 'brieven'
        bestanden['brieven/index.html'] = verschuif(self.start())
        if self.brieven:
            bestanden['zoek/index.html'] = self.zoek()
        for a in sorted({f.fm['afzender'] for f in self.brieven}):
            bestanden['afzender/%s/index.html' % a] = self.afzender(a)
        for f in self.brieven:
            bestanden['brief/%s/index.html' % f.fm['id']] = self.brief(f)
        for rid, f in sorted(self.routes.items()):
            bestanden['route/%s/index.html' % rid] = self.route(f)
        bestanden['route/over/index.html'] = self.over()
        bestanden['route/echte-hulp/index.html'] = self.echte_hulp()
        self.scherm = 'hulp'
        bestanden['gratis-hulp/index.html'] = self.gratis_hulp()
        bestanden['manifest.webmanifest'] = MANIFEST
        bestanden['icoon.svg'] = hh.ICOON
        for naam in hulp_iconen.GROOTTES:
            bestanden[naam] = (hulp_iconen.MAP / naam).read_bytes()
        # Lettertypen in de app-map (ook offline, ook in een losse uitvoermap), met hun licentie (SIL OFL 1.1).
        for naam in LETTERS + ('LICENSES.txt',):
            bestanden['fonts/' + naam] = (LETTERMAP / naam).read_bytes()
        bestanden['sw.js'] = service_worker(bestanden, sw_aan, self.av)
        self.controleer_echte_hulp(bestanden, self.test_tot)
        for rel, tekst in bestanden.items():
            p = uit / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            if isinstance(tekst, bytes):
                p.write_bytes(tekst)
            else:
                p.write_text(tekst, encoding='utf-8')
        return sorted(bestanden)




def service_worker(bestanden, sw_aan, av):
    lijst = []
    for rel in sorted(bestanden):
        if rel in MIDDELEN:
            lijst.append('%s?v=%s' % (rel, av))
        else:
            lijst.append('./' if rel == 'index.html' else rel[:-len('index.html')] if rel.endswith('/index.html') else rel)
    versie = hh.hash_van(dict(bestanden, _stand='aan' if sw_aan else 'uit'))[:12]
    sjabloon = (HIER / 'hulp_sw.js').read_text(encoding='utf-8')
    sjabloon = sjabloon.replace("'18hulp-'", "'%s'" % CACHE).replace('18 Hulp: service worker. Gegenereerd door tools/hulp_html.py uit tools/hulp_sw.js.',
                                                                    'App rond je 18e: service worker. Gegenereerd door tools/app_html.py uit tools/hulp_sw.js.')
    return (sjabloon.replace('__VERSIE__', versie).replace('__UIT__', 'false' if sw_aan else 'true')
            .replace('__BESTANDEN__', json.dumps(lijst if sw_aan else []))
            .replace('__LETTERS__', '[]'))  # de lettertypen staan in de app-map en dus in de lijst hierboven


MANIFEST = json.dumps({
    'name': APP_NAAM, 'short_name': APP_NAAM, 'description': 'Wat je rond je 18e regelt, met data, en uitleg bij brieven. Alles blijft op je toestel.',
    'lang': 'nl', 'id': './', 'start_url': './', 'scope': './', 'display': 'standalone',
    'background_color': '#f3f6f5', 'theme_color': '#036b66',
    'icons': [{'src': 'icoon.svg', 'sizes': 'any', 'type': 'image/svg+xml', 'purpose': 'any'},
              {'src': 'icoon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
              {'src': 'icoon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
              {'src': 'icoon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
}, ensure_ascii=False, indent=1) + '\n'


def bouw(build, inhoud, uit, sw_aan=True, contact=None, concept=False, test_tot=None):
    site = AppSite(build, inhoud, contact=contact, concept=concept)
    site.test_tot = test_tot
    return site.schrijf(uit, sw_aan)
