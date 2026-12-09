'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackPageView } from '@/features/analytics/tracking';

// module scope survives the remount that a language switch (/es → /en) causes
let lastTrackedPathname: string | null = null;

// the init script already sends the first page view, so only client navigations are tracked here
export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (lastTrackedPathname === null) {
      lastTrackedPathname = pathname;
      return;
    }
    if (pathname === lastTrackedPathname) return;
    lastTrackedPathname = pathname;
    trackPageView(pathname);
  }, [pathname]);

  return null;
}
