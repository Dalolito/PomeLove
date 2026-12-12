'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { PLACEHOLDER_IMAGE_SRC } from '@/shared/media/constants';

type ImageFallback = {
  imageRef: RefObject<HTMLImageElement | null>;
  imageSrc: string;
  handleError: () => void;
};

function toImageSrc(src: string | null | undefined): string {
  return src?.trim() || PLACEHOLDER_IMAGE_SRC;
}

// shows the placeholder when the image fails to load
export function useImageFallback(
  src: string | null | undefined,
  onLoad?: () => void
): ImageFallback {
  const imageRef = useRef<HTMLImageElement>(null);
  const requestedSrc = toImageSrc(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const imageSrc =
    failedSrc === requestedSrc ? PLACEHOLDER_IMAGE_SRC : requestedSrc;

  const handleError = (): void => setFailedSrc(requestedSrc);

  // the image may finish before hydration, when React is not listening yet
  useEffect(() => {
    const image = imageRef.current;
    if (!image?.complete) return;
    if (image.naturalWidth > 0) {
      onLoad?.();
    } else {
      setFailedSrc(requestedSrc);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { imageRef, imageSrc, handleError };
}
