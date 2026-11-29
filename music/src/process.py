"""Cut the Suno takes into game-ready tracks for music/score.

For each track in picks.json: loops are cut on beats into a whole number of bars, aligned at the sample level,
and given a short baked crossfade so the seam is inaudible; one-shots keep their full length with a gentle tail.
Everything is levelled to about -20 dBFS RMS (the title and credits songs sit there), peaks under -1 dBFS,
then encoded as Opus. Writes music/score/<ID>.ogg and music/score/score.js (the manifest the game reads).

usage: python3 process.py <folder with ID.mp3 files>
"""
import json, os, subprocess, sys
import numpy as np
import librosa
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'score')
MOOD = {
    'O1': 'o1', 'O2': 'o2', 'O3': 'o3', 'M1': 'journey', 'E1': 'e1',
    'G1': 'boss', 'G2': 'boss4', 'G3': 'boss2', 'G4': 'boss5', 'G5': 'boss3', 'G6': 'boss6',
    'W1': 'final', 'W2': 'final2', 'W3': 'final3',
}
MOOD.update({'H%d' % i: 'h%d' % i for i in range(1, 14)})
ONCE = {'O1', 'O3', 'E1'}
SR = 44100
XF = 0.5  # baked crossfade at the loop seam, seconds (equal-power)


def level(x, target_db=-20.0):
    rms = np.sqrt(np.mean(x ** 2)) + 1e-9
    peak = np.max(np.abs(x)) + 1e-9
    g = min(10 ** (target_db / 20) / rms, 0.89 / peak)
    return x * g, 20 * np.log10(g)


def feats(ym, sr):
    hop = 512
    c = librosa.feature.chroma_cqt(y=ym, sr=sr, hop_length=hop)
    m = librosa.feature.mfcc(y=ym, sr=sr, n_mfcc=13, hop_length=hop)
    r = librosa.feature.rms(y=ym, hop_length=hop)
    f = np.vstack([c, (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-6) * 0.5, r / (r.max() + 1e-9) * 3])
    return f, hop


def win(f, hop, sr, t0, t1):
    a, b = int(t0 * sr / hop), int(t1 * sr / hop)
    return f[:, max(0, a):max(a + 1, b)].mean(1)


def cos(u, v):
    return float(np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9))


def rms_db(r, t0, t1):
    a, b = int(t0 * 22050 / 512), int(t1 * 22050 / 512)
    return 20 * np.log10(r[max(0, a):max(a + 1, b)].mean() + 1e-9)


def find_loop(y, a0, b0):
    """Return (a, b) in samples: a loop of whole bars whose seam matches before and after."""
    ym = librosa.to_mono(y)
    ya = librosa.resample(ym, orig_sr=SR, target_sr=22050)
    dur = len(ym) / SR
    _, beats = librosa.beat.beat_track(y=ya, sr=22050, units='time')
    beats = np.asarray(beats)
    if len(beats) < 16:
        return int(max(XF + 0.05, a0) * SR), int(min(dur - 0.3, b0) * SR)
    spb = float(np.median(np.diff(beats)))
    f, hop = feats(ya, 22050)
    ra = librosa.feature.rms(y=ya, hop_length=512)[0]
    a0 = a0 if a0 is not None else 3.0
    b0 = b0 if b0 is not None else dur - 6
    best = None
    starts = [i for i, t in enumerate(beats) if a0 - 2 <= t <= a0 + 14 and t > XF + 0.05]
    ends = [j for j, t in enumerate(beats) if b0 - 12 <= t <= min(b0 + 3, dur - 2 * spb)]
    for i in starts:
        for j in ends:
            n = j - i
            if n < 16 or n % 4:
                continue
            ta, tb = beats[i], beats[j]
            s = cos(win(f, hop, 22050, ta, ta + 2 * spb), win(f, hop, 22050, tb, tb + 2 * spb))
            s += cos(win(f, hop, 22050, ta - 2 * spb, ta), win(f, hop, 22050, tb - 2 * spb, tb))
            s += 0.002 * (tb - ta)  # prefer the longer loop when the seams are equally good
            # the loudness just before the end must match the loudness just after the start
            e1 = rms_db(ra, ta, ta + 4 * spb)
            e2 = rms_db(ra, tb - 4 * spb, tb)
            s -= 0.12 * abs(e1 - e2)
            if best is None or s > best[0]:
                best = (s, ta, tb)
    if best is None:
        return int(max(XF + 0.05, a0) * SR), int(min(dur - 0.3, b0) * SR)
    _, ta, tb = best
    a, b = int(ta * SR), int(tb * SR)
    # sample-level alignment: slide the end so its waveform lines up with the start
    N, R = int(0.03 * SR), int(0.012 * SR)
    ref = ym[a:a + N]
    bestd, bestc = 0, -1e9
    for d in range(-R, R + 1, 4):
        seg = ym[b + d:b + d + N]
        if len(seg) < N:
            continue
        c = float(np.dot(seg, ref))
        if c > bestc:
            bestc, bestd = c, d
    return a, b + bestd


def bake_loop(y, a, b):
    out = y[:, a:b].copy()
    X = int(XF * SR)
    t = np.linspace(0, np.pi / 2, X)
    fo, fi = np.cos(t), np.sin(t)
    out[:, -X:] = out[:, -X:] * fo + y[:, a - X:a] * fi
    return out


def one_shot(y):
    out = y.copy()
    # trim leading silence, give the end a gentle 1.5 s tail
    m = np.abs(librosa.to_mono(out))
    nz = np.where(m > 0.002)[0]
    if len(nz):
        out = out[:, max(0, nz[0] - 400):nz[-1] + 400]
    X = min(int(1.5 * SR), out.shape[1] // 4)
    out[:, -X:] *= np.linspace(1, 0, X) ** 1.5
    return out


def main(src):
    picks = json.load(open(os.path.join(HERE, 'picks.json')))
    os.makedirs(OUT, exist_ok=True)
    manifest = {}
    report = []
    for tid, (clip, a0, b0) in sorted(picks.items()):
        path = os.path.join(src, tid + '.mp3')
        if not os.path.exists(path):
            report.append((tid, 'missing'))
            continue
        y, _ = librosa.load(path, sr=SR, mono=False)
        if y.ndim == 1:
            y = np.vstack([y, y])
        once = tid in ONCE
        if once:
            out = one_shot(y)
        else:
            a, b = find_loop(y, a0, b0)
            out = bake_loop(y, a, b)
        out, gdb = level(out, -20.0 if not once else -19.0)
        wav = os.path.join('/tmp', tid + '.wav')
        sf.write(wav, out.T, SR)
        ogg = os.path.join(OUT, tid + '.ogg')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libopus', '-b:a', '96k', ogg], check=True)
        length = out.shape[1] / SR
        e = {'f': tid + '.ogg', 'len': round(length, 4), 'id': clip}
        if once:
            e['once'] = True
        manifest[MOOD[tid]] = e
        report.append((tid, ('one-shot %.1fs' % length) if once else ('loop %.1f-%.1fs (%.1fs)' % (a / SR, b / SR, length)), '%+.1f dB' % gdb))
    with open(os.path.join(OUT, 'score.js'), 'w') as fh:
        fh.write('/* The recorded score: Suno tracks made for Tāne\'s Ascent (see docs/SOUNDTRACK.md). Generated by music/src/process.py. */\n')
        fh.write('window.SCORE_MANIFEST = ' + json.dumps(manifest, indent=1, ensure_ascii=False) + ';\n')
    for r in report:
        print(*r)


if __name__ == '__main__':
    main(sys.argv[1])
