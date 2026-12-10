import { useMemo } from 'react';
import { DoubleSide } from 'three';
import { rugCloth } from '../painted/textures';
import { Candle } from '../props/Flames';
import { useBaked } from '../models/useBaked';

type V3 = [number, number, number];

/*
 * Mobiliario de la taberna. Los modelos vienen de blender/assets/*.py;
 * aquí solo se colocan y se añaden las velas (llama animada).
 */

/** Barril con flejes (blender/assets/barrel.py). */
export function Barrel({ position, rotation = [0, 0, 0], scale = 1, lying = false }: { position: V3; rotation?: V3; scale?: number; lying?: boolean }) {
  const model = useBaked('barrel');
  return <primitive object={model} position={position} rotation={lying ? [0, rotation[1], Math.PI / 2] : rotation} scale={scale} />;
}

/** Barrilete pandaren octogonal sobre caballete (blender/assets/panda_keg.py). */
export function PandaKeg({ position, rotationY = 0 }: { position: V3; rotationY?: number }) {
  return <primitive object={useBaked('panda_keg')} position={position} rotation={[0, rotationY, 0]} />;
}

/** Mesa redonda con jarras, pan y tres taburetes (blender/assets/table_set.py). */
export function TableSet({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <primitive object={useBaked('table_set')} />
      <Candle position={[0.1, 0.83, 0.05]} height={0.14} withLight={false} />
    </group>
  );
}

/** Alfombra redonda: se queda en React por el estampado pintado en canvas. */
export function Rug({ position, radius = 1.9 }: { position: V3; radius?: number }) {
  const tex = useMemo(() => rugCloth(), []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[radius, 40]} />
      <meshStandardMaterial map={tex} roughness={1} side={DoubleSide} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
}

/** Panoplia: escudo con hacha y espada cruzadas (blender/assets/weapon_rack.py). */
export function WeaponRack({ position, rotationY = 0 }: { position: V3; rotationY?: number }) {
  return <primitive object={useBaked('weapon_rack')} position={position} rotation={[0, rotationY, 0]} />;
}

/** Estantería con libros y calavera-vela (blender/assets/bookshelf.py). */
export function Bookshelf({ position, rotationY = 0 }: { position: V3; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <primitive object={useBaked('bookshelf')} />
      <Candle position={[0.3, 2.3, 0]} height={0.1} withLight={false} />
    </group>
  );
}
