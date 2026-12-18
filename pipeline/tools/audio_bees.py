import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 43.5; N = int(SR * DUR)
music = bed(DUR, [[50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60], [45, 48, 52, 57]], 96)
sfx = np.zeros(N)
transitions(sfx, [(3.92,'zoom'),(7.68,'zoomout'),(10.4,'zoom'),(13.48,'sweep'),(17.12,'whip'),(21.32,'zoom'),(24.08,'zoomout'),(28.16,'zoomout'),(32.32,'zoom'),(35.92,'zoom'),(37.6,'zoomout'),(39.97,'whip')])
t = np.arange(N) / SR
# hive buzz: chorus of detuned ~220Hz tones, swelling for 50,000 bees, cut during freeze
bz = sum(np.sin(2 * np.pi * (200 + 9 * k) * t + k) for k in range(6)) / 6
benv = np.zeros(N); benv[int(3.9 * SR):int(33.0 * SR)] = 0.7; benv[int(7.7 * SR):int(10.4 * SR)] = 1.0; benv[int(38.8 * SR):] = 0.8
put(sfx, lp(bz, 1200) * lp(benv, 3), 0, 0.09)
# pulled in whoosh
put(sfx, bp(noise(1.2), 400, 2500) * env(int(1.2 * SR), 0.8, 0.1), 2.6, 0.3)
# honey pour glugs
for k in range(10): put(sfx, lp(tone(220 + k * 10, 160, 0.18), 700) * np.hanning(int(0.18 * SR)), 14.0 + k * 0.28, 0.12)
put(sfx, tone(1568, 1568, 0.8) * np.exp(-np.arange(int(0.8 * SR)) / SR * 5), 16.0, 0.1)
# shiver buzz (wing muscles)
sv = np.sin(2 * np.pi * 250 * np.arange(int(2.6 * SR)) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * np.arange(int(2.6 * SR)) / SR)); put(sfx, sv * env(len(sv), 0.2, 0.4), 21.4, 0.06)
# waggle dance bloops
for k in range(14): put(sfx, tone(500 + 200 * (k % 2), 700, 0.1) * np.hanning(int(0.1 * SR)), 24.6 + k * 0.24, 0.07)
# map plinks
for k in range(10): put(sfx, tone(1200 + k * 80, 1200 + k * 80, 0.25) * np.exp(-np.arange(int(0.25 * SR)) / SR * 10), 28.7 + k * 0.24, 0.05)
# freeze: record scratch silence + tense low drone
put(sfx, bp(noise(0.25), 800, 3000) * np.linspace(1, 0, int(0.25 * SR)), 32.95, 0.3)
put(sfx, tone(55, 55, 4.5) * env(int(4.5 * SR), 0.6, 0.8), 33.1, 0.1)
# swarm whoosh outside
put(sfx, bp(noise(2.0), 300, 2500) * env(int(2.0 * SR), 0.3, 1.2), 39.9, 0.25)
endc = np.zeros(int(3.6 * SR))
for m in (62, 66, 69, 74): endc += keys(mtof(m), 3.6)
put(music, endc * env(len(endc), 0.01, 1.3), 40.0, 0.16)
menv = np.ones(N); menv[int(33.0 * SR):int(37.6 * SR)] = 0.25; music *= lp(menv, 3) * env(N, 0.5, 0.5)
save('bees', music, sfx); print('ok')
