import { useEffect, useMemo } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, ShaderMaterial } from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { noRaycast } from '../palette';
import { NOISE } from '../shaders/noise';
import { uTime } from '../shaders/time';

type V3 = [number, number, number];

interface Props {
  /** centro y radio del hueco por el que entra la luz (disco en el plano YZ) */
  from: V3;
  r0: number;
  /** centro y radio de la mancha en el suelo (disco en el plano XZ) */
  to: V3;
  r1: number;
  color: string;
  intensity?: number;
}

/**
 * Haz de luz barato: un tronco de cono aditivo cuyo borde se desvanece según el ángulo de vista
 * (nada de volumétrico real). Solo en calidad alta.
 */
export function LightShaft({ from, r0, to, r1, color, intensity = 0.2 }: Props) {
  const quality = useSceneStore((s) => s.quality);
  const geometry = useMemo(() => {
    const SEG = 32;
    const RINGS = 8;
    const pos = new Float32Array((SEG + 1) * (RINGS + 1) * 3);
    const uv = new Float32Array((SEG + 1) * (RINGS + 1) * 2);
    const idx: number[] = [];
    for (let j = 0; j <= RINGS; j++) {
      const t = j / RINGS;
      for (let i = 0; i <= SEG; i++) {
        const a = (i / SEG) * Math.PI * 2;
        const v = j * (SEG + 1) + i;
        // interpola del disco vertical (ventana) al horizontal (suelo)
        const wx = 0;
        const wy = Math.sin(a) * r0;
        const wz = Math.cos(a) * r0;
        const fx = -Math.sin(a) * r1;
        const fz = Math.cos(a) * r1;
        pos[v * 3] = from[0] + wx + (to[0] + fx - from[0] - wx) * t;
        pos[v * 3 + 1] = (from[1] + wy) * (1 - t) + to[1] * t;
        pos[v * 3 + 2] = (from[2] + wz) * (1 - t) + (to[2] + fz) * t;
        uv[v * 2] = i / SEG;
        uv[v * 2 + 1] = t;
        if (i < SEG && j < RINGS) idx.push(v, v + SEG + 1, v + 1, v + 1, v + SEG + 1, v + SEG + 2);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('uv', new BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
    // las medidas son constantes en cada uso
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: AdditiveBlending,
        uniforms: { uTime, uColor: { value: new Color(color).multiplyScalar(intensity) } },
        vertexShader: /* glsl */ `
          varying vec2 vUv; varying vec3 vN, vV;
          void main() {
            vUv = uv; vN = normalMatrix * normal;
            vec4 mv = modelViewMatrix * vec4(position, 1.); vV = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform vec3 uColor; varying vec2 vUv; varying vec3 vN, vV;
          ${NOISE}
          void main() {
            // con MSAA los varyings se extrapolan fuera del triángulo: sin acotar, pow() da NaN y el bloom
            // lo extiende a toda la pantalla
            float edge = pow(clamp(abs(dot(vN, vV)) / max(length(vN) * length(vV), 1e-5), 0., 1.), 1.8);
            float streak = .45 + .55 * vnoise(vec2(vUv.x * 26., uTime * .15));
            float fade = smoothstep(0., .08, vUv.y) * pow(clamp(1. - vUv.y, 0., 1.), 1.3);
            // si la cámara está casi dentro, desaparece
            float near = smoothstep(.6, 2.4, length(vV));
            gl_FragColor = vec4(uColor * edge * streak * fade * near, 1.);
            #include <colorspace_fragment>
          }`,
      }),
    [color, intensity],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  if (quality === 'low') return null;
  return <mesh geometry={geometry} material={material} raycast={noRaycast} />;
}
