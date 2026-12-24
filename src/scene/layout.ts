/**
 * Medidas compartidas entre la escena 3D y la UI.
 * La cámara usa estos valores para encuadrar el objeto en el hueco
 * que el panel deja libre, así que deben coincidir con el CSS del panel.
 */
export const PANEL = {
  /** A partir de este ancho (px CSS) el panel es lateral; por debajo, bottom-sheet */
  sideBreakpoint: 1024,
  sideWidth: 460,
  sideMargin: 16,
  /** Fracción de la altura de la pantalla que ocupa el bottom-sheet */
  sheetRatio: 0.58,
} as const;

export type PanelLayout = 'side' | 'sheet';
export const getPanelLayout = (width: number): PanelLayout =>
  width >= PANEL.sideBreakpoint ? 'side' : 'sheet';

/**
 * Medidas de la taberna (interior). Muro trasero en z = -ROOM.half,
 * muro izquierdo en x = -ROOM.half; frente y derecha abiertos (diorama).
 */
export const ROOM = { half: 4, wallH: 4.2, wallT: 0.4 } as const;

/** Posiciones de los objetos interactivos (fuente única para escena y cámara). */
export const ANCHORS = {
  // Escritorio contra el muro trasero, a la derecha de la chimenea
  about: { position: [2.3, 0, -3.35], focus: [2.3, 1.3, -3.6] },
  // Atril con el grimorio en mitad de la sala, mirando a la cámara
  projects: { position: [-1.7, 0, 2.0], focus: [-1.65, 1.2, 2.05] },
  // Tablón de misiones colgado del muro izquierdo
  skills: { position: [-3.78, 1.25, -2.0], focus: [-3.7, 2.05, -2.0] },
  // Cuervo agarrado al canto de la repisa, bajo la ventana-luna (repisa en blender/assets/tavern_trim.py)
  contact: { position: [-3.15, 1.28, 1.3], focus: [-3.25, 1.62, 1.3] },
} as const;
