#!/usr/bin/env python3
"""Build the lesson catalogue (cards with a real lesson screen, filter chips, swipe rail or grid) and the dialog
"Ik wil meer weten" from lessons.json, and write them between the markers in index.html and lessen.html:
  <!-- catalogus:start --> ... <!-- catalogus:end -->   and   <!-- meerweten:start --> ... <!-- meerweten:end -->
Every live lesson page les/<slug>.html (7 Dec 2026) gets the block "Wilt u deze les geven?" under the buttons of its hero and the
same dialog, filled in for that lesson, with paths from les/ (../) and the two scripts it needs (../config.js, ../assets/catalogus.js):
  <!-- lesmeer:start --> ... <!-- lesmeer:end -->  (after the links-note of the hero)  and  <!-- meerweten:start --> ... <!-- meerweten:end -->
  (just before </main>). The dialog posts to the backend, so the CSP of a lesson page needs connect-src for the Google Apps Script
  origins; this tool sets that directive on the lesson pages (nothing else in their policy). It also writes the absolute hreflang links
(nl, en when en/<slug>/ exists, x-default) after the canonical link of every lesson page.
Run from the repo root: python3 tools/catalogus.py
  then: python3 tools/csp.py --write index.html lessen.html les/*.html   (and check: python3 tools/csp.py index.html lessen.html les/*.html)
Images: assets/img/lessen/<slug>.webp (600x375) and <slug>@2x.webp (1200x750), room 1 of the pupil screen.
Behaviour lives in assets/catalogus.js, styles in assets/e18.css (section "Lesson catalogue") and assets/les.css (block lesmeer)."""
import html, json, os, re, sys, urllib.parse

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
CONTACT = 'olivierrunge@gmail.com'
SITE = 'https://ollie0409.github.io/escape18/'
# connect-src of a lesson page: only the backend (assets/catalogus.js posts {action:'interest'} to the endpoint in config.js).
LES_CONNECT = 'connect-src https://script.google.com https://script.googleusercontent.com'
# Homepage order: the money lessons first, then wonen, werk en meedoen, then Route 18 as an extra.
ORDER = ['eerste-maand', 'verzekerd', 'zorgpremie-achterstand', 'eerste-bijbaan', 'eerste-bijbaan-mbo', 'belasting-terug',
         'toeslag-terugbetalen', 'rekening-blijft-liggen', 'lenen-en-rood-staan', 'maandbudget', 'bankzaken', 'kopen-onder-druk', 'studiefinanciering', 'studiefinanciering-mbo',
         'studieschuld', 'huurder-rechten', 'op-kamers', 'werk-rechten', 'je-eerste-maand-vmbo', 'je-eerste-stem', 'route-18']
EXTRA = {'route-18'}
ROOM1 = {  # title of room 1 on the pupil screen, as in the image
    'eerste-maand': 'De brief en je DigiD', 'verzekerd': 'Moet of mag?', 'zorgpremie-achterstand': 'De eerste premie',
    'eerste-bijbaan': 'Je contract', 'eerste-bijbaan-mbo': 'Leren en werken', 'belasting-terug': 'Moet of mag?',
    'toeslag-terugbetalen': 'Een toeslag is een voorschot', 'rekening-blijft-liggen': 'Later betalen',
    'lenen-en-rood-staan': 'Rood staan', 'studiefinanciering': 'Aanvragen', 'studiefinanciering-mbo': 'Bijna 18',
    'studieschuld': 'Wat staat er op je overzicht?', 'huurder-rechten': 'De borg terug', 'op-kamers': 'De advertentie',
    'werk-rechten': 'Ziek', 'maandbudget': 'Geld erin, geld eruit', 'bankzaken': 'Je nieuwe pas', 'kopen-onder-druk': 'Reclame of mening?', 'je-eerste-maand-vmbo': 'De brief en je DigiD', 'je-eerste-stem': 'Mag ik al stemmen?', 'route-18': 'De routekaart'}
ZAAK = {'je-eerste-maand-vmbo': 'een rooster en een loonstrook naast elkaar', 'eerste-bijbaan-mbo': 'een loonstrook om na te kijken'}  # versie 1.3: het beeld is een missie
FILTERS = [('alle', 'Alle'), ('havovwo', 'havo/vwo'), ('mbo', 'mbo'), ('vmbo', 'vmbo')]
e = lambda s: html.escape(s, quote=True)


def groups(niveau):
    g = []
    if re.search(r'\b(havo|vwo)\b', niveau): g.append(('havovwo', 'havo/vwo'))
    if re.search(r'(?<![a-z])mbo\b', niveau): g.append(('mbo', 'mbo'))
    if 'vmbo' in niveau: g.append(('vmbo', 'vmbo 3-4'))
    return g


def klas(leerjaren):
    return re.sub(r'\s*\([^)]*\)', '', leerjaren).strip()


def mailto(title):
    q = urllib.parse.urlencode({'subject': 'Meer informatie over ' + title,
                                'body': 'Ik wil graag meer weten over de les ' + title + '.\n\nSchool: \n'}, quote_via=urllib.parse.quote)
    return 'mailto:' + CONTACT + '?' + q


def card(L):
    s, t = L['slug'], L['title']
    g = groups(L['niveau'])
    tags = ''.join('<li>' + e(lbl) + '</li>' for _, lbl in g)
    if s in EXTRA: tags = '<li class="extra">Extra</li>' + tags
    alt = 'Leerlingscherm uit de les ' + t + ': ' + ZAAK.get(s, 'kamer 1, ' + ROOM1.get(s, ''))
    return (f'<li class="cat-card" data-doel="{" ".join(k for k, _ in g)}">'
            f'<article aria-labelledby="cat-t-{s}">'
            f'<div class="cat-shot"><img src="assets/img/lessen/{s}.webp" srcset="assets/img/lessen/{s}.webp 1x, assets/img/lessen/{s}@2x.webp 2x" width="600" height="375" loading="lazy" decoding="async" alt="{e(alt)}"></div>'
            f'<div class="cat-body">'
            f'<ul class="cat-tags" aria-label="Doelgroep">{tags}</ul>'
            f'<h3 id="cat-t-{s}">{e(t)}</h3>'
            f'<p class="cat-desc">{e(L["description"])}</p>'
            f'<dl class="cat-meta"><dt>Duur</dt><dd>{int(L.get("duur_minuten") or 45)} minuten</dd><dt>Klas</dt><dd>{e(klas(L["leerjaren"]))}</dd></dl>'
            f'<div class="cat-btns"><a class="btn btn-primary" href="{s}/#docent" aria-label="Open voor de klas: {e(t)} (docentenscherm)">Open voor de klas</a>'
            f'<a class="btn btn-ghost" href="les/{s}.html" aria-label="Bekijk de les {e(t)}">Bekijk de les</a></div>'
            f'<p class="cat-mail"><a href="{e(mailto(t))}" data-meer="{s}" data-title="{e(t)}" aria-label="Mail mij de info over {e(t)}">Mail mij de info</a></p>'
            f'</div></article></li>')


CHEV = {'prev': '<path d="M15 5l-7 7 7 7"/>', 'next': '<path d="M9 5l7 7-7 7"/>'}


def section(lessons, page):
    n = len(lessons)
    home = page == 'home'
    head = ('<h2 id="cat-h">Kies een les</h2><p>' + str(n) + ' lessen van 45 minuten, elk los te geven. Eerst de lessen over geld. '
            'Route 18 is een extra les voor scholen zonder eigen studiekeuzeles.</p>') if home else (
            '<h2 id="cat-h">Alle lessen</h2><p>Bekijk een les voor de details, of laat de info per mail sturen. Op een telefoon swipet u door de lessen.</p>')
    view = '' if home else ('<div class="cat-view" role="group" aria-label="Weergave">'
                            '<button type="button" class="chip" data-view="rail" aria-pressed="false">Op een rij</button>'
                            '<button type="button" class="chip" data-view="grid" aria-pressed="true">Alles tonen</button></div>')
    steps = ''.join(f'<button type="button" class="iconbtn cat-step" data-step="{d}" aria-controls="cat-rail" aria-label="{lbl}">'
                    f'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">{CHEV[d]}</svg></button>'
                    for d, lbl in [('prev', 'Vorige lessen'), ('next', 'Volgende lessen')])
    chips = ''.join(f'<button type="button" class="chip" data-doel="{k}" aria-pressed="{"true" if k == "alle" else "false"}">{lbl}</button>' for k, lbl in FILTERS)
    foot = ('<ul class="cat-more" aria-label="Meer informatie"><li><a href="lessen.html">Alle lessen met aansluiting en docentblad</a></li>'
            '<li><a href="docenten/">Zo geeft u een les</a></li><li><a href="privacy.html">Privacy</a></li>'
            '<li><a href="over.html">Over Escape 18</a></li><li><a href="over.html#contact">Contact</a></li></ul>') if home else ''
    cls = 'section tint cat' if home else 'section tight cat'
    sid, v0 = ('lessen', 'rail') if home else ('catalogus', 'grid')
    footwrap = '<div class="wrap">' + foot + '</div>' if foot else ''
    return (f'<section class="{cls}" id="{sid}" aria-labelledby="cat-h" data-cat data-view="{v0}">\n'
            f'<div class="wrap"><div class="cat-head"><div class="cat-intro">{head}</div><div class="cat-ctrl">{view}{steps}</div></div>\n'
            f'<div class="cat-filters" role="group" aria-label="Filter op doelgroep"><span class="lbl" aria-hidden="true">Doelgroep</span>{chips}'
            f'<span class="count" role="status" aria-live="polite">{n} lessen</span></div></div>\n'
            f'<div class="cat-rail" id="cat-rail" tabindex="0" role="region" aria-roledescription="carrousel" aria-label="Lessen, met pijltjestoetsen te verschuiven">\n'
            f'<ul class="cat-list">\n' + '\n'.join(card(L) for L in lessons) + '\n</ul></div>\n'
            f'{footwrap}\n'
            f'</section>')


def dialog(base=''):
    # base: the way from the page to the site root ('' for index.html and lessen.html, '../' for les/<slug>.html). assets/catalogus.js
    # reads it from data-base for the paths it sets itself (image, lesson page, teacher screen).
    db = f' data-base="{base}"' if base else ''
    x = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>'
    return f'''<dialog class="dlg" id="meer" aria-labelledby="meer-h"{db}>
<div class="dlg-in">
<button type="button" class="iconbtn dlg-x" data-close aria-label="Sluiten">{x}</button>
<div class="dlg-les"><img src="" alt="" width="120" height="75" data-meer-img><p><span>Meer weten over</span> <b data-meer-title>deze les</b></p></div>
<div data-panel="form">
<h2 id="meer-h" class="sr">Meer weten over <span data-meer-title>deze les</span></h2>
<p class="dlg-lede">U krijgt binnen enkele minuten één mail: wat de les is, hoe u start en wat u nodig hebt.</p>
<form novalidate>
<div class="field"><label for="meer-mail">Uw e-mailadres</label><p class="hint" id="meer-mail-hint">Bij voorkeur uw school- of werkadres</p>
<input id="meer-mail" name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required maxlength="254" aria-describedby="meer-mail-hint meer-mail-note meer-mail-err">
<p class="softnote" id="meer-mail-note" aria-live="polite"></p><p class="err" id="meer-mail-err"></p></div>
<div class="field"><label for="meer-school">Naam van uw school <span class="opt">(niet verplicht)</span></label>
<input id="meer-school" name="school" type="text" autocomplete="organization" maxlength="120"></div>
<div class="hp" aria-hidden="true"><label for="meer-web">Laat dit veld leeg</label><input id="meer-web" name="website" type="text" tabindex="-1" autocomplete="off"></div>
<label class="checkrow"><input type="checkbox" name="newsletter"><span>Stuur mij ook de nieuwsbrief (4 keer per jaar)</span></label>
<p class="dlg-privacy">Ik gebruik uw e-mailadres alleen om u informatie over deze les te sturen, en de nieuwsbrief als u die aanvinkt. <a href="{base}privacy.html#interesse">Lees de privacyverklaring</a></p>
<div class="dlg-btns"><button type="submit" class="btn btn-primary" data-send>Stuur mij de informatie</button><button type="button" class="btn btn-ghost" data-close>Annuleren</button></div>
</form>
</div>
<div data-panel="done" hidden>
<h2 id="meer-done-h" tabindex="-1">Dank u</h2>
<p class="dlg-big" data-done="sent">U ontvangt binnen enkele minuten een mail met meer informatie.</p>
<p class="dlg-big" data-done="repeat" hidden>U had deze les al aangevraagd. De mail is al verstuurd.</p>
<div data-done="today" hidden><p class="dlg-big">U kreeg in de afgelopen 24 uur al een mail van Escape 18. Daarom komt er nu geen tweede mail.</p>
<p>Uw aanvraag voor <b data-meer-title>deze les</b> is bewaard. Hier vindt u de les meteen:</p>
<div class="dlg-btns"><a class="btn btn-ghost" data-meer-les href="{base}lessen.html">Bekijk de les</a><a class="btn btn-ghost" data-meer-docent href="{base}docenten/">Open het docentenscherm</a></div></div>
<p class="muted" data-done="sent repeat">Geen mail gezien? Kijk ook bij ongewenste mail.</p>
<div class="dlg-btns"><button type="button" class="btn btn-primary" data-close>Sluiten</button></div>
</div>
<div data-panel="fallback" hidden>
<h2 id="meer-fb-h" tabindex="-1">Versturen lukt nu niet</h2>
<p>Mail mij direct, dan stuur ik u de informatie over <b data-meer-title>deze les</b> zelf.</p>
<div class="dlg-btns"><a class="btn btn-primary" data-mailto href="mailto:{CONTACT}">Mail {CONTACT}</a><button type="button" class="btn btn-ghost" data-close>Sluiten</button></div>
<p class="muted small">Werkt de knop niet? Mail dan naar <span class="mail-inline">{CONTACT}</span>.</p>
</div>
</div>
</dialog>'''


def lesmeer(L):
    """Block under the hero buttons of les/<slug>.html: for a teacher who does not know the lesson yet. Without JavaScript the button
    is a mail link, like "Mail mij de info" on the homepage; with it, it opens the dialog for this lesson."""
    s, t = L['slug'], L['title']
    return (f'<div class="lesmeer noprint">'
            f'<h2>Wilt u deze les geven?</h2>'
            f'<p>Laat uw e-mailadres achter, dan krijgt u binnen enkele minuten de informatie over deze les en hoe u start.</p>'
            f'<p class="lesmeer-btn"><a class="btn btn-primary" href="{e(mailto(t))}" data-meer="{s}" data-title="{e(t)}">Ik wil meer weten</a></p>'
            f'<p class="small muted">Liever eerst kijken? <a href="{SITE}{s}/">Probeer het leerlingscherm</a>. Tik pas in de klas op Start de les.</p>'
            f'</div>')


def les_dialog():
    return dialog('../') + '\n<script src="../config.js" defer></script>\n<script src="../assets/catalogus.js" defer></script>'


def les_connect(path):
    s = open(path, encoding='utf-8').read()
    m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)">', s)
    if not m or 'connect-src ' not in m.group(1): sys.exit(f'{path}: no CSP with connect-src')
    csp = re.sub(r'connect-src [^;]*', LES_CONNECT, m.group(1))
    if csp != m.group(1): open(path, 'w', encoding='utf-8').write(s[:m.start(1)] + csp + s[m.end(1):])


def hreflang(path, slug):
    """Absolute hreflang links on les/<slug>.html (audit techniek-seo 8, 7 Dec 2026): nl (itself), en when en/<slug>/ exists, and
    x-default (the Dutch page). Written right after the canonical link; earlier hreflang links of the page are replaced.
    The English play pages en/<slug>/ come from the lesson factory; their return tags are set there, not here."""
    s = open(path, encoding='utf-8').read()
    url = SITE + 'les/' + slug + '.html'
    tags = [('nl', url)]
    if os.path.exists(ROOT + '/en/' + slug + '/index.html'): tags.append(('en', SITE + 'en/' + slug + '/'))
    tags.append(('x-default', url))
    block = ''.join(f'<link rel="alternate" hreflang="{l}" href="{h}">\n' for l, h in tags)
    s = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n', '', s)
    m = re.search(r'<link rel="canonical" href="[^"]*">\n', s)
    if not m: sys.exit(f'{path}: no canonical link')
    open(path, 'w', encoding='utf-8').write(s[:m.end()] + block + s[m.end():])


def put(path, marker, block):
    s = open(path, encoding='utf-8').read()
    a, b = f'<!-- {marker}:start -->', f'<!-- {marker}:end -->'
    if a not in s or b not in s: sys.exit(f'{path}: markers {marker} missing (see the docstring for where they go)')
    pre, rest = s.split(a, 1)
    _, post = rest.split(b, 1)
    open(path, 'w', encoding='utf-8').write(pre + a + '\n' + block + '\n' + b + post)


if __name__ == '__main__':
    data = json.load(open(ROOT + '/lessons.json', encoding='utf-8'))
    by = {L['slug']: L for L in data['lessons'] if L.get('status') == 'live'}
    assert sorted(by) == sorted(ORDER), 'lessons.json and ORDER differ: ' + str(sorted(set(by) ^ set(ORDER)))
    lessons = [by[s] for s in ORDER]
    put(ROOT + '/index.html', 'catalogus', section(lessons, 'home'))
    put(ROOT + '/lessen.html', 'catalogus', section(lessons, 'lessen'))
    for p in ('index.html', 'lessen.html'): put(ROOT + '/' + p, 'meerweten', dialog())
    for L in lessons:
        p = ROOT + '/les/' + L['slug'] + '.html'
        put(p, 'lesmeer', lesmeer(L))
        put(p, 'meerweten', les_dialog())
        les_connect(p)
        hreflang(p, L['slug'])
    print('catalogus: ' + str(len(lessons)) + ' lessen in index.html en lessen.html; blok en venster op ' + str(len(lessons)) + ' lespagina\'s')
