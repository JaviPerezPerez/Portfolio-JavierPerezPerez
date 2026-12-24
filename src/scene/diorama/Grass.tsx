import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { noRaycast, seeded } from '../palette';
import { uTime } from '../shaders/time';

/**
 * Hierba y flores instanciadas con viento. La forma de la isla, el hueco de la casa y el camino
 * deben coincidir con blender/assets/_island.py.
 */
const R = 8.2;
export const ISLAND_TOP = -0.45;
const HOUSE = 4.72;
const PATH: [number, number][] = [
  [1.2, 5.0],
  [1.5, 5.3],
  [1.8, 5.6],
  [2.7, 6.2],
  [3.6, 6.6],
  [4.4, 6.4],
  [5.2, 6.1],
];
const edge = (a: number) => R * (0.95 + 0.03 * Math.sin(a * 3) + 0.025 * Math.sin(a * 7 + 1.3) + 0.015 * Math.sin(a * 13 + 0.4));

function spot(rnd: () => number, margin: number): [number, number] | null {
  const a = rnd() * Math.PI * 2;
  const r = Math.sqrt(0.28 + rnd() * 0.72) * edge(a) * 0.975;
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r;
  if (Math.abs(x) < HOUSE && Math.abs(z) < HOUSE) return null;
  for (const [px, pz] of PATH) if (Math.hypot(px - x, pz - z) < margin) return null;
  return [x, z];
}

/** Mata: siete briznas curvas de dos tramos. Color de vértice: raíz oscura, punta clara. */
function tuftGeometry() {
  const rnd = seeded(12);
  const pos: number[] = [];
  const col: number[] = [];
  for (let b = 0; b < 7; b++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * 0.11;
    const h = 0.55 + rnd() * 0.45;
    const lean = 0.12 + rnd() * 0.3;
    const w = 0.024 + rnd() * 0.012;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (side: number, y: number, out: number) => [c * (d + out) - s * side, y, s * (d + out) + c * side];
    const l0 = at(-w, 0, 0);
    const r0 = at(w, 0, 0);
    const l1 = at(-w * 0.75, h * 0.55, lean * 0.3);
    const r1 = at(w * 0.75, h * 0.55, lean * 0.3);
    const tip = at(0, h, lean);
    pos.push(...l0, ...r0, ...r1, ...l0, ...r1, ...l1, ...l1, ...r1, ...tip);
    for (const v of [0.3, 0.3, 0.8, 0.3, 0.8, 0.8, 0.8, 0.8, 1.35]) col.push(v, v, v * 0.92);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  // todas hacia arriba: la mata recibe la misma luz que el suelo y se funde con él
  g.setAttribute('normal', new BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
}

/** Florecilla: tallo y cinco pétalos. */
function flowerGeometry() {
  const pos: number[] = [-0.012, 0, 0, 0.012, 0, 0, 0, 0.9, 0];
  const col: number[] = [0.1, 0.16, 0.07, 0.1, 0.16, 0.07, 0.16, 0.24, 0.1];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const [c1, s1, c2, s2] = [Math.cos(a - 0.5), Math.sin(a - 0.5), Math.cos(a + 0.5), Math.sin(a + 0.5)];
    pos.push(0, 0.88, 0, c2 * 0.2, 0.98, s2 * 0.2, c1 * 0.2, 0.98, s1 * 0.2);
    col.push(0.5, 0.4, 0.3, 1, 1, 1, 1, 1, 1);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
}

function windMaterial() {
  const m = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace(
      '#include <project_vertex>',
      /* glsl */ `
      vec3 root = instanceMatrix[3].xyz;
      float gust = sin(uTime * 1.3 + root.x * .8 + root.z * .5) * .09 + sin(uTime * 3.1 + root.x * 3.7 + root.z * 2.9) * .035;
      transformed.xz += gust * position.y * position.y * vec2(1., .6);
      #include <project_vertex>`,
    );
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
  };
  m.customProgramCacheKey = () => 'grass-wind';
  return m;
}

const GREENS = ['#2c3f1d', '#3f5626', '#566a30', '#6d7440', '#4a5f3c'];
const PETALS = ['#b58aa0', '#c9b27a', '#8f86c0', '#c4bfb0'];

export function Grass() {
  const quality = useSceneStore((s) => s.quality);
  const { grass, flowers } = useMemo(() => {
    const high = quality === 'high';
    const material = windMaterial();
    const m = new Matrix4();
    const q = new Quaternion();
    const s = new Vector3();
    const p = new Vector3();
    const up = new Vector3(0, 1, 0);
    const col = new Color();
    const tint = new Color();

    const plant = (geo: BufferGeometry, target: number, seed: number, margin: number, tones: string[], size: () => number, clumped: boolean) => {
      const rnd = seeded(seed);
      const mesh = new InstancedMesh(geo, material, target);
      let n = 0;
      for (let guard = 0; n < target && guard < target * 14; guard++) {
        const at = spot(rnd, margin);
        if (!at) continue;
        const [x, z] = at;
        // zonas densas y calvas: el prado no es uniforme
        const patch = Math.sin(x * 1.1 + 2) * Math.cos(z * 0.9 - x * 0.4) + 0.4 * Math.sin(x * 3.1 - z * 2.3);
        if (clumped && patch < -0.35 && rnd() < 0.75) continue;
        const k = size() * (0.7 + rnd() * 0.6) * (clumped ? 0.85 + 0.3 * patch : 1);
        m.compose(p.set(x, ISLAND_TOP - 0.02, z), q.setFromAxisAngle(up, rnd() * 6.28), s.set(k, k * (0.8 + rnd() * 0.5), k));
        mesh.setMatrixAt(n, m);
        col.set(tones[Math.floor(rnd() * tones.length)]).lerp(tint.set(tones[1]), 0.35);
        mesh.setColorAt(n, col);
        n++;
      }
      mesh.count = n;
      mesh.receiveShadow = true;
      mesh.raycast = noRaycast;
      mesh.computeBoundingSphere();
      return mesh;
    };
    const rs = seeded(5);
    return {
      grass: plant(tuftGeometry(), high ? 3400 : 1100, 7, 0.85, GREENS, () => (high ? 0.42 : 0.6) * (rs() > 0.93 ? 1.7 : 1), true),
      flowers: plant(flowerGeometry(), high ? 170 : 70, 55, 1.0, PETALS, () => 0.34, false),
    };
  }, [quality]);

  useEffect(
    () => () => {
      for (const mesh of [grass, flowers]) {
        mesh.geometry.dispose();
        (mesh.material as MeshLambertMaterial).dispose();
        mesh.dispose();
      }
    },
    [grass, flowers],
  );

  return (
    <>
      <primitive object={grass} />
      <primitive object={flowers} />
    </>
  );
}
