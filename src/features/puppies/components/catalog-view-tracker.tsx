'use client';

import { useEffect } from 'react';
import { trackCatalogView } from '@/shared/analytics/tracking';

// filter changes keep this mounted, so the view is sent once per visit
export default function CatalogViewTracker() {
  useEffect(() => {
    trackCatalogView();
  }, []);

  return null;
}
