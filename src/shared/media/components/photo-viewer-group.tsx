'use client';

import { useRef, useState, type ReactNode } from 'react';
import { replaceText } from '@/shared/i18n/replace-text';
import PhotoViewer from '@/shared/media/components/photo-viewer';
import { PhotoViewerContext } from '@/shared/media/photo-viewer-context';
import type { PhotoViewerLabels, ViewerPhoto } from '@/shared/media/types';

type PhotoViewerGroupProps = {
  // every photo the viewer pages through, in order; triggers find theirs by src
  photos: ViewerPhoto[];
  labels: PhotoViewerLabels;
  children: ReactNode;
};

// one viewer for every PhotoViewerTrigger inside it; the viewer is not in the
// page until a photo is opened, so its large photos load only then
export default function PhotoViewerGroup({
  photos,
  labels,
  children,
}: PhotoViewerGroupProps) {
  // state
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // handlers
  const open = (src: string, trigger: HTMLElement): void => {
    const index = photos.findIndex(photo => photo.src === src);
    if (index === -1) return;
    triggerRef.current = trigger;
    setOpenIndex(index);
  };

  const getOpenLabel = (src: string): string => {
    const photo = photos.find(candidate => candidate.src === src);
    return replaceText(labels.open, { alt: photo?.alt ?? '' });
  };

  const close = (): void => {
    setOpenIndex(null);
    triggerRef.current?.focus();
  };

  // render
  return (
    <PhotoViewerContext value={{ open, getOpenLabel }}>
      {children}
      {openIndex !== null && (
        <PhotoViewer
          photos={photos}
          startIndex={openIndex}
          labels={labels}
          onClose={close}
        />
      )}
    </PhotoViewerContext>
  );
}
