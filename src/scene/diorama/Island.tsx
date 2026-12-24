import { useLayoutEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useBaked } from '../models/useBaked';
import { uTime } from '../shaders/time';
import { Grass } from './Grass';

/**
 * Isla flotante. Césped, camino, escalones y rocas (blender/assets/island_top.py), y la roca
 * colgante con raíces, enredaderas y rocas satélite (blender/assets/island_cliff.py), ya en
 * coordenadas del mundo. Las satélite ("Float0"…) flotan; la hierba va instanciada.
 */
export function Island() {
  const top = useBaked('island_top');
  const cliff = useBaked('island_cliff');
  const floats = useMemo(() => cliff.children.filter((o) => o.name.startsWith('Float')).map((o, i) => ({ o, y: o.position.y, i })), [cliff]);

  useLayoutEffect(() => {
    for (const f of floats) f.o.rotation.order = 'YXZ';
  }, [floats]);
  useFrame(() => {
    const t = uTime.value;
    for (const { o, y, i } of floats) {
      o.position.y = y + Math.sin(t * 0.5 + i * 1.9) * 0.16;
      o.rotation.y = Math.sin(t * 0.13 + i) * 0.35;
      o.rotation.z = Math.sin(t * 0.37 + i * 2.3) * 0.04;
    }
  });

  return (
    <group>
      <primitive object={top} />
      <primitive object={cliff} />
      <Grass />
    </group>
  );
}
