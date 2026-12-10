import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import type { Group } from 'three';
import { GLOW, noRaycast } from '../palette';
import { Candle } from '../props/Flames';
import { useBaked } from '../models/useBaked';
import { useSceneStore } from '@/store/useSceneStore';

/**
 * Atril con el grimorio abierto (proyectos). El mueble y el libro vienen de
 * blender/assets/lectern.py; aquí solo lo mágico: runas, luz y chispas.
 * Mira a +Z local; el libro abierto a ~1.1 m.
 */
export function Grimoire() {
  const runes = useRef<Group>(null);
  // En vertical, el plano del cuervo pasa por detrás del atril: las runas lo taparían
  const hideMagic = useSceneStore((s) => s.view === 'contact');

  useFrame(({ clock }) => {
    if (!runes.current) return;
    runes.current.rotation.y = clock.elapsedTime * 0.4;
    runes.current.position.y = 1.72 + Math.sin(clock.elapsedTime * 1.3) * 0.05;
  });

  return (
    <group>
      <primitive object={useBaked('lectern')} />

      {/* Resplandor de las páginas */}
      <mesh position={[0, 1.235, 0.05]} rotation={[-Math.PI / 2 + 0.38, 0, 0]}>
        <planeGeometry args={[0.6, 0.4]} />
        <meshBasicMaterial color={[0.9, 0.7, 2.2]} toneMapped={false} transparent opacity={0.12} depthWrite={false} />
      </mesh>

      {/* Anillo de runas flotantes */}
      <group ref={runes} position={[0, 1.72, 0.05]} visible={!hideMagic}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.36, 0.008, 6, 48]} />
          <meshBasicMaterial color={GLOW.rune} toneMapped={false} />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36]} rotation={[0, -a, 0]}>
              <boxGeometry args={[0.04, 0.08, 0.01]} />
              <meshBasicMaterial color={GLOW.rune} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
      <pointLight position={[0, 1.9, 0.4]} color="#9b7bff" intensity={1.6} distance={3.5} decay={1.8} />
      <Sparkles visible={!hideMagic} raycast={noRaycast} count={22} scale={[0.9, 0.8, 0.9]} position={[0, 1.55, 0.05]} size={3} speed={0.35} color="#b79cff" />

      <Candle position={[-0.62, 0, 0.12]} stand={0.95} height={0.18} withLight={false} />
      <Candle position={[0.62, 0, 0.12]} stand={0.8} height={0.24} withLight={false} />
    </group>
  );
}
