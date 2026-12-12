'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  buildCloudinaryImageUrl,
  buildCloudinarySrcSet,
} from '@/shared/media/cloudinary-url';
import { PLACEHOLDER_IMAGE_SRC } from '@/shared/media/constants';

type ImageFallbackOptions = {
  // ascending; the largest one is the src for browsers without srcset
  widths?: readonly number[];
  onLoad?: () => void;
};

type ImageFallback = {
  imageRef: RefObject<HTMLImageElement | null>;
  imageSrc: string;
  imageSrcSet: string | undefined;
  handleError: () => void;
};

function toImageSrc(src: string | null | undefined): string {
  return src?.trim() || PLACEHOLDER_IMAGE_SRC;
}

// sizes Cloudinary images and shows the placeholder when the image fails to load
export function useImageFallback(
  src: string | null | undefined,
  { widths = [], onLoad }: ImageFallbackOptions = {}
): ImageFallback {
  const imageRef = useRef<HTMLImageElement>(null);
  const requestedSrc = toImageSrc(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const hasFailed = failedSrc === requestedSrc;
  const largestWidth = widths[widths.length - 1];
  const imageSrc = hasFailed
    ? PLACEHOLDER_IMAGE_SRC
    : largestWidth
      ? buildCloudinaryImageUrl(requestedSrc, largestWidth)
      : requestedSrc;
  const imageSrcSet =
    hasFailed || widths.length < 2
      ? undefined
      : buildCloudinarySrcSet(requestedSrc, widths);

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

  return { imageRef, imageSrc, imageSrcSet, handleError };
}
