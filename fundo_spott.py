"""Gera o fundo da página do Spott: retícula de quadrinho (pontos e listras),
com blocos deslocados como impressão "quebrada", em preto e branco. Estático."""
import math, random, pathlib
random.seed(7)
W, H = 480, 620
el = []
# listras diagonais (canto esquerdo de baixo)
for i in range(-40, 60):
    x = i * 9
    el.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#fff" stroke-width="2.2" opacity=".55"/>' % (x, H, x + 260, H - 260))
el.insert(0, '<clipPath id="c1"><polygon points="0,%d 0,%d 300,%d"/></clipPath>' % (H - 330, H, H))
listras = el[0] + '<g clip-path="url(#c1)">' + "".join(el[1:]) + "</g>"
# retícula de pontos: maior no canto de cima à direita, some em direção ao centro
pontos = []
for y in range(0, H, 11):
    for x in range(0, W, 11):
        dx, dy = (W - x) / W, y / H
        f = max(0, 1 - math.hypot(dx * 1.1, dy * 1.25))
        r = 4.6 * f
        if r > .5:
            pontos.append('<circle cx="%d" cy="%d" r="%.2f"/>' % (x + (5 if (y // 11) % 2 else 0), y, r))
dots = '<g fill="#fff">' + "".join(pontos) + "</g>"
# cópia deslocada (impressão fora de registro), recortada em faixas
faixas = "".join('<rect x="0" y="%d" width="%d" height="%d"/>' % (y, W, h) for y, h in ((40, 26), (118, 14), (190, 34), (300, 10)))
desloc = '<clipPath id="c2">%s</clipPath><g clip-path="url(#c2)" transform="translate(7 3)" fill="#9aa0a6" opacity=".7">%s</g>' % (faixas, "".join(pontos))
# blocos de pixel "quebrado"
blocos = []
for _ in range(26):
    x, y = random.randrange(0, W, 8), random.randrange(0, H, 8)
    w, h = random.choice((8, 16, 24, 40, 64)), random.choice((4, 8, 8, 16))
    blocos.append('<rect x="%d" y="%d" width="%d" height="%d" fill="#fff" opacity="%.2f"/>' % (x, y, w, h, random.choice((.08, .12, .18, .25))))
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" preserveAspectRatio="xMidYMid slice">%s%s%s%s</svg>' % (W, H, listras, dots, desloc, "".join(blocos))
pathlib.Path(__file__).with_name("site").joinpath("img", "fundo-spott.svg").write_text(svg, encoding="utf-8")
print(len(svg), "bytes")
