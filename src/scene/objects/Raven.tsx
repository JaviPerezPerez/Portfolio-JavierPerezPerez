import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, type Group, type Object3D } from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { useBaked } from '../models/useBaked';
import { Candle } from '../props/Flames';
import { uTime } from '../shaders/time';

/** Pivote del cuello: debe coincidir con NECK en blender/assets/raven.py */
const NECK: [number, number, number] = [0, 0.4, 0.1];
/** Giro del cuerpo sobre la repisa. */
const TURN = 0.85;
/** Ojos respecto al cuello. */
const EYE: [number, number, number] = [0.0445, 0.043, 0.062];

/**
 * Cuervo mensajero (contacto): se agarra al canto de la repisa, entre cartas lacradas y tintero.
 * Modelos: blender/assets/raven.py y sill_props.py. Mira a +Z, garras en y=0.
 */
export function Raven() {
  const model = useBaked('raven');
  const props = useBaked('sill_props');
  const parts = useMemo(
    () => ({
      body: model.getObjectByName('Raven'),
      head: model.getObjectByName('RavenHead'),
      tail: model.getObjectByName('RavenTail'),
    }),
    [model],
  );
  const eyes = useRef<Group>(null);
  const lids = useRef<Group>(null);
  const pose = useRef({ ry: 0, rz: 0, rx: 0 });

  useFrame((_, dt) => {
    const t = uTime.value;
    // El cuervo fija la mirada, la mantiene y salta a otro punto; un muelle rápido redondea el gesto.
    // Con su sección abierta mira más hacia la cámara.
    const facing = useSceneStore.getState().view === 'contact';
    const step = Math.floor(t * 0.55);
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 9);
    const p = pose.current;
    p.ry = MathUtils.lerp(p.ry, Math.sin(step * 2.3) * (facing ? 0.32 : 0.5) - (facing ? 0.12 : 0), k);
    p.rz = MathUtils.lerp(p.rz, Math.sin(step * 1.7) * 0.2, k);
    p.rx = MathUtils.lerp(p.rx, Math.sin(step * 3.1) * 0.1, k);
    const breath = Math.sin(t * 1.7);
    for (const o of [parts.head, eyes.current] as (Object3D | null | undefined)[]) {
      if (!o) continue;
      o.rotation.set(p.rx, p.ry, p.rz);
      o.position.y = NECK[1] + breath * 0.0025;
    }
    parts.body?.scale.set(1 + breath * 0.009, 1 + breath * 0.004, 1 + breath * 0.011);
    if (parts.tail) parts.tail.rotation.x = Math.sin(t * 0.9) * 0.03 + Math.max(0, Math.sin(t * 0.43)) ** 24 * 0.2;
    // parpadeo
    if (lids.current) lids.current.scale.y = Math.sin(t * 0.8) ** 2 > 0.996 ? 0.1 : 1;
  });

  return (
    <group>
      {/* Zona de clic invisible, más grande que el pájaro (dedos en móvil) */}
      <mesh position={[0, 0.28, -0.05]}>
        <boxGeometry args={[0.7, 0.75, 0.8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      {/* posado en tres cuartos: el perfil del pico se lee desde su sección y desde la vista general */}
      <group rotation={[0, TURN, 0]}>
        <primitive object={model} />
        <group ref={eyes} position={NECK}>
          <group ref={lids}>
            {[-1, 1].map((s) => (
              <group key={s} position={[s * EYE[0], EYE[1], EYE[2]]} rotation={[0, s * 1.05, 0]}>
                <mesh>
                  <sphereGeometry args={[0.0105, 14, 10]} />
                  <meshStandardMaterial color="#c9781c" emissive="#c25e0c" emissiveIntensity={0.7} roughness={0.12} />
                </mesh>
                <mesh position={[0, 0, 0.0072]}>
                  <sphereGeometry args={[0.0058, 10, 8]} />
                  <meshStandardMaterial color="#050406" roughness={0.05} />
                </mesh>
                <mesh position={[0.0025, 0.0038, 0.0118]}>
                  <sphereGeometry args={[0.0014, 6, 6]} />
                  <meshBasicMaterial color={[1.6, 1.7, 2]} toneMapped={false} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>

      {/* sill_props se modela en el espacio de la ventana (centro del círculo): se deshace el desfase del ancla */}
      <group position={[0, 0.97, -0.65]}>
        <primitive object={props} />
        <Candle position={[-0.72, -0.945, 0.42]} height={0.15} radius={0.034} intensity={1.7} />
      </group>
    </group>
  );
}
