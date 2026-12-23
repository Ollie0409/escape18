#!/usr/bin/env python3
"""de_pakket.py [kit-folder]: write docs/expansie/de-lehrkraftpaket.pdf (3 pages A4), what a first German teacher reads before the hidden German demos.

Page 1: the two Einheiten on one page, with the link to the NRW Bildungsplaene and the 45-minute plan. Page 2: five precise questions with room
to write. Page 3: an honest status page. Codes, versions, plan times and the Bildungsplan sentence come from the lesson data.
With a folder argument it also writes, into that folder, "Zuerst lesen.pdf" and the two teacher sheets for the reading kit: the same sheets as
on the site (de_lehrkraefteblatt.py), but without the open contact fields and without pointing at pages the reader does not have.
Nothing is published or sent. Run: python3 tools/lesfabriek/de_pakket.py [folder]   (after make.py build of the two lessons)"""
import json, os, shutil, sys
from playwright.sync_api import sync_playwright
from pypdf import PdfReader

F = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(F))
sys.path.insert(0, F)
from de_lehrkraefteblatt import sheet  # noqa: E402

OUT = f'{REPO}/docs/expansie/de-lehrkraftpaket.pdf'
SLUGS = ('de-akte-azubi', 'de-erstes-gehalt')
L = {k: json.load(open(f'{F}/src/lesdata/{k}.json', encoding='utf-8')) for k in SLUGS}
CODE = {k: ''.join(next(r['digit'] for r in v['rooms'] if r['id'] == i) for i in v['kast']['order']) for k, v in L.items()}
V = {k: v['lessonVersion'] for k, v in L.items()}
BEZUG = {k: 'Bezug:' + v['teacher']['goal'].split('Bezug:')[1] for k, v in L.items()}


def span(plan, *titles):
    """Start and end minute of a run of plan steps, taken from the lesson data."""
    steps = [p for p in plan if p['title'] in titles]
    assert len(steps) == len(titles), titles
    return f"{min(p.get('from', p.get('at')) for p in steps)} bis {max(p.get('to', p.get('at')) for p in steps)}"


PARTS = (('Einstieg, Rollen, Startcheck (4 Fragen und 1 Kontrollfrage)', ('Start im Plenum', 'Seite öffnen und Rollen', 'Startcheck')),
         ('Vier Fälle und Aktenschrank. Timer: 24 Minuten, stoppt bei 00:00 von selbst', ('Vier Fälle', 'Stopp')),
         ('Endcheck', ('Endcheck',)), ('Besprechung mit vier Aussagen', ('Besprechung',)),
         ('Mein nächster Schritt: eine Frist, ein Datum. Am Ende Reserve', ('Mein nächster Schritt', 'Reserve')))
TIMES = [[span(v['teacher']['plan'], *t) for _, t in PARTS] for v in L.values()]
assert TIMES[0] == TIMES[1], 'the two lessons have different plans'

CSS = """@page{size:A4;margin:13mm 14mm 12mm}*{box-sizing:border-box}body{font:10.2pt/1.38 'Liberation Sans',Arial,sans-serif;color:#10262f;margin:0;hyphens:manual}
.p{break-after:page;position:relative}.p:last-child{break-after:auto}.k{font-weight:700;color:#036b66;letter-spacing:.06em;text-transform:uppercase;font-size:8.6pt;margin:0}
h1{font-size:19pt;line-height:1.12;margin:1mm 0 2mm}h2{font-size:12pt;margin:4mm 0 1.4mm;color:#036b66}p{margin:0 0 1.8mm}ul{margin:0 0 2mm;padding-left:5mm}li{margin:.5mm 0}
table{border-collapse:collapse;width:100%;font-size:9.1pt;line-height:1.32}th,td{border:1px solid #9fb0b3;padding:1.4mm 1.8mm;text-align:left;vertical-align:top}th{background:#e8efed}
.box{background:#fff6df;border-left:4px solid #f2b43c;padding:2mm 3mm;border-radius:2mm;margin:3mm 0}.q{border:1.4px solid #036b66;border-radius:3mm;padding:2.4mm 3.4mm;margin:0 0 3mm;break-inside:avoid}
.q b.n{display:inline-block;width:6.4mm;height:6.4mm;line-height:6.4mm;text-align:center;border-radius:50%;background:#036b66;color:#fff;margin-right:1.6mm}.l{border-bottom:1px solid #9fb0b3;height:6.4mm}
.q ul{margin:0}.ja{color:#036b66;font-weight:700}.nee{color:#a3313a;font-weight:700}.p3 h2{margin:3.5mm 0 1.2mm}
.f{font-size:8pt;color:#33474e;margin-top:2.4mm}"""

LESSONS = (('de-akte-azubi', 'Der Ausbildungsvertrag; das Paket (Widerruf beim Online-Kauf); später bezahlen (Ratenkauf); die Schufa-Daten',
            ['einen Ausbildungsvertrag prüfen: Probezeit, Mindestvergütung, Urlaub, Kündigung in der Probezeit', 'das Ende der Widerrufsfrist bestimmen',
             'den Aufpreis eines Ratenkaufs berechnen', 'falsche Einträge in einer Datenkopie finden und kostenlose Schuldnerberatung kennen']),
           ('de-erstes-gehalt', 'Die Abrechnung; die Steuer-ID; die Krankenkasse; das Rundum-Paket (Versicherungen und Verkaufsdruck)',
            ['eine Entgeltabrechnung prüfen und das Netto berechnen', 'sagen, welche Angaben der Betrieb zum Start braucht und wann Steuerklasse I und wann VI gilt',
             'begründen, warum sie selbst Mitglied einer Krankenkasse sind, und eine Kasse wählen', 'Pflicht, sinnvolle und überflüssige Versicherungen unterscheiden']))

ROWS1 = ''.join(f"<tr><td><b>{i}. {L[k]['title']}</b><br>Version {V[k]}<br>Code {CODE[k]}</td><td>{cases}</td><td><ul>{''.join(f'<li>{g}</li>' for g in goals)}</ul></td></tr>"
                for i, (k, cases, goals) in enumerate(LESSONS, 1))

P1 = f"""<section class="p"><p class="k">Escape 18 für Berufskollegs in NRW · Entwurf für eine erste Lehrkraft · Blatt 1 von 3</p><h1>Zwei Einheiten über Geld und Verträge in der Ausbildung</h1>
<p>Die Azubis übernehmen zu zweit ein (erfundenes) Büro. In vier Fällen helfen sie anderen Azubis mit echten deutschen Regeln. Vier Ziffern öffnen einen Aktenschrank. Jede Einheit dauert <b>45 Minuten</b> und braucht ein Gerät pro Team. Kein Konto, keine Namen: Es wird nichts gesendet.</p>
<table><tr><th style="width:19%">Einheit</th><th style="width:29%">Die vier Fälle</th><th>Danach können die Azubis</th></tr>{ROWS1}</table>
<h2>Bezug zum Bildungsplan</h2>
""" + ''.join(f"<p><b>{L[k]['title']}.</b> {BEZUG[k]}</p>" for k in SLUGS) + """
<h2>Die Unterrichtsstunde in fünf Teilen</h2>
<table><tr>""" + ''.join(f'<th style="width:20%">Minute {t}</th>' for t in TIMES[0]) + '</tr><tr>' + ''.join(f'<td>{a}</td>' for a, _ in PARTS) + """</tr></table>
<p class="f">Zu jeder Einheit gehört ein Lehrkräfteblatt (PDF) mit Ablauf, den Antworten zur Besprechung und sensiblen Punkten, außerdem ein Leseblatt (Word) mit dem vollständigen Text, allen Lösungen und Quellen.</p></section>"""

QS = [('Sprache.', 'Welche Wörter oder Sätze klingen übersetzt, oder würden Sie anders sagen? Bitte schreiben Sie das Wort und Ihren Vorschlag auf.', 2),
      ('Richtigkeit.', 'Welche Regel ist falsch oder zu kurz? Am meisten zweifeln wir hier:<ul>'
       '<li><i>Dein erstes Gehalt</i>, Fall 3: Beginn am 1. September, Krankenkasse nennen „spätestens am 14. September“. Ob der letzte Tag der 14. oder der 15. ist, haben wir nicht mit einer Quelle geklärt.</li>'
       '<li><i>Dein erstes Gehalt</i>, Fall 2: Ohne Steuer-ID rechnet der Betrieb mit Steuerklasse VI. Das stützt sich auf Papiere der Finanzverwaltung NRW; § 39c EStG haben wir nicht selbst gelesen.</li>'
       '<li><i>Akte Azubi</i>, Fall 1: „Gilt im Betrieb ein Tarifvertrag, zählt der Tarifvertrag.“ Ist das zu kurz für Ihre Azubis?</li></ul>', 2),
      ('Niveau.', 'Für welchen Bildungsgang und welches Ausbildungsjahr passt das? Wo steigen Ihre Azubis zuerst aus?', 3),
      ('Bildungsplan.', 'Stimmen die Fächer und Anforderungssituationen auf Blatt 1 für Ihren Fachbereich? Wo würden Sie die Einheit einsetzen?', 3),
      ('Würden Sie die Einheit so halten?', 'Ja oder nein? Wenn nein: Was müsste sich als Erstes ändern?', 3)]
P2 = """<section class="p"><p class="k">Escape 18 für Berufskollegs in NRW · Entwurf · Blatt 2 von 3</p><h1>Fünf Fragen an Sie</h1>
<p>Bitte spielen Sie <b>eine</b> Einheit selbst, so wie Ihre Azubis (etwa 25 Minuten), und schauen Sie danach in das Lehrkräfteblatt. Insgesamt brauchen Sie etwa eine Stunde, ohne Klasse. Bitte setzen Sie die Einheit noch <b>nicht</b> im Unterricht ein (siehe Blatt 3).</p>
<p><b>So öffnen Sie die Einheit:</b> Speichern Sie die Datei „Einheit Akte Azubi.html“ oder „Einheit Dein erstes Gehalt.html“ und klicken Sie sie doppelt an. Sie öffnet sich im Browser und sendet nichts. Ein Klassencode ist nicht nötig.</p>
<p>Antworten Sie einfach auf die Nachricht, mit der Sie dieses Paket bekommen haben. Kurz reicht, auch ein einzelnes Wort hilft.</p>""" + ''.join(
    f'<div class="q"><p><b class="n">{i}</b><b>{h}</b> {t}</p>' + '<div class="l"></div>' * n + '</div>' for i, (h, t, n) in enumerate(QS, 1)) + """
<p class="f">Wir nennen weder Ihren Namen noch Ihre Schule ohne Ihr Einverständnis. Wir bitten um keine Daten von Azubis.</p></section>"""

ROWS = [('Regeln und Beträge', '<span class="ja">Ja</span>, am 23. Dezember 2026, mit amtlichen Quellen und der Verbraucherzentrale verglichen', 'Von einer KI und von einer zweiten, unabhängigen KI. Nicht von einem Menschen mit Fachkenntnis'),
        ('Deutsche Lehrkraft', '<span class="nee">Nein</span>', 'Sprache, Niveau und Unterricht. Deshalb fragen wir Sie'),
        ('Juristische Prüfung', '<span class="nee">Nein</span>', 'Keine Juristin und kein Jurist hat die Einheiten gelesen'),
        ('Steuerberatung', '<span class="nee">Nein</span>', 'Keine Steuerberaterin und kein Steuerberater hat die Einheiten gelesen'),
        ('In einer deutschen Klasse gespielt', '<span class="nee">Nein</span>', 'Wir wissen nicht, ob 45 Minuten reichen und ob die Azubis Freude daran haben'),
        ('Zeit für die vier Fälle', '<span class="nee">Nur gerechnet</span>, nicht gemessen', 'Nach unserem Modell öffnen in 24 Minuten etwa 96 bis 97 von 100 Teams den Schrank, wenn sie still lesen, und 68 bis 72, wenn sie laut lesen. Geeicht ist das Modell an nur einer niederländischen Klasse'),
        ('Lernen die Azubis etwas dabei?', '<span class="nee">Nicht gemessen</span>', 'Wir versprechen keine Wirkung. Start- und Endcheck sind für das Team selbst'),
        ('Technik', '<span class="ja">Ja</span>, automatische Tests in Chrome', 'Nicht auf Geräten oder Lernplattformen eines Berufskollegs getestet'),
        ('Impressum und Datenschutz', '<span class="nee">Entwurf</span>', 'Anschrift und Kontakt stehen noch nicht fest. Die Dateien in diesem Paket senden nichts')]
P3 = """<section class="p p3"><p class="k">Escape 18 für Berufskollegs in NRW · Entwurf · Blatt 3 von 3</p><h1>Ehrlich: Was ist geprüft und was nicht?</h1>
<p>Stand: 23. Dezember 2026. Beide Einheiten sind Demofassungen. Sie sind nicht veröffentlicht.</p>
<table><tr><th style="width:23%">Was</th><th style="width:34%">Geprüft?</th><th>Was Sie wissen sollten</th></tr>""" + ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>' for a, b, c in ROWS) + """</table>
<h2>Wer dahintersteht</h2>
<ul><li>Escape 18 ist ein Projekt aus den Niederlanden. Verantwortlich ist eine niederländische Stiftung in Gründung in Rotterdam.</li>
<li>Die Einheiten sind mit Hilfe von künstlicher Intelligenz entstanden (Claude von Anthropic).</li>
<li>Keine Sponsoren. Personen, Betriebe, Verträge, Nachrichten und Preise in den Fällen sind erfunden, die Regeln sind echt.</li>
<li>Unterrichtsmaterial, keine Rechts-, Steuer- oder Finanzberatung.</li></ul>
<div class="box"><b>Was passieren muss, bevor eine Klasse damit arbeitet:</b> Eine deutsche Lehrkraft prüft Sprache und Inhalt, die offenen Rechts- und Steuerfragen werden fachkundig geklärt, und Impressum und Datenschutzhinweis sind fertig.</div></section>"""


def kit_sheets(browser, folder):
    man = json.load(open(f'{F}/src/pages.json', encoding='utf-8')); man = man.get('pages', man)
    for k in SLUGS:
        page = sheet(L[k], man[k]['build'])
        for old, new in (('Kontakt: [Projekt-E-Mail], [Name Stiftung], [Anschrift] (noch offen). Stand der Prüfung: Seite de-akte-azubi/stand.html.',
                          'Entwurf: Anschrift und Kontakt stehen noch nicht fest. Stand der Prüfung: Blatt 3 in „Zuerst lesen“.'),
                         ('keine Anmeldung, es wird nichts gesendet', 'kein Konto, es wird nichts gesendet'),
                         ('<li>Link öffnen, hinten <b>#lehrkraft</b> anhängen: Das ist Ihr Bildschirm.</li>', f"<li>Zum Lesen: „Einheit {L[k]['title']}.html“ doppelt anklicken.</li>")):
            assert page.count(old) == 1, old
            page = page.replace(old, new)
        out = f"{folder}/Lehrkräfteblatt {L[k]['title']}.pdf"
        pg = browser.new_page(); pg.set_content(page); pg.pdf(path=out, prefer_css_page_size=True, print_background=True, tagged=True); pg.close()
        assert len(PdfReader(out).pages) == 1, out
        print(out)


def main(folder=None):
    html = f'<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Escape 18 für Berufskollegs: Paket für eine erste Lehrkraft</title><style>{CSS}</style></head><body>{P1}{P2}{P3}</body></html>'
    assert '\u2014' not in html and '\u2013' not in html, 'dash'
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(); pg.set_content(html, wait_until='load')
        pg.pdf(path=OUT, format='A4', print_background=True, tagged=True, prefer_css_page_size=True); pg.close()
        n = len(PdfReader(OUT).pages); assert n == 3, f'{n} pages'
        print(OUT)
        if folder:
            shutil.copy(OUT, f'{folder}/Zuerst lesen.pdf'); kit_sheets(b, folder)
        b.close()


if __name__ == '__main__':
    main(*sys.argv[1:2])
