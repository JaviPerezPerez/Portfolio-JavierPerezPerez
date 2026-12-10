import { useRef, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import { Vector3, type Group, type MeshStandardMaterial } from 'three';
import { useTranslation } from 'react-i18next';
import { useSceneStore } from '@/store/useSceneStore';
import type { SectionId } from '@/types/content';
import { GLOW } from './palette';

type V3 = readonly [number, number, number];

interface Props {
  id: SectionId;
  position: V3;
  rotationY?: number;
  /** Altura (local) del marcador flotante de "misión" */
  markerHeight: number;
  children: ReactNode;
}

const tmpScale = new Vector3();

/**
 * Envoltorio para objetos clicables:
 * - hover → cursor, ligero "pop" de escala y etiqueta (la luz de realce es
 *   una sola compartida: <HoverLight/>, para no multiplicar luces en el shader)
 * - marcador flotante tipo "!" de misión, visible en la vista general
 *   (indicador permanente para pantallas táctiles, donde no hay hover)
 * - clic/tap → goTo(id)
 * Cuando llegue el GLB, solo cambia `children`.
 */
export function Interactive({ id, position, rotationY = 0, markerHeight, children }: Props) {
  const { t } = useTranslation();
  const hovered = useSceneStore((s) => s.hovered === id);
  const isOverview = useSceneStore((s) => s.view === 'overview' && s.phase === 'idle');
  const setHovered = useSceneStore((s) => s.setHovered);
  const goTo = useSceneStore((s) => s.goTo);

  const body = useRef<Group>(null);
  const marker = useRef<Group>(null);
  const markerMat = useRef<MeshStandardMaterial>(null);

  useFrame(({ clock }, dt) => {
    const k = 1 - Math.exp(-dt * 10);
    const s = hovered ? 1.035 : 1;
    body.current?.scale.lerp(tmpScale.set(s, s, s), k);
    if (marker.current) {
      const ms = isOverview ? 1 : 0;
      marker.current.scale.lerp(tmpScale.set(ms, ms, ms), k);
    }
    if (markerMat.current) {
      const pulse = 1.2 + Math.sin(clock.elapsedTime * 3) * 0.5;
      markerMat.current.emissiveIntensity = hovered ? 4 : pulse;
    }
  });

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.pointerType === 'mouse') {
      setHovered(id);
      document.body.style.cursor = 'pointer';
    }
  };
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (useSceneStore.getState().hovered === id) setHovered(null);
    document.body.style.cursor = '';
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = '';
    goTo(id);
  };

  return (
    <group position={position as unknown as [number, number, number]} rotation={[0, rotationY, 0]}>
      <group ref={body} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
        {children}
      </group>

      <group ref={marker} position={[0, markerHeight, 0]}>
        <Float speed={2.5} rotationIntensity={0} floatIntensity={0.6} floatingRange={[-0.05, 0.05]}>
          {/* Clic en el marcador también abre la sección (más fácil en móvil) */}
          <mesh scale={[1, 1.7, 1]} onClick={onClick} onPointerOver={onOver} onPointerOut={onOut}>
            <octahedronGeometry args={[0.09, 0]} />
            <meshStandardMaterial ref={markerMat} color="#3a2a08" emissive={GLOW.gold} emissiveIntensity={1.5} toneMapped={false} />
          </mesh>
        </Float>
        {hovered && isOverview && (
          <Html center position={[0, 0.32, 0]} style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
            <div className="scene-label">{t(`sections.${id}.name`)}</div>
          </Html>
        )}
      </group>
    </group>
  );
}
