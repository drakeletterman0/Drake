import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
rs = np.random.default_rng(11)

def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = int(r * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e
def put(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i < 0: sig = sig[-i:]; i = 0
    if i >= len(buf): return
    j = min(len(buf), i + len(sig)); buf[i:j] += sig[:j - i] * gain
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def noise(d): return rs.standard_normal(int(d * SR))
def tone(f0, f1, dur, wave='sine', g=1.0):
    n = int(dur * SR); f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) if wave == 'sine' else (2 * (ph / (2 * np.pi) % 1) - 1)
    return x * env(n, 0.01, min(0.1, dur / 3)) * g
def whoosh(dur=0.45, rise=True):
    n = int(dur * SR); x = rs.standard_normal(n); tt = np.linspace(0, 1, n)
    lo = lp(x, 600); mid = bp(x, 800, 3000); hi = bp(x, 3000, 8000); c = tt if rise else 1 - tt
    return (lo * (1 - c) + mid * np.sin(np.pi * c) + hi * c * 0.6) * np.sin(np.pi * tt) ** 1.5
def boom(dur=1.2, f0=70):
    n = int(dur * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * (f0 * 0.6 + f0 * np.exp(-tt * 6)) * tt) * np.exp(-tt * 3.5) + lp(rs.standard_normal(n), 300) * np.exp(-tt * 5) * 0.5
def click(dur=0.05, f=2500): n = int(dur * SR); return bp(rs.standard_normal(n), f * 0.5, min(f * 2, 20000)) * np.exp(-np.arange(n) / SR * 120)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def keys(freq, dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(2 * np.pi * freq * 2 * tt) * np.exp(-tt * 3)
    return s * np.exp(-tt * 0.9) * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * tt)) * env(n, 0.02, 0.3)


def bed(DUR, chords, bpm=84, seed=0):
    N = int(SR * DUR); music = np.zeros(N); beat = 60 / bpm; bar = beat * 4; b = 0
    while b * bar < DUR:
        ch = chords[b % len(chords)]
        for k, m in enumerate(ch): put(music, keys(mtof(m), bar + 0.4), b * bar + k * 0.012, 0.085)
        put(music, keys(mtof(ch[0] - 12), bar), b * bar, 0.15); b += 1
    for i in range(int(DUR / beat) + 1):
        at = i * beat
        if i % 2 == 0:
            n = int(0.35 * SR); tt = np.arange(n) / SR; put(music, np.sin(2 * np.pi * (50 + 60 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9), at, 0.42)
        else:
            n = int(0.12 * SR); put(music, bp(rs.standard_normal(n), 1500, 4000) * np.exp(-np.arange(n) / SR * 40), at, 0.11)
        for h in (0, 0.5):
            n = int(0.05 * SR); put(music, hp(rs.standard_normal(n), 7000) * np.exp(-np.arange(n) / SR * 90), at + h * beat + 0.012 * (h > 0), 0.045)
    music += lp(rs.standard_normal(N), 3000) * 0.006
    return lp(music, 4500)
def transitions(sfx, trans):
    for c, ty in trans:
        if ty == 'zoom': put(sfx, whoosh(0.5, True), c - 0.38, 0.38); put(sfx, boom(0.45, 120), c, 0.12)
        elif ty == 'whip': put(sfx, whoosh(0.32, True), c - 0.2, 0.34)
        else: put(sfx, whoosh(0.5, False), c - 0.28, 0.34)
def save(name, music, sfx):
    wavfile.write(f'/home/claude/{name}_music.wav', SR, (music / np.max(np.abs(music)) * 0.5).astype(np.float32))
    wavfile.write(f'/home/claude/{name}_sfx.wav', SR, (sfx / np.max(np.abs(sfx)) * 0.7).astype(np.float32))
