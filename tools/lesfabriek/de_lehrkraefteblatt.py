#!/usr/bin/env python3
"""de_lehrkraefteblatt.py: write de-auf-eigenen-beinen/lehrkraefteblatt.pdf (A4, Chromium print), the German teacher sheet of the hidden demo.

Same layout and blocks as the Dutch Docentblad (docentpdf.py: its CSS and page logic are reused, its Dutch fixed texts are written here in
German), so docentpdf.py and every Dutch lesson stay as they are. The lesson data of this page is already German. The footer has
placeholders, no personal address: [Projekt-E-Mail], [Name Stiftung] and [eigene Domain] are besluit 3 of the expansieplan; the line
"Lektions-Build ... · Code ..." works as the stamp of the Dutch PDFs.
Run: python3 tools/lesfabriek/de_lehrkraefteblatt.py   (after make.py build de-auf-eigenen-beinen)"""
import os, re, json, sys
F = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, F)
import docentpdf as D
from playwright.sync_api import sync_playwright

REPO = os.path.dirname(os.path.dirname(F))
SLUG = 'de-auf-eigenen-beinen'
OUT = f'{REPO}/{SLUG}/lehrkraefteblatt.pdf'
MAIL, ORG, DOMAIN = '[Projekt-E-Mail]', '[Name Stiftung]', '[eigene Domain]'
MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
e = D.e


def de_date(iso):
    y, m, d = iso.split('-'); return f'{int(d)}. {MON[int(m) - 1]} {y}'


def render(L, nodig_first):
    t = L['teacher']; rooms = L['rooms']; code = ''.join(str(r['digit']) for r in rooms)
    stop = next((p for p in t['plan'] if 'at' in p), None); stopm = stop['at'] if stop else 28
    A = t.get('audience') or [L.get('lead', '')]
    P = [f'<div class="head"><div><div class="eyebrow">Escape 18 · Lehrkräfteblatt</div><h1>{e(L["title"])}</h1><p class="sub"><b>Für wen und wann.</b> {e(A[0])} '
         'Die Lernenden arbeiten in kleinen Gruppen an einem Bildschirm. Unterricht von 45 Minuten.</p></div><div class="badge">45<small>Minuten</small></div></div><hr class="rule">']
    digs = ' · '.join(f'Raum {i + 1}: <b>{e(r["digit"])}</b>' for i, r in enumerate(rooms))
    P.append(f'<div class="boxes"><div class="box stop"><h3>Escape stoppen</h3><p>{e(stop["text"]) if stop else ""}</p><p class="small">Die Escape endet immer bei Minute {stopm}.</p></div>'
             f'<div class="box code"><h3>Code des Schlosses</h3><div class="digits">{e(code)}</div><p class="small">{digs}. Nicht vorlesen und nicht an der Tafel zeigen.</p></div></div>')
    rows, tot = [], []
    for p in t['plan']:
        if 'at' in p: rows.append(f'<tr class="stoprow"><td><b>{p["at"]}</b></td><td class="n"></td><td><b>{e(p["title"])}:</b> {e(p["text"])}</td></tr>')
        else:
            tot.append(p['to'] - p['from']); rows.append(f'<tr><td><b>{p["from"]} bis {p["to"]}</b></td><td class="n">{p["to"] - p["from"]}</td><td><b>{e(p["title"])}:</b> {e(p["text"])}</td></tr>')
    P.append('<h2>Stundenverlauf</h2><table><tr><th>Minute</th><th>Min.</th><th>Was Sie tun</th></tr>' + ''.join(rows) + '</table>')
    P.append(f'<p class="small">{" + ".join(str(x) for x in tot)} = {sum(tot)} Minuten.</p>')
    nodig = '<h2>Material</h2><ul class="chk">' + ''.join(f'<li>{e(m)}</li>' for m in t['materials']) + '</ul>' + (f'<p class="small" style="margin-top:6px"><b>Tipp.</b> {e(t["tip"])}</p>' if t.get('tip') else '')
    if nodig_first: P.append(nodig); nodig = ''
    an = t.get('answers') or {}
    bold = lambda x: re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', e(x))
    if an.get('rows'):
        P.append('<div class="pb"></div><div class="eyebrow">Escape 18 · Lehrkräfteblatt · Blatt 2</div><h1 style="font-size:17pt">' + e(L['title']) + ': Lösungen</h1><p class="small">Nicht an der Tafel zeigen und nicht austeilen.</p>')
        P.append('<table><tr>' + ''.join(f'<th>{e(h)}</th>' for h in an.get('head', ['Raum', 'Frage', 'Richtige Antwort'])) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{bold(c)}</td>' for c in r) + '</tr>' for r in an['rows']) + '</table>')
        if an.get('after'): P.append(f'<p class="small">{bold(an["after"])}</p>')
        if L.get('fast'): P.append(f'<div class="card"><h3>Früher fertig?</h3><p><b>Frage:</b> {e(L["fast"]["q"])}</p><p><b>Antwort:</b> {e(L["fast"].get("a", ""))}</p></div>')
    if nodig: P.append(nodig)
    P.append('<div class="card"><h3>Differenzieren</h3><ul class="bul"><li><b>Lesehilfe:</b> Der Knopf oben in der Lektion macht die Schrift größer. Mit einer deutschen Stimme auf dem Gerät liest Vorlesen den Text vor; '
             'geben Sie dann Kopfhörer aus. Keine Stimme? Nutzen Sie die Vorlesefunktion des Geräts.</li><li><b>Gruppen:</b> Setzen Sie eine schwächere neben eine stärkere Leserin oder einen stärkeren Leser und lassen Sie die schwächere Person klicken. '
             'Wechseln Sie je Raum, wer vorliest und wer klickt.</li>' + ('<li><b>Früher fertig?</b> Gruppen, die fertig sind, machen die Frage Früher fertig? auf dem Schlussbildschirm. Die Antwort steht oben.</li>' if L.get('fast') else '') + '</ul></div>')
    P.append('<div class="pb"></div><div class="eyebrow">Escape 18 · Lehrkräfteblatt · Blatt 3</div><h1 style="font-size:17pt">' + e(L['title']) + '</h1>')
    if t.get('goal'): P.append('<div style="break-inside:avoid"><h2>Lernziele</h2><p class="small">' + e(t['goal']) + '</p></div>')
    P.append('<h2>Die vier Räume</h2><table>' + ''.join(f'<tr><td class="n"><b>{i}</b></td><td><b>{e(r["title"])} ({e(r.get("where", ""))}).</b> {e(r.get("teacherNote", ""))}</td></tr>' for i, r in enumerate(rooms, 1)) + '</table>')
    if t.get('faq'): P.append('<h2>Häufige Fragen</h2><table>' + ''.join(f'<tr><td style="width:32%"><b>{e(f["q"])}</b></td><td>{e(f["a"])}</td></tr>' for f in t['faq']) + '</table>')
    P.append('<h2>Fragen für die Besprechung <small>Wählen Sie eine oder zwei, wenn die Zeit knapp ist.</small></h2>')
    for q in L.get('debrief', []): P.append(f'<p class="q"><b>Allgemein:</b> {e(q)}</p>')
    for i, r in enumerate(rooms, 1):
        for q in r.get('discuss', []) or []: P.append(f'<p class="q"><b>Raum {i}:</b> {e(q)}</p>')
    if t.get('closing'): P.append(f'<div class="card"><h3>Abschlussfrage</h3><p>{e(t["closing"])}</p></div>')
    sl = L.get('slip')
    if sl: P.append(f'<div class="card"><h3>Zettel {e(sl["title"])} (wenn Sie ihn nutzen)</h3><p>Einer je Person, vorher drucken. Felder: {e("; ".join(f["label"].rstrip(":") for f in sl["fields"]))}. Nicht einsammeln.</p></div>')
    if t.get('care'): P.append('<h2>Achtung</h2><ul class="bul">' + ''.join(f'<li>{e(c)}</li>' for c in t['care']) + '</ul>')
    if len(A) > 1: P.append(f'<h2>Lehrplan und Quellen</h2><p class="small">{e(" ".join(A[1:]))}</p>')
    srcs = ''.join(f'<li>{e(s["name"])} (geprüft am {de_date(s["checked"])})</li>' for s in L['sources'].values())
    P.append('<div class="card"><h3>Was diese Lektion tut</h3><ul class="bul"><li>Die Lektion sendet nichts: keine Antworten, keine Namen, keine Rückmeldungen. Es gibt keine Konten.</li>'
             '<li>Jede Regel und jeder Betrag hat eine Quelle und ein Datum. Die Fakten wurden am 19. Dezember 2026 unabhängig nachgeprüft (docs/expansie/de-faktencheck.md).</li>'
             f'<li>Entwurf, noch nicht bestätigt: Diese Lektion wurde mit Hilfe künstlicher Intelligenz (Claude von Anthropic) erstellt. Verantwortlich für den Inhalt ist {ORG}. Fehler gefunden? Bitte an {MAIL}.</li></ul></div>')
    P.append(f'<h2>Quellen</h2><ul class="bul small">{srcs}</ul>')
    return f'<!doctype html><html lang="de"><head><meta charset="utf-8"><title>{e(L["title"])} Lehrkräfteblatt</title><style>{D.CSS}</style></head><body>{"".join(P)}</body></html>'


def main():
    L = json.load(open(f'{F}/src/lesdata/{SLUG}.json', encoding='utf-8'))
    build = json.load(open(f'{F}/src/pages.json', encoding='utf-8'))[SLUG]['build']
    code = ''.join(str(r['digit']) for r in L['rooms'])
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        pg.set_viewport_size({'width': 680, 'height': 990}); pg.emulate_media(media='print')
        html = render(L, True); pg.set_content(html, wait_until='load')
        if pg.evaluate("() => { const b = document.querySelector('.pb'); return b ? b.getBoundingClientRect().top : 0; }") > 1005:
            html = render(L, False); pg.set_content(html, wait_until='load')
        assert 'gmail' not in html, 'personal address'
        ft = ('<div style="width:100%;font:7.5pt Liberation Sans,Arial,sans-serif;color:#33474e;padding:0 15mm;display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #9fb0b3">'
              f'<span>Unterrichtsmaterial, keine Finanz- oder Rechtsberatung. Deutsche Demo, nicht veröffentlicht.<br>Geprüft am {de_date(L["checked"])}. Gültig bis {de_date(L["validUntil"])}.<br>Lektions-Build {build} · Code {code}</span>'
              f'<span style="text-align:right"><b style="color:#036b66;font-size:9pt">{DOMAIN}/{SLUG}/</b><br>Fehler gefunden? {MAIL} · {ORG} · Lizenz CC BY-NC-SA 4.0</span></div>')
        pg.pdf(path=OUT, format='A4', print_background=True, tagged=True, outline=True, display_header_footer=True, header_template='<span></span>', footer_template=ft,
               margin={'top': '14mm', 'bottom': '22mm', 'left': '15mm', 'right': '15mm'})
        b.close()
    print(OUT)


if __name__ == '__main__':
    main()
