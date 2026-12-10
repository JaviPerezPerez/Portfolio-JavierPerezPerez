"""Barril de taberna: duelas abombadas, aros de hierro remachados y tapa de tablas."""
import math

from lib.core import box, cyl, join, lathe, palette, torus


def build():
    m = palette()
    H = 0.88

    # perfil abombado (radio, altura)
    prof = []
    for i in range(11):
        t = i / 10
        y = t * H
        r = 0.36 + 0.07 * math.sin(math.pi * t)
        prof.append((r, y))
    body = lathe("staves", prof, mat=m["wood_v"], seg=18, cap_top=False, wobble=0.012, seed=3)

    # tapa ligeramente hundida y su borde
    lid = cyl("lid", 0.35, 0.03, loc=(0, H - 0.04, 0), mat=m["wood_light"], seg=18, bev=0.005)
    rim = torus("rim", 0.36, 0.022, loc=(0, H - 0.005, 0), mat=m["wood"], seg=18, rseg=6)
    # tablas de la tapa
    planks = [box(f"lidplank{i}", (0.66 - abs(i) * 0.12, 0.012, 0.11), loc=(0, H - 0.02, i * 0.115), mat=m["wood_light"], bev=0.004) for i in range(-2, 3)]

    # aros de hierro con remaches
    parts = [body, lid, rim, *planks]
    for k, t in enumerate((0.08, 0.3, 0.7, 0.92)):
        y = t * H
        r = 0.36 + 0.07 * math.sin(math.pi * t) + 0.012
        parts.append(torus(f"hoop{k}", r, 0.02, loc=(0, y, 0), mat=m["iron"], seg=24, rseg=6))
        for j in range(6):
            a = 2 * math.pi * j / 6 + k
            parts.append(cyl(f"rivet{k}{j}", 0.012, 0.012, loc=(math.cos(a) * (r + 0.015), y, math.sin(a) * (r + 0.015)), rot=(0, 0, math.pi / 2), mat=m["gold"], seg=6, bev=0))

    return [join(parts, "Barrel")], 1024
