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
MOTOR = ['cycli', 'v11', 'v12']  # motor/<naam>.js en .css, in deze volgorde: het blok van 1.0, dat van versie 1.1 (Doe het nu, laatste 30 seconden) en dat van versie 1.2 (Kort, Gered, klasronde, uitleg bij de fout)

START_OPNIEUW = """  // Pilotafwijking 21: the server keeps pupil events until 6 hours after teacher_start (Code.gs TS_SEC), later ones wait 2 hours for a new start and are then
  // dropped while the laptops hear ok:true. So "same class" after a start of 2 hours ago or more sends the same teacher_start again, for the same Ja code.
  function startAgain() {
    if (T.share !== true || !T.code || now() - T.startAt < 2 * 3600000) return;
    T.startAt = now(); tst.set('startat', T.startAt); tlog('teacher_start', { variant: L.variant || 'basis', rooms: L.rooms.length, lang }); LOG.flush();
  }
"""
HAKEN = [
    ('<meta http-equiv="Content-Security-Policy"', '<meta name="robots" content="noindex, nofollow">\n<meta http-equiv="Content-Security-Policy"'),
    ('<title>@@E18_TITLE@@ · Escape 18</title>', '<title>Gok, kijk, doe · @@E18_TITLE@@ · Escape 18</title>'),
    ("const ESCAPE_VIEWS = ['intro', 'q', 'clue', 'lock', 'pro', 'call'];", "const ESCAPE_VIEWS = ['intro', 'q', 'clue', 'lock', 'pro', 'call', 'brief', 'mis']; // cycli: brief and mis;"),
    ("const SAVE_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro', 'call'];", "const SAVE_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro', 'call', 'brief', 'mis'];"),
    ("+ (RAW.v13 ? '/v13' + (RAW.v13.build || '') : '');", "+ (RAW.v13 ? '/v13' + (RAW.v13.build || '') : '') + (RAW.cycli ? '/' + RAW.lessonVersion : '');"),
    ("|| (d.view === 'call' && !((RAW.rooms[r.ri].v13 || {}).call && r.calls))) continue;",
     "|| (d.view === 'call' && !((RAW.rooms[r.ri].v13 || {}).call && r.calls))) continue;\n      if ((d.view === 'brief' || d.view === 'mis') && !(r.cy && Array.isArray(r.cyLock))) continue; // cycli"),
    ("    if (d.view === 'check') return d.phase === 'start'", "    if (d.view === 'brief' || d.view === 'mis') return t('resumeAtRoom', r.ri + 1, R.title); // cycli\n    if (d.view === 'check') return d.phase === 'start'"),
    ("const MID_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro', 'boss', 'call', 'spoed'];", "const MID_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro', 'boss', 'call', 'spoed', 'brief', 'mis'];"),
    ("const FOCUS = { intro: '#rt', q: '#qp', clue: '#ct', lock: '#d0', pro: '#proh', call: '#callh' };", "const FOCUS = { intro: '#rt', q: '#qp', clue: '#ct', lock: '#d0', pro: '#proh', call: '#callh', brief: '#cyh2', mis: '#cyh' };"),
    ("const r = S.run; if (r.clue) r.clue.gate = false;", "const r = S.run; if (r.clue) r.clue.gate = false; if (r.cy) r.cy.peek = false;"),
    ("if (phase === 'start') { if (V12) { r.t0 = now(); S.view = 'pro'; render('#proh'); } else enterRoom(0); } else finish();",
     "if (phase === 'start' && CY) cyAfterStart(); else if (phase === 'start') { if (V12) { r.t0 = now(); S.view = 'pro'; render('#proh'); } else enterRoom(0); } else finish();"),
    ("const html = v === 'start' ? viewStart()", "const html = v === 'brief' ? cyBriefView() : v === 'mis' ? cyMisView() : v === 'start' ? viewStart()"),
    ("    if (V13) v13After(v);\n", "    if (V13) v13After(v);\n    if (CY) cyPost(v);\n"),
    ("    if (r && r.t0 && ESCAPE_VIEWS.includes(S.view)) {\n      const left = v13Left()", "    if (r && r.t0 && ESCAPE_VIEWS.includes(S.view) && !CY) { // cycli: the mission clock, not the class clock\n      const left = v13Left()"),
    ("    if (S.run && S.run.t0 && ESCAPE_VIEWS.includes(S.view)) {", "    if (S.run && S.run.t0 && ESCAPE_VIEWS.includes(S.view) && !CY) {"),
    ("const bossFix = r => r.bossSec != null ? r.bossSec : Math.max(0, Math.min(bossBase(r), LIMIT_MIN * 60 - (r.kastSec || 0)));",
     "const bossFix = r => r.bossSec != null ? r.bossSec : Math.max(0, Math.min(bossBase(r), (CY ? (cyBossStop() - r.t0) / 1000 : LIMIT_MIN * 60) - (r.kastSec || 0))); // cycli: the boss stops with the board (cyBossStop)"),
    ("again = (BS.deadline || classEndAt()) - now() >= 2 * bossSec('minSec', 30) * 1000;", "again = (BS.deadline || classEndAt()) - now() >= 2 * bossSec('minSec', 30) * 1000 + (CY ? 15000 : 0); // cycli: 15 s to decide, else the second play is refused right after the button"),
    ("const classEndAt = () => { const r = S.run; if (!r || !r.t0)", "const classEndAt = () => { const r = S.run; if (CY) return cyBossStop(); /* cycli: no uitloop, the board's plan; the first play still gets its whole start time */ if (!r || !r.t0)"),
    ("VORM.swipeInit(app, (v, card) => {", "VORM.swipeInit(app, (v, card) => { if (CY && S.view === 'mis') return cySwipe(v, card);"),
    ("VORM.lineInit(app, (row, bucket) => {", "VORM.lineInit(app, (row, bucket) => { if (CY && S.view === 'mis') return cyLineDrop(row, bucket);"),
    ("${T.code ? '' : lookLine() + audienceBlock(TP)}", "${CY && !T.ask ? cyTeacherCard() : ''}${T.code ? '' : lookLine() + audienceBlock(TP)}"),
    (": id === 'board' ? `<button class=\"btn ghost small\" data-act=\"proj\">${t('qsToProj')}</button>` : '';",
     ": id === 'board' ? (CY ? cyBordKnop('btn ghost small') : `<button class=\"btn ghost small\" data-act=\"proj\">${t('qsToProj')}</button>`) : '';"),
    ("add('plan', '../pilotpakket/route-18-spelleiderskaart.pdf', t('v13QsCard'));", "add('plan', CY ? 'docent-a4.pdf' : '../pilotpakket/route-18-spelleiderskaart.pdf', CY ? CYS.tBoardA4 : t('v13QsCard'));"),
    ("  function v13Clock() {\n", "  function v13Clock() {\n    if (CY) return ''; // cycli: the mission clock in the header, not the class clock\n"),
    ("return i >= 0 && r.digits[i] != null; });", "return i >= 0 && r.digits[i] != null && !(r.cyLock && r.cyLock[i] === 'half'); });"),
    # fixes of 20 Dec 2026 (MUST 3): in this lesson step 1 of the end screen is short, so every pair has sent its feedback before the class minute at 35:00:
    # the two optional questions of the feedback fold open on a tap (the goals to tick are on step 2 in the engine itself since 23 Dec 2026)
    ("<fieldset class=\"wish\" id=\"hardq\"><legend>${t('hardQ')} <small>${t('hardOpt')}</small></legend><div class=\"wish-opts\" role=\"group\">${HARDS.map(w => `<button class=\"tap wish-tap\" data-act=\"hard\" data-v=\"${w}\" aria-pressed=\"${r.fb.hard === w}\">${esc(t('hards')[w])}</button>`).join('')}</div></fieldset>${wish}\n          <div class=\"row\"><button class=\"btn\" data-act=\"send-pfb\"",
     "${CY ? `<details class=\"cy-more\" id=\"cymore\"${r.fb.hard || r.fb.wish ? ' open' : ''}><summary>${esc(CYS.moreQ)}</summary>` : ''}<fieldset class=\"wish\" id=\"hardq\"><legend>${t('hardQ')} <small>${t('hardOpt')}</small></legend><div class=\"wish-opts\" role=\"group\">${HARDS.map(w => `<button class=\"tap wish-tap\" data-act=\"hard\" data-v=\"${w}\" aria-pressed=\"${r.fb.hard === w}\">${esc(t('hards')[w])}</button>`).join('')}</div></fieldset>${wish}${CY ? '</details>' : ''}\n          <div class=\"row\"><button class=\"btn\" data-act=\"send-pfb\""),
    # version 1.1: the texts of this lesson also after setLang (a reload or the end screen restored: before, the texts of v1.3 came back)
    ("if (V13) t = v13t(t); L = I.localise(RAW, lang);", "if (V13) t = v13t(t); if (CY) t = cyT11(cyT(t)); L = I.localise(RAW, lang);"),
    # version 1.1: step 3 of the end screen is Doe het nu (motor/v11.js), with the same rules for the own date as v1.3
    (": st === 2 ? v13Step2(r) : v13Step3(r)}", ": st === 2 ? v13Step2(r) : CY && DOE ? cyDoeView(r) : v13Step3(r)}"),
    # version 1.1: step 1 of the end screen short (cyStep1), the story of the cabinet with the debrief (not before the end check), and a boss that the class time
    # ended goes on to the end screen by itself
    ("st === 1 ? v13Step1(r)", "st === 1 ? (CY ? cyStep1(r) : v13Step1(r))"),
    ("${V13 ? v13Reveal(r) : ''}", "${V13 && !CY ? v13Reveal(r) : ''}"),
    ("<div class=\"v13-col\">${v13GoalCard(r)}", "<div class=\"v13-col\">${CY ? v13Reveal(r) : ''}${v13GoalCard(r)}"),
    # grade 1.3b, bug 4: the boss ends with the number of pupils helped and the rank; cyEndTick goes on to the class round
    ("    const won = X.reason === 'beaten';", "    if (CY && X.reason === 'class') return cyTijd(X);\n    const won = X.reason === 'beaten';"),
    ("const rank = bossRank(BS.score, BS.right, BS.wrong);", "const rank = bossRank(BS.score, BS.right, BS.wrong); if (CY && BS.score >= (BS.best || 0)) run().cyRang = rank;"),
    ("const bossOK = r => !!(BOSS && r && r.kastSec != null && !r.stopped);", "const bossOK = r => !!(BOSS && r && (CY || (r.kastSec != null && !r.stopped))); // cycli: every pair plays the boss, also without the cabinet"),
    # second round of 1.1 (23 Dec 2026, after the grade of 75.1). Bug 2: the print button of the teacher screen opens a file that exists
    ("add('print', '../pilotpakket/route-18-printpakket.pdf', t('v13QsPack'));", "add('print', CY ? '../pilotpakket/route-18-strookje.pdf' : '../pilotpakket/route-18-printpakket.pdf', CY ? CYS.qsStrook : t('v13QsPack'));"),
    # bug 4: no old class timer; the projector button opens the class board of this lesson
    ("${start}</section>${timerBlock()}</div>", "${start}</section>${CY ? cyTimerBlock() : timerBlock()}</div>"),
    ("<button class=\"btn\" data-act=\"proj\" id=\"tproj\">${t('projBtn')}</button>", "${CY ? cyBordKnop('btn', 'tproj') : `<button class=\"btn\" data-act=\"proj\" id=\"tproj\">${t('projBtn')}</button>`}"),
    # bug 8: a class code that checks itself, and a second look at the board when a typed one does not add up
    ("T.code = T.share === true ? LOG.newClassCode() : LOG.newNoLogCode(); T.session", "T.code = CY ? cyMakeKlas(T.share === true ? LOG.newClassCode : LOG.newNoLogCode) : T.share === true ? LOG.newClassCode() : LOG.newNoLogCode(); T.session"),
    ("<p class=\"err\" id=\"klaserr\" role=\"alert\">${t('klasErr')}</p>` : ''}`;", "<p class=\"err\" id=\"klaserr\" role=\"alert\">${t('klasErr')}</p>` : ''}${CY && S.klasAsk && !S.klasErr ? `<p class=\"err cy-twice\" id=\"klastwice\" role=\"alert\" tabindex=\"-1\">${esc(CYS.klasTwice(S.klasAsk))}</p>` : ''}`;"),
    # version 1.2, K4: Kort or Gewoon on the start screen (two buttons that start), and a start time of the boss that really counts every star and every extra (motor/v12.js)
    ("${klas}${consent}<div class=\"row\"><button class=\"btn esc-go big\" type=\"submit\">${t('start')}</button></div></form>", "${klas}${CY ? cyKeuze() : ''}${consent}${CY ? '' : `<div class=\"row\"><button class=\"btn esc-go big\" type=\"submit\">${t('start')}</button></div>`}</form>"),
    ("(B.baseSec || 60) + (B.perStarSec || 5) * (p || 0))); };", "(B.baseSec || 60) + (B.perStarSec || 5) * (p || 0) + (CY && r ? (r.cyX || 0) + cyGokSom(r) : 0))); };"),
    ("Math.min(BS.cap, bossSec('maxStartSec', 120) - d * (BS.i || 0)))", "Math.min(BS.cap, (CY ? BS.cap : bossSec('maxStartSec', 120)) - d * (BS.i || 0)))"),
    # version 1.2, K8: the line after a wrong answer in the boss belongs to the wrong answer that was chosen (motor/v12.js)
    ("if (ok) BS.helped++; else BS.fixes.push(it.fix);", "const fx = ok ? '' : CY ? cyBaasFix(it) : it.fix; if (ok) BS.helped++; else BS.fixes.push(fx);"),
    ("up: BS.fb.up, fix: ok ? '' : it.fix, rv:", "up: BS.fb.up, fix: fx, rv:"),
    ("t('bxSayNo', w, it.fix);", "t('bxSayNo', w, fx);"),
    # version 1.2, K12: ?stap=1 is the own step of one pupil on the own phone: no class code, no pair, nothing sent, its own place in this tab
    ("const END_LS = 'e18-endrun-' + RAW.slug;", "const END_LS = 'e18-endrun-' + RAW.slug + (RAW.cycli && params.get('stap') === '1' ? '-stap' : '');"),
    ("  if (bossBack && S.view === 'start') bossRestore(bossBack);", "  if (CY && cySolo) cySoloGo(endBack); else if (bossBack && S.view === 'start') bossRestore(bossBack);"),
    # version 1.2, K3: the class round is the first screen after the boss (motor/v12.js); a pair with no time left for the boss goes there at once
    ("{ bossInit(r); S.view = 'boss'; if (BS.short", "{ bossInit(r); if (CY && BS.skip) { S.view = 'win'; render('#v13endh'); return; } S.view = 'boss'; if (BS.short"),
    ("    const r = run(), st = Math.max(1, Math.min(3, r.v13end || 1)), N = t('v13StepNames');", "    const r = run(); if (CY && cyRondeOn(r)) return cyRondeView(r); if (CY && r.solo) return cySoloView(r); const st = Math.max(1, Math.min(3, r.v13end || 1)), N = t('v13StepNames');"),
    # the order of the boss and the two-rule question (motor/v11.js)
    ("  function bossSeq() {", "  function bossSeq() { if (CY) cyOrder();"),
    ("return (BOSS.order || []).map(k => k === 'mail' ? Object.assign({ type: 'mail' }, BOSS.mail) : (pools[k] || []).shift()).filter(Boolean);", "return cySeq((BOSS.order || []).map(k => k === 'mail' ? Object.assign({ type: 'mail' }, BOSS.mail) : (pools[k] || []).shift()).filter(Boolean));"),
    # step 1 of the end screen: fewer words to read (the names of the other steps stay for a screen reader; the ends of the scale stand under it)
    ("<span aria-hidden=\"true\">${i + 1}</span> ${esc(x)}</li>`).join('')}</ol>`;\n    const nav", "<span aria-hidden=\"true\">${i + 1}</span> ${CY && i + 1 !== st ? `<span class=\"sr\">${esc(x)}</span>` : esc(x)}</li>`).join('')}</ol>`;\n    const nav"),
    ("</div><small class=\"note\">1 = ${lo}, 5 = ${hi}</small></fieldset>`;\n    const wish = `<fieldset class=\"wish\"><legend>${t('wishQ')} <small>${t('wishOpt')}</small></legend><div class=\"wish-opts\" role=\"group\">${wishList()", "</div>${CY ? `<small class=\"note cy-scale\"><span>${lo}</span><span>${hi}</span></small>` : `<small class=\"note\">1 = ${lo}, 5 = ${hi}</small>`}</fieldset>`;\n    const wish = `<fieldset class=\"wish\"><legend>${t('wishQ')} <small>${t('wishOpt')}</small></legend><div class=\"wish-opts\" role=\"group\">${wishList()"),
    # version 1.1: how long the start check took (a slow pair starts with the short form of a mission), and the price of a wrong answer in the sprint (motor/v11.js)
    ("    plog('start', { variant: L.variant || 'basis', lang });", "    plog('start', { variant: L.variant || 'basis', lang }); if (CY && S.run) { S.run.checkAt = now(); S.run.lees = S.lees || 'gewoon'; S.run.letter = CY_LETTER; }"),
    # 26 Dec 2026: the letter of this device is the last part of the version in every pupil event (motor/v12.js); no new field
    ("LOG.send({ type, product: PRODUCT, version: B.version, cls: S.run.klas,", "LOG.send({ type, product: PRODUCT, version: B.version + (CY && cyLetter() ? '-' + cyLetter() : ''), cls: S.run.klas,"),
    ("BS.streak = 0; BS.wrong++; bossTime(", "if (CY) cyLose(); BS.streak = 0; BS.wrong++; bossTime("),
    ("BS.res = { k: ok ? 'ok' : 'no', p, w,", "BS.res = { k: ok ? 'ok' : 'no', lost: CY && !ok ? BS.lost || 0 : 0, p, w,"),
    ("t('bxResNear', R.p) : '−' + R.w + ' s'}</b>", "t('bxResNear', R.p) : '−' + R.w + ' s' + (R.lost ? ', −' + R.lost + ' punten' : '')}</b>"),
    # MUST 3: the boss ends with the board (cyBossStop, 33:20) also on a first play: the start time is the time left, not a fixed minimum
    # grade 74.5 (MUST 2): in this lesson the class code is needed (the start codes come from it): an empty field on the start screen is an error
    ("if (v && !LOG.validCode(v)) { S.klasErr = true; render('#klas', true); return; }", "if ((v && !LOG.validCode(v)) || (CY && !v)) { S.klasErr = true; render('#klas', true); return; } if (CY && !cyKlasOk(v) && S.klasAsk !== v) { S.klasAsk = v; S.klasErr = false; render('#klastwice', true); return; } S.klasAsk = '';"),
    ("    const start = first ? fix : Math.max(0, Math.min(fix, room));", "    const start = first && CY ? Math.max(0, Math.min(fix, room)) : first ? fix : Math.max(0, Math.min(fix, room)); // cycli: never past cyBossStop, because the class round comes then"),
    ("deadline: first ? Math.max(classEndAt(), Math.min(t0, fin) + BS.start * 1000) : BS.deadline || classEndAt(),", "deadline: first && CY ? classEndAt() : first ? Math.max(classEndAt(), Math.min(t0, fin) + BS.start * 1000) : BS.deadline || classEndAt(),"),
    # afwijking 18 (24 Dec 2026): the next class never plays under the old class code, and the class code is on the screen of the start and end check.
    # As in Route 18 v1.2 (afwijking 17), but here the teacher works on the board and does not tap Stop: a class code of more than 45 minutes also asks.
    ("  const tst = {\n", "  const tsAt = () => { try { const x = JSON.parse(localStorage.getItem(TS_KEY) || 'null'); return x && Number.isFinite(x.at) ? x.at : 0; } catch (e) { return 0; } }; // cycli: time of the last change of the teacher state, 0 when unknown\n  const tst = {\n"),
    ("  // A class started under Nee before codes carried the choice:", "  // cycli, afwijking 18: the teacher screen opens with a class that is finished (stopped, timer at 00:00, or no change for a whole lesson): ask first\n  const cyOld = () => !!RAW.cycli && !!T.code && tsAt() > 0 && now() - tsAt() > 45 * 60000;\n  T.ask = !!RAW.cycli && !!T.code && (T.stopped || T.left <= 0 || cyOld()); T.askAt = tsAt();\n  T.startAt = Number(tst.get('startat')) || tsAt() || now(); // cycli, afwijking 21: the last teacher_start\n  // A class started under Nee before codes carried the choice:"),
    ("<div class=\"t-top${T.code ? ' started' : ''}\">", "${T.ask ? cyAskBlock() : `<div class=\"t-top${T.code ? ' started' : ''}\">"),
    ("${steps}${start}</section>${CY ? cyTimerBlock() : timerBlock()}</div>\n", "${steps}${start}</section>${CY ? cyTimerBlock() : timerBlock()}</div>`}\n"),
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
    lees = lambda ext: ''.join(open(os.path.join(HERE, 'motor', f + ext), encoding='utf-8').read() for f in MOTOR)
    css, js = lees('.css').rstrip('\n'), lees('.js')
    for a in (CSS_BEFORE, JS_AFTER):
        if s.count(a) != 1:
            raise SystemExit(f'anker niet precies 1x: {a!r}')
    s = s.replace(CSS_BEFORE, CSS_BEFORE + '\n' + css)
    s = s.replace(JS_AFTER, JS_AFTER + js)
    s = s.replace(old_h, style_hash(first_style(s)))
    head = f'<!-- Route 18 cycli (concept): gemaakt door tools/structuur-proef/maak_motor.py uit {waar} + motor/cycli.css + motor/cycli.js + motor/v11.css + motor/v11.js + motor/v12.css + motor/v12.js. Niet met de hand wijzigen. -->\n'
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
