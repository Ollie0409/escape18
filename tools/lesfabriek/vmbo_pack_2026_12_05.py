#!/usr/bin/env python3
"""Pilot pack and checklist dag 1 for je-eerste-maand-vmbo (older engine), 4 Dec 2026 (needed before the lesson is listed).
Deel A: cover, divider, 01 lesplan (= the docentblad, vmbo_docentpdf.py), 02 checklist, 03 lesplan from the teacher screen (t-print),
04 antwoordblad (t-sheet-print, always on page 9 as the Lesdag link expects; evaluation and privacy fill up to it), 05 evaluatie,
06 privacy; Deel B: divider, 07 informatiebrief, 08 exit tickets, 09 kaart voor thuis (t-home-print), 10 Kamers op papier (t-paper-print).
Generic sections come from pilotpack.py with a small stand-in for its Lesson class. The lesson page is opened at its site address
(BASE, https://ollie0409.github.io/escape18/...) and served from the repo by Playwright routing, so nothing leaves the machine and the
engine prints show the site address, not a local one (7 Dec 2026: the 4 Dec pack printed the address of the local build server on its answer sheet).
Usage: vmbo_pack_2026_12_05.py <repo>"""
import sys, os, json, tempfile, types, html, urllib.parse
from pypdf import PdfReader, PdfWriter
from playwright.sync_api import sync_playwright
import pilotpack as P
import checklist as C

REPO = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = 'https://' + P.SITE  # the site address; requests to it are answered from REPO (serve below), every other request is refused
SLUG = 'je-eerste-maand-vmbo'
URL = f'{P.SITE}/{SLUG}'
e = lambda s: html.escape(str(s), quote=False)
L = types.SimpleNamespace(
    title='Je eerste maand als 18-jarige (vmbo)', slug=SLUG, url=URL, level='vmbo 3 en 4', total=45, stop=33,
    rooms=[{'title': t} for t in ['De brief en je DigiD', 'Je loonstrook', 'Een verdacht berichtje', 'Aanmelden']],
    d={'lead': 'Een brief van je zorgverzekeraar lezen, je loonstrook nakijken, een nepbericht over je telefoonabonnement herkennen en op tijd aanmelden bij het mbo.'},
    pupil=lambda s, which='plan': s, short=True, mbo=False)

CHECK = f'''<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Checklist dag 1: {e(L.title)}</title><style>{C.CSS}</style></head><body>
<div class="top"><div class="badge">18</div><div class="tt"><h1>Checklist dag 1</h1><div class="sub"><b>{e(L.title)}</b> · vmbo 3 en 4 · 45 minuten · {URL}/</div></div><div class="stop"><small>Stopmoment</small><span>minuut 33</span></div></div>
<div class="meta"><div>Datum en lesuur:</div><div>Klas:</div><div>Ja of Nee bij delen:</div></div>
<h2>Dit moet <small>een kwartier, de dag ervoor</small></h2>
<div class="it"><span class="cb"></span><span><b>Lees het docentblad.</b> Twee pagina's: {URL}/docent.pdf</span></div>
<div class="it"><span class="cb"></span><span><b>Print het antwoordblad</b> (knop Antwoordblad afdrukken op het docentenscherm). Zet het niet op het bord.</span></div>
<div class="it"><span class="cb"></span><span><b>Test de link op een computer van school.</b> Open via het schoolnetwerk de docentlink: {URL}/#docent. Zie je het docentenscherm? Dan werkt het.</span></div>
<p class="small">Nodig in de les: een laptop of Chromebook per tweetal, opgeladen (een telefoon alleen als je school dat in de klas toestaat), een digibord of beamer, pen en papier voor de cijfers.</p>
<h2>Dit mag <small>extra zekerheid, als je tijd hebt</small></h2>
<div class="it"><span class="cb"></span><span>Test één laptop of Chromebook van een leerling. Zie je het startscherm van de les? Dan werkt de link. Tik nog niet op Start.</span></div>
<div class="it"><span class="cb"></span><span>Print Kamers op papier als reserve, één per tweetal. Het antwoordblad heb je al.</span></div>
<div class="it"><span class="cb"></span><span>Zet de link vooraf in Magister, Teams of Classroom. Dan hoeft niemand hem over te typen.</span></div>
<div class="it"><span class="cb"></span><span>Probeer je de les vooraf uit? Tik daarna voor je echte klas op Nieuwe klas.</span></div>
<p class="small">Sommige schoolnetwerken blokkeren het versturen van antwoorden. De les werkt dan precies hetzelfde. Je ziet na de stop alleen geen klasresultaten.</p>
<h2>Vlak voor de les <small>5 minuten</small></h2>
<div class="it"><span class="cb"></span><span>Open {URL}/#docent op het digibord.</span></div>
<div class="it"><span class="cb"></span><span>Kies Ja of Nee bij delen. Dan verschijnen de klascode van 5 tekens en de korte link. Twijfel je bij delen? Kies Nee.</span></div>
<div class="it"><span class="cb"></span><span>Zet het bord in Projectiemodus: groot, met de klascode, de QR-code en de klok.</span></div>
<h2>De les <small>de minuten van het lesplan in het docentblad</small></h2>
<table><tr><th>Minuut</th><th>Wat doe je</th></tr>
<tr><td>0 tot 3</td><td><b>Uitleg.</b> Link en klascode staan op het bord. Twee leerlingen op één scherm. Zeg: de verhalen zijn verzonnen, de regels zijn echt.</td></tr>
<tr><td>3 tot 5</td><td><b>Startcheck.</b> Vier vragen. Ze zien nog niet wat goed is. Geef geen hints.</td></tr>
<tr><td>5 tot 33</td><td><b>Escape.</b> Start de klastimer. Loop rond. Wijs naar de regel, niet naar het antwoord.</td></tr>
<tr><td>33</td><td><b>Stop op minuut 33.</b> Tik op Stop de escape. Iedereen stopt, ook wie nog niet klaar is. Lees de code niet voor: laat iedereen op We stoppen tikken en dan op Naar de eindcheck.</td></tr>
<tr><td>33 tot 35</td><td><b>Eindcheck.</b> Vier andere vragen over dezelfde regels.</td></tr>
<tr><td>35 tot 40</td><td><b>Nabespreken.</b> Begin bij de kamer die het lastigst was. Vraag niet naar eigen ervaringen of naar geld thuis.</td></tr>
<tr><td>40 tot 42</td><td><b>Afsluiten.</b> Elke leerling kiest een als-dan-plan in Mijn 18-plan. Noem de hulp: mentor, Geldfit (0800-8115) en de gemeente.</td></tr>
<tr><td>42 tot 45</td><td><b>Reserve.</b> Speling voor inloggen dat uitloopt. Het stopmoment blijft minuut 33.</td></tr></table>
<p class="small"><b>Na de les:</b> vul het Lesverslag en de vragen Voor Escape 18 in op het docentenscherm, ongeveer een minuut. Geen tijd? Gebruik de papieren evaluatie en stuur een foto naar {P.CONTACT}. <b>Gaat er iets mis?</b> Op het docentenscherm staat Probleem? met oplossingen. Geen laptops? Gebruik Kamers op papier. Vragen? Mail naar {P.CONTACT}.</p>
<p class="small">Escape 18 is gratis. De eerste scholen geven de lessen in december en januari. Er is nog geen onderzoek naar het effect. Gemaakt door Olivier Runge, student Erasmus Universiteit Rotterdam, met hulp van AI (Claude). Lesmateriaal CC BY-NC-SA 4.0.</p>
</body></html>'''



def serve(route):
    """Answer a request to the site address with the file from the repository (index.html for a folder), 404 when there is none."""
    path = urllib.parse.unquote(urllib.parse.urlsplit(route.request.url).path)
    rel = path[len('/escape18'):] if path.startswith('/escape18') else path
    f = os.path.normpath(os.path.join(os.path.abspath(REPO), rel.lstrip('/') + ('index.html' if rel.endswith('/') or rel == '' else '')))
    if f.startswith(os.path.abspath(REPO) + os.sep) and os.path.isfile(f): route.fulfill(path=f)
    else: route.fulfill(status=404, body='')


def main():
    td = tempfile.mkdtemp(prefix='pp-vmbo-')
    with sync_playwright() as pw:
        br = pw.chromium.launch(); ctx = br.new_context(viewport={'width': 1280, 'height': 900})
        ctx.route('**/*', lambda r: r.abort())  # registered first, so it only handles what serve does not
        ctx.route(BASE + '/**', serve)
        pg = ctx.new_page()
        pg.add_init_script('window.E18_TEST_NO_READ_GATE=true')
        pg.goto(f'{BASE}/{SLUG}/#docent'); pg.wait_for_timeout(1500)
        pg.evaluate('window.print=()=>{}')
        eng = {}
        for act in ['t-print', 't-sheet-print', 't-home-print', 't-paper-print']:
            pg.goto(f'{BASE}/{SLUG}/#docent'); pg.wait_for_timeout(1200); pg.evaluate('window.print=()=>{}')
            pg.click(f'[data-action="{act}"]'); pg.wait_for_timeout(600)
            pg.emulate_media(media='print'); fn = f'{td}/{act}.pdf'
            pg.pdf(path=fn, prefer_css_page_size=True, print_background=True); pg.emulate_media(media='screen'); eng[act] = fn
        pg.close(); pg = br.new_page()

        def render(name, htm, foot=True, css_page=True):
            fn = f'{td}/{name}.pdf'; pg.set_content(htm); pg.wait_for_timeout(150)
            pg.pdf(path=fn, prefer_css_page_size=css_page, print_background=True, display_header_footer=foot, header_template='<div></div>',
                   footer_template=P.FOOT.format(title=e(L.title)) if foot else '<div></div>')
            return fn
        chk = render('chk', CHECK, foot=False)
        n = lambda f: len(PdfReader(f).pages)
        A_head = [('divA', render('divA', P.sec_divider('A'))), ('01', f'{REPO}/{SLUG}/docent.pdf'), ('02', chk), ('03', eng['t-print'])]
        has = lambda nm: f'{REPO}/docenten/{nm}' if os.path.exists(f'{REPO}/docenten/{nm}') else None
        p66 = bool(has('klasstrook.pdf'))  # PR #66 in: its evaluation, exit ticket and class strip replace the generated ones
        fill = [('05', (has('evaluatie-docent.pdf') if p66 else None) or render('eval', P.sec_eval(L))), ('06', render('priv', P.sec_priv(L)))]
        def fit(head):
            used = 1 + sum(n(f) for _, f in head); before, after = [], []
            for k, f in fill:  # fill up to page 8 so the antwoordblad starts on page 9
                if used + n(f) <= 8: before.append((k, f)); used += n(f)
                else: after.append((k, f))
            return used, before, after
        used, before, after = fit(A_head)
        if used != 8:  # 03 behind the answers
            used, before, after = fit(A_head[:3]); after = [('03', eng['t-print'])] + after; A_head = A_head[:3]
        assert used == 8, f'antwoordblad would start on page {used + 1}'
        after += ([('06b', has('bij-storing.pdf'))] if has('bij-storing.pdf') else []) + ([('06c', has('klasstrook.pdf'))] if p66 else [])
        parts = A_head + before + [('04', eng['t-sheet-print'])] + after + [
            ('divB', render('divB', P.sec_divider('B'))), ('07', render('info', P.sec_info(L))), ('08', (has('exit-ticket.pdf') if p66 else None) or render('exit', P.sec_exit(L), foot=False)),
            ('09', eng['t-home-print']), ('10', eng['t-paper-print'])]
        names = {'01': 'Docentblad: lesplan, kamers en gespreksvragen', '02': 'Checklist voor de dag zelf', '03': 'Lesplan en antwoorden (uit het docentenscherm)',
                 '04': 'Antwoordblad met de code (uit het docentenscherm)', '05': 'Evaluatie voor de docent', '06': 'Privacy in het kort, voor de school (FG)',
                 '07': 'Informatiebrief voor leerlingen en ouders', '08': 'Exit tickets (zonder naam)' if p66 else 'Exit tickets (4 per A4, zonder naam)', '06b': 'Bij storing: wat u doet als de les niet laadt', '06c': 'Klasstrook: de klasgetallen op papier', '09': 'Kaart voor thuis (uit het docentenscherm)',
                 '10': 'Kamers op papier, één per tweetal (uit het docentenscherm)'}
        toc = [('part', 'Deel A: voor u (met antwoorden)')]; pno = 2; partB = None; spans = {}
        for k, f in parts:
            c = n(f)
            if k == 'divB': toc.append(('part', 'Deel B: om uit te delen (zonder antwoorden)')); partB = pno + 1
            if k in names: toc.append((k, names[k], pno, pno + c - 1)); spans[k] = (pno, pno + c - 1)
            pno += c
        cover = render('cover', P.sec_cover(L, toc, partB, pno - 1, '4 december 2026'))
        br.close()
    w = PdfWriter()
    for f in [cover] + [f for _, f in parts]:
        for x in PdfReader(f).pages: w.add_page(x)
    w.add_metadata({'/Title': f'Pilotpakket {L.title}'}); P.stamp(w, L.title)
    out = f'{REPO}/pilotpakket/{SLUG}.pdf'
    with open(out, 'wb') as fh: w.write(fh)
    import shutil; shutil.copy(chk, f'{REPO}/docenten/checklist-dag-1-{SLUG}.pdf')
    print(json.dumps({'out': out, 'pages': len(w.pages), 'sections': spans}, ensure_ascii=False))


if __name__ == '__main__':
    main()
