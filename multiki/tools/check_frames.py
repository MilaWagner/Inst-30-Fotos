#!/usr/bin/env python3
"""Проверка ролика на битые (рассыпанные) кадры. Использование: python3 -I check_frames.py video.mp4 [cuts]
Битый кадр = резкий скачок картинки туда и сразу обратно (кадр между двумя нормальными).
Смены сцены (скачок только в одну сторону) не считаются. Код выхода 1, если битые кадры есть."""
import subprocess, sys
import numpy as np
p = sys.argv[1]
w, h = 108, 192
raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-vf",f"scale={w}:{h},format=gray","-f","rawvideo","-"],capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, h*w).astype(float)
d = np.abs(np.diff(a, axis=0)).mean(1)
bad = [i+1 for i in range(1, len(d)) if d[i-1] > 25 and d[i] > 25]
print(f"{p}: {len(a)} кадров, битых: {len(bad)} {bad[:20]}")
sys.exit(1 if bad else 0)
