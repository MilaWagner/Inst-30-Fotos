"""Ольга (enete), ролик №1 «Grundversorgung — переплата за свет». Стиль Ольги (движок olga_magnij),
голос Gemini TTS (Kore, бодрая подача), тайминги слов — faster-whisper.
Факты: Verbraucherzentrale NRW (Sonderverträge «in der Regel günstiger» als Grundversorgung),
vzbv 01/2026 (beim Wechsel «mehr als ein Viertel» der Energiekosten sparen — «könnten»),
Verbraucherzentrale: bei Preiserhöhung Sonderkündigungsrecht.
Запуск: OLGA_SP=... python3 -I olga_strom.py [prev|all]"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
import olga_magnij as O
import gemini_tts as G
E = O.E

SP, OUT = O.SP, O.OUT
E.HANDLE = "Ольга Zorn · свет, газ, интернет"
VOICE = os.environ.get("OLGA_VOICE", "Kore")
STYLE = ("Говори бодро и уверенно, в темпе живого разговора, без растягивания слов, "
         "как подруга, которая делится полезным советом. Немецкие слова произноси по-немецки: ")

TEXT = ("Ты до сих пор платишь за свет по Grundversorgung? Скорее всего, именно поэтому ты переплачиваешь. "
        "Grundversorgung — это базовый тариф. В него попадаешь автоматически, если сама не выбрала поставщика. "
        "По данным Verbraucherzentrale, обычные договоры с поставщиком, как правило, дешевле. "
        "А союз потребителей считает, что при переходе можно сэкономить больше четверти расходов на энергию. "
        "Как проверить? Открой последний счёт за свет. Если там написано Grundversorgung, пора сравнить. "
        "И ещё: если поставщик поднял цену, у тебя есть право расторгнуть договор. "
        "Не хочешь разбираться сама? Напиши мне слово ЧЕК и пришли фото счёта. "
        "Я бесплатно посчитаю, можно ли платить меньше.")
TEXT_VOICE = (TEXT.replace("ЧЕК", "чек").replace(" — ", " - ")
              .replace("Grundversorgung", "Грундферзо́ргунг").replace("Verbraucherzentrale", "Фербра́ухерцентра́ле"))  # вариант B: кириллица с ударениями

RED = (196, 72, 62)
def bill_layer(lt, mark=True):
    """Рисованный счёт за свет: строка «Tarif: Grundversorgung» обводится красным маркером."""
    W_, H_ = 640, 760; im = Image.new("RGBA", (W_, H_), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 20, W_ - 20, H_ - 20), 34, fill=(255, 253, 248, 255), outline=E.CARD_DARK + (255,), width=6)
    d.text((70, 95), "Stromrechnung", font=E.HB(48), fill=E.INK, anchor="lm")
    bx, by = W_ - 110, 95
    d.ellipse((bx - 42, by - 42, bx + 42, by + 42), fill=(247, 200, 120, 255))                  # лампочка
    d.rounded_rectangle((bx - 18, by + 34, bx + 18, by + 62), 6, fill=E.CARD_DARK + (255,))
    for i, w in enumerate((420, 360, 470)):
        d.rounded_rectangle((70, 170 + i * 46, 70 + w, 190 + i * 46), 10, fill=(225, 218, 205, 255))
    d.text((70, 360), "Tarif:", font=E.HB(40), fill=E.INK, anchor="lm")
    d.text((70, 420), "Grundversorgung", font=E.HB(52), fill=RED, anchor="lm")
    if mark:
        k = max(0.0, min(1.0, (lt - 0.6) / 0.9))
        if k > 0:
            d.arc((40, 365, 600, 475), 200, 200 + 340 * k, fill=RED + (255,), width=9)
    for i, w in enumerate((380, 300)):
        d.rounded_rectangle((70, 500 + i * 46, 70 + w, 520 + i * 46), 10, fill=(225, 218, 205, 255))
    d.line((70, 615, W_ - 70, 615), fill=E.CARD_DARK + (255,), width=4)
    d.text((70, 670), "Gesamt", font=E.HB(40), fill=E.INK, anchor="lm")
    pul = 1 + 0.04 * math.sin(lt * 5)
    d.text((W_ - 70, 670), "€ € €", font=E.HB(int(52 * pul)), fill=RED, anchor="rm")
    return E.shadow_wrap(im, 24, 18, 80)

class StromVideo(O.OlgaVideo):
    def draw_el(self, f, el, lt, sdur, bg):
        if el["k"] == "bill":
            kk = E.back((lt - 0.15 - el.get("at", 0.0)) / 0.5)
            if kk > 0.02:
                E.put(f, bill_layer(lt, el.get("mark", True)), el.get("x", 540), el.get("y", 1050) + math.sin(lt * 2.2) * 6,
                      kk * el.get("s", 1.0), angle=el.get("ang", 0))
            return
        return super().draw_el(f, el, lt, sdur, bg)

H = lambda *l: [list(x) for x in l]
B, C = "brown", "cream"
SCENES = [
 dict(sents=(0, 2), bg=B, head=H([("Платишь по ", 0)], [("Grundversorgung?", 1)]), hsize=96,
      els=[{"k": "bill", "y": 1060, "s": 0.95, "ang": -3}]),
 dict(sents=(2, 4), bg=C, head=H([("Что это ", 0), ("такое", 1)]),
      els=[{"k": "pills", "items": ["базовый тариф", "попадаешь автоматически", "если не выбрала сама"], "x": 540, "y": 760, "step": 150, "size": 50, "at": 0.05, "gap": 0.7}]),
 dict(sents=(4, 6), bg=B, head=H([("Обычно ", 0), ("дешевле", 1)]),
      els=[{"k": "bars", "rows": [("Grundversorgung", 1.0, False), ("договор с поставщиком", 0.72, True)], "y": 760},
           {"k": "pills", "items": ["по данным Verbraucherzentrale"], "x": 540, "y": 1290, "size": 40, "at": 0.6}]),
 dict(sents=(6, 9), bg=C, head=H([("Как ", 0), ("проверить", 1)]),
      els=[{"k": "steps", "items": ["открой счёт за свет", "ищи: Grundversorgung", "сравни тарифы"], "y": 700, "at": 0.0, "gap": 0.9}]),
 dict(sents=(9, 10), bg=B, head=H([("Цену ", 0), ("подняли?", 1)]),
      els=[{"k": "cards2", "a": ("цена ↑", "письмо"), "b": ("право", "расторгнуть"), "y": 860, "at": 0.1}]),
 dict(sents=(10, 13), bg=C, head=H([("Напиши ", 0), ("ЧЕК", 1)]),
      els=[{"k": "msg", "word": "ЧЕК", "y": 760, "at": 0.15}, {"k": "bill", "y": 1200, "s": 0.62, "ang": 4, "at": 0.8, "mark": False}]),
]

def gemini_voice(path):
    if not os.path.exists(path):
        G.tts(TEXT_VOICE, path, VOICE, STYLE)
    return path

def make():
    a = gemini_voice(SP + f"audio/olga_strom_{VOICE}_B.wav")
    O.WORDS = O.whisper_words(a, a.replace(".wav", "_words.json"))
    return StromVideo(0, TEXT, a, SCENES, OUT + "olga_strom.mp4")

def cover(path_png):
    if O.DECOR is None: O.DECOR = O._decor()
    f = Image.new("RGBA", (E.W, E.H), E.BG["cream"] + (255,))
    f.alpha_composite(E.avatar(), (88, 300))
    ImageDraw.Draw(f).text((200, 348), E.HANDLE, font=E.HB(40), fill=E.INK, anchor="lm")
    y = 560
    for line in [[("Переплачиваешь ", 0)], [("за ", 0), ("свет?", 1)]]:
        x = 88; d = ImageDraw.Draw(f)
        for txt, it in line:
            fnt = E.HI(124) if it else E.HB(124)
            d.text((x, y), txt, font=fnt, fill=E.ITAL["cream"] if it else E.INK, anchor="ls"); x += E.text_w(txt, fnt)
        y += 145
    E.put(f, bill_layer(2.0), 540, 1080, 0.95, angle=-3)
    E.put(f, E.pill_layer("проверь свой счёт", 54, E.CARD_DARK, (255, 252, 247)), 540, 1470, 1.0, angle=-2)
    f.alpha_composite(O.DECOR)
    im = f.convert("RGB"); im.save(path_png); im.save(path_png.replace(".png", ".jpg"), quality=92)
    return path_png

if __name__ == "__main__":
    v = make()
    if len(sys.argv) > 1 and sys.argv[1] == "prev":
        ts = [(v.starts[i] + v.ends[i]) / 2 + 0.4 for i in range(len(v.scenes))]
        v.preview(ts, "strom_prev.jpg"); print([round(x, 1) for x in v.starts], round(v.dur, 1))
    else:
        v.render()
        mus = v.out.replace(".mp4", "_music.mp4"); O.add_music(v, v.out, mus)
        O.with_cover(mus, cover(OUT + "olga_strom_cover.png"), OUT + "olga_strom_final.mp4")
