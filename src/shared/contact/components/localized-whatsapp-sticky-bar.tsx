'use client';

import { useParams } from 'next/navigation';
import WhatsAppStickyBar, {
  type WhatsAppStickyBarProps,
} from '@/shared/contact/components/whatsapp-sticky-bar';
import { toLocale, type Locale } from '@/shared/i18n/locales';

type LocalizedWhatsAppStickyBarProps = {
  barsByLocale: Record<Locale, WhatsAppStickyBarProps>;
};

// not-found pages get no params, so the locale comes from the url here
export default function LocalizedWhatsAppStickyBar({
  barsByLocale,
}: LocalizedWhatsAppStickyBarProps) {
  const params = useParams<{ locale: string }>();
  return <WhatsAppStickyBar {...barsByLocale[toLocale(params.locale)]} />;
}
