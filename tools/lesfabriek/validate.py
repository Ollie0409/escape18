#!/usr/bin/env python3
"""validate.py <lesson.json> [...]: static checks for new Escape 18 lessons. Exit 1 on ERROR."""
import sys, json, re, glob, os, datetime
F = os.path.dirname(os.path.abspath(__file__))
EXAMPLE = json.load(open(f'{F}/src/lesdata/nu-kopen-later-betalen.json', encoding='utf-8'))
BRIEF_CODES = {'2797','5423','3521','2783','2331','4825','2824','9623','4379','4029','2073','2348','3231'}
DOCKEYS = {'listing': {'facts','kind','lines','note','plain','price','site','title','type'},
           'chat': {'kind','messages','name','note','plain','selfName','sub','type'},
           'letter': {'from','greeting','kind','lines','note','place','plain','sign','type'},
           'table': {'from','head','kind','note','plain','rows','title','type'},
           'contract': {'articles','note','parties','plain','title','type'}}
QKEYS = {'id','short','type','docs','prompt','legend','options','correct','pointTo','retry','hint','explain','sources','situ','unit','sourceNone','keepOrder',
         # Route 18 v1.2 (pilotafwijking 4): puzzle forms sort and spot, the task line, the consequence after a wrong answer, chat messages after the
         # right answer, the bonus flag, the layout of a sort puzzle, the document head of a spot puzzle and the readable key for the answer sheet
         'task','consequence','after','afterLabel','bonus','buckets','items','layout','lines','head','sheet',
         # Route 18 v1.2 (A14) and Verzekerd v1.2 (concept-afwijking 8): the worked example above a puzzle
         'example',
         # Route 18 v1.3 and the Flemish demos (23 Dec 2026): the level of a puzzle and "probeer het eerst zonder" (rules folded)
         'level','recallFirst'}
for _k in DOCKEYS.values(): _k.add('tab')  # v1.3: the short name of a document on its tab
ORDER_RE = re.compile(r'\b(beide|allebei|geen van|bovenstaande|optie)\b', re.I)
MONTHS = {'januari':1,'februari':2,'maart':3,'april':4,'mei':5,'juni':6,'juli':7,'augustus':8,'september':9,'oktober':10,'november':11,'december':12}
WD = ['maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag']
DATE_RE = re.compile(r'\b(maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)\s+(\d{1,2})\s+(' + '|'.join(MONTHS) + r')(?:\s+(\d{4}))?', re.I)

def existing_codes(own=None):
    c = set()
    for f in [g for g in glob.glob(f'{F}/src/lesdata/*.json') if '__' not in os.path.basename(g)]:
        d = json.load(open(f, encoding='utf-8'))
        if d.get('slug') == own: continue
        L = d; c.add(''.join(next(str(r['digit']) for r in L['rooms'] if r['id'] == i) for i in L['kast']['order']) if L.get('kast') else ''.join(str(r['digit']) for r in L['rooms']))
    return c

def used_codes(own):
    slugs = {json.load(open(f, encoding='utf-8')).get('slug') for f in [g for g in glob.glob(f'{F}/src/lesdata/*.json') if '__' not in os.path.basename(g)]}
    c = existing_codes(own)
    if own not in slugs: c |= BRIEF_CODES
    return c

def words(t): return re.findall(r"\S+", t)
def fw(t):
    w = t.lower().split(); return w[0].strip('.,:;!?"\'') if w else ''
def sentences(t): return [x for x in re.split(r'(?<=[.!?:;])\s+', t.strip()) if x]

def walk_strings(o, path=''):
    if isinstance(o, str): yield path, o
    elif isinstance(o, dict):
        for k, v in o.items(): yield from walk_strings(v, f'{path}.{k}')
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from walk_strings(v, f'{path}[{i}]')

def line_ids(doc):
    t = doc.get('type'); ids = set()
    for key in ('lines','facts','messages','articles','rows'):
        for l in doc.get(key, []) or []:
            if isinstance(l, list) and l and isinstance(l[0], str): ids.add(l[0])
    return ids

def option_checks(opts, correct, label, add, multi=False):
    """option-shape rules; add(level,msg)"""
    d = {o[0]: o[1] for o in opts}
    cs = correct if isinstance(correct, list) else [correct]
    for c in cs:
        if c not in d: add('ERROR', f'{label}: correct option {c!r} not in options'); return
    if len(opts) not in (3, 4, 5) or (len(opts) == 5 and not label.startswith('room')): add('ERROR', f'{label}: {len(opts)} options (need 3 or 4)')
    letters = [o[0] for o in opts]
    if len(set(letters)) != len(letters): add('ERROR', f'{label}: duplicate option letters')
    for l, t in d.items():
        if len(words(t)) > 10 and l in cs: add('ERROR', f'{label}: correct option has more than 10 words')
        elif len(words(t)) > 10: add('WARN', f'{label}: option {l} has more than 10 words')
        if ORDER_RE.search(t): add('ERROR', f'{label}: order word in option {l}')
    if multi: return
    c = cs[0]; ct = d[c]
    others = [t for l, t in d.items() if l != c]
    if all(len(ct) > len(t) for t in others): add('ERROR', f'{label}: correct option is strictly the longest ({len(ct)} chars)')
    if all(fw(t) != fw(ct) for t in others): add('ERROR', f'{label}: correct option is the only one starting with {fw(ct)!r}')

def validate(path):
    msgs = []
    def add(level, msg): msgs.append((level, msg))
    try:
        raw = open(path, encoding='utf-8').read(); L = json.loads(raw)
    except Exception as e:
        return [('ERROR', f'cannot read JSON: {e}')]
    # dashes
    for ch, name in (('—', 'em dash'), ('–', 'en dash')):
        if ch in raw: add('ERROR', f'{name} found ({raw.count(ch)}x), e.g. near: ' + raw[max(0, raw.index(ch)-30):raw.index(ch)+20].replace('\n', ' '))
    # top-level keys
    ek = set(EXAMPLE); lk = set(L)
    if ek - lk: add('ERROR', f'missing top-level keys: {sorted(ek-lk)}')
    if lk - ek: add('WARN', f'extra top-level keys: {sorted(lk-ek)}')
    if L.get('slug') and os.path.basename(path)[:-5] != L['slug'] and not os.path.basename(path).endswith('.json'): pass
    if L.get('minutes') != 22: add('WARN', f"minutes is {L.get('minutes')}, brief says 22")
    if L.get('variant') != 'basis': add('WARN', f"variant is {L.get('variant')!r}, brief says 'basis'")
    if L.get('checked') != '2026-11-19': add('WARN', f"checked is {L.get('checked')!r}")
    if not re.match(r'^\d{4}-\d\d-\d\d$', str(L.get('validUntil', ''))): add('ERROR', 'validUntil not YYYY-MM-DD')
    # rooms
    rooms = L.get('rooms', [])
    if len(rooms) != 4: add('ERROR', f'{len(rooms)} rooms (need 4)')
    ekr = set(EXAMPLE['rooms'][0])
    qids = []; used_sources = set(); digits = []; room_ids = []
    for ri, r in enumerate(rooms, 1):
        rl = f'room {ri} ({r.get("id")})'
        room_ids.append(r.get('id'))
        REQ = {'id','title','intro','docs','questions','clue','digit'}
        if REQ - set(r): add('ERROR', f'{rl}: missing keys {sorted(REQ-set(r))}')
        if (ekr - REQ) - set(r): add('WARN', f'{rl}: missing optional keys {sorted((ekr-REQ)-set(r))}')
        if set(r) - ekr: add('WARN', f'{rl}: extra keys {sorted(set(r)-ekr)}')
        qs = r.get('questions', [])
        if len(qs) != 3: add('ERROR', f'{rl}: {len(qs)} questions (need 3)')
        d = r.get('digit')
        if not (isinstance(d, str) and re.fullmatch(r'[0-9]', d)): add('ERROR', f'{rl}: digit must be a single-digit string, got {d!r}')
        else: digits.append(d)
        docs = r.get('docs', {})
        docids = set(docs)
        lines = {k: line_ids(v) for k, v in docs.items()}
        rule_ids = {l[0] for l in (r.get('rules') or {}).get('lines', [])}
        for k, v in docs.items():
            t = v.get('type')
            if t not in DOCKEYS: add('ERROR', f'{rl}: doc {k} unknown type {t!r}')
            else:
                bad = set(v) - DOCKEYS[t]
                if bad: add('ERROR', f'{rl}: doc {k} ({t}) has unknown keys {sorted(bad)}')
        for c in r.get('clueDocs', []) or []:
            if c != 'rules' and c not in docids: add('ERROR', f'{rl}: clueDocs {c!r} not in room docs')
            if c == 'rules' and not rule_ids: add('ERROR', f'{rl}: clueDocs has rules but room has no rules')
        def check_point(p, ql):
            if isinstance(p, list):
                for x in p: check_point(x, ql)
                return
            if not isinstance(p, dict) or not p: add('ERROR', f'{ql}: pointTo empty or not an object'); return
            for rid in ([p['rule']] if 'rule' in p else []) + list(p.get('rules', [])):
                if rid not in rule_ids: add('ERROR', f'{ql}: pointTo rule {rid!r} not in room rules {sorted(rule_ids)}')
            if 'doc' in p:
                if p['doc'] not in docids: add('ERROR', f'{ql}: pointTo doc {p["doc"]!r} not in room docs')
                else:
                    for lid in ([p['line']] if 'line' in p else []) + list(p.get('lines', [])):
                        if lid not in lines[p['doc']]: add('ERROR', f'{ql}: pointTo line {lid!r} not in doc {p["doc"]}')
            if not ({'rule','rules','doc','plain','situ','intro'} & set(p)): add('ERROR', f'{ql}: pointTo has no known target key {sorted(p)}')
        for q in qs:
            ql = f'{rl} q {q.get("id")}'
            qids.append(q.get('id'))
            bad = set(q) - QKEYS
            if bad: add('ERROR', f'{ql}: unknown question keys {sorted(bad)}')
            for k in ('id','type','docs','prompt','correct','pointTo','retry','hint','explain'):
                if k not in q: add('ERROR', f'{ql}: missing {k}')
            for dd in q.get('docs', []):
                if dd not in docids: add('ERROR', f'{ql}: doc {dd!r} not in room docs')
            t = q.get('type')
            if t in ('single', 'multi'):
                opts = q.get('options', [])
                if not opts: add('ERROR', f'{ql}: no options')
                else:
                    if not all(isinstance(o, list) and len(o) == 2 for o in opts): add('ERROR', f'{ql}: options must be [letter, text]')
                    else:
                        if t == 'single':
                            if not isinstance(q.get('correct'), str): add('ERROR', f'{ql}: single needs correct as a letter')
                            else: option_checks(opts, q['correct'], ql, add)
                        else:
                            if not (isinstance(q.get('correct'), list) and len(q['correct']) >= 2): add('ERROR', f'{ql}: multi needs correct as a list of 2 or more letters')
                            else: option_checks(opts, q['correct'], ql, add, multi=True)
                            if 'legend' not in q: add('WARN', f'{ql}: multi without legend')
            elif t == 'sort':  # Route 18 v1.2: every item into one bucket
                B = [b[0] for b in q.get('buckets', [])]; I = [i[0] for i in q.get('items', [])]; C = q.get('correct', {})
                if not 2 <= len(B) <= 4: add('ERROR', f'{ql}: sort needs 2 to 4 buckets')
                if not 3 <= len(I) <= 8: add('ERROR', f'{ql}: sort needs 3 to 8 items')
                if not isinstance(C, dict) or set(C) != set(I) or any(v not in B for v in C.values()): add('ERROR', f'{ql}: sort correct must give every item one bucket')
                elif len(set(C.values())) < 2: add('ERROR', f'{ql}: sort with every item in one bucket')
                if not q.get('task'): add('ERROR', f'{ql}: sort without task')
            elif t == 'spot':  # Route 18 v1.2: tap the wrong lines; the task says how many
                I = [i[0] for i in q.get('lines', [])]; C = q.get('correct', [])
                if not 4 <= len(I) <= 8: add('ERROR', f'{ql}: spot needs 4 to 8 lines')
                if not (isinstance(C, list) and C and set(C) <= set(I) and len(C) < len(I)): add('ERROR', f'{ql}: spot correct must be some of the lines')
                elif not re.search(r'\b' + str(len(C)) + r'\b', q.get('task', '')): add('ERROR', f'{ql}: spot task does not say the number of errors ({len(C)})')
            elif t == 'number':
                if not isinstance(q.get('correct'), (int, float)) or isinstance(q.get('correct'), bool): add('ERROR', f'{ql}: number needs numeric correct')
                if 'unit' not in q: add('ERROR', f'{ql}: number without unit')
                if 'options' in q: add('ERROR', f'{ql}: number with options')
            else: add('ERROR', f'{ql}: unknown type {t!r}')
            check_point(q.get('pointTo'), ql)
            for s in q.get('sources', []) or []: used_sources.add(s)
            if not q.get('sources') and not q.get('sourceNone'): add('WARN', f'{ql}: no sources')
            if not isinstance(q.get('hint', ''), str): add('ERROR', f'{ql}: hint not a string')
            ex = q.get('explain', '')
            if len(sentences(ex)) > 2 or len(words(ex)) > 28:
                add('WARN', f'{ql}: explanation {len(sentences(ex))} sentences / {len(words(ex))} words (max 2 / 28)')
    # unique ids
    if len(set(qids)) != len(qids): add('ERROR', f'duplicate question ids: {sorted({x for x in qids if qids.count(x) > 1})}')
    if len(set(room_ids)) != len(room_ids): add('ERROR', 'duplicate room ids')
    # code
    if len(digits) == 4:
        code = ''.join(digits)
        if code in used_codes(L.get('slug')): add('ERROR', f'code {code} already used by an existing lesson')
        if len(set(code)) == 1: add('ERROR', f'code {code} is 4 equal digits')
    # check A/B
    chk = L.get('check', {})
    for form in ('A', 'B'):
        items = chk.get(form, [])
        core = [it for it in items if not it.get('control')]  # audit 4 Dec block 2: 4 scored items plus at most 1 control item
        if len(core) != 4: add('ERROR', f'check.{form} has {len(core)} scored items (need 4)')
        if len(items) - len(core) > 1: add('ERROR', f'check.{form} has {len(items) - len(core)} control items (max 1)')
        for it in items:
            cl = f'check.{form} {it.get("id")}'
            opts = it.get('options', [])
            if len(opts) not in (3, 4): add('ERROR', f'{cl}: {len(opts)} options (need 3 or 4; audit 4 Dec: 4)')
            if not all(k in it for k in ('id', 'prompt', 'options', 'correct')): add('ERROR', f'{cl}: missing keys'); continue
            option_checks(opts, it['correct'], cl, add)
            if ORDER_RE.search(it['prompt']): add('ERROR', f'{cl}: order word in prompt')
    if set(chk) - {'A', 'B'}: add('WARN', f'check has extra keys {sorted(set(chk)-{"A","B"})}')
    # sources
    src = L.get('sources', {})
    for s in sorted(used_sources):
        if s not in src: add('ERROR', f'source key {s!r} referenced but not in sources')
    for k, v in src.items():
        for f in ('name', 'url', 'checked', 'until'):
            if not v.get(f): add('ERROR', f'source {k}: missing {f}')
        if v.get('url') and not str(v['url']).startswith('https://'): add('ERROR', f'source {k}: url not https')
    for k in src:
        if k not in used_sources: add('WARN', f'source {k} defined but never referenced by a question')
    # teacher
    t = L.get('teacher', {}); et = EXAMPLE['teacher']
    if (set(et) - set(t)) - {'level'}: add('ERROR', f'teacher missing keys {sorted((set(et)-set(t))-{"level"})}')
    if 'level' not in t: add('WARN', 'teacher missing level')
    if set(t) - set(et): add('WARN', f'teacher extra keys {sorted(set(t)-set(et))}')
    if isinstance(t.get('answers'), dict) and set(et['answers']) - set(t['answers']): add('ERROR', f'teacher.answers missing {sorted(set(et["answers"])-set(t["answers"]))}')
    if isinstance(t.get('faq'), list) and not 6 <= len(t['faq']) <= 9: add('WARN', f'teacher.faq has {len(t["faq"])} entries (brief: 6-9)')
    plan = t.get('plan', [])
    if plan:
        esc = next((p for p in plan if p.get('title') == 'Escape' and 'to' in p), None)  # audit 4 Dec block 2: escape 22 minutes
        if not any('at' in p and (not esc or p['at'] == esc['to']) for p in plan): add('ERROR', 'teacher.plan has no stop block at the end of the escape')
        lim = 25 if L.get('v13') else 22  # v1.3 form (four cases with examples): Route 18 and Verzekerd run 24; time model of 23 Dec 2026 (docs/expansie/tijdmodel.md)
        if esc and esc['to'] - esc['from'] > lim: add('ERROR', f"escape is {esc['to'] - esc['from']} minutes (limit: {lim})")
        cov = set()
        for p in plan:
            if 'from' in p: cov |= set(range(p['from'], p['to']))
        miss = sorted(set(range(0, 45)) - cov)
        if miss: add('WARN', f'teacher.plan does not cover minutes {miss[0]}..{miss[-1]} ({len(miss)} missing)')
    g = t.get('goal', '')
    if not re.search(r'LOB|loopbaan|burgerschap', g, re.I): add('WARN', 'teacher.goal does not name LOB or burgerschap')
    # slip
    sl = L.get('slip', {})
    for k in EXAMPLE['slip']:
        if k not in sl: add('ERROR', f'slip missing {k}')
    if 'Dit is van jou' not in sl.get('intro', ''): add('WARN', 'slip.intro does not start with "Dit is van jou"')
    # dates
    for p, s in walk_strings(L):
        for m in DATE_RE.finditer(s):
            wd, day, mon, yr = m.group(1).lower(), int(m.group(2)), MONTHS[m.group(3).lower()], int(m.group(4) or 2027)
            try: real = WD[datetime.date(yr, mon, day).weekday()]
            except ValueError: add('ERROR', f'invalid date {m.group(0)!r} at {p}'); continue
            if real != wd: add('ERROR' if m.group(4) else 'WARN', f'wrong weekday: {m.group(0)!r} is a {real} (at {p})' + ('' if m.group(4) else ' [no year given, assumed 2027]'))
    # pupil text: order words, long sentences
    pupil = {k: v for k, v in L.items() if k in ('fictional', 'lead', 'rooms', 'check', 'debrief', 'plan', 'slip')}
    skip = ('teacherNote', 'teacherDetail', 'discuss', 'sources', 'plain')
    for p, s in walk_strings(pupil):
        if any(x in p for x in skip): continue
        if p.startswith('.rooms') and ORDER_RE.search(s): add('ERROR' if re.search(r'\.(options|prompt)', p) else 'WARN', f'order word in {p}: {s[:60]!r}')
        if p.endswith('.url'): continue
        if re.search(r'\.(id|digit|type|kind|slug)$', p): continue
        for sen in sentences(s):
            if len(words(sen)) > 15: add('WARN', f'sentence {len(words(sen))} words at {p}: {sen[:70]!r}')
    return msgs

def main():
    paths = sys.argv[1:]
    if not paths: sys.exit(__doc__)
    bad = False
    for p in paths:
        msgs = validate(p)
        e = sum(1 for l, _ in msgs if l == 'ERROR'); w = len(msgs) - e
        print(f'== {p}: {e} errors, {w} warnings')
        for l, m in msgs: print(f'{l}: {m}')
        bad |= e > 0
    sys.exit(1 if bad else 0)

if __name__ == '__main__': main()
