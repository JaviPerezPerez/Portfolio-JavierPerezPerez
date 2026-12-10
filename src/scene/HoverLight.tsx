import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, MathUtils, Vector3, type PointLight } from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import type { SectionId } from '@/types/content';
import { ANCHORS } from './layout';

/** Color y desplazamiento (hacia el interior de la sala) de la luz de realce por objeto. */
const GLOW: Record<SectionId, { color: string; offset: [number, number, number] }> = {
  about: { color: '#5ee7df', offset: [0, 0.2, 0.9] },
  projects: { color: '#b49cff', offset: [0.8, 0.3, 0] },
  skills: { color: '#ffb04a', offset: [0, 0, 0.9] },
  contact: { color: '#ffb04a', offset: [0.7, 0.2, 0] },
};

const tmpPos = new Vector3();
const tmpOffset = new Vector3();
const tmpColor = new Color();

/** Una única luz que se desplaza al objeto en hover (1 luz en vez de 4 en todos los shaders). */
export function HoverLight() {
  const light = useRef<PointLight>(null);
  useFrame((_, dt) => {
    const l = light.current;
    if (!l) return;
    const hovered = useSceneStore.getState().hovered;
    const k = 1 - Math.exp(-dt * 10);
    if (hovered) {
      const g = GLOW[hovered];
      tmpPos.fromArray(ANCHORS[hovered].focus).add(tmpOffset.fromArray(g.offset));
      if (l.intensity < 0.05) l.position.copy(tmpPos);
      else l.position.lerp(tmpPos, k);
      l.color.lerp(tmpColor.set(g.color), k);
    }
    l.intensity = MathUtils.lerp(l.intensity, hovered ? 4 : 0, k);
  });
  return <pointLight ref={light} intensity={0} distance={3} decay={2} />;
}
