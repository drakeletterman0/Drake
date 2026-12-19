import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 46.9; N = int(SR * DUR)
music = bed(DUR, [[50, 53, 57, 62], [46, 50, 53, 58], [48, 51, 55, 60], [45, 49, 52, 57]], 92)
sfx = np.zeros(N)
transitions(sfx, [(3.02, 'zoom'), (4.74, 'whip'), (8.1, 'zoom'), (9.46, 'zoomout'), (12.86, 'zoom'), (14.98, 'whip'), (18.91, 'zoom'), (21.39, 'sweep'), (24.16, 'zoom'), (28.29, 'whip'), (31.61, 'zoom'), (33.91, 'zoomout'), (34.99, 'zoomout'), (37.72, 'zoom'), (41.52, 'zoom')])
put(sfx, bp(noise(3.0), 200, 1500) * env(int(3.0 * SR), 0.5, 0.8), 0, 0.12)                # desert wind
tor = lp(noise(DUR), 1200) * (0.7 + 0.3 * np.sin(np.arange(N) / SR * 11)); te = np.zeros(N); te[int(3.0 * SR):int(31.6 * SR)] = 1; te[int(33.9 * SR):int(35.0 * SR)] = 1; te[int(41.5 * SR):] = 1; put(sfx, tor * lp(te, 3), 0, 0.03)  # torch crackle
for k in range(6): put(sfx, lp(noise(0.15), 700) * np.exp(-np.arange(int(0.15 * SR)) / SR * 20), 3.2 + k * 0.28, 0.12)  # crawling scuffs
put(sfx, lp(noise(0.6), 1500) * np.linspace(0, 1, int(0.6 * SR)), 5.8, 0.1)                # grinding block
put(sfx, boom(1.6, 40), 6.42, 0.8); put(sfx, lp(noise(1.5), 800) * env(int(1.5 * SR), 0.01, 1.2), 6.45, 0.3)  # SLAM + dust
put(sfx, tone(70, 70, 1.4) * env(int(1.4 * SR), 0.3, 0.6), 8.1, 0.12)                      # dread
put(sfx, bp(noise(3.4), 300, 2000) * env(int(3.4 * SR), 0.6, 1.0), 9.5, 0.12)              # big fly-by
put(sfx, boom(0.5, 70), 13.3, 0.3)                                                          # block thud
for k in range(7): put(sfx, lp(noise(0.12), 900) * np.exp(-np.arange(int(0.12 * SR)) / SR * 25), 15.2 + k * 0.5, 0.1)  # footsteps echo
put(sfx, keys(mtof(62), 2.0) * env(int(2.0 * SR), 0.3, 1.2), 19.2, 0.06)                   # reveal shimmer
for k in range(20): put(sfx, tone(3000 + k * 60, 3000, 0.3) * np.exp(-np.arange(int(0.3 * SR)) / SR * 12), 24.6 + k * 0.15, 0.012)  # dust motes
put(sfx, bp(noise(2.4), 600, 4000) * np.linspace(0.2, 1, int(2.4 * SR)), 31.6, 0.2)        # rush up the shaft
put(sfx, bp(noise(1.0), 300, 1200) * env(int(1.0 * SR), 0.1, 0.8), 33.9, 0.2)              # fresh breeze
for k in range(8): put(sfx, tone(1500, 1500, 0.08) * np.hanning(int(0.08 * SR)), 35.3 + k * 0.28, 0.05)  # scanner beeps
put(sfx, tone(110, 112, 3.6) * env(int(3.6 * SR), 1.0, 1.0) + 0.5 * tone(165, 166, 3.6) * env(int(3.6 * SR), 1.0, 1.0), 37.8, 0.08)  # mysterious hum
endc = np.zeros(int(5.0 * SR))
for m in (50, 57, 62, 65): endc += keys(mtof(m), 5.0)
put(music, endc * env(len(endc), 0.01, 1.8), 41.7, 0.16)
menv = np.ones(N); menv[int(6.3 * SR):int(9.5 * SR)] = 0.4; music *= lp(menv, 3) * env(N, 0.5, 0.5); save('pyramid', music, sfx); print('ok')
