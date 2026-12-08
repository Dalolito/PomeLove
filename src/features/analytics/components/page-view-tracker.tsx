'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { trackPageView } from '@/features/analytics/tracking';

// the init script already sends the first page view, so only client navigations are tracked here
export default function PageViewTracker() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (pathname === previousPathname.current) return;
    previousPathname.current = pathname;
    trackPageView(pathname);
  }, [pathname]);

  return null;
}
