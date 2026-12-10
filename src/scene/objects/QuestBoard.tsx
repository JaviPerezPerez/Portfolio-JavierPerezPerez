import { useBaked } from '../models/useBaked';

/**
 * Tablón de misiones (habilidades / CV): marco de madera con tejadillo
 * pandaren y pergaminos clavados. Origen: centro inferior del tablón, cara a +Z.
 * Modelo: blender/assets/questboard.py → public/models/questboard.glb
 */
export function QuestBoard() {
  return <primitive object={useBaked('questboard')} />;
}
