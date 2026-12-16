import { useEffect } from 'react';
import { useProgress } from '@react-three/drei';
import { useSceneStore } from '@/store/useSceneStore';

/**
 * Pasa el avance de las descargas al store. La pantalla de carga lo lee de ahí
 * para no importar drei/three, que viajan en el trozo diferido de la escena.
 */
export function LoadProgress() {
  const { progress, active } = useProgress();
  const setDownload = useSceneStore((s) => s.setDownload);
  useEffect(() => setDownload({ progress, active }), [progress, active, setDownload]);
  return null;
}
