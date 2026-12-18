import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 46.3; N = int(SR * DUR)
music = bed(DUR, [[40, 44, 47, 52], [38, 42, 45, 50], [43, 47, 50, 55], [45, 48, 52, 57]], 84)
sfx = np.zeros(N)
transitions(sfx, [(2.4,'zoom'),(6.16,'sweep'),(10.88,'zoom'),(15.12,'whip'),(17.12,'zoom'),(20.72,'zoomout'),(25.44,'zoom'),(28.88,'whip'),(31.2,'sweep'),(34.24,'zoomout'),(38.08,'zoomout'),(42.0,'zoom')])
# landing thud + low wind on Venus throughout
put(sfx, boom(1.2, 45), 2.5, 0.6)
w = lp(noise(DUR), 300, 2); wenv = np.zeros(N); wenv[int(2.4 * SR):int(42 * SR)] = 1; put(sfx, w * lp(wenv, 2), 0, 0.25)
# heat sizzle
put(sfx, hp(noise(4.0), 3000) * env(int(4.0 * SR), 0.6, 1.2), 10.9, 0.08)
# lead melting drips
for k in range(8): put(sfx, tone(900 - k * 40, 300, 0.12) * np.hanning(int(0.12 * SR)), 15.4 + k * 0.22, 0.08)
# pressure crush creaks
for k in range(10): put(sfx, lp(tone(60 + rs.random() * 30, 45, 0.5, 'saw'), 260) * env(int(0.5 * SR), 0.05, 0.3), 17.4 + k * 0.33, 0.16)
put(sfx, boom(1.5, 35), 17.3, 0.5)
# acid rain hiss
put(sfx, bp(noise(4.5), 2000, 6000) * env(int(4.5 * SR), 0.5, 1.0), 20.8, 0.07)
# gag "stink" wobble
put(sfx, tone(220, 140, 0.6, 'saw') * env(int(0.6 * SR), 0.02, 0.3), 26.2, 0.06)
# sunrise shimmer
for k in range(12): f = 1500 + k * 120; put(sfx, tone(f, f, 0.5) * np.exp(-np.arange(int(0.5 * SR)) / SR * 6), 34.4 + k * 0.12, 0.04)
# birthday party pops
for at in (42.6, 42.9, 43.2): put(sfx, hp(noise(0.08), 1500) * np.exp(-np.arange(int(0.08 * SR)) / SR * 40), at, 0.5)
endc = np.zeros(int(3.8 * SR))
for m in (52, 56, 59, 64): endc += keys(mtof(m), 3.8)
put(music, endc * env(len(endc), 0.01, 1.4), 42.4, 0.16)
music *= env(N, 0.5, 0.5)
save('venus', music, sfx); print('ok')
