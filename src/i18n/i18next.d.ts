import 'i18next';
import type { Translation } from './locales/es';

// Claves de t('...') tipadas y autocompletadas a partir de es.ts
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: Translation };
  }
}
