#!/usr/bin/env python3
"""Maakt de motor van de cyclusversie 'Gok, kijk, doe' van Route 18 (concept, structuurproef 20 december 2026).

  python3 maak_motor.py [--basis REF_OF_PAD] [--check]

Basis: de motor van Route 18 v1.3 (standaard de vaste kopie basis/route-18-v13.html.tpl, of een git-ref of een ander pad). Daarop komen motor/cycli.css (in het eerste stijlblok, met de nieuwe sha256 in de CSP) en motor/cycli.js (na het blok van v1.3), plus
een paar haakjes in bestaande regels (HAKEN hieronder). Elk anker moet precies één keer voorkomen, anders stopt het script.
Uit: tools/lesfabriek/src/engine/route-18-cycli.html.tpl. --check: schrijft niets, exit 1 als het bestand afwijkt.
Zo blijft één motor de bron: een fix in route-18.html.tpl komt hier mee door dit script opnieuw te draaien.
"""
import sys, os, re, subprocess, hashlib, base64
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(REPO, 'tools/lesfabriek/src/engine/route-18-cycli.html.tpl')
BASIS_REF = os.path.join(HERE, 'basis', 'route-18-v13.html.tpl')  # vaste kopie van de motor van v1.3 (met de fixes van 20 december 2026), zie basis/BRON.md;
# zo hangt deze les niet af van een andere branch en verandert een merge niets aan route-18/. Nieuwe basis: kopieer het bestand en draai dit script.
JS_AFTER = '  // ===== Route 18 v1.3 end =====\n'
CSS_BEFORE = '/* ===== Route 18 v1.3 end ===== */'

START_OPNIEUW = """  // Pilotafwijking 21: the server keeps pupil events until 6 hours after teacher_start (Code.gs TS_SEC), later ones wait 2 hours for a new start and are then
  // dropped while the laptops hear ok:true. So "same class" after a start of 2 hours ago or more sends the same teacher_start again, for the same Ja code.
  function startAgain() {
    if (T.share !== true || !T.code || now() - T.startAt < 2 * 3600000) return;
    T.startAt = now(); tst.set('startat', T.startAt); tlog('teacher_start', { variant: L.variant || 'basis', rooms: L.rooms.length, lang }); LOG.flush();
  }
"""
HAKEN = [
    ('<meta http-equiv="Content-Security-Policy"', '<meta name="robots" content="noindex, nofollow">\n<meta http-equiv="Content-Security-Policy"'),
    ('<title>@@E18_TITLE@@ · Escape 18</title>', '<title>@@E18_TITLE@@ · Gok, kijk, doe · Escape 18</title>'),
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
     "const bossFix = r => r.bossSec != null ? r.bossSec : Math.max(0, Math.min(bossBase(r), (CY ? (cyBossEnd() - r.t0) / 1000 : LIMIT_MIN * 60) - (r.kastSec || 0))); // cycli: the boss ends with the board's end screen (cyBossEnd)"),
    ("const classEndAt = () => { const r = S.run; if (!r || !r.t0)", "const classEndAt = () => { const r = S.run; if (CY) return cyBossEnd(); /* cycli: no uitloop, the board's end screen; the first play still gets its whole start time */ if (!r || !r.t0)"),
    ("VORM.swipeInit(app, (v, card) => { if (!BOSS.swipe", "VORM.swipeInit(app, (v, card) => { if (CY && S.view === 'mis') return cySwipe(v, card); if (!BOSS.swipe"),
    ("VORM.lineInit(app, (row, bucket) => { if (!bossLive()", "VORM.lineInit(app, (row, bucket) => { if (CY && S.view === 'mis') return cyLineDrop(row, bucket); if (!bossLive()"),
    ("${T.code ? '' : lookLine() + audienceBlock(TP)}", "${CY && !T.ask ? cyTeacherCard() : ''}${T.code ? '' : lookLine() + audienceBlock(TP)}"),
    (": id === 'board' ? `<button class=\"btn ghost small\" data-act=\"proj\">${t('qsToProj')}</button>` : '';",
     ": id === 'board' ? (CY ? `<a class=\"btn ghost small\" href=\"${esc(cyBoardHref())}\" target=\"_blank\" rel=\"noopener\">${esc(CYS.tBoardBtn)}</a>` : `<button class=\"btn ghost small\" data-act=\"proj\">${t('qsToProj')}</button>`) : '';"),
    ("add('plan', '../pilotpakket/route-18-spelleiderskaart.pdf', t('v13QsCard'));", "add('plan', CY ? 'docent-a4.pdf' : '../pilotpakket/route-18-spelleiderskaart.pdf', CY ? CYS.tBoardA4 : t('v13QsCard'));"),
    ("  function v13Clock() {\n", "  function v13Clock() {\n    if (CY) return ''; // cycli: the mission clock in the header, not the class clock\n"),
    ("return i >= 0 && r.digits[i] != null; });", "return i >= 0 && r.digits[i] != null && !(r.cyLock && r.cyLock[i] === 'half'); });"),
    # fixes of 20 Dec 2026 (MUST 3): in this lesson step 1 of the end screen is short, so every pair has sent its feedback before the debrief at 35:00:
    # the goals to tick move to step 2 (after the debrief), the two optional questions of the feedback fold open on a tap
    ("${bossWinCard()}${goals}</div>", "${bossWinCard()}${CY ? '' : goals}</div>"),
    ("<div class=\"v13-col\"><p class=\"note\" id=\"buddy\">", "<div class=\"v13-col\">${CY ? cyGoalsCard(r) : ''}<p class=\"note\" id=\"buddy\">"),
    ("<fieldset class=\"wish\" id=\"hardq\"><legend>${t('hardQ')} <small>${t('hardOpt')}</small></legend><div class=\"wish-opts\" role=\"group\">${HARDS.map(w => `<button class=\"tap wish-tap\" data-act=\"hard\" data-v=\"${w}\" aria-pressed=\"${r.fb.hard === w}\">${esc(t('hards')[w])}</button>`).join('')}</div></fieldset>${wish}\n          <div class=\"row\"><button class=\"btn\" data-act=\"send-pfb\"",
     "${CY ? `<details class=\"cy-more\" id=\"cymore\"${r.fb.hard || r.fb.wish ? ' open' : ''}><summary>${esc(CYS.moreQ)}</summary>` : ''}<fieldset class=\"wish\" id=\"hardq\"><legend>${t('hardQ')} <small>${t('hardOpt')}</small></legend><div class=\"wish-opts\" role=\"group\">${HARDS.map(w => `<button class=\"tap wish-tap\" data-act=\"hard\" data-v=\"${w}\" aria-pressed=\"${r.fb.hard === w}\">${esc(t('hards')[w])}</button>`).join('')}</div></fieldset>${wish}${CY ? '</details>' : ''}\n          <div class=\"row\"><button class=\"btn\" data-act=\"send-pfb\""),
    # MUST 3: the boss ends with the board (cyBossEnd, about 33:30) also on a first play: the start time is the time left, not a fixed minimum
    # grade 74.5 (MUST 2): in this lesson the class code is needed (the start codes come from it): an empty field on the start screen is an error
    ("if (v && !LOG.validCode(v)) { S.klasErr = true; render('#klas', true); return; }", "if ((v && !LOG.validCode(v)) || (CY && !v)) { S.klasErr = true; render('#klas', true); return; }"),
    ("    const start = first ? fix : Math.max(0, Math.min(fix, room));", "    const start = first && !CY ? fix : Math.max(0, Math.min(fix, room)); // cycli: never past cyBossEnd"),
    ("deadline: first ? Math.max(classEndAt(), Math.min(t0, fin) + BS.start * 1000) : BS.deadline || classEndAt(),", "deadline: first && !CY ? Math.max(classEndAt(), Math.min(t0, fin) + BS.start * 1000) : BS.deadline || classEndAt(),"),
    # afwijking 18 (24 Dec 2026): the next class never plays under the old class code, and the class code is on the screen of the start and end check.
    # As in Route 18 v1.2 (afwijking 17), but here the teacher works on the board and does not tap Stop: a class code of more than 45 minutes also asks.
    ("  const tst = {\n", "  const tsAt = () => { try { const x = JSON.parse(localStorage.getItem(TS_KEY) || 'null'); return x && Number.isFinite(x.at) ? x.at : 0; } catch (e) { return 0; } }; // cycli: time of the last change of the teacher state, 0 when unknown\n  const tst = {\n"),
    ("  // A class started under Nee before codes carried the choice:", "  // cycli, afwijking 18: the teacher screen opens with a class that is finished (stopped, timer at 00:00, or no change for a whole lesson): ask first\n  const cyOld = () => !!RAW.cycli && !!T.code && tsAt() > 0 && now() - tsAt() > 45 * 60000;\n  T.ask = !!RAW.cycli && !!T.code && (T.stopped || T.left <= 0 || cyOld()); T.askAt = tsAt();\n  T.startAt = Number(tst.get('startat')) || tsAt() || now(); // cycli, afwijking 21: the last teacher_start\n  // A class started under Nee before codes carried the choice:"),
    ("<div class=\"t-top${T.code ? ' started' : ''}\">", "${T.ask ? cyAskBlock() : `<div class=\"t-top${T.code ? ' started' : ''}\">"),
    ("${steps}${start}</section>${timerBlock()}</div>\n", "${steps}${start}</section>${timerBlock()}</div>`}\n"),
    (" + choiceBlock() + `<div class=\"row\"><button class=\"btn ghost small\" data-act=\"t-new\">${t('newCode')}</button></div>` : ", " + choiceBlock() + (CY ? '' /* cyNextBlock has it */ : `<div class=\"row\"><button class=\"btn ghost small\" data-act=\"t-new\">${t('newCode')}</button></div>`) : "),
    ("<div class=\"p-main\"><section class=\"t-timer p-timer", "${T.ask ? cyAskBlock() : `<div class=\"p-main\"><section class=\"t-timer p-timer"),
    ("</ol></section></div>\n      <div id=\"pprob\"", "</ol></section></div>`}\n      <div id=\"pprob\""),
    ("    else if (act === 't-new') { resReset(); T.code = '';", "    else if (act === 't-same') { T.ask = false; startAgain(); saveT(); render(T.stopped ? '#tstoph' : 'h1'); }\n    else if (act === 't-new') { resReset(); T.ask = false; tst.set('startat', null); if (S.view === 'proj') S.view = 'teacher'; T.code = '';"),
    # afwijking 21 (25 Dec 2026): "Dezelfde klas" long after Start (the day before, or in the morning) sends the same teacher_start again, as in Route 18 v1.2
    ("    else if (act === 't-start') teacherStart();\n", "    else if (act === 't-start') { teacherStart(); T.startAt = now(); tst.set('startat', T.startAt); }\n"),
    ("  function teacherStart() {\n", START_OPNIEUW + "  function teacherStart() {\n"),
    ("saveT(); render('#shareq', true); } // R10", "saveT(); render('#shareq', true); if (CY) { const q = document.getElementById('tshare'); if (q) q.scrollIntoView({ block: 'center' }); } } // cycli: the question Ja or Nee stands below the board card; R10"),
    ("return `<header class=\"top\">${brand()}</header>\n      <section class=\"esc-a\"><p class=\"eyebrow\">${phase === 'start'", "return `<header class=\"top\">${brand()}${CY ? cyKlasTag() : ''}</header>\n      <section class=\"esc-a\"><p class=\"eyebrow\">${phase === 'start'"),
    ("  var SKIP = '.e18-ra,", "  var SKIP = '.e18-ra,.cy-klastag,"),
    # afwijking 19 (24 Dec 2026): a click in the first 400 ms after a new pupil screen does nothing, as in Route 18 v1.2 (afwijking 17, part 2)
    ("if (v === 'boss') bossSave(); if (v === 'win') endSave();\n    resSync();\n", "if (v === 'boss') bossSave(); if (v === 'win') endSave();\n    resSync(); if (!keepScroll) screenAt = performance.now(); // see REST_MS\n"),
    ("  let fbAt = 0; // L-DOUBLETAP", "  // cycli, afwijking 19: the second tap of a double tap must not choose an answer on the screen that just came. An update of the same screen (render with\n  // keepScroll, e.g. the next card) starts no new rest. performance.now() never jumps with the clock of the laptop. E18_REST_MS is for the test suite.\n  const REST_MS = (typeof window.E18_REST_MS === 'number' && window.E18_REST_MS >= 0) ? window.E18_REST_MS : 400;\n  let screenAt = 0;\n  const resting = () => CY && !!S.run && !['start', 'teacher', 'proj'].includes(S.view) && performance.now() - screenAt < REST_MS;\n  let fbAt = 0; // L-DOUBLETAP"),
    ("  // ----- events -----\n", "  // ----- events -----\n  app.addEventListener('click', e => { if (resting()) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); // cycli, see REST_MS\n"),
]


def basis(ref):
    if os.path.exists(ref):
        return open(ref, encoding='utf-8').read(), os.path.relpath(ref, REPO)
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
