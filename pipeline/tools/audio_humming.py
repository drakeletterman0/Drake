import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 47.5; N = int(SR * DUR)
music = bed(DUR, [[48, 52, 55, 60], [45, 48, 52, 57], [41, 45, 48, 53], [43, 47, 50, 55]], 100)
sfx = np.zeros(N)
transitions(sfx, [(3.36,'zoom'),(7.4,'zoom'),(10.48,'sweep'),(14.64,'whip'),(18.72,'zoom'),(21.44,'sweep'),(26.58,'zoom'),(28.44,'whip'),(32.0,'zoomout'),(35.28,'zoomout'),(39.28,'zoom'),(43.28,'whip')])
# wing hum: ~70Hz buzz while riding
t = np.arange(N) / SR; hum = np.sin(2 * np.pi * 70 * t) + 0.5 * np.sin(2 * np.pi * 140 * t); henv = np.zeros(N); henv[int(3.4 * SR):int(43.2 * SR)] = 1; put(sfx, hum * lp(henv, 2), 0, 0.05)
# heartbeat ticks (1200 bpm = 20/s) for the heart shot
for k in range(70): put(sfx, lp(tone(90, 60, 0.03), 400) * np.hanning(int(0.03 * SR)), 10.6 + k * 0.05, 0.25)
# dive whoosh and dead stop
put(sfx, bp(noise(1.2), 500, 3000) * env(int(1.2 * SR), 0.6, 0.1), 14.0, 0.3); put(sfx, boom(0.3, 90), 15.3, 0.4)
# backward rewind zip
put(sfx, tone(1800, 400, 0.6) * env(int(0.6 * SR), 0.05, 0.2), 22.6, 0.08)
# sipping slurps
for k in range(5): put(sfx, lp(tone(500, 900, 0.15), 1200) * np.hanning(int(0.15 * SR)), 27.0 + k * 0.4, 0.12)
# ocean waves
wv = lp(noise(11.0), 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * np.arange(int(11.0 * SR)) / SR)); put(sfx, wv * env(len(wv), 1.0, 1.5), 32.0, 0.2)
# landing chime
endc = np.zeros(int(4.2 * SR))
for m in (60, 64, 67, 72): endc += keys(mtof(m), 4.2)
put(music, endc * env(len(endc), 0.01, 1.4), 43.3, 0.16)
music *= env(N, 0.5, 0.5)
save('humming', music, sfx); print('ok')
