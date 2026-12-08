'use client';

import { openWhatsAppChat } from '@/lib/utils/whatsappUtils';
import { trackLead } from '@/features/analytics/tracking';

type FooterPhoneButtonProps = {
  phoneLabel: string;
};

export default function FooterPhoneButton({
  phoneLabel,
}: FooterPhoneButtonProps) {
  const handleClick = () => {
    trackLead();
    openWhatsAppChat();
  };

  return (
    <button
      onClick={handleClick}
      className="text-left transition-colors hover:text-white"
    >
      {phoneLabel}
    </button>
  );
}
