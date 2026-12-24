/**
 * ─── Ajustes del Dragón Nimbo Negro ───
 *
 * Todo lo que controla CUÁNDO y POR DÓNDE vuela está aquí; Dragon.tsx solo lo ejecuta.
 * Vuela en órbita alrededor de la isla (nunca atraviesa la taberna).
 */

type V3 = [number, number, number];

export const DRAGON_TIMING = {
  /** Segundos desde que la cámara termina la intro hasta que aparece el dragón. */
  firstDelay: 2.5,
  /** Solo aparece por primera vez en la vista general (luego sigue dando vueltas). */
  onlyInOverview: true,
} as const;

/** Velocidad de crucero (unidades/s): una vuelta ≈ 14 s. */
export const DRAGON_SPEED = 5.8;

/**
 * Órbita alrededor de la isla (coordenadas del mundo). Con radio 12,5 queda siempre a más de
 * 1,5 unidades de las copas (cerezo en (-5.9, -5.0), pino en (6.2, -4.1)).
 */
export const DRAGON_ORBIT = {
  center: [0.3, 0, 0.3] as V3,
  radius: 12.5,
  /**
   * Altura en cada ángulo del plano XZ (grados; 0 = +X, 90 = +Z). La cámara general está hacia los 49°.
   * Elegidas proyectando la curva en 1440×900 y 390×844: entra por la izquierda por debajo del
   * nombre (esquina superior izquierda), asoma por detrás del tejado, cruza ante la luna
   * y baja por delante de la isla, bajo el césped.
   */
  heights: [
    [0, 2.2],
    [22, 1.8],
    [45, 1.5],
    [67, 1.1],
    [90, 0.8],
    [112, 0.5],
    [135, 0.4],
    [157, 0.6],
    [180, 1.2],
    [202, 2.3],
    [225, 3.5],
    [247, 4.2],
    [270, 4.4],
    [292, 4.1],
    [315, 3.4],
    [337, 2.6],
  ] as [number, number][],
  /** Ángulo donde empieza cada vuelta: detrás de la taberna, a la izquierda. */
  startAngle: 200,
  /** inclinación hacia dentro de la curva (0 = sin peralte) */
  bank: 0.3,
};

export const DRAGON_BODY = {
  /** Anillos del cuerpo. */
  segments: 60,
  /** Lados de la sección. */
  sides: 10,
  /** Longitud del cuerpo, de la cabeza a la punta de la cola. */
  length: 14,
  /** Radio máximo del cuerpo. */
  radius: 0.5,
  /** Amplitud de la ondulación serpenteante. */
  waveAmp: 0.62,
  /** Ondas completas a lo largo del cuerpo. */
  waves: 1.9,
  /** Velocidad de la onda (rad/s). */
  waveSpeed: 3.6,
} as const;

/** Escala de cabeza y patas respecto a su modelado (cuerpo de radio 0,36). */
export const DRAGON_SCALE = 1.5;

/** Anillos del cuerpo donde van las patas (delanteras y traseras, una a cada lado). */
export const LEG_RINGS = [11, 11, 31, 31];
