#!/bin/bash
cd /home/user/Inst-30-Fotos/multiki/episodes/cloud-4/video
npx remotion render src/index.ts Episode ../out/final.mp4 --crf=18 --concurrency=1 --browser-executable=/opt/pw-browsers/chromium --chrome-mode=headless-shell > ../out/render.log 2>&1
echo FIN >> ../out/render.log
