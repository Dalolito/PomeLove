import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';
import NotFoundContent from '@/shared/components/not-found-content';
import LocalizedWhatsAppStickyBar from '@/shared/contact/components/localized-whatsapp-sticky-bar';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';

export default function PublicNotFound() {
  return (
    <>
      <NotFoundContent textsByLocale={{ es: es.notFound, en: en.notFound }} />
      <LocalizedWhatsAppStickyBar
        barsByLocale={{
          es: { href: buildBasicWhatsAppUrl(es), label: es.home.whatsappText },
          en: { href: buildBasicWhatsAppUrl(en), label: en.home.whatsappText },
        }}
      />
    </>
  );
}
