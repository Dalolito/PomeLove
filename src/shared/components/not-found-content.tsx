'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toLocale, type Locale } from '@/shared/i18n/locales';

export type NotFoundTexts = {
  title: string;
  description: string;
  backHome: string;
  browseCatalog: string;
};

type NotFoundContentProps = {
  textsByLocale: Record<Locale, NotFoundTexts>;
};

// not-found pages get no params, so the locale comes from the url here
export default function NotFoundContent({
  textsByLocale,
}: NotFoundContentProps) {
  // data
  const params = useParams<{ locale: string }>();
  const locale = toLocale(params.locale);
  const texts = textsByLocale[locale];

  // render
  return (
    <section className="flex flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="text-3xl font-bold text-gray-900">{texts.title}</h1>
      <p className="text-gray-600">{texts.description}</p>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/${locale}/catalog`}
          className="rounded-lg bg-red-500 px-6 py-3 font-medium text-white hover:bg-red-600"
        >
          {texts.browseCatalog}
        </Link>
        <Link
          href={`/${locale}`}
          className="rounded-lg border-2 border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
        >
          {texts.backHome}
        </Link>
      </div>
    </section>
  );
}
