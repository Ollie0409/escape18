"""De docent-A4 van "Opnieuw, Yara": één bladzijde, klaar in minder dan 10 minuten. Tekst uit inhoud.py (DOCENT). maak.py schrijft hem; test/a4-pdf.mjs maakt de pdf."""
import html
e = html.escape
CSS = '''/* Docent-A4 en stemscript van "Opnieuw, Yara" (concept): één A4, staand. */
@font-face{font-family:'Archivo';font-weight:100 900;font-stretch:62% 125%;src:url(../assets/fonts/Archivo-100_900-normal-0.woff2) format('woff2')}
@font-face{font-family:'Atkinson Hyperlegible';font-weight:400;src:url(../assets/fonts/AtkinsonHyperlegible-400-normal-1.woff2) format('woff2')}
@font-face{font-family:'Atkinson Hyperlegible';font-weight:700;src:url(../assets/fonts/AtkinsonHyperlegible-700-normal-2.woff2) format('woff2')}
@page{size:A4;margin:9mm 11mm}
*{box-sizing:border-box}
body{max-width:188mm;margin:0 auto;color:#1b1646;font:400 10.5pt/1.28 'Atkinson Hyperlegible',Arial,sans-serif}
h1{margin:0 0 1mm;font:900 19pt/1.05 Archivo,sans-serif}h2{margin:2.2mm 0 .8mm;font:800 12pt/1.1 Archivo,sans-serif}
p{margin:0}ul,ol{margin:0;padding-left:5mm}li{margin:.4mm 0}
.zin{padding:2mm 3mm;border-left:2mm solid #ff5470;background:#fff0f3;font-size:12pt;margin:1.5mm 0}
.klaar{list-style:none;padding:1.5mm 3mm;border:.6mm solid #1b1646;border-radius:2mm}.klaar li{position:relative;padding-left:6mm}.klaar li::before{content:"";position:absolute;left:0;top:.6mm;width:3.2mm;height:3.2mm;border:.4mm solid #1b1646}
table{width:100%;border-collapse:collapse}th{width:14mm;padding:.8mm 2mm .8mm 0;vertical-align:top;text-align:left;font-weight:700}td{padding:.8mm 0;border-bottom:.2mm solid #bdb7d6}
.twee{display:grid;grid-template-columns:1.12fr 1fr;gap:0 6mm}
.klein{margin-top:1.8mm;font-size:9.5pt;color:#4d4778}
.stem table{margin:3mm 0}.stem th,.stem td{width:auto;padding:1mm 2mm 1mm 0}.stem td:first-child{white-space:nowrap}
@media screen{body{padding:12px}}
@media screen and (max-width:640px){.twee{grid-template-columns:1fr}.stem table{display:block;overflow-x:auto}}
'''


def punt(t):
    return e(t) if t[-1] in '!?' else e(t) + '.'


def pagina(L):
    D = L['yara']['docent']; adres = 'ollie0409.github.io/escape18/route-18-yara/'
    klop = '; '.join(f"{k['t']} <b>{'Klopt' if k['ok'] else 'Klopt niet'}</b>" for k in L['yara']['klop'])
    return f'''<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>Docent-A4 · Route 18 · Opnieuw, Yara</title><link rel="stylesheet" href="docent-a4.css"></head><body>
<h1>Opnieuw, Yara: 45 minuten</h1>
<p>Yara beleeft steeds dezelfde maandag, tot haar jaar heel blijft. De laptops leiden, u loopt rond. Hoogstens 20 toetsen op het bord.</p>
<h2>Klaarzetten (minder dan 10 minuten)</h2><ul class="klaar">
<li>Lees dit blad. Print per leerling een strookje <i>Mijn volgende stap</i> (pilotpakket/route-18-strookje.pdf) en een stembriefje (pilotpakket/route-18-stembriefje.pdf).</li>
<li>Open op de bordcomputer <b>{adres}#docent</b>. Kies Ja of Nee bij delen. Tik in de klas op <b>Maak de klascode</b>.</li>
<li>Tik op <b>Open het bord</b>, druk op F en test het geluid. Kies 40, 45 of 50 minuten.</li>
<li>Eén laptop per tweetal. Weer een groep daarna? Tik op <b>Nieuwe klas</b>: die krijgt andere vragen.</li></ul>
<p class="zin">Zeg bij de start: <b>"Yara beleeft steeds dezelfde maandag. Laptop open, zet haar wekker uit."</b> Leg verder niets uit.</p>
<h2>Minuut voor minuut</h2><table><tbody>{''.join(f'<tr><th>{e(a)}</th><td><b>{punt(b)}</b> {e(c)}</td></tr>' for a, b, c in D['plan'])}</tbody></table>
<h2>Toetsen op het bord</h2><p>{e(D['toetsen'])}</p>
<div class="twee"><div><h2>Als het anders loopt</h2><ul>{''.join(f'<li><b>{e(a)}.</b> {e(b)}</li>' for a, b in D['anders'])}</ul></div>
<div><h2>Let op</h2><ul>{''.join(f'<li>{e(x)}</li>' for x in D['let'])}</ul><h2>Zonder bord: Klopt? Klop!</h2><p>{klop}</p></div></div>
<p class="klein">Schrijf op: ...... van ...... leerlingen hebben een echte dag. {e(D['nog'])} Regels gecontroleerd op 1 december 2026.</p>
</body></html>
'''
