import { Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Matrix4,
  MeshPhongMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  type Group,
  type InstancedMesh,
  type Mesh,
  type Points,
} from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { DRAGON_BODY as B, LEG_RINGS, DRAGON_ORBIT as O, DRAGON_SPEED as SPEED, DRAGON_TIMING as T } from './config';
import { DragonClouds } from './DragonClouds';

/**
 * Dragón Nimbo Negro: dragón oriental serpentino, low-poly estilo PS2/WoW.
 *
 * Cómo funciona (todo en un único useFrame, sin reservar memoria por frame):
 *  1. La trayectoria es una órbita cerrada alrededor de la isla (CatmullRom muestreada por
 *     longitud de arco): nunca entra en la taberna.
 *  2. La cabeza avanza por la curva; cada anillo del cuerpo va `length/segments` detrás,
 *     así el cuerpo sigue exactamente el camino que trazó la cabeza (como una serpiente).
 *  3. Encima se suma una onda lateral/vertical que recorre el cuerpo (más fuerte hacia la cola).
 *  4. Con esos anillos se reescribe la malla del cuerpo (sección hexagonal → facetado),
 *     y se colocan cabeza, patas, aletas dorsales y cola.
 *  5. Aparece tras la intro y da vueltas sin parar, volando solo.
 *  6. DragonClouds pone una nube bajo cada pata y deja una estela de nubes que se desvanecen.
 */

const N = B.segments; // anillos - 1
const RAD = 6; // lados de la sección (hexágono)
const SEG = B.length / N;
const SPIKES = Math.floor(N / 2) - 2;
const SPARKS = 90;
/** Anillo que marca el inicio de la vuelta (la cabeza arranca este tramo por delante). */
const START_RING = 9;
const ORBIT_C = new Vector3(...O.center);

export interface Ring {
  p: Vector3;
  t: Vector3;
  side: Vector3;
  up: Vector3;
  r: number;
}

/** Estado compartido por frame (lo lee DragonClouds). */
export interface DragonState {
  flying: boolean;
  s: number;
  nextStart: number;
  sparkCursor: number;
  sparkAcc: number;
  /** anillos donde soltar un racimo de nubes este frame (aparición) */
  bursts: number[];
  rings: Ring[];
}

const tmpM = new Matrix4();
const tmpA = new Vector3();
const tmpB = new Vector3();
const tmpC = new Vector3();
const WORLD_UP = new Vector3(0, 1, 0);

/* ───────────── texturas ───────────── */

function scalesTexture() {
  const W = 128;
  const H = 64;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#121218';
  ctx.fillRect(0, 0, W, H);
  // escamas en filas desplazadas con filo plateado
  const sw = 16;
  const sh = 10;
  for (let row = 0; row < H / sh + 1; row++) {
    for (let col = -1; col < W / sw + 1; col++) {
      const x = col * sw + (row % 2) * (sw / 2);
      const y = row * sh;
      const g = ctx.createLinearGradient(x, y, x, y + sh);
      g.addColorStop(0, '#2c2e3a');
      g.addColorStop(1, '#08080c');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + sw / 2, y + sh * 1.6, x + sw, y);
      ctx.fill();
      ctx.strokeStyle = 'rgba(190,200,225,0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 1);
      ctx.quadraticCurveTo(x + sw / 2, y + sh * 1.2, x + sw - 2, y + 1);
      ctx.stroke();
    }
  }
  // vientre: placas claras (v ≈ 0.75 → abajo en la sección)
  const by = H * 0.25 - 6;
  ctx.fillStyle = '#4a4a56';
  ctx.fillRect(0, by, W, 12);
  ctx.fillStyle = '#6a6a78';
  for (let x = 0; x < W; x += 8) ctx.fillRect(x, by, 6, 2);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(N / 4, 1);
  return t;
}

function sparkTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  // destello en cruz
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(15, 2, 2, 28);
  ctx.fillRect(2, 15, 28, 2);
  return new CanvasTexture(c);
}

/* ───────────── trayectoria ───────────── */

/**
 * Órbita cerrada: elipse alrededor de la isla con una ondulación suave en Y.
 * Se muestrea por longitud de arco para que la velocidad sea uniforme; `at(s)` da la
 * vuelta sola (s puede ser negativo o pasar de `length`), así la cola sigue a la cabeza
 * por la misma curva sin cortes al cerrar la vuelta.
 */
function buildPath() {
  const K = 160;
  const ctrl = Array.from({ length: K }, (_, i) => {
    const a = O.startAngle + O.direction * (i / K) * Math.PI * 2;
    const f = i / K;
    return new Vector3(
      O.center[0] + Math.cos(a) * O.radiusX,
      O.y + Math.sin(f * Math.PI * 2 * O.bobWaves) * O.bobAmp,
      O.center[2] + Math.sin(a) * O.radiusZ,
    );
  });
  const curve = new CatmullRomCurve3(ctrl, true, 'centripetal');
  const length = curve.getLength();
  const samples = Math.ceil(length * 8);
  const pts = curve.getSpacedPoints(samples); // cerrada: pts[samples] == pts[0]
  const at = (s: number, out: Vector3) => {
    const w = ((s % length) + length) % length;
    const f = (w / length) * samples;
    const i = Math.min(Math.floor(f), samples - 1);
    return out.copy(pts[i]).lerp(pts[i + 1], f - i);
  };
  return { length, at };
}

/* ───────────── geometría del cuerpo (se reescribe cada frame) ───────────── */

function buildBody() {
  const g = new BufferGeometry();
  const verts = (N + 1) * (RAD + 1);
  const pos = new BufferAttribute(new Float32Array(verts * 3), 3);
  pos.setUsage(DynamicDrawUsage);
  const uv = new Float32Array(verts * 2);
  const idx: number[] = [];
  for (let j = 0; j <= N; j++) {
    for (let k = 0; k <= RAD; k++) {
      const v = j * (RAD + 1) + k;
      uv[v * 2] = j / 4;
      uv[v * 2 + 1] = k / RAD;
      if (j < N && k < RAD) {
        const a = v;
        const b = v + RAD + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  g.setAttribute('position', pos);
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  // normales: las calcula el shader (flatShading), pero el pase de sombras las lee
  g.setAttribute('normal', new BufferAttribute(new Float32Array(verts * 3), 3));
  g.setIndex(idx);
  return g;
}

/** Radio del cuerpo a lo largo (0 = cuello, 1 = punta de la cola). */
function radiusAt(u: number) {
  const neck = 0.78 + 0.22 * Math.sin(Math.min(u / 0.18, 1) * (Math.PI / 2));
  return B.radius * neck * Math.pow(1 - u, 0.75) + 0.015;
}

/* ───────────── piezas de la cabeza ───────────── */

function Whisker({ side, mat }: { side: 1 | -1; mat: MeshPhongMaterial }) {
  const geo = useMemo(() => {
    const c = new CatmullRomCurve3([
      new Vector3(side * 0.12, -0.03, 0.72),
      new Vector3(side * 0.42, -0.1, 0.62),
      new Vector3(side * 0.75, 0.02, 0.2),
      new Vector3(side * 1.05, -0.12, -0.35),
      new Vector3(side * 1.2, 0.05, -0.8),
    ]);
    return new TubeGeometry(c, 14, 0.018, 3, false);
  }, [side]);
  return <mesh geometry={geo} material={mat} />;
}

function Head({ black, silver, red, eye }: { black: MeshPhongMaterial; silver: MeshPhongMaterial; red: MeshPhongMaterial; eye: MeshPhongMaterial }) {
  const jaw = useRef<Group>(null);
  const tongue = useRef<Mesh>(null);
  const whiskers = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (jaw.current) jaw.current.rotation.x = 0.18 + Math.max(0, Math.sin(t * 2.3)) * 0.35;
    if (tongue.current) tongue.current.scale.z = 0.7 + Math.abs(Math.sin(t * 9)) * 0.6;
    if (whiskers.current) whiskers.current.rotation.z = Math.sin(t * 3.1) * 0.12;
  });
  return (
    <group>
      {/* cráneo y hocico: cajas y prismas, aristas duras */}
      <mesh material={black} position={[0, 0.06, 0.08]} castShadow>
        <boxGeometry args={[0.48, 0.36, 0.56]} />
      </mesh>
      <mesh material={black} position={[0, 0.03, 0.56]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.21, 0.5, 5]} />
      </mesh>
      {/* cejas plateadas */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={silver} position={[s * 0.17, 0.25, 0.3]} rotation={[0.3, 0, s * -0.35]}>
          <boxGeometry args={[0.2, 0.06, 0.16]} />
        </mesh>
      ))}
      {/* ojos */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={eye} position={[s * 0.2, 0.14, 0.33]}>
          <octahedronGeometry args={[0.05, 0]} />
        </mesh>
      ))}
      {/* mandíbula con lengua bífida */}
      <group ref={jaw} position={[0, -0.1, 0.22]}>
        <mesh material={black} position={[0, -0.05, 0.25]} castShadow>
          <boxGeometry args={[0.32, 0.08, 0.52]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} material={silver} position={[s * 0.12, 0.02, 0.44]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.025, 0.08, 4]} />
          </mesh>
        ))}
        <mesh ref={tongue} material={red} position={[0, 0, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.03, 0.55, 4]} />
        </mesh>
      </group>
      {/* cuernos hacia atrás con una rama */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.22, -0.05]} rotation={[-1.1, 0, s * -0.25]}>
          <mesh material={silver} position={[0, 0.3, 0]} castShadow>
            <coneGeometry args={[0.06, 0.62, 4]} />
          </mesh>
          <mesh material={silver} position={[s * 0.06, 0.25, 0.05]} rotation={[0.6, 0, s * -0.7]}>
            <coneGeometry args={[0.03, 0.25, 4]} />
          </mesh>
        </group>
      ))}
      {/* melena de púas */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} material={i % 2 ? red : black} position={[(i - 2) * 0.09, 0.2 - Math.abs(i - 2) * 0.05, -0.22]} rotation={[-1.9, 0, (i - 2) * 0.35]}>
          <coneGeometry args={[0.05, 0.36, 4]} />
        </mesh>
      ))}
      {/* bigotes rojos largos */}
      <group ref={whiskers}>
        <Whisker side={1} mat={red} />
        <Whisker side={-1} mat={red} />
      </group>
    </group>
  );
}

function Leg({ black, silver }: { black: MeshPhongMaterial; silver: MeshPhongMaterial }) {
  return (
    <group>
      <mesh material={black} position={[0, -0.14, -0.05]} rotation={[0.5, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.065, 0.3, 4]} />
      </mesh>
      {[-1, 0, 1].map((i) => (
        <mesh key={i} material={silver} position={[i * 0.035, -0.29, 0.02]} rotation={[1.9, 0, i * 0.3]}>
          <coneGeometry args={[0.018, 0.11, 3]} />
        </mesh>
      ))}
    </group>
  );
}

/* ───────────── componente ───────────── */

export function Dragon() {
  const root = useRef<Group>(null);
  const bodyMesh = useRef<Mesh>(null);
  const spikes = useRef<InstancedMesh>(null);
  const head = useRef<Group>(null);
  const tail = useRef<Group>(null);
  const legs = useRef<(Group | null)[]>([]);
  const sparks = useRef<Points>(null);

  const res = useMemo(() => {
    const path = buildPath();
    const body = buildBody();
    const scales = scalesTexture();
    // Phong facetado: negro con brillos plateados duros en cada cara (look PS2, nada de PBR)
    const black = new MeshPhongMaterial({ color: '#ffffff', map: scales, specular: '#b8c4e0', shininess: 55, flatShading: true, emissive: '#0c0c14' });
    const plain = new MeshPhongMaterial({ color: '#16161e', specular: '#a8b4d0', shininess: 60, flatShading: true });
    const silver = new MeshPhongMaterial({ color: '#8a90a0', specular: '#ffffff', shininess: 80, flatShading: true });
    const red = new MeshPhongMaterial({ color: '#c41a14', emissive: '#5a0604', specular: '#ff9a8a', shininess: 40, flatShading: true, side: DoubleSide });
    const eye = new MeshPhongMaterial({ color: '#000000', emissive: new Color(3.2, 0.5, 0.2), toneMapped: false });
    // chispas
    const sg = new BufferGeometry();
    const sp = new BufferAttribute(new Float32Array(SPARKS * 3), 3).setUsage(DynamicDrawUsage);
    const sc = new BufferAttribute(new Float32Array(SPARKS * 3), 3).setUsage(DynamicDrawUsage);
    sg.setAttribute('position', sp);
    sg.setAttribute('color', sc);
    const sparkState = Array.from({ length: SPARKS }, () => ({ life: 0, max: 1, vx: 0, vy: 0, vz: 0, r: 0, g: 0, b: 0 }));
    return { path, body, black, plain, silver, red, eye, sg, sparkState, sparkTex: sparkTexture() };
  }, []);

  // Estado de la animación (refs: nada de re-render de React por frame)
  const st = useRef<DragonState>({
    flying: false,
    s: 0, // distancia recorrida por la cabeza
    nextStart: -1,
    sparkCursor: 0,
    sparkAcc: 0,
    bursts: [],
    rings: Array.from({ length: N + 1 }, () => ({ p: new Vector3(), t: new Vector3(), side: new Vector3(), up: new Vector3(), r: 0 })),
  });

  // Decoración: no intercepta clics de los objetos interactivos
  useLayoutEffect(() => {
    root.current?.traverse((o) => {
      o.raycast = () => {};
    });
    // Solo en desarrollo: inspeccionar/mover el dragón desde la consola (window.__dragon, __dragonPath)
    if (import.meta.env.DEV) Object.assign(window, { __dragon: st.current, __dragonPath: res.path });
  }, []);

  // prioridad -1: el cuerpo se coloca antes de que DragonClouds lea los anillos (sin retraso)
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(Math.max(rawDt, 0), 0.05); // pestaña en segundo plano: sin saltos
    const now = clock.elapsedTime;
    const s = st.current;
    const phase = useSceneStore.getState().phase;
    const allowed = T.onlyInOverview ? phase === 'idle' : phase !== 'loading' && phase !== 'intro';

    const { path, body } = res;

    /* — aparición: tras la intro, en la vista general; desde ahí da vueltas sin parar — */
    if (!s.flying) {
      if (s.nextStart < 0 && allowed) s.nextStart = now + T.firstDelay;
      if (s.nextStart >= 0 && now >= s.nextStart && allowed) {
        s.flying = true;
        // empieza justo en el inicio de la vuelta (detrás de la taberna)
        s.s = START_RING * SEG;
        s.bursts.push(0, Math.floor(N / 2), N); // aparece entre nubes
      }
    }

    if (s.flying) {
      /* — avance a velocidad de crucero — */
      s.s += SPEED * dt;
      s.sparkAcc += dt * 24;

      /* — anillos: posición sobre la curva + onda viajera, con peralte hacia dentro — */
      const R = s.rings;
      for (let j = 0; j <= N; j++) path.at(s.s - j * SEG, R[j].p);
      const frame = (j: number) => {
        const a = R[Math.max(j - 1, 0)].p;
        const b = R[Math.min(j + 1, N)].p;
        R[j].t.subVectors(a, b).normalize();
        // "arriba" inclinado hacia el centro de la órbita: el dragón se apoya en la curva
        tmpB.set(ORBIT_C.x - R[j].p.x, 0, ORBIT_C.z - R[j].p.z).normalize();
        tmpA.copy(WORLD_UP).addScaledVector(tmpB, O.bank).normalize();
        R[j].side.crossVectors(R[j].t, tmpA).normalize();
        R[j].up.crossVectors(R[j].side, R[j].t).normalize();
      };
      for (let j = 0; j <= N; j++) frame(j);
      for (let j = 0; j <= N; j++) {
        const u = j / N;
        const env = Math.min(u / 0.22, 1) * (1 - u * 0.25);
        const ph = u * B.waves * Math.PI * 2 - now * B.waveSpeed;
        R[j].p.addScaledVector(R[j].side, Math.sin(ph) * B.waveAmp * env).addScaledVector(R[j].up, Math.cos(ph + 0.7) * B.waveAmp * 0.55 * env);
        R[j].r = radiusAt(u);
      }
      // recalcular el marco con la onda aplicada (para que los anillos "giren" con ella)
      for (let j = 0; j <= N; j++) frame(j);

      /* — malla del cuerpo — */
      const pos = body.attributes.position as BufferAttribute;
      for (let j = 0; j <= N; j++) {
        const ring = R[j];
        for (let q = 0; q <= RAD; q++) {
          const th = (q / RAD) * Math.PI * 2;
          const cx = Math.cos(th) * ring.r;
          const cy = Math.sin(th) * ring.r * 0.88;
          pos.setXYZ(
            j * (RAD + 1) + q,
            ring.p.x + ring.side.x * cx + ring.up.x * cy,
            ring.p.y + ring.side.y * cx + ring.up.y * cy,
            ring.p.z + ring.side.z * cx + ring.up.z * cy,
          );
        }
      }
      pos.needsUpdate = true;
      body.computeVertexNormals();

      /* — piezas colocadas sobre el marco de un anillo — */
      const place = (o: Group, j: number, offSide = 0, offUp = 0) => {
        const ring = R[j];
        tmpC.crossVectors(ring.up, ring.t); // eje X local
        tmpM.makeBasis(tmpC, ring.up, ring.t);
        o.quaternion.setFromRotationMatrix(tmpM);
        o.position.copy(ring.p).addScaledVector(ring.side, offSide).addScaledVector(ring.up, offUp);
      };
      if (head.current) place(head.current, 0, 0, 0.04);
      if (tail.current) place(tail.current, N);
      legs.current.forEach((g, i) => {
        if (!g) return;
        const j = LEG_RINGS[i];
        const side = i % 2 ? 1 : -1;
        place(g, j, side * R[j].r * 0.8, -R[j].r * 0.45);
        g.rotateX(Math.sin(now * 5 + i * 1.7) * 0.4);
      });

      /* — aletas dorsales (InstancedMesh) — */
      if (spikes.current) {
        for (let i = 0; i < SPIKES; i++) {
          const j = 2 + i * 2;
          const ring = R[j];
          // apunta hacia arriba y un poco hacia atrás
          tmpA.copy(ring.up).multiplyScalar(0.85).addScaledVector(ring.t, -0.5).normalize();
          tmpB.copy(ring.side);
          tmpC.crossVectors(tmpA, tmpB);
          const sz = (1 - j / N) * 1.1 + 0.25;
          tmpM.makeBasis(tmpC, tmpA, tmpB).scale(tmpB.set(sz, sz, sz * 0.35));
          tmpM.setPosition(tmpA.multiplyScalar(ring.r * 0.95 + 0.1 * sz).add(ring.p));
          spikes.current.setMatrixAt(i, tmpM);
        }
        spikes.current.instanceMatrix.needsUpdate = true;
      }
    }

    /* — chispas rojas y plateadas (siguen vivas un poco tras pasar) — */
    const sp = res.sg.attributes.position as BufferAttribute;
    const sc = res.sg.attributes.color as BufferAttribute;
    while (s.flying && s.sparkAcc >= 1) {
      s.sparkAcc -= 1;
      const p = res.sparkState[s.sparkCursor];
      const ring = s.rings[2 + Math.floor(Math.random() * (N * 0.7))];
      sp.setXYZ(s.sparkCursor, ring.p.x + (Math.random() - 0.5) * 0.5, ring.p.y + (Math.random() - 0.5) * 0.5, ring.p.z + (Math.random() - 0.5) * 0.5);
      p.life = p.max = 0.7 + Math.random() * 0.8;
      p.vx = (Math.random() - 0.5) * 0.6;
      p.vy = 0.2 + Math.random() * 0.5;
      p.vz = (Math.random() - 0.5) * 0.6;
      const silver = Math.random() < 0.4;
      [p.r, p.g, p.b] = silver ? [2.2, 2.3, 2.8] : [3.4, 0.45, 0.25];
      s.sparkCursor = (s.sparkCursor + 1) % SPARKS;
    }
    let alive = 0;
    for (let i = 0; i < SPARKS; i++) {
      const p = res.sparkState[i];
      if (p.life <= 0) {
        sc.setXYZ(i, 0, 0, 0);
        continue;
      }
      alive++;
      p.life -= dt;
      const f = Math.max(p.life / p.max, 0);
      sp.setXYZ(i, sp.getX(i) + p.vx * dt, sp.getY(i) + p.vy * dt, sp.getZ(i) + p.vz * dt);
      sc.setXYZ(i, p.r * f, p.g * f, p.b * f);
    }
    sp.needsUpdate = true;
    sc.needsUpdate = true;

    if (root.current) root.current.visible = s.flying;
    if (sparks.current) sparks.current.visible = s.flying || alive > 0;
  }, -1);

  const { black, plain, silver, red, eye, body, sg, sparkTex } = res;

  return (
    <>
      <group ref={root} visible={false}>
        <mesh ref={bodyMesh} geometry={body} material={black} castShadow frustumCulled={false} />
        <instancedMesh ref={spikes} args={[undefined, undefined, SPIKES]} material={red} frustumCulled={false} castShadow>
          <coneGeometry args={[0.09, 0.3, 4]} />
        </instancedMesh>
        <group ref={head}>
          <Head black={plain} silver={silver} red={red} eye={eye} />
        </group>
        {/* aleta de la cola: dos hojas rojas abiertas */}
        <group ref={tail}>
          {[-1, 1].map((s) => (
            <mesh key={s} material={red} position={[s * 0.12, 0.05, -0.28]} rotation={[-Math.PI / 2, 0, s * 0.5]} scale={[1, 1, 0.2]}>
              <coneGeometry args={[0.16, 0.6, 4]} />
            </mesh>
          ))}
          <mesh material={silver} position={[0, 0, -0.32]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.04, 0.5, 4]} />
          </mesh>
        </group>
        {LEG_RINGS.map((_, i) => (
          <group key={i} ref={(g) => void (legs.current[i] = g)}>
            <Leg black={plain} silver={silver} />
          </group>
        ))}
      </group>
      <points ref={sparks} geometry={sg} frustumCulled={false} visible={false} raycast={() => {}}>
        <pointsMaterial size={0.22} map={sparkTex} vertexColors transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} sizeAttenuation />
      </points>
      {/* nubes de las patas y estela: carga aparte, no retrasa la escena */}
      <Suspense fallback={null}>
        <DragonClouds state={st} />
      </Suspense>
    </>
  );
}
