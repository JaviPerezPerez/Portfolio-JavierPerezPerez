import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { useSceneStore } from '@/store/useSceneStore';

const MIN_VISIBLE_MS = 1200;

/**
 * Pantalla de carga temática. Va por debajo del HUD: el nombre y el menú ya se pueden usar
 * (la sección elegida se abre en cuanto carga la escena).
 * Espera a: Suspense resuelto (sceneReady) + sin descargas activas (store.download)
 * + un mínimo de tiempo para que no "parpadee". Después: fade y arranca el intro de cámara.
 */
export function LoadingScreen() {
  const { t } = useTranslation();
  const { progress, active } = useSceneStore((s) => s.download);
  const sceneFailed = useSceneStore((s) => s.sceneFailed);
  const sceneReady = useSceneStore((s) => s.sceneReady);
  const startIntro = useSceneStore((s) => s.startIntro);
  const [minElapsed, setMinElapsed] = useState(false);
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setMinElapsed(true), MIN_VISIBLE_MS);
    return () => window.clearTimeout(id);
  }, []);

  const done = sceneReady && !active && minElapsed;
  // Sin assets externos todavía, progress se queda en 0: lo mostramos al 100% al terminar
  const shown = done ? 100 : Math.max(progress, sceneReady ? 90 : 35);

  useEffect(() => {
    if (!done || !root.current) return;
    startIntro();
    const tween = gsap.to(root.current, { opacity: 0, duration: 0.8, delay: 0.2, ease: 'power2.inOut', onComplete: () => setGone(true) });
    return () => {
      tween.kill();
    };
  }, [done, startIntro]);

  if (gone || sceneFailed) return null;

  return (
    <div ref={root} className={`fixed inset-0 z-10 grid place-items-center bg-night ${done ? 'pointer-events-none' : ''}`} role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-6 px-6 text-center">
        <svg viewBox="0 0 100 100" className="rune-spin size-24 text-gold" aria-hidden>
          <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="4 6" />
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return <rect key={i} x={50 + Math.cos(a) * 44 - 2} y={50 + Math.sin(a) * 44 - 4} width="4" height="8" fill="currentColor" transform={`rotate(${(a * 180) / Math.PI + 90} ${50 + Math.cos(a) * 44} ${50 + Math.sin(a) * 44})`} />;
          })}
          <path d="M50 22 L62 50 L50 78 L38 50 Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <div>
          <p className="font-display text-lg tracking-[0.25em] text-parchment">{t('loading.title')}</p>
          <div className="mx-auto mt-4 h-px w-56 overflow-hidden bg-parchment/15">
            <div className="h-full bg-gold transition-[width] duration-500" style={{ width: `${shown}%` }} />
          </div>
          <p className="mt-3 font-mono text-xs text-parchment/50">{t('loading.tip')}</p>
        </div>
      </div>
    </div>
  );
}
