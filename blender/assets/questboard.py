"""
Tablón de misiones con tejadillo oriental. Origen: centro inferior, frente a +Z.
Los pergaminos, mapas, lacre e hilo los pone React (src/scene/objects/QuestBoard.tsx):
la zona útil va de x ±0.76, y 0.27 … 1.33, con la madera en z ≈ 0.03.
"""
import math
import random

from lib.core import box, catmull, cyl, group, palette, sphere, torus, tube

PI = math.pi


def build():
    m = palette()
    rnd = random.Random(4)
    parts = [box("backing", (1.6, 1.2, 0.02), loc=(0, 0.8, -0.03), mat=m["dark"], bev=0)]
    # tablas viejas: anchos distintos, alguna partida
    x = -0.79
    i = 0
    while x < 0.77:
        w = min(rnd.uniform(0.15, 0.25), 0.79 - x)
        parts.append(box(f"board{i}", (w - 0.008, 1.18, 0.045), loc=(x + w / 2, 0.8 + rnd.uniform(-0.01, 0.01), rnd.uniform(-0.006, 0.006)), mat=m["wood_v"], bev=0.01, jit=0.005, seed=40 + i))
        for y in (0.33, 1.27):
            parts.append(sphere(f"bn{i}{y}", 0.009, loc=(x + w / 2, y, 0.026), mat=m["iron"], seg=6, rings=4))
        x += w
        i += 1
    # marco: postes de sección rica y largueros con talla de cuerda
    for sx in (-1, 1):
        parts.append(box(f"post{sx}", (0.14, 1.56, 0.13), loc=(sx * 0.86, 0.8, 0.03), mat=m["wood_dark"], bev=0.03, segs=3, jit=0.004, seed=5 + sx))
        parts.append(box(f"foot{sx}", (0.19, 0.12, 0.18), loc=(sx * 0.86, 0.06, 0.03), mat=m["ebony"], bev=0.02))
    for y in (0.2, 1.4):
        parts.append(box(f"rail{y}", (1.74, 0.12, 0.1), loc=(0, y, 0.03), mat=m["wood_dark"], bev=0.025, segs=3, jit=0.004, seed=int(y * 10)))
        for ph in (0, PI):  # trenza tallada
            rope = [(-0.76 + 1.52 * k / 60, y + 0.017 * math.sin(k * 0.75 + ph), 0.086 + 0.012 * math.cos(k * 0.75 + ph)) for k in range(61)]
            parts.append(tube(f"rope{y}{ph}", rope, [0.011] * 61, m["gold"] if ph else m["wood"], seg=5))
    for sx in (-1, 1):
        for y in (0.2, 1.4):
            parts.append(box(f"bracket{sx}{y}", (0.17, 0.15, 0.018), loc=(sx * 0.86, y, 0.1), mat=m["iron"], bev=0.007))
            parts.append(torus(f"brr{sx}{y}", 0.04, 0.008, loc=(sx * 0.86, y, 0.112), rot=(PI / 2, 0, 0), mat=m["gold"], seg=14, rseg=5))
            for q in (-1, 1):
                parts.append(sphere(f"nail{sx}{y}{q}", 0.012, loc=(sx * 0.86 + q * 0.062, y + 0.05, 0.11), mat=m["gold"], seg=6, rings=4))
        # ménsula curva bajo el alero
        c = [p for p, _ in catmull([(sx * 0.86, 1.36, 0.1), (sx * 0.86, 1.46, 0.2), (sx * 0.86, 1.52, 0.36)], 6)]
        parts.append(tube(f"corbel{sx}", c, [0.035, 0.034, 0.032, 0.03, 0.028, 0.026, 0.024], m["ebony"], seg=6))

    # tejadillo de tejas sueltas (en local, luego inclinado)
    roof = [box("slab", (2.0, 0.04, 0.6), loc=(0, 0, 0), mat=m["tile_dark"], bev=0.012)]
    n = 13
    for k in range(n):
        xi = -0.92 + k * 1.84 / (n - 1)
        lift = 0.07 * abs(xi / 0.92) ** 3
        for r in range(3):
            z0 = -0.28 + r * 0.2
            r0 = 0.052 + rnd.uniform(-0.003, 0.004)
            roof.append(tube(f"t{k}{r}", [(xi, 0.03 + lift * r / 3, z0), (xi + rnd.uniform(-0.008, 0.008), 0.045 + lift * (r + 1) / 3, z0 + 0.235)], [r0 * 0.82, r0 * 1.1], m["tile"], seg=8, cap_start=False))
    roof.append(cyl("ridge", 0.06, 2.06, loc=(0, 0.06, -0.29), rot=(0, 0, PI / 2), mat=m["tile"], seg=10, bev=0.006))
    roof.append(box("eave", (2.02, 0.035, 0.035), loc=(0, -0.01, 0.3), mat=m["ebony"], bev=0.008))
    parts.append(group(roof, "roof", loc=(0, 1.64, 0.18), rot=(0.5, 0, 0)))
    for sx in (-1, 1):
        h = [p for p, _ in catmull([(sx * 0.98, 1.6, 0.34), (sx * 1.1, 1.62, 0.38), (sx * 1.19, 1.71, 0.4), (sx * 1.2, 1.82, 0.4)], 8)]
        parts.append(tube(f"horn{sx}", h, [0.05 - 0.005 * k for k in range(9)], m["tile"], seg=7))
        # borla que cuelga del alero
        parts.append(cyl(f"tcord{sx}", 0.004, 0.16, loc=(sx * 1.02, 1.5, 0.42), mat=m["cloth_red"], seg=4, bev=0))
        parts.append(sphere(f"tbead{sx}", 0.02, loc=(sx * 1.02, 1.41, 0.42), mat=m["gold"], seg=8, rings=6))
        parts.append(lathe_tassel(m, f"tass{sx}", (sx * 1.02, 1.25, 0.42)))

    return [group(parts, "QuestBoard")], 2048


def lathe_tassel(m, name, loc):
    from lib.core import lathe

    return lathe(name, [(0.03, 0), (0.027, 0.06), (0.016, 0.13), (0.01, 0.15)], loc=loc, mat=m["cloth_red"], seg=9, wobble=0.12, seed=3)
