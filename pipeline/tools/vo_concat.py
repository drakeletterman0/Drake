# Join a storyteller voiceover made of separate ElevenLabs takes (narrator chunks + mocker lines),
# tighten long pauses, and fit it to the 55-65 s target.
# usage: python3 vo_concat.py NAME BUILDDIR SPEAKER:STATUSFILE [SPEAKER:STATUSFILE ...]   (in script order)
# SPEAKER is N (narrator) or M (mocker). Each STATUSFILE is a saved creative_get_flow_run_status result.
# Env: MAX_SEC (default 58.8, so the finished Short stays under 60 s) — if longer after tightening, speed up with atempo (max 1.2).
# Writes /home/claude/vo/NAME.mp3, BUILDDIR/words.json ([text,start]) and BUILDDIR/speakers.json [[start,end,'N'|'M'],...].
# Audio-direction tags like [excited] are dropped from the word list.
import json, subprocess, sys, os, numpy as np
name, bdir, segs = sys.argv[1], sys.argv[2], sys.argv[3:]
SR = 44100; GAP_SEG = 0.16; CAP = 0.20; CAP_DOTS = 0.34; MAX_SEC = float(os.environ.get('MAX_SEC', '58.8'))  # final Short must be under 60 s
os.makedirs(bdir, exist_ok=True); os.makedirs('/home/claude/vo/parts', exist_ok=True)
def pcm(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
out, words, spk, t0 = [], [], [], 0.0
for k, sf in enumerate(segs):
    who, f = sf.split(':', 1); d = json.load(open(f))
    mp3 = '/home/claude/vo/parts/%s_%02d.mp3' % (name, k)
    subprocess.run(['curl', '-sL', '-o', mp3, d['generation_links'][0]['download_url']], check=True)
    x = pcm(mp3)
    ws = [w for w in d['media'][0]['words'] if w.get('type') == 'word' and not w['text'].startswith('[')]
    # a word's 'end' often includes the pause after it: clip long tails on words that end a phrase
    for w in ws:
        if w['text'].endswith(('…', '.', '?', '!', ',')): w['end'] = min(w['end'], w['start'] + max(0.34, 0.085 * len(w['text'])))
    # cut points: each word keeps half of a capped gap on each side
    cut = [max(0, ws[0]['start'] - 0.04)] if ws else [0]
    for i in range(len(ws) - 1):
        gap = max(0, ws[i + 1]['start'] - ws[i]['end']); cap = CAP_DOTS if ws[i]['text'].endswith(('…', '.', '?', '!', ',')) else CAP
        keep = min(gap, cap); cut.append((ws[i]['end'] + keep / 2, ws[i + 1]['start'] - keep / 2))
    pieces, cur, wl = [], t0, []
    for i, w in enumerate(ws):
        a = cut[0] if i == 0 else cut[i][1]
        b = cut[i + 1][0] if i + 1 < len(ws) else min(len(x) / SR, w['end'] + 0.12)
        chunk = x[int(a * SR):int(b * SR)].copy(); nf = min(len(chunk) // 4, int(0.012 * SR))
        if nf > 0: r = np.linspace(0, 1, nf, dtype=np.float32); chunk[:nf] *= r; chunk[-nf:] *= r[::-1]
        wl.append([w['text'], round(cur + max(0, w['start'] - a), 3)]); pieces.append(chunk); cur += len(chunk) / SR
    words += wl
    seg = np.concatenate(pieces); out.append(seg); spk.append([round(t0, 3), round(t0 + len(seg) / SR, 3), who])
    t0 += len(seg) / SR
    if k < len(segs) - 1: out.append(np.zeros(int(GAP_SEG * SR), np.float32)); t0 += GAP_SEG
y = np.concatenate(out); dur = len(y) / SR
tmp = '/home/claude/vo/parts/%s_joined.wav' % name
import wave
with wave.open(tmp, 'wb') as wv:
    wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
f = 1.0
if dur > MAX_SEC:
    f = dur / (MAX_SEC - 0.3)
    if f > 1.2: print('WARNING: voiceover %.1fs is too long to fit under 60 s at a natural speed - shorten the script' % dur); f = 1.2
af = ['-af', 'atempo=%.4f' % f] if f > 1.001 else []
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp] + af + ['-c:a', 'libmp3lame', '-b:a', '160k', '/home/claude/vo/%s.mp3' % name], check=True)
words = [[w, round(s / f, 3)] for w, s in words]; spk = [[round(a / f, 3), round(b / f, 3), w] for a, b, w in spk]
json.dump(words, open(bdir + '/words.json', 'w')); json.dump(spk, open(bdir + '/speakers.json', 'w'))
print('tightened %.2fs, tempo x%.3f -> final %.2fs, %d words' % (dur, f, dur / f, len(words)), spk)
