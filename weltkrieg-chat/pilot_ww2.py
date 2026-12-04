# -*- coding: utf-8 -*-
FAST = True
END_CARD = False
BATCH = 2
TITLE1 = "Zweiter Weltkrieg"
TITLE2 = "Gruppenchat"
CHANNEL = "Zweiter Weltkrieg Gruppenchat"
OUTNAME = "PILOT_weltkrieg2_DE"

USERS = {
    "DE": ("Deutschland", (230, 90, 90), "DE", "de"),
    "PL": ("Polen", (240, 240, 240), "PL", "pl"),
    "GB": ("Großbritannien", (90, 150, 255), "GB", "gb"),
    "FR": ("Frankreich", (110, 140, 255), "FR", "fr"),
    "SU": ("Sowjetunion", (255, 120, 90), "SU", "su"),
}

S = [
 ("d", "", "23. August 1939"),
 ("m", "SU", "Wollen wir einen Nichtangriffspakt machen?"),
 ("m", "DE", "Gern. Plus ein kleines Geheimprotokoll über Osteuropa.", [("laugh", 482)]),
 ("m", "PL", "Warum steht da mein Name?", [("cry", 1203), ("skull", 356)]),
 ("d", "", "1. September 1939"),
 ("m", "DE", "Polen, ich komme rein. Nur kurz."),
 ("m", "GB", "Zieh sofort ab. Sonst gibt es Konsequenzen."),
 ("m", "DE", "Sonst?", [("skull", 940)]),
 ("d", "", "3. September 1939"),
 ("m", "GB", "Wir sind jetzt im Krieg mit dir."),
 ("m", "FR", "Ich auch. Ich warte aber erst mal hinter meiner Maginot-Linie.", [("laugh", 771), ("think", 64)]),
 ("s", "", "Anfang Oktober 1939 ist Polen besiegt und zwischen dem Deutschen Reich und der Sowjetunion aufgeteilt."),
]
