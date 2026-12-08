#!/bin/bash
cd /home/user/Inst-30-Fotos/multiki/episodes/followed-1/video
B="--browser-executable=/opt/pw-browsers/chromium --chrome-mode=headless-shell"
cp public/voice_tt.mp3 public/voice.mp3; cp src/timings_tt.json src/timings.json
npx remotion render src/index.ts Episode ../out/tt.mp4 --crf=18 --concurrency=1 $B > ../out/render_tt.log 2>&1
cp public/voice_yt.mp3 public/voice.mp3; cp src/timings_yt.json src/timings.json
npx remotion render src/index.ts Episode ../out/yt.mp4 --crf=18 --concurrency=1 $B > ../out/render_yt.log 2>&1
echo ALLDONE > ../out/render_done.txt
