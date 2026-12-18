"""Write build/vo_env.js: per-frame voice loudness (0..1) so the character's mouth follows the voiceover.
usage: python3 vo_env.py voiceover.mp3 ../build/vo_env.js [fps=30] [speakers.json]"""
import sys, subprocess, numpy as np, json
src, dst = sys.argv[1], sys.argv[2]; fps = int(sys.argv[3]) if len(sys.argv) > 3 else 30
spk = sys.argv[4] if len(sys.argv) > 4 else None
sr = 16000
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
# speech band only, so breaths and music bleed don't open the mouth
X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / sr); X[(f < 120) | (f > 3800)] = 0; x = np.fft.irfft(X, len(x))
hop = sr // fps; n = len(x) // hop
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)])
db = 20 * np.log10(rms + 1e-6); hi = np.percentile(db, 97); lo = hi - 30
v = np.clip((db - lo) / (hi - lo), 0, 1) ** 1.4
v = np.maximum(v, np.concatenate([[0], v[:-1]]) * 0.6)  # tiny release so mouths don't snap shut mid-word
open(dst, 'w').write('window.VO_ENV=' + json.dumps({'fps': fps, 'v': [round(float(a), 3) for a in v]}) + ';\n' + ('window.SPEAKERS=' + open(spk).read().strip() + ';\n' if spk else ''))
print('frames', n, 'speaking', round(float((v > 0.1).mean()) * 100), '%')
