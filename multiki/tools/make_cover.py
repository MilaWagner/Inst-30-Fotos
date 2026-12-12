#!/usr/bin/env python3
"""make_cover.py out.png "СТРОКА1|СТРОКА2" "подзаголовок" top.png bottom.png
Обложка 1080x1920: заголовок строго по центру экрана (виден в ленте TikTok), над ним кадр драмы, под ним кадр драмы."""
import sys
from PIL import Image, ImageDraw, ImageFont
out, title, sub, top, bot = sys.argv[1:6]
W, H = 1080, 1920
im = Image.new("RGB", (W, H), "#0a0d18"); d = ImageDraw.Draw(im)
F = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
try: ImageFont.truetype(F, 10)
except Exception: F = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
def half(p, h):
    s = Image.open(p).convert("RGB"); s = s.crop((0, 300, W, 1250)) if s.size == (1080, 1920) else s; k = max(W / s.width, h / s.height)
    s = s.resize((int(s.width * k) + 1, int(s.height * k) + 1)); x0 = (s.width - W) // 2; y0 = (s.height - h) // 2
    return s.crop((x0, y0, x0 + W, y0 + h))
if top == bot:  # готовый кадр 1080x1920 (например, из композиции Cover)
    im = Image.open(top).convert("RGB").resize((W, H), Image.LANCZOS); d = ImageDraw.Draw(im)
else:
    im.paste(half(top, 960), (0, 0)); im.paste(half(bot, 960), (0, 960))
def fit(text, maxw, start):
    s = start
    while s > 40:
        f = ImageFont.truetype(F, s)
        if d.textlength(text, font=f) <= maxw: return f
        s -= 4
    return ImageFont.truetype(F, 40)
lines = title.split("|"); fs = [fit(l, 1000, 190) for l in lines]
hh = sum(int(f.size * 1.12) for f in fs); sf = fit(sub, 960, 78) if sub else None
hh += int(sf.size * 1.3) if sf else 0
y0 = 960 - hh // 2
band = Image.new("RGBA", (W, hh + 80), (0, 0, 0, 120)); im.paste(band, (0, y0 - 40), band)
cols = ["#ffffff", "#ffd400", "#ff3b3b"]; y = y0
for i, (l, f) in enumerate(zip(lines, fs)):
    w = d.textlength(l, font=f); d.text(((W - w) / 2, y), l, font=f, fill=cols[min(i, 2)], stroke_width=12, stroke_fill="#000"); y += int(f.size * 1.12)
if sf:
    w = d.textlength(sub, font=sf); d.text(((W - w) / 2, y + 6), sub, font=sf, fill="#ffffff", stroke_width=8, stroke_fill="#000")
im.save(out)
