"""
Farol de piedra pandaren. Origen: base, y=0. Los cristales luminosos (caras a ±0.252
del centro, a 1.15 m) y la luz los pone React.
"""
import math

from lib.core import box, cyl, group, lathe, mat_rock, palette, sphere

PI = math.pi


def build():
    m = palette()
    st = mat_rock("#8a8580", key="lantern_stone")
    parts = [
        box("base", (0.66, 0.18, 0.66), loc=(0, 0.09, 0), mat=st, bev=0.04, jit=0.012, seed=1),
        box("base2", (0.46, 0.1, 0.46), loc=(0, 0.23, 0), mat=st, bev=0.03, jit=0.01, seed=2),
        lathe("column", [(0.17, 0.28), (0.14, 0.4), (0.12, 0.6), (0.13, 0.8), (0.17, 0.9)], mat=st, seg=8, wobble=0.03, seed=3),
        box("shelf", (0.6, 0.08, 0.6), loc=(0, 0.92, 0), mat=st, bev=0.03, jit=0.01, seed=4),
        box("lid", (0.58, 0.07, 0.58), loc=(0, 1.39, 0), mat=st, bev=0.03, jit=0.01, seed=5),
    ]
    # cámara del fuego: cuatro pilarcitos en las esquinas (los huecos son los cristales)
    for sx in (-1, 1):
        for sz in (-1, 1):
            parts.append(box(f"post{sx}{sz}", (0.1, 0.42, 0.1), loc=(sx * 0.21, 1.15, sz * 0.21), mat=st, bev=0.02, jit=0.008, seed=10 + sx + sz * 2))
    # tejado pagoda de cuatro aguas con puntas curvadas
    parts.append(lathe("roof", [(0.5, 1.43), (0.46, 1.48), (0.3, 1.58), (0.12, 1.7), (0.04, 1.76)], rot=(0, PI / 4, 0), mat=m["tile"], seg=4, cap_top=True))
    for k in range(4):
        a = PI / 4 + k * PI / 2
        x, z = math.cos(a) * 0.5, math.sin(a) * 0.5
        tip = [cyl(f"tip{k}", 0.05, 0.2, r2=0.01, loc=(0.08, 0.06, 0), rot=(0, 0, -0.9), mat=m["tile"], seg=5, bev=0)]
        parts.append(group(tip, f"tipg{k}", loc=(x, 1.44, z), rot=(0, -a, 0)))
    parts.append(sphere("finial", 0.06, loc=(0, 1.82, 0), mat=m["gold"], seg=10, rings=6))
    parts.append(cyl("finialbase", 0.05, 0.06, loc=(0, 1.77, 0), mat=m["gold"], seg=8, bev=0.005))
    return [group(parts, "StoneLantern")], 1024
