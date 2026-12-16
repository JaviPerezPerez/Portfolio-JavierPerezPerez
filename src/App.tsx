import { lazy, Suspense, useEffect } from 'react';
import { useSceneStore } from '@/store/useSceneStore';
import { Hud } from '@/ui/Hud';
import { SectionPanel } from '@/ui/SectionPanel';
import { LoadingScreen } from '@/ui/LoadingScreen';
import { SceneBoundary } from '@/ui/SceneBoundary';

/**
 * La escena (three, drei, postprocesado) va en un archivo aparte: el nombre y el menú
 * salen sin esperarla. Se pide ya, no al renderizar, para no perder tiempo.
 */
const scene = import('@/scene/Experience');
const Experience = lazy(() => scene.then((m) => ({ default: m.Experience })));

export default function App() {
  const goTo = useSceneStore((s) => s.goTo);

  // Esc → volver a la vista general (si se está escribiendo, solo suelta el campo)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.blur();
      else goTo('overview');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-night">
      <div className="fixed inset-0">
        <SceneBoundary>
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </SceneBoundary>
      </div>
      <Hud />
      <SectionPanel />
      <LoadingScreen />
    </main>
  );
}
