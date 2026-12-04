#!/usr/bin/env python3
"""Docentblad (docent.pdf) for je-eerste-maand-vmbo, 4 Dec 2026 (review overzichtschat: the vmbo lesson had none).
Same layout as docentpdf.py; content follows the vmbo page (same engine as eerste-maand: stop at minute 33, lock 1724).
Usage: vmbo_docentpdf.py <out.pdf>"""
import sys, os, html
from playwright.sync_api import sync_playwright
from docentpdf import CSS

e = lambda s: html.escape(s, quote=False)
URL = 'https://ollie0409.github.io/escape18/je-eerste-maand-vmbo/'
TITLE = 'Je eerste maand als 18-jarige (vmbo)'
PLAN = [
    ('0 tot 3', 3, 'Uitleg', 'Laat het docentenscherm zien. Leerlingen openen de link en werken met z’n tweeën op één scherm. Zeg: de mensen, de bedrijven en de bedragen zijn verzonnen. De regels zijn echt.'),
    ('3 tot 5', 2, 'Startcheck', 'Elk tweetal beantwoordt 4 vragen (vorm A of B) voordat de klok start. Geef geen hints.'),
    ('5 tot 33', 28, 'Escape', 'Start de klastimer. Tweetallen spelen vier kamers en schrijven elk cijfer op. Loopt een tweetal achter? Wijs naar de regel, niet naar het antwoord.'),
    ('33', None, 'Stop', 'Druk op Stop de escape. Iedereen tikt op We stoppen en dan op Naar de eindcheck. Lees de code van het slot niet voor. Later begonnen? Stop toch op minuut 33.'),
    ('33 tot 35', 2, 'Eindcheck', 'De andere vorm: 4 vragen over dezelfde regels. Daarna ziet elk tweetal wat het goed had, voor en na.'),
    ('35 tot 40', 5, 'Nabespreken', 'Vraag met handopsteken: wie had bij de startcheck alles goed? En bij de eindcheck? Begin bij de lastigste kamer. Vraag niet naar eigen ervaringen.'),
    ('40 tot 42', 2, 'Afsluiten', 'Elke leerling kiest een als-dan-plan in Mijn 18-plan. Niemand hoeft het voor te lezen.'),
    ('42 tot 45', 3, 'Reserve', 'Voor inloggen dat uitloopt of een langer gesprek. De escape stopt altijd op minuut 33.'),
]
PREP = [
    ('Link en klascode op het bord', 'Open de docentlink (eindigt op #docent). Daar staat de klascode. Test de link: zie je het startscherm van de les, dan werkt hij.'),
    ('Apparaten', 'Een laptop, Chromebook, tablet of telefoon per tweetal. Leerlingen gaan naar de link en typen de klascode in. Een QR-code mag ook.'),
    ('Papier', 'Pen en papier voor de cijfers. Geen apparaten? Gebruik Kamers op papier op het docentenscherm.'),
    ('Bord', 'Een beamer of digibord voor het docentenscherm.'),
    ('Hele of korte les', 'Hele les: vier kamers. Korte les: twee kamers, zie het docentenscherm.'),
]
ROOMS = [
    ('De brief en je DigiD', '15 december', 'In een brief van de zorgverzekeraar de opdracht met de uiterste datum vinden en zeggen vanaf welke maand je zelf premie betaalt. Weten dat je voor zorgtoeslag eerst DigiD nodig hebt.'),
    ('Je loonstrook', 'december', 'Een loonstrook naast het rooster leggen, de ontbrekende uren vinden en het goede brutoloon, vakantiegeld en nettoloon uitrekenen.'),
    ('Een verdacht berichtje', '3 januari', 'In een sms over een telefoonabonnement twee waarschuwingssignalen vinden en zeggen hoe je zelf nagaat of het bericht echt is.'),
    ('Aanmelden', 'mbo', 'Weten dat je je voor het mbo uiterlijk 1 april aanmeldt, bij de school van de opleiding, en dat je dan recht op toelating hebt als je aan de eisen voldoet en er plek is.'),
]
DISCUSS = [
    ('Kamer 1', 'Wat verandert er rond je 18e bij je zorgverzekering? Wie kan je helpen als een brief lastig is?'),
    ('Kamer 2', 'Er mist een dienst op een loonstrook. Hoe zeg je dat tegen je baas?'),
    ('Kamer 3', 'Waarom trappen mensen soms toch in een nepbericht, ook als ze de signalen kennen?'),
    ('Kamer 4', 'Hoe zorg je dat je een belangrijke datum, zoals 1 april, niet mist?'),
]
CARE = [
    'Sommige leerlingen hebben thuis weinig geld of schulden. Vraag niet naar eigen ervaringen of naar het geld thuis. Praat alleen over de situaties in de les.',
    'Niet iedereen heeft een bijbaan. Zeg: je rekent met het loon uit de les.',
    'Geldzorgen? Praat met je mentor. Gratis hulp: Geldfit (geldfit.nl, 0800-8115) en je gemeente. Noem dit ook aan het eind van de les.',
]


def render():
    p = []
    p.append(f'<div class="head"><div><div class="eyebrow">Escape 18 · Docentblad</div><h1>{e(TITLE)}</h1><p class="sub"><b>Voor wie en wanneer.</b> '
             'Voor vmbo 4 en kader, leerlingen van ongeveer 15 tot 17 jaar. Vmbo 3: gebruik de korte les en bespreek vooral kamer 3 en 4. Een versie van Je eerste maand als 18-jarige met kortere en eenvoudigere teksten. '
             'Leerlingen werken met z’n tweeën op één scherm. Les van 45 minuten.</p></div><div class="badge">45<small>minuten</small></div></div><hr class="rule">')
    p.append('<p>Kamer 3 gaat over een nepbericht over je telefoonabonnement, kamer 4 over aanmelden bij het mbo. De start- en eindcheck zijn dezelfde als in Je eerste maand als 18-jarige.</p>')
    p.append('<div class="boxes"><div class="box stop"><h3>Stop de escape</h3><p>Druk op Stop de escape. Lees de code niet voor. Iedereen tikt op We stoppen en Naar de eindcheck.</p>'
             '<p class="small">De escape stopt altijd op minuut 33.</p></div>'
             '<div class="box code"><h3>Code van het slot</h3><div class="digits">1724</div><p class="small">kamer 1: <b>1</b> · kamer 2: <b>7</b> · kamer 3: <b>2</b> · kamer 4: <b>4</b>. Niet voorlezen en niet op het bord tonen.</p></div></div>')
    rows = []
    for when, mins, title, text in PLAN:
        cls = ' class="stoprow"' if mins is None else ''
        rows.append(f'<tr{cls}><td><b>{when}</b></td><td class="n">{mins or ""}</td><td><b>{e(title)}:</b> {e(text)}</td></tr>')
    p.append('<h2>Lesplan</h2><table><tr><th>Lesminuut</th><th>Min.</th><th>Wat je doet</th></tr>' + ''.join(rows) + '</table>')
    p.append('<p class="small">3 + 2 + 28 = 33, dan 2 + 5 + 2 + 3 (reserve) = 45 minuten.</p>')
    p.append('<h2>Voorbereiden</h2><ul class="chk">' + ''.join(f'<li><b>{e(a)}.</b> {e(b)}</li>' for a, b in PREP) + '</ul>')
    p.append('<div class="pb"></div><div class="eyebrow">Escape 18 · Docentblad · Blad 2</div><h1 style="font-size:17pt">' + e(TITLE) + '</h1>')
    p.append('<div style="break-inside:avoid"><h2>De vier kamers <small>De leerling kan:</small></h2><table>' + ''.join(
        f'<tr><td class="n"><b>{i}</b></td><td><b>{e(t)} ({e(w)}).</b> {e(g)}</td></tr>' for i, (t, w, g) in enumerate(ROOMS, 1)) + '</table></div>')
    p.append('<h2>Gespreksvragen voor het nabespreken <small>Kies er één of twee als de tijd kort is.</small></h2>')
    p += [f'<p class="q"><b>{k}:</b> {e(q)}</p>' for k, q in DISCUSS]
    p.append('<div class="card"><h3>Slotvraag</h3><p>Welke controle doe je voortaan zelf, bijvoorbeeld bij een loonstrook? Stel deze vraag aan een paar tweetallen. Het is geen toets.</p></div>')
    p.append('<h2>Let op</h2><ul class="bul">' + ''.join(f'<li>{e(c)}</li>' for c in CARE) + '</ul>')
    p.append('<p class="small">Antwoorden, bronnen en Kamers op papier staan op het docentenscherm (de link met #docent).</p>')
    return f'<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>{e(TITLE)} docentblad</title><style>{CSS}</style></head><body>{"".join(p)}</body></html>'


def make(out):
    ft = ('<div style="width:100%;font:7.5pt Liberation Sans,Arial,sans-serif;color:#33474e;padding:0 15mm;display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #9fb0b3">'
          '<span>Educatief materiaal, geen financieel of juridisch advies.<br>Gecontroleerd op 4 december 2026. Geldig tot 31 juli 2027.</span>'
          f'<span style="text-align:right"><b style="color:#036b66;font-size:9pt">{URL}</b><br>Vragen of een fout gevonden? olivierrunge@gmail.com</span></div>')
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page()
        pg.set_content(render(), wait_until='load')
        pg.pdf(path=out, format='A4', print_background=True, display_header_footer=True, header_template='<span></span>', footer_template=ft,
               margin={'top': '14mm', 'bottom': '20mm', 'left': '15mm', 'right': '15mm'})
        b.close()
    return out


if __name__ == '__main__':
    print(make(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'je-eerste-maand-vmbo', 'docent.pdf')))
