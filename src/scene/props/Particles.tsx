import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, NormalBlending, ShaderMaterial } from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { noRaycast, seeded } from '../palette';
import { NOISE } from '../shaders/noise';
import { uTime } from '../shaders/time';

type V3 = [number, number, number];

/** Alto del lienzo en píxeles reales: para que las partículas midan lo mismo en cualquier pantalla. */
const uViewH = { value: 900 };

export function ParticleViewport() {
  const gl = useThree((s) => s.gl);
  useFrame(() => {
    uViewH.value = gl.domElement.height;
  });
  return null;
}

const SIZE = /* glsl */ `gl_PointSize = size * projectionMatrix[1][1] * uViewH * .5 / -mv.z;`;

function seedsGeometry(count: number, seed: number) {
  const rnd = seeded(seed);
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('aSeed', new BufferAttribute(Float32Array.from({ length: count * 4 }, rnd), 4));
  return g;
}

interface MotesProps {
  count: number;
  /** Tamaño de la caja donde nacen, centrada en `position` */
  box: V3;
  position?: V3;
  color: string;
  /** Multiplicador HDR del color */
  glow?: number;
  /** Diámetro en metros */
  size?: number;
  /** Metros que suben (o caen, si es negativo) durante su vida */
  rise?: number;
  /** Amplitud del vaivén */
  sway?: number;
  /** Vidas por segundo */
  speed?: number;
  visible?: boolean;
  seed?: number;
}

/** Ascuas, polvo, luciérnagas y pétalos: todo el movimiento va en el vertex shader (0 trabajo de CPU por frame). */
export function Motes({ count, box, position, color, glow = 1, size = 0.03, rise = 0, sway = 0.2, speed = 0.1, visible = true, seed = 1 }: MotesProps) {
  const quality = useSceneStore((s) => s.quality);
  const n = quality === 'high' ? count : Math.ceil(count * 0.45);
  const geometry = useMemo(() => seedsGeometry(n, seed), [n, seed]);
  const [bx, by, bz] = box;
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime, uViewH, uColor: { value: new Color(color).multiplyScalar(glow) } },
        defines: { BOX: `vec3(${bx.toFixed(3)},${by.toFixed(3)},${bz.toFixed(3)})`, RISE: rise.toFixed(3), SWAY: sway.toFixed(3), SPEED: speed.toFixed(4), SIZE: size.toFixed(4) },
        vertexShader: /* glsl */ `
          attribute vec4 aSeed; uniform float uTime, uViewH; varying float vA;
          void main() {
            float life = fract(aSeed.w + uTime * SPEED * (.6 + aSeed.x * .8));
            vec3 p = (aSeed.xyz - .5) * BOX;
            p.y += life * RISE;
            float t = uTime * .7 + aSeed.w * 60.;
            p += vec3(sin(t + aSeed.y * 9.) + .5 * sin(t * 2.3), .6 * sin(t * .8 + aSeed.x * 7.), cos(t * .9 + aSeed.z * 8.)) * SWAY;
            vA = sin(life * 3.14159) * (.55 + .45 * sin(t * 2.7));
            vec4 mv = modelViewMatrix * vec4(p, 1.);
            float size = SIZE * (.5 + aSeed.y);
            ${SIZE}
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; varying float vA;
          void main() {
            float d = length(gl_PointCoord - .5) * 2.;
            float a = pow(max(1. - d, 0.), 2.2) * max(vA, 0.);
            gl_FragColor = vec4(uColor, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [color, glow, size, rise, sway, speed, bx, by, bz],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  return <points geometry={geometry} material={material} position={position} visible={visible} raycast={noRaycast} frustumCulled={false} />;
}

/** Humo de chimenea: bocanadas grandes que suben, se abren y se deshacen con el viento. */
export function Smoke({ position, height = 3.6 }: { position: V3; height?: number }) {
  const quality = useSceneStore((s) => s.quality);
  const n = quality === 'high' ? 26 : 12;
  const geometry = useMemo(() => seedsGeometry(n, 77), [n]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: NormalBlending,
        uniforms: { uTime, uViewH, uH: { value: height } },
        vertexShader: /* glsl */ `
          attribute vec4 aSeed; uniform float uTime, uViewH, uH; varying float vLife, vSeed;
          void main() {
            float life = fract(aSeed.w + uTime * .055);
            float bend = life * life;
            vec3 p = vec3((aSeed.x - .5) * .25, life * uH, (aSeed.z - .5) * .2);
            p.x -= bend * 1.5 + sin(uTime * .5 + life * 5.) * .22 * life;
            p.z -= bend * .5 + cos(uTime * .4 + life * 4. + aSeed.y) * .16 * life;
            vLife = life; vSeed = aSeed.y;
            vec4 mv = modelViewMatrix * vec4(p, 1.);
            float size = mix(.45, 1.9, sqrt(life)) * (.8 + aSeed.y * .5);
            ${SIZE}
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; varying float vLife, vSeed;
          ${NOISE}
          void main() {
            vec2 q = gl_PointCoord * 2. - 1.;
            float n = fbm(q * 1.6 + vSeed * 30. + vec2(0., uTime * .12));
            float a = smoothstep(1., .1, length(q) + (n - .5) * .9) * smoothstep(0., .1, vLife) * pow(max(1. - vLife, 0.), 1.4);
            // base templada por el fuego, arriba plateado de luna
            vec3 c = mix(vec3(.2, .13, .12), vec3(.21, .25, .42), smoothstep(0., .3, vLife)) * (.7 + n * .7);
            gl_FragColor = vec4(c, a * .3);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [height],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  return <points geometry={geometry} material={material} position={position} raycast={noRaycast} frustumCulled={false} />;
}
