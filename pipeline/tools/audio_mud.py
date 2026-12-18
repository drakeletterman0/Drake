import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 65.8; N = int(SR * DUR)
music = bed(DUR, [[43, 47, 50, 55], [48, 52, 55, 60], [50, 54, 57, 62], [43, 47, 50, 55]], 108)
sfx = np.zeros(N)
transitions(sfx, [(3.0,'zoomout'),(5.0,'whip'),(7.6,'whip'),(10.1,'zoom'),(12.4,'whip'),(15.0,'zoom'),(18.4,'whip'),(20.8,'zoom'),(23.8,'whip'),(26.2,'sweep'),(28.3,'zoom'),(30.4,'zoomout'),(32.2,'whip'),(35.0,'zoom'),(37.6,'sweep'),(43.85,'zoom'),(46.9,'sweep'),(49.7,'zoom'),(51.8,'zoomout'),(53.8,'whip'),(57.6,'zoom'),(59.7,'zoomout'),(63.3,'zoomout')])
def engine(dur, f0, f1, rough=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sign(np.sin(ph)) * 0.5 + np.sin(ph * 2) * 0.3 + lp(noise(dur), 400) * rough; return lp(s, 900) * env(n, 0.15, 0.3)
def hiss(dur): n = int(dur * SR); return bp(noise(dur), 3000, 9000) * env(n, 0.03, 0.25)
def splat(): return lp(noise(0.25), 900) * np.exp(-np.arange(int(0.25 * SR)) / SR * 18)
# hook: valve hiss under the first lines
put(sfx, hiss(2.6), 0.3, 0.06)
# hit the gas: engine rev + wheel spin + mud slaps
put(sfx, engine(2.6, 38, 70, 1.2), 5.0, 0.35)
for k in range(14): put(sfx, splat(), 5.2 + k * 0.17, 0.12)
# tow truck rolls in + air brake
put(sfx, engine(2.2, 30, 24, 0.8), 7.6, 0.3); put(sfx, bp(noise(0.5), 1500, 5000) * env(int(0.5 * SR), 0.01, 0.4), 9.5, 0.12)
# cha-ching on $300
for f, at in ((1568, 11.2), (2093, 11.32)): put(sfx, tone(f, f, 0.6) * np.exp(-np.arange(int(0.6 * SR)) / SR * 6), at, 0.08)
# gauge click
put(sfx, hp(noise(0.03), 2000), 13.6, 0.3)
# tires going flat: long hisses with a rubbery sag
for a, b in ((20.8, 1.9), (26.25, 0.8), (27.55, 0.8), (32.4, 1.3)):
    put(sfx, hiss(b), a, 0.14); put(sfx, lp(tone(160, 70, b), 400) * env(int(b * SR), 0.1, 0.3), a + 0.1, 0.2)
# snort
put(sfx, bp(noise(0.22), 300, 900) * env(int(0.22 * SR), 0.02, 0.12), 25.3, 0.5)
# lawn chair clack + soda can crack
put(sfx, hp(noise(0.05), 1500) * np.exp(-np.arange(int(0.05 * SR)) / SR * 50), 30.7, 0.3); put(sfx, bp(noise(0.3), 2000, 7000) * env(int(0.3 * SR), 0.005, 0.25), 31.2, 0.2)
# melting truck: low creak
put(sfx, lp(tone(90, 50, 1.4, 'saw'), 300) * env(int(1.4 * SR), 0.2, 0.5), 32.6, 0.12)
# price doubled: register ding x2
for at in (35.95, 36.15): put(sfx, tone(2637, 2637, 0.4) * np.exp(-np.arange(int(0.4 * SR)) / SR * 8), at, 0.08)
# snow crunch steps, then sinking slide
for k in range(6): put(sfx, lp(noise(0.12), 2500) * np.exp(-np.arange(int(0.12 * SR)) / SR * 25), 38.0 + k * 0.45, 0.18)
put(sfx, lp(tone(500, 120, 2.6), 900) * env(int(2.6 * SR), 0.3, 0.4), 41.0, 0.07); put(sfx, lp(noise(2.6), 700) * env(int(2.6 * SR), 0.3, 0.4), 41.0, 0.1)
# snowshoe 'pop' and bright chime for the wide/grip idea
put(sfx, tone(400, 900, 0.15) * np.hanning(int(0.15 * SR)), 44.5, 0.15)
for k, m in enumerate((72, 76, 79)): put(sfx, keys(mtof(m), 0.8) * env(int(0.8 * SR), 0.01, 0.5), 47.1 + k * 0.12, 0.12)
# engine starts gently, truck crawls out with squelches
put(sfx, engine(4.0, 26, 40, 0.6), 50.6, 0.25)
for k in range(8): put(sfx, lp(tone(300, 120, 0.2), 700) * np.hanning(int(0.2 * SR)), 52.0 + k * 0.22, 0.15)
# the mud wave: big splash + spatters on the tow truck
put(sfx, lp(noise(1.6), 1400) * env(int(1.6 * SR), 0.05, 1.0), 54.2, 0.4)
for k in range(16): put(sfx, splat(), 54.5 + k * 0.1, 0.2)
# he floors it: engine scream + wheel spin whine + sinking glugs
put(sfx, engine(5.0, 40, 95, 1.4), 58.5, 0.4); put(sfx, tone(600, 1400, 4.5) * env(int(4.5 * SR), 0.5, 0.6), 58.7, 0.03)
for k in range(12): put(sfx, splat(), 58.8 + k * 0.33, 0.15)
for k in range(5): put(sfx, lp(tone(240 - k * 25, 90, 0.35), 600) * np.hanning(int(0.35 * SR)), 61.0 + k * 0.45, 0.25)
# final sting
endc = np.zeros(int(2.8 * SR))
for m in (55, 59, 62, 67): endc += keys(mtof(m), 2.8)
put(music, endc * env(len(endc), 0.01, 1.2), 63.4, 0.16)
music *= env(N, 0.5, 0.5)
save('mud', music, sfx); print('ok')
