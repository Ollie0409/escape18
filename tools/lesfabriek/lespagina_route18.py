#!/usr/bin/env python3
"""lespagina_route18.py [--check]

De infopagina les/route-18.html volgt de lesdata van Route 18 v1.2 (review 18 december 2026, MOET 3): de blokken "Wat leerlingen doen, zaak
voor zaak" en "Wat u nodig hebt" worden gemaakt uit tools/lesfabriek/src/lesdata/route-18.json (zaken, documenten, puzzels, materialen),
zodat de openbare pagina nooit iets anders zegt dan wat de klas ziet. Zonder --check schrijft het de pagina; met --check alleen vergelijken
(exit 1 bij verschil). Geen antwoorden, geen code."""
import sys, os, re, json, html
F = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(F))
PAGE = os.path.join(REPO, 'les', 'route-18.html')
e = lambda s: html.escape(str(s), quote=True)


def doc_title(D):
    if D.get('type') == 'chat':
        return 'chat met ' + D.get('name', '')
    return D.get('title') or D.get('place') or D.get('name') or ''


def rooms_block(L):
    out = ['<h2>Wat leerlingen doen, zaak voor zaak</h2>',
           '<p>Na de startcheck lezen de tweetallen een korte proloog: ze nemen het kantoor van de decaan over. Daarna spelen ze vier zaken op één '
           'scherm. Elke zaak geeft een briefje met een cijfer; de vier cijfers openen de archiefkast, in de volgorde van een jaarplanner. Een tweetal '
           'dat voorligt op de richttijd krijgt per zaak een bonuspuzzel. Antwoorden en de code staan alleen op het docentenscherm en in het docentblad.'
           + (' Zaak 2, 3 en 4 beginnen met Weet je nog?: één vraag over de vorige zaak, zonder te kijken, zonder ster of straf (alleen als het tweetal niet ver achter ligt).'
              if any(R.get('recall') for R in L['rooms']) else '')
           + (' Wie de kast opent, doet daarna de eindcheck en speelt dan de eindbaas: snelle vragen tegen de klok, met een nepmail om de tekens van nep '
              'aan te tikken. Elke ster uit de zaken geeft extra tijd. Van de eindbaas wordt niets verstuurd.' if L.get('boss') else '') + '</p>',
           '<ol class="rooms">']
    for i, R in enumerate(L['rooms'], 1):
        docs = '; '.join(e(doc_title(D)) for D in R.get('docs', {}).values() if doc_title(D))
        if R.get('rules'):
            docs = 'de regels; ' + docs
        std = [Q for Q in R['questions'] if not Q.get('bonus')]
        bonus = [Q for Q in R['questions'] if Q.get('bonus')]
        prompts = '; '.join(e(Q['prompt']) for Q in std) + (('; bonus: ' + '; '.join(e(Q['prompt']) for Q in bonus)) if bonus else '')
        out.append(f'<li class="room"><p class="kenmerk"><span>Zaak {i}</span><span>{e(R.get("where", ""))}</span></p><h3>{e(R["title"])}</h3>'
                   f'<p>{e(R["intro"])}</p><dl class="meta"><dt>Ze lezen</dt><dd>{docs}</dd><dt>Ze oefenen</dt><dd>{prompts}</dd></dl></li>')
    out[-1] += '</ol>'
    return '\n'.join(out[:2]) + '\n' + ''.join(out[2:])


def materials_block(L):
    return '<h2>Wat u nodig hebt</h2>\n<ul class="goals">' + ''.join(f'<li>{e(m)}</li>' for m in L['teacher']['materials']) + '</ul>'


def build(s, L):
    a = s.index('<h2>Wat leerlingen doen,'); b = s.index('<h2>Leerdoelen</h2>')
    s = s[:a] + rooms_block(L) + '\n' + s[b:]
    a = s.index('<h2>Wat u nodig hebt</h2>'); b = s.index('<p>Lesplan en antwoordblad', a)
    s = s[:a] + materials_block(L) + '\n' + s[b:]
    s = s.replace('alt="Kamer 1 van Route 18 op een laptop: het verhaal, de regels en het document."', 'alt="Zaak 1 van Route 18 op een laptop: de opdracht, de regels, de puzzel en de documenten."')
    s = s.replace('<figcaption class="small muted">Kamer 1 op een laptop</figcaption>', '<figcaption class="small muted">Zaak 1 op een laptop</figcaption>')
    s = s.replace('alt="Kamer 1 van Route 18 op een telefoon."', 'alt="Zaak 1 van Route 18 op een telefoon."')
    s = s.replace('<figcaption class="small muted">Dezelfde kamer op een telefoon</figcaption>', '<figcaption class="small muted">Dezelfde zaak op een telefoon</figcaption>')
    return s


if __name__ == '__main__':
    L = json.load(open(os.path.join(F, 'src', 'lesdata', 'route-18.json'), encoding='utf-8'))
    s = open(PAGE, encoding='utf-8').read()
    new = build(s, L)
    if '--check' in sys.argv:
        print('les/route-18.html volgt de lesdata' if new == s else 'les/route-18.html wijkt af van de lesdata: draai tools/lesfabriek/lespagina_route18.py')
        sys.exit(0 if new == s else 1)
    open(PAGE, 'w', encoding='utf-8').write(new)
    print('les/route-18.html bijgewerkt uit de lesdata')
