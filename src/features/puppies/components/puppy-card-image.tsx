'use client';

import { useImageFallback } from '@/shared/media/use-image-fallback';
import {
  CARD_IMAGE_SIZES,
  CARD_IMAGE_WIDTHS,
} from '@/features/puppies/constants';

type PuppyCardImageProps = {
  src: string | null | undefined;
  alt: string;
  priority?: boolean;
};

export default function PuppyCardImage({
  src,
  alt,
  priority = false,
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
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
