import 'server-only';
import type { Dictionary } from '@/shared/i18n/dictionary';
import { toLocale, type Locale } from '@/shared/i18n/locales';

const DICTIONARY_LOADERS: Record<Locale, () => Promise<Dictionary>> = {
  es: () =>
    import('@/shared/i18n/messages/es.json').then(module => module.default),
  en: () =>
    import('@/shared/i18n/messages/en.json').then(module => module.default),
};

// unknown locales fall back to the default one
export function getDictionary(locale: string): Promise<Dictionary> {
  return DICTIONARY_LOADERS[toLocale(locale)]();
}
