import { useEffect, useRef, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { selectPanelOpen, useSceneStore } from '@/store/useSceneStore';
import { PANEL } from '@/scene/layout';
import type { SectionId } from '@/types/content';
import { CloseIcon, SectionIcon } from './icons';
import { AboutTerminal } from './sections/AboutTerminal';
import { ProjectsBoard } from './sections/ProjectsBoard';
import { SkillsScroll } from './sections/SkillsScroll';
import { ContactRaven } from './sections/ContactRaven';

const CONTENT: Record<SectionId, () => React.JSX.Element> = {
  about: AboutTerminal,
  projects: ProjectsBoard,
  skills: SkillsScroll,
  contact: ContactRaven,
};

/**
 * Modal HUD responsive. Se monta solo cuando la cámara ha llegado (phase=focused).
 * ≥1024px: panel lateral derecho · <1024px: bottom-sheet.
 * Las medidas vienen de PANEL para que la cámara encuadre en el hueco libre.
 */
export function SectionPanel() {
  const open = useSceneStore(selectPanelOpen);
  const view = useSceneStore((s) => s.view);
  if (!open || view === 'overview') return null;
  return <Panel key={view} id={view} />;
}

function Panel({ id }: { id: SectionId }) {
  const { t } = useTranslation();
  const goTo = useSceneStore((s) => s.goTo);
  const root = useRef<HTMLElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const Icon = SectionIcon[id];
  const Content = CONTENT[id];

  useGSAP(
    () => {
      const side = window.innerWidth >= PANEL.sideBreakpoint;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      gsap.from(root.current, {
        x: side ? 40 : 0,
        yPercent: side ? 0 : 100,
        opacity: 0,
        duration: reduce ? 0 : 0.55,
        ease: 'power3.out',
      });
      gsap.from('[data-reveal]', { y: 12, opacity: 0, stagger: 0.05, duration: reduce ? 0 : 0.4, delay: 0.15, ease: 'power2.out' });
    },
    { scope: root },
  );

  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
  }, []);

  const style = {
    '--panel-w': `${PANEL.sideWidth}px`,
    '--panel-m': `${PANEL.sideMargin}px`,
    '--sheet-h': `${PANEL.sheetRatio * 100}dvh`,
  } as CSSProperties;

  return (
    <aside
      ref={root}
      role="dialog"
      aria-modal="false"
      aria-labelledby="panel-title"
      style={style}
      className="panel-frame fixed inset-x-0 bottom-0 z-30 flex h-[var(--sheet-h)] flex-col rounded-t-lg lg:inset-x-auto lg:top-[var(--panel-m)] lg:right-[var(--panel-m)] lg:bottom-[var(--panel-m)] lg:h-auto lg:w-[var(--panel-w)] lg:rounded-sm"
    >
      {/* Asa del bottom-sheet */}
      <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-gold/40 lg:hidden" aria-hidden />
      <header className="flex items-center gap-3 border-b border-gold/20 px-5 py-3 lg:py-4">
        <span className="text-gold">
          <Icon />
        </span>
        <h2 id="panel-title" className="flex-1 font-display text-lg font-bold tracking-wider text-parchment lg:text-xl">
          {t(`sections.${id}.name`)}
        </h2>
        <button
          ref={closeBtn}
          type="button"
          onClick={() => goTo('overview')}
          aria-label={t('hud.close')}
          className="grid size-9 place-items-center rounded-full text-parchment/70 transition hover:bg-white/10 hover:text-parchment focus-visible:outline-2 focus-visible:outline-gold"
        >
          <CloseIcon />
        </button>
      </header>
      <div className="thin-scroll flex-1 overflow-y-auto overscroll-contain px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Content />
      </div>
    </aside>
  );
}
