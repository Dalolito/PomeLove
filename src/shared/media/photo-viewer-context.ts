'use client';

import { createContext, useContext } from 'react';

type PhotoViewerContextValue = {
  open: (src: string, trigger: HTMLElement) => void;
  getOpenLabel: (src: string) => string;
};

export const PhotoViewerContext = createContext<PhotoViewerContextValue | null>(
  null
);

export function usePhotoViewer(): PhotoViewerContextValue {
  const viewer = useContext(PhotoViewerContext);
  if (!viewer) {
    throw new Error('PhotoViewerTrigger must be inside a PhotoViewerGroup');
  }
  return viewer;
}
