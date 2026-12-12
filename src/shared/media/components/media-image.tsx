'use client';

import { useImageFallback } from '@/shared/media/use-image-fallback';

type MediaImageProps = {
  src: string | null | undefined;
  alt: string;
  // Cloudinary widths, ascending; none keeps the stored url
  widths?: readonly number[];
  sizes?: string;
  className?: string;
  priority?: boolean;
  title?: string;
};

export default function MediaImage({
  src,
  alt,
  widths,
  sizes,
  className = '',
  priority = false,
  title,
}: MediaImageProps) {
  const { imageRef, imageSrc, imageSrcSet, handleError } = useImageFallback(
    src,
    { widths }
  );

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        ref={imageRef}
        srcSet={imageSrcSet}
        sizes={imageSrcSet && sizes}
        src={imageSrc}
        alt={alt}
        title={title || alt}
        className={`h-full w-full ${className}`}
        onError={handleError}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
