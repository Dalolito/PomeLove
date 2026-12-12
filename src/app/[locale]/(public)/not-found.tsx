import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';
import NotFoundContent from '@/shared/components/not-found-content';

export default function PublicNotFound() {
  return (
    <NotFoundContent textsByLocale={{ es: es.notFound, en: en.notFound }} />
  );
}
