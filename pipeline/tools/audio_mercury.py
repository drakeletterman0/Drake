import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 45.2; N = int(SR * DUR)
music = bed(DUR, [[48, 52, 55, 60], [45, 48, 52, 57], [41, 45, 48, 53], [43, 47, 50, 55]], 104)
sfx = np.zeros(N)
transitions(sfx, [(3.42, 'zoom'), (6.74, 'whip'), (10.39, 'zoom'), (13.64, 'zoom'), (16.68, 'sweep'), (20.98, 'zoomout'), (24.98, 'zoom'), (26.72, 'zoomout'), (30.56, 'zoom'), (32.92, 'whip'), (36.26, 'sweep'), (40.54, 'zoomout')])
# backyard birds
for k in range(9): f = 2800 + (k * 431) % 900; put(sfx, tone(f, f * 1.3, 0.12) * np.hanning(int(0.12 * SR)), 0.4 + k * 2.6, 0.03)
put(sfx, tone(300, 700, 0.5) * env(int(0.5 * SR), 0.05, 0.3), 3.6, 0.08)                     # jump
put(sfx, boom(0.5, 120), 4.5, 0.45); put(sfx, tone(220, 900, 0.5) * env(int(0.5 * SR), 0.01, 0.4), 4.55, 0.12)  # BOING off the metal
for k in range(10): put(sfx, tone(3500 + k * 200, 3000, 0.05) * np.hanning(int(0.05 * SR)), 4.6 + k * 0.05, 0.05)  # metal droplets
put(sfx, lp(tone(90, 70, 1.2), 300) * env(int(1.2 * SR), 0.1, 0.6), 7.7, 0.3)              # heavy bucket strain
for at in (10.6, 12.1, 14.6): put(sfx, lp(tone(500, 300, 0.25), 900) * np.hanning(int(0.25 * SR)), at, 0.08)   # gloopy sloshes
put(sfx, lp(tone(60, 45, 2.5, 'saw'), 200) * env(int(2.5 * SR), 0.4, 0.6), 17.5, 0.12)       # deep pressure
for i, at in enumerate((21.0, 21.3, 21.68, 22.0, 22.52, 22.8, 23.1)): put(sfx, tone(1000 + i * 120, 600, 0.18) * np.exp(-np.arange(int(0.18 * SR)) / SR * 14), at, 0.1)  # plinks as things float
put(sfx, tone(80, 80, 1.6) * env(int(1.6 * SR), 0.2, 0.6), 25.0, 0.12)                       # "catch" drone
put(sfx, bp(noise(6.0), 300, 1500) * env(int(6.0 * SR), 1.5, 1.5), 26.8, 0.08)              # eerie vapor hiss
put(sfx, tone(880, 880, 0.15) * np.hanning(int(0.15 * SR)), 30.7, 0.08); put(sfx, tone(880, 880, 0.15) * np.hanning(int(0.15 * SR)), 31.0, 0.08)  # alarm beeps
for k in range(8): put(sfx, lp(tone(400, 200, 0.2), 900) * np.hanning(int(0.2 * SR)), 33.0 + k * 0.2, 0.1)  # flailing slaps
for k in range(8): put(sfx, lp(tone(300, 220, 0.3), 700) * np.hanning(int(0.3 * SR)), 36.6 + k * 0.5, 0.08)  # paddling
for k in range(12): put(sfx, tone(2000, 2000, 0.06) * np.hanning(int(0.06 * SR)), 41.6 + k * 0.25, 0.05)   # car counter ticks
endc = np.zeros(int(3.6 * SR))
for m in (60, 64, 67, 72): endc += keys(mtof(m), 3.6)
put(music, endc * env(len(endc), 0.01, 1.3), 41.6, 0.16)
menv = np.ones(N); menv[int(25.0 * SR):int(32.9 * SR)] = 0.45; music *= lp(menv, 3) * env(N, 0.5, 0.5); save('mercury', music, sfx); print('ok')
