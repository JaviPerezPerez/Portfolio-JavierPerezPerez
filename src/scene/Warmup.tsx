import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useThree } from '@react-three/fiber';
import { ACESFilmicToneMapping, HalfFloatType, Mesh, Texture, WebGLRenderTarget, type Group } from 'three';
import type { Camera, Scene, WebGLRenderer } from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { disposeHigh, swapToLow } from './models/useBaked';

const timeout = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Baja a calidad baja sin tirón: compila en segundo plano las variantes que va a necesitar
 * (dibujo directo a pantalla, sin entorno, materiales Lambert) y solo después cambia.
 */
export async function lowerQuality(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  const { quality, setQuality } = useSceneStore.getState();
  if (quality === 'low') return;
  const { environment } = scene;
  const { toneMapping } = gl;
  const target = gl.getRenderTarget();
  const undo = swapToLow(scene);
  scene.environment = null;
  gl.toneMapping = ACESFilmicToneMapping;
  gl.setRenderTarget(null);
  const compiled = gl.compileAsync(scene, camera);
  gl.setRenderTarget(target);
  gl.toneMapping = toneMapping;
  scene.environment = environment;
  undo();
  await Promise.race([compiled, timeout(8000)]).catch(() => undefined);
  setQuality('low');
  setTimeout(disposeHigh, 1000);
}

/**
 * Monta la escena oculta, compila todos los shaders en paralelo (KHR_parallel_shader_compile, sin
 * bloquear el hilo: la pantalla de carga sigue animada) y sube las texturas a la GPU. Solo entonces
 * se muestra y se avisa a la UI (`setSceneReady`). Así no hay tirones al empezar la intro.
 *
 * Los programas dependen del destino de render: con postprocesado se dibuja en un búfer HalfFloat
 * lineal; sin él, directamente en pantalla.
 */
export function Warmup({ children }: { children: ReactNode }) {
  const world = useRef<Group>(null);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const setSceneReady = useSceneStore((s) => s.setSceneReady);

  // Antes del primer render: nada de compilar "a la fuerza" dentro de un frame
  useLayoutEffect(() => {
    if (world.current) world.current.visible = false;
  }, []);

  useEffect(() => {
    const root = world.current;
    if (!root) return;
    let alive = true;
    const target = useSceneStore.getState().quality === 'high' ? new WebGLRenderTarget(4, 4, { type: HalfFloatType }) : null;

    // compile() solo cuenta las luces visibles: se muestra un instante, sin llegar a dibujar
    root.visible = true;
    const previous = gl.getRenderTarget();
    gl.setRenderTarget(target);
    const compiled = gl.compileAsync(scene, camera);
    gl.setRenderTarget(previous);
    root.visible = false;

    const textures = new Set<Texture>();
    root.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material])
        for (const v of Object.values(m)) if (v instanceof Texture) textures.add(v);
    });

    const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
    const run = async () => {
      // si algo falla o tarda demasiado, la escena se muestra igual (compilará al dibujar)
      await Promise.race([compiled, timeout(12000)]).catch(() => undefined);
      let n = 0;
      for (const t of textures) {
        if (!alive) return;
        if (t.image) gl.initTexture(t);
        if (++n % 6 === 0) await nextFrame();
      }
      if (!alive) return;
      root.visible = true;
      await nextFrame();
      await nextFrame();
      target?.dispose();
      if (alive) setSceneReady();
    };
    void run();
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, setSceneReady]);

  return <group ref={world}>{children}</group>;
}
