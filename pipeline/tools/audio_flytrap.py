import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 46.0; N = int(SR * DUR)
music = bed(DUR, [[48, 52, 55, 60], [45, 48, 52, 57], [41, 45, 48, 53], [43, 47, 50, 55]], 98)
sfx = np.zeros(N)
transitions(sfx, [(4.32,'zoom'),(7.44,'sweep'),(11.44,'zoom'),(13.76,'whip'),(16.32,'zoomout'),(20.68,'zoom'),(24.2,'whip'),(27.4,'zoom'),(29.64,'sweep'),(33.28,'whip'),(36.36,'zoomout'),(38.8,'sweep'),(42.24,'zoomout')])
# garden ambience: birds/insects (open-trap shots)
amb = bp(noise(DUR), 3000, 6000) * 0.3; aenv = np.zeros(N)
for a, b in ((0, 20.68), (42.24, DUR)): aenv[int(a * SR):int(b * SR)] = 1
put(sfx, amb * lp(aenv, 2), 0, 0.05)
for k in range(10): f = 2800 + rs.random() * 1200; at = rs.random() * 16
for k in range(10):
    at = [0.8, 2.2, 5.1, 6.4, 9.2, 12.0, 14.9, 43.0, 44.6, 45.3][k]; f = 2600 + 400 * (k % 3); put(sfx, (tone(f, f * 1.3, 0.08) * np.hanning(int(0.08 * SR))), at, 0.05); put(sfx, (tone(f * 1.1, f * 1.4, 0.08) * np.hanning(int(0.08 * SR))), at + 0.12, 0.04)
# fall + landing boing
put(sfx, tone(1200, 400, 1.6) * env(int(1.6 * SR), 0.1, 0.2), 1.6, 0.05); put(sfx, tone(160, 420, 0.3) * np.exp(-np.arange(int(0.3 * SR)) / SR * 7), 3.2, 0.3)
# sniff sparkles
for k, f in enumerate((1568, 1976, 2349)): put(sfx, tone(f, f, 0.5) * np.exp(-np.arange(int(0.5 * SR)) / SR * 6), 5.4 + k * 0.15, 0.05)
# hair touches: boing ticks
for at in (11.9, 15.9): put(sfx, tone(600, 900, 0.18) * np.exp(-np.arange(int(0.18 * SR)) / SR * 14), at, 0.3)
# clock ticks during 20 sec
for k in range(9): put(sfx, click(0.03, 2500), 14.0 + k * 0.25, 0.25)
# SNAP
put(sfx, click(0.08, 600), 16.45, 1.0); put(sfx, boom(0.6, 90), 16.45, 0.9); put(sfx, whoosh(0.3), 16.3, 0.6)
# inside: muffled ambience + heartbeat
hb = np.zeros(N)
for k in range(30):
    at = 20.8 + k * 0.72
    if at < 42: put(sfx, boom(0.18, 55), at, 0.35); put(sfx, boom(0.15, 50), at + 0.22, 0.25)
# struggling touches
for at in (24.6, 25.4, 26.2, 29.9, 30.3, 30.7, 31.1, 31.5): put(sfx, tone(500, 750, 0.15) * np.exp(-np.arange(int(0.15 * SR)) / SR * 14), at, 0.25)
# juice gurgle
for k in range(30): f = 90 + rs.random() * 140; put(sfx, tone(f, f * 2, 0.08) * np.hanning(int(0.08 * SR)), 33.4 + rs.random() * 5.2, 0.15)
# silence while freezing, then opening creak + relief chord
put(sfx, lp(tone(120, 180, 1.6, 'saw'), 500) * env(int(1.6 * SR), 0.3, 0.5), 42.4, 0.12)
endc = np.zeros(int(3.4 * SR))
for m in (60, 64, 67, 72): endc += keys(mtof(m), 3.4)
put(music, endc * env(len(endc), 0.01, 1.0), 42.5, 0.16)
menv = np.ones(N); menv[int(20.68 * SR):int(42.24 * SR)] = 0.6; menv[int(38.8 * SR):int(42.24 * SR)] = 0.2; music *= lp(menv, 3) * env(N, 0.5, 0.5)
save('flytrap', music, sfx); print('ok')
