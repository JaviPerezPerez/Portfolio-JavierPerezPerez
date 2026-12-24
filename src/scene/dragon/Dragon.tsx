import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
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
  MeshStandardMaterial,
  Vector3,
  type Group,
  type InstancedMesh,
  type Material,
  type Mesh,
  type Points,
} from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { withRim } from '../shaders/rim';
import { finGeometry, headGeometry, legGeometry, radiusAt, scalesTexture, tailGeometry } from './anatomy';
import { DRAGON_BODY as B, DRAGON_ORBIT as O, DRAGON_SCALE, DRAGON_SPEED as SPEED, DRAGON_TIMING as T, LEG_RINGS } from './config';
import { DragonClouds } from './DragonClouds';

/**
 * Dragón Nimbo Negro: dragón oriental serpentino de escamas de obsidiana, astas y melena bermellón.
 *
 * Cómo funciona (todo en un único useFrame, sin reservar memoria por frame):
 *  1. La trayectoria es una órbita cerrada alrededor de la isla (CatmullRom muestreada por
 *     longitud de arco): nunca entra en la taberna.
 *  2. La cabeza avanza por la curva; cada anillo del cuerpo va `length/segments` detrás,
 *     así el cuerpo sigue exactamente el camino que trazó la cabeza (como una serpiente).
 *  3. Encima se suma una onda lateral/vertical que recorre el cuerpo (más fuerte hacia la cola).
 *  4. Con esos anillos se reescriben posiciones y normales de la malla del cuerpo,
 *     y se colocan cabeza, patas, aletas dorsales y cola (geometría en anatomy.ts).
 *  5. Aparece tras la intro y da vueltas sin parar, volando solo.
 *  6. DragonClouds pone una nube bajo cada pata y deja una estela que se desvanece.
 *
 * El contraluz (withRim) lo recorta contra el cielo: es oscuro, pero su silueta se lee siempre.
 */

const N = B.segments; // anillos - 1
const RAD = B.sides;
const SEG = B.length / N;
const SPIKES = N - 4;
const SPARKS = 70;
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

function sparkTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  return new CanvasTexture(c);
}

/* ───────────── trayectoria ───────────── */

/**
 * Órbita cerrada con la altura marcada en cada ángulo (config.ts).
 * Se muestrea por longitud de arco para que la velocidad sea uniforme; `at(s)` da la
 * vuelta sola (s puede ser negativo o pasar de `length`), así la cola sigue a la cabeza
 * por la misma curva sin cortes al cerrar la vuelta.
 */
function buildPath() {
  const k0 = Math.max(0, O.heights.findIndex(([deg]) => deg >= O.startAngle));
  const ctrl = O.heights.map((_, i) => {
    const [deg, y] = O.heights[(k0 + i) % O.heights.length];
    const a = (deg * Math.PI) / 180;
    return new Vector3(O.center[0] + Math.cos(a) * O.radius, y, O.center[2] + Math.sin(a) * O.radius);
  });
  const curve = new CatmullRomCurve3(ctrl, true, 'centripetal');
  curve.arcLengthDivisions = 800;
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
  const dynamic = () => new BufferAttribute(new Float32Array(verts * 3), 3).setUsage(DynamicDrawUsage);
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
  g.setAttribute('position', dynamic());
  g.setAttribute('normal', dynamic());
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/* ───────────── cabeza ───────────── */

interface Skin {
  scales: Material;
  horn: Material;
  crimson: Material;
  eye: Material;
}

function Head({ skin }: { skin: Skin }) {
  const g = useMemo(() => headGeometry(), []);
  useEffect(() => () => Object.values(g).forEach((x) => x.dispose()), [g]);
  const jaw = useRef<Group>(null);
  const whiskers = useRef<Mesh>(null);
  const mane = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (jaw.current) jaw.current.rotation.x = 0.16 + Math.max(0, Math.sin(t * 0.9)) ** 3 * 0.34;
    if (whiskers.current) whiskers.current.rotation.set(Math.sin(t * 2.1) * 0.08, 0, Math.sin(t * 1.7) * 0.1);
    if (mane.current) mane.current.rotation.set(Math.sin(t * 2.6) * 0.05, Math.sin(t * 1.9) * 0.05, 0);
  });
  return (
    <group scale={DRAGON_SCALE}>
      <mesh geometry={g.skull} material={skin.scales} castShadow />
      <mesh geometry={g.horn} material={skin.horn} castShadow />
      <mesh ref={mane} geometry={g.mane} material={skin.crimson} />
      <mesh ref={whiskers} geometry={g.whiskers} material={skin.horn} />
      {[-1, 1].map((s) => (
        <mesh key={s} material={skin.eye} position={[s * 0.215, 0.165, 0.27]} rotation={[0.1, s * 0.5, s * -0.35]} scale={[0.6, 0.55, 1]}>
          <sphereGeometry args={[0.058, 10, 8]} />
        </mesh>
      ))}
      <group ref={jaw} position={[0, -0.09, 0.14]}>
        <mesh geometry={g.jaw} material={skin.scales} />
        <mesh geometry={g.jawHorn} material={skin.horn} />
        <mesh geometry={g.beard} material={skin.crimson} />
      </group>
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
    const map = scalesTexture();
    const scales = withRim(new MeshStandardMaterial({ map, roughness: 0.42, metalness: 0.25, envMapIntensity: 1.2, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.2 }), 0.7, '#8fb0ff', 3);
    const horn = withRim(new MeshStandardMaterial({ color: '#c8b48c', roughness: 0.45, emissive: '#3a2e1c', emissiveIntensity: 0.6 }), 0.9);
    const crimson = withRim(new MeshStandardMaterial({ color: '#8e2a20', roughness: 0.6, side: DoubleSide, emissive: '#4a0f08', emissiveIntensity: 0.75 }), 0.7, '#ffa27a');
    const eye = new MeshStandardMaterial({ color: '#1a0c02', emissive: new Color(3.4, 1.7, 0.35), roughness: 0.2 });
    const skin: Skin = { scales, horn, crimson, eye };
    // chispas
    const sg = new BufferGeometry();
    const sp = new BufferAttribute(new Float32Array(SPARKS * 3), 3).setUsage(DynamicDrawUsage);
    const sc = new BufferAttribute(new Float32Array(SPARKS * 3), 3).setUsage(DynamicDrawUsage);
    sg.setAttribute('position', sp);
    sg.setAttribute('color', sc);
    const sparkState = Array.from({ length: SPARKS }, () => ({ life: 0, max: 1, vx: 0, vy: 0, vz: 0, r: 0, g: 0, b: 0 }));
    return { path, body, map, skin, fin: finGeometry(), tail: tailGeometry(), leg: legGeometry(), sg, sparkState, sparkTex: sparkTexture() };
  }, []);

  useEffect(
    () => () => {
      for (const d of [res.body, res.fin, res.tail, res.leg.limb, res.leg.claws, res.sg, res.map, res.sparkTex, ...Object.values(res.skin)]) d.dispose();
    },
    [res],
  );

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
      s.sparkAcc += dt * 16;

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
      const nor = body.attributes.normal as BufferAttribute;
      for (let j = 0; j <= N; j++) {
        const ring = R[j];
        for (let q = 0; q <= RAD; q++) {
          const th = (q / RAD) * Math.PI * 2;
          const c = Math.cos(th);
          const sn = Math.sin(th);
          const v = j * (RAD + 1) + q;
          const cx = c * ring.r;
          const cy = sn * ring.r;
          pos.setXYZ(v, ring.p.x + ring.side.x * cx + ring.up.x * cy, ring.p.y + ring.side.y * cx + ring.up.y * cy, ring.p.z + ring.side.z * cx + ring.up.z * cy);
          // la normal sale del propio anillo: sin costura y más barato que recalcularlas
          nor.setXYZ(v, ring.side.x * c + ring.up.x * sn, ring.side.y * c + ring.up.y * sn, ring.side.z * c + ring.up.z * sn);
        }
      }
      pos.needsUpdate = true;
      nor.needsUpdate = true;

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
        g.rotateX(0.35 + Math.sin(now * 2.4 + i * 1.7) * 0.3);
      });

      /* — aletas dorsales (InstancedMesh) — */
      if (spikes.current) {
        for (let i = 0; i < SPIKES; i++) {
          const j = 2 + i;
          const ring = R[j];
          // tamaño alterno; se ladean con la onda para que la cresta "ondee"
          const u = j / N;
          const sz = (0.4 + 0.5 * Math.sin(Math.PI * Math.min(u * 1.15 + 0.12, 1)) ** 0.7) * (i % 2 ? 0.72 : 1) * DRAGON_SCALE;
          tmpC.crossVectors(ring.up, ring.t);
          tmpA.copy(ring.up).addScaledVector(tmpC, Math.sin(now * 3 - j * 0.45) * 0.22).normalize();
          tmpC.crossVectors(tmpA, ring.t).normalize();
          tmpM.makeBasis(tmpC, tmpA, ring.t).scale(tmpB.set(sz, sz, sz));
          tmpM.setPosition(tmpA.multiplyScalar(ring.r * 0.92).add(ring.p));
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
      [p.r, p.g, p.b] = silver ? [1.1, 1.4, 2.4] : [2.6, 1.0, 0.3];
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

  const { skin, body, fin, tail: tailGeo, leg, sg, sparkTex } = res;

  return (
    <>
      <group ref={root} visible={false}>
        <mesh ref={bodyMesh} geometry={body} material={skin.scales} castShadow frustumCulled={false} />
        <instancedMesh ref={spikes} args={[fin, skin.crimson, SPIKES]} frustumCulled={false} />
        <group ref={head}>
          <Head skin={skin} />
        </group>
        <group ref={tail}>
          <mesh geometry={tailGeo} material={skin.crimson} scale={DRAGON_SCALE} />
        </group>
        {LEG_RINGS.map((_, i) => (
          <group key={i} ref={(g) => void (legs.current[i] = g)}>
            <mesh geometry={leg.limb} material={skin.scales} scale={DRAGON_SCALE} />
            <mesh geometry={leg.claws} material={skin.horn} scale={DRAGON_SCALE} />
          </group>
        ))}
      </group>
      <points ref={sparks} geometry={sg} frustumCulled={false} visible={false} raycast={() => {}}>
        <pointsMaterial size={0.16} map={sparkTex} vertexColors transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} sizeAttenuation />
      </points>
      {/* nubes de las patas y estela: carga aparte, no retrasa la escena */}
      <Suspense fallback={null}>
        <DragonClouds state={st} />
      </Suspense>
    </>
  );
}
