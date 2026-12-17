#!/usr/bin/env python3
"""18 Hulp: controle en build van de inhoud (formaatspec v1.7, 17 december 2026).

  python3 tools/hulp_build.py                                  controleer hulp/voorbeeld-inhoud (repo-modus)
  python3 tools/hulp_build.py --inhoud <map> --controleer      alleen controleren, foutcodes per regel
  python3 tools/hulp_build.py --html hulp                      voorbeeldinhoud controleren en de pagina's in hulp/ bouwen
  python3 tools/hulp_build.py --inhoud <map> --uit data.json   controleren en de inhoud als JSON schrijven
  opties: --productie (waarschuwingen worden fouten, P17 actief), --repo-modus (P18 actief),
          --vandaag JJJJ-MM-DD (vaste datum voor tests)
          --vooruit DAGEN (meld wat binnenkort verloopt; maandelijkse controle)
          --sw-uit (noodknop: offline opslag bij bezoekers uitzetten en wissen; sw.js blijft staan)

Alleen de standaardbibliotheek. Elke melding: '<code> <bestand>:<regel> <tekst>'. Exitcode 1 bij een fout.
Echte inhoud hoort NIET in deze repo; die staat elders en wordt met --inhoud gelezen.
"""
import argparse
import datetime as dt
import json
import re
import sys
import unicodedata
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
VOORBEELD = REPO / 'hulp' / 'voorbeeld-inhoud'

AFZENDERS = {'cak', 'zorgverzekeraar', 'toeslagen', 'belastingdienst', 'duo', 'cjib', 'gemeente', 'incassobureau',
             'deurwaarder', 'energie-telecom', 'svb', 'betaaldienst', 'nep',
             'rdw', 'donorregister', 'defensie',  # spec v1.7
             'werkgever', 'school'}  # spec v1.9
BASIS = ['soort', 'id', 'gecontroleerd', 'geldig_tot', 'extern_gereviewd', 'voorbeeld']
EXTRA = {
    'brief': ['afzender', 'titel', 'h1', 'tegel', 'termijn', 'eerste_stap', 'zoek', 'begrippen', 'les'],
    'route': ['h1'],
    'begrip': ['woord'],
    'checklist': ['titel', 'groep', 'herinnering', 'herhaal'],
}
GETAGD = {'h1', 'tegel', 'termijn', 'eerste_stap'}
OPTIONEEL = {'brief': ['agenda']}
# ids die de pagina's zelf gebruiken; een gemeente-slug mag daar niet op lijken (anker op Gratis hulp)
GERESERVEERD = {'buurt', 'inhoud', 'verouderd', 'gratis-hulp', 'privacy', 'woorden', 'snel', 'overig'}
GERESERVEERD_BEGIN = ('letter-', 'woord-', 'terug-', 'gm-', 'ag-', 'zk', 'zs', 'ck-', 'wis-')  # spec v1.6: agenda "ja" of "nee" (standaard nee)
LIJSTEN = {'zoek', 'begrippen'}
KOPPEN_BRIEF = ['Herken je hem', 'Wat is dit', 'Wat moet je doen', 'Wat als je niets doet', 'Termijn al voorbij',
                'Is hij echt', 'Gratis hulp', 'Claims']
KOPPEN_BRIEF_ALLE = KOPPEN_BRIEF[:-1] + ['Meer uitleg', 'Claims']  # Meer uitleg is optioneel (spec v1.2)
CLAIMKOLOMMEN = ['id', 'claim', 'status', 'bron', 'periode', 'noot', 'goedgekeurd']
STATUS = {'KLOPT', 'NUANCE', 'NIET TE VERIFIËREN'}
GROEPEN = {'nu-al', 'maand-van-verjaardag', 'daarna', 'jaarlijks', 'ouders'}
HERHAAL = {'geen', 'jaarlijks', 'wekelijks-zondag'}
HULP_SOORT = {'schuldhulp', 'geldhulp', 'jongeren', 'sociaal-raadslieden', 'vrijwilligers', 'digitaal', 'instantie',
              'echte-hulp'}  # echte-hulp: hulplijnen die alleen op de vaste pagina route/echte-hulp staan (spec v1.8, P26)
HULP_STATUS = {'geverifieerd', 'deels', 'niet-te-lezen'}
HULP_KOSTEN = {'gratis', 'lokaal-tarief', 'onbekend'}
HULP_KANAAL = {'telefoon', 'whatsapp', 'sms', 'mail', 'chat', 'formulier', 'inloop'}
DIENST_VELDEN = {'naam', 'bereik', 'gemeenten', 'soort', 'wat', 'leeftijd_min', 'leeftijd_max', 'kosten', 'kosten_bron',
                 'contact', 'url', 'status', 'bron', 'gecontroleerd'}
BRON_VELDEN = ['id', 'url', 'titel', 'uitgever', 'gelezen', 'kopie_van', 'geblokkeerd']

ECHTE_HULP = 'echte-hulp'
ECHT_RE = re.compile(r'\b113\b(?! euro)|zelfmoord|zelfdoding|suïcid', re.I)
ID_RE = re.compile(r'^[a-z0-9][a-z0-9-]{1,39}$')
BRON_ID_RE = re.compile(r'^[A-Za-z0-9][A-Za-z0-9-]{0,39}$')
DATUM_RE = re.compile(r'^\d{4}-\d{2}-\d{2}$')
TAG_RE = re.compile(r'\[c:([^\]]*)\]')
HULP_RE = re.compile(r'\{hulp:([^}]*)\}')
PERIODE_RE = re.compile(r'^(tijdloos|\d{4}|(vanaf|tot|stand) \d{4}-\d{2}-\d{2})$')
GOEDGEKEURD_RE = re.compile(r'^.+, \d{4}-\d{2}-\d{2}$')
HERINNERING_RE = re.compile(r'^(geen|maand[+-](\d{1,2}) dag (\d{1,2})|datum (\d{2})-(\d{2}))$')
BEDRAG_RE = re.compile(r'(\beuro\b|\bEUR\b|€|\d\s*%|\bprocent\b)', re.I)
VERBODEN_RE = re.compile(r'\b(altijd\w*|gegarandeerd\w*|garantie\w*|bewezen\w*|nooit)\b', re.I)
UVORM_RE = re.compile(r'(?<!letter )\b(u|uw|uzelf)\b(?!-)', re.I)
ADVIES_FEIT_RE = re.compile(r'(\d|\b(gratis|binnen|dagen|weken|maanden|euro|procent|januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)\b|€|%)', re.I)
TELEFOON_RE = re.compile(r'(\b0\d(?:[ .-]?\d){6,}|\b14 ?0\d{2,3}\b|\+31)')
STREEPJES = '‒–—―−'
OPMAAK_RE = re.compile(r'(\*\*|__|(?<![\w*])\*(?=\w)|(?<!\w)_(?=\w)[^_]*_(?!\w))')
TAG_VORM_RE = re.compile(r'\[\s*[A-Za-z]\s*:')
HTML_RE = re.compile(r'(<\s*/?\s*[a-zA-Z]|\]\()')
NOTITIE_RE = re.compile(r'\b(pagina|gelezen|niet gevonden|bron)\b|\?\)|kosten\?', re.I)


def datum(s):
    try:
        return dt.date.fromisoformat(s) if DATUM_RE.match(s or '') else None
    except ValueError:
        return None


def plus_maanden(d, n):
    m = d.month - 1 + n
    j, m = d.year + m // 12, m % 12 + 1
    dagen = [31, 29 if j % 4 == 0 and (j % 100 or j % 400 == 0) else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
    return dt.date(j, m, min(d.day, dagen))


class Rapport:
    def __init__(self, productie):
        self.productie = productie
        self.fouten, self.waarschuwingen = [], []

    def fout(self, code, plek, tekst):
        self.fouten.append((code, plek, tekst))

    def waarschuw(self, code, plek, tekst, blokkeert=True):
        """Bij --productie wordt een waarschuwing een fout, behalve als blokkeert=False (P25: alleen opmaak)."""
        (self.fouten if self.productie and blokkeert else self.waarschuwingen).append((code, plek, tekst))

    def codes(self):
        return {c for c, _, _ in self.fouten + self.waarschuwingen}

    def regels(self):
        uit = ['%s %s %s' % f for f in self.fouten]
        uit += ['WAARSCHUWING %s %s %s' % w for w in self.waarschuwingen]
        return uit


def onquote(waarde):
    """Een front-matterwaarde: "tekst", ["a", "b"] of "". Geeft (waarde, fout)."""
    w = waarde.strip()
    if w.startswith('[') and w.endswith(']'):
        binnen = w[1:-1].strip()
        if not binnen:
            return [], None
        delen = re.findall(r'"((?:[^"\\]|\\.)*)"\s*(?:,|$)', binnen)
        terug = ', '.join('"%s"' % d for d in delen)
        if terug.replace(' ', '') != binnen.replace(' ', ''):
            return None, 'lijst niet als ["a", "b"]'
        return [d.replace('\\"', '"') for d in delen], None
    if len(w) >= 2 and w[0] == '"' and w[-1] == '"' and '"' not in w[1:-1].replace('\\"', ''):
        return w[1:-1].replace('\\"', '"'), None
    return None, 'waarde niet tussen dubbele aanhalingstekens'


class Bestand:
    def __init__(self, pad, basis):
        self.pad = pad
        self.naam = str(pad.relative_to(basis))
        try:
            ruw = pad.read_text(encoding='utf-8')
        except UnicodeDecodeError:
            ruw, self.leesfout = '', 'geen geldige UTF-8'
        else:
            self.leesfout = None if unicodedata.is_normalized('NFC', ruw) else 'tekst niet in NFC-vorm'
        self.tekst = unicodedata.normalize('NFC', ruw)
        self.regels = self.tekst.split('\n')
        self.fm, self.fm_regel = {}, {}
        self.body_start = 0

    def plek(self, regel):
        return '%s:%d' % (self.naam, regel)


def lees_frontmatter(b, r):
    if not b.regels or b.regels[0].strip() != '---':
        r.fout('P15', b.plek(1), 'front-matter ontbreekt')
        return
    for i in range(1, len(b.regels)):
        regel = b.regels[i]
        if regel.strip() == '---':
            b.body_start = i + 1
            return
        if not regel.strip():
            continue
        m = re.match(r'^([a-z_][a-z0-9_]*):\s?(.*)$', regel)
        if not m:
            r.fout('P21', b.plek(i + 1), 'geen geldige regel "sleutel: waarde"')
            continue
        sleutel, waarde = m.group(1), m.group(2)
        if sleutel in b.fm:
            r.fout('P21', b.plek(i + 1), 'veld dubbel: %s' % sleutel)
        v, fout = onquote(waarde)
        if fout:
            r.fout('P21', b.plek(i + 1), '%s: %s' % (sleutel, fout))
            v = waarde.strip()
        b.fm[sleutel], b.fm_regel[sleutel] = v, i + 1
    r.fout('P15', b.plek(1), 'front-matter niet afgesloten met ---')


def lees_body(b):
    """Geeft lijst van (kop, kopregel, [(regelnr, regeltekst)])."""
    secties, huidig = [], None
    for i in range(b.body_start, len(b.regels)):
        regel = b.regels[i]
        if regel.startswith('## '):
            huidig = (regel[3:].strip(), i + 1, [])
            secties.append(huidig)
        elif regel.startswith('#'):
            secties.append(('#', i + 1, []))
        elif huidig is not None:
            huidig[2].append((i + 1, regel))
        elif regel.strip():
            huidig = ('', i + 1, [(i + 1, regel)])
            secties.append(huidig)
    return secties


def alineas(regels):
    """Splits regels in alinea's: lege regel, lijstpunt of citaat begint een nieuwe. Geeft (regelnr, tekst, citaat)."""
    uit, buf, start, citaat = [], [], 0, False

    def sluit():
        if buf:
            uit.append((start, ' '.join(buf), citaat))
    for nr, regel in regels:
        s = regel.strip()
        nieuw = not s or re.match(r'^(\d+\.|-)\s', s) or s.startswith('>') or citaat
        if nieuw:
            sluit()
            buf, citaat = [], False
            if not s:
                continue
            start, citaat = nr, s.startswith('>')
            s = re.sub(r'^(\d+\.|-|>)\s*', '', s)
            buf = [s]
        else:
            if not buf:
                start, citaat = nr, False
            buf.append(s)
    sluit()
    return uit


def segmenten(tekst):
    """Splits een alinea in (segmenttekst, tagwaarde). Rest zonder tag krijgt tag None."""
    uit, pos = [], 0
    for m in TAG_RE.finditer(tekst):
        uit.append((tekst[pos:m.start()].strip(), m.group(1)))
        pos = m.end()
    rest = tekst[pos:].strip()
    if rest or not uit:
        uit.append((rest, None))
    return uit


def zinnen(tekst):
    tekst = HULP_RE.sub('X', tekst)
    delen = re.split(r'(?<=[.?!])\s+', tekst.strip())
    return [d for d in delen if d.strip()]


class Build:
    def __init__(self, inhoud, productie=False, repo_modus=False, vandaag=None):
        self.basis = Path(inhoud)
        self.r = Rapport(productie)
        self.productie, self.repo_modus = productie, repo_modus
        self.vandaag = vandaag or dt.date.today()
        self.bronnen, self.claims, self.claim_herkomst = {}, {}, {}
        self.gebruikt = set()
        self.bestanden, self.segment_tags = [], []
        self.diensten, self.gemeenten = {}, {}
        self.taal_woorden = []

    # ---------- bronnen ----------
    def lees_bronnen(self):
        pad = self.basis / 'bronnen.yaml'
        if not pad.exists():
            self.r.fout('P16', 'bronnen.yaml:1', 'bestand ontbreekt')
            return
        huidig, plek = None, None
        for i, regel in enumerate(pad.read_text(encoding='utf-8').split('\n'), 1):
            if regel.lstrip().startswith('#'):
                continue
            s = re.sub(r'\s+#[^"]*$', '', regel)
            if not s.strip():
                continue
            m = re.match(r'^(- |  )([a-z_]+):\s?(.*)$', s)
            if not m:
                self.r.fout('P21', 'bronnen.yaml:%d' % i, 'geen geldige regel')
                continue
            if m.group(1) == '- ':
                huidig = {}
                plek = 'bronnen.yaml:%d' % i
                self._bron_bewaar(huidig, plek)
            v, fout = onquote(m.group(3))
            if fout or huidig is None:
                self.r.fout('P21', 'bronnen.yaml:%d' % i, fout or 'veld buiten een bron')
                continue
            if m.group(2) not in BRON_VELDEN:
                self.r.fout('P21', 'bronnen.yaml:%d' % i, 'onbekend veld %s' % m.group(2))
            huidig[m.group(2)] = v

    def _bron_bewaar(self, bron, plek):
        self._open_bronnen = getattr(self, '_open_bronnen', [])
        self._open_bronnen.append((bron, plek))

    def controleer_bronnen(self):
        for bron, plek in getattr(self, '_open_bronnen', []):
            bid = bron.get('id', '')
            if not BRON_ID_RE.match(bid):
                self.r.fout('P21', plek, 'ongeldige bron-id %r' % bid)
                continue
            if bid in self.bronnen:
                self.r.fout('P21', plek, 'bron-id dubbel: %s' % bid)
            self.bronnen[bid] = (bron, plek)
            if not bron.get('url', '').startswith('https://') or not datum(bron.get('gelezen', '')):
                self.r.fout('P16', plek, 'bron %s zonder https-url of geldige leesdatum' % bid)
            if bron.get('geblokkeerd', 'nee') not in ('ja', 'nee'):
                self.r.fout('P21', plek, 'geblokkeerd moet "ja" of "nee" zijn')
            if bron.get('kopie_van') and not datum(bron['kopie_van']):
                self.r.fout('P21', plek, 'kopie_van geen datum')
            g = datum(bron.get('gelezen', ''))
            if g and (self.vandaag - g).days > 183:
                self.r.waarschuw('P20', plek, 'bron %s gelezen op %s, ouder dan 6 maanden' % (bid, g))
            if self.repo_modus and not bron.get('url', '').startswith('https://example.org/'):
                self.r.fout('P18', plek, 'in de repo alleen bronnen op example.org')

    # ---------- hulp.json ----------
    def lees_hulp(self):
        pad = self.basis / 'hulp.json'
        if not pad.exists():
            self.r.fout('P15', 'hulp.json:1', 'bestand ontbreekt')
            return
        dubbel = []

        def paren(lijst):
            sleutels = [k for k, _ in lijst]
            dubbel.extend(k for k in set(sleutels) if sleutels.count(k) > 1)
            return dict(lijst)
        try:
            ruw = pad.read_text(encoding='utf-8')
            data = json.loads(ruw, object_pairs_hook=paren)
        except (UnicodeDecodeError, json.JSONDecodeError) as e:
            self.r.fout('P21', 'hulp.json:%d' % getattr(e, 'lineno', 1), 'geen geldige UTF-8 JSON')
            return
        if not unicodedata.is_normalized('NFC', ruw):
            self.r.fout('P21', 'hulp.json:1', 'tekst niet in NFC-vorm')
        for k in dubbel:
            self.r.fout('P19', 'hulp.json:1', 'sleutel dubbel: %s' % k)
        if not isinstance(data, dict) or data.get('versie') != 2:
            self.r.fout('P19', 'hulp.json:1', 'versie moet 2 zijn')
            return
        if not isinstance(data.get('diensten'), dict) or not isinstance(data.get('gemeenten'), dict):
            self.r.fout('P19', 'hulp.json:1', 'diensten en gemeenten moeten objecten zijn')
            return
        self.gemeenten = data['gemeenten']
        for code, g in self.gemeenten.items():
            if not re.match(r'^GM\d{4}$', code) or not isinstance(g, dict) or not g.get('naam') or not ID_RE.match(str(g.get('slug', ''))):
                self.r.fout('P19', 'hulp.json:gemeente %s' % code, 'gemeente zonder geldige CBS-code, naam of slug')
            elif g['slug'] in GERESERVEERD or g['slug'] in data.get('diensten', {}) or g['slug'].startswith(GERESERVEERD_BEGIN):
                self.r.fout('P19', 'hulp.json:gemeente %s' % code, 'slug %s botst met een vaste id op de pagina' % g['slug'])
            elif self.repo_modus and not str(g.get('site', '')).startswith('https://example.org/'):
                self.r.fout('P18', 'hulp.json:gemeente %s' % code, 'in de repo alleen sites op example.org')
        for did, d in data['diensten'].items():
            plek = 'hulp.json:dienst %s' % did
            if not isinstance(d, dict):
                self.r.fout('P19', plek, 'dienst moet een object zijn')
                continue
            self.diensten[did] = d
            for veld, soort in (('naam', str), ('wat', str), ('url', str), ('contact', list), ('gemeenten', list)):
                if not isinstance(d.get(veld), soort) or not d.get(veld) and veld in ('naam', 'wat', 'url'):
                    self.r.fout('P19', plek, '%s ontbreekt of heeft de verkeerde vorm' % veld)
            if not str(d.get('url', '')).startswith('https://'):
                self.r.fout('P19', plek, 'url moet met https:// beginnen')
            if self.repo_modus:
                urls = [str(d.get('url', ''))] + [str(c.get('waarde', '')) for c in d.get('contact', []) if isinstance(c, dict) and c.get('kanaal') in ('chat', 'formulier')]
                if any(not u.startswith('https://example.org/') for u in urls) or any(
                        isinstance(c, dict) and c.get('kanaal') in ('telefoon', 'whatsapp', 'sms', 'mail', 'inloop') for c in d.get('contact', []) if isinstance(d.get('contact'), list)):
                    self.r.fout('P18', plek, 'in de repo alleen example.org en geen nummers, mailadressen of adressen')
            if not ID_RE.match(did):
                self.r.fout('P19', plek, 'ongeldige id')
            onbekend = set(d) - DIENST_VELDEN
            if onbekend:
                self.r.fout('P19', plek, 'onbekend veld %s' % ', '.join(sorted(onbekend)))
            if d.get('bereik') not in ('landelijk', 'lokaal'):
                self.r.fout('P19', plek, 'bereik moet landelijk of lokaal zijn')
            gem = d.get('gemeenten') if isinstance(d.get('gemeenten'), list) else []
            if d.get('bereik') == 'landelijk' and gem or d.get('bereik') == 'lokaal' and not gem:
                self.r.fout('P19', plek, 'gemeenten past niet bij bereik')
            for code in gem:
                if code not in self.gemeenten:
                    self.r.fout('P19', plek, 'onbekende gemeente %s' % code)
            for veld, toegestaan in (('soort', HULP_SOORT), ('status', HULP_STATUS), ('kosten', HULP_KOSTEN)):
                if d.get(veld) not in toegestaan:
                    self.r.fout('P19', plek, 'ongeldige %s: %r' % (veld, d.get(veld)))
            if d.get('kosten') == 'gratis' and not d.get('kosten_bron'):
                self.r.fout('P19', plek, "'gratis' zonder kosten_bron")
            for veld in ('bron', 'kosten_bron'):
                for bid in [x.strip() for x in str(d.get(veld) or '').split(',') if x.strip()]:
                    if bid not in self.bronnen:
                        self.r.fout('P16', plek, 'onbekende bron %s' % bid)
            if not d.get('bron'):
                self.r.fout('P16', plek, 'dienst zonder bron')
            for veld in ('leeftijd_min', 'leeftijd_max'):
                if d.get(veld) is not None and (isinstance(d.get(veld), bool) or not isinstance(d.get(veld), int)):
                    self.r.fout('P19', plek, '%s moet een getal of null zijn' % veld)
            for c in d.get('contact') if isinstance(d.get('contact'), list) else []:
                if not isinstance(c, dict) or set(c) - {'kanaal', 'waarde', 'tijden'}:
                    self.r.fout('P19', plek, 'contact met onbekende velden')
                    continue
                if c.get('kanaal') not in HULP_KANAAL or not isinstance(c.get('waarde'), str) or not c.get('waarde'):
                    self.r.fout('P19', plek, 'contact met onbekend kanaal of zonder waarde')
                elif c['kanaal'] == 'mail' and not re.match(r'^[^@\s]+@[^@\s]+\.[a-z]{2,}$', c['waarde']):
                    self.r.fout('P19', plek, 'mail is geen adres')
                elif c['kanaal'] == 'inloop' and not c.get('tijden'):
                    self.r.fout('P19', plek, 'inloop zonder tijden')
                elif c['kanaal'] in ('chat', 'formulier') and not c['waarde'].startswith('https://'):
                    self.r.fout('P19', plek, '%s moet een https-URL zijn' % c['kanaal'])
                elif c['kanaal'] in ('telefoon', 'whatsapp', 'sms') and not re.match(r'^[\d ]+$', c['waarde']):
                    self.r.fout('P19', plek, 'nummer alleen met cijfers en spaties')
            wat = d.get('wat') if isinstance(d.get('wat'), str) else ''
            if NOTITIE_RE.search(wat):
                self.r.fout('P19', plek, 'notitie over het onderzoek in "wat"')
            if len(zinnen(wat)) > 2:
                self.r.fout('P19', plek, '"wat" langer dan 2 zinnen')
            self.taal(wat if isinstance(wat, str) else '', plek, citaat=False, tel=False)
            if not datum(d.get('gecontroleerd', '')):
                self.r.fout('P19', plek, 'gecontroleerd geen datum')

    # ---------- taal ----------
    def taal(self, tekst, plek, citaat, tel=True):
        if any(t in tekst for t in STREEPJES):
            self.r.fout('P11', plek, 'em- of en-streepje')
        m = VERBODEN_RE.search(tekst)
        if m:
            self.r.fout('P12', plek, 'verboden woord: %s' % m.group(1))
        if not citaat and UVORM_RE.search(tekst):
            self.r.fout('P13', plek, 'u-vorm buiten een citaat')
        m = TELEFOON_RE.search(tekst)
        if m:
            self.r.fout('P14', plek, 'telefoonnummer in de tekst: %s' % m.group(0))
        for z in zinnen(tekst):
            n = len(z.split())
            if n > 20:
                self.r.fout('P10', plek, 'zin van %d woorden' % n)
            if tel:
                self.taal_woorden.append(n)

    # ---------- segmenten ----------
    def segment(self, b, regel, tekst, citaat):
        plek = b.plek(regel)
        if HTML_RE.search(tekst) or OPMAAK_RE.search(TAG_RE.sub('', tekst)):
            self.r.fout('P21', plek, 'HTML, Markdown-link of opmaak in de tekst')
        if len(TAG_VORM_RE.findall(tekst)) != len(TAG_RE.findall(tekst)) or re.search(r'\[c:[^\]]*$', tekst):
            self.r.fout('P21', plek, 'tag niet in de vorm [c:id]')
        if citaat and not re.match(r'^"[^"]+"\s*\[c:advies\]$', tekst):
            self.r.fout('P21', plek, 'citaat moet de vorm > "..." [c:advies] hebben')
        for hid in HULP_RE.findall(tekst):
            if hid not in self.diensten:
                self.r.fout('P21', plek, 'onbekende hulp-id %s' % hid)
            elif self.diensten[hid].get('soort') == ECHTE_HULP and not self._is_echte_hulp(b):
                self.r.fout('P26', plek, 'hulplijn %s mag alleen op de route echte-hulp' % hid)
        if not self._is_echte_hulp(b) and ECHT_RE.search(TAG_RE.sub('', tekst)):
            self.r.fout('P26', plek, 'dit onderwerp staat alleen op de route echte-hulp')
        delen = segmenten(tekst)
        for i, (seg, tag) in enumerate(delen):
            if tag is None:
                self.r.fout('P01', plek, 'tekst zonder tag: %s' % seg[:60])
                self.taal(seg, plek, citaat)
                continue
            if not seg:
                self.r.fout('P01' if i == 0 else 'P21', plek, 'tag zonder tekst ervoor' if i == 0 else 'twee tags direct na elkaar')
            elif not re.search(r'[.?!"]$', seg):
                self.r.fout('P21', plek, 'tag niet direct na het einde van een zin: %s' % seg[-40:])
            ids = [x.strip() for x in tag.split(',') if x.strip()]
            if not ids or any(not x.strip() for x in tag.split(',')):
                self.r.fout('P02', plek, 'lege of onvolledige tag')
                continue
            if 'advies' in ids and len(ids) > 1:
                self.r.fout('P21', plek, 'gemengde tag met advies')
            self.taal(seg, plek, citaat)
            if ids == ['advies']:
                kaal = HULP_RE.sub('', seg)
                m = ADVIES_FEIT_RE.search(kaal)
                if m:
                    self.r.fout('P09', plek, 'feit in advies-segment: %s' % m.group(0))
                continue
            if citaat:
                self.r.fout('P21', plek, 'een citaat draagt alleen [c:advies]')
            for cid in ids:
                self.segment_tags.append((cid, seg, plek))

    @staticmethod
    def _is_echte_hulp(b):
        fm = getattr(b, 'fm', {})
        return fm.get('soort') == 'route' and fm.get('id') == ECHTE_HULP

    def controleer_echte_hulp(self):
        """P26: elke hulplijn staat op de vaste pagina, en die pagina bestaat als er hulplijnen zijn."""
        lijnen = {k for k, d in self.diensten.items() if d.get('soort') == ECHTE_HULP and d.get('status') == 'geverifieerd'}
        pagina = [b for b in self.bestanden if self._is_echte_hulp(b)]
        genoemd = set(HULP_RE.findall(pagina[0].tekst)) if pagina else set()
        for k in sorted(lijnen - genoemd):
            self.r.fout('P26', 'hulp.json:dienst %s' % k, 'hulplijn staat niet op de route echte-hulp')
        for k in sorted(genoemd):
            if k in self.diensten and self.diensten[k].get('soort') == ECHTE_HULP and k not in lijnen:
                self.r.fout('P26', 'hulp.json:dienst %s' % k, 'hulplijn op de route echte-hulp is niet geverifieerd')
        for k in sorted(self.diensten):
            d = self.diensten[k]
            if d.get('soort') != ECHTE_HULP and ECHT_RE.search('%s %s' % (d.get('naam'), d.get('wat'))):
                self.r.fout('P26', 'hulp.json:dienst %s' % k, 'hulplijn zonder soort echte-hulp')
            if d.get('soort') == ECHTE_HULP and d.get('bereik') != 'landelijk':
                self.r.fout('P26', 'hulp.json:dienst %s' % k, 'een hulplijn is landelijk')

    # ---------- claims ----------
    def lees_claims(self, b, regels):
        rijen = [(nr, r) for nr, r in regels if r.strip()]
        eigen = []
        if not rijen:
            self.r.fout('P15', b.plek(1), 'claimtabel ontbreekt')
            return eigen
        kop = [c.strip() for c in re.split(r'(?<!\\)\|', rijen[0][1].strip())[1:-1]]
        if kop != CLAIMKOLOMMEN:
            self.r.fout('P21', b.plek(rijen[0][0]), 'claimtabel heeft niet de kolommen %s' % ' | '.join(CLAIMKOLOMMEN))
            return eigen
        for nr, regel in rijen[2:]:
            cellen = [c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', regel.strip())[1:-1]]
            plek = b.plek(nr)
            if len(cellen) != 7:
                self.r.fout('P21', plek, 'claimrij heeft %d kolommen, moet 7 zijn' % len(cellen))
                continue
            c = dict(zip(CLAIMKOLOMMEN, cellen))
            cid = c['id']
            if not ID_RE.match(cid):
                self.r.fout('P21', plek, 'ongeldige claim-id %r' % cid)
                continue
            if cid in self.claims:
                self.r.fout('P21', plek, 'claim-id dubbel: %s' % cid)
                continue
            self.claims[cid], self.claim_herkomst[cid] = c, plek
            eigen.append(cid)
            if self.repo_modus and not cid.startswith('vb-'):
                self.r.fout('P18', plek, 'in de repo alleen claim-ids met vb-')
            if c['status'] not in STATUS:
                self.r.fout('P21', plek, 'onbekende status %r' % c['status'])
            if c['status'] == 'NUANCE' and not (GOEDGEKEURD_RE.match(c['goedgekeurd']) and datum(c['goedgekeurd'][-10:])):
                self.r.fout('P04', plek, 'NUANCE zonder goedgekeurd')
            bronnen = [x.strip() for x in c['bron'].split(',') if x.strip()]
            if not bronnen:
                self.r.fout('P16', plek, 'claim zonder bron')
            for bid in bronnen:
                if bid not in self.bronnen:
                    self.r.fout('P16', plek, 'onbekende bron %s' % bid)
            if c['status'] == 'KLOPT' and bronnen and all(
                    bid in self.bronnen and self.bronnen[bid][0].get('geblokkeerd') == 'ja' for bid in bronnen):
                self.r.fout('P05', plek, 'KLOPT met alleen geblokkeerde bronnen')
            p = c['periode']
            if not PERIODE_RE.match(p):
                self.r.fout('P06', plek, 'ongeldige periode %r' % p)
                continue
            if p == 'tijdloos' and BEDRAG_RE.search(c['claim']):
                self.r.fout('P07', plek, 'bedrag of percentage met periode tijdloos')
            if re.match(r'^\d{4}$', p) and int(p) < self.vandaag.year:
                self.r.fout('P08', plek, 'periode %s is voorbij' % p)
            m = re.match(r'^(vanaf|tot|stand) (\S+)$', p)
            if m:
                d = datum(m.group(2))
                if not d:
                    self.r.fout('P06', plek, 'ongeldige datum in periode')
                elif m.group(1) == 'tot' and d < self.vandaag:
                    self.r.fout('P08', plek, 'periode tot %s is voorbij' % d)
                elif m.group(1) == 'vanaf' and d > self.vandaag:
                    self.r.fout('P22', plek, 'periode vanaf %s ligt in de toekomst' % d)
        return eigen

    # ---------- bestanden ----------
    def lees_bestand(self, pad, soort_map):
        b = Bestand(pad, self.basis)
        self.bestanden.append(b)
        if b.leesfout:
            self.r.fout('P21', b.plek(1), b.leesfout)
        lees_frontmatter(b, self.r)
        fm = b.fm
        soort = fm.get('soort')
        if soort != soort_map:
            self.r.fout('P21', b.plek(b.fm_regel.get('soort', 1)), 'soort moet %r zijn' % soort_map)
            soort = soort_map
        verplicht = BASIS + EXTRA[soort]
        for veld in verplicht:
            if veld not in fm:
                self.r.fout('P15', b.plek(1), 'veld ontbreekt: %s' % veld)
        for veld in fm:
            if veld not in verplicht and veld not in OPTIONEEL.get(soort, []):
                self.r.fout('P21', b.plek(b.fm_regel[veld]), 'onbekend veld: %s' % veld)
        if 'agenda' in fm:
            if fm['agenda'] not in ('ja', 'nee'):
                self.r.fout('P21', b.plek(b.fm_regel['agenda']), 'agenda moet "ja" of "nee" zijn')
            elif fm['agenda'] == 'ja' and fm.get('afzender') == 'nep':
                self.r.fout('P21', b.plek(b.fm_regel['agenda']), 'geen agenda bij nepberichten')
        for veld in fm:
            if (veld in LIJSTEN) != isinstance(fm[veld], list):
                self.r.fout('P21', b.plek(b.fm_regel[veld]), '%s heeft de verkeerde vorm' % veld)
        if fm.get('id') != pad.stem or not ID_RE.match(pad.stem):
            self.r.fout('P21', b.plek(b.fm_regel.get('id', 1)), 'id moet gelijk zijn aan de bestandsnaam')
        gec, tot = datum(fm.get('gecontroleerd', '')), datum(fm.get('geldig_tot', ''))
        for veld, d in (('gecontroleerd', gec), ('geldig_tot', tot)):
            if veld in fm and not d:
                self.r.fout('P21', b.plek(b.fm_regel[veld]), '%s is geen datum' % veld)
        if tot and tot < self.vandaag:
            self.r.fout('P08', b.plek(b.fm_regel['geldig_tot']), 'geldig_tot %s is voorbij' % tot)
        if gec and tot and tot > plus_maanden(gec, 7):
            self.r.fout('P23', b.plek(b.fm_regel['geldig_tot']), 'geldig_tot later dan 7 maanden na gecontroleerd')
        if fm.get('voorbeeld') not in ('ja', 'nee'):
            self.r.fout('P21', b.plek(b.fm_regel.get('voorbeeld', 1)), 'voorbeeld moet "ja" of "nee" zijn')
        if self.repo_modus and fm.get('voorbeeld') != 'ja':
            self.r.fout('P18', b.plek(b.fm_regel.get('voorbeeld', 1)), 'in de repo alleen voorbeeld: "ja"')
        if self.productie and not fm.get('extern_gereviewd'):
            self.r.fout('P17', b.plek(b.fm_regel.get('extern_gereviewd', 1)), 'productie zonder externe review')
        elif fm.get('extern_gereviewd') and not (GOEDGEKEURD_RE.match(fm['extern_gereviewd']) and datum(fm['extern_gereviewd'][-10:])):
            self.r.fout('P21', b.plek(b.fm_regel['extern_gereviewd']), 'extern_gereviewd als "<organisatie>, JJJJ-MM-DD"')
        self.controleer_extra(b, soort)
        return b

    def controleer_extra(self, b, soort):
        fm, p = b.fm, lambda v: b.plek(b.fm_regel.get(v, 1))
        if soort == 'brief':
            if fm.get('afzender') not in AFZENDERS:
                self.r.fout('P21', p('afzender'), 'onbekende afzender')
            if len(fm.get('titel', '')) > 40:
                self.r.fout('P21', p('titel'), 'titel langer dan 40 tekens')
            for veld in ('titel', 'woord'):
                if isinstance(fm.get(veld), str) and (TAG_RE.search(fm[veld]) or HULP_RE.search(fm[veld])):
                    self.r.fout('P21', p(veld), '%s zonder tag of hulp-verwijzing' % veld)
            if isinstance(fm.get('zoek'), list) and any(not w.strip() or w != w.strip() for w in fm['zoek']):
                self.r.fout('P21', p('zoek'), 'leeg zoekwoord of spaties eromheen')  # hoofdletters mogen sinds spec v1.5
            if isinstance(fm.get('zoek'), list) and not 3 <= len(fm['zoek']) <= 12:
                self.r.fout('P21', p('zoek'), 'zoek moet 3 tot 12 woorden hebben')
            tegel = TAG_RE.sub('', fm.get('tegel', ''))
            if len(tegel.split()) > 20:
                self.r.fout('P21', p('tegel'), 'tegel langer dan 20 woorden')
            if fm.get('les') and not ID_RE.match(fm['les']):
                self.r.fout('P21', p('les'), 'ongeldige les-slug')
        if soort == 'checklist':
            if fm.get('groep') not in GROEPEN:
                self.r.fout('P21', p('groep'), 'onbekende groep')
            if fm.get('herhaal') not in HERHAAL:
                self.r.fout('P21', p('herhaal'), 'onbekende herhaling')
            m = HERINNERING_RE.match(fm.get('herinnering', ''))
            if not m or (m.group(2) and (int(m.group(2)) > 12 or not 1 <= int(m.group(3)) <= 28)) or (
                    m.group(4) and not (1 <= int(m.group(4)) <= 12 and 1 <= int(m.group(5)) <= 28)):
                self.r.fout('P21', p('herinnering'), 'herinnering als "maand+N dag D", "datum MM-DD" of "geen"')

    def verwerk_body(self, b, soort):
        secties = lees_body(b)
        koppen = [s[0] for s in secties]
        if soort == 'brief':
            for k in KOPPEN_BRIEF:
                if k not in koppen:
                    self.r.fout('P15', b.plek(b.body_start + 1), 'kop ontbreekt: ## %s' % k)
            aanwezig = [k for k in koppen if k in KOPPEN_BRIEF_ALLE]
            extra = [k for k in koppen if k not in KOPPEN_BRIEF_ALLE]
            if extra or aanwezig != [k for k in KOPPEN_BRIEF_ALLE if k in aanwezig] or len(set(aanwezig)) != len(aanwezig):
                self.r.fout('P21', b.plek(b.body_start + 1), 'extra of verwisselde kop')
        else:
            if not koppen or koppen[-1] != 'Claims':
                self.r.fout('P15', b.plek(b.body_start + 1), 'kop ontbreekt: ## Claims')
            if soort == 'route' and len([k for k in koppen if k not in ('', 'Claims')]) == 0:
                self.r.fout('P15', b.plek(b.body_start + 1), 'route zonder inhoud')
            if soort in ('begrip', 'checklist') and not any(k == '' for k in koppen):
                self.r.fout('P15', b.plek(b.body_start + 1), 'tekst ontbreekt')
            if soort == 'route' and '' in koppen:
                self.r.fout('P21', b.plek(b.body_start + 1), 'tekst voor de eerste kop')
            if any(k == '#' for k in koppen) or (soort in ('begrip', 'checklist') and [k for k in koppen if k] != ['Claims']):
                self.r.fout('P21', b.plek(b.body_start + 1), 'extra kop')
        eigen = []
        for kop, nr, regels in secties:
            if kop == 'Claims':
                eigen = self.lees_claims(b, regels)
        for kop, nr, regels in secties:
            if kop == 'Claims':
                continue
            als = alineas(regels)
            for nr2, regel in regels:
                if re.match(r'^(\s+(\d+\.|-|\*)\s|\*\s|\d+\)\s)', regel):
                    self.r.fout('P21', b.plek(nr2), 'alleen lijsten met "1." of "-", één niveau')
            if not als and kop != '':
                self.r.fout('P15', b.plek(nr), 'kop zonder tekst: ## %s' % kop)
            if soort == 'begrip' and len(als) == 1 and len(zinnen(TAG_RE.sub('', als[0][1]))) > 2:
                self.r.fout('P21', b.plek(als[0][0]), 'begrip langer dan 2 zinnen')
            for regel, tekst, citaat in als:
                self.segment(b, regel, tekst, citaat)
        for veld in GETAGD:
            if veld in b.fm and isinstance(b.fm[veld], str):
                self.segment(b, b.fm_regel[veld], b.fm[veld], False)
        for veld in ('titel', 'woord'):
            if isinstance(b.fm.get(veld), str):
                self.taal(b.fm[veld], b.plek(b.fm_regel[veld]), False)
        if self.taal_woorden:
            gem = sum(self.taal_woorden) / len(self.taal_woorden)
            if gem > 13:
                self.r.fout('P10', b.plek(1), 'gemiddeld %.1f woorden per zin' % gem)
        self.taal_woorden = []
        b.secties = secties

    def controleer_tags(self):
        for cid, seg, plek in self.segment_tags:
            self.gebruikt.add(cid)
            c = self.claims.get(cid)
            if not c:
                self.r.fout('P02', plek, 'onbekende claim %s' % cid)
                continue
            if c['status'] == 'NIET TE VERIFIËREN':
                self.r.fout('P03', plek, 'claim %s is NIET TE VERIFIËREN' % cid)
            if c['periode'] == 'tijdloos' and BEDRAG_RE.search(seg):
                self.r.fout('P07', plek, 'bedrag of percentage bij claim %s met periode tijdloos' % cid)
        for cid, plek in self.claim_herkomst.items():
            if cid not in self.gebruikt and self.claims[cid]['status'] != 'NIET TE VERIFIËREN':
                self.r.waarschuw('P24', plek, 'claim %s wordt nergens gebruikt' % cid)

    def lees_afzenders(self):
        """Optioneel afzenders.yaml (spec v1.2): per afzender een ondertitel voor de galerijtegel."""
        self.afzenders = {}
        pad = self.basis / 'afzenders.yaml'
        if not pad.exists():
            return

        class Plek:
            def plek(self, regel):
                return 'afzenders.yaml:%d' % regel
        huidig = None
        for i, regel in enumerate(pad.read_text(encoding='utf-8').split('\n'), 1):
            if not regel.strip() or regel.lstrip().startswith('#'):
                continue
            m = re.match(r'^(- |  )(id|ondertitel):\s?(.*)$', regel)
            v, fout = onquote(m.group(3)) if m else (None, 'geen geldige regel')
            if fout:
                self.r.fout('P21', 'afzenders.yaml:%d' % i, fout)
                continue
            if m.group(1) == '- ':
                if m.group(2) != 'id':
                    self.r.fout('P21', 'afzenders.yaml:%d' % i, 'elk item begint met id')
                    continue
                if v not in AFZENDERS or v in self.afzenders:
                    self.r.fout('P21', 'afzenders.yaml:%d' % i, 'onbekende of dubbele afzender %r' % v)
                huidig = v
                self.afzenders[v] = None
            elif huidig is None or m.group(2) != 'ondertitel':
                self.r.fout('P21', 'afzenders.yaml:%d' % i, 'ondertitel hoort onder een id')
            else:
                self.afzenders[huidig] = v
                if len(TAG_RE.sub('', v).split()) > 8:
                    self.r.fout('P21', 'afzenders.yaml:%d' % i, 'ondertitel langer dan 8 woorden')
                self.segment(Plek(), i, v, False)
        for a, v in self.afzenders.items():
            if v is None:
                self.r.fout('P15', 'afzenders.yaml', 'afzender %s zonder ondertitel' % a)

    def verwijzingen(self):
        begrippen = {b.fm.get('id') for b in self.bestanden if b.fm.get('soort') == 'begrip'}
        for b in self.bestanden:
            for bid in b.fm.get('begrippen', []) if isinstance(b.fm.get('begrippen'), list) else []:
                if bid not in begrippen:
                    self.r.fout('P21', b.plek(b.fm_regel['begrippen']), 'onbekend begrip %s' % bid)
        self.begrip_in_tekst()

    def begrip_in_tekst(self):
        """P25 (waarschuwing, blokkeert --productie niet): een begrip van een brief krijgt op de pagina geen link. Dezelfde
        koppeling als de pagina (hulp_html.Koppelaar, zelfde volgorde van secties, hoogstens 6 links)."""
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import hulp_html
        begrippen = {b.fm.get('id'): b for b in self.bestanden if b.fm.get('soort') == 'begrip'}
        for b in self.bestanden:
            lijst = b.fm.get('begrippen') if b.fm.get('soort') == 'brief' else None
            if not isinstance(lijst, list):
                continue
            woorden = [(bid, begrippen[bid].fm['woord']) for bid in lijst if bid in begrippen and isinstance(begrippen[bid].fm.get('woord'), str)]
            k = hulp_html.Koppelaar(woorden)
            for kop in hulp_html.GEKOPPELDE_KOPPEN:
                regels = next((r for kp, _, r in getattr(b, 'secties', []) if kp == kop), [])
                k(hulp_html.sectie_html(regels, self.diensten, 2))
            namen = [str(self.diensten.get(h, {}).get('naam', '')) for h in HULP_RE.findall(b.tekst)]
            for bid, w in woorden:
                if bid in k.gekoppeld:
                    continue
                if any(re.search(r'(?<!\w)%s(?!\w)' % re.escape(w), n, re.I) for n in namen):
                    continue  # het woord is de naam van een hulpdienst in de tekst; die is al een link naar de hulpkaart
                reden = 'al %d links op deze pagina' % k.MAX if bid in k.open and len(k.gekoppeld) >= k.MAX and self._staat_erin(b, w) \
                    else 'staat niet in de tekst (of alleen in een naam of link)'
                self.r.waarschuw('P25', b.plek(b.fm_regel['begrippen']), 'begrip %s (%s) krijgt geen link: %s' % (bid, w, reden),
                                 blokkeert=False)

    def _staat_erin(self, b, w):
        import hulp_html
        k = hulp_html.Koppelaar([('x', w)])
        for kop in hulp_html.GEKOPPELDE_KOPPEN:
            k(hulp_html.sectie_html(next((r for kp, _, r in getattr(b, 'secties', []) if kp == kop), []), self.diensten, 2))
        return bool(k.gekoppeld)

    def draai(self):
        if not self.basis.is_dir():
            self.r.fout('P15', str(self.basis), 'map bestaat niet')
            return self.r
        self.lees_bronnen()
        self.controleer_bronnen()
        self.lees_hulp()
        onbekend = [p for p in self.basis.iterdir() if p.name not in
                    ('brieven', 'routes', 'begrippen', 'checklist', 'bronnen.yaml', 'hulp.json', 'afzenders.yaml')]
        for p in onbekend:
            self.r.fout('P21', p.name, 'onbekend bestand of map')
        for map_, soort in (('brieven', 'brief'), ('routes', 'route'), ('begrippen', 'begrip'), ('checklist', 'checklist')):
            d = self.basis / map_
            if not d.is_dir():
                if map_ == 'brieven':
                    self.r.fout('P15', 'brieven/', 'map brieven ontbreekt')
                continue
            for pad in sorted(d.iterdir()):
                if not (pad.is_file() and pad.suffix == '.md'):
                    self.r.fout('P21', str(pad.relative_to(self.basis)), 'onbekend bestand of map')
            if map_ == 'brieven' and not list(d.glob('*.md')):
                self.r.fout('P15', 'brieven/', 'geen enkele brief')
            for pad in sorted(d.glob('*.md')):
                b = self.lees_bestand(pad, soort)
                self.verwerk_body(b, soort)
        self.lees_afzenders()
        self.verwijzingen()
        self.controleer_echte_hulp()
        gezien = {}
        for b in self.bestanden:
            i = b.fm.get('id')
            if isinstance(i, str) and (i in gezien or i in self.claims or i in self.diensten):
                self.r.fout('P21', b.plek(b.fm_regel.get('id', 1)), 'id %s komt al voor' % i)
            gezien[i] = b
        self.controleer_tags()
        return self.r

    def als_json(self):
        def seg_lijst(b):
            uit = []
            for kop, nr, regels in getattr(b, 'secties', []):
                if kop == 'Claims':
                    continue
                uit.append({'kop': kop, 'alineas': [
                    {'citaat': c, 'segmenten': [{'tekst': s, 'claims': [x.strip() for x in (t or '').split(',') if x.strip()]}
                                                 for s, t in segmenten(tekst)]}
                    for _, tekst, c in alineas(regels)]})
            return uit
        out = {'versie': 1, 'gebouwd': self.vandaag.isoformat(), 'bestanden': [], 'claims': self.claims,
               'bronnen': {k: v[0] for k, v in self.bronnen.items()}, 'diensten': self.diensten, 'gemeenten': self.gemeenten}
        for b in self.bestanden:
            out['bestanden'].append({'pad': b.naam, 'velden': b.fm, 'secties': seg_lijst(b)})
        return out


def verloopt(inhoud, straks, **kw):
    """Regels die op de datum `straks` een fout P08 geven. Zo zie je ook claims met een periode, niet alleen geldig_tot."""
    return [x for x in Build(inhoud, vandaag=straks, **kw).draai().regels() if x.startswith('P08 ')]


def main(argv=None):
    ap = argparse.ArgumentParser(description='18 Hulp: controle en build van de inhoud')
    ap.add_argument('--inhoud', default=str(VOORBEELD))
    ap.add_argument('--controleer', action='store_true')
    ap.add_argument('--productie', action='store_true')
    ap.add_argument('--repo-modus', action='store_true')
    ap.add_argument('--vandaag')
    ap.add_argument('--vooruit', type=int, metavar='DAGEN',
                    help='meld wat binnen zoveel dagen verloopt (geldig_tot en periodes), zonder de build te laten falen')
    ap.add_argument('--uit')
    ap.add_argument('--html', help='map voor de statische pagina\'s, bijvoorbeeld hulp')
    ap.add_argument('--sw-uit', action='store_true', help='noodknop: service worker wist zijn caches en meldt zich af')
    a = ap.parse_args(argv)
    repo_modus = a.repo_modus or Path(a.inhoud).resolve().is_relative_to(REPO)
    vandaag = dt.date.fromisoformat(a.vandaag) if a.vandaag else None
    b = Build(a.inhoud, productie=a.productie, repo_modus=repo_modus, vandaag=vandaag)
    r = b.draai()
    for regel in r.regels():
        print(regel)
    if r.fouten:
        print('%d fout(en), %d waarschuwing(en)' % (len(r.fouten), len(r.waarschuwingen)), file=sys.stderr)
        return 1
    if a.vooruit:
        straks = b.vandaag + dt.timedelta(days=a.vooruit)
        for regel in verloopt(a.inhoud, straks):
            print('VERLOOPT voor %s: %s' % (straks, regel))
    if a.uit and not a.controleer:
        Path(a.uit).write_text(json.dumps(b.als_json(), ensure_ascii=False, indent=1), encoding='utf-8')
    if a.html and not a.controleer:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import hulp_html
        hulp_html.bouw(b, a.html, sw_aan=not a.sw_uit)
    print('OK, %d waarschuwing(en)' % len(r.waarschuwingen), file=sys.stderr)
    return 0


if __name__ == '__main__':
    sys.exit(main())
