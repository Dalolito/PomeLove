export const SUPPORTED_LOCALES = ['es', 'en'] as const;
export const DEFAULT_LOCALE = 'es';

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export function toLocale(value: unknown): Locale {
  return SUPPORTED_LOCALES.find(locale => locale === value) ?? DEFAULT_LOCALE;
}
