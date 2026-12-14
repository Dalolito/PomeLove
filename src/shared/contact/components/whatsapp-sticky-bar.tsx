import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
import { getButtonClassName } from '@/shared/components/ui/button-styles';
import WhatsAppLink from '@/shared/contact/components/whatsapp-link';

export type WhatsAppStickyBarProps = {
  href: string;
  label: string;
  leadLabel?: string;
};

// each public page renders exactly one: the general chat, or the puppy's message
export default function WhatsAppStickyBar({
  href,
  label,
  leadLabel,
}: WhatsAppStickyBarProps) {
  return (
    <div className="border-line bg-ground fixed inset-x-0 bottom-0 z-40 border-t px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:hidden">
      <WhatsAppLink
        href={href}
        leadLabel={leadLabel}
        className={`${getButtonClassName('primary')} w-full`}
      >
        <ChatBubbleOvalLeftEllipsisIcon
          className="h-6 w-6 shrink-0"
          aria-hidden="true"
        />
        {label}
      </WhatsAppLink>
    </div>
  );
}
