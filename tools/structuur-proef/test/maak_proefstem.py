#!/usr/bin/env python3
"""Verzonnen opnames om stem.py en het klasbord te testen: piepjes in het ritme van spraak, geen stem. Schrijft niets in de repo.

  python3 maak_proefstem.py <map> [tempo] [zaad]     tempo 1 = rustig lezen, 0.3 = ruim drie keer zo snel (voor de test van het bord)

Maakt <map>/opname/<naam>.m4a of .wav, laat stem.py ze meten, en schrijft <map>/stem/<naam>.mp3, <map>/stem.json en <map>/fout.json (het verschil tussen de
gemeten en de echte begintijd per regel). Uitgang 1 als een regel meer dan 0,35 seconde (keer tempo, minstens 0,2) mis zit.
"""
import sys, os, json, math, random, re, struct, subprocess, wave
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); import stem as ST
SR = 16000


def main(a):
    uit, tempo, rng = a[0], float(a[1]) if len(a) > 1 else 1.0, random.Random(int(a[2]) if len(a) > 2 else 18)
    op = os.path.join(uit, 'opname'); os.makedirs(op, exist_ok=True); echt = {}
    for k, (naam, L) in enumerate(ST.clips().items()):
        x, at = [], []; stil = lambda s: x.extend(rng.gauss(0, 12) for _ in range(int(s * SR)))
        stil(0.9); traag = rng.uniform(0.92, 1.12)
        for r in L:
            at.append(len(x) / SR); v = traag * rng.uniform(0.85, 1.2)
            for i, z in enumerate(re.split(r'(?<=[.?!:]) ', r['zin'])):
                if i: stil(rng.uniform(0.2, 0.42) * tempo)
                for w in z.split():  # every word a burst with a soft start and end, 5 to 12 dB of difference
                    n = int((0.12 + 0.05 * len(w)) * v * tempo * SR * 0.95); f = rng.uniform(140, 260); amp = rng.uniform(2500, 9000)
                    x.extend(amp * math.sin(math.pi * j / n) ** 0.5 * (math.sin(2 * math.pi * f * j / SR) + 0.4 * math.sin(6 * math.pi * f * j / SR)) + rng.gauss(0, 12) for j in range(n)); stil(0.03 * tempo)
            stil(max(0.4, rng.uniform(0.5, 1.0) * max(tempo, 0.7)))
        wav = os.path.join(op, naam + '.wav')
        with wave.open(wav, 'wb') as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(b''.join(struct.pack('<h', max(-32000, min(32000, int(v)))) for v in x))
        if k % 2: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '96k', wav[:-4] + '.m4a'], check=True); os.remove(wav)  # as a phone records it
        echt[naam] = at
    doel = os.path.join(uit, 'stem.json'); ST.schrijf({'clips': {}}, doel); oud, ST.STEM = ST.STEM, doel
    if ST.meet(op, os.path.join(uit, 'stem'), doel): return 1
    X = json.load(open(doel, encoding='utf-8'))['clips']; fout = {}
    for naam, at in echt.items():
        m = X[naam]['at']; schuif = at[0]  # stem.py cuts the silence at the start
        fout[naam] = [round(b - (e - schuif), 2) for e, b in zip(at, m)]
    json.dump(fout, open(os.path.join(uit, 'fout.json'), 'w')); erg = max(abs(v) for F in fout.values() for v in F); grens = max(0.2, 0.35 * tempo)
    print(f'\nproefstem: {sum(map(len, fout.values()))} regels, grootste fout {erg:.2f} s (mag {grens:.2f})'); return 0 if erg <= grens else 1


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
