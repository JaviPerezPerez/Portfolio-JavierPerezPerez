import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { BackSide, Color, PerspectiveCamera, ShaderMaterial, Vector3 } from 'three';
import { resolveShot } from '../camera/shots';
import { C, noRaycast } from '../palette';
import { NOISE } from '../shaders/noise';
import { uTime } from '../shaders/time';

const vertexShader = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/**
 * La cámara general mira hacia abajo: casi todo lo que se ve está bajo el horizonte.
 * Por eso el cielo "envuelve" la isla: bruma índigo a la altura del horizonte, mar de nubes
 * tenue por debajo y abismo oscuro al fondo, con estrellas en todas partes.
 */
const fragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uTop, uMid, uLow, uMoonDir;
uniform float uMoonSize;
varying vec3 vWorld;
${NOISE}

// una capa de estrellas: una por celda, con tamaño, color y centelleo propios
vec3 stars(vec3 d, float scale, float density) {
  vec3 p = d * scale, id = floor(p), r = h33(id);
  if (r.x > density) return vec3(0.);
  vec3 c = normalize(id + .25 + .5 * h33(id + 7.3));
  float dist = length(cross(d, c)) * scale;
  float size = mix(.03, .085, pow(r.y, 9.));
  // la celda corta la estrella: se apaga antes de llegar al borde
  vec3 e = abs(fract(p) - .5);
  float cell = smoothstep(.5, .28, max(e.x, max(e.y, e.z)));
  float tw = .72 + .28 * sin(uTime * (.6 + r.z * 2.2) + r.y * 40.);
  float core = smoothstep(size, 0., dist) + .1 * pow(smoothstep(.34, 0., dist), 2.) * step(.93, r.y);
  return core * cell * tw * mix(vec3(.62, .74, 1.), vec3(1., .86, .7), step(.8, r.z)) * mix(.45, 1.5, r.y);
}

void main() {
  vec3 d = normalize(vWorld - cameraPosition);
  float y = d.y;
  vec3 col = mix(uMid, uTop, smoothstep(-.12, .55, y));
  col = mix(col, uLow, smoothstep(-.12, -.72, y));

  // nebulosa: dos bandas anchas que se cruzan
  float warp = fbm3(d * 2.1 + 3., OCT);
  float n = fbm3(d * vec3(3.2, 4.4, 3.2) + warp * 1.7, OCT);
  float band = smoothstep(.42, .8, n);
  col += band * mix(vec3(.055, .05, .17), vec3(.02, .1, .15), warp);
  col += pow(band, 3.) * vec3(.1, .045, .13);

  // estrellas (más densas dentro de la nebulosa)
  vec3 st = stars(d, 30., .3) + stars(d.zxy, 74., .3 + band * .45) * .75;

  // luna: disco con mares, borde suave, halo y anillo atmosférico
  float ang = acos(clamp(dot(d, uMoonDir), -1., 1.)) / uMoonSize;
  vec3 mx = normalize(cross(uMoonDir, vec3(0., 1., 0.))), my = cross(mx, uMoonDir);
  vec2 muv = vec2(dot(d, mx), dot(d, my)) / uMoonSize;
  float disc = smoothstep(1.02, .97, ang);
  float maria = smoothstep(.38, .68, fbm(muv * 1.9 + 4.2)) * .42 + fbm(muv * 7.) * .16;
  float limb = sqrt(max(1. - ang * ang, 0.));
  vec3 moon = vec3(.98, 1.02, 1.16) * (1.12 - maria) * mix(.62, 1.08, limb);
  float halo = exp(-max(ang - 1., 0.) * 1.15) * .34 + exp(-max(ang - 1., 0.) * .3) * .15;
  halo += .035 * smoothstep(.55, 0., abs(ang - 4.1));
  st *= 1. - smoothstep(6., 1.5, ang) * .9;

  // mar de nubes bajo la isla, iluminado desde la luna
  float sea = smoothstep(-.1, -.5, y) * smoothstep(-.98, -.6, y);
  vec2 cp = d.xz / max(-y, .12);
  float cl = fbm(cp * 1.5 + vec2(uTime * .006, 0.) + warp);
  float cl2 = fbm(cp * 1.5 + vec2(uTime * .006 - .22, .2) + warp);
  float cloud = smoothstep(.44, .86, cl) * sea;
  float lit = clamp((cl - cl2) * 2.6 + .4, 0., 1.);
  col = mix(col, mix(vec3(.02, .03, .085), vec3(.1, .135, .29), lit), cloud * .8);
  st *= 1. - cloud;

  col += st;
  col += vec3(.52, .62, 1.) * halo;
  col = mix(col, moon, disc);
  // tramado: sin escalones en los degradados oscuros
  col += (h21(gl_FragCoord.xy) - .5) / 255.;
  gl_FragColor = vec4(max(col, 0.), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/**
 * Dónde aparece la luna en la vista general (coordenadas de pantalla −1…1).
 * Se fija en pantalla y no en el mundo porque ese plano no llega a ver el horizonte.
 */
const MOON_SCREEN = { landscape: [0.5, 0.7], portrait: [0.5, 0.56] } as const;

const probe = new PerspectiveCamera();

export function Sky() {
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        defines: { OCT: 4 },
        uniforms: {
          uTime,
          uTop: { value: new Color(C.nightTop) },
          uMid: { value: new Color(C.nightMid) },
          uLow: { value: new Color(C.nightLow) },
          uMoonDir: { value: new Vector3(0, 1, 0) },
          uMoonSize: { value: 0.043 },
        },
        side: BackSide,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    const shot = resolveShot('overview', width, height);
    const [x, y] = MOON_SCREEN[width >= height ? 'landscape' : 'portrait'];
    probe.fov = shot.fov;
    probe.aspect = width / Math.max(height, 1);
    probe.position.copy(shot.position);
    probe.lookAt(shot.target);
    probe.updateProjectionMatrix();
    probe.updateMatrixWorld();
    material.uniforms.uMoonDir.value.set(x, y, 0.5).unproject(probe).sub(shot.position).normalize();
  }, [material, width, height]);

  return (
    <mesh material={material} raycast={noRaycast} frustumCulled={false} renderOrder={-10}>
      <sphereGeometry args={[70, 32, 20]} />
    </mesh>
  );
}
