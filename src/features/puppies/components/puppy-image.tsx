'use client';

import Image from 'next/image';
import {
  cloudinaryImageLoader,
  isCloudinaryImageUrl,
} from '@/shared/media/cloudinary-url';
import { PLACEHOLDER_IMAGE_SRC } from '@/shared/media/constants';
import { useImageFallback } from '@/shared/media/use-image-fallback';

// high: the LCP image; auto: visible on load but not the LCP; lazy: below the fold
export type ImageLoadPriority = 'high' | 'auto' | 'lazy';

type PuppyImageProps = {
  src: string | null;
  alt: string;
  sizes: string;
  loadPriority: ImageLoadPriority;
  className?: string;
};

const LOADING_BY_PRIORITY = {
  high: undefined,
  auto: 'eager',
  lazy: 'lazy',
} as const satisfies Record<ImageLoadPriority, 'eager' | 'lazy' | undefined>;

// a square-filling puppy photo: Cloudinary through its loader, anything else
// (or a failed load) as the placeholder. A client leaf because the loader is a function
export default function PuppyImage({
  src,
  alt,
  sizes,
  loadPriority,
  className = '',
}: PuppyImageProps) {
  // a failed load switches imageSrc to the placeholder
  const { imageRef, imageSrc, handleError } = useImageFallback(src);
  const imageClass = `object-cover ${className}`;

  if (!isCloudinaryImageUrl(imageSrc)) {
    return (
      <Image
        src={PLACEHOLDER_IMAGE_SRC}
        alt={alt}
        fill
        unoptimized
        className={imageClass}
      />
    );
  }

  return (
    <Image
      ref={imageRef}
      src={imageSrc}
      alt={alt}
      fill
      sizes={sizes}
      loader={cloudinaryImageLoader}
      priority={loadPriority === 'high'}
      loading={LOADING_BY_PRIORITY[loadPriority]}
      onError={handleError}
      className={imageClass}
    />
  );
}
