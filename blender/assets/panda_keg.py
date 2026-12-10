"""
Barrilete pandaren octogonal sobre caballete, con bandas lacadas, sello dorado,
grifo y tazas de té encima. Origen: centro a ras de suelo, eje del barril en X.
"""
import math

from lib.core import box, cyl, flat_quad, group, lathe, palette, sphere

PI = math.pi


def build():
    m = palette()
    parts = []
    # caballete
    for x in (-0.35, 0.35):
        parts.append(box(f"trestle{x}", (0.1, 0.4, 0.72), loc=(x, 0.2, 0), mat=m["wood_dark"], bev=0.02))
        parts.append(box(f"cradle{x}", (0.12, 0.08, 0.6), loc=(x, 0.38, 0), mat=m["wood"], bev=0.015, taper=(1.0, 1.3)))
    parts.append(box("stretch", (0.8, 0.07, 0.07), loc=(0, 0.12, 0), mat=m["wood_dark"], bev=0.01))
    # barril octogonal (eje X)
    keg = [
        cyl("body", 0.42, 0.95, loc=(0, 0, 0), mat=m["wood_light"], seg=8, bev=0.02),
        cyl("bandL", 0.46, 0.08, loc=(0, -0.43, 0), mat=m["lacquer"], seg=8, bev=0.01),
        cyl("bandR", 0.46, 0.08, loc=(0, 0.43, 0), mat=m["lacquer"], seg=8, bev=0.01),
        cyl("bandM", 0.435, 0.05, loc=(0, 0.0, 0), mat=m["gold"], seg=8, bev=0.008),
        cyl("seal", 0.17, 0.05, loc=(0, 0.49, 0), mat=m["gold"], seg=8, bev=0.01),
        cyl("sealin", 0.1, 0.02, loc=(0, 0.52, 0), mat=m["lacquer"], seg=8, bev=0.004),
    ]
    parts.append(group(keg, "keg", loc=(0, 0.72, 0), rot=(0, 0, PI / 2)))
    # etiqueta de papel con sello rojo en el frente
    parts.append(flat_quad("label", 0.28, 0.36, loc=(-0.24, 0.74, 0.405), mat=m["paper_plain"], thick=0.004, curl=0.01))
    parts.append(cyl("labelseal", 0.045, 0.01, loc=(-0.24, 0.62, 0.415), rot=(PI / 2, 0, 0), mat=m["wax_red"], seg=10, bev=0.003))
    for k in range(3):
        parts.append(box(f"glyph{k}", (0.12 - k * 0.02, 0.02, 0.004), loc=(-0.24, 0.86 - k * 0.05, 0.41), mat=m["dark"], bev=0))
    # grifo
    tap = [
        cyl("tap", 0.03, 0.18, loc=(0, 0, 0), rot=(0, 0, PI / 2), mat=m["gold"], seg=8, bev=0.004),
        cyl("spout", 0.02, 0.08, loc=(0.08, -0.04, 0), mat=m["gold"], seg=6, bev=0),
        box("handle", (0.02, 0.1, 0.02), loc=(0.02, 0.06, 0), mat=m["wood_dark"], bev=0.004),
    ]
    parts.append(group(tap, "tapg", loc=(0.56, 0.55, 0)))
    # tazas de té encima
    for k, (x, z) in enumerate(((-0.15, 0.08), (0.12, -0.05))):
        parts.append(lathe(f"cup{k}", [(0.03, 0), (0.05, 0.02), (0.055, 0.07)], loc=(x, 1.14, z), mat=m["paper_plain"], seg=10, cap_top=False))
    parts.append(sphere("teapot", 0.08, loc=(0.0, 1.2, -0.12), scale=(1, 0.8, 1), mat=m["lacquer"], seg=12, rings=8))
    parts.append(cyl("teaspout", 0.015, 0.1, r2=0.01, loc=(0.09, 1.22, -0.12), rot=(0, 0, -0.9), mat=m["lacquer"], seg=6, bev=0))
    parts.append(sphere("teaknob", 0.018, loc=(0, 1.27, -0.12), mat=m["gold"], seg=6, rings=4))
    return [group(parts, "PandaKeg")], 1024
