import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { sortedProjects, PROJECTS } from '@/data/projects';
import { TECHS } from '@/data/techs';
import { formatPeriod, useLang } from '@/i18n';
import { useSceneStore } from '@/store/useSceneStore';
import type { Project, ProjectImage, ProjectLink, ProjectStatus } from '@/types/content';
import { BackIcon, CloseIcon, ExternalIcon, NextIcon } from '../icons';

const STATUS_STYLE: Record<ProjectStatus, string> = {
  completed: 'border-arcane/50 text-arcane',
  'in-progress': 'border-gold/60 text-gold',
  'coming-soon': 'border-rune/50 text-rune',
};

export function ProjectsBoard() {
  const activeId = useSceneStore((s) => s.activeProjectId);
  const project = PROJECTS.find((p) => p.id === activeId);
  return project ? <ProjectDetail project={project} /> : <ProjectList />;
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const { t } = useTranslation();
  return (
    <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest ${STATUS_STYLE[status]}`}>
      {t(`projects.status.${status}`)}
    </span>
  );
}

function TechChips({ project }: { project: Project }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {project.stack.map((id) => (
        <li key={id} className="rounded-sm border border-parchment/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-parchment/80">
          {TECHS[id].label}
        </li>
      ))}
    </ul>
  );
}

function LinkButton({ link }: { link: ProjectLink }) {
  const { t } = useTranslation();
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-1.5 rounded-sm border border-gold/50 px-3 py-1.5 text-sm text-gold transition hover:bg-gold/10"
    >
      {t(`projects.linkKind.${link.kind}`)} <ExternalIcon />
    </a>
  );
}

function CardCover({ image }: { image: ProjectImage }) {
  const lang = useLang();
  return (
    <img
      src={image.src}
      alt={image.alt[lang]}
      loading="lazy"
      className="mb-3 aspect-video w-full rounded-sm border border-parchment/15 object-cover object-top"
    />
  );
}

function ProjectList() {
  const { t } = useTranslation();
  const lang = useLang();
  const openProject = useSceneStore((s) => s.openProject);

  return (
    <div className="space-y-4">
      <p data-reveal className="text-sm text-parchment/70">
        {t('projects.intro')}
      </p>
      <ul className="space-y-3">
        {sortedProjects.map((p) => {
          const mainLink = p.links.find((l) => l.kind === 'repo' || l.kind === 'download');
          return (
            <li key={p.id} data-reveal>
              {/* El botón del título cubre toda la tarjeta; el enlace al código o a la descarga queda por encima */}
              <div
                className={`group relative w-full rounded-sm border p-4 text-left transition hover:-translate-y-0.5 hover:bg-white/[0.04] has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-gold ${
                  p.featured ? 'border-gold/50 bg-gold/[0.06] shadow-[0_0_24px_rgb(217_164_65/0.12)]' : 'border-parchment/15'
                }`}
              >
                {p.gallery.length > 0 && <CardCover image={p.gallery[0]} />}
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {p.featured && <span className="font-display text-[11px] tracking-widest text-gold uppercase">★ {t('projects.featured')}</span>}
                  <StatusBadge status={p.status} />
                </div>
                <h3 className="font-display text-lg font-bold text-parchment group-hover:text-gold">
                  <button type="button" onClick={() => openProject(p.id)} className="cursor-pointer text-left outline-none after:absolute after:inset-0">
                    {p.title[lang]}
                  </button>
                </h3>
                <p className="mb-3 text-sm text-parchment/65">{p.tagline[lang]}</p>
                <TechChips project={p} />
                {mainLink && (
                  <div className="relative z-10 mt-3 flex w-fit">
                    <LinkButton link={mainLink} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const ROUND_BTN =
  'absolute z-10 grid size-9 place-items-center rounded-full border border-gold/50 bg-black/70 text-gold shadow-[0_0_12px_rgb(0_0_0/0.6)] backdrop-blur-sm transition hover:bg-gold/20 focus-visible:outline-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-0';
const ARROW_BTN = `${ROUND_BTN} top-1/2 -translate-y-1/2`;
/** Flechas del visor: a los lados de la imagen o, en el móvil, debajo de ella (el ajuste descuenta el pie de foto). */
const ZOOM_ARROW_BTN = `${ROUND_BTN} top-full mt-3 sm:top-[calc(50%-0.75rem)] sm:mt-0 sm:-translate-y-1/2`;

function Gallery({ images }: { images: ProjectImage[] }) {
  const { t } = useTranslation();
  const lang = useLang();
  const listRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState<number | null>(null);

  const goTo = (i: number) => {
    const list = listRef.current;
    const item = list?.children[i] as HTMLElement | undefined;
    if (!list || !item) return;
    list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2, behavior: 'smooth' });
  };

  /** Índice de la imagen más cercana al centro del carrusel. */
  const onScroll = () => {
    const list = listRef.current;
    if (!list) return;
    const center = list.scrollLeft + list.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(list.children).forEach((el, i) => {
      const e = el as HTMLElement;
      const d = Math.abs(e.offsetLeft + e.clientWidth / 2 - center);
      if (d < bestDist) [best, bestDist] = [i, d];
    });
    setIndex(best);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(Math.min(index + 1, images.length - 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(Math.max(index - 1, 0));
    }
  };

  return (
    <div className="space-y-2" onKeyDown={onKeyDown}>
      <div className="relative">
        <button type="button" aria-label={t('projects.galleryPrev')} disabled={index === 0} onClick={() => goTo(index - 1)} className={`${ARROW_BTN} left-1`}>
          <BackIcon />
        </button>
        <ul ref={listRef} onScroll={onScroll} className="thin-scroll -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2">
          {images.map((img, i) => (
            <li key={img.src} className="w-[85%] shrink-0 snap-center">
              <button
                type="button"
                aria-label={t('projects.galleryZoom')}
                onClick={() => setZoomed(i)}
                className="block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-gold"
              >
                <img
                  src={img.src}
                  alt={img.alt[lang]}
                  loading="lazy"
                  className="h-auto w-full rounded-sm border border-parchment/15 transition hover:border-gold/50"
                />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-label={t('projects.galleryNext')}
          disabled={index === images.length - 1}
          onClick={() => goTo(index + 1)}
          className={`${ARROW_BTN} right-1`}
        >
          <NextIcon />
        </button>
      </div>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] text-parchment/60" aria-live="polite">
          {images[index].alt[lang]}
        </p>
        <span className="shrink-0 font-mono text-[11px] text-gold/80">
          {index + 1} / {images.length}
        </span>
      </div>
      {zoomed !== null && (
        <Lightbox
          images={images}
          index={zoomed}
          onChange={(i) => {
            setZoomed(i);
            goTo(i);
          }}
          onClose={() => setZoomed(null)}
        />
      )}
    </div>
  );
}

/** Visor ampliado sobre la escena: flechas, ←/→ para navegar, Esc o clic fuera para cerrar. */
function Lightbox({
  images,
  index,
  onChange,
  onClose,
}: {
  images: ProjectImage[];
  index: number;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const lang = useLang();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const img = images[index];
  const last = images.length - 1;

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus({ preventScroll: true });
    return () => prevFocus?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    // En fase de captura y sin propagar: Esc no debe cerrar también el panel de sección.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && index < last) onChange(index + 1);
      else if (e.key === 'ArrowLeft' && index > 0) onChange(index - 1);
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [index, last, onChange, onClose]);

  // Las vecinas se cargan antes: el visor se ciñe a la imagen y sin ella los botones saltarían.
  useEffect(() => {
    for (const next of [images[index - 1], images[index + 1]]) if (next) new Image().src = next.src;
  }, [images, index]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={img.alt[lang]}
      onClick={onClose}
      className="lightbox-fade fixed inset-0 z-40 grid place-items-center bg-black/75 px-4 py-16 backdrop-blur-sm sm:px-20"
    >
      <figure onClick={(e) => e.stopPropagation()} className="lightbox-zoom relative w-fit max-w-[min(100%,64rem)] space-y-2">
        <img
          key={img.src}
          src={img.src}
          alt={img.alt[lang]}
          className="max-h-[75vh] w-auto max-w-full rounded-sm border border-gold/40 shadow-[0_0_40px_rgb(0_0_0/0.7)]"
        />
        <button type="button" aria-label={t('projects.galleryPrev')} disabled={index === 0} onClick={() => onChange(index - 1)} className={`${ZOOM_ARROW_BTN} left-0 sm:-left-14`}>
          <BackIcon />
        </button>
        <button type="button" aria-label={t('projects.galleryNext')} disabled={index === last} onClick={() => onChange(index + 1)} className={`${ZOOM_ARROW_BTN} right-0 sm:-right-14`}>
          <NextIcon />
        </button>
        <figcaption className="flex w-0 min-w-full items-start justify-between gap-3">
          <p className="text-xs text-parchment/80">{img.alt[lang]}</p>
          <span className="shrink-0 font-mono text-xs text-gold/80">
            {index + 1} / {images.length}
          </span>
        </figcaption>
        <button
          ref={closeBtn}
          type="button"
          aria-label={t('hud.close')}
          onClick={onClose}
          className={`${ROUND_BTN} -top-12 right-0 sm:-right-14`}
        >
          <CloseIcon />
        </button>
      </figure>
    </div>,
    document.body,
  );
}

function TextSection({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h4 className="mb-2 font-display text-xs tracking-[0.2em] text-gold uppercase">{title}</h4>
      <p className="text-sm leading-relaxed text-parchment/80">{text}</p>
    </section>
  );
}

function ProjectDetail({ project: p }: { project: Project }) {
  const { t } = useTranslation();
  const lang = useLang();
  const openProject = useSceneStore((s) => s.openProject);
  const highlights = p.highlights[lang];
  const root = useRef<HTMLElement>(null);

  // La lista y la ficha comparten el scroll del panel: la ficha empieza siempre arriba
  useEffect(() => {
    if (root.current?.parentElement) root.current.parentElement.scrollTop = 0;
  }, [p.id]);

  return (
    <article ref={root} className="space-y-5">
      <button
        type="button"
        onClick={() => openProject(null)}
        className="flex items-center gap-1 text-sm text-gold/80 transition hover:text-gold"
      >
        <BackIcon /> {t('projects.backToList')}
      </button>

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={p.status} />
          <span className="font-mono text-[11px] text-parchment/50">
            {t(`projects.context.${p.context}`)}
            {p.organization && ` · ${p.organization}`} · {formatPeriod(p.period, lang, t('about.present'), p.context === 'personal')}
          </span>
        </div>
        <h3 className="font-display text-2xl font-bold text-parchment">{p.title[lang]}</h3>
        <p className="text-gold/90">{p.tagline[lang]}</p>
      </header>

      <p className="text-sm leading-relaxed text-parchment/80">{p.summary[lang]}</p>

      {p.gallery.length > 0 && (
        <section>
          <h4 className="mb-2 font-display text-xs tracking-[0.2em] text-gold uppercase">{t('projects.gallery')}</h4>
          <Gallery key={p.id} images={p.gallery} />
        </section>
      )}

      {p.problem && <TextSection title={t('projects.problem')} text={p.problem[lang]} />}
      {p.solution && <TextSection title={t('projects.solution')} text={p.solution[lang]} />}

      {p.decisions && (
        <section>
          <h4 className="mb-2 font-display text-xs tracking-[0.2em] text-gold uppercase">{t('projects.decisions')}</h4>
          <dl className="space-y-3 text-sm">
            {p.decisions[lang].map((d) => (
              <div key={d.title} className="border-l border-gold/30 pl-3">
                <dt className="font-semibold text-parchment">{d.title}</dt>
                <dd className="mt-0.5 leading-relaxed text-parchment/80">{d.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {highlights.length > 0 && (
        <section>
          <h4 className="mb-2 font-display text-xs tracking-[0.2em] text-gold uppercase">{t('projects.highlights')}</h4>
          <ul className="space-y-1.5 text-sm text-parchment/80">
            {highlights.map((h) => (
              <li key={h} className="flex gap-2">
                <span className="text-gold" aria-hidden>
                  ◆
                </span>
                {h}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h4 className="mb-2 font-display text-xs tracking-[0.2em] text-gold uppercase">{t('projects.stack')}</h4>
        <TechChips project={p} />
      </section>

      {p.links.length > 0 && (
        <section className="flex flex-wrap gap-2">
          {p.links.map((l) => (
            <LinkButton key={l.url} link={l} />
          ))}
        </section>
      )}

      {p.note && <p className="text-xs text-parchment/60">{p.note[lang]}</p>}
    </article>
  );
}
