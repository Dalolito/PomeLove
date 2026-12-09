import type { Metadata } from 'next';
import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';
import { NO_INDEX } from '@/features/seo/metadata';
import NotFoundContent from '@/shared/components/not-found-content';

export const metadata: Metadata = {
  robots: NO_INDEX,
};

export default function PublicNotFound() {
  return (
    <NotFoundContent textsByLocale={{ es: es.notFound, en: en.notFound }} />
  );
}
