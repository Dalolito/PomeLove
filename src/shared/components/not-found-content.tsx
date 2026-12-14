'use client';

import { useParams } from 'next/navigation';
import NotFoundMessage, {
  type NotFoundTexts,
} from '@/shared/components/not-found-message';
import { toLocale, type Locale } from '@/shared/i18n/locales';

type NotFoundContentProps = {
  textsByLocale: Record<Locale, NotFoundTexts>;
};

// not-found pages get no params, so the locale comes from the url here
export default function NotFoundContent({
  textsByLocale,
}: NotFoundContentProps) {
  const params = useParams<{ locale: string }>();
  const locale = toLocale(params.locale);

  return <NotFoundMessage texts={textsByLocale[locale]} locale={locale} />;
}
