#!/usr/bin/env python3
"""Alle controles van de cyclusversie 'Gok, kijk, doe' van Route 18 in één keer (concept, 20 december 2026). Schrijft niets.

  python3 tools/structuur-proef/controle.py

1. De checks zijn byte voor byte die van v1.2: sha256 van `check` gelijk aan route-18.json op deze branch (en aan 1.0 tot 1.3).
2. Geen les op de toets: checkoverlap.py op de lesdata (met alle missieteksten) en check_script.py op de vier scripts en de tekst in beeld.
3. Antwoordlengte: in elke chat-opdracht (keuze) is het goede antwoord niet het langste en niet het kortste; bij aantikken zijn de foute regels
   samen niet precies de kortste of de langste regels.
4. Gemaakte bestanden zijn bij: lesdata, sjabloon, pagina (build_all --verify), bord-data.js en voorleesscript.html.
5. Geen gedachtestreepje in leerlingtekst (lesdata, motorblok, bord, A4).
"""
import os, sys, json, re, hashlib, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..')); PY = sys.executable
bad = []


def run(cmd):
    r = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip().splitlines()


L = json.load(open(f'{REPO}/tools/lesfabriek/src/lesdata/route-18-cycli.json', encoding='utf-8'))
M12 = json.load(open(f'{REPO}/tools/lesfabriek/src/lesdata/route-18.json', encoding='utf-8'))
sha = lambda x: hashlib.sha256(json.dumps(x['check'], sort_keys=True).encode()).hexdigest()
print('1. checks gelijk aan v1.2:', 'ja' if sha(L) == sha(M12) else 'NEE', sha(L)[:16]); bad += [] if sha(L) == sha(M12) else ['checks']
rc, out = run([PY, 'tools/lesfabriek/checkoverlap.py', 'tools/lesfabriek/src/lesdata/route-18-cycli.json']); print('2a.', out[-1]); bad += ['checkoverlap'] if rc else []
rc, out = run([PY, 'tools/structuur-proef/video/check_script.py']); print('2b. scripts:', out[-1]); bad += ['check_script'] if rc else []
print('3. antwoordlengte')
for M in L['cycli']['missions']:
    for S in M['steps'] + [M['turbo']]:
        if S['kind'] == 'chat':
            n = {o[0]: len(o[1]) for o in S['options']}; k = n[S['correct']]; flag = k == max(n.values()) or k == min(n.values())
            print(f"   {'FOUT' if flag else 'ok  '} {S['id']}: goed {S['correct']} ({k}), lengtes {sorted(n.values())}"); bad += [S['id']] if flag else []
        elif S['kind'] == 'tik':
            n = sorted(len(l[2]) for l in S['lines']); keys = sorted(len(l[2]) for l in S['lines'] if l[0] in S['correct']); c = len(keys)
            flag = keys == n[:c] or keys == n[-c:]
            print(f"   {'FOUT' if flag else 'ok  '} {S['id']}: foute regels {keys}, alle {n}"); bad += [S['id']] if flag else []
for cmd, what in [([PY, 'tools/structuur-proef/maak_lesdata.py', '--check'], 'lesdata'), ([PY, 'tools/structuur-proef/maak_motor.py', '--check'], 'sjabloon'),
                  ([PY, 'tools/lesfabriek/build_all.py', '--verify', 'route-18-cycli'], 'pagina'), ([PY, 'tools/structuur-proef/maak_bord.py', '--check'], 'bord')]:
    rc, out = run(cmd); print(f'4. {what}:', out[-1] if out else rc); bad += [what] if rc else []
dash = re.compile('[\u2013\u2014]'); files = ['tools/lesfabriek/src/lesdata/route-18-cycli.json', 'tools/structuur-proef/motor/cycli.js', 'route-18-cycli/bord.js', 'route-18-cycli/bord-data.js',
                                            'route-18-cycli/docent-a4.html', 'route-18-cycli/voorleesscript.html']
d = [f for f in files if dash.search(open(f'{REPO}/{f}', encoding='utf-8').read())]; print('5. gedachtestreepjes:', d or 0); bad += d
print('controle:', 'OK' if not bad else f'{len(bad)} probleem/problemen: {bad}')
sys.exit(1 if bad else 0)
