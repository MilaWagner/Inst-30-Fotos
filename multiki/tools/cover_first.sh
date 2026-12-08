#!/bin/bash
# Обложка первым кадром: cover_first.sh in.mp4 cover.png out.mp4 [SEC=0.2]
# Обложка накладывается на первые SEC секунд, звук и тайминги не сдвигаются.
set -e
IN="$1"; C="$2"; OUT="$3"; D="${4:-0.2}"
ffmpeg -v error -y -i "$IN" -loop 1 -framerate 30 -t 1 -i "$C" -filter_complex "[1:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuva420p[c];[0:v][c]overlay=0:0:enable='lt(t,$D)':format=auto,format=yuv420p[v]" -map "[v]" -map 0:a -c:v libx264 -crf 18 -preset medium -c:a copy -movflags +faststart "$OUT"
