'use client';

import type { ReactNode } from 'react';
import { usePhotoViewer } from '@/shared/media/photo-viewer-context';

type PhotoViewerTriggerProps = {
  src: string;
  // the photo itself, rendered on the server
  children: ReactNode;
};

// fills its positioned cell, so the photo inside keeps its next/image fill
export default function PhotoViewerTrigger({
  src,
  children,
}: PhotoViewerTriggerProps) {
  const { open, getOpenLabel } = usePhotoViewer();

  // the cell clips overflow, so the focus outline is drawn inside
  return (
    <button
      type="button"
      aria-label={getOpenLabel(src)}
      onClick={event => open(src, event.currentTarget)}
      className="absolute inset-0 block h-full w-full cursor-zoom-in transition-opacity duration-150 ease-out hover:opacity-90 focus-visible:-outline-offset-4 motion-reduce:transition-none"
    >
      {children}
    </button>
  );
}
