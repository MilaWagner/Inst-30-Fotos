#!/bin/bash
cd /home/user/Inst-30-Fotos/multiki/episodes/bear-2/video
for v in tt yt; do
  cp src/timings_$v.json src/timings.json; cp public/voice_$v.mp3 public/voice.mp3
  npx remotion render src/index.ts Episode ../out/$v.mp4 --crf=18 --concurrency=1 --browser-executable=/opt/pw-browsers/chromium --chrome-mode=headless-shell > ../out/render_$v.log 2>&1
  echo FIN >> ../out/render_$v.log
done
