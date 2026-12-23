#!/usr/bin/env python3
"""vl_leerkrachtenblad.py [slug]: write <slug>/leerkrachtenblad.pdf (A4, Chromium print), the Flemish teacher sheet of a hidden Flemish demo.
slug: vl-klaar-voor-18 (default, 19 Dec 2026), vl-verzekerd (20 Dec 2026) or vl-studentenjob (23 Dec 2026); all three use the same template.

It reuses docentpdf.render (same layout and blocks as every Docentblad) and only changes words and the footer, so docentpdf.py and the
Dutch lessons stay as they are:
  - Docentblad -> Leerkrachtenblad, antwoorden -> verbetersleutel, kamers -> zaken, jaarplanner -> checklist (Flemish words with a source:
    docs/expansie/vl-taalkeuzes.md);
  - a box "Wat deze les doet": nothing is sent, the facts were checked on 19 Dec 2026 (with the sources), the concept AI sentence;
  - the footer has placeholders, not a personal address: [projectmailadres], [naam stichting] and [eigen domein] are besluit 3 of the
    expansieplan; the line "Les-build ... · slotcode ..." as the stamp of the Dutch PDFs.
Run: python3 tools/lesfabriek/vl_leerkrachtenblad.py [slug]   (after make.py build <slug>)"""
import os, re, json, sys
F = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, F)
import docentpdf as D
from playwright.sync_api import sync_playwright

REPO = os.path.dirname(os.path.dirname(F))
SLUG = sys.argv[1] if len(sys.argv) > 1 else 'vl-klaar-voor-18'
assert SLUG in ('vl-klaar-voor-18', 'vl-verzekerd', 'vl-studentenjob'), SLUG
OUT = f'{REPO}/{SLUG}/leerkrachtenblad.pdf'
PH_MAIL, PH_ORG, PH_DOMAIN = '[projectmailadres]', '[naam stichting]', '[eigen domein]'

WORDS = [('Escape 18 · Docentblad', 'Escape 18 · Leerkrachtenblad'), ('docentblad</title>', 'leerkrachtenblad</title>'), (': antwoorden</h1>', ': verbetersleutel</h1>'),
         ('De vier kamers', 'De vier zaken'), ('<b>Kamer ', '<b>Zaak '), ('de jaarplanner op de kast', 'de checklist op de kast'),
         ('Met een Nederlandse stem', 'Met een Nederlandstalige stem'), ('Curriculum en Nibud', 'Eindtermen en bronnen')]


# the line on the fact check, per lesson (the first one keeps its words of 19 Dec 2026)
CHECKED = {
 'vl-klaar-voor-18': lambda L: f'<li>Elk bedrag en elke regel is op {D.nl_date(L["checked"])} met bron en datum gecontroleerd. De bedragen van de studietoelage gelden voor academiejaar 2026-27.</li>',
 'vl-studentenjob': lambda L: f'<li>Elke regel is op {D.nl_date(L["checked"])} met bron en datum gecontroleerd. De twee belastinggrenzen gelden voor loon van 2026; die voor 2027 waren er nog niet. Het contract, de loonbrieven en alle lonen zijn verzonnen.</li>',
 'vl-verzekerd': lambda L: f'<li>Elke regel is op {D.nl_date(L["checked"])} met bron en datum gecontroleerd. Alle bedragen in de polissen en de factuur zijn verzonnen. Of een kot verzekerd moet zijn: zie de vraag bij de FAQ (niet door een jurist bevestigd).</li>',
}


def extra(L):
    srcs = ''.join(f'<li>{D.e(s["name"])} ({D.nl_date(s["checked"])})</li>' for s in L['sources'].values())
    return ('<div class="card"><h3>Wat deze les doet</h3><ul class="bul">'
            '<li>De les stuurt niets: geen antwoorden, geen namen, geen feedback. Er zijn geen accounts. Alleen het hoogste getal van de eindbaas blijft als record op het toestel.</li>'
            + CHECKED[SLUG](L) +
            f'<li>Concept, nog niet bevestigd: deze les is gemaakt met behulp van kunstmatige intelligentie (Claude van Anthropic). Verantwoordelijk voor de inhoud is {PH_ORG}. '
            f'Fout gevonden? Meld het via {PH_MAIL}.</li></ul></div>'
            f'<h2>Bronnen</h2><ul class="bul small">{srcs}</ul>')


def render(L):
    h = D.render(L)
    for a, b in WORDS:
        assert a in h, a
        h = h.replace(a, b)
    h = re.sub(r'\b([Tt])weetallen\b', lambda m: ('D' if m.group(1) == 'T' else 'd') + "uo's", h)  # 20 Dec 2026: duo, like the lesson data
    h = re.sub(r'\b([Tt])weetal\b', lambda m: ('D' if m.group(1) == 'T' else 'd') + 'uo', h)
    # 20 Dec 2026: the footer of this sheet has up to 5 lines; the @page margin of docentpdf (16 mm at the bottom) is too small for it and the
    # CSS rule wins over the margin of page.pdf, so the last line of a page ran into the footer. 28 mm at the bottom (25 mm until the footer got more room), only on this sheet.
    assert h.count('@page{size:A4;margin:14mm 15mm 16mm}') == 1
    h = h.replace('@page{size:A4;margin:14mm 15mm 16mm}', '@page{size:A4;margin:14mm 15mm 28mm}')
    assert h.count('</style>') >= 1
    h = h.replace('</style>', 'li{margin-top:0;margin-bottom:0;line-height:1.3}</style>', 1)  # keeps the last source line off a page of its own
    h = re.sub(r'https://ollie0409\.github\.io/escape18/', PH_DOMAIN + '/', h)
    i = h.rindex('</body>')
    return h[:i] + extra(L) + h[i:]


def main():
    L = json.load(open(f'{F}/src/lesdata/{SLUG}.json', encoding='utf-8'))
    build = json.load(open(f'{F}/src/pages.json', encoding='utf-8'))[SLUG]['build']
    code = ''.join(next(r['digit'] for r in L['rooms'] if r['id'] == i) for i in L['kast']['order'])
    html = render(L)
    assert 'gmail' not in html and 'docent' not in re.sub(r'#docent', '', html).lower().replace('docenten/', ''), 'personal address or Dutch word left'
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        pg.set_viewport_size({'width': 680, 'height': 990}); pg.emulate_media(media='print')
        D.NODIG1[0] = True; pg.set_content(html, wait_until='load')
        if pg.evaluate("() => { const b = document.querySelector('.pb'); return b ? b.getBoundingClientRect().top : 0; }") > 1005:
            D.NODIG1[0] = False; html = render(L); pg.set_content(html, wait_until='load')
        # 20 Dec 2026 (review KAN 5): more room in the footer: every line is fixed and does not wrap (no "BY-NC-" / "SA 4.0" break), 8 pt, air above
        # the rule, 28 mm at the bottom of the page.
        ft = ('<div style="width:100%;font:8pt/1.35 Liberation Sans,Arial,sans-serif;color:#33474e;padding:2.5mm 15mm 0;display:flex;justify-content:space-between;align-items:flex-start;gap:8mm;border-top:1px solid #9fb0b3;white-space:nowrap">'
              f'<span>Lesmateriaal, geen financieel of juridisch advies.<br>Vlaamse demo, niet gepubliceerd. Lesversie {L["lessonVersion"]}.<br>Gecontroleerd op {D.nl_date(L["checked"])}. Geldig tot {D.nl_date(L["validUntil"])}.<br>Les-build {build} · slotcode {code}</span>'
              f'<span style="text-align:right"><b style="color:#036b66;font-size:9pt">{PH_DOMAIN}/{SLUG}/</b><br>Fout gevonden? {PH_MAIL}<br>{PH_ORG}<br>Licentie CC BY-NC-SA 4.0</span></div>')
        pg.pdf(path=OUT, format='A4', print_background=True, tagged=True, outline=True, display_header_footer=True, header_template='<span></span>', footer_template=ft,
               margin={'top': '14mm', 'bottom': '28mm', 'left': '15mm', 'right': '15mm'})  # bottom: same as the @page rule set in render()
        b.close()
    print(OUT)


if __name__ == '__main__':
    main()
