import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
import { getButtonClassName } from '@/shared/components/ui/button-styles';
import WhatsAppLink from '@/shared/contact/components/whatsapp-link';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import type { Dictionary } from '@/shared/i18n/dictionary';

type WhatsAppStickyBarProps = {
  dict: Dictionary;
};

export default function WhatsAppStickyBar({ dict }: WhatsAppStickyBarProps) {
  return (
    <div className="border-line bg-ground fixed inset-x-0 bottom-0 z-40 border-t px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:hidden">
      <WhatsAppLink
        href={buildBasicWhatsAppUrl(dict)}
        className={`${getButtonClassName('primary')} w-full`}
      >
        <ChatBubbleOvalLeftEllipsisIcon
          className="h-6 w-6"
          aria-hidden="true"
        />
        {dict.home.whatsappText}
      </WhatsAppLink>
    </div>
  );
}
