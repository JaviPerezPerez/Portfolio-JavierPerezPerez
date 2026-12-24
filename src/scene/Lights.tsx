import { Environment, Lightformer } from '@react-three/drei';
import { useSceneStore } from '@/store/useSceneStore';
import { MOON_LIGHT } from './shaders/rim';
import { Sky } from './sky/Sky';

/**
 * Iluminación nocturna de alto contraste:
 * - luna direccional plateada desde atrás-derecha (única con sombras), la misma que se ve en el cielo
 * - hemisferio índigo muy bajo: las sombras son azules, nunca negras
 * - el calor lo aportan fuego, farolillos y velas (pointLights en sus props)
 * - en calidad alta, un entorno diminuto generado una vez da reflejos a bronce, laca, cristal y suelo
 */
export function Lights() {
  const quality = useSceneStore((s) => s.quality);
  const shadowSize = quality === 'high' ? 2048 : 1024;
  return (
    <>
      <Sky />

      <hemisphereLight args={['#7d92e0', '#4a3040', 1.05]} />
      <ambientLight color="#3d4a80" intensity={0.5} />
      <directionalLight
        position={MOON_LIGHT}
        color="#a9bcff"
        intensity={2.1}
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
      {/* relleno cálido desde la cámara para modelar volúmenes */}
      <directionalLight position={[10, 8, 12]} color="#ffb27a" intensity={0.6} />

      {quality === 'high' && (
        <Environment resolution={64} frames={1} environmentIntensity={0.55}>
          <color attach="background" args={['#10183a']} />
          <Lightformer form="circle" color="#c4d2ff" intensity={5} position={[5, 8, -7]} scale={4} target={[0, 0, 0]} />
          <Lightformer color="#ff9240" intensity={3.2} position={[-1.5, 0.6, -6]} scale={[5, 2.5, 1]} target={[0, 0, 0]} />
          <Lightformer color="#ffb060" intensity={1.4} position={[6, 1, 4]} scale={[3, 4, 1]} target={[0, 0, 0]} />
          <Lightformer color="#4a62c0" intensity={1.2} position={[-6, 3, 3]} scale={[3, 5, 1]} target={[0, 0, 0]} />
        </Environment>
      )}
    </>
  );
}
