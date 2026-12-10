"""
Panoplia de pared: escudo redondo de tablas con tachón dorado, hacha y espada
cruzadas detrás. Origen: centro del escudo, frente a +Z.
"""
import math

from lib.core import box, cyl, group, palette, slab, sphere, torus

PI = math.pi


def build():
    m = palette()
    parts = []
    # escudo de tablas verticales recortado en círculo (cilindro) + aro y tachón
    parts.append(cyl("shield", 0.38, 0.07, loc=(0, 0, 0.04), rot=(PI / 2, 0, 0), mat=m["wood_v"], seg=20, bev=0.01))
    parts.append(torus("rim", 0.37, 0.035, loc=(0, 0, 0.06), rot=(PI / 2, 0, 0), mat=m["iron"], seg=28, rseg=6))
    parts.append(sphere("boss", 0.1, loc=(0, 0, 0.08), scale=(1, 1, 0.6), mat=m["gold"], seg=14, rings=8))
    for k in range(8):
        a = k * PI / 4
        parts.append(sphere(f"rv{k}", 0.018, loc=(math.cos(a) * 0.3, math.sin(a) * 0.3, 0.085), mat=m["gold"], seg=6, rings=4))
    for x in (-0.2, 0.2):
        parts.append(box(f"plankline{x}", (0.012, 0.6, 0.01), loc=(x, 0, 0.078), mat=m["wood_dark"], bev=0))

    # hacha (mango + hoja en media luna)
    axe = [
        box("haft", (0.05, 1.15, 0.045), loc=(0, 0, 0), mat=m["wood_dark"], bev=0.012),
        box("wrap", (0.06, 0.18, 0.055), loc=(0, -0.42, 0), mat=m["leather"], bev=0.01),
    ]
    blade = [(0.02, 0.32), (0.02, 0.52)]
    for k in range(9):
        t = k / 8
        a = -PI / 2.4 + t * PI / 1.2
        blade.append((0.13 + math.cos(a) * 0.15, 0.42 + math.sin(a) * 0.2))
    blade = blade[:2] + list(reversed(blade[2:]))
    axe.append(slab("axeblade", blade, 0.025, mat=m["iron"]))
    axe.append(slab("axespike", [(-0.02, 0.38), (-0.02, 0.46), (-0.16, 0.42)], 0.02, mat=m["iron"]))
    parts.append(group(axe, "axe", loc=(0, 0, 0.0), rot=(0, 0, 0.75)))

    # espada (hoja con vaceo, guarda dorada, puño y pomo)
    sword = [
        slab("blade", [(-0.035, -0.2), (0.035, -0.2), (0.03, 0.42), (0.0, 0.55), (-0.03, 0.42)], 0.018, mat=m["iron"]),
        box("fuller", (0.012, 0.55, 0.022), loc=(0, 0.13, 0), mat=m["dark"], bev=0),
        box("guard", (0.26, 0.045, 0.05), loc=(0, -0.22, 0), mat=m["gold"], bev=0.012),
        box("grip", (0.04, 0.2, 0.04), loc=(0, -0.35, 0), mat=m["leather_dark"], bev=0.01),
        sphere("pommel", 0.04, loc=(0, -0.47, 0), mat=m["gold"], seg=8, rings=6),
    ]
    for s in (-1, 1):
        sword.append(sphere(f"gend{s}", 0.025, loc=(s * 0.13, -0.22, 0), mat=m["gold"], seg=6, rings=4))
    parts.append(group(sword, "sword", loc=(0, 0.05, 0.0), rot=(0, 0, -0.75)))
    return [group(parts, "WeaponRack")], 1024
