import { useTranslation } from 'react-i18next';
import { LANGS } from '@/types/content';
import { useLang } from '@/i18n';

export function LanguageToggle() {
  const { i18n, t } = useTranslation();
  const lang = useLang();
  return (
    <div role="group" aria-label={t('hud.language')} className="flex rounded-full border border-gold/40 bg-night/70 p-0.5 backdrop-blur">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => void i18n.changeLanguage(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-3 py-1.5 font-mono text-xs uppercase tracking-widest transition ${
            lang === l ? 'bg-gold text-night' : 'text-parchment/70 hover:text-parchment'
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
