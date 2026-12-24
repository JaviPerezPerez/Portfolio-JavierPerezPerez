import { useFrame } from '@react-three/fiber';

/**
 * Reloj único de todos los shaders de la escena: un solo uniform compartido.
 * Con `prefers-reduced-motion`, el ambiente (viento, humo, runas) va mucho más lento.
 */
export const uTime = { value: 0 };

const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 1;

export function ShaderClock() {
  useFrame((_, dt) => {
    uTime.value += Math.min(dt, 0.1) * calm;
  });
  return null;
}
