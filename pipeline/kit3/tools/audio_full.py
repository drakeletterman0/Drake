import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000; DUR = 53.9; N = int(SR * DUR)
rs = np.random.default_rng(3)
t = np.arange(N) / SR

def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = int(r * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e
def put(buf, sig, at, gain=1.0):
    i = int(at * SR); j = min(len(buf), i + len(sig)); buf[i:j] += sig[:j - i] * gain
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)

# ---------------- music: lo-fi bed, 80 BPM, Fmaj7 - Em7 - Dm9 - Cmaj7
music = np.zeros(N)
bpm = 80; beat = 60 / bpm; bar = beat * 4
chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 64], [48, 52, 55, 59]]
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def keys(freq, dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(2 * np.pi * freq * 2 * tt) * np.exp(-tt * 3)
    s *= np.exp(-tt * 0.9) * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * tt))
    return s * env(n, 0.02, 0.3)
b = 0
while b * bar < DUR:
    ch = chords[b % 4]
    for k, m in enumerate(ch): put(music, keys(mtof(m), bar + 0.4), b * bar + k * 0.012, 0.09)
    put(music, keys(mtof(ch[0] - 12), bar), b * bar, 0.16)
    b += 1
for i in range(int(DUR / beat) + 1):  # soft kick on 1 & 3, rim on 2 & 4, hats on 8ths
    at = i * beat
    if i % 2 == 0:
        n = int(0.35 * SR); tt = np.arange(n) / SR; put(music, np.sin(2 * np.pi * (50 + 60 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9), at, 0.45)
    else:
        n = int(0.12 * SR); put(music, bp(rs.standard_normal(n), 1500, 4000) * np.exp(-np.arange(n) / SR * 40), at, 0.12)
    for h in (0, 0.5):
        n = int(0.05 * SR); put(music, hp(rs.standard_normal(n), 7000) * np.exp(-np.arange(n) / SR * 90), at + h * beat + 0.012 * (h > 0), 0.05)
music += lp(rs.standard_normal(N), 3000) * 0.006  # vinyl hiss
music = lp(music, 4500)
music *= env(N, 0.8, 0.6)

# ---------------- sfx
sfx = np.zeros(N)
def whoosh(dur=0.45, rise=True):
    n = int(dur * SR); x = rs.standard_normal(n); tt = np.linspace(0, 1, n)
    # time-varying lowpass via crossfading bands
    lo = lp(x, 600); mid = bp(x, 800, 3000); hi = bp(x, 3000, 8000)
    c = tt if rise else 1 - tt
    y = lo * (1 - c) + mid * np.sin(np.pi * c) + hi * c * 0.6
    return y * np.sin(np.pi * tt) ** 1.5
def beep(f, dur=0.08, g=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * f * tt) * env(n, 0.003, min(0.03, dur * 0.5)) * g
def boom(dur=1.2, f0=70):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f0 * 0.6 + f0 * np.exp(-tt * 6)) * tt) * np.exp(-tt * 3.5) + lp(rs.standard_normal(n), 300) * np.exp(-tt * 5) * 0.5)

# space ambience swell + ship thruster hiss (shot 1)
amb = lp(rs.standard_normal(int(1.9 * SR)), 400) * env(int(1.9 * SR), 0.6, 0.6); put(sfx, amb, 0, 0.35)
hiss = bp(rs.standard_normal(int(1.6 * SR)), 2000, 6000) * env(int(1.6 * SR), 0.2, 0.4) * (0.7 + 0.3 * np.sin(np.arange(int(1.6 * SR)) / SR * 2 * np.pi * 7)); put(sfx, hiss, 0.1, 0.05)
# whooshes on each cut
for c in (1.64, 8.2):
    put(sfx, whoosh(0.5, True), c - 0.38, 0.42); put(sfx, boom(0.5, 120), c, 0.18)
put(sfx, whoosh(0.45, False)[::-1] * 0 + whoosh(0.45, False), 4.55 - 0.25, 0.4)
put(sfx, boom(0.4, 55), 4.56, 0.15)
# zero-g swishes for floating gear
for at in (2.0, 2.7, 3.3): put(sfx, whoosh(0.35, True), at, 0.06)
# applause + cheer when DRESS REHEARSAL stamps
ap_n = int(1.5 * SR); ap = np.zeros(ap_n)
for k in range(260):
    i = int(rs.random() * (ap_n - 2000)); n = 600; ap[i:i+n] += bp(rs.standard_normal(n), 900, 5000) * np.exp(-np.arange(n) / SR * 300) * (0.5 + rs.random())
cheer = bp(rs.standard_normal(ap_n), 400, 1800) * (0.6 + 0.4 * np.sin(np.arange(ap_n) / SR * 2 * np.pi * 5))
put(sfx, (ap * 0.6 + cheer * 0.25) * env(ap_n, 0.1, 0.5), 6.28, 0.5)
# footsteps of the walking controller
at = 4.7
while at < 8.15: put(sfx, lp(rs.standard_normal(1500), 400) * np.exp(-np.arange(1500) / SR * 60), at, 0.25); at += 0.39
# capsule: monitor blips, little float "bloop"
for i, f in enumerate((1320, 1760)): put(sfx, beep(f, 0.06), 1.85 + i * 0.09, 0.12)
put(sfx, beep(1980, 0.05), 4.0, 0.08)
# mission control: room tone, question boop on "job?", stamp on DRESS REHEARSAL
room = lp(rs.standard_normal(int(3.7 * SR)), 900) * env(int(3.7 * SR), 0.1, 0.1); put(sfx, room, 4.55, 0.05)
n = int(0.22 * SR); tt = np.arange(n) / SR; put(sfx, np.sin(2 * np.pi * (500 * tt + 900 * tt * tt / 0.44)) * env(n, 0.01, 0.08), 5.08, 0.12)
put(sfx, boom(0.6, 90), 6.2, 0.55)
for i in range(3): put(sfx, beep(880, 0.12) + beep(1320, 0.12, 0.5), 6.25 + i * 0.22, 0.09)
# LM descent: engine rumble, altitude ticker, arrival hit at 9 MI
rum_n = int(3.5 * SR); rum = lp(rs.standard_normal(rum_n), 180, 4) * (0.8 + 0.2 * np.sin(np.arange(rum_n) / SR * 2 * np.pi * 11)) * env(rum_n, 0.3, 0.5); put(sfx, rum, 8.2, 1.4)
put(sfx, bp(rs.standard_normal(rum_n), 900, 2500) * env(rum_n, 0.3, 0.5), 8.2, 0.03)
tk = 8.3
while tk < 9.62: put(sfx, beep(2200, 0.04), tk, 0.07); tk += 0.1
put(sfx, boom(1.4, 60), 9.65, 0.6)
for i in range(3): put(sfx, beep(1046, 0.1), 9.68 + i * 0.4, 0.08)


# ================= rest of the film
for c in (11.7, 17.15, 24.45, 33.65, 40.2, 46.55):
    put(sfx, whoosh(0.5, True), c - 0.38, 0.4); put(sfx, boom(0.45, 120), c, 0.15)
for c in (14.0, 20.45, 30.0, 43.45): put(sfx, whoosh(0.32, True), c - 0.2, 0.36)
for c in (26.8, 37.7): put(sfx, whoosh(0.45, False), c - 0.25, 0.38)
put(sfx, whoosh(0.6, False), 50.3, 0.4)
def tone(f0, f1, dur, wave='sine', g=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) if wave == 'sine' else (2 * (ph / (2 * np.pi) % 1) - 1)
    return x * env(n, 0.01, min(0.1, dur / 3)) * g
# A: content little chime
for i, f in enumerate((784, 988, 1175)): put(sfx, beep(f, 0.18), 12.0 + i * 0.1, 0.07)
put(sfx, tone(500, 900, 0.25), 12.4, 0.04)  # pouch slurp-ish
# B: looking up "hm?" boing, freeze record scratch
put(sfx, tone(300, 600, 0.18) * 0.8, 14.9, 0.1)
sc = bp(rs.standard_normal(int(0.35 * SR)), 600, 4000) * np.abs(np.sin(np.linspace(0, 9 * np.pi, int(0.35 * SR)))) ; put(sfx, sc * env(len(sc), 0.005, 0.1), 15.85, 0.5)
put(sfx, tone(900, 120, 0.35, 'saw') * 0.4, 15.86, 0.25)
# C: reveal sting (low brass chord) + plop
for f in (55, 82.4, 110, 130.8): put(sfx, lp(tone(f, f * 0.97, 1.4, 'saw'), 900) * np.exp(-np.arange(int(1.4 * SR)) / SR * 1.5), 19.38, 0.12)
put(sfx, tone(400, 140, 0.12), 19.8, 0.3)
put(sfx, boom(0.8, 50), 19.38, 0.4)
# D: bag rustle, sign bonk, airy drift
put(sfx, bp(rs.standard_normal(int(0.4 * SR)), 2000, 8000) * env(int(0.4 * SR), 0.05, 0.2), 20.75, 0.12)
put(sfx, tone(220, 180, 0.25) + tone(440, 360, 0.25, g=0.4), 21.75, 0.25)
put(sfx, whoosh(1.0, False), 23.4, 0.12)
# E: slide whistle panic + napkin swish
put(sfx, tone(500, 1600, 0.45), 24.47, 0.12); put(sfx, whoosh(0.3, True), 25.5, 0.15)
# F: light switch clunk + drone + "who did this" hit
put(sfx, lp(rs.standard_normal(2400), 1500) * np.exp(-np.arange(2400) / SR * 80), 26.85, 0.6)
dr_n = int(6.8 * SR); dtt = np.arange(dr_n) / SR; drone = (np.sin(2 * np.pi * 55 * dtt) + 0.5 * np.sin(2 * np.pi * 82.5 * dtt + np.sin(dtt * 1.3))) * env(dr_n, 0.4, 0.4); put(sfx, drone, 26.85, 0.12)
put(sfx, boom(1.2, 45), 28.74, 0.55); put(sfx, lp(tone(110, 104, 0.9, 'saw'), 700), 28.74, 0.18)
# G: crickets, pops
for k in range(12):
    at = 30.05 + k * 0.07 + (0.35 if k >= 6 else 0); n = int(0.045 * SR); tt = np.arange(n) / SR
    put(sfx, np.sin(2 * np.pi * 4600 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 60 * tt)) * env(n, 0.003, 0.01), at, 0.05)
put(sfx, tone(600, 900, 0.08), 31.15, 0.12); put(sfx, tone(500, 800, 0.08), 32.09, 0.12)
put(sfx, tone(1200, 1400, 0.06), 31.3, 0.05)  # halo ting
# H: riser into scream hit, fly-by
rn = int(0.95 * SR); put(sfx, bp(rs.standard_normal(rn), 300, 6000) * np.linspace(0, 1, rn) ** 2, 33.69, 0.25); put(sfx, tone(200, 800, 0.95, 'saw') * np.linspace(0, 1, rn), 33.69, 0.06)
put(sfx, boom(0.9, 60), 34.7, 0.5); put(sfx, tone(400, 140, 0.12), 35.3, 0.3)
put(sfx, whoosh(0.6, True), 36.6, 0.45)
# I: camera flashes (click + whine)
for f in (38.15, 38.83, 39.51): put(sfx, hp(rs.standard_normal(1200), 3000) * np.exp(-np.arange(1200) / SR * 120), f, 0.35); put(sfx, tone(3000, 5000, 0.25, g=0.3), f + 0.02, 0.05)
# J: tape machine clunk + whir + typewriter
put(sfx, lp(rs.standard_normal(3000), 800) * np.exp(-np.arange(3000) / SR * 40), 40.25, 0.4)
wn = int(3.1 * SR); wt = np.arange(wn) / SR; put(sfx, (bp(rs.standard_normal(wn), 1500, 5000) * 0.3 + np.sin(2 * np.pi * 180 * wt) * 0.2) * env(wn, 0.2, 0.3), 40.3, 0.12)
at = 40.45
while at < 43.3: put(sfx, hp(rs.standard_normal(500), 2000) * np.exp(-np.arange(500) / SR * 200), at, 0.12); at += 0.07 + 0.03 * rs.random()
# laughter-ish (bursts of filtered noise "ha")
for k in range(10):
    at = 41.0 + k * 0.22; n = int(0.15 * SR); put(sfx, bp(rs.standard_normal(n), 500, 1600) * np.sin(np.linspace(0, np.pi, n)), at, 0.12)
# K/L: confession card pop, photo pin pops, string zips, stamp thud
for at in (44.43, 46.59, 46.68, 46.77, 47.55): put(sfx, tone(900, 500, 0.06), at, 0.18); put(sfx, lp(rs.standard_normal(800), 3000) * np.exp(-np.arange(800) / SR * 150), at, 0.2)
for k in range(3): put(sfx, tone(300, 1200, 0.12, g=0.3), 48.0 + k * 0.12, 0.08)
put(sfx, boom(0.6, 80), 49.17, 0.6); put(sfx, lp(rs.standard_normal(4000), 600) * np.exp(-np.arange(4000) / SR * 25), 49.17, 0.4)
# M: final stamp
put(sfx, boom(1.2, 60), 52.84, 0.65); put(sfx, lp(rs.standard_normal(4000), 600) * np.exp(-np.arange(4000) / SR * 25), 52.84, 0.45)

# music shaping: freeze cut, interrogation muffle, end chord
menv = np.ones(N)
def seg(a, b, v, fade=0.06):
    i, j, f = int(a * SR), int(b * SR), int(fade * SR); menv[i:j] = v
    menv[max(0, i - f):i] = np.linspace(1, v, min(f, i)); menv[j:j + f] = np.linspace(v, 1, len(menv[j:j + f]))
seg(15.86, 17.1, 0.0, 0.04)
muff = lp(music, 400)
i0, i1 = int(26.8 * SR), int(33.7 * SR); music[i0:i1] = muff[i0:i1] * 0.8
seg(33.7, 34.65, 0.25, 0.1)
seg(52.84, 53.9, 0.0, 0.05)
music *= menv
endc = np.zeros(int(1.1 * SR))
for m in (48, 55, 60, 64, 67): endc += keys(mtof(m), 1.1)
put(music, endc * env(len(endc), 0.005, 0.5), 52.84, 0.2)
music *= env(N, 0.8, 0.4)
wavfile.write('/home/claude/music.wav', SR, (music / np.max(np.abs(music)) * 0.5).astype(np.float32))
wavfile.write('/home/claude/sfx.wav', SR, (sfx / np.max(np.abs(sfx)) * 0.7).astype(np.float32))
print('ok')
