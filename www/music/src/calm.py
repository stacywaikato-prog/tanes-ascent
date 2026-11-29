"""Make the calm 'explore' layer for each heaven loop.

The full Suno mix stays as the 'action' layer. The calm layer is the same loop, sample for sample, with the
percussion pulled back (harmonic/percussive separation), the top end softened and the level lowered. The game
plays the calm layer while Tāne explores and fades the full mix in when enemies are close.

usage: python3 calm.py <folder with the levelled loop WAVs (ID.wav) that process.py writes>
"""
import os, sys, json, re, subprocess
import numpy as np, librosa, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'score')
# how far to pull the percussion back, and the treble cut, per heaven: the busier the loop, the stronger
# per-heaven level, matched in the game's mix to the synth theme it replaced (see docs/SOUNDTRACK.md)
GAIN = {"H1": 0.91, "H2": 0.821, "H3": 0.84, "H4": 0.86, "H5": 0.83, "H6": 0.766, "H7": 0.784, "H8": 0.757, "H9": 0.623, "H10": 0.66, "H11": 0.715, "H12": 0.85, "H13": 0.775}
STRONG = {'H4', 'H10', 'H11'}
MILD = {'H2', 'H7', 'H12'}


def calm(y, perc_keep, strong=False):
    out = []
    for ch in y:
        S = librosa.stft(ch, n_fft=4096, hop_length=1024)
        H, P = librosa.decompose.hpss(S, margin=(1.0, 1.0) if strong else (1.0, 2.0))
        R = S - H - P  # the residual between the two masks stays as it is
        out.append(librosa.istft(H + R + perc_keep * P, hop_length=1024, length=len(ch)))
    return np.vstack(out)


def main(src):
    for i in range(1, 14):
        tid = 'H%d' % i
        y, sr = sf.read(os.path.join(src, tid + '.wav'), always_2d=True)
        y = y.T
        keep, treble, target = (0.1, -6, -23.5) if tid in STRONG else (0.4, -3, -22.5) if tid in MILD else (0.55, -1.5, -22.0)
        c = calm(y, keep, tid in STRONG)
        rms = np.sqrt(np.mean(c ** 2)) + 1e-9
        c = c * min(10 ** (target / 20) / rms, 0.89 / (np.abs(c).max() + 1e-9))
        wav = '/tmp/%s_calm.wav' % tid
        sf.write(wav, c.T, sr)
        ogg = os.path.join(OUT, tid + 'c.ogg')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', ('treble=g=%g:f=3500:t=s:w=0.7' % treble) + (',lowpass=f=7000' if tid in STRONG else ''),
                        '-c:a', 'libopus', '-b:a', '96k', ogg], check=True)
        print(tid, 'calm layer: percussion x%.2f, treble %+d dB, %.1f dBFS' % (keep, treble, target))
    # point the manifest's heaven entries at their calm layers
    p = os.path.join(OUT, 'score.js')
    s = open(p).read()
    m = json.loads(re.search(r'= (\{.*\});', s, re.S).group(1))
    for i in range(1, 14):
        m['h%d' % i]['calm'] = 'H%dc.ogg' % i
        m['h%d' % i]['g'] = GAIN['H%d' % i]
    head = s[:s.index('window.SCORE_MANIFEST')]
    open(p, 'w').write(head + 'window.SCORE_MANIFEST = ' + json.dumps(m, indent=1, ensure_ascii=False) + ';\n')


if __name__ == '__main__':
    main(sys.argv[1])
