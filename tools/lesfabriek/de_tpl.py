#!/usr/bin/env python3
"""de_tpl.py: write src/engine/de-lektionen.html.tpl, the German engine of the hidden German demo lessons (23 Dec 2026).

Base: the Route 18 v1.3 engine (concept-PR of branch claude/route18-v13), read from a fixed commit with `git show`, so this branch neither edits
nor merges the Dutch template. Changes: a third language table `de` (de_strings/base.js) and German versions of the v1.2 and v1.3 string layers
(de_strings/v12.js, de_strings/v13.js), so no Dutch word is left on a pupil or teacher screen; the lesson's own language (RAW.lang) is the only one;
German dates, "36 €" with the sign behind the amount, a German read-aloud voice; an own "Frist" step on the end screen (a start date gives your own
deadline) instead of the Dutch exam-year step; the teacher sheet link; the privacy link to the concept Datenschutzerklaerung; and no results logging:
the endpoint is always empty, so a German page never sends anything.
Used by: de-akte-azubi, de-erstes-gehalt. Run it again after a change in de_strings/, then make.py build <page>."""
import os, re, base64, hashlib, subprocess

F = os.path.dirname(os.path.abspath(__file__))
BASE = 'd21b4dc:tools/lesfabriek/src/engine/route-18.html.tpl'  # Route 18 v1.3, 20 Dec 2026
OUT = f'{F}/src/engine/de-lektionen.html.tpl'
rd = lambda p: open(f'{F}/de_strings/{p}.js', encoding='utf-8').read().rstrip('\n')

FRIST_REG = """  function v13Reg(tr) { // de-lektionen: a deadline counted from the pupil's own start day (X.add: days or months); shift: a weekend end moves to Monday
    const X = X13.transfer || {}, A = (X.addRoute || {})[tr.route] || (X.add || {})[(X.key || {})[tr.route]], m0 = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(tr.year || ''); if (!A || !m0) return null;
    const dt = new Date(+m0[1], +m0[2] - 1, +m0[3]); if (A.m) { const day = dt.getDate(); dt.setDate(1); dt.setMonth(dt.getMonth() + A.m); dt.setDate(Math.min(day, new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate())); }
    dt.setDate(dt.getDate() + (A.d || 0)); let moved = false; if ((X.shift || []).includes(tr.route)) while (dt.getDay() === 0 || dt.getDay() === 6) { dt.setDate(dt.getDate() + 1); moved = true; }
    const when = v13Ymd(dt.getFullYear(), [dt.getMonth() + 1, dt.getDate()]); return { when, past: when.dt < v13Today(), today: +when.dt === +v13Today(), moved, label: (X.cardDate || {})[tr.route] || '' };
  }"""

CODE = [
    ('<html lang="nl">', '<html lang="de">', 1),
    ('<meta name="e18-stop" content="32">', '<meta name="robots" content="noindex">\n<meta name="e18-stop" content="30">', 1),
    ('<main id="app" class="wrap"><p class="e18-loading" role="status">Laden…</p><p class="e18-slow">Werkt het niet? Gebruik Chrome of Edge. Lukt het niet? Op <a href="https://ollie0409.github.io/escape18/docenten/">de docentenpagina</a> staat per les een papieren versie.</p></main>',
     '<main id="app" class="wrap"><p class="e18-loading" role="status">Laden …</p><p class="e18-slow">Es geht nicht? Nutzt Chrome oder Edge. Geht es immer noch nicht? Der Bildschirm der Lehrkraft hat die Fälle auf Papier.</p></main>', 1),
    ('<noscript><p class="wrap">Deze les werkt alleen met JavaScript aan. Lukt het niet? Op <a href="https://ollie0409.github.io/escape18/docenten/">de docentenpagina</a> staat per les een papieren versie.</p></noscript>',
     '<noscript><p class="wrap">Diese Einheit funktioniert nur mit eingeschaltetem JavaScript.</p></noscript>', 1),
    ('  const TABLE = { nl, en };', '  const TABLE = { nl, en, de };', 1),
    # no logging: every call of the logger is a no-op (see the logger's own comment: empty endpoint)
    ("  const endpoint = () => { const e = cfg().endpoint; return typeof e === 'string' && /^https:\\/\\/script\\.google(usercontent)?\\.com\\//.test(e.trim()) ? e.trim() : ''; };",
     "  const endpoint = () => ''; // de-lektionen: this page never sends anything (no answers, no feedback)", 1),
    # one language: the lesson's own
    ("  const LESSON_LANGS = I.LANGS.filter(x => x === 'nl' || I.hasLang(RAW, x));", "  const DEF = RAW.lang || 'nl', LESSON_LANGS = [DEF];", 1),
    ("params.get('lang') : 'nl';", "params.get('lang') : DEF;", 1),
    ("    lang = LESSON_LANGS.includes(x) ? x : 'nl'; t = nounT", "    lang = LESSON_LANGS.includes(x) ? x : DEF; t = nounT", 1),
    ("if (lang === 'nl') u.searchParams.delete('lang')", "if (lang === DEF) u.searchParams.delete('lang')", 1),
    ("    const nt = lang !== 'nl' && !I.hasLang(RAW, lang) ?", "    const nt = lang !== DEF && !I.hasLang(RAW, lang) ?", 1),
    ("(lang === 'nl' ? '' : '&lang=' + lang)", "(lang === DEF ? '' : '&lang=' + lang)", 2),
    ("href=\"../${lang === 'nl' ? '' : '?lang=' + lang}\"", 'href="./"', 1),
    ("  const privacyHref = () => '../privacy.html' + (lang === 'nl' ? '' : '?lang=' + lang);", "  const privacyHref = () => '../de-akte-azubi/datenschutz.html'; // concept page (Entwurf)", 1),
    # dates, numbers
    ("    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };",
     "    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],\n"
     "    de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'] };", 1),
    ("return `${d} ${(MONTHS[lang] || MONTHS.nl)[m - 1]} ${y}`; };", "return `${d}. ${MONTHS.de[m - 1]} ${y}`; };", 1),
    ("return lang === 'nl' ? String(r).replace('.', ',') : String(r); };", "return String(r).replace('.', ','); };", 1),
    ("Q.unit === '€' ? '€ ' + fmtNum(n) :", "Q.unit === '€' ? fmtNum(n) + '\\u00a0€' :", 1),
    ("${Q.unit === '€' ? '<span aria-hidden=\"true\">€</span>' : ''}<input id=\"num\" inputmode=\"decimal\" autocomplete=\"off\" value=\"${esc(q.raw || '')}\" ${lock ? 'disabled' : ''} ${q.numErr ? 'aria-invalid=\"true\" aria-describedby=\"numerr\"' : ''}>",
     "<input id=\"num\" inputmode=\"decimal\" autocomplete=\"off\" value=\"${esc(q.raw || '')}\" ${lock ? 'disabled' : ''} ${q.numErr ? 'aria-invalid=\"true\" aria-describedby=\"numerr\"' : ''}>${Q.unit === '€' ? '<span aria-hidden=\"true\">€</span>' : ''}", 1),
    ("  const EUR = /€\\s?-?\\d(?:[\\d.,]*\\d)?(?:,-)?/g;", "  const EUR = /-?\\d(?:[\\d.,]*\\d)?\\s€/g;", 1),
    ("(?:van|de|der|den|ter|ten|het|", "(?:von|van|zu|de|der|den|", 1),
    ("x => /antwoord|answer/i.test(x) && !/waarom|why/i.test(x)", "x => /antwort|lösung/i.test(x) && !/warum/i.test(x)", 1),
    ("(w ? w + ' en een halve' : 'een halve')", "(w ? w + ' und ein halber' : 'ein halber')", 1),
    ("map(k => k + 1).join(' en ');", "map(k => k + 1).join(' und ');", 1),
    ("['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][dt.getDay()]} ${d} ${MONTHS.nl[m - 1]} ${y}`", "['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][dt.getDay()]}, ${d}. ${MONTHS.de[m - 1]} ${y}`", 1),
    # a sign without a colon is shown once, not as title and again as explanation
    ("${esc(cap1(x[4].replace(/^[^:]*:\\s*/, '')))}",
     "${x[4].includes(':') ? esc(cap1(x[4].replace(/^[^:]*:\\s*/, ''))) : ''}", 1),
    ("(D.type === 'chat' ? 'Chat met ' + D.name :", "(D.type === 'chat' ? 'Chat mit ' + D.name :", 1),
    ("const ICON_NL = { wegwijzer: 'wegwijzer', oog: 'oog', pen: 'pen', pet: 'studentenpet' };", "const ICON_NL = { wegwijzer: 'Wegweiser', oog: 'Auge', pen: 'Stift', pet: 'Helm', paket: 'Paket', karte: 'Bankkarte', hand: 'Händedruck', schild: 'Schild', zettel: 'Abrechnung', stempel: 'Stempel' };", 1),
    ('<span class="sr">tekening: ', '<span class="sr">Zeichnung: ', 1),
    # #lehrkraft is the German alias of #docent (teacher screen)
    ("  const teacherRoute = () => location.hash === '#docent' || location.hash === '#bord';", "  if (location.hash === '#lehrkraft') history.replaceState(null, '', '#docent');\n  window.addEventListener('hashchange', () => { if (location.hash === '#lehrkraft') location.hash = '#docent'; });\n  const teacherRoute = () => location.hash === '#docent' || location.hash === '#bord';", 1),
    # the note's stamp animation may not be wider than a phone screen, not even while it runs
    ('from{transform:scale(1.3) rotate(-7deg)}', 'from{transform:scale(1.02) rotate(-3deg)}', 1),
    # a document with `late: true` belongs to a later puzzle: not on the case intro (it would give an answer away); on paper it stands at its own puzzle
    ("    const list = Array.isArray(keys) ? keys.filter(k => k !== 'rules') : Object.keys(R.docs || {}); // [] = no documents, left out = all",
     "    const list = Array.isArray(keys) ? keys.filter(k => k !== 'rules') : Object.keys(R.docs || {}).filter(k => !R.docs[k].late); // [] = no documents, left out = all but the late ones", 1),
    ("    const q = (Q, i) => `<div class=\"pq\">${Q.situ ?", "    const late = Q => { const R = L.rooms.find(x => x.questions.includes(Q)); return R ? (Q.docs || []).filter(k => R.docs[k] && R.docs[k].late).map(k => docHtml(k, R.docs[k])).join('') : ''; };\n    const q = (Q, i) => `<div class=\"pq\">${late(Q)}${Q.situ ?", 1),
    # a German address for the teacher screen: #lehrkraft is the same as #docent
    ("  const teacherRoute = () => location.hash === '#docent' ||", "  const hashDe = () => { if (location.hash === '#lehrkraft') try { history.replaceState(null, '', '#docent'); } catch (e) { /* file:// */ } };\n  hashDe(); window.addEventListener('hashchange', hashDe, true);\n  const teacherRoute = () => location.hash === '#docent' ||", 1),
    # the teacher sheet instead of the Dutch cards
    ("add('plan', '../pilotpakket/route-18-spelleiderskaart.pdf', t('v13QsCard')); add('print', '../pilotpakket/route-18-printpakket.pdf', t('v13QsPack'));", "add('plan', 'lehrkraefteblatt.pdf', t('v13QsCard'));", 1),
    # the end screen's own-deadline step
    ("<fieldset><legend>${esc(X.qYear || '')}</legend>${radios('v13year', years.map(y => [String(y), String(y)]), tr.year)}</fieldset>",
     "<label class=\"field\" for=\"v13start\">${esc(X.qStart || '')} <small>${esc(X.startHelp || '')}</small><input type=\"date\" id=\"v13start\" name=\"v13start\" min=\"2024-01-01\" max=\"2032-12-31\" value=\"${esc(tr.year || '')}\" autocomplete=\"off\"></label>", 1),
    ("const mine = !g ? '' : !g.past ? `<p class=\"v13-yourdate\" id=\"v13your\"><b>${esc(t('v13TrYour', g.when.txt))}</b>${g.today ? ' ' + esc(t('v13TrToday')) : g.when.we ? ' ' + esc(t('v13TrWeekend')) : ''}</p>`",
     "const mine = !g ? '' : !g.past ? `<p class=\"v13-yourdate\" id=\"v13your\"><b>${esc(g.label)}: ${esc(g.when.txt)}.</b>${g.moved ? ' ' + esc(X.shiftNote || '') : ''}${g.today ? ' ' + esc(t('v13TrToday')) : ''}</p>`", 1),
    (": `<p class=\"v13-yourdate v13-past\" id=\"v13your\"><b>${esc(v13Fill(P.h, { d: g.when.txt }))}</b> ${esc(v13Fill(P[tr.route], { n: g.next.txt }))}${g.alt && P.alt ? ' ' + esc(v13Fill(P.alt, { m: g.alt.txt })) : ''}</p>`;",
     ": `<p class=\"v13-yourdate v13-past\" id=\"v13your\"><b>${esc(g.label)}: ${esc(g.when.txt)}.</b> ${esc(P[tr.route] || '')}</p>`;", 1),
    ("${esc(X.cardDate || 'Mijn aanmelddatum')}: ${esc(g.past ? v13Fill((X.cardPast || {})[tr.route] || '{d}', { d: g.when.txt, n: g.next.txt }) : g.when.txt)}</p>`", "${esc(g.label)}: ${esc(g.when.txt)}</p>`", 1),
    ("const tr = { route: val('v13route'), year: val('v13year'), date: val('v13date') };", "const tr = { route: val('v13route'), year: (f.querySelector('#v13start') || {}).value || '', date: val('v13date') };", 1),
    ("N[st].toLowerCase()", "N[st]", 1),
    # read aid in German
    ("var NAMES = ['Leeshulp', 'Leeshulp: groot', 'Leeshulp: extra groot'];", "var NAMES = ['Lesehilfe', 'Lesehilfe: groß', 'Lesehilfe: extra groß'];", 1),
    ("bar.setAttribute('aria-label', 'Leeshulp');", "bar.setAttribute('aria-label', 'Lesehilfe');", 1),
    ("tg.textContent = 'Leeshulp';", "tg.textContent = 'Lesehilfe';", 1),
    ("tg.title = 'Tik voor grotere letters: groot, extra groot, dan weer normaal. Met Lees voor hoor je de tekst.';",
     "tg.title = 'Tippen für größere Schrift: groß, extra groß, dann wieder normal. Mit Vorlesen hörst du den Text.';", 1),
    ("sy.textContent = 'Lees voor'; sy.hidden = true;", "sy.textContent = 'Vorlesen'; sy.hidden = true;", 1),
    ("nt.textContent = 'Voorlezen werkt niet op dit apparaat. Gebruik de voorleesfunctie van het apparaat zelf.';",
     "nt.textContent = 'Vorlesen geht auf diesem Gerät nicht. Nutze die Vorlesefunktion des Geräts selbst.';", 1),
    ("function stop() { busy = false; sy.textContent = 'Lees voor';", "function stop() { busy = false; sy.textContent = 'Vorlesen';", 1),
    ("return /^nl/i.test(x.lang) && x.localService;", "return /^de/i.test(x.lang) && x.localService;", 1),
    ("t = 'Antwoord ' + k + ': ' + t;", "t = 'Antwort ' + k + ': ' + t;", 1),
    ("sy.textContent = 'Stop';", "sy.textContent = 'Stopp';", 1),
]
# line drawings for the notes of the German lessons (own work, one stroke style)
ICONS_DE = ("""    hand: '<path d="M2 12l4-5 5 1 3-1 5 1 3 4M4 13l6 6 2-1 2 1 2-2 2-1 2-3M9 9l-2 4 3 1 3-3 6 5"/>', paket: '<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9M7.5 6l9 4v4"/>',
    karte: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9.5h19M6 15h5"/>', schild: '<path d="M12 3l8 3v6c0 5-3.6 7.6-8 9-4.4-1.4-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5L16 9.500"/>',
    zettel: '<path d="M5 3h14v18l-2.400-1.600L14.300 21 12 19.400 9.700 21l-2.300-1.600L5 21z"/><path d="M8.500 8h7M8.500 12h7M8.500 16h4"/>', stempel: '<path d="M9 13c0-3-1.500-4-1.500-6a4.500 4.500 0 0 1 9 0c0 2-1.500 3-1.500 6zM5 13h14v4H5zM5 21h14"/>',
""")


def block(s, start, end, new):
    """replace the text between the line `start` and the next line `end` (both kept)"""
    a = s.index(start) + len(start)
    b = s.index(end, a)
    return s[:a] + new + s[b:]


def main():
    s = subprocess.run(['git', 'show', BASE], cwd=F, capture_output=True, check=True).stdout.decode('utf-8')
    base, v12, v13 = rd('base'), rd('v12'), rd('v13')
    for name, x in (('base', base), ('v12', v12), ('v13', v13)):
        assert '\u2014' not in x and '\u2013' not in x, f'dash in {name}'
    s = s.replace('  const TABLE = { nl, en };', '  const de = {\n' + base + '\n  };\n  const TABLE = { nl, en };', 1)
    s = block(s, '  const V12S = {\n', '\n  };\n  const v12t', v12)
    s = block(s, '  const V13S = {\n', '\n  };\n  // The teacher\'s help texts', v13)
    s = block(s, "  const V13FIX = {", " };\n", '')
    # the pupil's own deadline: v13Reg counts from a start day
    a = s.index('  function v13Reg(tr) {')
    b = s.index('\n  }\n', a) + 4
    s = s[:a] + FRIST_REG + s[b:]
    s = s.replace("  const ICONS = {", "  const ICONS = {\n" + ICONS_DE + "   ", 1)
    for old, new, n in CODE:
        if n == 0:
            continue
        c = s.count(old)
        assert c == n, f'{c}x (want {n}): {old[:110]!r}'
        s = s.replace(old, new)
    assert s.count('content:"Kijk hier"') == 3
    s = s.replace('content:"Kijk hier"', 'content:"Schau hier"')
    # style hashes of the CSP
    hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(x.encode('utf-8')).digest()).decode() + "'" for _, x in re.findall(r'<style(\s[^>]*)?>(.*?)</style>', s, re.S)]
    m = re.search(r"style-src ((?:'sha256-[A-Za-z0-9+/=]+' ?)+);", s)
    assert m and len(m.group(1).split()) == len(hashes), 'style-src hashes'
    s = s[:m.start(1)] + ' '.join(hashes) + s[m.end(1):]
    open(OUT, 'w', encoding='utf-8', newline='').write(s)
    print(f'{OUT}: {len(s)} characters, {len(CODE)} code changes')


if __name__ == '__main__':
    main()
