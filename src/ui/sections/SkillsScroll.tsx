import { useTranslation } from 'react-i18next';
import { TECHS, type TechId } from '@/data/techs';
import { profile } from '@/data/profile';
import { formatPeriod, useLang } from '@/i18n';
import type { SkillTier, TechCategory } from '@/types/content';

const CATEGORIES: TechCategory[] = ['frontend', 'backend', 'database', 'devops', 'ai'];
const TIER_PIPS: Record<SkillTier, number> = { main: 3, solid: 2, familiar: 1 };

const byCategory = (cat: TechCategory) =>
  (Object.keys(TECHS) as TechId[])
    .filter((id) => TECHS[id].category === cat && 'showInSkills' in TECHS[id] && TECHS[id].showInSkills)
    .sort((a, b) => TIER_PIPS[TECHS[b].tier] - TIER_PIPS[TECHS[a].tier]);

function Heading({ children }: { children: string }) {
  return (
    <h3 data-reveal className="mb-2 flex items-center gap-2 font-display text-xs tracking-[0.2em] text-gold uppercase">
      <span className="h-px flex-1 bg-gold/25" />
      {children}
      <span className="h-px flex-1 bg-gold/25" />
    </h3>
  );
}

export function SkillsScroll() {
  const { t } = useTranslation();
  const lang = useLang();

  return (
    <div className="space-y-6">
      <section>
        <Heading>{t('skills.stack')}</Heading>
        {/* Leyenda de niveles */}
        <p data-reveal className="mb-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-parchment/55">
          {(['main', 'solid', 'familiar'] as SkillTier[]).map((tier) => (
            <span key={tier}>
              <Pips n={TIER_PIPS[tier]} /> {t(`skills.tiers.${tier}`)}
            </span>
          ))}
        </p>
        <div className="space-y-3">
          {CATEGORIES.map((cat) => (
            <div key={cat} data-reveal>
              <p className="mb-1.5 font-mono text-[11px] tracking-widest text-parchment/50 uppercase">{t(`skills.categories.${cat}`)}</p>
              <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-2">
                {byCategory(cat).map((id) => (
                  <li key={id} className="flex items-center justify-between gap-2 rounded-sm border border-parchment/10 bg-white/[0.03] px-2.5 py-1.5 text-sm">
                    <span className="truncate text-parchment/90">{TECHS[id].label}</span>
                    <Pips n={TIER_PIPS[TECHS[id].tier]} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <Heading>{t('skills.languages')}</Heading>
        <ul data-reveal className="grid grid-cols-2 gap-2">
          {profile.languages.map((l) => (
            <li key={l.name.en} className="rounded-sm border border-gold/25 bg-gold/[0.05] p-3 text-center">
              <p className="font-display text-parchment">{l.name[lang]}</p>
              <p className="font-mono text-xs text-gold">{l.level[lang]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <Heading>{t('skills.experience')}</Heading>
        <ol data-reveal className="relative space-y-3 border-l border-gold/30 pl-4">
          {profile.experience.map((e) => (
            <li key={e.id} className="relative">
              <span className="absolute top-1.5 -left-[21px] size-2.5 rotate-45 border border-gold bg-night" aria-hidden />
              <p className="text-sm font-semibold text-parchment">{e.title[lang]}</p>
              <p className="font-mono text-[11px] text-parchment/55">
                {e.place} · {formatPeriod(e.period, lang, t('about.present'))}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <Heading>{t('skills.soft')}</Heading>
        <ul data-reveal className="flex flex-wrap justify-center gap-2">
          {profile.softSkills[lang].map((s) => (
            <li key={s} className="rounded-full border border-parchment/20 px-3 py-1 text-xs text-parchment/80">
              {s}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Pips({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`size-1.5 rotate-45 ${i <= n ? 'bg-gold' : 'bg-parchment/15'}`} />
      ))}
    </span>
  );
}
