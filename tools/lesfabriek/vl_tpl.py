#!/usr/bin/env python3
"""vl_tpl.py [--src PATH | --rev GITREV]: write src/engine/vl-klaar-voor-18.html.tpl from the Route 18 template (v1.3 or later).

23 Dec 2026: the source is the template of Route 18 v1.3 (goals, class clock and Tijd!, tabs, worked example, Weet je nog? for every pair, the
fake mail after a case, the reveal, the end screen in three steps) with the eindbaas forms Veeg, Tijdlijn and Schuif. As long as v1.3 is not on
main (concept-PR #153), run it with the committed template of that branch, so no Dutch file changes here:
    python3 tools/lesfabriek/vl_tpl.py --rev origin/claude/route18-v13
After v1.3 is on main: run it without arguments. Without v1.3 in the source the script stops.

The hidden Flemish demo vl-klaar-voor-18 (derde graad secundair onderwijs, Vlaanderen) plays at the level of Route 18 v1.2: cases with
puzzles in four forms, stars and a rank, the cabinet with four locks, short animations, "Weet je nog?" and the eindbaas after the end
check. Those features live only in route-18.html.tpl (code that runs with the lesson fields `prologue`, `accuracy` and `boss`), so this
page gets its own template: a copy of route-18.html.tpl with
  - <meta name="robots" content="noindex"> (hidden demo, as the nu-kopen-later-betalen template does for unlisted lessons);
  - no results logging (expansieplan v2, besluit 5 optie a: abroad the lesson sends nothing): the endpoint is always empty, so the page
    sends no answers and no feedback; the teacher screen says so and has no Ja/Nee choice;
  - Flemish words in the Dutch interface, only where a Flemish source backs them (docs/expansie/vl-taalkeuzes.md):
    docent -> leerkracht (Wikifin School, FSMA), antwoordblad -> verbetersleutel (Wikifin School), with the derived forms
    (and tweetal -> duo, the word of the lesson data of both Flemish lessons, since 20 Dec 2026)
    (leerkrachtenscherm, leerkrachtenblad, leerkrachtenlink); the anchor #docent and links to /docenten/ stay as they are;
  - texts that only fit the Dutch site (wishes with DUO and huurtoeslag, the slow and noscript lines that point to the Dutch
    docentenpagina) in a Flemish version; the eindbaas queue has "jongeren" (the infobalie of a youth centre), not "leerlingen";
  - four more drawings for the notes and the planner: klok, sleutel, hart, kaart;
  - the privacy link goes to the concept page <slug>/privacy.html (concept, not approved);
  - v1.3 texts in Flemish (VLS_V13), and per lesson its own words in the lesson field v13.text (for example the name on the plan card);
  - the transfer question at the end (v13.transfer) also works without exam years and dates: a rule on your own situation, with the line of
    v13.transfer.card on the plan card;
  - the teacher's quick start links to leerkrachtenblad.pdf of the lesson (there is no spelleiderskaart or printpakket for Flanders).
The existing templates are never edited, so no Dutch lesson changes. Run it again after a change to route-18.html.tpl, then
make.py build vl-klaar-voor-18 vl-verzekerd vl-studentenjob (all three Flemish demos use this template) and vl_leerkrachtenblad.py for each."""
import base64, hashlib, os, re, subprocess, sys

F = os.path.dirname(os.path.abspath(__file__))
SRC = f'{F}/src/engine/route-18.html.tpl'
OUT = f'{F}/src/engine/vl-klaar-voor-18.html.tpl'

# Overrides for the Dutch table (nl); then the Flemish word fixes (VL_HELP is inserted again in the scope of V12S, which is another scope).
VL = r"""  // vl-klaar-voor-18 (vl_tpl.py): Flemish texts for a page that sends nothing; then the Flemish word fixes on every Dutch string.
  const VLS_NL = {
    consentChoice: 'Deze les stuurt niets: geen antwoorden en geen namen.', consent: '', privacyMore: 'Privacy (concept)',
    shareNoConfig: 'Deze Vlaamse demoles stuurt niets: geen antwoorden, geen namen en geen feedback. Er zijn geen accounts en geen cookies.',
    sendNoConfig: 'Deze demoles stuurt niets. Het formulier staat daarom uit. Mail uw feedback aan het adres op het leerkrachtenblad.',
    teacherHint: 'Leerkracht? Open de leerkrachtenlink uit het leerkrachtenblad.',
    pfbNote: 'Er wordt niets verstuurd. Vertel je leerkracht wat je ervan vond.',
    vsResNone: 'Deze les stuurt niets. Er zijn dus geen klasresultaten. Tel met handopsteken.',
    wishes: { zorgverzekering: 'Mutualiteit en hospitalisatieverzekering', abonnementen: 'Abonnementen en kleine lettertjes', verzekeringen: 'Andere verzekeringen, zoals de familiale', belasting: 'Belastingen en MyMinfin', budget: 'Rondkomen met je geld', anders: 'Iets anders',
      studiekeuze: 'Een studie of opleiding kiezen', studiefinanciering: 'Studietoelage en studiekosten', wonen: 'Op kot: huren en waarborg', werk: 'Je eerste job en je loonbrief' }
  };
  // docent -> leerkracht (Wikifin School), antwoordblad -> verbetersleutel (Wikifin School); never in #docent or in a link to /docenten/.
  const VL_WORDS = [[/\b([Tt])weetallen\b/g, (m, t) => (t === 'T' ? 'D' : 'd') + "uo's"], [/\b([Tt])weetal\b/g, (m, t) => (t === 'T' ? 'D' : 'd') + 'uo'], [/Antwoorden \(docent\)/g, 'Verbetersleutel (leerkracht)'], [/het antwoordblad/g, 'de verbetersleutel'], [/(^|[^#\/\w])([Dd])ocent(en)?(scherm|pagina|blad|link)?\b/g,
    (m, pre, d, pl, suf) => pre + (d === 'D' ? 'L' : 'l') + 'eerkracht' + (pl || suf ? 'en' : '') + (suf || '')]];
  const vlFix = s => VL_WORDS.reduce((x, [re, to]) => x.replace(re, to), s);
  const vlDeep = v => typeof v === 'string' ? vlFix(v) : typeof v === 'function' ? (...a) => vlDeep(v(...a)) : Array.isArray(v) ? v.map(vlDeep)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, vlDeep(x)])) : v;
"""

VL_HELP = r"""  // docent -> leerkracht (Wikifin School), antwoordblad -> verbetersleutel (Wikifin School); never in #docent or in a link to /docenten/.
  const VL_WORDS = [[/\b([Tt])weetallen\b/g, (m, t) => (t === 'T' ? 'D' : 'd') + "uo's"], [/\b([Tt])weetal\b/g, (m, t) => (t === 'T' ? 'D' : 'd') + 'uo'], [/Antwoorden \(docent\)/g, 'Verbetersleutel (leerkracht)'], [/het antwoordblad/g, 'de verbetersleutel'], [/(^|[^#\/\w])([Dd])ocent(en)?(scherm|pagina|blad|link)?\b/g,
    (m, pre, d, pl, suf) => pre + (d === 'D' ? 'L' : 'l') + 'eerkracht' + (pl || suf ? 'en' : '') + (suf || '')]];
  const vlFix = s => VL_WORDS.reduce((x, [re, to]) => x.replace(re, to), s);
  const vlDeep = v => typeof v === 'string' ? vlFix(v) : typeof v === 'function' ? (...a) => vlDeep(v(...a)) : Array.isArray(v) ? v.map(vlDeep)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, vlDeep(x)])) : v;
"""

VL12 = r"""  const VLS_V12 = {
    resNo: 'Deze les stuurt niets. Er zijn dus geen klasresultaten. Gebruik de vragen bij Nabespreken per zaak hieronder.',
    bxQueue: (i, n) => `Jongere ${i} van ${n}`,
    bxRules: (a, b, c, m, n) => [`Goed: ${a} seconden erbij en punten. De klok komt nooit boven jullie starttijd. Meer goed op rij? Meer punten per vraag.`, `Fout: ${b} seconden eraf, bij waar of niet waar ${c}. Gokken loont dus niet.`, 'Onderweg komt een nepmail langs. Tik de tekens van nep aan.', `Verslaan? Help minstens ${m} van de ${n} jongeren voordat de tijd op is. Een hogere rang vraagt ook meer dan de helft goed.`, 'Pauze nodig? Tik op Pauze. De klok staat dan stil.'],
    bxEndLead: (k, a, n, m) => k === 'beaten' ? `Jullie hielpen ${a} van de ${n} jongeren in de rij. Genoeg om de eindbaas te verslaan!` : k === 'queue' ? `Jullie hielpen ${a} van de ${n} jongeren. Verslaan lukt vanaf ${m}: lees elke vraag goed.` : `Jullie hielpen ${a} van de ${n} jongeren in de rij.`,
    bxRuleForms: 'Onderweg komen ook andere vormen langs, zoals een nepmail en een schuif. Bij elke vraag staat wat je doet.',
    bxRuleCap: (a, d) => `Goed: ${a} seconden erbij en punten, tot de witte streep op de klok. Die streep zakt ${d} seconden per jongere. Meer goed op rij? Meer punten per vraag.`,
    accProjNote: () => 'Richttijd per zaak, gelijk aan het leerkrachtenblad. Om 00:00 gaat elk tweetal via We stoppen naar de eindcheck. Met Esc gaat u terug naar het leerkrachtenscherm.'
  };
"""

VL13 = r"""  // vl (vl_tpl.py, 23 Dec 2026): v1.3 texts for Flanders; a lesson can set its own words in v13.text (only known keys).
  const VLS_V13 = {
    qsH: 'Klaar in 10 minuten', qsLead: 'Vier stappen. Een klok houdt de voorbereidingstijd bij. U ziet die terug in het lesverslag op dit scherm.',
    qsSteps: [['plan', 'Lees het leerkrachtenblad', 'Lesplan per minuut, de vier stellingen, de bronnen en de verbetersleutel. Ongeveer 5 minuten.'],
      ['print', 'Print de papiertjes', 'Mijn overzicht, 4 per A4. De knop staat verder op dit scherm. Lees de code van de kast niet voor en zet de verbetersleutel niet op het bord.'],
      ['link', 'Test de link', 'Open het leerlingscherm in een nieuw tabblad. Ziet u het startscherm van de les? Dan werkt de link. Deze les verstuurt niets.'],
      ['board', 'Start de les en zet het bord in Projectiemodus', 'Tik op Start de les. Zet dan het bord in Projectiemodus: groot, met de klascode, de QR-code en de timer.']],
    v13PlanWhere: 'Waar of bij wie?', v13PlanCardH: 'Mijn plan', v13PlanHome: 'Thuis: laat deze kaart zien en vraag wie je kan helpen.',
    v13PlanSlip: 'Schrijf je stap ook op je papiertje Mijn overzicht.', v13SlipH: 'Wat staat er op je papiertje?', v13TrOk: 'Goed!', v13QsCard: 'Open het leerkrachtenblad (pdf)'
  };
  Object.assign(V13S, VLS_V13);
  Object.keys(X13.text || {}).forEach(k => { if (k in V13S) V13S[k] = X13.text[k]; });
  for (const k of Object.keys(V13S)) V13S[k] = vlDeep(V13S[k]);
"""

ICONS_ADD = (" klok: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>', sleutel: '<circle cx=\"8\" cy=\"12\" r=\"4\"/><path d=\"M12 12h9M18 12v3M21 12v2\"/>',"
             " hart: '<path d=\"M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z\"/>', kaart: '<rect x=\"3\" y=\"6\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M3 10h18M7 15h4\"/>' };")

CODE = [
    ('</title>', '</title><meta name="robots" content="noindex">', 1),
    ('<main id="app" class="wrap"><p class="e18-loading" role="status">Laden…</p><p class="e18-slow">Werkt het niet? Gebruik Chrome of Edge. Lukt het niet? Op <a href="https://ollie0409.github.io/escape18/docenten/">de docentenpagina</a> staat per les een papieren versie.</p></main>',
     '<main id="app" class="wrap"><p class="e18-loading" role="status">Laden…</p><p class="e18-slow">Werkt het niet? Gebruik Chrome of Edge. Lukt het nog niet? Het leerkrachtenscherm van de les heeft de zaken op papier.</p></main>', 1),
    ('<noscript><p class="wrap">Deze les werkt alleen met JavaScript aan. Lukt het niet? Op <a href="https://ollie0409.github.io/escape18/docenten/">de docentenpagina</a> staat per les een papieren versie.</p></noscript>',
     '<noscript><p class="wrap">Deze les werkt alleen met JavaScript aan.</p></noscript>', 1),
    ("  const endpoint = () => { const e = cfg().endpoint; return typeof e === 'string' && /^https:\\/\\/script\\.google(usercontent)?\\.com\\//.test(e.trim()) ? e.trim() : ''; };",
     "  const endpoint = () => ''; // vl-klaar-voor-18: this page never sends anything (no answers, no feedback)", 1),
    ('  const TABLE = { nl, en };', VL + '  Object.assign(nl, VLS_NL);\n  for (const k of Object.keys(nl)) if (k !== \'site\') nl[k] = vlDeep(nl[k]);\n  const TABLE = { nl, en };', 1),
    ('  const v12t = tt => (k, ...a) =>', VL_HELP + VL12 + '  Object.assign(V12S, VLS_V12);\n  for (const k of Object.keys(V12S)) V12S[k] = vlDeep(V12S[k]);\n  const v12t = tt => (k, ...a) =>', 1),
    ("  const privacyHref = () => '../privacy.html' + (lang === 'nl' ? '' : '?lang=' + lang);", "  const privacyHref = () => 'privacy.html'; // concept page of this demo (vl-klaar-voor-18/privacy.html)", 1),
    ("pet: '<path d=\"M2 9l10-4.5L22 9l-10 4.5z\"/><path d=\"M6 11v4.5c3.5 2.6 8.5 2.6 12 0V11M22 9v5.5\"/>' };",
     "pet: '<path d=\"M2 9l10-4.5L22 9l-10 4.5z\"/><path d=\"M6 11v4.5c3.5 2.6 8.5 2.6 12 0V11M22 9v5.5\"/>'," + ICONS_ADD, 1),
    ("  const ICON_NL = { wegwijzer: 'wegwijzer', oog: 'oog', pen: 'pen', pet: 'studentenpet' };",
     "  const ICON_NL = { wegwijzer: 'wegwijzer', oog: 'oog', pen: 'pen', pet: 'studentenpet', klok: 'klok', sleutel: 'sleutel', hart: 'hart', kaart: 'bankkaart' };", 1),
    # ----- v1.3 (23 Dec 2026) -----
    ("  // The teacher's help texts that still said \"kamer\" or \"het slot\" (review 20 Dec 2026, F2)", VL13 + "  // The teacher's help texts that still said \"kamer\" or \"het slot\" (review 20 Dec 2026, F2)", 1),
    ("['De code volgt de jaarplanner op de kast, niet de volgorde van de zaken. Laat het tweetal de tekeningen op de briefjes naast de planner leggen.'",
     "['De code volgt de checklist op de kast, niet de volgorde van de zaken. Laat het duo de tekeningen op de briefjes naast de checklist leggen.'", 1),
    # the transfer question without years and dates
    ("      <fieldset><legend>${esc(X.qYear || '')}</legend>${radios('v13year', years.map(y => [String(y), String(y)]), tr.year)}</fieldset>\n",
     "      ${years.length ? `<fieldset><legend>${esc(X.qYear || '')}</legend>${radios('v13year', years.map(y => [String(y), String(y)]), tr.year)}</fieldset>` : ''}\n", 1),
    ("      if (!tr.route || !tr.year || !tr.date) {", "      if (!tr.route || (!tr.year && ((X13.transfer || {}).years || []).length) || !tr.date) {", 1),
    ("{ d: g.when.txt, n: g.next.txt }) : g.when.txt)}</p>` : '';", "{ d: g.when.txt, n: g.next.txt }) : g.when.txt)}</p>`\n      : tr.done && (X.card || {})[tr.route] ? `<p class=\"v13-card-x\" id=\"v13cardx\">${esc(X.cardDate || '')}: ${esc(X.card[tr.route])}</p>` : '';", 1),
    ("add('plan', '../pilotpakket/route-18-spelleiderskaart.pdf', t('v13QsCard')); add('print', '../pilotpakket/route-18-printpakket.pdf', t('v13QsPack'));",
     "add('plan', 'leerkrachtenblad.pdf', t('v13QsCard'));", 1),
    # "maatje" sounds Dutch in Flanders (review 23 Dec 2026)
    ("Zeg tegen je maatje", "Zeg tegen je buur", 1),
    # long Flemish titles (Je studentenjob): one word per line, no break in the middle, inside the rank card
    (".esc-title{font:800 clamp(38px,6.5vw,80px)/.95 var(--display);font-stretch:118%;letter-spacing:-.01em;hyphens:auto;", ".esc-title{font:800 clamp(34px,6vw,72px)/.95 var(--display);font-stretch:118%;letter-spacing:-.01em;hyphens:manual;", 1),
    (".esc-rank-title{font:800 clamp(30px,4.4vw,40px)/1 var(--display);", ".esc-rank-title{font:800 clamp(22px,3vw,30px)/1.05 var(--display);", 1),
    # no class strip in Flanders: that is a paper of the Dutch pilot
    ("    const strook = L.check && A && Z ? `<p class=\"note\" id=\"strook\">", "    const strook = false ? `<p class=\"note\" id=\"strook\">", 1),
]


def main(argv):
    if argv[:1] == ['--rev']:  # the committed template of another branch; nothing of that branch is checked out here
        s = subprocess.run(['git', '-C', F, 'show', argv[1] + ':tools/lesfabriek/src/engine/route-18.html.tpl'], check=True, capture_output=True).stdout.decode('utf-8')
    else:
        s = open(argv[1] if argv[:1] == ['--src'] else SRC, encoding='utf-8', newline='').read()
    if 'Route 18 v1.3 begin' not in s:
        sys.exit('vl_tpl.py: the source has no Route 18 v1.3. Use --rev origin/claude/route18-v13 until v1.3 is on main.')
    for old, new, n in CODE:
        c = s.count(old)
        assert c == n, f'{c}x (want {n}): {old[:90]!r}'
        s = s.replace(old, new)
    # the CSP lists the sha256 of every inline <style>: set it again after the changed rules
    hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(x.encode('utf-8')).digest()).decode() + "'" for x in re.findall(r'<style>(.*?)</style>', s, re.S)]
    m = re.search(r'(<meta http-equiv="Content-Security-Policy" content="[^"]*?style-src )([^;"]*)', s)
    s = s[:m.start(2)] + ' '.join([v for v in m.group(2).split() if not v.startswith("'sha256-")] + hashes) + s[m.end(2):]
    assert not any(x in VL + VL_HELP + VL12 + VL13 for x in ('\u2014', '\u2013')), 'dash in the Flemish texts'
    open(OUT, 'w', encoding='utf-8', newline='').write(s)
    print(f'{OUT}: {len(CODE)} changes')


if __name__ == '__main__':
    main(sys.argv[1:])
