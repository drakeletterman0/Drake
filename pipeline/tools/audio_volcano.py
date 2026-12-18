import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 44.6; N = int(SR * DUR)
music = bed(DUR, [[45, 48, 52, 55], [41, 45, 48, 52], [43, 46, 50, 53], [40, 44, 47, 52]], 86)
sfx = np.zeros(N)
transitions(sfx, [(2.56,'zoom'),(6.0,'whip'),(8.56,'zoom'),(11.92,'whip'),(14.48,'sweep'),(17.64,'whip'),(19.76,'sweep'),(23.04,'zoom'),(26.8,'whip'),(30.24,'zoomout'),(33.92,'whip'),(36.88,'sweep'),(39.2,'zoomout')])
# volcano rumble + lava bubbling bed (not in V6, V7, V13)
rum = lp(noise(DUR), 120, 4); renv = np.ones(N) * 0.8
for a, b in ((14.48, 19.76), (36.88, 39.2)): renv[int(a * SR):int(b * SR)] = 0.05
put(sfx, rum * lp(renv, 3), 0, 0.5)
for k in range(110):
    at = 6.0 + rs.random() * 38
    if 14.48 < at < 19.76 or 36.88 < at < 39.2: continue
    f = 80 + rs.random() * 160; put(sfx, tone(f, f * 2.2, 0.07) * np.hanning(int(0.07 * SR)), at, 0.12)
# slip: gravel + scream-ish whoosh fall
for k in range(10): put(sfx, click(0.03, 1500 + rs.random() * 2000), 3.9 + k * 0.05 + rs.random() * 0.03, 0.3)
put(sfx, whoosh(2.0), 4.0, 0.7)
# heat roar
put(sfx, bp(noise(2.6), 200, 1200) * env(int(2.6 * SR), 0.6, 0.6), 6.0, 0.35)
# thermometer rising whistle
put(sfx, tone(400, 1600, 2.4) * env(int(2.4 * SR), 0.2, 0.3), 9.0, 0.05)
# landing thud + boing
put(sfx, boom(0.6, 60), 12.25, 0.9); put(sfx, tone(180, 520, 0.35) * np.exp(-np.arange(int(0.35 * SR)) / SR * 6), 12.3, 0.35)
for k, at in enumerate((12.9, 13.5)): put(sfx, tone(220, 480, 0.25) * np.exp(-np.arange(int(0.25 * SR)) / SR * 8), at, 0.2 - k * 0.06)
# scale cubes clunk
for at in (15.3, 15.9, 16.5): put(sfx, click(0.05, 900), at + 0.33, 0.6); put(sfx, boom(0.2, 120), at + 0.33, 0.3)
# pour: water splash vs slow lava glorp
put(sfx, bp(noise(1.8), 1500, 7000) * env(int(1.8 * SR), 0.05, 0.4), 17.8, 0.18); put(sfx, lp(tone(90, 60, 1.8), 300), 17.9, 0.25)
# bounce boings
for k, at in enumerate((19.9, 20.65, 21.4)): put(sfx, tone(200, 500, 0.3) * np.exp(-np.arange(int(0.3 * SR)) / SR * 7), at, 0.25)
# sizzle
put(sfx, hp(noise(3.6), 3000) * env(int(3.6 * SR), 0.6, 0.4), 23.4, 0.2)
# gas hiss
put(sfx, bp(noise(3.4), 2500, 8000) * env(int(3.4 * SR), 0.8, 0.6), 26.9, 0.1)
put(sfx, bp(noise(0.5), 400, 2000) * env(int(0.5 * SR), 0.1, 0.3), 28.0, 0.2)
# bubble grow + POP
put(sfx, lp(tone(60, 140, 1.8, 'saw'), 400) * env(int(1.8 * SR), 1.2, 0.1), 30.4, 0.25); put(sfx, boom(1.0, 55), 32.2, 1.0); put(sfx, lp(noise(0.3), 1200) * np.exp(-np.arange(int(0.3 * SR)) / SR * 12), 32.2, 0.8)
# splashes
for at in (34.0, 34.7, 35.3, 35.9): put(sfx, lp(noise(0.4), 1400) * np.exp(-np.arange(int(0.4 * SR)) / SR * 9), at, 0.6); put(sfx, boom(0.3, 90), at, 0.3)
# movie wrong buzzer
put(sfx, lp(tone(110, 105, 0.6, 'saw'), 1200) * env(int(0.6 * SR), 0.01, 0.1), 37.4, 0.25)
# hot tub: relaxed jazzy ending chord + duck squeak
endc = np.zeros(int(3.0 * SR))
for m in (53, 57, 60, 64, 67): endc += keys(mtof(m), 3.0)
put(music, endc * env(len(endc), 0.01, 1.0), 41.3, 0.18)
put(sfx, tone(1400, 1900, 0.15) * np.hanning(int(0.15 * SR)), 40.2, 0.15); put(sfx, tone(1500, 2000, 0.15) * np.hanning(int(0.15 * SR)), 42.6, 0.12)
menv = np.ones(N); menv[int(36.88 * SR):int(39.2 * SR)] = 0.5; music *= lp(menv, 3) * env(N, 0.5, 0.5)
save('volcano', music, sfx); print('ok')
