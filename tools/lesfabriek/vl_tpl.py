#!/usr/bin/env python3
"""vl_tpl.py: write src/engine/vl-klaar-voor-18.html.tpl from src/engine/route-18.html.tpl.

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
  - the privacy link goes to the concept page vl-klaar-voor-18/privacy.html (concept, not approved).
The existing templates are never edited, so no Dutch lesson changes. Run it again after a change to route-18.html.tpl, then
make.py build vl-klaar-voor-18 vl-verzekerd (the second Flemish demo, 20 Dec 2026, uses this template too) and vl_leerkrachtenblad.py for both."""
import os, re

F = os.path.dirname(os.path.abspath(__file__))
SRC = f'{F}/src/engine/route-18.html.tpl'
OUT = f'{F}/src/engine/vl-klaar-voor-18.html.tpl'

# Overrides for the Dutch table (nl); then the Flemish word fixes (VL_HELP is inserted again in the scope of V12S, which is another scope).
VL = r"""  // vl-klaar-voor-18 (vl_tpl.py): Flemish texts for a page that sends nothing; then the Flemish word fixes on every Dutch string.
  const VLS_NL = {
    consentChoice: 'Deze les stuurt niets: geen antwoorden en geen namen.', consent: '', privacyMore: 'Privacy (concept)',
    shareNoConfig: 'Deze Vlaamse demoles stuurt niets: geen antwoorden, geen namen en geen feedback. Er zijn geen accounts en geen cookies.',
    sendNoConfig: 'Deze demoles stuurt niets. Het formulier staat daarom uit. Mail uw feedback aan het adres op het leerkrachtenblad.',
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
    accProjNote: () => 'Richttijd per zaak, gelijk aan het leerkrachtenblad. Om 00:00 gaat elk tweetal via We stoppen naar de eindcheck. Met Esc gaat u terug naar het leerkrachtenscherm.'
  };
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
]


def main():
    s = open(SRC, encoding='utf-8', newline='').read()
    for old, new, n in CODE:
        c = s.count(old)
        assert c == n, f'{c}x (want {n}): {old[:90]!r}'
        s = s.replace(old, new)
    assert not any(x in VL + VL_HELP + VL12 for x in ('\u2014', '\u2013')), 'dash in the Flemish texts'
    open(OUT, 'w', encoding='utf-8', newline='').write(s)
    print(f'{OUT}: {len(CODE)} changes')


if __name__ == '__main__':
    main()
