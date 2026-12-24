import { Suspense, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, HueSaturation, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useSceneStore } from '@/store/useSceneStore';
import { CameraRig } from './camera/CameraRig';
import { LoadProgress } from './LoadProgress';
import { Lights } from './Lights';
import { Room } from './Room';
import { ParticleViewport } from './props/Particles';
import { ShaderClock } from './shaders/time';
import { Warmup, lowerQuality } from './Warmup';

const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
/** Techo de DPR: retina en móvil cuesta 4-9× píxeles; 1.5 es buen compromiso. */
const MAX_DPR = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 1.5); // PC y móvil: por encima de 1.5× apenas se nota y cuesta mucho

/** Si el equipo no llega a 50 fps: menos resolución y, preparado en segundo plano, calidad baja. */
function Quality({ setDpr }: { setDpr: (dpr: number) => void }) {
  const get = useThree((s) => s.get);
  return (
    <PerformanceMonitor
      onDecline={() => {
        setDpr(1);
        const { gl, scene, camera } = get();
        void lowerQuality(gl, scene, camera);
      }}
      onIncline={() => setDpr(MAX_DPR)}
    />
  );
}

export function Experience() {
  const quality = useSceneStore((s) => s.quality);
  const goTo = useSceneStore((s) => s.goTo);
  const [dpr, setDpr] = useState(MAX_DPR);

  return (
    <Canvas
      // PCF: "soft" ya no existe en three y obligaba a recompilar todos los materiales al primer render
      shadows="percentage"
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
      <color attach="background" args={['#0a0f24']} />
      <fog attach="fog" args={['#121a3c', 30, 78]} />

      <Quality setDpr={setDpr} />

      <ShaderClock />
      <ParticleViewport />
      <LoadProgress />
      <CameraRig />
      <Suspense fallback={null}>
        {/* se monta cuando TODO (GLB, texturas) ha cargado; Warmup compila y avisa a la UI */}
        <Warmup>
          <Lights />
          <Room />
        </Warmup>
      </Suspense>

      {quality === 'high' && (
        <EffectComposer multisampling={isTouch ? 0 : 2}>
          <Bloom mipmapBlur luminanceThreshold={0.95} luminanceSmoothing={0.3} intensity={0.7} radius={0.7} />
          {/* EffectComposer desactiva el tone mapping del renderer: sin este paso los rojos y naranjas se queman */}
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <HueSaturation saturation={0.08} />
          <Vignette offset={0.28} darkness={0.62} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
