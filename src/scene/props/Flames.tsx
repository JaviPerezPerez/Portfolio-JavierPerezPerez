import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, LatheGeometry, PlaneGeometry, ShaderMaterial, SRGBColorSpace, Vector2, type PointLight } from 'three';
import { C, noRaycast } from '../palette';
import { NOISE } from '../shaders/noise';
import { uTime } from '../shaders/time';

type V3 = [number, number, number];

/** Llama: un plano que gira hacia la cámara sobre su eje vertical, con el fuego dibujado en el shader. */
function flameMaterial(turbulence: number, gain: number) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime },
    defines: { TURB: turbulence.toFixed(2), GAIN: gain.toFixed(2) },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying float vSeed;
      void main() {
        vUv = uv;
        vec3 o = (modelMatrix * vec4(0., 0., 0., 1.)).xyz;
        vSeed = fract(dot(o, vec3(1.7, 3.1, 2.3))) * 20.;
        vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
        vec3 dir = cameraPosition - o; dir.y = 0.; dir = normalize(dir);
        vec3 right = vec3(dir.z, 0., -dir.x);
        vec3 w = o + right * position.x * s.x + vec3(0., position.y * s.y, 0.);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv; varying float vSeed;
      ${NOISE}
      void main() {
        vec2 p = vec2(vUv.x * 2. - 1., vUv.y);
        float t = uTime * 1.6 + vSeed;
        float n = fbm(vec2(p.x * 2.2 + vSeed, p.y * 2.4 - t * 1.3)) - .47;
        p.x += n * TURB * p.y * 1.5 + sin(t * 1.4) * .06 * p.y;
        // gota: ancha abajo, afilada arriba
        float w = .62 * sqrt(max(p.y, 0.)) * pow(max(1. - p.y, 0.), .75) * 1.55;
        float d = abs(p.x) / max(w, .001) + n * TURB * .9;
        float body = smoothstep(1., .15, d) * smoothstep(0., .06, p.y);
        float core = smoothstep(.75, .0, d + p.y * .55);
        vec3 c = mix(vec3(.95, .16, .02), vec3(1.5, .55, .1), body);
        c = mix(c, vec3(1.9, 1.35, .62), core);
        // base azulada de la mecha
        c = mix(vec3(.12, .2, .6), c, smoothstep(.0, .16, p.y));
        gl_FragColor = vec4(c * GAIN, body);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

// Compartidos por todas las llamas (viven lo que la página)
const plane = new PlaneGeometry(1, 1).translate(0, 0.5, 0);
const candleFlame = flameMaterial(0.25, 1.9);
const hearthFlame = flameMaterial(1.15, 1.5);

export function Flame({ position, width, height, hearth = false }: { position: V3; width: number; height: number; hearth?: boolean }) {
  return <mesh geometry={plane} material={hearth ? hearthFlame : candleFlame} position={position} scale={[width, height, 1]} raycast={noRaycast} frustumCulled={false} />;
}

/** Cera con gotas: perfil irregular y resplandor que baja desde la mecha. */
const waxGeometry = (() => {
  const pts = [
    [0, 0],
    [1.16, 0],
    [1.1, 0.08],
    [0.98, 0.18],
    [1.02, 0.4],
    [0.95, 0.62],
    [1.0, 0.86],
    [0.96, 0.95],
    [0.82, 1.0],
    [0.45, 0.955],
    [0, 0.94],
  ].map(([x, y]) => new Vector2(x, y));
  const g = new LatheGeometry(pts, 14);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const y = p.getY(i);
    // chorretones: bultos verticales que se ensanchan hacia abajo
    const k = 1 + Math.max(0, Math.sin(a * 3 + 0.8)) ** 4 * 0.2 * (1 - y * 0.55) + Math.max(0, Math.sin(a * 5 + 2)) ** 6 * 0.13;
    p.setXYZ(i, p.getX(i) * k, y - (y > 0.9 ? Math.max(0, Math.sin(a * 3 + 0.8)) ** 4 * 0.06 : 0), p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
})();

let glowTex: CanvasTexture | undefined;
function waxGlow() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = 2;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#ffb060');
  g.addColorStop(0.3, '#a8501c');
  g.addColorStop(0.75, '#2a1206');
  g.addColorStop(1, '#0a0402');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 2, 64);
  glowTex = new CanvasTexture(c);
  glowTex.colorSpace = SRGBColorSpace;
  return glowTex;
}

interface CandleProps {
  position: V3;
  height?: number;
  radius?: number;
  intensity?: number;
  withLight?: boolean;
}

export function Candle({ position, height = 0.2, radius = 0.036, intensity = 1.2, withLight = true }: CandleProps) {
  const light = useRef<PointLight>(null);
  const glow = useMemo(() => waxGlow(), []);
  useFrame(() => {
    if (!light.current) return;
    const t = uTime.value + position[0] * 7;
    light.current.intensity = intensity * (0.84 + Math.sin(t * 9.3) * 0.05 + Math.sin(t * 23.7) * 0.03 + Math.sin(t * 2.9) * 0.07);
  });
  return (
    <group position={position}>
      <mesh geometry={waxGeometry} scale={[radius, height, radius]} castShadow>
        <meshStandardMaterial color={C.wax} roughness={0.42} emissive="#ffffff" emissiveMap={glow} emissiveIntensity={0.75} />
      </mesh>
      <mesh position={[0, height + 0.004, 0]}>
        <cylinderGeometry args={[0.003, 0.004, 0.03, 5]} />
        <meshBasicMaterial color="#1a0f0a" />
      </mesh>
      <Flame position={[0, height + 0.004, 0]} width={0.062} height={0.115} />
      {withLight && <pointLight ref={light} position={[0, height + 0.14, 0]} color={C.ember} intensity={intensity} distance={4} decay={1.6} />}
    </group>
  );
}
