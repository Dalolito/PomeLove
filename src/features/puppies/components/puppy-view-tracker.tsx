'use client';

import { useEffect } from 'react';
import { trackViewItem } from '@/shared/analytics/tracking';

type PuppyViewTrackerProps = {
  puppyId: string;
  puppyName: string;
  categoryName: string;
};

// sends view_item once per puppy; renders nothing
export default function PuppyViewTracker({
  puppyId,
  puppyName,
  categoryName,
}: PuppyViewTrackerProps) {
  useEffect(() => {
    trackViewItem(puppyName, puppyId, categoryName);
  }, [puppyId, puppyName, categoryName]);

  return null;
}
