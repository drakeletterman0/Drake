# What If Doodles — daily Shorts pipeline

Everything a fresh session needs to make, check and schedule the day's 4 Shorts for the
YouTube channel "What If Doodles" (Windsor.ai YouTube account id `219253`).

## Setup (fresh session)
```
cd /home/claude && git clone https://github.com/drakeletterman0/Drake.git drake
cp -r drake/pipeline/base drake/pipeline/kit2 drake/pipeline/tools drake/pipeline/examples /home/claude/
cd /home/claude/base && npm install --silent && cd /home/claude
pip install --break-system-packages -q playwright numpy scipy opencv-python-headless 2>/dev/null
mkdir -p /home/claude/vo /home/claude/out
```
Chrome is at `/usr/bin/google-chrome` (render2.py uses it). ffmpeg is installed.

New build dir for each video (N = 1, 2, 3, 4):
```
mkdir /home/claude/buildN && cd /home/claude/buildN
cp ../base/index.html ../base/package.json ../base/rig.js ../base/world.js . && ln -s ../base/node_modules node_modules
sed 's/^const END = 50.3;/const END = <VO length + 0.6>;/' ../base/head.js > head.js
```
Film assembly: `cat head.js rig.js world.js ../kit2/common.js <world>.js <shots>.js tail.js > film.js && node --check film.js`
Tail: write `tail.json` (see examples) then `python3 ../kit2/make_tail.py tail.json`.
Do NOT name shot functions V3 (clashes with helper V3 in common.js) — prefix shots per video (P1.., Q1.., VC1..).

## Rules from the channel owner (always follow)
1. Topic must be different from every Short already posted. Check `topics_used.txt` here AND the
   channel's titles (Windsor get_data connector youtube, fields video_title, date_preset last_2years).
   Research viral What-If topics on the web before choosing.
2. Always use the standing What-If script prompt (below).
3. Every video hyper-detailed: rich backgrounds and characters, toon style with black ink outlines,
   camera always moving, zoom/whip/sweep transitions between places, good face reactions.
4. Fix every problem before posting: render 0.35-scale stills of every shot, look at them, fix
   framing/exposure/blank frames, then full render, `python3 tools/scan.py frames_dir`
   (investigate any 'flat' frame and any 'jump' that is not a shot boundary or flash; avoid
   full-screen strobing), and a contact sheet of the final MP4.
5. Never ask the owner for approval — he approves everything. Just do it and report.
6. Post 4 a day (since Dec 19, 2026) at the best times: 10:20 AM, 12:40 PM, 3:20 PM, 5:30 PM America/Denver.
7. Give scripts in code blocks when reporting.

## Standing What-If script prompt
Write a YouTube Short script for my "What If" series. TOPIC: What if [IDEA]?
FORMAT: first line is the What-If question. Second-person "you" narration, short punchy lines
(one idea per line, ~5–12 words). Under 55 seconds read aloud (~130 words max). Main character
alone the whole time trying things with the power or situation; no side characters, friends or
family. No call-to-action ending. Every line one clear visual moment, simple to animate.
OPEN AND CLOSE LOOPS (most important): every line answers the previous line's question AND opens
a new one. Never a purely descriptive line. First 10 seconds need at least 2 loops (a surprising
twist right after the question). Escalate. Close the final loop with a satisfying or surprising
payoff in the last 1–2 lines, not a summary.
OUTPUT: the script one line per row; next to each line in brackets the question it leaves
the viewer asking; a one-word visual idea per line in parentheses. Check every line against
the loop rule before finishing.

## Voiceover
ElevenLabs `creative_generate_speech`: voice Roger (voice_id `CwhRBWXzGAHq8TQ4Fs17`), model
`eleven_v4`, generations_count 1. Get MP3 URL + word timings with `creative_get_flow_run_status`
(save to file; `.media[0].words[] | select(.type=="word") | [.text,.start]` → words.json;
download `.generation_links[0].download_url` with curl). If the VO is over 55 s, speed it with
ffmpeg atempo (≤1.05) and divide the word timings by the same factor.

## Render, audio, finish
Stills: `BUILD=/home/claude/buildN PORT=88xx FILM_END=<END> python3 tools/render2.py 0.35 "t1,t2,..." /tmp/stills`
Full:   `BUILD=... PORT=... FILM_END=... SHOT_STARTS=<comma list of shot starts> python3 tools/render2.py 1 all /home/claude/frames_N`
(runs ~1–2 fps; run in background with nohup, renders stop when the session ends, so keep working until done).
Audio: copy an `examples` audio_*.py, set DUR, transitions list and SFX for the new shots,
`python3 tools/audio_X.py` writes /home/claude/X_music.wav and X_sfx.wav.
Finish: `bash tools/finish.sh X vo/X.mp3 /home/claude/frames_N <END> "/home/claude/out/<Title>.mp4"`
(target −14 LUFS, true peak ≤ −1.5, under ~16 MB).

## Upload
Copy the MP4 to `videos/<slug>.mp4` in this repo, commit, push (retry the push if GitHub answers 500). Then Windsor
`youtube_upload_video`: account 219253, video_url
`https://raw.githubusercontent.com/drakeletterman0/Drake/<commit sha from git rev-parse HEAD>/videos/<slug>.mp4` (use the commit sha, not main: a main URL fetched too early gets a cached 404), title, description
(+ `#shorts #whatif ...`), tags, category_id 27, made_for_kids false, privacy_status private,
publish_at `<date>T10:20:00-07:00` / `T12:40:00-07:00` / `T15:20:00-07:00` / `T17:30:00-07:00`. YouTube makes it public
at that time. Then append the date to `schedule_log.txt` and titles to `topics_used.txt`, commit, push.

## Lessons learned (check these on stills)
- Call `obj.updateMatrixWorld(true)` before `localToWorld` when placing the character on a rotated object.
- Custom geometry: check face winding (wrong winding = invisible/black surfaces); mirrored groups (scale -1) flip it again.
- Keep particles, bubbles, debris and cloud blobs out of a ~3-unit radius around the camera, or they flash across the screen.
- Lightning / flashes: use a smooth envelope over ~0.1-0.2 s, never on-off frame toggles (strobing).
- 9:16 is narrow (horizontal FOV ≈ 0.56 × vertical): keep the character within ~12° of the look direction.
- A sky sphere has radius ~950; large background props must be inside it.
- tools/vo_fetch.sh STATUSFILE NAME BUILDDIR downloads a voiceover + words.json from a saved creative_get_flow_run_status result.
- finish.sh: give the output MP4 as an ABSOLUTE path (the script cds into a work folder).
