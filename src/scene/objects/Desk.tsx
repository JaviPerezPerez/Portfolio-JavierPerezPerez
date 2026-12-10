import { useMemo } from 'react';
import { GLOW, seeded } from '../palette';
import { Candle } from '../props/Flames';
import { useBaked } from '../models/useBaked';

/** Centro del marco del monitor: debe coincidir con (fy, fz) de blender/assets/desk.py */
const SCREEN: [number, number, number] = [0, 1.36, -0.22];

/**
 * Escritorio del "archimago programador" (sobre mí). Mueble, monitor, teclado,
 * libros y silla vienen de blender/assets/desk.py; aquí solo lo que brilla.
 * Origen: centro del escritorio a ras de suelo, mirando a +Z.
 */
export function Desk() {
  const model = useBaked('desk');

  const codeLines = useMemo(() => {
    const rnd = seeded(7);
    const palette = [GLOW.arcane, GLOW.rune, GLOW.gold, [1.2, 1.2, 1.4] as [number, number, number]];
    return Array.from({ length: 12 }, (_, i) => ({
      x: -0.44 + (i % 3 === 0 ? 0 : 0.06) + rnd() * 0.05,
      y: 0.2 - i * 0.036,
      w: 0.12 + rnd() * 0.42,
      color: palette[Math.floor(rnd() * palette.length)],
    }));
  }, []);

  return (
    <group>
      <primitive object={model} />

      {/* Pantalla con código */}
      <group position={SCREEN}>
        <mesh position={[0, 0, 0.004]}>
          <planeGeometry args={[1.08, 0.6]} />
          <meshBasicMaterial color="#04121a" />
        </mesh>
        {codeLines.map((l, i) => (
          <mesh key={i} position={[l.x + l.w / 2, l.y, 0.006]}>
            <planeGeometry args={[l.w, 0.014]} />
            <meshBasicMaterial color={l.color} toneMapped={false} />
          </mesh>
        ))}
        {/* gema del remate */}
        <mesh position={[0, 0.54, 0]}>
          <octahedronGeometry args={[0.055, 0]} />
          <meshBasicMaterial color={GLOW.arcane} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0, 0.6]} color="#4fd8e0" intensity={2.5} distance={3.2} decay={1.8} />
      </group>

      {/* Runas del teclado */}
      <mesh position={[-0.05, 0.906, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.54, 0.15]} />
        <meshBasicMaterial color={GLOW.rune} toneMapped={false} transparent opacity={0.22} depthWrite={false} />
      </mesh>

      {/* Pociones */}
      {[
        { x: -0.75, c: [0.3, 2.4, 0.6] as [number, number, number] },
        { x: -0.6, c: [2.4, 0.4, 2.2] as [number, number, number] },
      ].map((p) => (
        <group key={p.x} position={[p.x, 0.86, -0.25]}>
          <mesh position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.07, 12, 10]} />
            <meshStandardMaterial color={p.c} emissive={p.c} emissiveIntensity={0.6} transparent opacity={0.85} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.02, 0.025, 0.06, 8]} />
            <meshStandardMaterial color="#8a6a3a" />
          </mesh>
        </group>
      ))}
      <Candle position={[-0.88, 0.86, 0.15]} intensity={1.3} />
    </group>
  );
}
