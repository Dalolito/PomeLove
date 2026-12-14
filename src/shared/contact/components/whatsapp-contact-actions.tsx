import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
import { getButtonClassName } from '@/shared/components/ui/button-styles';
import FacebookLink from '@/shared/contact/components/facebook-link';
import WhatsAppLink from '@/shared/contact/components/whatsapp-link';

type WhatsAppContactActionsProps = {
  whatsapp: {
    href: string;
    label: string;
    leadLabel?: string;
  };
  facebookLabel: string;
};

// the WhatsApp and Facebook buttons of the dark contact band
export default function WhatsAppContactActions({
  whatsapp,
  facebookLabel,
}: WhatsAppContactActionsProps) {
  return (
    <>
      <WhatsAppLink
        href={whatsapp.href}
        leadLabel={whatsapp.leadLabel}
        className={getButtonClassName('on-dark')}
      >
        <ChatBubbleOvalLeftEllipsisIcon
          className="h-6 w-6"
          aria-hidden="true"
        />
        {whatsapp.label}
      </WhatsAppLink>
      <FacebookLink label={facebookLabel} />
    </>
  );
}
