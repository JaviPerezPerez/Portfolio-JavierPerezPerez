"""
Cuervo mensajero. Origen: entre las patas a ras del canto de la repisa, mira a +Z.
Nodos: "Raven" (cuerpo, patas), "RavenTail" (pivote en la rabadilla) y "RavenHead" (pivote
en el cuello): React anima respiración, cola y cabeza. Los ojos los pone React (EYES en Raven.tsx).
"""
import math
import random

from lib.core import blob, catmull, cyl, group, mat_flat, mesh_from, palette, set_pivot, sphere, tube

PI = math.pi
NECK = (0, 0.4, 0.1)
TAIL = (0, 0.165, -0.17)


def feather(name, L, w, mat, thick=0.007, camber=0.16, tip=0.3):
    """Pluma: lámina con raquis en relieve, comba y punta redondeada. Nace en el origen, crece hacia -Z, cara a +Y."""
    n = 7
    verts, faces = [], []
    for i in range(n + 1):
        t = i / n
        half = w * 0.5 * (0.55 + 0.45 * math.sin(PI * min(t / 0.7, 1) * 0.5)) * (1 if t < 1 - tip else math.sqrt(max(1 - ((t - 1 + tip) / tip) ** 2, 0.015)))
        drop = -camber * L * t * t * 0.5
        verts += [(-half, drop - half * 0.3, -t * L), (0, drop + thick, -t * L), (half, drop - half * 0.3, -t * L), (0, drop - thick * 0.6, -t * L)]
    for i in range(n):
        a, b = i * 4, i * 4 + 4
        for k in range(4):
            j = (k + 1) % 4
            faces.append((a + k, a + j, b + j, b + k))
    faces += [(0, 1, 2, 3), (n * 4 + 3, n * 4 + 2, n * 4 + 1, n * 4)]
    return mesh_from(name, verts, faces, mat, 40)


def put(o, loc, *rots):
    """Encadena giros de un solo eje y coloca la pieza."""
    for r in rots:
        o = group([o], o.name, rot=r)
    return group([o], o.name, loc=loc)


def build():
    m = palette()
    F = mat_flat("#13141c", 0.35, key="feather_body", edge=0.1, scale=26, rough=0.42, patina="#1a2238", var=0.25)
    dark = mat_flat("#0e0f15", 0.3, key="feather_dark", edge=0.12, scale=30, rough=0.45, var=0.25)
    blue = mat_flat("#19213a", 0.3, key="feather_blue", edge=0.14, scale=30, rough=0.34, var=0.3)
    rnd = random.Random(2)

    # ── cuerpo continuo (metaballs): pecho lleno, lomo inclinado, rabadilla fina ──
    body = [
        blob(
            "torso",
            [
                dict(co=(0, 0.25, 0.045), radius=0.2, kind="ELLIPSOID", size=(0.62, 0.78, 0.72)),
                dict(co=(0, 0.215, -0.03), radius=0.19, kind="ELLIPSOID", size=(0.6, 0.62, 0.9)),
                dict(co=(0, 0.17, -0.13), radius=0.14, kind="ELLIPSOID", size=(0.55, 0.5, 0.95)),
                dict(co=(0, 0.36, 0.085), radius=0.15, kind="ELLIPSOID", size=(0.6, 0.85, 0.68)),
            ],
            mat=F,
            resolution=0.022,
        )
    ]
    # plumas del pecho en escamas
    for r in range(5):
        y = 0.355 - r * 0.042
        rad = (0.066, 0.078, 0.086, 0.086, 0.078)[r]
        for k in range(5 + r % 2):
            a = (k - (4 + r % 2) / 2) * 0.42
            f = feather(f"ch{r}{k}", 0.07, 0.042, F if (r + k) % 3 else blue, camber=0.25)
            body.append(put(f, (math.sin(a) * rad, y, 0.045 + math.cos(a) * rad), (-PI / 2 - 0.02 - r * 0.09, 0, 0), (0, a, 0)))
    # barba: plumas largas y afiladas de la garganta
    for k in range(7):
        a = (k - 3) * 0.3
        f = feather(f"hk{k}", 0.1 + 0.02 * (k % 2), 0.026, dark, camber=0.2, tip=0.7)
        body.append(put(f, (math.sin(a) * 0.046, 0.395, 0.092 + math.cos(a) * 0.05), (-PI / 2 + 0.05, 0, 0), (0, a, 0)))

    # ── alas plegadas: coberteras en tres filas + primarias largas que cruzan la cola ──
    for sx in (-1, 1):
        wing = []
        for row, (n, L, w, y, z, mat) in enumerate(((7, 0.3, 0.044, 0.0, -0.04, dark), (6, 0.17, 0.048, 0.03, 0.0, blue), (6, 0.11, 0.046, 0.055, 0.03, F), (5, 0.07, 0.04, 0.075, 0.055, F))):
            for k in range(n):
                t = k / (n - 1)
                f = feather(f"w{sx}{row}{k}", L * (0.72 + 0.4 * (1 - t) + rnd.uniform(-0.03, 0.03)), w, mat, camber=0.1, tip=0.35)
                # abanico vertical pegado al costado
                wing.append(put(f, (0.004 * row + 0.004 * (k % 2), y * 0.8 + 0.05 - t * 0.105, z - t * 0.012), (0, 0, -PI / 2), (0.06 - t * 0.2, 0, 0)))
        w = group(wing, f"wing{sx}")
        if sx < 0:
            for v in w.data.vertices:
                v.co.x *= -1
            w.data.flip_normals()
        body.append(sphere(f"shoulder{sx}", 0.06, loc=(sx * 0.07, 0.29, 0.045), scale=(0.62, 1.05, 1.25), mat=F, seg=14, rings=10))
        body.append(group([group([w], f"wa{sx}", rot=(-0.62, 0, 0))], f"wb{sx}", loc=(sx * 0.088, 0.265, 0.05), rot=(0, sx * 0.2, 0)))

    # ── muslos emplumados, tarsos y garras que se agarran al canto ──
    for sx in (-1, 1):
        x = sx * 0.05
        body.append(sphere(f"thigh{sx}", 0.042, loc=(x, 0.125, 0.035), scale=(0.9, 1.5, 1.0), mat=F, seg=12, rings=8))
        body.append(tube(f"tarsus{sx}", [(x, 0.1, 0.035), (x * 1.1, 0.055, 0.02), (x * 1.15, 0.012, 0.03)], [0.013, 0.0095, 0.012], m["beak"], seg=7, wobble=0.06, seed=4))
        for k, a in enumerate((-0.42, 0.02, 0.46, PI)):
            ca, sa = math.cos(a), math.sin(a)
            L = 0.075 if a != PI else 0.05
            ox, oz = x * 1.15, 0.03
            toe = catmull([(ox, 0.014, oz), (ox + sa * L * 0.5, 0.02, oz + ca * L * 0.5), (ox + sa * L, 0.004, oz + ca * L), (ox + sa * L * 1.18, -0.03, oz + ca * L * 1.14)], 8)
            body.append(tube(f"toe{sx}{k}", [p for p, _ in toe], [0.0095, 0.009, 0.01, 0.0085, 0.0095, 0.008, 0.006, 0.004, 0.0012], m["beak"], seg=6))
    raven = group(body, "Raven")

    # ── cola en cuña ──
    tail = []
    for k in range(7):
        a = (k - 3) * 0.1
        tail.append(put(feather(f"tl{k}", 0.27 - abs(k - 3) * 0.022, 0.05, dark if k % 2 else blue, camber=0.08), (0, -0.004 * abs(k - 3), 0), (0, a, 0)))
    tail = group([group(tail, "tl", rot=(-0.72, 0, 0))], "RavenTail", loc=TAIL)
    set_pivot(tail, TAIL)

    # ── cabeza: cráneo bajo y alargado, ceño, pico curvo en dos piezas ──
    hx, hy, hz = NECK
    head = [
        blob(
            "skull",
            [
                dict(co=(0, hy + 0.04, hz + 0.025), radius=0.15, kind="ELLIPSOID", size=(0.62, 0.7, 0.8)),
                dict(co=(0, hy + 0.028, hz + 0.07), radius=0.1, kind="ELLIPSOID", size=(0.6, 0.62, 0.75)),
                dict(co=(0, hy - 0.02, hz - 0.005), radius=0.15, kind="ELLIPSOID", size=(0.6, 0.8, 0.66)),
            ],
            mat=F,
            resolution=0.016,
        )
    ]
    upper = catmull([(0, hy + 0.034, hz + 0.075), (0, hy + 0.04, hz + 0.125), (0, hy + 0.034, hz + 0.172), (0, hy + 0.008, hz + 0.21)], 10)
    ub = tube("upper", [p for p, _ in upper], [0.028, 0.0265, 0.0225, 0.021, 0.0195, 0.0175, 0.015, 0.012, 0.0085, 0.005, 0.0012], m["beak"], seg=10)
    lower = catmull([(0, hy + 0.014, hz + 0.075), (0, hy + 0.016, hz + 0.125), (0, hy + 0.013, hz + 0.182)], 7)
    lb = tube("lower", [p for p, _ in lower], [0.017, 0.016, 0.0145, 0.0125, 0.01, 0.007, 0.004, 0.0012], m["beak"], seg=8)
    head += [ub, lb]
    # cerdas nasales y ceño
    for k in range(5):
        a = (k - 2) * 0.5
        f = feather(f"nb{k}", 0.05, 0.014, dark, camber=0.05, tip=0.8)
        head.append(put(f, (math.sin(a) * 0.02, hy + 0.05 + math.cos(a) * 0.006, hz + 0.07), (0.1, 0, 0), (0, PI + a * 0.25, 0)))
    for sx in (-1, 1):
        f = feather(f"brow{sx}", 0.075, 0.026, F, camber=0.1, tip=0.6)
        head.append(put(f, (sx * 0.036, hy + 0.074, hz + 0.075), (0.12, 0, 0), (0, sx * -0.24, 0)))
    # coronilla y nuca erizadas
    for r in range(3):
        for k in range(5):
            a = (k - 2) * 0.42
            f = feather(f"cr{r}{k}", 0.075, 0.03, F if (r + k) % 2 else blue, camber=0.45, tip=0.5)
            head.append(put(f, (math.sin(a) * 0.038, hy + 0.092 - r * 0.02 - abs(k - 2) * 0.012, hz + 0.05 - r * 0.042), (-0.1 - r * 0.3, 0, 0), (0, -a * 0.6, 0)))
    head = group(head, "RavenHead")
    set_pivot(head, NECK)
    return [raven, tail, head], 1024
