import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 46.7; N = int(SR * DUR)
music = bed(DUR, [[50, 53, 57, 60], [46, 50, 53, 57], [48, 52, 55, 60], [45, 48, 52, 57]], 100)
sfx = np.zeros(N)
transitions(sfx, [(3.28,'zoom'),(6.96,'whip'),(10.56,'zoomout'),(14.56,'zoom'),(16.56,'whip'),(19.28,'zoom'),(22.88,'whip'),(26.64,'zoom'),(29.28,'sweep'),(33.12,'whip'),(36.6,'zoomout'),(39.52,'zoom'),(42.08,'sweep')])
# falls roar everywhere (louder near the drop), muffled in barrel / underwater
roar = lp(noise(DUR), 700, 2) + 0.3 * hp(noise(DUR), 2000); renv = np.zeros(N)
for a, b, v in ((0, 3.28, 0.6), (3.28, 6.96, 0.35), (6.96, 19.28, 0.9), (19.28, 22.88, 0.4), (22.88, 26.64, 1.0), (26.64, 33.12, 0.25), (33.12, 36.6, 0.9), (36.6, DUR, 0.4)): renv[int(a * SR):int(b * SR)] = v
put(sfx, roar * lp(renv, 2), 0, 0.35)
# lid slam
put(sfx, boom(0.4, 90), 5.82, 0.9); put(sfx, click(0.06, 700), 5.82, 0.8)
# creaks of wood in rapids
for k in range(8): put(sfx, lp(tone(220 + rs.random() * 100, 180, 0.3, 'saw'), 900) * env(int(0.3 * SR), 0.05, 0.2), 7.2 + k * 0.45, 0.08)
# edge: silence beat then whistle drop
put(sfx, tone(1500, 300, 2.6) * env(int(2.6 * SR), 0.1, 0.3), 16.6, 0.07)
# tumbling inside barrel: knocks
for k in range(14): put(sfx, boom(0.12, 120), 19.4 + k * 0.25, 0.4)
# SPLASH
put(sfx, boom(1.6, 40), 23.0, 1.3); put(sfx, lp(noise(1.6), 2500) * env(int(1.6 * SR), 0.01, 1.2), 23.0, 0.9)
# underwater: muffled rumble + bubbles
put(sfx, lp(noise(6.5), 200, 4), 26.64, 0.6)
for k in range(40): f = 300 + rs.random() * 600; put(sfx, tone(f, f * 2.5, 0.05) * np.hanning(int(0.05 * SR)), 26.8 + rs.random() * 6.2, 0.06)
# clock ticks while stuck
for k in range(13): put(sfx, click(0.03, 2600), 33.6 + k * 0.22, 0.2)
# pop out of the river + lid pop
put(sfx, lp(noise(0.4), 1600) * np.exp(-np.arange(int(0.4 * SR)) / SR * 8), 36.9, 0.5); put(sfx, tone(400, 900, 0.12) * np.exp(-np.arange(int(0.12 * SR)) / SR * 20), 39.95, 0.5)
# ticket: paper flutter + 'ding' of the fine
put(sfx, bp(noise(1.8), 2000, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * np.arange(int(1.8 * SR)) / SR)) * env(int(1.8 * SR), 0.2, 0.3), 43.0, 0.08)
for k, f in enumerate((988, 784)): put(sfx, tone(f, f, 0.5) * np.exp(-np.arange(int(0.5 * SR)) / SR * 5), 44.8 + k * 0.25, 0.14)
menv = np.ones(N); menv[int(22.88 * SR):int(33.12 * SR)] = 0.55; menv[int(44.7 * SR):] = 0.5; music *= lp(menv, 3) * env(N, 0.5, 0.5)
save('niagara', music, sfx); print('ok')
