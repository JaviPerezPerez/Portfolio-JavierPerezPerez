"""
Poste de señales: mástil de madera con remate dorado y pedregal en la base.
Los carteles (con texto según idioma y clicables) los pone React. Origen: base.
"""
import math
import random

from lib.core import cyl, group, lathe, mat_wood, palette, rock, torus


def build():
    m = palette()
    wood = mat_wood("#6a4426", "#2e1c0e", "#8e6238", axis="Z", scale=10, key="post_wood")
    parts = [
        lathe("post", [(0.13, -0.1), (0.12, 0.4), (0.105, 1.4), (0.095, 2.4), (0.08, 2.5)], mat=wood, seg=8, wobble=0.04, seed=2),
        torus("band1", 0.11, 0.022, loc=(0, 0.35, 0), mat=m["iron"], seg=12, rseg=5),
        torus("band2", 0.09, 0.02, loc=(0, 2.35, 0), mat=m["iron"], seg=12, rseg=5),
        cyl("cap", 0.14, 0.2, r2=0.0, loc=(0, 2.6, 0), mat=m["gold"], seg=7, bev=0),
        cyl("capring", 0.1, 0.04, loc=(0, 2.5, 0), mat=m["gold"], seg=8, bev=0.005),
    ]
    rnd = random.Random(6)
    for k in range(7):
        a = k * 2 * math.pi / 7 + rnd.uniform(-0.3, 0.3)
        d = rnd.uniform(0.18, 0.32)
        s = rnd.uniform(0.09, 0.16)
        parts.append(rock(f"pile{k}", s, loc=(math.cos(a) * d, s * 0.3, math.sin(a) * d), scale=(1.2, 0.8, 1), mat=m["rock"], seed=k, jit=0.25))
    return [group(parts, "Signpost")], 1024
