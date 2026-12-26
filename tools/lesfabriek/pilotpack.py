#!/usr/bin/env python3
"""pilotpack.py <slug> [--out PATH] [--date '22 november 2026']

Builds the pilot pack (pilotpakket/<slug>.pdf) the same way the live packs are put together:
  Deel A: cover, divider, 01 Lesplan, 02 Checklist (De dag zelf), 03 Docentengids,
          04 Antwoordblad (engine print: body.print-sheet), 05 Antwoorden bij Kamers op papier
          (engine print: body.print-paper-key), 06 Evaluatie, 07 Privacy in het kort
  Deel B: divider, 08 Informatiebrief, 09 Exit tickets (4 per A4), 11 Kamers op papier
          (engine print: body.print-paper)
All lesson content comes from the live lesson page (window.E18_LESSON, and window.E18_EDITION of
g/rotterdam/<slug>/ when that exists). The three engine prints are the lesson page's own print
modes, printed with headless Chromium. Every page gets the pack header
"Pilotpakket <title> · bladzijde n van N".
Needs: a local http server on the repo root (default http://127.0.0.1:8765, --base; started by the script
if nothing answers there), Playwright
(PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers), pypdf, reportlab.
Only for the new engine (printOnce / print-sheet). The older engine (eerste-maand) is not supported.
"""
import sys, os, re, io, json, html, argparse, tempfile, datetime
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
_LIB = '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'  # fallback: Helvetica (built into reportlab)
FONT = 'LibSans' if os.path.exists(_LIB) else 'Helvetica'
if FONT == 'LibSans': pdfmetrics.registerFont(TTFont('LibSans', _LIB))
from playwright.sync_api import sync_playwright

F = os.path.dirname(os.path.abspath(__file__))
REPO = os.environ.get('PP_REPO', os.path.dirname(os.path.dirname(F)))  # 1 Dec: B5 wisdatum 31 augustus 2027
SITE = 'ollie0409.github.io/escape18'
CONTACT = 'olivierrunge@gmail.com'
PCONTACT = 'olivierrunge@gmail.com'  # privacy contact (decision 1 Dec 14:25: privacy texts use this address)
EVAL = 'olivierrunge@gmail.com'  # 3 Dec 2026 (H-PDF-CONTACT): one contact address everywhere, also for evaluation photos
e = lambda x: html.escape(str(x), quote=False)
FONTS = open(f'{F}/checklist_fonts.css').read()
MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
NUM = {2: 'twee', 3: 'drie', 4: 'vier', 5: 'vijf', 6: 'zes'}

# 26 Nov 2026 (feitencontrole A9): PRIV box item 1 uses the report text on the verwerkersovereenkomst.
# Landelijke hulp per les. Niet in de live lesgegevens: overgenomen uit de live pakketten (eerste-bijbaan).
GELDFIT = ('Geldfit', 'Vragen over geld of schulden? Doe de anonieme test of praat met iemand die met je meedenkt.', 'Bel 0800-8115 · geldfit.nl')
HELP_NATIONAL = {
    'eerste-bijbaan': [('Belastingdienst', 'Loonheffingskorting en aangifte bij een bijbaan.', 'belastingdienst.nl'),
                       ('Rijksoverheid', 'Het minimumloon voor je leeftijd opzoeken.', 'rijksoverheid.nl'),
                       ('FNV', 'Uitleg over de belastingaangifte bij een bijbaan.', 'fnv.nl'), GELDFIT],
    'eerste-bijbaan-mbo': [('Rijksoverheid', 'Het minimumloon voor je leeftijd opzoeken.', 'rijksoverheid.nl'),
                           ('Belastingdienst', 'Loonheffingskorting en aangifte bij een bijbaan.', 'belastingdienst.nl'), GELDFIT],
}

GEM = lambda t: ('Gemeente (schuldhulp)', t, 'Via de website van je gemeente')
JL = ('Juridisch Loket', 'Gratis juridisch advies bij een laag inkomen.', 'Bel 0800-8020 · juridischloket.nl')
HELP_NATIONAL.update({
    # 1 Dec 2026: overgenomen uit de live pakketten van 19 november, zodat een herbouw dezelfde kaart geeft
    'route-18': [('Mentor of decaan', 'Vragen over kiezen, aanmelden en toestemming voor een meeloopdag.', 'Op school'),
                 ('Studiekeuze123', 'Open dagen en opleidingen in het hbo en aan de universiteit.', 'studiekeuze123.nl'),
                 ('KiesMBO', 'Open dagen en opleidingen in het mbo.', 'kiesmbo.nl'), GELDFIT],
    'verzekerd': [('Rijksoverheid', 'Regels voor de zorgverzekering en de WA-verzekering.', 'rijksoverheid.nl'),
                  ('De eigen verzekeraar', 'Wie is verzekerd en wat niet? Dat staat in de voorwaarden van de polis.', 'Voorwaarden of klantenservice'),
                  ('Zorgverzekeraar', 'Het eigen risico in delen betalen: vraag om een betalingsregeling.', 'Klantenservice'), GELDFIT],
    'zorgpremie-achterstand': [GEM('Meerdere schulden? Schuldhulp van je gemeente maakt gratis een plan met je.'), GELDFIT, JL],
    'lenen-en-rood-staan': [GEM('Gratis hulp bij geldzorgen en schulden.'), GELDFIT],
    'huurder-rechten': [JL, ('Huurcommissie', 'Beoordeelt de huurprijs als de verhuurder niet wil verlagen, en heeft een huurprijscheck.', 'huurcommissie.nl')],
    'toeslag-terugbetalen': [('BelastingTelefoon', 'Gratis hulp bij vragen over toeslagen en de Belastingdienst.', 'Bel 0800-0543'), GEM('Gratis hulp bij geldzorgen en schulden.'), GELDFIT],
    'studieschuld': [('DUO', 'Vragen over je studieschuld.', 'duo.nl'), GEM('Gratis hulp bij geldzorgen en schulden.'), GELDFIT],
    'werk-rechten': [JL, ('Nederlandse Arbeidsinspectie', 'Houdt je werkgever zich niet aan werktijden of pauzes? Meld het hier.', 'nlarbeidsinspectie.nl')],
    # 26 Nov: overgenomen uit het live pakket van 19 november (git c0a6916), zodat blad 03 dezelfde kaart geeft
    'studiefinanciering-mbo': [('DUO', 'Studiefinanciering, reisproduct en lesgeld regelen. Een student kan de eigen situatie opzoeken op duo.nl.', 'duo.nl'),
                               ('Loopbaanbegeleider, mentor of decaan', 'Twijfelt een student over stoppen? Na de les apart.', 'Op school'), GELDFIT],
    # 22 Nov: overgenomen uit de live pakketten (git 50399ad), zodat een herbouw dezelfde kaart geeft
    'op-kamers': [('Fraudehelpdesk', 'Hulp en tips bij een nepadvertentie of oplichting.', 'fraudehelpdesk.nl'),
                  ('Bank en politie', 'Opgelicht? Meld het bij je bank en doe aangifte bij de politie.', 'politie.nl'),
                  ('Huurcommissie', 'De Huurprijscheck rekent uit of een huur te hoog is.', 'huurcommissie.nl'),
                  ('De gemeente', 'Je verhuizing doorgeven en inschrijven.', 'Website van de eigen gemeente'), GELDFIT],
    'studiefinanciering': [('DUO', 'Studiefinanciering en het studentenreisproduct aanvragen in Mijn DUO, met DigiD.', 'duo.nl'),
                           ('Studentenreisproduct', 'Het reisproduct koppelen aan een persoonlijke OV-chipkaart.', 'studentenreisproduct.nl'), GELDFIT],
})

# Per-slug layout choices of the older live packs (19 Nov build), so a rebuild matches them.
#  stop_prefix: always write "Stop op minuut N." before the stop text (live op-kamers does, also before "Op minuut N ...")
#  title_label: checklist rows use the plan title as on the screen ("Uitleg en inloggen"), not the short alias
#  alias: extra plan-title aliases (op-kamers calls the reserve row "Buffer")
#  breaks: start a new page at the element whose text starts with this snippet. The live packs of 19 Nov have
#          larger body text, so this script fits more on a page; these breaks give the same pages as live.
PACK_OPTS = {
    'op-kamers': {'stop_prefix': True, 'title_label': True, 'alias': {'Buffer': 'Reserve'},
                  'breaks': ['De vier kamers', 'Ik heb de les getest in Chromium', 'Hulpkaart']},
    'studiefinanciering': {'stop_prefix': True, 'title_label': True,
                           'breaks': ['De vier kamers', 'Schoolfilter of netwerk', 'Lenen voor je studie']},
    # 26 Nov: page starts of the docentengids (blad 03) in the live 19 Nov packs, used when only blad 03 is rebuilt
    'eerste-bijbaan': {'breaks': ['Ik heb de les getest in Chromium', 'Wie van jullie heeft een bijbaan']},
    'studiefinanciering-mbo': {'breaks': ['Ik heb de les getest in Chromium', '5. Let op']},
}
OPT = {}

CSS = FONTS + '''
@page{size:A4;margin:9mm 11mm 11mm}
*{box-sizing:border-box}
body{margin:0;font:9.3pt/1.28 'Atkinson Hyperlegible',Arial,sans-serif;color:#10262f}
.kick{font:600 7pt 'IBM Plex Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#036b66;margin:0 0 2px 42px}
.top{display:flex;align-items:flex-start;gap:12px;border-bottom:2px solid #036b66;padding-bottom:6px;margin-bottom:8px}
.badge{flex:none;width:30px;height:30px;margin-top:3px;border-radius:7px;background:#f2b43c;color:#2a1d00;font:700 14pt/30px Archivo,Arial,sans-serif;text-align:center}
.tt{flex:1}
h1{font:700 21pt/1.05 Archivo,Arial,sans-serif;margin:0 0 3px}
.sub{font-size:8.6pt;color:#33474e}
.stop{flex:none;text-align:right;padding-top:5px}
.stop small{display:block;font:600 6.6pt 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#036b66;margin-bottom:3px}
.stop span{display:inline-block;font:700 12.5pt Archivo,Arial,sans-serif;border:1.5px solid #f2b43c;background:#fdf1d8;border-radius:8px;padding:1px 9px}
p{margin:0 0 4px}
h2{margin:7px 0 3px;font:700 9.6pt Archivo,Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#036b66;break-after:avoid}
h2 small{font:600 7pt 'IBM Plex Mono',monospace;letter-spacing:.02em;text-transform:none;color:#33474e;margin-left:6px}
h3{margin:6px 0 2px;font:700 9.5pt Archivo,Arial,sans-serif;break-after:avoid}
table{width:100%;border-collapse:collapse;margin:2px 0 5px}
th{font:600 6.8pt 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#036b66;text-align:left;padding:0 6px 2px 0;border-bottom:1px solid #c9d6d3}
td{vertical-align:top;padding:3px 7px 3px 0;border-bottom:1px solid #c9d6d3}
tr{break-inside:avoid}
td.m{width:62px;font:600 8.6pt 'IBM Plex Mono',monospace;padding-top:4px;white-space:nowrap}
td.d{width:44px;font:600 8.6pt 'IBM Plex Mono',monospace;padding-top:4px}
td.s{width:36%;color:#33474e}
tr.stoprow td{background:#fdf1d8}tr.fb td{background:#dcefec}
ul{margin:1px 0 4px;padding-left:15px}li{margin:0 0 1px}
ol{margin:2px 0 5px;padding-left:18px}
.box{border:1.3px solid #f2b43c;background:#fdf1d8;border-radius:8px;padding:6px 10px;margin:7px 0;break-inside:avoid}
.boxg{border:1.3px solid #9cc9c4;background:#eef7f5;border-radius:8px;padding:6px 10px;margin:7px 0;break-inside:avoid}
.small{font-size:8.6pt;color:#33474e}
.meta{display:flex;gap:26px;margin:6px 0 6px}
.meta div{flex:1;border-bottom:1px solid #10262f;padding-bottom:2px;height:16px}
.it{display:flex;gap:7px;margin:0 0 3px;align-items:flex-start}
.cb{display:inline-block;flex:none;width:11px;height:11px;border:1.3px solid #10262f;border-radius:2px;margin-top:2px}
.room{display:flex;gap:8px;margin:0 0 5px;break-inside:avoid}.room .n{flex:none;width:18px;height:18px;border-radius:50%;background:#036b66;color:#fff;font:700 8.5pt/18px Archivo,Arial,sans-serif;text-align:center}
.toc td{padding:4px 6px 4px 0}.toc td.n{width:40px;font:600 8pt 'IBM Plex Mono',monospace}.toc td.p{text-align:right;font:600 8pt 'IBM Plex Mono',monospace;width:90px}
.toc tr.part td{background:#dcefec;font-weight:700}
.div{height:250mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.div .kick{margin:0 0 8px}.div h1{font-size:30pt;margin-bottom:10px}.div p{font-size:11pt;max-width:130mm}
.cols{display:flex;gap:16px}.cols>div{flex:1}
.help p{margin:0 0 4px}
.q{margin:5px 0 1px;font-weight:700;break-after:avoid}.q b{display:inline-block;width:16px;color:#036b66}
.opts{display:flex;flex-wrap:wrap;gap:4px 16px;margin:2px 0 3px 16px}.opts span:before{content:"";display:inline-block;width:10px;height:10px;border:1.3px solid #10262f;border-radius:2px;margin-right:5px;vertical-align:-1px}
.line{border-bottom:1px solid #10262f;height:16px;margin:2px 0 2px 16px}
.fg{font:700 6.5pt 'IBM Plex Mono',monospace;background:#fdf1d8;border:1px solid #f2b43c;border-radius:4px;padding:0 4px;margin-left:4px;white-space:nowrap}
.tickets{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:0;height:275mm}
.ticket{border:1px dashed #8aa0a6;padding:8px 10px;font-size:8.2pt;overflow:hidden}
.ticket .th{display:flex;gap:8px;align-items:center}.ticket .badge{width:24px;height:24px;font-size:11pt;line-height:24px;margin:0}
.ticket h1{font-size:14pt;margin:0}
.ticket .scale{display:flex;gap:10px;margin:3px 0 0 16px}.ticket .scale span{display:inline-block;width:20px;height:20px;border:1.3px solid #10262f;border-radius:4px;text-align:center;line-height:18px;font-weight:700}
.ticket .ends{display:flex;justify-content:space-between;width:150px;margin-left:16px;font-size:7pt;color:#33474e}
.ticket .ch div{margin:2px 0 0 16px}.ticket .ch div:before{content:"";display:inline-block;width:9px;height:9px;border:1.2px solid #10262f;border-radius:2px;margin-right:5px;vertical-align:-1px}
'''

FOOT = ('<div style="width:100%;font:6.8pt Liberation Sans,Arial,sans-serif;color:#556a70;padding:0 12mm;display:flex;justify-content:space-between">'
        '<span>Escape 18 · {title} · gratis, nog geen onderzoek naar het effect</span>'
        '<span><span class="pageNumber"></span>/<span class="totalPages"></span></span></div>')


def doc(body):
    return f'<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}</body></html>'


def head(kick, h1, sub, stop):
    st = f'<div class="stop"><small>Stopmoment</small><span>minuut {stop}</span></div>' if stop is not None else ''
    return f'<div class="kick">Escape 18 · {e(kick)}</div><div class="top"><div class="badge">18</div><div class="tt"><h1>{e(h1)}</h1><div class="sub">{sub}</div></div>{st}</div>'


def sents(x):
    return re.split(r'(?<=[.!?])\s+', x.strip())


class Lesson:
    def __init__(self, d, edition, paper_pages):
        self.d = d; t = d['teacher']; self.t = t
        self.slug = d['slug']; self.title = d['title']
        self.url = f'{SITE}/{self.slug}'
        self.mbo = d.get('variant') == 'mbo'
        self.level = t.get('level') or ('mbo' if self.mbo else 'havo en vwo')
        plan = t['plan']; self.plan = plan
        self.stop = next(p['at'] for p in plan if 'at' in p)
        self.total = max(p.get('to', 0) for p in plan)
        esc = next(p for p in plan if p.get('title') == 'Escape')
        self.esc_from = esc['from']; self.esc_min = d['minutes']
        tm = sorted(set(t.get('timers') or [20, 30, 40]) | {d['minutes']})
        self.timers = ', '.join(f'{x} min' for x in tm)
        self.nchk = len([q for q in d['check']['A'] if not q.get('control')])  # audit 4 Dec block 2: scored items; the control item comes on top
        self.nctl = len(d['check']['A']) - self.nchk
        self.rooms = d['rooms']; self.nrooms = len(self.rooms)
        self.guide = d.get('guideMin') or 0  # Route 18 v1.1: board guide time per room (minutes)
        self.edition = edition; self.paper_pages = paper_pages
        self.short = next((f for f in t.get('faq', []) if re.search(r'\b30 minuten\b', f['q'])), None)
        m = re.search(r'klastimer op (\d+) minuten', self.short['a']) if self.short else None
        self.short_min = int(m.group(1)) if m else None

    def pupil(self, s, which='plan'):
        """mbo packs say student(en) in some places where the havo/vwo packs say leerling(en) (as in the live mbo packs).
        Engine labels and quotes (Kamers op papier (leerlingen), "Laat dit niet aan leerlingen zien.") stay."""
        if not self.mbo: return s
        R = {'plan': [('Leerlingenschermen', 'Studentenschermen'), ('Leerlingen zien:', 'Studenten zien:')],
             'check': [('van een leerling:', 'van een student:'), ('30 leerlingen', '30 studenten')],
             'gids': [('Naar het leerlingscherm', 'Naar het studentenscherm'), ('Het bord zegt wat leerlingen nu doen', 'Het bord zegt wat studenten nu doen'),
                      ('Ook niet als leerlingen de link', 'Ook niet als studenten de link'), ('Hoe weet een leerlingscherm', 'Hoe weet een studentscherm'),
                      ('Daar ziet u het leerlingscherm', 'Daar ziet u het studentscherm'), ('voor als een leerling hulp zoekt', 'voor als een student hulp zoekt'),
                      ('(niet op het leerlingscherm)', '(niet op het studentscherm)'), ('als een leerling een vraag heeft', 'als een student een vraag heeft')],
             'eval': [('Aantal leerlingen?', 'Aantal studenten?'), ('hoeveel leerlingen het aankruisten', 'hoeveel studenten het aankruisten')],
             'info': [('voor leerlingen en hun ouders', 'voor studenten en hun ouders')]}[which]
        for a, b in R: s = s.replace(a, b)
        return s


SCREEN = {  # kolom "wat het scherm laat zien", per rij van het lesplan (zoals in de live pakketten)
    'Klassikale start': 'Docentenscherm, nog niet gestart: de vraag "Antwoorden van deze klas zonder namen delen met Escape 18?" met Ja en Nee, en de knop Start de les.',
    'Uitleg': 'Na Start de les: klascode (5 tekens), de korte link en een QR-code. Knop Projectiemodus: het bord groot, met klascode, link, QR en klok. Leerlingen zien: Klascode, dan Start.',
    'Startcheck': 'Leerlingenschermen: Startcheck, "Wat weet je al?" {N} vragen{C}, nog geen goed of fout.',
    'Escape': 'Klastimer: kies {m} min, dan Start de timer. Projectiemodus toont per kamer een richttijd. Leerlingenschermen tonen geen klok.',
    'Stop': 'Tik op Stop de escape. Het bord toont: Tik op We stoppen, onderaan je scherm. Hebben jullie alle cijfers? Typ ze in. Anders: tik op Naar de eindcheck. Maak daarna de eindcheck en je plan.',
    'Eindcheck': 'Leerlingenschermen: Eindcheck, "Wat weet je nu?" Daarna het eindscherm met voor en na.',
    'Nabespreken': 'Bij Ja en minstens 3 tweetallen: Klasresultaten met "Begin bij kamer ..." Bij Nee: handopsteken. Gespreksvragen: Nabespreken per kamer.',
    'Afsluiten': 'Slotvraag onder Afsluiten. Leerlingenschermen: Mijn plan (als-dan-plan), niet verstuurd en niet bewaard.',
    'Reserve': 'Na de les: Lesverslag (print) en Hoe ging de les?',
}
# Route 18 v1.3: the screens show the class time and stop by themselves; the board has its own tabs
V13SCREEN = {
    'Klasintro': 'Bord: Projectiemodus, tabblad Klasintro.',
    'Inloggen en rollen': 'Bord: klascode, korte link en QR-code. Leerlingen zien: Klascode, dan Start.',
    'Escape': 'Bord: Klastimer, tik op Start de timer (20 min). Leerlingschermen tonen de klastijd en de richttijd van de zaak.',
    'Stop': 'Alle schermen: Tijd! Daarna Naar de eindcheck. U hoeft niets te tikken.',
    'Eindcheck': 'Leerlingschermen: Eindcheck, de eindbaas en dan het eindscherm.',
    'Papierberg en nabespreken': 'Bord: Papierberg. Leerlingschermen: stap 2, Nabespreken, met de vier stellingen.',
    'Doe het nu': 'Bord: Doe het nu (8 minuten). Leerlingschermen: stap 3, datum, zoeken, plan en agenda.',
    'De laatste klap': 'Bord: Papierberg, het veld voor de handen met een datum en een tijd.',
}
ALIAS = {'Uitleg en inloggen': 'Uitleg', 'Stop en eindcheck': 'Eindcheck'}
SHORT = {
    'Klassikale start': 'schermen dicht, een of twee open vragen.',
    'Uitleg': 'link en klascode op het bord.',
    'Startcheck': '{n} vragen{c}. Geef geen hints.',
    'Escape': 'tik op Start de timer. Loop rond. Wijs naar de regel, niet naar het antwoord.',
    'Eindcheck': '{n} andere vragen{c}. Daarna zien tweetallen voor en na.',
    'Nabespreken': 'begin bij de lastigste kamer (Klasresultaten of handopsteken).',
    'Afsluiten': 'daarna de slotvraag.',
}


def sec_lesplan(L):
    d, t = L.d, L.t
    rows = []
    for p in L.plan:
        key = {**ALIAS, **OPT.get('alias', {})}.get(p.get('title'), p.get('title'))
        scr = SCREEN.get(key, SCREEN['Afsluiten'] if p.get('from', 0) >= L.stop and key not in ('Reserve',) and 'eindcheck' not in key.lower() and key != 'Nabespreken' else '')
        sl = d.get('slip') or {}
        if sl.get('title') and p.get('title') == sl['title']:
            scr = f'Slotvraag onder Afsluiten. Leerlingenschermen: Mijn plan (als-dan-plan): "{d["plan"]["intro"]}" Niet verstuurd en niet bewaard. Of het papiertje "{sl["title"]}".'
        scr = scr.format(N=NUM.get(L.nchk, L.nchk).capitalize(), C=' en een controlevraag' if L.nctl else '', m=L.esc_min)
        if L.guide and key == 'Escape':  # Route 18 v1.1 (18 Dec 2026): a fixed guide time per room on the board, stars on the pupil screens
            scr = scr.replace('Projectiemodus toont per kamer een richttijd. Leerlingenschermen tonen geen klok.',
                              f'Projectiemodus toont een richttijd van {L.guide} minuten per kamer. Leerlingenschermen tonen geen klok'
                              + (', wel hun sterren voor vragen die in één keer goed zijn.' if d.get('accuracy') else '.'))
        if key == 'Nabespreken' and 'vier stellingen' in p['text']:  # Route 18 v1.2, leren en belang (19 Dec 2026)
            scr = 'Leerlingenschermen: de vier stellingen onder Praat erover met je buur. Docentenscherm: dezelfde stellingen onder Afsluiten; de antwoorden op het antwoordblad.'
        if d.get('v13'): scr = V13SCREEN.get(p.get('title'), scr)
        if 'at' in p:
            skip = r'Stop op' if OPT.get('stop_prefix') else r'(Op|Stop op)'
            pre = '' if re.match(rf'{skip} minuut {p["at"]}\b', p['text']) else f'<b>Stop op minuut {p["at"]}.</b> '
            rows.append(f'<tr class="stoprow"><td class="m">{p["at"]}</td><td class="d">moment</td><td>{pre}{e(p["text"])}</td><td class="s">{e(scr)}</td></tr>')
        else:
            rows.append(f'<tr><td class="m">{p["from"]} tot {p["to"]}</td><td class="d">{p["to"]-p["from"]} min</td><td><b>{e(p["title"])}.</b> {e(p["text"])}</td><td class="s">{e(scr)}</td></tr>')
    rows.append('<tr class="fb"><td class="m">na de les</td><td class="d"></td><td><b>Feedback.</b> Vul Hoe ging de les? in op het docentenscherm, ongeveer een minuut. Geen tijd? Gebruik de papieren evaluatie in dit pakket.</td><td class="s">Hoe ging de les? staat er altijd, ook na Nee. Het gaat pas weg als u op Verstuur feedback tikt.</td></tr>')
    aud = ''
    if t.get('audience'):
        aud = f'<p>{e(" ".join(t["audience"][:2] if L.mbo else t["audience"][:1]))}</p>'
        # 1 Dec 2026: show the check line too (readiness review: the pack lost it for route-18 and verzekerd)
        chk = [a for a in t['audience'][(2 if L.mbo else 1):] if a.startswith('Gecontroleerd op')]
        if chk: aud += f'<p class="small">{e(chk[0])}</p>'
    sub = f'Escape 18 · {e(L.level)} · tweetallen · {L.total} minuten · <span style="white-space:nowrap">{L.url}/</span>'
    h = head('Lesplan', L.title, sub, L.stop) + aud + f'<p><b>Doel.</b> {e(t["goal"])}</p>'
    h += f'<h2>Lesplan van {L.total} minuten<small>de tekst in kolom 3 staat zo op het docentenscherm</small></h2>'
    h += '<table><tr><th>Lesminuut</th><th>Duur</th><th>Wat u doet</th><th>Wat het scherm laat zien</th></tr>' + ''.join(rows) + '</table>'
    v13 = d.get('v13')
    if v13: h += f'<p class="small">De escape duurt {L.esc_min} minuten (minuut {L.esc_from} tot {L.stop}). Richttijd op de klastimer: zaak 1 klaar bij 15:00, zaak 2 bij 11:00, zaak 3 bij 07:00, zaak 4 bij 04:00. Met Esc gaat u terug naar het docentenscherm.</p>'
    else: h += f'<p class="small">De escape duurt {L.esc_min} minuten (minuut {L.esc_from} tot {L.stop}). De klastimer heeft de knoppen {L.timers}. ' + (f'Richttijd: {L.guide} minuten per kamer. Daarna de eindcheck en de vraag Snel klaar? op het eindscherm.' if L.guide else 'Richttijd: de tijd van de escape gelijk verdeeld over de kamers.') + ' Met Esc ga je terug naar het docentenscherm.</p>'
    h += f'<h2>De {NUM.get(L.nrooms, L.nrooms)} kamers<small>kern per kamer, zoals onder Nabespreken per kamer</small></h2>'
    for i, r in enumerate(L.rooms, 1):
        where = f' ({e(r["where"])})' if r.get('where') else ''
        h += f'<div class="room"><div class="n">{i}</div><div><b>{e(r["title"])}</b>{where}<br>{e(r.get("remember", ""))}</div></div>'
    h += '<div class="box"><b>Code van het slot.</b> Die staat niet op dit blad. U vindt hem op het antwoordblad (in dit pakket) en op het docentenscherm onder Toon antwoorden. Lees de code niet voor, ook niet bij het stopmoment: anders kan een volgende klas het slot openen zonder te spelen.</div>'
    h += '<h2>Nodig</h2><ul>' + ''.join(f'<li>{e(m)}</li>' for m in t['materials']) + '</ul>'
    if t.get('tip'): h += f'<p><b>Tip van het docentenscherm.</b> {e(t["tip"])}</p>'
    h += '<h2>Korte versie</h2>'
    if L.short:
        h = h.replace('<h2>Korte versie</h2>', f'<h2>Korte versie: 30 minuten<small>uit het docentenscherm, "{e(L.short["q"])}"</small></h2>')
        h += f'<p>{e(L.short["a"])}</p>'
        seg = re.search(r'Minuut (.*?)\.(?:\s|$)', L.short['a'])
        rows = re.findall(r'(\d+) tot (\d+) ([^,]+)', seg.group(1)) if seg else []
        if rows:
            h += '<table><tr><th>Lesminuut</th><th>Duur</th><th>Wat</th></tr>'
            for a0, b0, w in rows:
                a0, b0 = int(a0), int(b0); w = w.strip().removeprefix('en ').strip()
                h += f'<tr><td class="m">{a0} tot {b0}</td><td class="d">{b0-a0} min</td><td>{e(w[:1].upper() + w[1:])}</td></tr>'
                if w.lower() == 'escape':
                    h += f'<tr class="stoprow"><td class="m">{b0}</td><td class="d">moment</td><td>Stop op minuut {b0}. Tik op Stop de escape. Lees de code van het slot niet voor.</td></tr>'
                    sstop = b0
            h += '</table><ul>'
            h += f'<li>Kies op het docentenscherm de knop {L.short_min} min bij de klastimer. De QR-link neemt die tijd mee.</li>'
            h += f'<li>Stop op minuut {sstop} met Stop de escape. Met {L.short_min} minuten toont de Projectiemodus geen stopminuut ("Projectiemodus · {L.short_min} minuten"). Houd zelf minuut {sstop} aan.</li>'
            h += f'<li>Typten {"studenten" if L.mbo else "leerlingen"} de korte link en de klascode in (niet de QR-code)? Dan vraagt hun scherm bij We stoppen eerst: Weet je het zeker? Je docent zegt wanneer je stopt. Zeg dan: tik op Ja, we stoppen.</li>'
            h += '<li>Geen tijd voor het nabespreken. Stel alleen de slotvraag. Vul bij het feedbackformulier "Een korte versie" in.</li></ul>'
    else:
        h += f'<p>Deze les heeft geen plan voor 30 minuten. Ze is gemaakt voor {L.total} minuten. Heeft u 60 of 90 minuten? Gebruik dit plan en neem meer tijd voor het nabespreken (zie de docentengids).</p>'
    return doc(L.pupil(h, 'plan'))


def _has(n):
    return os.path.exists(f'{REPO}/docenten/{n}')


def sec_checklist(L):
    cb = '<span class="cb"></span>'
    it = lambda x: f'<div class="it">{cb}<span>{x}</span></div>'
    P = L.paper_pages
    h = head('Checklist', 'De dag zelf', f'{e(L.title)} · {L.url}/', L.stop)
    h += '<div class="meta"><div>Datum en lesuur:</div><div>Klas:</div><div>Ja of Nee bij delen:</div></div>'
    h += '<h2>Vooraf<small>de leerlingtest minstens een week voor de les, de rest de dag ervoor</small></h2>'
    h += it(f'<b>Dit moet:</b> test één Chromebook of laptop met een leerling-account op het schoolnetwerk: open {L.url}/. Ziet u het startscherm van de les? Dan werkt het. Werkt het niet? Vraag ICT om ollie0409.github.io toe te staan (bij Ja ook script.google.com en script.googleusercontent.com).')
    v13 = L.d.get('v13')
    h += it(f'Lees de spelleiderskaart (een A4, voor en achter): {SITE}/pilotpakket/{L.slug}-spelleiderskaart.pdf.' if v13 else 'Lees het lesplan in dit pakket (blad 01, {LP} A4).')
    h += it(f'<b>Dit moet:</b> print het printpakket (spelleiderskaart, antwoorden, strookjes): {SITE}/pilotpakket/{L.slug}-printpakket.pdf. Zet de antwoorden niet op het bord.') if v13 else it('Print het antwoordblad (blad 04, of de knop Print het antwoordblad op het docentenscherm). Niet op het bord zetten.')
    h += it(f'Test de link op een computer van school, via het schoolnetwerk: {L.url}/#docent. Ziet u het docentenscherm? Dan werkt het.')
    h += it(f'Reserve op papier (aanrader bij de eerste keer): Kamers op papier (leerlingen) (blad 11), {P} A4 per tweetal. Voor 15 tweetallen is dat {15*P} A4, dubbelzijdig de helft. Te veel? Print één set en kopieer alleen als de test van de link mislukt. Tweetallen schrijven op een eigen blaadje. Antwoorden (docent) (blad 05) één keer voor uzelf.')
    h += it(f'<b>Dit moet:</b> zet vooraf alleen de korte link zonder klascode in Magister, Teams of Classroom: {L.url}/. Let op: in "ollie0409" staat een nul. Tik pas in het lokaal op Start de les.')
    if _has('klasstrook.pdf'):
        h += it('<b>Dit moet:</b> print de exit tickets (blad 09, 2 per A4: 15 A4 voor 30 leerlingen), de klasstrook (blad 07c) en de evaluatie (blad 06), ook als u Ja kiest. Informatiebrief (blad 08) als de school die wil meegeven.')
    else:
        h += it('<b>Dit moet:</b> print de exit tickets (blad 09, 8 A4 voor 30 leerlingen) en de evaluatie (blad 06), ook als u Ja kiest. Informatiebrief (blad 08) als de school die wil meegeven.')
    slip = (L.d.get('slip') or {}).get('title')  # 6 Dec 2026 (leerlingtest Route 18): the lesson needs the slips, so Dit moet
    if slip and not v13:
        h += it(f'<b>Dit moet:</b> print de papiertjes "{e(slip)}" (blad 10), één per leerling.')
    h += '<h2>Vlak voor de les<small>5 minuten</small></h2>'
    h += it(f'Open {L.url}/#docent op het digibord. Laat de tweetallen hun apparaat aanzetten en de link openen vóór de bel.')
    h += it('Kies Ja of Nee bij "Antwoorden van deze klas zonder namen delen met Escape 18?" Twijfelt u? Kies Nee. De les werkt dan volledig.')
    if v13: h += it('Tik op Start de les. De klastimer staat op 20 minuten en start pas op minuut 6.')
    else: h += it(f'Kies de klastimer {L.esc_min} min' + (f' (korte versie: {L.short_min} min)' if L.short_min else '') + '. ' + ('Lesuur van 50 minuten of langer? Kies 30 min. ' if 30 in ((L.d.get('teacher') or {}).get('timers') or [20, 30, 40]) else '') + 'Tik op Start de les.')  # 24 Dec 2026: Route 18 and Verzekerd v1.2 have the 24-minute button only
    h += it('Tik op Projectiemodus. Het bord toont klascode, korte link, QR-code en klok. Met Esc gaat u terug.')
    h += it('Antwoordblad bij de hand, niet op het bord. Reserve op papier in de kast.')
    h += '<h2>Tijdens de les<small>het hele plan staat op blad 01</small></h2><table>'
    n = NUM.get(L.nchk, str(L.nchk))
    for p in L.plan:
        if 'at' in p:
            skip = 'Naar het eindscherm' if 'Naar het eindscherm' in p['text'] else 'Naar de eindcheck'
            t30 = f' (timer van 30 minuten: minuut {L.esc_from + 30})' if 'timer van 30 minuten' in p['text'] else ''  # audit 4 Dec: escape 22
            if v13: h += f'<tr class="stoprow"><td style="width:19px">{cb}</td><td class="m">{p["at"]}</td><td>De schermen stoppen vanzelf met Tijd! Zijn alle vier de sloten open: nog 1 minuut voor de kast. Later begonnen? Zeg: tik op We stoppen.</td></tr>'
            else: h += f'<tr class="stoprow"><td style="width:19px">{cb}</td><td class="m">{p["at"]}</td><td>Tik op Stop de escape{t30}. Iedereen stopt. Lees de code niet voor: laat iedereen op We stoppen tikken en dan op {skip}.</td></tr>'
            continue
        key = {**ALIAS, **OPT.get('alias', {})}.get(p['title'], p['title'])
        if key == 'Reserve': continue
        txt = SHORT.get(key, sents(p['text'])[0]).format(n=n, c=' en een controlevraag' if L.nctl else '')
        if key == 'Klassikale start' and 'klasvideo' in p['text']: txt = 'schermen dicht, de klasvideo (of de tekst van de spelleiderskaart). Nog geen datum of regel.'  # Route 18 v1.2, 19 Dec 2026
        elif key == 'Klassikale start' and 'Lees de tekst op de spelleiderskaart voor' in p['text']: txt = 'schermen dicht, de tekst van de spelleiderskaart voorlezen (nog geen video voor deze versie). Nog geen regel of bedrag.'  # Verzekerd v1.2, review 19 Dec 2026
        if key == 'Nabespreken' and 'vier stellingen' in p['text']: txt = 'score, dan de vier stellingen van het eindscherm (stemmen met de vingers).'  # Route 18 v1.2, leren en belang, 19 Dec 2026
        if v13 and key == 'Eindcheck': txt += ' Daarna de eindbaas.'
        label = key if key in SHORT and not OPT.get('title_label') else p['title']
        h += f'<tr><td style="width:19px">{cb}</td><td class="m">{p["from"]} tot {p["to"]}</td><td>{e(label)}: {e(txt)}</td></tr>'
    h += '</table>'
    if any('kamer 4 samen' in p.get('text', '') for p in L.plan):
        h += '<p class="small">De klas speelt alle 4 kamers; minder kamers kiezen kan niet. Haalt de klas kamer 4 niet? Doe kamer 4 bij het nabespreken samen op het bord (Naar het leerlingscherm).</p>'
    elif any('Lees kamer 4 voor uit Kamers op papier' in p.get('text', '') for p in L.plan):  # 6 Dec 2026 (leerlingtest Route 18)
        h += '<p class="small">De klas speelt alle 4 kamers; minder kamers kiezen kan niet. Haalt de klas kamer 4 niet? Lees kamer 4 bij het nabespreken voor uit Kamers op papier (leerlingen) (blad 11) en doe daarna het papiertje.</p>'
    h += '<h2>Na de les</h2>'
    h += it(f'Vul Hoe ging de les? in op het docentenscherm en tik op Verstuur feedback. Of gebruik de papieren evaluatie (blad 06): maak een foto en stuur die naar {EVAL}.')
    if _has('klasstrook.pdf'):
        h += it('Vul na de eindcheck de klasstrook in (blad 07c): één hand per tweetal, geen namen. De exit tickets en de strook hoeft u niet op te sturen.')
    else:
        h += it('Tel de exit tickets op de evaluatie (blad 06). De tickets zelf hoeft u niet op te sturen.')
    h += it('Wilt u een verslag voor uzelf of de sectie? Print het lesverslag op het docentenscherm. Dat blijft op uw scherm.')
    h += it('Nog een klas? Tik op Nieuwe klascode (nieuwe klas).')
    h += '<div class="box"><b>Gaat er iets mis?</b> ' + ('Zie ook Bij storing (blad 07b). ' if _has('bij-storing.pdf') else '') + 'Op het docentenscherm en in de Projectiemodus staat de knop Probleem? Geen internet? Wie de les al open heeft, speelt door: ververs de pagina niet. Geen laptops? Gebruik Kamers op papier (leerlingen) (blad 11). Tweetal vroeg klaar? Zie de rij Escape in het lesplan. Meer staat in de docentengids (blad 03, deel 3).</div>'
    return doc(L.pupil(h, 'check'))


def help_html(L):
    nat = HELP_NATIONAL.get(L.slug)
    if nat is None:
        nat = []
        for it in (L.edition or {}).get('items', []):
            if it.get('national'): nat.append((it['who'], it['what'], ' · '.join(x for x in [('Bel ' + it['phone']) if it.get('phone') else '', re.sub(r'^https?://(www\.)?|/$', '', it.get('url', ''))] if x)))
        if not nat: nat = [GELDFIT]
    left = ''.join(f'<p><b>{e(w)}.</b> {e(a)} {e(c)}</p>' for w, a, c in nat)
    ed = L.edition
    if ed and ed.get('own'):
        right = f'<p>Er is ook een Rotterdamse versie van deze les: {SITE}/g/rotterdam/{L.slug}/. Daar staat deze hulp op het eindscherm. De opdrachten zijn gelijk.</p>'
    else:
        right = '<p>Deze les heeft geen Rotterdamse versie. De hulp hieronder staat niet in de les. U kunt ze noemen als een leerling een vraag heeft over geld of regelen.</p>'
    if ed:
        for it in ed.get('items', []):
            if it.get('national'): continue
            bits = [it['how']] if it.get('how') else []
            contact = ' · '.join(x for x in ['Bel ' + it['phone'] if it.get('phone') else '', it.get('email', ''), re.sub(r'^https?://', '', it.get('url', '')).rstrip('/')] if x)
            right += f'<p><b>{e(it["who"])} ({e(it.get("for", "iedereen"))}).</b> {e(it["what"])} {e(" ".join(bits))} {e(contact)}</p>'
        to = ed.get('teacherOnly', [])[:4]
        if to:
            more = ' Meer op het docentenscherm onder "Hulp in de gemeente" in de Rotterdamse versie.' if ed.get('own') else ''
            right += '<p class="small">Alleen voor u (niet op het leerlingscherm): ' + '; '.join(e(x['who']) for x in to) + '.' + more + '</p>'
        d = ed.get('checked', '')
        if d:
            y, m, dd = d.split('-')
            right += f'<p class="small">Gecontroleerd op {int(dd)} {MONTHS[int(m)-1]} {y}. Mijn eigen proefversie, niet samen met de gemeente Rotterdam gemaakt. Andere gemeente? Kijk op de website van die gemeente of noem Geldfit.</p>'
    return f'<div class="cols help"><div><h3>Landelijk</h3>{left}</div><div><h3>Rotterdam</h3>{right}</div></div>'


def sec_gids(L):
    d, t = L.d, L.t
    P = L.paper_pages
    h = head('Docentengids', L.title, f'Escape 18 · {e(L.level)} · tweetallen · {L.total} minuten · <span style="white-space:nowrap">{L.url}/</span>', L.stop)
    h += f'<p>{e(d["lead"])} {e(d["fictional"])}</p>'
    h += '<p>Escape 18 is gratis. De eerste scholen geven de lessen in december en januari. Ik ben Olivier Runge, student aan de Erasmus Universiteit Rotterdam. Ik maak de lessen met hulp van AI (Claude) en controleer de feiten met officiële bronnen. Er is nog geen onderzoek naar het effect.</p>'
    h += '<p class="small">In dit pakket schrijf ik u. Teksten die letterlijk van het docentenscherm komen, zeggen je. Dat is dezelfde les.</p>'
    h += '<h2>1. Zo zet u de les klaar</h2><ol>'
    h += f'<li>Open <b>{L.url}/#docent</b> op het digibord. Alleen via deze docentlink ziet u de knop Voor de docent; leerlingen zien hem niet.</li>'
    h += '<li>Bovenaan staan de knoppen Projectiemodus, Probleem?, Naar het leerlingscherm.</li>'
    h += '<li>Kies Ja of Nee bij "Antwoorden van deze klas zonder namen delen met Escape 18?" Er is geen standaardkeuze. Tik dan op <b>Start de les</b>. U ziet de klascode van 5 tekens, de korte link en een QR-code.</li>'
    v13 = d.get('v13')
    if v13: h += '<li>Tik op <b>Projectiemodus</b>: groot op het bord, met klok, klascode, link en QR, en de tabbladen Klasintro, Klastimer, Papierberg en Doe het nu. De klastimer staat op 20 minuten. Esc brengt u terug.</li><li>Om 00:00 (minuut 26) stoppen de leerlingschermen vanzelf met Tijd! Wilt u eerder stoppen? Zeg: tik op We stoppen.</li>'
    else: h += f'<li>Kies bij de klastimer een tijd ({L.timers}). De les zelf is {L.esc_min} min. Tik op <b>Projectiemodus</b>: groot op het bord, met klok, klascode, link, QR, de regels en een richttijd ' + (f'van {L.guide} minuten per kamer' if L.guide else 'per kamer') + '. Esc brengt u terug.</li>'
    if not v13: h += f'<li>Op het stopmoment (minuut {L.stop}) tikt u op <b>Stop de escape</b>. Het bord zegt wat leerlingen nu doen. Hun schermen hebben geen verbinding met uw scherm: ze tikken zelf op We stoppen.</li>'
    h += '<li>Antwoorden en de code staan in gesloten vakken <b>Toon antwoorden</b> ("Niet tonen op het bord"). Eerst komt "Dit is voor de docent. Laat dit niet aan leerlingen zien." Open ze alleen als het bord uit staat. Of gebruik het geprinte antwoordblad.</li>'
    h += '<li>Na de les: <b>Lesverslag</b> (alleen op uw scherm, printen kan) en <b>Hoe ging de les?</b> (verstuurd als u op Verstuur feedback tikt).</li></ol>'
    h += f'<p><b>Nodig:</b> {e("; ".join(t["materials"]))}. Telefoons alleen als de school dat in de klas toestaat.</p>'
    h += '<h2>2. Klascode: ja of nee</h2><table><tr><th></th><th>Ja</th><th>Nee</th></tr>'
    h += '<tr><td><b>Klascode</b></td><td>5 tekens, letters en cijfers, bijvoorbeeld K7MQX</td><td>5 cijfers, bijvoorbeeld 48273</td></tr>'
    h += '<tr><td><b>Wat wordt verstuurd</b></td><td>Zonder naam: welk antwoord een tweetal eerst koos, of het in één keer goed was, hints, seconden, de start- en eindcheck. Nooit namen.</td><td>Niets uit deze klas. Ook niet als leerlingen de link zelf intypen.</td></tr>'
    h += '<tr><td><b>Na de stop</b></td><td>Klasresultaten: per kamer hoeveel tweetallen klaar waren, de lastigste vraag, het vaakst gekozen foute antwoord. Minstens 3 tweetallen nodig.</td><td>Geen Klasresultaten. Vraag met handopsteken welke kamer het lastigst was.</td></tr>'
    h += '<tr><td><b>Eindscherm</b></td><td>Tweetallen kunnen twee tikken geven (hoe leuk, hoeveel geleerd) en een onderwerp kiezen.</td><td>Die vraag staat er niet. Gebruik dan de exit tickets op papier.</td></tr>'
    h += '<tr><td><b>De les zelf</b></td><td colspan="2">Precies hetzelfde. Kamers, tips, slot, check en eindscherm werken bij Ja en bij Nee.</td></tr></table><ul>'
    h += '<li>Hoe weet een leerlingscherm wat u koos? Aan de klascode. Een code met vier of meer cijfers telt als Nee. Een tikfout met cijfers stuurt dus ook niets.</li>'
    h += '<li>Zonder klascode (vak leeg) werkt de les ook. Dan wordt er niets verstuurd.</li>'
    h += '<li>Keuze veranderen na de start? Tik op Nieuwe klascode (nieuwe klas). Dan krijgt de klas een nieuwe code.</li>'
    h += '<li>Uw feedbackformulier staat los van Ja of Nee. Het gaat alleen weg als u op Verstuur feedback tikt. Kamers op papier stuurt nooit iets.</li>'
    h += '<li>Bewaard tot uiterlijk 31 augustus 2027. Zie blad 07 voor de school.</li></ul>'
    h += '<h2>3. Problemen oplossen<small>ook onder Probleem? op het scherm</small></h2>'
    h += '<h3>Wifi valt weg</h3><ul><li>Wie de les al open heeft, speelt gewoon door. Ververs de pagina dan niet.</li><li>Antwoorden die nog niet verstuurd zijn, blijven in de browser en gaan alsnog zodra er weer verbinding is, zolang de pagina open blijft. Blokkeert het schoolnetwerk het versturen? Dan komen ze niet aan: tel met handopsteken en gebruik de exit tickets.</li><li>Valt een laptop uit? Open de les op hetzelfde apparaat in dezelfde browser. Het startscherm biedt "Verder waar je was" aan (tot een uur). Ziet een nieuwe klas dat van een vorige klas? Kies Opnieuw beginnen.</li><li>Krijgt niemand de les open? Gebruik Kamers op papier (leerlingen).</li></ul>'
    h += '<h3>Chromebook</h3><ul><li>De les werkt in de browser. Er is niets te installeren en er is geen account nodig.</li><li>Een QR-code scannen lukt niet met een Chromebook. Laat de korte link typen, of zet hem vooraf in Magister, Teams of Classroom.</li><li>Ik heb de les getest in Chromium op een scherm van 1366 bij 768 (zoals veel Chromebooks). Op een echte Chromebook van een school heb ik hem nog niet getest.</li></ul>'
    h += '<h3>Schoolfilter of netwerk</h3><ul><li>De les staat op ollie0409.github.io. Opent de link niet op school, maar thuis wel? Dan blokkeert het filter die site. Vraag de ICT-afdeling ollie0409.github.io toe te laten, of gebruik papier.</li><li>Bij Ja gaan de antwoorden naar script.google.com. Sommige schoolnetwerken blokkeren het versturen. De les werkt dan precies hetzelfde. Voor de leerlingen gaat er niets mis, maar de antwoorden komen niet aan en u ziet na de stop geen klasresultaten. Daarom horen de exit tickets bij elke les. Vraag dan na de stop met handopsteken welke kamer het lastigst was. Gebruik de vragen bij Nabespreken per kamer.</li><li>Test daarom minstens een week vooraf op een Chromebook met een leerling-account, via het schoolnetwerk. Een echt schoolnetwerk is nog niet getest.</li></ul>'
    h += '<h3>Leerlingen komen niet in de les</h3><ul><li>Laat ze de korte link precies overtypen. Of laat ze de QR-code scannen.</li><li>Klopt de klascode niet? Laat het vak leeg en tik op Start. De les werkt ook zonder klascode. Hun antwoorden tellen dan niet mee in de klasresultaten.</li><li>Werkt de link op één laptop niet? Laat dat tweetal meedoen met een ander tweetal: met z\'n vieren op één scherm.</li></ul>'
    h += '<h3>Een tweetal zit vast</h3><ul><li>Wijs op de knop Hint bij de vraag.</li><li>Fout? Het tweetal krijgt een tip, ziet waar het staat en mag het nog een keer proberen. Is het dan weer fout, dan laat de les het goede antwoord zien, met uitleg.</li><li>Zet de antwoorden niet op het bord. Ze staan op je geprinte antwoordblad.</li></ul>'
    h += '<h3>Het slot gaat niet open</h3><ul><li>Het slot zegt dat het nog niet opengaat. Kijk of de cijfers in de volgorde van de kamers staan.</li><li>Na drie foute codes laat het slot per kamer het cijfer zien.</li></ul>'
    esc = next(p for p in L.plan if p.get('title') == 'Escape')
    early = next((s for s in sents(esc['text']) if s.startswith(('Klaar voor de tijd', 'Klaar vóór de tijd', 'Is een tweetal eerder klaar'))), None)
    h += f'<h3>Geen laptop per tweetal</h3><ul><li>Op papier: Kamers op papier (leerlingen) (blad 11, {P} A4 per tweetal). De startcheck staat op de eerste pagina, de eindcheck op de laatste. Antwoorden (docent) (blad 05) is voor u. Op papier is er geen tip bij een fout antwoord en wordt niets verstuurd.</li><li>Klassikaal: tik op Start de les en open in een nieuw tabblad de link onder de QR-code. Daar ziet u het leerlingscherm met uw klascode en uw keuze. Tweetallen schrijven per vraag hun antwoord op, u tikt het antwoord van de klas aan. Ik heb deze vorm zelf doorlopen.</li><li>Te weinig laptops? Twee tweetallen samen op één scherm.</li></ul>'
    h += '<h3>Een tweetal is vroeg klaar</h3><ul>'
    if early and not v13:
        h += f'<li>Het lesplan zegt: {e(early)} {e(sents(esc["text"])[sents(esc["text"]).index(early)+1]) if sents(esc["text"]).index(early)+1 < len(sents(esc["text"])) else ""}</li>'
    if v13: h += '<li>Wie vroeg klaar is, krijgt vanzelf spoedzaken, dan de eindcheck, de eindbaas en De wachtrij.</li><li>Laat een snel tweetal geen ander tweetal de antwoorden geven. Wel mag het wijzen naar de regel op het scherm.</li></ul>'
    else: h += '<li>Op het eindscherm staan gespreksvragen (Praat erover met je buur) en het als-dan-plan. Daar kan een tweetal mee verder tot het stopmoment.</li><li>Laat een snel tweetal geen ander tweetal de antwoorden geven. Wel mag het wijzen naar de regel op het scherm.</li></ul>'
    h += '<h2>4. Gespreksvragen<small>op het docentenscherm onder Nabespreken per kamer</small></h2><ul>'
    for i, r in enumerate(L.rooms, 1):
        if r.get('teacherNote'):
            disc = ''.join(e(q) + ' ' for q in r.get('discuss', []))
            dot = '' if r['title'].rstrip().endswith(('?', '!', '.')) else '.'
            h += f'<li><b>Kamer {i}, {e(r["title"])}{dot}</b> {disc}Voor u: {e(r["teacherNote"])}</li>'
    h += '</ul><p>Op het eindscherm van de tweetallen (Praat erover met je buur):</p><ul>' + ''.join(f'<li>{e(q)}</li>' for q in d.get('debrief', [])) + '</ul>'
    h += f'<div class="boxg"><b>Slotvraag.</b> {e(t["closing"])}</div>'
    h += f'<p>Langer dan {L.total} minuten? Gebruik het lesplan en neem meer tijd voor deze vragen. Kies een of twee vragen als de tijd kort is.</p>'
    h += '<h2>5. Let op<small>op het docentenscherm onder de timer</small></h2>'
    if t.get('care'): h += '<ul>' + ''.join(f'<li>{e(c)}</li>' for c in t['care']) + '</ul>'
    h += '<h2>Hulpkaart<small>voor als een leerling hulp zoekt</small></h2>' + help_html(L)
    h += f'<p class="small">Vragen? Mail naar {CONTACT}. De hele privacyverklaring: {SITE}/privacy.html</p>'
    return doc('<style>body{font-size:8.9pt;line-height:1.25}</style>' + L.pupil(h, 'gids'))


def sec_eval(L):
    o = lambda *xs: '<div class="opts">' + ''.join(f'<span>{e(x)}</span>' for x in xs) + '</div>'
    q = lambda n, x: f'<div class="q"><b>{n}</b>{e(x)}</div>'
    h = head('Evaluatie voor de docent', 'Hoe ging de les?', f'{e(L.title)} · zonder naam, ongeveer 3 minuten · {L.url}/', None)
    h += '<p>Vragen 1 tot en met 6 zijn dezelfde als het formulier Hoe ging de les? op het docentenscherm. Zo kan ik papier en scherm naast elkaar leggen. Schrijf geen naam en geen school op. Noem geen namen van leerlingen of collega\'s.</p>'
    h += '<div class="meta"><div>Datum of week:</div><div>Ja of Nee bij delen:</div></div>'
    h += '<div class="q">Niveau</div>' + o('pro', 'vmbo', 'havo', 'vwo', 'mbo', 'anders')
    h += q(1, 'Zou je deze les nog eens geven?') + o('Ja', 'Twijfel', 'Nee')
    h += q(2, 'Hoeveel van de les heb je gebruikt?') + o('De hele les', 'Een korte versie', 'Een deel')
    h += q(3, 'Aantal leerlingen?') + '<div class="line">Aantal:</div>'
    h += q(4, 'Hoeveel minuten duurde de les?') + '<div class="line">Minuten:</div>'
    h += q(5, 'Wat werkte goed?') + '<div class="line"></div><div class="line"></div><div class="line"></div>'
    h += q(6, 'Wat werkte niet?') + '<div class="line"></div><div class="line"></div><div class="line"></div>'
    h += q(7, 'Welke kamer was volgens de klas het lastigst?') + o(*[f'{i}. {r["title"]}' for i, r in enumerate(L.rooms, 1)], 'Weet ik niet')
    h += q(8, 'Is het formulier Hoe ging de les? op het docentenscherm ook verstuurd?') + o('Ja', 'Nee')
    h += '<h2>Exit tickets geteld<small>zet per vakje hoeveel leerlingen het aankruisten · alleen aantallen</small></h2>'
    h += '<p>1. Hoe leuk was de les?</p>' + o('1', '2', '3', '4', '5') + '<p>2. Hoeveel heb je geleerd?</p>' + o('1', '2', '3', '4', '5')
    h += '<p>3. Volgende les over</p>' + o('Studie', 'Stufi', 'Kamers', 'Baan', 'Belasting', 'Zorg', 'Geld', 'Anders')
    h += f'<div class="box"><b>Terugsturen:</b> maak een foto van dit blad en stuur die naar {EVAL}. Een paar woorden is genoeg, ook als de les niet goed ging. Op dit blad staat geen naam en geen school. Uw mail laat wel zien van wie hij komt.</div>'
    return doc(L.pupil(h, 'eval'))


# 7 Dec 2026 (audit stand 7 Dec, privacy 4): blad 07 names what is kept in the words of privacy.html#bewaart, per engine. The topic engine
# sends the v2.10 fields (chosen letter per check question and the extra question, right in the end, room-key tries, hardest part, and the
# teacher's second-lesson need, roles and quote question). The older engine (Je eerste maand and vmbo) sends none of those, no language, and
# its feedback form still asks about paying (pay, decider). "Ik ga dit geven" is left out: no page sends it and privacy.html does not list it.
# Who sees the data ("Alleen ik zie alle gegevens") and the role at Ja stay as they were (decision Olivier).
PRIV_BEWAARD_TOPIC = ('<ul><li>Welke les, welke versie en taal; de klascode (5 tekens); een willekeurige code voor één keer spelen; het tijdstip waarop een regel binnenkomt.</li>'
    '<li>Per vraag: het eerst gekozen antwoord (een letter of getal), goed in één keer, aantal pogingen, hint, seconden, en of het antwoord uiteindelijk goed was. '
    'Per kamer: seconden en hoe vaak het tweetal de kamersleutel probeerde (0 tot 2). Bij het slot: seconden, slot open.</li>'
    '<li>Start- en eindcheck: vorm A of B, welke vragen goed, de score; per vraag welke optie het tweetal koos (een letter) en of het de extra vraag is die niet in de les zit; '
    'als het tweetal wil per vraag hoe zeker het was.</li>'
    '<li>Als het tweetal wil: twee tikken van 1 tot 5, een onderwerp en wat het lastigst was, gekozen uit een vaste lijst.</li>'
    '<li>Docent, alleen als die het verstuurt: het feedbackformulier (opnieuw geven, hoeveel gebruikt, aantal leerlingen, minuten, twee vakken vrije tekst, wat de docent nodig heeft om de les '
    'een tweede keer te geven en welke functies op school de les ook zouden willen, allebei uit een vaste lijst, en of Olivier later per e-mail mag vragen om een zin als citaat te gebruiken; '
    'e-mailadressen en telefoonnummers worden weggehaald) met de klascode erbij, ook na Nee. Bij Ja ook dat de les start en of die op hetzelfde apparaat al eerder gestart is.</li></ul>')
PRIV_BEWAARD_OLD = ('<ul><li>Welke les en welke versie; de klascode (5 tekens); een willekeurige code voor één keer spelen; het tijdstip waarop een regel binnenkomt.</li>'
    '<li>Per vraag: het eerst gekozen antwoord (een letter of getal), goed in één keer, aantal pogingen, hint, seconden. Per kamer en bij het slot: seconden, slot open.</li>'
    '<li>Start- en eindcheck: vorm A of B, welke vragen goed, de score; als het tweetal wil per vraag hoe zeker het was.</li>'
    '<li>Als het tweetal wil: twee tikken van 1 tot 5 en een onderwerp uit een vaste lijst.</li>'
    '<li>Docent, alleen als die het verstuurt: het feedbackformulier (opnieuw geven, hoeveel gebruikt, aantal leerlingen, minuten, twee vakken vrije tekst, of de school voor extra\'s zou willen '
    'betalen en wie dat beslist, en of Olivier later per e-mail mag vragen om een zin als citaat te gebruiken; e-mailadressen en telefoonnummers worden weggehaald) met de klascode erbij, ook na Nee. '
    'Bij Ja ook dat de klastimer start, met de gekozen kamers, en of de les op hetzelfde apparaat al eerder gestart is.</li></ul>')
PRIV = '''<p>Een docent van uw school gaat de les {T} van Escape 18 geven. Hieronder staat wat er wel en niet wordt verzameld. Het volgt de privacyverklaring op {S}/privacy.html. Dit is geen juridisch advies. Punten met <span class="fg">FG CHECK</span> zijn voor uw privacy officer om te controleren.</p>
<h2>Wat het is</h2><p>Een gratis online les van {M} minuten (een escape room) in de browser. Geen account, geen inlog, geen namen. Gemaakt door mij, Olivier Runge, student aan de Erasmus Universiteit Rotterdam, met hulp van AI (Claude). Escape 18 is geen bedrijf of stichting. Verwerkingsverantwoordelijke (AVG art. 4 lid 7) ben ik als persoon. <span class="fg">FG CHECK</span></p>
<h2>De docent kiest Ja of Nee</h2><p>Op het docentenscherm kiest de docent bij "Antwoorden van deze klas zonder namen delen met Escape 18?" Ja of Nee. Er is geen standaardkeuze. Nee: er wordt niets verstuurd uit die klas; de les werkt volledig. De klascode is dan 5 cijfers. Een leerlingscherm met zo'n code stuurt niets. Zonder klascode en op papier wordt ook niets verstuurd.</p>
<h2>Wat bij Ja wordt bewaard</h2>{BEWAARD}
<h2>Wat nooit wordt bewaard</h2><p>Namen of e-mailadressen van leerlingen, tekst die leerlingen typen, IP-adres, soort apparaat of browser.</p>
<h2>Waar, wie, hoe lang</h2><ul><li>In een Google Sheet in mijn gratis, persoonlijke Google-account (Olivier Runge), niet in een betaald zakelijk account (Google Workspace). Voor zo'n gratis account sluit Google geen verwerkersovereenkomst; Google houdt zich daarbij aan zijn eigen privacyverklaring. Alleen ik zie alle gegevens. Ik krijg elke week een mail met aantallen, de lastigste vragen en de feedback van docenten. Google is de host en krijgt bij het versturen technisch het IP-adres van de verbinding, en wat een browser bij elk verzoek meestuurt; ik bewaar en zie dat niet. Waar Google de gegevens opslaat, heb ik niet vastgesteld. De website staat op GitHub Pages; GitHub ziet het IP-adres van wie een pagina opent. <span class="fg">FG CHECK</span></li><li>Verwijderd uiterlijk op 31 augustus 2027. Ik verwijder met de hand; het gaat niet automatisch. <span class="fg">FG CHECK</span></li><li>De samenvatting van een klas kan iedereen opvragen die de klascode kent. Er staat geen naam in en niets over één leerling.</li><li>Op het apparaat van een tweetal blijft de voortgang tot een uur bruikbaar, zodat het verder kan na een storing. Dat wordt niet verstuurd. Bij Ja staat wat nog niet verstuurd is in de browser, tot het verstuurd is. Het apparaat van de docent onthoudt bij Ja welke les is gestart en wanneer; wissen kan met de knop Vergeet dit apparaat. Het docentenscherm onthoudt ook 3 uur lang de klascode, de keuze Ja of Nee en de klastimer; Nieuwe klascode wist dat.</li><li>Op papier: exit tickets en de evaluatie hebben geen naam. Stuurt de docent een foto van de evaluatie per mail, dan zie ik wel van wie de mail komt.</li></ul>
<div class="box"><b>Voor uw privacy officer</b> <span class="fg">FG CHECK</span><ol><li>De privacyverklaring zegt: Escape 18 (Olivier Runge) is zelf verwerkingsverantwoordelijke voor de antwoorden die een klas deelt (AVG art. 4 lid 7): Escape 18 bepaalt welke gegevens, waarvoor (de lessen verbeteren) en hoe lang (tot uiterlijk 31 augustus 2027). De school geeft geen opdracht en levert geen gegevens. Bewaard worden alleen antwoorden met een willekeurige klascode, een willekeurige code per tweetal en het tijdstip. Dat zijn gepseudonimiseerde gegevens; Escape 18 behandelt ze als persoonsgegevens. Escape 18 is dus geen verwerker van de school en sluit geen verwerkersovereenkomst; het Privacyconvenant geldt hier niet (convenant 4.0, art. 2 lid 3). Bij Nee wordt er niets verstuurd. Klopt dat voor uw school?</li><li>Grondslag: gerechtvaardigd belang (de lessen beter maken), zo staat het in de privacyverklaring. Verwerkingsverantwoordelijke is Olivier Runge. Er wordt geen toestemming per leerling gevraagd; de docent kiest voor de hele klas.</li><li>Is een informatiebrief aan leerlingen en ouders nodig of genoeg? In dit pakket zit een voorbeeld (blad 08). Wil een leerling niet delen, dan is Nee voor de hele klas de enige manier.</li><li>Gebruik van Google als host (mogelijk opslag buiten de EU), en de bewaartermijn hierboven.</li><li>Inzage en wissen: er staat geen naam bij de gegevens, dus ik kan niet opzoeken wat van één leerling is. De regels van één klas kan ik wel opzoeken en wissen met de klascode. Bewaar de klascode als u dat wilt kunnen vragen. Klachten kunnen naar de Autoriteit Persoonsgegevens.</li><li>Contact voor privacyvragen: {P}.</li></ol></div>
<p><b>Twijfelt u?</b> Laat de docent Nee kiezen. Dan wordt er niets verstuurd en werkt de les hetzelfde.</p><p>Olivier Runge, Escape 18</p>'''

# 7 Dec 2026 (audit stand 7 Dec, privacy 3 and 4): the letter (blad 08) says "zonder namen en zonder antwoorden per tweetal" and, for the topic
# engine, names the pupil fields of privacy.html#bewaart in its words: per check question the chosen letter and whether it is the extra
# question, whether the answer was right in the end, the room-key tries (0 to 2) and the hardest part. The older engine (Je eerste maand and
# its vmbo version, built from a stand-in Lesson) does not send those fields, so its letter keeps the old list. "Alleen ik kan alle gegevens
# zien" is unchanged (decision Olivier, privacy 11).
INFO_JA_OLD = '<p><b>Ja:</b> ik krijg per tweetal, zonder naam: welk antwoord jullie eerst kozen (een letter of een getal), of het in één keer goed was, hoe vaak jullie het probeerden, of jullie een hint namen, hoeveel seconden een vraag en een kamer duurden, of het slot openging, en welke vragen van de start- en eindcheck goed waren. Als jullie willen ook: twee tikken van 1 tot 5 (hoe leuk, hoeveel geleerd), een onderwerp voor een volgende les en hoe zeker jullie waren. Daarbij staan de naam van de les, de klascode en een willekeurige code voor die ene keer spelen.</p>'
INFO_JA_TOPIC = '<p><b>Ja:</b> ik krijg per tweetal, zonder naam: welk antwoord jullie eerst kozen (een letter of een getal), of het in één keer goed was, hoe vaak jullie het probeerden, of jullie een hint namen, of het antwoord uiteindelijk goed was, hoeveel seconden een vraag en een kamer duurden, hoe vaak jullie de kamersleutel probeerden (0 tot 2), of het slot openging, en welke vragen van de start- en eindcheck goed waren. Per checkvraag ook welke optie jullie kozen (een letter) en of het de extra vraag is die niet in de les zit. Als jullie willen ook: twee tikken van 1 tot 5 (hoe leuk, hoeveel geleerd), een onderwerp voor een volgende les en wat het lastigst was (allebei gekozen uit een vaste lijst), en hoe zeker jullie waren. Daarbij staan de naam van de les, de klascode en een willekeurige code voor die ene keer spelen.</p>'
INFO = '''<div class="meta"><div>School:</div><div>Klas:</div><div>Datum van de les:</div></div>
<p>Binnenkort krijg je in de klas de les {T}. {LEAD} Het is een escape room van {M} minuten. Je werkt met een klasgenoot op één scherm. De mensen en documenten zijn verzonnen. De regels zijn echt.</p>
<p>Ik ben Olivier Runge, student aan de Erasmus Universiteit Rotterdam. Ik heb de les gemaakt, met hulp van AI (Claude). De les is gratis. De eerste scholen geven de lessen in december en januari. Er is nog geen onderzoek naar het effect.</p>
<h2>Geen account, geen naam</h2><p>Je logt nergens in. Je typt geen naam in. Je docent geeft een klascode van 5 tekens. Die staat op het bord.</p>
<h2>Je docent kiest: Ja of Nee</h2><p><b>Nee:</b> er wordt niets verstuurd uit de klas. De les werkt precies hetzelfde.</p>{JA}
<h2>Wat ik nooit krijg</h2><ul><li>Namen of e-mailadressen.</li><li>Tekst die je zelf typt, zoals je plan aan het eind. Dat blijft op het scherm.</li><li>Je IP-adres, je soort apparaat of je browser.</li></ul>
<h2>Waar en hoe lang</h2><p>De gegevens staan in een Google Sheet in mijn gratis, persoonlijke Google-account. Alleen ik kan alle gegevens zien. Google is de host en krijgt bij het versturen technisch het IP-adres van de verbinding. Ik bewaar dat adres niet en zie het ook niet. De website staat op GitHub Pages; GitHub ziet het IP-adres van wie een pagina opent. Ik verwijder alles uiterlijk op 31 augustus 2027.</p>
<p>Je docent ziet na de les alleen een samenvatting van de hele klas, zonder namen en zonder antwoorden per tweetal. Wie de klascode kent, kan die samenvatting ook opvragen. Er staat geen naam in. Het apparaat onthoudt tijdens de les waar jullie waren, zodat je verder kunt na een storing. Dat wordt niet verstuurd.</p>
<p>Wil je zien wat er van je klas bewaard is, iets laten verbeteren of wissen, of bezwaar maken? Mail mij met de klascode en de datum van de les (vraag die aan je docent). Een klacht kan ook bij de Autoriteit Persoonsgegevens.</p>
<p>Vul je op papier een exit ticket in? Daar staat geen naam op. Het blijft bij je docent. Je docent telt de kruisjes en kan alleen de aantallen aan mij doorgeven.</p>
<div class="box"><b>Liever niet delen?</b> Zeg het tegen de docent vóór de les. Dan kan de docent Nee kiezen voor de klas. Je doet gewoon mee.</div>
<p>Ouders of verzorgers: deze brief is ook voor u. Vragen? Stel ze aan de docent, of mail naar {P}. De hele privacyverklaring staat op {S}/privacy.html.</p><p>Olivier Runge, Escape 18</p>'''


def sec_priv(L):
    h = head('Voor de school', 'Privacy in het kort', f'Voor de schoolleiding en de privacy officer (FG) · les {e(L.title)}', None)
    bw = PRIV_BEWAARD_TOPIC if isinstance(L, Lesson) else PRIV_BEWAARD_OLD  # only the topic engine sends the v2.10 fields
    return doc('<style>body{font-size:8.7pt;line-height:1.25}</style>' + h + PRIV.format(T=e(L.title), S=SITE, M=L.total, C=CONTACT, P=PCONTACT, BEWAARD=bw))


def sec_info(L):
    h = head('Informatie', 'Informatie over de les', f'{e(L.title)} · voor leerlingen en hun ouders of verzorgers', None)
    ja = INFO_JA_TOPIC if isinstance(L, Lesson) else INFO_JA_OLD  # only the topic engine sends the v2.10 fields
    return doc(L.pupil(h, 'info') + INFO.format(T=e(L.title), LEAD=e(L.d['lead']), S=SITE, M=L.total, C=CONTACT, P=PCONTACT, JA=ja))


def sec_exit(L):
    topics = ['Een studie of opleiding kiezen', 'Studiefinanciering en DUO', 'Op kamers: huren en huurtoeslag', 'Je eerste baan en je loonstrook', 'Belasting en toeslagen', 'Een zorgverzekering kiezen', 'Rondkomen met je geld', 'Iets anders']
    sc = '<div class="scale">' + ''.join(f'<span>{i}</span>' for i in range(1, 6)) + '</div>'
    one = (f'<div class="ticket"><div class="th"><div class="badge">18</div><h1>Exit ticket</h1></div><p class="small" style="margin:3px 0 6px">{e(L.title)}. Kruis aan. Schrijf geen naam op.</p>'
           f'<div class="q"><b>1</b>Hoe leuk was de les?</div>{sc}<div class="ends"><span>niet leuk</span><span>heel leuk</span></div>'
           f'<div class="q"><b>2</b>Hoeveel heb je geleerd?</div>{sc}<div class="ends"><span>niets</span><span>heel veel</span></div>'
           f'<div class="q"><b>3</b>Over welk onderwerp wil je hierna een les?</div><div class="small" style="margin-left:16px">Kies er één.</div><div class="ch">' + ''.join(f'<div>{e(x)}</div>' for x in topics) + '</div>'
           '<p class="small" style="margin-top:6px">Lever dit in bij je docent. Er staat geen naam op. Je docent telt alleen de kruisjes.</p></div>')
    return doc('<div class="tickets">' + one * 4 + '</div>')


def sec_divider(part):
    if part == 'A':
        b = '<h1>Deel A: voor u</h1><p>Lesplan, checklist, gids, antwoorden en evaluatie.</p><p>Hier staan de antwoorden en de code van het slot. Niet uitdelen aan de klas.</p><p>Blad 07 (privacy) mag naar de schoolleiding.</p>'
    else:
        b = '<h1>Deel B: om uit te delen</h1><p>Informatiebrief, exit tickets en Kamers op papier.</p><p>Hier staan geen antwoorden.</p>'
    return doc(f'<div class="div"><div class="kick">Escape 18 · Pilotpakket</div>{b}</div>')


def sec_cover(L, toc, partB, N, date):
    rng = lambda a, b: str(a) if a == b else f'{a} tot {b}'
    h = head('Pilotpakket', L.title, f'Escape 18 · {e(L.level)} · tweetallen · {L.total} minuten', L.stop)
    h += f'<p style="font-size:10pt">Alles voor de eerste les in één pakket. Link voor de klas: <b>{L.url}/</b>.<br>Docentenscherm: <b>{L.url}/#docent</b>.</p>'
    h += '<div class="box"><b>Weinig tijd? Dit is genoeg voor morgen.</b> 1. Lees blad 02, de checklist (1 A4). 2. Print blad 04, het antwoordblad. 3. Test de link op een computer van school. De rest van dit pakket is om iets op te zoeken.</div>'
    h += '<h2>Inhoud<small>de bladzijden staan rechtsboven op elke pagina</small></h2><table class="toc">'
    for row in toc:
        if row[0] == 'part': h += f'<tr class="part"><td colspan="3">{e(row[1])}</td></tr>'
        else: h += f'<tr><td class="n">{row[0]}</td><td>{e(row[1])}</td><td class="p">{rng(row[2], row[3])}</td></tr>'
    h += '</table>'
    h += f'<div class="box"><b>Let op bij het printen.</b> Deel A is voor u: daar staan de antwoorden en de code van het slot in. Print voor de klas alleen de pagina\'s van deel B (bladzijde {partB} tot {N}). Blad 07 mag u doorsturen naar de schoolleiding.</div>'
    h += f'<p class="small">Escape 18 is gratis. De eerste scholen geven de lessen in december en januari. Er is nog geen onderzoek naar het effect. Lesmateriaal CC BY-NC-SA 4.0. Gemaakt door Olivier Runge, student Erasmus Universiteit Rotterdam, met hulp van AI (Claude). Pakket gemaakt op {date} uit de lesgegevens van de live site.</p>'
    return doc(h)


def stamp(writer, title):
    N = len(writer.pages)
    for i, page in enumerate(writer.pages, 1):
        w = float(page.mediabox.width); hgt = float(page.mediabox.height)
        buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(w, hgt))
        c.setFont(FONT, 6); c.setFillGray(0.35)
        c.drawRightString(w - 34, hgt - 14, f'Pilotpakket {title} · bladzijde {i} van {N}')
        c.save(); buf.seek(0)
        page.merge_page(PdfReader(buf).pages[0])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('slug'); ap.add_argument('--out'); ap.add_argument('--base', default='http://127.0.0.1:8765')
    ap.add_argument('--date'); a = ap.parse_args()
    slug = a.slug
    OPT.update(PACK_OPTS.get(slug, {}))
    out = a.out or f'{REPO}/pilotpakket/{slug}.pdf'
    today = datetime.date.today(); date = a.date or f'{today.day} {MONTHS[today.month-1]} {today.year}'
    td = tempfile.mkdtemp(prefix=f'pp-{slug}-')
    srv = None
    try:
        import urllib.request; urllib.request.urlopen(a.base + '/lessons.json', timeout=2)
    except Exception:  # no server yet: serve the repo ourselves
        import subprocess, time
        port = a.base.rsplit(':', 1)[-1].strip('/')
        srv = subprocess.Popen([sys.executable, '-m', 'http.server', port, '--bind', '127.0.0.1', '--directory', REPO], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1.2)
    with sync_playwright() as p:
        br = p.chromium.launch(); pg = br.new_page(viewport={'width': 1280, 'height': 900})
        # 1. live lesson data + engine prints
        pg.goto(f'{a.base}/{slug}/#docent'); pg.wait_for_timeout(1500)
        d = pg.evaluate('window.E18_LESSON')
        if not d or not pg.query_selector('[data-act="print-paper"]'):
            sys.exit(f'{slug}: no new-engine teacher view (print-paper button missing)')
        pg.evaluate('window.print=()=>{}')
        eng = {}
        acts = ['print', 'print-paper-key', 'print-paper']
        if pg.query_selector('[data-act="print-slips"]') and (d.get('slip') or {}).get('title'):
            acts.append('print-slips')  # 1 Dec 2026: plan strips back in the pack (blad 10), as in the 19 Nov packs
        for act in acts:
            pg.evaluate('document.body.className=document.body.className.replace(/\\bprint-\\S+/g,"").trim()')
            pg.click(f'[data-act="{act}"]'); pg.wait_for_timeout(400)
            pg.emulate_media(media='print')
            fn = f'{td}/eng-{act}.pdf'; pg.pdf(path=fn, prefer_css_page_size=True, print_background=True)
            pg.emulate_media(media='screen'); eng[act] = fn
        edition = None
        if os.path.exists(f'{REPO}/g/rotterdam/{slug}/index.html'):
            pg.goto(f'{a.base}/g/rotterdam/{slug}/'); pg.wait_for_timeout(800)
            edition = pg.evaluate('window.E18_EDITION'); edition['own'] = True
        else:
            pg.goto(f'{a.base}/g/rotterdam/eerste-bijbaan-mbo/'); pg.wait_for_timeout(800)
            edition = pg.evaluate('window.E18_EDITION')
        paper_pages = len(PdfReader(eng['print-paper']).pages)
        L = Lesson(d, edition, paper_pages)
        pg.close(); pg = br.new_page()  # fresh page: the lesson page's CSP would block the inline styles

        def v12words(htm):
            # Route 18 v1.2 (pilotafwijking 4): the rooms are cases ("zaken") and the lock is the cabinet; the code follows the planner on the cabinet.
            # The product name "Kamers op papier" and the lesson "Op kamers" stay.
            if not d.get('prologue'): return htm
            # Factcheck 18 Dec 2026 (E1 to E7): v1.2 has no room key and no lock but a cabinet; per case only the seconds go out (event room: room, sec),
            # at the cabinet whether it opened and after how many seconds (event lock). The answer of a sort or spot puzzle is a list of short codes.
            for a_, b_ in [('Hebben jullie alle cijfers? Typ ze in. Anders: tik op Naar de eindcheck. Maak daarna de eindcheck en je plan.', 'Tik dan op Naar de eindcheck. Maak de eindcheck en daarna je plan.'),  # the stop screen of v1.2 has no code field (pilotafwijking 17)
                           ('Gaat het slot niet open? Kijk of de cijfers in de volgorde van de kamers staan. Is het een archiefkast (Route 18 en Verzekerd)? Volg dan de jaarplanner op de kast, niet de volgorde van de zaken.', 'Gaat de kast niet open? Leg de briefjes in de volgorde van de jaarplanner op de kast, niet in de volgorde van de zaken.'),
                           ('Het slot zegt dat het nog niet opengaat. Kijk of de cijfers in de volgorde van de kamers staan.', 'De kast gaat niet open. Kijk of de briefjes in de volgorde van de jaarplanner op de kast liggen, niet in de volgorde van de zaken.'),
                           ('Na drie foute codes laat het slot per kamer het cijfer zien.', 'Na drie foute codes laat de kast de code zien.'),
                           ('<h3>Het slot gaat niet open</h3>', '<h3>De archiefkast gaat niet open</h3>'),
                           ('Per kamer: seconden en hoe vaak het tweetal de kamersleutel probeerde (0 tot 2). Bij het slot: seconden, slot open.', 'Per zaak: seconden. Bij de archiefkast: seconden en of hij openging.'),
                           ('het eerst gekozen antwoord (een letter of getal)', 'het eerst gekozen antwoord (een letter, een getal of een lijstje korte codes; nooit getypte tekst)'),
                           ('welk antwoord jullie eerst kozen (een letter of een getal)', 'welk antwoord jullie eerst kozen (een letter, een getal of een lijstje korte codes, nooit getypte tekst)'),
                           ('hoeveel seconden een vraag en een kamer duurden, hoe vaak jullie de kamersleutel probeerden (0 tot 2), of het slot openging,', 'hoeveel seconden een puzzel en een zaak duurden, of de archiefkast openging,'),
                           ('Kamers, tips, slot, check en eindscherm werken bij Ja en bij Nee.', 'Zaken, tips, archiefkast, check en eindscherm werken bij Ja en bij Nee.'),
                           ('<b>Code van het slot.</b>', '<b>Code van de archiefkast.</b>'), ('anders kan een volgende klas het slot openen zonder te spelen', 'anders kan een volgende klas de kast openen zonder te spelen'),
                           ('Lees de code van het slot niet voor.', 'Lees de code van de kast niet voor.'), ('de antwoorden en de code van het slot', 'de antwoorden en de code van de archiefkast'),
                           ('Kamers op papier, 1 per tweetal.', 'Kamers op papier (de papieren versie, blad 11), 1 per tweetal.'), ('Een set kamers op papier voor dit tweetal.', 'Kamers op papier (blad 11) voor dit tweetal.')]:
                htm = htm.replace(a_, b_)
            if d.get('v13'): htm = htm.replace('Kamers op papier', 'Zaken op papier')  # v1.3: the word kamer is gone, also in the name of the paper version
            keep = {'Kamers op papier': '\x00A', 'op kamers': '\x00B', 'Op kamers': '\x00C', '<span>Kamers</span>': '\x00D'}  # D: "Kamers" (wonen) on the evaluation sheet
            for k_, v_ in keep.items(): htm = htm.replace(k_, v_)
            htm = re.sub(r'\b([Kk])amer(s)?\b', lambda m: ('Z' if m.group(1) == 'K' else 'z') + ('aken' if m.group(2) else 'aak'), htm)
            for k_, v_ in keep.items(): htm = htm.replace(v_, k_)
            return htm

        def render(name, htm, foot=True):
            fn = f'{td}/{name}.pdf'
            htm = v12words(htm)
            pg.set_content(htm); pg.wait_for_timeout(150)
            if OPT.get('breaks'):
                miss = pg.evaluate('''bs => bs.filter(b => { let best = null;
                    for (const el of document.querySelectorAll('h2,h3,li,p,div')) { const t = el.textContent.trim();
                      if (t.startsWith(b) && (!best || t.length < best.textContent.trim().length)) best = el; }
                    if (best) best.style.breakBefore = 'page'; return !best; })''', OPT['breaks'])
                OPT.setdefault('_hit', set()).update(b for b in OPT['breaks'] if b not in miss)
            pg.pdf(path=fn, prefer_css_page_size=True, print_background=True, display_header_footer=foot,
                   header_template='<div></div>', footer_template=FOOT.format(title=e(L.title)) if foot else '<div></div>')
            return fn
        # 2. generated sections (lesplan length is needed in the checklist text: render twice)
        # 5 Dec 2026 (overzichtschat 4 Dec 22:00): the next pack build takes docenten/bij-storing.pdf (PR #60) and, once PR #66 is in
        # (signal: docenten/klasstrook.pdf exists), its class strip, 3-question exit ticket and evaluation sheet instead of the
        # generated 06 and 09. All after section 05, so the answer sheet (04) stays on page 9 (Lesdag link #page=9).
        repo_pdf = lambda n: f'{REPO}/docenten/{n}' if os.path.exists(f'{REPO}/docenten/{n}') else None
        extra = {'bij-storing.pdf': repo_pdf('bij-storing.pdf')}
        if d.get('prologue') and extra['bij-storing.pdf'] and os.path.exists(f'{REPO}/docenten/bij-storing.html'):
            # Route 18 v1.2 (factcheck 18 Dec 2026, E2 and E3): the static sheet speaks of rooms and the lock; this pack gets the same sheet in v1.2 words.
            # On its own page: the sheet's CSP meta would stay on the shared page (set_content writes into the same document) and block the styles
            # of every section rendered after it.
            pg2 = br.new_page(); pg2.set_content(v12words(open(f'{REPO}/docenten/bij-storing.html', encoding='utf-8').read())); pg2.wait_for_timeout(150)
            extra['bij-storing.pdf'] = f'{td}/07b-storing.pdf'; pg2.pdf(path=extra['bij-storing.pdf'], prefer_css_page_size=True, print_background=True); pg2.close()
        has66 = bool(repo_pdf('klasstrook.pdf'))
        paper66 = {n: (repo_pdf(n) if has66 else None) for n in ('klasstrook.pdf', 'exit-ticket.pdf', 'evaluatie-docent.pdf')}
        lp = render('01-lesplan', sec_lesplan(L))
        nlp = len(PdfReader(lp).pages)
        parts = [
            ('divA', render('divA', sec_divider('A'))),
            ('01', lp),
            ('02', render('02-check', sec_checklist(L).replace('{LP}', str(nlp)))),
            ('03', render('03-gids', sec_gids(L))),
            ('04', eng['print']),
            ('05', eng['print-paper-key']),
            ('06', paper66['evaluatie-docent.pdf'] or render('06-eval', sec_eval(L))),
            ('07', render('07-priv', sec_priv(L))),
        ] + ([('07b', extra['bij-storing.pdf'])] if extra['bij-storing.pdf'] else []) + (
            [('07c', paper66['klasstrook.pdf'])] if paper66['klasstrook.pdf'] else []) + [
            ('divB', render('divB', sec_divider('B'))),
            ('08', render('08-info', sec_info(L))),
            ('09', paper66['exit-ticket.pdf'] or render('09-exit', sec_exit(L), foot=False)),
        ] + ([('10', eng['print-slips'])] if 'print-slips' in eng else []) + [
            ('11', eng['print-paper']),
        ]
        names = {'01': f'Lesplan ({L.total} minuten' + (' en 30 minuten)' if L.short else ')'), '02': 'Checklist voor de dag zelf', '03': 'Docentengids',
                 '04': 'Antwoordblad met lesplan en code (uit het docentenscherm)', '05': 'Antwoorden bij Kamers op papier (uit het docentenscherm)',
                 '06': 'Evaluatie voor de docent', '07': 'Privacy in het kort, voor de school (FG)', '08': 'Informatiebrief voor leerlingen en ouders',
                 '09': 'Exit tickets (zonder naam)' if paper66['exit-ticket.pdf'] else 'Exit tickets (4 per A4, zonder naam)',
                 '07b': 'Bij storing: wat u doet als de les niet laadt', '07c': 'Klasstrook: de klasgetallen op papier',
                 '10': f'Papiertjes "{(L.d.get("slip") or {}).get("title", "")}", één per leerling (uit het docentenscherm)', '11': 'Kamers op papier, één per tweetal (uit het docentenscherm)'}
        toc = [('part', 'Deel A: voor u (met antwoorden)')]; pno = 2; partB = None; spans = {}
        for k, fn in parts:
            n = len(PdfReader(fn).pages)
            if k == 'divB': toc.append(('part', 'Deel B: om uit te delen (zonder antwoorden)')); partB = pno + 1
            if k in names: toc.append((k, names[k], pno, pno + n - 1)); spans[k] = (pno, pno + n - 1)
            pno += n
        N = pno - 1
        if spans.get('04', (9,))[0] != 9: print(f'WARNING: answer sheet starts on page {spans["04"][0]}, Lesdag links to page 9', file=sys.stderr)
        cover = render('00-cover', sec_cover(L, toc, partB, N, date))
        br.close()
    if srv: srv.terminate()
    w = PdfWriter()
    for fn in [cover] + [fn for _, fn in parts]:
        for pgx in PdfReader(fn).pages: w.add_page(pgx)
    w.add_metadata({'/Title': f'Pilotpakket {L.title}'})
    if os.environ.get('PP_RAW'):  # 26 Nov: unstamped copy + spans, for splicing single sections into a live pack
        with open(os.environ['PP_RAW'], 'wb') as fh: w.write(fh)
        json.dump({'pages': len(w.pages), 'sections': spans, 'partB': partB, 'title': L.title}, open(os.environ['PP_RAW'] + '.json', 'w'), ensure_ascii=False)
        w = PdfWriter()
        for pgx in PdfReader(os.environ['PP_RAW']).pages: w.add_page(pgx)
        w.add_metadata({'/Title': f'Pilotpakket {L.title}'})
    stamp(w, L.title)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'wb') as fh: w.write(fh)
    lost = [b for b in OPT.get('breaks', []) if b not in OPT.get('_hit', set())]
    if lost: print('WARNING page break anchors not found:', lost)
    print(json.dumps({'slug': slug, 'out': out, 'pages': len(w.pages), 'sections': spans, 'partB': partB}, ensure_ascii=False))


if __name__ == '__main__':
    main()
