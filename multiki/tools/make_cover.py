#!/usr/bin/env python3
"""make_cover.py still.png out.png "ЗАГОЛОВОК" ["ПОДЗАГОЛОВОК"] — обложка 1080x1920: кадр затемнён, крупный заголовок по центру."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
sub = sys.argv[4] if len(sys.argv) > 4 else ""
import os
im = Image.open(src).convert("RGB").crop((0, 300, 1080, 1250))  # только сцена, без шапки и ЭКГ
k = 1920 / 950
im = im.resize((int(1080 * k), 1920))
cx = float(os.environ.get("CROPX", "0.5"))  # 0..1: центр по горизонтали
x0 = int((im.width - 1080) * cx)
im = im.crop((x0, 0, x0 + 1080, 1920))
im = ImageEnhance.Brightness(im).enhance(0.8)
d = ImageDraw.Draw(im)
F = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
try: ImageFont.truetype(F, 10)
except Exception: F = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
def fit(text, maxw, start):
    s = start
    while s > 40:
        f = ImageFont.truetype(F, s)
        if d.textlength(text, font=f) <= maxw: return f
        s -= 4
    return ImageFont.truetype(F, 40)
lines = title.split("|")
fonts = [fit(l, 980, 200) for l in lines]
h = sum(f.size * 1.1 for f in fonts)
y = 960 - h / 2
cols = ["#ffffff", "#ffd400", "#ff3b3b"]
for i, (l, f) in enumerate(zip(lines, fonts)):
    w = d.textlength(l, font=f)
    d.text(((1080 - w) / 2, y), l, font=f, fill=cols[min(i, 2)] if len(lines) > 1 else "#ffd400", stroke_width=14, stroke_fill="#000")
    y += f.size * 1.1
if sub:
    f = fit(sub, 960, 70); w = d.textlength(sub, font=f)
    d.text(((1080 - w) / 2, y + 30), sub, font=f, fill="#ffffff", stroke_width=8, stroke_fill="#000")
im.save(out)
