#!/usr/bin/env python3
"""naleesblad.py <lesdata.json> <out.docx>: printable, commentable reading document of one lesson for a native-speaker teacher.

Dutch text for Flemish lessons, German for lang "de". Needs python-docx. Every string in the JSON is either placed in the
document or listed as skipped (technical keys); the run prints the counts and fails (exit 1) if pupil text is missing."""
import html, json, re, sys
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

# keys that hold no text a reader sees (ids, references, settings, changelog, source notes of the makers)
SKIP_KEYS = {'id', 'type', 'icon', 'url', 'build', 'slug', 'variant', 'checked', 'validUntil', 'lang', 'lessonVersion', 'changes',
             '_note', '_bronnen', 'sources', 'clueDocs', 'pointTo', 'docs[]', 'order', 'format'}
TEACHER_KEYS = {'teacher', 'teacherNote', 'teacherDetail', 'discuss', 'sheet', 'debrief'}

W = {
 'nl': dict(mark='(juist)', nr='Nr.', text='Tekst', note='Opmerking', title='Naleesblad', page='Pagina',
    about='Wat u voor zich hebt', time='Hoeveel tijd het vraagt', qs='Vijf vragen aan u',
    intro=['Dit is de volledige tekst van “{t}”, een escaperoomles van 45 minuten voor de klas (Escape 18). Leerlingen werken in duo’s op één scherm. Voor de les gebruikt wordt, vragen we een leerkracht uit uw taalgebied om elke zin te lezen.',
           'Deze les is gemaakt met hulp van AI. Ze is nog niet in een Vlaamse klas gespeeld. De personen en bedrijven zijn verzonnen, de regels zijn echt.',
           'Eerst komen de teksten voor leerlingen in de volgorde van het spel, dan de teksten voor de leerkracht, en op het einde de bronnen. Schrijf uw opmerkingen rechts naast de zin. Het juiste antwoord staat aangeduid met (juist).'],
    reading='Het document telt ongeveer {n} woorden ({p} voor leerlingen, {d} voor de leerkracht). Aan ongeveer 120 woorden per minuut, met noteren, vraagt dat ongeveer {m} minuten. Reken op meer als u regels of bedragen wilt nakijken.',
    questions=['Welke zin is fout of klinkt vreemd in uw taalgebied?', 'Van welke regel of welk bedrag weet u dat het anders is?',
               'Welke zin zou een leerling niet begrijpen?', 'Is er iets oneerlijk, verouderd of ongemakkelijk voor uw leerlingen?',
               'Zou u deze les geven? Zo niet, waarom niet?'],
    ret='Stuur uw opmerkingen terug aan [naam stichting] via [projectmailadres]. Een foto van de beschreven pagina’s volstaat.',
    pupils='Teksten voor leerlingen, in speelvolgorde', general='Titel en inleiding', prologue='Proloog', start='Startcheck', end='Eindcheck',
    room='Zaak', docs='Document', rules='Regels', q='Vraag', bonus='Bonusvraag', recall='Weet je nog?', clue='Code van deze zaak',
    cabinet='Archiefkast', boss='Eindbaas', endscreen='Eindscherm', slip='Overzicht om mee te nemen', teacher='Teksten voor de leerkracht',
    general_t='Algemeen', tplan='Lesverloop', care='Aandachtspunten', faq='Veelgestelde vragen', debrief='Nabespreking (ook op het eindscherm van de leerlingen)',
    answers='Verbetersleutel', perroom='Per zaak', src='Bronnen', checked='gecontroleerd op', answer='Antwoord', true='Waar', false='Niet waar',
    hint='Hint', retry='Na een fout antwoord', explain='Uitleg', cons='Gevolg', task='Opdracht', hintw='Bij invoer', fake='Teken van nep (juist)', nofake='Geen teken', min='min'),
 'de': dict(mark='(richtig)', nr='Nr.', text='Text', note='Anmerkung', title='Leseblatt', page='Seite',
    about='Was Sie vor sich haben', time='Wie viel Zeit es braucht', qs='Fünf Fragen an Sie',
    intro=['Dies ist der vollständige Text von „{t}“, einer Escape-Stunde von 45 Minuten für den Unterricht (Escape 18). Die Lernenden arbeiten zu zweit an einem Bildschirm. Bevor die Stunde eingesetzt wird, bitten wir eine Lehrkraft aus Ihrem Sprachraum, jeden Satz zu lesen.',
           'Diese Stunde wurde mit Hilfe von KI erstellt. Sie wurde noch in keiner deutschen Klasse gespielt. Die Personen und Unternehmen sind erfunden, die Regeln sind echt.',
           'Zuerst kommen die Texte für die Lernenden in der Reihenfolge des Spiels, dann die Texte für die Lehrkraft und am Ende die Quellen. Schreiben Sie Ihre Anmerkungen rechts neben den Satz. Die richtige Antwort ist mit (richtig) markiert.'],
    reading='Das Dokument hat ungefähr {n} Wörter ({p} für Lernende, {d} für die Lehrkraft). Bei etwa 120 Wörtern pro Minute, mit Anmerkungen, sind das ungefähr {m} Minuten. Rechnen Sie mit mehr Zeit, wenn Sie Regeln oder Beträge nachprüfen möchten.',
    questions=['Welcher Satz ist in Ihrem Sprachraum falsch oder klingt seltsam?', 'Bei welcher Regel oder welchem Betrag wissen Sie, dass es anders ist?',
               'Welchen Satz würden Lernende nicht verstehen?', 'Ist etwas unfair, veraltet oder unangenehm für Ihre Lernenden?',
               'Würden Sie diese Stunde halten? Wenn nein, warum nicht?'],
    ret='Bitte senden Sie Ihre Anmerkungen an [Name der Stiftung] unter [Projekt-E-Mail] zurück. Fotos der beschrifteten Seiten genügen.',
    pupils='Texte für die Lernenden, in der Reihenfolge des Spiels', general='Titel und Einleitung', prologue='Prolog', start='Startcheck', end='Abschlusscheck',
    room='Raum', docs='Dokument', rules='Regeln', q='Frage', bonus='Bonusfrage', recall='Weißt du es noch?', clue='Code dieses Raums',
    cabinet='Aktenschrank', boss='Endgegner', endscreen='Abschlussbildschirm', slip='Übersicht zum Mitnehmen', teacher='Texte für die Lehrkraft',
    general_t='Allgemeines', tplan='Stundenverlauf', care='Sensible Punkte', faq='Häufige Fragen', debrief='Nachbesprechung (auch auf dem Abschlussbildschirm der Lernenden)',
    answers='Lösungen', perroom='Pro Raum', src='Quellen', checked='geprüft am', answer='Antwort', true='Richtig', false='Falsch',
    hint='Tipp', retry='Nach falscher Antwort', explain='Erklärung', cons='Folge', task='Auftrag', hintw='Bei Eingabe', fake='Merkmal einer Fälschung (richtig)', nofake='Kein Merkmal', min='Min.'),
}


def clean(s):
    s = re.sub(r'(?i)<br\s*/?>|</(p|li|tr|div|h\d)>', '\n', s)
    s = re.sub(r'(?i)</t[dh]>\s*(?=<t[dh])', ' | ', s)
    s = html.unescape(re.sub(r'</?[a-zA-Z][^>]*>', '', s))
    return re.sub(r'[ \t]+', ' ', s).strip()


class N:
    """A node of the lesson data that remembers which strings were read."""
    used = set()

    def __init__(self, v, path=()):
        self.v, self.path = v, path

    def __getitem__(self, k):
        try:
            return N(self.v[k], self.path + (k,))
        except (KeyError, IndexError, TypeError):
            return N(None, self.path + (k,))

    def __iter__(self):
        if isinstance(self.v, list):
            return (self[i] for i in range(len(self.v)))
        return iter(())

    def __bool__(self):
        return self.v not in (None, '', [], {})

    def items(self):
        return [(k, self[k]) for k in self.v] if isinstance(self.v, dict) else []

    def s(self):
        if not isinstance(self.v, str):
            return '' if self.v is None else str(self.v)
        N.used.add(self.path)
        return clean(self.v)


def leaves(v, path=()):
    if isinstance(v, dict):
        for k, x in v.items():
            yield from leaves(x, path + (k,))
    elif isinstance(v, list):
        for i, x in enumerate(v):
            yield from leaves(x, path + (i,))
    elif isinstance(v, str):
        yield path, v


def technical(path, v):
    keys = [k for k in path if isinstance(k, str)]
    if keys[-2:] == ['pointTo', 'intro']:
        return False                                  # shown to pupils after a wrong answer
    if any(k in SKIP_KEYS - {'docs[]'} for k in keys):
        return True
    if 'correct' in keys:
        return True                                   # answer ids
    if len(path) > 2 and isinstance(path[-2], int) and path[-3] in ('rows', 'facts', 'articles', 'lines', 'messages', 'parts', 'buckets',
                                                                    'items', 'options', 'after'):
        if path[-1] == 0 or (path[-1] == 1 and path[-3] == 'messages'):
            return True                               # row id, or "me"/"them" of a chat message
    if keys[-2:] == ['head', 'kind']:
        return True                                   # picks the look of a group chat header
    last = path[-1]
    if isinstance(last, int) and len(path) > 1 and path[-2] in ('docs', 'sources', 'order'):
        return True                                   # references to a document or source id
    return False


class Sheet:
    def __init__(self, t):
        self.t, self.sections, self.n = t, [], 0

    def head(self, level, title):
        self.sections.append((level, title, []))

    def row(self, text, label=None):
        text = text.strip()
        if text:
            self.sections[-1][2].append((label, text))

    def rest(self, node):
        """Anything in this subtree that no rule above has read, so nothing drops out."""
        if isinstance(node.v, (dict, list)):
            for k, child in (node.items() if isinstance(node.v, dict) else enumerate(node)):
                if k not in TEACHER_KEYS and not (isinstance(k, str) and k in SKIP_KEYS - {'docs[]'}):
                    self.rest(child)
        elif isinstance(node.v, str) and node.path not in N.used and not technical(node.path, node.v):
            self.row(node.s(), str(node.path[-1]))

    def words(self, levels_from, levels_to):
        return sum(len(f'{l or ""} {x}'.split()) for _, _, rows in self.sections[levels_from:levels_to] for l, x in rows)


def options(sh, node, correct):
    for o in node:
        oid = o.v[0]
        ok = oid in correct if isinstance(correct, list) else oid == correct
        N.used.add(o[0].path)
        sh.row(o[1].s() + (f' {sh.t["mark"]}' if ok else ''), f'{oid})')


def question(sh, q, label):
    t = sh.t
    sh.head(3, label)
    sh.row(q['short'].s())
    sh.row(q['prompt'].s())
    sh.row(q['task'].s(), t['task'])
    h = q['head']
    sh.row(' | '.join(x for x in (h['title'].s(), h['from'].s()) if x))
    N.used.add(h['kind'].path)
    correct = q['correct'].v
    if q['options']:
        options(sh, q['options'], correct)
    if q['buckets']:
        names = {b.v[0]: b[1].s() for b in q['buckets']}
        sh.row(' / '.join(names.values()))
        for it in (q['items'] or q['rows']):
            ans = names.get(q['correct'][it.v[0]].v, '')
            N.used.add(it[0].path)
            sh.row(f'{it[1].s()}\n→ {ans} {t["mark"]}')
    if q['lines']:
        options(sh, q['lines'], correct or [])
    if isinstance(correct, (int, float)) and not isinstance(correct, bool):
        sh.row(f'{correct} {q["unit"].s()} {t["mark"]}', t['answer'])
    else:
        q['unit'].s()
    if q['text']:
        sh.row(q['text'].s())
    if isinstance(q['answer'].v, bool):
        sh.row(f'{t["true"] if q["answer"].v else t["false"]} {t["mark"]}', t['answer'])
    sh.row(q['hint'].s(), t['hint'])
    sh.row(q['retry'].s(), t['retry'])
    sh.row(q['pointTo']['intro'].s() if q['pointTo']['intro'] else '')
    sh.row(q['explain'].s() or q['fix'].s(), t['explain'])
    sh.row(q['consequence'].s(), t['cons'])
    for a in q['after']:
        N.used.add(a[0].path)
        sh.row(a[2].s(), a[1].s() or None)
    sh.rest(q)


def document(sh, d, label):
    t = sh.t
    sh.head(3, label)
    typ = d.v.get('type')
    for k in ('kind', 'site', 'title', 'price', 'parties', 'name', 'sub', 'selfName', 'from', 'place', 'greeting'):
        sh.row(d[k].s())
    sh.row(' | '.join(c.s() for c in d['head']))
    for k in ('rows', 'facts', 'articles', 'lines'):
        for r in d[k]:
            N.used.add(r[0].path)
            sh.row(' | '.join(r[i].s() for i in range(1, len(r.v))))
    for m in d['messages']:
        N.used.add(m[0].path)
        N.used.add(m[1].path)
        who = d['selfName'].s() if m.v[1] == 'me' else (d['name'].s() if m.v[1] == 'them' else m[1].s())
        sh.row(' '.join(m[i].s() for i in range(2, len(m.v))), who or None)
    for k in ('sign', 'note', 'plain'):
        sh.row(d[k].s())
    sh.rest(d)


def check(sh, L, key, title):
    sh.head(2, title)
    for n, q in enumerate(L['check'][key], 1):
        sh.row(q['prompt'].s(), f'{sh.t["q"]} {n}')
        options(sh, q['options'], q['correct'].v)
        sh.rest(q)


def pupils(sh, L):
    t = sh.t
    sh.head(2, t['general'])
    for k in ('title', 'lead', 'fictional'):
        sh.row(L[k].s())
    p = L['prologue']
    sh.head(2, t['prologue'])
    sh.row(p['kicker'].s())
    sh.row(p['title'].s())
    for x in p['story']:
        sh.row(x.s())
    for b in p['blocks']:
        sh.row(f'{b[0].s()}: {b[1].s()}')
    sh.row(p['button'].s())
    sh.rest(p)
    sh.row(L['startLine'].s())
    check(sh, L, 'A', t['start'])
    for n, r in enumerate(L['rooms'], 1):
        sh.head(2, f'{t["room"]} {n}: {r["title"].s()}')
        sh.row(r['title'].s())
        sh.row(r['where'].s())
        sh.row(r['intro'].s())
        for _, d in r['docs'].items():
            document(sh, d, f'{t["docs"]}: {d["title"].s() or d["name"].s() or d["kind"].s()}')
        sh.head(3, t['rules'])
        sh.row(r['rules']['title'].s())
        for line in r['rules']['lines']:
            N.used.add(line[0].path)
            sh.row(line[1].s(), f'{line.v[0]})')
        sh.rest(r['rules'])
        for i, q in enumerate(r['questions'], 1):
            question(sh, q, f'{t["bonus"] if q["bonus"] else t["q"]} {n}.{i}')
        sh.head(3, t['clue'])
        sh.row(str(r['clue'].s()))
        sh.row(r['clueRetry'].s())
        for typed, x in r['clueWrong'].items():
            sh.row(x.s(), f'{t["hintw"]} {typed}')
        sh.row(r['digit'].s(), 'Code')
        sh.row(r['note'].s())
        sh.row(r['remember'].s())
        rc = r['recall']
        if rc:
            sh.head(3, t['recall'])
            sh.row(rc['q'].s())
            options(sh, rc['options'], rc['correct'].v)
            sh.row(rc['fix'].s(), t['explain'])
            sh.rest(rc)
        sh.head(3, f'{t["room"]} {n}')
        sh.rest(r)
    k = L['kast']
    if k:
        sh.head(2, t['cabinet'])
        sh.row(k['intro'].s())
        sh.row(k['note'].s())
        pl = k['planner']
        sh.row(pl['title'].s())
        sh.row(pl['from'].s())
        for r in pl['rows']:
            N.used.add(r[0].path)
            sh.row(r[1].s())
        for key in ('paper', 'wrongPlay', 'wrongOther', 'found'):
            sh.row(k[key].s())
        sh.rest(k)
    check(sh, L, 'B', t['end'])
    b = L['boss']
    if b:
        sh.head(2, t['boss'])
        for key in ('kicker', 'title', 'story', 'goal'):
            sh.row(b[key].s())
        for r in b['ranks']:
            sh.row(r[1].s(), str(r.v[0]))
        items = {x.v['id']: x for x in b['items']}
        m = b['mail']
        n = 0
        for x in b['items']:
            n += 1
            question(sh, x, f'{t["boss"]} {n}')
        if m:
            sh.head(3, f'{t["boss"]}: e-mail')
            for key in ('intro', 'task', 'greeting'):
                sh.row(m[key].s())
            for part in m['parts']:
                N.used.add(part[0].path)
                why = part[4].s()
                if part.v[3]:
                    why = f'{t["fake"]}: {why}'
                elif not why.startswith(t['nofake']):
                    why = f'{t["nofake"]}: {why}'
                shown = ' '.join(z for z in (part[1].s(), part[2].s()) if z)
                sh.row(f'{shown}\n→ {why}')
                for z in part[5]:
                    N.used.add(z.path)
            sh.row(m['stamp'].s())
            sh.row(m['todo'].s())
            for z in m['todoSources']:
                N.used.add(z.path)
            sh.rest(m)
        sh.head(3, t['boss'])
        sh.rest(b)
    sh.head(2, t['endscreen'])
    pl = L['plan']
    sh.row(pl['intro'].s())
    for key in ('when', 'then', 'within'):
        sh.row('\n'.join('• ' + x.s() for x in pl[key]))
    sh.row(L['fast']['q'].s())
    sh.row(L['fast']['a'].s(), t['answer'])
    sh.rest(pl)
    sh.rest(L['fast'])
    s = L['slip']
    sh.head(2, t['slip'])
    sh.row(s['title'].s())
    sh.row(s['intro'].s())
    for f in s['fields']:
        sh.row('\n'.join(x for x in (f['label'].s(), f['hint'].s()) if x))
    sh.row(s['footer'].s())
    sh.rest(s)
    sh.head(2, t['general'])
    sh.rest(L)


def teachers(sh, L):
    t, T = sh.t, L['teacher']

    def rest(node):
        if isinstance(node.v, (dict, list)):
            for k, child in (node.items() if isinstance(node.v, dict) else enumerate(node)):
                if k not in SKIP_KEYS - {'docs[]'}:
                    rest(child)
        elif isinstance(node.v, str) and node.path not in N.used:
            sh.row(node.s())

    sh.head(2, t['general_t'])
    for k in ('level', 'audience', 'goal', 'materials', 'tip', 'closing', 'groupExample'):
        v = T[k]
        sh.row('\n'.join(x.s() for x in v) if isinstance(v.v, list) else v.s())
    sh.head(2, t['tplan'])
    for p in T['plan']:
        sh.row(f'{p["title"].s()}\n{p["text"].s()}', f'{p["from"].v} - {p["to"].v} {t["min"]}')
    sh.head(2, t['care'])
    for x in T['care']:
        sh.row(x.s())
    sh.head(2, t['faq'])
    for f in T['faq']:
        sh.row(f'{f["q"].s()}\n{f["a"].s()}')
    sh.head(2, t['perroom'])
    for n, r in enumerate(L['rooms'], 1):
        for k in ('teacherNote', 'teacherDetail'):
            sh.row(r[k].s(), f'{t["room"]} {n}')
        for x in r['discuss']:
            sh.row(x.s(), f'{t["room"]} {n}')
        for q in r['questions']:
            sh.row(q['sheet'].s(), f'{t["room"]} {n}')
    sh.head(2, t['debrief'])
    for x in L['debrief']:
        sh.row(x.s())
    sh.head(2, t['answers'])
    a = T['answers']
    sh.row(' | '.join(x.s() for x in a['head']))
    for r in a['rows']:
        sh.row(' | '.join(x.s() for x in r))
    sh.row(a['after'].s())
    rest(T)


def shade(cell, fill):
    el = OxmlElement('w:shd')
    el.set(qn('w:val'), 'clear')
    el.set(qn('w:fill'), fill)
    cell._tc.get_or_add_tcPr().append(el)


def flag(row, tag):
    row._tr.get_or_add_trPr().append(OxmlElement(tag))


def table(doc, sh, rows):
    widths = (Cm(1.3), Cm(10.2), Cm(5.9))
    tb = doc.add_table(rows=1, cols=3)
    tb.style = 'Table Grid'
    tb.alignment = WD_TABLE_ALIGNMENT.CENTER
    tb.autofit = False
    for c, w in zip(tb._tbl.tblGrid.findall(qn('w:gridCol')), widths):
        c.set(qn('w:w'), str(int(w.inches * 1440)))
    for c, x in zip(tb.rows[0].cells, (sh.t['nr'], sh.t['text'], sh.t['note'])):
        c.text = ''
        c.paragraphs[0].add_run(x).bold = True
        shade(c, 'E7E6E6')
    flag(tb.rows[0], 'w:tblHeader')
    for label, text in rows:
        sh.n += 1
        r = tb.add_row()
        if len(text) < 900:
            flag(r, 'w:cantSplit')
        r.cells[0].text = str(sh.n)
        p = r.cells[1].paragraphs[0]
        if label:
            run = p.add_run(label + ('' if label.endswith((')', '?', ':')) else ':') + ' ')
            run.italic = True
            run.font.color.rgb = RGBColor(0x55, 0x55, 0x55)
        p.add_run(text)
    for r in tb.rows:
        for c, w in zip(r.cells, widths):
            c.width = w


def page_number(section, word):
    p = section.footer.paragraphs[0]
    p.alignment = 2
    p.add_run(word + ' ')
    f = OxmlElement('w:fldSimple')
    f.set(qn('w:instr'), 'PAGE')
    p._p.append(f)


def build(src, out):
    data = json.load(open(src, encoding='utf-8'))
    lang = 'de' if data.get('lang') == 'de' else 'nl'
    t = W[lang]
    N.used = set()
    L = N(data)
    sh = Sheet(t)
    pupils(sh, L)
    split = len(sh.sections)
    teachers(sh, L)
    pw, tw = sh.words(0, split), sh.words(split, None)

    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    sec.left_margin = sec.right_margin = sec.top_margin = sec.bottom_margin = Cm(1.8)
    for name, size in (('Normal', 11), ('Title', 20), ('Heading 1', 15), ('Heading 2', 13), ('Heading 3', 11)):
        st = doc.styles[name]
        st.font.name, st.font.size = 'Arial', Pt(size)
        fonts = st.element.get_or_add_rPr().get_or_add_rFonts()
        for a in ('w:asciiTheme', 'w:hAnsiTheme', 'w:eastAsiaTheme', 'w:cstheme'):
            fonts.attrib.pop(qn(a), None)
        if name != 'Normal':
            st.paragraph_format.space_before, st.paragraph_format.space_after = Pt(10), Pt(4)
            st.paragraph_format.keep_with_next = True
    doc.styles['Normal'].paragraph_format.space_after = Pt(3)
    lang_el = OxmlElement('w:lang')
    lang_el.set(qn('w:val'), 'de-DE' if lang == 'de' else 'nl-BE')
    doc.styles['Normal'].element.get_or_add_rPr().append(lang_el)
    page_number(sec, t['page'])

    title = data['title']
    doc.add_paragraph(f'{t["title"]}: {title}', style='Title')
    doc.add_heading(t['about'], 2)
    for x in t['intro']:
        doc.add_paragraph(x.format(t=title))
    doc.add_heading(t['time'], 2)
    total = pw + tw
    doc.add_paragraph(t['reading'].format(n=round(total, -2), p=round(pw, -2), d=round(tw, -2), m=int(round(total / 120 / 5) * 5)))
    doc.add_heading(t['qs'], 2)
    for x in t['questions']:
        doc.add_paragraph(x, style='List Number')
        for _ in range(2):
            doc.add_paragraph('_' * 72)
    doc.add_paragraph(t['ret'])

    for i, (level, heading, rows) in enumerate(sh.sections):
        if i in (0, split):
            doc.add_page_break()
            doc.add_heading(t['pupils'] if i == 0 else t['teacher'], 1)
        # a room's own heading has no rows when its documents follow straight away
        if rows or (level == 2 and i + 1 < len(sh.sections) and sh.sections[i + 1][0] == 3 and sh.sections[i + 1][2]):
            doc.add_heading(heading, level)
        if rows:
            table(doc, sh, rows)

    doc.add_page_break()
    doc.add_heading(t['src'], 1)
    for s in data['sources'].values():
        d = '.'.join(reversed(s['checked'].split('-')))
        doc.add_paragraph(f'{clean(s["name"])} ({t["checked"]} {d})', style='List Bullet')
        if s.get('url'):
            p = doc.add_paragraph()
            r = p.add_run(s['url'])
            r.font.size = Pt(8)
            p.paragraph_format.left_indent = Cm(0.65)
    doc.save(out)

    # proof: read the saved file back and look for every string
    norm = lambda s: ' '.join(s.split())
    back = Document(out)
    hay = norm(' '.join([p.text for p in back.paragraphs] + [c.text for tb in back.tables for r in tb.rows for c in r.cells]))
    pupil, teach, skipped = [], [], []
    for path, v in leaves(data):
        if path[0] == 'sources':
            continue
        is_teacher = any(k in TEACHER_KEYS for k in path)
        if technical(path, v):
            skipped.append((path, v))
        else:
            (teach if is_teacher else pupil).append((path, v))
    name = lambda p: '.'.join(map(str, p))
    missing = []
    for kind, lst in (('pupil', pupil), ('teacher', teach)):
        placed = [(p, v) for p, v in lst if p in N.used and norm(clean(v)) in hay]
        print(f'{kind}-facing strings: found {len(lst)}, placed {len(placed)}')
        missing += [(kind, p, v) for p, v in lst if (p, v) not in placed]
    print(f'words: pupil {pw}, teacher {tw}, total {total}')
    # long strings under a skipped key: not lesson text, listed so nothing is hidden
    long_skip = [name(p) for p, v in skipped if len(v) > 15 and 'url' not in p]
    print(f'skipped technical strings longer than 15 characters: {len(long_skip)}')
    for x in long_skip:
        print('  skipped', x)
    short = [m for m in missing if len(m[2]) <= 15]
    print(f'left out: {len(missing)} ({len(short)} of them 15 characters or shorter)')
    for kind, p, v in missing:
        print('  LEFT OUT', kind, name(p), repr(v[:80]))
    return not missing


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sys.exit(0 if build(sys.argv[1], sys.argv[2]) else 1)
