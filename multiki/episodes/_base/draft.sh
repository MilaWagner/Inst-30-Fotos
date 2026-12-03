#!/bin/bash
# usage: draft.sh name  -> renders draft + contact sheet
cd /home/user/Inst-30-Fotos/multiki/episodes/$1/video
npx remotion render src/index.ts Episode ../out/draft.mp4 --scale=0.5 --browser-executable=/opt/pw-browsers/chromium --chrome-mode=headless-shell > ../out/draft.log 2>&1
tail -c 120 ../out/draft.log
cd ../out; rm -f g_*.png
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 draft.mp4)
python3 - "$D" <<'P'
import subprocess,sys
d=float(sys.argv[1]); n=14
for i in range(n):
    t=0.5+(d-1.5)*i/(n-1)
    subprocess.run(["ffmpeg","-loglevel","error","-y","-ss",f"{t:.2f}","-i","draft.mp4","-frames:v","1",f"g_{i:02d}.png"])
P
ffmpeg -loglevel error -y -pattern_type glob -i 'g_*.png' -vf "scale=216:-1,tile=7x2" grid.jpg
echo "dur $D"
