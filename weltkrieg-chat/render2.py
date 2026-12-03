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
f_type = ImageFont.truetype(FD % "Medium", 27)
f_big = ImageFont.truetype(FD % "Bold", 92)
f_sub = ImageFont.truetype(FD % "Regular", 38)

BG = (49, 51, 56); BG2 = (43, 45, 49); BG3 = (30, 31, 34); TXT = (219, 222, 225); MUTED = (148, 155, 164)
CHAT_TOP, CHAT_BOT = 100, H - 150
CHAT_H = CHAT_BOT - CHAT_TOP
LEFT = 210; TEXT_X = 320; TEXT_W = 1380

def wrap(text, font, width):
    words = text.replace("@Deutsches Reich", "@Deutsches Reich").split(" ")
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if font.getlength(t) <= width: cur = t
        else:
            lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def draw_words(d, x, y, line, font, color, mention=(88, 101, 242)):
    for i, w in enumerate(line.split(" ")):
        col = (150, 170, 255) if w.startswith("@") else color
        wt = w.replace(" ", " ")
        d.text((x, y), wt, font=font, fill=col)
        x += font.getlength(wt + " ")


from PIL import ImageOps
def flag_avatar(code, size=80):
    p = os.path.join(TMP, "flags", code + ".png")
    if code == "su":
        im = Image.new("RGB", (320, 160), (204, 0, 0)); dd = ImageDraw.Draw(im); G = (255, 215, 0)
        # Hammer (schräg) und Sichel (Bogen) vereinfacht, kleiner Stern darüber
        dd.line((46, 118, 112, 52), fill=G, width=12)          # Hammerstiel
        dd.polygon([(92, 40), (124, 40), (132, 62), (108, 70)], fill=G)  # Hammerkopf
        dd.arc((40, 40, 124, 124), start=100, end=340, fill=G, width=10)  # Sichel
        cx, cy, R = 82, 22, 14
        pts = [(cx + R * math.sin(math.radians(a)) * (1 if i % 2 == 0 else .42), cy - R * math.cos(math.radians(a)) * (1 if i % 2 == 0 else .42)) for i, a in enumerate(range(0, 360, 36))]
        dd.polygon(pts, fill=G)
    else:
        im = Image.open(p).convert("RGB")
    im = ImageOps.fit(im, (size, size), centering=(0.5, 0.5))
    mask = Image.new("L", (size * 4, size * 4), 0); ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0)); out.paste(im, (0, 0)); out.putalpha(mask)
    return out
_FA = {}


EMO = {}
def emoji_img(name, size=30):
    if name not in EMO:
        EMO[name] = Image.open(os.path.join(TMP, "emoji", name + ".png")).convert("RGBA").resize((size, size), Image.LANCZOS)
    return EMO[name]

def react_count(it, tt, i, total):
    t0 = it["react_t"] + i * 0.18
    if tt < t0: return 0
    return max(1, int(round(total * ease((tt - t0) / 1.1))))

def draw_reacts(chat, it, tt, yy):
    if not it.get("reacts") or tt < it["react_t"]: return
    d = ImageDraw.Draw(chat); x = TEXT_X; y0 = int(round(yy)) + it["react_y"]
    for i, (name, total) in enumerate(it["reacts"]):
        c = react_count(it, tt, i, total)
        if c == 0: continue
        label = str(c); tw = f_type.getlength(label)
        w = int(46 + tw + 18)
        d.rounded_rectangle((x, y0, x + w, y0 + 40), 12, fill=(46, 48, 56), outline=(82, 86, 98), width=2)
        chat.alpha_composite(emoji_img(name), (x + 12, y0 + 5))
        d.text((x + 48, y0 + 5), label, font=f_type, fill=(190, 196, 206))
        x += w + 12

SERIOUS_KEYS = ("Wannsee", "sechs Millionen", "nichts zu scherzen", "mindestens 70 Millionen")

def build_item(kind, who, text):
    """liefert (RGBA-Layer, Höhe)"""
    if kind == "m":
        lines = wrap(text, f_text, TEXT_W)
        h = 46 + len(lines) * 50 + 20
        im = Image.new("RGBA", (W, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        nm, col, ini = USERS[who][:3]
        fc = USERS[who][3] if len(USERS[who]) > 3 else None
        if fc:
            if fc not in _FA: _FA[fc] = flag_avatar(fc)
            im.alpha_composite(_FA[fc], (LEFT, 4))
        else:
            d.ellipse((LEFT, 4, LEFT + 80, 84), fill=tuple(int(c * .55) for c in col))
            tw = f_ini.getlength(ini); d.text((LEFT + 40 - tw / 2, 28), ini, font=f_ini, fill=(255, 255, 255))
        d.text((TEXT_X, 2), nm, font=f_name, fill=col)
        for i, ln in enumerate(lines):
            draw_words(d, TEXT_X, 46 + i * 50, ln, f_text, TXT)
        return im, max(h, 96)
    if kind == "s":
        lines = wrap(text, f_card, 1260)
        h = 44 + len(lines) * 46 + 20
        serious = any(k in text for k in SERIOUS_KEYS)
        im = Image.new("RGBA", (W, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        bar = (235, 235, 235) if serious else (240, 178, 50)
        d.rounded_rectangle((TEXT_X, 0, TEXT_X + 1380, h - 12), 14, fill=(37, 39, 44))
        d.rounded_rectangle((TEXT_X, 0, TEXT_X + 10, h - 12), 5, fill=bar)
        d.text((TEXT_X + 38, 14), "FAKT" if not serious else "ERINNERUNG", font=f_div, fill=bar)
        for i, ln in enumerate(lines):
            d.text((TEXT_X + 38, 52 + i * 46), ln, font=f_card, fill=(230, 232, 235))
        return im, h
    if kind == "d":
        h = 78
        im = Image.new("RGBA", (W, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        tw = f_div.getlength(text)
        cx = TEXT_X + 690
        d.line((LEFT, 38, cx - tw / 2 - 28, 38), fill=(78, 80, 88), width=2)
        d.line((cx + tw / 2 + 28, 38, LEFT + 1490, 38), fill=(78, 80, 88), width=2)
        d.text((cx - tw / 2, 20), text, font=f_div, fill=MUTED)
        return im, h
    return None, 0

# ---------- Zeitplan ----------
items = []   # dict: kind, who, text, layer, h, y_top, appear, typing_start
TITLE_T = 1.8 if FAST else 3.2
t = TITLE_T      # Titelkarte
y = 28
for entry in S[:LIMIT]:
    kind, who, text = entry[:3]; reacts = entry[3] if len(entry) > 3 else []
    if kind == "q":
        items.append(dict(kind="q", appear=t, quiet_until=t + 6.5))
        t += 6.5 + 0.4
        continue
    layer, h = build_item(kind, who, text)
    n = len(text)
    react_y = None
    if reacts and kind == "m":
        react_y = h - 8; h += 50
        # Layer vergrößern (Platz für Reaktionszeile)
        L2 = Image.new("RGBA", (W, h), (0, 0, 0, 0)); L2.paste(layer, (0, 0)); layer = L2
    it = dict(kind=kind, who=who, text=text, layer=layer, h=h, y=y, reacts=reacts, react_y=react_y)
    if kind == "m":
        ty = (0.5 + min(0.8, 0.012 * n)) if FAST else (0.7 + min(1.1, 0.02 * n)); it["typing_start"] = t; t += ty
        it["appear"] = t; t += (max(1.2, 0.04 * n + 0.6) if FAST else max(1.6, 0.05 * n + 0.9))
        if reacts: it["react_t"] = t - (0.55 if FAST else 0.9)
    elif kind == "d":
        it["appear"] = t; t += (1.2 if FAST else 2.0)
    else:
        it["appear"] = t; t += (0.9 + 0.045 * n) if FAST else 1.3 + 0.055 * n
    y += h + 22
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
prevt = 0.0
for b in batches:
    tg = max(0.0, b[-1]["bottom"] - CHAT_H + 10)
    targets.append((b[0]["appear"], prevt, tg)); prevt = tg
print("Batches:", [len(b) for b in batches], flush=True)
import bisect
app_times = [a for a, _, _ in targets]
def offset(tt):
    i = bisect.bisect_right(app_times, tt) - 1
    if i < 0: return 0.0
    a, p, g = targets[i]
    return p + (g - p) * ease((tt - a) / 0.35)

# ---------- statische Basis ----------
def base_frame():
    im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 92), fill=BG2); d.line((0, 92, W, 92), fill=(30, 31, 34), width=3)
    d.text((LEFT, 26), "#", font=f_head, fill=MUTED); d.text((LEFT + 34, 26), CHANNEL, font=f_head, fill=(242, 243, 245))
    d.text((W - 560, 34), "9 Mitglieder online", font=f_type, fill=MUTED)
    d.rectangle((0, CHAT_BOT, W, H), fill=BG)
    return im
BASE = base_frame()

def footer(tt, typing_names, quiet):
    im = Image.new("RGB", (W, H - CHAT_BOT), BG); d = ImageDraw.Draw(im)
    d.rounded_rectangle((LEFT, 40, LEFT + 1490, 120), 16, fill=(56, 58, 64))
    d.text((LEFT + 34, 62), "Nachricht an #" + CHANNEL, font=f_ph, fill=(130, 136, 144))
    if quiet and int(tt * 1.6) % 2 == 0:
        d.rectangle((LEFT + 28, 62, LEFT + 31, 100), fill=(240, 240, 240))
    if typing_names:
        dots = "." * (int(tt * 3) % 3 + 1)
        d.text((LEFT + 4, 4), typing_names + " schreibt " + dots, font=f_type, fill=MUTED)
    elif quiet:
        d.text((LEFT + 4, 4), "Niemand schreibt.", font=f_type, fill=MUTED)
    return im

def make_frame(tt):
    if tt < TITLE_T:   # Titelkarte
        im = Image.new("RGB", (W, H), BG3); d = ImageDraw.Draw(im)
        a = ease(tt / 0.4) * (1 - ease((tt - (TITLE_T - 0.6)) / 0.5))
        c = lambda col: tuple(int(v * a + BG3[i] * (1 - a)) for i, v in enumerate(col))
        t1 = TITLE1; t2 = TITLE2
        d.text((W / 2 - f_big.getlength(t1) / 2, 380), t1, font=f_big, fill=c((255, 255, 255)))
        d.text((W / 2 - f_sub.getlength(t2) / 2, 500), t2, font=f_sub, fill=c((190, 195, 205)))
        return im
    if END_CARD and tt > END - 4.0:
        im = Image.new("RGB", (W, H), BG3); d = ImageDraw.Draw(im)
        a = ease((tt - (END - 4.0)) / 0.8)
        c = lambda col: tuple(int(v * a + BG3[i] * (1 - a)) for i, v in enumerate(col))
        l1 = "Welches Ereignis soll als Nächstes in den Chat?"; l2 = "Schreib es in die Kommentare."
        d.text((W / 2 - f_sub.getlength(l1) / 2, 450), l1, font=f_sub, fill=c((255, 255, 255)))
        d.text((W / 2 - f_sub.getlength(l2) / 2, 520), l2, font=f_sub, fill=c((150, 160, 175)))
        return im
    im = BASE.copy()
    chat = Image.new("RGBA", (W, CHAT_H), BG + (255,))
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
    # Header-Schatten über dem Chat
    im.paste(footer(tt, typing, quiet), (0, CHAT_BOT))
    return im

# ---------- Audio ----------
SR = 44100

def load_mp3(name):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(TMP, "sfx", name), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    a = np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)
    pk = np.max(np.abs(a)) or 1.0
    return a / pk

def music_track(n):
    m = load_mp3("music.mp3"); L = len(m); xf = int(0.5 * SR)
    track = np.zeros(n); pos = 0; first = True
    while pos < n:
        seg = m.copy()
        if not first: seg[:xf] *= np.linspace(0, 1, xf)
        seg[-xf:] *= np.linspace(1, 0, xf)
        end = min(n, pos + L)
        track[pos:end] += seg[:end - pos]
        pos += L - xf; first = False
    return track

SFX_FOR = {"laugh": ["laugh1.mp3", "laugh2.mp3"], "skull": ["laugh2.mp3", "laugh1.mp3"], "cry": ["sigh.mp3"], "think": ["grunt.mp3"], "neutral": ["grunt.mp3"]}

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
    if os.path.exists(os.path.join(TMP, "sfx", "music.mp3")):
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
    cnt = 0
    for it in items:
        if it["kind"] != "m" or not it.get("reacts"): continue
        done = set()
        for k, (name, tot) in enumerate(it["reacts"][:2]):
            files = SFX_FOR.get(name)
            if not files: continue
            f = files[cnt % len(files)]; cnt += 1
            if f in done: continue
            done.add(f)
            a = load_mp3(f) * 0.75
            i0 = int((it["react_t"] + 0.30 * k) * SR)
            if i0 >= n: continue
            e = min(n, i0 + len(a)); out[i0:e] += a[:e - i0]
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
