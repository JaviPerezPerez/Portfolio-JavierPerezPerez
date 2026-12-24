import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3, type Object3D } from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { useSceneStore } from '@/store/useSceneStore';
import { noRaycast, seeded } from '../palette';
import { withRim } from '../shaders/rim';
import { uTime } from '../shaders/time';
import { useBaked } from '../models/useBaked';

type V3 = [number, number, number];
export type FoliageKind = 'pine' | 'blossom';

/**
 * Hojas instanciadas sobre el nodo "Canopy" del árbol (el volumen oscuro que sale de Blender):
 * cada hoja nace en un punto de la superficie y toma su normal, así la copa se ilumina como un
 * volumen y la silueta queda deshilachada. Una sola llamada de dibujo por árbol; el viento va en el shader.
 */
const KINDS = {
  blossom: { high: 6800, low: 2400, size: 0.15, shades: ['#6a2f50', '#b0688a', '#d99ab2', '#f0c9d2'], wind: 0.05 },
  pine: { high: 4600, low: 1800, size: 0.24, shades: ['#12251f', '#24423a', '#3d6152', '#6b8a6c'], wind: 0.025 },
} as const;

/** Flor de cuatro pétalos ligeramente plegada (blossom) o manojo de agujas en abanico (pine). */
function leafGeometry(kind: FoliageKind) {
  const v: number[] = [];
  if (kind === 'blossom') {
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + 0.2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const [c1, s1] = [Math.cos(a - 0.5), Math.sin(a - 0.5)];
      const [c2, s2] = [Math.cos(a + 0.5), Math.sin(a + 0.5)];
      v.push(0, 0, 0, c1 * 0.62, 0.16, s1 * 0.62, c * 0.95, 0.3, s * 0.95);
      v.push(0, 0, 0, c * 0.95, 0.3, s * 0.95, c2 * 0.62, 0.16, s2 * 0.62);
    }
  } else {
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI * 2) / 8;
      const lean = k % 2 ? 0.95 : 0.5;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const w = 0.075;
      v.push(-s * w, 0, c * w, s * w, 0, -c * w, c * lean, k % 2 ? 0.62 : 1, s * lean);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
  g.computeVertexNormals();
  return g;
}

export function Tree({ kind, position, scale = 1, rotationY = 0 }: { kind: FoliageKind; position: V3; scale?: number; rotationY?: number }) {
  const model: Object3D = useBaked(kind === 'pine' ? 'tree_pine' : 'tree_blossom');
  const quality = useSceneStore((s) => s.quality);

  const leaves = useMemo(() => {
    const spec = KINDS[kind];
    const canopy = model.getObjectByName('Canopy');
    if (!(canopy instanceof Mesh)) return null;
    const rnd = seeded(kind === 'pine' ? 41 : 97);
    const sampler = new MeshSurfaceSampler(canopy);
    Object.assign(sampler, { randomFunction: rnd }); // setRandomGenerator() aún no está en los tipos
    sampler.build();
    const count = quality === 'high' ? spec.high : spec.low;
    const size = spec.size * (quality === 'high' ? 1 : 1.55);

    const geometry = leafGeometry(kind);
    const normals = new Float32Array(count * 3);
    const material = withRim(new MeshLambertMaterial({ side: DoubleSide }), kind === 'pine' ? 0.35 : 0.22);
    const prev = material.onBeforeCompile;
    material.onBeforeCompile = (shader, renderer) => {
      prev.call(material, shader, renderer);
      shader.uniforms.uTime = uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 aNormal;\nuniform float uTime;')
        .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = normalize(normalMatrix * aNormal);')
        .replace(
          '#include <project_vertex>',
          /* glsl */ `
          vec3 base = instanceMatrix[3].xyz;
          float gust = sin(uTime * 1.1 + base.x * .9 + base.z * .7) + .5 * sin(uTime * 2.7 + base.y * 2.1 + base.x * 3.);
          transformed += (inverse(mat3(instanceMatrix)) * vec3(gust, gust * .35, gust * .6)) * ${spec.wind.toFixed(3)};
          #include <project_vertex>`,
        );
      // la normal es la del volumen: sin invertirla en las caras traseras
      shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
    };
    const rimKey = material.customProgramCacheKey.bind(material);
    material.customProgramCacheKey = () => `${rimKey()}|leaf-${kind}`;

    const mesh = new InstancedMesh(geometry, material, count);
    const p = new Vector3();
    const n = new Vector3();
    const up = new Vector3(0, 1, 0);
    const q = new Quaternion();
    const spin = new Quaternion();
    const m = new Matrix4();
    const s = new Vector3();
    const col = new Color();
    const tones = spec.shades.map((c) => new Color(c));
    for (let i = 0; i < count; i++) {
      sampler.sample(p, n);
      if (n.y < -0.35 && rnd() < 0.7) sampler.sample(p, n); // menos hojas bajo la copa
      p.addScaledVector(n, (rnd() - 0.25) * size * 0.9);
      normals.set([n.x, n.y * 0.8 + 0.2, n.z], i * 3);
      q.setFromUnitVectors(up, n.set(n.x + (rnd() - 0.5) * 0.9, n.y + (rnd() - 0.3) * 0.9, n.z + (rnd() - 0.5) * 0.9).normalize());
      q.multiply(spin.setFromAxisAngle(up, rnd() * Math.PI * 2));
      s.setScalar(size * (0.65 + rnd() * 0.75));
      mesh.setMatrixAt(i, m.compose(p, q, s));
      // tono: oscuro abajo y dentro, claro arriba
      const t = Math.min(Math.max(normals[i * 3 + 1] * 0.55 + 0.4 + (rnd() - 0.5) * 0.5, 0), 0.999) * (tones.length - 1);
      const k = Math.floor(t);
      mesh.setColorAt(i, col.copy(tones[k]).lerp(tones[k + 1], t - k));
    }
    geometry.setAttribute('aNormal', new InstancedBufferAttribute(normals, 3));
    mesh.receiveShadow = true;
    mesh.raycast = noRaycast;
    mesh.position.copy(canopy.position);
    mesh.computeBoundingSphere();
    return mesh;
  }, [model, kind, quality]);

  useEffect(
    () => () => {
      leaves?.geometry.dispose();
      (leaves?.material as MeshLambertMaterial | undefined)?.dispose();
      leaves?.dispose();
    },
    [leaves],
  );

  return (
    <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
      <primitive object={model} />
      {leaves && <primitive object={leaves} />}
    </group>
  );
}
