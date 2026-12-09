cd /home/user/Inst-30-Fotos/multiki/episodes/forest14-1/video
B="--browser-executable=/opt/pw-browsers/chromium --chrome-mode=headless-shell"
npx remotion render src/index.ts Episode ../out/final.mp4 --crf=18 --concurrency=1 $B > ../out/render.log 2>&1
echo ALLDONE > ../out/render_done.txt
