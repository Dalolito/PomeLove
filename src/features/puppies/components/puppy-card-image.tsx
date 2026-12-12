'use client';

import { useImageFallback } from '@/shared/media/use-image-fallback';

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
  const { imageRef, imageSrc, handleError } = useImageFallback(src);

  return (
    <div className="absolute inset-0 bg-gray-200">
      <img
        ref={imageRef}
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
