import type { Dictionary } from '@/shared/i18n/dictionary';
import type { Locale } from '@/shared/i18n/locales';

export type NavItem = {
  href: string;
  label: string;
  activePrefixes: string[];
};

export type LocaleNames = Record<Locale, string>;

type NavigationText = Dictionary['navigation'];

export function buildNavItems(
  locale: string,
  navigation: NavigationText
): NavItem[] {
  const base = `/${locale}`;

  return [
    { href: base, label: navigation.home, activePrefixes: [] },
    {
      href: `${base}/catalog`,
      label: navigation.catalog,
      activePrefixes: [`${base}/catalog`, `${base}/puppy`],
    },
    {
      href: `${base}/about`,
      label: navigation.about,
      activePrefixes: [`${base}/about`],
    },
    {
      href: `${base}/faq`,
      label: navigation.faq,
      activePrefixes: [`${base}/faq`],
    },
  ];
}

// an item without prefixes (home) is active only on its own href
export function isNavItemActive(pathname: string, item: NavItem): boolean {
  if (pathname === item.href) {
    return true;
  }
  return item.activePrefixes.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function buildLocaleNames(navigation: NavigationText): LocaleNames {
  return { es: navigation.spanish, en: navigation.english };
}
