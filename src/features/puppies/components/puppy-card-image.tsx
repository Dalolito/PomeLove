'use client';

import Image from 'next/image';
import {
  cloudinaryImageLoader,
  isCloudinaryImageUrl,
} from '@/shared/media/cloudinary-url';
import { PLACEHOLDER_IMAGE_SRC } from '@/shared/media/constants';
import { useImageFallback } from '@/shared/media/use-image-fallback';
import { CARD_IMAGE_SIZES } from '@/features/puppies/constants';

// high: the LCP image; auto: visible on load but not the LCP; lazy: below the fold
export type ImageLoadPriority = 'high' | 'auto' | 'lazy';

type PuppyCardImageProps = {
  src: string | null;
  alt: string;
  loadPriority: ImageLoadPriority;
};

const LOADING_BY_PRIORITY = {
  high: undefined,
  auto: 'eager',
  lazy: 'lazy',
} as const satisfies Record<ImageLoadPriority, 'eager' | 'lazy' | undefined>;

const IMAGE_CLASS =
  'object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]';

export default function PuppyCardImage({
  src,
  alt,
  loadPriority,
}: PuppyCardImageProps) {
  // a failed load switches imageSrc to the placeholder
  const { imageRef, imageSrc, handleError } = useImageFallback(src);

  if (!isCloudinaryImageUrl(imageSrc)) {
    return (
      <Image
        src={PLACEHOLDER_IMAGE_SRC}
        alt={alt}
        fill
        unoptimized
        className={IMAGE_CLASS}
      />
    );
  }

  return (
    <Image
      ref={imageRef}
      src={imageSrc}
      alt={alt}
      fill
      sizes={CARD_IMAGE_SIZES}
      loader={cloudinaryImageLoader}
      priority={loadPriority === 'high'}
      loading={LOADING_BY_PRIORITY[loadPriority]}
      onError={handleError}
      className={IMAGE_CLASS}
    />
  );
}
