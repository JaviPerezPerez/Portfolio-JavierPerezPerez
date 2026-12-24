import { useMemo } from 'react';
import {
  CanvasTexture,
  ExtrudeGeometry,
  MeshLambertMaterial,
  MeshPhongMaterial,
  Path,
  SRGBColorSpace,
  Shape,
  ShapeGeometry,
  Vector2,
  type BufferGeometry,
} from 'three';
import { noRaycast, seeded } from '../palette';

/**
 * Emblemas de facción en relieve (Horda y Alianza), colgados en los muros.
 *
 * Cada emblema se define UNA vez como contorno en "píxeles de imagen" (y hacia abajo).
 * Con ese mismo contorno se hace:
 *  - la geometría: ExtrudeGeometry con bisel de 1 segmento (canto anguloso, WoW/PS2)
 *  - la textura de la cara: un canvas pintado a mano con las mismas coordenadas,
 *    así las UV se calculan directamente desde la posición (sin desajustes).
 * El canto y el bisel usan un metal oscuro desgastado.
 */

type V3 = [number, number, number];
type Pt = [number, number];

/* ───────────── utilidades ───────────── */

/** Contorno simétrico a partir de la mitad derecha (dx desde el centro, y). */
function mirror(cx: number, half: Pt[]): Pt[] {
  const right = half.map(([dx, y]) => [cx + dx, y] as Pt);
  const left = half
    .slice(1, -1)
    .reverse()
    .map(([dx, y]) => [cx - dx, y] as Pt);
  return [...right, ...left];
}

interface Frame {
  /** tamaño del lienzo (px de imagen) */
  W: number;
  H: number;
  /** escala px → metros */
  s: number;
}

const toV = (f: Frame, [x, y]: Pt) => new Vector2((x - f.W / 2) * f.s, (f.H / 2 - y) * f.s);

function shapeFrom(f: Frame, pts: Pt[], holes: Pt[][] = []) {
  const sh = new Shape(pts.map((p) => toV(f, p)));
  for (const h of holes) sh.holes.push(new Path(h.map((p) => toV(f, p))));
  return sh;
}

/** UV = posición en el lienzo, para que la cara pintada encaje con el contorno. */
function planarUV(geo: BufferGeometry, f: Frame) {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / f.s + f.W / 2;
    const y = f.H / 2 - pos.getY(i) / f.s;
    uv.setXY(i, x / f.W, 1 - y / f.H);
  }
  uv.needsUpdate = true;
  return geo;
}

function extrude(f: Frame, shape: Shape, depth: number, bevel: number) {
  const g = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 1, // un solo chaflán: arista marcada, nada redondeado
    curveSegments: 4,
  });
  return planarUV(g, f);
}

const texCache = new Map<string, CanvasTexture>();
function paint(key: string, W: number, H: number, draw: (ctx: CanvasRenderingContext2D, rnd: () => number) => void, seed = 1) {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  draw(ctx, seeded(seed * 7919 + 31));
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

function tracePath(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

/** Arañazos y desconchones pintados (el "desgaste" de las texturas de WoW). */
function scratches(ctx: CanvasRenderingContext2D, rnd: () => number, W: number, H: number, light: string, dark: string, n = 90) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const a = rnd() * Math.PI;
    const l = 6 + rnd() * 26;
    ctx.strokeStyle = rnd() > 0.5 ? light : dark;
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
}

/** Canto pintado: sombra exterior + filo de luz arriba-izquierda. */
function paintedRim(ctx: CanvasRenderingContext2D, pts: Pt[], dark: string, light: string, width: number) {
  ctx.save();
  tracePath(ctx, pts);
  ctx.clip();
  ctx.lineJoin = 'miter';
  ctx.strokeStyle = dark;
  ctx.lineWidth = width * 2.2;
  tracePath(ctx, pts);
  ctx.stroke();
  ctx.translate(-3, -4);
  ctx.strokeStyle = light;
  ctx.lineWidth = width * 0.7;
  tracePath(ctx, pts);
  ctx.stroke();
  ctx.restore();
}

/* ───────────── HORDA ───────────── */

const HORDE: Frame = { W: 600, H: 1000, s: 1.55 / 1000 };
const HC = 300;

// Mitad derecha del contorno (dx, y): púas de la corona, hombros, cuernos y la cola.
const HORDE_OUT = mirror(HC, [
  [0, 0],
  [48, 58],
  [118, 38],
  [142, 112],
  [228, 128],
  [214, 192],
  [292, 268],
  [228, 302],
  [302, 372],
  [204, 386],
  [166, 432],
  [204, 526],
  [140, 500],
  [118, 566],
  [134, 646],
  [80, 618],
  [46, 704],
  [30, 852],
  [0, 1000],
]);

/** Hueco: arco (de 70° bajo la derecha a 110° bajo la izquierda, pasando por arriba) + tallo. */
function hordeKeyhole(): Pt[] {
  const r = 135;
  const cy = 320;
  const start = Math.atan2(115, 70); // ≈ 58.7°, y hacia abajo
  const end = Math.PI - start; // ≈ 121.3°
  const pts: Pt[] = [];
  const steps = 22;
  // Recorremos de `start` hacia atrás hasta `end - 2π` (pasa por -90° = arriba)
  for (let i = 0; i <= steps; i++) {
    const a = start - (i / steps) * (2 * Math.PI - (end - start));
    pts.push([HC + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  // tallo, de izquierda a la punta y vuelta a la derecha
  pts.push([HC - 52, 520], [HC - 22, 620], [HC, 728], [HC + 22, 620], [HC + 52, 520]);
  return pts;
}

const HORDE_GEM: Pt[] = [
  [HC, 252],
  [HC + 46, 326],
  [HC, 470],
  [HC - 46, 326],
];

function hordeFace() {
  return paint(
    'crest:horde',
    HORDE.W,
    HORDE.H,
    (ctx, rnd) => {
      const { W, H } = HORDE;
      // base carmesí con luz pintada arriba-izquierda
      const g = ctx.createLinearGradient(80, 0, 520, 1000);
      g.addColorStop(0, '#dc4234');
      g.addColorStop(0.45, '#a8221c');
      g.addColorStop(1, '#5c0e0c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // pinceladas de textura (manchas cálidas y frías)
      for (let i = 0; i < 260; i++) {
        ctx.fillStyle = rnd() > 0.5 ? `rgba(255,120,90,${0.05 + rnd() * 0.08})` : `rgba(40,0,10,${0.08 + rnd() * 0.12})`;
        ctx.beginPath();
        ctx.ellipse(rnd() * W, rnd() * H, 6 + rnd() * 22, 3 + rnd() * 8, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      // facetas talladas: líneas desde cada punta hacia el centro
      const out = HORDE_OUT;
      out.forEach(([x, y], i) => {
        if (i % 2) return;
        ctx.strokeStyle = 'rgba(255,190,160,0.25)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (HC - x) * 0.35, y + (360 - y) * 0.35);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(30,0,0,0.35)';
        ctx.beginPath();
        ctx.moveTo(x + 4, y + 5);
        ctx.lineTo(x + (HC - x) * 0.35 + 4, y + (360 - y) * 0.35 + 5);
        ctx.stroke();
      });
      scratches(ctx, rnd, W, H, 'rgba(255,210,190,0.35)', 'rgba(20,0,0,0.45)', 140);
      paintedRim(ctx, out, '#240606', 'rgba(255,200,180,0.75)', 14);
      // contorno del hueco: borde oscuro + filo de luz abajo (es un rebaje)
      const hole = hordeKeyhole();
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#2a0606';
      tracePath(ctx, hole);
      ctx.stroke();
      ctx.save();
      ctx.translate(2, 4);
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,170,140,0.5)';
      tracePath(ctx, hole);
      ctx.stroke();
      ctx.restore();
    },
    41,
  );
}

function gemFace() {
  return paint(
    'crest:horde-gem',
    HORDE.W,
    HORDE.H,
    (ctx) => {
      ctx.fillStyle = '#7a1210';
      ctx.fillRect(0, 0, HORDE.W, HORDE.H);
      const [t, r, b, l] = HORDE_GEM;
      // cuatro facetas con luz distinta
      const facet = (a: Pt, c: Pt, col: string) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(HC, 330);
        ctx.lineTo(a[0], a[1]);
        ctx.lineTo(c[0], c[1]);
        ctx.closePath();
        ctx.fill();
      };
      facet(l, t, '#e2554a');
      facet(t, r, '#b52a22');
      facet(r, b, '#6a0e0c');
      facet(b, l, '#9a1c18');
      ctx.strokeStyle = 'rgba(255,220,200,0.8)';
      ctx.lineWidth = 3;
      tracePath(ctx, HORDE_GEM);
      ctx.stroke();
    },
    42,
  );
}

/* ───────────── ALIANZA ───────────── */

const ALLY: Frame = { W: 500, H: 620, s: 1.3 / 620 };
const AC = 250;

// Escudo con melena en llamas arriba
const ALLY_OUT = mirror(AC, [
  [0, 4],
  [34, 34],
  [78, 14],
  [96, 52],
  [150, 40],
  [168, 84],
  [216, 92],
  [206, 142],
  [238, 192],
  [226, 300],
  [242, 382],
  [214, 424],
  [190, 500],
  [128, 570],
  [60, 604],
  [0, 618],
]);

// Cabeza de león (relieve dorado)
const LION = mirror(AC, [
  [0, 74],
  [18, 100],
  [44, 80],
  [52, 120],
  [96, 104],
  [98, 150],
  [142, 150],
  [126, 196],
  [168, 214],
  [132, 256],
  [162, 302],
  [122, 326],
  [132, 378],
  [86, 396],
  [72, 452],
  [40, 436],
  [22, 500],
  [0, 486],
]);

function allyFace() {
  return paint(
    'crest:ally',
    ALLY.W,
    ALLY.H,
    (ctx, rnd) => {
      const { W, H } = ALLY;
      // borde azul noche
      ctx.fillStyle = '#0c1740';
      ctx.fillRect(0, 0, W, H);
      // campo azul con degradado radial pintado
      const inner = ALLY_OUT.map(([x, y]) => [AC + (x - AC) * 0.86, 330 + (y - 330) * 0.88] as Pt);
      const g = ctx.createRadialGradient(AC - 50, 250, 20, AC, 330, 300);
      g.addColorStop(0, '#3c64d8');
      g.addColorStop(0.6, '#1f3c9e');
      g.addColorStop(1, '#122664');
      ctx.fillStyle = g;
      tracePath(ctx, inner);
      ctx.fill();
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle = rnd() > 0.5 ? `rgba(140,180,255,${0.04 + rnd() * 0.06})` : `rgba(5,10,40,${0.06 + rnd() * 0.1})`;
        ctx.beginPath();
        ctx.ellipse(rnd() * W, rnd() * H, 5 + rnd() * 18, 3 + rnd() * 6, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      // filete dorado entre borde y campo
      ctx.strokeStyle = '#d9a63a';
      ctx.lineWidth = 7;
      tracePath(ctx, inner);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,180,0.6)';
      ctx.lineWidth = 2;
      ctx.save();
      ctx.translate(-2, -2);
      tracePath(ctx, inner);
      ctx.stroke();
      ctx.restore();
      scratches(ctx, rnd, W, H, 'rgba(200,220,255,0.3)', 'rgba(0,0,20,0.4)', 90);
      paintedRim(ctx, ALLY_OUT, '#050a20', 'rgba(170,200,255,0.7)', 12);
    },
    43,
  );
}

function lionFace() {
  return paint(
    'crest:lion',
    ALLY.W,
    ALLY.H,
    (ctx, rnd) => {
      const { W, H } = ALLY;
      const g = ctx.createLinearGradient(120, 70, 380, 500);
      g.addColorStop(0, '#fff07a');
      g.addColorStop(0.45, '#f2c425');
      g.addColorStop(1, '#a86a10');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rnd() > 0.5 ? `rgba(255,255,210,${0.06 + rnd() * 0.1})` : `rgba(120,60,0,${0.06 + rnd() * 0.1})`;
        ctx.beginPath();
        ctx.ellipse(rnd() * W, rnd() * H, 4 + rnd() * 12, 2 + rnd() * 5, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      const ink = '#16246a';
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // melena: mechones en llamas que salen del centro
      ctx.lineWidth = 7;
      for (const s of [-1, 1]) {
        const strand = (pts: Pt[]) => {
          ctx.beginPath();
          pts.forEach(([dx, y], i) => (i ? ctx.lineTo(AC + s * dx, y) : ctx.moveTo(AC + s * dx, y)));
          ctx.stroke();
        };
        strand([[30, 150], [70, 130], [90, 170]]);
        strand([[96, 200], [124, 220]]);
        strand([[104, 260], [138, 290]]);
        strand([[96, 320], [112, 356]]);
        // ojos rasgados
        ctx.beginPath();
        ctx.moveTo(AC + s * 26, 232);
        ctx.lineTo(AC + s * 76, 214);
        ctx.lineTo(AC + s * 70, 246);
        ctx.closePath();
        ctx.fill();
        // pómulos / hocico
        strand([[22, 260], [40, 300], [70, 330]]);
        strand([[16, 372], [52, 390], [80, 372]]);
      }
      // frente: marca en "U" y nariz trapezoidal
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(AC - 12, 130);
      ctx.lineTo(AC - 12, 170);
      ctx.lineTo(AC + 12, 170);
      ctx.lineTo(AC + 12, 130);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(AC - 34, 300);
      ctx.lineTo(AC + 34, 300);
      ctx.lineTo(AC + 12, 340);
      ctx.lineTo(AC - 12, 340);
      ctx.closePath();
      ctx.fill();
      // barba
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(AC, 400);
      ctx.lineTo(AC, 470);
      ctx.stroke();
      scratches(ctx, rnd, W, H, 'rgba(255,255,230,0.4)', 'rgba(100,50,0,0.35)', 60);
      paintedRim(ctx, LION, '#6a3a06', 'rgba(255,255,220,0.9)', 8);
    },
    44,
  );
}

/* ───────────── Componente ───────────── */

function useMetal() {
  // Metal oscuro mate: Phong de brillo bajo, facetado (los chaflanes captan la luz del fuego)
  return useMemo(() => new MeshPhongMaterial({ color: '#3a302c', specular: '#8a7a6a', shininess: 18, flatShading: true }), []);
}

function Rivets({ points }: { points: V3[] }) {
  return (
    <>
      {points.map((p, i) => (
        <mesh key={i} position={p} raycast={noRaycast}>
          <octahedronGeometry args={[0.035, 0]} />
          <meshPhongMaterial color="#8a8078" specular="#ffffff" shininess={40} flatShading />
        </mesh>
      ))}
    </>
  );
}

const DEPTH = 0.06;
const BEVEL = 0.022;

export function HordeCrest({ position, rotationY = 0 }: { position: V3; rotationY?: number }) {
  const metal = useMetal();
  const { body, gem, back, faceMat, gemMat } = useMemo(() => {
    const body = extrude(HORDE, shapeFrom(HORDE, HORDE_OUT, [hordeKeyhole()]), DEPTH, BEVEL);
    const gem = extrude(HORDE, shapeFrom(HORDE, HORDE_GEM), DEPTH * 1.6, BEVEL * 0.8);
    const back = planarUV(new ShapeGeometry(shapeFrom(HORDE, hordeKeyhole())), HORDE);
    return {
      body,
      gem,
      back,
      faceMat: new MeshLambertMaterial({ map: hordeFace(), color: '#c2a698' }),
      gemMat: new MeshLambertMaterial({ map: gemFace(), color: '#b09088', emissive: '#4a0806', emissiveIntensity: 0.4 }),
    };
  }, []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* fondo negro del hueco, rehundido */}
      <mesh geometry={back} position={[0, 0, BEVEL * 0.2]} raycast={noRaycast}>
        <meshLambertMaterial color="#0d0b10" />
      </mesh>
      <mesh geometry={body} material={[faceMat, metal]} position={[0, 0, BEVEL]} castShadow raycast={noRaycast} />
      <mesh geometry={gem} material={[gemMat, metal]} position={[0, 0, BEVEL * 1.5]} castShadow raycast={noRaycast} />
      <Rivets points={[[0, 0.68, DEPTH + BEVEL * 2.2]]} />
    </group>
  );
}

export function AllianceCrest({ position, rotationY = 0 }: { position: V3; rotationY?: number }) {
  const metal = useMetal();
  const { shield, lion, shieldMat, lionMat, goldEdge } = useMemo(() => {
    return {
      shield: extrude(ALLY, shapeFrom(ALLY, ALLY_OUT), DEPTH, BEVEL),
      lion: extrude(ALLY, shapeFrom(ALLY, LION), DEPTH * 0.7, BEVEL * 0.7),
      shieldMat: new MeshLambertMaterial({ map: allyFace(), color: '#a8a8bc' }),
      lionMat: new MeshLambertMaterial({ map: lionFace(), color: '#cdb78e' }),
      goldEdge: new MeshPhongMaterial({ color: '#8a5a12', specular: '#ffe08a', shininess: 30, flatShading: true }),
    };
  }, []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={shield} material={[shieldMat, metal]} position={[0, 0, BEVEL]} castShadow raycast={noRaycast} />
      <mesh geometry={lion} material={[lionMat, goldEdge]} position={[0, 0, DEPTH + BEVEL * 2]} castShadow raycast={noRaycast} />
      <Rivets
        points={[
          [-0.36, -0.12, DEPTH + BEVEL * 2.2],
          [0.36, -0.12, DEPTH + BEVEL * 2.2],
          [0, -0.56, DEPTH + BEVEL * 2.2],
        ]}
      />
    </group>
  );
}
