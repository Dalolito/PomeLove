'use client';

import { openWhatsAppChat } from '@/shared/contact/whatsapp';
import { trackLead } from '@/shared/analytics/tracking';

type FooterPhoneButtonProps = {
  phoneLabel: string;
};

export default function PhoneButton({ phoneLabel }: FooterPhoneButtonProps) {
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
