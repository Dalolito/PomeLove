'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

interface PuppyCarouselImageComponentProps {
  src: string | null | undefined;
  alt: string;
  priority?: boolean;
  onLoad?: () => void;
  onClick?: () => void;
  className?: string;
  isMobile?: boolean;
}

const PLACEHOLDER_SRC = '/placeholder-puppy.svg';

function getImageSrc(
  src: string | null | undefined,
  isMobile: boolean
): string {
  if (!src || typeof src !== 'string' || src.trim() === '') {
    return PLACEHOLDER_SRC;
  }

  const trimmedSrc = src.trim();

  if (trimmedSrc === '') {
    return PLACEHOLDER_SRC;
  }

  if (trimmedSrc.includes('unsplash.com') && !trimmedSrc.includes('w=')) {
    const separator = trimmedSrc.includes('?') ? '&' : '?';
    const size = isMobile ? 'w=300&h=300' : 'w=400&h=400';
    return `${trimmedSrc}${separator}${size}&fit=crop&q=${isMobile ? '70' : '80'}`;
  }

  return trimmedSrc;
}

function isPlaceholder(url: string): boolean {
  return url === PLACEHOLDER_SRC;
}

export default function PuppyCarouselImageComponent({
  src,
  alt,
  priority = false,
  onLoad,
  onClick,
  className = '',
  isMobile = false,
}: PuppyCarouselImageComponentProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  // the real url from the first render, so the server html has the photo
  const [currentSrc, setCurrentSrc] = useState(() =>
    getImageSrc(src, isMobile)
  );
  const [isLoading, setIsLoading] = useState(
    () => !isPlaceholder(getImageSrc(src, isMobile))
  );
  const [previousSrc, setPreviousSrc] = useState(src);

  if (src !== previousSrc) {
    const nextSrc = getImageSrc(src, isMobile);
    setPreviousSrc(src);
    setCurrentSrc(nextSrc);
    setRetryCount(0);
    setHasError(false);
    setIsLoading(!isPlaceholder(nextSrc));
  }

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    setHasError(false);
    onLoad?.();
  }, [onLoad]);

  const handleError = useCallback(() => {
    if (retryCount === 0 && !isPlaceholder(currentSrc)) {
      const separator = currentSrc.includes('?') ? '&' : '?';
      const retryUrl = `${currentSrc}${separator}retry=${Date.now()}`;

      setTimeout(() => {
        setRetryCount(1);
        setCurrentSrc(retryUrl);
        setIsLoading(true);
      }, 500);
      return;
    }

    if (retryCount === 1 && currentSrc.includes('unsplash.com')) {
      const size = isMobile ? 'w=300&h=300' : 'w=400&h=400';
      const quality = isMobile ? '70' : '80';
      const optimizedUnsplashUrl = currentSrc.includes('?')
        ? `${currentSrc}&${size}&fit=crop&q=${quality}`
        : `${currentSrc}?${size}&fit=crop&q=${quality}`;

      setTimeout(
        () => {
          setRetryCount(2);
          setCurrentSrc(optimizedUnsplashUrl);
          setIsLoading(true);
        },
        isMobile ? 500 : 1000
      );
      return;
    }

    if (retryCount === 2 && currentSrc.includes('unsplash.com')) {
      const size = isMobile ? 'w=200&h=200' : 'w=300&h=300';
      const quality = isMobile ? '60' : '70';
      const simpleUnsplashUrl = `https://images.unsplash.com/photo-1548199973-03cce0bbc87b?${size}&fit=crop&q=${quality}`;

      setTimeout(
        () => {
          setRetryCount(3);
          setCurrentSrc(simpleUnsplashUrl);
          setIsLoading(true);
        },
        isMobile ? 800 : 1500
      );
      return;
    }

    setHasError(true);
    setIsLoading(false);
    setCurrentSrc(PLACEHOLDER_SRC);
  }, [currentSrc, retryCount]);

  // the image may finish loading before hydration, when React is not listening yet
  useEffect(() => {
    const image = imgRef.current;
    if (!image?.complete) return;
    if (image.naturalWidth > 0) {
      handleLoad();
    } else {
      handleError();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finalSrc =
    hasError || !currentSrc || currentSrc.trim() === ''
      ? PLACEHOLDER_SRC
      : currentSrc;

  return (
    <div className={`relative h-full w-full ${className}`}>
      {isLoading && !isPlaceholder(currentSrc) && (
        <div className="absolute inset-0 z-10 flex animate-pulse items-center justify-center bg-gray-200">
          <svg
            className="h-8 w-8 text-gray-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      )}

      <img
        ref={imgRef}
        key={currentSrc}
        src={finalSrc || PLACEHOLDER_SRC}
        alt={alt}
        className={`h-full w-full object-contain transition-all duration-300 ${
          isLoading && !isPlaceholder(currentSrc) ? 'opacity-0' : 'opacity-100'
        }`}
        onLoad={handleLoad}
        onError={handleError}
        onClick={onClick}
        loading={isMobile ? 'eager' : priority ? 'eager' : 'lazy'}
        decoding="async"
        crossOrigin="anonymous"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
