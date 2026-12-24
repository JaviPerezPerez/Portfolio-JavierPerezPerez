import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, LatheGeometry, Vector2, type Group, type Mesh, type PointLight } from 'three';
import { ROOM } from '../layout';
import { banner, lanternPaper } from '../painted/textures';
import { useBaked } from '../models/useBaked';
import { AllianceCrest, HordeCrest } from '../props/FactionCrest';
import { Flame } from '../props/Flames';
import { LightShaft } from '../props/LightShaft';
import { Motes, Smoke } from '../props/Particles';
import { uTime } from '../shaders/time';
import { MoonGlass } from './MoonGlass';

const H = ROOM.half;

type V3 = [number, number, number];

/* ───────────── Chimenea con fuego ───────────── */

function Fire() {
  const light = useRef<PointLight>(null);
  useFrame(() => {
    const t = uTime.value;
    if (light.current) light.current.intensity = 17 * (0.86 + Math.sin(t * 8.1) * 0.06 + Math.sin(t * 21.7) * 0.04 + Math.sin(t * 3.3) * 0.05);
  });
  return (
    <group>
      <Flame hearth position={[0, 0.22, 0]} width={0.95} height={1.15} />
      <Flame hearth position={[-0.22, 0.2, 0.1]} width={0.6} height={0.72} />
      <Flame hearth position={[0.24, 0.2, 0.06]} width={0.62} height={0.8} />
      {/* ascuas que saltan a la sala */}
      <Motes count={34} box={[0.8, 0.2, 0.5]} position={[0, 0.3, 0.15]} rise={2.1} sway={0.22} speed={0.32} size={0.035} glow={3} color="#ff7a2a" seed={8} />
      <pointLight ref={light} position={[0, 0.75, 0.85]} color="#ff8436" intensity={17} distance={10} decay={1.45} />
    </group>
  );
}

/* ───────────── Estandarte colgante ───────────── */

export function Banner({ kind, position, rotationY = 0, scale = 1 }: { kind: 'war' | 'lion'; position: V3; rotationY?: number; scale?: number }) {
  const tex = useMemo(() => banner(kind), [kind]);
  const sway = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (sway.current) sway.current.rotation.x = Math.sin(clock.elapsedTime * 0.9 + (kind === 'war' ? 0 : 2)) * 0.025;
  });
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* barra con puntas */}
      <mesh position={[0, 0.02, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 1.25, 8]} />
        <meshStandardMaterial color="#2a2420" metalness={0.7} roughness={0.5} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.7, 0.02, 0.12]} rotation={[0, 0, (-s * Math.PI) / 2]}>
          <coneGeometry args={[0.06, 0.18, 6]} />
          <meshStandardMaterial color={kind === 'war' ? '#2a2420' : '#8a6634'} metalness={0.8} roughness={0.35} />
        </mesh>
      ))}
      <mesh ref={sway} position={[0, -0.9, 0.12]} castShadow>
        {/* origen arriba para que oscile desde la barra */}
        <planeGeometry args={[1.0, 2.0]} />
        <meshStandardMaterial map={tex} alphaTest={0.5} side={DoubleSide} roughness={0.95} />
      </mesh>
    </group>
  );
}

/* ───────────── Farolillo de papel ───────────── */

/** Papel tensado sobre aros de bambú: perfil acanalado. */
const lanternShape = (() => {
  const pts: Vector2[] = [];
  const RIBS = 9;
  for (let i = 0; i <= RIBS * 3; i++) {
    const t = i / (RIBS * 3);
    const y = -0.29 + t * 0.58;
    const belly = 0.12 + 0.12 * Math.sin(Math.PI * t) ** 0.7;
    pts.push(new Vector2(belly - (i % 3 === 0 ? 0 : 0.008), y));
  }
  return new LatheGeometry(pts, 18);
})();

export function PaperLantern({ position, intensity = 3.6 }: { position: V3; intensity?: number }) {
  const ref = useRef<Group>(null);
  const paper = useMemo(() => lanternPaper(), []);
  useFrame(() => {
    if (ref.current) ref.current.rotation.z = Math.sin(uTime.value * 1.1 + position[0]) * 0.035;
  });
  return (
    <group position={position}>
      <group ref={ref}>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.3, 4]} />
          <meshLambertMaterial color="#1c1210" />
        </mesh>
        <mesh geometry={lanternShape}>
          <meshBasicMaterial map={paper} color={[1.35, 1.1, 0.95]} toneMapped={false} />
        </mesh>
        {[0.3, -0.3].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.05, 14]} />
            <meshStandardMaterial color="#6e5230" metalness={0.7} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, -0.36, 0]}>
          <sphereGeometry args={[0.024, 8, 6]} />
          <meshStandardMaterial color="#8a6634" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.012, 0.032, 0.24, 9]} />
          <meshLambertMaterial color="#5a1c1c" />
        </mesh>
        <pointLight position={[0, -0.1, 0.1]} color="#ffb27c" intensity={intensity} distance={5} decay={1.6} />
      </group>
    </group>
  );
}

/* ───────────── Composición del edificio ───────────── */

/**
 * La taberna: muros, suelo, chimenea, pilares, tejados y marco de la ventana vienen de
 * blender/assets/tavern_*.py (ya en coordenadas del mundo). Aquí solo lo que se anima o brilla.
 */
export function Building() {
  const floor = useBaked('tavern_floor');
  const walls = useBaked('tavern_walls');
  const trim = useBaked('tavern_trim');

  return (
    <group>
      <primitive object={floor} />
      <primitive object={walls} />
      <primitive object={trim} />

      {/* fuego del hogar (chimenea en (-1.4, 0, -H-0.1)) */}
      <group position={[-1.4, 0.05, -H + 0.45]}>
        <Fire />
      </group>
      <MoonGlass position={[-H + 0.21, 2.25, 1.3]} />

      {/* humo de la chimenea, haz de luna y polvo en suspensión */}
      <Smoke position={[-1.4, 5.85, -H - 0.05]} />
      <LightShaft from={[-H + 0.3, 2.25, 1.3]} r0={0.92} to={[0.1, 0.03, 1.0]} r1={1.35} color="#8fa8ff" intensity={0.17} />
      <Motes count={80} box={[7, 3.2, 7]} position={[0, 1.7, 0]} sway={0.35} speed={0.05} size={0.026} glow={0.8} color="#c9b89a" seed={21} />

      {/* emblemas de facción en relieve: Alianza junto a la chimenea, Horda en el muro izquierdo */}
      <AllianceCrest position={[0.55, 2.75, -H + 0.2]} />
      <HordeCrest position={[-H + 0.2, 2.65, 3.2]} rotationY={Math.PI / 2} />

      {/* farolillos colgados de los brazos de madera */}
      <PaperLantern position={[3.2, 3.05, -H + 0.68]} />
      {/* este ilumina además el tablón de misiones, de refilón */}
      <PaperLantern position={[-H + 0.68, 3.05, -0.3]} intensity={3.8} />
    </group>
  );
}
