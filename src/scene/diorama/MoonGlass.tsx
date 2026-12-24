import { useEffect, useMemo } from 'react';
import { ShaderMaterial } from 'three';
import { NOISE } from '../shaders/noise';
import { uTime } from '../shaders/time';

/**
 * Ventana-luna: el disco es una "ventana" de verdad. El shader proyecta cada capa (estrellas, luna,
 * montañas, bruma) a una profundidad distinta según el ángulo de vista, así que al moverse la cámara
 * hay paralaje. Encima, vidrio emplomado: teselas con tono, burbujas y brillo propios.
 * El emplomado en relieve y el derrame del muro son geometría (blender/assets/tavern_trim.py).
 */
export function MoonGlass({ position }: { position: [number, number, number] }) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uTime },
        vertexShader: /* glsl */ `
          varying vec2 vP; varying vec3 vDir;
          void main() {
            vP = position.xy;
            // dirección de vista en el espacio de la ventana (+Z hacia la sala)
            vec3 cam = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
            vDir = position - cam;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; varying vec2 vP; varying vec3 vDir;
          ${NOISE}
          float ridge(float x, float s) { return fbm(vec2(x * 1.1 + s, s)) * .9 + abs(fract(x * .55 + s) - .5) * .35; }
          void main() {
            vec3 d = normalize(vDir);
            vec2 slope = d.xy / max(-d.z, .25);
            // tesela de vidrio: refracción leve y tono propio
            float ang = atan(vP.y, vP.x + 1e-5), r = length(vP);
            float sector = floor((ang / 6.28318) * 8.);
            float cell = r < .2 ? 0. : (r < .62 ? 10. + sector : 30. + floor((ang / 6.28318) * 8. + .5));
            float id = h11(cell + 3.7);
            vec2 wob = (vec2(vnoise(vP * 9. + id * 20.), vnoise(vP * 9. + 40. + id * 20.)) - .5) * .045;
            vec2 q = vP + wob;

            // cielo lejano
            vec2 far = q + slope * 2.6;
            vec3 col = mix(vec3(.045, .06, .19), vec3(.012, .02, .075), smoothstep(-.9, 1.4, far.y));
            float neb = fbm(far * 1.4 + 5.);
            col += smoothstep(.45, .85, neb) * vec3(.05, .06, .16);
            vec2 sg = far * 9.; vec2 si = floor(sg); float sr = h21(si);
            float sd = length(fract(sg) - .3 - .4 * vec2(h21(si + 3.), h21(si + 9.)));
            col += step(.62, sr) * smoothstep(.09, 0., sd) * (.6 + .4 * sin(uTime * 1.6 + sr * 50.)) * vec3(.75, .85, 1.1) * sr;

            // luna y su halo
            vec2 mp = far - vec2(MOON);
            float ml = length(mp) / 1.35;
            float disc = smoothstep(.31, .295, ml);
            float mar = smoothstep(.4, .68, fbm(mp * 5. + 2.)) * .4;
            col += vec3(.36, .47, .9) * (exp(-max(ml - .3, 0.) * 3.2) * .55 + exp(-max(ml - .3, 0.) * 9.) * .35);
            col = mix(col, vec3(1.12, 1.18, 1.35) * (1. - mar) * (.72 + .28 * sqrt(max(1. - ml * ml * 10., 0.))), disc);

            // nubes finas delante de la luna
            float cl = smoothstep(.5, .8, fbm(vec2(far.x * 1.1 + uTime * .012, far.y * 3.4)));
            col = mix(col, vec3(.13, .17, .36) + .22 * exp(-ml * 2.2), cl * .55);

            // dos cordilleras con bruma: cada una a su distancia
            vec2 m1 = q + slope * 1.5, m2 = q + slope * .75;
            float h1 = ridge(m1.x, 3.) - 1.02, h2 = ridge(m2.x * 1.2, 8.) - 1.24;
            col = mix(col, mix(vec3(.085, .12, .27), vec3(.04, .06, .15), smoothstep(-1.2, h1, m1.y)), smoothstep(h1 + .015, h1 - .015, m1.y));
            col = mix(col, mix(vec3(.07, .1, .22), vec3(.014, .02, .055), smoothstep(-1.2, h2, m2.y)), smoothstep(h2 + .012, h2 - .012, m2.y));

            // vidrio: tinte, veladura en el canto de cada pieza y brillo de las velas
            vec3 tint = mix(vec3(.82, .92, 1.08), mix(vec3(.62, .82, 1.1), vec3(1.05, .84, .62), step(.72, id)), r < .2 ? 0. : .75);
            col *= tint * (.86 + id * .24);
            col += vec3(.02, .026, .05) * (.4 + vnoise(vP * 14.));
            col += vec3(.22, .11, .045) * pow(max(vnoise(vP * 3.4 + id * 9. + slope), 0.), 5.);
            // sombra del derrame
            col *= smoothstep(.99, .8, r) * .75 + .25;
            gl_FragColor = vec4(col * .82, 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
        defines: { MOON: '1.1, -.12' },
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0, 0.012]} material={material}>
        <circleGeometry args={[0.97, 48]} />
      </mesh>
      <pointLight position={[0, 0.2, 1.1]} color="#8aa4ff" intensity={3.4} distance={5} decay={1.6} />
    </group>
  );
}
