import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 48.1; N = int(SR * DUR); t_all = np.arange(N) / SR
BPM = 128; beat = 60 / BPM
music = np.zeros(N)
def saw(f, d): n = int(d * SR); tt = np.arange(n) / SR; return 2 * ((tt * f) % 1) - 1
prog = [45, 41, 48, 43]   # Am F C G (bass roots)
def kick(at, g=0.5):
    n = int(0.3 * SR); tt = np.arange(n) / SR; put(music, np.sin(2 * np.pi * (45 + 90 * np.exp(-tt * 35)) * tt) * np.exp(-tt * 10), at, g)
i = 0
while i * beat < DUR:
    at = i * beat; bar = i // 4; root = prog[bar % 4]
    calm = at < 13.5 or 41.3 <= at < 43.2           # intro / brake: half energy
    build = 13.5 <= at < 20.2                          # launch build: kick only, rising
    if not build or at > 18.0:
        if at < 18.0 or at >= 20.2: kick(at, 0.3 if calm else 0.55)
    if not calm and not build:
        n = int(0.06 * SR); put(music, hp(rs.standard_normal(n), 8000) * np.exp(-np.arange(n) / SR * 70), at + beat / 2, 0.07)   # offbeat hat
        if i % 2 == 1: n = int(0.15 * SR); put(music, bp(rs.standard_normal(n), 1200, 5000) * np.exp(-np.arange(n) / SR * 30), at, 0.16)  # clap
        for s in (0, 0.5):   # pumping saw bass
            b = lp(saw(mtof(root), beat / 2 * 0.9), 700) * env(int(beat / 2 * 0.9 * SR), 0.005, 0.05); put(music, b, at + s * beat, 0.09)
    if i % 4 == 0 and not build:
        ch = np.zeros(int(4 * beat * SR))
        for m in (root + 24, root + 27 if root in (45, 40) else root + 28, root + 31): ch += lp(saw(mtof(m), 4 * beat) + saw(mtof(m) * 1.004, 4 * beat), 1800) * 0.5
        put(music, ch * env(len(ch), 0.02, 0.4), at, 0.035 if calm else 0.05)
    # arp lead after launch
    if at >= 20.2 and at < 41.3:
        for k in range(2):
            m = [root + 36, root + 43, root + 39 + (root in (41, 48)), root + 43][(i * 2 + k) % 4]
            pl = tone(mtof(m), mtof(m), 0.2) + 0.4 * tone(2 * mtof(m), 2 * mtof(m), 0.2); put(music, pl * np.exp(-np.arange(len(pl)) / SR * 14), at + k * beat / 2, 0.05)
    i += 1
# riser into the launch
r = 18.08; d = 20.2 - r; put(music, bp(noise(d), 800, 6000) * np.linspace(0, 1, int(d * SR)) ** 2, r, 0.12)
put(music, tone(200, 1200, d, 'saw') * np.linspace(0, 1, int(d * SR)) ** 2 if True else 0, r, 0.03)
sfx = np.zeros(N)
transitions(sfx, [(4.76, 'zoom'), (6.45, 'zoom'), (8.51, 'whip'), (13.48, 'whip'), (14.72, 'zoom'), (18.08, 'zoom'), (22.8, 'zoom'), (24.04, 'whip'), (25.8, 'whip'), (29.52, 'sweep'), (32.64, 'zoomout'), (35.84, 'whip'), (38.84, 'zoom'), (43.25, 'zoomout')])
crowd = bp(noise(4.8), 300, 2500) * (0.7 + 0.3 * np.sin(np.arange(int(4.8 * SR)) / SR * 2.1)); put(sfx, crowd * env(len(crowd), 0.4, 0.8), 0, 0.07)   # park crowd
for k in range(3): put(sfx, tone(900, 2200, 0.25) * env(int(0.25 * SR), 0.01, 0.15), 1.3 + k * 1.1, 0.03)                       # distant screams
put(sfx, click(0.05, 3000), 7.15, 0.5); put(sfx, click(0.04, 2000), 7.5, 0.4)          # goggles snap
put(sfx, tone(2400, 2600, 0.4) * env(int(0.4 * SR), 0.01, 0.3), 12.5, 0.05)          # 'bullet' ping
put(sfx, boom(0.4, 110), 13.9, 0.4); put(sfx, click(0.08, 1200), 13.92, 0.5)           # lap bar clunk
hiss = hp(noise(2.6), 3000) * env(int(2.6 * SR), 0.05, 0.9); put(sfx, hiss, 15.4, 0.12)  # hydraulic hiss
put(sfx, boom(0.6, 60), 16.5, 0.45); put(sfx, click(0.1, 900), 16.5, 0.5)             # launcher locks
for k, tt in enumerate((18.08, 18.84, 19.52)): put(sfx, tone(880 if k < 2 else 1320, 880 if k < 2 else 1320, 0.22) * env(int(0.22 * SR), 0.005, 0.1), tt, 0.14)  # countdown beeps
put(sfx, boom(2.2, 40), 20.2, 0.9); put(sfx, whoosh(1.2, True), 20.0, 0.6)             # LAUNCH
eng = tone(70, 420, 8.4, 'saw') * env(int(8.4 * SR), 0.05, 1.5); put(sfx, lp(eng, 1500), 20.2, 0.08)  # rising rush
wind = bp(noise(21), 200, 3000) * (0.8 + 0.2 * np.sin(np.arange(int(21 * SR)) / SR * 7)); put(sfx, wind * env(len(wind), 0.3, 1.2), 20.2, 0.16)  # wind roar
rat = np.zeros(int(21 * SR))
for k in range(0, 260): at = k * 0.08; n = int(0.03 * SR); s = int(at * SR); rat[s:s + n] += lp(rs.standard_normal(n), 500) * np.exp(-np.arange(n) / SR * 120) if s + n <= len(rat) else 0
put(sfx, rat, 20.2, 0.12)                                                           # track rattle
for k in range(5): put(sfx, lp(noise(0.12), 600) * np.exp(-np.arange(int(0.12 * SR)) / SR * 30) * np.sin(np.arange(int(0.12 * SR)) / SR * 2 * np.pi * 30), 22.9 + k * 0.16, 0.25)  # cheek flaps
put(sfx, tone(300, 80, 1.0) * env(int(1.0 * SR), 0.02, 0.6), 24.2, 0.12)             # stomach drop slide-whistle
put(sfx, boom(1.0, 90), 30.5, 0.2); put(sfx, tone(180, 620, 1.6, 'saw') * env(int(1.6 * SR), 0.05, 0.6), 29.6, 0.04)   # F1 fly-by
put(sfx, whoosh(1.6, True), 32.8, 0.4)                                               # up the hill
put(sfx, boom(2.6, 34) * 0.8, 36.5, 0.5)                                             # G-force rumble
for k in range(4): put(sfx, whoosh(0.4, k % 2 == 0), 36.6 + k * 0.6, 0.18)
put(sfx, hp(noise(1.6), 2500) * env(int(1.6 * SR), 0.02, 1.2), 41.4, 0.16)          # brakes hiss
put(sfx, boom(0.5, 70), 41.6, 0.3)
for k in range(4): put(sfx, lp(noise(0.12), 900) * np.exp(-np.arange(int(0.12 * SR)) / SR * 25), 43.5 + k * 0.33 + (k % 2) * 0.08, 0.14)  # stumbling steps
put(sfx, tone(220, 660, 0.6) * env(int(0.6 * SR), 0.01, 0.4), 45.0, 0.07)            # boing (hair)
endc = np.zeros(int(4 * SR))
for m in (57, 64, 69, 72): endc += keys(mtof(m), 4.0)
put(music, endc * env(len(endc), 0.01, 1.8), 46.7, 0.14)
menv = np.ones(N); menv[int(41.3 * SR):int(43.25 * SR)] = 0.45; music *= lp(menv, 3) * env(N, 0.3, 0.8)
save('coaster', music, sfx); print('ok')
