import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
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
        className="bg-accent hover:bg-accent-hover flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-6 font-bold text-white transition-[background-color,transform] active:scale-[0.98]"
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
