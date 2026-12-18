# Flat-2D-in-3D Shorts kit (Apollo 10 build)

Everything used to make "The Apollo 10 Mystery". Hand this zip to Claude with a new voiceover.

build/
  index.html        loads film.js (three.js + Fredoka font from node_modules)
  part_head.js      renderer, bloom, noise/texture helpers, planets, spacecraft
  part_char.js      CHARACTER v3 (story-cartoon style): egg head + hair, half-lidded attitude faces, bean body, noodle limbs,
                    costume part library (PARTS), headwear (HATS), lip-sync mouths (talkLevel)
  part_costumes.js  example costumes (astronaut, explorer, scientist, pirate, detective, chef, hazmat, hoodie)
  part_core.js      rig (makeChar, poses, blinks), kf() camera keys, Apollo shots 1-4
  test_tail.js      style test: Venus set + costume lineup (swap in for part_tail.js to preview)
  part_more.js      capsule mystery shots, police lineup, case board, finale
  part_tail.js      captions (word timings), transitions (zoom/whip/sweep/zoomout), FX, timeline
  -> film.js = cat part_head.js part_char.js part_costumes.js part_core.js part_more.js part_tail.js
tools/
  render.py         headless Chrome frame renderer: python3 render.py <scale> <times|all|range:a:b> <outdir>
  audio_full.py     synthesized lo-fi bed + SFX timeline (music.wav, sfx.wav)
  vo_env.py         voiceover loudness per frame -> build/vo_env.js (drives the mouth)

Setup: cd build && npm i   (installs three + @fontsource/fredoka)
Mix: ducked music + SFX + VO, master to -14 LUFS, true peak <= -1 dB
Encode: two-pass ~2 Mbps for a ~15 MB Short, plus a CRF 20 HQ master

## Character rules (Dec 2026 style)
- The main character has NO default outfit. Every video gets a NEW costume designed for that video's topic
  (space suit for Venus, hazmat for lava, diving suit for the ocean...). Never reuse the last few videos' costumes.
- What stays the same every video: white egg head, brown short hair (#6e4426), half-lidded attitude face,
  bean body, thin noodle limbs, no hands. That is how viewers recognise him.
- Costume = high detail: headwear + 5-8 parts (collar, buttons, belt, pockets, patches, name tag, scarf...) + a prop
  that fits the topic. Write it as a new COSTUMES entry; use costume.draw/overlay/back/prop for one-off details.
- Side characters (when the script has them) get their own role costumes the same way.

## Lip sync
- python3 tools/vo_env.py voiceover.mp3 build/vo_env.js   (index.html loads it automatically)
- Set hero.talking = true in shots where he is telling the story to camera. Mouth shapes follow the voice
  loudness and hold 2 frames each. Leave talking false when he reacts without speaking or another character talks.
- Without vo_env.js the mouth falls back to the caption word timings.

## QUALITY GATE (hard rule, applies to every build, manual or scheduled)
- High detail everywhere: every set full of textured props with foreground/middle/background depth, every
  character in a detailed costume. No plain backgrounds, flat untextured surfaces, placeholder boxes or empty floors.
- Nothing may be left un-rendered: no missing frames, black/blank frames, missing or invisible characters,
  missing textures, half-built scenes, frozen frames, or shots shorter than planned.
- Never move to the next step (render -> mix -> encode -> deliver/upload/schedule) while anything is wrong
  or unfinished. Check the step's output first; fix, re-render and re-check until it passes.
- If a problem can't be fixed, STOP. Do not deliver, upload or schedule that video. Report exactly what failed.
