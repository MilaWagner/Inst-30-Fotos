# -*- coding: utf-8 -*-
FAST = True
END_CARD = False
TITLE1 = "Julius Cäsar"
TITLE2 = "Gruppenchat"
CHANNEL = "Julius Cäsar Gruppenchat"
OUTNAME = "PILOT_caesar_DE"
SFXDIR = "sfx_caesar"
SFX_FOR = {"laugh": ["l1.mp3", "l3.mp3"], "skull": ["l2.mp3", "l3.mp3"], "cry": ["sigh.mp3"], "think": ["grunt.mp3"], "neutral": ["grunt.mp3"]}

USERS = {
    "CA": ("Cäsar", (230, 90, 90), "CA", "rom"),
    "GA": ("Gallien", (110, 140, 255), "GA", "fr"),
    "SE": ("Senat", (200, 150, 255), "SE", "sen"),
}

S = [
 ("d", "", "58 v. Chr."),
 ("m", "CA", "Gallien, ich bin nur kurz zu Besuch."),
 ("m", "GA", "Wie lange?"),
 ("m", "CA", "Acht Jahre.", [("laugh", 612)]),
 ("d", "", "49 v. Chr."),
 ("m", "SE", "Cäsar, entlasse dein Heer. Sofort."),
 ("m", "CA", "Klar. Ich muss nur noch kurz über den Rubikon.", [("skull", 874), ("laugh", 203)]),
 ("s", "", "Mit Truppen den Rubikon zu überqueren, war Hochverrat. Es begann ein Bürgerkrieg."),
 ("d", "", "15. März 44 v. Chr."),
 ("m", "CA", "Warum seid ihr heute alle so nett zu mir?"),
 ("m", "SE", "Wir wollten nur kurz reden.", [("cry", 1480)]),
 ("s", "", "Antiken Berichten zufolge töteten Verschwörer Cäsar im Senat mit 23 Stichen."),
]
