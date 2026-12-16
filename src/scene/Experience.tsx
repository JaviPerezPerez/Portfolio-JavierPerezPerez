import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, Preload } from '@react-three/drei';
import { EffectComposer, Bloom, HueSaturation, Vignette } from '@react-three/postprocessing';
import { useSceneStore } from '@/store/useSceneStore';
import { CameraRig } from './camera/CameraRig';
import { LoadProgress } from './LoadProgress';
import { Lights } from './Lights';
import { Room } from './Room';

/** Se monta cuando TODO lo que está en Suspense (GLB, texturas) ha cargado. */
function SceneReady() {
  const setSceneReady = useSceneStore((s) => s.setSceneReady);
  useEffect(() => setSceneReady(), [setSceneReady]);
  return null;
}

const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
/** Techo de DPR: retina en móvil cuesta 4-9× píxeles; 1.5 es buen compromiso. */
const MAX_DPR = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 1.5); // PC y móvil: por encima de 1.5× apenas se nota y cuesta mucho

export function Experience() {
  const quality = useSceneStore((s) => s.quality);
  const setQuality = useSceneStore((s) => s.setQuality);
  const goTo = useSceneStore((s) => s.goTo);
  const [dpr, setDpr] = useState(MAX_DPR);

  return (
    <Canvas
      shadows="soft"
      dpr={dpr}
      gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 46, near: 0.1, far: 160, position: [24, 20, 28] }}
      onCreated={(state) => {
        // Solo en desarrollo: acceso desde consola/tests (window.__r3f.camera, .scene…)
        if (import.meta.env.DEV) (window as unknown as { __r3f: unknown }).__r3f = state;
      }}
      onPointerMissed={(e) => {
        // clic en el vacío → volver a la vista general (solo clic principal)
        if (e.button === 0 && useSceneStore.getState().view !== 'overview') goTo('overview');
      }}
    >
      <color attach="background" args={['#120d2a']} />
      <fog attach="fog" args={['#1d1640', 28, 70]} />

      <PerformanceMonitor
        onDecline={() => {
          setDpr(1);
          setQuality('low');
        }}
        onIncline={() => setDpr(MAX_DPR)}
      />

      <LoadProgress />
      <CameraRig />
      <Lights />

      <Suspense fallback={null}>
        <Room />
        <Preload all />
        <SceneReady />
      </Suspense>

      {quality === 'high' && (
        <EffectComposer multisampling={isTouch ? 0 : 2}>
          <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.85} radius={0.72} />
          {/* WoW es muy saturado: ACES apaga el color, lo recuperamos un poco */}
          <HueSaturation saturation={0.18} />
          <Vignette offset={0.3} darkness={0.6} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
