import sys; sys.path.insert(0, '/home/claude/tools')
from audio_lib import *
DUR = 46.1; N = int(SR * DUR)
music = bed(DUR, [[50, 54, 57, 62], [47, 50, 54, 59], [43, 47, 50, 55], [45, 49, 52, 57]], 112)
sfx = np.zeros(N)
transitions(sfx, [(3.48, 'zoom'), (7.0, 'zoom'), (10.82, 'zoomout'), (15.11, 'whip'), (17.77, 'zoom'), (20.17, 'zoomout'), (24.2, 'zoom'), (26.62, 'sweep'), (29.3, 'zoom'), (32.87, 'whip'), (36.11, 'zoomout'), (39.0, 'sweep'), (42.14, 'zoom')])
fizz = hp(noise(DUR), 3000) * (0.6 + 0.4 * np.abs(np.sin(np.arange(N) / SR * 7))); fe = np.ones(N); fe[:int(3.5 * SR)] = 0.3; put(sfx, fizz * lp(fe, 3), 0, 0.03)  # constant fizz
put(sfx, lp(noise(0.8), 2000) * env(int(0.8 * SR), 0.01, 0.6), 3.9, 0.35)                  # splash
put(sfx, lp(noise(3.0), 400) * env(int(3.0 * SR), 0.2, 1.0), 4.3, 0.15)                    # underwater muffle
def blip(f): return tone(f, f * 1.6, 0.08) * np.hanning(int(0.08 * SR))
R = np.random.RandomState(3)
for at in np.concatenate([np.linspace(7.3, 10.6, 14), np.linspace(20.2, 24.0, 30), np.linspace(32.9, 34.5, 14)]): put(sfx, blip(500 + R.rand() * 900), at, 0.05)   # bubbles forming
put(sfx, tone(300, 900, 1.6) * env(int(1.6 * SR), 0.6, 0.4), 25.1, 0.08)                   # lift off
put(sfx, tone(200, 600, 2.5) * env(int(2.5 * SR), 0.4, 0.5), 26.7, 0.06)                   # rising
for k in range(10): put(sfx, hp(noise(0.03), 1500) * np.exp(-np.arange(int(0.03 * SR)) / SR * 80), 29.6 + k * 0.05, 0.25)  # POP POP
put(sfx, tone(900, 200, 2.0) * env(int(2.0 * SR), 0.1, 0.5), 30.4, 0.06)                   # sinking
for k in range(4): put(sfx, tone(400, 900, 0.6) * env(int(0.6 * SR), 0.2, 0.2), 36.11 + k * 0.68 * 2, 0.06); put(sfx, tone(900, 400, 0.6) * env(int(0.6 * SR), 0.2, 0.2), 36.79 + k * 0.68 * 2, 0.06)
for k in range(6): put(sfx, keys(mtof(74 + (k % 3) * 3), 0.3) * env(int(0.3 * SR), 0.01, 0.2), 39.2 + k * 0.45, 0.06)  # dancing raisins
put(sfx, tone(1318, 1318, 0.8) * np.exp(-np.arange(int(0.8 * SR)) / SR * 4), 42.6, 0.1); put(sfx, tone(1760, 1760, 0.8) * np.exp(-np.arange(int(0.8 * SR)) / SR * 4), 42.75, 0.1)  # medal ding
endc = np.zeros(int(3.8 * SR))
for m in (62, 66, 69, 74): endc += keys(mtof(m), 3.8)
put(music, endc * env(len(endc), 0.01, 1.4), 42.3, 0.16)
music *= env(N, 0.5, 0.5); save('soda', music, sfx); print('ok')
