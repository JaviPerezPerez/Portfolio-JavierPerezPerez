/** Paleta de la escena. Valores >1 en colores "glow" → bloom (toneMapped=false). */
export const C = {
  woodDark: '#2e1d13',
  wood: '#4a2f1d',
  woodLight: '#6b4428',
  stone: '#2a2530',
  stoneDark: '#1c1922',
  iron: '#2b2b30',
  leather: '#3d1616',
  parchment: '#d8c49a',
  cloth: '#5a1622',
  gold: '#b08a3e',
  black: '#0d0d12',
  screen: '#061219',
} as const;

/** Colores HDR (multiplicados) para elementos emisivos. */
export const GLOW = {
  flame: [4, 1.7, 0.45],
  arcane: [0.4, 2.6, 2.4],
  rune: [1.6, 0.9, 3.2],
  gold: [3, 2, 0.6],
  amber: [3.5, 1.6, 0.2],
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
 * así que unas Sparkles delante de un objeto se "comen" su clic.
 */
export const noRaycast = () => null;
