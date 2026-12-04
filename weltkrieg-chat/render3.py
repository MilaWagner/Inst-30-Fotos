# -*- coding: utf-8 -*-
import sys, math, subprocess, wave, re, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
import importlib
SCRIPT = sys.argv[1] if len(sys.argv)>1 else 'script'
M = importlib.import_module(SCRIPT)
S, USERS = M.S, M.USERS
FAST = getattr(M,'FAST',False); TITLE1=getattr(M,'TITLE1','WELTKRIEG 2'); TITLE2=getattr(M,'TITLE2','als Gruppenchat')
CHANNEL=getattr(M,'CHANNEL','weltkrieg-2-gruppenchat'); END_CARD=getattr(M,'END_CARD',True); OUTNAME=getattr(M,'OUTNAME','out')

W, H, FPS = 1920, 1080, 24
OUT_DIR = "/home/user/Inst-30-Fotos/weltkrieg-chat"
TMP_ = None
TMP = os.path.dirname(__file__)
LIMIT = len(S)
FD = "/usr/share/fonts/opentype/inter/Inter-%s.otf"
f_name = ImageFont.truetype(FD % "SemiBold", 30)
f_text = ImageFont.truetype(FD % "Regular", 37)
f_card = ImageFont.truetype(FD % "Medium", 33)
f_div = ImageFont.truetype(FD % "SemiBold", 27)
f_head = ImageFont.truetype(FD % "Bold", 34)
f_ph = ImageFont.truetype(FD % "Regular", 32)
f_ini = ImageFont.truetype(FD % "Bold", 27)
f_type = ImageFont.truetype(FD % "Medium", 30)
f_big = ImageFont.truetype(FD % "Bold", 92)
f_sub = ImageFont.truetype(FD % "Regular", 38)


import random
from PIL import ImageOps
BG = (205, 226, 196); HEAD = (7, 94, 84); TXT = (17, 27, 33)
HEADER_H = 120; FOOT_H = 130
CHAT_TOP, CHAT_BOT = HEADER_H, H - FOOT_H
CHAT_H = CHAT_BOT - CHAT_TOP
COL_L = 250; COL_R = 1670; COL_C = (COL_L + COL_R) // 2
AV = 84
F_TEXT = ImageFont.truetype(FD % "Regular", 44)
F_NAME = ImageFont.truetype(FD % "SemiBold", 32)
F_TIME = ImageFont.truetype(FD % "Regular", 24)
F_NOTE = ImageFont.truetype(FD % "Medium", 30)
F_LAB = ImageFont.truetype(FD % "Bold", 22)
F_CHIP = ImageFont.truetype(FD % "Medium", 31)
F_CARD = ImageFont.truetype(FD % "Medium", 38)
F_GRP = ImageFont.truetype(FD % "SemiBold", 38)
F_SUB = ImageFont.truetype(FD % "Regular", 25)

def dark(c): return tuple(max(0, min(255, int(v * 0.62))) for v in c[:3])

def wrap(text, font, width):
    words = text.replace("@Deutschland", "@Deutschland").split(" ")
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if font.getlength(t) <= width: cur = t
        else:
            lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def draw_words(d, x, y, line, font, color):
    for w in line.split(" "):
        col = (0, 120, 200) if w.startswith("@") else color
        d.text((x, y), w, font=font, fill=col)
        x += font.getlength(w + " ")

_FA = {}
def flag_avatar(code, size=AV):
    key = (code, size)
    if key in _FA: return _FA[key]
    p = os.path.join(TMP, "flags", code + ".png")
    if code == "su":
        im = Image.new("RGB", (160, 160), (204, 0, 0)); dd = ImageDraw.Draw(im); G = (255, 215, 0)
        dd.line((46, 118, 112, 52), fill=G, width=12)
        dd.polygon([(92, 40), (124, 40), (132, 62), (108, 70)], fill=G)
        dd.arc((40, 40, 124, 124), start=100, end=340, fill=G, width=10)
        cx, cy, R = 82, 22, 14
        pts = [(cx + R * math.sin(math.radians(a)) * (1 if i % 2 == 0 else .42), cy - R * math.cos(math.radians(a)) * (1 if i % 2 == 0 else .42)) for i, a in enumerate(range(0, 360, 36))]
        dd.polygon(pts, fill=G)
    elif code in ("rom", "sen"):
        im = Image.new("RGB", (160, 160), (170, 20, 30) if code == "rom" else (92, 44, 120)); dd = ImageDraw.Draw(im)
        fz = ImageFont.truetype(FD % "Bold", 40); tx = "SPQR" if code == "rom" else "S"
        if code == "sen": fz = ImageFont.truetype(FD % "Bold", 90)
        dd.text((80 - fz.getlength(tx) / 2, 80 - fz.size * 0.6), tx, font=fz, fill=(255, 215, 0))
    else:
        im = Image.open(p).convert("RGB")
    im = ImageOps.fit(im, (size, size), centering=(0.5, 0.5))
    mask = Image.new("L", (size * 4, size * 4), 0); ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0)); out.paste(im, (0, 0)); out.putalpha(mask)
    _FA[key] = out
    return out

EMO = {}
def emoji_img(name, size=34):
    if name not in EMO:
        EMO[name] = Image.open(os.path.join(TMP, "emoji", name + ".png")).convert("RGBA").resize((size, size), Image.LANCZOS)
    return EMO[name]

def react_count(it, tt, i, total):
    t0 = it["react_t"] + i * 0.18
    if tt < t0: return 0
    return max(1, int(round(total * ease((tt - t0) / 1.1))))

def draw_reacts(chat, it, tt, yy):
    if not it.get("reacts") or it.get("bx") is None or tt < it["react_t"]: return
    d = ImageDraw.Draw(chat, "RGBA")
    widths = [int(58 + f_type.getlength(str(tot)) + 18) for _, tot in it["reacts"]]
    total = sum(widths) + 10 * (len(widths) - 1)
    x = it["bx"] + it["bw"] - total - 6; y0 = int(round(yy)) + it["react_y"]
    for i, ((name, tot), w) in enumerate(zip(it["reacts"], widths)):
        c = react_count(it, tt, i, tot)
        if c:
            d.rounded_rectangle((x, y0 + 3, x + w, y0 + 51), 22, fill=(0, 0, 0, 34))
            d.rounded_rectangle((x, y0, x + w, y0 + 48), 22, fill=(255, 255, 255, 255), outline=(222, 222, 222, 255), width=2)
            chat.alpha_composite(emoji_img(name), (x + 12, y0 + 7))
            d.text((x + 54, y0 + 6), str(c), font=f_type, fill=(90, 100, 108))
        x += w + 10

SERIOUS_KEYS = ("Wannsee", "sechs Millionen", "nichts zu scherzen", "mindestens 70 Millionen")
CLOCK = [10 * 60 + 12]
def next_time():
    CLOCK[0] += 1 + (CLOCK[0] % 2)
    return "%02d:%02d" % (CLOCK[0] // 60 % 24, CLOCK[0] % 60)
LAST_META = {}

def build_item(kind, who, text, reacts=None):
    LAST_META.clear()
    if kind == "m":
        u = USERS[who]; nm, col = u[0], u[1]; fc = u[3] if len(u) > 3 else None
        lines = wrap(text, F_TEXT, 1040); ts = next_time()
        lw = max(F_TEXT.getlength(l) for l in lines); tw = F_TIME.getlength(ts)
        last = F_TEXT.getlength(lines[-1]); inline = last + 28 + tw <= 1040
        cw = max(lw, F_NAME.getlength(nm), (last + 28 + tw) if inline else tw)
        bw = int(cw + 48); bh = 12 + 46 + len(lines) * 56 + (0 if inline else 34) + 14
        bx = COL_L + AV + 20; extra = 40 if reacts else 0; h = bh + extra + 14
        im = Image.new("RGBA", (W, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.rounded_rectangle((bx, 7, bx + bw, 7 + bh), 22, fill=(0, 0, 0, 36))
        d.rounded_rectangle((bx, 4, bx + bw, 4 + bh), 22, fill=(255, 255, 255, 255))
        d.polygon([(bx - 14, 4), (bx + 16, 4), (bx + 16, 30)], fill=(255, 255, 255, 255))
        d.text((bx + 24, 4 + 10), nm, font=F_NAME, fill=dark(col))
        for i, ln in enumerate(lines):
            draw_words(d, bx + 24, 4 + 10 + 46 + i * 56 - 4, ln, F_TEXT, TXT)
        d.text((bx + bw - 18 - tw, 4 + bh - 38), ts, font=F_TIME, fill=(102, 119, 129))
        if fc: im.alpha_composite(flag_avatar(fc, AV), (COL_L, 4))
        LAST_META.update(bx=bx, bw=bw, bh=bh, react_y=4 + bh - 14)
        return im, h
    if kind == "d":
        tw = F_CHIP.getlength(text); w = int(tw + 56); h = 84
        im = Image.new("RGBA", (W, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.rounded_rectangle((COL_C - w // 2, 17, COL_C + w // 2, 73), 14, fill=(0, 0, 0, 30))
        d.rounded_rectangle((COL_C - w // 2, 14, COL_C + w // 2, 70), 14, fill=(225, 243, 251, 255))
        d.text((COL_C - tw / 2, 14 + 9), text, font=F_CHIP, fill=(84, 101, 111))
        return im, h
    if kind == "s":
        serious = any(k in text for k in SERIOUS_KEYS)
        lines = wrap(text, F_CARD, 1120); h = 24 + 46 + len(lines) * 50 + 24
        bw = 1210; bx = COL_C - bw // 2
        im = Image.new("RGBA", (W, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        fill = (245, 245, 245, 255) if serious else (255, 244, 196, 255)
        lab = "ERINNERUNG" if serious else "FAKT"; labc = (110, 110, 110) if serious else (160, 120, 20)
        d.rounded_rectangle((bx, 9, bx + bw, h - 8), 18, fill=(0, 0, 0, 34))
        d.rounded_rectangle((bx, 6, bx + bw, h - 11), 18, fill=fill)
        d.text((bx + 32, 6 + 16), lab, font=F_LAB, fill=labc)
        for i, ln in enumerate(lines):
            d.text((bx + 32, 6 + 16 + 40 + i * 50), ln, font=F_CARD, fill=(74, 85, 92))
        return im, h
    return None, 0

# ---------- Zeitplan ----------
items = []   # dict: kind, who, text, layer, h, y_top, appear, typing_start
TITLE_T = 1.8 if FAST else 3.2
t = TITLE_T      # Titelkarte
y = 0
for entry in S[:LIMIT]:
    kind, who, text = entry[:3]; reacts = entry[3] if len(entry) > 3 else []
    if kind == "q":
        items.append(dict(kind="q", appear=t, quiet_until=t + 6.5))
        t += 6.5 + 0.4
        continue
    layer, h = build_item(kind, who, text, reacts if kind == "m" else None)
    n = len(text)
    it = dict(kind=kind, who=who, text=text, layer=layer, h=h, y=y, reacts=reacts, react_y=LAST_META.get("react_y"),
              bx=LAST_META.get("bx"), bw=LAST_META.get("bw"), bh=LAST_META.get("bh"))
    if kind == "m":
        ty = (0.5 + min(0.8, 0.012 * n)) if FAST else (0.7 + min(1.1, 0.02 * n)); it["typing_start"] = t; t += ty
        it["appear"] = t; t += (max(1.8, 0.055 * n + 0.9) if FAST else max(1.6, 0.05 * n + 0.9))
        if reacts: it["react_t"] = t - (0.55 if FAST else 0.9)
    elif kind == "d":
        it["appear"] = t; t += (1.2 if FAST else 2.0)
    else:
        it["appear"] = t; t += (0.9 + 0.045 * n) if FAST else 1.3 + 0.055 * n
    y += h + 18
    it["bottom"] = y
    items.append(it)
END_LEN = 4.0 if END_CARD else 0.8
END = t + END_LEN
TOTAL = END
print("Länge: %.1f s (%.1f min), Einträge: %d" % (TOTAL, TOTAL / 60, len(items)), flush=True)

def ease(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3

def offset_at(tt):
    off = 0.0; prev = 0.0
    for it in items:
        if it["kind"] == "q": continue
        tgt = max(0.0, it["bottom"] - CHAT_H + 10)
        if tt >= it["appear"]:
            off_after = tgt
            k = ease((tt - it["appear"]) / 0.35)
            cur = prev + (tgt - prev) * k
            prev_val = tgt
            prev = tgt
            off = cur
            # prev wird für den nächsten Eintrag: Ziel
        else:
            break
    return off

# schneller: Offsets vorab
BATCH_MAX = getattr(M, "BATCH", 2)
segs = []; cur = []
for it in items:
    if it["kind"] == "q":
        if cur: segs.append(cur); cur = []
        continue
    if it["kind"] == "d" and cur: segs.append(cur); cur = []
    cur.append(it)
if cur: segs.append(cur)
batches = []
for sg in segs:
    nd = [i for i, c in enumerate(sg) if c["kind"] != "d"]
    start = 0; k = 0
    chunk = []
    for c in sg:
        chunk.append(c)
        if c["kind"] != "d": k += 1
        rest = len([x for x in sg[sg.index(c) + 1:] if x["kind"] != "d"])
        hh = chunk[-1]["bottom"] - chunk[0]["y"]
        if (k >= BATCH_MAX and rest != 1) or hh > CHAT_H * 0.78 or (k >= BATCH_MAX + 1):
            batches.append(chunk); chunk = []; k = 0
    if chunk: batches.append(chunk)
targets = []
prevt = None
for it in [i for i in items if i["kind"] != "q"]:
    tg = it["bottom"] - CHAT_H + 10
    if prevt is None: prevt = tg
    targets.append((it["appear"], prevt, tg)); prevt = tg
print("Batches:", [len(b) for b in batches], flush=True)
import bisect
app_times = [a for a, _, _ in targets]
def offset(tt):
    i = bisect.bisect_right(app_times, tt) - 1
    if i < 0: return targets[0][2] if targets else 0.0
    a, p, g = targets[i]
    return p + (g - p) * ease((tt - a) / 0.5)

# ---------- statische Basis ----------
def wallpaper():
    im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
    rnd = random.Random(7); col = (190, 214, 180)
    for gy in range(0, H, 120):
        for gx in range(-120, W, 120):
            x = gx + rnd.randint(10, 60) + (60 if (gy // 120) % 2 else 0); y = gy + rnd.randint(10, 60)
            k = rnd.randint(0, 5)
            if k == 0: d.ellipse((x, y, x + 26, y + 26), outline=col, width=3)
            elif k == 1: d.line((x, y + 13, x + 28, y + 13), fill=col, width=3); d.line((x + 14, y, x + 14, y + 26), fill=col, width=3)
            elif k == 2: d.rounded_rectangle((x, y, x + 30, y + 22), 6, outline=col, width=3)
            elif k == 3: d.polygon([(x + 14, y), (x + 18, y + 10), (x + 28, y + 11), (x + 20, y + 18), (x + 23, y + 28), (x + 14, y + 22), (x + 5, y + 28), (x + 8, y + 18), (x, y + 11), (x + 10, y + 10)], outline=col)
            elif k == 4: d.arc((x, y, x + 34, y + 34), 20, 250, fill=col, width=3)
            else: d.polygon([(x, y + 24), (x + 14, y), (x + 28, y + 24)], outline=col)
    return im

MEMBERS = ", ".join(u[0] for u in USERS.values()) + ", Du"
_mx = COL_R - 90 - (COL_L + 146)
while F_SUB.getlength(MEMBERS) > _mx:
    MEMBERS = MEMBERS.rsplit(", ", 2)[0] + ", … Du" if ", … Du" not in MEMBERS else MEMBERS.replace(", … Du", "").rsplit(", ", 1)[0] + ", … Du"
def base_frame():
    im = wallpaper(); d = ImageDraw.Draw(im, "RGBA")
    d.rectangle((0, 0, W, HEADER_H), fill=HEAD)
    d.rectangle((0, HEADER_H, W, HEADER_H + 4), fill=(0, 0, 0, 30))
    # zurück-Pfeil
    d.line((COL_L + 22, 40, COL_L + 6, 60), fill=(255, 255, 255), width=6); d.line((COL_L + 6, 60, COL_L + 22, 80), fill=(255, 255, 255), width=6)
    # Gruppen-Avatar
    cx, cy = COL_L + 86, 60
    d.ellipse((cx - 38, cy - 38, cx + 38, cy + 38), fill=(176, 190, 197))
    d.ellipse((cx - 11, cy - 22, cx + 11, cy), fill=(255, 255, 255)); d.pieslice((cx - 24, cy + 2, cx + 24, cy + 46), 180, 360, fill=(255, 255, 255))
    d.text((COL_L + 146, 22), CHANNEL_TITLE, font=F_GRP, fill=(255, 255, 255))
    for k in range(3): d.ellipse((COL_R - 12, 38 + k * 18, COL_R - 4, 46 + k * 18), fill=(255, 255, 255))
    # Eingabeleiste
    fy = CHAT_BOT + (FOOT_H - 78) // 2
    d.rounded_rectangle((COL_L, fy, COL_R - 96, fy + 78), 39, fill=(255, 255, 255, 255))
    d.ellipse((COL_L + 22, fy + 21, COL_L + 58, fy + 57), outline=(140, 150, 156), width=3)
    d.arc((COL_L + 29, fy + 33, COL_L + 51, fy + 52), 20, 160, fill=(140, 150, 156), width=3)
    d.text((COL_L + 84, fy + 20), "Nachricht", font=F_NOTE, fill=(140, 150, 156))
    mx = COL_R - 40
    d.ellipse((mx - 40, fy - 1, mx + 40, fy + 79), fill=(0, 168, 132))
    d.rounded_rectangle((mx - 8, fy + 16, mx + 8, fy + 46), 8, fill=(255, 255, 255)); d.arc((mx - 16, fy + 28, mx + 16, fy + 56), 0, 180, fill=(255, 255, 255), width=3); d.line((mx, fy + 56, mx, fy + 64), fill=(255, 255, 255), width=3)
    return im
CHANNEL_TITLE = CHANNEL
BASE = base_frame()

def make_frame(tt):
    if tt < TITLE_T:
        im = Image.new("RGB", (W, H), HEAD); d = ImageDraw.Draw(im)
        a = ease(tt / 0.4) * (1 - ease((tt - (TITLE_T - 0.6)) / 0.5))
        c = lambda col: tuple(int(v * a + HEAD[i] * (1 - a)) for i, v in enumerate(col))
        t1 = TITLE1; t2 = TITLE2
        d.text((W / 2 - f_big.getlength(t1) / 2, 400), t1, font=f_big, fill=c((255, 255, 255)))
        d.text((W / 2 - f_big.getlength(t2) / 2, 520), t2, font=f_big, fill=c((190, 235, 215)))
        return im
    if END_CARD and tt > END - 4.0:
        im = Image.new("RGB", (W, H), HEAD); d = ImageDraw.Draw(im)
        a = ease((tt - (END - 4.0)) / 0.8)
        c = lambda col: tuple(int(v * a + HEAD[i] * (1 - a)) for i, v in enumerate(col))
        l1 = "Welches Ereignis soll als Nächstes in den Chat?"; l2 = "Schreib es in die Kommentare."
        d.text((W / 2 - f_sub.getlength(l1) / 2, 450), l1, font=f_sub, fill=c((255, 255, 255)))
        d.text((W / 2 - f_sub.getlength(l2) / 2, 520), l2, font=f_sub, fill=c((190, 235, 215)))
        return im
    im = BASE.copy()
    chat = BASE.crop((0, CHAT_TOP, W, CHAT_BOT)).convert("RGBA")
    off = offset(tt)
    typing = None; quiet = False
    for it in items:
        if it["kind"] == "q":
            if it["appear"] <= tt < it["quiet_until"]: quiet = True
            continue
        if tt < it["appear"]:
            if it["kind"] == "m" and it["typing_start"] <= tt:
                typing = USERS[it["who"]][0]
            continue
        yy = it["y"] - off
        if yy + it["h"] < 0 or yy > CHAT_H: continue
        a = ease((tt - it["appear"]) / 0.22)
        layer = it["layer"]
        if a < 1:
            layer = layer.copy(); layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        chat.alpha_composite(layer, (0, int(round(yy))))
        draw_reacts(chat, it, tt, yy)
    im.paste(chat.convert("RGB"), (0, CHAT_TOP))
    d = ImageDraw.Draw(im)
    if typing:
        sub = typing + " schreibt" + "." * (int(tt * 3) % 3 + 1)
    else:
        sub = MEMBERS
    d.text((COL_L + 146, 74), sub, font=F_SUB, fill=(214, 240, 232))
    if quiet and int(tt * 1.6) % 2 == 0:
        fy = CHAT_BOT + (FOOT_H - 78) // 2
        d.rectangle((COL_L + 86, fy + 20, COL_L + 89, fy + 58), fill=(30, 30, 30))
    return im

# ---------- Audio ----------
SR = 44100

SFXDIR = getattr(M, "SFXDIR", "sfx")
def load_mp3(name):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(TMP, SFXDIR, name), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    a = np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)
    pk = np.max(np.abs(a)) or 1.0
    return a / pk

MUSIC = getattr(M, "MUSIC", ["music.mp3"])
def music_track(n):
    ms = [load_mp3(x) for x in MUSIC]; xf = int(1.5 * SR)
    m = np.concatenate([np.concatenate([x[:-xf], x[-xf:]]) for x in ms]) if len(ms) > 1 else ms[0]
    L = len(m)
    track = np.zeros(n); pos = 0; first = True
    while pos < n:
        seg = m.copy()
        if not first: seg[:xf] *= np.linspace(0, 1, xf)
        seg[-xf:] *= np.linspace(1, 0, xf)
        end = min(n, pos + L)
        track[pos:end] += seg[:end - pos]
        pos += L - xf; first = False
    return track

SFX_FOR = getattr(M, "SFX_FOR", None) or {"laugh": ["laugh1.mp3", "laugh2.mp3"], "skull": ["laugh2.mp3", "laugh1.mp3"], "cry": ["sigh.mp3"], "think": ["grunt.mp3"], "neutral": ["grunt.mp3"]}

def build_audio():
    n = int(TOTAL * SR); tt = np.arange(n) / SR
    pad = np.zeros(n)
    for f, a in ((110.0, .5), (164.81, .4), (220.0, .35), (261.63, .25)):
        pad += a * np.sin(2 * np.pi * f * tt + 0.3 * np.sin(2 * np.pi * 0.07 * tt))
    pad *= 0.06 * (0.75 + 0.25 * np.sin(2 * np.pi * 0.05 * tt))
    # ernster Abschnitt: leiser Pad, keine Pings
    ser0 = ser1 = None
    for it in items:
        if it["kind"] == "s" and "Wannsee" in it["text"] and ser0 is None: ser0 = it["appear"]
        if it["kind"] == "q" and ser0 is not None and it["appear"] >= ser0 and ser1 is None: ser1 = it["quiet_until"]
    env = np.ones(n)
    if ser0 is not None and ser1 is not None:
        for k in range(len(env)):
            pass
        i0, i1 = int(ser0 * SR), int(ser1 * SR)
        env[i0:i1] = 0.45
    env *= np.clip(tt / 2.5, 0, 1) * np.clip((TOTAL - tt) / 3.0, 0, 1)
    if os.path.exists(os.path.join(TMP, SFXDIR, "music.mp3")):
        out = music_track(n) * 0.20 * env
    else:
        out = pad * env
    def ping(t0, f, amp):
        i0 = int(t0 * SR); L = int(0.18 * SR)
        if i0 + L > n: return
        x = np.arange(L) / SR
        s = amp * (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2 * x)) * np.exp(-x * 28)
        out[i0:i0 + L] += s
    for it in items:
        if it["kind"] == "q": continue
        if ser0 is not None and ser1 is not None and ser0 - 0.01 <= it["appear"] <= ser1: continue
        if it["kind"] == "m":
            f = 520 + (hash(it["who"]) % 7) * 40
            ping(it["appear"], f, 0.10)
        if it["kind"] == "s": ping(it["appear"], 330, 0.08)
        elif it["kind"] == "d": ping(it["appear"], 260, 0.06)
    # Reaktions-Sounds (Lachen, Seufzen, Kryxen) im Moment der Reaktion
    cnt = 0; used = set()
    for it in items:
        if it["kind"] != "m" or not it.get("reacts"): continue
        done = set()
        for k, (name, tot) in enumerate(it["reacts"][:2]):
            files = SFX_FOR.get(name)
            if not files: continue
            f = next((x for x in files if x not in used), None)
            if f is None: continue
            if f in done: continue
            used.add(f)
            done.add(f)
            a = load_mp3(f)[:int(3.6 * SR)] * 0.30
            a[-int(0.4 * SR):] *= np.linspace(1, 0, min(len(a), int(0.4 * SR)))[-len(a[-int(0.4 * SR):]):]
            i0 = int((it["react_t"] + 0.30 * k) * SR)
            if i0 >= n: continue
            e = min(n, i0 + len(a)); out[i0:e] += a[:e - i0]
    # leises Tippen (weiche Tasten-Ticks) waehrend "schreibt..."
    rng = np.random.default_rng(5)
    for it in items:
        if it["kind"] != "m" or "typing_start" not in it: continue
        t = it["typing_start"] + 0.08
        while t < it["appear"] - 0.05:
            i0 = int(t * SR); L = int(0.03 * SR)
            if i0 + L < n:
                x = np.arange(L) / SR
                s_ = rng.standard_normal(L) * np.exp(-x * 180)
                s_ = np.convolve(s_, np.ones(6) / 6, "same")
                out[i0:i0 + L] += 0.045 * s_ * (0.7 + 0.6 * rng.random())
            t += 0.07 + 0.09 * rng.random()
    out = np.clip(out, -0.95, 0.95)
    st = np.stack([out, out], 1)
    pcm = (st * 32767).astype(np.int16)
    path = os.path.join(TMP, "audio.wav")
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    return path

os.environ["PYTHONHASHSEED"] = "0"
apath = build_audio()
out_mp4 = os.path.join(OUT_DIR, OUTNAME + ".mp4")
cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
       "-i", apath, "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
       "-shortest", "-movflags", "+faststart", out_mp4]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
nf = int(TOTAL * FPS); last = None; lastkey = None
for i in range(nf):
    tt = i / FPS
    # Schlüssel: nur neu rendern, wenn sich etwas ändert
    key = (round(offset(tt), 1), int(tt * 3) if any(it["kind"] == "m" and it.get("typing_start", 1e9) <= tt < it["appear"] for it in items) else -1,
           int(tt * 1.6) if any(it["kind"] == "q" and it["appear"] <= tt < it["quiet_until"] for it in items) else -1,
           min(int((tt - max([it["appear"] for it in items if it["kind"] != "q" and it["appear"] <= tt] + [-9])) / 0.05), 6) if tt >= TITLE_T else int(tt * 24),
           END_CARD and tt > END - 4.0 and int(tt * 24),
           tuple(react_count(it, tt, i, tot) for it in items if it.get('reacts') and it['kind'] == 'm' for i, (_, tot) in enumerate(it['reacts'])))
    if key != lastkey:
        last = make_frame(tt).tobytes(); lastkey = key
    p.stdin.write(last)
    if i % 1200 == 0: print("frame", i, "/", nf, flush=True)
p.stdin.close(); p.wait()
print("fertig:", out_mp4)
