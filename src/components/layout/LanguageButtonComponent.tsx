'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface LanguageButtonComponentProps {
  currentLocale: string;
  dict: any;
}

const LOCALE_PREFIX = /^\/(es|en)(?=\/|$)/;

export default function LanguageButtonComponent({
  currentLocale,
  dict,
}: LanguageButtonComponentProps) {
  const pathname = usePathname();

  const buildLocalePath = (locale: string): string =>
    `/${locale}${pathname.replace(LOCALE_PREFIX, '')}`;

  return (
    <div className="flex items-center rounded-lg bg-gray-100 p-1">
      <Link
        href={buildLocalePath('es')}
        hrefLang="es"
        className={`rounded-md px-3 py-1 text-sm font-medium transition-colors ${
          currentLocale === 'es'
            ? 'bg-white text-slate-700 shadow-sm'
            : 'text-slate-500 hover:text-slate-700'
        }`}
        title={dict.navigation?.spanish || 'Español'}
      >
        ES
      </Link>
      <Link
        href={buildLocalePath('en')}
        hrefLang="en"
        className={`rounded-md px-3 py-1 text-sm font-medium transition-colors ${
          currentLocale === 'en'
            ? 'bg-white text-slate-700 shadow-sm'
            : 'text-slate-500 hover:text-slate-700'
        }`}
        title={dict.navigation?.english || 'English'}
      >
        EN
      </Link>
    </div>
  );
}
