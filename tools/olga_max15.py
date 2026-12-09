"""Ольга (enete), проба 15 сек на немецком: персонаж Max в квартире, анимация к каждой фразе, график экономии.
Цифра — только vzbv 01/2026: beim Wechsel «mehr als ein Viertel» der Energiekosten (könnten).
Запуск: OLGA_SP=... python3 -I olga_max15.py [prev|all]"""
import os, sys, math, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFilter
import olga_strom as S
O, E, G = S.O, S.E, S.G
SP, OUT = O.SP, O.OUT
O.WHISPER_LANG = "de"
HANDLE = "Olga Zorn · Strom, Gas, Internet"
VOICE = os.environ.get("OLGA_VOICE", "Kore")
STYLE = ("Sprich locker, zügig und selbstbewusst, im Tempo eines echten Gesprächs, ohne Wörter zu dehnen, "
         "wie eine Freundin, die einen nützlichen Tipp gibt: ")
TEXT = ("Das ist Max. Jeden Monat zahlt er brav seinen Strom. Doch er steckt in der Grundversorgung. "
        "Beim Wechsel könnte er mehr als ein Viertel seiner Energiekosten sparen, sagt der Verbraucherzentrale Bundesverband. "
        "Schreib mir CHECK, ich prüfe deine Rechnung kostenlos.")
TEXT_VOICE = TEXT.replace("CHECK", "Check")

W, H, FPS = 1080, 1920, 25
clamp, ease, back = E.clamp, E.ease, E.back
INK, CREAM, BROWN = E.INK, E.BG["cream"], E.BG["brown"]
SAGE, PEACH, RED = O.SAGE, O.PEACH, (196, 72, 62)
GOLD, GOLD_D = (240, 190, 70), (196, 140, 40)
SKIN, HAIR, SWEATER, PANTS = (241, 201, 168), (96, 64, 44), (214, 150, 82), (62, 72, 96)
PX, PY, PW, PH = 60, 440, 960, 980                       # панель-«окно» со сценой

# ---------- персонаж ----------
def max_layer(t, expr="neutral", pose="idle", phone_txt=""):
    L = Image.new("RGBA", (560, 1000), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    d.ellipse((150, 950, 410, 990), fill=(60, 40, 30, 50))
    for x in (195, 285):                                                     # ноги
        d.rounded_rectangle((x, 640, x + 80, 950), 30, fill=PANTS)
        d.rounded_rectangle((x - 14, 925, x + 92, 968), 20, fill=(45, 40, 40))
    d.rounded_rectangle((150, 380, 410, 690), 80, fill=SWEATER)              # туловище
    d.rectangle((255, 330, 305, 400), fill=SKIN)
    def arm(p0, p1, item=None):
        d.line((p0, p1), fill=SWEATER, width=58, joint="curve")
        d.ellipse((p0[0] - 29, p0[1] - 29, p0[0] + 29, p0[1] + 29), fill=SWEATER)
        d.ellipse((p1[0] - 26, p1[1] - 26, p1[0] + 26, p1[1] + 26), fill=SKIN)
    arm((175, 440), (130, 660))                                              # левая рука опущена
    if pose == "pay":
        arm((385, 440), (470, 560)); d.rounded_rectangle((440, 520, 540, 590), 12, fill=(120, 80, 50))
        d.rectangle((440, 540, 540, 552), fill=(90, 60, 38))
    elif pose == "phone":
        arm((385, 440), (440, 330)); d.rounded_rectangle((420, 200, 500, 340), 14, fill=INK)
        d.rounded_rectangle((428, 210, 492, 330), 10, fill=(200, 230, 215))
    elif pose == "shock":
        arm((385, 440), (455, 330))
    else:
        arm((385, 440), (430, 660))
    cx, cy = 280, 225                                                        # голова
    d.ellipse((cx - 128, cy - 12, cx - 98, cy + 40), fill=SKIN); d.ellipse((cx + 98, cy - 12, cx + 128, cy + 40), fill=SKIN)
    d.ellipse((cx - 112, cy - 120, cx + 112, cy + 120), fill=SKIN)
    d.chord((cx - 118, cy - 132, cx + 118, cy + 60), 180, 360, fill=HAIR)
    d.ellipse((cx - 60, cy - 128, cx + 90, cy - 50), fill=HAIR)
    blink = (t % 3.3) < 0.12
    ey = cy + 15
    for ex in (cx - 42, cx + 42):
        if blink: d.line((ex - 12, ey, ex + 12, ey), fill=INK, width=5)
        else: d.ellipse((ex - 11, ey - 13, ex + 11, ey + 13), fill=INK); d.ellipse((ex - 4, ey - 8, ex + 2, ey - 2), fill=(255, 255, 255))
    if expr == "worried":
        d.line((cx - 62, ey - 40, cx - 24, ey - 30), fill=HAIR, width=8); d.line((cx + 24, ey - 30, cx + 62, ey - 40), fill=HAIR, width=8)
        d.arc((cx - 30, cy + 60, cx + 30, cy + 100), 200, 340, fill=INK, width=7)
        s = 0.5 + 0.5 * math.sin(t * 6)                                       # капля пота
        d.ellipse((cx + 92, cy - 40 + s * 8, cx + 112, cy - 12 + s * 8), fill=(140, 190, 230))
    elif expr == "shock":
        d.line((cx - 60, ey - 44, cx - 24, ey - 40), fill=HAIR, width=8); d.line((cx + 24, ey - 40, cx + 60, ey - 44), fill=HAIR, width=8)
        d.ellipse((cx - 18, cy + 58, cx + 18, cy + 100), fill=INK)
    else:
        d.line((cx - 60, ey - 38, cx - 24, ey - 40), fill=HAIR, width=8); d.line((cx + 24, ey - 40, cx + 60, ey - 38), fill=HAIR, width=8)
        big = expr == "happy"
        d.chord((cx - 36, cy + 48, cx + 36, cy + (104 if big else 88)), 0, 180, fill=INK if big else None, outline=INK, width=6)
    d.ellipse((cx - 85, cy + 40, cx - 55, cy + 62), fill=(240, 160, 150)); d.ellipse((cx + 55, cy + 40, cx + 85, cy + 62), fill=(240, 160, 150))
    return L

# ---------- квартира ----------
def room_base():
    R = Image.new("RGBA", (PW, PH), (238, 222, 205, 255)); d = ImageDraw.Draw(R)
    for x in range(0, PW, 90): d.line((x, 0, x, 720), fill=(232, 214, 196), width=3)          # обои
    d.rectangle((0, 720, PW, PH), fill=(196, 150, 110))                                          # пол
    for x in range(-200, PW, 140): d.line((x, 720, x + 160, PH), fill=(184, 138, 98), width=4)
    d.rectangle((0, 712, PW, 728), fill=(170, 120, 85))
    d.rounded_rectangle((70, 140, 360, 470), 18, fill=(250, 246, 240))                          # окно
    d.rounded_rectangle((90, 160, 340, 450), 10, fill=(178, 214, 236))
    d.ellipse((250, 190, 310, 250), fill=(252, 226, 150))
    d.line((215, 160, 215, 450), fill=(250, 246, 240), width=12); d.line((90, 305, 340, 305), fill=(250, 246, 240), width=12)
    d.rounded_rectangle((50, 600, 400, 780), 40, fill=SAGE)                                      # диван
    d.rounded_rectangle((70, 540, 380, 640), 36, fill=(140, 166, 124))
    d.rectangle((80, 780, 100, 820), fill=(90, 70, 50)); d.rectangle((350, 780, 370, 820), fill=(90, 70, 50))
    d.rectangle((840, 560, 900, 720), fill=(170, 110, 80)); d.polygon([(830, 560), (910, 560), (900, 600), (840, 600)], fill=(150, 95, 70))
    for a in range(-60, 61, 30):                                                                 # растение
        r = math.radians(a - 90); d.ellipse((870 + 90 * math.cos(r) - 28, 500 + 90 * math.sin(r) - 50, 870 + 90 * math.cos(r) + 28, 500 + 90 * math.sin(r) + 50), fill=(110, 150, 100))
    d.rounded_rectangle((700, 200, 880, 420), 16, fill=(250, 250, 248), outline=(120, 120, 120), width=5)   # Stromzähler
    d.rounded_rectangle((725, 235, 855, 295), 8, fill=INK)
    d.text((790, 380), "kWh", font=E.HB(36), fill=INK, anchor="mm")
    d.line((480, 0, 480, 120), fill=(80, 70, 60), width=5)                                       # лампа
    d.polygon([(420, 120), (540, 120), (510, 70), (450, 70)], fill=(214, 120, 90))
    return R

def coin(size=70):
    c = Image.new("RGBA", (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.ellipse((0, 0, size - 1, size - 1), fill=GOLD_D); d.ellipse((5, 5, size - 6, size - 6), fill=GOLD)
    d.text((size / 2, size / 2 + 2), "€", font=E.HB(int(size * 0.55)), fill=GOLD_D, anchor="mm"); return c

MONTHS = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"]

def panel_mask():
    m = Image.new("L", (PW, PH), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, PW - 1, PH - 1), 48, fill=255); return m

# ---------- кадры по сценам ----------
class Max15:
    def __init__(self, audio):
        self.audio = audio
        self.dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio]))
        O.WORDS = O.whisper_words(audio, audio.replace(".wav", "_words.json"))
        self.words = TEXT.split()
        self.wt = O._align(0, self.words, [(0, 0.2), (self.dur - 0.2, self.dur)])
        self.room = room_base(); self.mask = panel_mask(); self.coin = coin(); self.decor = O._decor()
        T = self.at
        self.tA, self.tMonat, self.tB, self.tC, self.tViertel, self.tVZ, self.tD, self.tFrei = (
            0.0, T("Jeden"), T("Doch"), T("Beim"), T("Viertel"), T("sagt"), T("Schreib"), T("kostenlos."))
        self.total = self.dur + 0.4
        self.lines = self._lines()

    def at(self, w):
        return self.wt[self.words.index(w)][0]

    def _lines(self):
        out, cur = [], []
        for i, w in enumerate(self.words):
            cur.append(i)
            if len(" ".join(self.words[j] for j in cur)) > 20 or w[-1] in ".?!,":
                out.append(cur); cur = []
        if cur: out.append(cur)
        return out

    # --- сцена A: квартира, Max платит каждый месяц ---
    def scene_room(self, t, expr, pose, pay=False):
        P = self.room.copy(); d = ImageDraw.Draw(P)
        glow = Image.new("RGBA", (PW, PH), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
        fl = 1.0
        if pay: fl = 0.75 + 0.25 * abs(math.sin((t - self.tMonat) * 7))
        gd.ellipse((380, 60, 580, 260), fill=(255, 230, 150, int(150 * fl))); P.alpha_composite(glow.filter(ImageFilter.GaussianBlur(40)))
        d.ellipse((462, 112, 498, 148), fill=(255, 236, 160))
        if pay and t >= self.tMonat:                                               # платежи: каждые 0.32 с месяц и монета
            k = (t - self.tMonat) / 0.32; m = min(int(k), 11)
            cal = E.rrect((170, 170), 24, (255, 255, 255, 255)); cd = ImageDraw.Draw(cal)
            cd.rounded_rectangle((0, 0, 169, 52), 24, fill=RED + (255,)); cd.rectangle((0, 28, 169, 52), fill=RED + (255,))
            cd.text((85, 110), MONTHS[m], font=E.HB(58), fill=INK, anchor="mm")
            E.put(P, E.shadow_wrap(cal, 12, 8, 60), 440, 340, 1.0 + 0.08 * (1 - (k % 1)))
            for j in range(max(0, int(k) - 2), int(k) + 1):                          # монеты летят из кошелька в счётчик
                u = clamp(k - j)
                x0, y0, x1, y1 = 800, 600, 790, 265
                x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u - 220 * math.sin(math.pi * u)
                if u < 1: E.put(P, self.coin, x, y, 1.0 - 0.3 * u)
            ImageDraw.Draw(P).text((790, 265), "€" * min(3, 1 + int(k) // 4), font=E.HB(44), fill=(255, 210, 90), anchor="mm")
        else:
            d.text((790, 265), "€", font=E.HB(44), fill=(255, 210, 90), anchor="mm")
        mx = 640 if pose != "phone" else 330
        bob = math.sin(t * 2.4) * 6
        E.put(P, max_layer(t, expr, pose), mx, 560 + bob, 0.78)
        return P

    def scene_bill(self, t):
        P = self.scene_room(t, "shock", "shock")
        k = ease((t - self.tB) / 0.4)
        dim = Image.new("RGBA", (PW, PH), (40, 30, 24, int(120 * k))); P.alpha_composite(dim)
        lt = (t - self.tB) * 1.4
        E.put(P, S.bill_layer(lt, True), PW / 2, PH / 2 + 30 + (1 - k) * 600, 1.05, angle=-3)
        if t > self.tB + 0.9:                                                       # стрелка + «zu teuer»
            q = back((t - self.tB - 0.9) / 0.4)
            E.put(P, E.pill_layer("zu teuer?", 54, RED, (255, 250, 245)), PW / 2 + 200, 150, q, angle=6)
        return P

    def scene_chart(self, t):
        P = Image.new("RGBA", (PW, PH), (250, 245, 237, 255)); d = ImageDraw.Draw(P)
        base, top = 800, 380; hmax = base - top
        d.line((80, base, PW - 80, base), fill=INK, width=5)
        g1 = ease((t - self.tC) / 0.5)
        x1, x2, bw = 230, 590, 220
        h1 = hmax * g1
        d.rounded_rectangle((x1 - bw / 2, base - h1, x1 + bw / 2, base), 26, fill=RED)
        d.text((x1, base + 50), "Grundversorgung", font=E.HB(40), fill=INK, anchor="mm")
        if g1 > 0.9: d.text((x1, base - h1 - 45), "100 %", font=E.HB(52), fill=INK, anchor="mm")
        g2 = ease((t - self.tC - 0.35) / 0.5)
        if g2 > 0:
            cut = ease((t - self.tViertel + 0.15) / 0.6)                         # «больше четверти» отрезается
            frac = 1.0 - 0.27 * cut
            h2 = hmax * g2 * frac
            d.rounded_rectangle((x2 - bw / 2, base - h2, x2 + bw / 2, base), 26, fill=SAGE)
            d.text((x2, base + 50), "nach Wechsel", font=E.HB(40), fill=INK, anchor="mm")
            if cut > 0:
                ytop = base - hmax
                for yy in range(int(ytop), int(base - h2), 24):                      # пунктир «было»
                    d.line((x2 - bw / 2, yy, x2 - bw / 2, yy + 12), fill=(150, 150, 150), width=4)
                    d.line((x2 + bw / 2, yy, x2 + bw / 2, yy + 12), fill=(150, 150, 150), width=4)
                d.line((x2 - bw / 2, ytop, x2 + bw / 2, ytop), fill=(150, 150, 150), width=4)
                for j in range(5):                                                   # отрезанный кусок превращается в монеты
                    u = clamp((t - self.tViertel - 0.2 - j * 0.12) / 0.8)
                    if 0 < u < 1:
                        E.put(P, self.coin, x2 - 80 + j * 40, ytop + 60 - 260 * math.sin(math.pi * u * 0.5) + 400 * u * u, 1.0, alpha=1 - u * 0.6)
                n = int(round(25 * ease((t - self.tViertel) / 0.7)))
                lab = E.HI(120)
                d.text((PW / 2, 120), f"mehr als {n} %", font=lab, fill=SAGE if n == 25 else INK, anchor="mm")
                d.text((PW / 2, 215), "Ersparnis möglich", font=E.HB(42), fill=(110, 100, 92), anchor="mm")
        if t > self.tVZ - 0.1:
            q = back((t - self.tVZ + 0.1) / 0.4)
            E.put(P, E.pill_layer("Quelle: vzbv, 01/2026", 38, INK, (246, 240, 230)), PW / 2, 930, q)
        m = max_layer(t, "happy" if t > self.tViertel + 0.5 else "neutral", "idle")
        E.put(P, m, 850, 700, 0.42)
        return P

    def scene_check(self, t):
        P = self.scene_room(t, "happy", "phone")
        k = back((t - self.tD) / 0.45)
        ph = E.rrect((380, 640), 50, INK + (255,)); pd = ImageDraw.Draw(ph)
        pd.rounded_rectangle((18, 18, 361, 621), 38, fill=(246, 240, 230))
        pd.text((190, 70), "Olga Zorn", font=E.HB(34), fill=INK, anchor="mm")
        pd.rounded_rectangle((40, 200, 340, 290), 40, fill=(255, 255, 255))
        word = "CHECK"; n = int(clamp((t - self.tD - 0.3) / 0.7) * len(word) + 0.001)
        pd.text((70, 245), word[:n] + ("|" if n < len(word) and (t * 2) % 1 < 0.5 else ""), font=E.HB(52), fill=INK, anchor="lm")
        if t > self.tD + 1.2:
            pd.rounded_rectangle((120, 330, 340, 420), 36, fill=SAGE); pd.text((230, 375), "CHECK", font=E.HB(44), fill=(255, 255, 255), anchor="mm")
            if t > self.tD + 1.6: ph.alpha_composite(S.bill_layer(2.0, False).resize((150, 176)), (190, 430))
        E.put(P, E.shadow_wrap(ph, 20, 14, 80), 700, 520, 0.95 * k, angle=4)
        if t > self.tFrei - 0.05:
            q = back((t - self.tFrei + 0.05) / 0.35)
            st = E.rrect((440, 130), 30, (255, 255, 255, 0)); sd = ImageDraw.Draw(st)
            sd.rounded_rectangle((4, 4, 435, 125), 30, outline=RED + (255,), width=10)
            sd.text((220, 67), "KOSTENLOS", font=E.HB(64), fill=RED, anchor="mm")
            E.put(P, st, PW / 2, 860, 1.6 - 0.6 * q, angle=-10)
        return P

    def headline(self, t):
        if t < self.tMonat: return [("Das ist ", 0), ("Max", 1)]
        if t < self.tB: return [("Zahlt ", 0), ("jeden Monat", 1)]
        if t < self.tC: return [("Aber: ", 0), ("Grundversorgung", 1)]
        if t < self.tD: return [("Wechsel ", 0), ("spart", 1)]
        return [("Schreib ", 0), ("CHECK", 1)]

    def frame(self, t):
        f = Image.new("RGBA", (W, H), CREAM + (255,)); d = ImageDraw.Draw(f)
        f.alpha_composite(E.avatar(), (88, 120)); d.text((200, 168), HANDLE, font=E.HB(34), fill=INK, anchor="lm")
        hl = self.headline(t); x = 88; hs = 100
        wsum = sum(E.text_w(s, E.HI(hs) if it else E.HB(hs)) for s, it in hl)
        while wsum > W - 176: hs -= 4; wsum = sum(E.text_w(s, E.HI(hs) if it else E.HB(hs)) for s, it in hl)
        for s, it in hl:
            fnt = E.HI(hs) if it else E.HB(hs)
            d.text((x, 370), s, font=fnt, fill=E.ITAL["cream"] if it else INK, anchor="ls"); x += E.text_w(s, fnt)
        if t < self.tB: P = self.scene_room(t, "neutral", "pay", pay=True)
        elif t < self.tC: P = self.scene_bill(t)
        elif t < self.tD: P = self.scene_chart(t)
        else: P = self.scene_check(t)
        for cut in (self.tB, self.tC, self.tD):                                     # короткий «пуш» на смене сцен
            if 0 <= t - cut < 0.25:
                s = 1.04 - 0.04 * ease((t - cut) / 0.25); P = P.resize((int(PW * s), int(PH * s))).crop(
                    (int((PW * s - PW) / 2), int((PH * s - PH) / 2), int((PW * s - PW) / 2) + PW, int((PH * s - PH) / 2) + PH))
        P.putalpha(self.mask)
        sh = E.shadow_wrap(P, 26, 18, 80); f.alpha_composite(sh, (PX - 78, PY - 78))
        self.captions(f, t)
        f.alpha_composite(self.decor)
        d = ImageDraw.Draw(f); pr = clamp(t / self.total)
        d.rounded_rectangle((88, 1790, W - 88, 1798), 4, fill=(220, 210, 198)); d.rounded_rectangle((88, 1790, 88 + (W - 176) * pr, 1798), 4, fill=SAGE)
        return f.convert("RGB")

    def captions(self, f, t):
        cur = None
        for li in self.lines:
            if self.wt[li[0]][0] - 0.05 <= t: cur = li
        if cur is None: return
        fnt = E.HB(50); words = [self.words[i] for i in cur]
        tw = sum(E.text_w(w + " ", fnt) for w in words)
        bar = E.rrect((int(tw) + 80, 104), 52, SAGE + (255,)); f.alpha_composite(bar, (int(W / 2 - bar.width / 2), 1560))
        d = ImageDraw.Draw(f); x = W / 2 - tw / 2 + 6
        for i in cur:
            w = self.words[i]; on = self.wt[i][0] <= t
            d.text((x, 1614), w, font=fnt, fill=(255, 255, 255) if on else (205, 220, 196), anchor="lm"); x += E.text_w(w + " ", fnt)

    def preview(self, ts, name):
        ims = [self.frame(t).resize((360, 640)) for t in ts]
        s = Image.new("RGB", (360 * len(ims), 640)); [s.paste(im, (360 * i, 0)) for i, im in enumerate(ims)]
        s.save(SP + name); print(SP + name)

    def render(self, out):
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                              "-i", "-", "-i", self.audio, "-i", O.MUSIC, "-filter_complex",
                              f"[2:a]aloop=loop=-1:size=2e9,atrim=0:{self.total:.2f},volume=0.14,afade=t=out:st={self.total - 1.5:.2f}:d=1.5[m0];"
                              "[1:a]apad,asplit=2[vo][sc];[m0][sc]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=500[m];"
                              "[vo][m]amix=inputs=2:duration=shortest:normalize=0,alimiter=limit=0.95[a]",
                              "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
                              "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
        for i in range(int(self.total * FPS)):
            p.stdin.write(self.frame(i / FPS).tobytes())
        p.stdin.close(); p.wait(); print(out)

def make():
    a = SP + f"audio/olga_max15_{VOICE}.wav"
    if not os.path.exists(a): G.tts(TEXT_VOICE, a, VOICE, STYLE)
    return Max15(a)

if __name__ == "__main__":
    v = make(); print("dur", round(v.dur, 1), [round(x, 2) for x in (v.tMonat, v.tB, v.tC, v.tViertel, v.tD)])
    if len(sys.argv) > 1 and sys.argv[1] == "prev":
        v.preview([0.8, v.tMonat + 1.2, v.tB + 1.2, v.tViertel + 1.0, v.tD + 1.8, v.tFrei + 0.4], "max15_prev.jpg")
    else:
        v.render(OUT + "olga_max15.mp4")
