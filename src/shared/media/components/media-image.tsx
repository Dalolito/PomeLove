'use client';

import { useImageFallback } from '@/shared/media/use-image-fallback';

type MediaImageProps = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  priority?: boolean;
  title?: string;
};

export default function MediaImage({
  src,
  alt,
  className = '',
  priority = false,
  title,
}: MediaImageProps) {
  const { imageRef, imageSrc, handleError } = useImageFallback(src);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        ref={imageRef}
        src={imageSrc}
        alt={alt}
        title={title || alt}
        className={`h-full w-full ${className}`}
        onError={handleError}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
