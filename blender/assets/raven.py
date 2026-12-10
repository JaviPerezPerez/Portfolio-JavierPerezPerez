"""
Cuervo mensajero. Origen: entre las patas a ras de suelo, mira a +Z.
Dos nodos: "Raven" (cuerpo) y "RavenHead" (pivote en el cuello, para animarlo en React).
Los ojos ámbar luminosos los pinta React (en NECK + (±0.048, 0.02, 0.055)).
"""
import math

from lib.core import box, cyl, flat_quad, group, palette, set_pivot, sphere

NECK = (0, 0.36, 0.1)


def build():
    m = palette()
    F = m["feather"]
    body = [
        sphere("torso", 0.13, loc=(0, 0.2, 0), rot=(-0.5, 0, 0), scale=(0.85, 0.95, 1.45), mat=F, seg=18, rings=12),
        sphere("chest", 0.1, loc=(0, 0.23, 0.08), scale=(0.95, 1.0, 0.9), mat=F, seg=14, rings=10),
        sphere("neck", 0.07, loc=(0, 0.31, 0.09), mat=F, seg=12, rings=8),
    ]
    # alas: plumas largas escalonadas, pegadas al costado
    for sx in (-1, 1):
        wing = [sphere(f"shoulder{sx}", 0.1, loc=(0, 0, 0.02), scale=(0.3, 0.75, 1.3), mat=F, seg=12, rings=8)]
        for k in range(4):
            wing.append(box(f"f{sx}{k}", (0.035, 0.05, 0.2), loc=(0, -0.03 - k * 0.022, -0.1 - k * 0.03), rot=(0.08 * k, 0, 0), mat=F, bev=0.012, taper=(0.4, 0.5)))
        body.append(group(wing, f"wing{sx}", loc=(sx * 0.095, 0.24, -0.02), rot=(-0.55, 0, 0)))
    # cola en abanico
    tail = [box(f"t{k}", (0.05, 0.016, 0.22), loc=((k - 1) * 0.035, 0, 0), rot=(0, (k - 1) * 0.2, 0), mat=F, bev=0.006, taper=(0.6, 0.8)) for k in range(3)]
    body.append(group(tail, "tail", loc=(0, 0.11, -0.24), rot=(-0.85, 0, 0)))
    # patas y garras
    for sx in (-1, 1):
        body.append(cyl(f"leg{sx}", 0.011, 0.11, loc=(sx * 0.04, 0.055, 0.02), mat=m["beak"], seg=6, bev=0))
        for a in (-0.5, 0, 0.5):
            body.append(cyl(f"toe{sx}{a}", 0.008, 0.06, r2=0.003, loc=(sx * 0.04 + math.sin(a) * 0.025, 0.008, 0.02 + math.cos(a) * 0.025), rot=(math.pi / 2, 0, 0), mat=m["beak"], seg=5, bev=0))
        body.append(cyl(f"hind{sx}", 0.008, 0.05, r2=0.003, loc=(sx * 0.04, 0.008, -0.005), rot=(-math.pi / 2, 0, 0), mat=m["beak"], seg=5, bev=0))
    # carta con sello
    letter = [
        flat_quad("letter", 0.2, 0.13, loc=(0, 0, 0), rot=(-math.pi / 2, 0, 0), mat=m["paper_plain"], thick=0.008, curl=0.01),
        cyl("seal", 0.022, 0.01, loc=(0, 0.012, 0), mat=m["wax_red"], seg=12, bev=0.003),
        box("string", (0.21, 0.004, 0.012), loc=(0, 0.01, 0), mat=m["cloth_red"], bev=0),
    ]
    body.append(group(letter, "letterg", loc=(0.05, 0.006, 0.2), rot=(0, 0.3, 0)))
    raven = group(body, "Raven")

    hx, hy, hz = NECK
    head = [
        sphere("skull", 0.08, loc=(hx, hy, hz), scale=(1, 0.95, 1.1), mat=F, seg=16, rings=10),
        sphere("crest", 0.05, loc=(hx, hy + 0.04, hz - 0.03), scale=(0.8, 0.7, 1.4), mat=F, seg=10, rings=6),
        cyl("beak", 0.03, 0.12, r2=0.003, loc=(hx, hy - 0.012, hz + 0.12), rot=(math.pi / 2 + 0.12, 0, 0), mat=m["beak"], seg=8, bev=0),
    ]
    head = group(head, "RavenHead")
    set_pivot(head, NECK)
    return [raven, head], 1024
