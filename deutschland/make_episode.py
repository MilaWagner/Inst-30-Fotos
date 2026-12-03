#!/usr/bin/env python3
"""Cartoon-Folge bauen: Klaus (Bürger) vs. Frau Amtmann (Amt). Alles lokal, ohne Bezahldienste.

Benötigt: pycairo, numpy, ffmpeg, piper-tts + zwei Piper-Stimmen (VOICE_DIR).
Aufruf: python make_episode.py episodes/ep01.json out.mp4
"""
import json, math, os, subprocess, sys, wave
import cairo
import numpy as np

W, H, FPS, SR = 1080, 1920, 25, 24000
VOICE_DIR = os.environ.get("VOICE_DIR", "/tmp/claude-0/s/259369350528/scratchpad/voices")
PIPER = os.environ.get("PIPER_PY", "/tmp/claude-0/s/259369350528/scratchpad/tts/bin/python")
VOICES = {  # Figur -> (Modell, length_scale)
    "K": ("de_DE-thorsten-medium.onnx", 0.92),
    "A": ("de_DE-kerstin-low.onnx", 0.95),
}
GAP = 0.28  # Pause zwischen Zeilen (s)


# ---------- Audio ----------
# TTS=piper (offline, flach) | edge (kostenlos, ausdrucksstärker, braucht Internet) | gemini (GEMINI_API_KEY, am besten)
TTS_BACKEND = os.environ.get("TTS", "piper")
EDGE_VOICES = {"K": "de-DE-ChristophNeural", "A": "de-DE-TanjaNeural"}
EDGE_PROSODY = {  # Emotion -> (rate, pitch, volume)
    "neutral": ("+0%", "+0Hz", "+0%"), "shock": ("+14%", "+28Hz", "+10%"),
    "angry": ("+12%", "-6Hz", "+25%"), "smile": ("+2%", "+14Hz", "+0%"),
    "bored": ("-14%", "-18Hz", "-5%"),
}
GEMINI_VOICES = {"K": os.environ.get("GEMINI_VOICE_K", "Puck"), "A": os.environ.get("GEMINI_VOICE_A", "Kore")}
GEMINI_MODEL = os.environ.get("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts")
GEMINI_STYLE = {
    "neutral": "höflich und leicht verwirrt", "shock": "fassungslos, entsetzt, die Stimme überschlägt sich",
    "angry": "wütend, laut und genervt", "smile": "übertrieben freundlich, süßlich, mit falscher Herzlichkeit",
    "bored": "gelangweilt, monoton, müde, als hätte sie das schon tausendmal gesagt",
}


def tts(char, text, out, emo="neutral"):
    if TTS_BACKEND == "edge":
        rate, pitch, vol = EDGE_PROSODY.get(emo, EDGE_PROSODY["neutral"])
        subprocess.run(["edge-tts", "--voice", EDGE_VOICES[char], f"--rate={rate}", f"--pitch={pitch}",
                        f"--volume={vol}", "--text", text, "--write-media", out], check=True)
    elif TTS_BACKEND == "gemini":
        import base64, urllib.request
        body = {"contents": [{"parts": [{"text": f"Sprich auf Deutsch wie ein überzeichneter Cartoon-Charakter, "
                                                   f"{GEMINI_STYLE.get(emo, '')}: {text}"}]}],
                "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": GEMINI_VOICES[char]}}}}}
        req = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent",
            data=json.dumps(body).encode(), headers={"Content-Type": "application/json",
                                                     "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
        resp = json.load(urllib.request.urlopen(req, timeout=120))
        pcm = base64.b64decode(resp["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
        with wave.open(out, "wb") as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(24000); f.writeframes(pcm)
    else:
        model, ls = VOICES[char]
        subprocess.run([PIPER, "-m", "piper", "-m", os.path.join(VOICE_DIR, model), "--length-scale", str(ls),
                        "-f", out, "--", text], check=True, stderr=subprocess.DEVNULL)


def load_wav(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ar", str(SR), "-ac", "1",
                                   "-f", "s16le", "-"])
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def build_audio(lines, workdir):
    os.makedirs(workdir, exist_ok=True)
    timeline, chunks, t = [], [np.zeros(int(0.35 * SR), np.float32)], 0.35
    for i, ln in enumerate(lines):
        p = os.path.join(workdir, f"l{i:02d}.wav")
        tts(ln["c"], ln["say"], p, ln.get("emo", "neutral"))
        a = load_wav(p)
        # Stille am Ende wegschneiden
        idx = np.where(np.abs(a) > 0.01)[0]
        a = a[: (idx[-1] + int(0.05 * SR)) if len(idx) else len(a)]
        d = len(a) / SR
        timeline.append(dict(ln, t0=t, t1=t + d, audio=a))
        chunks += [a, np.zeros(int(GAP * SR), np.float32)]
        t += d + GAP
    full = np.concatenate(chunks + [np.zeros(int(0.5 * SR), np.float32)])
    return timeline, full


def mouth_open(tl, t):
    """Mundöffnung 0..1 aus Lautstärke der gerade sprechenden Zeile."""
    for ln in tl:
        if ln["t0"] <= t <= ln["t1"]:
            a, i = ln["audio"], int((t - ln["t0"]) * SR)
            seg = a[max(0, i - 400): i + 400]
            if len(seg) == 0:
                return 0.0
            rms = float(np.sqrt(np.mean(seg ** 2)))
            ref = ln.setdefault("_ref", float(np.percentile(np.abs(a), 95)) + 1e-6)
            return min(1.0, rms / (0.45 * ref))
    return 0.0


# ---------- Zeichnen ----------
def rgb(ctx, h, a=1.0):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    ctx.set_source_rgba(int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)


def rrect(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()


def line(ctx, x1, y1, x2, y2, w=14, col="#111111"):
    rgb(ctx, col); ctx.set_line_width(w); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(x1, y1); ctx.line_to(x2, y2); ctx.stroke()


def circle(ctx, x, y, r, fill=None, stroke=None, sw=6):
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi)
    if fill:
        rgb(ctx, fill); ctx.fill_preserve()
    if stroke:
        rgb(ctx, stroke); ctx.set_line_width(sw); ctx.stroke()
    ctx.new_path()


def font(ctx, size, bold=True):
    ctx.select_font_face("DejaVu Sans", cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)


def center_text(ctx, s, cx, y, size, col="#111111"):
    font(ctx, size); e = ctx.text_extents(s)
    rgb(ctx, col); ctx.move_to(cx - e.width / 2 - e.x_bearing, y); ctx.show_text(s)


def background(ctx, scene="amt"):
    rgb(ctx, "#dfe6e9"); ctx.rectangle(0, 0, W, H); ctx.fill()
    rgb(ctx, "#b0bec5"); ctx.rectangle(0, 1390, W, H - 1390); ctx.fill()
    rgb(ctx, "#90a4ae"); ctx.rectangle(0, 1380, W, 12); ctx.fill()
    # Schild
    rrect(ctx, 290, 432, 500, 78, 14); rgb(ctx, "#37474f"); ctx.fill()
    center_text(ctx, "BAHNHOF" if scene == "bahn" else "BÜRGERAMT", 540, 488, 50, "#ffffff")
    # Uhr (bleibt immer auf 5 vor 12)
    circle(ctx, 540, 640, 58, "#ffffff", "#37474f", 8)
    line(ctx, 540, 640, 540, 596, 7); line(ctx, 540, 640, 526, 598, 5)
    # Nummernanzeige
    rrect(ctx, 840, 505, 170, 110, 12); rgb(ctx, "#212121"); ctx.fill()
    if scene == "bahn":
        center_text(ctx, "ICE 1234", 925, 545, 28, "#ffeb3b")
        center_text(ctx, "+5 Min.", 925, 590, 30, "#ff5252")
    else:
        center_text(ctx, "Nr. 4711", 925, 545, 30, "#ffeb3b")
        center_text(ctx, "Warten...", 925, 590, 26, "#ff5252")


def klaus(ctx, x, hy, mouth, emo, t, talking):
    bob = math.sin(t * 6) * 5 if talking else math.sin(t * 2) * 3
    hy += bob
    # Beine + Schuhe
    for s in (-1, 1):
        line(ctx, x + s * 36, hy + 430, x + s * 46, hy + 790, 20)
        ctx.new_path(); ctx.save(); ctx.translate(x + s * 62, hy + 805); ctx.scale(1.6, 0.7)
        ctx.arc(0, 0, 36, 0, 2 * math.pi); ctx.restore(); rgb(ctx, "#4e342e"); ctx.fill()
    # Arme
    sw = math.sin(t * 7) * 40 if talking else 0
    line(ctx, x - 85, hy + 165, x - 125, hy + 400, 18)
    circle(ctx, x - 125, hy + 410, 20, "#f5d6b0", "#111", 5)
    hx, hyy = x + 185 + sw * 0.4, hy + 250 - abs(sw) * (1.8 if emo == "angry" else 1.0)
    line(ctx, x + 85, hy + 165, hx, hyy, 18)
    circle(ctx, hx, hyy, 20, "#f5d6b0", "#111", 5)
    # Torso (Strickjacke)
    rrect(ctx, x - 95, hy + 130, 190, 310, 60); rgb(ctx, "#78909c"); ctx.fill_preserve()
    rgb(ctx, "#111"); ctx.set_line_width(6); ctx.stroke()
    for k in range(3):
        circle(ctx, x, hy + 200 + k * 70, 8, "#37474f")
    # Kopf
    circle(ctx, x, hy, 112, "#f5d6b0", "#111", 7)
    for k, dx in enumerate((-30, 0, 30)):
        line(ctx, x + dx, hy - 110, x + dx * 1.2, hy - 140 - (k % 2) * 14, 7)
    # Brille + Augen
    look = 8 if emo != "shock" else 0
    for s in (-1, 1):
        circle(ctx, x + s * 44, hy - 14, 36, "#ffffff", "#111", 6)
        circle(ctx, x + s * 44 + look, hy - 14, 9 if emo != "shock" else 6, "#111")
    line(ctx, x - 8, hy - 14, x + 8, hy - 14, 5)
    # Augenbrauen
    ang = {"neutral": 0, "angry": 14, "shock": -12, "smile": -4, "bored": 6}[emo]
    lift = -16 if emo == "shock" else 0
    line(ctx, x - 78, hy - 66 + lift - ang * 0.6, x - 14, hy - 66 + lift + ang * 0.6, 8)
    line(ctx, x + 78, hy - 66 + lift - ang * 0.6, x + 14, hy - 66 + lift + ang * 0.6, 8)
    # Nase + Schnurrbart
    ctx.new_path(); ctx.save(); ctx.translate(x, hy + 22); ctx.scale(1.0, 1.25); ctx.arc(0, 0, 20, 0, 2 * math.pi)
    ctx.restore(); rgb(ctx, "#e8b98a"); ctx.fill_preserve(); rgb(ctx, "#111"); ctx.set_line_width(5); ctx.stroke()
    rgb(ctx, "#3e2723"); ctx.move_to(x - 55, hy + 56); ctx.curve_to(x - 25, hy + 36, x + 25, hy + 36, x + 55, hy + 56)
    ctx.curve_to(x + 25, hy + 62, x - 25, hy + 62, x - 55, hy + 56); ctx.fill()
    # Mund
    my = hy + 82
    if mouth > 0.08:
        ctx.new_path(); ctx.save(); ctx.translate(x, my + 10 * mouth); ctx.scale(1, 0.4 + 0.9 * mouth)
        ctx.arc(0, 0, 26, 0, 2 * math.pi); ctx.restore(); rgb(ctx, "#5d1010"); ctx.fill()
    else:
        sm = 12 if emo == "smile" else (-10 if emo in ("angry", "bored") else 0)
        rgb(ctx, "#111"); ctx.set_line_width(6); ctx.move_to(x - 24, my + 4)
        ctx.curve_to(x - 8, my + 4 + sm, x + 8, my + 4 + sm, x + 24, my + 4); ctx.stroke()


def amtmann(ctx, x, hy, mouth, emo, t, talking, stamp, scene="amt"):
    hy += math.sin(t * 2.2) * 3
    # Torso (Blazer)
    rrect(ctx, x - 125, hy + 120, 250, 520, 70); rgb(ctx, "#8e2a3a"); ctx.fill_preserve()
    rgb(ctx, "#111"); ctx.set_line_width(7); ctx.stroke()
    rgb(ctx, "#fafafa"); ctx.move_to(x - 40, hy + 120); ctx.line_to(x, hy + 215); ctx.line_to(x + 40, hy + 120); ctx.close_path(); ctx.fill()
    # Haar hinten + Dutt
    circle(ctx, x, hy - 128, 52, "#9e9e9e", "#111", 6)
    circle(ctx, x, hy, 108, "#f5d6b0", "#111", 7)
    ctx.new_path(); ctx.arc(x, hy, 108, math.pi * 1.02, math.pi * 1.98); ctx.close_path()
    rgb(ctx, "#9e9e9e"); ctx.fill()
    ctx.new_path(); ctx.arc(x, hy, 108, 0, 2 * math.pi); rgb(ctx, "#111"); ctx.set_line_width(7); ctx.stroke(); ctx.new_path()
    # Brille (eckig, rot)
    for s in (-1, 1):
        rrect(ctx, x + s * 46 - 36, hy - 46, 72, 56, 10); rgb(ctx, "#ffffff"); ctx.fill_preserve()
        rgb(ctx, "#c62828"); ctx.set_line_width(8); ctx.stroke()
        circle(ctx, x + s * 46 - 6, hy - 18, 8 if emo != "shock" else 5, "#111")
    line(ctx, x - 10, hy - 22, x + 10, hy - 22, 6, "#c62828")
    ang = {"neutral": 0, "angry": 14, "shock": -12, "smile": -4, "bored": 10}[emo]
    line(ctx, x - 84, hy - 70 - ang * 0.6, x - 12, hy - 70 + ang * 0.6, 8, "#555")
    line(ctx, x + 84, hy - 70 - ang * 0.6, x + 12, hy - 70 + ang * 0.6, 8, "#555")
    # Nase
    line(ctx, x, hy - 8, x - 8, hy + 28, 6); line(ctx, x - 8, hy + 28, x + 8, hy + 28, 6)
    # Mund (Lippenstift)
    my = hy + 72
    if mouth > 0.08:
        ctx.new_path(); ctx.save(); ctx.translate(x, my + 8 * mouth); ctx.scale(1, 0.35 + 0.85 * mouth)
        ctx.arc(0, 0, 24, 0, 2 * math.pi); ctx.restore(); rgb(ctx, "#b71c1c"); ctx.fill()
    else:
        sm = 8 if emo == "smile" else -8
        rgb(ctx, "#b71c1c"); ctx.set_line_width(10); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.move_to(x - 22, my + 4); ctx.curve_to(x - 8, my + 4 + sm, x + 8, my + 4 + sm, x + 22, my + 4); ctx.stroke()
    if scene == "bahn":  # Dienstmütze
        rrect(ctx, x - 100, hy - 150, 200, 62, 14); rgb(ctx, "#c62828"); ctx.fill_preserve(); rgb(ctx, "#111"); ctx.set_line_width(6); ctx.stroke()
        rrect(ctx, x - 118, hy - 98, 236, 22, 8); rgb(ctx, "#8e0000"); ctx.fill()
    return hy, stamp


def desk_and_props(ctx, hy, stamp, scene="amt"):
    # Tisch vorne
    rrect(ctx, 500, 1010, 640, 62, 14); rgb(ctx, "#8d6e63"); ctx.fill_preserve(); rgb(ctx, "#111"); ctx.set_line_width(6); ctx.stroke()
    ctx.rectangle(515, 1072, 570, 420); rgb(ctx, "#6d4c41"); ctx.fill_preserve(); rgb(ctx, "#111"); ctx.stroke()
    rrect(ctx, 650, 1150, 260, 90, 10); rgb(ctx, "#ffffff"); ctx.fill()
    center_text(ctx, "SERVICE" if scene == "bahn" else "ANTRAG", 780, 1210, 46, "#8e2a3a")
    # Aktenstapel
    for i in range(5):
        rrect(ctx, 580 + (i % 2) * 8, 990 - i * 16, 190, 16, 3); rgb(ctx, "#fff8e1" if i % 2 else "#ffecb3"); ctx.fill_preserve()
        rgb(ctx, "#111"); ctx.set_line_width(3); ctx.stroke()
    # Stempel (schlägt am Zeilenanfang zu)
    sy = 940 + 70 * stamp
    line(ctx, 930, sy - 40, 930, sy + 20, 26, "#3e2723")
    rrect(ctx, 898, sy + 18, 64, 28, 6); rgb(ctx, "#c62828"); ctx.fill()
    circle(ctx, 930, sy - 52, 18, "#f5d6b0", "#111", 5)


def wrap(ctx, text, maxw, size):
    font(ctx, size); words, rows, cur = text.split(), [], []
    for w in words:
        trial = " ".join(cur + [w])
        if ctx.text_extents(trial).width > maxw and cur:
            rows.append(cur); cur = [w]
        else:
            cur.append(w)
    rows.append(cur)
    return rows


def title_plate(ctx, title):
    rows = wrap(ctx, title, 820, 62)
    h = 40 + 78 * len(rows)
    rrect(ctx, 90, 130, 900, h, 30); rgb(ctx, "#ffffff"); ctx.fill_preserve(); rgb(ctx, "#111"); ctx.set_line_width(7); ctx.stroke()
    for i, r in enumerate(rows):
        center_text(ctx, " ".join(r), 540, 130 + 86 + 78 * i, 62, "#111111")


def subtitles(ctx, ln, t):
    sub = ln["sub"]; rows = wrap(ctx, sub, 940, 60)
    words = sub.split(); lens = np.array([len(w) + 1 for w in words], float)
    bounds = ln["t0"] + (ln["t1"] - ln["t0"]) * np.cumsum(lens) / lens.sum()
    active = int(np.searchsorted(bounds, t))
    y0 = 1560 - 76 * (len(rows) - 1) / 2
    wi = 0
    for ri, r in enumerate(rows):
        font(ctx, 60)
        widths = [ctx.text_extents(w + " ").x_advance for w in r]
        x = 540 - sum(widths) / 2
        y = y0 + ri * 78
        for w, wd in zip(r, widths):
            if wi == active:
                rrect(ctx, x - 8, y - 56, wd + 4, 74, 14); rgb(ctx, "#ffd600"); ctx.fill()
            font(ctx, 60)
            ctx.move_to(x, y); ctx.text_path(w)
            rgb(ctx, "#000000"); ctx.set_line_width(12); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke_preserve()
            rgb(ctx, "#111111" if wi == active else "#ffffff"); ctx.fill()
            x += wd; wi += 1


def render(ep, out):
    tl, audio = build_audio(ep["lines"], os.path.join(os.path.dirname(os.path.abspath(out)), "_work"))
    total = len(audio) / SR
    wav = os.path.join(os.path.dirname(os.path.abspath(out)), "_work", "full.wav")
    with wave.open(wav, "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "veryfast",
                           "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", out],
                          stdin=subprocess.PIPE)
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); ctx = cairo.Context(surf)
    ctx.set_antialias(cairo.ANTIALIAS_BEST)
    for fr in range(int(total * FPS)):
        t = fr / FPS
        cur = next((ln for ln in tl if ln["t0"] <= t <= ln["t1"]), None)
        mo = mouth_open(tl, t)
        who = cur["c"] if cur else None
        # Emotion: die der letzten gestarteten Zeile je Figur
        emo = {"K": "neutral", "A": "bored"}
        for ln in tl:
            if ln["t0"] <= t + 0.05:
                emo[ln["c"]] = ln.get("emo", emo[ln["c"]])
        stamp = 0.0
        for ln in tl:
            if ln["c"] == "A" and 0 <= t - ln["t0"] < 0.3:
                stamp = max(stamp, 1 - abs((t - ln["t0"]) - 0.15) / 0.15)
        sc = ep.get("scene", "amt")
        background(ctx, sc)
        klaus(ctx, 270, 640, mo if who == "K" else 0, emo["K"], t, who == "K")
        ahy, _ = amtmann(ctx, 790, 760, mo if who == "A" else 0, emo["A"], t, who == "A", stamp, sc)
        desk_and_props(ctx, ahy, stamp, sc)
        title_plate(ctx, ep["title"])
        if cur:
            subtitles(ctx, cur, t)
        ff.stdin.write(surf.get_data())
    ff.stdin.close(); ff.wait()
    print(f"fertig: {out}  ({total:.1f}s)")


if __name__ == "__main__":
    ep = json.load(open(sys.argv[1], encoding="utf-8"))
    render(ep, sys.argv[2])
