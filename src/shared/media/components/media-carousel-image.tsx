'use client';

import { useImageFallback } from '@/shared/media/use-image-fallback';

type MediaCarouselImageProps = {
  src: string | null | undefined;
  alt: string;
  // Cloudinary widths, ascending; none keeps the stored url
  widths?: readonly number[];
  sizes?: string;
  priority?: boolean;
  onLoad?: () => void;
  onClick?: () => void;
  className?: string;
};

export default function MediaCarouselImage({
  src,
  alt,
  widths,
  sizes,
  priority = false,
  onLoad,
  onClick,
  className = '',
}: MediaCarouselImageProps) {
  const { imageRef, imageSrc, imageSrcSet, handleError } = useImageFallback(
    src,
    { widths, onLoad }
  );

  return (
    <div className={`relative h-full w-full ${className}`}>
      <img
        ref={imageRef}
        srcSet={imageSrcSet}
        sizes={imageSrcSet && sizes}
        src={imageSrc}
        alt={alt}
        className="h-full w-full object-contain"
        onLoad={onLoad}
        onError={handleError}
        onClick={onClick}
        // decided on the server: isMobile only exists after hydration
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
