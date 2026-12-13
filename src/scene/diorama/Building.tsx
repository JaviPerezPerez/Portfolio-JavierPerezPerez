import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { AdditiveBlending, DoubleSide, type Group, type Mesh, type PointLight } from 'three';
import { ROOM } from '../layout';
import { GLOW, noRaycast } from '../palette';
import { banner, leadedGlass } from '../painted/textures';
import { useBaked } from '../models/useBaked';
import { AllianceCrest, HordeCrest } from '../props/FactionCrest';

const H = ROOM.half;

type V3 = [number, number, number];

/* ───────────── Chimenea con fuego ───────────── */

function Fire() {
  const flames = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    flames.current?.children.forEach((c, i) => {
      const m = c as Mesh;
      const f = 0.8 + Math.sin(t * (7 + i * 1.7) + i) * 0.15 + Math.sin(t * 17.3 + i * 3) * 0.08;
      m.scale.set(1, f, 1);
    });
    if (light.current) light.current.intensity = 14 * (0.85 + Math.sin(t * 8.1) * 0.08 + Math.sin(t * 21.7) * 0.06);
  });
  const parts: { p: V3; s: number; c: [number, number, number] }[] = [
    { p: [0, 0.32, 0], s: 1.1, c: GLOW.flame },
    { p: [-0.22, 0.26, 0.05], s: 0.8, c: [4, 1.2, 0.3] },
    { p: [0.24, 0.26, -0.02], s: 0.85, c: [4, 1.2, 0.3] },
    { p: [0.05, 0.4, 0.08], s: 0.55, c: [5, 3.2, 1.2] },
  ];
  return (
    <group>
      <group ref={flames}>
        {parts.map((p, i) => (
          <mesh key={i} position={p.p} scale={p.s}>
            <coneGeometry args={[0.16, 0.55, 7]} />
            <meshBasicMaterial color={p.c} toneMapped={false} transparent opacity={0.92} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <Sparkles raycast={noRaycast} count={20} scale={[0.6, 1.4, 0.4]} position={[0, 0.9, 0]} size={3} speed={1.2} color="#ff9a3a" />
      <pointLight ref={light} position={[0, 0.7, 0.8]} color="#ff8a3a" intensity={14} distance={10} decay={1.4} castShadow={false} />
    </group>
  );
}

/* ───────────── Ventana-luna: solo el cristal y la luz (el marco está en tavern_trim) ───────────── */

function MoonGlass({ position }: { position: V3 }) {
  const glass = useMemo(() => leadedGlass({ warm: false, round: true }), []);
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0, 0.01]}>
        <circleGeometry args={[0.95, 40]} />
        <meshBasicMaterial map={glass} color={[1.4, 1.5, 1.9]} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0, 1.2]} color="#8aa6ff" intensity={3} distance={5} decay={1.6} />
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
          <meshStandardMaterial color={kind === 'war' ? '#2a2420' : '#e0b058'} metalness={0.8} roughness={0.35} />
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

/* ───────────── Farolillo de papel pandaren ───────────── */

export function PaperLantern({ position, light = true, color = '#c8321e' }: { position: V3; light?: boolean; color?: string }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.1 + position[0]) * 0.04;
  });
  return (
    <group position={position}>
      <group ref={ref}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.5, 4]} />
          <meshStandardMaterial color="#2a1a10" />
        </mesh>
        <mesh scale={[1, 1.15, 1]}>
          <sphereGeometry args={[0.24, 8, 6]} />
          <meshLambertMaterial color={color} emissive={color} emissiveIntensity={2.2} flatShading toneMapped={false} />
        </mesh>
        {[0.27, -0.27].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.06, 8]} />
            <meshPhongMaterial color="#c09040" specular="#ffe0a0" shininess={25} flatShading />
          </mesh>
        ))}
        <mesh position={[0, -0.42, 0]}>
          <coneGeometry args={[0.04, 0.22, 5]} />
          <meshLambertMaterial color="#e0b058" flatShading />
        </mesh>
        {light && <pointLight position={[0, -0.1, 0]} color="#ff7a4a" intensity={3.5} distance={5} decay={1.6} />}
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

      {/* emblemas de facción en relieve: Alianza junto a la chimenea, Horda en el muro izquierdo */}
      <AllianceCrest position={[0.55, 2.75, -H + 0.2]} />
      <HordeCrest position={[-H + 0.2, 2.65, 3.2]} rotationY={Math.PI / 2} />

      {/* farolillos colgados de los brazos de madera */}
      <PaperLantern position={[3.2, 3.05, -H + 0.68]} />
      <PaperLantern position={[-H + 0.68, 3.05, -0.3]} />
    </group>
  );
}
