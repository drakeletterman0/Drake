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
2. Always use the standing What-If script prompt (below). (Dec 18, 2026: the owner tried a
   "storyteller cartoon" prompt and switched BACK to the What-If prompt the same day. The storyteller
   prompt is kept further down for reference only — do not use it.)
3. Every video hyper-detailed: rich backgrounds and characters, toon style with black ink outlines,
   camera always moving, zoom/whip/sweep transitions between places, good face reactions.
4. Fix every problem before posting: render 0.35-scale stills of every shot, look at them, fix
   framing/exposure/blank frames, then full render, `python3 tools/scan.py frames_dir`
   (investigate any 'flat' frame and any 'jump' that is not a shot boundary or flash; avoid
   full-screen strobing), and a contact sheet of the final MP4.
5. Never ask the owner for approval — he approves everything. Just do it and report.
6. Post 4 a day (since Dec 19, 2026) at the best times: 10:20 AM, 12:40 PM, 3:20 PM, 5:30 PM America/Denver.
7. Give scripts in code blocks when reporting.
9. (Owner, Dec 19 2026) 2 SHORTS A DAY (12:40 PM and 5:30 PM America/Denver), not 4.
10. HARD RULE (owner, Dec 19 2026): every video must be its own thing, NEVER a template of another video.
   Before building, read pipeline/examples and topics_used.txt and make each new video clearly different from
   the recent ones AND from the other video that day in: subject area (don't do two space / two "shrink" /
   two body videos close together), setting and color palette, set pieces and props (write new builders;
   don't copy-paste a previous world or shot list), camera language (e.g. one locked-off and handheld, one
   sweeping drone moves; POV; split screens; top-down; slow-mo), shot count and pacing, HUD/graphic style,
   music feel and SFX, and the costume. Never reuse a hook pattern twice in a row (e.g. not two
   "What if you shrank down and…" in a row). In the report, say in one line how each video differs.
11. HIGHER EFFORT (owner, Dec 19 2026): with only 2 a day, spend about twice the effort on each video:
   - every set dense with props in foreground, middle and background, real textures, weather/particles/
     light effects, and at least one big "wow" set-piece moment per video;
   - more shots (14–20) with real character animation in each (walks, jumps, reactions, props used),
     secondary motion (dust, debris, cloth, sparkles) and a moving camera with variety;
   - a second polish pass: after the first stills pass, render a still every ~1.5 s of the WHOLE video
     at 0.5 scale, review every one, and fix anything weak (empty corners, flat lighting, dull framing,
     unreadable HUD, hero too small) before the full render; after the full render, review a contact
     sheet every 1 s;
   - richer sound: a distinct music feel per video and an SFX on every on-screen action.
8. HARD RULE (owner, Dec 18 2026): every finished Short must be UNDER 60 SECONDS (final MP4 length,
   tail and fade included). What-If scripts (~130 words) fit easily; Roger reads ~3 words/s raw and
   vo_concat may speed up to ~1.15x if needed. Set END = VO length + 0.5 and keep END ≤ 59.5. Check the final MP4 with ffprobe before
   upload; if it is 60 s or longer, shorten the script and redo the voiceover (QUALITY GATE).

## Standing What-If script prompt (in use)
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

### How the pipeline uses it (with kit v3)
- Title = the What-If question + #shorts. One voice: Roger, one take (vo_concat.py with a single N: segment
  still works and fits timing). No mocker, no side characters.
- The egg-head hero wears a NEW detailed costume that fits the topic (kit3 rules); he can lip-sync lines
  where he's on camera talking (lipSync(t, hero) with no mocker).
- Finished video must still be UNDER 60 SECONDS (rule 8).

## (Reference only, NOT in use) storyteller script prompt
Write a YouTube Shorts script in a "storyteller cartoon" style. Topic: ___

FORMAT
- 200–240 words, about 55–65 seconds read at a fast, natural pace.
- Told like a kid excitedly telling a friend a crazy story. Short lines, one idea each, 5–14 words.
- No dates, no titles, at most one name. Plain words a 12-year-old gets instantly.

BEATS (in this order)
1. HOOK (0–3s, max 14 words): open on a strange action with the reason hidden. No intro, no setup.
2. SETUP (3–12s): who, where, ONE exact number, and what's at stake.
3. THE MOCKER (12–20s): someone mocks the main character with ONE short sarcastic line in quotes.
   The main character stays calm and does NOT explain himself.
4. ESCALATION (20–40s): it gets weirder 3 times. The mocker gets cockier each time.
5. "YOU SEE," (once only): explain the trick in 3–5 short lines using an everyday thing the viewer
   already knows (blowing on soup, shaking a soda can, etc.).
6. PAYOFF (last ~10s): SHOW it, don't explain it. It lands on the mocker.
   The final line is the biggest reveal. No moral, no summary, no call to action.
7. LOOP: the last line should lead naturally back into the first line when the Short replays.

RULES
- Every line must make the viewer want the next one. Rewrite any line that only describes.
- Every line must be one clear, simple visual moment that's easy to animate.
- The main character tells the story on camera and lip-syncs the narration, so write it in his voice.
  Mark quoted lines from other characters so their mouths move instead.

OUTPUT
1. The script, one line per row, each tagged with its beat: [HOOK] [SETUP] [MOCKER] [ESCALATE 1/2/3] [YOU SEE] [PAYOFF]
2. Next to each line: who speaks (NARRATOR / MOCKER), the main character's expression
   (smug, wow, grin, sideeye, nervous, confident, focus, scream...), and a short visual idea.
3. COSTUMES: describe a detailed costume for the main character that fits this story
   (headwear + 5–8 details like collar, buttons, belt, pockets, patches, name tag + one prop),
   and one role costume for the mocker.
4. Word count and estimated read time.
Before finishing, check every line against the beats and rules and fix any that break them.

### How the pipeline uses it
- The video title is the HOOK idea as a curiosity title (e.g. "He Blew On The Lake… And Won"), plus #shorts.
- Build BOTH characters with full costumes from the COSTUMES section (headwear, collar, buttons, belt,
  pockets, patches, name tag, prop) — hyper-detailed, toon + ink outlines. The mocker gets his role costume.
- The narrator (main character) faces camera and talks (kind 'talk', expression from the script) on his
  lines; on MOCKER lines the mocker's mouth moves and the main character keeps his calm/sideeye look.
  Use BUILDDIR/speakers.json (from vo_concat.py) to switch whose mouth moves.
- Expressions per line come from the script table. Visual idea per line = one shot or a beat inside a shot.

## Voiceover
What-If videos (in use) have ONE voice: Roger, one take, joined/fitted with vo_concat.py using a single N: segment.
(Storyteller videos, not in use, had two voices.) Narrator = Roger (`CwhRBWXzGAHq8TQ4Fs17`); mocker = Posh Josh
(`NXaTw4ifg0LAguvKuIwZ`, smug British). Split the script into segments in order: each run of narrator
lines is one take, each quoted mocker line is its own take. Generate every take with
`creative_generate_speech` (model `eleven_v4`, generations_count 1), save each
`creative_get_flow_run_status` result to a file, then join them:
`python3 tools/vo_concat.py NAME /home/claude/buildN N:status1.json M:status2.json N:status3.json ...`
→ /home/claude/vo/NAME.mp3, buildN/words.json and buildN/speakers.json. vo_concat drops [tags] from the
words, tightens long pauses and, if still over ~64 s, speeds the whole VO up (atempo ≤ 1.22) and rescales
all timings. Roger reads ~240 words in ~80 s raw, so expect ~1.2x. Cost: ~650 credits per video.
Audio tags like [excited], [sarcastic], [smug], [laughs] at the start of a take work well with eleven_v4.
(Old single-voice method, kept for reference:)
ElevenLabs `creative_generate_speech`: voice Roger (voice_id `CwhRBWXzGAHq8TQ4Fs17`), model
`eleven_v4`, generations_count 1. Get MP3 URL + word timings with `creative_get_flow_run_status`
(save to file; `.media[0].words[] | select(.type=="word") | [.text,.start]` → words.json;
download `.generation_links[0].download_url` with curl). If the VO is too long, speed it with
ffmpeg atempo (≤1.05) and divide the word timings by the same factor.

## ANIMATION KIT v3 (since Dec 18, 2026 — use this for every new video)
The owner's flat2d-shorts-kit v3 is in `pipeline/kit3` (read `kit3/README.md` first: character rules,
lip sync, QUALITY GATE — all are hard rules). The old `base` + `kit2` files are legacy; don't use them
for new videos.
Setup (once per session): `cp -r pipeline/kit3 /home/claude/kit3 && cd /home/claude/kit3/build && npm i`
Per video (build dir /home/claude/bN):
1. `mkdir /home/claude/bN && cd /home/claude/bN && cp ../kit3/build/{index.html,package.json} . && ln -s ../kit3/build/node_modules node_modules`
2. Character: same egg-head hero every video (white egg head, brown short hair #6e4426, half-lidded
   attitude face, bean body, noodle limbs) in a NEW detailed costume from the script's COSTUMES section
   (write a COSTUMES-style entry: headwear + 5–8 parts + prop; never reuse the last few videos' costumes).
   The mocker gets his own role costume and a different hair/face so he reads as a different person.
3. Write `shots.js` (one function per shot returning {scene, camera, bloom:[strength,radius,threshold], update(t)};
   see `test_tail.js` venusShot and `part_core.js`/`part_more.js` for set, rig, kf() camera and pose examples).
   In every update call `lipSync(t, hero, mocker)` (from part_speak.js) so the right mouth moves.
   Sets must be full of textured props with foreground/middle/background depth.
4. VO: `python3 ../kit3/tools/vo_env.py /home/claude/vo/NAME.mp3 vo_env.js 30 speakers.json`
5. Tail: write tail.json {build, end (VO length + 0.6), fade (end − 0.4), words, trans, shots, hud, fx} and run
   `python3 ../kit3/tools/make_tail3.py tail.json` (writes part_head.js with END and part_tail.js).
6. Assemble: `K=../kit3/build; cat part_head.js $K/part_char.js $K/part_costumes.js $K/part_core.js $K/part_speak.js $K/part_lib.js shots.js part_tail.js > film.js && node --check film.js`
   (part_lib.js = shared helpers: box, camK, makeSpray, skyDome, spaceSky, sunLight, newScene, shotW, hudTag, hudBurst. Easing helpers that exist: ease, easeOut, clamp, lerp, kf, S_ — there is NO easeIn.)
   Examples of full What-If builds with kit v3: pipeline/examples/saturn, mercury, soda, pyramid.
7. Render: `BUILD=/home/claude/bN PORT=88xx FILM_END=<end> python3 ../kit3/tools/render.py <scale> "t1,t2"|all|range:a:b <outdir>`
   (0.35-scale stills of every shot first, fix, then full render in the background with nohup).
8. Audio: tools/audio_lib.py (as before) → X_music.wav / X_sfx.wav; finish with tools/finish.sh (absolute output path).
QUALITY GATE: never go render → mix → encode → upload while anything is wrong or unfinished. If a problem
can't be fixed, do NOT upload or schedule that video; report exactly what failed.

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
