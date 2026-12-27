#!/usr/bin/env python3
"""De stem op het klasbord van 'Gok, kijk, doe' (Route 18, versie 1.3b): vijf geluidsbestanden, de opening en de vier briefings (26 december 2026).

  python3 tools/structuur-proef/stem.py script            schrijft stemscript.md: de exacte tekst per bestand, met geschatte lengte
  python3 tools/structuur-proef/stem.py meet <map>        meet de opnames in <map>, maakt de mp3's en vult de tijden per zin in
  python3 tools/structuur-proef/stem.py controle          bestaan de bestanden, klopt de tekst nog, past elke briefing in het minuutplan
  python3 tools/structuur-proef/stem.py weg               haalt de tijden weg: het bord toont weer stille tekst (de mp3's blijven staan)

Meten: in <map> staat per bestand een opname met de naam uit het script (opening, briefing-1 tot en met briefing-4) als wav, m4a, mp3, aac, ogg of
flac. Per opname: stilte aan het begin en eind eraf, stem op -16 LUFS, mono mp3 (44,1 kHz, 96 kbit/s) naar route-18-cycli/stem/<naam>.mp3. Dan zoekt
het script de stiltes en legt de regels van het script daarop, met de verwachte lengte per regel als hulp. De begintijd per regel komt in
lesdata/stem.json. Klopt een tijd niet, zet dan naast de opname een tekstbestand <naam>.txt met een begintijd in seconden per regel (een export van
labels uit Audacity mag ook): dat gaat voor. Een map met maar een deel van de bestanden mag: de rest blijft stille tekst.
Daarna: python3 tools/structuur-proef/maak_bord.py. Een bestand waarvan de tekst na de opname veranderde, gaat niet mee.
Nodig: ffmpeg en ffprobe. Er gaat niets het internet op.
"""
import sys, os, re, json, hashlib, subprocess, tempfile, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, 'video'))
import storyboard as SB
LES, STEM = os.path.join(HERE, 'lesdata', 'cycli.json'), os.path.join(HERE, 'lesdata', 'stem.json')
UIT, SCRIPT = os.path.join(REPO, 'route-18-cycli', 'stem'), os.path.join(HERE, 'stemscript.md')
EXT = ('.wav', '.m4a', '.mp3', '.aac', '.ogg', '.flac')
WPS, ZIN, TEL = 2.5, 0.35, 0.6   # rustig lezen: 2,5 woord per seconde, 0,35 s na elke zin, 0,6 s stil tussen twee regels
MIN, MAX = 60, 75                # seconden per bestand
NAMEN = ['opening'] + [f'briefing-{z}' for z in range(1, 5)]


def les():
    return json.load(open(LES, encoding='utf-8'))['cycli']


def hardop(x):
    """What a voice says: amounts in words, everything else as it stands on the board."""
    for a, b in (('€ 1,95', '1 euro 95'), ('€ 1.000', 'duizend euro'), ('€ 100', '100 euro'), ('€ 25', '25 euro')):
        x = x.replace(a, b)
    return x


def clips(C=None):
    """The five clips: {naam: [{zin, wat, wacht}]}, one entry per line of the script. The board uses the same order (bord.js: stemDelen)."""
    C = C or les(); out = {}; L = []
    for s in C['kai']['scenes']:
        if s['k'] == 'msg':
            L.append({'zin': hardop(f"{s['tekst']} {s['vraag']}"), 'wat': f"Bericht {s['n']}", 'wacht': 'de klas steekt vingers op'})
            L.append({'zin': hardop(f"{s['kop']} {s['zin']}"), 'wat': f"Uitslag {s['n']}", 'wacht': ''})
        else:
            L.append({'zin': hardop(f"{s['groot']} {s['zin']}"), 'wat': {'kai': 'Kai', 'saldo': 'Overzicht', 'berg': 'De berg', 'doel': 'Drie dingen', 'open': 'Laptops open'}[s['k']], 'wacht': ''})
    out['opening'] = L
    for z, P in enumerate(C['prijs']['zaken'], 1):
        q, u = P.get('stem') or [P['vraag'], P['uit']]
        L = [{'zin': hardop(q), 'wat': 'Prijskaartje, vraag', 'wacht': 'de klas roept een bod'}, {'zin': hardop(u), 'wat': 'Prijskaartje, antwoord', 'wacht': ''}]
        for b in SB.VIDEOS[f'zaak{z}']['blocks']:
            for i, x in enumerate(b['segs']):
                gok = b.get('pause', 0) >= 5 and i == len(b['segs']) - 1
                L.append({'zin': hardop(x['say']), 'wat': '', 'wacht': 'vingers op, en de gok op de laptop' if gok else ''})
        out[f'briefing-{z}'] = L
    return out


def tekst_sha(L):
    return hashlib.sha256('\n'.join(x['zin'] for x in L).encode()).hexdigest()[:12]


def woorden(x):
    return len([w for w in x.split() if re.search(r'\w', w)])


def schat(L):
    """Estimated length of a calm reading in seconds: whole clip, and per line."""
    per = [woorden(x['zin']) / WPS + ZIN * len(re.findall(r'[.?!:](?=\s)', x['zin'])) for x in L]
    return sum(per) + TEL * (len(L) - 1), per


def stem():
    return json.load(open(STEM, encoding='utf-8')) if os.path.exists(STEM) else {'clips': {}}


def geldig(C=None):
    """The clips that the board may use: the file is there, the text did not change after the recording, one start time per line. Used by maak_bord.py."""
    X, out, weg = stem().get('clips', {}), {}, []
    for naam, L in clips(C).items():
        c = X.get(naam)
        if not c:
            continue
        reden = ('de tekst is na de opname veranderd' if c.get('tekst') != tekst_sha(L) else f"{len(c.get('at', []))} tijden voor {len(L)} regels" if len(c.get('at', [])) != len(L)
                 else 'de tijden lopen niet op' if any(b <= a for a, b in zip(c['at'], c['at'][1:] + [c['dur']])) else '' if os.path.exists(os.path.join(REPO, 'route-18-cycli', c['file'])) else f"{c['file']} ontbreekt")
        if reden:
            weg.append(f'{naam}: {reden}')
        else:
            out[naam] = {'file': c['file'], 'dur': c['dur'], 'at': c['at']}
    return out, weg


# ---------------------------------------------------------------- the script to read aloud
def script():
    C = les(); K = clips(C); r = []
    a = r.append
    a('# Stemscript: de opening en de vier briefings van het klasbord\n')
    a('Gemaakt door `stem.py script` uit de lesdata en het draaiboek. Niet met de hand wijzigen: pas `lesdata/cycli.json` of `video/storyboard.py` aan en maak dit bestand opnieuw.\n')
    a('## Opnemen\n')
    a('- Eén opname per blok hieronder, dus vijf bestanden. Namen: `opening`, `briefing-1`, `briefing-2`, `briefing-3`, `briefing-4`.')
    a('- Formaat: wav of m4a, zoals de telefoon of laptop het opneemt. Mono of stereo maakt niet uit. Muziek of effecten: nee.')
    a('- Lees rustig, alsof je het een klasgenoot uitlegt. Elk blok duurt 60 tot 75 seconden.')
    a('- **Eén regel is één adem. Wees na elke regel één tel stil** (ongeveer 0,6 seconde). Daar vindt het script de tijden mee. Binnen een regel lees je gewoon door.')
    a('- Staat er *(het bord wacht)*? Lees gewoon door na die ene tel. Het bord zet het geluid daar zelf stil.')
    a('- Een regel fout? Wees drie tellen stil en begin het hele blok opnieuw. Knippen in een opname mag ook.')
    a('- Stille kamer, telefoon op een hand afstand, niet op tafel. Hang jassen of een deken om je heen tegen galm.')
    a('- Zeg geen eigen naam, school of klas. Het bestand komt in een openbare repo; vraag vooraf of dat mag, bij wie onder de 16 is ook aan een ouder.\n')
    a('Zo zeg je het: 1 februari is "een februari", mbo 4 is "mbo vier", 1 euro 95 is "een euro vijfennegentig", numerus fixus is "nuumerus fiksus", DigiD is "die-gie-dee".\n')
    a('## Daarna\n')
    a('```')
    a('python3 tools/structuur-proef/stem.py meet <map met de opnames>   # mp3 in route-18-cycli/stem/, tijden in lesdata/stem.json')
    a('python3 tools/structuur-proef/maak_bord.py                        # zet de tijden op het klasbord')
    a('python3 tools/structuur-proef/stem.py controle')
    a('```\n')
    a('Zonder deze bestanden, of als het geluid niet speelt, toont het bord dezelfde zinnen als stille tekst en drukt de docent op spatie.\n')
    for naam, L in K.items():
        s, _ = schat(L); n = sum(woorden(x['zin']) for x in L)
        titel = 'Opening: Kai is net 18' if naam == 'opening' else f"Briefing {naam[-1]}: {C['prijs']['zaken'][int(naam[-1]) - 1]['titel']}"
        a(f'## {titel}\n')
        a(f'Bestand `{naam}` · {len(L)} regels · {n} woorden · rustig gelezen ongeveer {round(s)} seconden\n')
        for i, x in enumerate(L, 1):
            a(f"{i}. {x['zin']}" + (f" *(het bord wacht: {x['wacht']})*" if x['wacht'] else ''))
        a('')
    t = '\n'.join(r).rstrip() + '\n'
    if re.search('[\u2013\u2014]', t):
        raise SystemExit('gedachtestreepje in het stemscript')
    return t


# ---------------------------------------------------------------- measuring
def ff(*a):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', *a], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit('ffmpeg: ' + '\n'.join(r.stderr.strip().splitlines()[-4:]))
    return r.stderr


def duur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode().strip())


def stiltes(f, min_sec=0.18):
    """Silences as (start, end), relative to the level of this recording: 26 dB under its mean, but never under -50 dB."""
    m = re.search(r'mean_volume: (-?[\d.]+) dB', ff('-i', f, '-af', 'volumedetect', '-f', 'null', '-'))
    drempel = max(-50.0, (float(m.group(1)) if m else -20.0) - 18.0)
    log = ff('-i', f, '-af', f'silencedetect=noise={drempel:.1f}dB:d={min_sec}', '-f', 'null', '-')
    a = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', log)]; b = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    return [(max(0, s), e) for s, e in zip(a, b + [duur(f)] * (len(a) - len(b)))]


def leg(per, sil, dur):
    """Start time of every line. The end of a silence is where a line can start; a dynamic program picks one silence per gap: long silences are
    better, and the length of each line may not differ much from its share of the spoken time. Returns (start times, lengths of the chosen silences)."""
    n = len(per); K = [(e, e - s, s) for s, e in sil if s > 0.15 and e < dur - 0.15]
    if len(K) < n - 1:
        raise SystemExit(f'te weinig stiltes: {len(K)} gevonden, {n - 1} nodig. Wees na elke regel een tel stil, of leg een {"<naam>"}.txt met begintijden naast de opname.')
    spraak = dur - sum(sorted((k[1] for k in K), reverse=True)[:n - 1]); f = spraak / sum(per)
    INF = 1e9; best = [[INF] * len(K) for _ in range(n - 1)]; van = [[-1] * len(K) for _ in range(n - 1)]
    def kost(a, b, i, d):  # line i sounds from a to b; the silence after it takes d
        w = per[i] * f; return ((b - a - w) / max(1.2, w)) ** 2 * 4 - 3 * min(d, 0.9)
    for k, (e, d, s) in enumerate(K):
        best[0][k] = kost(0, s, 0, d)
    for i in range(1, n - 1):
        for k, (e, d, s) in enumerate(K):
            for j in range(k):
                if best[i - 1][j] < INF:
                    c = best[i - 1][j] + kost(K[j][0], s, i, d)
                    if c < best[i][k]:
                        best[i][k], van[i][k] = c, j
    laatste = lambda k: best[n - 2][k] + ((dur - K[k][0] - per[-1] * f) / max(1.2, per[-1] * f)) ** 2 * 4
    k = min(range(len(K)), key=laatste); keus = [k]
    for i in range(n - 2, 0, -1):
        k = van[i][k]; keus.append(k)
    keus.reverse()
    return [0.0] + [round(max(0, K[k][0] - 0.12), 2) for k in keus], [K[k][1] for k in keus]  # a breath before the first sound


def labels(p, n):
    """Start times by hand: one number per line, or an export of labels from Audacity (start, end, text)."""
    t = [float(m.group(0).replace(',', '.')) for m in (re.match(r'\s*\d+(?:[.,]\d+)?', x) for x in open(p, encoding='utf-8-sig')) if m]
    if len(t) != n:
        raise SystemExit(f'{os.path.basename(p)}: {len(t)} tijden, er zijn {n} regels')
    return t


def meet(map_, uit=UIT, doel=STEM):
    K = clips(); X = stem(); X.setdefault('clips', {}); los = []; gedaan = 0
    os.makedirs(uit, exist_ok=True); tmp = tempfile.mkdtemp(prefix='stem-')
    try:
        for naam, L in K.items():
            bron = next((os.path.join(map_, naam + e) for e in EXT if os.path.exists(os.path.join(map_, naam + e))), None)
            if not bron:
                print(f'{naam}: geen opname'); continue
            net, mp3, hand = os.path.join(tmp, naam + '.wav'), os.path.join(uit, naam + '.mp3'), os.path.join(map_, naam + '.txt')
            knip = '' if os.path.exists(hand) else 'silenceremove=start_periods=1:start_silence=0.15:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.3:start_threshold=-45dB,areverse,'  # times by hand belong to the recording as it is
            ff('-i', bron, '-map', '0:a:0', '-ac', '1', '-af', knip + 'highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', net)
            ff('-i', net, '-ac', '1', '-ar', '44100', '-b:a', '96k', '-map_metadata', '-1', mp3)
            d = round(duur(mp3), 2); per = schat(L)[1]
            if os.path.exists(hand):
                at, gaten = labels(hand, len(L)), None
            else:
                at, gaten = leg(per, stiltes(net), duur(net))
            X['clips'][naam] = {'file': f'stem/{naam}.mp3', 'dur': d, 'at': [round(t, 2) for t in at], 'tekst': tekst_sha(L)}; gedaan += 1
            print(f'{naam}: {d:.1f} seconden' + ('' if MIN <= d <= MAX else f'  LET OP: moet {MIN} tot {MAX} zijn')); f = d / sum(per)
            for i, x in enumerate(L):
                e = at[i + 1] if i + 1 < len(L) else d; vreemd = not 0.55 < (e - at[i]) / (per[i] * f) < 1.8 or (gaten and i and gaten[i - 1] < 0.35)
                print(f"  {i + 1:2d}  {at[i]:6.2f} tot {e:6.2f}  {'?' if vreemd else ' '} {x['zin'][:80]}")
                if vreemd:
                    los.append(f'{naam} regel {i + 1}')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    if not gedaan:
        print('geen enkele opname gevonden; namen: ' + ', '.join(NAMEN)); return 1
    schrijf(X, doel)
    print(f"\n{gedaan} van {len(K)} bestanden klaar. " + (f"Luister deze regels na (met ? hierboven): {'; '.join(los)}." if los else 'Alle regels kloppen met de verwachte lengte.') + '\nNu: python3 tools/structuur-proef/maak_bord.py en daarna stem.py controle.')
    return 0


def schrijf(X, doel=STEM):
    X = {'_uitleg': 'Gemaakt door stem.py meet: per geluidsbestand van het klasbord de lengte, de begintijd van elke regel van stemscript.md (at) en een vingerafdruk van de tekst. Leeg: het bord toont stille tekst en de docent leest voor.', 'clips': X.get('clips', {})}
    open(doel, 'w', encoding='utf-8').write(json.dumps(X, ensure_ascii=False, indent=1) + '\n')


def controle():
    C = les(); K = clips(C); ok, weg = geldig(C); bad = list(weg); P = C['plan']
    if not os.path.exists(SCRIPT) or open(SCRIPT, encoding='utf-8').read() != script():
        bad.append('stemscript.md is niet bij: draai stem.py script')
    for naam, L in K.items():
        s = schat(L)[0]; c = ok.get(naam); d = c['dur'] if c else s
        if c and abs(duur(os.path.join(REPO, 'route-18-cycli', c['file'])) - c['dur']) > 0.15:
            bad.append(f"{naam}: {c['file']} is niet het bestand dat is gemeten")
        if naam == 'opening':
            tot, plek = d + sum(x['stem'] for x in C['kai']['scenes'] if x['k'] == 'msg'), P['login']
        else:
            z = int(naam[-1]); pauze = max(b.get('pause', 0) for b in SB.VIDEOS[f'zaak{z}']['blocks']); tot, plek = d + P['bodSec'] + pauze + P['gokSec'], P['briefSec'][z - 1]
        print(f"{naam:11s} {'gemeten' if c else 'geschat'} {d:5.1f} s, met wachten {tot:5.1f} van {plek} s" + ('' if c else '  (nog geen opname: stille tekst)'))
        if not MIN - 0.5 <= d <= MAX + 0.5:
            bad.append(f'{naam}: {d:.0f} seconden, moet {MIN} tot {MAX} zijn')
        if tot > plek + 0.5:
            bad.append(f'{naam}: {tot:.0f} seconden met wachten, het minuutplan heeft {plek}')
    print('stem:', 'OK' if not bad else 'FOUT: ' + '; '.join(bad)); return 1 if bad else 0


def main(a):
    if a[:1] == ['script']:
        open(SCRIPT, 'w', encoding='utf-8').write(script()); print('geschreven: tools/structuur-proef/stemscript.md')
        for n, L in clips().items():
            print(f"  {n}: {sum(woorden(x['zin']) for x in L)} woorden, ongeveer {schat(L)[0]:.0f} seconden")
        return 0
    if a[:1] == ['meet'] and len(a) > 1:
        return meet(a[1])
    if a[:1] == ['weg']:
        schrijf({'clips': {}}); print('lesdata/stem.json is leeg. Draai maak_bord.py: het bord toont stille tekst.'); return 0
    if a[:1] == ['controle']:
        return controle()
    print(__doc__); return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
