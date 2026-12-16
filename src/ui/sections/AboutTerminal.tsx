import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { profile } from '@/data/profile';
import { formatPeriod, useLang } from '@/i18n';
import type { TimelineEntry } from '@/types/content';

/** Interfaz tipo terminal: las líneas aparecen como si se tecleasen. */
export function AboutTerminal() {
  const { t } = useTranslation();
  const lang = useLang();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.term-line', { opacity: 0, x: -6, stagger: 0.12, duration: 0.25, delay: 0.3, ease: 'none' });
    },
    { scope: root, dependencies: [lang] },
  );

  const Cmd = ({ children }: { children: string }) => (
    <p className="term-line text-arcane">
      <span className="text-gold">javier@estancia</span>
      <span className="text-parchment/50">:~$ </span>
      {children}
    </p>
  );

  const Entries = ({ items }: { items: TimelineEntry[] }) => (
    <ul className="space-y-2">
      {items.map((e) => (
        <li key={e.id} className="term-line border-l border-arcane/30 pl-3">
          <p className="text-parchment">{e.title[lang]}</p>
          <p className="text-parchment/55">
            {e.place} · {formatPeriod(e.period, lang, t('about.present'))}
          </p>
          {e.description && <p className="mt-0.5 text-parchment/70">{e.description[lang]}</p>}
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={root} className="rounded-sm border border-arcane/25 bg-[#050b0f]/80 p-4 font-mono text-[13px] leading-relaxed shadow-[inset_0_0_30px_rgb(94_231_223/0.06)]">
      <div className="space-y-3">
        <Cmd>whoami</Cmd>
        <p className="term-line text-parchment">
          {profile.name} — <span className="text-gold">{t('hud.role')}</span>
        </p>
        <p className="term-line text-arcane">{profile.availability[lang]}</p>

        <Cmd>cat historia.txt</Cmd>
        {profile.story[lang].map((p, i) => (
          <p key={i} className="term-line text-parchment/80">
            {p}
          </p>
        ))}

        <Cmd>{`ls ./${t('about.education').toLowerCase()}`}</Cmd>
        <Entries items={profile.education} />

        <Cmd>{`ls ./${t('about.experience').toLowerCase()}`}</Cmd>
        <Entries items={profile.experience} />

        <p className="term-line text-arcane">
          <span className="text-gold">javier@estancia</span>
          <span className="text-parchment/50">:~$ </span>
          <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-arcane" />
        </p>
      </div>
    </div>
  );
}
