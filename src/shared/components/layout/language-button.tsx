'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { LocaleNames } from '@/shared/components/layout/navigation';
import { SUPPORTED_LOCALES } from '@/shared/i18n/locales';

type LanguageButtonProps = {
  currentLocale: string;
  label: string;
  localeNames: LocaleNames;
};

const LOCALE_PREFIX = /^\/(es|en)(?=\/|$)/;

export default function LanguageButton({
  currentLocale,
  label,
  localeNames,
}: LanguageButtonProps) {
  const pathname = usePathname();

  const buildLocalePath = (locale: string): string =>
    `/${locale}${pathname.replace(LOCALE_PREFIX, '')}`;

  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
      {SUPPORTED_LOCALES.map(locale => {
        const isCurrent = locale === currentLocale;

        return (
          <Link
            key={locale}
            href={buildLocalePath(locale)}
            hrefLang={locale}
            lang={locale}
            title={localeNames[locale]}
            aria-current={isCurrent ? 'true' : undefined}
            className={`inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-bold transition-colors ${
              isCurrent
                ? 'bg-ink text-on-dark'
                : 'text-muted hover:bg-surface hover:text-ink'
            }`}
          >
            {locale.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
