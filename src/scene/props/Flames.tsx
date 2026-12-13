import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh, PointLight } from 'three';
import { C, GLOW } from '../palette';

type V3 = [number, number, number];

function useFlicker(intensity: number) {
  const light = useRef<PointLight>(null);
  const flame = useRef<Mesh>(null);
  const seed = useMemo(() => Math.random() * 100, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed;
    const f = 0.82 + Math.sin(t * 9.3) * 0.07 + Math.sin(t * 23.7) * 0.04 + Math.sin(t * 2.9) * 0.07;
    if (light.current) light.current.intensity = intensity * f;
    if (flame.current) flame.current.scale.set(1, 0.85 + f * 0.3, 1);
  });
  return { light, flame };
}

interface CandleProps {
  position: V3;
  height?: number;
  /** Altura de un candelabro de hierro bajo la vela (0 = sin candelabro) */
  stand?: number;
  intensity?: number;
  withLight?: boolean;
}

export function Candle({ position, height = 0.2, stand = 0, intensity = 1.2, withLight = true }: CandleProps) {
  const { light, flame } = useFlicker(intensity);
  return (
    <group position={position}>
      {stand > 0 && (
        <>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.17, 0.04, 12]} />
            <meshPhongMaterial color={C.iron} specular="#6a6470" shininess={20} flatShading />
          </mesh>
          <mesh position={[0, stand / 2, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.025, stand, 8]} />
            <meshPhongMaterial color={C.iron} specular="#6a6470" shininess={20} flatShading />
          </mesh>
          <mesh position={[0, stand, 0]}>
            <cylinderGeometry args={[0.08, 0.05, 0.03, 12]} />
            <meshPhongMaterial color={C.iron} specular="#6a6470" shininess={20} flatShading />
          </mesh>
        </>
      )}
      <group position={[0, stand, 0]}>
        <mesh position={[0, height / 2, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.045, height, 12]} />
          <meshLambertMaterial color="#e6dac0" />
        </mesh>
        <mesh ref={flame} position={[0, height + 0.04, 0]}>
          <coneGeometry args={[0.02, 0.08, 8]} />
          <meshBasicMaterial color={GLOW.flame} toneMapped={false} />
        </mesh>
        {withLight && (
          <pointLight ref={light} position={[0, height + 0.14, 0]} color="#ff9a4a" intensity={intensity} distance={4} decay={1.6} />
        )}
      </group>
    </group>
  );
}

interface TorchProps {
  position: V3;
  rotationY?: number;
  intensity?: number;
}

/** Antorcha de pared: soporte + llama grande + luz cálida. */
export function Torch({ position, rotationY = 0, intensity = 5 }: TorchProps) {
  const { light, flame } = useFlicker(intensity);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[0.12, 0.22, 0.04]} />
        <meshPhongMaterial color={C.iron} specular="#6a6470" shininess={20} flatShading />
      </mesh>
      <mesh position={[0, 0.08, 0.16]} rotation={[0.35, 0, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.025, 0.42, 8]} />
        <meshLambertMaterial color={C.woodDark} flatShading />
      </mesh>
      <mesh ref={flame} position={[0, 0.34, 0.24]}>
        <coneGeometry args={[0.06, 0.2, 8]} />
        <meshBasicMaterial color={GLOW.flame} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 0.45, 0.4]} color="#ff8a3d" intensity={intensity} distance={7} decay={1.5} />
    </group>
  );
}
