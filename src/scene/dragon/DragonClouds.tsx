import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { modelUrl } from '../models/useBaked';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, BufferGeometry, Color, Matrix4, Mesh, ShaderMaterial, Vector3, type Group } from 'three';
import { MOON_LIGHT } from '../shaders/rim';
import { LEG_RINGS } from './config';
import type { DragonState, Ring } from './Dragon';

/**
 * Nubes de vaho del dragón (public/models/nube.glb, cargado UNA vez y clonado).
 *
 *  - Una nube fija bajo cada pata, con la espiral gruesa hacia delante y la cola fina atrás.
 *  - Estela: un pool de TRAIL clones que nacen bajo las patas mientras vuela, se quedan
 *    flotando donde nacieron y encogen suavemente hasta desaparecer en LIFE segundos.
 *  - Racimos: al aparecer el dragón (DragonState.bursts).
 *
 * Todos los clones comparten geometría y material: solo cambian su matriz.
 */

const NUBE = modelUrl('nube');
const DRACO = `${import.meta.env.BASE_URL}draco/`;

/** Largo de la nube de cada pata (unidades del mundo). */
const FOOT_SIZE = 1.7;
/** Cuánto por debajo del anclaje de la pata va la nube (largo de la pata ≈ 0.7). */
const FOOT_DROP = 0.6;
const TRAIL = 15;
const LIFE = 2;
/** Segundos entre nubes de la estela (rota entre las cuatro patas). */
const TRAIL_EVERY = 0.13;

const tmpM = new Matrix4();
const tmpA = new Vector3();
const tmpB = new Vector3();

const smooth = (x: number) => {
  const t = Math.min(Math.max(x, 0), 1);
  return t * t * (3 - 2 * t);
};

/** Coloca `o` bajo la pata `i`, orientado con el marco del anillo (como `place` en Dragon.tsx). */
function placeFoot(o: Group | Mesh, R: Ring[], i: number) {
  const j = LEG_RINGS[i];
  const ring = R[j];
  const side = i % 2 ? 1 : -1;
  tmpA.crossVectors(ring.up, ring.t);
  tmpM.makeBasis(tmpA, ring.up, ring.t);
  o.quaternion.setFromRotationMatrix(tmpM);
  o.position
    .copy(ring.p)
    .addScaledVector(ring.side, side * ring.r * 0.8)
    .addScaledVector(ring.up, -(ring.r * 0.45 + FOOT_DROP));
}

interface Puff {
  mesh: Mesh;
  life: number;
  size: number;
  /** giro lento propio (solo en los racimos) */
  spin: number;
}

export function DragonClouds({ state }: { state: RefObject<DragonState> }) {
  const gltf = useGLTF(NUBE, DRACO);

  const res = useMemo(() => {
    // Geometría normalizada: largo 1 en Z, espiral gruesa (+X en el .glb) hacia +Z,
    // centrada en X/Z y con la parte de arriba en y = 0 (la pata "pisa" la nube).
    gltf.scene.updateMatrixWorld(true);
    let src: BufferGeometry | null = null;
    gltf.scene.traverse((o) => {
      if (!src && o instanceof Mesh) src = o.geometry.clone().applyMatrix4(o.matrixWorld);
    });
    const geo = (src as BufferGeometry | null) ?? new BufferGeometry();
    geo.rotateY(-Math.PI / 2);
    const box = new Box3().setFromBufferAttribute(geo.attributes.position as never);
    const size = box.getSize(new Vector3());
    const c = box.getCenter(new Vector3());
    geo.translate(-c.x, -box.max.y, -c.z);
    const k = 1 / Math.max(size.z, 1e-6);
    geo.scale(k, k, k);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    // Vaho de luna: opaco donde la nube es "gruesa" y transparente hacia el borde
    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uLit: { value: new Color('#a9bfff') }, uShade: { value: new Color('#2c3a78') }, uMoon: { value: MOON_LIGHT.clone().normalize() } },
      vertexShader: /* glsl */ `
        varying vec3 vN, vV, vW;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.);
          vN = normalMatrix * normal; vV = -mv.xyz; vW = mat3(modelMatrix) * normal;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uLit, uShade, uMoon; varying vec3 vN, vV, vW;
        void main() {
          float facing = abs(dot(normalize(vN), normalize(vV)));
          float lit = dot(normalize(vW), uMoon) * .5 + .5;
          gl_FragColor = vec4(mix(uShade, uLit, lit * lit), pow(min(facing, 1.), 1.7) * .42);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });

    const mk = () => {
      const m = new Mesh(geo, mat);
      m.raycast = () => {}; // decoración: no roba clics
      m.castShadow = false;
      return m;
    };
    const feet = LEG_RINGS.map(() => {
      const m = mk();
      m.scale.setScalar(FOOT_SIZE);
      return m;
    });
    const puffs: Puff[] = Array.from({ length: TRAIL }, () => {
      const m = mk();
      m.visible = false;
      return { mesh: m, life: 0, size: 1, spin: 0 };
    });
    return { geo, mat, feet, puffs };
  }, [gltf]);

  const feetGroup = useRef<Group>(null);
  const trailGroup = useRef<Group>(null);
  const run = useRef({ acc: 0, foot: 0, cursor: 0 });

  // Los clones se crean en useMemo: se cuelgan de sus grupos una vez montados
  useLayoutEffect(() => {
    const f = feetGroup.current;
    const t = trailGroup.current;
    if (!f || !t) return;
    res.feet.forEach((m) => f.add(m));
    res.puffs.forEach((p) => t.add(p.mesh));
    return () => {
      res.feet.forEach((m) => f.remove(m));
      res.puffs.forEach((p) => t.remove(p.mesh));
    };
  }, [res]);
  useLayoutEffect(() => () => {
    res.mat.dispose();
    res.geo.dispose();
  }, [res]);

  const spawn = (pos: Vector3, quat: Mesh['quaternion'], size: number, spin = 0) => {
    const r = run.current;
    const p = res.puffs[r.cursor];
    r.cursor = (r.cursor + 1) % TRAIL;
    p.mesh.position.copy(pos);
    p.mesh.quaternion.copy(quat);
    p.mesh.scale.setScalar(size);
    p.mesh.visible = true;
    p.life = LIFE;
    p.size = size;
    p.spin = spin;
  };

  useFrame((_, rawDt) => {
    const dt = Math.min(Math.max(rawDt, 0), 0.05);
    const s = state.current;
    if (!s) return;
    const R = s.rings;

    if (feetGroup.current) feetGroup.current.visible = s.flying;
    if (s.flying) {
      res.feet.forEach((m, i) => placeFoot(m, R, i));

      // estela: una nube nueva cada TRAIL_EVERY s, rotando entre las patas
      const r = run.current;
      r.acc += dt;
      while (r.acc >= TRAIL_EVERY) {
        r.acc -= TRAIL_EVERY;
        const foot = res.feet[r.foot];
        r.foot = (r.foot + 1) % res.feet.length;
        spawn(foot.position, foot.quaternion, FOOT_SIZE * (0.85 + Math.random() * 0.3));
      }

      // racimos (aparición): nubes grandes alrededor del anillo
      for (const j of s.bursts) {
        const ring = R[Math.min(Math.max(j, 0), R.length - 1)];
        for (let n = 0; n < 4; n++) {
          tmpB.set((Math.random() - 0.5) * 0.9, (Math.random() - 0.3) * 0.7, (Math.random() - 0.5) * 0.9).add(ring.p);
          const m = res.puffs[run.current.cursor].mesh;
          m.rotation.set(0, Math.random() * Math.PI * 2, 0);
          spawn(tmpB, m.quaternion, 1.5 + Math.random() * 0.8, (Math.random() - 0.5) * 0.8);
        }
      }
    }
    s.bursts.length = 0;

    // cada nube se queda donde nació y encoge suavemente hasta desaparecer
    for (const p of res.puffs) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      const age = 1 - p.life / LIFE;
      // nace con un pequeño "puf" (0.8 → 1) y luego se desvanece encogiendo
      const k = (0.8 + 0.2 * smooth(age / 0.12)) * (1 - smooth(age));
      p.mesh.scale.setScalar(p.size * k);
      if (p.spin) p.mesh.rotateY(p.spin * dt);
    }
  });

  return (
    <>
      <group ref={feetGroup} visible={false} />
      <group ref={trailGroup} />
    </>
  );
}

useGLTF.preload(NUBE, DRACO);
