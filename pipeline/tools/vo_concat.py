# Join a storyteller voiceover made of separate ElevenLabs takes (narrator chunks + mocker lines).
# usage: python3 vo_concat.py NAME BUILDDIR SPEAKER:STATUSFILE [SPEAKER:STATUSFILE ...]   (in script order)
# SPEAKER is N (narrator, Roger) or M (mocker). Each STATUSFILE is a saved creative_get_flow_run_status result.
# Writes /home/claude/vo/NAME.mp3, BUILDDIR/words.json ([text,start] like vo_fetch.sh) and
# BUILDDIR/speakers.json: [[start, end, "N"|"M"], ...] so shots can make the right mouth move.
import json, subprocess, sys, os
name, bdir, segs = sys.argv[1], sys.argv[2], sys.argv[3:]
GAP = 0.18; os.makedirs(bdir, exist_ok=True); os.makedirs('/home/claude/vo/parts', exist_ok=True)
words, spk, files, off = [], [], [], 0.0
for k, sf in enumerate(segs):
    who, f = sf.split(':', 1); d = json.load(open(f))
    mp3 = '/home/claude/vo/parts/%s_%02d.mp3' % (name, k)
    subprocess.run(['curl', '-sL', '-o', mp3, d['generation_links'][0]['download_url']], check=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3], capture_output=True, text=True).stdout)
    ws = [w for w in d['media'][0]['words'] if w.get('type') == 'word']
    for w in ws: words.append([w['text'], round(off + w['start'], 3)])
    end = off + (ws[-1].get('end', dur) if ws else dur)
    spk.append([round(off, 3), round(end, 3), who]); files.append(mp3); off += dur + GAP
lst = '/home/claude/vo/parts/%s_list.txt' % name
sil = '/home/claude/vo/parts/gap.mp3'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(GAP), '-c:a', 'libmp3lame', '-b:a', '128k', sil], check=True)
with open(lst, 'w') as o:
    for i, m in enumerate(files):
        o.write("file '%s'\n" % m)
        if i < len(files) - 1: o.write("file '%s'\n" % sil)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '160k', '/home/claude/vo/%s.mp3' % name], check=True)
json.dump(words, open(bdir + '/words.json', 'w')); json.dump(spk, open(bdir + '/speakers.json', 'w'))
print('total %.2fs, %d words, segments:' % (off - GAP, len(words)), spk)
