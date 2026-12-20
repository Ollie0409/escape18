#!/usr/bin/env python3
"""Maakt de motor van de cyclusversie 'Gok, kijk, doe' van Route 18 (concept, structuurproef 20 december 2026).

  python3 maak_motor.py [--basis REF_OF_PAD] [--check]

Basis: de motor van Route 18 v1.3 (standaard `git show 21b491a:tools/lesfabriek/src/engine/route-18.html.tpl`, of een
pad). Daarop komen motor/cycli.css (in het eerste stijlblok, met de nieuwe sha256 in de CSP) en motor/cycli.js (na het blok van v1.3), plus
een paar haakjes in bestaande regels (HAKEN hieronder). Elk anker moet precies één keer voorkomen, anders stopt het script.
Uit: tools/lesfabriek/src/engine/route-18-cycli.html.tpl. --check: schrijft niets, exit 1 als het bestand afwijkt.
Zo blijft één motor de bron: een fix in route-18.html.tpl komt hier mee door dit script opnieuw te draaien.
"""
import sys, os, re, subprocess, hashlib, base64
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(REPO, 'tools/lesfabriek/src/engine/route-18-cycli.html.tpl')
BASIS_REF = '21b491a'  # claude/route18-v13 op 20 december 2026 (vast, zodat --check niet verschuift; nieuwe basis: --basis origin/claude/route18-v13)
JS_AFTER = '  // ===== Route 18 v1.3 end =====\n'
CSS_BEFORE = '/* ===== Route 18 v1.3 end ===== */'

HAKEN = [
    ('<meta http-equiv="Content-Security-Policy"', '<meta name="robots" content="noindex, nofollow">\n<meta http-equiv="Content-Security-Policy"'),
    ('<title>@@E18_TITLE@@ · Escape 18</title>', '<title>@@E18_TITLE@@ · Gok, kijk, doe (concept) · Escape 18</title>'),
    ("const ESCAPE_VIEWS = ['intro', 'q', 'clue', 'lock', 'pro'];", "const ESCAPE_VIEWS = ['intro', 'q', 'clue', 'lock', 'pro', 'brief', 'mis']; // cycli: brief and mis"),
    ("const SAVE_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro'];", "const SAVE_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro', 'brief', 'mis'];"),
    ("+ (RAW.v13 ? '/v13' : '');", "+ (RAW.v13 ? '/v13' : '') + (RAW.cycli ? '/cycli' : '');"),
    ("if ((d.view === 'q' && !r.q) || (d.view === 'clue' && !r.clue) || (d.view === 'check' && !RAW.check)) continue;",
     "if ((d.view === 'q' && !r.q) || (d.view === 'clue' && !r.clue) || (d.view === 'check' && !RAW.check)) continue;\n      if ((d.view === 'brief' || d.view === 'mis') && !(r.cy && Array.isArray(r.cyLock))) continue; // cycli"),
    ("    if (d.view === 'check') return d.phase === 'start'", "    if (d.view === 'brief' || d.view === 'mis') return t('resumeAtRoom', r.ri + 1, R.title); // cycli\n    if (d.view === 'check') return d.phase === 'start'"),
    ("const MID_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro', 'boss'];", "const MID_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro', 'boss', 'brief', 'mis'];"),
    ("const FOCUS = { intro: '#rt', q: '#qp', clue: '#ct', lock: '#d0', pro: '#proh' };", "const FOCUS = { intro: '#rt', q: '#qp', clue: '#ct', lock: '#d0', pro: '#proh', brief: '#cyh2', mis: '#cyh' };"),
    ("const r = S.run; if (r.clue) r.clue.gate = false;", "const r = S.run; if (r.clue) r.clue.gate = false; if (r.cy) r.cy.peek = false;"),
    ("if (phase === 'start') { if (V12) { r.t0 = now(); S.view = 'pro'; render('#proh'); } else enterRoom(0); } else finish();",
     "if (phase === 'start' && CY) cyAfterStart(); else if (phase === 'start') { if (V12) { r.t0 = now(); S.view = 'pro'; render('#proh'); } else enterRoom(0); } else finish();"),
    ("const html = v === 'start' ? viewStart()", "const html = v === 'brief' ? cyBriefView() : v === 'mis' ? cyMisView() : v === 'start' ? viewStart()"),
    ("    if (V13) v13After(v);\n", "    if (V13) v13After(v);\n    if (CY) cyPost(v);\n"),
    ("    if (r && r.t0 && ESCAPE_VIEWS.includes(S.view)) {\n      const left = v13Left()", "    if (r && r.t0 && ESCAPE_VIEWS.includes(S.view) && !CY) { // cycli: the mission clock, not the class clock\n      const left = v13Left()"),
    ("    if (S.run && S.run.t0 && ESCAPE_VIEWS.includes(S.view)) {", "    if (S.run && S.run.t0 && ESCAPE_VIEWS.includes(S.view) && !CY) {"),
    ("const bossFix = r => r.bossSec != null ? r.bossSec : Math.max(0, Math.min(bossBase(r), LIMIT_MIN * 60 - (r.kastSec || 0)));",
     "const bossFix = r => r.bossSec != null ? r.bossSec : Math.max(0, Math.min(bossBase(r), (CY ? CY_BOSS_MIN : LIMIT_MIN) * 60 - (r.kastSec || 0))); // cycli: the class time for the boss ends CY_BOSS_MIN after the start check"),
    ("const classEndAt = () => { const r = S.run; if (!r || !r.t0)", "const classEndAt = () => { const r = S.run; if (CY) return r && r.t0 ? r.t0 + CY_BOSS_MIN * 60000 : now() + 600000; /* cycli: no uitloop; the first play still gets its whole start time */ if (!r || !r.t0)"),
    ("VORM.swipeInit(app, (v, card) => { if (!BOSS.swipe", "VORM.swipeInit(app, (v, card) => { if (CY && S.view === 'mis') return cySwipe(v, card); if (!BOSS.swipe"),
    ("VORM.lineInit(app, (row, bucket) => { if (!bossLive()", "VORM.lineInit(app, (row, bucket) => { if (CY && S.view === 'mis') return cyLineDrop(row, bucket); if (!bossLive()"),
    ("${T.code ? '' : lookLine() + audienceBlock(TP)}", "${CY ? cyTeacherCard() : ''}${T.code ? '' : lookLine() + audienceBlock(TP)}"),
    (": id === 'board' ? `<button class=\"btn ghost small\" data-act=\"proj\">${t('qsToProj')}</button>` : '';",
     ": id === 'board' ? (CY ? `<a class=\"btn ghost small\" href=\"${esc(cyBoardHref())}\" target=\"_blank\" rel=\"noopener\">${esc(CYS.tBoardBtn)}</a>` : `<button class=\"btn ghost small\" data-act=\"proj\">${t('qsToProj')}</button>`) : '';"),
    ("add('plan', '../pilotpakket/route-18-spelleiderskaart.pdf', t('v13QsCard'));", "add('plan', CY ? 'docent-a4.pdf' : '../pilotpakket/route-18-spelleiderskaart.pdf', CY ? CYS.tBoardA4 : t('v13QsCard'));"),
    ("  function v13Clock() {\n", "  function v13Clock() {\n    if (CY) return ''; // cycli: the mission clock in the header, not the class clock\n"),
    ("return i >= 0 && r.digits[i] != null; });", "return i >= 0 && r.digits[i] != null && !(r.cyLock && r.cyLock[i] === 'half'); });"),
]


def basis(ref):
    if os.path.exists(ref):
        return open(ref, encoding='utf-8').read(), ref
    raw = subprocess.check_output(['git', 'show', f'{ref}:tools/lesfabriek/src/engine/route-18.html.tpl'], cwd=REPO).decode('utf-8')
    sha = subprocess.check_output(['git', 'rev-parse', '--short', ref], cwd=REPO).decode().strip()
    return raw, f'{ref} ({sha})'


def style_hash(body):
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


def first_style(s):
    m = re.search(r'<style>(.*?)</style>', s, re.S)
    return m.group(1)


def maak(ref):
    s, waar = basis(ref)
    old_h = style_hash(first_style(s))
    if old_h not in s:
        raise SystemExit(f'CSP heeft de hash van het eerste stijlblok niet ({old_h})')
    for a, b in HAKEN:
        n = s.count(a)
        if n != 1:
            raise SystemExit(f'anker {n}x gevonden (moet 1x): {a[:90]}')
        s = s.replace(a, b)
    css = open(os.path.join(HERE, 'motor', 'cycli.css'), encoding='utf-8').read().rstrip('\n')
    js = open(os.path.join(HERE, 'motor', 'cycli.js'), encoding='utf-8').read()
    for a in (CSS_BEFORE, JS_AFTER):
        if s.count(a) != 1:
            raise SystemExit(f'anker niet precies 1x: {a!r}')
    s = s.replace(CSS_BEFORE, CSS_BEFORE + '\n' + css)
    s = s.replace(JS_AFTER, JS_AFTER + js)
    s = s.replace(old_h, style_hash(first_style(s)))
    head = f'<!-- Route 18 cycli (concept): gemaakt door tools/structuur-proef/maak_motor.py uit {waar} + motor/cycli.css + motor/cycli.js. Niet met de hand wijzigen. -->\n'
    return s.replace('<!doctype html>\n', '<!doctype html>\n' + head, 1)


def main(a):
    ref = a[a.index('--basis') + 1] if '--basis' in a else BASIS_REF
    s = maak(ref)
    if '--check' in a:
        same = os.path.exists(OUT) and open(OUT, encoding='utf-8').read() == s
        print('route-18-cycli.html.tpl', 'gelijk' if same else 'NIET gelijk aan wat maak_motor.py maakt')
        return 0 if same else 1
    open(OUT, 'w', encoding='utf-8').write(s)
    print(f'geschreven: {os.path.relpath(OUT, REPO)} ({len(s.splitlines())} regels, {len(HAKEN)} haken)')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
