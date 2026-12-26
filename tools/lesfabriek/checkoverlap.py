#!/usr/bin/env python3
"""checkoverlap.py <lesdata.json> [--n 5] [--quiet]

Geen les op de toets (Route 18 v1.2, pilotafwijking 4, besluit controlekamer 18 december 2026). Toont per vraag van de start- en eindcheck
(vorm A en B: vraag en elke antwoordoptie apart) dat geen tekst die leerlingen in de les zien een formulering van N of meer woorden (standaard 5)
uit die checkvraag overneemt. Plus een vaste lijst van woordgroepen uit de review van 18 december die (bijna) letterlijk uit een checkvraag komen
of een sleutel of afleider aanleren, en de woorden van de controlevraag (zorgpremie): die mogen nergens in de les staan.

Wat telt als lestekst: alle tekst in de lesdata behalve `check` (de checks zelf), `sources` (bronnamen), `teacher` (alleen voor de docent),
`changes` (versielijst) en commentaar onder een sleutel met een liggend streepje ervoor (`_bron`, `_note`: leerlingen zien die nooit). Dus de kamers, documenten, regels, puzzels, feedback, hints, briefjes, de proloog, de kast, "Dit neem je mee",
Snel klaar?, het plan en het strookje.

Woorden: kleine letters, accenten weg, alles wat geen letter of cijfer is, scheidt woorden ("mbo 4-diploma" is mbo, 4, diploma).
Uitkomst: een tabel per checkvraag; exit 1 als er iets overlapt. make.py check draait dit voor route-18 en verzekerd.

Per les een eigen vaste lijst (BLOCKS, op `slug` van de lesdata): de checkvragen heten in elke les C1 tot XB, maar gaan over iets anders.
Verzekerd v1.2 (concept-afwijking 8, 19 december 2026): de woorden van de twee controlevragen (bsa en OER, stemhulp en partij) en een paar
korte sleutelzinnen uit de checks die net onder de 5 woorden blijven."""
import sys, json, re, unicodedata

# Woordgroepen die de review (18 december 2026, punt 4 en MOET 6) aanwees, of die een sleutel of afleider van een checkvraag letterlijk aanleren.
# Gezocht in genormaliseerde tekst (zie norm). Per groep: de checkvraag waar hij bij hoort.
BLOCK = [
    ('sfeer proeven', 'C4'), ('proef de sfeer', 'C4'), ('sfeer te proeven', 'C4'), ('de sfeer', 'C4'),
    ('speciaal voor', 'B4'), ('voor bezoekers', 'B4'), ('voor bezoekers gemaakt', 'B4'), ('bezoekers zijn gemaakt', 'B4'),
    ('verder in het mbo', 'B1'), ('verder leren', 'B1'), ('alleen nog naar het hbo', 'B1'), ('niet meer in het mbo', 'B1'), ('alleen op het hbo', 'B1'),
    ('informatie over veel opleidingen', 'C4'), ('voorlichtingsavond', 'C4/B4'),
    ('extra toets', 'C1'), ('alleen de helft', 'C3/B3'), ('binnen een jaar geen nieuwe studie', 'C3/B3'), ('geen diploma gehaald', 'C3/B3'),
    ('basisbeurs van dit jaar', 'C3/B3'), ('volgend studiejaar opnieuw', 'C3/B3'),
    ('premie', 'XA/XB'), ('zorgverzekering', 'XA/XB'), ('zorgpremie', 'XA/XB'), ('wordt 18', 'XA/XB'), ('18e verjaardag', 'XA/XB'),
]
# Verzekerd v1.2 (concept-afwijking 8): de controlevragen gaan over het bsa (XA) en een stemhulp (XB); die woorden horen nergens in de les.
# Daarnaast sleutels en afleiders van C2, C4, B2 en B4 die korter zijn dan 5 woorden, en de gevallen van de checks zelf.
BLOCK_VERZEKERD = [
    ('bsa', 'XA'), ('oer', 'XA'), ('studiepunten', 'XA'), ('studieadvies', 'XA'), ('stemhulp', 'XB'), ('partij', 'XB'), ('stemmen op', 'XB'),
    ('het zijn je eigen spullen', 'C2'), ('eigen laptop', 'C2'), ('laptop vallen', 'C2'), ('alleen schade aan mensen', 'C2'),
    ('fietstas', 'C4'), ('kleine leugen', 'C4/B4'), ('recht op geld verliezen', 'C4'), ('je kunt je geld verliezen', 'B4'),
    ('telefoon van een vriendin', 'B2'), ('van tafel', 'B2'), ('zegt dat hij gestolen is', 'B4'), ('dat hij gestolen is', 'B4'),
]
# Je eerste maand als 18-jarige (vmbo) v1.2 (concept-afwijking 9, 20 december 2026): de checks komen uit de oudere motor en hebben een eigen situatie en
# documenten (brief, rooster en loonstrook, sms, lijstje); die tellen hier mee als delen van de vraag. Geen controlevraag. De gevallen van de checks
# (namen, verzekeraars, bedrijven, opleidingen) en korte sleutels en afleiders horen niet in de les.
BLOCK_VMBO = [
    ('sem', 'ca-brief'), ('vuurtoren', 'ca-brief'), ('yara', 'h9-brief'), ('golfslag', 'h9-brief'), ('de verjaardag', 'ca-brief/h9-brief'), ('in de app door', 'ca-brief/h9-brief'),
    ('ketting', 'ca-loon'), ('fietsenwinkel', 'ca-loon'), ('korrel', 'h9-loon'), ('bakkerij', 'h9-loon'), ('gemiste dienst', 'ca-loon/h9-loon'),
    ('bank zeestad', 'ca-sms'), ('betaalpas', 'ca-sms'), ('bolder', 'h9-sms'), ('pakket', 'h9-sms'), ('terug sms', 'ca-sms/h9-sms'), ('niets invullen', 'ca-sms/h9-sms'),
    ('zelf de site van', 'ca-sms/h9-sms'), ('het nummer dat het bericht', 'ca-sms/h9-sms'),
    ('verzorgende ig', 'ca-aanmeld'), ('zeestad college', 'ca-aanmeld'), ('mediavormgever', 'h9-aanmeld'), ('mediacollege', 'h9-aanmeld'), ('1 september', 'ca-aanmeld/h9-aanmeld'),
    # Review 20 december 2026 (B5): drie checkvragen waren dezelfde taak als een puzzel met andere getallen. Deze woordgroepen dragen die taak
    # (een datum kiezen vanaf wanneer je premie betaalt, de gemiste dienst zoeken en het brutoloon kiezen dat er had moeten staan, kiezen tot wanneer
    # je op tijd bent). Ze mogen nergens in de les staan; de puzzels oefenen dezelfde regels nu in een andere taak (tijdlijn, vegen, uren tellen).
    ('vanaf welke datum', 'ca-brief/h9-brief'), ('voor het eerst premie', 'ca-brief/h9-brief'), ('premie betaald', 'ca-brief/h9-brief'), ('krijgt een brief van', 'ca-brief/h9-brief'),
    ('hoeveel brutoloon', 'ca-loon/h9-loon'), ('had moeten', 'ca-loon/h9-loon'), ('welke dienst', 'ca-loon/h9-loon'), ('staat niet op de loonstrook', 'ca-loon/h9-loon'),
    ('uiterlijk wanneer', 'ca-aanmeld/h9-aanmeld'), ('op tijd aan', 'ca-aanmeld/h9-aanmeld'), ('meld je je aan', 'ca-aanmeld/h9-aanmeld'),
]
# Je eerste baan (mbo) v1.2 (concept-afwijking 10): de woorden van de twee controlevragen (WA en scooter, stempas en stemmen), de gevallen van de checks
# (garage, kapsalon, bouwbedrijf, ziekenhuis, hotel, supermarkt, kledingwinkel) en korte sleutels en afleiders.
BLOCK_MBO = [
    ('wa', 'XA'), ('scooter', 'XA'), ('paal', 'XA'), ('stempas', 'XB'), ('stemmen', 'XB'), ('gemeente', 'XB'),
    ('garage', 'A1/B2'), ('kapsalon', 'B1'), ('bouwbedrijf', 'A2'), ('ziekenhuis', 'A3'), ('hotel', 'B3'), ('supermarkt', 'A4'), ('kledingwinkel', 'B4'),
    ('een stagiair mag geen geld', 'A1/B1'), ('na 3 maanden', 'A1'), ('zoals bij stage', 'A2/B2'), ('na je diploma', 'A2/B2'), ('je doet een bbl', 'A2/B2'),
    ('in de zorg gelden', 'A3'), ('nachtwerk mag pas', 'A3/B3'), ('de volgende dag helemaal vrij', 'A3/B3'),
    ('nee zeggen', 'A4/B4'), ('te laat gevraagd', 'B4'), ('de vraag komt te laat', 'A4'), ('dat beslist mijn baas', 'A4/B4'), ('extra loon', 'B4'),
]
BLOCKS = {'route-18': BLOCK, 'verzekerd': BLOCK_VERZEKERD, 'je-eerste-maand-vmbo': BLOCK_VMBO, 'eerste-bijbaan-mbo': BLOCK_MBO}
SKIP = {'check', 'sources', 'teacher', 'changes'}


def norm(s):
    s = unicodedata.normalize('NFKD', str(s)).encode('ascii', 'ignore').decode().lower()
    return ' '.join(re.findall(r'[a-z0-9]+', s))


def words(s):
    return norm(s).split()


def texts(x, path=''):
    """Every string under x, with its path (lists of [id, text] pairs give the text; ids are kept but are short and never 5 words)."""
    if isinstance(x, str):
        yield path, x
    elif isinstance(x, list):
        for i, v in enumerate(x):
            yield from texts(v, f'{path}[{i}]')
    elif isinstance(x, dict):
        for k, v in x.items():
            if (path == '' and k in SKIP) or k.startswith('_'):  # `_bron`, `_note`: commentaar voor de makers, leerlingen zien het nooit
                continue
            yield from texts(v, f'{path}.{k}' if path else k)


def grams(ws, n):
    return {tuple(ws[i:i + n]) for i in range(len(ws) - n + 1)}


def check_parts(L):
    forms = L['check']
    qs = (forms.get('A') or []) + (forms.get('B') or []) + (forms.get('questions') or [])
    for Q in qs:
        parts = [('vraag', Q['prompt'])] + [(f'optie {o[0]}' + (' (sleutel)' if o[0] == Q.get('correct') else ''), o[1]) for o in Q.get('options', [])]
        if Q.get('situ'):  # je-eerste-maand-vmbo: checkvragen met een eigen situatie en documenten (oudere motor)
            parts.append(('situatie', Q['situ']))
        for k, D in (Q.get('docs') or {}).items():
            parts += [(f'document {k}', t) for _, t in texts(D)]
        yield Q['id'], bool(Q.get('control')), parts


def run(L, n=5):
    lesson = [(p, t, words(t)) for p, t in texts(L)]
    lesson_grams = {}
    for p, t, ws in lesson:
        for g in grams(ws, n):
            lesson_grams.setdefault(g, []).append(p)
    rows, bad = [], 0
    for qid, ctl, parts in check_parts(L):
        hits = []
        for label, txt in parts:
            for g in sorted(grams(words(txt), n)):
                if g in lesson_grams:
                    hits.append((label, ' '.join(g), lesson_grams[g][:3]))
        blocks = []
        for phrase, owner in BLOCKS.get(L.get('slug'), BLOCK):
            if qid not in owner.split('/'):
                continue
            pat = re.compile(r'(?<![a-z0-9])' + re.escape(phrase) + r'(?![a-z0-9])')
            where = [p for p, t, ws in lesson if pat.search(' '.join(ws))]
            if where:
                blocks.append((phrase, where[:3]))
        bad += len(hits) + len(blocks)
        rows.append((qid, ctl, len(parts), hits, blocks))
    return rows, bad, len(lesson)


def main(argv):
    if not argv or argv[0] in ('-h', '--help'):
        sys.exit(__doc__)
    path, n, quiet = argv[0], 5, '--quiet' in argv
    if '--n' in argv:
        n = int(argv[argv.index('--n') + 1])
    L = json.load(open(path, encoding='utf-8'))
    rows, bad, nt = run(L, n)
    if not quiet or bad:
        print(f'Geen les op de toets: {path}, {nt} lesteksten, woordgroepen van {n} of meer woorden')
        print(f'{"check":<6} {"delen":>5} {"overlap":>8} {"lijst":>6}  uitkomst')
        for qid, ctl, np, hits, blocks in rows:
            print(f'{qid + (" (c)" if ctl else ""):<6} {np:>5} {len(hits):>8} {len(blocks):>6}  {"OK" if not hits and not blocks else "OVERLAP"}')
            for label, g, where in hits:
                print(f'         {label}: "{g}" in {", ".join(where)}')
            for phrase, where in blocks:
                print(f'         lijst: "{phrase}" in {", ".join(where)}')
        print('checkoverlap: ' + ('OK, geen enkele lestekst neemt een checkformulering over' if not bad else f'{bad} overlap(pen)'))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
