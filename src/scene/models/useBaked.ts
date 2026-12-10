import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { DoubleSide, FrontSide, Mesh, MeshLambertMaterial, type MeshStandardMaterial, type Object3D } from 'three';

/**
 * Modelos generados con Blender (`blender/build.py`): textura única con la luz
 * "pintada" ya horneada. Aquí solo se clonan (para poder instanciar varias veces)
 * y se les activan las sombras.
 *
 * Rendimiento: el exportador de glTF los carga como MeshPhysicalMaterial (el más caro
 * de three). Como la luz ya va pintada en la textura, basta un MeshLambertMaterial:
 * mismo aspecto mate y mucho menos cálculo por píxel con varias luces.
 */
export const MODELS = ['island_top', 'island_cliff', 'table_set', 'bookshelf', 'weapon_rack', 'panda_keg', 'tree_oak', 'tree_blossom', 'stone_lantern', 'signpost', 'tavern_floor', 'tavern_walls', 'tavern_trim', 'barrel', 'raven', 'desk', 'lectern', 'questboard'] as const;
export type ModelName = (typeof MODELS)[number];

/** Modelos con superficies abiertas (briznas de hierba): se pintan por las dos caras. */
const DOUBLE_SIDED: ReadonlySet<ModelName> = new Set(['island_top']);

/**
 * Piezas que miran hacia abajo (la roca colgante) apenas reciben luz de la escena:
 * su textura horneada emite un poco para que se lean de noche.
 */
const SELF_LIT: Partial<Record<ModelName, number>> = { island_cliff: 0.4 };

/** No proyectan sombra (solo la reciben): son el "suelo" y nadie queda debajo. Ahorra la pasada de sombras. */
const NO_CAST: ReadonlySet<ModelName> = new Set(['island_top', 'island_cliff', 'tavern_floor']);

const url = (name: ModelName) => `${import.meta.env.BASE_URL}models/${name}.glb`;
/** Decodificador Draco servido por la propia web (public/draco), sin depender de un CDN. */
const DRACO = `${import.meta.env.BASE_URL}draco/`;

export function useBaked(name: ModelName): Object3D {
  const { scene } = useGLTF(url(name), DRACO);
  return useMemo(() => {
    const root = scene.clone(true);
    root.traverse((o) => {
      if (o instanceof Mesh) {
        o.castShadow = !NO_CAST.has(name);
        o.receiveShadow = true;
        const src = o.material as MeshStandardMaterial;
        const glow = SELF_LIT[name];
        o.material = new MeshLambertMaterial({
          map: src.map,
          side: DOUBLE_SIDED.has(name) ? DoubleSide : FrontSide,
          ...(glow && src.map ? { emissiveMap: src.map, emissive: 0xffffff, emissiveIntensity: glow } : {}),
        });
      }
    });
    return root;
  }, [scene, name]);
}

// Descarga en paralelo en cuanto se importa la escena (la pantalla de carga espera a todo)
for (const name of MODELS) useGLTF.preload(url(name), DRACO);
