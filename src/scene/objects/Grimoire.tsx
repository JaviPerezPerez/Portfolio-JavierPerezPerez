import { useEffect, useMemo } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, ShaderMaterial } from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { useBaked } from '../models/useBaked';
import { grimoirePages } from '../painted/parchments';
import { runeStrip } from '../painted/screen';
import { GLOW, noRaycast } from '../palette';
import { Candle } from '../props/Flames';
import { Motes } from '../props/Particles';
import { NOISE } from '../shaders/noise';
import { uTime } from '../shaders/time';

/** Tablero inclinado del atril: igual que group(top, …) en blender/assets/lectern.py */
const BOOK = { position: [0, 1.1, 0] as [number, number, number], tilt: 0.38 };

/** Comba del pliego: la misma función que page_y() en lectern.py */
const pageY = (u: number) => 0.052 * Math.sin(Math.PI * Math.min(u * 1.12, 1) ** 0.55) + 0.034 * (1 - u);

/** Las dos páginas ilustradas, posadas sobre el bloque de hojas (una sola malla). */
function pagesGeometry() {
  const NX = 28; // columnas por página
  const NZ = 8;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (const side of [-1, 1]) {
    const start = pos.length / 3;
    for (let j = 0; j <= NZ; j++) {
      const v = j / NZ;
      for (let i = 0; i <= NX; i++) {
        const u = i / NX;
        // la esquina de abajo se levanta un poco: la página está viva
        const lift = side > 0 ? Math.max(0, u - 0.7) ** 2 * Math.max(0, v - 0.55) * 0.55 : 0;
        pos.push(side * (0.006 + 0.343 * u), 0.0545 + pageY(u) + lift, -0.243 + 0.486 * v);
        uv.push(0.5 + side * u * 0.5, 1 - v);
        if (i < NX && j < NZ) {
          const a = start + j * (NX + 1) + i;
          if (side > 0) idx.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2);
          else idx.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1);
        }
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * Círculo rúnico: aros finísimos y bandas de runas que giran a distinta velocidad,
 * dibujados en coordenadas polares sobre un solo plano aditivo.
 */
function RuneCircle({ y, size, speed, gain, inner, visible }: { y: number; size: number; speed: number; gain: number; inner: boolean; visible: boolean }) {
  const runes = useMemo(() => runeStrip(), []);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: AdditiveBlending,
        uniforms: { uTime, uRunes: { value: runes }, uColor: { value: new Color(...GLOW.rune).multiplyScalar(gain) } },
        defines: { SPEED: speed.toFixed(3), ...(inner ? { INNER: '' } : {}) },
        vertexShader: 'varying vec2 vP; void main() { vP = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform sampler2D uRunes; uniform vec3 uColor; varying vec2 vP;
          ${NOISE}
          float line(float d, float w) { float aa = fwidth(d); return smoothstep(w + aa, w, abs(d)); }
          float band(float r, float a, float r0, float r1, float n, float spin) {
            float v = (r - r0) / (r1 - r0);
            if (v < 0. || v > 1.) return 0.;
            float x = fract((a + spin) / 6.28318) * n;
            // textureGrad no hace falta: la tira se muestrea sin mipmaps en la costura
            return textureLod(uRunes, vec2(x / 32., v), 1.).r;
          }
          void main() {
            float r = length(vP);
            if (r < .4) discard;
            float a = atan(vP.y, vP.x), t = uTime * SPEED, k = 0.;
            k += line(r - .96, .0035) + line(r - .925, .0018) * .7 + line(r - .77, .0022) * .8;
            k += band(r, a, .79, .905, 32., t) * .85;
            #ifdef INNER
              k += line(r - .56, .0025) * .8 + line(r - .43, .002) * .6;
              k += band(r, a, .445, .545, 18., -t * 1.7) * .75;
              // estrella de ocho puntas entre los dos aros
              float b = a - t * .6;
              for (int i = 0; i < 2; i++) {
                float q = mod(b + float(i) * .7854, 1.5708) - .7854;
                k += line(r * cos(q) - .544, .0022) * step(r, .77) * .55;
              }
            #endif
            // marcas de graduación
            float tick = step(.82, fract((a + t * .5) / 6.28318 * 72.)) * smoothstep(.925, .93, r) * smoothstep(.96, .955, r);
            k += tick * .5;
            // la energía recorre el aro: nunca brilla todo a la vez
            float s = .5 + .5 * sin(a * 2. - uTime * .9);
            float sweep = .45 + .55 * s * s;
            k *= sweep * (.82 + .18 * vnoise(vec2(a * 6., uTime * 1.5)));
            gl_FragColor = vec4(uColor * k, 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [runes, speed, gain, inner],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={material} visible={visible} raycast={noRaycast}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
}

/**
 * Atril con el grimorio abierto (proyectos). Mueble, encuadernación y candelabros vienen de
 * blender/assets/lectern.py; aquí, las páginas ilustradas, el círculo rúnico y las velas.
 */
export function Grimoire() {
  // En vertical, el plano del cuervo pasa por detrás del atril: las runas lo taparían
  const showMagic = useSceneStore((s) => s.view !== 'contact');
  const pages = useMemo(() => pagesGeometry(), []);
  const map = useMemo(() => grimoirePages(), []);
  useEffect(() => () => pages.dispose(), [pages]);

  return (
    <group>
      <primitive object={useBaked('lectern')} />

      <group position={BOOK.position} rotation={[BOOK.tilt, 0, 0]}>
        <mesh geometry={pages} receiveShadow>
          <meshStandardMaterial map={map} bumpMap={map} bumpScale={0.6} roughness={0.85} side={DoubleSide} envMapIntensity={0.4} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.1} />
        </mesh>
      </group>

      <RuneCircle y={1.62} size={1.06} speed={0.16} gain={0.42} inner visible={showMagic} />
      <RuneCircle y={1.8} size={0.62} speed={-0.3} gain={0.3} inner={false} visible={showMagic} />
      <Motes visible={showMagic} count={46} box={[0.75, 0.15, 0.6]} position={[0, 1.24, 0.03]} rise={0.85} sway={0.07} speed={0.16} size={0.022} glow={2.2} color="#a48cf0" seed={6} />

      {/* alturas: CANDLES en lectern.py */}
      <Candle position={[-0.66, 0.99, 0.12]} height={0.2} radius={0.042} withLight={false} />
      <Candle position={[0.66, 0.81, 0.12]} height={0.27} radius={0.042} intensity={1.5} />
    </group>
  );
}
