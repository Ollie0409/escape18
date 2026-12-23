#!/usr/bin/env python3
"""Bouwt de klasbriefing van de structuurproef uit het draaiboek (storyboard.py). Kopie van lessen-fun/videos-v12/bouw/tools/bouw.py,
aangepast: uitvoer buiten de repo (E18_PROEF_OUT), pauze per blok (Gok eerst), 24 fps en 1280x720 (SCALE) als bescheiden concept.

  python3 bouw.py zaak1 [--alleen-tijden]

Zonder stembestanden: geschatte tijden, een piepje waar elk stemblok begint, plus de geluidsmomenten.
Met stembestanden in ../stem/<video>/<ID>.mp3 (of .wav): tijden van de echte stem, stem op -16 LUFS, geen piepjes.
Optioneel per blok ../stem/<video>/<ID>.json met de tijdstempels van ElevenLabs ('alignment'): ondertitels nog preciezer.
"""
import sys, os, json, math, re, subprocess, hashlib, shutil, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.environ.get('E18_PROEF_OUT', '/home/claude/lessen-fun/structuur-proef/video'); BOUW = ROOT
sys.path.insert(0, HERE)
import storyboard as SB
FPS = int(os.environ.get('FPS', '24')); SR = 48000
E2E = '/home/claude/escape18/tests/e2e'

def wchars(t):
    t = t.strip(); core = t[:-1] if t and t[-1] in '.?!:,;' else t
    return len(t) + 3 * len(re.findall(r'[,;]', core)) + 6 * len(re.findall(r'[.?!:]', core))
def probe_dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode().strip())
def tts_of(b):
    if b.get('tts'): return b['tts']
    t = ' '.join(s['say'] for s in b['segs'])
    for a, c in SB.TTS_FIX: t = (' ' + t + ' ').replace(a, c).strip()
    return t
def at(spec, dur, marks):
    if spec is None: return 0.0
    if isinstance(spec, (int, float)): return float(spec) * dur
    m = re.match(r'^m(\d+)(?:([+-][\d.]+)s)?$', spec)
    if m: return (marks[int(m.group(1))] if int(m.group(1)) < len(marks) else 0) + (float(m.group(2)) if m.group(2) else 0)
    m = re.match(r'^(-?[\d.]+)s$', spec)
    if m: v = float(m.group(1)); return dur + v if v < 0 else v
    return 0.0
def wrap(text, n):
    lines, cur = [], ''
    for w in text.split():
        if cur and len(cur) + 1 + len(w) > n: lines.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    if cur: lines.append(cur)
    return lines
def chunks(text, n):
    """Ondertitelblokken van hoogstens 2 regels van n tekens; breek liefst na een zin."""
    sents = [s for s in re.split(r'(?<=[.?!:])\s+', text.strip()) if s]
    out, cur = [], ''
    for s in sents:
        cand = (cur + ' ' + s).strip()
        if cur and len(wrap(cand, n)) > 2: out.append(cur); cur = s
        else: cur = cand
    if cur: out.append(cur)
    res = []
    for c in out:
        L = wrap(c, n)
        for i in range(0, len(L), 2): res.append(L[i:i + 2])
    return res

def plan(vid):
    V = SB.VIDEOS[vid]; stemdir = os.path.join(ROOT, 'stem', V['name'])
    t = 0.0; shots = []; caps = []; sfx = []; beeps = []; blocks_out = []; voice = []
    linelen = 40 if V['mode'] == 'klas' else 42
    for bi, b in enumerate(V['blocks']):
        say = ' '.join(s['say'] for s in b['segs'])
        f = next((os.path.join(stemdir, b['id'] + e) for e in ('.wav', '.mp3', '.m4a') if os.path.exists(os.path.join(stemdir, b['id'] + e))), None)
        est = len(say.split()) / V['wps'] + 0.12 * len(re.findall(r'[.?!:](?=\s)', say))
        vo = probe_dur(f) if f else est
        last = bi == len(V['blocks']) - 1
        t0 = t; vs = t0 + V['pre']; ve = vs + vo; t1 = ve + V['post'] + b.get('pause', 0) + (V['hold'] if last else 0)
        # segment starts inside the voice: proportional to weighted characters, or from the ElevenLabs time stamps
        ws = [wchars(s['say']) for s in b['segs']]; tot = sum(ws); starts = []; acc = 0
        al = os.path.join(stemdir, b['id'] + '.json')
        algn = None
        if f and os.path.exists(al):
            j = json.load(open(al)); algn = j.get('alignment') or j.get('normalized_alignment') or j
        for w in ws:
            frac = acc / tot
            if algn and 'character_start_times_seconds' in algn:
                cs = algn['character_start_times_seconds']; k = min(len(cs) - 1, int(round(frac * (len(cs) - 1))))
                starts.append(vs + cs[k])
            else: starts.append(vs + frac * vo)
            acc += w
        starts.append(ve)
        # visuals
        vis = [t0 if i == 0 else starts[i] - V['lead'] for i in range(len(b['segs']))] + [t1]
        for i, s in enumerate(b['segs']):
            a, z = vis[i], vis[i + 1]
            if s.get('same') or not s['shots']:
                shots[-1]['t1'] = z; shots[-1]['marks'].append(round(a - shots[-1]['t0'], 3)); continue
            W = sum(x['w'] for x in s['shots']); c = a
            for k, x in enumerate(s['shots']):
                d = (z - a) * x['w'] / W
                tr = x.get('tr') or V['tr']
                if not shots: tr = ('cut', 0)
                shots.append(dict(id=f"{b['id']}.{i}.{k}", block=b['id'], type=x['type'], p=x['p'], t0=round(c, 4), t1=round(c + d, 4), trType=tr[0], tr=tr[1], marks=[0.0], sfx=x['sfx']))
                c += d
        # captions
        for i, s in enumerate(b['segs']):
            a, z = starts[i], starts[i + 1]
            cks = chunks(s['say'], linelen); cw = [sum(len(l) for l in ck) for ck in cks]; ct = sum(cw); acc = 0
            for j, ck in enumerate(cks):
                c0 = a + (z - a) * acc / ct; acc += cw[j]; c1 = a + (z - a) * acc / ct
                words = []; wl = [(li, w) for li, l in enumerate(ck) for w in l.split()]; wt = sum(len(w) + 1 for _, w in wl); wa = 0
                for li, w in wl:
                    w0 = c0 + (c1 - c0) * wa / wt; wa += len(w) + 1; words.append(dict(w=w, line=li, t0=round(w0, 3), t1=round(c0 + (c1 - c0) * wa / wt, 3)))
                caps.append(dict(t0=round(c0, 3), t1=round(c1, 3), lines=ck, words=words, block=b['id']))
        caps[-1]['t1'] = round(min(t1 - 0.05, ve + V['post'] * 0.9 + (0.8 if last else 0)), 3)
        beeps.append(vs)
        if f: voice.append((vs, f))
        blocks_out.append(dict(id=b['id'], t0=round(t0, 3), t1=round(t1, 3), vo_start=round(vs, 3), vo_dur=round(vo, 3), est=round(est, 2), file=os.path.basename(f) if f else None, say=say, tts=tts_of(b), note=b.get('note', ''), segs=[dict(t0=round(vis[i], 3), t1=round(vis[i + 1], 3), say=x['say']) for i, x in enumerate(b['segs'])]))
        t = t1
    # sfx: absolute times
    for s in shots:
        d = s['t1'] - s['t0']
        for spec, name in s['sfx']: sfx.append((round(s['t0'] + at(spec, d, s['marks']), 3), name, s['block']))
        s.pop('sfx')
    # captions: merge a very short one with its neighbour in the same block when both fit on 2 lines
    linelen = 40 if V['mode'] == 'klas' else 42
    merged = []
    for c in caps:
        p = merged[-1] if merged else None
        if p and p['block'] == c['block'] and (p['t1'] - p['t0'] < 1.2 or c['t1'] - c['t0'] < 1.0):
            lines = wrap(' '.join(p['lines'] + c['lines']), linelen)
            if len(lines) <= 2:
                ws = p['words'] + c['words']; k = 0
                for li, l in enumerate(lines):
                    for _ in l.split(): ws[k]['line'] = li; k += 1
                p.update(lines=lines, words=ws, t1=c['t1']); continue
        merged.append(c)
    caps[:] = merged
    # captions: no gaps shorter than 0.25 s, no overlaps
    for a, c in zip(caps, caps[1:]):
        if c['t0'] - a['t1'] < 0.25: a['t1'] = c['t0']
    TL = dict(video=V['name'], duration=round(t, 3), fps=FPS, shots=shots, captions=caps, progress=V['progress'], wordHighlight=V['words'], capSize=V['capSize'], card=V.get('card'), phases=V.get('phases'))
    return V, TL, blocks_out, sfx, beeps, voice

# ------------------------------------------------------------------ sound (placeholders, made here; no samples from outside)
def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4)); return e
def tone(f, dur, a=0.003, d=0.15, f2=None):
    n = int(dur * SR); t = np.arange(n) / SR; ff = np.full(n, float(f)) if f2 is None else f * (f2 / f) ** (t / dur); ph = 2 * np.pi * np.cumsum(ff) / SR
    return np.sin(ph) * env(n, a, d)
def noise(dur, a=0.002, d=0.08, lp=None):
    n = int(dur * SR); x = np.random.RandomState(7).randn(n)
    if lp: k = max(1, int(SR / lp)); x = np.convolve(x, np.ones(k) / k, 'same')
    return x * env(n, a, d)
def sweep_noise(dur, up=True):
    n = int(dur * SR); x = np.random.RandomState(3).randn(n); out = np.zeros(n); y = 0
    for i in range(n):
        c = 0.02 + 0.5 * (i / n if up else 1 - i / n); y += c * (x[i] - y); out[i] = y
    return out * np.sin(np.pi * np.arange(n) / n) ** 2
_SW = None
def add(*xs):
    n = max(len(x) for x in xs); out = np.zeros(n)
    for x in xs: out[:len(x)] += x
    return out
def late(x, sec): return np.concatenate([np.zeros(int(sec * SR)), x])
def SFX(name):
    global _SW
    if name == 'klap': return add(0.9 * tone(70, .45, .002, .16, 45), 0.35 * noise(.12, .001, .03, 2000))
    if name == 'stempel': return add(0.7 * tone(120, .25, .001, .06, 60), 0.5 * noise(.15, .001, .04, 3000))
    if name == 'zwiep':
        if _SW is None: _SW = sweep_noise(.32)
        return 0.6 * _SW / (np.abs(_SW).max() + 1e-9)
    if name == 'dreun': return add(0.8 * tone(48, 1.2, .05, .5), 0.2 * tone(96, 1.2, .05, .4))
    if name in ('tik', 'klik'): return add((0.5 if name == 'tik' else 0.35) * noise(.03, .0005, .008, 6000), 0.25 * tone(1800 if name == 'klik' else 1200, .04, .0005, .01))
    if name == 'tiktak': return np.concatenate([add(SFX('tik'), np.zeros(int(.15 * SR))) for _ in range(8)])
    if name == 'ping': return 0.45 * add(tone(1568, .35, .002, .12), 0.5 * tone(2093, .3, .002, .1))
    if name == 'slot': return add(0.6 * noise(.05, .0005, .01, 5000), 0.5 * tone(900, .12, .001, .03), 0.4 * late(tone(600, .1, .001, .03), .05))
    if name == 'ding': return 0.5 * add(tone(1318, .7, .002, .3), 0.6 * tone(1975, .6, .002, .22))
    if name == 'ding-laag': return 0.5 * add(tone(880, .6, .002, .25), 0.5 * tone(1318, .5, .002, .2))
    if name == 'glans': return 0.3 * np.concatenate([tone(2093 * 2 ** (i * 4 / 12), .09, .002, .06) for i in range(6)])
    if name == 'powerup': return 0.4 * np.concatenate([tone(523 * 2 ** (i * 4 / 12), .07, .002, .08) for i in range(7)])
    if name == 'bonk': return 0.6 * tone(180, .3, .002, .08, 110)
    if name == 'hartslag': b = 0.9 * tone(55, .25, .005, .07); return np.concatenate([b, np.zeros(int(.12 * SR)), 0.7 * b, np.zeros(int(.5 * SR)), b, np.zeros(int(.12 * SR)), 0.7 * b])
    if name == 'pagina': return 0.4 * sweep_noise(.25, up=False)
    if name == 'toets': return add(0.35 * noise(.025, .0005, .006, 7000), 0.2 * tone(2400, .02, .0005, .005))
    if name == 'stijg': return 0.35 * tone(300, .9, .2, 2.0, 1200)
    if name == 'krijt': n = int(.35 * SR); return 0.25 * noise(.35, .01, .15, 9000)[:n] * (1 + 0.5 * np.sin(np.arange(n) / SR * 2 * np.pi * 23))
    if name == 'zacht': return 0.25 * add(tone(523, 1.2, .05, .6), 0.7 * tone(784, 1.2, .08, .6))
    if name == 'bel': return 0.4 * add(tone(988, 1.0, .002, .4), 0.5 * tone(1480, .9, .002, .3))
    raise KeyError(name)
def BEEP(): return 0.25 * np.concatenate([tone(880, .07, .002, .05), np.zeros(int(.03 * SR)), tone(1320, .07, .002, .05)])

def make_audio(V, TL, sfx, beeps, voice, out_wav):
    n = int((TL['duration'] + 0.5) * SR); mix = np.zeros(n)
    gain = 0.55 if V['mode'] == 'klas' else 0.32
    for t, name, _ in sfx:
        x = SFX(name) * gain; i = int(t * SR); j = min(n, i + len(x)); mix[i:j] += x[:j - i]
    if not voice:
        for t in beeps: x = BEEP(); i = int(t * SR); j = min(n, i + len(x)); mix[i:j] += x[:j - i]
    mix = np.clip(mix, -0.98, 0.98)
    def wr(path, data):
        with wave.open(path, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((data * 32767).astype('<i2').tobytes())
    if not voice: wr(out_wav, mix); return
    sfx_wav = out_wav.replace('.wav', '-sfx.wav'); wr(sfx_wav, mix)
    vtrack = np.zeros(n)
    for t, f in voice:
        raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
        x = np.frombuffer(raw, '<f4'); i = int(t * SR); j = min(n, i + len(x)); vtrack[i:j] += x[:j - i]
    v_wav = out_wav.replace('.wav', '-stem.wav'); wr(v_wav, np.clip(vtrack, -0.99, 0.99))
    subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', v_wav, '-i', sfx_wav, '-filter_complex',
        '[0:a]loudnorm=I=-16:TP=-1.5:LRA=11[v];[1:a]volume=0.8[s];[v][s]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[o]', '-map', '[o]', '-ar', str(SR), out_wav])

# ------------------------------------------------------------------ writing
def vtt_time(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{s:06.3f}'
def write_vtt(TL, path):
    with open(path, 'w', encoding='utf8') as f:
        f.write('WEBVTT\n\n')
        for i, c in enumerate(TL['captions'], 1): f.write(f"{i}\n{vtt_time(c['t0'])} --> {vtt_time(c['t1'])}\n" + '\n'.join(c['lines']) + '\n\n')
def write_markers(V, TL, blocks, sfx, path):
    with open(path, 'w', encoding='utf8') as f:
        f.write('tijd_s;soort;blok;naam;tekst\n')
        ev = [(b['vo_start'], 'stem', b['id'], f"{b['id']}.mp3 (geschat {b['vo_dur']:.1f} s)", b['say']) for b in blocks]
        ev += [(t, 'geluid', blk, n, '') for t, n, blk in sfx]
        ev += [(s['t0'], 'shot', s['block'], s['type'] + (':' + (s['p'].get('src') or s['p'].get('clip') or s['p'].get('print') or '') if s['type'] == 'so' else ''), '') for s in TL['shots']]
        for t, k, b, n, x in sorted(ev): f.write(f'{t:.2f};{k};{b};{n};{x}\n')
def write_chapters(TL, blocks, path):
    with open(path, 'w', encoding='utf8') as f:
        f.write(';FFMETADATA1\ntitle=' + TL['video'] + '\n')
        for b in blocks: f.write(f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={int(b['t0'] * 1000)}\nEND={int(b['t1'] * 1000)}\ntitle={b['id']}: {b['say'][:60]}\n")

def render(V, TL, blocks, outdir, final):
    os.makedirs(outdir, exist_ok=True)
    tlp = os.path.join(outdir, 'timeline.json'); json.dump(TL, open(tlp, 'w'), ensure_ascii=False)
    stamp = hashlib.sha1((open(os.path.join(HERE, 'stage.js')).read() + open(os.path.join(HERE, 'stage.html')).read() + open(os.path.join(HERE, 'stage-proef.js')).read()).encode()).hexdigest()[:8]  # stage-proef.js too (20 Dec: a change there re-renders)
    jobs = []
    nfr = int(round(TL['duration'] * FPS))
    for i, b in enumerate(blocks):
        f0 = int(round(b['t0'] * FPS)); f1 = nfr if i == len(blocks) - 1 else int(round(b['t1'] * FPS))
        rel = [s for s in TL['shots'] if s['t1'] >= b['t0'] - 1 and s['t0'] <= b['t1'] + 1] + [c for c in TL['captions'] if c['t1'] >= b['t0'] and c['t0'] <= b['t1']]
        h = hashlib.sha1(json.dumps([f0, f1, rel, TL['duration'], TL['progress'], stamp], sort_keys=True).encode()).hexdigest()[:10]
        out = os.path.join(outdir, f'chunk-{i:02d}-{b["id"]}-{h}.mp4')
        jobs.append(dict(f0=f0, f1=f1, out=out))
    for old in os.listdir(outdir):
        if old.startswith('chunk-') and os.path.join(outdir, old) not in [j['out'] for j in jobs]: os.remove(os.path.join(outdir, old))
    todo = [j for j in jobs if not os.path.exists(j['out'])]
    if todo:
        json.dump(todo, open(os.path.join(outdir, 'jobs.json'), 'w'))
        subprocess.check_call(['node', os.path.join(HERE, 'render.mjs'), tlp, os.path.join(outdir, 'jobs.json')], cwd=E2E, env=dict(os.environ, FPS=str(FPS)))
    with open(os.path.join(outdir, 'concat.txt'), 'w') as f:
        for j in jobs: f.write(f"file '{j['out']}'\n")
    subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', os.path.join(outdir, 'concat.txt'), '-c', 'copy', os.path.join(outdir, 'video.mp4')])

def main():
    vid = sys.argv[1]; only_times = '--alleen-tijden' in sys.argv
    V, TL, blocks, sfx, beeps, voice = plan(vid)
    name = V['name']; outdir = os.path.join(BOUW, 'out', name)
    for d in ('stem', 'markers'): os.makedirs(os.path.join(ROOT, d), exist_ok=True)
    os.makedirs(outdir, exist_ok=True)
    write_vtt(TL, os.path.join(ROOT, name + '.nl.vtt'))
    write_markers(V, TL, blocks, sfx, os.path.join(ROOT, 'markers', name + '-markers.csv'))
    json.dump(dict(video=name, duur=TL['duration'], stem=bool(voice), blokken=blocks), open(os.path.join(ROOT, 'stem', name + '-blokken.json'), 'w'), ensure_ascii=False, indent=1)
    print(f"{name}: {TL['duration']:.1f} s, {len(TL['shots'])} shots, {len(TL['captions'])} ondertitels, stem: {'ja' if voice else 'nee (schatting)'}")
    for b in blocks: print(f"  {b['id']:4s} {b['t0']:6.2f}-{b['t1']:6.2f}  stem {b['vo_dur']:5.2f} s  {b['say'][:70]}")
    if TL['duration'] > V['maxdur']: print(f"WAARSCHUWING: {TL['duration']:.1f} s is langer dan de grens van {V['maxdur']} s. Kort de stem in (snelheid omhoog of een blok korter) en bouw opnieuw.")
    json.dump(TL, open(os.path.join(outdir, 'timeline.json'), 'w'), ensure_ascii=False)
    if only_times: return
    render(V, TL, blocks, outdir, None)
    wav = os.path.join(outdir, 'audio.wav'); make_audio(V, TL, sfx, beeps, voice, wav)
    ch = os.path.join(outdir, 'chapters.txt'); write_chapters(TL, blocks, ch)
    final = os.path.join(ROOT, name + ('.mp4' if voice else '-concept-zonder-stem.mp4'))
    subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(outdir, 'video.mp4'), '-i', wav, '-i', ch, '-map', '0:v', '-map', '1:a', '-map_metadata', '2', '-map_chapters', '2',
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-metadata', 'title=' + V['title'], '-metadata:s:a:0', 'language=nld', '-movflags', '+faststart', final])
    # poster
    pb, ps, pt = V['poster']; b = next(x for x in blocks if x['id'] == pb)
    subprocess.check_call(['node', os.path.join(HERE, 'render.mjs'), os.path.join(outdir, 'timeline.json'), '--poster', str(b['t0'] + pt), os.path.join(ROOT, name + '-poster.jpg')], cwd=E2E, env=dict(os.environ, FPS=str(FPS)))
    print('klaar:', final, f"{os.path.getsize(final) / 1e6:.1f} MB")

if __name__ == '__main__': main()
