#!/bin/bash
# usage: finish.sh NAME VO.mp3 FRAMES_DIR DUR OUT.mp4
set -e
NAME=$1; VO=$2; FR=$3; DUR=$4; OUT=$5
W=/home/claude/work_$NAME; mkdir -p $W
ffmpeg -v error -y -i "$VO" -i /home/claude/${NAME}_music.wav -i /home/claude/${NAME}_sfx.wav -filter_complex \
 "[0]aresample=48000,apad,atrim=0:$DUR,asplit=2[vo][sc];[1]volume=0.55[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[md];[2]volume=0.85[s];[vo][md][s]amix=inputs=3:normalize=0,atrim=0:$DUR" \
 -c:a pcm_f32le $W/mix.wav
ffmpeg -v error -y -i $W/mix.wav -af "acompressor=threshold=0.1:ratio=3:attack=5:release=90:makeup=1,alimiter=limit=0.5:level=false" -c:a pcm_f32le $W/pre.wav
J=$(ffmpeg -hide_banner -i $W/pre.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
II=$(echo "$J" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")
read a b c d e <<< "$II"
ffmpeg -v error -y -i $W/pre.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$a:measured_TP=$b:measured_LRA=$c:measured_thresh=$d:offset=$e:linear=true,alimiter=limit=0.8:level=false,aresample=48000 -c:a pcm_s16le $W/master.wav
cd $W
ffmpeg -v error -y -framerate 30 -i $FR/f%04d.jpg -c:v libx264 -preset veryfast -b:v 2100k -pass 1 -pix_fmt yuv420p -an -f mp4 /dev/null
ffmpeg -v error -y -framerate 30 -i $FR/f%04d.jpg -i $W/master.wav -c:v libx264 -preset veryfast -b:v 2100k -pass 2 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:)" | tail -2
