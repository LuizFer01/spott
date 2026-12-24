"""Gera a textura de desgaste dos botões: riscos finos e pontinhos, bem leves.
Uma versão clara (para botões escuros e coloridos) e uma escura (para botões brancos)."""
import random, math, pathlib
W, H = 260, 64
def textura(cor, semente, forca=1.0):
    random.seed(semente)
    el = []
    for _ in range(22):  # riscos
        x, y = random.uniform(0, W), random.uniform(0, H)
        ang = math.radians(random.choice((random.uniform(-25, 25), random.uniform(150, 210), random.uniform(30, 60))))
        L = random.uniform(6, 34)
        x2, y2 = x + L * math.cos(ang), y + L * math.sin(ang)
        cx, cy = (x + x2) / 2 + random.uniform(-2, 2), (y + y2) / 2 + random.uniform(-2, 2)
        el.append('<path d="M%.1f %.1fQ%.1f %.1f %.1f %.1f" stroke="%s" stroke-width="%.2f" stroke-opacity="%.2f" fill="none" stroke-linecap="round"/>'
                  % (x, y, cx, cy, x2, y2, cor, random.uniform(.35, .9), min(1, random.uniform(.05, .14) * forca)))
    for _ in range(40):  # pontinhos de desgaste
        el.append('<circle cx="%.1f" cy="%.1f" r="%.2f" fill="%s" fill-opacity="%.2f"/>' % (random.uniform(0, W), random.uniform(0, H), random.uniform(.3, .9), cor, min(1, random.uniform(.04, .12) * forca)))
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">%s</svg>' % (W, H, W, H, "".join(el))
pasta = pathlib.Path(__file__).parent / "site" / "img"
(pasta / "desgaste.svg").write_text(textura("#FFFFFF", 11), encoding="utf-8")
(pasta / "desgaste-escuro.svg").write_text(textura("#000000", 23), encoding="utf-8")
# versão mais marcada para os botões brancos dos planos
(pasta / "desgaste-forte.svg").write_text(textura("#000000", 31, 2.1), encoding="utf-8")
print("ok")
