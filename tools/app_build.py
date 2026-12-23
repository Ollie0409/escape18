#!/usr/bin/env python3
"""App rond je 18e (werktitel intern): controle van de tijdlijninhoud, feitentabel en build van de PWA (fase 1 MVP).

  python3 tools/app_build.py                         controleer tools/app/taken.json en de 18 Hulp-voorbeeldinhoud, bouw app/
  python3 tools/app_build.py --controleer             alleen controleren
  python3 tools/app_build.py --inhoud <map>          brieven en lokale hulp uit echte 18 Hulp-inhoud (buiten de repo)
  python3 tools/app_build.py --alleen-brieven        terugval: alleen de brievenhulp (tools/hulp_build.py --html)
  opties: --uit <map> (standaard app), --vandaag JJJJ-MM-DD, --sw-uit (noodknop), --feitentabel <pad>
          --testperiode JJJJ-MM-DD:JJJJ-MM-DD  fout als iets in de app binnen de testperiode verloopt (A15)
          --contact <adres>   contactadres van de app (besluit Olivier; geen persoonlijk adres zoals Gmail)
          --los <bestand.html>  ook de hele app in één bestand (dubbelklik om te openen; zie tools/app_los.py)
          --zonder-lessen     geen links naar de lessen (voor een build die niet op de site staat)
          --concept           bouwen zonder contactadres: plaatshouder [CONTACTADRES] en stempel "concept" (niet voor jongeren)

Alleen de standaardbibliotheek. Meldingen: '<code> <plek> <tekst>'. Exitcode 1 bij een fout.
Codes (tijdlijn):
  A01 verplicht veld ontbreekt of is leeg            A07 voorwaarde verwijst naar onbekend profielveld of waarde
  A02 zin zonder tag [f:...] of [advies]             A08 officiële link ontbreekt of is geen https
  A03 tag verwijst naar onbekend feit                A09 gedachtestreepje, u-vorm of verboden woord
  A04 feit zonder bron, citaat, periode of geldig_tot A10 vaste datum zonder periode (geen feit met datum in de taak)
  A05 bron zonder https-url of leesdatum              A11 geldig_tot verlopen (waarschuwing; fout met --productie)
  A06 onbekende soort in wanneer                     A12 dubbele id, of feit of bron die niemand gebruikt (waarschuwing)
                                                     A13 'gratis' zonder feit (alleen waar de bron het zegt)
  A14 contactadres ontbreekt (plaatshouder [CONTACTADRES]) of is persoonlijk (Gmail en dergelijke); met --concept een waarschuwing
  A15 een pagina, taak of claim verloopt binnen --testperiode (op de testdag zou de balk "misschien oud" staan)
Codes (schermen Kiezen, Ik en de start, tools/app/schermen.json):
  S01 verplicht veld ontbreekt, onbekende verwijzing of dubbele id
  S02 bedrag staat niet letterlijk in het citaat van een feit bij dat bedrag
  S03 voorwaarde verwijst naar onbekend profielveld of waarde
  S04 link ontbreekt of is geen https
  S05 deadline zonder feit met diezelfde datum
  E01 tot en met E08: echte hulp (tools/echte_hulp.py): geverifieerde hulplijnen, nooit een verzonnen lijn
Geen gegevens van gebruikers: de build leest alleen inhoud uit de repo of uit --inhoud.
"""
import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
REPO = HIER.parent
sys.path.insert(0, str(HIER))
import hulp_build as hb  # noqa: E402

TAKEN = HIER / 'app' / 'taken.json'
SCHERMEN = HIER / 'app' / 'schermen.json'
FEITENTABEL = REPO / 'docs' / 'app-feitentabel.md'
TAG_RE = re.compile(r'\[(f:[a-z0-9,\- ]+|advies)\]')
TAG_VORM_RE = re.compile(r'\[[^\]]*\]')
ID_RE = re.compile(r'^[a-z0-9][a-z0-9-]{1,39}$')
DATUM_RE = re.compile(r'^\d{4}-\d{2}-\d{2}$')
STREEPJES = '\u2012\u2013\u2014\u2015\u2212'
UVORM_RE = re.compile(r'\b(u|uw|uzelf)\b', re.I)
VERBODEN_RE = re.compile(r'\b(altijd\w*|gegarandeerd\w*|garantie\w*|bewezen\w*|nooit)\b', re.I)
TEKSTVELDEN = ('kort', 'woord', 'wat', 'waarom', 'geld', 'voorbij')  # woord: uitleg van een moeilijk woord op de kaart
SOORTEN = {'nu', 'rond18', 'kwartaal18', 'start_studie', 'vast', 'jaarlijks', 'datum', 'moment'}
VOORWAARDEN = {
    'school': {'vmbo', 'havo', 'vwo', 'mbo', 'werk', 'anders'},
    'leerweg': {'bol', 'bbl', 'weetniet'},
    'daarna': {'mbo', 'havo', 'hbo', 'wo', 'werk', 'weetniet', ''},  # '' = niet ingevuld; havo alleen na vmbo
    'fixus': {'ja', 'nee', 'weetniet', ''},  # numerus fixus of selectie (optioneel, alleen bij hbo of wo)
    'bijbaan': {'ja', 'nee'},
    'wonen': {'thuis', 'kamers'},
    'achttien_op_school': {True},
    'achttien_op': None,   # datum
    'achttien_na': None,   # datum: alleen als je na deze dag 18 wordt
}
GRATIS_RE = re.compile(r'\bgratis\b', re.I)
MATEN = {'klein', 'zitten', 'dagen'}  # hoe groot is de klus (eigen schatting, geen feit): klein, even voor zitten, duurt een paar dagen
MAANDEN = ('januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december')
# Schermen: per lijst de verplichte velden en de velden met tekst die op tags eindigt.
SCHERMDELEN = {
    'bedragen': (('id', 'taak', 'naam', 'bedrag', 'per', 'voor', 'uitleg'), ('uitleg',)),
    'deadlines': (('id', 'titel', 'maand', 'dag', 'tekst', 'voorbij', 'link'), ('tekst', 'voorbij')),
    'dagsoorten': (('id', 'naam', 'uitleg'), ('uitleg',)),
    'kalenders': (('id', 'voor', 'tekst', 'bij', 'url', 'uitleg'), ('uitleg',)),
    'criteria': (('id', 'naam', 'vraag'), ()),
    'vragen': (('id', 'aan', 'tekst'), ()),
    'documenten': (('id', 'naam', 'tip', 'voor'), ('tip',)),
    'sleutels': (('id', 'naam', 'wat'), ()),
    'stellingen': (('id', 'tekst', 'uitleg'), ('uitleg',)),
}
ICONEN = {'sleutel', 'post', 'hart', 'munt', 'huis', 'trein', 'kalender', 'kompas', 'werk', 'stem'}


class Melding:
    def __init__(self, productie=False):
        self.productie = productie
        self.fouten, self.waarschuwingen = [], []

    def fout(self, code, plek, tekst):
        self.fouten.append('%s %s %s' % (code, plek, tekst))

    def let_op(self, code, plek, tekst):
        (self.fouten if self.productie else self.waarschuwingen).append('%s %s %s' % (code, plek, tekst))


def zinnen(tekst):
    """Splits op een tag: elk stuk tekst moet eindigen op een tag. Geeft [(zin, [tags])]."""
    uit, pos = [], 0
    for m in TAG_RE.finditer(tekst):
        zin = tekst[pos:m.start()].strip()
        if zin:
            uit.append([zin, [m.group(1)]])
        elif uit:
            uit[-1][1].append(m.group(1))
        pos = m.end()
    rest = tekst[pos:].strip()
    if rest:
        uit.append([rest, []])
    return uit


def schoon(tekst):
    return re.sub(r'\s+', ' ', TAG_RE.sub('', tekst)).strip()


def datum(s):
    try:
        return dt.date.fromisoformat(s) if isinstance(s, str) and DATUM_RE.match(s) else None
    except ValueError:
        return None


class Inhoud:
    def __init__(self, pad=TAKEN, productie=False, vandaag=None, schermen=SCHERMEN):
        self.pad = Path(pad)
        self.schermen = json.loads(Path(schermen).read_text(encoding='utf-8')) if not isinstance(schermen, dict) else schermen
        self.m = Melding(productie)
        self.vandaag = vandaag or dt.date.today()
        self.data = json.loads(self.pad.read_text(encoding='utf-8'))
        self.bronnen = self.data.get('bronnen', {})
        self.feiten = self.data.get('feiten', {})
        self.taken = self.data.get('taken', [])
        self.gebruikt_feit, self.gebruikt_bron = set(), set()

    def tekstregels(self, t):
        for veld in TEKSTVELDEN:
            if t.get(veld):
                yield veld, t[veld]
        for i, stap in enumerate(t.get('hoe', []), 1):
            yield 'hoe[%d]' % i, stap

    def controleer(self):
        m = self.m
        for bid, b in sorted(self.bronnen.items()):
            plek = 'bron:%s' % bid
            if not str(b.get('url', '')).startswith('https://') or not datum(b.get('gelezen', '')):
                m.fout('A05', plek, 'bron zonder https-url of geldige leesdatum')
            if not b.get('titel') or not b.get('uitgever'):
                m.fout('A01', plek, 'titel of uitgever ontbreekt')
        for fid, f in sorted(self.feiten.items()):
            plek = 'feit:%s' % fid
            if not ID_RE.match(fid):
                m.fout('A01', plek, 'ongeldige id')
            if not f.get('tekst') or not f.get('citaat') or not f.get('periode') or not datum(f.get('geldig_tot', '')):
                m.fout('A04', plek, 'tekst, citaat, periode of geldig_tot ontbreekt')
            bronnen = f.get('bron') or []
            if not bronnen:
                m.fout('A04', plek, 'geen bron')
            for b in bronnen:
                if b not in self.bronnen:
                    m.fout('A04', plek, 'onbekende bron %s' % b)
                self.gebruikt_bron.add(b)
            g = datum(f.get('geldig_tot', ''))
            if g and g < self.vandaag:
                m.let_op('A11', plek, 'geldig_tot %s is voorbij: opnieuw controleren' % g)
            self.taal(plek, f.get('tekst', ''))
        ids = set()
        for t in self.taken:
            tid = t.get('id', '')
            plek = 'taak:%s' % tid
            if not ID_RE.match(tid):
                m.fout('A01', plek, 'ongeldige id')
            if tid in ids:
                m.fout('A12', plek, 'dubbele id')
            ids.add(tid)
            for veld in ('titel', 'kort', 'wat', 'waarom', 'hoe', 'wanneer', 'voor', 'link', 'icoon'):
                if not t.get(veld):
                    m.fout('A01', plek, 'veld %s ontbreekt of is leeg' % veld)
            if t.get('icoon') and t['icoon'] not in ICONEN:
                m.fout('A01', plek, 'onbekend icoon %s' % t['icoon'])
            for link in (t.get('link'), t.get('link2')):
                if link is None:
                    continue
                if not str(link.get('url', '')).startswith('https://') or not link.get('tekst'):
                    m.fout('A08', plek, 'officiële link ontbreekt of is geen https')
            for veld in ('titel', 'titel_al18', 'heb'):
                if t.get(veld) is not None:
                    self.taal(plek + ':' + veld, t[veld])
                    if GRATIS_RE.search(t[veld]):
                        m.fout('A13', plek + ':' + veld, "'gratis' in een titel (zonder bron)")
            vraag = t.get('vraag')
            if vraag is not None:
                veld = vraag.get('veld') if isinstance(vraag, dict) else None
                if veld not in VOORWAARDEN or VOORWAARDEN[veld] is None or not vraag.get('tekst') or not vraag.get('opties'):
                    m.fout('A07', plek + ':vraag', 'vraag zonder bekend profielveld, tekst of opties')
                else:
                    self.taal(plek + ':vraag', vraag['tekst'])
                    for opt in vraag['opties']:
                        if not (isinstance(opt, list) and len(opt) == 2 and opt[0] in VOORWAARDEN[veld] and opt[0] and opt[1]):
                            m.fout('A07', plek + ':vraag', 'onbekende optie %r' % (opt,))
            for veld, tekst in self.tekstregels(t):
                p = '%s:%s' % (plek, veld)
                self.taal(p, tekst)
                los = TAG_VORM_RE.findall(tekst)
                if len(los) != len(TAG_RE.findall(tekst)):
                    m.fout('A02', p, 'tag met verkeerde vorm: %s' % ', '.join(los))
                for zin, tags in zinnen(tekst):
                    if not tags:
                        m.fout('A02', p, 'zin zonder tag: %r' % zin[:60])
                    elif GRATIS_RE.search(zin) and not any(x.startswith('f:') for x in tags):
                        m.fout('A13', p, "'gratis' zonder feit: %r" % zin[:60])
                    for tag in tags:
                        if tag == 'advies':
                            continue
                        for fid in tag[2:].split(','):
                            fid = fid.strip()
                            if fid not in self.feiten:
                                m.fout('A03', p, 'onbekend feit %s' % fid)
                            self.gebruikt_feit.add(fid)
            w = t.get('wanneer') or {}
            if w.get('soort') not in SOORTEN:
                m.fout('A06', plek, 'onbekende soort %r' % w.get('soort'))
            if not w.get('label'):
                m.fout('A01', plek, 'wanneer.label ontbreekt')
            if w.get('soort') == 'datum' and not (datum(w.get('datum', '')) and datum(w.get('start', ''))):
                m.fout('A06', plek, 'datum of start ontbreekt')
            if w.get('tot') is not None:  # taak verdwijnt na deze dag in het examenjaar (zoals de check op een fixus)
                tot = w['tot']
                if not (isinstance(tot, dict) and tot.get('maand') in range(1, 13) and tot.get('dag') in range(1, 32)):
                    m.fout('A06', plek, 'wanneer.tot moet maand en dag hebben')
                elif not self.feiten_van(t):
                    m.fout('A10', plek, 'wanneer.tot zonder feit met periode')
            if w.get('soort') in ('vast', 'datum', 'jaarlijks', 'kwartaal18') and not self.feiten_van(t):
                m.fout('A10', plek, 'vaste datum zonder feit met periode')
            self.voorwaarden(plek, t.get('voor') or [], 'A07')
            if t.get('maat') not in MATEN:
                m.fout('A01', plek, 'maat ontbreekt of is onbekend (klein, zitten of dagen)')
        self.controleer_schermen(ids)
        for fid in sorted(set(self.feiten) - self.gebruikt_feit):
            m.let_op('A12', 'feit:%s' % fid, 'feit wordt door geen taak gebruikt')
        for bid in sorted(set(self.bronnen) - self.gebruikt_bron):  # bijvoorbeeld alleen als link gebruikt
            m.waarschuwingen.append('A12 bron:%s wordt door geen feit gebruikt (alleen als link)' % bid)
        return m

    def voorwaarden(self, plek, voor, code):
        for v in voor:
            if not isinstance(v, dict):
                self.m.fout(code, plek, 'voorwaarde is geen object')
                continue
            for k, waarde in v.items():
                if k not in VOORWAARDEN:
                    self.m.fout(code, plek, 'onbekend profielveld %s' % k)
                elif VOORWAARDEN[k] is None:
                    if not datum(waarde):
                        self.m.fout(code, plek, '%s moet een datum zijn' % k)
                elif isinstance(waarde, list):
                    for x in waarde:
                        if x not in VOORWAARDEN[k]:
                            self.m.fout(code, plek, 'onbekende waarde %s=%s' % (k, x))
                elif waarde not in VOORWAARDEN[k]:
                    self.m.fout(code, plek, 'onbekende waarde %s=%s' % (k, waarde))

    def tags(self, plek, tekst):
        """Elke zin eindigt op een tag; geeft de feiten terug."""
        feiten = []
        if len(TAG_VORM_RE.findall(tekst)) != len(TAG_RE.findall(tekst)):
            self.m.fout('A02', plek, 'tag met verkeerde vorm')
        for zin, tags in zinnen(tekst):
            if not tags:
                self.m.fout('A02', plek, 'zin zonder tag: %r' % zin[:60])
            elif GRATIS_RE.search(zin) and not any(x.startswith('f:') for x in tags):
                self.m.fout('A13', plek, "'gratis' zonder feit: %r" % zin[:60])
            for tag in tags:
                for fid in ([] if tag == 'advies' else [x.strip() for x in tag[2:].split(',')]):
                    if fid not in self.feiten:
                        self.m.fout('A03', plek, 'onbekend feit %s' % fid)
                    else:
                        feiten.append(fid)
                        self.gebruikt_feit.add(fid)
        return list(dict.fromkeys(feiten))

    def controleer_schermen(self, taak_ids):
        m = self.m
        for deel, (verplicht, met_tags) in SCHERMDELEN.items():
            gezien = set()
            if not self.schermen.get(deel):
                m.fout('S01', deel, 'ontbreekt of is leeg')
            for x in self.schermen.get(deel, []):
                plek = '%s:%s' % (deel, x.get('id', '?'))
                for veld in verplicht:
                    if x.get(veld) in (None, '', []):
                        m.fout('S01', plek, 'veld %s ontbreekt of is leeg' % veld)
                if not ID_RE.match(str(x.get('id', ''))) or x.get('id') in gezien:
                    m.fout('S01', plek, 'ongeldige of dubbele id')
                gezien.add(x.get('id'))
                feiten = []
                for veld, tekst in x.items():
                    if isinstance(tekst, str) and veld not in ('id', 'taak', 'url', 'naar', 'bij'):
                        self.taal(plek + ':' + veld, tekst)
                    if veld in met_tags:
                        feiten += self.tags(plek + ':' + veld, tekst or '')
                    elif isinstance(tekst, str) and (TAG_VORM_RE.search(tekst) or (veld not in ('id', 'url') and GRATIS_RE.search(tekst))):
                        m.fout('A13' if GRATIS_RE.search(tekst) else 'A02', plek + ':' + veld, 'tag of gratis in een veld zonder bron')
                for tid in ([x['taak']] if x.get('taak') else []) + list(x.get('taken', [])):
                    if tid not in taak_ids:
                        m.fout('S01', plek, 'onbekende taak %s' % tid)
                if deel in ('bedragen', 'documenten'):
                    self.voorwaarden(plek, x.get('voor') or [], 'S03')
                for link in ([x['link']] if x.get('link') else []) + ([{'url': x.get('url'), 'tekst': x.get('tekst')}] if deel == 'kalenders' else []):
                    if not str(link.get('url', '')).startswith('https://') or not link.get('tekst'):
                        m.fout('S04', plek, 'link ontbreekt of is geen https')
                if deel == 'bedragen':
                    citaten = ' '.join(self.feiten[f]['citaat'] for f in feiten)
                    for veld in ('bedrag', 'kamers', 'was'):
                        if x.get(veld) and not re.search(r'€ %s(?![\d,.]*\d)' % re.escape(x[veld]), citaten):
                            m.fout('S02', plek, '%s %s staat niet letterlijk in een citaat' % (veld, x[veld]))
                if deel == 'deadlines':
                    dag = '%s %s' % (x.get('dag'), MAANDEN[int(x.get('maand', 1)) - 1])
                    if dag not in x.get('tekst', '') or not any(dag in self.feiten[f]['citaat'] for f in feiten):
                        m.fout('S05', plek, 'datum %s staat niet in de tekst of niet in een citaat' % dag)
                if deel == 'stellingen' and not isinstance(x.get('waar'), bool):
                    m.fout('S01', plek, 'waar moet true of false zijn')
                if deel == 'sleutels' and not (x.get('taken') or x.get('bij') in ('dag', 'vergelijk', 'brief', 'mapje')):
                    m.fout('S01', plek, 'sleutel zonder taken of bekend moment')

    def scherm_feiten(self, x, velden):
        ids = []
        for veld in velden:
            for _, tags in zinnen(x.get(veld) or ''):
                for tag in tags:
                    if tag.startswith('f:'):
                        ids.extend(y.strip() for y in tag[2:].split(',') if y.strip() in self.feiten)
        return list(dict.fromkeys(ids))

    def schermen_js(self):
        """Schermen voor de app: tekst zonder tags, per onderdeel bronnen en geldig_tot (de vroegste van de feiten)."""
        uit, bronnen = {}, {}
        for deel, (_, met_tags) in SCHERMDELEN.items():
            lijst = []
            for x in self.schermen[deel]:
                y = {k: schoon(v) if k in met_tags else v for k, v in x.items()}
                feiten = self.scherm_feiten(x, met_tags)
                if feiten:
                    y['bron'] = list(dict.fromkeys(b for f in feiten for b in self.feiten[f]['bron']))
                    y['geldig_tot'] = min(self.feiten[f]['geldig_tot'] for f in feiten)
                    for b in y['bron']:
                        bronnen[b] = {k: self.bronnen[b][k] for k in ('url', 'titel', 'uitgever', 'gelezen')}
                lijst.append(y)
            uit[deel] = lijst
        uit['bronnen'] = bronnen
        return uit

    def taal(self, plek, tekst):
        s = schoon(tekst)
        if any(c in s for c in STREEPJES):
            self.m.fout('A09', plek, 'gedachtestreepje')
        if UVORM_RE.search(s):
            self.m.fout('A09', plek, 'u-vorm')
        if VERBODEN_RE.search(s):
            self.m.fout('A09', plek, 'verboden woord: %s' % VERBODEN_RE.search(s).group(0))

    def feiten_van(self, t):
        ids = []
        for _, tekst in self.tekstregels(t):
            for _, tags in zinnen(tekst):
                for tag in tags:
                    if tag.startswith('f:'):
                        ids.extend(x.strip() for x in tag[2:].split(',') if x.strip() in self.feiten)
        return list(dict.fromkeys(ids))

    def geldig_tot(self, t):
        data = [self.feiten[f]['geldig_tot'] for f in self.feiten_van(t)]
        return min(data) if data else (self.vandaag + dt.timedelta(days=183)).isoformat()

    def als_js_data(self, brieven=()):
        """Wat de app nodig heeft: tekst zonder tags, bronnen per taak, geldig_tot per taak. Brieven: ids die bestaan."""
        uit = []
        for t in self.taken:
            feiten = self.feiten_van(t)
            bron_ids = list(dict.fromkeys(b for f in feiten for b in self.feiten[f]['bron']))
            x = {k: t[k] for k in ('id', 'titel', 'titel_al18', 'icoon', 'gevoelig', 'les', 'info', 'vraag', 'maat', 'heb') if k in t}
            x.update({k: schoon(t[k]) for k in TEKSTVELDEN if t.get(k)})
            x['hoe'] = [schoon(s) for s in t.get('hoe', [])]
            x['wanneer'] = t['wanneer']
            x['voor'] = t['voor']
            x['link'] = t['link']
            if t.get('link2'):
                x['link2'] = t['link2']
            x['kiezen'] = bool(t.get('kiezen'))
            x['brief'] = t.get('brief') if t.get('brief') in brieven else ''
            x['bronnen'] = [dict(self.bronnen[b], id=b) for b in bron_ids]
            x['geldig_tot'] = self.geldig_tot(t)
            x['geld_feit'] = bool(t.get('geld')) and '[f:' in t.get('geld', '')
            uit.append(x)
        return {'versie': self.data['versie'], 'gecontroleerd': self.data['gecontroleerd'], 'taken': uit, 'schermen': self.schermen_js()}

    def feitentabel(self):
        r = ['# Feitentabel: tijdlijn rond je 18e (fase 1 MVP)', '',
             'Gegenereerd door `python3 tools/app_build.py` uit `tools/app/taken.json`. Niet met de hand aanpassen. '
             'Inhoud gecontroleerd op %s. Elke zin in de app eindigt in de bron op een tag: een feit hieronder of [advies] '
             '(raad zonder feit). Een feit na zijn `geldig_tot` geeft in de app een waarschuwing en bij de build een melding.' % self.data['gecontroleerd'], '',
             '## Feiten', '', '| Feit | Tekst in de app | Bron | Letterlijk in de bron | Periode | Geldig tot | Gebruikt in |',
             '|---|---|---|---|---|---|---|']
        gebruikt = {}
        for t in self.taken:
            for f in self.feiten_van(t):
                gebruikt.setdefault(f, []).append(t['id'])
        for deel, (_, met_tags) in SCHERMDELEN.items():
            for x in self.schermen[deel]:
                for f in self.scherm_feiten(x, met_tags):
                    gebruikt.setdefault(f, []).append('%s/%s' % (deel, x['id']))
        for fid, f in sorted(self.feiten.items()):
            r.append('| %s | %s | %s | %s | %s | %s | %s |' % (
                fid, f['tekst'].replace('|', '/'), ', '.join(f['bron']), f['citaat'].replace('|', '/'), f['periode'],
                f['geldig_tot'], ', '.join(gebruikt.get(fid, [])) or 'niet gebruikt'))
        r += ['', '## Bronnen', '', '| Bron | Uitgever en titel | Adres | Gelezen | Laatst gewijzigd (pagina) | Noot |', '|---|---|---|---|---|---|']
        for bid, b in sorted(self.bronnen.items()):
            r.append('| %s | %s: %s | %s | %s | %s | %s |' % (bid, b['uitgever'], b['titel'], b['url'], b['gelezen'], b.get('gewijzigd') or 'niet op de pagina', b.get('noot') or ''))
        r += ['', '## Taken', '', '| Taak | Voor wie | Wanneer | Officiële link | Geldig tot |', '|---|---|---|---|---|']
        for t in self.taken:
            voor = ' of '.join(', '.join('%s=%s' % (k, '/'.join(map(str, v)) if isinstance(v, list) else v) for k, v in x.items()) or 'iedereen'
                               for x in t['voor'])
            r.append('| %s (%s) | %s | %s | %s | %s |' % (t['id'], t['titel'], voor, t['wanneer']['label'], t['link']['url'], self.geldig_tot(t)))
        r += ['', '## Bedragen op de start en bij Ik', '', '| Bedrag | Euro | Per | Voor wie | Bron | Geldig tot |', '|---|---|---|---|---|---|']
        for x in self.schermen_js()['bedragen']:
            r.append('| %s | %s%s | %s | %s | %s | %s |' % (x['naam'], x['bedrag'], ' (niet bij je ouders: %s)' % x['kamers'] if x.get('kamers') else ' (17 jaar: %s)' % x['was'] if x.get('was') else '',
                     x['per'], ' of '.join(', '.join('%s=%s' % (k, '/'.join(map(str, v)) if isinstance(v, list) else v) for k, v in y.items()) or 'iedereen' for y in x['voor']),
                     ', '.join(x['bron']), x['geldig_tot']))
        r += ['', 'Niet gebruikt en waarom:', '',
              '- zorgverzekeringsinformatie.nl: op 19 december 2026 bekeken (pagina voor jongeren). Het is een commerciële site met links naar vergelijkers, zonder uitgever en met een AI-foto; geen primaire bron. De feiten over de zorgverzekering komen van rijksoverheid.nl (opnieuw gelezen op 19 december 2026) en belastingdienst.nl.',
              '- Een landelijke aanmelddatum voor de havo na het vmbo: niet gevonden op rijksoverheid.nl of duo.nl. De taak verwijst naar de school.',
              "- 'Gratis' bij de keuzetests van KiesMBO en Studiekeuze123: de pagina's zeggen dat niet, dus de app ook niet.",
              '- Een uiterste datum voor zorgtoeslag en de aangiftedatum 1 mei: niet op een primaire bron gelezen voor deze app, dus niet genoemd.',
              '- De activeringstermijn van DigiD: staat niet op digid.nl/aanvragen-en-activeren/digid-aanvragen, dus niet genoemd.',
              '- Een boete bij geen zorgverzekering: niet opnieuw gelezen; de brief van het CAK staat in de brievenhulp (echte inhoud, buiten de repo).', '']
        return '\n'.join(r)


def testperiode(b, inh, inhoud, repo_modus, van, tot, m):
    """A15: op elke dag van de testperiode toont geen pagina de balk 'misschien oud' en geeft de inhoud geen P08."""
    grens = tot.isoformat()
    for t in inh.taken:
        g = inh.geldig_tot(t)
        w = t.get('wanneer') or {}
        if w.get('soort') == 'datum' and g >= w.get('datum', ''):
            continue  # een verkiezing: de taak verdwijnt na de dag zelf, het feit geldt tot dan
        if g < grens:
            m.fout('A15', 'taak:%s' % t['id'], 'geldig tot %s, testperiode loopt tot %s: lees de bron opnieuw' % (g, grens))
    for deel, lijst in inh.schermen_js().items():
        for x in lijst if isinstance(lijst, list) else []:
            if x.get('geldig_tot', grens) < grens:
                m.fout('A15', '%s:%s' % (deel, x['id']), 'geldig tot %s, testperiode loopt tot %s: lees de bron opnieuw' % (x['geldig_tot'], grens))
    for f in b.bestanden:
        if f.fm.get('soort') in ('brief', 'route', 'begrip') and f.fm.get('id') not in (hb.ECHTE_HULP, 'over'):
            if str(f.fm.get('geldig_tot', '')) < grens:
                m.fout('A15', f.naam, 'geldig_tot %s, testperiode loopt tot %s: lees de bron opnieuw' % (f.fm.get('geldig_tot'), grens))
    data = sorted(d['gecontroleerd'] for d in b.diensten.values() if hb.datum(d.get('gecontroleerd', '')) and d.get('status') == 'geverifieerd')
    if data and (hb.datum(data[0]) + dt.timedelta(days=183)).isoformat() < grens:
        m.fout('A15', 'hulp.json', 'hulp gecontroleerd op %s geldt tot %s: lees opnieuw' % (data[0], hb.datum(data[0]) + dt.timedelta(days=183)))
    gezien = set()
    for dag in sorted({van, tot}):  # de eerste dag waarop een claim of pagina verloopt
        for regel in hb.verloopt(inhoud, dag, repo_modus=repo_modus):
            if regel not in gezien:
                gezien.add(regel)
                m.fout('A15', 'inhoud', 'op %s: %s' % (dag, regel))


def main(argv=None):
    ap = argparse.ArgumentParser(description='App rond je 18e: controle en build (fase 1)')
    ap.add_argument('--taken', default=str(TAKEN))
    ap.add_argument('--inhoud', default=str(hb.VOORBEELD), help='18 Hulp-inhoud voor brieven en lokale hulp')
    ap.add_argument('--uit', default=str(REPO / 'app'))
    ap.add_argument('--controleer', action='store_true')
    ap.add_argument('--productie', action='store_true')
    ap.add_argument('--vandaag')
    ap.add_argument('--sw-uit', action='store_true')
    ap.add_argument('--alleen-brieven', action='store_true', help='terugval: bouw alleen de brievenhulp (zoals tools/hulp_build.py --html)')
    ap.add_argument('--feitentabel', default=str(FEITENTABEL))
    ap.add_argument('--testperiode', help='JJJJ-MM-DD:JJJJ-MM-DD; alles moet tot en met de laatste dag geldig zijn')
    ap.add_argument('--contact', help='contactadres van de app (besluit Olivier)')
    ap.add_argument('--concept', action='store_true', help='zonder contactadres bouwen, met stempel (niet voor jongeren)')
    ap.add_argument('--zonder-lessen', action='store_true', help='geen links naar ../les/ (voor een build die niet op de site van de lessen staat)')
    ap.add_argument('--los', help='maak ook één los HTML-bestand met de hele app (tools/app_los.py); altijd zonder lessen')
    a = ap.parse_args(argv)
    vandaag = dt.date.fromisoformat(a.vandaag) if a.vandaag else None
    test_tot = None
    if a.testperiode:
        try:
            van, test_tot = (dt.date.fromisoformat(x) for x in a.testperiode.split(':'))
        except ValueError:
            print('A15 --testperiode moet JJJJ-MM-DD:JJJJ-MM-DD zijn', file=sys.stderr)
            return 1
    repo_modus = Path(a.inhoud).resolve().is_relative_to(REPO)
    b = hb.Build(a.inhoud, productie=a.productie, repo_modus=repo_modus, vandaag=vandaag)
    r = b.draai()
    for regel in r.regels():
        print(regel)
    fouten = len(r.fouten)
    if a.alleen_brieven:
        if fouten:
            return 1
        if not a.controleer:
            import hulp_html
            hulp_html.bouw(b, a.uit, sw_aan=not a.sw_uit)
        print('OK (alleen brievenhulp)', file=sys.stderr)
        return 0
    inh = Inhoud(a.taken, productie=a.productie, vandaag=vandaag)
    m = inh.controleer()
    import app_html
    import echte_hulp
    for regel in echte_hulp.controleer(echte_hulp.laad(), inh.vandaag, test_tot):
        m.fout(regel.split()[0], regel.split()[1], ' '.join(regel.split()[2:]))
    contact = app_html.CONTACT_APP if a.contact is None else a.contact
    voorbeeld = any(f.fm.get('voorbeeld') == 'ja' for f in b.bestanden)
    if contact and (app_html.PERSOONLIJK_RE.search(contact) or not re.match(r'^[^@\s]+@[^@\s]+\.[a-z]{2,}$', contact)):
        m.fout('A14', 'contact', '%s is geen geldig, niet-persoonlijk contactadres' % contact)
    elif not contact:
        tekst = 'contactadres ontbreekt: de app toont %s. Besluit van Olivier: een eigen, niet-persoonlijk adres (--contact)' % app_html.PLAATSHOUDER
        (m.waarschuwingen.append('A14 contact ' + tekst) if (a.concept or voorbeeld) else m.fout('A14', 'contact', tekst))
    if test_tot:
        testperiode(b, inh, a.inhoud, repo_modus, van, test_tot, m)
    for regel in m.fouten + m.waarschuwingen:
        print(regel)
    fouten += len(m.fouten)
    if fouten:
        print('%d fout(en)' % fouten, file=sys.stderr)
        return 1
    if not a.controleer:
        Path(a.feitentabel).write_text(inh.feitentabel(), encoding='utf-8')
        app_html.bouw(b, inh, a.uit, sw_aan=not a.sw_uit, contact=contact, concept=a.concept, test_tot=test_tot, lessen=not (a.zonder_lessen or a.los))
        if a.los:
            import app_los
            print('losse versie: %d schermen in %s' % (app_los.bundel(a.uit, a.los), a.los), file=sys.stderr)
    print('OK, %d waarschuwing(en)' % (len(r.waarschuwingen) + len(m.waarschuwingen)), file=sys.stderr)
    return 0


if __name__ == '__main__':
    sys.exit(main())
