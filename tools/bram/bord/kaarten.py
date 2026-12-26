"""De reserve op papier bij "Stuur Bram": voor een laptop die het niet doet en voor een bord dat uitvalt. Alles komt uit inhoud.py; maak.py roept maak() aan."""
import hashlib


def volg(sleutel, n=3):
    """vaste, gehusselde volgorde: het goede antwoord staat niet steeds vooraan"""
    return sorted(range(n), key=lambda i: hashlib.sha1(f'{sleutel}{i}'.encode()).hexdigest())


def bellers(I):
    """een beller per laatje, uit de twee sets om en om, in een vaste gehusselde volgorde"""
    r = []
    for n, l in enumerate(I.LAATJES):
        r.append(next(b for b in I.BELLERS if b['l'] == l and b['set'] == 'AB'[n % 2]))
    return sorted(r, key=lambda b: hashlib.sha1(b['id'].encode()).hexdigest())


def maak(I, e):
    blad = lambda x: f'<section class="blad">{x}</section>'
    laatjes = {z['id']: z for z in I.ZAKEN}
    rij = lambda l: (lambda L: f'<tr><td class="q">{e(L["vraag"])}</td>' + ''.join(f'<td class="o"><span class="vak"></span>{e(L["kort"][i])}</td>' for i in volg(l)) + '<td class="z"><span class="vak"></span></td></tr>')(I.LAATJES[l])
    kop = '<thead><tr><th class="q">Bram vraagt</th><th>&nbsp;</th><th>&nbsp;</th><th>&nbsp;</th><th class="z">Zeker?</th></tr></thead>'
    deel = lambda zs: ''.join(f'<p class="kop">{e(laatjes[z]["naam"])}</p><table class="las">{kop}<tbody>' + ''.join(rij(l) for l in laatjes[z]['laatjes']) + '</tbody></table>' for z in zs)
    bel = bellers(I); half = [b for b in bel if b['l'] in laatjes['z1-kiezen']['laatjes'] + laatjes['z3-aanmelden']['laatjes']]; rest = [b for b in bel if b not in half]
    lijst = lambda bs, n0: '<table class="las"><thead><tr><th class="q">De telefoon gaat</th><th>Wat zegt Bram?</th></tr></thead><tbody>' + ''.join(f'<tr><td class="q"><b>{n0 + n}. {e(b["naam"])}, {e(b["wie"])}.</b> {e(b["v"])}</td><td>&nbsp;</td></tr>' for n, b in enumerate(bs)) + '</tbody></table>'
    leer1 = blad('<h1>Het hoofd van Bram<small>Voor een tweetal zonder laptop. Bram (19) is stagiair aan de balie van een school. Hij gelooft alles, en geeft het door.</small></h1>'
                 '<h2>1. Werk Bram in</h2><p>Lees de vraag. Vraag aan elkaar: waarom? Kruis één antwoord aan. Heel zeker? Kruis dan ook Zeker aan. Kijk nog niet op de achterkant.</p>' + deel(['z1-kiezen', 'z3-aanmelden'])
                 + '<p class="kop">Deel 2: begin pas als het bord dat zegt</p>' + deel(['z2-beginnen', 'z4-kijken']))
    leer2 = blad('<h1>De telefoon gaat</h1><p>De een belt en leest voor. De ander is Bram en antwoordt, uit het hoofd. Schrijf op wat hij zegt. Wissel na vier bellers.</p><h2>Deel 1</h2>' + lijst(half, 1) + '<h2>Deel 2</h2>' + lijst(rest, len(half) + 1))
    na = ''.join(f'<tr><td>{e(L["kort"][0])}</td><td>{e(L["regel"])} <span class="klein">(beller {[b["l"] for b in half + rest].index(l) + 1})</span></td></tr>' for l, L in I.LAATJES.items())
    leer3 = blad('<h1>Kijk na<small>Pas als deel 1 of deel 2 af is. Fout? Schrijf het goede antwoord erbij en bel die beller nog een keer.</small></h1><p>Goed is 2 punten, met Zeker 4. Fout is 1 punt eraf, met Zeker 4 eraf. Je zakt nooit onder nul.</p>'
                 f'<table class="nakijk"><tbody>{na}</tbody></table><h2>Bram doet examen</h2><p>Dek de regels hierboven af. Vul in.</p><table class="nakijk"><tbody>' + ''.join(f'<tr><td>{e(z["z"])}</td><td>&nbsp;</td></tr>' for z in I.EXAMEN['zinnen']) + '</tbody></table>'
                 '<h2>Bram belt jou</h2><p>Mijn route: ................................ &nbsp; Mijn laatste dag: ................................</p><p>Op deze dag ga ik kijken of zoek ik het op: ................................ &nbsp; Site: ................................</p>')
    fin = []
    for i, l in enumerate(I.FINALE_LAATJES):
        L, A, B, v = I.LAATJES[l], I.FINALE['A'][i], I.FINALE['B'][i], volg('finale' + l); f = I.VAAK[l]
        fin.append(f'<tr><th>{i + 1}</th><td><b>Groep 1, {e(A["naam"])} ({e(A["wie"])}):</b> {e(A["v"])}<br><b>Groep 2, {e(B["naam"])} ({e(B["wie"])}):</b> {e(B["v"])}<br><b>Oom Ton:</b> {e(I.TON[l][0])}<br>' + ' &nbsp; '.join(f'{n + 1} {e(L["kort"][x])}' for n, x in enumerate(v))
                   + f'<br><b>Goed: {v.index(0) + 1}, {e(L["kort"][0].lower() if not L["kort"][0][0].isdigit() else L["kort"][0])}.</b> {e(L["regel"])} Vaak gekozen: {e(L["kort"][f].lower())}. {e(L["b"][f]["w"])}</td></tr>')
    doc = blad('<h1>Voor u: als het bord uitvalt<small>De laptops gaan gewoon door. U neemt alleen de momenten van de hele klas over.</small></h1>'
               '<table class="min"><tbody><tr><th>14:00</th><td><b>Oom Ton zegt:</b> ' + e(I.KLAS['ton']) + ' Wie gelooft hem? Staan of hand op. 20 seconden praten, opnieuw kiezen, één leerling vertelt waarom. Dan: ' + e(I.KLAS['waar']) + ' ' + '. '.join(f'{e(a)}: {e(b)}' for a, b in I.KLAS['rijen']) + '.</td></tr>'
               '<tr><th>16:00</th><td>Het woord voor deel 2 staat op het docentscherm, onder de klascode. Schrijf het op het whiteboard.</td></tr>'
               '<tr><th>27:00</th><td>Zeg: tik op <i>Het bord zegt: eindcheck</i>. Geen hulp, nog geen antwoorden.</td></tr>'
               '<tr><th>30:30</th><td>De finale: lees de beller en oom Ton voor, dan de drie antwoorden. Tel 3, 2, 1, NU: vingers omhoog. Vraag daarna: wiens Bram had dit eerst fout?</td></tr></tbody></table>'
               '<h2>De vijf bellers van de finale</h2><p class="klein">Gebruik per klas een van de twee groepen. Een parallelklas krijgt de andere.</p><table class="min"><tbody>' + ''.join(fin) + '</tbody></table>'
               '<h2>De code van de kast</h2><p><span class="code">4379</span> &nbsp; Schrijf hem op het whiteboard. Tel af. Iedereen opent tegelijk.</p>'
               '<p class="klein">Daarna: 36:00 Bram belt jou, 39:30 wissel, 41:00 handen, 43:00 strookje en stembriefje.</p>')
    return ('<!doctype html>\n<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">\n'
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'self\'; font-src \'self\'; base-uri \'none\'; form-action \'none\'">\n'
            '<title>Reserve op papier · Stuur Bram · Route 18</title><link rel="stylesheet" href="papier.css"></head><body>\n<!-- Gemaakt door tools/bram/maak.py; niet met de hand wijzigen. -->\n'
            + '\n'.join([doc, leer1, leer2, leer3]) + '\n</body></html>\n')
