import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 46.8; N = int(SR * DUR)
music = bed(DUR, [[45, 52, 57, 64], [41, 48, 53, 60], [43, 50, 55, 62], [40, 47, 52, 59]], 88)
sfx = np.zeros(N)
transitions(sfx, [(2.65, 'zoomout'), (6.64, 'zoom'), (9.66, 'zoomout'), (13.74, 'zoom'), (16.1, 'whip'), (18.34, 'zoom'), (20.64, 'sweep'), (23.53, 'zoom'), (27.95, 'whip'), (31.44, 'zoomout'), (34.4, 'zoomout'), (38.29, 'zoom'), (41.98, 'whip')])
t = np.arange(N) / SR
pad = lp(noise(DUR), 220) * 0.6 + 0.3 * np.sin(2 * np.pi * 55 * t); put(sfx, pad, 0, 0.05)  # space rumble
put(sfx, tone(200, 900, 1.6) * env(int(1.6 * SR), 0.6, 0.4), 0.6, 0.05)        # jump whoosh
put(sfx, boom(0.8, 60), 6.9, 0.3)                                                # landing… then falling through
for k in range(10): put(sfx, tone(2400 + k * 140, 2400 + k * 140, 0.3) * np.exp(-np.arange(int(0.3 * SR)) / SR * 10), 7.6 + k * 0.18, 0.04)  # ice tinkles
for k in range(24): f = 1800 + (k * 377) % 1600; put(sfx, tone(f, f, 0.25) * np.exp(-np.arange(int(0.25 * SR)) / SR * 12), 9.8 + k * 0.15, 0.025)
put(sfx, lp(tone(80, 40, 2.0, 'saw'), 300) * env(int(2.0 * SR), 0.6, 0.6), 16.1, 0.2)   # mountain looms
put(sfx, lp(noise(2.0), 600) * np.linspace(0.1, 1, int(2.0 * SR)), 18.4, 0.25)            # chunk rushing at you
put(sfx, tone(1200, 1200, 0.8) * np.exp(-np.arange(int(0.8 * SR)) / SR * 4), 20.5, 0.05)  # …and it stops gently
for k in range(5): put(sfx, tone(600, 650, 0.12) * np.hanning(int(0.12 * SR)), 25.6 + k * 0.5, 0.06)  # poke
for k in range(14): put(sfx, tone(3000 + k * 90, 3000 + k * 90, 0.6) * np.exp(-np.arange(int(0.6 * SR)) / SR * 5), 28.6 + k * 0.2, 0.02)  # stars twinkle
put(sfx, tone(150, 60, 3.6) * env(int(3.6 * SR), 0.4, 1.2), 34.5, 0.08)                   # huge pull-back
put(sfx, bp(noise(0.25), 2000, 6000) * env(int(0.25 * SR), 0.01, 0.2), 39.0, 0.15)       # paper flick
put(sfx, bp(noise(4.0), 300, 2500) * env(int(4.0 * SR), 0.5, 1.0), 42.0, 0.2)            # surfing whoosh
endc = np.zeros(int(4.4 * SR))
for m in (57, 61, 64, 69): endc += keys(mtof(m), 4.4)
put(music, endc * env(len(endc), 0.01, 1.5), 42.2, 0.16)
music *= env(N, 0.5, 0.5); save('saturn', music, sfx); print('ok')
