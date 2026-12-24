import { MathUtils, Vector3 } from 'three';
import type { View } from '@/types/content';
import { ANCHORS, PANEL, getPanelLayout } from '../layout';

type V3 = readonly [number, number, number];

export interface CameraShot {
  position: V3;
  target: V3;
  /** FOV vertical base para pantallas apaisadas */
  fov: number;
}

/** Encuadres "de diseño", pensados para 16:9. */
export const SHOTS: Record<View, CameraShot> = {
  overview: { position: [15.0, 12.4, 17.3], target: [0.4, 0.75, 0.6], fov: 36 },
  about: { position: [1.6, 2.75, 0.3], target: ANCHORS.about.focus, fov: 38 },
  projects: { position: [-2.3, 2.4, 4.85], target: ANCHORS.projects.focus, fov: 38 },
  skills: { position: [-1.05, 2.3, -0.85], target: ANCHORS.skills.focus, fov: 38 },
  contact: { position: [-1.3, 2.25, 2.1], target: ANCHORS.contact.focus, fov: 38 },
};

const UP = new Vector3(0, 1, 0);

export interface ResolvedShot {
  position: Vector3;
  target: Vector3;
  fov: number;
}

/**
 * Adapta un encuadre al viewport real:
 * 1. Pantallas estrechas/verticales → la cámara se aleja y abre el FOV
 *    para que la habitación (o el objeto) no se recorte por los lados.
 * 2. Con panel abierto → desplaza la cámara en paralelo (truck/pedestal)
 *    para centrar el objeto en el hueco libre: a la izquierda del panel
 *    lateral, o por encima del bottom-sheet.
 */
export function resolveShot(view: View, width: number, height: number): ResolvedShot {
  const shot = SHOTS[view];
  const aspect = width / Math.max(height, 1);
  const position = new Vector3(...shot.position);
  const target = new Vector3(...shot.target);

  // 1) Ajuste por aspect ratio
  const refAspect = view === 'overview' ? 1.6 : 1.35;
  const narrow = aspect < refAspect;
  const fov = narrow ? MathUtils.lerp(shot.fov, shot.fov + 14, MathUtils.clamp((refAspect - aspect) / 1.0, 0, 1)) : shot.fov;
  // Con el FOV ya ampliado, el resto lo compensa la distancia
  const hFovNeeded = 2 * Math.atan(Math.tan(MathUtils.degToRad(shot.fov) / 2) * refAspect);
  const hFovHave = 2 * Math.atan(Math.tan(MathUtils.degToRad(fov) / 2) * aspect);
  const distScale = narrow ? MathUtils.clamp(Math.tan(hFovNeeded / 2) / Math.tan(hFovHave / 2), 1, 2.2) : 1;

  // En bottom-sheet el objeto solo dispone del ~40% superior: retrocede un poco más
  const sheetScale = view !== 'overview' && getPanelLayout(width) === 'sheet' ? 1.25 : 1;

  const offset = position.clone().sub(target);
  let portraitScale = 1;
  if (view === 'overview' && aspect < 1) {
    // En vertical sobra altura: plano más cenital y algo más cerca
    // (se pueden recortar las esquinas vacías del diorama).
    offset.y *= 1.5;
    portraitScale = 0.7;
  }
  const dist = offset.length() * distScale * sheetScale * portraitScale;
  position.copy(target).add(offset.setLength(dist));

  // 2) Composición respecto al panel
  if (view !== 'overview') {
    const forward = target.clone().sub(position).normalize();
    const right = forward.clone().cross(UP).normalize();
    const camUp = right.clone().cross(forward).normalize();
    const halfH = dist * Math.tan(MathUtils.degToRad(fov) / 2);
    const halfW = halfH * aspect;

    if (getPanelLayout(width) === 'side') {
      // El hueco libre va de x=-1 a x=1-2p (NDC) → su centro es -p
      const p = (PANEL.sideWidth + PANEL.sideMargin * 2) / width;
      const shift = right.multiplyScalar(halfW * p);
      position.add(shift);
      target.add(shift);
    } else {
      // Hueco libre: parte superior (1-q) → centro en y = 1-q (NDC)
      const q = PANEL.sheetRatio;
      const shift = camUp.multiplyScalar(-halfH * (1 - q));
      position.add(shift);
      target.add(shift);
    }
  }

  return { position, target, fov };
}
