import { permanentRedirect } from 'next/navigation';
import { DEFAULT_LOCALE } from '@/shared/i18n/locales';

// fallback only: the middleware already answers / with a 308
export default function RootPage() {
  permanentRedirect(`/${DEFAULT_LOCALE}`);
}
