#!/usr/bin/env python3
"""Vergelijkt de meting van een oude en een nieuwe bouw van "Gok, kijk, doe" (pilotafwijking 18, 24 dec 2026). Schrijft niets en verstuurt niets.

  python3 tools/structuur-proef/vergelijk_meting.py [--oud <git-ref>]      standaard: origin/main

Alles van tools/lesfabriek/vergelijk_meting.py (pilotafwijking 17), plus wat alleen deze les heeft:
  1. de functies die in de missies een event maken, de klascode zetten of een missieklok starten, byte voor byte;
  2. de startcodes: de functies van de les en van het klasbord, en de hele bestanden van het klasbord;
  3. een lopende les: de rest van de opslag (missie, sloten, klok) zit in dezelfde ronde, dus sleutels en vingerafdruk horen gelijk te zijn.
Uitgang 0: alles gelijk. Uitgang 1: er is een verschil."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'lesfabriek'))
try: import vergelijk_meting as v
except ImportError: sys.exit('tools/lesfabriek/vergelijk_meting.py ontbreekt (pilotafwijking 17)')

LES = 'route-18-cycli'
MISSIE = ['cyAfterStart', 'cyToBrief', 'cyStart', 'cySkip', 'cyBegin', 'cyKlasSave', 'cyInit', 'cyDone', 'cyAfter', 'cyNext', 'cyOpen', 'cyDigit', 'cyTimeUp', 'cyToNext',
          'cyPick', 'cyRecall', 'cyLineCheck', 'cyTikCheck', 'cyChat', 'cySliderCheck', 'cyPeek', 'cyCut', 'cyTick']
BORD = ['bord.html', 'bord.js', 'bord.css', 'bord-data.js', 'docent-a4.html', 'docent-a4.pdf', 'voorleesscript.html', 'voorleesscript.pdf']

if __name__ == '__main__':
    ref = sys.argv[sys.argv.index('--oud') + 1] if '--oud' in sys.argv else 'origin/main'
    print(f'Meting vergeleken: oud = {ref}, nieuw = deze map')
    for f in ('tools/e18_analyse.py', 'backend/Code.gs', 'config.js'): v.same(f, v.git(ref, f), v.new(f), f'sha256 {v.sha(v.new(f))}')
    v.SLOT[LES] = '4379'; v.lesson(LES, ref)
    old, cur = v.zonder_startAgain(v.git(ref, f'{LES}/index.html')), v.zonder_startAgain(v.new(f'{LES}/index.html'))
    gone = [f for f in MISSIE if not v.func(old, f)]; df = gone + [f for f in MISSIE if v.func(old, f) != v.func(cur, f)]
    v.same('functies van de missies (antwoord, slot, klascode, klok)', df, [], f'{len(MISSIE)} functies' + (', anders of niet gevonden: ' + ', '.join(df) if df else ''))
    code = lambda s: v.between(s, '  const CY_CAP = ', '  const cyS = id => ')  # van de lijst met codewoorden tot het einde van de les op de laptop
    v.same('startcodes, missieklok en einde van de eindbaas', code(old), code(cur), f'{len(code(cur))} tekens, sha256 {v.sha(code(cur))}')
    plog = lambda s: sorted(re.findall(r"(?:plog|tlog)\('[a-z_]+'[^;]*;", s)); v.same("elke aanroep die een event maakt, met zijn velden", plog(old), plog(cur), f'{len(plog(cur))} aanroepen')
    import subprocess
    raw = lambda p: subprocess.run(['git', '-C', v.REPO, 'show', f'{ref}:{p}'], capture_output=True).stdout
    df = [f for f in BORD if raw(f'{LES}/{f}') != open(f'{v.REPO}/{LES}/{f}', 'rb').read()]; v.same('klasbord, A4 en voorleesscript', df, [], f'{len(BORD)} bestanden' + (', anders: ' + ', '.join(df) if df else ''))
    print('\n' + ('UITKOMST: de meting is gelijk' if not v.bad else f'UITKOMST: {v.bad} verschil(len)')); sys.exit(1 if v.bad else 0)
