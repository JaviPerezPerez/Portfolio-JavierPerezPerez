/** Paleta de la escena: noche índigo y plata frente a ámbar de brasas. Ébano, bermellón viejo, teja carbón y bronce. */
export const C = {
  wood: '#4e3020',
  iron: '#2e2c33',
  bronze: '#8a6634',
  cord: '#5a1c1c',
  wax: '#c9b58c',
  /** noche: cenit, banda de bruma y abismo bajo la isla */
  nightTop: '#070a1c',
  nightMid: '#16204a',
  nightLow: '#080b1a',
  moon: '#b9c8ff',
  ember: '#ff9a4a',
} as const;

/** Colores HDR (multiplicados) para lo que emite luz. Por encima de 1 entran en el bloom: usar con moderación. */
export const GLOW = {
  arcane: [0.35, 1.5, 1.45],
  rune: [0.75, 0.62, 1.9],
  gold: [2.2, 1.35, 0.42],
  amber: [2.2, 1.05, 0.2],
} satisfies Record<string, [number, number, number]>;

/** PRNG determinista para colocar decoración sin que cambie en cada render. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Para decoración que NO debe capturar clics (partículas, halos…).
 * Ojo: los Points de three tienen un umbral de raycast de 1 m por defecto,
 * así que unas partículas delante de un objeto se "comen" su clic.
 */
export const noRaycast = () => null;
