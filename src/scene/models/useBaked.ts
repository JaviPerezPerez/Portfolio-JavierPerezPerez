import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { DoubleSide, FrontSide, Mesh, MeshLambertMaterial, MeshStandardMaterial, Vector2, type Material, type Object3D } from 'three';
import { useSceneStore, type Quality } from '@/store/useSceneStore';
import { withRim, withUnderglow } from '../shaders/rim';

/**
 * Modelos generados con Blender (`blender/build.py`): color con la oclusión "pintada" y,
 * en las piezas que se ven de cerca, mapas de rugosidad/metal y normales.
 *
 * Rendimiento: el exportador de glTF los carga como MeshPhysicalMaterial (el más caro).
 * Aquí se sustituyen por:
 *  - calidad alta → MeshStandardMaterial con sus mapas (madera, piedra, bronce, cuero…)
 *  - calidad baja, o piezas de MATTE → MeshLambertMaterial, solo con el color
 * El material es uno por modelo y calidad, compartido por todos sus clones.
 */
export const MODELS = ['island_top', 'island_cliff', 'table_set', 'bookshelf', 'panda_keg', 'tree_pine', 'tree_blossom', 'stone_lantern', 'signpost', 'tavern_floor', 'tavern_walls', 'tavern_trim', 'barrel', 'raven', 'sill_props', 'desk', 'lectern', 'questboard'] as const;
export type ModelName = (typeof MODELS)[number];

/** Sin mapas PBR (igual que MATTE en blender/build.py): vegetación, tierra y piezas lejanas. */
const MATTE: ReadonlySet<ModelName> = new Set(['island_top', 'island_cliff', 'tree_pine', 'tree_blossom', 'signpost', 'stone_lantern']);

/** Modelos con superficies abiertas (hojas, briznas): se pintan por las dos caras. */
const DOUBLE_SIDED: ReadonlySet<ModelName> = new Set(['island_cliff']);

/**
 * Piezas que miran hacia abajo (la roca colgante) apenas reciben luz de la escena:
 * su textura horneada emite un poco para que se lean de noche.
 */
const SELF_LIT: Partial<Record<ModelName, number>> = { island_cliff: 0.22 };

/** Muebles que se ven muy de cerca: con el relieve al completo, la veta parece tela. */
const SOFT_RELIEF: ReadonlySet<ModelName> = new Set(['desk', 'lectern', 'questboard']);

/** Fuerza del contraluz de luna: alta fuera, casi nada en el mobiliario interior. */
const RIM: Partial<Record<ModelName, number>> = {
  tavern_trim: 0.55,
  tavern_walls: 0.15,
  island_cliff: 0.5,
  tree_pine: 0.6,
  tree_blossom: 0.6,
  stone_lantern: 0.5,
  signpost: 0.5,
  raven: 0.9,
  desk: 0.15,
  lectern: 0.3,
};

/** No proyectan sombra (solo la reciben): son el "suelo" y nadie queda debajo. Ahorra la pasada de sombras. */
const NO_CAST: ReadonlySet<ModelName> = new Set(['island_top', 'island_cliff', 'tavern_floor', 'sill_props']);

export const modelUrl = (name: string) => `${import.meta.env.BASE_URL}models/${name}.glb?v=${__MODELS_VERSION__}`;
const url = (name: ModelName) => modelUrl(name);
/** Decodificador Draco servido por la propia web (public/draco), sin depender de un CDN. */
const DRACO = `${import.meta.env.BASE_URL}draco/`;

const materials = new Map<string, Material>();

function materialFor(name: ModelName, quality: Quality, src: MeshStandardMaterial): Material {
  const key = `${name}:${quality}`;
  const hit = materials.get(key);
  if (hit) return hit;
  const glow = SELF_LIT[name];
  const shared = {
    map: src.map,
    side: DOUBLE_SIDED.has(name) ? DoubleSide : FrontSide,
    ...(glow && src.map ? { emissiveMap: src.map, emissive: 0xffffff, emissiveIntensity: glow } : {}),
  };
  const mat: Material =
    quality === 'high' && !MATTE.has(name)
      ? new MeshStandardMaterial({ ...shared, roughnessMap: src.roughnessMap, metalnessMap: src.metalnessMap, metalness: 1, roughness: 1, normalMap: src.normalMap, normalScale: new Vector2(1, 1).multiplyScalar(SOFT_RELIEF.has(name) ? 0.45 : 1), envMapIntensity: 1 })
      : new MeshLambertMaterial(shared);
  if (RIM[name]) withRim(mat, RIM[name]);
  if (name === 'island_cliff') withUnderglow(mat);
  materials.set(key, mat);
  return mat;
}

/**
 * Pone a todos los modelos de `root` su material de calidad baja y devuelve cómo deshacerlo.
 * Lo usa Warmup para compilarlos ANTES de cambiar de calidad.
 */
export function swapToLow(root: Object3D): () => void {
  const undo: (() => void)[] = [];
  root.traverse((o) => {
    const name = o.userData.baked as ModelName | undefined;
    if (!name || !(o instanceof Mesh)) return;
    const current = o.material as MeshStandardMaterial;
    o.material = materialFor(name, 'low', current);
    undo.push(() => {
      o.material = current;
    });
  });
  return () => undo.forEach((f) => f());
}

/** Libera los materiales de calidad alta (la escena no vuelve a subir de calidad). */
export function disposeHigh() {
  for (const [key, mat] of materials) {
    if (!key.endsWith(':high')) continue;
    mat.dispose();
    materials.delete(key);
  }
}

export function useBaked(name: ModelName): Object3D {
  const { scene } = useGLTF(url(name), DRACO);
  const quality = useSceneStore((s) => s.quality);
  return useMemo(() => {
    const root = scene.clone(true);
    root.traverse((o) => {
      if (o instanceof Mesh) {
        o.userData.baked = name;
        o.castShadow = !NO_CAST.has(name);
        o.receiveShadow = true;
        o.material = materialFor(name, quality, o.material as MeshStandardMaterial);
      }
    });
    return root;
  }, [scene, name, quality]);
}

// Descarga en paralelo en cuanto se importa la escena (la pantalla de carga espera a todo)
for (const name of MODELS) useGLTF.preload(url(name), DRACO);
