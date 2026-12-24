import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, LatheGeometry, ShaderMaterial, Vector2, type Mesh } from 'three';
import { GLOW } from '../palette';
import { useBaked } from '../models/useBaked';
import { terminalScreen } from '../painted/screen';
import { Candle } from '../props/Flames';
import { NOISE } from '../shaders/noise';
import { uTime } from '../shaders/time';

/** Centro del marco del monitor: debe coincidir con (FY, FZ) de blender/assets/desk.py */
const SCREEN: [number, number, number] = [0, 1.38, -0.22];

/** Pantalla: la textura del terminal con fósforo, líneas de barrido, cursor y un reflejo de vidrio. */
function Screen() {
  const map = useMemo(() => terminalScreen(), []);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uTime, map: { value: map } },
        vertexShader: /* glsl */ `
          varying vec2 vUv; varying vec3 vV;
          void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vV = mv.xyz; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D map; uniform float uTime; varying vec2 vUv; varying vec3 vV;
          ${NOISE}
          void main() {
            // sin curvatura ni aberración: el texto tiene que leerse
            vec3 c = texture2D(map, vUv).rgb;
            vec3 halo = texture2D(map, vUv, 4.5).rgb;
            // cursor tras "javier@estancia:~$"
            vec2 k = (vUv - vec2(.592, .068)) / vec2(.0125, .036);
            float cur = step(max(abs(k.x), abs(k.y)), 1.) * step(.5, fract(uTime * .9));
            c = mix(c, vec3(.42, .82, .76), cur);
            c = c * 1.45 + halo * .55;
            c *= .93 + .07 * sin(vUv.y * 576. * 1.5708);
            // banda de barrido lenta y parpadeo mínimo
            c += vec3(.012, .04, .042) * smoothstep(.12, 0., abs(fract(vUv.y + uTime * .07) - .5));
            c *= .985 + .015 * vnoise(vec2(uTime * 9., 0.));
            // reflejo cálido de la sala en el vidrio
            vec3 v = normalize(vV);
            c += vec3(.09, .045, .02) * smoothstep(.25, 0., abs(vUv.x * .7 + vUv.y * .5 - .98 + v.x)) * vUv.y;
            vec2 q = abs(vUv - .5) * 2.;
            c *= 1. - .55 * pow(min(max(q.x, q.y), 1.), 7.);
            gl_FragColor = vec4(c, 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [map],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh position={[0, 0, 0.018]} material={material}>
      <planeGeometry args={[1.08, 0.572]} />
    </mesh>
  );
}

const P = (pts: [number, number][]) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 20);
/** Tres siluetas de frasco: matraz, vial alto y redoma. Cada una con su líquido dentro. */
const FLASKS = {
  conical: {
    glass: P([[0, 0], [0.07, 0], [0.076, 0.012], [0.03, 0.105], [0.02, 0.125], [0.02, 0.165], [0.028, 0.17], [0.026, 0.176]]),
    liquid: P([[0, 0.006], [0.067, 0.006], [0.07, 0.014], [0.043, 0.07], [0, 0.07]]),
    top: 0.176,
  },
  vial: {
    glass: P([[0, 0], [0.028, 0], [0.034, 0.01], [0.034, 0.13], [0.02, 0.15], [0.018, 0.17], [0.025, 0.176]]),
    liquid: P([[0, 0.005], [0.026, 0.005], [0.03, 0.012], [0.03, 0.095], [0, 0.095]]),
    top: 0.176,
  },
  round: {
    glass: P([[0, 0], [0.03, 0], [0.052, 0.018], [0.062, 0.052], [0.05, 0.088], [0.022, 0.108], [0.018, 0.135], [0.025, 0.14]]),
    liquid: P([[0, 0.005], [0.028, 0.005], [0.048, 0.02], [0.057, 0.052], [0.055, 0.062], [0, 0.062]]),
    top: 0.14,
  },
} as const;

function Flask({ shape, position, color, glow }: { shape: keyof typeof FLASKS; position: [number, number, number]; color: string; glow: number }) {
  const f = FLASKS[shape];
  return (
    <group position={position}>
      <mesh geometry={f.liquid}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.25} />
      </mesh>
      <mesh geometry={f.glass} renderOrder={3}>
        <meshStandardMaterial color="#a8c4c8" transparent opacity={0.26} roughness={0.06} metalness={0.1} envMapIntensity={3} depthWrite={false} />
      </mesh>
      <mesh position={[0, f.top + 0.008, 0]}>
        <cylinderGeometry args={[0.021, 0.016, 0.036, 9]} />
        <meshStandardMaterial color="#6b4c30" roughness={0.95} />
      </mesh>
    </group>
  );
}

/**
 * Estación arcana (sobre mí). Mueble, monitor, teclado, libros y silla vienen de
 * blender/assets/desk.py; aquí solo lo que brilla o es transparente.
 * Origen: centro del escritorio a ras de suelo, mirando a +Z.
 */
export function Desk() {
  const gem = useRef<Mesh>(null);
  useFrame(() => {
    if (!gem.current) return;
    gem.current.rotation.y = uTime.value * 0.6;
    gem.current.position.y = 0.515 + Math.sin(uTime.value * 1.4) * 0.008;
  });

  return (
    <group>
      <primitive object={useBaked('desk')} />

      <group position={SCREEN}>
        <Screen />
        {/* gema suspendida entre los dos dragones de la cresta */}
        <mesh ref={gem} position={[0, 0.515, 0]} scale={[1, 1.5, 1]}>
          <octahedronGeometry args={[0.034, 0]} />
          <meshStandardMaterial color="#1d5a5c" emissive={GLOW.arcane} emissiveIntensity={0.28} roughness={0.12} flatShading />
        </mesh>
        <pointLight position={[0, -0.05, 0.6]} color="#5cc8cc" intensity={1.7} distance={3} decay={1.8} />
      </group>

      {/* retroiluminación: solo asoma entre las teclas */}
      <mesh position={[-0.05, 0.9005, 0.21]} rotation={[-Math.PI / 2 + 0.05, 0, 0]}>
        <planeGeometry args={[0.615, 0.225]} />
        <meshBasicMaterial color={[0.035, 0.13, 0.13]} transparent blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      <Flask shape="conical" position={[-0.72, 0.861, -0.3]} color="#2f7a55" glow={0.55} />
      <Flask shape="vial" position={[-0.86, 0.861, -0.2]} color="#7a3fa0" glow={0.5} />
      <Flask shape="round" position={[-0.6, 0.861, -0.38]} color="#a8551c" glow={0.6} />
      <Candle position={[-0.86, 0.861, 0.12]} height={0.17} intensity={1.6} />
    </group>
  );
}
