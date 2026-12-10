import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import es from './locales/es';
import en from './locales/en';
import type { Lang, Localized, Period } from '@/types/content';

const STORAGE_KEY = 'portfolio.lang';

function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    /* almacenamiento bloqueado: seguimos con el navegador */
  }
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
}

void i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: detectLang(),
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
});

document.documentElement.lang = i18n.language;
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    /* noop */
  }
});

export default i18n;

/* ───────────── Helpers para contenido Localized<> ───────────── */

export function useLang(): Lang {
  const { i18n: inst } = useTranslation();
  return inst.resolvedLanguage === 'en' ? 'en' : 'es';
}

/** Devuelve `pick(x)` → x[lang] para el idioma activo. */
export function useLocalized() {
  const lang = useLang();
  return <T,>(value: Localized<T>): T => value[lang];
}

export function formatPeriod(period: Period, lang: Lang, presentLabel: string): string {
  const fmt = new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', { month: 'short', year: 'numeric' });
  const toDate = (ym: string) => {
    const [y, m] = ym.split('-').map(Number);
    return fmt.format(new Date(y, m - 1, 1));
  };
  return `${toDate(period.from)} — ${period.to ? toDate(period.to) : presentLabel}`;
}
