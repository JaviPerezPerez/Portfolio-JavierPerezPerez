import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Object3D } from 'three';
import { GLOW } from '../palette';
import { useBaked } from '../models/useBaked';

/** Pivote del cuello: debe coincidir con NECK en blender/assets/raven.py */
const NECK: [number, number, number] = [0, 0.36, 0.1];

/** Cuervo mensajero (contacto). Modelo: blender/assets/raven.py. Mira a +Z, patas en y=0. */
export function Raven() {
  const model = useBaked('raven');
  const head = useMemo<Object3D | undefined>(() => model.getObjectByName('RavenHead'), [model]);
  const eyes = useRef<Group>(null);

  useFrame(({ clock }) => {
    // Movimientos de cabeza "a saltos", como un pájaro real
    const step = Math.floor(clock.elapsedTime * 0.8);
    const ry = Math.sin(step * 2.3) * 0.6;
    const rz = Math.sin(step * 1.7) * 0.25;
    for (const o of [head, eyes.current]) {
      if (!o) continue;
      o.rotation.y = ry;
      o.rotation.z = rz;
    }
  });

  return (
    <group>
      {/* Zona de clic invisible, más grande que el pájaro (dedos en móvil) */}
      <mesh position={[0, 0.25, 0.05]}>
        <boxGeometry args={[0.7, 0.7, 0.8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      <primitive object={model} />
      {/* Ojos ámbar: siguen a la cabeza */}
      <group ref={eyes} position={NECK}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.06, 0.02, 0.06]}>
            <sphereGeometry args={[0.013, 8, 8]} />
            <meshBasicMaterial color={GLOW.amber} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
