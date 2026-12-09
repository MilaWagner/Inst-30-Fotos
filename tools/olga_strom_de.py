"""Ольга (enete), ролик №1 «Grundversorgung» — НЕМЕЦКАЯ версия (перевод русского ролика olga_strom.py).
Факты те же: Verbraucherzentrale (Sonderverträge «in der Regel günstiger»), vzbv 01/2026
(«mehr als ein Viertel» der Energiekosten — «könnten»), Sonderkündigungsrecht bei Preiserhöhung.
Запуск: OLGA_SP=... python3 -I olga_strom_de.py [prev|all]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
import olga_strom as S
O, E, G = S.O, S.E, S.G
SP, OUT = O.SP, O.OUT
O.WHISPER_LANG = "de"
E.HANDLE = "Olga Zorn · Strom, Gas, Internet"
VOICE = os.environ.get("OLGA_VOICE", "Kore")
STYLE = ("Sprich locker, zügig und selbstbewusst, im Tempo eines echten Gesprächs, ohne Wörter zu dehnen, "
         "wie eine Freundin, die einen nützlichen Tipp gibt: ")

TEXT = ("Zahlst du für Strom immer noch in der Grundversorgung? Dann zahlst du wahrscheinlich zu viel. "
        "Die Grundversorgung ist der Basistarif. Da landest du automatisch, wenn du selbst keinen Anbieter gewählt hast. "
        "Laut Verbraucherzentrale sind normale Verträge mit einem Anbieter in der Regel günstiger. "
        "Und der Verbraucherzentrale Bundesverband sagt: Beim Wechsel könntest du mehr als ein Viertel deiner Energiekosten sparen. "
        "Wie prüfst du das? Nimm deine letzte Stromrechnung. Steht dort Grundversorgung, solltest du vergleichen. "
        "Und noch etwas: Erhöht dein Anbieter den Preis, hast du ein Sonderkündigungsrecht. "
        "Keine Lust, dich selbst darum zu kümmern? Schreib mir das Wort CHECK und schick mir ein Foto deiner Rechnung. "
        "Ich rechne kostenlos nach, ob du weniger zahlen kannst.")
TEXT_VOICE = TEXT.replace("CHECK", "Check")

H = S.H; B, C = "brown", "cream"
SCENES = [
 dict(sents=(0, 2), bg=B, head=H([("Zahlst du in der ", 0)], [("Grundversorgung?", 1)]), hsize=96,
      els=[{"k": "bill", "y": 1060, "s": 0.95, "ang": -3}]),
 dict(sents=(2, 4), bg=C, head=H([("Was ist ", 0), ("das?", 1)]),
      els=[{"k": "pills", "items": ["Basistarif", "automatisch drin", "wenn du nicht wählst"], "x": 540, "y": 760, "step": 150, "size": 50, "at": 0.05, "gap": 0.7}]),
 dict(sents=(4, 6), bg=B, head=H([("Meist ", 0), ("günstiger", 1)]),
      els=[{"k": "bars", "rows": [("Grundversorgung", 1.0, False), ("Vertrag mit Anbieter", 0.72, True)], "y": 760},
           {"k": "pills", "items": ["laut Verbraucherzentrale"], "x": 540, "y": 1290, "size": 40, "at": 0.6}]),
 dict(sents=(6, 9), bg=C, head=H([("So ", 0), ("prüfst du", 1)]),
      els=[{"k": "steps", "items": ["Stromrechnung öffnen", "suche: Grundversorgung", "Tarife vergleichen"], "y": 700, "at": 0.0, "gap": 0.9}]),
 dict(sents=(9, 10), bg=B, head=H([("Preis ", 0), ("erhöht?", 1)]),
      els=[{"k": "cards2", "a": ("Preis ↑", "Brief"), "b": ("Recht auf", "Kündigung"), "y": 860, "at": 0.1}]),
 dict(sents=(10, 13), bg=C, head=H([("Schreib ", 0), ("CHECK", 1)]),
      els=[{"k": "msg", "word": "CHECK", "y": 760, "at": 0.15}, {"k": "bill", "y": 1200, "s": 0.62, "ang": 4, "at": 0.8, "mark": False}]),
]

def make():
    a = SP + f"audio/olga_strom_de_{VOICE}.wav"
    if not os.path.exists(a): G.tts(TEXT_VOICE, a, VOICE, STYLE)
    O.WORDS = O.whisper_words(a, a.replace(".wav", "_words.json"))
    return S.StromVideo(0, TEXT, a, SCENES, OUT + "olga_strom_de.mp4")

def cover(path_png):
    """Первый кадр ролика (отдельно не отправляется)."""
    if O.DECOR is None: O.DECOR = O._decor()
    f = Image.new("RGBA", (E.W, E.H), E.BG["cream"] + (255,))
    f.alpha_composite(E.avatar(), (88, 300))
    ImageDraw.Draw(f).text((200, 348), E.HANDLE, font=E.HB(40), fill=E.INK, anchor="lm")
    y = 560
    for line in [[("Zu viel ", 0), ("für", 0)], [("Strom ", 0), ("bezahlt?", 1)]]:
        x = 88; d = ImageDraw.Draw(f)
        for txt, it in line:
            fnt = E.HI(124) if it else E.HB(124)
            d.text((x, y), txt, font=fnt, fill=E.ITAL["cream"] if it else E.INK, anchor="ls"); x += E.text_w(txt, fnt)
        y += 145
    E.put(f, S.bill_layer(2.0), 540, 1080, 0.95, angle=-3)
    E.put(f, E.pill_layer("prüf deine Rechnung", 54, E.CARD_DARK, (255, 252, 247)), 540, 1470, 1.0, angle=-2)
    f.alpha_composite(O.DECOR)
    im = f.convert("RGB"); im.save(path_png); return path_png

if __name__ == "__main__":
    v = make()
    if len(sys.argv) > 1 and sys.argv[1] == "prev":
        ts = [(v.starts[i] + v.ends[i]) / 2 + 0.4 for i in range(len(v.scenes))]
        v.preview(ts, "strom_de_prev.jpg"); print([round(x, 1) for x in v.starts], round(v.dur, 1))
    else:
        v.render()
        mus = v.out.replace(".mp4", "_music.mp4"); O.add_music(v, v.out, mus)
        O.with_cover(mus, cover(OUT + "olga_strom_de_cover.png"), OUT + "olga_strom_de_final.mp4")
