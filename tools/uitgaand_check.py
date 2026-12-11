#!/usr/bin/env python3
"""Escape 18: check on outgoing text (mails, letters, applications, site pages) before it is sent or published.

Looks for three kinds of hits and prints one line per hit: file, line, hit, rule.
  1. effect claims: words like bewezen, effectief, werkt aantoonbaar, garandeert, keurmerk, erkend, gegarandeerd (and similar
     Dutch and English forms). A claim with a negation just before it ("niet bewezen", "no proof") is shown as NOTE, because
     saying that something is not proven is allowed; check the sentence. The charter rule: no effect claim before the report.
  2. em dashes and en dashes (U+2014, U+2013). House style: use a comma, a colon or a full stop.
  3. school names, read at run time from the name lists you pass with --namen. No school name is stored in this repository.

Usage:
  python3 tools/uitgaand_check.py FILE_OR_DIR [FILE_OR_DIR ...] [--namen LIST ...] [--ext .md,.txt,.html,.eml,.docx.txt]
  python3 tools/uitgaand_check.py reports/aanvragen mails/ --namen /home/claude/schoolreis/lopende-pilots.md \\
      --namen /home/claude/print/codes.csv

  FILE_OR_DIR    text files, or folders that are searched recursively (default extensions: .md .txt .html .htm .eml .csv .tex).
  --namen LIST   path of a name list, may be given more than once. The type follows from the extension:
                   .csv   the column "naam" is read (change the column with --kolom);
                   .md    the headings of level 2 and 3 of the form "## Name (details)" give the name before the bracket
                          (lopende-pilots.md); headings without a bracket are skipped;
                   other  one name per line (lines starting with # are skipped).
                 Names of 5 or more characters match case-insensitively as whole words; shorter names (RGO) match only in
                 the same case. Besides the full name the script also checks the first word of a name when that word has 6 or
                 more letters, is not a common school word and starts at most 3 names (so "Calandlyceum" is found when the
                 list says "Calandlyceum voor Gymnasium ..."). Turn that off with --geen-korte-vorm.
  --geen-korte-vorm   check full names only.
  --kolom NAME   column of a CSV name list (default: naam).
  --html-tekst   for .html files: ignore tags, scripts and styles, so only the visible text is checked (line numbers stay).

Exit code: 0 when there is no hit, 1 when there is at least one hit (NOTE lines alone do not count), 2 on a usage error.
Without --namen the school name check is skipped and the output says so. Lists and hits stay on your own machine; the script
never prints the whole list.

Test: python3 tools/uitgaand_check.py --test   (runs the unit tests with a fake list)"""
import sys, os, re, csv, argparse, io, unicodedata

EXT = ('.md', '.txt', '.html', '.htm', '.eml', '.csv', '.tex')
DASH_RE = re.compile('[\u2013\u2014]')

# (regex, rule label). Case-insensitive, matched on word starts. Dutch first, then English.
CLAIMS = [
    (r'\bbewezen\b', 'effectclaim: bewezen'),
    (r'\bbewijsbaar\w*', 'effectclaim: bewijsbaar'),
    (r'\bbewijst\b', 'effectclaim: bewijst'),
    (r'\bonomstotelijk\w*', 'effectclaim: onomstotelijk'),
    (r'\bwetenschappelijk (?:bewezen|aangetoond|vastgesteld)', 'effectclaim: wetenschappelijk bewezen'),
    (r'\baangetoond\b', 'effectclaim: aangetoond'),
    (r'\bwerkt aantoonbaar\b', 'effectclaim: werkt aantoonbaar'),
    (r'\baantoonbaar(?:e|er)?\b', 'effectclaim: aantoonbaar'),
    (r'\beffectie?f\b|\beffectieve\w*|\beffectiviteit\w*', 'effectclaim: effectief'),
    (r'\bdoeltreffend\w*', 'effectclaim: doeltreffend'),
    (r'\bgarandeer\w*|\bgegarandeerd\w*|\bgarantie\w*', 'garantie: garandeert, gegarandeerd'),
    (r'\bresultaatgarantie\b', 'garantie: resultaatgarantie'),
    (r'\bkeurmerk\w*', 'keurmerk'),
    (r'\bgecertificeerd\w*|\bgeaccrediteerd\w*|\bgoedgekeurd door\b', 'keurmerk: gecertificeerd, goedgekeurd door'),
    (r'\berkend\w*|\berkenning\b', 'erkend'),
    (r'\bproven\b|\bprovenly\b|\bproves\b', 'effect claim (EN): proven'),
    (r'\bdemonstrabl[ey]\b|\bdemonstrated to\b', 'effect claim (EN): demonstrably'),
    (r'\beffective(?:ness|ly)?\b|\befficacy\b|\befficacious\b', 'effect claim (EN): effective'),
    (r'\bguarantee[sd]?\b|\bguaranteeing\b', 'guarantee (EN)'),
    (r'\bcertified\b|\baccredited\b|\bapproved by\b|\bendorsed by\b|\bofficially recogni[sz]ed\b|\brecogni[sz]ed by\b', 'keurmerk (EN): certified, recognised'),
    (r'\bevidence[- ]based\b|\bscientifically (?:proven|validated)\b', 'effect claim (EN): evidence-based'),
]
CLAIM_RES = [(re.compile(p, re.I), label) for p, label in CLAIMS]
NEG_RE = re.compile(r'(?:\bniet\b|\bgeen\b|\bnog niet\b|\bnooit\b|\bzonder\b|\bnot\b|\bno\b|\bnever\b|\bwithout\b|\bn\'t\b)(?:\W+\w+){0,2}\W*$', re.I)

GENERIC_FIRST = set('''stichting openbare scholengemeenschap christelijk christelijke scholengroep montessori regionale vrije
stedelijk gymnasium voortgezet lyceum onderwijsgroep gemeentelijk openbaar gereformeerde meerscholen rooms unie vereniging
vakcollege oranje praktijkonderwijs voortgezet onderwijs school scholen college'''.split())


def norm(s):
    return unicodedata.normalize('NFC', s)


def read_names(path, kolom='naam'):
    names = []
    low = path.lower()
    if low.endswith('.csv'):
        with open(path, encoding='utf-8-sig', newline='') as f:
            rd = csv.DictReader(f)
            if kolom not in (rd.fieldnames or []):
                raise SystemExit('uitgaand_check: column "%s" not in %s' % (kolom, os.path.basename(path)))
            for r in rd:
                v = (r.get(kolom) or '').strip()
                if v:
                    names.append(norm(v))
    elif low.endswith('.md'):
        with open(path, encoding='utf-8') as f:
            for line in f:
                m = re.match(r'^#{2,3}\s+([^(#\n]+?)\s*\(', line)
                if m:
                    names.append(norm(m.group(1).strip()))
    else:
        with open(path, encoding='utf-8') as f:
            for line in f:
                v = line.strip()
                if v and not v.startswith('#'):
                    names.append(norm(v))
    return names


def build_name_matchers(names, korte_vorm=True):
    """Returns a list of (compiled regex, rule label). Labels never contain the name itself (so the report can be pasted
    in a chat); the hit column shows the text found in the file."""
    seen, out = set(), []
    firsts = {}
    for n in names:
        t = n.split()
        if t:
            firsts[t[0].lower()] = firsts.get(t[0].lower(), 0) + 1

    def add(term, label):
        key = (term.lower() if len(term) >= 5 else term, label)
        if len(term) < 3 or key in seen:
            return
        seen.add(key)
        flags = re.I if len(term) >= 5 else 0
        out.append((re.compile(r'(?<!\w)' + re.escape(term) + r'(?!\w)', flags), label))
    for n in names:
        add(n, 'schoolnaam')
        if korte_vorm:
            w = n.split()[0] if n.split() else ''
            if len(re.sub(r'\W', '', w)) >= 6 and w.lower() not in GENERIC_FIRST and firsts.get(w.lower(), 0) <= 3 and w != n:
                add(w, 'schoolnaam (eerste woord)')
    return out


def visible_text_lines(text):
    """HTML to text with the same line numbers: tags, script and style blocks removed, entities left as they are."""
    def blank(m):
        return re.sub(r'[^\n]', ' ', m.group(0))
    text = re.sub(r'<(script|style)\b.*?</\1>', blank, text, flags=re.S | re.I)
    text = re.sub(r'<!--.*?-->', blank, text, flags=re.S)
    text = re.sub(r'<[^>]*>', blank, text, flags=re.S)
    return text.split('\n')


def check_text(text, name_matchers, html_text=False, fname='<text>'):
    """Yields (file, line_no, hit, rule, level) with level 'HIT' or 'NOTE'."""
    lines = visible_text_lines(text) if html_text else text.split('\n')
    for i, line in enumerate(lines, 1):
        line = norm(line)
        for m in DASH_RE.finditer(line):
            ctx = line[max(0, m.start() - 12):m.end() + 12].strip()
            yield (fname, i, ('em dash' if m.group() == '\u2014' else 'en dash') + ': ' + ctx, 'streepje (gebruik komma, dubbele punt of punt)', 'HIT')
        for rx, label in CLAIM_RES:
            for m in rx.finditer(line):
                before = line[:m.start()]
                neg = bool(NEG_RE.search(before[-40:]))
                yield (fname, i, m.group(0), label + (' [ontkenning ervoor, controleer de zin]' if neg else ''), 'NOTE' if neg else 'HIT')
        for rx, label in name_matchers:
            for m in rx.finditer(line):
                yield (fname, i, m.group(0), label, 'HIT')


def collect(paths, exts):
    files = []
    for p in paths:
        if os.path.isdir(p):
            for root, dirs, fs in os.walk(p):
                dirs[:] = sorted(d for d in dirs if not d.startswith('.') and d != 'node_modules')
                for f in sorted(fs):
                    if f.lower().endswith(exts):
                        files.append(os.path.join(root, f))
        elif os.path.isfile(p):
            files.append(p)
        else:
            raise SystemExit('uitgaand_check: not found: ' + p)
    return files


def run(argv, out=sys.stdout):
    ap = argparse.ArgumentParser(description='Check outgoing text for effect claims, dashes and school names.')
    ap.add_argument('paths', nargs='*')
    ap.add_argument('--namen', action='append', default=[])
    ap.add_argument('--kolom', default='naam')
    ap.add_argument('--ext', default=','.join(EXT))
    ap.add_argument('--geen-korte-vorm', action='store_true')
    ap.add_argument('--html-tekst', action='store_true')
    ap.add_argument('--test', action='store_true')
    a = ap.parse_args(argv)
    if a.test:
        return 0
    if not a.paths:
        ap.print_usage(sys.stderr)
        return 2
    names = []
    for n in a.namen:
        names += read_names(n, a.kolom)
    matchers = build_name_matchers(names, not a.geen_korte_vorm)
    exts = tuple(e if e.startswith('.') else '.' + e for e in a.ext.lower().split(','))
    files = collect(a.paths, exts)
    hits = notes = 0
    out.write('file\tline\thit\trule\n')
    for f in files:
        try:
            with open(f, encoding='utf-8') as fh:
                text = fh.read()
        except UnicodeDecodeError:
            out.write('%s\t0\t(not UTF-8, skipped)\tleesfout\n' % f)
            continue
        for (fn, ln, hit, rule, lvl) in check_text(text, matchers, a.html_tekst and f.lower().endswith(('.html', '.htm')), f):
            out.write('%s\t%d\t%s\t%s%s\n' % (fn, ln, hit, ('NOTE: ' if lvl == 'NOTE' else ''), rule))
            if lvl == 'HIT':
                hits += 1
            else:
                notes += 1
    out.write('# %d files, %d hits, %d notes, %d school names loaded%s\n' % (
        len(files), hits, notes, len(names), '' if a.namen else ' (school name check skipped: no --namen)'))
    return 1 if hits else 0


if __name__ == '__main__':
    if '--test' in sys.argv:
        import unittest
        sys.argv = [sys.argv[0]]
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import test_uitgaand_check
        unittest.main(module=test_uitgaand_check, verbosity=1)
    sys.exit(run(sys.argv[1:]))
