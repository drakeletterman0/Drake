import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 41.4; N = int(SR * DUR)
music = bed(DUR, [[45, 48, 52, 57], [43, 47, 50, 55], [41, 45, 48, 53], [40, 44, 47, 52]], 92)
sfx = np.zeros(N)
transitions(sfx, [(3.44,'zoom'),(7.28,'sweep'),(10.64,'zoom'),(14.4,'whip'),(17.88,'zoom'),(20.12,'zoom'),(23.84,'sweep'),(26.1,'whip'),(29.44,'zoomout'),(32.32,'whip'),(36.32,'zoom'),(39.08,'sweep')])
# rooftop wind
w = bp(noise(DUR), 300, 1500); wenv = np.zeros(N); wenv[:int(34.4 * SR)] = 1; put(sfx, w * lp(wenv, 2), 0, 0.1)
# coin release ting + flipping
put(sfx, tone(2600, 2600, 0.8) * np.exp(-np.arange(int(0.8 * SR)) / SR * 5), 10.9, 0.12)
for k in range(40): put(sfx, tone(3200, 3000, 0.02) * np.hanning(int(0.02 * SR)), 11.2 + k * 0.17, 0.05)
# rising fall whoosh then leveling off
fw = bp(noise(6.0), 600, 3000) * np.linspace(0.2, 1.0, int(6.0 * SR)); put(sfx, fw, 14.4, 0.15)
put(sfx, bp(noise(9.0), 600, 2500), 20.4, 0.08)
# updraft whoosh up
put(sfx, tone(300, 900, 1.5) * env(int(1.5 * SR), 0.4, 0.5), 30.0, 0.06)
# elevator ding + city street
put(sfx, tone(1318, 1318, 1.0) * np.exp(-np.arange(int(1.0 * SR)) / SR * 4), 32.6, 0.12); put(sfx, tone(1046, 1046, 1.0) * np.exp(-np.arange(int(1.0 * SR)) / SR * 4), 32.9, 0.12)
put(sfx, lp(noise(7.0), 500) * env(int(7.0 * SR), 0.8, 1.0), 34.4, 0.12)
# bonk on head
put(sfx, tone(2200, 1800, 0.3) * np.exp(-np.arange(int(0.3 * SR)) / SR * 12), 36.6, 0.3); put(sfx, lp(tone(300, 150, 0.15), 800) * np.hanning(int(0.15 * SR)), 36.6, 0.25)
endc = np.zeros(int(3.0 * SR))
for m in (57, 60, 64, 69): endc += keys(mtof(m), 3.0)
put(music, endc * env(len(endc), 0.01, 1.2), 38.4, 0.16)
music *= env(N, 0.5, 0.5)
save('penny', music, sfx); print('ok')
