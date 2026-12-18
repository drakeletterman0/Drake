import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 54.3; N = int(SR * DUR)
music = bed(DUR, [[50, 54, 57, 61], [47, 50, 54, 57], [43, 47, 50, 54], [45, 49, 52, 57]], 96)
sfx = np.zeros(N)
transitions(sfx, [(2.81,'zoom'),(4.6,'zoom'),(6.81,'whip'),(11.08,'sweep'),(14.85,'zoom'),(18.77,'whip'),(22.23,'sweep'),(26.5,'zoomout'),(30.23,'whip'),(34.38,'zoom'),(37.85,'whip'),(41.46,'sweep'),(44.15,'zoomout'),(47.62,'zoom'),(51.0,'whip')])
# shrink: descending sparkle
for k in range(8): f = 2400 - k * 220; put(sfx, tone(f, f, 0.25) * np.exp(-np.arange(int(0.25 * SR)) / SR * 10), 1.4 + k * 0.1, 0.07)
put(sfx, tone(900, 150, 0.9) * env(int(0.9 * SR), 0.05, 0.3), 1.4, 0.08)
# port: metallic echo footsteps
for k in range(5): put(sfx, click(0.04, 2200), 3.2 + k * 0.32, 0.25)
# city hum: electrical buzz bed inside the phone (4.6 - 44.15)
hum = (tone(60, 60, DUR) + 0.5 * tone(120, 120, DUR) + 0.25 * tone(180, 180, DUR)); henv = np.zeros(N); henv[int(4.6 * SR):int(47.62 * SR)] = 1; put(sfx, lp(hum * lp(henv, 3), 600), 0, 0.05)
for k in range(60): f = 800 + rs.random() * 2000; put(sfx, tone(f, f * 1.3, 0.05) * np.hanning(int(0.05 * SR)), 5 + rs.random() * 38, 0.04)
# reveal shimmer
for k, f in enumerate((1047, 1319, 1568, 2093)): put(sfx, tone(f, f, 0.8) * np.exp(-np.arange(int(0.8 * SR)) / SR * 3), 4.8 + k * 0.08, 0.06)
# transistor clicking -> buzz
at = 15.2
while at < 18.7: put(sfx, click(0.02, 3000), at, 0.12); at += 0.12
at = 18.8
while at < 22.2: put(sfx, click(0.01, 3500), at, 0.1); at += max(0.008, 0.1 - (at - 18.8) * 0.06)
# photo forming: camera shutter
put(sfx, hp(noise(0.08), 2000) * np.exp(-np.arange(int(0.08 * SR)) / SR * 40), 24.3, 0.5); put(sfx, click(0.05, 1200), 24.38, 0.4)
# hair reveal low swell
put(sfx, lp(tone(70, 50, 3.0, 'saw'), 300) * env(int(3.0 * SR), 0.6, 0.8), 26.6, 0.15)
# sky lights up + touch thump
put(sfx, tone(300, 1200, 0.5) * env(int(0.5 * SR), 0.05, 0.3), 30.8, 0.1); put(sfx, boom(1.0, 45), 33.2, 1.0)
# electric crackle
for k in range(50): put(sfx, click(0.012, 4000 + rs.random() * 3000), 34.6 + rs.random() * 3.1, 0.12)
# signal zip
put(sfx, tone(400, 3000, 1.2) * env(int(1.2 * SR), 0.05, 0.4), 38.4, 0.12); put(sfx, whoosh(0.8), 39.0, 0.6)
# shake rumble
put(sfx, lp(noise(3.0), 150, 4) * env(int(3.0 * SR), 0.3, 0.5), 41.7, 1.2)
# ringtone (original chime melody) 44.4 - 47.6, then BOOM
mel = [76, 79, 84, 79, 76, 72, 74, 79]
for rep in range(2):
    for k, m in enumerate(mel): put(sfx, keys(mtof(m), 0.5), 44.4 + rep * 1.6 + k * 0.2, 0.12)
put(sfx, boom(2.0, 34), 47.75, 1.5); put(sfx, lp(noise(1.2), 900) * env(int(1.2 * SR), 0.01, 1.0), 47.75, 0.7); put(sfx, whoosh(2.5), 48.0, 0.7)
# landing + ringtone continues outside, muffled-free
put(sfx, click(0.06, 800), 51.35, 0.6); put(sfx, boom(0.3, 100), 51.35, 0.3)
for rep in range(2):
    for k, m in enumerate(mel):
        if 51.6 + rep * 1.6 + k * 0.2 < DUR - 0.6: put(sfx, keys(mtof(m), 0.5), 51.6 + rep * 1.6 + k * 0.2, 0.09)
# dizzy tweets
for k in range(4): put(sfx, tone(2600, 3200, 0.08) * np.hanning(int(0.08 * SR)), 51.5 + k * 0.28, 0.05)
menv = np.ones(N); menv[int(47.62 * SR):int(51.0 * SR)] = 0.4; menv[int(51.0 * SR):] = 0.3; music *= lp(menv, 3) * env(N, 0.5, 0.5)
save('phone', music, sfx); print('ok')
