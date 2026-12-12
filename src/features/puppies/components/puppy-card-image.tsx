'use client';

import { useImageFallback } from '@/shared/media/use-image-fallback';
import {
  CARD_IMAGE_SIZES,
  CARD_IMAGE_WIDTHS,
} from '@/features/puppies/constants';

// high: the LCP image; auto: visible on load but not the LCP; lazy: below the fold
export type ImageLoadPriority = 'high' | 'auto' | 'lazy';

type PuppyCardImageProps = {
  src: string | null | undefined;
  alt: string;
  loadPriority: ImageLoadPriority;
};

const LOADING_BY_PRIORITY = {
  high: 'eager',
  auto: undefined,
  lazy: 'lazy',
} as const satisfies Record<ImageLoadPriority, 'eager' | 'lazy' | undefined>;

export default function PuppyCardImage({
  src,
  alt,
  loadPriority,
}: PuppyCardImageProps) {
  const { imageRef, imageSrc, imageSrcSet, handleError } = useImageFallback(
    src,
    { widths: CARD_IMAGE_WIDTHS }
  );

  return (
    <div className="absolute inset-0 bg-gray-200">
      <img
        ref={imageRef}
        srcSet={imageSrcSet}
        sizes={imageSrcSet && CARD_IMAGE_SIZES}
        src={imageSrc}
        alt={alt}
        className="h-full w-full object-cover"
        onError={handleError}
        fetchPriority={loadPriority === 'high' ? 'high' : undefined}
        loading={LOADING_BY_PRIORITY[loadPriority]}
        decoding="async"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
