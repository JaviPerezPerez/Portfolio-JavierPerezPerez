import { useMemo } from 'react';
import { Stars } from '@react-three/drei';
import { BackSide, Color, SphereGeometry, Float32BufferAttribute } from 'three';
import { useSceneStore } from '@/store/useSceneStore';

/** Cúpula de cielo nocturno con degradado violeta (como las noches de Elwynn). */
function SkyDome() {
  const geo = useMemo(() => {
    const g = new SphereGeometry(70, 32, 16);
    const top = new Color('#090820');
    const mid = new Color('#2a1f5a');
    const horizon = new Color('#5a3a6e');
    const colors: number[] = [];
    const p = g.attributes.position;
    const c = new Color();
    for (let i = 0; i < p.count; i++) {
      const t = p.getY(i) / 70; // -1..1
      if (t > 0.15) c.copy(mid).lerp(top, Math.min((t - 0.15) / 0.6, 1));
      else c.copy(horizon).lerp(mid, Math.max((t + 0.3) / 0.45, 0));
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    return g;
  }, []);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial vertexColors side={BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
}

/**
 * Iluminación "WoW nocturno":
 * - hemisferio violeta/ámbar alto: las texturas ya llevan la sombra pintada,
 *   así que la luz global es suave y generosa (nada de negros duros)
 * - luna direccional azulada desde atrás-izquierda (única con sombras)
 * - el calor lo aportan fuego, farolillos y velas (pointLights en sus props)
 */
export function Lights() {
  const quality = useSceneStore((s) => s.quality);
  const shadowSize = quality === 'high' ? 2048 : 1024;
  return (
    <>
      <SkyDome />
      <Stars radius={55} depth={10} count={1500} factor={3} saturation={0.4} fade speed={0.4} />
      {/* luna */}
      <mesh position={[-28, 26, -40]}>
        <sphereGeometry args={[3, 24, 24]} />
        <meshBasicMaterial color={[2.2, 2.3, 2.8]} toneMapped={false} fog={false} />
      </mesh>

      <hemisphereLight args={['#8a7ad8', '#5a3a20', 0.9]} />
      <ambientLight color="#4a3a6a" intensity={0.35} />
      <directionalLight
        position={[-14, 16, -8]}
        color="#a8b8ff"
        intensity={1.6}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={1}
        shadow-camera-far={45}
      />
      {/* contraluz cálido desde delante-derecha para modelar volúmenes */}
      <directionalLight position={[10, 8, 12]} color="#ffb070" intensity={0.55} />
    </>
  );
}
