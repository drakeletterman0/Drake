import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 49.0; N = int(SR * DUR)
music = np.zeros(N)
def pad(m, d):
    n = int(d * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for det in (-0.06, 0, 0.07):
        f = mtof(m + det); x += 2 * ((tt * f) % 1) - 1
    return lp(x / 3, 900) * env(n, d * 0.35, d * 0.4)
chords = [[38, 45, 50, 53, 57], [34, 46, 50, 53, 58], [41, 48, 53, 57, 60], [36, 43, 48, 52, 55]]  # Dm Bb F C, slow
seg = 6.0; c = 0; at = 0.0
while at < DUR:
    for m in chords[c % 4]: put(music, pad(m, seg + 2.5), at, 0.055)
    at += seg; c += 1
# glassy bells (ice) sparse
rng = np.random.default_rng(4); scale = [74, 77, 79, 81, 84, 86, 89]
for k in range(34):
    tt = k * 1.4 + rng.uniform(0, 0.4); m = scale[rng.integers(len(scale))]
    b = tone(mtof(m), mtof(m), 1.6) + 0.3 * tone(mtof(m) * 2.76, mtof(m) * 2.76, 1.6)
    put(music, b * np.exp(-np.arange(len(b)) / SR * 3), tt, 0.022)
sfx = np.zeros(N)
transitions(sfx, [(2.98, 'zoom'), (4.63, 'zoom'), (6.85, 'zoomout'), (9.49, 'zoom'), (15.83, 'whip'), (17.35, 'zoom'), (22.5, 'zoom'), (25.7, 'zoomout'), (30.14, 'zoom'), (36.91, 'zoom'), (38.67, 'zoomout'), (42.64, 'zoom'), (45.2, 'zoom')])
w = bp(noise(DUR), 250, 1800); w *= (0.6 + 0.4 * np.sin(np.arange(N) / SR * 0.9) * np.sin(np.arange(N) / SR * 0.37))
we = np.full(N, 0.35); we[int(12.9 * SR):int(20.0 * SR)] = 1.6; we[int(20.0 * SR):] = 0.3; we[int(22.5 * SR):int(30.1 * SR)] = 0.12
put(sfx, w * lp(we, 1.5), 0, 0.11)                                                  # wind bed, swells with katabatic
put(sfx, lp(tone(60, 45, 2.2, 'saw'), 300) * env(int(2.2 * SR), 0.05, 1.5), 0.2, 0.1)  # plane drone leaving
put(sfx, lp(tone(120, 90, 2.5, 'saw'), 600) * env(int(2.5 * SR), 0.3, 1.8), 3.0, 0.06)
for k in range(5): put(sfx, lp(noise(0.18), 1400) * np.exp(-np.arange(int(0.18 * SR)) / SR * 18), 3.4 + k * 0.42, 0.14)  # snow crunch steps
put(sfx, hp(noise(0.5), 3500) * env(int(0.5 * SR), 0.01, 0.4), 5.4, 0.1)            # sting
for k in range(9): put(sfx, click(0.03, 3500), 9.7 + k * 0.24, 0.2)                    # thermometer ticks down
put(sfx, tone(500, 140, 1.4) * env(int(1.4 * SR), 0.01, 1.0), 11.6, 0.05)
roar = lp(noise(7), 700) * np.linspace(0, 1, int(7 * SR)) ** 1.5; put(sfx, roar * env(len(roar), 0.2, 1.2), 12.9, 0.35)  # the roar
put(sfx, boom(1.6, 45), 15.83, 0.5)
for k in range(10): put(sfx, lp(noise(0.25), 1100) * np.exp(-np.arange(int(0.25 * SR)) / SR * 14), 20.2 + k * 0.23, 0.18)  # digging
put(sfx, lp(tone(48, 38, 3.0, 'saw'), 200) * env(int(3.0 * SR), 0.4, 1.5), 22.6, 0.22)  # deep ice groan
for k in range(3): put(sfx, lp(noise(0.5), 500) * np.exp(-np.arange(int(0.5 * SR)) / SR * 6), 23.0 + k * 0.8, 0.15)  # creaks
put(sfx, whoosh(2.2, False), 26.0, 0.3)                                              # pull back to space
for k in range(4): put(sfx, tone(1800, 700, 0.12) * np.exp(-np.arange(int(0.12 * SR)) / SR * 30), 30.6 + k * 0.7, 0.08)  # drips
put(sfx, tone(300, 180, 0.5) * env(int(0.5 * SR), 0.01, 0.4), 33.4, 0.05)            # 'can't drink' sad blip
put(sfx, keys(mtof(62), 1.5) * env(int(1.5 * SR), 0.02, 1.0), 37.6, 0.04)
put(sfx, tone(1200, 1500, 2.5) * env(int(2.5 * SR), 0.8, 1.2), 40.0, 0.025)          # sun shimmer
for k in range(4): put(sfx, lp(noise(0.1), 900) * np.exp(-np.arange(int(0.1 * SR)) / SR * 30), 43.2 + k * 0.32, 0.18)  # waddle steps
for k, tt in enumerate((44.5, 46.0, 48.0)):                                          # penguin squawks
    n = int(0.28 * SR); f = 700 + 300 * np.sin(np.linspace(0, np.pi, n)); ph = 2 * np.pi * np.cumsum(f) / SR
    sq = (np.sign(np.sin(ph)) * 0.5 + np.sin(ph * 2)) * env(n, 0.01, 0.12); put(sfx, bp(sq, 500, 3500), tt, 0.08)
endc = np.zeros(int(4 * SR))
for m in (62, 65, 69, 74): endc += keys(mtof(m), 4.0)
put(music, endc * env(len(endc), 0.01, 1.8), 45.3, 0.12)
menv = np.ones(N); menv[int(12.9 * SR):int(17.3 * SR)] = 0.55; music *= lp(menv, 2) * env(N, 1.0, 1.0)
save('antarctica', music, sfx); print('ok')
