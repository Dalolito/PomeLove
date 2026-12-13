'use client';

import type { ReactNode } from 'react';
import { trackLead } from '@/shared/analytics/tracking';

type WhatsAppLinkProps = {
  href: string;
  className: string;
  children: ReactNode;
};

export default function WhatsAppLink({
  href,
  className,
  children,
}: WhatsAppLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackLead('general')}
      className={className}
    >
      {children}
    </a>
  );
}
