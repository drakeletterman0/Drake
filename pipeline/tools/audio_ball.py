import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 42.4; N = int(SR * DUR)
music = bed(DUR, [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 53]], 92)
sfx = np.zeros(N)
transitions(sfx, [(3.76,'zoom'),(6.4,'whip'),(10.24,'zoom'),(14.16,'zoom'),(17.48,'zoomout'),(21.2,'whip'),(24.83,'sweep'),(26.88,'zoom'),(30.96,'zoomout'),(34.32,'sweep'),(38.64,'zoomout')])
# stadium crowd murmur (P1, P2, P7, P8)
crowd = bp(noise(DUR), 300, 2200) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * np.arange(N) / SR)); cenv = np.zeros(N)
for a, b in ((0, 6.4), (21.2, 26.88)): cenv[int(a * SR):int(b * SR)] = 1
put(sfx, crowd * lp(cenv, 3), 0, 0.12)
# organ "charge" stab at the question
for k, m in enumerate((67, 72, 76, 79)): put(sfx, keys(mtof(m), 0.5), 0.9 + k * 0.18, 0.12)
# windup creak + release whoosh + supersonic crack
put(sfx, bp(noise(0.6), 300, 900) * env(int(0.6 * SR), 0.3, 0.2), 4.6, 0.15)
put(sfx, whoosh(0.5), 5.45, 0.8); put(sfx, boom(0.9, 70), 5.6, 0.7); put(sfx, click(0.04, 4000), 5.6, 0.9)
# slow-motion air molecules: deep drone + pitter
put(sfx, lp(tone(55, 50, 3.8, 'saw'), 300) * env(int(3.8 * SR), 0.5, 0.6), 6.4, 0.22)
for k in range(40): put(sfx, click(0.02, 1500 + rs.random() * 2500), 8.2 + rs.random() * 2.0, 0.08)
# fusion crackle + rising tone
for k in range(70): put(sfx, click(0.015, 3000 + rs.random() * 4000), 10.9 + rs.random() * 3.2, 0.12)
put(sfx, tone(200, 900, 3.0, 'saw') * env(int(3.0 * SR), 0.5, 0.3), 11.0, 0.05)
# gamma ray burst: geiger + boom
put(sfx, boom(1.4, 50), 15.85, 0.9)
at = 15.9
while at < 17.4: put(sfx, click(0.01, 5000), at, 0.25); at += 0.02 + rs.random() * 0.06
# plasma bubble whoomph + roar
put(sfx, boom(2.0, 38), 17.6, 1.0); put(sfx, lp(noise(3.4), 400, 4) * env(int(3.4 * SR), 0.2, 1.2), 17.6, 0.9)
# 70 ns stopwatch tick
for k in range(4): put(sfx, click(0.03, 3500), 22.4 + k * 0.5, 0.3)
put(sfx, tone(1800, 1800, 0.15), 24.4, 0.1)
# race: two whooshes + tie ding
put(sfx, whoosh(1.2), 27.4, 0.6); put(sfx, tone(1568, 1568, 0.6) * np.exp(-np.arange(int(0.6 * SR)) / SR * 5), 29.9, 0.18)
# fireball: huge boom + long rumble
put(sfx, boom(2.6, 32), 31.2, 1.3); put(sfx, lp(noise(3.2), 160, 4) * env(int(3.2 * SR), 0.05, 1.6), 31.2, 1.6)
# book flop + page
put(sfx, lp(noise(0.18), 900) * np.exp(-np.arange(int(0.18 * SR)) / SR * 25), 35.4, 0.7); put(sfx, bp(noise(0.3), 2000, 6000) * env(int(0.3 * SR), 0.05, 0.2), 35.1, 0.12)
# umpire "take your base" ballpark organ ending
endc = np.zeros(int(2.6 * SR))
for m in (60, 64, 67, 72): endc += keys(mtof(m), 2.6)
put(music, endc * env(len(endc), 0.01, 1.0), 40.2, 0.18)
for k, m in enumerate((72, 76, 79, 84)): put(sfx, keys(mtof(m), 0.5), 39.9 + k * 0.12, 0.1)
menv = np.ones(N); menv[int(31.2 * SR):int(34.3 * SR)] = 0.35; music *= lp(menv, 3) * env(N, 0.5, 0.5)
save('ball', music, sfx); print('ok')
