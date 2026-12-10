import { useEffect } from 'react';
import { Experience } from '@/scene/Experience';
import { useSceneStore } from '@/store/useSceneStore';
import { Hud } from '@/ui/Hud';
import { SectionPanel } from '@/ui/SectionPanel';
import { LoadingScreen } from '@/ui/LoadingScreen';

export default function App() {
  const goTo = useSceneStore((s) => s.goTo);

  // Esc → volver a la vista general
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') goTo('overview');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-night">
      <div className="fixed inset-0">
        <Experience />
      </div>
      <Hud />
      <SectionPanel />
      <LoadingScreen />
    </main>
  );
}
