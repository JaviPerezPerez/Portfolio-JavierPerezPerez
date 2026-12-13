/**
 * ─── Ajustes del Dragón Nimbo Negro ───
 *
 * Todo lo que controla CUÁNDO y POR DÓNDE vuela está aquí; Dragon.tsx solo lo ejecuta.
 * Vuela en órbita alrededor de la isla (nunca atraviesa la taberna), volando solo.
 */

type V3 = [number, number, number];

export const DRAGON_TIMING = {
  /** Segundos desde que la cámara termina la intro hasta que aparece el dragón. */
  firstDelay: 4,
  /** Solo aparece por primera vez en la vista general (luego sigue dando vueltas). */
  onlyInOverview: true,
} as const;

/** Velocidad de crucero (unidades/s): una vuelta ≈ 9–10 s. */
export const DRAGON_SPEED = 7.5;

/**
 * Órbita alrededor de la isla (coordenadas del mundo). Isla de radio ≈ 8,2 con el césped
 * en y = -0.45; taberna en ±4,9 (chimenea hasta y ≈ 5,8 en z ≈ -4,1); pino en (5.9, -4.4)
 * con copa de radio ≈ 1,7 y punta en y ≈ 6. Radio 11–11,5: más de 2 unidades de aire
 * entre el cuerpo (con su onda y las nubes de las patas) y la copa del pino.
 */
export const DRAGON_ORBIT = {
  center: [0.3, 0, 0.3] as V3,
  radiusX: 11.5,
  radiusZ: 11,
  /** altura media y ondulación vertical (`bobWaves` subidas y bajadas por vuelta) */
  y: 4.9,
  bobAmp: 0.75,
  bobWaves: 2,
  /**
   * Ángulo (rad, en el plano XZ) donde empieza cada vuelta:
   * el lado opuesto a la cámara general (14.2, 11.2, 16.4), detrás de la taberna.
   */
  startAngle: Math.PI + Math.atan2(16.4, 14.2),
  /** sentido de giro: +1 de +X hacia +Z (horario visto desde arriba), -1 al revés */
  direction: 1,
  /** inclinación hacia dentro de la curva (0 = sin peralte) */
  bank: 0.3,
};

export const DRAGON_BODY = {
  /** Anillos del cuerpo (más = más suave, pero es low-poly a propósito). */
  segments: 40,
  /** Longitud del cuerpo, de la cabeza a la punta de la cola. */
  length: 7.5,
  /** Radio máximo del cuerpo. */
  radius: 0.36,
  /** Amplitud de la ondulación serpenteante. */
  waveAmp: 0.34,
  /** Ondas completas a lo largo del cuerpo. */
  waves: 1.6,
  /** Velocidad de la onda (rad/s). */
  waveSpeed: 6.5,
} as const;

/** Anillos del cuerpo donde van las patas (delanteras y traseras, una a cada lado). */
export const LEG_RINGS = [7, 7, 19, 19];
