'use client';

import { useImageFallback } from '@/shared/media/use-image-fallback';

type MediaCarouselImageProps = {
  src: string | null | undefined;
  alt: string;
  priority?: boolean;
  onLoad?: () => void;
  onClick?: () => void;
  className?: string;
  isMobile?: boolean;
};

export default function MediaCarouselImage({
  src,
  alt,
  priority = false,
  onLoad,
  onClick,
  className = '',
  isMobile = false,
}: MediaCarouselImageProps) {
  const { imageRef, imageSrc, handleError } = useImageFallback(src, onLoad);

  return (
    <div className={`relative h-full w-full ${className}`}>
      <img
        ref={imageRef}
        src={imageSrc}
        alt={alt}
        className="h-full w-full object-contain"
        onLoad={onLoad}
        onError={handleError}
        onClick={onClick}
        loading={isMobile || priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
