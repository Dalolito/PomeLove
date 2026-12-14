'use client';

import type { ReactNode } from 'react';
import { trackLead } from '@/shared/analytics/tracking';

type WhatsAppLinkProps = {
  href: string;
  className: string;
  children: ReactNode;
  // the label of the lead event: 'general', or the puppy name on its detail page
  leadLabel?: string;
};

const GENERAL_LEAD_LABEL = 'general';

export default function WhatsAppLink({
  href,
  className,
  children,
  leadLabel = GENERAL_LEAD_LABEL,
}: WhatsAppLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackLead(leadLabel)}
      className={className}
    >
      {children}
    </a>
  );
}
