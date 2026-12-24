import { BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, ConeGeometry, RepeatWrapping, SRGBColorSpace, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { DRAGON_BODY as B } from './config';

/** Geometría y texturas del dragón. Todo mira a +Z, con +Y arriba, y se genera una sola vez. */

type P = [number, number, number];

/** Tubo que se afina a lo largo de una curva: cuernos, bigotes, melena, garras. */
function taper(points: P[], r0: number, r1: number, segments = 10, sides = 6, flat = 1): BufferGeometry {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const frames = curve.computeFrenetFrames(segments, false);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const c = new Vector3();
  const v = new Vector3();
  for (let j = 0; j <= segments; j++) {
    const t = j / segments;
    curve.getPointAt(t, c);
    const r = r0 + (r1 - r0) * t ** 0.85;
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      v.copy(c)
        .addScaledVector(frames.normals[j], Math.cos(a) * r)
        .addScaledVector(frames.binormals[j], Math.sin(a) * r * flat);
      pos.push(v.x, v.y, v.z);
      uv.push(t, k / sides);
      if (j < segments && k < sides) {
        const i = j * (sides + 1) + k;
        idx.push(i, i + sides + 1, i + 1, i + 1, i + sides + 1, i + sides + 2);
      }
    }
  }
  return finish(pos, uv, idx);
}

/** Volumen por secciones elípticas a lo largo de Z: cráneo y mandíbula. [z, y, ancho, alto, cuadratura] */
function loft(sections: [number, number, number, number, number][], sides = 16): BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  sections.forEach(([z, y, w, h, sq], j) => {
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      pos.push(Math.sign(c) * Math.abs(c) ** sq * w, y + Math.sign(s) * Math.abs(s) ** sq * h, z);
      uv.push(j / 4, k / sides);
      if (j < sections.length - 1 && k < sides) {
        const i = j * (sides + 1) + k;
        idx.push(i, i + 1, i + sides + 1, i + 1, i + sides + 2, i + sides + 1);
      }
    }
  });
  return finish(pos, uv, idx);
}

function finish(pos: number[], uv: number[], idx: number[]) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const both = (make: (s: 1 | -1) => BufferGeometry[]) => [...make(1), ...make(-1)];
const cone = (r: number, h: number, at: P, rot: P) => new ConeGeometry(r, h, 6).rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]).translate(...at);

export function headGeometry() {
  const skull = mergeGeometries([
    loft([
      [-0.3, 0.02, 0.02, 0.02, 1],
      [-0.29, 0.02, 0.23, 0.22, 0.9],
      [-0.08, 0.07, 0.28, 0.25, 0.85],
      [0.14, 0.09, 0.27, 0.22, 0.8],
      [0.3, 0.06, 0.2, 0.15, 0.75],
      [0.5, 0.04, 0.155, 0.105, 0.75],
      [0.7, 0.06, 0.165, 0.115, 0.75],
      [0.82, 0.05, 0.13, 0.09, 0.85],
      [0.87, 0.03, 0.02, 0.02, 1],
    ]),
    // arcos de las cejas, pómulos y ollares
    ...both((s) => [
      taper([[s * 0.1, 0.24, 0.42], [s * 0.2, 0.29, 0.26], [s * 0.3, 0.3, 0.02], [s * 0.4, 0.4, -0.22]], 0.055, 0.008, 9, 6),
      taper([[s * 0.2, 0.0, 0.3], [s * 0.3, -0.02, 0.08], [s * 0.42, 0.04, -0.24]], 0.07, 0.006, 8, 6),
      new SphereGeometry(0.052, 8, 6).translate(s * 0.085, 0.14, 0.77),
    ]),
  ]);
  const horn = mergeGeometries(
    both((s) => [
      // asta de ciervo: rama principal y dos puntas
      taper([[s * 0.13, 0.25, -0.06], [s * 0.24, 0.5, -0.26], [s * 0.36, 0.68, -0.56], [s * 0.34, 0.92, -0.86]], 0.058, 0.01, 12, 7),
      taper([[s * 0.24, 0.5, -0.26], [s * 0.38, 0.68, -0.22], [s * 0.42, 0.86, -0.28]], 0.036, 0.006, 7, 6),
      taper([[s * 0.35, 0.67, -0.54], [s * 0.52, 0.8, -0.6], [s * 0.58, 0.96, -0.72]], 0.03, 0.005, 7, 6),
      // colmillos superiores
      cone(0.024, 0.13, [s * 0.115, -0.07, 0.72], [Math.PI, 0, 0]),
      cone(0.016, 0.07, [s * 0.14, -0.05, 0.6], [Math.PI, 0, 0]),
      cone(0.016, 0.07, [s * 0.145, -0.05, 0.5], [Math.PI, 0, 0]),
    ]),
  );
  // melena: mechones aplastados que salen de la nuca, más largos en el centro
  const tufts: BufferGeometry[] = [];
  for (let row = 0; row < 3; row++) {
    const n = 9 - row;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n - 0.5) * Math.PI * 1.55;
      const len = (0.95 - Math.abs(a) * 0.2) * (1 - row * 0.12) * (0.85 + ((i * 37 + row * 11) % 10) / 30);
      const x = Math.sin(a);
      const y = Math.cos(a);
      const z = -0.12 - row * 0.12;
      tufts.push(
        taper(
          [
            [x * 0.23, 0.05 + y * 0.2, z],
            [x * 0.42, 0.08 + y * 0.36, z - len * 0.32],
            [x * 0.46, 0.05 + y * 0.36, z - len * 0.7],
            [x * 0.38, 0.12 + y * 0.42, z - len],
          ],
          0.075,
          0.004,
          7,
          5,
          0.45,
        ),
      );
    }
  }
  const mane = mergeGeometries(tufts);
  const jaw = loft([
    [-0.02, 0, 0.02, 0.02, 1],
    [0, 0, 0.17, 0.05, 0.8],
    [0.25, -0.02, 0.135, 0.05, 0.8],
    [0.5, -0.01, 0.12, 0.045, 0.8],
    [0.6, 0.01, 0.07, 0.03, 0.9],
    [0.62, 0.01, 0.01, 0.01, 1],
  ]);
  const jawHorn = mergeGeometries(both((s) => [cone(0.02, 0.1, [s * 0.09, 0.07, 0.52], [0, 0, 0]), cone(0.013, 0.06, [s * 0.11, 0.055, 0.38], [0, 0, 0])]));
  const beard = mergeGeometries(
    [-0.09, -0.03, 0.04, 0.1].map((x, i) =>
      taper([[x, -0.04, 0.45 - i * 0.03], [x * 1.4, -0.24, 0.36], [x * 1.9, -0.42 - (i % 2) * 0.1, 0.16], [x * 1.6, -0.48 - (i % 2) * 0.12, -0.06]], 0.034, 0.003, 7, 5, 0.5),
    ),
  );
  const whiskers = mergeGeometries(
    both((s) => [
      taper([[s * 0.13, 0.05, 0.76], [s * 0.42, 0.1, 0.72], [s * 0.72, -0.04, 0.3], [s * 0.92, 0.12, -0.35], [s * 1.12, -0.02, -1.0], [s * 1.02, 0.14, -1.6]], 0.026, 0.004, 22, 5),
      taper([[s * 0.12, -0.02, 0.7], [s * 0.3, -0.16, 0.56], [s * 0.44, -0.22, 0.12], [s * 0.6, -0.12, -0.35]], 0.018, 0.003, 12, 4),
    ]),
  );
  return { skull, horn, mane, jaw, jawHorn, beard, whiskers };
}

export function legGeometry() {
  const limb = mergeGeometries([
    taper([[0, 0.1, 0], [0, -0.1, -0.13], [0, -0.22, -0.12]], 0.12, 0.062, 7, 8),
    taper([[0, -0.2, -0.13], [0, -0.28, 0.02], [0, -0.36, 0.1]], 0.066, 0.045, 6, 8),
    // penacho del codo
    taper([[0, -0.18, -0.14], [0, -0.14, -0.32], [0, -0.04, -0.5]], 0.05, 0.003, 6, 5, 0.4),
  ]);
  const toes: [number, number][] = [[-0.5, 0.16], [0, 0.2], [0.5, 0.16], [3.14, 0.1]];
  const claws = mergeGeometries(
    toes.map(([a, l]) => taper([[0, -0.36, 0.1], [Math.sin(a) * l * 0.7, -0.38, 0.1 + Math.cos(a) * l * 0.7], [Math.sin(a) * l * 1.15, -0.47, 0.1 + Math.cos(a) * l * 1.15]], 0.034, 0.004, 6, 5)),
  );
  return { limb, claws };
}

/** Aleta dorsal: llama curva y plana. Nace en y=0 y se inclina hacia -Z. */
export function finGeometry() {
  return taper([[0, -0.05, 0.05], [0, 0.18, 0], [0, 0.34, -0.12], [0, 0.42, -0.34]], 0.1, 0.004, 7, 6, 0.22);
}

/** Penacho de la cola: abanico de llamas. */
export function tailGeometry() {
  return mergeGeometries(
    [-2, -1, 0, 1, 2].map((i) =>
      taper([[0, 0, 0.1], [i * 0.1, 0.06, -0.3], [i * 0.23, 0.03 - Math.abs(i) * 0.02, -0.75 + Math.abs(i) * 0.12], [i * 0.24, 0.16, -1.3 + Math.abs(i) * 0.24]], 0.085, 0.004, 9, 5, 0.35),
    ),
  );
}

/** Escamas de obsidiana con filo; vientre de placas de bronce apagado. */
export function scalesTexture() {
  const W = 256;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1a1f33';
  ctx.fillRect(0, 0, W, H);
  const sw = 32;
  const sh = 16;
  for (let row = H / sh; row >= -1; row--) {
    for (let col = -1; col <= W / sw; col++) {
      const x = col * sw + (Math.abs(row) % 2) * (sw / 2);
      const y = row * sh;
      const g = ctx.createLinearGradient(x, y, x, y + sh * 1.5);
      g.addColorStop(0, '#12162a');
      g.addColorStop(0.7, '#2b3354');
      g.addColorStop(1, '#56639a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + 2, y + sh * 1.2, x + sw * 0.35, y + sh * 1.5, x + sw / 2, y + sh * 1.7);
      ctx.bezierCurveTo(x + sw * 0.65, y + sh * 1.5, x + sw - 2, y + sh * 1.2, x + sw, y);
      ctx.fill();
      ctx.strokeStyle = 'rgba(8,10,20,0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // vientre (abajo en la sección: v = 0,75 → y = H/4)
  const by = H * 0.25;
  const bh = 34;
  for (let x = 0; x < W; x += 32) {
    const g = ctx.createLinearGradient(x, 0, x + 32, 0);
    g.addColorStop(0, '#4a3a26');
    g.addColorStop(0.75, '#a3845a');
    g.addColorStop(1, '#2a2016');
    ctx.fillStyle = g;
    ctx.fillRect(x, by - bh, 32, bh * 2);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Radio del cuerpo a lo largo (0 = cuello, 1 = punta de la cola). */
export function radiusAt(u: number) {
  const neck = 0.62 + 0.38 * Math.sin(Math.min(u / 0.26, 1) * (Math.PI / 2));
  return B.radius * neck * Math.pow(1 - u, 0.72) + 0.02;
}
