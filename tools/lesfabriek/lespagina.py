#!/usr/bin/env python3
"""lespagina.py [route-18|verzekerd|je-eerste-maand-vmbo|eerste-bijbaan-mbo ...] [--check]

De infopagina les/<les>.html volgt de lesdata van een les met zaken (Route 18 v1.2, review 18 december 2026, MOET 3; Verzekerd v1.2,
concept-afwijking 8): de blokken "Wat leerlingen doen, zaak voor zaak" en "Wat u nodig hebt" worden gemaakt uit
tools/lesfabriek/src/lesdata/<les>.json (zaken, documenten, puzzels, materialen), zodat de openbare pagina nooit iets anders zegt dan wat
de klas ziet. Zonder les: route-18. Zonder --check schrijft het de pagina; met --check alleen vergelijken (exit 1 bij verschil). Geen
antwoorden, geen code. lespagina_route18.py is de oude naam en roept dit aan voor route-18."""
import sys, os, re, json, html
F = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(F))
e = lambda s: html.escape(str(s), quote=True)


def doc_title(D):
    if D.get('type') == 'chat':
        return 'chat met ' + D.get('name', '')
    return D.get('title') or D.get('place') or D.get('name') or ''


def kantoor(L):
    """"Het kantoor van de decaan" uit de proloog wordt "het kantoor van de decaan" (Route 18 schreef dit eerder letterlijk)."""
    t = L['prologue']['title']
    return t[:1].lower() + t[1:]


DOE_BEELD = {  # slug: (zaak op het beeld, wat er te zien is)
    'je-eerste-maand-vmbo': (2, 'een rooster en een loonstrook naast elkaar; de dag die mist is aangetikt.'),
    'eerste-bijbaan-mbo': (1, 'een loonstrook met een uurloon dat te laag is; die rij is aangetikt.')}


def doe_beeld(s, L):
    n, (z, wat) = L['title'], DOE_BEELD[L['slug']]
    s = re.sub(r'alt="Zaak \d van ' + re.escape(n) + r' op een laptop: [^"]*"', lambda m: f'alt="Zaak {z} van {n} op een laptop: {wat}"', s)
    s = re.sub(r'alt="Zaak \d van ' + re.escape(n) + r' op een telefoon\."', lambda m: f'alt="Zaak {z} van {n} op een telefoon."', s)
    return re.sub(r'Zaak \d op een laptop</figcaption>', f'Zaak {z} op een laptop</figcaption>', s)


def doe_block(L):
    """Lessen met 'gok, kijk, doe' en Doe het nu (doe.html.tpl): je-eerste-maand-vmbo en eerste-bijbaan-mbo vanaf versie 1.3."""
    out = ['<h2>Wat leerlingen doen, zaak voor zaak</h2>',
           '<p>Na de startcheck nemen de tweetallen ' + kantoor(L) + ' over. Elke zaak begint op het klasbord: hooguit 60 seconden uitleg, met een gok voor de hele klas. Dan volgt een missie van '
           'ruim 3 minuten op de laptop. De klas speelt samen tegen De Stapel, honderd ongeopende brieven. Bij elke tekst staat een knop om hem te laten voorlezen, met de stem van het apparaat zelf.</p>', '<ol class="rooms">']
    for i, (R, M) in enumerate(zip(L['rooms'], L['cycli']['missions']), 1):
        out.append(f'<li class="room"><p class="kenmerk"><span>Zaak {i}</span></p><h3>{e(R["title"])}</h3><p>{e(R["intro"])}</p><dl class="meta"><dt>Ze oefenen</dt><dd>' + '; '.join(e(S['title']) for S in M['steps'])
                   + '</dd><dt>Wie sneller is</dt><dd>' + e(M['turbo']['title'].replace('Turbo: ', '')) + '</dd></dl></li>')
    out[-1] += '</ol>\n<h2>Doe het nu</h2>\n<p>Aan het eind doet elke leerling één echte stap, op de eigen telefoon, 8 minuten lang. Op de pagina van Escape 18 vullen ze niets in, en er wordt niets van verstuurd.</p><ul class="goals">' + ''.join(
        f'<li>{e(x["label"])}: {e(x["sub"])}</li>' for x in L['doe']['sporen']) + '</ul>'
    return '\n'.join(out[:2]) + '\n' + ''.join(out[2:])


def rooms_block(L):
    if L.get('doe'):
        return doe_block(L)
    out = ['<h2>Wat leerlingen doen, zaak voor zaak</h2>',
           '<p>Na de startcheck lezen de tweetallen een korte proloog: ze nemen ' + kantoor(L) + ' over. Daarna spelen ze vier zaken op één '
           'scherm. Elke zaak geeft een briefje met een cijfer; de vier cijfers openen de archiefkast, in de volgorde van een ' + ('jaarplanner' if 'jaarplanner' in L['kast']['planner']['title'].lower() else 'planner') + '. Een tweetal '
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
    n = L['title']
    s = s.replace(f'alt="Kamer 1 van {n} op een laptop: het verhaal, de regels en het document."', f'alt="Zaak 1 van {n} op een laptop: de opdracht, de regels, de puzzel en de documenten."')
    s = s.replace('<figcaption class="small muted">Kamer 1 op een laptop</figcaption>', '<figcaption class="small muted">Zaak 1 op een laptop</figcaption>')
    s = s.replace(f'alt="Kamer 1 van {n} op een telefoon."', f'alt="Zaak 1 van {n} op een telefoon."')
    s = s.replace('<figcaption class="small muted">Dezelfde kamer op een telefoon</figcaption>', '<figcaption class="small muted">Dezelfde zaak op een telefoon</figcaption>')
    if L.get('doe'):  # versie 1.3: het beeld is een missie, niet altijd zaak 1
        s = doe_beeld(s, L)
    m = L.get('minutes')
    if m:
        s = re.sub(r'(<dt>Duur</dt><dd>45 min, waarvan )\d+( minuten escape</dd>)', lambda x: x.group(1) + str(m) + x.group(2), s)
    return s


def main(argv):
    slugs = [a for a in argv if not a.startswith('--')] or ['route-18']
    bad = 0
    for slug in slugs:
        page = os.path.join(REPO, 'les', slug + '.html')
        L = json.load(open(os.path.join(F, 'src', 'lesdata', slug + '.json'), encoding='utf-8'))
        s = open(page, encoding='utf-8').read()
        new = build(s, L)
        if '--check' in argv:
            print(f'les/{slug}.html volgt de lesdata' if new == s else f'les/{slug}.html wijkt af van de lesdata: draai tools/lesfabriek/lespagina.py {slug}')
            bad += new != s
        else:
            open(page, 'w', encoding='utf-8').write(new)
            print(f'les/{slug}.html bijgewerkt uit de lesdata')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
