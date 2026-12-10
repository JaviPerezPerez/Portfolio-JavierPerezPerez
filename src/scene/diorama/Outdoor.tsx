import { useEffect, useMemo, useState } from 'react';
import { Sparkles } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useTranslation } from 'react-i18next';
import { useSceneStore } from '@/store/useSceneStore';
import { SECTIONS, type SectionId } from '@/types/content';
import { noRaycast, seeded } from '../palette';
import { useBaked } from '../models/useBaked';
import { signBoard, leadedGlass } from '../painted/textures';
import { ISLAND_TOP } from './Island';

type V3 = [number, number, number];

/* ───────────── Árboles y farol (modelos de Blender) ───────────── */

/** Cerezo pandaren en flor (blender/assets/tree_blossom.py). */
function BlossomTree({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <primitive object={useBaked('tree_blossom')} />
      <Sparkles raycast={noRaycast} count={30} scale={[4, 3, 4]} position={[-0.6, 4.4, 0]} size={4} speed={0.25} color="#ffb8d4" />
    </group>
  );
}

/** Roble del bosque, tipo Elwynn (blender/assets/tree_oak.py). */
function OakTree({ position }: { position: V3 }) {
  return <primitive object={useBaked('tree_oak')} position={position} />;
}

/** Farol de piedra pandaren (blender/assets/stone_lantern.py); aquí los cristales y la luz. */
function StoneLantern({ position, light = true, rotationY = 0 }: { position: V3; light?: boolean; rotationY?: number }) {
  const model = useBaked('stone_lantern');
  const glass = useMemo(() => leadedGlass({ warm: true }), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <primitive object={model} />
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.sin((i * Math.PI) / 2) * 0.2, 1.155, Math.cos((i * Math.PI) / 2) * 0.2]} rotation={[0, (i * Math.PI) / 2, 0]}>
          <planeGeometry args={[0.34, 0.4]} />
          <meshBasicMaterial map={glass} color={[2.2, 1.6, 1]} toneMapped={false} />
        </mesh>
      ))}
      {light && <pointLight position={[0, 1.2, 0.5]} color="#ffb05a" intensity={4} distance={5} decay={1.6} />}
    </group>
  );
}

/* ───────────── Setas luminosas ───────────── */

function GlowShrooms({ position, seed }: { position: V3; seed: number }) {
  const items = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: 5 }, () => ({ x: (rnd() - 0.5) * 0.8, z: (rnd() - 0.5) * 0.8, s: 0.5 + rnd() * 0.7 }));
  }, [seed]);
  return (
    <group position={position}>
      {items.map((m, i) => (
        <group key={i} position={[m.x, 0, m.z]} scale={m.s}>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.3, 6]} />
            <meshStandardMaterial color="#d8d0c0" roughness={1} />
          </mesh>
          <mesh position={[0, 0.3, 0]} scale={[1, 0.55, 1]}>
            <sphereGeometry args={[0.16, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshBasicMaterial color={[0.5, 1.4, 2.6]} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ───────────── Poste de señales (navegación en el mundo) ───────────── */

function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts.load('700 58px Cinzel').finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}

function Sign({ id, index }: { id: SectionId; index: number }) {
  const { t, i18n } = useTranslation();
  const goTo = useSceneStore((s) => s.goTo);
  const hovered = useSceneStore((s) => s.hovered === id);
  const setHovered = useSceneStore((s) => s.setHovered);
  const fonts = useFontsReady();
  const label = t(`sections.${id}.short`);
  const tex = useMemo(() => signBoard(label, `${i18n.resolvedLanguage}:${fonts}`), [label, i18n.resolvedLanguage, fonts]);
  const dir = index % 2 === 0 ? 1 : -1;
  const y = 2.05 - index * 0.42;

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = '';
    goTo(id);
  };

  return (
    <group position={[0, y, 0]} rotation={[0, dir * 0.35 + (index - 1.5) * 0.15, (index % 2 ? 1 : -1) * 0.04]}>
      <mesh
        position={[dir * 0.55, 0, 0.09]}
        scale={hovered ? 1.06 : 1}
        castShadow
        onClick={onClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.pointerType === 'mouse') {
            setHovered(id);
            document.body.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          if (useSceneStore.getState().hovered === id) setHovered(null);
          document.body.style.cursor = '';
        }}
      >
        <boxGeometry args={[1.25, 0.32, 0.06]} />
        <meshStandardMaterial attach="material-0" color="#5a3518" />
        <meshStandardMaterial attach="material-1" color="#5a3518" />
        <meshStandardMaterial attach="material-2" color="#5a3518" />
        <meshStandardMaterial attach="material-3" color="#5a3518" />
        <meshStandardMaterial attach="material-4" map={tex} roughness={0.9} emissive={hovered ? '#6a3a10' : '#000'} />
        <meshStandardMaterial attach="material-5" color="#5a3518" />
      </mesh>
      {/* punta de flecha */}
      <mesh position={[dir * 1.25, 0, 0.09]} rotation={[0, 0, dir > 0 ? -Math.PI / 2 : Math.PI / 2]}>
        <cylinderGeometry args={[0, 0.16, 0.2, 3]} />
        <meshStandardMaterial color="#7a4a24" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Signpost({ position }: { position: V3 }) {
  return (
    <group position={position} rotation={[0, -0.6, 0]}>
      {/* mástil, remate y pedregal: blender/assets/signpost.py */}
      <primitive object={useBaked('signpost')} />
      {SECTIONS.map((id, i) => (
        <Sign key={id} id={id} index={i} />
      ))}
    </group>
  );
}

/* ───────────── Composición exterior ───────────── */

export function Outdoor() {
  const y = ISLAND_TOP;
  return (
    <group>
      <BlossomTree position={[-6.0, y, -4.6]} />
      <OakTree position={[5.9, y, -4.4]} />
      <StoneLantern position={[0.0, y, 6.0]} />
      <StoneLantern position={[4.4, y, 7.0]} light={false} rotationY={0.5} />
      <Signpost position={[5.6, y, 2.4]} />
      <GlowShrooms position={[-5.6, y, 2.6]} seed={3} />
      <GlowShrooms position={[-3.0, y, 6.2]} seed={9} />
      <GlowShrooms position={[6.6, y, -0.8]} seed={14} />
      {/* luciérnagas */}
      <Sparkles raycast={noRaycast} count={40} scale={[16, 4, 16]} position={[0, 1.5, 0]} size={3} speed={0.3} color="#ffd27a" />
    </group>
  );
}
