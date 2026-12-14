'use client';

import type { ReactNode } from 'react';
import { trackLead } from '@/shared/analytics/tracking';

type WhatsAppLinkProps = {
  href: string;
  className: string;
  children: ReactNode;
  // the label of the lead event: 'general', or the puppy name on its detail page
  leadLabel?: string;
  // when the visible text alone does not say which puppy it asks about
  ariaLabel?: string;
};

const GENERAL_LEAD_LABEL = 'general';

export default function WhatsAppLink({
  href,
  className,
  children,
  leadLabel = GENERAL_LEAD_LABEL,
  ariaLabel,
}: WhatsAppLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      onClick={() => trackLead(leadLabel)}
      className={className}
    >
      {children}
    </a>
  );
}
