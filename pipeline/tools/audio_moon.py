import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 43.8; N = int(SR * DUR)
music = bed(DUR, [[45, 48, 52, 57], [41, 45, 48, 52], [43, 47, 50, 55], [40, 43, 47, 52]], 84)
sfx = np.zeros(N)
transitions(sfx, [(3.36,'zoom'),(6.72,'whip'),(9.36,'sweep'),(12.96,'zoomout'),(16.88,'zoom'),(21.2,'zoom'),(23.76,'whip'),(27.36,'zoomout'),(29.76,'sweep'),(32.56,'zoom'),(36.8,'sweep'),(39.92,'zoomout')])
# ocean ambience on the coast shots
oc = lp(noise(DUR), 500, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * np.arange(N) / SR)); oenv = np.zeros(N)
for a, b, v in ((0, 6.72, 0.5), (6.72, 12.96, 1.0), (32.56, DUR, 0.4)): oenv[int(a * SR):int(b * SR)] = v
put(sfx, oc * lp(oenv, 2), 0, 0.4)
# night-by-night growing "dong"
for k in range(4): put(sfx, keys(mtof(57 - k * 2), 0.6), 3.5 + k * 0.8, 0.12)
# tide rush + giant wave roar + crash
put(sfx, bp(noise(2.6), 300, 1500) * env(int(2.6 * SR), 0.5, 0.8), 6.8, 0.5)
put(sfx, lp(noise(3.4), 250, 4) * env(int(3.4 * SR), 1.5, 0.4), 9.4, 1.2); put(sfx, boom(1.8, 40), 11.6, 1.0)
# space: low drone
put(sfx, tone(55, 55, 11.0) * env(int(11.0 * SR), 1.0, 1.0), 12.96, 0.08)
# stretching groan + cracks
put(sfx, lp(tone(80, 50, 4.0, 'saw'), 300) * env(int(4.0 * SR), 1.0, 0.5), 17.5, 0.18)
for k in range(14): put(sfx, click(0.05, 800 + rs.random() * 1500), 21.4 + rs.random() * 2.3, 0.4)
# break apart
put(sfx, boom(2.5, 35), 24.4, 1.3); put(sfx, lp(noise(2.0), 900) * env(int(2.0 * SR), 0.01, 1.6), 24.4, 0.8)
# ring shimmer
for k, f in enumerate((880, 1109, 1319, 1760)): put(sfx, tone(f, f, 1.4) * np.exp(-np.arange(int(1.4 * SR)) / SR * 2), 30.0 + k * 0.12, 0.05)
# shooting stars whooshes
for k in range(5): put(sfx, tone(2400, 900, 0.5) * env(int(0.5 * SR), 0.05, 0.3), 37.0 + k * 0.6, 0.04)
endc = np.zeros(int(3.6 * SR))
for m in (57, 60, 64, 69): endc += keys(mtof(m), 3.6)
put(music, endc * env(len(endc), 0.01, 1.2), 40.0, 0.16)
menv = np.ones(N); menv[int(9.36 * SR):int(12.96 * SR)] = 0.6; menv[int(23.76 * SR):int(27.36 * SR)] = 0.6; music *= lp(menv, 3) * env(N, 0.5, 0.5)
save('moon', music, sfx); print('ok')
