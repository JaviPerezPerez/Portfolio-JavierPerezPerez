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
# Datos para los pases PBR (rugosidad/metal y normales) de cada material
_PBR: dict[str, dict] = {}


def reset_materials():
    _MATS.clear()
    _PBR.clear()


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


def _math(nt, op, a, b):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    for i, v in enumerate((a, b)):
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs["Value"]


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


def _noise(nt, co, scale, detail=3.0, rough=0.5):
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    n.inputs["Roughness"].default_value = rough
    nt.links.new(co, n.inputs["Vector"])
    return n.outputs["Fac"]


def _island(nt):
    """Valor 0..1 distinto en cada pieza suelta (tablón, sillar, teja, libro…) aunque compartan material."""
    return nt.nodes.new("ShaderNodeNewGeometry").outputs["Random Per Island"]


def _normal_z(nt):
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Normal"], sep.inputs["Vector"])
    return sep.outputs["Z"]


def _painted(nt, color, edge_strength=0.35, ao_dist=0.25):
    """
    El "pincel" de la escena, como shader:
      color × luz cenital pintada × oclusión ambiental + aristas gastadas.
    Se hornea a textura con un bake EMIT. El brillo ya no se pinta: sale de los mapas PBR.
    """
    up = _maprange(nt, _normal_z(nt), -1.0, 1.0, 0.58, 1.12)

    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.inputs["Distance"].default_value = ao_dist
    occl = _maprange(nt, ao.outputs["AO"], 0.0, 1.0, 0.3, 1.0)

    geo = nt.nodes.new("ShaderNodeNewGeometry")
    bev = nt.nodes.new("ShaderNodeBevel")
    bev.samples = 8
    bev.inputs["Radius"].default_value = 0.02
    dot = nt.nodes.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    nt.links.new(bev.outputs["Normal"], dot.inputs[0])
    nt.links.new(geo.outputs["Normal"], dot.inputs[1])
    # desgaste irregular: la arista solo aclara donde el ruido lo permite
    wear = _maprange(nt, _noise(nt, _coords(nt), 9.0, 4), 0.35, 0.65, 0.35, 1.0)
    edge = _math(nt, "MULTIPLY", _maprange(nt, dot.outputs["Value"], 0.7, 0.98, edge_strength * 0.6, 0.0), wear)

    c = _mix(nt, color, up, 1.0, "MULTIPLY")
    c = _mix(nt, c, occl, 1.0, "MULTIPLY")
    # la arista se aclara con el propio color (madera cruda, bronce vivo), no con naranja puro
    worn = _mix(nt, _mix(nt, color, (0.55, 0.45, 0.36), 0.45), (1.0, 1.0, 1.0), 0.06)
    return _mix(nt, c, worn, edge, "MIX")


def _finish(name, nt, color_socket, rough=0.8, metal=0.0, height=None, bump=0.012, **kw):
    """`rough` puede ser número o socket; `height` (socket 0..1) da el relieve del mapa de normales."""
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(_painted(nt, color_socket, **kw), em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    _PBR[name] = dict(nt=nt, out=out, em=em, rough=rough, metal=metal, height=height, bump=bump)


def _to_orm(d):
    """Cambia el material para emitir (1, rugosidad, metal): formato de glTF."""
    nt = d["nt"]
    comb = nt.nodes.new("ShaderNodeCombineColor")
    comb.inputs["Red"].default_value = 1.0
    if isinstance(d["rough"], (int, float)):
        comb.inputs["Green"].default_value = d["rough"]
    else:
        nt.links.new(d["rough"], comb.inputs["Green"])
    comb.inputs["Blue"].default_value = d["metal"]
    nt.links.new(comb.outputs["Color"], d["em"].inputs["Color"])


def _to_normal(d):
    """Superficie difusa con aristas suavizadas (nodo Bevel) y relieve procedural: para el pase NORMAL."""
    nt = d["nt"]
    bsdf = nt.nodes.new("ShaderNodeBsdfDiffuse")
    bev = nt.nodes.new("ShaderNodeBevel")
    bev.samples = 8
    bev.inputs["Radius"].default_value = 0.012
    normal = bev.outputs["Normal"]
    if d["height"] is not None:
        b = nt.nodes.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = 1.0
        b.inputs["Distance"].default_value = d["bump"]
        nt.links.new(d["height"], b.inputs["Height"])
        nt.links.new(normal, b.inputs["Normal"])
        normal = b.outputs["Normal"]
    nt.links.new(normal, bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], d["out"].inputs["Surface"])


def _new_mat(key):
    if key in _MATS:
        return None, None
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    _MATS[key] = m
    return m, nt


def mat_wood(base="#4a2e1e", dark="#1e110a", light="#7a5232", scale=6.0, axis="X", key=None, rough=0.62, var=0.28):
    """Madera: vetas onduladas en la dirección `axis` (de Blender), con tono y brillo propios en cada tabla."""
    key = key or f"wood_{base}_{axis}_{scale}"
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    stretch = {"X": (0.6, scale, scale), "Y": (scale, 0.6, scale), "Z": (scale, scale, 0.6)}[axis]
    isl = _island(nt)
    # cada tabla lee la veta en otro sitio: nada de dibujo continuo entre piezas
    co = nt.nodes.new("ShaderNodeVectorMath")
    co.operation = "ADD"
    off = nt.nodes.new("ShaderNodeCombineXYZ")
    for i, k in enumerate((37.0, 53.0, 71.0)):
        nt.links.new(_math(nt, "MULTIPLY", isl, k), off.inputs[i])
    nt.links.new(_coords(nt, stretch), co.inputs[0])
    nt.links.new(off.outputs["Vector"], co.inputs[1])
    co = co.outputs["Vector"]
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Z" if axis != "Z" else "X"
    wave.inputs["Scale"].default_value = 0.7
    wave.inputs["Distortion"].default_value = 9
    wave.inputs["Detail"].default_value = 3
    nt.links.new(co, wave.inputs["Vector"])
    fine = _noise(nt, co, 9.0, 5, 0.65)
    grain = _ramp(nt, wave.outputs["Fac"], [(0.0, dark), (0.35, base), (0.9, light)])
    grain = _mix(nt, hex_rgb(base), grain, 0.6)
    fibre = _maprange(nt, fine, 0.3, 0.7, 0.72, 1.14)
    tint = _maprange(nt, isl, 0.0, 1.0, 1 - var, 1 + var)
    c = _mix(nt, _mix(nt, grain, fibre, 1.0, "MULTIPLY"), tint, 1.0, "MULTIPLY")
    height = _math(nt, "ADD", _math(nt, "MULTIPLY", wave.outputs["Fac"], 0.45), _math(nt, "MULTIPLY", fine, 0.55))
    r = _math(nt, "ADD", _maprange(nt, fine, 0.3, 0.7, rough + 0.14, rough - 0.08), _maprange(nt, isl, 0, 1, -0.08, 0.08))
    _finish(key, nt, c, rough=r, height=height, bump=0.006)
    return m


def mat_flat(color="#888888", noise=0.15, key=None, edge=0.35, scale=8.0, rough=0.8, metal=0.0, bump=0.004, var=0.0, patina=None):
    """Color con variación suave (metales, tela, plumas, cuero). `patina`: segundo color en manchas."""
    key = key or f"flat_{color}_{noise}"
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    n = _noise(nt, _coords(nt, (scale,) * 3), 1.0, 5, 0.6)
    c = _mix(nt, hex_rgb(color), _maprange(nt, n, 0.3, 0.7, 1 - noise, 1 + noise), 1.0, "MULTIPLY")
    if patina:
        c = _mix(nt, c, hex_rgb(patina), _maprange(nt, _noise(nt, _coords(nt, (scale * 0.7,) * 3), 1.3, 4), 0.5, 0.68, 0.0, 0.6))
    if var:
        c = _mix(nt, c, _maprange(nt, _island(nt), 0, 1, 1 - var, 1 + var), 1.0, "MULTIPLY")
    r = _maprange(nt, n, 0.3, 0.7, min(rough + 0.14, 1.0), max(rough - 0.1, 0.05))
    _finish(key, nt, c, edge_strength=edge, rough=r, metal=metal, height=n, bump=bump)
    return m


def mat_stone(base="#4c4a55", mortar="#17151c", scale=5.0, key=None):
    key = key or f"stone_{base}_{scale}"
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (scale, scale, scale))
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    nt.links.new(co, vor.inputs["Vector"])
    n = _noise(nt, co, 3, 3)
    stones = _ramp(nt, vor.outputs["Distance"], [(0.0, mortar), (0.06, base), (0.4, base)])
    _finish(key, nt, _mix(nt, stones, _maprange(nt, n, 0.3, 0.7, 0.75, 1.2), 1.0, "MULTIPLY"), rough=0.88, height=n, bump=0.02)
    return m


def mat_parchment(key="parchment", lines=False, direction="Z"):
    """Pergamino envejecido. La escritura e ilustraciones las pinta React con canvas (nítidas y sin peso)."""
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (1, 1, 1))
    n = _noise(nt, co, 7, 5)
    paper = _ramp(nt, n, [(0.28, "#7a5f38"), (0.5, "#b0925f"), (0.75, "#c9b081")])
    # canto de las hojas: líneas muy finas
    if lines:
        w = nt.nodes.new("ShaderNodeTexWave")
        w.wave_type = "BANDS"
        w.bands_direction = direction
        w.inputs["Scale"].default_value = 60
        nt.links.new(co, w.inputs["Vector"])
        paper = _mix(nt, paper, _maprange(nt, w.outputs["Fac"], 0.2, 0.8, 0.62, 1.05), 1.0, "MULTIPLY")
    _finish(key, nt, paper, edge_strength=0.15, rough=0.9, height=n, bump=0.004)
    return m


def mat_rock(base="#55525a", moss=True, key=None, scale=1.6, moss_z=None, var=0.24):
    """
    Piedra tallada: cada bloque con su tono, picado con relieve y musgo en las caras de arriba.
    `moss_z=(z0, z1)`: además, humedad y musgo que suben desde el suelo (se desvanecen en z1).
    """
    key = key or f"rock_{base}_{moss}"
    m, nt = _new_mat(key)
    if m is None:
        return _MATS[key]
    co = _coords(nt, (scale, scale, scale))
    big = _noise(nt, co, 1.6, 4)
    fine = _noise(nt, co, 11.0, 6, 0.62)
    c = _mix(nt, hex_rgb(base), _maprange(nt, big, 0.3, 0.7, 0.74, 1.2), 1.0, "MULTIPLY")
    c = _mix(nt, c, _maprange(nt, fine, 0.32, 0.68, 0.7, 1.16), 1.0, "MULTIPLY")
    isl = _island(nt)
    c = _mix(nt, c, _maprange(nt, isl, 0, 1, 1 - var, 1 + var), 1.0, "MULTIPLY")
    # algunos bloques tiran a ocre
    c = _mix(nt, c, hex_rgb("#6a5842"), _maprange(nt, isl, 0.7, 1.0, 0.0, 0.4))
    if moss or moss_z:
        patch = _maprange(nt, fine, 0.44, 0.58, 0.0, 1.0)
        amount = _maprange(nt, _normal_z(nt), 0.5, 0.9, 0.0, 0.85)
        if moss_z:
            tc = nt.nodes.new("ShaderNodeTexCoord")
            sep = nt.nodes.new("ShaderNodeSeparateXYZ")
            nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
            low = _maprange(nt, _math(nt, "ADD", sep.outputs["Z"], _math(nt, "MULTIPLY", big, -0.9)), moss_z[0] - 0.45, moss_z[1] - 0.45, 0.8, 0.0)
            amount = _math(nt, "MAXIMUM", amount, low) if moss else low
        mossc = _ramp(nt, fine, [(0.4, "#1f2c14"), (0.7, "#4a5a28")])
        c = _mix(nt, c, mossc, _math(nt, "MULTIPLY", amount, patch))
    height = _math(nt, "ADD", _math(nt, "MULTIPLY", big, 0.5), _math(nt, "MULTIPLY", fine, 0.5))
    _finish(key, nt, c, edge_strength=0.3, rough=_maprange(nt, fine, 0.3, 0.7, 0.95, 0.74), height=height, bump=0.03)
    return m


# Paleta compartida: oriental nocturna (ébano, bermellón envejecido, teja carbón, bronce)
def palette():
    return {
        "wood": mat_wood("#4e3020", "#1f120b", "#7c5434", key="wood"),
        "wood_dark": mat_wood("#2c1c15", "#120a07", "#4a3022", key="wood_dark", rough=0.5),
        "wood_light": mat_wood("#6e4a2c", "#33200f", "#966c40", key="wood_light"),
        "wood_v": mat_wood("#4e3020", "#1f120b", "#7c5434", axis="Z", key="wood_v"),
        # laca: bermellón muy oscuro, saltado hasta la madera
        "lacquer": mat_flat("#4c1712", 0.22, key="lacquer", edge=0.55, rough=0.36, patina="#26100c", bump=0.003, var=0.12),
        "lacquer_purple": mat_flat("#2a1b30", 0.18, key="lacquer_purple", edge=0.5, rough=0.4, patina="#17101a"),
        "ebony": mat_flat("#1d1615", 0.22, key="ebony", edge=0.5, rough=0.34, patina="#2a1d18", bump=0.003),
        "gold": mat_flat("#a37a3c", 0.28, key="gold", edge=0.6, rough=0.4, metal=0.8, patina="#4a4230", scale=14),
        "iron": mat_flat("#45434a", 0.3, key="iron", edge=0.6, rough=0.5, metal=0.7, patina="#38261c", scale=14),
        "leather": mat_flat("#43201a", 0.25, key="leather", rough=0.55, scale=22, bump=0.006, patina="#2a1410"),
        "leather_dark": mat_flat("#1f1512", 0.25, key="leather_dark", rough=0.55, scale=22, bump=0.006),
        "feather": mat_flat("#15161f", 0.35, key="feather", edge=0.35, scale=26, rough=0.42, patina="#1d2742", var=0.3, bump=0.004),
        "beak": mat_flat("#26242a", 0.2, key="beak", edge=0.35, rough=0.32, scale=30),
        "paper": mat_parchment(),
        "paper_flat": mat_parchment("paper_flat"),
        "paper_plain": mat_parchment("paper_plain"),
        "paper_edge": mat_parchment("paper_edge", lines=True),
        "cloth_blue": mat_flat("#202b46", 0.25, key="cloth_blue", rough=0.92, scale=30, bump=0.006),
        "cloth_red": mat_flat("#4a1a1a", 0.25, key="cloth_red", rough=0.92, scale=30, bump=0.006),
        "tile": mat_flat("#343844", 0.25, key="tile", edge=0.6, rough=0.5, patina="#2a3230", var=0.32, bump=0.008),
        "wax_red": mat_flat("#6e1820", 0.15, key="wax_red", edge=0.5, rough=0.35),
        "stone": mat_stone(),
        "rock": mat_rock(),
        "rock_dark": mat_rock("#3a383f", moss=False, key="rock_dark"),
        "rock_warm": mat_rock("#5f564e", key="rock_warm"),
        "mortar": mat_flat("#1c1918", 0.15, key="mortar", edge=0.0, rough=0.95),
        "plaster": mat_flat("#9c8462", 0.2, key="plaster", edge=0.1, scale=2.5, rough=0.92, patina="#6a5640", bump=0.01),
        "beam": mat_wood("#2e1e17", "#120a07", "#523626", key="beam", rough=0.5),
        "beam_v": mat_wood("#2e1e17", "#120a07", "#523626", axis="Z", key="beam_v", rough=0.5),
        "floor": mat_wood("#55341f", "#22130b", "#80552f", scale=4.0, key="floor", rough=0.42, var=0.34),
        "tile_dark": mat_flat("#20232b", 0.2, key="tile_dark", edge=0.35, rough=0.6),
        "soot": mat_flat("#0e0a09", 0.25, key="soot", edge=0.1, rough=0.95),
        "dark": mat_flat("#100e13", 0.15, key="dark", edge=0.3, rough=0.5),
    }


# ───────────────────────── horneado y exportación ─────────────────────────


def _select_only(objs):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


def _setup_cycles(samples):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.render.bake.margin = 8
    scene.cycles.device = "CPU"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "METAL"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
        except TypeError:
            continue
        if any(d.type == kind for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == kind
            scene.cycles.device = "GPU"
            break


def bake_and_export(objs, name: str, out_glb: str, out_png: str, size=1024, samples=16, pbr=True):
    """
    1. UV automáticas (todos los objetos comparten un atlas)
    2. Bakes a textura: color "pintado" (EMIT) y, si `pbr`, rugosidad/metal (EMIT) y normales, a la mitad de tamaño
    3. Sustituye los materiales por uno estándar con esas texturas
    4. Exporta GLB (texturas WebP) y deja la textura de color en PNG para revisarla
    """
    for o in objs:
        if not o.data.uv_layers:
            o.data.uv_layers.new(name="UVMap")

    _select_only(objs)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.006, scale_to_bounds=False)
    bpy.ops.uv.pack_islands(margin=0.004, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")

    used = {s.material.name: s.material for o in objs for s in o.material_slots if s.material}
    targets = {}
    for mat in used.values():
        node = mat.node_tree.nodes.new("ShaderNodeTexImage")
        mat.node_tree.nodes.active = node
        targets[mat.name] = node

    def bake(suffix, kind, px, srgb):
        img = bpy.data.images.new(f"{name}_{suffix}", px, px, alpha=False)
        img.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
        for node in targets.values():
            node.image = img
        _select_only(objs)
        bpy.ops.object.bake(type=kind)
        img.pack()
        return img

    _setup_cycles(samples)
    img = bake("baked", "EMIT", size, True)
    img.filepath_raw = out_png
    img.file_format = "PNG"
    img.save()
    orm = nrm = None
    if pbr:
        half = size // 2
        for k in used:
            _to_orm(_PBR[k])
        orm = bake("orm", "EMIT", half, False)
        for k in used:
            _to_normal(_PBR[k])
        nrm = bake("normal", "NORMAL", half, False)

    baked = bpy.data.materials.new(f"{name}_mat")
    baked.use_nodes = True
    nt = baked.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.9
    bsdf.inputs["Metallic"].default_value = 0.0
    if pbr:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = orm
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(t.outputs["Color"], sep.inputs["Color"])
        nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
        nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(t.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    for o in objs:
        o.data.materials.clear()
        o.data.materials.append(baked)
        for p in o.data.polygons:
            p.material_index = 0

    _select_only(objs)
    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_image_format="WEBP",
        export_image_quality=72,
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
    g = _ramp(nt, n.outputs["Fac"], [(0.28, "#1e2f16"), (0.48, "#33491f"), (0.62, "#475a28"), (0.76, "#5c5a2c")])
    g = _mix(nt, g, _maprange(nt, fine.outputs["Fac"], 0.3, 0.7, 0.85, 1.1), 1.0, "MULTIPLY")
    dirt = _ramp(nt, fine.outputs["Fac"], [(0.3, "#2c2018"), (0.7, "#4a3626")])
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
    strata = _ramp(nt, wave.outputs["Fac"], [(0.0, "#3a363c"), (0.4, "#57504f"), (0.72, "#6e6054"), (1.0, "#46424a")])
    strata = _mix(nt, strata, hex_rgb("#4e4a4e"), 0.5)
    strata = _mix(nt, strata, _maprange(nt, n.outputs["Fac"], 0.3, 0.7, 0.62, 1.3), 1.0, "MULTIPLY")
    dirt = _ramp(nt, n.outputs["Fac"], [(0.3, "#38281d"), (0.7, "#563e2b")])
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
