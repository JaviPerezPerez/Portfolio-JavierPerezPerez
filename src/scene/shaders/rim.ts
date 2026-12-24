import { Color, Vector3, type Material } from 'three';

/** Dirección de la que llega la luna (la misma que la luz direccional de Lights.tsx). */
export const MOON_LIGHT = new Vector3(9, 16, -12);

const uRimDir = { value: MOON_LIGHT.clone().normalize() };

/**
 * Contraluz de luna estilizado: filo frío en las siluetas que miran hacia la luna.
 * Es un término de Fresnel añadido al material (Standard o Lambert): separa las piezas
 * oscuras del cielo sin gastar otra luz.
 */
export function withRim<T extends Material>(material: T, strength: number, color = '#8fa8ff', power = 3): T {
  const uRim = { value: new Color(color).multiplyScalar(strength) };
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    prev.call(material, shader, renderer);
    shader.uniforms.uRim = uRim;
    shader.uniforms.uRimDir = uRimDir;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRim;\nuniform vec3 uRimDir;')
      .replace(
        '#include <opaque_fragment>',
        /* glsl */ `
        float rimF = pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), ${power.toFixed(1)});
        float rimD = smoothstep(-0.35, 0.75, dot(inverseTransformDirection(normal, viewMatrix), uRimDir));
        outgoingLight += uRim * rimF * rimD;
        #include <opaque_fragment>`,
      );
  };
  const key = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => `${key()}|rim${power}`;
  return material;
}

/**
 * Resplandor arcano que sube del abismo y modela la roca colgante desde abajo.
 * Es un gradiente en el shader (coordenadas del mundo), no una luz más en todos los materiales.
 */
export function withUnderglow<T extends Material>(material: T, color = '#3fb4bc'): T {
  const uUnder = { value: new Color(color) };
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    prev.call(material, shader, renderer);
    shader.uniforms.uUnder = uUnder;
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uUnder;').replace(
      '#include <opaque_fragment>',
      /* glsl */ `
        vec3 underN = inverseTransformDirection(normal, viewMatrix);
        vec3 underP = (inverse(viewMatrix) * vec4(-vViewPosition, 1.0)).xyz;
        float underK = pow(saturate(dot(underN, normalize(vec3(0.25, -0.8, 0.5))) * 0.6 + 0.4), 1.6) * smoothstep(-0.5, -6.0, underP.y);
        outgoingLight += diffuseColor.rgb * uUnder * underK * 1.9;
        #include <opaque_fragment>`,
    );
  };
  const key = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => `${key()}|under`;
  return material;
}
