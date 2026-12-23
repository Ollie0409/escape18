#!/usr/bin/env python3
"""de_lehrkraefteblatt.py [slug ...]: one A4 page per German demo lesson -> <slug>/lehrkraefteblatt.pdf (23 Dec 2026).

Everything a teacher needs before the lesson on one page: goals, the link to the NRW Bildungsplaene, the 45-minute plan, the four statements with
answers, the care points, the cabinet code and an honest line about what has not been checked. Texts come from the lesson data; the curriculum
table is here (read on 23 Dec 2026, sources in docs/expansie/de-faktencheck.md). The script fails when the sheet is longer than one page.
Needs Python Playwright with Chromium and pypdf. Without arguments: every lesson in PLAN."""
import html, json, os, re, sys, tempfile
from playwright.sync_api import sync_playwright
from pypdf import PdfReader

F = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(F))
esc = lambda x: html.escape(str(x), quote=False)
WBL = ('Wirtschafts- und Betriebslehre', 'Heft 41566, Fachbereich Gesundheit/Erziehung und Soziales')
PGL = ('Politik/Gesellschaftslehre', 'Heft 41524, Fachbereich Technik/Naturwissenschaften')
PLAN = {  # (subject, Anforderungssituation and goal number, what it is about in our words, cases)
 'de-auf-eigenen-beinen': [(WBL, 'AS 4, Ziel 3', 'Rechte und Pflichten in der Ausbildung', '1'), (WBL, 'AS 2, Ziel 7', 'Verträge, zum Beispiel der Kaufvertrag', '2'),
                           (WBL, 'AS 6, Ziel 6', 'Verschuldung von Verbraucherinnen und Verbrauchern', '3, 4'), (PGL, 'AS 1, Ziel 1', 'Rechte und Pflichten in Ausbildung und Beruf', '1')],
 'de-erstes-gehalt': [(WBL, 'AS 4, Ziel 8', 'die eigene Lohn- und Gehaltsabrechnung verstehen', '1, 2'), (WBL, 'AS 4, Ziel 9 und 10', 'soziales Sicherungssystem, gesetzliche Sozialversicherung', '1, 3'),
                      (WBL, 'AS 4, Ziel 11', 'gesetzliche und private Vorsorge', '4'), (PGL, 'AS 3, Ziel 5 und 6', 'Sozialversicherung und private Vorsorge', '1, 3, 4')],
 # the tax return: a link to the payslip goal only; not checked whether the tax return itself is named in the books
 'de-steuererklaerung': [(WBL, 'AS 4, Ziel 8', 'Anschluss an die eigene Lohn- und Gehaltsabrechnung (ob die Steuererklärung selbst im Heft steht, ist nicht geprüft)', '1')],
}
FIX = {  # fixed sentences that would not be true for one lesson: (old, new), each exactly once; the other sheets keep their text
 'de-steuererklaerung': [('mit amtlichen Quellen und der Verbraucherzentrale verglichen', 'mit amtlichen Quellen und der Vereinigten Lohnsteuerhilfe verglichen'), ('(beide RdErl.', '(RdErl.'),
                         ('keine Anmeldung, es wird nichts gesendet', 'kein Konto, es wird nichts gesendet'), (' Stand der Prüfung: Seite stand.html.', '<br>')],
}
CSS = """@page{size:A4;margin:9mm 12mm 9mm}*{box-sizing:border-box}body{font:8.7pt/1.29 'Liberation Sans',Arial,sans-serif;color:#10262f;margin:0}
h1{font-size:18pt;line-height:1.05;margin:0}h2{font-size:9.8pt;margin:6px 0 2px;color:#00695f}p{margin:0 0 3px}ul,ol{margin:0;padding-left:14px}li{margin:0 0 1px}
.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #f2b43c;padding-bottom:4px}.k{font-size:8pt;font-weight:700;letter-spacing:.04em;color:#00695f}
.code{border:2px solid #10262f;border-radius:6px;padding:2px 8px;text-align:center;font-size:7.6pt}.code b{display:block;font-size:14pt;letter-spacing:.12em}
.warn{background:#fff3cd;border:1.5px solid #f2b43c;border-radius:5px;padding:3px 7px;margin:5px 0 2px}.cols{display:flex;gap:12px}.cols>div{flex:1}
table{border-collapse:collapse;width:100%}th,td{border:1px solid #b9c6c8;padding:2px 5px;text-align:left;vertical-align:top}th{background:#e6efee}.m{white-space:nowrap;font-weight:700}
.foot{margin-top:5px;border-top:1px solid #b9c6c8;padding-top:3px;font-size:7.3pt;color:#41555c}"""
SHORT = {'Start im Plenum': 'Geschichte erzählen. Noch keine Zahl und keine Frist nennen.', 'Einloggen und Rollen': 'Link oder QR-Code. Zu zweit: links liest vor, rechts klickt. Wechsel je Fall.',
         'Seite öffnen und Rollen': 'Link oder QR-Code. Zu zweit: Wer links sitzt, liest vor. Wer rechts sitzt, klickt. Wechsel je Fall.',  # de-steuererklaerung
         'Startcheck': 'Vier Fragen und eine Kontrollfrage. Keine Hinweise geben.', 'Vier Fälle': 'Timer 24 Minuten. Herumgehen, bei Bedarf auf die Regel zeigen, nicht auf die Antwort. Schnelle Teams: Bonusrätsel, Endgegner.',
         'Stopp': 'Bei 00:00 stoppen die Bildschirme von selbst. Code nicht vorlesen.', 'Endcheck': 'Ähnliche Fragen wie am Anfang. Danach vergleicht jedes Team.',
         'Besprechung': 'Vier Aussagen: 1 Finger „stimmt“, 2 Finger „stimmt nicht“. Eine Person begründet.', 'Mein nächster Schritt': 'Eigene Frist ausrechnen, einen Schritt mit Datum wählen, auf den Zettel schreiben.',
         'Reserve': 'In einer Doppelstunde: Bonusrätsel für alle.'}


def sheet(L, build):
    T = L['teacher']; goals = re.split(r'\s*\d\.\s+', T['goal'].split(' Bezug:')[0])[1:]
    code = ''.join(next(R['digit'] for R in L['rooms'] if R['id'] == i) for i in L['kast']['order'])
    rows = []
    last = None
    for (fach, heft), as_, what, cases in PLAN[L['slug']]:
        rows.append(f"<tr><td>{'<b>' + esc(fach) + '</b>' if fach != last else ''}</td><td class=m>{esc(as_)}</td><td>{esc(what)}</td><td>{esc(cases)}</td></tr>"); last = fach
    hefte = '; '.join(dict.fromkeys(f'{f}: {h}' for (f, h), *_ in PLAN[L['slug']]))
    plan = ''.join(f"<tr><td class=m>{p['at'] if 'at' in p else str(p['from']) + ' bis ' + str(p['to'])}</td><td><b>{esc(p['title'])}</b></td><td>{esc(SHORT[p['title']])}</td></tr>" for p in T['plan'])
    st = [x.split('. ', 1)[1] for x in L['debrief'] if x.startswith('Aussage')]
    m = re.match(r'\*\*(.+?)\*\*\s*(.*)$', T['answers']['after']); why = re.split(r'\s*\d:\s+', m.group(2))[1:]
    aus = ''.join(f'<li><b>{esc(a)}</b> {esc(w)}</li>' for a, w in zip(st, why)); assert len(st) == len(why) == 4
    return f"""<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Lehrkräfteblatt: {esc(L['title'])}</title><style>{CSS}</style></head><body>
<div class="top"><div><p class="k">ESCAPE 18 · LEHRKRÄFTEBLATT · {esc(T['level'])}</p><h1>{esc(L['title'])}</h1></div><div class="code">Code des Schranks<b>{code}</b></div></div>
<p class="warn"><b>Demofassung.</b> Noch in keiner Klasse getestet. Von keiner deutschen Lehrkraft und keiner Rechtsanwältin oder Steuerberaterin geprüft. Regeln und Beträge: mit amtlichen Quellen und der Verbraucherzentrale verglichen, Stand 23. Dezember 2026.</p>
<div class="cols"><div><h2>Kurz gesagt</h2><p>{esc(L['lead'])}</p><p><b>Dauer:</b> 45 Minuten. <b>Form:</b> zu zweit an einem Gerät. <b>Alter:</b> etwa 16 bis 22. <b>Sprache:</b> B1. <b>Daten:</b> keine Anmeldung, es wird nichts gesendet.</p></div>
<div><h2>Vorbereiten (10 Minuten)</h2><ol><li>Link öffnen, hinten <b>#docent</b> anhängen: Das ist Ihr Bildschirm.</li><li>Lösungsblatt und Zettel „Mein nächster Schritt“ drucken.</li><li>In der Klasse auf Lektion starten tippen und die Tafelansicht zeigen.</li></ol></div></div>
<h2>Lernziele</h2><ol>{''.join('<li>' + esc(g.strip()) + '</li>' for g in goals)}</ol>
<h2>Bezug zu den Bildungsplänen NRW, Fachklassen des dualen Systems</h2><table><tr><th>Fach</th><th>Anforderungssituation</th><th>Worum es geht</th><th>Fall</th></tr>{''.join(rows)}</table>
<p style="font-size:7.5pt;margin-top:2px">Gelesen: {esc(hefte)} (beide RdErl. vom 31.07.2023, berufsbildung.nrw.de). Andere Fachbereiche haben eigene Hefte. Bitte die Nummern im Plan Ihres Bildungsgangs prüfen.</p>
<h2>Ablauf</h2><table><tr><th>Minute</th><th>Was</th><th>Wie</th></tr>{plan}</table>
<h2>Besprechung: {esc(m.group(1))}</h2><ol>{aus}</ol>
<h2>Achtsam sein</h2><ul>{''.join('<li>' + esc(c) + '</li>' for c in T['care'][:3])}</ul>
<p class="foot">Lizenz: CC BY-NC-SA 4.0. Kein Rechts-, Steuer- oder Finanzrat. Kontakt: [Projekt-E-Mail], [Name Stiftung], [Anschrift] (noch offen). Stand der Prüfung: Seite stand.html. Lektions-Build {esc(build)}.</p></body></html>"""


def main(slugs):
    man = json.load(open(f'{F}/src/pages.json', encoding='utf-8')); man = man.get('pages', man)
    with sync_playwright() as p:
        b = p.chromium.launch()
        for s in slugs:
            L = json.load(open(f'{F}/src/lesdata/{s}.json', encoding='utf-8')); out = f'{REPO}/{s}/lehrkraefteblatt.pdf'
            page = sheet(L, man[s]['build'])
            for old, new in FIX.get(s, []):
                assert page.count(old) == 1, old
                page = page.replace(old, new)
            pg = b.new_page(); pg.set_content(page); pg.pdf(path=out, prefer_css_page_size=True, print_background=True, tagged=True); pg.close()
            n = len(PdfReader(out).pages); print(out, n, 'page(s)'); assert n == 1, 'the sheet must fit on one page'
        b.close()


if __name__ == '__main__':
    main(sys.argv[1:] or list(PLAN))
