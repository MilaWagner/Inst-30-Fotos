#!/bin/bash
# Вставка баннера RubUP: add_banner.sh in.mp4 SLOT_SEC out.mp4
# Видео на паузе (стоп-кадр) на время баннера; баннер непрозрачный, 100% ширины, со своим звуком.
set -e
IN="$1"; T="$2"; OUT="$3"
B="${BANNER:-$(cd "$(dirname "$0")/.." && pwd)/banner/RubUP-Gifts-original-sound.mp4}"
PRE="${BPRE:-}"   # префикс фильтра баннера, например crop=..,colorkey=.. (для green-screen)
W=$(mktemp -d)
BD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$B")
ENC="-c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 44100 -ac 2"
ffmpeg -v error -y -i "$IN" -t "$T" $ENC "$W/a.mp4"
ffmpeg -v error -y -ss "$T" -i "$IN" $ENC "$W/c.mp4"
ffmpeg -v error -y -ss "$T" -i "$IN" -frames:v 1 "$W/freeze.png"
ffmpeg -v error -y -loop 1 -framerate 30 -t "$BD" -i "$W/freeze.png" -i "$B" -filter_complex "[1:v]${PRE}scale=1080:-2,fps=30,format=yuva420p[bn];[0:v]format=yuv420p[bg];[bg][bn]overlay=(W-w)/2:(H-h)/2:shortest=1:format=auto,format=yuv420p[v];[1:a]aformat=sample_rates=44100:channel_layouts=stereo[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -shortest "$W/b.mp4"
printf "file '%s'\nfile '%s'\nfile '%s'\n" "$W/a.mp4" "$W/b.mp4" "$W/c.mp4" > "$W/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$W/list.txt" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
rm -rf "$W"
