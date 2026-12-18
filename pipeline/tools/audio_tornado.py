import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 47.8; N = int(SR * DUR)
music = bed(DUR, [[45, 48, 52, 55], [43, 47, 50, 53], [41, 45, 48, 52], [40, 43, 47, 52]], 90)
sfx = np.zeros(N)
transitions(sfx, [(2.72,'zoom'),(7.52,'whip'),(11.2,'whip'),(14.76,'sweep'),(18.48,'whip'),(21.72,'zoomout'),(24.84,'zoom'),(28.68,'sweep'),(32.64,'zoom'),(36.48,'zoomout'),(40.16,'whip'),(43.84,'sweep')])
# tornado roar: freight-train rumble, loud outside (0-24.84, 36.48-40.2), muffled inside, gone after landing
roar = lp(noise(DUR), 220, 4) + 0.4 * bp(noise(DUR), 300, 900); renv = np.zeros(N)
for a, b, v in ((0, 2.72, 0.35), (2.72, 24.84, 1.0), (24.84, 28.68, 0.7), (28.68, 36.48, 0.15), (36.48, 40.16, 0.7), (40.16, 43.84, 0.2), (43.84, DUR, 0.08)): renv[int(a * SR):int(b * SR)] = v
put(sfx, roar * lp(renv, 2), 0, 0.55)
# wind whistle
put(sfx, bp(noise(DUR), 1200, 2400) * lp(renv, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * np.arange(N) / SR)), 0, 0.08)
# thunder rumbles
for at in (1.0, 9.8, 22.5, 37.4): put(sfx, boom(2.2, 40), at, 0.5)
# lift off whoosh
put(sfx, whoosh(1.6), 5.3, 0.8)
# race car engine pass
put(sfx, lp(tone(140, 260, 3.4, 'saw'), 900) * env(int(3.4 * SR), 0.4, 1.2), 11.3, 0.12)
# debris clatter (wood knocks)
for k in range(26): put(sfx, click(0.05, 600 + rs.random() * 900), 14.8 + rs.random() * 6.6, 0.35)
put(sfx, tone(900, 700, 0.25) * np.exp(-np.arange(int(0.25 * SR)) / SR * 12), 16.8, 0.15)
# board whizz by + brick
put(sfx, whoosh(0.5), 19.2, 0.9); put(sfx, whoosh(0.45), 20.4, 0.7)
# punch through wall
put(sfx, lp(noise(0.8), 600) * env(int(0.8 * SR), 0.05, 0.6), 26.0, 0.7)
# interior: lightning crackles + soft hum
for at in (29.2, 30.6, 31.7, 33.4, 34.9): put(sfx, hp(noise(0.25), 2500) * np.exp(-np.arange(int(0.25 * SR)) / SR * 14), at, 0.35); put(sfx, boom(1.2, 45), at + 0.05, 0.35)
put(sfx, tone(110, 110, 7.8) * env(int(7.8 * SR), 1.5, 1.5), 28.7, 0.05)
# let go + falling whistle + landing
put(sfx, tone(1400, 400, 1.3) * env(int(1.3 * SR), 0.1, 0.2), 40.2, 0.08); put(sfx, boom(0.6, 70), 41.45, 0.9)
# cow: whistle down, thud, moo
put(sfx, tone(1600, 500, 1.3) * env(int(1.3 * SR), 0.1, 0.1), 44.9, 0.07); put(sfx, boom(0.7, 60), 46.2, 1.0)
moo = lp(tone(170, 120, 1.0, 'saw'), 700) * env(int(1.0 * SR), 0.15, 0.4); put(sfx, moo, 46.5, 0.25)
menv = np.ones(N); menv[int(2.72 * SR):int(24.84 * SR)] = 0.7; menv[int(28.68 * SR):int(36.48 * SR)] = 1.1; music *= lp(menv, 3) * env(N, 0.5, 0.5)
save('tornado', music, sfx); print('ok')
