import { useTranslation } from 'react-i18next';
import { selectPanelOpen, useSceneStore } from '@/store/useSceneStore';
import { SECTIONS } from '@/types/content';
import { profile } from '@/data/profile';
import { useLang } from '@/i18n';
import { BackIcon, SectionIcon } from './icons';
import { LanguageToggle } from './LanguageToggle';

/**
 * Capa HUD siempre accesible (clave en táctil):
 * - arriba: nombre + idioma (+ volver cuando hay foco)
 * - abajo: barra de acceso rápido a las 4 secciones
 */
export function Hud() {
  const { t } = useTranslation();
  const lang = useLang();
  const view = useSceneStore((s) => s.view);
  const phase = useSceneStore((s) => s.phase);
  const panelOpen = useSceneStore(selectPanelOpen);
  const goTo = useSceneStore((s) => s.goTo);
  const hovered = useSceneStore((s) => s.hovered);

  const visible = phase !== 'loading';
  const focused = view !== 'overview';

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-20 transition-opacity duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`}
      style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* Barra superior */}
      <header className="flex items-start justify-between gap-3 p-4 sm:p-6">
        <div className="pointer-events-auto flex items-center gap-3">
          {focused && (
            <button
              type="button"
              onClick={() => goTo('overview')}
              aria-label={t('hud.back')}
              title={t('hud.back')}
              className="grid size-10 place-items-center rounded-full border border-gold/40 bg-night/70 text-gold backdrop-blur transition hover:border-gold hover:bg-gold/10"
            >
              <BackIcon />
            </button>
          )}
          {/* Con foco hay objetos claros detrás (la ventana): fondo oscuro para que se lea */}
          <div className={`rounded-md transition-colors duration-500 ${focused ? 'bg-night/75 px-3 py-2' : ''}`}>
            <h1 className="font-display text-base font-bold tracking-wider text-parchment drop-shadow sm:text-xl">{profile.name}</h1>
            <p className="font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.15em] text-gold/80 sm:text-xs sm:tracking-[0.2em]">{t('hud.role')}</p>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-parchment drop-shadow sm:text-xs">
              <span className="size-1.5 rounded-full bg-arcane" aria-hidden />
              {profile.availability[lang]}
            </p>
          </div>
        </div>
        <div className="pointer-events-auto">
          <LanguageToggle />
        </div>
      </header>

      {/* Pista en la vista general */}
      <p
        className={`absolute inset-x-0 top-24 mx-auto w-fit max-w-[90%] rounded-full bg-night/60 px-4 py-1.5 text-center font-display text-xs tracking-widest text-parchment/90 transition-opacity duration-500 sm:top-auto sm:bottom-28 ${
          view === 'overview' && phase === 'idle' && !hovered ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {t('hud.hint')}
      </p>

      {/* Navegación rápida */}
      <nav
        aria-label={t('hud.nav')}
        className={`absolute inset-x-0 bottom-0 flex justify-center p-3 transition-all duration-500 sm:p-6 ${
          // móvil: se oculta tras el bottom-sheet · escritorio: se centra en el hueco libre (PANEL.sideWidth + 2×margen)
          panelOpen ? 'max-lg:pointer-events-none max-lg:translate-y-full max-lg:opacity-0 lg:pr-[492px]' : ''
        }`}
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <ul className="panel-frame pointer-events-auto flex w-full max-w-md items-stretch justify-between gap-1 rounded-sm p-1.5 sm:w-auto sm:max-w-none sm:gap-2 sm:p-2">
          {SECTIONS.map((id) => {
            const Icon = SectionIcon[id];
            const active = view === id;
            const hot = hovered === id;
            return (
              <li key={id} className="flex-1 sm:flex-none">
                <button
                  type="button"
                  onClick={() => goTo(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full flex-col items-center gap-1 rounded-sm px-2 py-2 text-[11px] font-medium tracking-wide transition sm:flex-row sm:gap-2 sm:px-4 sm:text-sm ${
                    active
                      ? 'bg-gold/15 text-gold shadow-[inset_0_0_0_1px_rgb(217_164_65/0.5)]'
                      : hot
                        ? 'bg-white/5 text-parchment'
                        : 'text-parchment/70 hover:bg-white/5 hover:text-parchment'
                  }`}
                >
                  <Icon />
                  <span>{t(`sections.${id}.short`)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
