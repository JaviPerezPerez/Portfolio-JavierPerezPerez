"""
Genera los modelos .glb del portfolio.

Uso (desde la raíz del proyecto):
    blender -b -P blender/build.py -- barrel raven      # solo esos
    blender -b -P blender/build.py                      # todos

Salidas:
    public/models/<asset>.glb          → lo que carga la web
    blender/out/<asset>_bake.png       → textura horneada (para revisar)
    blender/out/<asset>_preview.png    → render de comprobación
"""
import importlib
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)

from lib import core  # noqa: E402

ASSETS = ["barrel", "raven", "desk", "lectern", "questboard", "tavern_floor", "tavern_walls", "tavern_trim", "island_top", "island_cliff", "tree_pine", "tree_blossom", "stone_lantern", "signpost", "table_set", "bookshelf", "weapon_rack", "panda_keg", "sill_props"]


# Solo color (mate, material Lambert en la web): vegetación, tierra y piezas lejanas. Igual que MATTE en useBaked.ts
MATTE = {"island_top", "island_cliff", "tree_pine", "tree_blossom", "signpost", "stone_lantern"}


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    names = argv or ASSETS
    models = os.path.join(ROOT, "public", "models")
    out = os.path.join(HERE, "out")
    os.makedirs(models, exist_ok=True)
    os.makedirs(out, exist_ok=True)

    for name in names:
        t0 = time.time()
        core.reset_scene()
        core.reset_materials()
        mod = importlib.import_module(f"assets.{name}")
        objs, size = mod.build()
        core.bake_and_export(
            objs,
            name,
            os.path.join(models, f"{name}.glb"),
            os.path.join(out, f"{name}_bake.png"),
            size=size,
            pbr=name not in MATTE,
        )
        core.render_preview(objs, os.path.join(out, f"{name}_preview.png"))
        tris = sum(len(o.data.loop_triangles) for o in objs if not o.data.calc_loop_triangles())
        print(f"[asset] {name}: {len(objs)} nodos, {tris} triángulos, {time.time() - t0:.1f}s")


main()
