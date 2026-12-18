import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 50.1; N = int(SR * DUR)
music = bed(DUR, [[43, 47, 50, 55], [40, 43, 47, 52], [45, 48, 52, 57], [41, 45, 48, 53]], 86)
sfx = np.zeros(N)
transitions(sfx, [(2.4,'zoom'),(5.84,'zoomout'),(11.52,'zoom'),(16.12,'whip'),(20.24,'zoom'),(23.52,'sweep'),(27.68,'zoom'),(30.96,'whip'),(34.48,'zoom'),(38.56,'sweep'),(41.12,'whip'),(45.12,'zoomout')])
# falling wind bed during the dive (2.4 - 34.48), deepening
w = bp(noise(DUR), 400, 1800); wenv = np.zeros(N); wenv[int(2.4 * SR):int(34.5 * SR)] = 1; wenv[int(5.84 * SR):int(11.52 * SR)] = 0; put(sfx, w * lp(wenv, 2), 0, 0.12)
put(sfx, lp(noise(DUR), 120, 4) * lp(wenv, 2), 0, 0.3)
# earths pouring in: pop cascade
for k in range(36): put(sfx, tone(700 + k * 25, 900 + k * 25, 0.06) * np.hanning(int(0.06 * SR)), 8.4 + k * 0.075, 0.05)
# ice crystal tinkles
for k in range(16): f = 2400 + rs.random() * 1600; put(sfx, tone(f, f, 0.3) * np.exp(-np.arange(int(0.3 * SR)) / SR * 10), 12.0 + rs.random() * 3.8, 0.04)
# thunder
for at in (17.2, 18.3, 19.4): put(sfx, boom(2.0, 38), at, 0.8); put(sfx, hp(noise(0.2), 2500) * np.exp(-np.arange(int(0.2 * SR)) / SR * 15), at, 0.4)
# diamond pings
for k in range(26): f = 2000 + rs.random() * 2500; put(sfx, tone(f, f, 0.2) * np.exp(-np.arange(int(0.2 * SR)) / SR * 16), 20.6 + rs.random() * 2.8, 0.08)
# methane zap + diamond ding
put(sfx, hp(noise(0.3), 2000) * np.exp(-np.arange(int(0.3 * SR)) / SR * 10), 24.1, 0.5); put(sfx, tone(1760, 1760, 1.0) * np.exp(-np.arange(int(1.0 * SR)) / SR * 3), 25.7, 0.12)
# pressure creaks
for k in range(12): put(sfx, lp(tone(70 + rs.random() * 40, 50, 0.4, 'saw'), 300) * env(int(0.4 * SR), 0.05, 0.2), 28.5 + k * 0.5, 0.15)
# splash into hydrogen ocean
put(sfx, lp(noise(0.8), 1500) * np.exp(-np.arange(int(0.8 * SR)) / SR * 5), 36.0, 0.7); put(sfx, boom(0.5, 70), 36.0, 0.5)
# metal ocean electric hum + zaps
put(sfx, tone(100, 100, 4.0) * env(int(4.0 * SR), 0.5, 0.5), 41.2, 0.06)
for at in (41.6, 42.9, 44.1): put(sfx, hp(noise(0.15), 3000) * np.exp(-np.arange(int(0.15 * SR)) / SR * 18), at, 0.25)
endc = np.zeros(int(4.4 * SR))
for m in (55, 59, 62, 67): endc += keys(mtof(m), 4.4)
put(music, endc * env(len(endc), 0.01, 1.4), 45.3, 0.16)
menv = np.ones(N); menv[int(16.12 * SR):int(20.24 * SR)] = 0.6; music *= lp(menv, 3) * env(N, 0.5, 0.5)
save('jupiter', music, sfx); print('ok')
