import { useBaked } from '../models/useBaked';

/** Altura del césped: debe coincidir con TOP en blender/assets/_island.py */
const TOP = -0.45;

/**
 * Isla flotante. Césped, camino, escalones, rocas, matas y flores
 * (blender/assets/island_top.py) y la roca colgante con las rocas flotantes
 * (blender/assets/island_cliff.py), ya en coordenadas del mundo.
 */
export function Island() {
  const top = useBaked('island_top');
  const cliff = useBaked('island_cliff');
  return (
    <group>
      <primitive object={top} />
      <primitive object={cliff} />
    </group>
  );
}

export const ISLAND_TOP = TOP;
