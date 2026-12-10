"""
Núcleo del pipeline de assets (Blender 4.x / 5.x, modo background).

Convenciones
------------
* Todas las funciones reciben coordenadas EN EL SISTEMA DE THREE.JS
  (Y arriba, el "frente" del objeto mira a +Z). Se convierten aquí a Blender
  (Z arriba, frente a -Y) y el exportador glTF deshace la conversión, así que
  lo que se escribe en los assets coincide 1:1 con la escena de React.
* Rotaciones: usar un solo eje por llamada (rx, ry o rz).
* Los objetos se crean con bmesh (sin depender del contexto de la UI).
"""
from __future__ import annotations

import math
import random

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

# ───────────────────────── conversión de ejes ─────────────────────────


def P(v) -> Vector:
    """three (x, y, z) → blender (x, -z, y)"""
    x, y, z = v
    return Vector((x, -z, y))


def S(v) -> Vector:
    """tamaño three (w, h, d) → blender (w, d, h)"""
    w, h, d = v
    return Vector((w, d, h))


def R(rx=0.0, ry=0.0, rz=0.0) -> Euler:
    """rotación three (un eje) → euler blender"""
    return Euler((rx, -rz, ry), "XZY")


# ───────────────────────── escena ─────────────────────────


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.objects):
        for item in list(block):
            block.remove(item)


def _link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def mesh_obj(name: str, bm: bmesh.types.BMesh, mat=None, smooth_angle: float | None = 40):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = _link(bpy.data.objects.new(name, me))
    if mat is not None:
        me.materials.append(mat)
    if smooth_angle is not None:
        shade(o, smooth_angle)
    return o


def shade(o, angle_deg: float = 40):
    me = o.data
    for p in me.polygons:
        p.use_smooth = True
    if hasattr(me, "set_sharp_from_angle"):
        me.set_sharp_from_angle(angle=math.radians(angle_deg))


def place(o, loc=(0, 0, 0), rot=(0, 0, 0), scale=None):
    o.location = P(loc)
    o.rotation_euler = R(*rot)
    if scale is not None:
        o.scale = S(scale) if isinstance(scale, (tuple, list)) else (scale, scale, scale)
    return o


def apply_modifiers(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    old = o.data
    o.modifiers.clear()
    o.data = me
    bpy.data.meshes.remove(old)


def bevel(o, width=0.02, segments=2, angle=35):
    m = o.modifiers.new("bevel", "BEVEL")
    m.width = width
    m.segments = segments
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(angle)
    m.profile = 0.6
    apply_modifiers(o)
    shade(o, 50)
    return o


def apply_transform(o):
    o.data.transform(o.matrix_basis)
    o.matrix_basis = Matrix.Identity(4)


def jitter(o, amount=0.01, seed=1):
    """Pequeñas imperfecciones: el aspecto 'hecho a mano' de WoW."""
    rnd = random.Random(seed)
    for v in o.data.vertices:
        v.co += Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * amount


def join(objs, name: str):
    objs = [o for o in objs if o is not None]
    for o in objs:
        apply_transform(o)
    if len(objs) == 1:
        objs[0].name = name
        return objs[0]
    with bpy.context.temp_override(active_object=objs[0], object=objs[0], selected_objects=objs, selected_editable_objects=objs):
        bpy.ops.object.join()
    objs[0].name = name
    objs[0].data.name = name
    return objs[0]


def group(objs, name, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Une piezas modeladas en local y las coloca (posición + rotación de un eje)."""
    o = join(objs, name)
    place(o, loc, rot)
    apply_transform(o)
    return o


def set_pivot(o, p):
    """Mueve el origen del objeto a p (three) sin moverlo en el mundo: para animarlo en la web."""
    v = P(p)
    o.data.transform(Matrix.Translation(-v))
    o.location = v
    return o


def cull(o, *dirs, thresh=0.7):
    """Borra las caras que miran hacia alguna de las direcciones (three) dadas: lo que nunca ve la cámara."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    vs = [P(d).normalized() for d in dirs]
    kill = [f for f in bm.faces if any(f.normal.dot(v) > thresh for v in vs)]
    bmesh.ops.delete(bm, geom=kill, context="FACES")
    bm.to_mesh(o.data)
    bm.free()
    return o


# ───────────────────────── primitivas ─────────────────────────


def box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bev=0.02, segs=2, taper=None, jit=0.0, seed=1):
    """Caja (tamaño three w,h,d). `taper` escala la cara superior (x, z)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = S(size)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    if taper:
        tx, tz = taper if isinstance(taper, (tuple, list)) else (taper, taper)
        for v in bm.verts:
            if v.co.z > 0:
                v.co.x *= tx
                v.co.y *= tz
    o = mesh_obj(name, bm, mat)
    if jit:
        jitter(o, jit, seed)
    if bev:
        bevel(o, bev, segs)
    return place(o, loc, rot)


def cyl(name, r, h, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, r2=None, seg=12, bev=0.01, caps=True, smooth=True):
    """Cilindro/cono vertical (eje Y de three)."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    o = mesh_obj(name, bm, mat, 35 if smooth else 1)
    if bev:
        bevel(o, bev, 1, 30)
    return place(o, loc, rot)


def sphere(name, r, loc=(0, 0, 0), scale=None, mat=None, seg=16, rings=10, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    o = mesh_obj(name, bm, mat, 80)
    return place(o, loc, rot, scale)


def torus(name, R_, r, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, seg=24, rseg=8):
    """Toro en el plano horizontal (como un aro de barril)."""
    bm = bmesh.new()
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for j in range(rseg):
            b = 2 * math.pi * j / rseg
            x = (R_ + r * math.cos(b)) * math.cos(a)
            y = (R_ + r * math.cos(b)) * math.sin(a)
            z = r * math.sin(b)
            bm.verts.new((x, y, z))
    bm.verts.ensure_lookup_table()
    for i in range(seg):
        for j in range(rseg):
            a = i * rseg + j
            b = ((i + 1) % seg) * rseg + j
            c = ((i + 1) % seg) * rseg + (j + 1) % rseg
            d = i * rseg + (j + 1) % rseg
            bm.faces.new((bm.verts[a], bm.verts[b], bm.verts[c], bm.verts[d]))
    o = mesh_obj(name, bm, mat, 80)
    return place(o, loc, rot)


def lathe(name, profile, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, seg=16, cap_bottom=True, cap_top=True, wobble=0.0, seed=1):
    """
    Sólido de revolución a partir de [(radio, altura), …] de abajo a arriba.
    Ideal para barriles, columnas torneadas, jarras, velas…
    """
    rnd = random.Random(seed)
    bm = bmesh.new()
    rings = []
    for r, y in profile:
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            rr = r * (1 + (rnd.uniform(-1, 1) * wobble if wobble else 0))
            ring.append(bm.verts.new((math.cos(a) * rr, math.sin(a) * rr, y)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        a, b = rings[k], rings[k + 1]
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    if cap_bottom:
        bm.faces.new(list(reversed(rings[0])))
    if cap_top:
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh_obj(name, bm, mat, 40)
    return place(o, loc, rot)


def blob(name, elements, mat=None, resolution=0.03, loc=(0, 0, 0), rot=(0, 0, 0)):
    """
    Forma orgánica con metaballs → malla. `elements`: dicts con
    co (three), radius, kind ('BALL'|'ELLIPSOID'), size (three w,h,d), stiffness, negative.
    Perfecto para el cuervo, copas de árbol o rocas suaves.
    """
    mb = bpy.data.metaballs.new(name + "_mb")
    mb.resolution = resolution
    mb.render_resolution = resolution
    for e in elements:
        el = mb.elements.new(type=e.get("kind", "BALL"))
        el.co = P(e["co"])
        el.radius = e["radius"]
        el.stiffness = e.get("stiffness", 2.0)
        el.use_negative = e.get("negative", False)
        if "size" in e:
            sx, sy, sz = S(e["size"])
            el.size_x, el.size_y, el.size_z = sx, sy, sz
        if "rot" in e:
            el.rotation = R(*e["rot"]).to_quaternion()
    mbo = _link(bpy.data.objects.new(name + "_mbo", mb))
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(mbo.evaluated_get(dg))
    me.name = name
    bpy.data.objects.remove(mbo)
    bpy.data.metaballs.remove(mb)
    o = _link(bpy.data.objects.new(name, me))
    if mat is not None:
        me.materials.append(mat)
    shade(o, 80)
    return place(o, loc, rot)


def flat_quad(name, w, h, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, thick=0.004, curl=0.0):
    """Lámina fina mirando a +Z (three): pergaminos, páginas, cartas. `curl` dobla las esquinas."""
    bm = bmesh.new()
    nx, ny = 8, 8
    verts = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            u = i / nx - 0.5
            v = j / ny - 0.5
            bend = curl * ((abs(u) * 2) ** 2 + (max(0, -v) * 2) ** 3 * 0.6)
            row.append(bm.verts.new((u * w, -bend, v * h)))
        verts.append(row)
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
    res = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces))
    moved = [g for g in res["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, thick, 0), verts=moved)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh_obj(name, bm, mat, 60)
    return place(o, loc, rot)


# ───────────────────────── materiales "pintados" ─────────────────────────

_MATS: dict[str, bpy.types.Material] = {}


def _sock(sockets, ident):
    for s in sockets:
        if s.identifier == ident:
            return s
    return sockets[ident]


def _mix(nt, a, b, fac=1.0, blend="MIX"):
    n = nt.nodes.new("ShaderNodeMix")
    n.data_type = "RGBA"
    n.blend_type = blend
    n.clamp_result = True
    if isinstance(fac, (int, float)):
        _sock(n.inputs, "Factor_Float").default_value = fac
    else:
        nt.links.new(fac, _sock(n.inputs, "Factor_Float"))
    for ident, v in (("A_Color", a), ("B_Color", b)):
        if isinstance(v, (tuple, list)):
            _sock(n.inputs, ident).default_value = (*v[:3], 1.0)
        else:
            nt.links.new(v, _sock(n.inputs, ident))
    return _sock(n.outputs, "Result_Color")


def _ramp(nt, fac_socket, stops):
    n = nt.nodes.new("ShaderNodeValToRGB")
    el = n.color_ramp.elements
    while len(el) > 1:
        el.remove(el[-1])
    el[0].position, el[0].color = stops[0][0], (*hex_rgb(stops[0][1]), 1)
    for pos, col in stops[1:]:
        e = el.new(pos)
        e.color = (*hex_rgb(col), 1)
    nt.links.new(fac_socket, n.inputs["Fac"])
    return n.outputs["Color"]


def _maprange(nt, socket, a, b, c, d):
    n = nt.nodes.new("ShaderNodeMapRange")
    n.clamp = True
    n.inputs["From Min"].default_value = a
    n.inputs["From Max"].default_value = b
    n.inputs["To Min"].default_value = c
    n.inputs["To Max"].default_value = d
    nt.links.new(socket, n.inputs["Value"])
    return n.outputs["Result"]


def hex_rgb(h: str):
    """sRGB hex → lineal (lo que esperan los nodos)."""
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return tuple(out)


def _coords(nt, scale=(1, 1, 1)):
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = scale
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    return mp.outputs["Vector"]


def _painted(nt, color, edge_strength=0.35, ao_dist=0.25):
    """
    El "pincel" de WoW, como shader:
      color × luz cenital pintada × oclusión ambiental + brillo cálido en aristas.
    Se hornea a textura con un bake EMIT.
    """
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Normal"], sep.inputs["Vector"])
    up = _maprange(nt, sep.outputs["Z"], -1.0, 1.0, 0.5, 1.2)

    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.inputs["Distance"].default_value = ao_dist
    occl = _maprange(nt, ao.outputs["AO"], 0.0, 1.0, 0.38, 1.0)

    bev = nt.nodes.new("ShaderNodeBevel")
    bev.samples = 8
    bev.inputs["Radius"].default_value = 0.02
    dot = nt.nodes.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    nt.links.new(bev.outputs["Normal"], dot.inputs[0])
    nt.links.new(geo.outputs["Normal"], dot.inputs[1])
    edge = _maprange(nt, dot.outputs["Value"], 0.7, 0.98, edge_strength, 0.0)

    c = _mix(nt, color, up, 1.0, "MULTIPLY")
    c = _mix(nt, c, occl, 1.0, "MULTIPLY")
    c = _mix(nt, c, (0.85, 0.55, 0.3), edge, "SCREEN")
    return c


def _finish(name, nt, color_socket, **kw):
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(_painted(nt, color_socket, **kw), em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])


def _new_mat(key):
    if key in _MATS:
        return None, None
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    _MATS[key] = m
    return m, nt


def mat_wood(base="#8a5530", dark="#3e2212", light="#c08a50", scale=6.0, axis="X", key=None):
    """Madera: vetas onduladas en la dirección `axis` (de Blender)."""
    key = key or f"wood_{base}_{axis}_{scale}"
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    stretch = {"X": (0.6, scale, scale), "Y": (scale, 0.6, scale), "Z": (scale, scale, 0.6)}[axis]
    co = _coords(nt, stretch)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 2.5
    noise.inputs["Detail"].default_value = 3
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Z" if axis != "Z" else "X"
    wave.inputs["Scale"].default_value = 0.7
    wave.inputs["Distortion"].default_value = 9
    wave.inputs["Detail"].default_value = 2
    nt.links.new(co, noise.inputs["Vector"])
    nt.links.new(co, wave.inputs["Vector"])
    grain = _ramp(nt, wave.outputs["Fac"], [(0.0, dark), (0.35, base), (0.9, light)])
    grain = _mix(nt, hex_rgb(base), grain, 0.45)
    tint = _maprange(nt, noise.outputs["Fac"], 0.3, 0.7, 0.85, 1.1)
    _finish(key, nt, _mix(nt, grain, tint, 1.0, "MULTIPLY"))
    return m


def mat_flat(color="#888888", noise=0.15, key=None, edge=0.35, scale=8.0):
    """Color con variación suave (metales pintados, tela, plumas, cuero)."""
    key = key or f"flat_{color}_{noise}"
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (scale, scale, scale))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 1.0
    n.inputs["Detail"].default_value = 4
    nt.links.new(co, n.inputs["Vector"])
    v = _maprange(nt, n.outputs["Fac"], 0.3, 0.7, 1 - noise, 1 + noise)
    _finish(key, nt, _mix(nt, hex_rgb(color), v, 1.0, "MULTIPLY"), edge_strength=edge)
    return m


def mat_stone(base="#7a7480", mortar="#2e2a33", scale=5.0, key=None):
    key = key or f"stone_{base}_{scale}"
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (scale, scale, scale))
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    nt.links.new(co, vor.inputs["Vector"])
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 3
    nt.links.new(co, n.inputs["Vector"])
    stones = _ramp(nt, vor.outputs["Distance"], [(0.0, mortar), (0.06, base), (0.4, base)])
    tint = _maprange(nt, n.outputs["Fac"], 0.3, 0.7, 0.75, 1.2)
    _finish(key, nt, _mix(nt, stones, tint, 1.0, "MULTIPLY"))
    return m


def mat_parchment(key="parchment", lines=True, direction="Z"):
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (1, 1, 1))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 6
    nt.links.new(co, n.inputs["Vector"])
    paper = _ramp(nt, n.outputs["Fac"], [(0.3, "#b8955a"), (0.55, "#e6d3a3"), (0.75, "#f2e4bc")])
    if lines:
        w = nt.nodes.new("ShaderNodeTexWave")
        w.wave_type = "BANDS"
        w.bands_direction = direction
        w.wave_profile = "SAW"
        w.inputs["Scale"].default_value = 3.2
        nt.links.new(co, w.inputs["Vector"])
        ink = _maprange(nt, w.outputs["Fac"], 0.86, 0.9, 0.0, 0.85)
        paper = _mix(nt, paper, (0.08, 0.04, 0.02), ink, "MIX")
    _finish(key, nt, paper, edge_strength=0.15)
    return m


def mat_rock(base="#7a7268", moss=True, key=None, scale=1.6):
    """Piedra tallada: variación de color amplia (cada bloque distinto) y musgo en las caras de arriba."""
    key = key or f"rock_{base}_{moss}"
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (scale, scale, scale))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 1.0
    n.inputs["Detail"].default_value = 3
    nt.links.new(co, n.inputs["Vector"])
    fine = nt.nodes.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 14.0
    fine.inputs["Detail"].default_value = 5
    nt.links.new(co, fine.inputs["Vector"])
    var = _maprange(nt, n.outputs["Fac"], 0.3, 0.7, 0.72, 1.22)
    grit = _maprange(nt, fine.outputs["Fac"], 0.35, 0.65, 0.88, 1.08)
    c = _mix(nt, hex_rgb(base), var, 1.0, "MULTIPLY")
    c = _mix(nt, c, grit, 1.0, "MULTIPLY")
    if moss:
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(geo.outputs["Normal"], sep.inputs["Vector"])
        up = _maprange(nt, sep.outputs["Z"], 0.5, 0.9, 0.0, 1.0)
        patch = _maprange(nt, fine.outputs["Fac"], 0.45, 0.6, 0.0, 1.0)
        mm = nt.nodes.new("ShaderNodeMath")
        mm.operation = "MULTIPLY"
        nt.links.new(up, mm.inputs[0])
        nt.links.new(patch, mm.inputs[1])
        c = _mix(nt, c, hex_rgb("#5a7a2e"), mm.outputs["Value"], "MIX")
    _finish(key, nt, c, edge_strength=0.3)
    return m


# Paleta compartida
def palette():
    return {
        "wood": mat_wood("#8a5530", "#3e2212", "#c08a50"),
        "wood_dark": mat_wood("#5e3820", "#2a160a", "#8a5a34", key="wood_dark"),
        "wood_light": mat_wood("#a8703c", "#5a3418", "#d8a060", key="wood_light"),
        "wood_v": mat_wood("#8a5530", "#3e2212", "#c08a50", axis="Z", key="wood_v"),
        "lacquer": mat_flat("#9a2418", 0.12, key="lacquer", edge=0.5),
        "lacquer_purple": mat_flat("#4a1a5a", 0.12, key="lacquer_purple", edge=0.5),
        "gold": mat_flat("#e0a940", 0.2, key="gold", edge=0.45),
        "iron": mat_flat("#3a3634", 0.25, key="iron", edge=0.55),
        "leather": mat_flat("#5a1c16", 0.2, key="leather"),
        "leather_dark": mat_flat("#2a1410", 0.2, key="leather_dark"),
        "feather": mat_flat("#1a1a28", 0.3, key="feather", edge=0.12, scale=30),
        "beak": mat_flat("#3a3438", 0.1, key="beak", edge=0.15),
        "paper": mat_parchment(),
        "paper_flat": mat_parchment("paper_flat", direction="Y"),
        "paper_plain": mat_parchment("paper_plain", lines=False),
        "cloth_blue": mat_flat("#2a3a7a", 0.2, key="cloth_blue"),
        "cloth_red": mat_flat("#7a1a1a", 0.2, key="cloth_red"),
        "tile": mat_flat("#b0482a", 0.18, key="tile", edge=0.5),
        "wax_red": mat_flat("#8a1c2b", 0.1, key="wax_red", edge=0.6),
        "stone": mat_stone(),
        "rock": mat_rock(),
        "rock_dark": mat_rock("#5e5852", moss=False, key="rock_dark"),
        "rock_warm": mat_rock("#8a7a6a", key="rock_warm"),
        "mortar": mat_flat("#2e2824", 0.1, key="mortar", edge=0.0),
        "plaster": mat_flat("#d9c39a", 0.14, key="plaster", edge=0.1, scale=2.5),
        "beam": mat_wood("#5a3720", "#2a160a", "#7a5030", key="beam"),
        "beam_v": mat_wood("#5a3720", "#2a160a", "#7a5030", axis="Z", key="beam_v"),
        "floor": mat_wood("#7a4c2a", "#3a2010", "#a87040", scale=4.0, key="floor"),
        "tile_dark": mat_flat("#6a2414", 0.15, key="tile_dark", edge=0.3),
        "soot": mat_flat("#1a1210", 0.2, key="soot", edge=0.1),
        "dark": mat_flat("#141218", 0.1, key="dark", edge=0.3),
    }


# ───────────────────────── horneado y exportación ─────────────────────────


def _select_only(objs):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


def bake_and_export(objs, name: str, out_glb: str, out_png: str, size=1024, samples=16):
    """
    1. UV automáticas (todos los objetos comparten un atlas)
    2. Bake EMIT del shader "pintado" a una textura
    3. Sustituye los materiales por uno estándar con esa textura
    4. Exporta GLB (texturas WebP) y deja la textura en PNG para revisarla
    """
    scene = bpy.context.scene
    for o in objs:
        if not o.data.uv_layers:
            o.data.uv_layers.new(name="UVMap")

    _select_only(objs)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.006, scale_to_bounds=False)
    bpy.ops.uv.pack_islands(margin=0.004, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")

    img = bpy.data.images.new(f"{name}_baked", size, size, alpha=False)
    img.colorspace_settings.name = "sRGB"
    used = set()
    for o in objs:
        for slot in o.material_slots:
            mat = slot.material
            if mat is None or mat.name in used:
                continue
            used.add(mat.name)
            node = mat.node_tree.nodes.new("ShaderNodeTexImage")
            node.image = img
            mat.node_tree.nodes.active = node

    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.render.bake.margin = 8
    _select_only(objs)
    bpy.ops.object.bake(type="EMIT")

    img.filepath_raw = out_png
    img.file_format = "PNG"
    img.save()

    baked = bpy.data.materials.new(f"{name}_mat")
    baked.use_nodes = True
    nt = baked.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.9
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.15
    for o in objs:
        o.data.materials.clear()
        o.data.materials.append(baked)

    _select_only(objs)
    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_image_format="WEBP",
        export_texcoords=True,
        export_normals=True,
        export_animations=False,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    return img


def render_preview(objs, out_png: str, res=720):
    """Render rápido (Workbench, textura plana) para revisar el asset."""
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "FLAT"
    scene.display.shading.color_type = "TEXTURE"
    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.render.film_transparent = False
    world = bpy.data.worlds.new("w") if not scene.world else scene.world
    scene.world = world
    world.color = (0.06, 0.05, 0.1)

    mn = Vector((1e9, 1e9, 1e9))
    mx = Vector((-1e9, -1e9, -1e9))
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            mn = Vector(map(min, mn, w))
            mx = Vector(map(max, mx, w))
    center = (mn + mx) / 2
    radius = (mx - mn).length / 2
    cam_data = bpy.data.cameras.new("cam")
    cam_data.lens = 50
    cam = _link(bpy.data.objects.new("cam", cam_data))
    # frente-derecha-arriba (como la cámara de la web)
    direction = Vector((0.8, -1.0, 0.65)).normalized()
    cam.location = center + direction * radius * 3.0
    cam.rotation_euler = (center - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam
    scene.render.filepath = out_png
    scene.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam)


# ───────────────────────── exterior: mallas libres y materiales naturales ─────────────────────────


def mesh_from(name, verts, faces, mat=None, smooth_angle=30):
    """Malla a partir de vértices (coordenadas three) y caras (índices)."""
    bm = bmesh.new()
    vs = [bm.verts.new(P(v)) for v in verts]
    for f in faces:
        try:
            bm.faces.new([vs[i] for i in f])
        except ValueError:
            pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj(name, bm, mat, smooth_angle)


def rock(name, r, loc=(0, 0, 0), scale=(1, 1, 1), mat=None, seed=1, subdiv=1, jit=0.22):
    """Roca facetada: icosfera deformada (las rocas "talladas" de WoW)."""
    rnd = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=r)
    for v in bm.verts:
        v.co *= 1 + rnd.uniform(-jit, jit)
    o = mesh_obj(name, bm, mat, 20)
    return place(o, loc, (0, rnd.uniform(0, 6.28), 0), scale)


def _height_mix(nt, z0, z1):
    """Factor 0..1 según la altura Z (blender) en coordenadas de objeto."""
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    return _maprange(nt, sep.outputs["Z"], z0, z1, 0.0, 1.0)


def mat_grass(key="grass"):
    """Césped pintado con manchas claras/oscuras; las caras laterales son tierra."""
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (0.35, 0.35, 0.35))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 1.5
    n.inputs["Detail"].default_value = 4
    nt.links.new(co, n.inputs["Vector"])
    fine = nt.nodes.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 40
    nt.links.new(co, fine.inputs["Vector"])
    g = _ramp(nt, n.outputs["Fac"], [(0.3, "#3b6e22"), (0.5, "#5a9432"), (0.7, "#7cb043")])
    g = _mix(nt, g, _maprange(nt, fine.outputs["Fac"], 0.3, 0.7, 0.85, 1.1), 1.0, "MULTIPLY")
    dirt = _ramp(nt, fine.outputs["Fac"], [(0.3, "#4a3422"), (0.7, "#6e5036")])
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Normal"], sep.inputs["Vector"])
    top = _maprange(nt, sep.outputs["Z"], 0.45, 0.75, 0.0, 1.0)
    _finish(key, nt, _mix(nt, dirt, g, top), edge_strength=0.15, ao_dist=0.4)
    return m


def mat_cliff(key="cliff", z_top=-0.5, z_bottom=-6.0):
    """Roca colgante: banda de tierra con raíces arriba, estratos grises/ocres abajo."""
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (1, 1, 1))
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Z"
    wave.inputs["Scale"].default_value = 0.32
    wave.inputs["Distortion"].default_value = 2.2
    wave.inputs["Detail"].default_value = 1
    nt.links.new(co, wave.inputs["Vector"])
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 2.5
    n.inputs["Detail"].default_value = 5
    nt.links.new(co, n.inputs["Vector"])
    strata = _ramp(nt, wave.outputs["Fac"], [(0.0, "#7a6656"), (0.45, "#8e735c"), (0.75, "#a07e5e"), (1.0, "#84705e")])
    strata = _mix(nt, strata, _maprange(nt, n.outputs["Fac"], 0.3, 0.7, 0.75, 1.2), 1.0, "MULTIPLY")
    dirt = _ramp(nt, n.outputs["Fac"], [(0.3, "#6e4a2e"), (0.7, "#8e6440")])
    h = _height_mix(nt, z_top - 0.9, z_top - 0.3)
    c = _mix(nt, strata, dirt, h)
    # más oscuro hacia la punta de abajo
    depth = _height_mix(nt, z_bottom, z_top - 1)
    c = _mix(nt, c, _maprange(nt, depth, 0, 1, 0.75, 1.0), 1.0, "MULTIPLY")
    _finish(key, nt, c, edge_strength=0.3, ao_dist=0.6)
    return m


def mat_leaf(light, mid, dark, key):
    """Copa de árbol: manchas de hoja + degradado de luz de arriba a abajo (muy WoW)."""
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (1.4, 1.4, 1.4))
    warp = nt.nodes.new("ShaderNodeTexNoise")
    warp.inputs["Scale"].default_value = 1.5
    warp.inputs["Detail"].default_value = 3
    nt.links.new(co, warp.inputs["Vector"])
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 2.4
    vor.inputs["Randomness"].default_value = 1.0
    nt.links.new(warp.outputs["Color"], vor.inputs["Vector"])
    blend = _mix(nt, (vor.outputs["Distance"]), (warp.outputs["Fac"]), 0.5)
    sepc = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(blend, sepc.inputs["Color"])
    leaves = _ramp(nt, sepc.outputs["Red"], [(0.15, light), (0.45, mid), (0.8, dark)])
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Normal"], sep.inputs["Vector"])
    sun = _maprange(nt, sep.outputs["Z"], -0.6, 0.9, 0.55, 1.25)
    _finish(key, nt, _mix(nt, leaves, sun, 1.0, "MULTIPLY"), edge_strength=0.2, ao_dist=0.8)
    return m


def mat_blade(base="#3a6a20", tip="#8cc04a", z0=-0.45, z1=0.0, key="blade"):
    """Briznas: oscuras en la raíz, claras en la punta (altura absoluta)."""
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    h = _height_mix(nt, z0, z1)
    _finish(key, nt, _ramp(nt, h, [(0.0, base), (1.0, tip)]), edge_strength=0.0, ao_dist=0.2)
    return m


def catmull(points, samples):
    """Curva Catmull-Rom por puntos (three) → lista de (pos, tangente)."""
    pts = [Vector(p) for p in points]
    pts = [pts[0] * 2 - pts[1]] + pts + [pts[-1] * 2 - pts[-2]]
    out = []
    nseg = len(pts) - 3
    for k in range(samples + 1):
        t = k / samples * nseg
        i = min(int(t), nseg - 1)
        u = t - i
        p0, p1, p2, p3 = pts[i : i + 4]
        pos = 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u**3)
        tan = 0.5 * ((-p0 + p2) + 2 * (2 * p0 - 5 * p1 + 4 * p2 - p3) * u + 3 * (-p0 + 3 * p1 - 3 * p2 + p3) * u * u)
        out.append((pos, tan.normalized()))
    return out


def tube(name, points, radii, mat=None, seg=8, cap_start=True, cap_end=True, smooth_angle=45, wobble=0.0, seed=1):
    """Tubo que sigue una polilínea (three) con radio variable: troncos, ramas y raíces."""
    rnd = random.Random(seed)
    pts = [Vector(p) for p in points]
    verts, faces, rings = [], [], []
    for i, p in enumerate(pts):
        a = pts[max(i - 1, 0)]
        b = pts[min(i + 1, len(pts) - 1)]
        t = (b - a).normalized()
        ref = Vector((0, 1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
        u = t.cross(ref).normalized()
        v = t.cross(u).normalized()
        ring = []
        for k in range(seg):
            ang = 2 * math.pi * k / seg
            r = radii[i] * (1 + rnd.uniform(-wobble, wobble))
            ring.append(len(verts))
            verts.append(tuple(p + (u * math.cos(ang) + v * math.sin(ang)) * r))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for k in range(seg):
            j = (k + 1) % seg
            faces.append((rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]))
    if cap_start:
        faces.append(tuple(reversed(rings[0])))
    if cap_end:
        faces.append(tuple(rings[-1]))
    return mesh_from(name, verts, faces, mat, smooth_angle)


def blades(name, items, mat):
    """
    Muchas briznas en una sola malla (rápido). items: (base(x,y,z), alto, ancho, ángulo_y, inclinación).
    Cada brizna es una pirámide triangular fina con la punta desplazada.
    """
    verts, faces = [], []
    for base, h, w, ay, lean in items:
        bx, by, bz = base
        i0 = len(verts)
        for k in range(3):
            a = ay + 2 * math.pi * k / 3
            verts.append((bx + math.cos(a) * w, by, bz + math.sin(a) * w))
        verts.append((bx + math.cos(ay) * lean * h, by + h, bz + math.sin(ay) * lean * h))
        faces += [(i0, i0 + 1, i0 + 3), (i0 + 1, i0 + 2, i0 + 3), (i0 + 2, i0, i0 + 3)]
    return mesh_from(name, verts, faces, mat, smooth_angle=1)


def orient(o, three_dir):
    """Si la mayoría de caras apunta en contra de `three_dir`, las da la vuelta todas (superficies abiertas)."""
    d = P(three_dir).normalized()
    score = sum(p.normal.dot(d) * p.area for p in o.data.polygons)
    if score < 0:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bm.to_mesh(o.data)
        bm.free()
    return o


def slab(name, outline, thick, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bev=0.004):
    """Prisma a partir de un contorno 2D [(x, y), …] en el plano XY (three), grosor en Z: hojas de armas, placas."""
    n = len(outline)
    verts = [(x, y, -thick / 2) for x, y in outline] + [(x, y, thick / 2) for x, y in outline]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    o = mesh_from(name, verts, faces, mat, smooth_angle=30)
    if bev:
        bevel(o, bev, 1, 30)
    return place(o, loc, rot)
