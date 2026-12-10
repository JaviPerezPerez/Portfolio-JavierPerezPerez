import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector2, Vector3, type PerspectiveCamera } from 'three';
import gsap from 'gsap';
import { useSceneStore } from '@/store/useSceneStore';
import { resolveShot } from './shots';

const UP = new Vector3(0, 1, 0);
const tmpForward = new Vector3();
const tmpRight = new Vector3();
const tmpUp = new Vector3();

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Único dueño de la cámara.
 * - GSAP anima un "rig" virtual (posición, objetivo, fov, parallax),
 *   nunca la cámara directamente.
 * - Cada frame: cámara = rig + parallax de puntero, y lookAt(objetivo).
 * Así los tweens se pueden interrumpir a mitad sin saltos.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const view = useSceneStore((s) => s.view);
  const phase = useSceneStore((s) => s.phase);
  const setPhase = useSceneStore((s) => s.setPhase);

  const rig = useRef({ pos: new Vector3(), target: new Vector3(), fov: 40, parallax: 0 });
  const pointer = useRef(new Vector2());
  const prevView = useRef(view);
  const placed = useRef(false);

  // Posición inicial (lejos y alta) mientras carga
  useLayoutEffect(() => {
    if (placed.current) return;
    const shot = resolveShot('overview', width, height);
    const r = rig.current;
    r.pos.copy(shot.position).sub(shot.target).multiplyScalar(1.9).add(shot.target).add(new Vector3(0, 3, 0));
    r.target.copy(shot.target);
    r.fov = shot.fov + 6;
    placed.current = true;
  }, [width, height]);

  const started = phase !== 'loading';

  useLayoutEffect(() => {
    if (!started) return;
    const viewChanged = prevView.current !== view;
    prevView.current = view;
    const isIntro = useSceneStore.getState().phase === 'intro';

    const shot = resolveShot(view, width, height);
    const r = rig.current;
    const reduce = prefersReducedMotion();
    // intro largo · cambio de vista · reencuadre rápido tras un resize/rotación
    const duration = reduce ? 0.01 : isIntro ? 2.6 : viewChanged ? 1.5 : 0.45;

    const tl = gsap.timeline({
      defaults: { duration, ease: isIntro ? 'power2.out' : 'power3.inOut' },
      onComplete: () => {
        const next = view === 'overview' ? 'idle' : 'focused';
        if (useSceneStore.getState().phase !== next) setPhase(next);
      },
    });
    tl.to(r.pos, { x: shot.position.x, y: shot.position.y, z: shot.position.z }, 0)
      .to(r.target, { x: shot.target.x, y: shot.target.y, z: shot.target.z }, 0)
      .to(r, { fov: shot.fov, parallax: view === 'overview' ? 1 : 0.12 }, 0);

    return () => {
      tl.kill();
    };
  }, [view, width, height, started, setPhase]);

  useFrame((state, dt) => {
    const r = rig.current;
    // Parallax suave hacia el puntero (ratón o arrastre táctil)
    pointer.current.lerp(state.pointer, 1 - Math.exp(-dt * 2.5));

    tmpForward.copy(r.target).sub(r.pos).normalize();
    tmpRight.copy(tmpForward).cross(UP).normalize();
    tmpUp.copy(tmpRight).cross(tmpForward).normalize();

    const amount = r.parallax;
    camera.position
      .copy(r.pos)
      .addScaledVector(tmpRight, pointer.current.x * 0.9 * amount)
      .addScaledVector(tmpUp, pointer.current.y * 0.45 * amount);
    camera.lookAt(r.target);

    if (Math.abs(camera.fov - r.fov) > 1e-3) {
      camera.fov = r.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
